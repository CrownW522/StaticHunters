const $=id=>document.getElementById(id)
const cards=[
 ['脉冲',0,1,'造成 7 点伤害。\n消耗标记，增伤9。'],
 ['追踪信标',1,0,'造成 3 点伤害。\n施加标记。'],
 ['折光屏障',0,1,'获得 8 护盾。'],
 ['鸦 · 线人',2,1,'获得 5 护盾。\n施加标记。'],
 ['升频芯片',3,1,'本场攻击伤害 +3。\n可叠加。'],
 ['急救贴',1,0,'恢复 5 生命。\n本场用后移除。'],
 ['反射回路',0,1,'造成 5 点伤害。\n按护盾值追加伤害。'],
 ['断电',0,2,'造成 17 点伤害。\n消耗标记，增伤16。'],
 ['葵 · 领航员',2,0,'护盾+6，行动点+1。\n本场用后移除。'],
 ['相位外套',3,1,'立即及每回合盾+5。\n可叠加。'],
 ['超频电池',1,0,'获得 2 行动点。\n本场用后移除。'],
 ['回声',0,1,'造成 9 点伤害。\n施加标记。']
]
const types=['技能','道具','角色','装备'],colors=['#52f6ec','#ffcd63','#ff83b6','#b69aff']
let hp,deck,stage,hull,max,round,ap,shield,marked,power,coat,hand,draw,discard,phase,ending,flash=0
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function start(id=0){
 heroId=id;skillUsed=false;starterCount=0;trail=[];events=shuffle([0,1,2,3,4])
 stage=round=ap=shield=power=coat=0;hull=max=38;marked=elite=ending=bonusRoll=false
 chain=[];historyIds=[];hand=[];draw=[];discard=[];victoryNote=null;currentTab='path'
 $('tip').textContent='';document.body.dataset.hero=id;document.body.classList.add('preparing')
 activeEvent=null;stock=packs=receipt=null;removed=false;mapNotice='';selected=null;pendingPack=null
 reserve=[];loadout=[];hp=36;deck=[...hero().deck];credits=cycle=0;starterPack()
}
function fight(){
 effects.reset()
 document.body.classList.remove('preparing')
 skillUsed=false;bonusRoll=false;phase='play';hull=max=foe().life+cycle*18;power=coat=round=0;marked=equipped(2)
 draw=shuffle([...deck]);discard=[];hand=[]
 // Guarantee an opening combo while varying the rest of the draw.
 const intro=!stage&&!cycle&&hero().combo.every(n=>deck.includes(n))
 if(intro){for(const n of hero().combo)draw.push(draw.splice(draw.indexOf(n),1)[0])}
 deal(intro?hero().hint:stage?foe().hint:'突破巡游眼的封锁，找回失落的记忆。')
}
function deal(msg){
 historyIds=[];chain=[];round++;ap=elite&&round>1?2:3;shield=coat+(equipped(0)?2:0);if(round===1&&equipped(1))ap++
 while(hand.length<5){
  if(!draw.length){draw=shuffle(discard);discard=[]}
  if(!draw.length)break
  hand.push(draw.pop())
 }
 shuffle(hand);render(msg);effects.dealCards()
}
function intent(){const pattern=foe().hits;return pattern[(round-1)%pattern.length]+cycle*2+(angry()?4:0)}
// A single calculation drives both the hover preview and actual play.
function cardOutcome(n){
 const combo=linkFor(n)
 const detonate=marked&&(n===0||n===7)
 const base=({0:7,1:3,6:5+shield,7:17,11:9}[n]||0)+(detonate?(n===0?9:16):0)
 const attack=base+(combo?.hit||0)
 return {
  combo,detonate,mark:[1,3,11].includes(n),damage:attack?attack+power+(n===4?3:0):0,
  block:({2:8,3:5,8:6,9:5}[n]||0)+(combo?.block||0),
  points:n===8?1:n===10?2:0,heal:n===5?Math.min(5,36-hp):0
 }
}
function play(i){
 if(phase!=='play'||$('modal').open||i>=hand.length)return
 const n=hand[i],[name,,cost]=cards[n]
 if(ap<cost||$('collection').open)return
 effects.spend(i)
 ap-=cost;hand.splice(i,1)
 if(![5,8,10].includes(n))discard.push(n)
 const outcome=cardOutcome(n)
 const {combo,detonate,mark,damage:dmg,block,points,heal}=outcome
 let msg=name,extra=detonate?'标记引爆！':n===6&&shield?'护盾反射！':''
 if(detonate)marked=false
 if(mark)marked=true
 if(n===4)power+=3
 if(n===9)coat+=5
 if(n===5)msg+='　生命 +'+heal
 hp+=heal;shield+=block;ap+=points
 historyIds.push(n);chain.push(cards[n][1])
 if(combo){
  extra=combo.name+'！ '+extra
  if(combo.roll)bonusRoll=true
  pulse(combo)
 }
 if(dmg){hull=Math.max(0,hull-dmg);msg=extra+name+'　造成 '+dmg+' 伤害'}
 if(combo&&!dmg)msg=extra+msg
 render(msg)
 effects.fire(n,{...outcome,kill:!hull})
 if(!hull)finish()
}
function endTurn(){
 if(phase!=='play'||$('modal').open||$('collection').open)return
 const loss=Math.max(0,intent()-shield)
 effects.fire(-1,{damage:loss,foe:Number($('rival').dataset.enemy),kill:loss>=hp})
 hp=Math.max(0,hp-loss);discard.push(...hand);hand=[]
 if(!hp){render('信号丢失');phase='lost';show('连接中断','记忆被雨水冲散了。下一次，留意敌人的攻击预告。',restart);effects.result();return}
 deal(loss?'受到 '+loss+' 伤害　·　新回合':'完全格挡　·　新回合')
}
const restart='<button class="primary" onclick="newGame(slot)">重新潜入</button>'
function closeBox(){$('modal').close()}
function show(title,body,actions){
 queueMicrotask(checkpoint);if(phase==='play'||phase==='lost')$('modal').className=''
 $('modal').innerHTML='<small>GODSEND</small><h2>'+title+'</h2><p>'+body+'</p>'+actions
 $('modal').showModal()
}
function help(){
 if(phase!=='play')return
 show('潜入指南','每回合抽 5 张牌，通常恢复至 3 行动点。左上角数字为费用。<br>Q 使用职业技能，每场限一次。点击或按 1–5 依次出牌，空格结束回合，Esc 菜单，F11 全屏。<br>信标或线人留下标记，脉冲或断电将其引爆。标记可跨回合保留。<br>道具→技能追加 4 伤害，角色→技能增加 5 护盾。<br>连续三种不同类型触发三相共鸣，优先于双牌技，基础追加 9 伤害。<br>每战首次共鸣奖励一次战后重抽。连招在回合结束时清空。<br>先叠护盾再打反射回路。敌人攻击后护盾清零。<br>回合结束弃掉手牌，抽空后洗回弃牌。装备持续到本场结束。<br>战后开包进入地图，调整牌组和被动技能，选择亮起的站点。D 查看本局牌组。<br>最终首领半血时立即狂暴，预告伤害增加 4。失败从头开始。','<button onclick="closeBox()">返回战斗</button>')
}
function card(n,action,key){
 const [name,t,cost,desc]=cards[n],b=document.createElement('button')
 b.className='card r'+grade[n];b.dataset.grade=grade[n];b.style.setProperty('--tier',tierColors[grade[n]]);b.style.setProperty('--c',colors[t]);b.onclick=action
 b.innerHTML='<div class="illustration"></div><em>'+cost+'</em><label>'+types[t]+'</label><b>'+name+'</b>'+(key?'<kbd>'+key+'</kbd>':'')+'<p>'+desc+'</p>'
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
 $('player').title=loadout.map(i=>talents[i].join(' · ')).join(' / ');$('player').innerHTML=panel(hero().name,hp,36,'heart',hero().job)
 $('enemy').innerHTML=panel(foe().name,hull,max,'eye',angry()?'狂暴':elite?'精英':stage===3?'BOSS':'机械体')
 $('gear').innerHTML=icons.shield+'护盾 '+shield+'　·　增伤 +'+power+(coat?'　·　甲 +'+coat:'')
 $('pause').innerHTML=icons['settings-cog']||icons.menu
 syncWallet();$('route').textContent='0'+(stage+1)+' / 04　'+foe().area
 $('turn').innerHTML='第 '+String(round).padStart(2,'0')+' 回合<small>你的行动</small>'
 $('energy').innerHTML=icons.zap+'行动点 <small>'+ap+'</small><span>'+Array.from({length:Math.max(3,Math.min(5,ap))},(_,k)=>'<i class="'+(ap>k?'on':'')+'"></i>').join('')+'</span>'
 $('tip').textContent=msg
 $('hand').replaceChildren(...hand.map((n,i)=>{let b=card(n,()=>play(i),i+1);fan(b,n,i);b.disabled=cards[n][2]>ap;return b}))
 updateChain();table();renderHero()
 $('rival').dataset.enemy=elite?3:stage===3?4:stage
 $('rival').classList.toggle('marked',marked)
 $('arena').dataset.area=elite?4:stage
 actors.wake()
 $('status').textContent=hand.some(n=>cards[n][2]<=ap)?'1 – 5　出牌　　 /　　 SPACE　结束回合　　 /　　 F11　全屏':'暂无可出牌　·　按空格结束回合'
}
$('modal').oncancel=e=>{if(phase!=='play')e.preventDefault()}
document.addEventListener('keydown',e=>{
 if(e.code==='F11'){e.preventDefault();if(!e.repeat)toggleDisplay();return}
 if(e.code==='Escape'&&!$('collection').open&&(! $('modal').open||phase!=='play')){
  e.preventDefault();if(!e.repeat){if($('systemBox').open)menuBack();else pauseGame()}return
 }
 if($('systemBox').open)return
 if($('cityMap').open){if(e.code==='KeyD'&&!e.repeat)mapTab('cards');return}
 if(e.code==='KeyD'&&!e.repeat){inspectDeck();return}
 if($('collection').open)return
 if(e.code==='Space')e.preventDefault()
 if($('modal').open||e.repeat)return
 if(e.code==='KeyQ')useSkill()
 if(e.code==='Space'){e.preventDefault();endTurn()}
 if(/^[1-5]$/.test(e.key))play(+e.key-1)
})
