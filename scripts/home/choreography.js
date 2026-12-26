// The first two scenes share one scroll clock. The plane banks behind the
// phones and the concert ticket enters with the original loan example.
function landingSequence(groups,canMove,wakeModels){
  const clamp=x=>Math.min(1,Math.max(0,x))
  const mix=(a,b,t)=>a+(b-a)*t
  const ease=t=>t*t*(3-2*t)
  const ramp=(p,a,b)=>clamp((p-a)/(b-a))
  const hero=groups[0],story=groups[1]
  const paired=g=>g===hero||g===story
  const sizes={
    laptop:58,ticket:60,coin:49,hot_beverage:58,house:54,pizza:52,
    shopping_bags:60,speech_balloon:57,red_heart:50,bell:53,receipt:58,
    money_with_wings:60,airplane:58,dollar_banknote:58,
    taxi:78,puppy:71,car:67,calendar:59,keys:61,folder:63
  }
  function chapter(g,key,i,center){
    const {w,h,compact,count}=g
    // The two smaller examples have their own illustration area above the title.
    if(g.el.matches('.occasion')){
      const unit=Math.min(w/2,h*.85)
      return [key,w*(i?.24:.735),h*.55,unit*(i?.76:1),i?-14:4]
    }
    const s=Math.min(sizes[key]*(compact?1:1.43),paired(g)||center?Infinity:h*.94)
    const space=Math.min(compact?60:89,(w-16)/count)
    const angle=key==='pizza'?-14:i%2?-10:10
    if(paired(g)){
      const side=key==='ticket'?1:key==='coin'?-1:0
      return [key,w/2+side*space*1.13,h*.57,s,side*-10]
    }
    const offset=key==='pizza'&&!center?(compact?5:7):0
    const x=center?w*.5+(i-(count-1)*.5)*space:w-(compact?29:44)-i*space+offset
    return [key,x,Math.min(h*.48,s*.68)+(i%2?0:6),s,angle]
  }
  function distance(){
    // Use the start of the next panel, independent of the animated phones.
    const seam=story.el.getBoundingClientRect().top+scrollY
    return Math.max(330,Math.min(660,seam-innerHeight*.52))
  }
  function place(o,x,y,tilt,alpha,scale,depth){
    o.el.style.opacity=alpha.toFixed(3)
    o.el.style.pointerEvents=alpha<.77?'none':''
    o.el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${tilt}deg) scale(${scale})`
    // A soft shadow gets tighter when the object touches down.
    const step=Math.round(depth*10)
    if(step!==o.shadow){
      o.shadow=step
      o.el.style.setProperty('--depth',(step/10).toString())
    }
  }
  function draw(g){
    const p=g.p
    if(g===hero){
      // At the top, the objects are available to touch in front of the
      // phone preview. They slip behind the fan before reaching the screens.
      g.box.classList.toggle('behindPhones',p>.095)
      for(const o of g.objects){
        const {key,x,y,s}=o
        const dir=x<g.w/2?-1:1
        const a=o.a*180/Math.PI
        if(key==='airplane'){
          // Keep the nose up as the phones pass in front of the plane.
          const t=ramp(p,.025,.57),air=Math.sin(Math.PI*t)
          const px=mix(x,g.w*(g.compact?.82:.71),t*t)+s*.28*t*(1-t)
          const py=y+g.h*.66*t*t-s*.19*air
          o.dive=air
          place(o,px,py,a-3*air,1-ease(ramp(t,.76,.96)),1+.045*air-.31*t*t,1-t)
        }else if(key==='coin'){
          const t=ramp(p,.012,.51)
          const u=ease(t),air=Math.sin(t*Math.PI)
          const edge=g.w*(g.compact ? .32:.18)
          const toX=g.w/2+dir*edge
          const px=mix(x,toX,u*u)-dir*air*s*.13
          const py=mix(y,g.h*.96,t*t)
          o.dive=air
          o.roll=-145*u
          place(o,px,py,a-103*u,1-ease(ramp(t,.78,.98)),1-.19*u,1)
        }else{
          // On a wide screen the cup and banknotes settle outside the phones.
          const cup=key==='hot_beverage'
          const t=ramp(p,cup ? .05:.015,cup ? .68:.51)
          const settle=ramp(p,cup ? .68:.51,cup ? .89:.78)
          const rest=g.h-s*.49-9
          const hop=Math.sin(settle*Math.PI)*(cup?4:8)*g.bounce
          const px=mix(x,g.w*(cup ? .087:.925),ease(t))
          o.dive=Math.sin(t*Math.PI)
          place(o,px,mix(y,rest,t*t)-hop,a*(1-t*.65)+(cup?8:21)*o.dive,1,1,1-t)
        }
      }
      return
    }
    for(const o of g.objects){
      const {key,x,s}=o
      const coin=key==='coin',primary=key===story.names[0]
      const side=coin?-1:1
      const t=primary?ramp(p,.29,.70):coin?ramp(p,.285,.731):ramp(p,.39,.902)
      const air=Math.sin(Math.PI*t)
      const settle=coin?ramp(p,.731,.935):ramp(p,.902,1)
      const floor=g.h-7-s*(primary ? .395:coin ? .41:.335)
      let px=x,py,alpha=1,tilt
      if(primary){
        py=Math.max(s*.51,mix(floor-6,floor,t*t))
        tilt=mix(-8,0,ease(t))
      }else{
        const span=Math.min(g.w*.43,(g.compact?129:252))
        const start=g.w/2+side*span
        // A short roll after the first contact, with less bounce in a flick.
        const bounce=coin?Math.sin(settle*Math.PI)*6.5*g.bounce:0
        px=mix(start,x-(coin?7:0),ease(t))+(coin?7*ease(settle):0)
        py=mix(-s*.46,floor,coin?t**1.12:ease(t))-bounce
        tilt=coin?mix(-93,4,ease(t))+10*ease(settle):-9+22*Math.sin(t*6.6)*air
        alpha=ease(ramp(t,.06,.32))
      }
      o.dive=air
      o.roll=coin?mix(-112,0,ease(t)):0
      place(o,px,py,tilt,alpha,primary ? .94+.06*t:.86+.14*t,1-t)
    }
  }

  // Drag coordinates are in viewport pixels. Rotate back into the local
  // coordinate system so even a tilted ticket follows the finger accurately.
  function gesture(o,g,i){
    const el=o.el,art=el.firstElementChild
    const coin=o.key==='coin',paper=/ticket|receipt|banknote/.test(o.key)
    const heavy=/house|hot_beverage|laptop|taxi|car/.test(o.key)
    const mass=heavy?1.3:paper ? .78:1
    const resting=()=>el.style.removeProperty('z-index')
    let held,flight,echo
    const soft=(d,limit)=>limit*Math.tanh(d/limit)
    // Stay under the pointer until the last part of the available travel.
    const track=(d,limit)=>{
      const edge=limit*.6
      if(Math.abs(d)<=edge)return d
      return Math.sign(d)*(edge+soft(Math.abs(d)-edge,limit-edge))
    }
    const clear=()=>{
      held=null
      el.classList.remove('held')
      o.dragYaw=o.dragPitch=0
      art.style.translate=art.style.rotate=''
      resting()
    }
    // Read the other centres together on pickup. Pointer moves should never
    // force layout after writing the position of the artwork.
    function neighbours(a){
      const targets=[]
      for(const other of g.objects){
        if(other===o||other.el.style.pointerEvents==='none')continue
        const b=other.el.getBoundingClientRect()
        targets.push({other,x:b.left-a.left+(b.width-a.width)/2,y:b.top-a.top+(b.height-a.height)/2})
      }
      return targets
    }
    function closest(targets,x,y){
      let near,dist=Infinity
      for(const target of targets){
        const {other}=target
        const d=Math.hypot(x-target.x,y-target.y)
        if(d<dist&&d<(o.s+other.s)*.46+12){
          near=other
          dist=d
        }
      }
      return near
    }
    function reply(x,delay){
      if(held||!canMove()||flight?.playState==='running')return
      echo?.cancel()
      const duration=heavy?390:480
      o.flick={start:performance.now()+delay,progress:0,duration,direction:Math.sign(x),kind:'echo'}
      echo=art.animate([
        {translate:'0 0',rotate:'0deg'},
        {translate:`${x/mass}px ${-6/mass}px`,rotate:x+'deg',offset:.26},
        {translate:`${-x*.18}px 1px`,rotate:-x*.2+'deg',offset:.72},
        {translate:'0 0',rotate:'0deg'}
      ],{duration,delay,easing:'ease-in-out'})
      wakeModels()
    }
    function release(now,cancelled=false){
      if(!held)return
      const {dx,dy,dist,vx,last,x,y,twist,near,targets}=held
      const yaw=o.dragYaw,pitch=o.dragPitch
      clear()
      if(!canMove())return
      const isTap=dist<6&&!cancelled
      const velocity=cancelled?0:vx*Math.exp(-Math.max(0,now-last-44)/63)
      const direction=Math.abs(velocity)>.1?Math.sign(velocity):Math.sign(dx)||(i%2?-1:1)
      const force=clamp(Math.abs(velocity)/1.1)
      const power=isTap ? .74:force
      const duration=Math.round((335+force*265+(paper?62:0)+(isTap?215:0))*Math.sqrt(mass))
      const rise=(isTap?(g.main?26:15):(g.main?26:12)*force)/mass
      const run=direction*power*(g.main?20:11)
      const angle=direction*power*(o.cruise?6:paper?19:heavy?8:14)
      const yawTo=coin&&(isTap||force>.61)?direction*360:0
      o.flick={kind:'throw',duration,start:performance.now(),progress:0,
        yaw,pitch,yawTo,power,direction}
      // Damped return sampled as a continuous curve. Starting pose and
      // angular velocity depend on the point of release, not a fixed toss.
      const frames=[]
      for(let k=0;k<=32;k++){
        const t=k/32
        const fade=(1-t)**2
        const spring=fade*(1+2*t)*Math.cos(t*(2.15+force*.96))
        const arc=6.75*t*fade
        const flutter=paper?Math.sin(3*Math.PI*t)*power*fade:0
        const kick=t>.61?Math.sin((t-.61)/.39*Math.PI)*.13:0
        const tx=x*spring+run*arc+6*flutter
        const ty=y*spring-rise*(arc-kick)+4*flutter
        frames.push({translate:`${tx}px ${ty}px`,rotate:(twist*spring+angle*arc+10*flutter)+'deg'})
      }
      const hit=near||closest(targets,dx+run,dy-rise*.35)
      if(hit&&!cancelled&&(isTap||dist>8))hit.nudge(direction*(4+5*power),36)
      el.style.zIndex=4
      flight=art.animate(frames,{duration,easing:'linear'})
      flight.onfinish=resting
      wakeModels()
    }
    function down(e){
      if(!canMove()||held||e.button!==0||!e.isPrimary)return
      flight?.cancel()
      echo?.cancel()
      for(const a of art.getAnimations())a.cancel()
      o.flick=null
      const bounds=el.getBoundingClientRect()
      const m=new DOMMatrix(getComputedStyle(el).transform)
      const len=m.a*m.a+m.b*m.b||1
      held={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0,dx:0,dy:0,
        u:m.a/len,v:m.b/len,dist:0,vx:0,last:e.timeStamp,lastX:e.clientX,twist:0,
        targets:neighbours(bounds),
        grip:clamp((e.clientX-bounds.left)/bounds.width)*2-1}
      el.classList.add('held')
      el.style.zIndex=4
      el.setPointerCapture(e.pointerId)
      move(e)
    }
    function move(e){
      if(!held||held.id!==e.pointerId)return
      const h=held,now=e.timeStamp
      const raw=e.clientX-h.x0,vertical=e.clientY-h.y0
      h.dist=Math.max(h.dist,Math.hypot(raw,vertical))
      const step=now-h.last
      if(step>0){
        const blend=1-Math.exp(-step/32)
        h.vx=mix(h.vx,(e.clientX-h.lastX)/step,blend)
        h.last=now;h.lastX=e.clientX
      }
      const limit=(g.compact?132:180)/Math.sqrt(mass)
      const lift=ease(clamp(h.dist/18))
      h.dx=track(raw,limit)
      h.dy=track(vertical,g.main?79:42)-4*lift/mass
      h.x=h.dx*h.u+h.dy*h.v
      h.y=h.dy*h.u-h.dx*h.v
      h.twist=soft(h.vx*8+raw*.045-h.grip*6*lift,o.cruise?6:15)
      o.dragYaw=soft(h.dx*.94+h.grip*13*lift,66)
      o.dragPitch=soft(h.dy*.6,26)
      art.style.translate=h.x+'px '+h.y+'px'
      art.style.rotate=h.twist+'deg'
      if(!h.near&&h.dist>12)h.near=closest(h.targets,h.dx,h.dy)
      wakeModels()
    }
    el.onpointerdown=down
    el.onpointermove=move
    el.onpointerup=e=>{if(e.pointerId===held?.id)release(e.timeStamp)}
    el.onpointercancel=el.onlostpointercapture=e=>{
      if(e.pointerId===held?.id){if(held.dist<12)clear();else release(e.timeStamp,true)}
    }
    o.nudge=reply
    o.cancel=()=>{clear();flight?.cancel();echo?.cancel()}
  }

  // The amount itself stays a single live text node. The check is decorative.
  const card=document.querySelector('.samplecard')
  const sum=card.querySelector('.sum')
  const lines=Array.from(card.querySelectorAll('.ledger>div'))
  const mark=document.createElementNS('http://www.w3.org/2000/svg','svg')
  mark.setAttribute('viewBox','0 0 48 48')
  mark.setAttribute('class','paidMark')
  mark.setAttribute('aria-hidden','true')
  mark.innerHTML='<circle cx="24" cy="24" r="23"/><path d="m14 24 7 7 14-15" pathLength="1"/>'
  const records=lines.map((line,i)=>{
    const img=line.querySelector('img')
    const sprite=document.createElement('span')
    sprite.className='entryArt'
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1
    canvas.setAttribute('aria-hidden','true')
    img.replaceWith(sprite)
    sprite.append(img,canvas)
    return {key:img.dataset.mark,canvas,el:sprite,s:40}
  })
  let settleTimer
  function unfreeze(){
    story.quietUntil=0
    story.box.classList.remove('atRest')
    clearTimeout(settleTimer)
  }
  const resetCard=()=>{
    unfreeze()
    card.classList.remove('settled')
    mark.remove()
    for(const line of lines)line.classList.remove('paid')
    for(const o of records){
      o.el.classList.remove('rendered')
      for(const a of o.el.getAnimations())a.cancel()
    }
    wakeModels.entries=[]
  }
  const settle='cubic-bezier(.17,.79,.28,1)'
  function payment(which){
    const complete=card.dataset.settled==='true',reset=which==='reset'
    const index=which==='ticket'?1:0
    const now=performance.now()
    for(const a of sum.getAnimations())a.cancel()
    if(reset)resetCard()
    card.classList.toggle('settled',complete)
    lines.forEach(line=>line.classList.toggle('paid',line.querySelector('b').dataset.paid==='true'))
    if(complete)sum.append(mark)
    if(!canMove())return
    sum.animate([
      {opacity:.48,transform:'translateY(7px) scale(.965)'},
      {opacity:1,transform:complete?'translateY(-2px) scale(1.035)':'translateY(-1px)',offset:.54},
      {opacity:1,transform:'none'}
    ],{duration:complete?600:330,easing:settle})
    if(reset)return
    const row=lines[index]
    for(const a of row.getAnimations())a.cancel()
    row.animate([{backgroundColor:'#b7ebd055'},{backgroundColor:'transparent'}],{duration:530})
    wakeModels.entries=records
    for(const [j,entry] of records.entries()){
      if(!complete&&j!==index)continue
      const delay=complete?80:0,duration=complete?560:j?485:390
      entry.start=now+delay;entry.duration=duration;entry.both=complete
      for(const a of entry.el.getAnimations())a.cancel()
      const drop=entry.el.animate([
        {translate:'0 0',rotate:'0deg'},
        {translate:complete?'0 -6px':j?'0 -4px':'0 2px',rotate:complete?(j?'-6deg':'5deg'):j?'-11deg':'2deg',offset:.30},
        {translate:complete?'0 1px':'0 -1px',rotate:'0deg',offset:.71},
        {translate:'0 0',rotate:'0deg'}
      ],{delay,duration,easing:'ease-in-out'})
      drop.onfinish=()=>{if(performance.now()>=entry.start+duration-25)entry.el.classList.remove('rendered')}
    }
    if(complete){
      mark.animate([{opacity:0,transform:'scale(.45)'},{opacity:1,transform:'scale(1.07)',offset:.67},{opacity:1,transform:'none'}],
        {duration:385,delay:165,fill:'backwards',easing:settle})
      mark.querySelector('path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],
        {duration:300,delay:280,fill:'backwards',easing:'ease-out'})
      story.quietUntil=now+1660
      clearTimeout(settleTimer)
      story.box.classList.add('atRest')
      settleTimer=setTimeout(unfreeze,1660)
      for(const o of story.objects){
        o.flick=null
        const sprite=o.el.firstElementChild
        for(const a of sprite.getAnimations())a.cancel()
        sprite.animate([{translate:'0 0'},{translate:'0 -6px',offset:.33},{translate:'0 1px',offset:.74},{translate:'0 0'}],
          {duration:535,delay:80,easing:'ease-in-out'})
      }
    }else{
      const prop=story.objects[index]
      if(story.visible)prop.nudge(index?5:-4,0)
    }
    wakeModels()
  }
  return {chapter,paired,distance,draw,gesture,payment,resetCard}
}
