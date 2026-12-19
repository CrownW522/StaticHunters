// Local battle animation. All coordinates below are in the source sheets' pixel space.
// Drawing is cosmetic: it never calls the combat RNG or delays inputs.
const actors=(()=>{
 const frames={}
 function load(name,path){
  const img=new Image()
  img.onload=()=>{frames[name]=img;wake()}
  img.src='pixel/'+path+'.png'
 }
 const cast=make('ally'),enemy=make('rival')
 let frame=0,last=-100
 function make(id){
  const node=$(id),canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  node.append(canvas)
  return {node,canvas,g:canvas.getContext('2d'),action:null}
 }
 function wake(){if(!frame)frame=requestAnimationFrame(draw)}
 function reset(){
  for(const a of [cast,enemy]){
   a.action=a.reaction=null
   a.canvas.style.translate=''
   a.node.classList.remove('rigged')
  }
  wake()
 }
 function act(incoming,kind,heavy=false){
  const a=incoming?enemy:cast
  a.action={kind,heavy,start:effects.now()}
  wake()
 }
 function draw(time){
  frame=0
  const low=effects.reduced(),playing=phase==='play'
  if(!playing&&!cast.action&&!enemy.action)return
  if(effects.active())return
  if(!low)wake()
  if(time-last<(cast.action||enemy.action?26:64)&&!low)return
  last=time
  sync(effects.now(),low)
 }
 function sync(time,low=false){
  paint(cast,time,low)
  paint(enemy,time,low)
 }
 function recoil(s){
  const target=s.foe>=0?cast:enemy
  const impulse=s.blocked?5:s.kill?85:s.finisher?51:s.heavy?36:24
  target.reaction={start:effects.now(),kill:s.kill,blocked:s.blocked,dx:s.dx*impulse,dy:s.dy*impulse}
  act(s.foe<0,s.kill?'fall':s.blocked?'block':'hurt',s.heavy)
 }
 // The impact pose is locked in simulation time. Only opaque sprite pixels
 // are bleached. The marker and the UI remain fully legible.
 function react(a,time){
  const r=a.reaction
  if(!r)return
  const ms=Math.max(0,time-r.start),f=Math.min(1,ms/(r.kill?370:255))
  const amount=r.kill?1-(1-f)**3:Math.sin(f*Math.PI)*(1-f)**2*3.25
  a.canvas.style.translate=Math.round(amount*r.dx)+'px '+Math.round(amount*r.dy+(r.kill?f*f*68:0))+'px'
  if(!r.kill&&f>=1){a.reaction=null;a.canvas.style.translate='';return}
  const {g,canvas}=a
  g.save();g.resetTransform()
  if(!r.blocked&&ms<36){
   g.globalCompositeOperation='source-atop'
   g.globalAlpha=1-ms/36;g.fillStyle='#ffffff'
   g.fillRect(0,0,canvas.width,canvas.height)
  }
  if(r.kill&&ms>80){
   // Rows fragment in a deterministic order as the body falls.
   const q=Math.min(1,(ms-80)/250)
   g.globalCompositeOperation='destination-out'
   for(let y=0;y<canvas.height;y+=6){
    const cut=canvas.width*(1.6*q-.6*((y*73%107)/107))
    if(cut>0)g.fillRect(r.dx>0?0:canvas.width-cut,y,Math.ceil(cut),6)
   }
  }
  g.restore()
 }
 // Key poses align the full extension with the 255ms contact in effects.js.
 function sample(a,time,low){
  const p=a.action,ms=p?Math.max(0,time-p.start):0
  const kind=p?.kind,hit=kind==='hurt'||kind==='fall'||kind==='block'
  const duration=hit?(p.heavy?470:360):kind==='cast'?540:595
  if(low||!p||ms>=duration){
   a.action=null
   return {kind:'idle',pull:0,strike:0,hurt:0,guard:0,ms:0}
  }
  const ramp=(from,to)=>Math.min(1,Math.max(0,(ms-from)/(to-from)))
  const pull=hit?0:ramp(0,105)-ramp(146,220)
  const strike=hit?0:ramp(140,225)-ramp(315,duration)
  const recoil=hit?ramp(0,64)-ramp(130,duration):0
  return {kind,ms,pull,strike,hurt:kind==='block'?0:recoil,guard:kind==='block'?recoil:0}
 }
 const cells=[[1036,189,500,680],[0,0,627,557],[627,0,627,557],[0,561,612,693],[614,561,640,693]]
 function paint(a,time,low){
  const isHero=a===cast,id=isHero?heroId:Number(a.node.dataset.enemy)
  const pose=sample(a,time,low)
  const sheet=isHero?(id?frames.aoi:frames.heroes):id?frames.foes:frames.cast
  if(!sheet||!Number.isInteger(id)||low){a.node.classList.remove('rigged');return}
  const [x,y,w,h]=isHero?[0,0,550,680]:cells[id]
  const {canvas,g}=a
  const wide=Math.round(w*1.5)
  if(canvas.width!==wide||canvas.height!==h){canvas.width=wide;canvas.height=h;g.imageSmoothingEnabled=false}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height)
  // Extra overscan permits blades and wing tips to sweep outside the rest pose.
  g.setTransform(.5,0,0,.5,(wide-w/2)/2-x/2,h/4-y/2)
  const t=time*.001
  if(isHero)heroPose(g,id,pose,t)
  else if(!id)scout(g,pose,t)
  else if(id===1)twins(g,pose,t)
  else if(id===4&&chapter===2&&frames.medusa)medusa(g,pose,t)
  else if(id===4)seraph(g,pose,t)
  else armored(g,id,pose,t)
  react(a,time)
  a.node.classList.add('rigged')
 }
 function hinge(g,x,y,angle,fn){
  g.save();g.translate(x,y);g.rotate(angle);g.translate(-x,-y);fn();g.restore()
 }
 function part(g,sheet,xy){
  g.save();g.beginPath();g.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
  g.closePath();g.clip();g.drawImage(sheet,0,0);g.restore()
 }
 function lens(g,x,y,r,color){
  const glow=g.createRadialGradient(x,y,0,x,y,1.3*r)
  glow.addColorStop(0,'#fff');glow.addColorStop(.23,'#fff');glow.addColorStop(.43,color)
  glow.addColorStop(.63,color+'aa');glow.addColorStop(1,color+'00')
  g.fillStyle=glow;g.fillRect(x-r*1.3,y-r*1.3,r*2.6,r*2.6)
 }
 function scout(g,{pull,strike,hurt},t){
  const ship=frames.cast,beat=Math.sin(t*4)
  g.translate(22*pull-92*strike+64*hurt,16*beat-33*pull+18*strike)
  hinge(g,1260,550,.04*beat+.26*pull-.21*strike+.4*hurt,()=>{
   for(const side of [-1,1]){
    const left=side<0,x=left?1156:1366
    hinge(g,x,532,side*(.13*beat+.67*pull-.62*strike+.7*hurt),()=>{
     hinge(g,x,556,-side*(.24*beat+.76*strike),()=>{
      part(g,ship,left?[1072,544,1154,568,1183,661,1099,653]:[1370,645,1393,570,1455,550,1455,652])
     })
     part(g,ship,left?[1040,423,1165,455,1163,578,1144,575,1052,531]:[1364,582,1369,467,1525,424,1515,538,1382,583])
    })
   }
   part(g,ship,[1160,462,1190,296,1341,292,1373,462,1364,575,1371,622,1300,685,1226,685,1160,588])
   g.save();g.translate(0,10*beat+24*strike)
   g.drawImage(ship,1206,686,133,93,1206,686,133,93);g.restore()
   // Open the optical iris and extend its barrel.
   const aim=5*Math.sin(t*2)-18*strike
   lens(g,1230+aim,543,39+11*strike-14*pull,hurt?'#ff9835':'#ff208b')
  })
 }
 function twins(g,{pull,strike,hurt},t){
  for(const side of [-1,1]){
   const left=side<0,x=left?182:448,beat=Math.sin(t*3+side*1.4)
   const travel=strike*(left?1:.78)
   g.save()
   g.translate(side*(16*beat+41*pull-74*travel+55*hurt)-94*travel,beat*23+side*(75*travel-48*pull))
   hinge(g,x,296,side*(.1*beat+.26*pull-.4*travel+.5*hurt),()=>{
    const ox=left?30:318
    g.drawImage(frames.foes,ox,98,284,288,ox,98,284,288)
    hinge(g,x,387,side*(-.16*beat+.55*travel),()=>{
     g.drawImage(frames.foes,ox,386,284,149,ox,386,284,149)
    })
    if(pull||travel||hurt)lens(g,x-14*travel,302,24+19*travel,hurt?'#ff5676':'#65fbff')
   })
   g.restore()
  }
 }

 function seraph(g,{pull,strike,hurt},t){
  const s=frames.foes,beat=Math.sin(t*2.7),flare=pull+strike*.48
  g.translate(25*pull-67*strike+70*hurt,18*beat-48*pull+25*hurt)
  // The crown lifts before the two arms conduct the beam.
  g.save();g.translate(0,9*beat-41*flare+21*hurt)
  part(g,s,[776,560,1085,560,1085,692,991,692,989,653,951,642,932,621,905,644,873,653,873,690,776,690])
  g.restore()
  for(const side of [1,-1]){
   g.save()
   if(side<0){g.translate(1862,0);g.scale(-1,1)}
   hinge(g,831,751,.13*beat-.52*pull+.72*strike-.63*hurt,()=>{
    hinge(g,812,762,-.12*beat+.39*strike,()=>{
     part(g,s,[620,845,776,761,824,756,808,810,724,884,700,970,620,941])
    })
    part(g,s,[614,607,766,639,808,694,836,701,869,724,867,770,841,788,810,788,749,797,622,820])
   })
   g.restore()
  }
  part(g,s,[702,903,789,895,821,855,848,854,867,880,914,856,1001,874,1034,851,1061,862,1080,904,1169,910,1169,1225,702,1225])
  hinge(g,931,866,.07*beat-.13*strike+.25*hurt,()=>{
   part(g,s,[844,813,863,760,890,743,864,690,905,661,930,622,965,664,997,694,971,740,1017,779,982,817,963,810,979,883,908,953,876,861,904,809,889,788])
   for(const side of [1,-1]){
    g.save()
    if(side<0){g.translate(1862,0);g.scale(-1,1)}
    hinge(g,892,777,.11*beat-.48*pull+.88*strike-.55*hurt,()=>{
     part(g,s,[837,822,874,782,894,775,896,800,864,844,842,835])
     hinge(g,856,826,.78*pull-.32*strike+.43*hurt,()=>{
      part(g,s,[751,845,846,816,863,840,822,855,806,866,759,909])
     })
    })
    g.restore()
   }
   lens(g,931,782,13+18*flare,hurt?'#f94974':'#77faff')
  })
 }

 function armored(g,id,p,t){
  const s=frames.foes,{pull,strike,hurt}=p,b=Math.sin(3*t)
  if(id===2){
   g.translate(-82*strike+50*hurt,0)
   for(const side of [1,-1]){
    g.save()
    if(side<0){g.translate(1836,0);g.scale(-1,1)}
    hinge(g,845,375,side*(.18*pull+.22*strike),()=>{
     part(g,s,[791,325,857,312,890,350,892,407,855,425,798,416,785,382])
     hinge(g,847,413,-side*(.24*pull+.34*strike),()=>{
      part(g,s,[722,491,776,472,756,423,807,404,886,424,898,550,712,550])
     })
    })
    g.restore()
   }
   g.translate(14*pull-25*strike,5*b+22*pull+8*hurt)
   hinge(g,946,340,.12*pull-.12*strike+.21*hurt,()=>{
    part(g,s,[694,1,1198,1,1198,252,1147,268,1122,248,1067,255,1038,318,974,317,959,397,888,397,860,321,823,307,804,275,703,262])
    hinge(g,779,253,.07*b-.84*pull+.98*strike-.4*hurt,()=>{
     part(g,s,[633,273,733,270,746,240,799,255,820,303,781,370,788,399,769,443,756,489,632,505])
    })
    hinge(g,1106,256,-.08*b+.45*pull-.41*strike-.65*hurt,()=>{
     part(g,s,[1056,275,1131,241,1220,292,1216,494,1065,501,1062,351])
    })
   })
  }else{
   g.translate(-122*strike+74*hurt,18*b-21*pull)
   hinge(g,274,844,.1*b+.24*pull-.34*strike+.37*hurt,()=>{
    hinge(g,321,701,.06*b-.23*strike,()=>part(g,s,[304,678,423,607,604,666,600,846,448,789,329,729]))
    part(g,s,[120,1005,220,891,239,848,215,808,152,812,123,736,208,723,173,585,376,579,362,680,320,714,345,737,452,730,477,832,350,821,316,846,467,1005,382,1046,394,1160,275,1200,159,1165])
    hinge(g,208,806,.06*b-1.66*pull+1.04*strike-.83*hurt,()=>{
     part(g,s,[0,1109,0,993,112,868,197,807,222,835,177,910,156,937,41,1111])
    })
    hinge(g,361,800,-.08*b+.93*pull+1.54*strike+.88*hurt,()=>{
     part(g,s,[349,838,373,816,389,806,428,835,605,1084,564,1115,417,932,387,894])
    })
   })
  }
 }
 // Rectangles are measured against the two boot baselines on the hero sheets.
 // Pivot on the planted foot as the torso shifts from crouch to extension.
 const heroesRect=[
  [[39,0,369,418,232,404],[451,34,398,380,672,402],[882,35,450,379,1085,402],[1342,0,419,415,1600,402]],
  [[0,0,208,348,98,343],[208,0,217,348,311,343],[425,0,442,348,585,343],[867,0,253,348,1010,343]]
 ]
 function cel(g,s,rect,x,y,scale){
  const [sx,sy,w,h,cx,cy]=rect
  g.drawImage(s,sx,sy,w,h,x+(sx-cx)*scale,y+(sy-cy)*scale,w*scale,h*scale)
 }
 function heroPose(g,id,p,t){
  const {kind,pull,strike,hurt,guard,ms}=p
  const s=id?frames.aoi:frames.heroes,beat=Math.sin(3*t),cast=kind==='cast'
  const idx=kind==='idle'?0:kind==='block'?1:(kind==='hurt'||kind==='fall')?3:
   cast?(ms>65&&ms<398?1:0):ms<42?0:ms<187?1:ms<475?2:0
  const x=288+(cast?16:115)*strike-22*pull-69*hurt-18*guard
  const y=656-23*hurt-19*strike+6*pull
  const k=id?1.92:1.61
  if(!idx){
   g.save();g.translate(x,y);g.scale(k,k)
   if(id){
    // Swing the ponytail on its tie while the boots stay planted.
    g.translate(-98,-343)
    const hair=[0,0,87,0,87,36,71,53,65,83,60,93,71,106,57,126,0,126]
    const body=[87,0,208,0,208,348,0,348,0,126,57,126,71,106,60,93,65,83,71,53,87,36]
    hinge(g,70,56,.055*beat,()=>part(g,s,hair))
    part(g,s,body)
   }else{
    g.translate(-232,-404)
    hinge(g,172,165,.092*beat,()=>part(g,s,[36,132,116,114,181,155,179,182,153,225,55,294]))
    part(g,s,[114,0,381,0,381,414,124,414,124,232,153,225,179,182,181,155,116,114])
   }
   g.restore()
  }else{
   hinge(g,x,y,(cast?-.13*strike:0)+.06*strike-.1*hurt+.1*guard,()=>{
    cel(g,s,heroesRect[id][idx],x,y,k)
   })
  }
 }

 function medusa(g,{pull,strike,hurt},t){
  const s=frames.medusa
  g.translate(614+hurt*54-strike*86,600+Math.sin(t*3)*16-pull*38)
  g.scale(.50,.50)
  const arms=[
   [424,560,[0,617,347,630,410,548,461,569,418,674,297,742,167,791,170,1024,0,1024],.84],
   [500,631,[112,1238,177,1035,169,752,427,713,479,622,534,626,495,767,398,888,419,1095,264,1253],.65],
   [570,647,[402,1196,420,814,543,733,551,643,606,634,621,793,553,870,706,940,619,1211],.48],
   [633,600,[602,584,656,581,704,676,866,736,1011,911,905,1200,700,1250,664,1039,800,875,646,759],.87],
   [758,565,[719,576,783,557,825,631,884,613,1254,534,1254,1080,1024,1005,998,755,811,741,764,683],-.41]
  ]
  arms.forEach(([x,y,bounds,sweep],i)=>hinge(g,x,y,.12*Math.sin(t*3+i)+sweep*(strike-.4*pull)-.25*hurt,()=>part(g,s,bounds)))
  hinge(g,625,547,.045*Math.sin(t*3)+.22*hurt-.16*strike,()=>{
   part(g,s,[173,0,1174,0,1160,572,811,625,780,566,723,574,731,659,674,662,650,584,601,602,608,643,544,661,532,635,475,625,476,657,425,647,452,578,412,559,364,615,211,602])
   lens(g,428,399,27+49*pull+21*strike,'#ff8e23')
  })
 }
 load('medusa','sequence/medusa')
 load('heroes','sequence/heroes')
 load('aoi','sequence/aoi')
 load('cast','rainport/cast')
 load('foes','rainport/foes')
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',reset)
 return {wake,reset,act,recoil,sync}
})()

