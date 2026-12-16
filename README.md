<p align="center"><img src="extension/icons/icon-128.png" width="88" alt="Gmail2PDF"></p>

# Gmail2PDF — Save Gmail Emails as PDF, Images, Word and Markdown

[English](README.md) · [简体中文](README.zh-CN.md) · [Português (Brasil)](README.pt-BR.md)

**Save Gmail messages in a format you can keep.**

Gmail2PDF is a small open-source Chrome extension for saving expanded Gmail messages with their rendered styles. PDF keeps selectable text and links; PNG captures a continuous image.

**Left-click the red PDF button in the Gmail message toolbar to download a PDF. Right-click the same button to choose PDF, PNG long image, Word (.doc) or Markdown (.md).**

## Why use Gmail2PDF?

Gmail2PDF is a personal email export tool for Chrome. Save Gmail as PDF directly to Downloads without a print dialog, keep selectable text and clickable links, or save a long email as one continuous PNG image. Word and Markdown exports make email content easier to reuse. It converts the message bodies you have opened and expanded in your browser.

Rendering preserves colors, fonts, backgrounds and tables where supported by Chromium. A4 pagination, remote images and animation frames can differ from the original email. Gmail already supports Print → Save as PDF; Gmail2PDF adds direct downloads and a convenient format menu.

![Gmail2PDF usage — synthetic email](docs/images/usage-en.png)

Left-click the red PDF button to download PDF. Right-click it to choose PDF, PNG long image, Word (.doc) or Markdown (.md). Shift + left-click adds subject, sender and date to PDF. Keyboard users can focus the button and press Shift + F10 to open the menu.

## Installation / Instalação / 安装

Download the ZIP from [Releases](https://github.com/wangsen2020/gmail-to-pdf/releases/latest), unzip it, enable Developer mode at chrome://extensions, and load the folder containing manifest.json. For source installs select extension/.

## Limits / Limitações / 限制

Only expanded message bodies are included. Expand quoted text and conversation messages first. Attachments are excluded. PDF uses A4 pagination; fonts, animation frames and remote images may differ. DOC is HTML compatible with Word/WPS, not DOCX, and images remain remote references. Markdown is a text representation, with simplified tables and remote image links. PNG is rasterized; extremely long messages may need smaller batches.

## Source code / Código-fonte / 源码导航

| File | Responsibility |
| --- | --- |
| [capture.js](extension/capture.js) | Read expanded Gmail bodies, copy computed styles and crop blank gutters. |
| [toolbar.js](extension/toolbar.js) | PDF button, format menu, keyboard access and progress feedback. |
| [viewer.js](extension/viewer.js) | Rebuild inert content, wait for images/fonts, serialize DOC and Markdown. |
| [viewer.html](extension/viewer.html) | A4 print layout and page rules. |
| [worker.js](extension/worker.js) | Export jobs, native PDF/PNG capture, downloads and reconnect after updates. |
| [_locales](extension/_locales) | Chrome language messages for en, pt_BR and zh_CN. |
| [pagination.py](tests/pagination.py) | Focused nested-table pagination and content checks. |
| [usage-preview.py](tests/usage-preview.py) | Synthetic screenshots, localized menus and DOC/MD checks. |

## Privacy and languages / Privacidade e idiomas / 隐私与语言

Email bodies are not sent to a conversion service or stored by the extension. Loading images can contact Gmail/Google image proxies. debugger accesses the temporary extension export page; downloads saves files; scripting reconnects open Gmail tabs after updates. UI follows the browser language, with English fallback.

## GoodExts

[GoodExts](https://goodexts.com) publishes browser extensions and productivity tools. Gmail2PDF has a regular listing in [Operations tools](https://goodexts.com/zh/operations).

## Development

Version 0.3.1. Run targeted checks with Python Playwright and PyMuPDF installed.

```powershell
python -X utf8 tests/usage-preview.py
python tests/pagination.py
```

These checks connect to Chrome CDP on port 9222 and use synthetic temporary tabs. Runtime installation needs no Python or debugging port. Screenshots use synthetic email data.

MIT · Independent project, not affiliated with Google.
