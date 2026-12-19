// Static Hunters | cosmetic layer. Animation never changes run state or consumes game RNG.
const effects=(()=>{
 const canvas=$('combatFx'),{context:g}=kontra.init(canvas)
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 const reduced=()=>prefs.reduced||motion.matches
 const {lerp,clamp}=kontra
 const sat=x=>clamp(0,1,x),out=x=>1-(1-sat(x))**3,tau=Math.PI*2
 let seed=Date.now()>>>0
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const tints=['#39dcff','#ff4387','#40ffe1','#d59cff','#ffb545','#5bffad','#8ce9ff','#da62ff','#ff8dba','#bf80ff','#ffcc4a','#77dfff','#ff3678','#64ebff','#ffcf48','#ff5d67','#be86ff','#ff9e32',...Array(6).fill('#ebbcff'),'#52ffe0','#ff50be','#ffcb48','#ff6040','#b788ff','#ffba32',...Array(4).fill('#98ff46'),...Array(4).fill('#56cdff'),...Array(4).fill('#ffb92f'),'#5afffb','#ffb750']
 const foeTints=['#ff437e','#43dcff','#ff9a39','#ff355d','#ffdc85']
 const running=new Set(),shots=[]
 const particles=kontra.Pool({maxSize:360,create:()=>({
  init(data){Object.assign(this,data);this.t=0},
  isAlive(){return this.t<this.life},
  update(dt){this.t+=dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.vy+=this.gravity*dt;this.vx*=.951**(dt*60);this.vy*=.967**(dt*60)},
  render(){
   const f=1-this.t/this.life,x=Math.round(this.x),y=Math.round(this.y),w=Math.ceil(this.size*f)
   g.globalAlpha=sat(f*2.5);g.fillStyle=this.color
   if(this.kind==='plus'){g.fillRect(x-w*1.5,y-w/2,3*w,w);g.fillRect(x-w/2,y-w*1.5,w,3*w)}
   else if(this.kind==='chip'){g.fillRect(x,y,w,w);g.fillStyle='#fffde6';g.fillRect(x,y,Math.ceil(w/2),Math.ceil(w/2))}
   else{line([[x-this.vx*.027,y-this.vy*.027],[x,y]],this.color,w);g.fillStyle='#ffffee';g.fillRect(x,y,w,w)}
  }
 })})
 function sparks(x,y,color,count,power=1,kind='streak'){
  for(let i=0;i<count;i++){
   const a=rand()*tau,v=(90+rand()*520)*power,up=kind==='plus'
   particles.get({x:x+(up?rand()*136-68:0),y:y+(up?rand()*62:0),
    vx:up?rand()*55-27:Math.cos(a)*v,vy:up?-100-rand()*250:Math.sin(a)*v-65,
    size:up?4+rand()*4:1+rand()*3,life:.26+rand()*.43,gravity:up?-70:470,kind,
    color:i%4===0?'#fffad4':color})
  }
 }
 function line(points,c,w=1){
  g.beginPath();g.moveTo(...points[0])
  for(let i=1;i<points.length;i++)g.lineTo(...points[i])
  g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function light(x,y,r,c,a=1,h=1){
  if(r<.1||a<=0)return
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=sat(a);g.translate(x,y);g.scale(1,h)
  const grad=g.createRadialGradient(0,0,0,0,0,r)
  grad.addColorStop(0,c);grad.addColorStop(.4,c+'70');grad.addColorStop(1,c+'00')
  g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 function ring(x,y,r,c,w=1,h=1,start=0,arc=tau){
  g.beginPath();g.ellipse(x,y,r,r*h,0,start,start+arc);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function star(x,y,r,c,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);g.beginPath()
  for(let i=0;i<16;i++){
   const a=i*tau/16,l=i%2?.095*r:i%4?.4*r:r
   g.lineTo(l*Math.cos(a),l*Math.sin(a))
  }
  g.fillStyle=c;g.fill();g.restore()
 }
 function plasma(points,c,w){
  g.save();g.globalCompositeOperation='lighter'
  line(points,c+'2a',w*4);line(points,c+'78',w*2);line(points,c,w);line(points,'#fffefa',Math.max(1,w*.35))
  g.restore()
 }
 function lightning(x,y,tx,ty,c,w,t,rough=1){
  const path=[[x,y]],wave=Math.floor(t*23)
  for(let j=1;j<29;j++){
   const u=j/29,d=(Math.sin(j*26.45+wave*18.7)+.47*Math.sin(j*89.15+wave*4))*rough
   path.push([lerp(x,tx,u)+d*(Math.abs(ty-y)>90?12:3),lerp(y,ty,u)+d*11])
  }
  path.push([tx,ty]);plasma(path,c,w)
  for(const j of [7,17,22]){
   const [a,b]=path[j],s=j===17?1:-1
   line([[a,b],[a+10,b+s*13],[a+7,b+s*18],[a+31,b+s*28]],c,1.6)
  }
 }
 function scope(x,y,r,c,t){
  ring(x,y,r*.78,c,1)
  for(let i=0;i<4;i++){
   const a=i*tau/4+t
   ring(x,y,r,c,3,1,a+.15,1.19)
   line([[x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58],[x+Math.cos(a)*r*1.19,y+Math.sin(a)*r*1.19]],'#fffcdf',2)
  }
 }
 function shieldField(x,y,r,c,t){
  g.save();g.translate(x,y);g.scale(.88,1)
  g.beginPath();g.arc(0,0,r,0,tau);g.clip()
  const grad=g.createRadialGradient(0,0,0,0,0,r)
  grad.addColorStop(0,c+'00');grad.addColorStop(.72,c+'20');grad.addColorStop(1,c+'b0')
  g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r)
  for(let col=-5;col<=5;col++)for(let row=-5;row<=5;row++){
   const a=col*20,b=(row+(col%2)*.5)*23
   if(Math.hypot(a,b)>r+15)continue
   const pts=Array.from({length:7},(_,k)=>[a+13*Math.cos(k*tau/6),b+13*Math.sin(k*tau/6)])
   line(pts,Math.abs(a-r*(t*2-1))<14?c:c+'55',1)
  }
  ring(0,0,r,'#efffff',4);g.restore()
  for(let j=0;j<3;j++)ring(x,y,r+5,c,2,1.12,t*3+j*tau/3,1.6)
 }
 // Each row is a runner, a wind-up and a full extension. Anchor to the ground,
 // then align the projectile origin with the weapon in the attack frame.
 const sheets=['assistA','assistB','aoi','ritsu'].map(name=>{
  const img=new Image();img.src='pixel/sequence/'+name+'.png';return img
 })
 // source y, floor, x cuts, torso anchor for each frame, weapon tip
 const poseSheets=[0,2,0,0,3,1,1,1]
 const poses=[
  [21,330,[0,320,635,1086],[182,495,813],1054,180],
  [0,345,[0,208,425,867],[98,311,585],848,181],
  [733,1064,[0,302,618,1086],[170,448,794],1055,922],
  [1091,1433,[0,289,600,1086],[158,450,810],1031,1234],
  [0,345,[0,330,640,1075],[154,461,849],1050,136],
  [357,698,[0,306,589,1086],[157,456,775],1019,505],
  [709,1057,[0,312,607,1086],[157,467,804],1008,864],
  [1071,1434,[0,293,600,1086],[165,473,798],1054,1274]
 ]
 // Attachment points in the three poses of each support sheet. Local cloth
 // motion uses the strike clock so it pauses on the same frame as the actor.
 const costumePoses={
  2:[[164,877],[442,899],[772,927]],
  6:[[153,824],[433,884],[775,871]],
  7:[[228,1198],[528,1277],[868,1263]]
 }
 function costume(row,frame,t,behind){
  const [x,y]=costumePoses[row][frame]
  const wave=Math.round(8*Math.sin(t*18))
  g.save()
  g.translate(x,y)
  function shape(color,points,edge='#161429'){
   g.fillStyle=color;g.beginPath()
   for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
   g.closePath();g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=3;g.lineJoin='round';g.stroke()}
  }
  if(row===7&&!behind){
   // Ran's face covering follows the chin, with the red scarf underneath.
   shape('#282339',[-19,-4,2,-1,17,-6,20,-1,14,10,4,16,-16,9])
   shape('#50435b',[-16,-2,4,3,15,-2,0,7],null)
   shape('#151528',[-12,4,9,12,2,14],null)
  }
  if((row===2||row===6)&&behind){
   const ice=row===2,tip=frame===1?115:151,drop=(frame===0?75:101)+wave
   if(!ice)g.globalAlpha*=.84
   shape(ice?'#9aaddd':'#37bbad',[4,-8,-39,10,-97,drop-38,-tip,drop-21,-tip+27,drop+12,-74,drop+3,-22,75,10,28])
   shape(ice?'#e6f3ff':'#97ffe3',[0,-6,-42,17,-95,drop-30,-tip+7,drop-20,-113,drop-17,-60,drop-22,-26,52],null)
   shape(ice?'#5570a3':'#218c92',[-38,45,-101,drop-8,-tip+35,drop+4,-72,drop-2],null)
   shape(ice?'#d8edff':'#c6ffe6',[-106,drop-28,-tip+5,drop-20,-tip+22,drop-19,-93,drop-33],null)
   shape(ice?'#7484b6':'#1d928e',[-90,drop-23,-tip+14,drop-14,-72,drop-24],null)
   shape('#fff0ad',[-tip+4,drop-18,-tip+28,drop+7,-90,drop+3,-tip+27,drop+12],null)
  }
  if(row===2&&!behind){
   if(!frame){
    shape('#afb6dd',[8,2,34,11,42,34,27,54,7,53,10,31,-9,22])
    shape('#f4fcff',[10,10,31,12,37,26,23,30,19,46,12,45,15,29,1,22],null)
    shape('#6776a1',[26,34,40,29,29,48,23,51],null)
   }
   shape('#9eb5e2',[-23,-4,-10,-14,12,-10,23,8,7,19,-25,14])
   shape('#f0f8ff',[-22,-5,-8,-13,12,-9,18,6,1,11,-20,9],null)
   shape('#2479b0',[-12,-3,-5,-3,-3,-10,0,-4,8,-4,2,1,4,8,-3,4,-10,7,-8,1],null)
  }
  g.restore()
 }
 function assistAttack(s,t){
  if(t>.51)return
  const [name,c,row]=assistStyle[s.assist],sheet=sheets[poseSheets[row]]
  const [top,floor,cuts,anchor,tip,tipY]=poses[row]
  const frame=t<.088?0:t<.184?1:2
  const h=canvas.height,scale=Math.min(.67,h*.00186),ground=h*.90
  const inStep=out(t/.096),dash=out((t-.163)/.068),exit=sat((t-.36)/.15)
  const melee=row===1||row===7
  let x=228+inStep*114+dash*(melee?123:36)-exit*50
  let y=ground-(frame===0?Math.sin(inStep*Math.PI)*22:0)
  if(row===7&&frame===2){
   // Align the sword tip on the extension cel with the target at 255 ms.
   const reach=sat((t-.184)/.071),follow=sat((t-.255)/.071)
   x=lerp(x-46,s.tx-(tip-anchor[2])*scale,reach)+follow*26
   y=lerp(y+8,s.ty-(tipY-floor)*scale,reach)-follow*14
  }
  const px=x+(tip-anchor[2])*scale,py=y+(tipY-floor)*scale
  g.save();g.globalAlpha=sat(t/.045)*(1-exit)
  light(x,y-6,100,c,.68,.14)
  ring(x,y,64+14*inStep,c,1.5,.11,t*8,5.5)
  for(let i=0;i<6;i++){
   const ay=y-(20+i*19),offset=(i*39+Math.floor(t*325))%86
   line([[x-offset-70,ay],[x-offset+9,ay]],c+'95',i%3+1)
  }
  if(sheet.naturalWidth){
   const sx=cuts[frame]
   g.save()
   g.imageSmoothingEnabled=false
   g.translate(Math.round(x),Math.round(y))
   g.scale(scale,scale)
   g.translate(-anchor[frame],-floor)
   if(costumePoses[row])costume(row,frame,t,true)
   g.drawImage(sheet,sx,top,cuts[frame+1]-sx,floor-top,sx,top,cuts[frame+1]-sx,floor-top)
   if(costumePoses[row])costume(row,frame,t,false)
   g.restore()
  }
  // The call sign follows the fighter, separate from the damage readout.
  const label=cards[s.assist][0].split(' ')[0]+'  /  '+name
  g.font='14px Pixel';g.textAlign='center';g.textBaseline='middle'
  const length=g.measureText(label).width+23
  const by=y-10,bx=x-21
  g.fillStyle='#110e27ee';g.fillRect(bx-length/2,by-11,length,22)
  g.fillStyle=c;g.fillRect(bx-length/2,by+10,length,2);g.fillText(label,bx,by)
  if(t>.18&&t<.394){
   const u=sat((t-.18)/.075),shrink=sat((t-.26)/.13),tx=s.tx,ty=s.ty
   const ex=lerp(px,tx,u),ey=lerp(py,ty,u)
   g.globalAlpha*=1-shrink
   if(row===7){
    if(frame===2){
     sweep(s,px,py,t)
     const reach=sat((t-.255)/.095)
     if(reach)plasma([[px,py],[px+88*reach,py-55*reach]],c,4*(1-shrink))
    }
   }else if(row===1){
    plasma([[px-33,py-108],[px,py],[tx,py]],c,6)
    for(let k=0;k<3;k++)ring(tx,py,30+u*49+k*12,c,3,.26)
   }else if(row===4){
    for(let k=0;k<4;k++)ring(lerp(px,ex,k/3),lerp(py,ey,k/3),16+k*8,c,3,1.2)
   }else if(row===0||row===5){
    for(let k=-1;k<2;k++){
     const yy=ey+k*27
     plasma([[ex-51,yy+6],[ex,yy]],c,2)
     g.save();g.translate(ex,yy);g.rotate(t*12+k)
     if(row===5){g.fillStyle='#35152c';g.fillRect(-8,-12,16,24);g.strokeStyle=c;g.strokeRect(-8,-12,16,24);star(0,0,7,c)}
     else star(0,0,17,c)
     g.restore()
    }
   }else{
    plasma([[px,py],[ex,ey]],c,row===2?4:2.5)
    if(row===2)scope(tx,ty,63-26*u,c,t)
    if(row===3)plasma([[tx-20,0],[tx,ty*u]],c,5)
    if(row===6){line([[ex-19,ey],[ex+19,ey]],c,8);line([[ex,ey-19],[ex,ey+19]],c,8)}
   }
   light(px,py,29,c,.8);star(px,py,13,'#fffbee',t)
  }
  g.restore()
 }
 // A sweep stores its leading edge in stage space. Interpolate between samples
 // to keep the tapered ribbon continuous even on a slow display.
 function sweep(s,x,y,t){
  const path=s.path
  if(t<=.32&&(!path.length||t>path.at(-1).t)){
   const last=path.at(-1)||{x,y,t}
   const steps=Math.max(1,Math.ceil(Math.hypot(x-last.x,y-last.y)/7))
   for(let i=1;i<=steps;i++){
    path.push({x:lerp(last.x,x,i/steps),y:lerp(last.y,y,i/steps),t:lerp(last.t,t,i/steps)})
   }
  }
  while(path.length&&t-path[0].t>.155)path.shift()
  if(path.length<2)return
  const edge=[],spine=[],inner=[]
  const fade=sat((.45-t)/.14)
  for(let i=0;i<path.length;i++){
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
   const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
   const p=path[i],v=i/(path.length-1)
   const width=(s.finisher?15:10)*Math.sin(Math.PI*v)**.7*fade
   const k=(s.side||1)*width/len
   edge.push([p.x-dy*k,p.y+dx*k])
   spine.push([p.x,p.y])
   inner.push([p.x+dy*k*.5,p.y-dx*k*.5])
  }
  g.save();g.globalAlpha*=fade
  g.beginPath()
  for(const p of [...edge,...inner.slice().reverse()])g.lineTo(...p)
  g.fillStyle=s.c+'be';g.fill()
  line(inner,s.c,1.3);plasma(spine,s.c,2.8);line(edge,'#fffde5',1.6)
  g.restore()
 }
 function slash(s,t){
  const {tx,ty,side,c}=s
  // Cross-cut projects two alternating edges. The rotary blade follows its
  // moving center, then carries on beyond the contact point.
  const p=clamp(-1,1,(t-.255)/.065)
  let x=tx+(s.foe>=0?-1:1)*p*113,y=ty+side*(92*p-34*p*p)
  if(s.n===13){
   const u=sat((t-.115)/.14)
   x=lerp(s.x,tx,u)+Math.max(p,0)*95
   y=lerp(s.y,ty,u)+side*(Math.sin(u*Math.PI)*46-52*Math.max(p,0))
   const a=(t-.255)*29
   for(let i=0;i<3;i++)ring(x,y,31,c,4,1,a+i*tau/3,1.51)
   sweep(s,x+Math.sin(a)*30,y+side*30*Math.cos(a),t)
  }else{
   if(t<.19)return
   sweep(s,x,y,t)
  }
  if(t<.32){light(x,y,34,c,.74);star(x,y,12,'#fffcea',.47)}
 }
 function force(s){
  const dir=s.foe>=0?-1:1
  let dx=dir,dy=-.14
  if(s.blade)dy=s.assist===23?-.53:s.n===13?-.39*s.side:.78*s.side
  else if(s.n===17||s.n===29||s.foe===4||s.assist===19){dx=dir*.24;dy=1}
  else if(s.n===27)dy=-s.side*.5
  else if(s.assist===8)dy=.55
  const norm=Math.hypot(dx,dy)
  s.dx=dx/norm;s.dy=dy/norm
 }
 function scatter(s){
  const {tx,ty,dx,dy,c}=s,angle=Math.atan2(dy,dx)
  const count=s.kill?48:s.finisher?32:s.blade?22:12
  for(let i=0;i<count;i++){
   const a=angle+(rand()-.5)*(s.blade ? .88 : 1.65)+(i%6===0?Math.PI:0)
   const v=(210+rand()*630)*(s.finisher?1.36:1)
   particles.get({x:tx+rand()*7-3,y:ty+rand()*7-3,vx:v*Math.cos(a),vy:v*Math.sin(a),
    size:1.2+rand()*2.5,life:.16+rand()*.32,gravity:490,kind:'streak',
    color:i%3===0?'#ffba51':i%3===1?'#fff7c4':c})
  }
 }
 function technique(s,t,u,v,ax,ay,ex,ey,w){
  const {n,tx,ty,c,index}=s,side=index%2?-1:1
  if(n===25){
   lightning(ax,ay,ex,ey,c,w,t,1.4)
   for(let k=0;k<8;k++)ring(lerp(ax,ex,k/8),lerp(ay,ey,k/8),9,c,2,.6)
  }else if(n===26){
   const y=ey+side*14
   plasma([[ex-80,y],[ex,y]],c,8)
   for(let k=0;k<4;k++)ring(ex-k*21,y,21+k*4,c,4,1.4)
  }else if(n===27){
   const hump=side*Math.sin(u*Math.PI)*(48+index*9)
   plasma([[ex-69,ey+hump+side*17],[ex,ey+hump]],c,5)
   star(ex,ey+hump,18,'#fff6bb',u)
  }else if(n===28){
   for(let k=0;k<6;k++)ring(lerp(ax,ex,k/5),lerp(ay,ey,k/5),11+k*5,c,3,.96,t*7+k,5)
  }else{
   const trail=Array.from({length:21},(_,i)=>{
    const p=u*i/20
    return [tx+side*Math.sin(p*6+index)*100*(1-p),ty*p]
   })
   plasma(trail,c,7);star(...trail.at(-1),28,'#fff3b0',u)
  }
 }


 function beam(s,t){
  const {tx,ty,c,n,foe}=s
  if(s.blade){slash(s,t);return}
  const extension=sat((t-.145)/.065)
  const x=s.x+s.reach*extension,y=s.y+s.lift*extension
  const u=sat((t-.095)/.16),v=sat((t-.28)/.24),ex=lerp(x,tx,u),ey=lerp(y,ty,u)
  const tail=out(v),ax=lerp(x,tx,tail),ay=lerp(y,ty,tail),w=(s.heavy?6:3.5)*(1-v)
  g.save();g.globalAlpha=1-v
  if(n===30||n===33){
   for(let j=0;j<3;j++){
    const a=u*6+j*tau/3
    const r=(n===33?74:28)*(1-u)
    const px=ex+Math.sin(a)*r,py=ey+Math.cos(a)*r
    plasma([[ax,ay],[px,py]],c,w*.62)
    ring(px,py,5+u*7,'#dcff75',2)
   }
  }else if(n===37||n===34){
   plasma([[ax,ay],[ex,ey]],c,w*1.4)
   for(let j=0;j<3;j++)ring(ex-16*j,ey,22+5*j,c,3,.86,t*6+j,4.8)
  }else if(n===41){
   plasma([[ax,ay],[ex,ey]],c,12*(1-v))
   for(let j=0;j<6;j++)ring(lerp(ax,ex,j/6),lerp(ay,ey,j/6),12+u*12,c,3,1.7)
  }else if(n>=24&&n<=29){technique(s,t,u,v,ax,ay,ex,ey,w)}else if(n===17){
   const px=tx+(s.index%2?-1:1)*(32+17*s.index)
   plasma([[px,0],[px+(tx-px)*u,ty*u]],c,w*2.2)
   ring(tx,ty,22+44*u,c,4,.35)
  }else if(n===12){
   const dy=s.index%2?22:-22
   plasma([[ax,ay+dy],[ex,ey]],c,w*1.3)
  }else if(foe===4){
   for(let i=-1;i<=1;i++)plasma([[tx+56*i-34,0],[tx+56*i-34+34*u,ty*u]],c,w*(i?.5:1.6))
   ring(tx,ty+70,70*u,c,3,.26)
  }else if(n===7){
   lightning(ax,ay,ex,ey,c,w,t)
   if(u>.85)for(let i=-1;i<=1;i+=2){
    lightning(tx+48*i,0,tx,ty,c,w*.76,t+i)
   }
  }else if(foe===2){
   const floor=ty+76
   for(let i=0;i<5;i++)ring(ex+i*28,floor,26,c,3,.22)
   plasma([[ax,floor],[ex,floor],[ex,ey]],c,w*1.4)
  }else if(foe===1){
   for(const offset of [-42,42])plasma([[ax+offset*(1-v),ay],[ex,ey]],c,w*.85)
  }else if(n===11){
   for(let i=0;i<7;i++){
    const z=sat(u-i*.072)
    ring(lerp(ax,ex,z),lerp(ay,ey,z),14+i*3,i%2?c:'#fff',2,1.8)
   }
   plasma([[ax,ay],[ex,ey]],c,w*.65)
  }else if(n===0||n===42||n===38||n===6||n===10){
   lightning(ax,ay,ex,ey,c,w,t,.62)
   if(n===6)shieldField(s.ax,s.ay,78,c,u)
  }else{
   plasma([[ax,ay],[ex,ey]],c,w)
   for(const i of [-1,1])line([[ax,ay+6*i],[ex,ey+6*i]],c,1)
  }
  light(ex,ey,54,c,.82);star(ex,ey,22,'#fffde8',.22);g.restore()
 }
 function boon(s,t){
  const {n,c,ax:x,ay:y}=s,p=out(t/.36)
  g.save();g.globalAlpha=sat((.81-t)/.34)
  light(x,y,127,c,.32)
  ring(x,y+78,94*p,c,3,.24);ring(x,y+78,80*p,'#fffedc',1,.24)
  if(s.block)shieldField(x,y,97*p,c,t)
  if([4,9,10,32,36,40,43].includes(n)){
   for(let j=0;j<8;j++){
    const a=t*4+j*tau/8,r=78*p
    ring(x,y,r,c,5,1,a,.51)
    line([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+10),y+Math.sin(a)*(r+10)]],'#fff6c3',3)
   }
  }
  if([5,8,10,31].includes(n))for(let j=0;j<10;j++){
   const a=j*1.834+t*2,ox=Math.cos(a)*68
   line([[x+ox,y+78],[x+ox,y+78-p*(55+44*Math.sin(a))]],c+'ac',2)
  }
  g.restore()
 }
 function strike(s,t){
  const {tx:x,ty:y,c,heavy,blocked}=s
  const p=sat(t/.5),flash=sat(1-t/.145),r=heavy?100:69
  g.save();g.globalAlpha=1-p
  if(blocked)shieldField(x-40,y,96,c,p)
  light(x,y,r*1.4,c,flash*.54);light(x,y,r*1.9,c,flash*.75,.09)
  if(s.finisher||s.broken){
   const q=out(t/.32)
   g.save();g.translate(x,y);g.rotate(Math.atan2(s.dy,s.dx))
   ring(0,0,21+q*135,s.broken?'#9df9ff':c,5*(1-q)+.3,.57,-1.3,2.6)
   ring(0,0,17+q*119,'#fff4ce',2*(1-q)+.2,.57,-1.13,2.26)
   g.restore()
  }
  if(s.mark)scope(x,y,49+8*p,c,t*2)
  if(heavy)for(let i=0;i<8;i++)ring(x,y,18+out(p)*r,c,3,1,i*tau/8+t,.58)
  ring(x,y,9+out(p)*r*.75,'#fff7ed',2*(1-p)+.6)
  if(flash){star(x,y,r*flash,c,Math.atan2(s.dy,s.dx));star(x,y,r*.59*flash,'#fffde8',.24)}
  g.restore()
 }
 function paint(s,t){
  const {c,x,y,tx,ty,attack}=s
  g.save()
  if(s.assist){assistAttack(s,t);if(t>=.255)strike(s,t-.255);g.restore();return}
  if(t<.18){
   const p=sat(t/.15)
   light(x,y,59*p,c,.65);star(x,y,18*p,'#fff9d1',p)
   for(let i=0;i<3;i++)ring(x,y,7+36*(1-p),c,2,.95,t*12+i*tau/3,1.35)
   if(s.mark||s.detonate||s.n===42||s.foe===4)scope(tx,ty,72-28*p,c,-p)
  }
  if(s.boon&&t<.82)boon(s,t)
  if(attack&&t>.095&&t<.52)beam(s,t)
  if(attack&&t>=.255)strike(s,t-.255)
  const v=sat((t-.08)*5)*sat(1-(t-.26)*2.6)
  if(v>0){light(tx,canvas.height*.91,121,c,v*.53,.13);light(x,canvas.height*.91,85,c,v*.34,.14)}
  g.restore()
 }

 // Visual time is independent from card resolution, including rapid keyboard play.
 function animate(el,frames,duration,delay=0,easing='linear',channel=''){
  if(reduced()||!el)return
  if(channel)for(const a of el.getAnimations())if(a.id===channel)a.cancel()
  const a=el.animate(frames,{duration,delay,easing,id:channel,fill:el.classList.contains('spentFx')?'forwards':'none'})
  running.add(a)
  a.onfinish=a.oncancel=()=>running.delete(a)
  return a
 }
 function tone(start,end,duration,level,delay=0,type='sine'){
  if(!prefs.volume)return
  try{
   audioBus??=new AudioContext()
   const a=audioBus,osc=a.createOscillator(),gain=a.createGain(),at=a.currentTime+delay
   osc.type=type;osc.frequency.setValueAtTime(start,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration)
   gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level*prefs.volume/100,at+.008)
   gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
   osc.connect(gain).connect(a.destination);osc.start(at);osc.stop(at+duration+.01)
  }catch{}
 }
 function hitSound(s){
  if(s.blocked||!s.attack){
   tone(440,880,.26,.085);tone(880,1320,.3,.04,.06)
  }else{
   tone(s.heavy?172:225,44,s.heavy ? .32 : .19,.155)
   tone(980,105,.105,.092,0,'triangle')
   if(s.finisher||s.kill){
    tone(119,39,s.kill ? .59 : .37,.24)
    tone(73,34,.42,.12,.025,'triangle')
   }
   if(s.blade)tone(2140,910,.105,.055,0,'triangle')
  }
 }
 function tag(s){
  const el=document.createElement('div')
  el.className='fxNumber'+(s.heavy?' critical':'')
  el.style.setProperty('--tone',s.c)
  el.style.left=(s.tx+(s.foe>=0?67:-67))*2+'px'
  if(s.factor){
   // Keep one fixed lane per active hit, even when 5 projectiles land at once.
   const lane=(s.hit-1)%3
   $('arena').querySelector('.fxNumber[data-lane="'+lane+'"]')?.remove()
   el.dataset.lane=lane
   el.style.top=(Math.max(190,canvas.height-74)+lane*79)+'px'
   el.style.left=(s.tx*2-184+lane*44)+'px'
  }else el.style.top=Math.max(186,(s.ty-48)*2)+'px'
  el.textContent=s.attack?(s.blocked?'格挡':(s.detonate?'引爆  ':'')+'−'+s.damage):
   (s.block?'护盾 +'+s.block:s.n===5?'生命 +'+s.heal:s.points?'行动点 +'+s.points:s.n===16?'线圈充能':s.n>=30?cards[s.n][0]:'增伤 +'+((kit.mods[4]==='double'?5:3)+starBonus(4).power))
  if(s.assist||s.factor>1){const mult=document.createElement('small');mult.textContent=s.hit+' HIT  '+(s.assist?cards[s.assist][0].split(' ')[0]+'追击':'×'+s.factor.toFixed(2));el.append(mult)}
  if(s.broken||s.rebuild)el.prepend(s.rebuild?'重装 ':'破甲 ')
  if(s.absorb)el.style.color='#9df9ff'
  $('arena').append(el)
  const a=animate(el,[{scale:.65,opacity:.65},{scale:1.18,opacity:1,offset:.1},{scale:1,translate:'0 -10px',offset:.24},{translate:'0 -30px',opacity:1,offset:.68},{translate:'0 -70px',opacity:0}],680)
  if(a)a.finished.catch(()=>{}).finally(()=>el.remove());else el.remove()
 }
 function impact(s){
  const {tx,ty,heavy,c,attack,foe,blocked}=s
  s.meter?.()
  hitSound(s);accent(s);tag(s)
  if(s.assist){const pitch=330+assistStyle[s.assist][2]*65;tone(pitch,pitch*1.6,.146,.095,0,'triangle')}
  if(s.factor)tone(370+75*Math.min(9,s.hit),250,.12,.054,0,'triangle')
  if(!attack){sparks(tx,ty,c,18,.84,'chip');return}
  if(foe<0&&s.hit>=4&&s.hit%4===0){
   const gold=s.hit>=8
   sparks(tx,ty,gold?'#ffcd52':'#73fffc',gold?26:14,gold?1.46:1.12,'chip')
   tone(gold?1320:880,gold?1760:1100,.17,.047,.02,'triangle')
   if(gold)tone(106,42,.24,.105,0,'sine')
   animate($('streak'),[{scale:1.19,filter:'brightness(1.9)'},{scale:1,filter:'brightness(1)'}],260)
  }
  actors.recoil(s)
  scatter(s)
  if(s.broken||heavy)sparks(tx,ty,s.broken?'#7aeaff':c,14,1.14,'chip')
  if(s.kill)sparks(tx,ty,'#ffcc67',58,1.65,'chip')
  const bar=$(foe>=0?'player':'enemy').querySelector('.bar')
  animate(bar,[{boxShadow:'0 0 20px '+c,filter:'brightness(1.8)'},{boxShadow:'0 0 0 transparent',filter:'brightness(1)'}],300)
  if(!s.finisher&&!s.broken)return
  if(s.kill){
   $('arena').classList.add('finishing')
   if(foe<0){
    const end=document.createElement('div')
    end.className='finishStamp'
    end.innerHTML='<b>终 结</b><span>本场 +'+pointsLabel(tally.battle)+' 分</span>'
    $('arena').append(end)
   }
   animate($('city'),[{opacity:.48},{opacity:.32,offset:.53},{opacity:1}],800,0,'ease-out','dimmer')
  }
  if(!prefs.shake)return
  const strength=s.kill?16:s.broken?10:7
  const bumps=[0,1,-.81,.54,-.32,.16,0].map((v,i)=>({
   translate:Math.round(strength*(s.dx*v+s.dy*Math.sin(i*2)*.22))+'px '+Math.round(strength*(s.dy*v+s.dx*Math.sin(i*2)*.36))+'px'
  }))
  // Shake the world together, leaving cards and HUD fixed.
  for(const id of ['city','rain','ally','rival','combatFx']){
   animate($(id),bumps,s.kill?285:184,s.stop,'linear','shake-'+id)
  }
 }

 // One advancing clock for contact, poses, beams, particles and the damage HUD.
 // Input, actual combat resolution, and the menu stay on wall time.
 let frame=0,clock=0,stamp=0,holdUntil=0,slowUntil=0
 function now(){return frame?clock:clock+performance.now()-stamp}
 function start(){
  if(frame)return
  clock=now();stamp=performance.now()
  frame=requestAnimationFrame(tick)
 }
 function tick(time){
  frame=requestAnimationFrame(tick)
  if(reduced()){reset();return}
  const from=Math.max(stamp,holdUntil)
  stamp=time
  if(time<from)return
  const slow=Math.max(0,Math.min(time,slowUntil)-from)
  let dt=Math.min(.05,(time-from-slow*.72)/1000)
  // Speed up travel between strikes only when rapid input builds a backlog.
  const remaining=Math.max(0,...shots.map(s=>.255-s.age))
  if(!slow)dt*=clamp(1,2.6,remaining/.82)
  // Land precisely on contact, even after a dropped frame.
  for(const s of shots)if(!s.impacted)dt=Math.min(dt,Math.max(0,.255-s.age))
  clock+=dt*1000
  particles.update(dt)
  for(const s of shots){
   s.age+=dt
   if(s.age<0)continue
   if(!s.index&&s.attack&&!s.launched){s.launched=true;launch(s)}
   if(s.assist&&!s.called){s.called=true;tone(140,660,.17,.065,0,'triangle')}
   if(s.blade&&!s.swung&&s.age>=.146){s.swung=true;percussion('swing')}
   if(!s.impacted&&s.age>=.255-1e-6){
    s.age=.255;s.impacted=true
    if(s.attack){
     holdUntil=time+s.stop
     if(s.kill&&s.foe<0)slowUntil=holdUntil+380
    }
    impact(s)
   }
   if(s.kill&&s.age>=.64&&!s.ended){s.ended=true;revealResult()}
  }
  while(shots.length&&shots[0].age>.84)shots.shift()
  actors.sync(clock)
  $('arena').classList.toggle('assisting',shots.some(s=>s.assist&&s.age>=0&&s.age<=.51))
  g.clearRect(0,0,canvas.width,canvas.height)
  for(const s of shots)if(s.age>=0&&s.age<=.84)paint(s,s.age)
  g.save();particles.render();g.restore()
  if(!shots.length&&!particles.size)stop()
 }
 function stop(){
  if(frame){cancelAnimationFrame(frame);frame=0;stamp=performance.now()}
  holdUntil=slowUntil=0
  actors.wake()
 }
 function onImpact(row,fn){
  const shot=shots.find(s=>s.row===row&&!s.impacted)
  if(shot)shot.meter=fn
  else fn()
 }
 function reset(){
  stop()
  for(const s of shots)if(!s.impacted)s.meter?.()
  actors.reset()
  $('arena').classList.remove('assisting','finishing')
  shots.length=0;particles.clear()
  clearResult()
  g.clearRect(0,0,canvas.width,canvas.height)
  for(const a of running)a.cancel()
  running.clear()
  document.querySelectorAll('.finishStamp,.fxNumber,.spentFx,.fxDust').forEach(el=>el.remove())
 }
 function fire(n,{strikes=[],damage=0,block=0,points=0,heal=0,combo,mark,detonate,foe=-1,kill=false}={}){
  const incoming=foe>=0,attack=incoming||damage>0,blocked=incoming&&!damage
  const heavy=!!(strikes.some(p=>p.factor>=2)||detonate||combo?.roll||damage>=14||kill||n===7||foe>=3)
  const c=blocked?'#56fff1':incoming?foeTints[foe]:tints[n]
  const boon=!incoming&&(block||points||n===5||n===4||!attack)
  const s={age:0,n,damage,block,points,heal,mark,detonate,foe,kill,heavy,c,attack,blocked,boon}
  if(reduced()){hitSound(s);accent({...s,blade:n===24||n===13||foe===3,broken:strikes.some(x=>x.broken),rebuild:strikes.some(x=>x.rebuild)});return}
  const h=canvas.height
  const ax=188,ay=h*.92-$('ally').offsetHeight*.245,rx=616,ry=h*.92-$('rival').offsetHeight*.25
  const size=$('ally').offsetHeight
  Object.assign(s,{reach:incoming?0:size*.418-43,lift:incoming?0:size*(heroId ? .059 : -.082),ax,ay,x:incoming?rx-23:ax+43,y:incoming?ry:ay,
   tx:incoming?ax+(blocked?76:9):attack?rx:ax,ty:incoming?ay:attack?ry:ay})
  // Preserve strike order without changing the damage model or card data.
  // If several entire turns were entered faster than their animations, keep
  // the lethal action intact and discard only the stale cosmetic backlog.
  if(kill&&(shots.filter(s=>!s.impacted).length>8||shots.some(s=>s.age< -1.45)))reset()
  const pending=shots.filter(s=>s.attack&&!s.impacted)
  const offset=attack?Math.max(0,...pending.map(s=>.058-s.age)):0
  const parts=strikes.length?strikes:[{delay:0}]
  for(const [index,part] of parts.entries()){
   const last=index===parts.length-1
   const finisher=attack&&!blocked&&last&&(heavy||index>0)
   const shot={...s,...part,row:part,index,age:-offset-part.delay/1000,
    c:part.assist?assistStyle[part.assist][1]:s.c,kill:kill&&last,finisher,
    heavy:(heavy&&last)||!!part.assist,side:index%2?-1:1,
    detonate:detonate&&!index,boon:boon&&!index,ty:s.ty+((index%3)-1)*(parts.length>1?14:0)}
   shot.blade=part.assist?part.assist===23:n===24||n===13||foe===3
   if(shot.blade)shot.path=[]
   shot.stop=shot.kill?68:finisher?62:shot.broken||shot.heavy?54:42
   force(shot)
   shots.push(shot)
  }
  start()
  if(!attack)actors.act(incoming,'cast',false)
  if(!incoming)animate($('played'),[{opacity:0},{opacity:0,offset:.65},{opacity:1}],550,0,'linear','history')
  if(boon)sparks(ax,ay+36,c,18,.75,n===5?'plus':'chip')
  if(!attack)tone(360,920,.19,.055,0,'triangle')
 }
 function launch(s){
  actors.act(s.foe>=0,'attack',s.heavy)
  animate($('city'),[{opacity:1},{opacity:s.heavy ? .67 : .82,offset:.37},{opacity:1,offset:.46},{opacity:1}],550,0,'linear','dimmer')
  if(!s.blade)tone(180,670,.19,.055,0,'triangle')
 }
 function spend(i){
  percussion('card')
  if(reduced())return
  const src=$('hand').children[i]
  if(!src)return
  const clone=src.cloneNode(true)
  clone.classList.add('spentFx');clone.setAttribute('inert','')
  clone.querySelector('.linkTag')?.remove()
  const rect=src.getBoundingClientRect(),base=$('battlefield').getBoundingClientRect(),scale=base.width/1600
  const left=(rect.left+rect.width/2-base.left)/scale-94
  clone.style.left=left+'px';clone.style.top=(rect.top-base.top)/scale+'px'
  $('battlefield').append(clone)
  const a=animate(clone,[{transform:'scale(1)',opacity:1},{transform:'translateY(-52px) scale(1.06)',filter:'brightness(1.35)',offset:.33},{transform:'translate('+(706-left)+'px,-220px) scale(.18)',opacity:0,filter:'brightness(2)'}],275,0,'ease-in')
  a.finished.catch(()=>{}).finally(()=>clone.remove())
 }
 function dealCards(){
  if(reduced())return
  ;[...$('hand').children].forEach((el,i)=>{
   animate(el,[{translate:'-46px 60px',opacity:.2},{translate:'0 -7px',opacity:1,offset:.75},{translate:'0 0'}],198,36*i,'ease-out')
  })
 }
 function resize(){canvas.width=800;canvas.height=Math.round($('arena').clientHeight/2);g.imageSmoothingEnabled=false}
 resize();new ResizeObserver(resize).observe($('arena'))
 motion.addEventListener('change',reset)


 function glitter(host,color,count,delay=0,radius=125){
  if(reduced())return
  for(let i=0;i<count;i++){
   const star=document.createElement('i'),a=tau*(i+rand())/count,d=radius*(.62+rand()*.55)
   const x=Math.cos(a)*d,y=Math.sin(a)*d*1.24
   star.className='fxDust';star.style.color=i%3?color:'#fff6cc'
   host.append(star)
   const anim=animate(star,[{translate:x*.42+'px '+y*.42+'px',opacity:0,scale:.15},
    {opacity:1,scale:1.2,offset:.35},{translate:x+'px '+y+'px',opacity:0,scale:.22}],420+rand()*390,delay+rand()*100,'ease-out')
   anim.finished.catch(()=>{}).finally(()=>star.remove())
  }
 }
 function tear(wrap){
  percussion('rip')
  if(!reduced()){
   glitter(wrap,wrap.style.getPropertyValue('--aura')||'#95fffc',50,45,232)
   animate(wrap,[{filter:'brightness(1)'},{filter:'brightness(1.8) drop-shadow(0 0 22px #78efff)',offset:.3},{filter:'brightness(1)'}],450)
  }
  tone(160,960,.24,.08,0,'triangle');tone(190,41,.3,.14,.16)
 }
 function unveil(slot,n,index,skip){
  const rank=grade[n],delay=index*160+(rank===3?245:rank===2?90:0)
  slot.classList.add('fxSlot')
  slot.style.setProperty('--shine',tierColors[rank])
  if(skip||reduced()){slot.classList.add('steady');return}
  slot.style.setProperty('--delay',delay+'ms')
  slot.classList.add('showTier'+rank)
  if(rank>=2){
   const flare=document.createElement('span')
   flare.className='rareFlash';flare.textContent=tiers[rank]+(isCrew(n)?'支援':'卡牌')
   slot.append(flare)
   setTimeout(()=>{
    if(!slot.isConnected||!$('modal').open||reduced())return
    glitter(slot,tierColors[rank],rank===3?45:23,0,rank===3?228:174)
    if(rank===3)tone(52,138,.48,.12)
   },delay+265)
  }
  const face=slot.firstChild
  const foil=document.createElement('i')
  foil.className='fxFoil';face.append(foil)
  if(rank>0)glitter(slot,tierColors[rank],6+rank*6,delay+220,132)
  const note=[392,494,587,740,880][index%5]
  // A detached slot must not sound when packs are collected or rerolled early.
  setTimeout(()=>{
   if(!slot.isConnected||!$('modal').open||$('systemBox').open||$('collection').open)return
   chime(note,.24)
   if(rank>=2){chime(note*1.5,.5,.07);tone(320,80,.35,.075)}
   if(rank===3){chime(note*2,.7,.15);tone(144,42,.55,.13)}
  },delay+190)
 }
 let resultTimer
 function clearResult(){
  clearTimeout(resultTimer)
  const box=$('modal')
  box.classList.remove('fxResult','awaitImpact')
  for(const el of box.children)el.inert=false
 }
 function revealResult(){
  const box=$('modal')
  if(!box.classList.contains('awaitImpact'))return
  clearTimeout(resultTimer)
  box.classList.remove('awaitImpact')
  resultTimer=setTimeout(clearResult,175)
 }
 function result(){
  if(reduced()||!shots.some(s=>s.kill))return
  const box=$('modal')
  for(const el of box.children)el.inert=true
  box.classList.add('fxResult','awaitImpact')
  // Fallback for minimized windows where requestAnimationFrame is throttled.
  clearTimeout(resultTimer)
  const backlog=shots.filter(s=>!s.impacted)
  const budget=backlog.reduce((ms,s)=>ms+s.stop,0)+Math.max(0,...backlog.map(s=>-s.age*1000))
  resultTimer=setTimeout(revealResult,Math.max(3600,budget+1750))
 }
 return {busy:()=>shots.some(s=>!s.impacted||s.age<.39),fire,spend,dealCards,reset,tear,unveil,result,reduced,now,active:()=>!!frame,onImpact}
})()
