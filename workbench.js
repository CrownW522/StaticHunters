// Run-only equipment. A branch is bound to the card blueprint, not an index
// in the hand, so shuffling, retaining and buying duplicates preserve it.
const artifacts=[
 ['迁徙羽','保留手牌时，下回合多 1 行动点。','#81ede9','M6 22V13H10V9H14V5H25V14H21V18H17V22H12V27H6V24H9V20H13V16H17V12H14V15H10V19H7V22Z'],
 ['翠毒腺','每张施加腐蚀的牌额外叠加 2 层。','#b1ef65','M11 4H21V8H19V13H22V16H25V24H22V27H10V24H7V16H10V13H13V8H11ZM14 15V18H10V21H22V18H18V15Z'],
 ['赤阳电池','开战时获得 2 层电荷。','#ffb653','M16 3H24L18 13H26L11 29L14 19H6Z'],
 ['棱镜眼','引爆标记时获得 7 点护盾。','#bc9cff','M4 13H8V10H12V7H20V10H24V13H28V19H24V22H20V25H12V22H8V19H4ZM11 12V20H14V22H18V20H21V12H18V10H14V12ZM14 13H18V18H14Z'],
 ['霜甲片','完全格挡敌人攻击，下回合额外获得 4 护盾。','#7fcfff','M5 6H11V4H21V6H27V17H24V21H21V24H18V27H14V24H11V21H8V17H5ZM14 8V13H9V17H14V22H18V17H23V13H18V8Z'],
 ['五刃轮','每回合第 5 击由出牌、职业技能或支援打出时追加 8 点。','#ff799d','M16 3H24L19 10L28 11L29 18L21 16L24 25L17 29L15 20L8 26L3 20L11 15L4 10L10 5L14 12ZM14 13V18H19V13Z'],
 ['缝合针','每次击破装甲恢复 3 生命。','#ff9872','M12 4H20V12H28V20H20V28H12V20H4V12H12ZM14 9V14H9V16H16V9Z'],
 ['暮光芯','回合开始时生命不超过一半，获得 5 护盾。','#e795ed','M6 5H26V10H23V13H20V19H23V22H26V27H6V22H9V19H12V13H9V10H6ZM11 9V11H14V14H18V11H21V9ZM14 20V22H11V24H21V22H18V20Z'],
 ['三相环','每回合首次触发三相共鸣时，返还 1 行动点。','#ffdb76','M13 3H19V6H22V12H19V15H13V12H10V6H13ZM6 15H12V18H15V24H12V27H6V24H3V18H6ZM20 15H26V18H29V24H26V27H20V24H17V18H20Z']
]
function artifactIcon(i){
 const [,,color,path]=artifacts[i]
 return '<svg class="artifactIcon" viewBox="0 0 32 32" shape-rendering="crispEdges" style="--hue:'+color+'" aria-hidden="true"><path fill="#070c21" transform="translate(0 2)" fill-rule="evenodd" d="'+path+'"/><path fill="currentColor" fill-rule="evenodd" d="'+path+'"/><path fill="#fff9df" d="M3 4H5V6H3ZM26 24H28V26H26ZM13 6H17V8H13Z"/></svg>'
}
const traits={
 punch:['重击','首段基础伤害 +5'],rapid:['连射','额外攻击一次'],wall:['固守','额外获得 5 护盾'],
 toxin:['酸蚀','额外施加 3 层腐蚀'],cell:['充电','额外获得 2 电荷'],tag:['追踪','命中后施加标记'],
 heal:['再生','额外恢复 4 生命'],spark:['回流','返还 1 行动点'],sting:['尖刺','本回合格挡反击 +7'],
 carry:['蓄盾','最多保留 8 余盾至下回合'],echo:['余烬','释放后留下 4 层腐蚀'],
 charge:['余电','释放后留下 2 电荷'],coil:['回弹','释放后留下 7 反冲'],
 double:['双核','本场增伤额外 +2'],coat:['加固','立即和每回合额外 +3 护盾'],
 burst:['过载','每段基础伤害 +2'],nest:['繁殖','额外安装一层蛛巢，上限仍为 2'],
 reserve:['回收','本场用后不移除'],siphon:['转化','每 2 层电荷额外获得 3 护盾']
}
const forks={
 0:['punch','toxin'],1:['toxin','cell'],2:['wall','sting'],4:['double','wall'],5:['heal','reserve'],
 6:['punch','carry'],7:['punch','tag'],9:['coat','sting'],10:['spark','cell'],11:['rapid','wall'],
 12:['burst','tag'],13:['reserve','toxin'],14:['wall','carry'],15:['toxin','wall'],16:['spark','cell'],
 17:['rapid','burst'],24:['burst','cell'],25:['reserve','toxin'],26:['rapid','wall'],27:['rapid','tag'],
 28:['burst','spark'],29:['rapid','wall'],30:['toxin','rapid'],31:['reserve','cell'],32:['nest','wall'],
 33:['echo','spark'],34:['wall','sting'],35:['wall','sting'],36:['carry','cell'],37:['coil','wall'],
 38:['burst','tag'],39:['reserve','spark'],40:['cell','wall'],41:['charge','siphon']
}
function newKit(){return {owned:[],offers:[],claims:0,parts:1,mods:{},section:'relics',selected:null}}
let kit=newKit()
const owns=i=>kit.owned.includes(i)
function earnRelic(){
 if(kit.owned.length+kit.claims>=artifacts.length)return
 kit.claims++
 if(!kit.offers.length)rollRelics()
}
function rollRelics(){
 if(!kit.claims){kit.offers=[];return}
 const choices=sample(artifacts.map((_,i)=>i).filter(i=>!owns(i)),3)
 const matching=[1,4,2][focusSchool]
 if(matching!=null&&!kit.owned.length&&!choices.includes(matching))choices[0]=matching
 kit.offers=choices
}
function chooseRelic(i){
 if(phase!=='map'||currentTab!=='bench'||!unlocked('relics')||!kit.offers.includes(i)||owns(i))return
 learned('relics');kit.owned.push(i);kit.claims--;rollRelics()
 mapNotice='已获得遗物 · '+artifacts[i][0]
 chime(587,.24);chime(880,.36,.09);mapTab('bench')
}
function chooseFork(n,k){
 if(phase!=='map'||currentTab!=='bench'||!unlocked('bench')||kit.parts<modCost()||kit.mods[n]||!forks[n]?.includes(k)||!deck.concat(reserve).includes(n))return
 learned('bench');kit.parts-=modCost();kit.mods[n]=k
 mapNotice=cards[n][0]+' · '+traits[k][0]+' 已生效'
 percussion('dock');chime(880,.24,.07);mapTab('bench')
}
function branchEffect(n,mod){
 const k=kit.mods[n]
 if(k==='toxin')mod.acid=(mod.acid||0)+3
 if(k==='cell')mod.charge=(mod.charge||0)+2
 if(k==='tag')mod.mark=true
 if(k==='sting')mod.spikes=(mod.spikes||0)+7
 if(k==='carry')mod.carry=true
 if(k==='nest')mod.nest=2
 if(k==='wall')mod.extraBlock=5
 if(k==='coat')mod.extraBlock=3
 if(k==='siphon')mod.extraBlock=3*Math.floor(flow.charge/2)
 if(k==='echo')mod.acid=4-flow.acid
 if(k==='charge')mod.charge=2-flow.charge
 if(k==='coil')mod.refund=7
 if(owns(1)&&mod.acid>0&&k!=='echo'){mod.acid+=2;mod.venom=true}
 return mod
}
function benchView(){
 if(!unlocked('relics'))kit.section='mods'
 const crafting=kit.section==='mods'
 configHead(crafting?'前两种牌各耗 1 零件，此后各耗 2 枚。所有同名牌共享升级，本局不能改选。':'解锁时、之后每次开局和击败精英或首领时可选一件。遗物自动生效，跨章节和周目保留，重新开局清空。')
 const bar=document.createElement('div');bar.id='benchTabs'
 for(const [id,label] of [['relics','遗物　'+kit.owned.length+' / '+artifacts.length+(kit.claims?'　待选 '+kit.claims:'')],['mods','卡牌升级　零件 ×'+kit.parts]]){
  if(id==='relics'&&!unlocked('relics'))continue
  bar.append(action(label,()=>{kit.section=id;mapTab('bench')},false,kit.section===id?'lit':''))
 }
 $('mapPage').append(bar)
 if(crafting){upgradeList();return}
 const rack=document.createElement('div');rack.id='relicRack'
 const card=i=>{
  const [name,desc,c]=artifacts[i],active=owns(i)
  const el=action('',()=>chooseRelic(i),active,'relicCard hardware')
  el.dataset.relic=i;el.style.setProperty('--tier',c)
  el.innerHTML='<div class="relicArt">'+artifactIcon(i)+'</div><div><small>RELIC　/　0'+(i+1)+'</small><h3>'+name+'</h3><p>'+desc+'</p></div>'+(active?'':'<b>选择遗物　▸</b>')
  return el
 }
 if(kit.claims){
  const grid=document.createElement('div');grid.id='relicPick'
  grid.append(...kit.offers.map(card));rack.append(grid)
 }
 const h=document.createElement('h3')
 h.textContent='已装备　/　'+(kit.owned.length||'尚未选择')
 const grid=document.createElement('div');grid.id='relicBag'
 grid.append(...kit.owned.map(card));rack.append(h,grid);$('mapPage').append(rack)
}
function upgradeList(){
 const all=[...deck,...reserve],ids=[...new Set(all)].filter(n=>forks[n])
 if(!ids.includes(kit.selected))kit.selected=ids.find(n=>!kit.mods[n])??ids[0]
 const wrap=document.createElement('div');wrap.id='workSlots'
 const list=document.createElement('div');list.id='blueprints'
 const panel=document.createElement('div');panel.id='branchPanel'
 for(const n of ids){
  const b=action('',()=>{
   const top=list.scrollTop;kit.selected=n;mapTab('bench');$('blueprints').scrollTop=top
  },false,'blueprint')
  b.setAttribute('aria-pressed',kit.selected===n)
  b.dataset.plan=n;b.style.setProperty('--tier',tierColors[grade[n]])
  b.innerHTML='<i class="illustration"></i><span>'+cards[n][0]+' ×'+all.filter(id=>id===n).length+'</span><small>'+(deck.includes(n)?'出战':'备用')+'</small><b>'+(kit.mods[n]?'◆ '+traits[kit.mods[n]][0]:'◇')+'</b>'
  illustrate(b.firstChild,n);list.append(b)
 }
 const id=kit.selected,installed=kit.mods[id]
 panel.innerHTML='<div class="planArt illustration"></div><div class="planInfo"><small>'+tiers[grade[id]]+'　 /　 '+types[cards[id][1]]+' · '+cards[id][2]+' 费</small><h2>'+cards[id][0]+'</h2><p>'+cards[id][3]+'</p></div><div id="forks"></div>'
 illustrate(panel.firstChild,id)
 forks[id].forEach((key,j)=>{
  const [name,text]=traits[key],chosen=key===installed
  const b=action('',()=>chooseFork(id,key),!!installed||kit.parts<modCost(),chosen?'installed':'')
  b.dataset.mod=key
  b.innerHTML='<small>分支 '+(j?'B':'A')+'</small><h3>'+name+'</h3><p>'+text+'</p><b>'+(chosen?'✓ 已安装':installed?'已锁定':kit.parts>=modCost()?'安装　/　'+modCost()+' 零件':'需要 '+modCost()+' 零件')+'</b>'
  panel.lastChild.append(b)
 })
 wrap.append(list,panel);$('mapPage').append(wrap)
}


// Forecasts and resolution consult the same rule. Future turns show the
// unresolved attack, while the current turn reacts to every card and retain.
function suppressedRound(r){
 return elite&&r>1&&(chapter===2||!charged(r))
}
function enemyRule(r=round,state){
 const count=state?.strikes??hits
 const live=r===round,even=r%2===0
 const rule=(name,caption,active,met,extra=0,kind='')=>({
  name,caption,active,met:live&&met,extra:active&&!(live&&met)?extra:0,kind
 })
 if(chapter===1){
  if(elite)return rule('断路',suppressedRound(r+1)?'本轮命中 3 次，下轮免行动点惩罚':'下轮重击，保留完整行动点',suppressedRound(r+1),count>=3,0,'freedom')
  if(stage===0)return rule('锁定','偶数轮攻击 +3，标记或引爆解除',even,marked||flow.popped,3)
  if(stage===1)return rule('合镜','每 3 轮合击，命中 3 次减伤 5',r%3===0,count>=3,5,'mirror')
  if(stage===2)return rule('铸甲','偶数轮修复 12 装甲，叠 6 盾阻止',even,shield>=6,0,'repair')
  return rule('记忆锁','偶数轮攻击 +5，打出 2 种牌解除',even,new Set(chain).size>=2,5)
 }
 if(elite)return rule('逆流','完全格挡，下回合免行动点惩罚',true,shield>=enemyBase(r,state),0,'freedom')
 if(stage===0)return rule('声呐','偶数轮攻击 +4，留牌躲避',even,flow.kept>=0,4)
 if(stage===1)return rule('汲取','偶数轮伤到生命时回复 10，叠盾抵挡',even,shield>=enemyBase(r,state),0,'leech')
 if(stage===2)return rule('双重奏','偶数轮攻击 +5，用完行动点打断',even,ap===0,5)
 if(r%3===0)return rule('返潮','本轮 3 击破潮，额外恢复 3 生命',true,count>=3,0,'surge')
 return rule('前奏','潮汐前一轮攻击 +4，叠 6 盾解除',r%3===2,shield>=6,4)
}
function afterEnemy(rule,loss,blocked){
 const notes=[]
 if(rule.active){
  if(rule.kind==='repair'&&!rule.met){armor+=12;notes.push('敌人装甲 +12')}
  if(rule.kind==='leech'&&loss){const old=hull;hull=Math.min(max,hull+10);notes.push('敌人回复 '+(hull-old))}
  if(rule.kind==='freedom'&&rule.met){flow.free=true;notes.push('压制解除')}
  if(rule.kind==='surge'&&rule.met){heal(3);notes.push('破潮回血')}
 }
 if(flow.kept>=0&&owns(0)){flow.bonusAP=1;signalRelic(0);notes.push('迁徙羽 +1 点')}
 if(charged(round+1)&&ap>0){flow.bonusAP=(flow.bonusAP||0)+1;notes.push('留存 1 行动点')}
 if(!loss&&blocked>0&&owns(4)){flow.bonusShield=4;signalRelic(4);notes.push('霜甲 +4')}
 return notes.length?'　·　'+notes.join(' · '):''
}
// UI notifications do not change damage or mutate hover previews.
const relicSignals=new Set()
function signalRelic(id){relicSignals.add(id)}
function showTactics(){
 const info=enemyRule(round,endProjection()),el=$('foeRule')
 el.className=info.active?info.met?'safe':'warn':''
 el.innerHTML='<b>'+info.name+'　'+(info.active?(info.met?'✓ 已达成':'本轮'):'预告')+'</b><span>'+info.caption+'</span>'
 const tray=$('trinkets')
 if(tray.dataset.equipped!==kit.owned.join()){
  tray.dataset.equipped=kit.owned.join()
  tray.innerHTML=kit.owned.map(i=>'<i data-id="'+i+'" title="'+artifacts[i][0]+'　'+artifacts[i][1]+'">'+artifactIcon(i)+'</i>').join('')
 }
 if(relicSignals.size){
  const active=[...relicSignals];relicSignals.clear()
  const label=document.createElement('span')
  label.textContent=active.map(i=>artifacts[i][0]).join(' · ')+'　触发'
  tray.querySelector('span')?.remove();tray.append(label)
  setTimeout(()=>label.remove(),1500)
  if(!effects.reduced())for(const icon of tray.querySelectorAll('i')){
   if(active.includes(Number(icon.dataset.id)))icon.animate([{scale:1},{scale:1.35,filter:'brightness(2)',offset:.23},{scale:1}],{duration:560,easing:'ease-out'})
  }
 }
}
function describeMod(n){
 const info=traits[kit.mods[n]]
 return info?'◆ '+info.join(' · '):''
}

