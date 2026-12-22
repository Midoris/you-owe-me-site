// The opening and the example share a scroll timeline. The other groups
// settle as they enter the viewport. Gestures do not reset the timeline.
function mountMotion(field, reduce, labels) {
  const $=s=>document.querySelector(s)
  const clamp=x=>Math.min(1,Math.max(0,x))
  const groups=[]
  let paused=false
  const wakeModels=detailMotion(groups,reduce,()=>paused)
  const chapterArt=[
    ['.story',Array.from(document.querySelectorAll('.ledger img'),img=>img.dataset.mark).concat('coin').join(' ')],
    ['.theatre','bell receipt money_with_wings'],
    ['.basics','hot_beverage coin'],
    ['.paths','house pizza shopping_bags'],
    ['.proof','speech_balloon red_heart'],
    ['.bring','receipt laptop'],
    ['.faq','speech_balloon coin'],
    ['.foot','airplane ticket dollar_banknote pizza']
  ]
  const hero={box:field,main:true,p:0,visible:true}
  groups.push(hero)
  for(const [s,icons] of chapterArt) {
    const el=$(s)
    const box=document.createElement('div')
    box.className='field confetti'
    el.append(box)
    groups.push({box,el,names:icons.split(' '),p:0,visible:false})
  }
  const sequence=landingSequence(groups,()=>!paused&&!reduce.matches,wakeModels)
  const paired=sequence.paired
  // Keep scroll, idle movement and gestures on separate transform channels.
  // The first two are reversible. A gesture only interrupts the previous tap.
  function pose(el,g,key,i){
    const count=g.count
    const direction=i%2?-1:1
    const speed=5.1
    const phase=i*.79+groups.indexOf(g)*.31
    el.dataset.piece=key
    el.style.setProperty('--drift',(speed+(i%3)*.39)+'s')
    el.style.setProperty('--start',-phase+'s')
    el.style.setProperty('--tilt',direction*(3)+'deg')
    el.style.setProperty('--sway',direction*(g.main?8:4)+'px')
    // Give consecutive objects a turn, including in two-piece chapters.
    const period=g.main?10:(6.7)
    const beat=g.main?(i*5%count)/count:i/count
    el.style.setProperty('--period',period+'s')
    el.style.setProperty('--beat',((beat*period+.8)%period-period)+'s')
  }
  function ripple(g,index){
    if(reduce.matches||paused||!g.visible)return
    for(const [i,o] of g.objects.entries()){
      const d=i-index
      if(!d||Math.abs(d)>2)continue
      const distance=Math.sign(d)*(7)
      o.nudge(distance,Math.abs(d)*(70))
    }
  }
  function item(g,[key,x,y,size,tilt],i){
    const el=document.createElement('div')
    el.className='trinket'
    el.setAttribute('aria-hidden','true')
    el.style.cssText=`--delay:-${(i*1.57)%5}s;width:${size}px;height:${size}px`
    // Three-quarter view from above the right wing, nose 17° above horizontal.
    const cruise=g.main&&key==='airplane'?[21,-64,-73,1.07]:null
    el.innerHTML='<span class="sculpture"><img '+(g.main?'':'loading="lazy" ')+'decoding="async" draggable="false" alt="" data-mark="'+key+'" src="'+detailStill(cruise?'airplane-cruise':key)+'"><canvas width="1" height="1"></canvas></span>'
    pose(el,g,key,i)
    g.box.append(el)
    const img=el.firstElementChild
    const object={el,key,x,y,s:size,a:tilt*Math.PI/180,toss,cruise,
      canvas:img.lastElementChild,dragYaw:0,dragPitch:0}
    function flick(direction,duration,delay=0){
      object.flick={direction,start:performance.now()+delay,duration,progress:0}
      wakeModels()
    }
    let flight
    function toss(dir=1){
      if(reduce.matches||paused)return
      flight?.cancel()
      flick(dir,830)
      const h=Math.min(g.main?39:21,size*.68)
      const r=dir*size*(cruise?.10:.24)
      const up='cubic-bezier(.18,.72,.34,1)',down='cubic-bezier(.58,0,.83,.33)'
      flight=img.animate([
        {translate:'0px 0px',rotate:0+'deg',offset:0,easing:up},
        {translate:r+'px '+(-h)+'px',rotate:(dir*(cruise?6:30))+'deg',offset:.34,easing:down},
        {translate:'0px 0px',rotate:'-5deg',offset:.66,easing:up},
        {translate:'0px '+(-h*.22)+'px',rotate:'5deg',offset:.79,easing:down},
        {translate:'0px 0px',rotate:'0deg',offset:1}
      ],{duration:830})
    }
    sequence.gesture(object,g,i)
    return object
  }
  function placements(w,h,compact){
    const fit=(arr,scale)=>arr.map(([k,x,y,s,a])=>[k,w*x/100,y*h/100,s*scale,a])
    const scale=Math.min(1.12,w/1140)
    return compact?
      fit([['coin',10.6,14,63,12],['airplane',89.4,14.5,76,0]],Math.min(1.1,w/382,h/365)):
      fit([['hot_beverage',10,11,120,-9],['coin',5.8,61,86,13],['airplane',90,12,120,0],['dollar_banknote',94,69,96,15]],scale)
  }
  function build(g){
    const w=g.w=g.box.clientWidth,h=g.h=g.box.clientHeight
    const compact=g.compact=innerWidth<=760
    const count=g.names?.length
    g.count=count
    g.bounce=1
    g.box.classList.remove('behindPhones')
    for(const o of g.objects||[])o.cancel?.()
    const mid=g.el?.matches('.proof,.foot')
    const points=g.main?placements(w,h,compact):g.names.map((key,i)=>sequence.chapter(g,key,i,mid))
    g.box.replaceChildren()
    g.count=points.length
    g.objects=points.map((o,i)=>item(g,o,i))
    draw(g)
    wakeModels()
  }
  function draw(g){
    const {p,h,w,objects}=g
    g.box.classList.toggle('landed',p>.01)
    if(paired(g)&&!reduce.matches){sequence.draw(g);return}
    if(!g.main){
      objects.forEach(({el,x,y,s,a},j)=>{
        const t=clamp((p-j*.074)/.78)
        const fall=t<.6?(t/.6)**2:1-(1-t)*.65*Math.abs(Math.sin((t-.6)*5*Math.PI))
        const side=!!(groups.indexOf(g)%2)
        const shift=.35
        const spacing=g.compact?60:89
        const first=w*.09+(objects.length-1-j)*spacing
        const from= g.el.matches('.proof,.foot')
          ? w*.5+(j-(objects.length-1)/2)*Math.min(w*.75/(objects.length-1),spacing*1.9)
          : x+(first-x)*shift
        const airborne=reduce.matches?0:1-t
        const dx=Math.sin(t*Math.PI)*(side?12:-12)+(from-x)*airborne**1.7
        const centerY=y+(h-s*.5-y)*fall
        el.style.opacity=1
        el.style.transform=`translate3d(${x+dx}px,${centerY}px,0) translate(-50%,-50%) rotate(${a*(1-fall*1.8)+airborne*(side?-.56:.56)}rad)`
      })
      return
    }
    for(const {el,x,y,a} of objects){
      el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+a+'rad)'
    }
  }
  let raf,lastTick=0,previousY=scrollY
  const story=groups[1]
  function tick(now){
    raf=0
    let more=false
    const dt=now-lastTick>120?16.67:Math.min(54,Math.max(1,now-lastTick))
    const follow=1-Math.exp(-dt/94)
    const velocity=Math.abs(scrollY-previousY)/dt
    previousY=scrollY
    lastTick=now
    if(paused)return
    if(paired(hero)&&!reduce.matches&&(hero.visible||story.visible)){
      const dest=clamp((scrollY-4)/sequence.distance())
      const start=hero.p
      if(dest!==start||story.p!==start){
        const next=start+(dest-start)*follow
        hero.p=story.p=Math.abs(next-dest)<.00065?dest:next
        if(velocity>1.55||Math.abs(dest-start)>.54)hero.bounce=story.bounce=.12
        else if(dest<.27)hero.bounce=story.bounce=1
        draw(hero);draw(story)
        more=hero.p!==dest
      }
    }
    for(const g of groups){
      if(!g.visible||paired(g))continue
      const dest=reduce.matches?0:g.main?clamp((scrollY-4)/(g.compact?245:345)):
        clamp((innerHeight*(.83)-g.box.getBoundingClientRect().top)/Math.min(390,innerHeight*.46))
      if(g.p===dest)continue
      g.p+=follow*(dest-g.p)
      if(Math.abs(g.p-dest)<.001||reduce.matches)g.p=dest
      else more=true
      draw(g)
    }
    if(more)wake()
  }
  function wake(){if(!raf)raf=requestAnimationFrame(tick)}
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const g=groups.find(group=>group.box===entry.target)
      g.visible=entry.isIntersecting
      // A fast jump may skip most of a panel. Reset before the next entrance.
      if(!g.visible&&!paired(g)){
        g.p=entry.boundingClientRect.bottom<0&&!reduce.matches?1:0
        draw(g)
      }
      g.box.classList.toggle('asleep',!g.visible)
      if(g.visible)wakeModels()
    }
    wake()
  },{rootMargin:'0px'})
  const sizes=new ResizeObserver(entries=>{
    for(const entry of entries){
      const g=groups.find(group=>group.box===entry.target)
      if(g.w!==g.box.clientWidth||g.h!==g.box.clientHeight||g.compact!==(innerWidth<=760))build(g)
    }
    wake()
  })
  for(const g of groups){
    build(g)
    visible.observe(g.box)
    sizes.observe(g.box)
    g.box.addEventListener('toss',e=>{
      const i=e.detail%g.objects.length||0
      g.objects[i].toss()
      ripple(g,i)
    })
    if(g.el?.matches('.theatre'))g.el.addEventListener('click',e=>{
      if(e.target.closest('summary,.arrows button')){
        const active=[...g.el.querySelectorAll('.feat')].findIndex(f=>f.open)
        const i=[1,0,2,1][active]??1
        g.objects[i].toss()
        ripple(g,i)
      }
    })
  }
  $('.samplecard').addEventListener('toss',e=>{
    sequence.payment(e.detail)
  })
  {
    const section=s=>groups.find(g=>g.el?.matches(s))
    for(const [selector,control] of [['.faq','summary'],['.paths','summary'],['.proof','summary,.arrows button']]){
      const g=section(selector)
      g.el.addEventListener('click',e=>{
        if(!e.target.closest(control))return
        const i=selector==='.proof'?1:0
        g.objects[i].toss()
        ripple(g,i)
      })
    }
    const control=document.createElement('button')
    control.className='idleSwitch'
    control.type='button'
    function syncControl(){
      const label=paused?labels.resume:labels.pause
      control.title=label
      control.setAttribute('aria-label',label)
      control.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paused?'M8 5l11 7-11 7Z':'M9 6v12M15 6v12')+'"/></svg><span>'+label+'</span>'
      document.body.classList.toggle('stillIcons',paused)
      wakeModels()
    }
    const small=matchMedia('(max-width:760px)')
    const locate=()=>small.matches?$('#menu .badge').before(control):$('.getapp').before(control)
    control.onclick=e=>{
      e.stopPropagation()
      paused=!paused
      if(paused)for(const g of groups)for(const o of g.objects){
        o.flick=null
        o.cancel?.()
        for(const a of o.el.firstElementChild.getAnimations())if(!a.animationName)a.cancel()
      }
      syncControl()
      wake()
    }
    small.addEventListener('change',locate)
    locate()
    syncControl()
  }
  addEventListener('scroll',wake,{passive:true})
  addEventListener('resize',wake)
  reduce.addEventListener('change',()=>{for(const g of groups){g.p=0;build(g)}wake()})
  wake()
}
