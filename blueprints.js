// Templates are local to this install. They never store inventory or grant copies.
const blueprintKey='staticHunters.decks.v1'
const copyLimit=2,starLimit=5
const copies=(pile,n)=>pile.filter(id=>id===n).length
const fitsDeck=n=>!isCrew(n)&&copies(deck,n)<copyLimit
const cardStars=n=>isCrew(n)?crew[n]||1:kit.stars?.[n]||1
function cappedSize(ids){
 return [...new Set(ids)].reduce((sum,n)=>sum+Math.min(copyLimit,copies(ids,n)),0)
}
function enforceLimit(){
 const kept=[]
 for(const n of deck){
  if(copies(kept,n)<copyLimit)kept.push(n)
  else reserve.push(n)
 }
 deck=kept
}
function readBlueprints(){
 let data
 try{data=JSON.parse(localStorage.getItem(blueprintKey))}catch{}
 return Array.from({length:5},(_,i)=>{
  const s=data?.[i]
  if(!Array.isArray(s?.ids)||s.ids.length<8||s.ids.length>cards.length*copyLimit||
   !s.ids.every(id=>Number.isInteger(id)&&cards[id]&&!isCrew(id))||
   !s.ids.some(id=>repeatAttacks.includes(id))||cappedSize(s.ids)!==s.ids.length)return null
  return {name:String(s.name||'').slice(0,12),ids:s.ids,tactic:[0,1,2].includes(s.tactic)?s.tactic:0}
 })
}
function writeBlueprint(i,value){
 const plans=readBlueprints()
 plans[i]=value
 try{localStorage.setItem(blueprintKey,JSON.stringify(plans))}
 catch{warning('未写入牌组记忆，请检查本机存储空间。');return false}
 return true
}
function matchBlueprint(plan){
 const pool=deck.concat(reserve),missing=[]
 for(const n of plan.ids){
  const i=pool.indexOf(n)
  if(i<0)missing.push(n)
  else pool.splice(i,1)
 }
 return {pool,missing}
}
function deckList(ids){
 return [...new Set(ids)].map(n=>cards[n][0]+'×'+copies(ids,n)).join('、')
}
function applyBlueprint(i){
 const plan=readBlueprints()[i]
 if(!plan||phase!=='map')return
 const {pool,missing}=matchBlueprint(plan)
 if(missing.length){openBlueprints('缺少 '+deckList(missing));return}
 deck=plan.ids.slice();reserve=pool;kit.tactic=plan.tactic
 undoBuild=null;cardFilter=deckSchool=-1;systemBox.close();mapTab('cards')
}
function openBlueprints(message=''){
 const area=panelMenu('牌组记忆　/　5 组',()=>systemBox.close())
 systemBox.classList.add('blueprintMenu')
 const info=document.createElement('p')
 info.textContent=message||'跨局保存出战牌和自动策略。调用只使用本局持有的牌，星级、支援、被动与工坊配置保持不变。'
 area.append(info)
 readBlueprints().forEach((plan,i)=>{
  const entry=document.createElement('section')
  const label=document.createElement('label')
  label.textContent='0'+(i+1)
  const input=document.createElement('input')
  input.maxLength=12;input.placeholder='输入牌组名';input.value=plan?.name||''
  input.setAttribute('aria-label','第 '+(i+1)+' 组名称')
  label.append(input)
  const detail=document.createElement('div')
  const missing=plan?matchBlueprint(plan).missing:[]
  const title=document.createElement('b')
  title.textContent=plan?plan.ids.length+' 张 · '+tactics[plan.tactic].name:'空槽位'
  detail.append(title)
  if(plan){
   const text=document.createElement('span');text.textContent=deckList(plan.ids);detail.append(text)
   if(missing.length){
    const gap=document.createElement('em');gap.textContent='缺少 '+deckList(missing);detail.append(gap)
   }
  }
  const save=()=>{
   const value={name:input.value.trim()||'牌组 0'+(i+1),ids:deck.slice(),tactic:kit.tactic||0}
   const commit=()=>{if(writeBlueprint(i,value))openBlueprints('已保存「'+value.name+'」 · '+value.ids.length+' 张')}
   if(plan)confirmMenu('覆盖牌组记忆','用当前出战牌组替换「'+plan.name+'」？',commit,()=>openBlueprints())
   else commit()
  }
  const clear=()=>confirmMenu('清空记忆','清空「'+plan.name+'」？本局卡牌不受影响。',()=>{
   if(writeBlueprint(i,null))openBlueprints('槽位已清空')
  },()=>openBlueprints())
  entry.append(label,detail,action(plan?'覆盖':'保存',save),action('调用',()=>applyBlueprint(i),!plan||!!missing.length,'primary'),action('清空',clear,!plan))
  area.append(entry)
 })
 area.append(action('返回卡牌配置',()=>systemBox.close()))
}

// One bonus step per star after the first. All owned copies share the run's level.
function starBonus(n,level=cardStars(n)){
 const steps=level-1
 if(n===5)return {heal:2*steps}
 if(n===4)return {power:steps}
 if(n===9)return {coat:steps}
 if(n===31||n===32)return {acid:steps}
 if([2,10,14,16,34,35,36,39,40].includes(n))return {block:2*steps}
 return {hit:steps}
}
function starText(n,level=cardStars(n)){
 const label={heal:'治疗',power:'每次装备增伤',coat:'每回合护盾',acid:'即时腐蚀',block:'护盾',hit:'每击伤害'}
 const [key,value]=Object.entries(starBonus(n,level))[0]
 return label[key]+' +'+value
}
function fusionState(n){
 const count=copies(deck,n)+copies(reserve,n)
 const level=cardStars(n)
 const source=reserve.includes(n)?reserve:deck
 const allowed=count>1&&level<starLimit&&(source===reserve||canBench(n))
 return {count,level,source,allowed}
}
function fuseCard(n){
 if(phase!=='map'||isCrew(n))return
 const {level,source,allowed}=fusionState(n)
 if(!allowed)return
 source.splice(source.indexOf(n),1)
 kit.stars??={}
 kit.stars[n]=level+1
 undoBuild=null
 checkpoint(true)
 mapTab('cards')
 openForge(cards[n][0]+'　'+('★'.repeat(level+1))+'　'+starText(n))
 chime(740,.12);chime(level===4?1480:1100,.18,.09)
}
function fusionIds(){
 return [...new Set(deck.concat(reserve))].filter(id=>!isCrew(id)&&fusionState(id).count>=2)
}
function openForge(message=''){
 const area=panelMenu('同名合成',()=>systemBox.close())
 systemBox.classList.add('starForge')
 const info=document.createElement('p')
 info.textContent='同名牌共享本局星级。每次消耗 1 张，优先使用备用牌，最高五星。支援重复获得时自动升星。'
 area.append(info)
 if(message){const result=document.createElement('b');result.textContent=message;area.append(result)}
 const ids=fusionIds().sort((a,b)=>Number(fusionState(b).allowed)-Number(fusionState(a).allowed)||grade[b]-grade[a])
 for(const n of ids){
  const {level,source,allowed}=fusionState(n)
  const entry=document.createElement('section')
  const art=document.createElement('div');art.className='illustration';illustrate(art,n)
  const details=document.createElement('div')
  const next=level===starLimit?'已满星':allowed?'消耗 1 张'+(source===reserve?'备用牌':'出战牌'):'出战至少 8 张，先调入其他牌'
  details.innerHTML='<b style="color:'+tierColors[grade[n]]+'">'+cards[n][0]+'　<span>'+('★'.repeat(level))+'</span></b><div>出战 ×'+copies(deck,n)+'　备用 ×'+copies(reserve,n)+'　'+next+'</div><div>'+starText(n)+(level<starLimit?' → '+starText(n,level+1):'')+'</div>'
  const upgrade=action(level===starLimit?'五星':'合成至 '+(level+1)+'★',()=>{
   if(source===deck)confirmMenu('消耗出战副本','消耗一张出战「'+cards[n][0]+'」，剩余副本升至 '+(level+1)+' 星。此操作无法撤销。',()=>fuseCard(n),()=>openForge())
   else fuseCard(n)
  },!allowed,'primary')
  upgrade.dataset.fuse=n;entry.append(art,details,upgrade);area.append(entry)
 }
 if(!ids.length){const empty=document.createElement('p');empty.textContent='暂无同名副本。可通过战利品、商店单卡或卡包收集。';area.append(empty)}
 area.append(action('返回卡牌配置',()=>systemBox.close()))
}
function deckTools(){
 const buttons=document.createElement('div')
 buttons.id='deckTools'
 buttons.append(action('牌组记忆',()=>openBlueprints()),action('合成升星 · '+fusionIds().filter(n=>fusionState(n).allowed).length,()=>openForge()))
 return buttons
}

// Use the same bonus as combat. The collection outside a run shows base stats.
function cardDescription(n){
 const base=cards[n][3]
 if(!slot||phase==='home')return base
 if(isCrew(n))return crew[n]?supportText(n):base
 if(cardStars(n)===1)return base
 const bonus=starBonus(n)
 if(n===0)return '造成 '+(7+bonus.hit)+' 点伤害。\n引爆改为 '+(11+bonus.hit)+' + '+(5+bonus.hit)+' 两击。'
 if(n===10)return '获得 2 行动点和 '+bonus.block+' 护盾。本场移除。'
 if(n===16)return '盾 +'+bonus.block+'。多段攻击多打一次。上限两层。'
 if(n===32)return '腐蚀 +'+bonus.acid+'，每轮末再加 3。上限两层。'
 if(n===38)return '打 '+(6+bonus.hit)+'，充 1，标记充 2。够 3 耗 3，改打 '+(5+bonus.hit)+'×3。'
 if(bonus.block)return base.replace(/(盾 \+)(\d+)/,(_,s,v)=>s+(Number(v)+bonus.block))
  .replace(/获得 (\d+) 护盾/,(_,v)=>'获得 '+(Number(v)+bonus.block)+' 护盾')
 if([12,17,24,25,26,27,28,29].includes(n))return base.replace(/每击 (\d+)/,(_,v)=>'每击 '+(Number(v)+bonus.hit))
 return base.replace(/\d+/,v=>String(Number(v)+Object.values(bonus)[0]))
}

