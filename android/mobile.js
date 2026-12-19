// Choose a logical canvas for tall tablets, 16:9 and wider phones.
const viewport=document.querySelector('meta[name=viewport]')
function fitPhone(){
 const ratio=innerWidth/innerHeight
 const width=Math.round(Math.max(1024,ratio*604))
 const content='width='+width+',user-scalable=no'
 if(viewport.content!==content)viewport.content=content
}
fitPhone()
addEventListener('resize',fitPhone)
function mobileBack(){
 if($('systemBox').open){
  if(phase==='home'&&systemBox.classList.contains('titleScreen'))return false
  menuBack()
 }else if($('collection').open)$('collection').close()
 else if(phase==='play'&&$('modal').open)closeBox()
 else pauseGame()
 return true
}
function mobileSleep(){
 if(phase==='play'&&!document.querySelector('dialog[open]'))pauseGame()
 checkpoint()
}
addEventListener('DOMContentLoaded',()=>{
 const row=$('hand')
 let press,blockUntil=0
 function clear(){
  if(press)clearTimeout(press.timer)
  press=null
 }
 row.addEventListener('contextmenu',e=>{e.preventDefault();e.stopImmediatePropagation()},true)
 row.addEventListener('pointerdown',e=>{
  clear()
  blockUntil=0
  const card=e.target.closest('.card')
  if(!card||!e.isPrimary||autoBattle.enabled())return
  card.focus({preventScroll:true})
  press={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
   const i=[...row.children].indexOf(card)
   if(i<0||autoBattle.enabled()||document.querySelector('dialog[open]'))return
   blockUntil=performance.now()+1200
   retain(i)
  },480)}
 })
 row.addEventListener('pointermove',e=>{
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>22)clear()
 })
 for(const event of ['pointercancel','pointerup','blur'])window.addEventListener(event,clear,true)
 row.addEventListener('click',e=>{
  if(performance.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation()}
 },true)
})
