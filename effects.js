// Godsend | cosmetic layer. Animation never changes run state or consumes game RNG.
const effects=(()=>{
 const canvas=$('combatFx'),{context:g}=kontra.init(canvas)
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 const reduced=()=>prefs.reduced||motion.matches
 const {lerp,clamp}=kontra
 const sat=x=>clamp(0,1,x),out=x=>1-(1-sat(x))**3,tau=Math.PI*2
 let seed=Date.now()>>>0
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const tints=['#39dcff','#ff4387','#40ffe1','#d59cff','#ffb545','#5bffad','#8ce9ff','#da62ff','#ff8dba','#bf80ff','#ffcc4a','#77dfff','#5afffb','#ffb750']
 const foeTints=['#ff437e','#43dcff','#ff9a39','#ff355d','#ffdc85']
 const running=new Set(),shots=[]
 const particles=kontra.Pool({maxSize:360,create:()=>({
  init(data){Object.assign(this,data);this.t=0},
  isAlive(){return this.t<this.life},
  update(dt){this.t+=dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.vy+=this.gravity*dt;this.vx*=.951;this.vy*=.967},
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
 function beam(s,t){
  const {tx,ty,c,n,foe}=s
  const extension=sat((t-.145)/.065)
  const x=s.x+s.reach*extension,y=s.y+s.lift*extension
  const u=sat((t-.095)/.16),v=sat((t-.28)/.24),ex=lerp(x,tx,u),ey=lerp(y,ty,u)
  const tail=out(v),ax=lerp(x,tx,tail),ay=lerp(y,ty,tail),w=(s.heavy?6:3.5)*(1-v)
  g.save();g.globalAlpha=1-v
  if(foe===4){
   for(let i=-1;i<=1;i++)plasma([[tx+56*i-34,0],[tx+56*i-34+34*u,ty*u]],c,w*(i?.5:1.6))
   ring(tx,ty+70,70*u,c,3,.26)
  }else if(foe===3||n===7){
   lightning(ax,ay,ex,ey,c,w,t)
   if(u>.85)for(let i=-1;i<=1;i+=2){
    if(foe===3)plasma([[tx-i*85,ty-83],[tx+i*85,ty+83]],c,w)
    else lightning(tx+48*i,0,tx,ty,c,w*.76,t+i)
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
  }else if(n===0||n===12||n===6||n===10){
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
  if([4,9,10,13].includes(n)){
   for(let j=0;j<8;j++){
    const a=t*4+j*tau/8,r=78*p
    ring(x,y,r,c,5,1,a,.51)
    line([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+10),y+Math.sin(a)*(r+10)]],'#fff6c3',3)
   }
  }
  if([5,8,10,13].includes(n))for(let j=0;j<10;j++){
   const a=j*1.834+t*2,ox=Math.cos(a)*68
   line([[x+ox,y+78],[x+ox,y+78-p*(55+44*Math.sin(a))]],c+'ac',2)
  }
  g.restore()
 }
 function strike(s,t){
  const {tx:x,ty:y,c,heavy,blocked}=s
  const p=sat(t/.5),flash=sat(1-t/.23),r=heavy?124:86
  g.save();g.globalAlpha=1-p
  if(blocked)shieldField(x-40,y,96,c,p)
  light(x,y,r*1.4,c,flash*.94);light(x,y,r*1.9,c,flash,.12)
  if(s.mark)scope(x,y,49+8*p,c,t*2)
  if(heavy)for(let i=0;i<8;i++)ring(x,y,18+out(p)*r,c,3,1,i*tau/8+t,.58)
  ring(x,y,9+out(p)*r*.75,'#fff7ed',2*(1-p)+.6)
  if(flash){star(x,y,r*flash,c,-.27);star(x,y,r*.72*flash,'#fffde8',.24)}
  g.restore()
 }
 function paint(s,t){
  const {c,x,y,tx,ty,attack}=s
  g.save()
  if(t<.18){
   const p=sat(t/.15)
   light(x,y,59*p,c,.65);star(x,y,18*p,'#fff9d1',p)
   for(let i=0;i<3;i++)ring(x,y,7+36*(1-p),c,2,.95,t*12+i*tau/3,1.35)
   if(s.mark||s.detonate||s.n===12||s.foe===4)scope(tx,ty,72-28*p,c,-p)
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
   tone(s.heavy?172:225,39,s.heavy?.36:.21,.21)
   tone(980,105,.105,.092,0,'triangle')
   if(s.heavy)tone(87,33,.44,.13,.06,'triangle')
  }
 }
 function tag(s){
  const el=document.createElement('div')
  el.className='fxNumber'+(s.heavy?' critical':'')
  el.style.setProperty('--tone',s.c)
  el.style.left=(s.tx+(s.foe>=0?67:-67))*2+'px'
  const lane=Array.from($('arena').querySelectorAll('.fxNumber')).filter(x=>Math.abs(parseFloat(x.style.left)-parseFloat(el.style.left))<150).length%3
  el.style.top=Math.max(186,(s.ty-48)*2)+lane*62+'px'
  el.textContent=s.attack?(s.blocked?'格挡':(s.detonate?'引爆  ':'')+'−'+s.damage):
   (s.block?'护盾 +'+s.block:s.n===5?'生命 +'+s.heal:s.points?'行动点 +'+s.points:'增伤 +3')
  $('arena').append(el)
  const a=animate(el,[{scale:.65,opacity:.65},{scale:1.18,opacity:1,offset:.1},{scale:1,translate:'0 -10px',offset:.24},{translate:'0 -30px',opacity:1,offset:.68},{translate:'0 -70px',opacity:0}],680)
  if(a)a.finished.catch(()=>{}).finally(()=>el.remove());else el.remove()
 }
 function impact(s){
  const {tx,ty,heavy,c,attack,foe,blocked}=s
  hitSound(s);tag(s)
  sparks(tx,ty,c,heavy?43:21,heavy?1.32:.86,attack?'streak':'chip')
  if(!attack)return
  const target=$(foe>=0?'ally':'rival')
  const lit='brightness(1.75) drop-shadow(0 0 13px '+c+')'
  actors.act(foe<0,s.kill?'fall':blocked?'block':'hurt',heavy)
  animate(target,[{filter:lit},{filter:'brightness(1.16) drop-shadow(0 0 8px '+c+')',offset:.34},
   {filter:'brightness(1)'}],heavy?290:200,0,'steps(8)','pose')
  const strength=blocked?2:heavy?9:4
  const bumps=[0,1,-.85,.56,-.34,.18,0].map((v,i)=>({translate:(v*strength)+'px '+(i%2?-1:1)*Math.abs(v)*strength*.55+'px'}))
  if(prefs.shake)for(const id of ['city','combatFx'])animate($(id),bumps,heavy?245:155,0,'linear','shake-'+id)
  const bar=$(foe>=0?'player':'enemy').querySelector('.bar')
  animate(bar,[{boxShadow:'0 0 20px '+c,filter:'brightness(1.8)'},{boxShadow:'0 0 0 transparent',filter:'brightness(1)'}],320)
  if(s.kill){
   sparks(tx,ty,'#ffcc67',68,1.54,'chip')
   animate(target,[{opacity:1},{opacity:.8,filter:'brightness(2)'},{opacity:0,translate:'0 -42px'}],395,108,'steps(9)','defeat')
  }
 }
 const loop=kontra.GameLoop({context:g,blur:true,
  update(dt){
   particles.update(dt)
   for(const s of shots){
    s.age+=dt
    if(!s.hit&&s.age>=.255){s.hit=true;impact(s)}
   }
   while(shots.length&&shots[0].age>.84)shots.shift()
  },
  render(){
   if(reduced()){reset();return}
   for(const s of shots)paint(s,s.age)
   g.save();particles.render();g.restore()
   if(!shots.length&&!particles.size)loop.stop()
  }
 })
 function reset(){
  actors.reset()
  shots.length=0;particles.clear()
  if(!loop.isStopped)loop.stop()
  g.clearRect(0,0,canvas.width,canvas.height)
  for(const a of running)a.cancel()
  running.clear()
  document.querySelectorAll('.fxNumber,.spentFx,.fxDust').forEach(el=>el.remove())
 }
 function fire(n,{damage=0,block=0,points=0,heal=0,combo,mark,detonate,foe=-1,kill=false}={}){
  const incoming=foe>=0,attack=incoming||damage>0,blocked=incoming&&!damage
  const heavy=!!(detonate||combo?.roll||damage>=14||kill||n===7||foe>=3)
  const c=blocked?'#56fff1':incoming?foeTints[foe]:tints[n]
  const boon=!incoming&&(block||points||n===5||n===4)
  const s={age:0,n,damage,block,points,heal,mark,detonate,foe,kill,heavy,c,attack,blocked,boon}
  if(reduced()){hitSound(s);return}
  const h=canvas.height
  const ax=188,ay=h*.92-$('ally').offsetHeight*.245,rx=616,ry=h*.92-$('rival').offsetHeight*.25
  const size=$('ally').offsetHeight
  Object.assign(s,{reach:incoming?0:size*.418-43,lift:incoming?0:size*(heroId ? .059 : -.082),ax,ay,x:incoming?rx-23:ax+43,y:incoming?ry:ay,
   tx:incoming?ax+(blocked?76:9):attack?rx:ax,ty:incoming?ay:attack?ry:ay})
  if(shots.length===5)shots.shift()
  shots.push(s)
  if(loop.isStopped)loop.start()
  actors.act(incoming,attack?'attack':'cast',heavy)
  animate($(incoming?'rival':'ally'),[{filter:'brightness(1)'},{filter:'brightness(1.24) drop-shadow(0 0 12px '+c+')',offset:.45},
   {filter:'brightness(1)'}],450,0,'steps(10)','pose')
  if(attack)animate($('city'),[{opacity:1},{opacity:heavy?.67:.82,offset:.37},{opacity:1,offset:.46},{opacity:1}],550,0,'linear','dimmer')
  if(!incoming)animate($('played'),[{opacity:0},{opacity:0,offset:.65},{opacity:1}],550,0,'linear','history')
  tone(attack?180:360,attack?670:920,.19,.055,0,'triangle')
  if(boon)sparks(ax,ay+36,c,18,.75,n===5?'plus':'chip')
 }
 function spend(i){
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
  if(!reduced()){
   glitter(wrap,'#95fffc',32,80,172)
   animate(wrap,[{filter:'brightness(1)'},{filter:'brightness(1.8) drop-shadow(0 0 22px #78efff)',offset:.3},{filter:'brightness(1)'}],450)
  }
  tone(160,960,.24,.08,0,'triangle');tone(190,41,.3,.14,.16)
 }
 function unveil(slot,n,index,skip){
  const rank=grade[n],delay=index*172
  slot.classList.add('fxSlot')
  slot.style.setProperty('--shine',tierColors[rank])
  if(skip||reduced()){slot.classList.add('steady');return}
  slot.style.setProperty('--delay',delay+'ms')
  slot.classList.add('showTier'+rank)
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
 function result(){
  if(reduced())return
  const box=$('modal')
  box.classList.add('fxResult')
  setTimeout(()=>box.classList.remove('fxResult'),740)

 }
 return {fire,spend,dealCards,reset,tear,unveil,result,reduced}
})()

