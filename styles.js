// Four consecutive IDs per school in common → legendary order. Existing IDs
// are stable so that old decks, revealed packs and library entries still work.
const schools=[
 {name:'腐蚀',color:'#a1f879',link:[1,11,15,25,0],hint:'先标记再打蚀针。回合末腐蚀造成等量伤害，再减 2 层。'},
 {name:'反击',color:'#7ae9ff',link:[6,26,2,9,14],hint:'挡下的伤害会变成反冲，最多 20 点。留住震地锤，下一回合释放。'},
 {name:'蓄能',color:'#ffce78',link:[1,25,10,15,16],hint:'电荷跨回合保留，最多 6 层。攒够 3 层用电弧枪连射，或留给轨道炮。'}
]
let focusSchool=-1,deckSchool=-1,undoBuild=null
function schoolOf(id){return id>=30&&id<42?Math.floor((id-30)/4):-1}
function isMatch(id,k){return schoolOf(id)===k||schools[k].link.includes(id)}
function selectSchool(value,empty,change){
 const picker=document.createElement('select')
 picker.className='schoolSelect';picker.setAttribute('aria-label','选择流派')
 picker.add(new Option(empty,-1))
 schools.forEach((s,i)=>picker.add(new Option(s.name+'流',i)))
 picker.value=value;picker.onchange=()=>change(Number(picker.value))
 return picker
}
function schoolTools(){
 const group=document.createElement('div');group.id='schoolTools'
 const refresh=()=>mapTab('cards')
 group.append(selectSchool(deckSchool,'全部流派',i=>{deckSchool=i;refresh()}))
 if(deckSchool>=0){
  const s=schools[deckSchool]
  group.style.setProperty('--accent',s.color)
  group.append(action('组建 10 张',()=>{assemble(deckSchool);refresh()},cappedSize([...deck,...reserve])<10||![...deck,...reserve].some(n=>schoolOf(n)===deckSchool)))
 }
 if(undoBuild)group.append(action('撤销组牌',()=>{({deck,reserve}=undoBuild);undoBuild=null;refresh()}))
 return group
}
const repeatAttacks=[0,1,6,7,11,12,15,17,24,26,27,28,29,30,33,34,37,38,41]
function assemble(k){
 // Move real copies between piles. Keep a repeatable attack and a defensive
 // option, then prefer engine pieces, combo partners and inexpensive attacks.
 const list=deck.concat(reserve),picked=[]
 const take=id=>{
  const i=list.indexOf(id)
  if(i>=0&&picked.length<10&&copies(picked,id)<copyLimit)picked.push(list.splice(i,1)[0])
 }
 const core=[0,1,2,3].map(j=>30+4*k+j)
 const order=[...core,...schools[k].link,0,24,12,26,6,14,2,...list]
 take(order.find(id=>repeatAttacks.includes(id)&&list.includes(id)))
 take(order.find(id=>[2,9,14,34,35,36,39].includes(id)&&list.includes(id)))
 for(const id of core)if(!picked.includes(id))take(id)
 for(const id of new Set(order)){
  if(picked.filter(n=>repeatAttacks.includes(n)).length>=4)break
  if(repeatAttacks.includes(id)&&!picked.includes(id))take(id)
 }
 for(const id of new Set(order))if(!picked.includes(id)&&isMatch(id,k))take(id)
 for(const id of order)if(picked.filter(n=>n===id).length<2)take(id)
 for(const id of list.slice())take(id)
 if(picked.length!==10)return
 undoBuild={deck,reserve};deck=picked;reserve=list;cardFilter=-1;deckSchool=-1
}
function freshFlow(){
 return {report:{lost:0,damage:0,best:null,assists:0,chain:0},acid:0,nest:0,charge:0,turbine:false,spikes:0,bank:0,core:false,carry:false,kept:-1,pressure:0,dealt:0,peak:0}
}
let flow=freshFlow()
const limited=(v,cap)=>Math.min(cap,Math.max(0,v))
function styleOutcome(id){
 const a=flow,full=a.charge>=3
 switch(id){
  case 30:return {base:5,acid:marked?5:3}
  case 31:return {acid:6,mark:true}
  case 32:return {nest:Math.min(2,a.nest+1)}
  case 33:return {base:12+2*a.acid,acid:-a.acid}
  case 34:return {base:4,block:7,spikes:8}
  case 35:return {block:10,carry:true}
  case 36:return {block:5,core:true}
  case 37:return {base:10+2*a.bank,release:true}
  case 38:return full?{base:5,count:3,charge:-3}:{base:6,charge:marked?2:1}
  case 39:return {block:4,charge:2}
  case 40:return {block:5,charge:1,turbine:true}
  case 41:return {base:12+5*a.charge,charge:-a.charge}
  default:return {}
 }
}
function applyStyle(mod){
 flow.acid=limited(flow.acid+(mod.acid||0),20)
 flow.charge=limited(flow.charge+(mod.charge||0),6)
 if(mod.release)flow.bank=mod.refund||0
 if(mod.spikes)flow.spikes+=mod.spikes
 for(const key of ['nest','carry','core','turbine'])if(mod[key])flow[key]=mod[key]
}
function stylePreview(mod){
 const notes=[]
 if(mod.acid)notes.push('腐蚀 '+flow.acid+' → '+limited(flow.acid+mod.acid,20))
 if(mod.charge)notes.push('电荷 '+flow.charge+' → '+limited(flow.charge+mod.charge,6))
 if(mod.release)notes.push('消耗反冲 '+flow.bank)
 if(mod.spikes)notes.push('格挡后反击 +'+mod.spikes)
 if(mod.nest)notes.push('每回合腐蚀 +'+3*mod.nest)
 if(mod.carry)notes.push('保留剩余护盾，最多 8')
 if(mod.core)notes.push('本场反击 5 加实际格挡量')
 if(mod.turbine)notes.push('回合末电荷 +1，再加剩余行动点')
 return notes.join('　')
}
// Direct end-of-turn damage cannot recursively call allies or trigger gear.
function retaliate(n,damage){
 const strikes=[{base:damage,damage,factor:1,active:[],delay:0,hit:hits+1,direct:true}]
 const outcome={...planImpact(strikes),strikes,damage,afterAttack:n===34}
 contribution(n===30?'acid':'counter',outcome)
 resolveStrikes(outcome)
 render((n===30?'腐蚀':'格挡反击')+' · '+damage+' 伤害')
 effects.fire(n,{...outcome,kill:!hull})
 showChain(outcome)
 if(!hull){finish();return true}
 return false
}
function retain(i){
 if(phase!=='play'||i>=hand.length||document.querySelector('dialog[open]'))return
 flow.kept=flow.kept===i?-1:i
 for(const [j,b] of [...$('hand').children].entries())b.classList.toggle('kept',flow.kept===j)
 table();showTactics();checkpoint()
}
function refreshFlow(){
 const a=flow,info=[]
 const has=k=>deck.some(n=>schoolOf(n)===k)
 if(has(0)||a.acid)info.push(['腐蚀 '+a.acid+(a.nest?'　巢 +'+3*a.nest:''),0])
 if(has(1)||a.core||a.spikes||a.carry)info.push(['反冲 '+a.bank+(a.core||a.spikes?'　反击 '+(a.spikes+(a.core?5:0))+(a.core?'＋格挡':''):'')+(a.carry?'　留盾':''),1])
 if(has(2)||a.charge)info.push(['电荷 '+a.charge+'/6'+(a.turbine?'　涡轮':''),2])
 const tick=limited(a.acid+3*a.nest,20)
 const notes=[autoBattle.enabled()?'自动选择一张余牌留到下一回合。':'右键保留一张手牌，回合结束后补至 5 张。']
 if(charged(round+1)&&ap>0)notes.push('下回合敌人重击，结束回合时自动保留 1 行动点。')
 if(tick)notes.push('攻击前腐蚀造成 '+tick+' 点伤害，随后剩 '+Math.max(0,tick-2)+' 层。')
 if(a.turbine)notes.push('涡轮充能至 '+limited(a.charge+ap+1,6)+' 层。')
 if(a.carry)notes.push('冻壁最多保留 8 点剩余护盾。')
 $('end').title=notes.join('\n')
 $('flow').innerHTML=info.map(([str,k])=>'<span style="--accent:'+schools[k].color+'">'+str+'</span>').join('')
}
function bufferRate(){
 return flow.legacy||chapter===1&&charged(round)?0:([0,.7,.45,.2][round]||0)
}

