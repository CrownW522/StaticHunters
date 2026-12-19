let audioBus
function chime(freq,length,delay=0){
 try{
  if(!prefs.volume)return
  audioBus??=new AudioContext()
  const c=audioBus,o=c.createOscillator(),g=c.createGain(),s=c.currentTime+delay
  o.type='sine';o.frequency.value=freq
  g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.045*prefs.volume/80,s+.015);g.gain.exponentialRampToValueAtTime(.0001,s+length)
  o.connect(g).connect(c.destination);o.start(s);o.stop(s+length)
 }catch{}
}
function presentPack(grid,title,count,decode){
 const wrap=action('',tear,false,'wrapper')
 const name=title.includes('启程')?hero().name+' · 启程':title.includes('霓虹包')?'霓虹限定':title.includes('街市包')?'街市精选':elite?'禁区典藏':'战利补给'
 wrap.classList.toggle('premium',title.includes('霓虹包')||(!title.includes('启程')&&elite))
 wrap.id='decode'
 wrap.innerHTML='<div class="seal"></div><div class="foil"></div><span class="packName">'+name+'　·　'+count+' 张</span>'
 wrap.setAttribute('aria-label',name+'，'+count+' 张，撕开卡包')
 grid.append(wrap)
 let busy=false,x
 wrap.onpointerdown=e=>{x=e.clientX;wrap.setPointerCapture(e.pointerId)}
 wrap.onpointermove=e=>{
  if(x===undefined||busy)return
  const delta=e.clientX-x
  wrap.style.setProperty('--tear',Math.min(1,Math.abs(delta)/100))
  if(Math.abs(delta)>95)tear()
 }
 wrap.onlostpointercapture=()=>{x=undefined;wrap.style.setProperty('--tear',0)}
 function tear(){
  if(busy)return
  busy=true;wrap.classList.add('ripped')
  chime(120,.4);chime(690,.2,.18);chime(960,.35,.31)
  effects.tear(wrap)
  function finishTear(){
   if(!wrap.isConnected)return
   if(systemBox.open||$('collection').open){setTimeout(finishTear,120);return}
   decode()
  }
  setTimeout(finishTear,prefs.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches?10:640)
 }
 choices(action('横向划开封口　 /　 点击开包',tear,false,'primary'))
}
// Each sheet has three columns and two rows. The card IDs stay stable for saves.
const sheetIndex=[0,6,1,7,4,3,8,2,5,9,10,11]
const supportArt={8:'aoi',18:'mio',20:'ritsu',22:'su',23:'ran'}
function hunterArt(el,key){
 el.style.backgroundImage='url(pixel/hunters/'+key+'.png)'
 el.style.backgroundSize='cover'
 el.style.backgroundPosition='center'
 el.style.setProperty('--portrait',({aoi:'9%',mio:'3%',ritsu:'0%',su:'14%',ran:'31%'})[key]||'18%')
}
function illustrate(el,n){
 if(supportArt[n])return hunterArt(el,supportArt[n])
 if(n>=30){
  const k=n-30
  el.style.backgroundImage='url(pixel/sequence/schools.png)'
  el.style.backgroundSize='400% auto'
  el.style.backgroundPosition=(k%4*100/3)+'% '+[6,50,94][Math.floor(k/4)]+'%'
  return
 }
 if(n>=12){
  const k=n%6
  el.style.backgroundSize='300% auto'
  el.style.backgroundImage='url(pixel/sequence/'+(n<18?'tide':n<24?'crew':'flurry')+'.png)'
  el.style.backgroundPosition=(k%3*50)+'% '+(k<3?18:82)+'%'
  return
 }
 const i=sheetIndex[n]
 el.style.backgroundImage='url(pixel/rainport/'+(i<6?'cards':'extra')+'.png)'
 el.style.backgroundPosition=(i%3*50)+'% '+(i%6<3?16:84)+'%'
}
function fitView(){
 const scale=Math.min(innerWidth/1600,innerHeight/900)
 const root=document.documentElement.style
 root.setProperty('--battleScale',scale)
 root.setProperty('--arenaHeight',innerHeight/scale-288+'px')
 root.setProperty('--cardScale',Math.min(1.17,innerWidth/1120,innerHeight/748))
}
window.addEventListener('resize',fitView)
fitView()
const rain=$('rain'),ctx=rain.getContext('2d')
function resize(){rain.width=480;rain.height=188}
new ResizeObserver(resize).observe(rain)
function weather(t){
 if(!prefs.rain||effects.reduced()||phase==="home"){requestAnimationFrame(weather);return}
 t=effects.now()
 const w=rain.width,h=rain.height
 ctx.clearRect(0,0,w,h)
 ctx.beginPath();ctx.strokeStyle='#dbf6ff4a';ctx.lineWidth=.7
 for(let i=0;i<125;i++){
  const x=(i*341.7-t*.012%w+w)%w,y=(i*31.2+t*(.14+i%3*.03))%h
  ctx.moveTo(x,y);ctx.lineTo(x-1,y+5)
 }
 ctx.stroke()
 requestAnimationFrame(weather)
}
boot();resize();requestAnimationFrame(weather)
