<img src="extension/icons/icon-128.png" width="64" height="64" alt="MailPrint 图标">

# MailPrint · Gmail 原样 PDF

版本 0.2.3，适用于桌面版 Chrome。下载 [MailPrint-0.2.3.zip](https://github.com/wangsen2020/gmail-to-pdf/releases/download/v0.2.3/MailPrint-0.2.3.zip) 并解压。打开 `chrome://extensions`，启用开发者模式，点击「加载已解压的扩展程序」，选择解压后直接包含 `manifest.json` 的目录。从源码安装时选择 `extension/`。安装或更新时通过 scripting 在已打开的 Gmail 标签页重新连接工具栏，无需重载邮件。若有未保存输入，先保存草稿或另开 Gmail 标签页。

- 打开邮件，点击 Gmail 工具栏「更多」旁的红色 PDF 图标，直接下载正文。窄窗口放不下时，入口移至右下角。
- 右键点击同一个图标，直接下载 PNG 长图。多封已展开邮件纵向拼接，常规尺寸以 2 倍分辨率输出，超长时自动降低倍率。
- 按住 Shift 点击同一个图标，添加主题、发件人和时间。时间采用 Gmail 显示的时区。
- 仅包含当前已展开的正文。需要引用内容时先展开省略号，需要会话时先展开各封邮件。每封从新页开始。附件文件、聊天窗口、草稿和 Gmail 工具栏不在导出范围内。
- 优先在宽窗口导出。按当前排版裁去多余的空白，过宽时等比缩小到 A4。分页、字体替代、动态图片及 Gmail 搜索标记可能与屏幕有差异。某些图片需要登录或受防盗链限制，图片加载失败时仍保留文字并提示缺图。

## 实现与权限

参考 XExport 的后台排版和 Chromium 原生打印流程，独立实现 Gmail 正文样式采集。临时扩展页只重建允许的排版节点，等待字体、正文图片与 CSS 背景加载后生成带链接的 PDF。邮件正文不经过第三方转换服务，不写入扩展存储。重新加载图片可能访问 Gmail 和 Google 图片代理。下载文件和下载历史由浏览器管理。

Gmail 内容脚本用于工具栏和读取已展开正文。debugger 权限用于在扩展自己的临时排版页调用 Page.printToPDF 或 Page.captureScreenshot，Chrome 可能显示调试提示。downloads 权限用于保存 PDF，同名文件自动编号。无需另开调试端口即可日常使用。

## 针对性验证

已运行的 Chrome 9222 实例可通过 python tests/pagination.py 验证嵌套表格首页和长表格分页、链接、隐藏内容、缺图和多封邮件分隔。需要 Python Playwright 和 PyMuPDF。测试使用临时空白标签和合成数据，结束后关闭。扩展不依赖 Python。

## 许可证

本项目采用 [MIT 许可证](LICENSE)。MailPrint 是独立项目，与 Google 无关联。
