<p align="center"><img src="extension/icons/icon-128.png" width="88" alt="Gmail2PDF"></p>

# Gmail2PDF — Salvar e-mail do Gmail em PDF, imagem, Word e Markdown

[English](README.md) · [简体中文](README.zh-CN.md) · [Português (Brasil)](README.pt-BR.md)

**Guarde seus e-mails do Gmail no formato que precisar.**

Gmail2PDF é uma extensão de código aberto para Chrome que salva mensagens abertas do Gmail com a formatação renderizada. O PDF mantém texto selecionável e links; o PNG cria uma imagem longa.

**Clique no botão vermelho de PDF na barra da mensagem do Gmail para baixar um PDF. Clique com o botão direito no mesmo botão para escolher PDF, imagem longa PNG, Word (.doc) ou Markdown (.md).**

## Por que usar o Gmail2PDF?

Gmail2PDF é uma extensão do Chrome para guardar e-mails pessoais. Salve e-mails do Gmail em PDF diretamente em Downloads, sem diálogo de impressão, mantendo texto selecionável e links. Exporte uma mensagem longa como uma imagem PNG ou reutilize o conteúdo em Word e Markdown. A extensão converte mensagens que você abriu e expandiu no navegador.

O Chromium preserva fontes, cores, fundos e tabelas quando possível. A paginação A4, imagens remotas e quadros de animação podem variar. O Gmail já oferece Imprimir → Salvar como PDF; o Gmail2PDF adiciona download direto e um menu de formatos.

![Gmail2PDF usage — synthetic email](docs/images/usage-pt_BR.png)

Clique no ícone vermelho de PDF para baixar. Use o botão direito para escolher PDF, imagem longa PNG, Word (.doc) ou Markdown (.md). Shift + clique adiciona assunto, remetente e data ao PDF. Pelo teclado, foque o botão e pressione Shift + F10 para abrir o menu.

## Installation / Instalação / 安装

Baixe o ZIP em [Releases](https://github.com/wangsen2020/gmail-to-pdf/releases/latest), extraia, ative o modo de desenvolvedor em chrome://extensions e carregue a pasta com manifest.json. Pelo código-fonte, selecione extension/.

## Limits / Limitações / 限制

Somente mensagens abertas são incluídas. Expanda citações e mensagens da conversa antes de exportar. Anexos não são incluídos. O PDF usa páginas A4; fontes, animações e imagens remotas podem variar. O DOC é HTML compatível com Word/WPS, não DOCX; as imagens continuam remotas. O Markdown simplifica tabelas e usa links de imagens remotas. O PNG é uma imagem; mensagens muito longas podem exigir lotes menores.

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

O conteúdo não é enviado a um serviço de conversão nem armazenado pela extensão. Imagens podem acessar os proxies do Gmail/Google. debugger atua na página temporária de exportação; downloads salva arquivos; scripting reconecta abas após atualizações. A interface segue o idioma do navegador, com inglês como alternativa.

## GoodExts

O [GoodExts](https://goodexts.com) reúne extensões e ferramentas de produtividade. O Gmail2PDF está no catálogo de [ferramentas de operação](https://goodexts.com/zh/operations).

## Development

Version 0.3.1. Run targeted checks with Python Playwright and PyMuPDF installed.

```powershell
python -X utf8 tests/usage-preview.py
python tests/pagination.py
```

These checks connect to Chrome CDP on port 9222 and use synthetic temporary tabs. Runtime installation needs no Python or debugging port. Screenshots use synthetic email data.

MIT · Independent project, not affiliated with Google.
