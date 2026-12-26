// A single shared WebGL context draws all visible meshes into a small atlas.
// DOM placement, clipping and vertical touch scrolling stay native to the page.
const solidIcons=(()=>{
  const defaults={ // pitch, yaw, in-plane rotation and individual framing
    coin:[12,-22,3,1.06],ticket:[15,-17,3,.99],hot_beverage:[47,-11,0,1.01],
    dollar_banknote:[21,-20,-4,.97],money_with_wings:[14,-14,6,.98],laptop:[25,-14,2,.96],
    bell:[-10,19,3,1.1],receipt:[-9,19,-4,1],shopping_bags:[13,12,-2,.97],
    house:[13,-17,-3,.94],pizza:[-13,12,27,1.02],red_heart:[-6,-19,3,1.05],
    speech_balloon:[-10,19,-6,1.04],airplane:[20,20,-32,1.02],
    puppy:[8,-15,-5,1.15],taxi:[15,-49,2,1.04],car:[18,40,-4,1.09],
    calendar:[14,24,5,1.07],keys:[10,14,-6,1.15],folder:[21,-24,4,1]
  }
  const vertex=`#version 300 es
  precision highp float;
  in vec3 position, normal;
  in vec4 color;
  in float material;
  out vec3 n, p, pos;
  out vec4 paint;
  flat out float kind;
  uniform vec4 pose;
  uniform vec2 joints;
  void main(){
    vec3 a=radians(pose.xyz), c=cos(a),s=sin(a);
    mat3 turn=mat3(c.y,0,-s.y, 0,1,0, s.y,0,c.y);
    mat3 tilt=mat3(1,0,0, 0,c.x,s.x, 0,-s.x,c.x);
    mat3 twist=mat3(c.z,s.z,0, -s.z,c.z,0, 0,0,1);
    mat3 model=twist*tilt*turn;
    p=position/320.;
    vec3 local=p,axis=normal;
    if(material>=64.){
      // Move the head and tail around their roots. Keep the face markings
      // and grain in the unposed coordinates used by the material shader.
      bool tail=material>=128.;
      float angle=radians(tail?joints.y:joints.x);
      vec2 pivot=tail?vec2(4.,-29.):vec2(0.,-8.);
      mat2 roll=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
      local.xy=pivot+roll*(local.xy-pivot);
      axis.xy=roll*axis.xy;
    }
    pos=model*local;
    n=model*axis;
    paint=color;
    kind=mod(material,64.);
    gl_Position=vec4(pos.xy*(pose.w/61.),-pos.z/96.,1.-pos.z/325.);
  }`
  const fragment=`#version 300 es
  precision highp float;
  in vec3 n, p, pos;
  in vec4 paint;
  flat in float kind;
  out vec4 outColor;
  // Soft studio illumination with tinted bounce light. No environment map,
  // specular lobe or sharp rim. Each hue stays saturated on the bright side.
  float nearBox(vec2 q,vec2 bounds,float fade){
    vec2 d=max(abs(q)-bounds,vec2(0.));
    return 1.-smoothstep(0.,fade,length(d));
  }
  float nearDisc(vec2 q,float width,float fade){
    return 1.-smoothstep(width,width+fade,length(q));
  }
  float shadow(vec3 point){
    vec2 q=point.xy+vec2(1.1,.86);
    if(kind==10.){
      float bank=0.;
      if(point.z>0.){
        bank=nearBox(q-vec2(0.,-16.),vec2(16.,1.9),6.);
        for(int k=-1;k<=1;k++)bank=max(bank,nearBox(q-vec2(float(k)*11.,-1.),vec2(1.4,13.),6.));
        bank=max(bank,nearBox(q-vec2(0.,13.),vec2(13.,1.9),6.));
      }else bank=nearDisc(q,12.,12.)*.47;
      return .41*bank+.39*smoothstep(25.,34.,length(point.xy));
    }
    if(kind==11.){
      if(point.z<0.)q.x*=-1.;
      return .27*max(max(nearBox(q-vec2(-22.,10.5),vec2(8.,2.2),4.),nearBox(q-vec2(33.,-7.),vec2(4.),4.)),
        max(nearBox(q-vec2(-15.,-7.),vec2(15.,1.),3.),nearBox(q-vec2(-15.,-14.),vec2(15.,1.),3.)));
    }
    if(kind==12.){
      float lines=nearBox(q-vec2(0,22),vec2(20,2),4.);
      for(int i=0;i<4;i++){
        vec2 row=q-vec2(0,10.-float(i)*10.);
        lines=max(lines,max(nearBox(row-vec2(-8.5,0.),vec2(11.,1.),2.6),nearBox(row-vec2(15.,0.),vec2(5.,1.),2.6)));
      }
      return point.z<0.?0.:lines*.16+.44*(1.-smoothstep(-31.,-18.,point.y));
    }
    if(kind==13.){
      float roof=smoothstep(22.,35.,abs(point.x)*.94+point.y);
      float cut=point.z>19.?max(nearBox(q-vec2(-12.,-13.),vec2(11.,16.),6.),nearBox(q-vec2(15.,-5.),vec2(7.,8.),6.)):0.;
      return .41*roof+.31*cut+.32*(1.-smoothstep(-32.,-24.,point.y));
    }
    if(kind==14.||kind==33.){
      float toppings=max(nearDisc(q-vec2(-15.,10.7),7.4,6.),max(nearDisc(q-vec2(11.,11.),10.,6.),nearDisc(q-vec2(0.,-12.),6.,6.)));
      return .34*toppings+.38*smoothstep(12.,25.,point.y+.006*point.x*point.x);
    }
    if(kind==15.&&point.z>0.){
      q.y-=4.;
      q.x-=clamp(round(q.x/14.),-1.,1.)*14.;
      return .4*nearDisc(q,3.,4.);
    }
    if(kind==16.)return .25*(1.-smoothstep(5.,11.,abs(q.x-4.)))+.12*nearDisc(q-vec2(-20,0),11.,7.);
    if(kind==17.&&point.y>-23.)return .54*nearDisc(point.xz+vec2(5.,-4.),13.,23.);
    if(kind==18.)return .43*smoothstep(14.,24.,length(point.xz+vec2(4.,-1.)));
    return 0.;
  }
  // Micro-grain stays on the object. Filter it out at landing-page scale.
  float grain(vec3 q){
    vec3 h=fract(floor(q)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z)-.5;
  }
  vec3 finish(vec3 N,vec3 base){
    float facing=clamp(N.z,0.,1.);
    float sky=dot(N,normalize(vec3(.55,.83,.48)));
    float height=clamp(.5+pos.y*.011,0.,1.);
    float tone=smoothstep(-1.12,1.1,sky*.84+.36*(height-.5)+.08);
    float contact=clamp((1.-paint.a)*1.34,0.,.82);
    if(kind==41.){
      // A corgi's white blaze tapers between the eyes and up to the crown.
      float v=p.y-10.;
      float bridge=2.95+.033*pow(max(0.,-v),2.)+.6*sin(.29*v)-2.5*smoothstep(9.,19.,v);
      float cheeks=-9.3+.015*p.x*p.x-.00003*pow(abs(p.x),4.);
      float bib=max(1.-smoothstep(bridge-.5,bridge+.5,abs(p.x+.033*v)),
                    1.-smoothstep(cheeks-.65,cheeks+.65,v));
      base=mix(base,vec3(1.,.946,.806),bib*smoothstep(4.,12.,p.z)*(1.-smoothstep(13.,19.,v)));
      float blush=length((vec2(abs(p.x),p.y)-vec2(19.,6.4))/vec2(5.4,3.));
      base=mix(base,vec3(1.,.48,.38),.75*(1.-smoothstep(.05,1.,blush))*smoothstep(10.,16.,p.z));
    }
    if(kind==43.){
      // Layered colour in the windscreens, without an environment reflection.
      float skyBand=smoothstep(1.,21.,p.y);
      base=mix(vec3(.19,.37,.68),vec3(.39,.85,1.),skyBand);
      base+=.102*smoothstep(-.35,.93,cos(p.x*.24+p.z*.18-p.y*.14));
    }
    vec3 shade=base*vec3(.61,.54,.69)+vec3(.063,.028,.072);
    vec3 high=base+(1.-base)*vec3(.26,.22,.19)*smoothstep(.12,.85,max(base.r,max(base.g,base.b)));
    vec3 col=mix(shade,base,smoothstep(.01,.69,tone));
    col=mix(col,high,smoothstep(.54,1.,tone));
    col+=vec3(.063,.036,.064)*pow(max(0.,-N.y),2.);
    col+=vec3(.038,.026,.049)*pow(1.-facing,3.);
    col*=.94+.06*facing;
    col=mix(col,col*vec3(.36,.26,.39),contact);
    float footprint=length(fwidth(p));
    float fleck=.045*grain(p*3.4)*(1.-smoothstep(.23,.65,footprint))
               +.021*grain(p*1.32)*(1.-smoothstep(.55,1.65,footprint));
    if(kind==41.||kind==42.){
      fleck*=1.36;
      col+=vec3(.095,.067,.038)*pow(1.-facing,2.6);
    }
    if(kind==44.)return base*(.91+.09*tone);
    return col+fleck;
  }
  void main(){
    vec3 N=normalize(n);
    vec3 base=paint.rgb;
    if(kind>=40.){outColor=vec4(finish(N,base),1.);return;}
    vec3 light=normalize(vec3(.78,.57,.72));
    float side=dot(N,light);
    float key=smoothstep(-.92,1.,side);
    float top=clamp(.5+pos.y*.011,0.,1.);
    float spot=1.-smoothstep(0.,1.45,length((pos.xy-vec2(32.,19.))/56.));
    float t=clamp(.57*key+.17*top+.31*spot-.08,.0,1.);
    float ao=kind>=10.?shadow(p):clamp((1.-paint.a)*1.07,0.,1.);
    vec3 dark=base*vec3(.70,.66,.79)+vec3(.04,.018,.045);
    vec3 bright=mix(base,vec3(1.),.31);
    if(base.r>.91&&base.g>.44&&base.b<.43){
      // Saffron, peach and apricot. Hue gradients continue around the bevel.
      dark=mix(vec3(.91,.35,.16),vec3(.99,.55,.16),base.g);
      bright=min(vec3(1.,1.,.67),base+vec3(.13,.22,.20));
    }
    if(base.b>.8&&base.r<.5){
      dark=vec3(.095,.23,.72)+base*.21;
      bright=min(vec3(.82,.99,1.),base+vec3(.12,.19,.1));
    }
    if(base.g>.57&&base.r<.34&&base.b<.67){
      dark=base*vec3(.65,.57,.86)+vec3(.0,.03,.02);
      bright=base+vec3(.14,.115,.09);
    }
    if(base.r>.89&&base.g<.37){
      dark=vec3(.67,.035,.155);
      bright=base+vec3(.08,.18,.115);
    }
    vec3 lit=mix(dark,base,smoothstep(-.11,.57,t));
    lit=mix(lit,bright,smoothstep(.5,1.1,t));
    if(kind==1.||kind==11.)lit=mix(vec3(.97,.525,.15),vec3(1.,.945,.38),smoothstep(.025,1.1,t));
    if(kind==10.)lit=mix(vec3(.81,.404,.135),vec3(1.,.715,.29),t);
    if(kind==11.)lit=mix(lit,vec3(1.,.93,.31),.19);
    if(kind==15.)lit=mix(vec3(.66,.55,.87),vec3(.992,.98,1.),clamp(.5*t+.36*top+.25*N.z,0.,1.));
    if(kind==3.)lit=mix(vec3(.12,.62,1.),vec3(.40,.96,1.),smoothstep(.035,.96,.48+pos.x*.009+pos.y*.009));
    if(kind==4.){
      vec3 pink=mix(vec3(.96,.07,.31),vec3(1.,.19,.20),top);
      pink=mix(pink,vec3(.84,.03,.65),pow(1.-top,2.));
      lit=mix(pink*.68,pink,smoothstep(-.55,.68,side));
      lit+=vec3(.18,.215,.205)*smoothstep(.62,.99,dot(N,normalize(vec3(.65,.35,1.))));
      lit+=vec3(.02,.0,.10)*(1.-top);
    }
    // Secondary finishes for the detailed collection. All patterns are in
    // object space, so that they turn with the form rather than the camera.
    if(kind>=20.){
      ao=clamp((1.-paint.a)*.64,0.,1.);
      if(kind==20.){
        vec2 q=p.xz+vec2(4.,0.);
        float angle=atan(q.y,q.x)*37.;
        float mask=smoothstep(-19.,-11.,p.y)*(1.-smoothstep(10.,13.,p.y))*smoothstep(19.,26.,length(q));
        float rib=pow(.5+.5*cos(angle),2.);
        lit*=1.+(.102*rib-.029)*mask*(1.-smoothstep(.8,2.8,fwidth(angle)));
        lit+=vec3(.046,.015,.059)*smoothstep(-19.,6.,p.y);
        lit*=1.-.08*smoothstep(15.,18.,p.y);
      }
      if(kind==21.){
        vec2 q=p.xz+vec2(4.,0.);
        float r=length(q);
        float foam=smoothstep(15.,21.,r+.55*sin(q.x*.5)*cos(q.y*.4));
        lit=mix(vec3(.62,.285,.139),vec3(.93,.62,.32),foam);
        lit*=.92+.11*t+.08*smoothstep(-18.,21.,p.x);
        ao=.37*smoothstep(19.,23.,r);
        lit+=.19*(1.-smoothstep(.16,.54,abs(r-20.5+.26*sin(p.z*.76))));
      }
      if(kind==22.){lit=base;ao=0.;N=vec3(0.,0.,1.);}
      if(kind==23.){
        ao*=.16;
        lit=mix(vec3(.99,.54,.105),vec3(1.,.946,.33),smoothstep(.025,1.,t));
        lit=mix(lit,vec3(1.,.66,.12),smoothstep(20.,22.,p.x)*.48);
        if(abs(p.z)<4.86)lit*=vec3(1.,.78,.57);
        if(p.z>5.)ao+=.26*nearDisc(p.xy+vec2(16.,1.),9.,8.);
      }
      if(kind==24.){
        vec2 q=vec2(p.x,(p.y-12.5)*1.05)/40.;
        float wave=sin(2.5*q.x-.5)*.23;
        lit=mix(vec3(.12,.67,1.),vec3(.43,.96,1.),smoothstep(-.6,.8,q.y-.36*q.x));
        lit=mix(lit,vec3(.22,.53,1.),smoothstep(-.05,.12,-q.y+wave-.09));
        lit=mix(lit,vec3(.4,.32,.99),smoothstep(-.17,.21,-q.y-wave*.31-.16));
        lit=mix(lit,vec3(.93,.56,1.),smoothstep(-.19,.17,-q.y+wave*.52-.52));
        ao=0.;
      }
      if(kind==25.){
        lit=mix(vec3(1.,.47,.105),vec3(1.,.944,.41),smoothstep(.06,1.,t));
        float theta=atan(p.z,p.x);
        float relief=sin((p.y-1.4*cos(theta*12.))*1.15);
        lit+=.054*relief*(1.-smoothstep(.8,1.8,abs(p.y-14.)));
        lit*=mix(vec3(1.,.82,.64),vec3(1.),smoothstep(-.6,.3,N.z));
      }
      if(kind==26.)ao=(p.z>0.?.25:0.)*nearDisc(p.xy-vec2(19.,-16.),14.,6.)+.32*(1.-smoothstep(-31.,-19.,p.y));
      if(kind==27.){
        vec2 q=vec2(p.x,p.y-31.+.00615*p.x*p.x);
        float speck=sin(q.x*.71+sin(q.y*.69))*cos(q.y*1.5+cos(q.x*.42));
        float baked=.44*smoothstep(.74,1.,speck)+.55*smoothstep(.19,1.,sin(p.x*.51)*cos(q.y*.6));
        lit=mix(lit,vec3(.93,.408,.092),baked*.52);
      }
      if(kind==28.)lit*=.94+.056*cos(5.5*p.z);
      if(kind==29.){
        float wave=.5+.5*sin(2.8*p.y+3.*sin(p.x*.61));
        lit+=.044*wave;
        ao+=.14*(1.-smoothstep(6.,12.,abs(p.x-1.)));
      }
      if(kind==30.){
        float pane=p.x+p.y;
        float stripe=smoothstep(14.,15.,pane)-smoothstep(18.,19.,pane);
        lit=mix(vec3(.11,.63,.98),vec3(.61,.92,1.),.5+.44*sin(p.y*.11));
        lit+=stripe*.115;
      }
      if(kind==33.){
        float melted=sin(p.x*.32+.87*cos(p.y*.47))*cos(p.y*.34+sin(p.x*.29));
        float bubbles=sin(p.x*1.41+sin(p.y*1.54))*cos(.79*p.y+cos(p.x*2.41));
        lit=mix(lit,vec3(1.,.63,.07),.44*smoothstep(.57,1.,melted+.075*bubbles));
        lit+=vec3(.055,.045,.081)*smoothstep(.55,.85,-melted);
        ao=shadow(p)*.68+ao*.48;
      }
      if(kind==31.){
        float toast=sin(p.x*.49+sin(p.y*.85))*cos(p.y*.64+sin(p.x*.6));
        float spots=smoothstep(.48,.93,toast);
        lit=mix(lit,vec3(.85,.37,.08),.37*spots);
        lit*=.97+.036*cos(p.y*.57)*sin(p.x*.48);
      }
      if(kind==32.){
        float spice=sin(p.x*1.8+sin(p.y*1.7))*cos(p.y*1.79+1.3*sin(p.x*1.2));
        vec3 pepper=mix(vec3(.71,.08,.16),vec3(1.,.26,.21),smoothstep(-.27,.9,side));
        lit=mix(lit,pepper,.69);
        lit+=vec3(.04,.09,.035)*smoothstep(.68,.95,spice);
      }
    }
    vec3 bounce=vec3(.12,.042,.115)*pow(max(-N.y,0.),2.)+vec3(.035,.012,.047)*pow(max(-N.x,0.),2.);
    lit+=bounce;
    lit*=.89+.11*smoothstep(.0,.82,abs(N.z));
    lit+=vec3(.064,.057,.053)*pow(max(0.,dot(N,normalize(vec3(.87,.59,1.)))),6.);
    // Gentle edge shading rather than a reflection stripe.
    lit*=.945+.055*smoothstep(-.1,.75,N.z);
    lit=mix(lit,lit*vec3(.47,.36,.49),ao);
    outColor=vec4(lit,1.);
  }`
  // Staged pages use delta-coded byte lanes. The original gallery files
  // already have the interleaved WebGL layout and pass through untouched.
  function unpackGeometry(buffer){
    const tag=new DataView(buffer).getUint32(0,true)
    if(!(tag&0x80000000))return buffer
    const count=tag&0x7fffffff
    const indices=4+14*count
    const src=new Uint8Array(buffer)
    if(count>65536||indices>src.length||(src.length-indices)%6)throw Error('Invalid mesh')
    const dst=new Uint8Array(src.length)
    new DataView(dst.buffer).setUint32(0,count,true)
    let pos=4
    for(const [begin,end,stride] of [[4,indices,14],[indices,src.length,2]]){
      for(let lane=0;lane<stride;lane++){
        let last=0
        for(let i=begin+lane;i<end;i+=stride){
          last=(last+src[pos++])&255
          dst[i]=last
        }
      }
    }
    return dst.buffer
  }
  async function expand(name,base){
    let bytes
    if(typeof iconMeshes==='undefined'){
      const response=await fetch(base+name+'.mesh',{priority:'low'})
      if(!response.ok)throw Error('No geometry for '+name)
      bytes=await response.arrayBuffer()
    }else bytes=Uint8Array.from(atob(iconMeshes[name]),c=>c.charCodeAt(0))
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return unpackGeometry(await new Response(stream).arrayBuffer())
  }
  function renderer(onLost,base=''){
    const surface=document.createElement('canvas')
    const gl=surface.getContext('webgl2',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false})
    if(!gl||typeof DecompressionStream==='undefined')return null
    surface.addEventListener('webglcontextlost',onLost??(()=>{}))
    const program=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0,0,0,0)
    const pose=gl.getUniformLocation(program,'pose')
    const joints=gl.getUniformLocation(program,'joints')
    const cache=new Map()
    function load(name){
      if(!cache.has(name))cache.set(name,expand(name,base).then(buffer=>{
        const length=new Uint32Array(buffer,0,1)[0],offset=4+length*14
        const indices=new Uint16Array(buffer,offset)
        const vao=gl.createVertexArray()
        gl.bindVertexArray(vao)
        gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buffer,4,offset-4),gl.STATIC_DRAW)
        const attr=(name,size,type,offset,norm=false)=>{
          const i=gl.getAttribLocation(program,name)
          gl.enableVertexAttribArray(i)
          gl.vertexAttribPointer(i,size,type,norm,14,offset)
        }
        attr('position',3,gl.SHORT,0)
        attr('normal',3,gl.BYTE,6,true)
        attr('color',4,gl.UNSIGNED_BYTE,9,true)
        attr('material',1,gl.UNSIGNED_BYTE,13)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
        return {vao,count:indices.length}
      }))
      return cache.get(name)
    }
    function paint(items,size){
      const cols=Math.min(items.length,3),rows=Math.ceil(items.length/cols)
      if(surface.width!==cols*size)surface.width=cols*size
      if(surface.height<rows*size)surface.height=rows*size
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      items.forEach(({model,angles,tilt=0,wag=0},i)=>{
        gl.viewport((i%cols)*size,surface.height-(1+Math.floor(i/cols))*size,size,size)
        gl.bindVertexArray(model.vao)
        gl.uniform4fv(pose,angles)
        gl.uniform2f(joints,tilt,wag)
        gl.drawElements(gl.TRIANGLES,model.count,gl.UNSIGNED_SHORT,0)
      })
      items.forEach(({canvas},i)=>{
        if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
        const pen=canvas.getContext('2d')
        pen.globalCompositeOperation='copy'
        pen.drawImage(surface,(i%cols)*size,Math.floor(i/cols)*size,size,size,0,0,size,size)
      })
    }
    return {load,paint}
  }
  return {defaults,renderer}
})()
