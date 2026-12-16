const t=(key)=>chrome.i18n.getMessage(key)
const pending = new Map()
const viewer = chrome.runtime.getURL('viewer.html')
const respond = (promise, send) => promise.then(send, e=>send({error:e.message}))

async function start(doc) {
  const id = crypto.randomUUID()
  const url = viewer+'#'+id
  const tab = await chrome.tabs.create({url:'about:blank',active:false})
  return new Promise((resolve,reject)=>{
    const timer = setTimeout(()=>finish({error:t('timeout')}),45000)
    function finish(result) {
      if (!pending.delete(tab.id)) return
      clearTimeout(timer)
      chrome.tabs.get(tab.id).then(t=>{
        if (t.url===url && !t.pendingUrl) return chrome.tabs.remove(tab.id)
      }).catch(()=>{})
      resolve(result)
    }
    pending.set(tab.id,{url,doc,finish})
    chrome.tabs.update(tab.id,{url}).catch(e=>finish({error:e.message}))
  })
}
function imageClip({width,height}) {
  if (!(width>0 && height>0)) throw Error(t('dimensions'))
  const scale=Math.min(2,16000/height,16000/width,Math.sqrt(32000000/(width*height)))
  if (scale<0.5) throw Error(t('tooLong'))
  return {x:0,y:0,width,height,scale}
}
async function exportFile(tabId,job) {
  if(['doc','md'].includes(job.doc.format)) {
    const format=job.doc.format
    const content=job.content
    if(typeof content!=='string') throw Error(t('generate'))
    const mime=format==='doc'?'application/msword':'text/markdown'
    const name=job.doc.subject.replace(/[<>:"/\\|?*\x00-\x1f]/g,' ').trim().slice(0,100)||'Gmail'
    await chrome.downloads.download({url:'data:'+mime+';charset=utf-8,'+encodeURIComponent('\ufeff'+content),filename:name+'.'+format,conflictAction:'uniquify'})
    return {ok:true,missing:job.missing}
  }
  const target = {tabId}
  await chrome.debugger.attach(target,'1.3')
  const image=job.doc.format==='png'
  let file
  try {
    if ((await chrome.tabs.get(tabId)).url!==job.url) throw Error(t('changed'))
    file = image ? await chrome.debugger.sendCommand(target,'Page.captureScreenshot',{
      format:'png',fromSurface:true,captureBeyondViewport:true,clip:imageClip(job.size)
    }) : await chrome.debugger.sendCommand(target,'Page.printToPDF',{
      printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false,
      paperWidth:8.27,paperHeight:11.69,generateTaggedPDF:true
    })
  } finally {
    await chrome.debugger.detach(target).catch(()=>{})
  }
  if (!file?.data || !pending.has(tabId)) throw Error(t('generate'))
  const base = job.doc.subject.replace(/[<>:"/\\|?*\x00-\x1f]/g,' ').trim().slice(0,100)
  const filename = (base || 'Gmail')+(job.doc.archive?' - '+t('archive'):'')+(image?'.png':'.pdf')
  await chrome.downloads.download({url:(image?'data:image/png;base64,':'data:application/pdf;base64,')+file.data,filename,conflictAction:'uniquify'})
  return {ok:true,missing:job.missing}
}
chrome.runtime.onMessage.addListener((m,s,send)=>{
  if (m.type==='export' && s.url?.startsWith('https://mail.google.com/mail/') && !s.frameId) {
    respond(start(m.doc),send)
    return true
  }
  const job = pending.get(s.tab?.id)
  if (!job || s.url!==job.url) return
  if (m.type==='read') send(job.doc)
  if (m.type==='error') job.finish({error:m.error})
  if (m.type==='ready' && !job.printing) {
    job.printing=true
    job.missing=m.missing
    job.content=m.content
    job.size={width:m.width,height:m.height}
    respond(exportFile(s.tab.id,job),job.finish)
  }
})
chrome.tabs.onRemoved.addListener(id=>pending.get(id)?.finish({error:t('closed')}))
chrome.action.onClicked.addListener(tab=>chrome.tabs.sendMessage(tab.id,{type:'save'}).catch(()=>{}))

// Static content scripts only run on navigation. Reconnect existing tabs in place.
async function reconnectGmail() {
  const spec=chrome.runtime.getManifest().content_scripts[0]
  const tabs=await chrome.tabs.query({url:spec.matches})
  await Promise.all(tabs.filter(t=>!t.discarded).map(async tab=>{
    try {
      await chrome.scripting.executeScript({target:{tabId:tab.id},files:spec.js})
    } catch (error) {
      console.warn('MailPrint reconnect',tab.id,error.message)
    }
  }))
}
chrome.runtime.onInstalled.addListener(reconnectGmail)
