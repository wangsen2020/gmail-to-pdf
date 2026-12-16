<p align="center"><img src="extension/icons/icon-128.png" width="88" alt="Gmail2PDF"></p>

# Gmail2PDF — Gmail 邮件导出 PDF、长图、Word 和 Markdown

[English](README.md) · [简体中文](README.zh-CN.md) · [Português (Brasil)](README.pt-BR.md)

**把 Gmail 邮件保存成方便留存的格式。**

Gmail2PDF 是轻量开源 Chrome 插件，读取已展开邮件的实际样式。PDF 保留可选择文字与链接，PNG 保存连续长图。

**左键点击 Gmail 邮件工具栏里的红色 PDF 按钮，直接下载 PDF；右键点击同一个按钮，选择 PDF、PNG 长图、Word（.doc）或 Markdown（.md）。**

## 为什么使用 Gmail2PDF？

Gmail2PDF 是面向个人邮件留存的 Chrome 插件。直接把 Gmail 邮件保存为 PDF，省去打印对话框，保留可选择文字和可点击链接；也可把长邮件保存为一张 PNG 长图，或导出 Word、Markdown 复用正文。插件转换用户当前打开并已展开的邮件正文。

使用 Chromium 渲染，尽量保留字体、颜色、背景和表格。A4 分页、远程图片和动画帧可能与原邮件不同。Gmail 本身支持打印另存 PDF，Gmail2PDF 增加直接下载和多格式菜单。

![Gmail2PDF usage — synthetic email](docs/images/usage-zh_CN.png)

左键点击红色 PDF 图标直接下载。右键打开格式菜单，选择 PDF、PNG 长图、Word（.doc）或 Markdown（.md）。Shift + 左键添加主题、发件人和时间。键盘聚焦按钮后可按 Shift + F10 打开菜单。

## Installation / Instalação / 安装

从 [Releases](https://github.com/wangsen2020/gmail-to-pdf/releases/latest) 下载 ZIP 并解压，在 chrome://extensions 开启开发者模式，加载包含 manifest.json 的文件夹。源码安装请选择 extension/。

## Limits / Limitações / 限制

只包含已展开的正文，引用和会话需先展开，不导出附件。PDF 按 A4 分页，字体、动画帧和远程图片可能有差异。DOC 是兼容 Word/WPS 的 HTML 文档，并非 DOCX，图片仍引用远程地址。Markdown 是文本表示，表格简化，图片使用远程链接。PNG 为位图，超长邮件可能需要分批。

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

正文不上传第三方转换服务，也不写入扩展存储。加载图片可能访问 Gmail/Google 图片代理。debugger 用于临时导出页，downloads 用于保存文件，scripting 用于升级后重连 Gmail。界面跟随浏览器语言，支持英语、巴西葡萄牙语、简体中文，其他语言回退英语。

## GoodExts

[GoodExts 官网](https://goodexts.com) 提供浏览器插件和效率工具。Gmail2PDF 普通收录于 [运营工具](https://goodexts.com/zh/operations)。

## Development

Version 0.3.1. Run targeted checks with Python Playwright and PyMuPDF installed.

```powershell
python -X utf8 tests/usage-preview.py
python tests/pagination.py
```

These checks connect to Chrome CDP on port 9222 and use synthetic temporary tabs. Runtime installation needs no Python or debugging port. Screenshots use synthetic email data.

MIT · Independent project, not affiliated with Google.
