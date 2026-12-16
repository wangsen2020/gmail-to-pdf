"""Focused local fixture, run against an existing Chrome CDP port. No mailbox access."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
import pymupdf

root = Path(__file__).resolve().parents[1] / 'extension'
def source(filename):
    return (root / filename).read_text(encoding='utf8')

with sync_playwright() as pw:
    context = pw.chromium.connect_over_cdp("http://127.0.0.1:9222").contexts[0]
    page = context.new_page()
    try:
        rows = ''.join(f'<tr><td>item-{i:03}</td><td>金额 {i}</td></tr>' for i in range(150))
        page.set_content(f"""<main role="main"><h2 class=hP>Test</h2>
        <div class="a3s"><table style="width:905px;background:#fffccc"><tr><td><table>{rows}</table></td></tr></table>
        <div style="display:none">hidden</div><a href="https://example.com/">Check</a></div>
        <div class=a3s>NextMessage<img src="data:image/png;base64,AA=="></div>
        <div class=a3s hidden>collapsed</div></main>""")
        doc = page.evaluate("()=>{"+source("capture.js")+";return mailSnapshot.capture(true)}")
        assert len(doc["messages"]) == 2
        page.set_content(source('viewer.html').replace('<script src="viewer.js"></script>',''))
        page.evaluate("""doc=>{
          window.chrome.runtime = {sendMessage:async m=>{
            if (m.type==='read') return doc
            window.done=m
          }}
        }""",doc)
        page.evaluate("()=>{"+source('viewer.js')+"}")
        page.wait_for_function("window.done")
        assert page.evaluate("done.type==='ready' && done.missing"),page.evaluate('done')
        session = context.new_cdp_session(page)
        pdf = session.send("Page.printToPDF",dict(printBackground=True,preferCSSPageSize=True))
        data = pymupdf.open(stream=base64.b64decode(pdf['data']),filetype="pdf")
        text = ''.join(p.get_text() for p in data)
        assert 'item-000' in data[0].get_text(), 'Unexpected blank first page for nested layout table'
        assert all(text.count(f'item-{i:03}') == 1 for i in range(150)),text[-200:]
        assert 'NextMessage' in data[-1].get_text() and 'Check' not in data[-1].get_text()
        assert 'hidden' not in text and 'collapsed' not in text
        assert any(a.get('uri') == 'https://example.com/' for p in data for a in p.get_links())
        print(f'PASS: {len(data)} pages, 150 rows, links, hidden content, missing image, multiple messages')
    finally:
        page.close()
