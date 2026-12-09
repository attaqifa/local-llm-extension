# Local Page Chat

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![Chrome 116+](https://img.shields.io/badge/Chrome-116%2B-4285F4?logo=googlechrome&logoColor=white)
![Edge](https://img.shields.io/badge/Edge-supported-0078D7?logo=microsoftedge&logoColor=white)
![Ollama](https://img.shields.io/badge/LLM-Local%20Ollama-000000?logo=ollama&logoColor=white)
![Version](https://img.shields.io/badge/version-0.2.0-blue)

Local Page Chat is a Chrome and Edge sidebar for asking questions about a web page, summarizing it, or translating its text. The extension sends requests to [Ollama](https://ollama.com) on your computer at `http://127.0.0.1:11434`.

With an image-capable model such as `gemma4:e4b`, the sidebar can also read text from page images, pasted screenshots, and local image files.

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Privacy](#privacy)
- [Troubleshooting](#troubleshooting)
- [Development](#development)
- [Project structure](#project-structure)
- [Design and roadmap](#design-and-roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

- Open the sidebar from the toolbar icon or with **Alt+Shift+G** and keep the page visible.
- Read selected text first. If nothing is selected, use the main content or the page's rendered text.
- Chat with Ollama with or without sources.
- Scan one relevant page image automatically, paste a screenshot, or open a PNG, JPEG, or WebP image up to 20 MB.
- Review and edit extracted text, add notes, or open TXT and Markdown files.
- Use **Hide chat** to conceal the page title, sources, chat history, and drafts outside the message field. Reveal the latest answer when you need it.
- Work offline after installing Ollama and downloading a model.

## Requirements

| Component | Requirement |
| --- | --- |
| Operating system | The setup steps below are for Windows 10 or 11. |
| Browser | Chrome 116+ or Microsoft Edge |
| [Ollama](https://ollama.com/download/windows) | Running at `127.0.0.1:11434` |
| Model | A compatible local chat model. Use `gemma4:e4b` if you want to read images. |

## Installation

### 1. Install Ollama and download a model

1. Run the [Ollama for Windows installer](https://ollama.com/download/windows), then open **Ollama** from the Start menu.
2. If you need a chat model, pick one from the [Ollama catalog](https://ollama.com/search?c=local). To install and verify `gemma4:e4b`, run these commands in PowerShell.

   ```powershell
   ollama pull gemma4:e4b
   ollama list
   ```

[Ollama on Windows](https://docs.ollama.com/windows) · [Gemma 4 E4B](https://ollama.com/library/gemma4:e4b)

### 2. Load the extension in Chrome or Edge

1. Clone the repository, or choose **Code → Download ZIP** and extract it.

   ```powershell
   git clone https://github.com/attaqifa/local-llm-extension.git
   ```

2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `extension/` folder that contains `manifest.json`.
5. Copy the extension ID from the **Local Page Chat** card or its **Details** page. You can pin the icon from the browser's extensions menu.

[Chrome installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Edge installation guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/extension-sideloading)

### 3. Allow the extension to connect to Ollama

Add the extension's origin to the `OLLAMA_ORIGINS` environment variable. If Ollama denies the connection, **Settings** shows the full origin to copy. [Ollama origin settings](https://docs.ollama.com/faq#how-can-i-allow-additional-web-origins-to-access-ollama)

1. Quit Ollama from the system tray, or press **Ctrl+C** if you started it with `ollama serve`.
2. Open **Edit environment variables for your account** from the Start menu.
3. Under **User variables**, create or edit `OLLAMA_ORIGINS`. Use `chrome-extension://EXTENSION_ID` as its value, replacing `EXTENSION_ID` with the ID from step 2. Leave off the trailing slash. If the variable already has entries, append the new origin with a comma and no spaces. Chrome and Edge may have different extension IDs.
4. Click **OK** and reopen **Ollama** from the Start menu.

This PowerShell command sets the same variable and replaces any existing value.

```powershell
[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS", "chrome-extension://EXTENSION_ID", "User")
```

Repeat this step if the extension ID changes.

### 4. Check the connection

1. Open a web page with text. Click the **Local Page Chat** icon or press **Alt+Shift+G**.
2. The sidebar selects the model automatically if Ollama has only one compatible local chat model. Open **Settings** to choose a different model or check whether it supports images. Click **Check again** after installing a model. When a model is ready, the status reads **Connected to local Ollama.**

## Usage

### Ask about a page

1. Open the sidebar from the tab you want to read. The sidebar reads selected text if there is any, then falls back to the main content or rendered text. After changing the selection, open **Sources** and click **Rescan**.
2. When you switch tabs, click **Scan active tab**. If the browser restricts access to that tab, you can grant it through **Allow site access**.
3. In **Chat**, enter a question or instruction and click **Send**, or press **Enter**. Use **Shift+Enter** for a new line. Sending an empty message summarizes the sources, continues the existing chat if there are no sources, or starts a new conversation. Ollama replies in English by default. Ask for another language in your message.

### Read images

| Source | What to do |
| --- | --- |
| Page image | With no text selected, the sidebar scans one relevant image if it is fully visible. To try again, open **Sources** and click **Rescan**. |
| Screenshot or file | Open **Sources** and click **Add source**. Press **Ctrl+V** to paste a screenshot or choose a PNG, JPEG, or WebP file, then click **Read image**. |

Open the image source in the list to review and correct the extracted text. Later questions use the corrected version.

### Hide the chat

Turn on **Hide chat** under **Settings → Appearance**, or press **Alt+Shift+P** with the sidebar focused. Drafts disappear when the message field loses focus and return when you edit them.

Click **Show answer** to read the latest answer. Click **Hide answer** or press **Esc** to close it. The preview also closes after 30 seconds or when you switch sidebar views, tabs, or windows.

Ollama still uses your messages and selected sources locally. Turn off **Hide chat** in **Settings** to end the private conversation. Your setting carries over when you reopen the sidebar.

### Work offline

Install Ollama and download a model before going offline. Open the source page, disconnect from the internet, and use the sidebar as usual. If a page cannot load offline, use **Add source** to paste text or open a TXT or Markdown file.

## Privacy

- The extension sends model requests only to `http://127.0.0.1:11434`. The host permissions and Content Security Policy in [`manifest.json`](extension/manifest.json) restrict those connections.
- The toolbar icon and shortcut use the browser's temporary `activeTab` permission. The sidebar can ask for optional access to all sites so it can extract text and images from a tab when you choose to scan it.
- Required browser permissions are `activeTab`, `scripting`, `sidePanel`, and `storage`. The optional host permission is `<all_urls>`.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| **Connection permission required.** | Check that `OLLAMA_ORIGINS` includes the current extension ID with the `chrome-extension://` prefix. Restart Ollama from the system tray and click **Check again** in **Settings**. |
| Ollama is unreachable | Open `http://127.0.0.1:11434` in a browser tab. If the page does not load, start Ollama from the Start menu. |
| `ollama serve` cannot bind to port `11434` | Ollama is already running. Use that instance, or restart it from the system tray after changing permissions. |
| A model is missing from the list | Run `ollama list`. Install a compatible local chat model if needed, for example with `ollama pull gemma4:e4b`, then click **Check again**. |
| PowerShell does not recognize `ollama` | Reopen PowerShell after installing Ollama. |
| Tab text is missing | Browser settings pages and built-in PDF viewers restrict access. Use **Add source** to supply the text. |
| An image is missing from **Sources** | Choose a model with image support, such as `gemma4:e4b`. Scroll until the entire image is visible, then click **Rescan**. |

## Development

The extension uses HTML, CSS, and JavaScript modules without a build step. Use Node.js to run the tests and capture screenshots.

```powershell
npm install
```

```powershell
npm test
```

`npm test` runs the [Ollama client tests](tests/ollama.test.mjs) with `node:test`.

```powershell
npm run shot
```

The screenshot script loads the extension in Chromium through Playwright, mocks Ollama responses, and writes screenshots to `.shots/`.

```powershell
npm run shot -- --list
npm run shot -- --width 360 --height 700 --scale 2 chat
```

Use `--scheme dark` for the dark theme or `--headed` to watch the browser. After editing the extension, click **Reload** on its card in the browser's extensions page and reopen the sidebar from your source tab.

## Project structure

```text
.
├── extension/              # Load this folder in the browser
│   ├── manifest.json       # Manifest V3 permissions, CSP, and shortcut
│   ├── service-worker.js   # Opens the sidebar from the icon or shortcut
│   ├── panel.html/css/js    # Sidebar UI
│   ├── chat.js             # Chat and reply streaming
│   ├── private-chat.js     # Hidden chat view
│   ├── ollama.js           # Local Ollama API client
│   ├── extract-text.js     # Page text extraction
│   ├── page-image.js       # Page image selection
│   ├── image-data.js       # Image utilities
│   ├── source-list.js      # Source list and editor
│   ├── session.js          # Sidebar session context
│   └── icons/
├── scripts/shot.mjs        # Playwright screenshot script
├── tests/                  # Unit tests and browser fixture
└── DESIGN.md               # Design and implementation roadmap
```

## Design and roadmap

See [DESIGN.md](DESIGN.md) for the architecture, implementation milestones, and browser test history.

## Contributing

Issues and pull requests are welcome. Open an issue before making a large change. Run `npm test` before submitting a pull request and use [Conventional Commits](https://www.conventionalcommits.org/).

## License

This repository has no `LICENSE` file. The repository owner retains copyright.
