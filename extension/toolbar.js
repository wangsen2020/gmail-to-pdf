;(() => {
if (globalThis.mailPrintActive) return
globalThis.mailPrintActive=true
const host=document.createElement('span')
host.dataset.mailprint=chrome.runtime.id
const reset='mailprint-reset-'+chrome.runtime.id
window.dispatchEvent(new Event(reset))
document.querySelectorAll('[data-mailprint="'+chrome.runtime.id+'"]').forEach(el=>el.remove())
host.style.cssText='display:inline-flex;position:relative;z-index:5;height:20px;vertical-align:middle;align-items:center;margin-inline:3px'
const root=host.attachShadow({mode:'closed'})
const t=(key,value)=>{try{return chrome.runtime?.id ? chrome.i18n.getMessage(key,value) : ''}catch{return ''}}
const btn=document.createElement('button')
const style=document.createElement('style')
style.textContent=`
button{display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:50%;color:#c5221f;background:transparent;cursor:pointer;padding:0}
button:hover,button:focus-visible{background:#fce8e6}
button:focus-visible{outline:2px solid #1967d2}
button:disabled{opacity:.6;cursor:progress}
`
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
svg.setAttribute('viewBox','0 0 24 24')
svg.setAttribute('width',23)
svg.setAttribute('height',23)
svg.setAttribute('aria-hidden','true')
const path=document.createElementNS(svg.namespaceURI,'path')
path.setAttribute('fill','currentColor')
path.setAttribute('d','M4 2h11l5 5v4h-2V8h-5V4H6v7H4zM4 21v-9h5v6H6v3zm2-5h1v-2H6zm4 5v-9h4l1 1v7l-1 1zm2-2h1v-5h-1zm4 2v-9h5v2h-3v2h2v2h-2v3z')
svg.append(path)
btn.append(svg)
const label=t('save')
btn.setAttribute('aria-label',label)
root.append(style,btn)
const tip=document.createElement('div')
tip.style.cssText='position:fixed;z-index:2147483647;background:#303134;color:white;border-radius:5px;padding:7px 11px;font:13px/20px Arial,sans-serif;pointer-events:none;max-width:85vw'
tip.textContent=t('tip')
btn.setAttribute('aria-description',tip.textContent)
function show() {
  const r=btn.getBoundingClientRect()
  document.body.append(tip)
  tip.style.top=(r.bottom+tip.offsetHeight+6>innerHeight?r.top-tip.offsetHeight-5:r.bottom+4)+'px'
  tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-5,r.left+18-tip.offsetWidth/2))+'px'
}
btn.onmouseenter=btn.onfocus=show
btn.onmouseleave=btn.onblur=()=>tip.remove()
let toast
function notify(text) {
  toast?.remove()
  const box=toast=document.createElement('div')
  box.style.cssText='position:fixed;bottom:24px;left:24px;max-width:80vw;z-index:2147483647;background:#303134;color:white;border-radius:6px;padding:10px 14px;font:14px/22px Arial,sans-serif;display:flex;align-items:center;gap:15px'
  box.setAttribute('role','status')
  const close=document.createElement('button')
  close.style.cssText='color:white;border:none;background:none;font-size:20px;cursor:pointer'
  close.setAttribute('aria-label',t('dismiss'))
  close.textContent='×'
  close.onclick=()=>box.remove()
  box.append(text,close)
  document.body.append(box)
  setTimeout(()=>box.remove(),5500)
}
async function save(archive=false,format="pdf") {
  if (btn.disabled) return
  tip.remove()
  btn.disabled=true
  try {
    const doc=mailSnapshot.capture(archive)
    if (!doc.messages.length) return notify(t('open'))
    doc.format=format
    const type=format.toUpperCase()
    notify(t('preparing',type))
    const result=await chrome.runtime.sendMessage({type:'export',doc})
    if (!result?.ok) throw Error(result?.error||t('retry'))
    notify(result.missing ? t('missing') : t('download',type))
  } catch(e) {
    notify(/context invalidated/i.test(e.message)
      ? t('updated')
      : t('failed',e.message))
  }
  finally { btn.disabled=false }
}
const menu=document.createElement('div')
menu.setAttribute('role','menu')
menu.setAttribute('aria-label',t('formats'))
menu.style.cssText='position:fixed;z-index:2147483647;background:white;color:#202124;border:1px solid #dadce0;border-radius:8px;padding:5px;min-width:230px;font:14px Arial,sans-serif'
for (const format of ['pdf','png','doc','md']) {
  const item=document.createElement('button')
  item.setAttribute('role','menuitem')
  item.textContent=format==='pdf'?'PDF':t(format)
  item.style.cssText='display:block;width:100%;text-align:start;padding:10px;border:0;border-radius:4px;background:white;color:#202124;cursor:pointer;font:inherit'
  item.onmouseenter=()=>item.style.background='#f1f3f4'
  item.onmouseleave=()=>item.style.background='white'
  item.onclick=()=>{menu.remove();save(false,format)}
  menu.append(item)
}
function closeMenu(e) {if (!menu.contains(e.target) && !host.contains(e.target)) menu.remove()}
document.addEventListener('pointerdown',closeMenu)
menu.onkeydown=e=>{
  const items=[...menu.children],i=items.indexOf(document.activeElement)
  if(e.key==='Escape'){menu.remove();btn.focus()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}
}
function showMenu() {
 tip.remove()
 const r=btn.getBoundingClientRect()
 document.body.append(menu)
 menu.style.left=Math.max(5,Math.min(innerWidth-menu.offsetWidth-5,r.left))+'px'
 menu.style.top=(r.bottom+menu.offsetHeight+5>innerHeight?r.top-menu.offsetHeight-5:r.bottom+5)+'px'
 menu.firstElementChild.focus()
}
btn.onkeydown=e=>{if(e.key==='F10'&&e.shiftKey){e.preventDefault();showMenu()}}
btn.oncontextmenu=e=>{
  e.preventDefault()
  e.stopPropagation()
  showMenu()
}
btn.onclick=e=>{e.stopPropagation();save(e.shiftKey)}
chrome.runtime.onMessage.addListener(m=>{if(m.type==='save') save()})
// 0.1/0.2.0 hosts had no id and their observers can reinsert them after reload.
function hideLegacyButton() {
  for (const el of document.querySelectorAll('.G-tF > span:empty:not([data-mailprint]),body > span:empty:not([data-mailprint])')) {
    const s=el.style
    if (s.display!=='inline-flex' || s.alignItems!=='center') continue
    const inline=s.position==='relative' && s.zIndex==='5' && s.marginInline==='3px' && ['20px','36px'].includes(s.height)
    const compact=s.position==='fixed' && s.zIndex==='1000' && s.right==='16px' && s.bottom==='80px' && s.borderRadius==='50%'
    if (inline || compact) s.display='none'
  }
}
function sync() {
  if (!globalThis.mailPrintActive) return
  hideLegacyButton()
  const bar=[...document.querySelectorAll('.G-atb')].find(x=>x.offsetWidth)
  const group=bar?.querySelector('.nf')?.closest('.G-Ni')
  const anchor=group || bar?.querySelector('.G-tF')?.lastElementChild
  if (!anchor || !mailSnapshot.bodies().length) {host.remove();tip.remove();return}
  const compact=anchor.getBoundingClientRect().right+49>Math.min(innerWidth,bar.getBoundingClientRect().right)
  if (compact) {
    if (host.parentNode!==document.body) {
      document.body.append(host)
      host.style.cssText='display:inline-flex;position:fixed;right:16px;bottom:80px;z-index:1000;background:white;border:1px solid #dadce0;border-radius:50%'
    }
  } else if (host.parentNode!==anchor.parentNode || host.previousElementSibling!==anchor && host.previousElementSibling?.style.display!=='none') {
    host.style.cssText=inlineStyle
    anchor.after(host)
  }
}
const inlineStyle=host.style.cssText
window.addEventListener('resize',sync)
let timer
const observer=new MutationObserver(()=>{
  if (!timer) timer=setTimeout(()=>{timer=null;sync()},200)
})
observer.observe(document.body,{childList:true,subtree:true})
const route=()=>setTimeout(sync,300)
window.addEventListener('hashchange',route)
window.addEventListener(reset,()=>{
  globalThis.mailPrintActive=false
  observer.disconnect()
  clearTimeout(timer)
  window.removeEventListener('resize',sync)
  window.removeEventListener('hashchange',route)
  host.remove()
  tip.remove()
  toast?.remove()
  menu.remove()
  document.removeEventListener('pointerdown',closeMenu)
},{once:true})
sync()
})()
