// Title-only skyline. No combat timers or game random numbers are used here.
function titleSequence(area){
 const buttons=[...area.children]
 const navIcons={继续游戏:'arrow-right',开始新游戏:'zap',存档管理:'card',游戏设置:'settings-cog',操作指南:'target',退出游戏:'menu'}
 buttons.forEach(btn=>{
  const key=navIcons[btn.textContent]
  if(key)btn.insertAdjacentHTML('afterbegin',icons[key].trim())
  btn.addEventListener('focus',()=>{if(phase==='home')chime(528,.055)})
 })
 area.onkeydown=e=>{
  const index=buttons.indexOf(document.activeElement)
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  e.preventDefault()
  const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length
  buttons[next].focus()
 }
 const canvas=$('evening'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const mod=(n,m)=>n-Math.floor(n/m)*m
 function dot(x,y,color,r,a){
  ctx.globalAlpha=a
  ctx.fillStyle=color;ctx.fillRect(x|0,y|0,r,r)
 }
 function glint(x,y,c,a,r){
  const grad=ctx.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(1,c+'00')
  ctx.globalAlpha=a;ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
 }

 let last=-99
 function draw(time){
  if(!canvas.isConnected||!systemBox.open)return
  requestAnimationFrame(draw)
  if(time-last<40)return
  last=time;ctx.clearRect(0,0,w,h)
  const t=effects.reduced()?0:time/1000

  if(effects.reduced())return
  ctx.globalCompositeOperation='lighter'
  glint(832,65,'#ffa949',.36+.08*Math.sin(t*4)+.02*Math.cos(t*9),51)
  glint(753,171,'#65caff',.2+.16*Math.cos(t*2),18)
  for(let i=0;i<49;i++){
   const x=292+i*77%136,y=306+i*17%55
   if(x>389&&y>331)continue
   ctx.globalAlpha=.22+.21*Math.sin(i+3*t)
   ctx.fillStyle=i%2?'#ff88bd':'#ffddaa';ctx.fillRect(x+Math.cos(i+t)*4,y,3+i%7,1)
  }
  for(let i=0;i<26;i++){
   const x=301+(i*131%249),y=220+(i*97%76),a=.21+.2*Math.sin(1.35*t+i)
   glint(x,y,i%2?'#ff9950':'#93e8ff',a,6)
   dot(x,y,'#ffdda0',1,a)
  }
  for(let i=0;i<3;i++){
   const x=mod((t*(13+i*3)+87*i),259)+153,y=58+i*39+.05*(x-230)
   const a=Math.min(1,(412-x)/38,(x-153)/40)
   ctx.globalAlpha=a*.6;ctx.fillStyle='#ffbea1';ctx.fillRect(x-24,y+1,21,1)
   ctx.globalAlpha=a;ctx.fillStyle='#3c3055';ctx.fillRect(x-10,y-1,10,3);ctx.fillRect(x-7,y-3,4,2)
   dot(x-5,y-2,'#8bfaff',2,a)
   glint(x,y,'#ff798a',a*.65,6);dot(x,y,'#fffbc8',2,a)
  }
  if(prefs.rain){
   ctx.strokeStyle='#b0cefe';ctx.lineWidth=1
   for(let i=0;i<175;i++){
    const y=mod(i*231+t*(93+i%4*34),h+12),x=mod(i*87-y*.22,w)
    ctx.globalAlpha=.055+.045*(i%3)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-1.6,y+5+i%5);ctx.stroke()
   }
  }
  ctx.globalCompositeOperation='source-over'
  for(let i=0;i<45;i++){
   const x=mod(854+i*91-t*(17+i%6*6)+Math.cos(t+i*3)*9,w)
   const y=mod(21+i*45+t*(14+i%7)+14*Math.sin(.9*t+i),h)
   const size=1+i%3
   if(x<275)continue
   const color=i%2?'#ffa7c7':'#ffd7cc'
   dot(x,y,color,size,.78);dot(x+Math.cos(t*3+i)*size,y-1,color,size,.68)
  }
 }
 requestAnimationFrame(draw)
}

