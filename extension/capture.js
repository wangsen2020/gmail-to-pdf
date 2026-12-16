/* Only pass inert formatting and text across the content/extension boundary. */
globalThis.mailSnapshot ??= (() => {
  const props = ('display box-sizing width min-width max-width margin padding border-top border-left border-right border-bottom border-radius border-collapse border-spacing table-layout caption-side empty-cells vertical-align background-color background-image background-position background-size background-repeat background-origin background-clip box-shadow color opacity font-family font-size font-weight font-style font-variant line-height letter-spacing word-spacing text-align text-indent text-transform text-decoration text-shadow white-space overflow-wrap word-break direction unicode-bidi list-style-type list-style-position float clear flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self justify-content gap grid-template-columns grid-template-rows object-fit object-position').split(' ')
  const tags = new Set('a abbr address article aside b bdi bdo blockquote br caption center code col colgroup dd del div dl dt em figure figcaption font footer h1 h2 h3 h4 h5 h6 header hr i img ins kbd li main mark ol p pre q s section small span strong sub sup table tbody td tfoot th thead time tr u ul wbr'.split(' '))
  function copy(el) {
    if (el.nodeType === 3) return el.data
    if (el.nodeType !== 1 || el.matches('script,style,iframe,button,input,textarea,select,object,embed,video,audio,canvas,svg,[contenteditable=true],.ajR,.yj6qo')) return null
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') return null
    const tag = tags.has(el.localName) ? el.localName : 'span'
    const css = {}
    for (const k of props) {
      const v = cs.getPropertyValue(k)
      if (v) css[k] = v
    }
    // Keep deliberate spacers and image heights. Let actual text flow across pages.
    if (tag === 'img' || el.style.height || el.hasAttribute('height') || !el.childNodes.length) css.height = cs.height
    if (cs.overflow === 'hidden') css.overflow = 'hidden'
    const attr = {}
    for (const name of ['colspan','rowspan','start','dir','lang','alt']) {
      if (el.hasAttribute(name)) attr[name] = el.getAttribute(name)
    }
    if (tag === 'a' && /^(https?:|mailto:|tel:)/i.test(el.href)) attr.href = el.href
    if (tag === 'img') attr.src = el.currentSrc || el.src
    return {tag,css,attr,children:Array.from(el.childNodes,copy).filter(x=>x!==null)}
  }

  function bodies() {
    return [...document.querySelectorAll('[role=main] .a3s')].filter(el =>
      el.offsetWidth && el.offsetHeight && !el.closest('[contenteditable=true],[aria-hidden=true]'))
  }
  function capture(archive) {
    const nodes = bodies()
    const subject = document.querySelector('[role=main] h2.hP')?.innerText || document.title.split(' - ')[0]
    const messages = nodes.map(el => {
      const msg = el.closest('.adn') || el.parentElement
      const sender = msg.querySelector('.gD')
      const date = msg.querySelector('.g3')
      // Crop blank Gmail gutters around a narrow newsletter without reflowing its tables.
      const box = el.getBoundingClientRect()
      let left = Infinity, right = -Infinity
      const walk = document.createTreeWalker(el,NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      while (walk.nextNode()) {
        const n = walk.currentNode
        let rect
        if (n.nodeType === 3) {
          if (!n.data.trim()) continue
          range.selectNodeContents(n)
          rect = range.getBoundingClientRect()
        } else {
          const s = getComputedStyle(n)
          if (!n.matches('img,hr') && s.backgroundImage === 'none' && s.backgroundColor === 'rgba(0, 0, 0, 0)' && !parseFloat(s.borderTopWidth) && !parseFloat(s.borderLeftWidth) && s.boxShadow === 'none') continue
          rect = n.getBoundingClientRect()
          if (n.matches('img') && rect.width<=4 && rect.height<=4) continue
          // An outer solid backdrop is not the width of a centered newsletter.
          if (rect.width >= box.width-1 && rect.height >= box.height*.9 &&
              s.backgroundImage === 'none' && n.matches('div,table,td') &&
              !parseFloat(s.borderLeftWidth) && !parseFloat(s.borderRightWidth)) continue
        }
        if (rect.width && rect.height) {
          left = Math.min(left,rect.left-box.left)
          right = Math.max(right,rect.right-box.left)
        }
      }
      if (right <= left) { left = 0; right = box.width }
      if (left>32 && box.width-right>32 && Math.abs(left-(box.width-right))<4) {
        left-=24
        right+=24
      }
      const width = Math.ceil(Math.max(Math.min(590,box.width),right-left))
      return {tree:copy(el),width,offset:Math.floor(Math.min(left,Math.max(0,right-width))),
        sender:[sender?.innerText,sender?.getAttribute('email')].filter(Boolean).join('  '),
        date:date?.title || date?.innerText || ''}
    })
    return {subject,messages,archive}
  }
  return {capture,bodies}
})()
