// Screenshot harness: loads the real extension in Chromium, mocks Ollama,
// drives the side panel into known states and saves PNGs to .shots/.
//
//   npm run shot                      -> every scenario
//   npm run shot -- sources settings  -> only those scenarios
//   npm run shot -- --width 360 --height 700 --scale 2 chat
//   npm run shot -- --list
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const extensionPath = path.join(root, "extension");
const outDir = path.join(root, ".shots");

const SAMPLE = "Fotosintesis adalah proses ketika tumbuhan mengubah cahaya matahari, air, dan karbon dioksida " +
  "menjadi glukosa dan oksigen. Proses ini berlangsung di kloroplas dan menjadi dasar rantai makanan di bumi.";
const ANSWER = "Fotosintesis mengubah cahaya matahari, air, dan karbon dioksida menjadi glukosa dan oksigen di kloroplas.";
const SCAN_FIXTURE = "http://127.0.0.1:11434/scan-fixture";

// ---- CLI args -------------------------------------------------------------
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return args.splice(i, 2)[1];
};
const width = Number(flag("width", 400));
const height = Number(flag("height", 800));
const scale = Number(flag("scale", 1));
const scheme = flag("scheme", "light");
const headed = args.includes("--headed") && args.splice(args.indexOf("--headed"), 1);
const wantList = args.includes("--list") && args.splice(args.indexOf("--list"), 1);

// ---- Mock Ollama ----------------------------------------------------------
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
const jsonReply = (body) => ({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });

async function mockOllama(context) {
  await context.route("http://127.0.0.1:11434/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    if (pathname === "/api/tags") {
      return route.fulfill(jsonReply({ models: [{ name: "gemma4:e4b" }, { name: "llama3.2:3b" }] }));
    }
    if (pathname === "/api/show") {
      return route.fulfill(jsonReply({ capabilities: ["completion", "vision", "thinking"], details: { family: "gemma4" } }));
    }
    if (pathname === "/api/chat") {
      const frames = ANSWER.match(/.{1,24}/g).map((content) => ({ message: { content }, done: false }));
      frames.push({ message: { content: "" }, done: true });
      return route.fulfill({
        status: 200,
        contentType: "application/x-ndjson",
        headers: cors,
        body: frames.map((frame) => JSON.stringify(frame)).join("\n") + "\n",
      });
    }
    return route.fulfill({ status: 404, headers: cors });
  });
}

// ---- Scenarios ------------------------------------------------------------
async function addSource(page) {
  await page.click("#show-sources");
  await page.click("#add-source");
  await page.fill("#source-text", SAMPLE);
  await page.click('#source-form button[type="submit"]');
  await page.waitForFunction(() => document.querySelector("#add-dialog")?.open === false);
}

async function sendChat(page, send, answer = ".turn-answer:not([hidden])") {
  const [request] = await Promise.all([
    page.waitForRequest((request) => request.url() === "http://127.0.0.1:11434/api/chat" && request.method() === "POST", { timeout: 10000 }),
    send(),
  ]);
  await page.waitForSelector(answer);
  await page.waitForSelector("#stop, #private-stop", { state: "hidden" });
  return request.postDataJSON().messages;
}

const scenarios = {
  empty: async () => {},
  sources: async (page) => { await page.click("#show-sources"); },
  "auto-scan": async (page) => {
    const context = page.context();
    await context.route(SCAN_FIXTURE, (route) => route.fulfill({
      contentType: "text/html",
      body: '<title>Uji pemindaian</title><p id="fallback">Teks cadangan.</p><main><p id="selected">Kota Bogor berada di Jawa Barat.</p><p>Isi utama lainnya.</p></main>',
    }));
    const tab = await context.newPage();
    try {
      await tab.goto(SCAN_FIXTURE);
      await tab.bringToFront();
      const selectText = () => tab.locator("#selected").evaluate((paragraph) => {
        window.getSelection().setBaseAndExtent(paragraph.firstChild, 5, paragraph.firstChild, 10);
      });
      await selectText();
      await page.locator("#scan-active-tab").click();
      await page.locator("#show-sources").click();
      const editor = page.locator(".source-editor");
      const assertSource = async (label, content) => {
        await page.locator(".source-label").filter({ hasText: label }).waitFor();
        assert.equal(await editor.inputValue(), content);
      };
      await assertSource("Teks yang dipilih", "Bogor");

      await tab.evaluate(() => window.getSelection().removeAllRanges());
      await page.locator("#rescan").click();
      await assertSource("Teks halaman", "Kota Bogor berada di Jawa Barat.\nIsi utama lainnya.");

      await tab.locator("main").evaluate((main) => main.remove());
      await page.locator("#rescan").click();
      await page.waitForFunction(() => document.querySelector(".source-editor")?.value === "Teks cadangan.");
      assert.equal(await page.locator("#mode, [data-pick-area]").count(), 0);
    } finally {
      // Keep the source tab open until the panel screenshot has been captured.
      await context.unroute(SCAN_FIXTURE);
    }
  },
  "add-dialog": async (page) => {
    await page.click("#show-sources");
    await page.click("#add-source");
    await page.waitForSelector("#add-dialog[open]");
  },
  "sources-filled": async (page) => { await addSource(page); },
  settings: async (page) => {
    await page.click("#open-settings");
    await page.waitForFunction(() => !document.querySelector("#model")?.disabled).catch(() => {});
  },
  "local-models": async (page) => {
    const embedding = "all-minilm:latest";
    const text = "llama3.2:3b";
    const vision = "qwen2.5vl:3b";
    let names = [];
    await page.route("**/api/tags", (route) => route.fulfill(jsonReply({
      models: names.map((name) => ({ name })),
    })));
    await page.route("**/api/show", (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      const { model } = route.request().postDataJSON();
      const capabilities = model === embedding ? ["embedding"] : ["completion"];
      if (model === vision) capabilities.push("vision");
      return route.fulfill(jsonReply({ capabilities }));
    });
    const openSettings = () => page.click("#open-settings");
    const capabilities = page.locator("#model-capabilities");
    const select = page.locator("#model");
    const status = page.locator("#ollama-status");
    await page.reload();
    await openSettings();
    await status.filter({ hasText: "Belum ada model lokal." }).waitFor();
    await page.locator("#ollama-help a").waitFor();

    names = [embedding, text];
    await page.click("#check-models");
    await capabilities.filter({ hasText: /^Teks$/ }).waitFor();
    assert.equal(await select.inputValue(), text);
    await page.click("#show-chat");
    await sendChat(page, () => page.click("#send"));

    await page.evaluate((model) => chrome.storage.local.set({ selectedModel: model }), embedding);
    await page.reload();
    await openSettings();
    await capabilities.filter({ hasText: /^Teks$/ }).waitFor();
    assert.equal(await select.inputValue(), text);

    names.push(vision);
    await page.click("#check-models");
    await select.selectOption(vision);
    await capabilities.filter({ hasText: /^Teks dan gambar$/ }).waitFor();
    await page.reload();
    await openSettings();
    await capabilities.filter({ hasText: /^Teks dan gambar$/ }).waitFor();
    assert.equal(await select.inputValue(), vision);
    await page.evaluate(() => chrome.storage.local.remove("selectedModel"));
  },
  "ollama-setup": async (page) => {
    await page.route("**/api/tags", (route) => route.fulfill({ status: 403, headers: cors }));
    await page.reload();
    await page.locator("#connection-problem button").click();
    const originAddress = page.locator("#ollama-origin-address");
    const origin = "chrome-extension://" + new URL(page.url()).host;
    assert.equal(await originAddress.textContent(), origin);
    await page.evaluate(() => {
      navigator.clipboard.writeText = async (text) => { document.body.dataset.copiedOrigin = text; };
    });
    await page.click("#copy-ollama-origin");
    await page.getByText("Alamat disalin.", { exact: true }).waitFor();
    assert.equal(await page.locator("body").getAttribute("data-copied-origin"), origin);
  },
  chat: async (page) => {
    await addSource(page);
    await page.click("#show-chat");
    await page.fill("#prompt", "Apa itu fotosintesis?");
    const messages = await sendChat(page, () => page.click("#send"));
    assert.match(messages.at(-1).content, /^Apa itu fotosintesis\?/);
  },
  "blank-with-source": async (page) => {
    await addSource(page);
    await page.click("#show-chat");
    const messages = await sendChat(page, () => page.click("#send"));
    const [instruction, sources] = messages.at(-1).content.split("\n\nData sumber (JSON): ");
    assert.match(instruction, /^Ringkas/);
    assert.equal(JSON.parse(sources)[0].text, SAMPLE);
    assert.equal(await page.locator("#tool, #language").count(), 0);
  },
  "blank-without-source": async (page) => {
    await page.locator("#send:enabled").waitFor();
    const first = await sendChat(page, () => page.locator("#prompt").press("Enter"));
    assert.match(first.at(-1).content, /^Sapa pengguna/);
    const next = await sendChat(page, () => page.click("#send"));
    assert.equal(next.at(-2).content, ANSWER);
    assert.match(next.at(-1).content, /^Lanjutkan percakapan/);
  },
  private: async (page) => {
    const toggle = page.locator("#private-mode");
    const displaySettings = page.locator("#display-settings");
    const input = page.locator("#private-input");
    const answer = page.locator("#private-show-answer");
    const preview = page.locator("#private-preview");
    const question = "Apa itu fotosintesis?";
    const composerEdges = (selector) => page.locator(selector).evaluate((element) => {
      const { left, right, bottom } = element.getBoundingClientRect();
      return { left, right, bottom };
    });
    const normalEdges = await composerEdges("#composer .composer-box");
    const navPosition = await page.locator(".view-switch").boundingBox();
    const setPrivacy = async (enabled) => {
      await page.click("#open-settings");
      assert.equal(await toggle.isVisible(), false);
      await displaySettings.locator("summary").click();
      await toggle.setChecked(enabled);
      assert.equal(await toggle.isVisible(), false);
      await page.click("#show-chat");
    };

    await addSource(page);
    await setPrivacy(true);
    assert.equal(await toggle.isChecked(), true);
    assert.deepEqual(await page.locator(".view-switch").boundingBox(), navPosition);
    assert.deepEqual(await composerEdges("#private-composer .composer-box"), normalEdges);
    assert.equal(await page.locator("#show-sources").isVisible(), true);
    assert.equal(await page.locator("#source-count").isVisible(), false);
    await page.click("#show-sources");
    assert.equal(await page.locator("#source-list").isVisible(), false);
    assert.equal(await page.locator("#private-sources-empty").isVisible(), true);
    assert.equal(await input.isVisible(), false);
    await page.click("#open-settings");
    assert.equal(await input.isVisible(), false);
    await page.click("#show-chat");
    assert.equal(await input.isVisible(), true);
    assert.equal(await input.getAttribute("placeholder"), await page.locator("#prompt").getAttribute("placeholder"));
    assert.doesNotMatch(await page.locator("#conversation").innerText(), /privat|disamarkan|30 detik/i);

    await input.click();
    await input.fill(question);
    assert.equal(await input.inputValue(), question);
    await page.locator("#private-send").focus();
    assert.equal(await input.inputValue(), "");
    await input.click();
    assert.equal(await input.inputValue(), question);
    await input.press("Escape");
    assert.equal(await input.inputValue(), "");
    await page.keyboard.insertText("!");
    assert.equal(await input.inputValue(), question + "!");

    await setPrivacy(false);
    assert.equal(await toggle.isChecked(), false);
    assert.equal(await page.locator("#prompt").inputValue(), "");
    await page.keyboard.press("Alt+Shift+P");
    await input.waitFor();
    assert.equal(await toggle.isChecked(), true);
    await page.keyboard.press("Alt+Shift+P");
    assert.equal(await toggle.isChecked(), true);
    assert.equal(await input.inputValue(), "");
    await input.click();
    await input.fill(question);

    const chatUrl = "http://127.0.0.1:11434/api/chat";
    const emptyAnswer = (route) => route.request().method() === "POST" ? route.fulfill({
      status: 200,
      contentType: "application/x-ndjson",
      headers: cors,
      body: JSON.stringify({ message: { content: "" }, done: true }) + "\n",
    }) : route.fallback();
    await page.route(chatUrl, emptyAnswer);
    await page.click("#private-send");
    await page.locator("#private-status").getByText("Model tidak mengirim teks jawaban.").waitFor();
    await page.unroute(chatUrl, emptyAnswer);
    assert.equal(await input.inputValue(), "");
    await input.click();
    assert.equal(await input.inputValue(), question);

    const messages = await sendChat(page, () => page.click("#private-send"), "#private-show-answer");
    const [instruction, selectedSources] = messages.at(-1).content.split("\n\nData sumber (JSON): ");
    assert.equal(instruction, question);
    assert.equal(JSON.parse(selectedSources)[0].text, SAMPLE);
    assert.equal(await preview.textContent(), "");
    assert.equal(await page.locator("#turns .turn").count(), 0);

    await page.clock.install();
    await answer.press("Enter");
    assert.equal(await preview.innerText(), ANSWER);
    assert.deepEqual(await composerEdges("#private-composer .composer-box"), normalEdges);
    await answer.click();
    assert.equal(await preview.textContent(), "");
    await answer.click();
    await page.keyboard.press("Escape");
    assert.equal(await preview.textContent(), "");
    await answer.click();
    await page.clock.fastForward(30_000);
    assert.equal(await preview.textContent(), "");
    await answer.click();
    const otherTab = await page.context().newPage();
    await otherTab.bringToFront();
    await preview.waitFor({ state: "hidden" });
    assert.equal(await preview.textContent(), "");
    await otherTab.goto(page.url());
    await otherTab.locator("#private-input").waitFor();
    assert.equal(await otherTab.locator("#private-mode").isChecked(), true);
    await otherTab.close();
    await page.bringToFront();
  },
};

if (wantList) {
  console.log(Object.keys(scenarios).join("\n"));
  process.exit(0);
}

const picked = args.length ? args : Object.keys(scenarios);
const unknown = picked.filter((name) => !scenarios[name]);
if (unknown.length) {
  console.error(`Skenario tidak dikenal: ${unknown.join(", ")}. Pilihan: ${Object.keys(scenarios).join(", ")}`);
  process.exit(2);
}

// ---- Run ------------------------------------------------------------------
await mkdir(outDir, { recursive: true });
const profile = await mkdtemp(path.join(tmpdir(), "llm-ext-"));
const context = await chromium.launchPersistentContext(profile, {
  channel: "chromium", // new headless mode: the only headless mode that supports extensions
  headless: !headed,
  viewport: { width, height },
  deviceScaleFactor: scale,
  colorScheme: scheme,
  args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
});

let failed = false;
try {
  await mockOllama(context);
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker", { timeout: 15000 });
  const extensionId = new URL(worker.url()).host;

  for (const name of picked) {
    const page = await context.newPage();
    const problems = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(`console: ${message.text()}`);
    });
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

    try {
      await page.goto(`chrome-extension://${extensionId}/panel.html`);
      await page.waitForFunction(() => !document.body.hidden, null, { timeout: 10000 });
      await scenarios[name](page);
      await page.waitForTimeout(250); // let transitions settle
      const file = path.join(outDir, `${name}.png`);
      await page.screenshot({ path: file });
      console.log(`OK   ${name} -> ${file}`);
    } catch (error) {
      failed = true;
      const file = path.join(outDir, `${name}-FAILED.png`);
      await page.screenshot({ path: file }).catch(() => {});
      console.log(`FAIL ${name}: ${error.message.split("\n")[0]}\n     (keadaan terakhir: ${file})`);
    }
    for (const problem of problems) console.log(`     ! ${problem}`);
    await page.close();
  }
} finally {
  await context.close();
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
process.exit(failed ? 1 : 0);
