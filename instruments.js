// Status rail shared by all map tabs. Always render from the live run state.
function routeStats(){
 const maxLife=vitality(),health=Math.max(0,Math.min(100,hp*100/maxLife))
 const pixel=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="'+d+'"/></svg>'
 const loop=pixel('M5 3H17V5H19V7H21V11H18V8H16V6H7V8H10V11H2V3H5ZM19 21H7V19H5V17H3V13H6V16H8V18H17V16H14V13H22V21H19Z')
 const medal=pixel('M5 2H19V4H23V11H21V13H17V15H14V18H18V20H20V22H4V20H6V18H10V15H7V13H3V11H1V4H5ZM3 6V10H5V6ZM19 6V10H21V6ZM11 5V7H9V9H11V11H13V9H15V7H13V5Z')
 const stat=(type,icon,label,value)=>'<div class="readout '+type+'">'+icon+'<div><small>'+label+'</small><strong>'+value+'</strong></div></div>'
 const info=$('mapStats')
 info.dataset.hero=heroId
 info.innerHTML='<div class="pilotID"><i aria-hidden="true"></i><div><strong>'+hero().name+'</strong><small>'+hero().job+'</small></div></div>'+
  '<div class="routeHP'+(health<=30?' dangerHP':'')+'"><div>'+icons.heart+'生命<strong>'+hp+' <em>/ '+maxLife+'</em></strong></div>'+
  '<div role="meter" aria-label="当前生命" aria-valuenow="'+hp+'" aria-valuemin="0" aria-valuemax="'+maxLife+'" class="lifeCells"><i style="width:'+health+'%"></i></div></div>'+
  stat('cycleDial',loop,'周目',String(cycle+1).padStart(2,'0'))+stat('wallet',icons.coins,'信用点',pointsLabel(credits))+stat('points',medal,'积分',pointsLabel(tally.total))
}
function routeRisk(id){
 if(!id||!['⚔','♛'].includes(stops[id][3]))return ''
 const elitePath=id==='red',boss=id==='boss'
 const level=elitePath?'高危精英':boss?'首领战':id==='bridge'?'常规战斗':'战斗'
 const warn=hp*2<=vitality()&&(elitePath||boss)
 return '<span class="riskTag '+(elitePath||boss?'riskHigh':'')+'">'+level+(warn?' · 生命偏低':'')+'</span>'
}

// Preview the poison tick that precedes the enemy attack. Use the same armor,
// break, rage and interruption rules as the real end of turn, without resolving it.
function endProjection(){
 const acid=limited(flow.acid+3*flow.nest,20)
 if(!acid)return
 const tick={direct:true,damage:acid}
 const {lifeAfter}=planImpact([tick])
 return {life:lifeAfter,broken:fracture||tick.broken,stopped:flow.dealt+effectiveDamage([tick],hull)>=burstGoal(),strikes:hits+1}
}
function renderIntent(){
 const state=endProjection()
 const dead=state?.life===0
 const attack=dead?0:enemyHit(round,state)
 const block=Math.min(attack,shield),loss=attack-block
 const heavy=charged(round)&&!(state?.stopped??interrupted())
 const panel=$('moves')
 panel.dataset.loss=loss
 panel.className=loss>=hp?'fatal':loss?'exposed':'guarded'
 const future=[round+1,round+2].map((r,i)=>(i?'再下轮':'下轮')+(charged(r)?'重击':chapter===2&&r%3===0?'潮汐':'')+' '+enemyHit(r))
 panel.innerHTML='<div class="attackPlan">'+(dead?'腐蚀将击败敌人':icons.sword+(heavy?'重击 ':'敌攻 ')+attack+'<i>−</i>'+icons.shield+'抵挡 '+block+'<i>＝</i><b>'+(loss>=hp?'致命 ':loss?'失血 ':'完全格挡')+(loss||'')+'</b>')+'</div><small>'+future.join('　 /　 ')+'</small>'
 const rule=enemyRule(round,state)
 const breakdown=['基础攻击 '+foe().hits[(round-1)%foe().hits.length]]
 const add=(name,value)=>{if(value)breakdown.push(name+(value>0?' +':' ')+value)}
 add('关卡',threat(round,state)-(heavy?heavyPower():0))
 add('重击',heavy?heavyPower():0)
 add('周目',cycle*2)
 add('破甲',(state?.broken??fracture)?-4:0)
 add('狂暴',angry(state?.life)?4:0)
 add('潮汐',chapter===2&&round%3===0&&(state?.strikes??hits)<3?7:0)
 add(rule.name,rule.extra-(rule.kind==='mirror'&&rule.active?5:0))
 panel.title=(dead?'腐蚀先结算，敌人无法攻击。':breakdown.join('　')+'\n结束回合后生命 '+Math.max(0,hp-loss)+' / '+vitality())+'\n后续预告按尚未应对的情况计算。'
 const end=$('end')
 end.classList.toggle('lethal',loss>=hp)
 end.querySelector('small').textContent=loss>=hp?'致命 · 失血 '+loss:loss?'将失去 '+loss+' 生命':'本轮不失血'
}
