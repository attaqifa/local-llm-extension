# Ollama extension design

This Manifest V3 extension is designed for daily use in Chrome and Edge on Windows. It opens a sidebar, reads the active tab, scans relevant images, and uses a local model such as `gemma4:e4b` to answer questions and work with sources.

[Windows installation and Ollama permissions](README.md)

## Sidebar workflow

1. Click the extension icon or press `Alt+Shift+G` to open the sidebar in the same browser window.
2. Show the tab title and a reading status. Once the text is ready, the user can ask a question or open **Sources** to check it.
3. If a suitable image is available, scan the most relevant one and add its transcription to **Sources**. The user can choose another image or work with the page text while the scan runs.
4. The planned Daily profile prepares sources and waits for a question or tool selection. The Quick Answer profile can answer questions from the page automatically. For a multiple-choice question, start with the letter and answer text, then give a short reason.
5. If the user switches tabs, indicate that the sources came from the previous tab. Scan the new tab from the sidebar, the toolbar icon, or the shortcut. **Rescan** reads the current source tab again while browser permission is still valid.

### Layout

- Use a white reading area with thin gray dividers, dark text, and system fonts. Show the tab title and domain above the single-column results.
- **Sources** is where users review text and add manual input. The original workflow called for **Scan options** to switch extraction modes, rescan, or select an area. **Settings** contains the model selector, **Thinking**, and Ollama status. Connection or model errors include an action to open Settings.
- Keep the message field and the **Send** or **Stop** button at the bottom as results scroll. The planned tool picker includes **Summarize** and **Explain**. **Enter** sends the message, and **Shift+Enter** adds a line.
- Fit the browser's sidebar width and let controls wrap at 320 pixels.

## Tools and settings

| Tool | Behavior |
| --- | --- |
| Read tab | Read the main text by default in the original design. Other modes read selected text, the visible viewport, or all rendered page text. |
| Manage sources | Review, edit, reorder, remove, or copy source excerpts. Combine page text, notes, and image transcriptions. |
| Ask about a page | Answer from the active sources, accept follow-up questions, and show which sources were sent. |
| Work with text | **Answer question**, **Summarize**, **Explain**, and **Translate** share the source editor and request flow. |
| Scan images | Scan on open. The design also covers choosing a page image, selecting a tab area, capturing the viewport, pasting a screenshot, and opening a local PNG, JPEG, or WebP file. |
| Review transcription | Ask Gemma to transcribe an image so the user can edit or copy the result and use the corrected text in later questions. |
| Add text | Type or paste text, or open a local TXT or Markdown file and add it to the current sources. |

- The Daily profile uses the main text and scans one suitable image automatically. If the main text is empty, it uses the rendered page text. The user starts the conversation.
- Quick Answer tries selected text, then the main text. Include one automatically selected image in the same request as the question when available. Return a text-based answer if the image cannot be captured.
- Review Transcription puts editable image text first. Click **Answer** to use the final text.
- Users can edit or duplicate profiles, choose sources and fallback order, set the text limit, select zero to three automatic images, set the reply language, and add instructions. A profile can match an exact hostname. A manual choice for the session takes precedence over the hostname rule, which takes precedence over the default profile.
- Advanced settings cover the local model, context and output limits, `temperature`, `think` on supported models, and `keep_alive`. Use a combined source limit of 6,000 characters, concise English replies, `think: false`, and `keep_alive: "5m"` as initial settings.

## Architecture and data flow

### Tab and browser lifecycle

- Use HTML, CSS, and JavaScript modules with no build step. Keep the manifest and browser assets in `extension/`. Use `sidePanel`, `activeTab`, `scripting`, and `storage`, with a host permission for `127.0.0.1`. The CSP limits connections to `http://127.0.0.1:11434`. [Chrome Side Panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) · [Edge Sidebar](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar) · [activeTab permission](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- The service worker handles toolbar and keyboard shortcuts. Call `chrome.sidePanel.open({ windowId })` in the gesture handler before other asynchronous work. Pass `windowId`, `tabId`, and `requestId` through `chrome.storage.session` so a new or already open sidebar can receive them. If the browser's sidebar picker opens the extension without tab access, tell the user how to open it from the source tab.
- Run extraction in the main frame with `chrome.scripting.executeScript`. Tie each result to its `windowId`, `tabId`, `documentId`, and `requestId`. Stop previous work when the source changes. After document navigation, validate the document again before capturing images or running automatic actions. Apply each result only to the session and document that started it.
- For main text, check `main`, `[role="main"]`, and `article` in that order. Preserve headings, paragraphs, lists, table rows, and option labels in DOM order. Use rendered text and skip navigation, footers, hidden elements, and values typed into forms. Tell the user when the context limit cuts text. Manual input is available for browser pages, built-in PDFs, and other inaccessible tabs.

### Image scanning

- List rendered images in the main content, including `<img>`, `<canvas>`, and content SVGs. Rank visible images near the main text first. Skip identifiable icons, avatars, small logos, and decorative images. Show all candidates regardless of how many are scanned automatically.
- Crop selected images from a single viewport screenshot. Wait for the viewport to settle after the sidebar opens, then verify the active tab, document identity, scroll position, and viewport size before and after capture. Convert CSS coordinates using the bitmap-to-viewport scale. If the area moves, discard the capture and retry once after it settles. Ask the user to bring images fully into view or select an area manually. [Viewport capture API](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-captureVisibleTab)
- Process only the selected crop. For **Select area**, remove the selection overlay before capture and support cancellation with `Esc`. In the Daily profile, **Scan image** asks Gemma to read labels, numbers, and relevant visual details. Scanned text can be used in follow-up questions. **Include original image** is for questions that depend on visual details.
- Run one Ollama job per sidebar. A text-only question takes priority over an unfinished automatic scan. In Quick Answer, send the image and question together so the model reads the image once.

### Sessions, models, and local data

- Keep sources in an ordered list with a type, label, text, and optional image attachment. Keep conversations and scan results in sidebar memory. Store only settings in `chrome.storage.local`. Discard temporary content when the session closes or the source changes. [Extension storage](https://developer.chrome.com/docs/extensions/reference/api/storage)
- Call `POST /api/chat` at `http://127.0.0.1:11434`. Use `GET /api/tags` to list models and `POST /api/show` to check capabilities such as vision and thinking control. For image requests, send base64 bytes in `messages[].images`. Read the NDJSON stream incrementally and display `message.content`. [Ollama Chat API](https://docs.ollama.com/api/chat) · [Model capabilities](https://docs.ollama.com/api-reference/show-model-details) · [Image input](https://docs.ollama.com/capabilities/vision)
- Build the prompt from the user's chosen instructions and label page excerpts, file contents, and transcriptions as source data. Render replies as plain text or sanitized Markdown. Tools such as **Summarize** and **Translate** change the prompt. Browser actions stay under the extension UI's control.
- Use `AbortController` for **Stop**, sidebar closure, and source changes. Provide messages and actions for connection failures, rejected origins, missing models, models without image support, corrupt images, and interrupted streams. Keep extracted text if an image scan fails.

## Implementation milestones

Work through the milestones in order. Record actual results and flag checks that still require a browser or local Ollama. Use a local fixture with known text, multiple-choice questions, and labeled images.

### 1. Sidebar and tab reading

- [x] Set up the manifest, service worker, shortcut, and white sidebar. Show sidebar and source statuses and handle opening from the icon and shortcut.
- [x] Add main text, selection, viewport, and full-page extraction modes with a preview and **Rescan**.
- [x] Verify that the sidebar opens and shows the active tab's text in Chrome and Edge. Check two windows, tab changes during loading, multiple-choice questions, form inputs, and restricted pages.

Open `chrome://extensions` or `edge://extensions`, turn on developer mode, and choose **Load unpacked**. Select `extension/`, open a web page, and use the **Local Page Chat** icon or `Alt+Shift+G`.

Chrome 158 and Edge 158 on Windows passed checks for the toolbar action, four reading modes, rescans, the 6,000-character limit, multiple-choice text, tables, excluded form inputs, document navigation, restricted pages, built-in PDFs, and separate sources in two windows. Delayed scan results were discarded after tab switches. The tests used the [local fixture](tests/fixture.html). The physical keyboard shortcut worked in Chrome. It still needs verification in Edge because the Windows automation could not confirm the test tab URL.

### 2. Local chat and text tools

- [x] Connect to Ollama, discover local models, stream answers, and support cancellation. Implement page questions, question answering, summarization, explanation, and translation on the same request flow.
- [x] Add source management, follow-up questions, and manual text or file input. Keep extracted sources when the connection fails.
- [x] Verify the text workflow with the internet disconnected and Ollama running. Check cancellation, partial replies, server shutdown, rejected origins, and missing models.

Reload the extension, start Ollama, and open **Local Page Chat** from a web page. This milestone used `gemma4:e4b` as the default model. Choose a model and adjust **Thinking** in **Settings**. For models that support both modes, the browser saves **On** or **Off** and uses it for later requests. Thinking starts off. Use **Add source** to enter text or select a TXT or Markdown file. The order in **Sources** determines which text fits in the combined 6,000-character limit.

If Ollama rejects the origin, use the extension ID from the sidebar or the browser's extension manager. Stop the running Ollama instance and run the following in PowerShell. For two IDs, separate the origins with a comma. [Ollama origin settings](https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama)

```powershell
$env:OLLAMA_ORIGINS = "chrome-extension://<EXTENSION_ID>"
$env:OLLAMA_NO_CLOUD = "1"
ollama serve
```

Chrome 158 and Edge 158 on Windows received answers from `gemma4:e4b` on the local fixture, with external web access and Ollama cloud features disabled. A mock server exercised five text tools, follow-up questions, source changes, cancellation, partial replies, unreachable server errors, rejected origins, missing models, and the 6,000-character limit in both browsers. Run the client tests with `node --test tests/ollama.test.mjs`.

### 3. Image scanning and tools

- [x] Start with one fully visible image in the main content. Crop it, ask a local vision model to read it, and add an editable transcription at the top of **Sources**. A user question stops an automatic scan in progress.
- [x] Accept clipboard screenshots and PNG, JPEG, or WebP files in **Add source**. Allow editing the transcription like any other source.
- [x] Add **Select area** for the active tab, with `Esc` cancellation and position checks before and after capture.
- [ ] List image candidates, let users choose one, and add full-viewport capture.
- [ ] Add direct image reading, transcription review, and requests that combine images with text. Give user questions priority over automatic scans.
- [ ] Verify one scan on opening an image-heavy page. Test diagrams, empty or clipped images, offscreen images, browser zoom and Windows scaling, tab switches during capture, and edited transcriptions. Verify that text-only pages skip image capture.

**Initial scan.** Chrome 158 and `gemma4:e4b` on CPU read `MERAPI 2970` from a cropped test diagram with external web access blocked and Ollama cloud disabled. A Chrome mock also checked crop dimensions, the use of corrected transcriptions, text-only pages, and question priority during a scan. The Edge test profile failed to start, so its initial scan still needs verification.

**Manual image input.** Chrome 158 and `gemma4:e4b` on CPU read `MERAPI 2970` from a pasted screenshot with external web access blocked and Ollama cloud disabled. A Chrome mock also checked JPEG and WebP, corrupt file rejection, cancellation, Markdown input, and the use of corrected transcriptions.

**Area selection.** Chrome 158 and `gemma4:e4b` on CPU read `MERAPI 2970` from a selected page area with external web access blocked and Ollama cloud disabled. A Chrome mock verified crop dimensions at 100% and 125% browser zoom with Windows display scaling at 125%, removal of the selection overlay before capture, and cancellation with `Esc`, the sidebar button, and a tab switch.

### 4. Profiles, performance, and installation

- [ ] Add profiles and hostname rules. Document **Load unpacked** in Chrome and Edge, `OLLAMA_ORIGINS` for each browser's extension ID, and local Ollama settings. Explain that Ollama and the model must be installed before offline testing. [Ollama FAQ](https://docs.ollama.com/faq)
- [ ] Measure time to first text and time to completion. Test ordinary text, screenshots of Indonesian and English text, tables, diagrams, and formulas. Record results for a newly loaded model and a model already in memory.
- [ ] Verify offline tab reading, image scanning, and chat in both browsers. Check connection restrictions, data retention, profile precedence, keyboard use, and different sidebar widths.

### Later work on OCR and a mini popup

- [ ] Measure direct image reading before considering dedicated local OCR. Use about five seconds to the first reply from a loaded model as an initial target, with answer accuracy taking priority. If direct reading is consistently slower on screenshots of printed text, compare it with local Tesseract.js (`ind` and `eng`) followed by text-only Gemma. Add dedicated OCR if it reduces median time to first reply by at least 20% while preserving accuracy on important details. Keep Gemma Vision available for diagrams and formulas. [Local Tesseract.js installation](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md)
- [ ] Once the daily sidebar workflow is stable, add an optional mini popup that reuses profiles, extraction, and the Ollama client. Choose its dimensions during implementation.
