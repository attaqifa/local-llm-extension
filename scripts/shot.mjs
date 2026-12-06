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
    await page.click("#open-settings");
    await page.click("#private-mode");
    await page.click("#private-write");
    const messages = await sendChat(page, () => page.locator("#private-input").press("Enter"), "#private-show-answer");
    assert.match(messages.at(-1).content, /^Sapa pengguna/);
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
