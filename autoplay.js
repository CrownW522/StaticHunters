// The planner sees only the public board and current hand. It never reads the draw order.
const tactics=[
 {name:'均衡',block:2.1,help:'兼顾连招和生存，优先铺设装备'},
 {name:'强攻',block:.85,help:'优先引爆和多段攻击，争取单轮爆发'},
 {name:'固守',block:4.6,help:'优先挡住来袭伤害，再用护盾反击'}
]
const strategy=()=>tactics[kit.tactic]||tactics[0]
function nextAction(){
 const incoming=enemyHit(round,endProjection())
 const gap=Math.max(0,incoming-shield)
 const candidates=hand.flatMap((n,i)=>{
  if(isCrew(n)||cards[n][2]>ap)return []
  return [{n,i,out:cardOutcome(n)}]
 })
 // A finisher always takes priority, including when it prevents lethal damage.
 const kill=candidates.find(c=>!c.out.lifeAfter)
 if(kill)return kill.i
 if(!skillUsed){
  if(!heroId&&!marked)return 'skill'
  if(heroId&&(gap>=6||hand.includes(6)||ap===0||round>1))return 'skill'
 }
 if(!candidates.length)return 'end'
 if(!heroId&&marked&&!skillUsed&&gap>=hp&&!candidates.some(c=>c.out.detonate))return 'skill'
 const has=(...ids)=>candidates.some(c=>ids.includes(c.n))
 const scoring=({n,out:o})=>{
  const cost=cards[n][2],mod=o.mod
  const usefulBlock=Math.min(gap,o.block)
  const danger=gap>=hp?10:hp<vitality()*.32?1.25:0
  let value=effectiveDamage(o.strikes,hull)+o.heal*4+usefulBlock*(strategy().block+danger)
  if(o.combo?.roll)value+=6
  if(o.strikes.some(s=>s.broken))value+=Math.min(4,gap)*2
  if(charged(round)&&!interrupted()&&flow.dealt+o.damage>=burstGoal())value+=heavyPower()*2
  if(o.mark&&!marked)value+=has(0,7,17,27,30,38)?22:8
  if(mod.spikes)value+=mod.spikes
  if(mod.core&&!flow.core)value+=30
  if(mod.turbine&&!flow.turbine)value+=14
  if(mod.nest>flow.nest)value+=19
  if(mod.acid>0)value+=Math.min(20-flow.acid,mod.acid)*2
  if(mod.charge>0)value+=Math.min(6-flow.charge,mod.charge)*3
  if(n===4)value+=round<=3?28:15
  if(n===9)value+=round<=3?28:13
  if(n===16&&coils<2)value+=deck.some(id=>[12,17,24,26,27,29,38].includes(id))?24:3
  if(o.block&&ap>cost&&has(6,26))value+=15
  if(n===6&&!shield&&has(2,9,14,34,35,36))value-=8
  if((n===33&&ap>=2&&has(30,31))||(n===41&&has(39,40))||(n===13&&hits<2&&ap))value-=16
  if(n===5&&!o.heal&&!o.combo)return -1
  if(n===10&&!candidates.some(c=>cards[c.n][2])&&!hand.some(id=>cards[id][2]>ap))return -1
  if(o.points)value+=o.points*11
  // Cheap setup can leave AP for a finisher. Do not spend a turn stalling for one.
  if(!cost&&value>0)value+=16
  return value/(1+.37*Math.max(0,cost-1))
 }
 let best='end',score=0
 for(const c of candidates){
  const v=scoring(c)
  if(v>score){score=v;best=c.i}
 }
 return best
}
function holdForNextTurn(){
 if(flow.kept>=0||!hand.length)return
 const value=n=>{
  if(n===5&&hp===vitality())return 0
  if(n===37&&flow.bank||n===41&&flow.charge||n===33&&flow.acid)return 6
  if(marked&&[0,7,17,27].includes(n))return 5
  if(charged(round+1)&&[2,9,34,35,36].includes(n))return 4
  if(partnerFor(n)!==undefined)return 3
  return grade[n]+1
 }
 const i=hand.reduce((best,n,k)=>value(n)>value(hand[best])?k:best,0)
 if(value(hand[i]))flow.kept=i
}
function executeAction(choice){
 if(choice==='skill')useSkill()
 else if(choice==='end'){holdForNextTurn();endTurn()}
 else play(choice)
}

// Keep only one pending choice. Defer to the current hit / assist animation
// before previewing the next move, even when fast playback is selected.
const autoBattle=(()=>{
 let timer,paused=false,step=0
 const enabled=()=>prefs.auto!==false
 function cancel(){
  clearTimeout(timer)
  step++
  document.querySelectorAll('.autoPick').forEach(el=>el.classList.remove('autoPick'))
 }
 function live(){
  return enabled()&&!paused&&phase==='play'&&hull>0&&hp>0&&!document.hidden&&!document.querySelector('dialog[open]')
 }
 function schedule(delay=420){
  cancel()
  if(!live())return
  const token=step
  const run=(fn,ms)=>{timer=setTimeout(()=>{if(token===step&&live())fn()},ms)}
  function choose(){
   if(effects.busy()){run(choose,45);return}
   const choice=nextAction()
   const target=choice==='skill'?$('heroSkill'):choice==='end'?null:$('hand').children[choice]
   target?.classList.add('autoPick')
   $('turn').lastChild.textContent=choice==='skill'?hero().skill:choice==='end'?'敌方行动':cards[hand[choice]][0]
   run(()=>executeAction(choice),(choice==='end'?410:320)/prefs.tempo)
  }
  run(choose,delay/prefs.tempo)
 }
 function display(){
  const on=enabled()
  $('battlefield').classList.toggle('automatic',on)
  $('battlefield').classList.toggle('autoPaused',on&&paused)
  $('autoToggle').textContent=on?'◆ 自动':'◇ 手动'
  $('autoToggle').setAttribute('aria-pressed',String(on))
  $('tempo').textContent='节奏 ×'+prefs.tempo
  $('tempo').disabled=!on
  $('end').firstChild.textContent=on?(paused?'▶ 继续战斗':'Ⅱ 暂停战斗'):'结束回合 ▸'
  $('heroSkill').disabled=on||skillUsed
  if(on){
   $('end').querySelector('small').textContent=paused?'空格继续 · A 接管':strategy().name+' · 空格暂停'
   $('turn').lastChild.textContent=paused?'已暂停':'自动 · '+strategy().name
   $('heroSkill').querySelector('span').textContent=skillUsed?'本场已使用':'自动施放'
  }
  schedule(round===1&&!historyIds.length&&!skillUsed?950:490)
 }
 function toggle(){
  if(phase!=='play'||document.querySelector('dialog[open]'))return
  prefs.auto=!enabled();paused=false;applyPrefs()
  render(prefs.auto?'自动战斗 · '+strategy().help:'手动接管 · 按 A 恢复自动战斗')
 }
 function pace(){
  prefs.tempo=prefs.tempo===1?1.5:prefs.tempo===1.5?2:1
  applyPrefs();display()
 }
 function main(){
  if(!enabled()){endTurn();return}
  paused=!paused;display()
 }
 function reset(){paused=false;cancel()}
 // Pausing via Esc, the deck, a help screen or a hidden window stops the queue.
 const refresh=()=>schedule(650)
 const watch=new MutationObserver(refresh)
 for(const dialog of document.querySelectorAll('dialog'))watch.observe(dialog,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',refresh)
 return {display,reset,toggle,main,pace,enabled}
})()

function tacticPanel(){
 const panel=document.createElement('div')
 panel.id='tacticPanel'
 const label=document.createElement('b');label.textContent='自动策略';panel.append(label)
 tactics.forEach((t,i)=>{
  const btn=action(t.name,()=>{
   kit.tactic=i
   panel.replaceWith(tacticPanel());checkpoint()
  },false,t===strategy()?'chosen':'')
  btn.title=t.help;btn.setAttribute('aria-pressed',String(t===strategy()));panel.append(btn)
 })
 const desc=document.createElement('span')
 const guards=deck.filter(n=>[2,9,14,34,35,36,39,40].includes(n)||kit.mods[n]==='wall').length
 desc.textContent=strategy().help+'　/　护盾牌 '+guards+' 张'
 panel.append(desc)
 const note=document.createElement('small')
 const missing=pairings.slice(0,5).find(([setup,payoff])=>deck.some(id=>payoff.includes(id))&&!deck.some(id=>setup.includes(id))&&reserve.some(id=>setup.includes(id)))
 note.textContent=missing?'可调入 '+cards[reserve.find(id=>missing[0].includes(id))][0]+' 搭配 '+cards[deck.find(id=>missing[1].includes(id))][0]:guards<2?'建议补入护盾牌':deck.length>13?'精简牌组更容易抽到核心牌':'出战 '+deck.length+' 张'
 panel.append(note)
 if(flow.report?.enemy)panel.append(action('上战复盘',reviewBattle,false,'reviewBtn'))
 return panel
}

function battleReport(link=true){
 const r=flow.report
 const panel=document.createElement('section')
 panel.className='battleReport'
 const advice=r.lost>=15?'失血偏高，试试补盾或固守':r.chain<5?'加入多段牌提高连击':squad.length&&!r.assists?'检查支援触发条件':r.best!==null?'单次最高 · '+cards[r.best][0]+'　'+r.damage+' 伤':'试试升级核心牌'
 panel.innerHTML='<b>'+round+' 回合</b><span>最高 '+r.chain+' 连击</span><span>追击 '+r.assists+' 次</span><span>失血 '+r.lost+'</span><strong>'+advice+'</strong>'
 if(link)panel.append(action('查看复盘',reviewBattle,false,'reviewBtn'))
 return panel
}

// Store the previous fight on flow so changing the deck on the map cannot
// rewrite the test results. Assist damage belongs to the actual support.
function contribution(key,outcome){
 const r=flow.report
 if(!r?.sources)return
 const line=id=>r.sources[id]??={uses:0,damage:0,shield:0}
 const source=line(key)
 source.uses++
 source.shield+=outcome.block||0
 let life=hull,total=0
 for(const strike of outcome.strikes){
  const damage=life-strike.lifeAfter+strike.absorb
  life=strike.lifeAfter
  const owner=strike.assist?line(strike.assist):source
  if(strike.assist)owner.uses++
  owner.damage+=damage
  if(!strike.assist)total+=damage
 }
 if(typeof key==='number'&&total>r.damage){r.best=key;r.damage=total}
}
function reviewBattle(){
 const r=flow.report
 if(!r?.enemy)return
 const close=()=>systemBox.close()
 const area=panelMenu('战斗复盘 · '+r.enemy,close)
 systemBox.classList.add('review')
 area.append(battleReport(false))
 const table=document.createElement('table')
 table.innerHTML='<thead><tr><th>来源</th><th>次数</th><th>有效伤害</th><th>获得护盾</th></tr></thead>'
 const list=Object.entries(r.sources).sort((a,b)=>b[1].damage-a[1].damage||b[1].uses-a[1].uses)
 const label={skill:hero().skill,acid:'腐蚀',counter:'格挡反击'}
 const body=table.createTBody()
 for(const [key,s] of list){
  const row=body.insertRow()
  const name=row.insertCell()
  name.textContent=label[key]||cards[key][0]
  if(cards[key])name.style.color=tierColors[grade[key]]
  if(!s.uses)row.className='unused'
  row.insertCell().textContent=s.uses||'未出牌'
  const dmg=row.insertCell()
  dmg.textContent=s.damage
  dmg.style.setProperty('--share',100*s.damage/(list[0][1].damage||1)+'%')
  row.insertCell().textContent=s.shield||'—'
 }
 area.append(table)
 const note=document.createElement('p')
 note.textContent='伤害包含破甲，不含溢出。支援追击单列，倍率计入触发牌。护盾记录直接获得量。'
 area.append(note,action('返回',close,false,'primary'))
}

