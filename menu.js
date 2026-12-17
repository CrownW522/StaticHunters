const systemBox=$('systemBox')
const phases={play:'战斗中',reward:'开包选牌',map:'行进地图',event:'随机事件',shop:'商店',remove:'删牌',story:'备份室',won:'已通关',lost:'本局结束'}
const prefs={volume:65,rain:true,shake:true,reduced:false,fullscreen:false}
let slot=0,activeEvent,pendingPack,victoryNote,currentTab,menuBack=()=>{},lastData='',restoring=false
const slotKey=i=>'rainoff.slot.'+i
function warning(msg){
 document.querySelectorAll('.storageError').forEach(el=>el.remove())
 const box=document.querySelector('dialog:modal:last-of-type')||document.querySelector('dialog:modal')
 if(msg&&box){
  const error=document.createElement('div');error.className='storageError';error.textContent=msg;box.append(error)
 }
 $('saveWarning').hidden=!msg;$('saveWarning').textContent=msg
}
function snapshot(){
 return {version:1,heroId,starterCount,skillUsed,phase,hp,deck,stage,hull,max,round,ap,shield,marked,power,coat,hand,draw,discard,ending,
  credits,cycle,elite,events,stock,packs,removed,receipt,chain,bonusRoll,historyIds,reserve,loadout,trail,selected,mapNotice,
  activeEvent,currentTab,victoryNote,tip:$('tip').textContent,pack:phase==='reward'?pendingPack():null}
}
function checkpoint(force=false){
 if(!slot||restoring||!phases[phase])return false
 try{
  const data=snapshot(),json=JSON.stringify(data)
  if(force||json!==lastData){
   localStorage.setItem(slotKey(slot),JSON.stringify({...data,time:Date.now()}))
   lastData=json;warning('')
  }
  return true
 }catch{warning('存档失败，请检查本地存储空间。当前进度仅在游戏内保留。');return false}
}
function readSlot(i){
 try{
  const raw=localStorage.getItem(slotKey(i))
  if(!raw)return null
  const s=JSON.parse(raw)
  if(s.version!==1||!Object.hasOwn(phases,s.phase)||!Array.isArray(s.deck)||!s.trail?.every(id=>Object.hasOwn(stops,id))||!s.hand?.every(n=>cards[n])||s.phase==='reward'&&!s.pack)throw Error()
  return s
 }catch{return {broken:true}}
}
function slots(){return [1,2,3].map(i=>({i,data:readSlot(i)}))}
function summary(s){
 if(!s)return '空存档'
 if(s.broken)return '无法读取此存档'
 const location=stops[s.trail.at(-1)]?.[2]||'雨城入口'
 return heroes[s.heroId??0].name+'　周目 '+(s.cycle+1)+'　·　'+location+'　·　'+phases[s.phase]+'　·　生命 '+s.hp+'/36'
}
function clearScreens(){
 effects.reset()
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 $('modal').replaceChildren();$('collection').replaceChildren();$('cityMap').replaceChildren();$('preview').replaceChildren()
 document.querySelectorAll('.pop').forEach(el=>el.remove())
}
function newGame(i){
 chooseHero(i)
}
function resumeSlot(i){
 const s=readSlot(i)
 if(!s||s.broken||s.phase==='lost')return
 restoring=true
 try{
  clearScreens();slot=i
  ;({phase,hp,deck,stage,hull,max,round,ap,shield,marked,power,coat,hand,draw,discard,ending,
    credits,cycle,elite,events,stock,packs,removed,receipt,chain,bonusRoll,historyIds,reserve,loadout,trail,selected,mapNotice,activeEvent,currentTab,victoryNote}=s)
  heroId=s.heroId??0;starterCount=s.starterCount??3;skillUsed=s.skillUsed??false
  document.body.dataset.hero=heroId
  if(packs)for(const pack of packs){pack.count=5;pack.take=5;pack.ids=pool}
  document.body.classList.toggle('preparing',!round)
  if(round)render(s.tip);else $('tip').textContent=s.tip
  switch(phase){
   case 'map':openMap(mapNotice);selected=s.selected;mapTab(s.currentTab||'path');break
   case 'shop':shop();break
   case 'remove':removeCard();break
   case 'event':randomEvent('收到一段失真的录音。',activeEvent);break
   case 'story':story();break
   case 'won':afterDraft(victoryNote);break
   case 'reward':{
    const r=s.pack
    const done=r.mode==='starter'?collectStarter:r.mode==='shop'?collectShop:r.skip?afterDraft:msg=>{receipt=msg;shop()}
    draft(r.title,r.body,r.ids,r.left,done,r.skip,r.source,r,r.mode||'legacy')
    break
   }
  }
  lastData=JSON.stringify(snapshot())
 }catch{home();warning('读取失败，原存档已保留。')}
 finally{restoring=false}
}
function panelMenu(title,back){
 menuBack=back;systemBox.className='system'
 systemBox.innerHTML='<small>GODSEND　 /　 SYSTEM</small><h2></h2><div id="menuItems"></div>'
 systemBox.querySelector('h2').textContent=title
 if(!systemBox.open)systemBox.showModal()
 systemBox.scrollTop=0
 return $('menuItems')
}
function home(){
 clearScreens();slot=0;phase='home'
 const list=slots(),latest=list.filter(x=>x.data&&!x.data.broken&&x.data.phase!=='lost').sort((a,b)=>b.data.time-a.data.time)[0]
 menuBack=()=>{}
 systemBox.className='titleScreen'
 systemBox.innerHTML='<div class="titleScene"><canvas id="evening" width="888" height="444" aria-hidden="true"></canvas></div><div class="titleBody"><small class="district">雨港市　／　SECTOR 09</small><h1 class="logo">Godsend</h1><div id="titleActions"></div><p id="lastRun"></p></div><div class="edition">↑ ↓　选择　　ENTER　确认　　F11　全屏</div>'
 const area=$('titleActions')
 if(latest){
  const cont=action('继续游戏',()=>resumeSlot(latest.i),false,'primary');cont.id='resume';area.append(cont)
 }
 const begin=action('开始新游戏',()=>{
  const empty=list.find(x=>!x.data)
  if(empty)newGame(empty.i);else manageSlots(true)
 },false,latest?'':'primary')
 begin.id='newGame';area.append(begin,action('存档管理',()=>manageSlots()),action('游戏设置',()=>settings(home)),action('操作指南',()=>guide(home)))
 if(window.chrome?.webview)area.append(action('退出游戏',()=>chrome.webview.postMessage('exit')))
 $('lastRun').textContent=latest?'存档 0'+latest.i+'　 /　'+summary(latest.data):'新游戏将使用空存档位，进度自动保存在本机。'
 systemBox.showModal()
 titleSequence(area)
}
function confirmMenu(title,msg,fn,back){
 const area=panelMenu(title,back),p=document.createElement('p')
 p.textContent=msg;area.append(p,action('取消',back),action('确认',fn,false,'danger'))
}
function manageSlots(overwrite=false){
 const back=()=>manageSlots(overwrite),area=panelMenu(overwrite?'选择要覆盖的存档':'存档管理',home)
 for(const {i,data} of slots()){
  const row=document.createElement('section')
  const h=document.createElement('b');h.textContent='0'+i+'　'+summary(data);row.append(h)
  if(data&&!data.broken){
   const time=document.createElement('p')
   time.textContent=new Date(data.time).toLocaleString('zh-CN')+'　 ·　 出战 '+data.deck.length+' 张　 ·　 ₵ '+data.credits
   row.append(time)
   if(!overwrite&&data.phase!=='lost')row.append(action('读取',()=>resumeSlot(i)))
  }
  row.append(action(data?'覆盖新开':'新建游戏',()=>data?confirmMenu('覆盖存档 0'+i,'原有进度将被替换，无法撤销。',()=>newGame(i),back):newGame(i)))
  if(data&&!overwrite)row.append(action('删除',()=>confirmMenu('删除存档 0'+i,'删除后无法恢复此存档。',()=>{try{localStorage.removeItem(slotKey(i));back()}catch{warning('删除失败。')}},back),false,'danger'))
  area.append(row)
 }
 area.append(action('返回主菜单',home))
}
function pauseGame(){
 if(!slot||!phases[phase])return
 checkpoint()
 const back=()=>systemBox.close(),area=panelMenu('游戏菜单',back)
 area.append(action('返回游戏　 Esc',back,false,'primary'),action('立即存档',()=>{if(checkpoint(true))$('slotInfo').textContent='已保存至存档 0'+slot+'　'+new Date().toLocaleTimeString()}),action('游戏设置',()=>settings(pauseGame)),action('操作指南',()=>guide(pauseGame)),action('保存并返回主菜单',()=>{if(checkpoint(true))home()}))
 const info=document.createElement('p');info.id='slotInfo';info.textContent='存档 0'+slot+'　 /　 '+phases[phase]+'　 ·　 自动保存';area.append(info)
}
function guide(back){
 const area=panelMenu('操作指南',back)
 area.innerHTML='<p>Q 使用职业技能，每场战斗一次。点击手牌或按数字 1–5 出牌。空格结束回合。每回合抽 5 张，护盾在受击后清空。</p><p>信标或线人施加标记，脉冲或断电引爆。连续打出三种不同类型可触发三相共鸣，每战首次共鸣奖励一次重抽。</p><p>胜利后点击或横划开包。地图中可调整出战牌组和两项被动技能，选择亮起的节点出发。失败结束本局。</p><p>D　牌组　　 Esc　菜单或返回　　 F11　全屏</p>'
 area.append(action('返回',back))
}
function applyPrefs(){
 if(prefs.reduced)effects.reset()
 else actors.wake()
 document.body.classList.toggle('lowMotion',prefs.reduced)
 document.body.classList.toggle('dry',!prefs.rain)
 try{localStorage.setItem('rainoff.settings',JSON.stringify(prefs))}catch{warning('设置无法写入本机。')}
}
function toggleDisplay(){
 if(window.chrome?.webview){
  prefs.fullscreen=!prefs.fullscreen;chrome.webview.postMessage('fullscreen');applyPrefs()
 }else{
  const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  op.catch(()=>warning('无法切换全屏，请使用窗口模式。'))
 }
 updateDisplayLabel()
}
function updateDisplayLabel(){
 if($('displayMode'))$('displayMode').textContent=(window.chrome?.webview?prefs.fullscreen:document.fullscreenElement)?'切换为窗口模式':'切换为全屏模式'
}
function settings(back){
 const area=panelMenu('游戏设置',back)
 area.innerHTML='<label>音效音量 <output id="level"></output><input type="range" id="volume" min="0" max="100"></label><label>雨景特效<input type="checkbox" id="rainSetting"></label><label>命中震动<input type="checkbox" id="shakeSetting"></label><label>减少动态效果<input type="checkbox" id="motionSetting"></label>'
 $('volume').value=prefs.volume;$('level').textContent=prefs.volume+'%'
 $('volume').oninput=e=>{prefs.volume=Number(e.target.value);$('level').textContent=prefs.volume+'%';applyPrefs()}
 $('volume').onchange=()=>chime(520,.24)
 for(const [id,key] of [['rainSetting','rain'],['shakeSetting','shake'],['motionSetting','reduced']]){
  $(id).checked=prefs[key];$(id).onchange=e=>{prefs[key]=e.target.checked;applyPrefs()}
 }
 const display=action('',toggleDisplay);display.id='displayMode'
 area.append(display,action('完成',back,false,'primary'));updateDisplayLabel()
}
function boot(){
 try{const p=JSON.parse(localStorage.getItem('rainoff.settings'));if(p)Object.assign(prefs,p)}catch{}
 systemBox.oncancel=e=>e.preventDefault()
 document.addEventListener('fullscreenchange',updateDisplayLabel)
 window.addEventListener('pagehide',()=>checkpoint())
 applyPrefs()
 if(prefs.fullscreen&&window.chrome?.webview)chrome.webview.postMessage('fullscreen')
 home()
}
