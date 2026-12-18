// Damage to health and armor counts once. Previews, overkill and future ticks never count.
function effectiveDamage(strikes,life){
 let total=0
 for(const hit of strikes){
  total+=life-hit.lifeAfter+hit.absorb
  life=hit.lifeAfter
 }
 return total
}
function opener(){return chapter===1&&stage===0&&!elite&&cycle===0}
function burstGoal(){
 if(opener())return 24
 return (chapter===1?[24,30,36,44]:[36,40,45,50])[stage]+(elite?4:0)
}
function payout(peak=flow.peak){
 const goal=burstGoal()
 return peak>=goal*2?3:peak>=goal||elite?2:1
}
function charged(r){
 return !opener()&&r%3===2
}
function interrupted(){return flow.dealt>=burstGoal()}
function heavyPower(){
 return chapter===2?6:elite?4:[3,3,4,5][stage]
}
function threat(r,state){
 if(opener())return 0
 const base=chapter===1?[0,1,2,2][stage]:[2,2,3,3][stage]
 const heavy=charged(r)&&!(r===round&&(state?.stopped??interrupted()))
 return base+Math.max(0,r-10)+(heavy?heavyPower():0)
}
function recordBurst(outcome){
 const total=effectiveDamage(outcome.strikes,hull)
 const previous=payout()
 const wasCharging=charged(round)&&!interrupted()&&!outcome.afterAttack
 flow.dealt+=total
 flow.peak=Math.max(flow.peak,flow.dealt)
 if((wasCharging&&interrupted())||payout()>previous){
  return wasCharging&&interrupted()?'重击打断':tiers[payout()]+'保底'
 }
}
// Called from the final impact of the triggering play, not from its preview.
function flashBurst(cue){
 const meter=$('pressure')
 if(!cue||!meter||effects.reduced())return
 meter.getAnimations().forEach(a=>a.cancel())
 meter.animate([{filter:'brightness(2.1)',scale:1.08},{filter:'brightness(1)',scale:1}],{duration:460})
 const badge=document.createElement('strong')
 badge.className='burstBadge'
 badge.textContent='◆ '+cue
 meter.append(badge)
 badge.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0',offset:.12},{opacity:1,offset:.8},{opacity:0,translate:'0 -6px'}],{duration:1150}).onfinish=()=>badge.remove()
 chime(660,.12);chime(payout()===3?1320:990,.22,.08)
}
function renderPressure(){
 const el=$('pressure'),goal=burstGoal(),rank=payout()
 const projected=charged(round)&&!interrupted()&&endProjection()
 const pending=charged(round)&&!interrupted()&&!projected?.stopped&&projected?.life!==0
 const target=(pending||rank<2)?goal:goal*2
 let hint=rank===3?'传说已锁定':'单轮 '+target+' 伤升'+tiers[rank+1]
 if(charged(round+1))hint=autoBattle.enabled()?'下轮重击 · 自动留牌':ap?'下轮重击 · 可留 1 点':'下轮重击 · 右键留牌'
 if(charged(round))hint=pending?'差 '+(goal-flow.dealt)+' 打断重击':'✓ 重击已打断'
 if(projected?.stopped)hint='腐蚀将打断重击'
 if(projected?.life===0)hint='腐蚀将击败敌人'
 el.dataset.danger=pending?'yes':'no'
 el.style.setProperty('--rank',tierColors[rank])
 el.style.setProperty('--fill',Math.min(100,100*flow.dealt/target)+'%')
 el.innerHTML='<div>本轮伤害 <b>'+flow.dealt+'</b><span>'+tiers[rank]+'保底</span></div><i></i><div>'+hint+'</div>'
 el.title='单回合最高 '+flow.peak+'。实际扣除的装甲和生命都计入。达到 '+goal+' / '+goal*2+'，战利品末张至少为史诗 / 传说。'+(opener()?'':'每 3 回合一次重击，当轮打出 '+goal+' 伤害解除。重击前一轮可留 1 行动点。第 11 回合起敌人每轮攻击再加 1。')
}
function burstPreview(strikes){
 const amount=effectiveDamage(strikes,hull)
 if(!amount)return ''
 const next=flow.dealt+amount,goal=burstGoal(),notes=[]
 if(charged(round)&&!interrupted())notes.push(next>=goal?'打断重击':'还差 '+(goal-next)+' 打断')
 if(payout(next)>payout())notes.push(tiers[payout(next)]+'保底')
 return notes.join(' · ')
}

// The final slot keeps its floor through pins, reloads and redraws. Picking
// this slot consumes the guarantee even when an elite grants a second pick.
function applyFloor(id,floor,earned=false){
 if(!floor||grade[id]>=floor)return id
 const pool=groups[floor].filter(n=>unlocked('crew')||!isCrew(n)&&n!==28)
 const linked=earned?pool.filter(n=>partnerFor(n)!==undefined):[]
 const options=linked.length?linked:pool
 return options[Math.floor(Math.random()*options.length)]
}
const pairings=[
  [[1,11,15,25],[0,7,17,27,30,38]],[[2,9,14,34,35,36],[6,26,37]],
  [[30,31,32],[33]],[[38,39,40],[41]],[[16],[12,17,24,25,26,27,28,29]],
  [[10,39],[7,17,27,29,33,37,41]]
]
function partnerFor(id){
 for(const [setup,payoff] of pairings){
  const others=setup.includes(id)?payoff:payoff.includes(id)?setup:[]
  const partner=deck.find(n=>others.includes(n))
  if(partner!==undefined)return partner
 }
}
function cardLink(id){
 if(isCrew(id))return crew[id]>=starLimit?'满星回收':crew[id]?'支援升星':'支援入队'
 if(deck.includes(id)||reserve.includes(id)){
  if(cardStars(id)<starLimit)return '可合成 '+(cardStars(id)+1)+'★'+(fitsDeck(id)?'':' · 转备用')
  if(!fitsDeck(id))return '出战已满 · 转备用'
 }
 const school=schoolOf(id),partner=partnerFor(id)
 if(partner!==undefined)return '搭配 '+cards[partner][0]
 if(school>=0&&deck.some(n=>schoolOf(n)===school))return schools[school].name+'流'
 if(kit.mods[id])return '继承 '+traits[kit.mods[id]][0]
 const copies=deck.filter(n=>n===id).length
 return copies?'出战已有 ×'+copies:school>=0?schools[school].name+'流':types[cards[id][1]]+' · '+cards[id][2]+' 费'
}
function lootReport(grid,mode,opened,floor,bonusIndex){
 const panel=document.createElement('div')
 panel.className='lootReport'
 panel.style.setProperty('--tone',tierColors[floor])
 const battle=mode==='battle'
 const target=burstGoal()
 const label=battle?'单轮最高 <b>'+flow.peak+'</b>　·　'+target+' 伤史诗 / '+target*2+' 伤传说':mode==='starter'?'启程补给　'+(starterCount+1)+' / 3':'夜市补给'
 panel.innerHTML='<span>'+label+'</span><strong>◆ '+tiers[floor]+'保底'+(bonusIndex<0?'已领取':'')+'</strong>'
 if(battle)panel.title='未达到保底稀有度的末张将被替换。凭伤害升至史诗或传说时，优先从与出战牌有连招的同级牌中选。'
 grid.before(panel)
 if(battle&&!opened&&flow.report)grid.before(battleReport())
 if(!opened||!battle)return
 const note=document.createElement('div')
 note.className='lootNote'
 note.textContent='点击选牌　·　◆ 为保底位　·　跳过换信用点，保持牌组精简'
 grid.after(note)
}
function markLoot(slot,n,first,bonus){
 const tag=document.createElement('div')
 tag.className='lootTag'
 tag.style.setProperty('--tone',tierColors[grade[n]])
 if(bonus)slot.classList.add('rewardSlot')
 tag.innerHTML=(bonus?'<b>◆</b> ':'')+(first?'<b>新</b> ':'')+cardLink(n)
 slot.append(tag)
}
function modCost(){return Object.keys(kit.mods).length<2?1:2}


// Probability of at least one copy among the first five cards. The initial
// rooftop combat draws both starter combo pieces before filling the other slots.
function openingChance(id,pack){
 const forced=chapter===1&&!cycle&&!trail.length&&hero().combo.every(n=>pack.includes(n))?hero().combo:[]
 if(forced.includes(id))return 100
 const copies=pack.filter(n=>n===id).length,size=pack.length-forced.length
 let miss=1
 for(let i=0;i<5-forced.length;i++)miss*=Math.max(0,size-i-copies)/(size-i)
 return Math.round(100*(1-miss))
}
function deckOdds(id,equipped){
 const line=document.createElement('small')
 line.className='handOdds'
 const base=openingChance(id,deck)
 const after=equipped?deck.filter((n,i)=>i!==deck.indexOf(id)):deck.concat(id)
 line.textContent='首抽 '+base+'%'
 if(equipped?canBench(id):fitsDeck(id))line.textContent+='　'+(equipped?'调出':'调入')+'后 '+openingChance(id,after)+'%'
 if(!equipped)line.textContent+='　·　'+(!fitsDeck(id)?'出战已满':partnerFor(id)!==undefined?'搭配 '+cards[partnerFor(id)][0]:'可调入')
 line.title='开战抽 5 张，至少见到 1 张此牌的概率。已计入首场固定连招。'
 return line
}
