const assets = new Map()
// Animated marketing graphics can start with a solid fade-in frame.
// Sample the already displayed Gmail proxy GIF and freeze a nonblank frame.
async function freezeGif(img) {
  if (!globalThis.ImageDecoder || !/^https:\/\/[^/]+\.googleusercontent\.com\/.*\.gif(?:[?#]|$)/i.test(img.src)) return
  const response=await fetch(img.src,{credentials:'omit',signal:AbortSignal.timeout(6500)})
  if (!response.ok || !response.headers.get('content-type')?.includes('image/gif')) return
  const decoder=new ImageDecoder({type:'image/gif',data:await response.arrayBuffer()})
  try {
    await decoder.tracks.ready
    const count=decoder.tracks.selectedTrack.frameCount
    if (count<2) return
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    for (const frameIndex of [0,Math.min(8,count-1),Math.min(24,count-1)]) {
      const {image}=await decoder.decode({frameIndex})
      try {
        if (image.displayWidth*image.displayHeight>4000000) return
        canvas.width=image.displayWidth
        canvas.height=image.displayHeight
        ctx.drawImage(image,0,0)
      } finally { image.close() }
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
      let low=765,high=0
      for(let i=0;i<pixels.length;i+=124){
        const value=pixels[i]+pixels[i+1]+pixels[i+2]
        low=Math.min(low,value)
        high=Math.max(high,value)
      }
      if (high-low>90) {
        if (frameIndex) {
          img.src=canvas.toDataURL()
          await img.decode()
        }
        return
      }
    }
  } finally { decoder.close() }
}
function decode(img) {
  if (!assets.has(img.src)) assets.set(img.src,img.decode().then(()=>freezeGif(img).catch(()=>{})).catch(()=>false))
}
function render(n) {
  if (typeof n==='string') return document.createTextNode(n)
  const el = document.createElement(n.tag)
  for (const [k,v] of Object.entries(n.css)) el.style.setProperty(k,v)
  for (const [k,v] of Object.entries(n.attr)) el.setAttribute(k,v)
  if (n.tag==='img') decode(el)
  for (const [,url] of (n.css['background-image']||'').matchAll(/url\("([^"]+)"\)/g)) {
    const img = new Image()
    img.src=url
    decode(img)
  }
  for (const child of n.children) el.append(render(child))
  return el
}
async function run() {
  const doc = await chrome.runtime.sendMessage({type:'read'})
  document.title=doc.subject
  const image=['png','doc','md'].includes(doc.format)
  if (image) {
    Object.assign(document.body.style,{
      width:Math.max(...doc.messages.map(m=>m.width))+'px',
      padding:'16px',display:'flow-root'
    })
  }
  for (const m of doc.messages) {
    const page = document.createElement('article')
    page.style.width=(image?m.width:Math.min(716,m.width))+'px'
    if (image && document.querySelector('article')) page.style.marginTop='32px'
    if (doc.archive) {
      const header=document.createElement('header')
      const title=document.createElement('h1')
      title.textContent=doc.subject
      const meta=document.createElement('small')
      meta.textContent=[m.sender,m.date].filter(Boolean).join('  ·  ')
      header.append(title,meta)
      page.append(header)
    }
    const clip=document.createElement('div')
    clip.style.overflow='clip'
    clip.style.width=m.width+'px'
    if (!image) clip.style.zoom=Math.min(1,716/m.width)
    const body=render(m.tree)
    body.style.margin='0'
    body.style.marginLeft=-m.offset+'px'
    clip.append(body)
    page.append(clip)
    document.body.append(page)
  }
  const results=await Promise.race([Promise.all(assets.values()),new Promise(resolve=>setTimeout(()=>resolve(null),22000))])
  const missing=!results || results.includes(false)
  await document.fonts.ready
  // Keep compact data rows together; newsletter layout rows may span pages.
  if (!image) for (const row of document.querySelectorAll('tr')) {
    if (!row.querySelector('table') && row.getBoundingClientRect().height <= 120) row.style.breakInside='avoid'
  }
  await new Promise(resolve=>setTimeout(resolve,180))
  const {width,height}=document.body.getBoundingClientRect()
  let content
  if(doc.format==='doc') content='<!doctype html><html><head><meta charset="utf-8"></head><body>'+document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/gi,'')+'</body></html>'
  if(doc.format==='md') {
    function md(n) {
      if(n.nodeType===3) return n.textContent.replace(/([\\`*_\[\]])/g,'\\$1')
      if(n.nodeType!==1 || n.matches('script,style')) return ''
      const text=[...n.childNodes].map(md).join('')
      if(n.tagName==='IMG') return n.src?'!['+(n.alt||'')+']('+n.src+')':''
      if(n.tagName==='A') return n.href?'['+text+']('+n.href+')':text
      if(n.tagName==='BR') return '\n'
      if(/^H[1-6]$/.test(n.tagName)) return '\n'+ '#'.repeat(Number(n.tagName[1]))+' '+text+'\n\n'
      if(n.matches('b,strong')) return '**'+text+'**'
      if(n.tagName==='LI') return '\n- '+text.trim()
      if(n.matches('td,th')) return text+' | '
      return n.matches('div,p,article,tr,table,ul,ol,blockquote')?'\n'+text+'\n':text
    }
    content=md(document.body).replace(/\n{3,}/g,'\n\n').trim()
  }
  chrome.runtime.sendMessage({type:'ready',missing,content,width:Math.ceil(width),height:Math.ceil(height)})
}
run().catch(e=>chrome.runtime.sendMessage({type:'error',error:e.message}))
