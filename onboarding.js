// Death milestones belong to one save slot. Route and chapter never grant access.
const lessons=[
 {key:'cards',label:'出战牌组',icon:'card',cta:'查看牌组',
  text:()=> '战斗会自动播放。补给在备用区，到卡牌配置换牌、设定出牌策略。'},
 {key:'skills',label:'被动技能',icon:'zap',cta:'装备被动',
  text:()=> '被动不消耗行动点。试试「偏光护甲」，每回合自动获得 2 护盾。'},
 {key:'aoi',label:'新角色 · 葵',icon:'user',cta:'查看牌组',text:()=> '葵已加入选角。护盾可强化反射回路，试试把防御牌和反击牌一起编入牌组。'},
 {key:'grow',label:'永久改造',icon:'heart',cta:'查看改造',
  text:()=> '已积累 '+growth().cores+' 枚晶核。用它提升角色属性，同一存档重新潜入时仍然保留。'},
 {key:'bench',label:'零件升级',icon:'settings-cog',cta:'升级卡牌',
  text:()=> '前两次升级各耗 1 零件，之后各耗 2 枚。同名牌一起变强，本局不能换分支。'},
 {key:'crew',label:'角色支援',icon:'user',cta:'查看队员',
  text:()=>heroId?'葵已自动上阵。先叠盾再攻击可提高伤害，每回合首次触发还会追击。':'鸦已自动上阵。先标记再攻击可提高伤害，每回合首次触发还会追击。'},
 {key:'relics',label:'遗物',icon:'shield',cta:'挑选遗物',
  text:()=> '从三件遗物中免费选一件。选好就生效，跨章节保留，不占手牌。'}
]
const finalLesson=lessons.length-1
let training=slotTraining(null)
function slotTraining(data){
 return data?.training||{level:0,deaths:0,seen:false}
}
function unlocked(key,state=training){
 const index=lessons.findIndex(item=>item.key===key)
 return key==='path'||index>=0&&state.level>=index
}
function availableCard(n){return unlocked('crew')||!isCrew(n)&&n!==28}
function learned(key){
 if(lessons[training.level].key===key)training.seen=true
}
function showLesson(lesson=lessons[training.level]){
 if(lesson.key==='aoi')training.seen=true
 if(lesson.key==='bench'||lesson.key==='relics')kit.section=lesson.key==='bench'?'mods':'relics'
 mapTab(lesson.key==='relics'?'bench':lesson.key==='aoi'?'cards':lesson.key)
}
function renderLesson(){
 if(training.seen)return
 const l=lessons[training.level],bar=$('notice').parentElement
 bar.id='guideBar'
 bar.setAttribute('role','region');bar.setAttribute('aria-label','行动指引')
 bar.innerHTML='<div class="signalBadge">'+icons[l.icon]+'</div><div><b>'+(training.level?'新解锁':'首次出发')+'　/　'+l.label+'</b><p></p></div>'
 bar.querySelector('p').textContent=l.text()
 bar.append(action(l.cta+' ▸',()=>showLesson(l),false,'lessonGo'),action('知道了',()=>{
  training.seen=true;mapTab('path')
 },false,'lessonDismiss'))
}
function guideTarget(){
 const lesson=lessons[training.level]
 if(training.seen)return
 const key=lesson.key==='relics'?'bench':lesson.key==='aoi'?'cards':lesson.key
 if(currentTab==='path')$('cityMap').querySelector('[data-tab="'+key+'"]')?.classList.add('signalTarget')
 if(currentTab!==key)return
 const selectors={cards:'.columns>div:nth-child(2) .deckRow',crew:'.deployed',skills:'[data-skill="0"]',bench:'#forks button:not(:disabled)',relics:'.relicCard:enabled',grow:'[data-implant="0"]:enabled'}
 const target=$('mapPage').querySelector(selectors[lesson.key])
 if(target)target.classList.add('signalTarget')
}
function firstBattleHint(){
 if(stage||chapter>1||training.deaths||phase!=='play'||!hull)return
 const playable=hand.findIndex(n=>cards[n][2]<=ap)
 if(playable<0){
  $('end').classList.add('signalTarget')
  return '行动点不够了，按空格结束回合，下一回合会补牌。'
 }
 if(round!==1)return
 const [setup,payoff]=hero().combo
 const ready=heroId?shield>0:marked
 const next=ready?payoff:setup
 const i=hand.indexOf(next)
 if(i>=0&&cards[next][2]<=ap&&hand.includes(payoff)){
  $('hand').children[i].classList.add('signalTarget')
  return ready?'打出「'+cards[next][0]+'」'+(heroId?'，护盾越多，反击越强。':'引爆标记，造成两段伤害。'):
   '先打「'+cards[setup][0]+'」'+(heroId?'叠盾':'标记敌人')+'。左上角数字是行动点消耗。'
 }
 if(hand.includes(2)&&shield<intent()&&ap>0)return '敌人将攻击 '+intent()+' 点，试试折光屏障抵挡伤害。'
 if(!skillUsed)return '按 Q 使用职业技能，不消耗行动点，每场战斗限一次。'
}

function fieldGuide(){
 const back=()=>systemBox.close()
 const area=panelMenu('行动指引',back)
 area.className='fieldGuide'
 // Review never advances the route, spends resources or reissues a reward.
 const notes=[
  '左侧出战，右侧备用，同名最多带 2 张。可记忆 5 套牌组，同名副本可合成至五星。至少留下 8 张和一种可循环攻击牌。',
  '最多装备两项。下场战斗自动生效，回地图可以免费更换。',
  '重新潜入时可选择机甲工程师葵。先叠盾，再打出反射回路。',
  '用阵亡结算获得的晶核提升角色属性。同一存档的两位主角分别保留各自的改造。',
  '胜利可得零件。前两种牌各耗 1 枚，以后各耗 2 枚。全部同名牌共享分支。',
  '最多上阵两名队员，不占手牌。满足卡面条件时伤害提高，每回合首次触发还会追加一次攻击。',
  '击败精英或首领后可再选一件。遗物自动生效，重新开局清空。'
 ]
 for(const [index,item] of lessons.entries()){
  if(index>training.level)break
  const row=action('',()=>{back();showLesson(item)})
  row.innerHTML=icons[item.icon]+'<div><b>'+item.label+'</b><p>'+notes[index]+'</p></div><span>▸</span>'
  area.append(row)
 }
 if(training.level<finalLesson){
  const next=document.createElement('p')
  next.textContent='下次阵亡结算后解锁　·　'+lessons[training.level+1].label
  area.append(next)
 }
 area.append(action('返回地图',back,false,'primary'))
}

// One write stores both the terminal state and its payout. A rerender can
// only show the receipt, never increment the slot's death counter twice.
function settleDeath(cause){
 if(phase!=='play'||hp>0||training.receipt?.id===tally.id)return
 phase='lost'
 const before=training.level
 training.deaths++
 training.level=Math.min(training.deaths,finalLesson)
 const fresh=training.level>before
 if(fresh)training.seen=false
 const distance=Math.min(6,Math.floor(tally.wins/2))
 const combo=Number(tally.combo>=8)
 const amount=1+distance+combo
 const data=growth()
 data.cores+=amount
 training.receipt={id:tally.id,amount,distance,combo,fresh,cause}
 showInheritance()
}
function showInheritance(){
 const {amount,distance,combo,fresh,cause}=training.receipt
 const box=$('modal'),level=training.level,next=lessons[level+1]
 const advice=[
  '', '下局在地图装备两项被动，试试每回合自动叠盾。',
  '重新潜入可选机甲工程师。用护盾驱动反击。',
  '下局在地图安装改造。此前积攒的晶核现在可以使用。',
  '下局携带 1 枚零件出发，胜利后可补充零件。',
  '下局将有一名队员随行，开包还可招募支援。',
  '下局开完补给后，可在工坊免费选择一件遗物。'
 ]
 const portrait=fresh&&level===2?'aoi':heroId?'aoi':'zero'
 box.className='inheritance'
 box.innerHTML=`<section class="lostScene">
  <img src="pixel/portraits/${portrait}.png" alt="">
  <div class="lostData">
   <div class="lostCode">SIGNAL LOST　 /　 存档 0${slot}　 ·　 第 ${training.deaths} 次阵亡</div>
   <h2>信号中断<span>阵亡结算</span></h2>
   <p>第 ${chapter} 章　 /　 ${foe().name}　 ·　 ${cause}</p>
   <div class="lostStats">${[['本局积分',pointsLabel(tally.total)],['战斗胜利',tally.wins],['最高连击',tally.combo],['单场最高',pointsLabel(tally.best)]].map(([label,n])=>'<div>'+label+'<b>'+n+'</b></div>').join('')}</div>
   <div class="corePay"><strong>◆ +${amount}</strong><div><b>${hero().name}　·　晶核余额 ${growth().cores}</b>
    <p>基础 +1　胜场奖励 +${distance}　八连击 +${combo}</p></div></div>
   <div class="unlockLine"><b>${fresh?'永久解锁　'+lessons[level].label:'全部功能已开放'}</b>
    <p>${fresh?advice[level]:'新的晶核已归入角色档案，可在地图中继续改造。'}</p>
    <div class="milestones">${lessons.slice(1).map((l,i)=>'<span class="'+(i<level?'lit':'')+'">'+['被动','葵','改造','工坊','支援','遗物'][i]+'</span>').join('')}</div>
    <p>${next?'下次解锁　/　'+next.label+'　 ·　':''}${level<3?'晶核已存入档案，开放改造后可用。':'角色改造保留，局内卡牌和装备重置。'}</p>
   </div>
   <small class="payRule">每胜两场多得 1 枚，最多加 6 枚。单回合达到 8 连击再加 1 枚。</small>
   <div id="deathActions"></div>
  </div></section>`
 if(!box.open)box.showModal()
 const area=$('deathActions')
 const proceed=fn=>()=>{if(checkpoint(true))fn()}
 area.append(action('战斗复盘',reviewBattle),action('返回主菜单',proceed(home)),action('继承并重新潜入 ▸',proceed(()=>newGame(slot)),false,'primary'))
 box.scrollTop=0
 checkpoint(true)
}
