;(() => {
  const $=s=>document.querySelector(s)
  const all=s=>[...document.querySelectorAll(s)]
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const labels=JSON.parse($('#home-data').textContent)
  const rtl=document.documentElement.dir==='rtl'
  const stage=$('.showroom .field')
  const touch=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||
    navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
  document.body.classList.toggle('touch',touch)
  function animate(node){
    if(!reduce.matches)node.animate([{opacity:.45,transform:'translateY(6px) scale(.984)'},{}],{duration:360,easing:'cubic-bezier(.19,.8,.22,1)'})
  }
  function swipe(node,go){
    let x,y
    node.addEventListener('touchstart',e=>{
      x=e.touches.length===1?e.touches[0].clientX:null
      y=e.touches[0].clientY
    },{passive:true})
    node.addEventListener('touchend',e=>{
      if(x==null)return
      const dx=e.changedTouches[0].clientX-x
      if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(e.changedTouches[0].clientY-y))go((dx>0?-1:1)*(rtl?-1:1))
      x=null
    },{passive:true})
  }
  const tabs=all('.studioTabs button'),phones=all('.display>div')
  const glide=$('.glide')
  let screen=0
  function moveIndicator(){
    glide.style.width=tabs[screen].offsetWidth+'px'
    glide.style.transform='translateX('+tabs[screen].offsetLeft+'px)'
  }
  function select(i){
    screen=(i+phones.length)%phones.length
    tabs.forEach((btn,j)=>{
      btn.setAttribute('aria-pressed',screen===j)
      phones[j].dataset.pos=((j-screen)*(rtl?-1:1)+phones.length)%phones.length
      phones[j].setAttribute('aria-hidden',screen!==j)
    })
    moveIndicator()
    stage.dispatchEvent(new CustomEvent('toss',{detail:screen}))
  }
  tabs.forEach((btn,i)=>{
    btn.onclick=phones[i].onclick=()=>select(i)
    btn.onkeydown=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
      e.preventDefault()
      select(screen+(e.key==='ArrowLeft'?-1:1)*(rtl?-1:1))
      tabs[screen].focus({preventScroll:true})
    }
  })
  swipe($('.display'),step=>select(screen+step))
  new ResizeObserver(moveIndicator).observe($('.studioTabs'))
  document.fonts.ready.then(moveIndicator)

  const loan=$('[data-pay=loan]'),ticket=$('[data-pay=ticket]'),reset=$('.reset')
  let step=0, other=0
  function payment(which){
    if(which==='loan')step=Math.min(2,step+1)
    if(which==='ticket')other=1
    if(which==='reset'){step=0;other=0}
    // Each locale supplies its own currency, example and grammatically complete messages.
    const [balance,first,second,note]=labels.states[step*2+other]
    const focus=document.activeElement
    const rowA=$('[data-loan]'),rowB=$('[data-ticket]')
    $('.sum').textContent=balance
    rowA.textContent=first
    rowB.textContent=second
    loan.disabled=step===2
    ticket.disabled=!!other
    reset.disabled=step+other===0
    loan.textContent=labels.loan[step]
    ticket.textContent=labels.ticket[other]
    rowA.dataset.paid=loan.disabled
    rowB.dataset.paid=ticket.disabled
    $('.samplecard').dataset.settled=step+other===3
    if(focus?.disabled)(!loan.disabled?loan:!ticket.disabled?ticket:reset).focus({preventScroll:true})
    $('.changeNote').textContent=note
    $('.samplecard').dispatchEvent(new CustomEvent('toss',{detail:which}))
  }
  loan.onclick=()=>payment('loan')
  ticket.onclick=()=>payment('ticket')
  reset.onclick=()=>payment('reset')

  // Keep currency notation in the localized HTML, including the no-script example.
  for(const section of all('.occasion')){
    const options=section.querySelectorAll('.choice button')
    const totals=section.querySelectorAll('.breakdown b')
    for(const button of options)button.onclick=()=>{
      if(button.getAttribute('aria-pressed')==='true')return
      for(const option of options)option.setAttribute('aria-pressed',option===button)
      for(const total of totals){
        const current=total.textContent
        total.textContent=total.dataset.alternate
        total.dataset.alternate=current
        animate(total)
      }
      section.querySelector('.field')?.dispatchEvent(new CustomEvent('toss',{detail:0}))
    }
  }

  function carousel(scope,count,onChange){
    const root=$(scope),arrows=root.querySelector('.arrows')
    let cursor=0
    function choose(i){
      cursor=(i+count)%count
      arrows.querySelector('span').textContent=(cursor+1)+' / '+count
      onChange(cursor)
    }
    const advance=step=>choose(cursor+step)
    arrows.firstElementChild.onclick=()=>advance(-1)
    arrows.lastElementChild.onclick=()=>advance(1)
    swipe(root,advance)
    return choose
  }
  const feats=all('.feat'),product=$('.screenbox .phone img')
  // Measure closed descriptions at the actual column width without toggling
  // the live details or moving focus. Switching slides needs no layout reads.
  const featureList=feats[0].parentElement
  function sizeFeatures(){
    const measure=document.createElement('div')
    measure.className='feat featureMeasure'
    measure.inert=true
    for(const feat of feats)measure.append(feat.querySelector('div').cloneNode(true))
    featureList.append(measure)
    const height=Math.max(...Array.from(measure.children,el=>el.getBoundingClientRect().height))
    measure.remove()
    featureList.style.setProperty('--feature-height',Math.ceil(height)+'px')
  }
  let columnWidth
  new ResizeObserver(([entry])=>{
    if(columnWidth===entry.contentRect.width)return
    columnWidth=entry.contentRect.width
    sizeFeatures()
  }).observe(featureList)
  document.fonts.ready.then(sizeFeatures)
  const feature=carousel('.screenbox',feats.length,i=>{
    feats.forEach((f,j)=>f.open=i===j)
    const {screen,alt}=feats[i].dataset
    product.src=screen
    product.alt=alt
    if(!reduce.matches)product.animate([{opacity:.45},{opacity:1}],{duration:220,easing:'ease-out'})
    $('.theatre .field')?.dispatchEvent(new CustomEvent('toss',{detail:[1,0,2,2][i]}))
  })
  feats.forEach((f,i)=>f.querySelector('summary').onclick=e=>{
    e.preventDefault()
    const y=f.getBoundingClientRect().top
    feature(i)
    const delta=f.getBoundingClientRect().top-y
    if(matchMedia('(max-width:760px)').matches&&delta<0&&f.getBoundingClientRect().top<12)
      window.scrollBy(0,delta)
  })
  const entries=all('.quote'), quotes=[0,1,3].map(i=>entries[i])
  carousel('.voices',quotes.length,i=>{
    const quote=$('.voices blockquote')
    quote.textContent=quotes[i].querySelector('p').textContent
    $('.author').textContent=quotes[i].querySelector('small').textContent
    animate(quote)
  })
  const rail=$('.allStories>div'), controls=$('.allStories .arrows')
  const stride=()=>Math.abs(entries[1].offsetLeft-entries[0].offsetLeft)
  function scrollState(){
    if(!rail.clientWidth)return
    const first=Math.round(Math.abs(rail.scrollLeft)/stride())+1
    const last=Math.min(entries.length,first+Math.floor((rail.clientWidth-1)/stride()))
    controls.querySelector('span').textContent=(first===last?first:first+'–'+last)+' / '+entries.length
    controls.firstElementChild.disabled=Math.abs(rail.scrollLeft)<1
    controls.lastElementChild.disabled=Math.abs(rail.scrollLeft)+rail.clientWidth>=rail.scrollWidth-1
  }
  controls.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>rail.scrollBy({left:(rtl?-1:1)*(i?1:-1)*stride(),behavior:reduce.matches?'instant':'smooth'}))
  new ResizeObserver(scrollState).observe(rail)
  rail.addEventListener('scroll',scrollState,{passive:true})

  for(const b of all('.qrVisible,.qr')) b.onclick=()=>$('#qr').showModal()
  $('.menu').onclick=()=>$('#menu').showModal()
  for(const modal of all('dialog'))modal.onclick=e=>{
    if(e.target===modal||e.target.closest('a,.dismiss'))modal.close()
  }
  const dock=$('.dock'),cta=$('.hero .badge'),foot=$('.foot')
  const placeDock=()=>dock.hidden=innerWidth>1024||cta.getBoundingClientRect().bottom>0||
    foot.getBoundingClientRect().top<innerHeight-65||!!document.activeElement?.closest('#import-loan-history')
  for(const type of ['scroll','resize','focusin','focusout'])addEventListener(type,placeDock,{passive:true})
  // Native anchors remain usable with JavaScript disabled, including headings
  // in the disclosures that have been carried over from the public page.
  function openHash(){
    const el=document.getElementById(location.hash.slice(1))
    if(!el)return
    const d=el.closest('details')
    for(let n=el.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS'&&n!==d)n.open=true
    if(!d)return
    const isFeature=d.classList.contains('feat')
    if(isFeature)feature(feats.indexOf(d))
    else d.open=true
    requestAnimationFrame(()=>{
      // Keep the phone in view beside the selected description.
      if(isFeature&&matchMedia('(min-width:761px)').matches)
        d.closest('.features').scrollIntoView({block:'center'})
      else d.scrollIntoView({block:'start'})
    })
  }
  addEventListener('hashchange',openHash)
  document.body.classList.add('ready')
  moveIndicator()
  placeDock()
  openHash()
  if(typeof mountMotion==='function'&&typeof detailMotion==='function'&&typeof landingSequence==='function')
    mountMotion(stage,reduce,labels)
})()
