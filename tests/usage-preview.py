from pathlib import Path
from playwright.sync_api import sync_playwright
import json
E=Path('extension')
with sync_playwright() as pw:
 b=pw.chromium.connect_over_cdp('http://127.0.0.1:9222');p=b.contexts[0].new_page()
 try:
  for locale in ['en','pt_BR','zh_CN']:
   messages=json.loads((E/'_locales'/locale/'messages.json').read_text())
   p.set_viewport_size({'width':1000,'height':730})
   p.set_content("""<html><body style="margin:0;background:#f6f8fc;font:16px Arial;color:#202124">
   <header style="padding:24px;font-size:24px">Gmail <small style="font-size:14px;color:#697586">· Gmail2PDF demo</small></header>
   <main role="main" style="margin:0 24px;padding:20px 40px;background:white;border-radius:16px">
   <div class="G-atb" style="height:48px"><div class="G-tF"><span class="G-Ni"><button class="nf" style="border:0;background:#eee;padding:10px">•••</button></span></div></div>
   <h2 class="hP">Your monthly project update</h2><div class="adn"><p class="gD">Example Team &lt;team@example.com&gt;</p>
   <div class="a3s" style="width:720px"><div style="background:#eff3ff;padding:30px;border-radius:12px"><h1 style="color:#3447a8">Everything worth keeping.</h1>
   <p>Save an email with its formatting, images and links.</p><table style="width:100%;border-collapse:collapse"><tr><th align="left">Project</th><th align="left">Status</th></tr><tr><td style="padding:15px 0;border-bottom:1px solid #ccd3ed">Website refresh</td><td>Ready</td></tr></table>
   <p><a href="https://example.com">View project details</a></p></div></div></div>
   <p style="color:#697586;font-size:13px">Synthetic email · No personal information</p></main>
   <footer style="padding:24px 64px;font-size:20px">① Left-click → PDF &nbsp; ② Right-click → PNG / Word / Markdown</footer></body></html>""")
   p.evaluate("""messages=>{
    window.chrome={i18n:{getMessage:(key,value)=>{let s=messages[key]?.message||key;return s.replace('$VALUE$',value||'')}},
    runtime:{id:'demo',onMessage:{addListener(){}},sendMessage:async()=>({ok:true})}}
   }""",messages)
   p.evaluate((E/'capture.js').read_text())
   p.evaluate((E/'toolbar.js').read_text())
   p.locator('[data-mailprint]').click(button='right')
   p.wait_for_timeout(100)
   assert p.locator('[role=menuitem]').count()==4
   p.locator('footer').evaluate("(el,text)=>el.textContent=text",{
    'en':'① Left-click → PDF   ② Right-click → PNG / Word / Markdown',
    'pt_BR':'① Clique → PDF   ② Botão direito → PNG / Word / Markdown',
    'zh_CN':'① 左键 → PDF   ② 右键 → PNG 长图 / Word / Markdown'}[locale])
   p.screenshot(path='docs/images/usage-'+locale+'.png')
   for format in ['doc','md']:
    p2=b.contexts[0].new_page()
    try:
     doc=p.evaluate('()=>mailSnapshot.capture(false)');doc['format']=format
     p2.set_content((E/'viewer.html').read_text().replace('<script src="viewer.js"></script>',''))
     p2.evaluate("""doc=>{window.chrome={runtime:{sendMessage:async m=>{if(m.type==='read')return doc;window.result=m}}}}""",doc)
     p2.evaluate((E/'viewer.js').read_text());p2.wait_for_function('window.result')
     content=p2.evaluate('result.content')
     assert 'Website refresh' in content and 'https://example.com' in content
     assert '<script' not in content.lower()
    finally:p2.close()
   p.reload()
  print('PASS 3 locale menus and DOC/MD content')
 finally:p.close()
