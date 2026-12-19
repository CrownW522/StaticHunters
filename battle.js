const $=id=>document.getElementById(id)
const cards=[
 ['脉冲',0,1,'造成 7 点伤害。\n引爆改为 11 + 5 两击。'],
 ['追踪信标',1,0,'造成 3 点伤害。\n施加标记。'],
 ['折光屏障',0,1,'获得 8 护盾。'],
 ['鸦 · 线人',2,0,'标记目标受击 ×1.35'],
 ['升频芯片',3,1,'本场攻击伤害 +3。\n可叠加。'],
 ['急救贴',1,0,'恢复 5 生命。\n本场用后移除。'],
 ['反射回路',0,1,'造成 5 点伤害。\n按护盾值追加伤害。'],
 ['断电',0,2,'造成 17 点伤害。\n消耗标记，增伤16。'],
 ['葵 · 机甲工程师',2,0,'有护盾时伤害 ×1.30'],
 ['相位外套',3,1,'立即及每回合盾+5。\n可叠加。'],
 ['超频电池',1,0,'获得 2 行动点。\n本场用后移除。'],
 ['回声',0,1,'造成 9 点伤害。\n施加标记。'],

 ['双枪齐射',0,1,'连续射击 2 次，每击 3 点。'],
 ['回旋刃',0,0,'造成 3 伤害。已有 2 连击时再打一次。本场移除。'],
 ['金刚壁',0,1,'护盾 +6。本回合每次命中额外 +2。'],
 ['诱导雷',1,1,'造成 5 伤害并标记。已有连击时返还 1 行动点。'],
 ['谐振线圈',3,1,'本场每张多段攻击牌多打一次。最多安装两层。'],
 ['天坠',0,2,'连续 3 击，每击 4 点。消耗标记时每击再加 3 点。'],
 ['澪 · 狙击手',2,0,'每回合首击 ×1.45'],
 ['岳 · 舰长',2,0,'消耗标记时 ×1.65'],
 ['律 · 乐师',2,0,'第三击起 ×1.50'],
 ['焰 · 赌徒',2,0,'耗尽行动点时 ×1.60'],
 ['苏 · 医师',2,0,'生命不超过一半时 ×1.75'],
 ['岚 · 夜刃',2,0,'多段攻击每击 ×1.40'],
 ['十字斩',0,1,'每击 3 点，连斩 2 次。接在道具后多斩 1 次。'],
 ['链电鞭',0,0,'连击 2 次，每击 2 点。标记敌人。本场移除。'],
 ['破城拳',0,1,'每击 3 点，连打 2 次。有护盾再打 1 次。'],
 ['蜂群弹',0,2,'每击 4 点，连射 3 次。消耗标记再射 2 次。'],
 ['合奏',0,1,'每击 2 点，连奏 2 次。全队支援额外追击。'],
 ['龙焰',0,2,'每击 4 点，连打 3 次。每已有 2 击再打 1 次，最多加 3 次。'],
 ['蚀针',0,1,'伤害 5，腐蚀 +3。标记时改为 +5。'],
 ['酸液瓶',1,0,'施加标记和 6 层腐蚀。本场移除。'],
 ['蛛巢',3,1,'每回合末先加 3 层腐蚀。最多安装两层。'],
 ['裂解',0,2,'伤害 12。消耗全部腐蚀，每层再加 2。'],
 ['格挡拳',0,1,'打 4，护盾 +7。本回合格挡反击 8。'],
 ['冻壁',0,1,'护盾 +10。最多留 8 点余盾至下回合。'],
 ['回弹核心',3,1,'盾 +5。本场反击 5 加格挡量。不叠加。'],
 ['震地锤',0,2,'伤害 10。耗尽反冲，每点追加 2。'],
 ['电弧枪',0,1,'打 6，充 1，标记充 2。够 3 则耗 3，改打 5×3。'],
 ['电容组',1,0,'电荷 +2，护盾 +4。本场移除。'],
 ['涡轮',3,1,'盾 +5，充 1。每轮末充 1 加剩余行动点。'],
 ['轨道炮',0,2,'伤害 12。消耗全部电荷，每层再加 5。']
]
const types=['技能','道具','角色','装备'],colors=['#52f6ec','#ffcd63','#ff83b6','#b69aff']
let hp,deck,stage,hull,max,round,ap,shield,marked,power,coat,hand,draw,discard,phase,ending,flash=0
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function start(id=0){
 tally=freshTally();kit=newKit();if(!unlocked('bench')){kit.parts=0;kit.section='mods'}flow=freshFlow();deckSchool=-1;undoBuild=null
 armor=0;fracture=secondShell=false
 profiles=readSlot(slot)?.profiles||{};cardFilter=-1
 setChapter(1);crew={};squad=[];assisted=[];hits=coils=0;if(unlocked('crew'))recruit(id?8:3);heroId=id;skillUsed=false;starterCount=0;trail=[];events=shuffle([0,1,2,3,4])
 stage=round=ap=shield=power=coat=0;hull=max=encounters[0].life;marked=elite=ending=bonusRoll=false
 chain=[];historyIds=[];hand=[];draw=[];discard=[];victoryNote=null;currentTab='path'
 $('tip').textContent='';document.body.dataset.hero=id;document.body.classList.add('preparing')
 activeEvent=null;stock=packs=receipt=null;removed=false;mapNotice='';selected=null;pendingPack=null
 reserve=[];loadout=[];growth();hp=vitality();deck=[...hero().deck];credits=cycle=0;playDialogue('prologue')
}
function fight(){
 autoBattle.reset()
 tally.battle=0;flow=freshFlow()
 flow.report.enemy=foe().name
 flow.report.sources=Object.fromEntries([...deck,...squad].map(n=>[n,{uses:0,damage:0,shield:0}]))
 relicSignals.clear();$('trinkets').querySelector('span')?.remove()
 if(owns(2)){flow.charge=2;signalRelic(2)}
 effects.reset()
 document.body.classList.remove('preparing')
 coils=0;skillUsed=false;bonusRoll=false;phase='play';hull=max=foe().life+cycle*18;power=coat=round=0;marked=equipped(2)
 startArmor()
 draw=shuffle([...deck]);discard=[];hand=[]
 // Guarantee an opening combo while varying the rest of the draw.
 const intro=chapter===1&&!stage&&!cycle&&hero().combo.every(n=>deck.includes(n))
 if(intro){for(const n of hero().combo)draw.push(draw.splice(draw.indexOf(n),1)[0])}
 deal(autoBattle.enabled()?'自动战斗 · '+strategy().help:intro?hero().hint:!opener()?'下轮打出 '+burstGoal()+' 伤可打断重击。右键留牌，剩余行动点可带 1 点。':'突破巡游眼的封锁，找回失落的记忆。')
}
function deal(msg,carry=0){
 flow.popped=flow.resonated=false
 flow.dealt=0;flow.pressure=0;flow.spikes=0;flow.carry=false;flow.kept=-1
 fracture=false;hits=0;assisted=[];historyIds=[];chain=[];round++;ap=(suppressedRound(round)&&!flow.free?2:3)+(flow.bonusAP||0);shield=carry+coat+(flow.bonusShield||0)+(owns(7)&&hp*2<=vitality()?5:0)+(equipped(0)?2:0)+(round===1?stat(1):0);if(round===1&&equipped(1))ap++
 if(owns(7)&&hp*2<=vitality())signalRelic(7)
 flow.bonusAP=flow.bonusShield=0;flow.free=false
 while(hand.length<5){
  if(!draw.length){draw=shuffle(discard);discard=[]}
  if(!draw.length)break
  hand.push(draw.pop())
 }
 shuffle(hand);render(msg);effects.dealCards()
}
function intent(){return enemyHit(round)}
// A single calculation drives both the hover preview and actual play.
function cardOutcome(n){
 const combo=linkFor(n),mod=branchEffect(n,styleOutcome(n)),k=kit.mods[n]
 const stars=starBonus(n)
 if(stars.acid)mod.acid=(mod.acid||0)+stars.acid
 const detonate=marked&&[0,7,17,27].includes(n)
 const raw=({0:detonate?11:7,1:3,6:5+shield,7:detonate?33:17,11:9,12:3,13:3,15:5,17:detonate?7:4,
  24:3,25:2,26:3,27:4,28:2,29:4}[n]||mod.base||0)
 const baseCount=({0:detonate?2:1,12:2,13:hits>=2?2:1,17:3,24:chain.at(-1)===1?3:2,25:2,
  26:shield?3:2,27:detonate?5:3,28:2,29:3+Math.min(3,Math.floor(hits/2))}[n]||mod.count||1)
 const swings=baseCount+(k==='rapid'?1:0)
 const count=swings+(swings>1?coils:0)
 const first=raw+(combo?.hit||0)+(k==='punch'?5:k==='burst'?2:0)
 const strike=calculateHits(n,first?first+power+(stars.hit||0)+(n===4?(k==='double'?5:3)+stars.power:0):0,(n===0?5:raw)+power+(stars.hit||0)+(k==='burst'?2:0),count,detonate)
 return {combo,mod,detonate,mark:mod.mark||[1,11,15,25].includes(n),...strike,
  block:({2:8,9:5,14:6+2*hits}[n]||mod.block||0)+(combo?.block||0)+(mod.extraBlock||0)+(stars.block||stars.coat||0)+(detonate&&owns(3)?7:0),
  points:(n===10?2:n===15&&hits?1:0)+(k==='spark'?1:0)+(combo?.roll&&!flow.resonated&&owns(8)?1:0),
  heal:n===5?Math.min((k==='heal'?9:5)+stars.heal,vitality()-hp):0
 }
}
function play(i){
 if(phase!=='play'||$('modal').open||i>=hand.length||isCrew(hand[i]))return
 const n=hand[i],[name,,cost]=cards[n]
 if(ap<cost||$('collection').open)return
 const outcome=cardOutcome(n)
 contribution(n,outcome)
 effects.spend(i)
 ap-=cost;hand.splice(i,1)
 if(flow.kept===i)flow.kept=-1;else if(flow.kept>i)flow.kept--
 if(outcome.mod.venom&&flow.acid<20)signalRelic(1)
 if(outcome.detonate&&owns(3))signalRelic(3)
 if(outcome.combo?.roll&&!flow.resonated&&owns(8))signalRelic(8)
 applyStyle(outcome.mod)
 if(kit.mods[n]==='reserve'||![5,10,13,25,31,39].includes(n))discard.push(n)
 const {combo,detonate,mark,damage:dmg,block,points,heal}=outcome
 let msg=name,extra=detonate?'标记引爆！':n===6&&shield?'护盾反射！':''
 if(detonate){marked=false;flow.popped=true}
 if(mark)marked=true
 if(n===4)power+=(kit.mods[n]==='double'?5:3)+starBonus(n).power
 if(n===16){coils=Math.min(2,coils+1);msg+='　多段攻击 +'+coils+' 击'}
 if(n===9)coat+=(kit.mods[n]==='coat'?8:5)+starBonus(n).coat
 if(n===5)msg+='　生命 +'+heal
 hp+=heal;shield+=block;ap+=points
 historyIds.push(n);chain.push(cards[n][1])
 if(combo){
  extra=combo.name+'！ '+extra
  if(combo.roll){bonusRoll=true;flow.resonated=true}
  pulse(combo)
 }
 if(dmg){resolveStrikes(outcome);msg=extra+name+'　造成 '+dmg+' 伤害'}
 if(combo&&!dmg)msg=extra+msg
 if(outcome.strikes.some(r=>r.broken))msg+=' · 破甲'
 render(outcome.cue?outcome.cue+'！　'+msg:msg)
 effects.fire(n,{...outcome,kill:!hull})
 showChain(outcome)
 if(!hull)finish()
}
function endTurn(){
 if(phase!=='play'||$('modal').open||$('collection').open)return
 flow.acid=limited(flow.acid+3*flow.nest,20)
 if(flow.turbine)flow.charge=limited(flow.charge+1+ap,6)
 if(flow.acid){
  const tick=flow.acid;flow.acid=Math.max(0,flow.acid-2)
  if(retaliate(30,tick))return
 }
 const rule=enemyRule(),attack=intent(),loss=Math.max(0,attack-shield)
 const blocked=Math.max(0,Math.min(attack,shield))
 flow.bank=limited(flow.bank+blocked,20)
 const carry=flow.carry?limited(shield-attack,8):0
 effects.fire(-1,{damage:loss,foe:Number($('rival').dataset.enemy),kill:loss>=hp})
 if(flow.report)flow.report.lost+=Math.min(hp,loss)
 hp=Math.max(0,hp-loss)
 const receipt='敌攻 '+attack+' · 抵挡 '+blocked+' · 失血 '+loss
 const eventsText=hp?afterEnemy(rule,loss,blocked):''
 const counter=flow.spikes+(flow.core?5+blocked:0)
 if(hp&&blocked&&counter&&retaliate(34,counter))return
 const held=flow.kept<0?[]:hand.splice(flow.kept,1)
 discard.push(...hand);hand=held
 if(!hp){render('信号丢失');phase='lost';show('连接中断',receipt+'<br>'+(unlocked('grow')?'记忆被雨水冲散了。重新潜入时，这个存档会保留两位主角各自的晶核和永久改造。':'重新潜入时保留已解锁的功能。'+hero().hint),scoreSummary()+'<button onclick="reviewBattle()">战斗复盘</button>'+restart);effects.result();return}
 deal(receipt+(held.length?'　·　保留 '+cards[held[0]][0]:'')+eventsText,carry)
}
const restart='<button class="primary" onclick="newGame(slot)">重新潜入</button>'
function closeBox(){$('modal').close()}
function show(title,body,actions){
 queueMicrotask(checkpoint);if(phase==='play'||phase==='lost')$('modal').className=''
 $('modal').innerHTML='<small>STATIC HUNTERS</small><h2>'+title+'</h2><p>'+body+'</p>'+actions
 $('modal').showModal()
}
function help(){
 if(phase!=='play')return
 if(autoBattle.enabled()){
  show('自动战斗','系统根据当前手牌自动施放职业技能、出牌、留牌和结束回合。<br>空格暂停或继续，按 A 切换手动。点击节奏可调整出牌间隔。<br>当前策略 · '+strategy().name+'　'+strategy().help+'。<br>地图 → 卡牌配置可调整策略和牌组。连续命中提高倍率，达到右上伤害目标可打断重击并提升战利品。','<button onclick="closeBox()">返回战斗</button>');return
 }
 if(!unlocked('crew')){
  show('第一次战斗','每回合有 3 行动点。点击手牌出牌，左上角是费用。<br>'+hero().hint+'<br>用护盾挡下即将到来的攻击，护盾受击后清空。先打破装甲，再将敌人的生命打到 0。<br>按 Q 使用职业技能，按空格结束回合。右键可留一张牌到下回合。','<button onclick="closeBox()">返回战斗</button>')
  return
 }
 show('潜入指南','每回合抽 5 张牌，通常恢复至 3 行动点。左上角数字为费用。<br>Q 使用职业技能，每场限一次。点击或按 1–5 依次出牌，空格结束回合，Esc 菜单，F11 全屏。<br>信标、链电鞭或诱导雷留下标记，脉冲、天坠、蜂群弹或断电引爆。标记可跨回合保留。<br>道具→技能追加 4 伤害，装备→技能追加 5 护盾。地图可装 2 名支援，重复招募自动升星。每名支援每回合首次触发倍率时追击一次，合奏可额外召回全队。每次命中使本回合下次伤害倍率 +0.2，最高 ×2，支援另行相乘。<br>连续三种不同类型触发三相共鸣，优先于双牌技，基础追加 9 伤害。<br>每战首次共鸣奖励一次免费重抽。首战后每场战利品可花 20 信用点重抽一次。连招在回合结束时清空。<br>先叠护盾再打反射回路。敌人攻击后护盾清零。<br>右键保留一张手牌，其余回合末弃掉，抽空后洗回弃牌。重击当轮打满右上方伤害目标可打断，前一轮可保留 1 行动点。第 11 回合起敌人每轮攻击再加 1。<br>装甲尚在时，第一章重击回合无缓冲。前三回合每回合前 24 点伤害正常，超出部分依次减免 70%、45%、20%。腐蚀与格挡反击无视减免。装备持续到本场结束。<br>战后开包进入地图，调整牌组和被动技能，选择亮起的站点。D 查看本局牌组。<br>装甲先吸收伤害，击破后当回合敌方攻击 −4。首领半血重装一次并狂暴，攻击 +4。失败从头开始。','<button onclick="closeBox()">返回战斗</button>')
}
function card(n,action,key){
 const [name,t,cost]=cards[n],desc=cardDescription(n),b=document.createElement('button')
 b.className='card r'+grade[n];b.dataset.grade=grade[n];b.style.setProperty('--tier',tierColors[grade[n]]);b.style.setProperty('--c',colors[t]);b.onclick=action
 b.innerHTML='<div class="illustration"></div><em>'+cost+'</em><label>'+types[t]+'</label><b>'+name+'</b>'+(key?'<kbd>'+key+'</kbd>':'')+'<p>'+desc+'</p>'
 if(phase!=='home'&&kit.mods[n]){
  b.firstChild.insertAdjacentHTML('beforeend','<span class="modBadge">◆ '+traits[kit.mods[n]][0]+'</span>')
  b.title=describeMod(n)
 }
 if(isCrew(n)){b.classList.add('crewCard');b.querySelector('em').textContent='★';b.querySelector('label').textContent='支援'}
 if(slot&&phase!=='home'&&!isCrew(n)){
  b.querySelector('b').dataset.star=cardStars(n)
  if(cardStars(n)>1)b.title+=(b.title?'　':'')+starText(n)
 }
 if(key){
  const link=linkFor(n)
  if(link){
   b.classList.add('linked')
   const tag=document.createElement('div');tag.className='linkTag';tag.textContent=link.name+' '+link.desc;b.append(tag)
  }
 }
 illustrate(b.firstChild,n);b.firstChild.insertAdjacentHTML('beforeend',rarity(n));return b
}
function panel(name,h,m,icon,job){
 return '<div class="line"><b>'+icons[icon]+name+' <small>'+job+'</small></b><b>'+h+' / '+m+'</b></div><div class="bar"><i style="width:'+100*h/m+'%"></i></div>'
}
function render(msg){
 queueMicrotask(checkpoint)
 $('player').title=loadout.map(i=>talents[i].join(' · ')).join(' / ');$('player').innerHTML=panel(hero().name,hp,vitality(),'heart',hero().job)
 $('enemy').innerHTML=panel(foe().name,hull,max,'eye',angry()?'狂暴':elite?'精英':stage===3?'BOSS':'机械体')
 $('gear').innerHTML=icons.shield+'护盾 '+shield+'　·　增伤 +'+power+(coat?'　·　甲 +'+coat:'')
 $('pause').innerHTML=icons['settings-cog']||icons.menu
 armorReadout(armor);refreshFlow();showTactics()
 syncWallet();$('route').textContent=chapter+'-'+(stage+1)+'　'+foe().area
 $('turn').innerHTML='第 '+String(round).padStart(2,'0')+' 回合<small>你的行动</small>'
 $('energy').innerHTML=icons.zap+'行动点 <small>'+ap+'</small><span>'+Array.from({length:Math.max(3,Math.min(5,ap))},(_,k)=>'<i class="'+(ap>k?'on':'')+'"></i>').join('')+'</span>'
 $('tip').textContent=msg
 $('hand').replaceChildren(...hand.map((n,i)=>{let b=card(n,()=>{if(!autoBattle.enabled())play(i)},i+1);fan(b,n,i);b.classList.toggle('kept',flow.kept===i);b.title=(b.title?b.title+'　':'')+'右键保留至下回合，再次右键取消';b.classList.toggle('costly',cards[n][2]>ap);b.setAttribute('aria-disabled',String(cards[n][2]>ap));return b}))
 updateChain();table();renderHero()
 $('end').classList.remove('signalTarget')
 const guidance=!autoBattle.enabled()&&firstBattleHint()
 if(guidance)$('tip').textContent=guidance
 $('rival').dataset.enemy=elite?3:stage===3?4:chapter===2?[0,2,1][stage]:stage
 $('rival').classList.toggle('marked',marked)
 $('arena').dataset.area=elite?4:stage
 renderSupport();renderPressure()
 actors.wake()
 autoBattle.display()
 $('status').textContent=hand.some(n=>cards[n][2]<=ap)?'1 – 5　出牌　　 /　　 SPACE　结束回合　　 /　　 F11　全屏':'暂无可出牌　·　按空格结束回合'
}
$('modal').oncancel=e=>{if(phase!=='play')e.preventDefault()}
$('hand').oncontextmenu=e=>{e.preventDefault();const b=e.target.closest('.card');if(b&&!autoBattle.enabled())retain([...$('hand').children].indexOf(b))}
document.addEventListener('keydown',e=>{
 if(e.code==='F11'){e.preventDefault();if(!e.repeat)toggleDisplay();return}
 if(e.code==='Escape'&&!$('collection').open&&(! $('modal').open||phase!=='play')){
  e.preventDefault();if(!e.repeat){if($('systemBox').open)menuBack();else pauseGame()}return
 }
 if($('systemBox').open||$('modal').matches('.dialogue[open]'))return
 if($('cityMap').open){if(e.code==='KeyD'&&!e.repeat)mapTab('cards');return}
 if(e.code==='KeyD'&&!e.repeat){inspectDeck();return}
 if($('collection').open)return
 if(e.code==='Space')e.preventDefault()
 if($('modal').open||e.repeat)return
 if(phase!=='play')return
 if(e.code==='KeyA'){autoBattle.toggle();return}
 if(autoBattle.enabled()){if(e.code==='Space')autoBattle.main();return}
 if(e.code==='KeyQ')useSkill()
 if(e.code==='Space'){e.preventDefault();endTurn()}
 if(/^[1-5]$/.test(e.key))play(+e.key-1)
})
