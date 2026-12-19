// Save the cue, not the script or a callback. A completed scene hands control
// to a different phase, so reloading the chapter summary never replays it.
let dialogueLine=0
const voices={
 zero:['零号','信号骇客','#76f8ff'],
 aoi:['葵','机甲工程师','#ffbe62'],
 yue:['岳','舰长','#ffcf80'],
 ritsu:['律','乐师','#e5a2ff']
}
function chapterScript(scene){
 const lead=heroId?'aoi':'zero',partner=heroId?'zero':'aoi'
 if(scene==='prologue')return {
  title:'序章',location:'雨港市 · 天台',next:'拆启程补给',
  lines:[
   [lead,heroId?'先别发动引擎。听，雨棚上那三下……':'葵，把耳机戴上。你听，雨声里有敲门声。'],
   [partner,heroId?'两短一长。信号是从核心塔发出来的，每隔十秒重复一次。':'两短一长。你怎么听见的？这破铁皮棚都快让雨敲穿了。'],
   [lead,'小时候我忘带钥匙，就这么敲门。只有我妹妹知道。'],
   [partner,'可白夜接管全城的梦以后，她连你的名字都不记得了。'],
   [lead,'所以我才要进塔。她把这段记忆当成信标，留给我了。'],
   [partner,heroId?'三包补给传过去了。你先拆包，我去骗过门口那只巡游眼。':'三包补给都在箱子里。拆开看看，我去撬天台的门。'],
   [lead,'等一下。先替我回个信号。两短，一长。']
  ]
 }
 if(scene==='towerTalk')return {
  title:'第一章终 · 回声',location:'核心塔 · 断电后',next:'查看下潜简报',
  lines:[
   [lead,heroId?'白夜的主机已经停转了。怎么还有东西在敲管道？':'白夜已经离线了。可我妹妹的信标还在移动。'],
   ['yue','我是岳，船在塔下。你听见的是鲸歌，我的声呐也收到了。'],
   [lead,ending?'我在备份室放出了全城的记忆。可这段歌里还有一万个名字。':'我在备份室听见她说，里面还有一万人。他们在哪儿？'],
   ['yue','海底歌剧院。白夜把梦存进了潮母弥音的歌里。她每唱完一遍，就有一万人忘掉昨天。'],
   [lead,'等等。第三个音拖得特别长……她听见我敲门了。'],
   ['yue','下潜井还能开一次。想好了吗？'],
   [lead,'开吧，舰长。这次我去给她开门。']
  ]
 }
 return {
  title:'第二章终 · 归航',location:'沉海 · 海底歌剧院',next:'查看通关结算',
  lines:[
   ['ritsu','弥音停下来了。奇怪，我的琴明明关了，最后一个音还在响。'],
   [lead,heroId?'是琴箱在震。把手放上来，两短一长。':'我把杂音滤掉了。听，两短一长。'],
   ['ritsu',ending?'你听，街口的车铃，码头的汽笛……整座雨港都在给她打拍子。':'你留的那段私人录音里，有人轻轻喊了一声「姐」。'],
   [lead,ending?'我听见妹妹了。她在笑，说这次来开门的人也太多了。':'她认出我了。她还记得，我小时候总把钥匙落在家里。'],
   ['ritsu',ending?'一万盏窗灯，全亮了。你想回她一句什么？':'回去吧。浮桥上有个姑娘，手里攥着两把钥匙。'],
   [lead,ending?'告诉她，别急着关灯。我这就回家。':'这回我可带着钥匙呢。算了……还是敲门吧。']
  ]
 }
}
function playDialogue(scene,index=0){
 const script=chapterScript(scene),box=$('modal')
 const cast=scene==='prologue'?['zero','aoi']:[heroId?'aoi':'zero',scene==='towerTalk'?'yue':'ritsu']
 if(box.open)closeBox()
 phase=scene
 box.className='dialogue '+scene
 box.innerHTML=`<section class="conversation" aria-label="${script.title}">
  <div class="sceneStage" aria-hidden="true">${cast.map((key,i)=>
   `<img class="speakerArt ${key}" data-cast="${key}" style="--side:${i};--flip:${(i===0)===(key==='aoi')?-1:1}" alt="" src="pixel/portraits/${key}.png">`).join('')}</div>
  <div class="sceneTop"><div><b>${script.title}</b><span>${script.location}</span></div>
   <button id="talkMenu" aria-label="游戏菜单">菜单　Esc</button><button id="skipScene">跳过剧情 ▸▸</button>
  </div>
  <div class="speechPanel">
   <div class="speakerPlate"><b id="who"></b><span id="job"></span></div>
   <div class="speechLine" aria-live="polite" aria-atomic="true"></div>
   <div class="talkControls"><span class="talkCount"></span><div class="talkTrack"></div>
    <span class="keyHelp">空格继续　按住 → 快进</span>
    <button id="talkBack">◂ 上一句</button><button id="talkNext" class="primary" autofocus></button>
   </div>
  </div></section>`
 const panel=box.firstElementChild,images=panel.querySelectorAll('img')
 const next=$('talkNext'),back=$('talkBack'),total=script.lines.length
 function display(i){
  dialogueLine=i
  const [key,text]=script.lines[i],[name,job,color]=voices[key]
  panel.style.setProperty('--voice',color)
  for(const img of images)img.classList.toggle('speaking',img.dataset.cast===key)
  $('who').textContent=name;$('job').textContent=job
  panel.querySelector('.speechLine').textContent=text
  panel.querySelector('.talkCount').textContent=String(i+1).padStart(2,'0')+' / '+String(total).padStart(2,'0')
  panel.querySelector('.talkTrack').style.setProperty('--read',100*(i+1)/total+'%')
  back.disabled=i===0
  next.textContent=(i===total-1?script.next:'继续')+'　▸'
  if(i===0&&document.activeElement===back)next.focus()
  checkpoint()
 }
 function leave(){
  if(phase!==scene||!panel.isConnected)return
  closeBox()
  if(scene==='prologue')starterPack()
  else chapterSummary()
 }
 function advance(){
  if(dialogueLine+1===total)leave()
  else display(dialogueLine+1)
 }
 panel.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)next.focus({preventScroll:true})
  if(!button||button===next)advance()
  else if(button===back)display(Math.max(0,dialogueLine-1))
  else if(button.id==='skipScene')leave()
  else pauseGame()
 }
 panel.onkeydown=e=>{
  if(e.code==='Escape'||e.code==='F11')return
  e.stopPropagation()
  if(!['Space','ArrowRight','ArrowLeft','Enter'].includes(e.code))return
  if(e.code==='Enter'&&!e.repeat&&e.target.closest('button'))return
  e.preventDefault()
  if(e.code==='ArrowLeft'){if(dialogueLine)display(dialogueLine-1);return}
  if(!e.repeat||e.code==='ArrowRight')advance()
 }
 display(index)
 box.showModal()
 next.focus({preventScroll:true})
}
