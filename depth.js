// A run has two maps. Node IDs may repeat between chapters, never within one.
let chapter=1,stops=rainStops,crew={},squad=[],assisted=[],hits=0,coils=0
const isCrew=n=>cards[n]?.[1]===2
const assistStyle={
 3:['鸦羽飞刃','#dc87ff',0],8:['重锤破阵','#ffc351',1],18:['凝霜狙击','#42f0ff',2],19:['舰炮齐鸣','#ffcb6b',3],
 20:['音浪冲击','#c89aff',4],21:['王牌飞掷','#ffd55d',5],22:['脉冲针剂','#54ffd9',6],23:['绯月拔刀','#ff4164',7]
}
const supportBonus={3:35,8:30,18:45,19:65,20:50,21:60,22:75,23:40}
function bonus(id){return (100+supportBonus[id]+10*((crew[id]||1)-1))/100}
function supportText(id){return cards[id][3].split('×')[0]+'×'+bonus(id).toFixed(2)}
function recruit(id){
 if(!unlocked('crew'))return '支援尚未开放'
 if(crew[id]>=starLimit){credits+=15;return cards[id][0]+' 满星 · +₵15'}
 crew[id]=(crew[id]||0)+1
 if(squad.length<2&&crew[id]===1)squad.push(id)
 return cards[id][0]+' '+crew[id]+'★'
}
function obtain(id,pile){
 if(isCrew(id))return recruit(id)
 if(pile===deck&&!fitsDeck(id)){reserve.push(id);return cards[id][0]+' 已达 2 张 · 送入备用区'}
 pile.push(id);return '加入 '+cards[id][0]
}
function restoreDepth(s){
 setChapter(s.chapter||1)
 assisted=s.assisted||[];crew=s.crew||{};squad=s.squad||[];hits=s.hits||0;coils=s.coils||0
 if(!s.crew){
  // Recruit once from the master deck, never again from the combat copies.
  for(const n of [...deck,...reserve])if(isCrew(n))recruit(n)
  if(!squad.length)recruit(heroId?8:3)
  const ordinary=n=>!isCrew(n)
  deck=deck.filter(ordinary);reserve=reserve.filter(ordinary)
  hand=hand.filter(ordinary);draw=draw.filter(ordinary);discard=discard.filter(ordinary)
  while(deck.length<5){deck.push(12);draw.push(12)}
  if(phase==='play'){
   const replacements=s.hand.filter(isCrew).length
   for(let i=0;i<replacements&&(draw.length||discard.length);i++)hand.push(draw.length?draw.pop():discard.pop())
  }
 }
}
function manageCrew(){
 configHead('支援常驻，不占手牌。每回合首次触发倍率时追击 4 至 8 点。重复自动升星，最高五星，每星 +0.10 倍，满星后转为 ₵15。')
 socketRail(squad,id=>cards[id][0],'支援')
 const grid=document.createElement('div');grid.id='crewGrid'
 for(const id of Object.keys(supportBonus).map(Number).sort((a,b)=>Number(!!crew[b])-Number(!!crew[a]))){
  const on=squad.includes(id),own=crew[id]||0
  const b=action('',()=>{
   if(on)squad.splice(squad.indexOf(id),1)
   else if(squad.length<2&&own)squad.push(id)
   mapTab('crew')
  },!own||!on&&squad.length>=2,on?'deployed':'')
  b.classList.add('hardware');b.style.setProperty('--tier',tierColors[grade[id]])
  b.classList.toggle('owned',!!own)
  b.style.setProperty('--portrait',id===21?'74%':id===8||id>=22?'78%':'12%')
  b.dataset.crew=id
  b.innerHTML='<div class="illustration"></div>'+rarity(id)+'<b>'+cards[id][0]+'</b><span>'+supportText(id)+' · '+assistStyle[id][0]+'</span><small>'+(!own?'未招募':('★'.repeat(own)+'　'+(on?'已上阵 · 卸下':squad.length===2?'待命':'上阵')))+'</small>'
  illustrate(b.firstChild,id);grid.append(b)
 }
 $('mapPage').append(grid)
}
const chainFactor=prior=>1+Math.min(5,prior)*.2
function calculateHits(n,first,repeat,count,detonate,skill=false){
 const strikes=[]
 for(let i=0;i<count&&first;i++){
  const prior=hits+i
  const trigger={3:marked,8:shield>0,18:prior===0,19:detonate,20:prior>=2,21:!skill&&cards[n][2]>0&&ap===cards[n][2],22:hp*2<=vitality(),23:count>1}
  const active=squad.filter(id=>trigger[id])
  const factor=Math.round(100*active.reduce((m,id)=>m*bonus(id),chainFactor(prior)))/100
  const base=i?repeat:first+(hits===0?stat(2):0)
  strikes.push({base,active,factor,delay:i*98,damage:Math.round(base*Math.round(factor*100)/100),hit:prior+1})
 }
 // Assists are fixed finishing hits, never recursively amplified or retriggered.
 if(first)for(const id of squad){
  if(n!==28&&(assisted.includes(id)||!strikes.some(row=>row.active.includes(id))))continue
  const damage=3+crew[id]
  strikes.push({assist:id,encore:n===28,base:damage,active:[id],factor:1,damage,hit:hits+strikes.length+1,
   delay:strikes.at(-1).delay+(strikes.length===count?340:440)})
 }
 if(owns(5)){
  const fifth=strikes.find(row=>row.hit===5)
  if(fifth){fifth.damage+=8;fifth.wheel=true}
 }
 return {...planImpact(strikes),strikes,damage:strikes.reduce((total,x)=>total+x.damage,0)}
}
function resolveStrikes(outcome){
 outcome.cue=recordBurst(outcome)
 outcome.before=hull;outcome.armorBefore=armor
 flow.pressure+=outcome.strikes.reduce((v,s)=>v+(s.direct?0:s.damage),0)
 scoreStrikes(outcome)
 for(const row of outcome.strikes)if(row.assist&&!row.encore&&!assisted.includes(row.assist))assisted.push(row.assist)
 hits+=outcome.strikes.length
 if(flow.report){
  flow.report.chain=Math.max(flow.report.chain,hits)
  flow.report.assists+=outcome.strikes.filter(row=>row.assist).length
 }
 hull=outcome.lifeAfter;armor=outcome.guardAfter;secondShell=outcome.phaseTwo
 if(outcome.strikes.some(row=>row.wheel))signalRelic(5)
 const breaks=outcome.strikes.filter(row=>row.broken).length
 if(breaks){
  fracture=true
  if(owns(6)){heal(3*breaks);signalRelic(6)}
 }
}
function renderSupport(){
 const bar=$('supportBar')
 bar.replaceChildren()
 for(const id of squad){
  const badge=document.createElement('div')
  badge.dataset.id=id;badge.title=supportText(id)+' · '+assistStyle[id][0]+' +'+(3+crew[id]);badge.classList.toggle("spent",assisted.includes(id))
  badge.innerHTML='<i class="illustration"></i><span>'+cards[id][0].split(' ')[0]+' '+('★'.repeat(crew[id]))+'<br>×'+bonus(id).toFixed(2)+' '+(assisted.includes(id)?'已援':'待命')+'</span>'
  illustrate(badge.firstChild,id);bar.append(badge)
 }
 $('streak').innerHTML='<small>连击 '+hits+'　下击 ×'+chainFactor(hits).toFixed(1)+'</small>'+(coils?'　线圈 +'+coils:'')
}
function showChain(outcome){
 const rows=outcome.strikes
 if(!rows.length)return
 const board=$('streak')
 const label=document.createElement('strong'),score=document.createElement('span')
 board.append(label,score)
 const hpFill=$('enemy').querySelector('.bar i')
 const readout=$('enemy').querySelector('.line b:last-child')
 const start=outcome.before??Math.min(max,hull+outcome.damage)
 const reduced=effects.reduced()
 if(!reduced)board.firstChild.textContent='连击 '+(rows[0].hit-1)+'　蓄力中'
 function meter(value){hpFill.style.transitionDuration='.09s';hpFill.style.width=(value/max*100)+'%';readout.textContent=value+' / '+max}
 if(!reduced){meter(start);armorReadout(outcome.armorBefore)}
 rows.forEach((row,i)=>{
  const show=()=>{
   if(!label.isConnected)return
   if(i===rows.length-1)flashBurst(outcome.cue)
   const values=rows.slice(0,i+1).map(s=>s.damage)
   const subtotal=values.reduce((x,y)=>x+y,0)
   board.firstChild.textContent='连击 '+row.hit+'　下击 ×'+chainFactor(row.hit).toFixed(1)
   board.dataset.tier=row.hit>=8?'gold':row.hit>=4?'cyan':''
   label.textContent=row.hit+' HIT　'+(row.assist?assistStyle[row.assist][0]:'×'+row.factor.toFixed(2))
   score.textContent=(values.length>4?'… + ':'')+values.slice(-4).join(' + ')+'　共 '+subtotal
   if(!reduced){meter(row.lifeAfter);armorReadout(row.guardAfter)}
   if(effects.reduced())return
   label.animate([{scale:.83},{scale:1.16,offset:.28},{scale:1}],{duration:230})
   for(const b of $('supportBar').children){
    if(row.active.includes(+b.dataset.id))b.animate([{filter:'brightness(2)',translate:'20px'},{filter:'brightness(1)',translate:'0'}],350)
   }
  }
  effects.onImpact(row,show)
 })
}
const deepFoes=[
 {name:'声呐猎手',area:'下潜井',life:325,hits:[5,5,6],hint:'潮汐每三回合来袭，打出 3 连击即可削弱重击。'},
 {name:'沉船卫士',area:'鲸骨坞',life:390,hits:[5,6,7],hint:'用多段伤害拆掉潮汐加成。'},
 {name:'鸣潮双子',area:'深水航道',life:460,hits:[6,5,8],hint:'两台潜航器正在共振，留好连击牌。'},
 {name:'潮母 · 弥音',area:'海底歌剧院',life:620,hits:[6,7,8,6],hint:'每 3 回合需 3 连击破潮，半血后弥音攻击 +4。'}
]
const deepElite={name:'精英 · 逆鳞',area:'海沟断层',life:520,hits:[6,7,7],hint:'逆鳞会压制行动点，零费牌可以帮你破潮。'}
function enemyBase(r,state){
 const pattern=foe().hits
 return pattern[(r-1)%pattern.length]+threat(r,state)+cycle*2-(r===round&&(state?.broken??fracture)?4:0)+(angry(state?.life)?4:0)+(chapter===2&&r%3===0&&(r!==round||(state?.strikes??hits)<3)?7:0)
}
function enemyHit(r,state){
 const rule=enemyRule(r,state)
 return Math.max(0,enemyBase(r,state)+rule.extra-(rule.kind==='mirror'&&rule.active?5:0))
}
const seaStops={
 roof:[0,50,'下潜井','⚔','声呐猎手 · 每 3 回合，打出 3 连击消除潮汐的 7 点额外伤害。',['buoy','shop'],()=>enter(0)],
 buoy:[1,25,'黑匣子','?','解码沉船里的加密简报。',['dock','rest'],eventStop],
 shop:[1,75,'浮动集市','₵','买卡、开包或精简牌组。',['dock','rest'],shopStop],
 dock:[2,26,'鲸骨坞','⚔','沉船卫士 · 顺着鲸歌寻找信号源。',['bay','rift'],()=>enter(1)],
 rest:[2,77,'氧气舱','✚','恢复 12 生命或取 1 枚零件，绕过鲸骨坞。',['rift'],restStop],
 bay:[3,26,'水下诊所','✚','恢复 12 生命或取 1 枚零件。',['fork','red'],restStop],
 rift:[3,76,'海底电缆','?','监听鲸群，决定是否回应。',['fork','red'],eventStop],
 fork:[4,25,'深水航道','⚔','鸣潮双子 · 守住第三回合的合击。',['market','safe'],()=>enter(2)],
 red:[4,75,'海沟断层','♛','逆鳞 · 第二回合起少 1 行动点。击败后五选二。',['market','safe'],()=>enter(2,true)],
 market:[5,25,'潜艇商站','₵','最后的补给站。',['memory'],shopStop],
 safe:[5,75,'避潮港','✚','恢复 12 生命或取 1 枚零件。',['memory'],restStop],
 memory:[6,50,'鲸歌档案','✦','妹妹在档案里藏了一段旋律。',['boss'],story],
 boss:[7,50,'歌剧院','♛','潮母 · 弥音。生命低于一半时攻击 +4，每 3 回合需 3 连击破潮。',[],()=>enter(3)]
}
function chapterStops(n){return n===2?seaStops:rainStops}
function setChapter(n){chapter=n;stops=chapterStops(n);document.body.dataset.chapter=n}
function chapterGate(note){
 runScreen('won','第二章　/　沉海','目标已锁定　/　海底歌剧院 · 潮母弥音<br>'+note+'。保留牌组、支援和信用点，回满生命。')
 choices(action('潜入沉海　▸',()=>{
  closeBox();setChapter(2);trail=[];events=shuffle([0,1,2,3,4]);hp=vitality();stage=0;elite=false;round=0
  openMap('每 3 回合，敌人攻击 +7。当回合命中 3 次即可破潮。')
 },false,'primary'))
}
function deepEvents(){
 return [
 ['废弃声呐','有人把求救信号编成了节拍。',['跟随节拍 · 招募律',()=>recruit(20)],['拆下线圈',()=>obtain(16,deck)]],
 ['漂流军火箱','保险锁只够开启一个隔舱。',['获取双枪齐射',()=>obtain(12,deck)],['回收 · +₵ 45',()=>credits+=45]],
 ['深潜病房','医师正守着最后的氧气罐。',['招募苏',()=>recruit(22)],['治疗 14',()=>heal(14)]],
 ['舰长的遗愿','老舰长要你带他去听最后一场演出。',['招募岳 · ₵ 20',()=>{credits-=20;recruit(19)},credits<20],['获取诱导雷',()=>obtain(15,deck)]],
 ['黑潮密令','从断缆里传来了武器坐标。',['接入天坠 · 支付 5 生命',()=>{hp-=5;return obtain(17,deck)},hp<=5],['获取金刚壁',()=>obtain(14,deck)]]
 ]
}
function deepStory(){
 runScreen('story','鲸歌档案','「如果我忘了你，就把这首歌唱给我听。」<br>一万份记忆正跟着歌声起伏。')
 choices(action(unlocked('crew')?'向全城广播 · 招募岚':'向全城广播 · 获取双枪齐射',()=>{ending=true;openMap(unlocked('crew')?recruit(23):obtain(12,deck))}),action('保存私人录音 · 治疗 16',()=>{heal(16);openMap('修复完成，准备迎战弥音。')}))
}
