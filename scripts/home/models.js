// Keep the DOM physics and the projection of each object separate. The image
// stays visible until the first WebGL frame, including during a cold load.
function detailStill(key){
  return '/assets/home/objects/'+key+'.webp'
}
function detailMotion(groups,reduce,isPaused) {
  let engine,failed=false,frame=0,last=0,time=0
  // Let the product screens and CTA paint first. On a constrained
  // connection the same WebP poses still participate in the scroll physics.
  const network=navigator.connection
  const save=network?.saveData||['slow-2g','2g'].includes(network?.effectiveType)
  let ready=!document.body.classList.contains('release')
  function schedule(){
    const start=()=>{ready=true;wake()}
    if(window.requestIdleCallback)window.requestIdleCallback(start,{timeout:600})
    else requestAnimationFrame(()=>requestAnimationFrame(start))
  }
  if(!ready&&!save){
    if(document.readyState==='complete')schedule()
    else window.addEventListener('load',schedule,{once:true})
  }
  const rad=Math.PI*2
  function stop(){
    failed=true
    for(const g of groups)for(const o of g.objects||[])o.el.classList.remove('rendered')
  }
  function active(){
    return ready&&!save&&document.body.dataset.icons==='detail'&&!failed&&!reduce.matches&&!isPaused()&&!document.hidden
  }
  function wake(){
    if(!active()||frame)return
    frame=requestAnimationFrame(paint)
  }
  function prepare(o){
    if(o.loading||!o.canvas)return
    o.loading=true
    engine.load(o.key).then(model=>{o.model=model;wake()},()=>{o.loading=false;o.unavailable=true})
  }
  function angles(o,g,i,index){
    const [pitch,yaw,roll,scale]=o.cruise??solidIcons.defaults[o.key]
    const dir=i%2?1:-1,phase=i*.79+index*.31
    const t=time*(.86+.07*(i%3))+phase
    const quiet=g.quietUntil>performance.now()
    const held=o.el.classList.contains('held')
    // Schedule an occasional larger gesture, one object at a time.
    const period=g.main?11.8:9.6
    const beat=(g.main?i*5:i)%g.count/g.count
    const travel=o.dive??Math.sin(Math.PI*g.p)
    const special=o.flick?.kind
    const clock=(time/period+1-beat+.062)%1
    const masked=quiet||held||special||travel>.02
    // Do not cut into a coin flip when a touch begins or when a throw
    // finishes. Let it complete, then wait for its next turn.
    if(clock>.35)o.skip=!!masked
    if(masked&&clock<.02)o.skip=true
    const cycle=o.skip?0:clock
    const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
    const high=Math.sin(Math.PI*ease(cycle/.23))
    const turn=Math.sin(rad*ease(cycle/.32))
    const lift=travel
    const toss=special?0:o.flick?.progress||0
    const jump=Math.sin(Math.PI*ease(toss))
    const spin=o.flick?.direction||dir
    let x=4.5*Math.sin(t),y=10*Math.sin(t*.88+.25),z=2.3*Math.cos(t)
    if(special){
      const {progress:f,direction,power,yaw,pitch,yawTo}=o.flick
      const arc=6.75*f*(1-f)**2
      if(special==='throw'){
        y+=yaw*(1-ease(f))+yawTo*ease(f)+direction*power*arc*(o.key==='ticket'?43:19)
        x+=pitch*(1-ease(f))+power*arc*10
      }else y+=direction*arc*13
    }
    // A tap adds depth to the toss. A drag follows the finger, while
    // vertical pans remain available for ordinary scrolling.
    y+=(o.roll??0)+(o.cruise?9:dir*28)*lift+spin*jump*58+o.dragYaw
    x+=lift*13*Math.sin(i+1)+jump*12+o.dragPitch
    let pulse=1,rise=0,run=0
    const reaction=Math.sin(Math.PI*(o.flick?.progress||0))
    switch(o.key){
      case 'puppy':
        o.tilt=high*8+reaction*11
        o.wag=Math.sin(cycle*rad*8)*high*15+Math.sin(rad*2.25*(o.flick?.progress||0))*reaction*21
        pulse-=Math.abs(o.tilt)*.003
        y+=turn*9
        break
      case 'taxi':case 'car':{
        const facing=o.key==='car'?1:-1
        run=facing*(turn*5+reaction*7)
        y-=facing*high*12
        z+=facing*turn*3
        rise=(high+reaction)*Math.abs(Math.sin(t*7))*3
        break
      }
      case 'keys':
        z+=Math.sin(cycle*rad*6)*high*16
        y+=turn*16
        break
      case 'calendar':case 'folder':
        x-=high*12
        y+=turn*18
        rise=high*5
        break
      case 'coin':
        y+=360*(ease((cycle-.025)/.18)+spin*ease(toss))
        rise=high*9
        break
      case 'bell':
        z+=Math.sin(cycle*rad*11)*19*high
        y+=turn*10
        break
      case 'red_heart':
        pulse+=.12*Math.sin(rad*ease(cycle/.26))**2
        break
      case 'hot_beverage':
        x+=8*high;y+=23*turn;z-=7*high;rise=high*5
        break
      case 'ticket':case 'receipt':case 'dollar_banknote':
        y-=32*turn;z-=6*turn;rise=high*7
        break
      case 'airplane':case 'money_with_wings':
        if(o.cruise){
          // Keep the fin up and the engines below the wings, even on a flick.
          x=15*Math.tanh((x+4*high)/15)
          y=20*Math.tanh((.55*y+5*turn)/20)
          z+=2*turn
          rise=high*6
          break
        }
        z+=10*turn;x+=10*high;y+=27*turn;rise=high*10
        break
      case 'laptop':case 'house':
        y+=32*turn;rise=high*5
        break
      default:
        x+=7*high;y+=25*turn;z-=6*turn;rise=high*6
    }
    // The page uses the same camera framing as the gallery. Only the
    // wrapper rises so that a jump doesn't clip the model at the canvas edge.
    const offset=run.toFixed(3)+'px,'+(-rise).toFixed(3)+'px'
    if(offset!==o.offset){
      o.canvas.style.transform='translate('+offset+')'
      o.offset=offset
    }
    if(quiet&&!held&&!special)return [pitch,yaw,0,scale]
    return [pitch+x,yaw+y,roll+z,(o.key==='money_with_wings' ? .94 : scale)*pulse]
  }
  // The same mesh and light rig are used at the smaller ledger scale.
  // Idle rows use the pre-rendered pose and do not keep the GPU running.
  function ledger(now,items){
    for(const entry of wake.entries||[]){
      const f=(now-entry.start)/entry.duration
      if(!entry.start||f<0||f>=1){
        entry.el.classList.remove('rendered')
        continue
      }
      if(!entry.model){if(!entry.unavailable)prepare(entry);continue}
      const [pitch,yaw,roll,s]=solidIcons.defaults[entry.key]
      const swing=Math.sin(Math.PI*f)**2
      const bank=entry.both?12:entry.key==='ticket'?42:8
      const angles=[pitch+swing*(entry.key==='laptop'?11:4),yaw+bank*swing,roll*(1-swing),s]
      items.push({...entry,angles})
    }
  }
  function paint(now){
    frame=0
    if(!active()){last=0;return}
    const visible=groups.filter(g=>g.visible&&g.objects?.length)
    const paying=wake.entries?.some(o=>o.start&&now<=o.start+o.duration)
    if(!visible.length&&!paying){last=0;return}
    if(!engine){
      try{engine=solidIcons.renderer(stop,'/assets/home/objects/')}catch{return stop()}
      if(!engine)return stop()
    }
    // Paint every refresh. A millisecond threshold can skip a full frame
    // even on a 60 Hz screen. Keep motion speed independent of refresh rate.
    time+=last?Math.min(now-last,65)/1000:0
    last=now
    const items=[]
    ledger(now,items)
    let largest=0
    for(const group of visible){
      const index=groups.indexOf(group)
      for(const [i,o] of group.objects.entries()){
        if(!o.model){if(!o.unavailable)prepare(o);continue}
        if(o.el.style.opacity==='0')continue
        if(o.flick){
          o.flick.progress=Math.min(1,Math.max(0,(now-o.flick.start)/o.flick.duration))
          if(o.flick.progress===1)o.flick=null
        }
        largest=Math.max(largest,o.s)
        items.push({canvas:o.canvas,model:o.model,angles:angles(o,group,i,index),el:o.el,tilt:o.tilt,wag:o.wag})
      }
    }
    if(!items.length){if(paying)wake();return} // the mesh promises schedule another frame
    const px=Math.ceil(Math.min(256,Math.max(112,largest*Math.max(2,devicePixelRatio)))/16)*16
    try{engine.paint(items,px)}catch{return stop()}
    for(const it of items)if(!it.el.classList.contains('rendered'))it.el.classList.add('rendered')
    wake()
  }
  document.addEventListener('visibilitychange',wake)
  return wake
}
