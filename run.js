let credits,cycle,elite,events,stock,packs,removed,receipt
const encounters=[
 {name:'巡游眼',area:'雨港天台',life:160,hits:[4,5,4],hint:'妹妹的记忆还在塔里。先打出追踪信标，再用脉冲。'},
 {name:'双生镜',area:'地下车站',life:215,hits:[5,4,6],hint:'双生镜每三回合发动一次合击。'},
 {name:'守桥机',area:'高架桥',life:275,hits:[6,5,5],hint:'穿过高架桥，选择最后的补给路线。'},
 {name:'主脑 · 白夜',area:'核心塔 / BOSS',life:420,hits:[6,7,5,7],hint:'「城里每个人的梦都归我。」半血后立即狂暴，攻击 +4。'}
]
const warden={name:'精英 · 赤冠',area:'禁区 / 精英',life:325,hits:[6,6,5],hint:'非重击回合可能少 1 点行动，前一轮打出 3 击可避免。'}
function foe(){return chapter===2?(elite?deepElite:deepFoes[stage]):elite?warden:encounters[stage]}
function angry(life=hull){return stage===3&&life<=max/2}
function beginCity(){
 setChapter(1)
 stage=0;elite=false;ending=false;events=shuffle([0,1,2,3,4]);trail=[];openMap('新的周目 · 重新选择出战配置')
}
function enter(s,danger=false){closeBox();stage=s;elite=danger;fight()}
function syncWallet(){
 $('money').innerHTML='₵ '+credits+'<span>积分 '+pointsLabel(tally.total)+'</span>'
 $('deck').textContent='牌组 '+deck.length+'　D'
}
function inspectDeck(){
 const box=$('collection')
 if(box.open){box.close();return}
 box.innerHTML='<div class="line"><b>本局牌组　'+deck.length+' 张</b><button onclick="$(\'collection\').close()">返回　D</button></div><div class="grid"></div>'
 const grid=box.lastChild
 if(kit.owned.length){const relics=document.createElement('p');relics.textContent=kit.owned.map(i=>artifacts[i].slice(0,2).join(' · ')).join('　 /　 ');grid.before(relics)}
 if(unlocked('crew')){const line=document.createElement('p');line.textContent='上阵支援　'+(squad.map(id=>cards[id][0]+' · '+supportText(id)).join('　 /　 ')||'无');grid.before(line)}
 for(const n of new Set(deck.slice().sort((a,b)=>cards[a][1]-cards[b][1]))){
  const b=card(n,()=>{})
  b.tabIndex=-1;b.querySelector('b').append(' ×'+deck.filter(x=>x===n).length);grid.append(b)
 }
 box.showModal();box.scrollTop=0
}
function action(label,fn,disabled=false,style=''){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn;b.disabled=disabled;b.className=style
 return b
}
function runScreen(id,title,body){
 $('preview').replaceChildren();phase=id;syncWallet();$('modal').className=id
 if($('modal').open)closeBox()
 show(title,body,'<div id="content"></div><div id="actions"></div>')
 $('modal').firstChild.outerHTML='<div class="line"><small>RUN '+(cycle+1)+'　/　0'+(stage+1)+'　 ·　 HP '+hp+'/'+vitality()+'　 ·　 ₵ '+credits+'</small><button onclick="inspectDeck()">查看牌组　'+deck.length+' 张</button><button onclick="pauseGame()">菜单</button></div>'
 if(id==='won')$('content').innerHTML=scoreSummary()
 $('modal').scrollTop=0
}
function choices(...buttons){$('actions').append(...buttons)}
function sample(pool,count){return shuffle([...pool]).slice(0,count)}
const pool=cards.map((_,i)=>i)
function finish(){
 scoreVictory()
 const gain=elite?95:[65,45,50,100][stage]
 const parts=elite||stage===3?2:1
 if(unlocked('bench'))kit.parts+=parts
 if(parts===2&&unlocked('relics'))earnRelic()
 const cores=stage===3?3:elite?2:1
 growth().cores+=cores;heal(stat(3))
 if(equipped(4))heal(4)
 credits+=gain
 draft(foe().name+' 已击败 · +₵ '+gain+(unlocked('grow')?'　◆ +'+cores:'')+(unlocked('bench')?'　零件 +'+parts:'')+'　积分 +'+tally.battle,elite?'精英掉落　五选二':'抽取战利品　五选一',fiveCards(elite),elite?2:1,afterDraft,15)
 effects.result()
}
function afterDraft(note){
 victoryNote=note
 if(stage===3){playDialogue(chapter===1?'towerTalk':'finalTalk');return}
 openMap(note)
}
function chapterSummary(){
 const note=victoryNote
 if(chapter===1){chapterGate(note);return}
 runScreen('won','第二章终幕 · 潮声归来',(ending?'记忆锁已解除。雨港全城恢复了信号。':'你带妹妹浮上海面。深处还有一座沉睡的城，等待下一次潜航。')+'<br>'+note+'。继续将保留卡组与余额，回满生命，敌人生命 +18、攻击 +2。')
 choices(action('全新开局',()=>newGame(slot)),action('进入下一周目',()=>{cycle++;hp=vitality();closeBox();beginCity()},false,'primary'))
}
function heal(n){hp=Math.min(vitality(),hp+n)}
function randomEvent(note,id=events.pop()){
 activeEvent=id
 const table=chapter===2?deepEvents():[
 ['停电诊所','值班医生只剩最后一块电池，她让你决定怎么用。',['治疗 10 生命',()=>heal(10)],['带走超频电池',()=>obtain(10,deck)]],
 ['旧城电台','一段夹在雨声里的童谣，和妹妹小时候哼的一模一样。',['保存录音 · 加入回声',()=>obtain(11,deck)],['出售频段 · +₵ 35',()=>credits+=35]],
 ['应急终端','终端用生物电换取信用点。',['支付 5 生命 · +₵ 55',()=>{hp-=5;credits+=55},hp<=5],['安全充电 · 治疗 6',()=>heal(6)]],
 ['迷路的信使','一名同行抱着破损的货箱，问你能不能帮忙。',['支付 ₵ 20 · 招募葵',()=>{credits-=20;recruit(8)},credits<20],['指路 · +₵ 15',()=>credits+=15]],
 ['遗失物柜','柜门嘎吱一响。屏幕提示，只能取走一样东西。',['取走相位外套',()=>obtain(9,deck)],['取走急救贴并治疗 5',()=>{heal(5);return obtain(5,deck)+' · 治疗 5'}]]
 ]
 const [title,text,...options]=table[id]
 runScreen('event','随机事件　/　'+title,note+'<br>'+text)
 choices(...options.map(([label,fn,blocked])=>action(label,()=>{const result=fn();openMap(typeof result==='string'?result:label)},blocked)),action('略过事件',()=>openMap('已略过事件')))
}
function openShop(note){
 stock=sample(pool,3).map(n=>({n,price:[25,30,40,45][grade[n]],sold:false}))
 packs=[{name:'街市包',price:40,ids:pool,count:5,take:5},{name:'霓虹包',price:75,ids:pool,count:5,take:5}]
 removed=false;receipt=note;shop()
}
function shop(){
 runScreen('shop',chapter===2?'潜艇补给站':'夜市　/　芯片交易所',receipt+'　 ·　 点击单卡直接购买，商品每站限购一次。')
 const grid=$('content');grid.className='grid'
 stock.forEach(item=>{
  const b=card(item.n,()=>{
   if(item.sold||credits<item.price)return
   credits-=item.price;item.sold=true;receipt=obtain(item.n,deck);shop()
  })
  const price=document.createElement('strong');price.textContent=item.sold?'已售出':'₵ '+item.price;b.append(price)
  b.disabled=item.sold||credits<item.price;grid.append(b)
 })
 const targeting=document.createElement('div');targeting.id='shopSchool'
 targeting.append('卡包定向　',selectSchool(focusSchool,'自由补给',k=>{focusSchool=k;checkpoint()}),'　选择流派后，每包前两张定向，价格不变。')
 $('actions').before(targeting)
 packs.forEach(pack=>{
  const b=action((pack.sold?'已售出　':'')+pack.name+'　'+pack.count+' 张全收'+'　₵ '+pack.price,()=>{
   if(pack.sold||credits<pack.price)return
   credits-=pack.price;pack.sold=true
   draft(pack.name+'　/　开包','全部收入备用区',fiveCards(pack.price===75,focusSchool),5,collectShop,0,pool,null,'shop',focusSchool)
  },pack.sold||credits<pack.price,'pack')
  b.title=pack.price===75?'普通 35% · 稀有 37% · 史诗 20% · 传说 8%':'普通 60% · 稀有 26% · 史诗 11% · 传说 3%';choices(b)
 })
 choices(action(removed?'已删牌':'删牌　₵ 25',removeCard,removed||credits<25||deck.length<=8),action('返回地图 ▸',()=>openMap('已离开夜市'),false,'primary'))
}
function removeCard(){
 runScreen('remove','清理牌组','点击一张牌，花费 ₵ 25 移除一个副本。至少保留 8 张。')
 $('content').className='grid'
 for(const n of new Set(deck)){
  const b=card(n,()=>{
   if(removed||credits<25||!canBench(n))return
   deck.splice(deck.indexOf(n),1);credits-=25;removed=true;receipt='已移除 '+cards[n][0];shop()
  })
  b.disabled=!canBench(n);b.querySelector('b').append(' ×'+deck.filter(x=>x===n).length);$('content').append(b)
 }
 choices(action('取消',shop))
}
function story(){
 if(chapter===2){deepStory();return}
 runScreen('story','第 09 层　·　备份室','「姐，别关机。这里还有一万个人。」<br>备用电源只够执行一条指令。')
 choices(action('修复自身　生命 +12',()=>{heal(12);openMap('修复完成 · 准备进入核心塔')}),action('释放全城记忆　加入回声',()=>{ending=true;openMap(obtain(11,deck)+' · 准备进入核心塔')}))
}
let chain=[],bonusRoll=false
function linkFor(n){
 const t=cards[n][1],prev=chain.at(-1)
 if(chain.length>=2&&new Set([...chain.slice(-2),t]).size===3)
  return {name:'三相共鸣',desc:equipped(3)?'+14 伤害':'+9 伤害',hit:equipped(3)?14:9,block:0,roll:true}
 if(t===0&&prev===1)return {name:'过载',desc:'+4 伤害',hit:4,block:0}
 if(t===0&&prev===3)return {name:'协防',desc:'+5 护盾',hit:0,block:5}
}
function updateChain(){
 const slots=chain.slice(-3)
 while(slots.length<3)slots.push(-1)
 $('chain').innerHTML='<b>三相共鸣</b><div>'+slots.map(t=>'<span style="color:'+(colors[t]||'#b9b4db')+'">'+(types[t]||'＋')+'</span>').join(' › ')+'</div>'+(bonusRoll?'已获得重抽 +1':'三种类型连打 · 赢重抽')
}
function pulse(combo){
 if(effects.reduced())return
 const el=$('burst');el.textContent=combo.name+'　'+combo.desc+(combo.roll&&!bonusRoll?'　重抽 +1':'')
 el.getAnimations().forEach(a=>a.cancel())
 el.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.1)',offset:.16},{opacity:1,transform:'scale(1)',offset:.7},{opacity:0,transform:'translateY(-20px)'}],{duration:840,delay:215})
}
function draft(title,body,ids,left,done,skip=0,source=pool,saved=null,mode='battle',school=-1){
 school=saved?.school??school
 const full=mode==='starter'||mode==='shop'
 const premium=mode==='shop'?title.includes('霓虹包'):mode==='battle'&&elite
 const picked=saved?.picked||[]
 const battle=mode==='battle'
 const floor=saved?.floor??(battle?payout():mode==='legacy'?0:premium?2:1)
 const earned=battle&&flow.peak>=burstGoal()
 let bonusIndex=saved?saved.bonusIndex??-1:floor?ids.length-1:-1
 if(!saved&&bonusIndex>=0)ids[bonusIndex]=applyFloor(ids[bonusIndex],floor,earned)
 const paid=battle&&!opener()
 let rolls=1+(skip&&bonusRoll?1:0),lock=null,opened=false,discoveries=saved?.discoveries||[]
 if(saved)({rolls,lock,opened}=saved)
 if(saved&&!saved.mode&&lock!==null)lock=ids.indexOf(lock)
 pendingPack=()=>({mode,school,title,body,ids,left,skip,source,picked,rolls,lock,opened,floor,bonusIndex,discoveries})
 function reveal(heldIndex=-1,quiet=false){
  runScreen('reward',chapter===2?'沉海 · 记忆补给':'雨城 · 记忆补给',title+'　 /　 '+body+(full?'':'　 ·　 待选 '+left+' 张'))
  const grid=$('content');grid.className='grid reveal'
  if(floor)lootReport(grid,mode,opened,floor,bonusIndex)
  if(opened)for(const id of ids)if(!library.has(id)&&!discoveries.includes(id))discoveries.push(id)
  if(opened&&!quiet&&!effects.reduced()){
   const high=ids.findIndex((n,i)=>grade[n]===3&&heldIndex!==i)
   if(high>=0){grid.classList.add('jackpot');grid.style.setProperty('--peak',(high*160+245)+'ms')}
  }
  const odds=document.createElement('div')
  odds.className='odds'
  if(mode!=='legacy'&&!opened){
   odds.innerHTML=(school>=0?'前两张 · '+schools[school].name+'流　':'基础概率 · 保底位另计　')+(premium?[35,37,20,8]:[60,26,11,3]).map((x,i)=>'<span style="color:'+tierColors[i]+'">'+tiers[i]+' '+x+'%</span>').join('　')
   grid.before(odds)
  }
  if(!opened){
   presentPack(grid,title,ids.length,decode)
   $('decode').dataset.floor=floor
   $('decode').style.setProperty('--aura',tierColors[Math.max(...ids.map(n=>grade[n]))])
   return
  }
  ids.forEach((n,i)=>{
   const slot=document.createElement('div')
   const b=card(n,()=>{
    if(!b.isConnected||full)return
    picked.push(obtain(n,deck));ids.splice(i,1)
    if(bonusIndex===i)bonusIndex=-1;else if(bonusIndex>i)bonusIndex--
    if(lock===i)lock=null;else if(lock>i)lock--
    if(--left)reveal(-1,true);else done(picked.join('、'))
   })
   if(isCrew(n)){
    const info=document.createElement('div');info.className='crewNotice'
    info.textContent=crew[n]>=starLimit?'满星 +₵15':crew[n]?'升至 '+(crew[n]+1)+'★':'新支援'
    b.append(info)
   }
   if(full){b.tabIndex=-1;b.classList.add('loot')}
   b.style.setProperty('--slot',((ids.length-1)/2-i)*105+'%')
   const pin=action('',()=>{
    lock=lock===i?null:i;refresh();checkpoint()
   },!rolls,'pin')
   pin.dataset.id=i;slot.append(b,pin);grid.append(slot)
   effects.unveil(slot,n,i,quiet||heldIndex===i)
   markLoot(slot,n,discoveries.includes(n),i===bonusIndex)
  })
  function refresh(){
   grid.querySelectorAll('.pin').forEach(p=>{
    const held=+p.dataset.id===lock
    p.textContent=held?'◆ 已锁定 · 解除':rolls?'◇ 锁定此牌':'— 重抽用尽 —'
    p.classList.toggle('held',held)
   })
  }
  refresh()
  const cost=paid&&rolls===1?20:0
  const reroll=action(!rolls?'已用完重抽':cost?'重抽未锁定卡　₵ 20':(rolls>1?'共鸣奖励 · ':'')+'免费重抽　× '+(paid?rolls-1:rolls),()=>{
   if(!rolls||credits<cost||!reroll.isConnected)return
   credits-=cost
   ids=ids.map((n,i)=>i===lock?n:mode==='legacy'?sample(source,1)[0]:applyFloor(rollCard(premium,i<2?school:-1),i===bonusIndex?floor:0,earned))
   const kept=lock;rolls--;if(!rolls)lock=null;reveal(kept)
  },!rolls||credits<cost,'primary')
  reroll.id='reroll'
  if(full){
   reroll.className=''
   const collect=action(mode==='starter'&&starterCount<2?'全部收下 · 下一包 ▸':'全部收下 ▸',()=>{
    if(!collect.isConnected)return
    ids.forEach(id=>obtain(id,reserve));done()
   },false,'primary')
   collect.id='collect'
   choices(reroll,collect)
  }else choices(reroll,action(skip?'跳过剩余　+₵ '+skip:'放弃剩余卡牌',()=>{
   credits+=skip;done(picked.length?'已加入　'+picked.join('、'):'已跳过选牌')
  }))
 }
 function decode(){if(opened)return;opened=true;reveal()}
 reveal(-1,!!saved)
}
let historyIds=[]
// Preview uses current shield, mark, gear and combo without spending resources.
function forecast(n){
 const {damage,block,points,detonate,mark,heal,strikes,mod}=cardOutcome(n)
 const parts=[]
 if(cards[n][2]>ap)return '行动点不足'
 const burst=burstPreview(strikes)
 if(burst)parts.push(burst)
 if(kit.mods[n])parts.push(describeMod(n))
 if(strikes.some(row=>row.wheel))parts.push('五刃轮 +8')
 const change=stylePreview(mod)
 if(change)parts.push(change)
 if(strikes.some(r=>r.damped))parts.push('装甲缓冲 −'+strikes.reduce((v,r)=>v+(r.damped||0),0))
 if(detonate)parts.push('消耗标记')
 if(damage){
  const team=strikes.filter(s=>s.assist)
  const main=strikes.filter(s=>!s.assist)
  parts.push('预计伤害 '+damage+' · '+strikes.length+' 击　'+(strikes.some(r=>r.damped||r.wheel)?main.map(r=>r.damage).join(' + '):main.length<=3?main.map(s=>s.base+'×'+s.factor.toFixed(2)).join(' + '):'最高 ×'+Math.max(...main.map(s=>s.factor)).toFixed(2)))
  if(armor||secondShell)parts.push('生命 −'+(hull-strikes.at(-1).lifeAfter)+(strikes.some(s=>s.broken)?' · 破甲':'')+(strikes.some(s=>s.rebuild)?' · 重装':''))
  if(team.length)parts.push(team.map(s=>cards[s.assist][0].split(' ')[0]+'追击 +'+s.damage).join('　'))
 }
 if(block)parts.push('护盾提升至 '+(shield+block))
 if(mark)parts.push('施加标记')
 if(n===16)parts.push(coils===2?'线圈层数已满':'多段攻击追加 '+(coils+1)+' 击')
 if(n===4)parts.push('攻击伤害 +'+((kit.mods[n]==='double'?5:3)+starBonus(n).power))
 if(n===5)parts.push('生命恢复至 '+(hp+heal))
 if(points)parts.push('行动点 +'+points)
 return parts.join('　')
}
function fan(b,n,i){
 const offset=i-(hand.length-1)/2
 b.style.setProperty('--rot',offset*2+'deg')
 b.style.setProperty('--dy',offset**2*2+'px')
 b.onmouseenter=b.onfocus=()=>{
  $('preview').textContent=forecast(n)
  $('preview').dataset.index=i
 }
 b.onmouseleave=b.onblur=()=>{
  if($('preview').dataset.index===String(i))$('preview').replaceChildren()
 }
}
function tile(n,text){
 const t=document.createElement('div')
 t.innerHTML='<div class="illustration"></div><span></span>'
 illustrate(t.firstChild,n);t.lastChild.textContent=text
 return t
}
function table(){
 $('preview').replaceChildren()
 renderIntent()
 $('played').replaceChildren(...historyIds.slice(-4).map(n=>tile(n,cards[n][0])))
 $('piles').innerHTML='<span>抽牌 '+draw.length+'</span><span>弃牌 '+discard.length+'</span>'
}
