let reserve,loadout,trail,selected,mapNotice
const talents=[
 ['偏光护甲','每回合开始额外获得 2 护盾。',2],
 ['瞬时超频','首回合额外获得 1 行动点。',10],
 ['先行侦测','战斗开始时自动标记敌人。',1],
 ['共振增幅','三相共鸣的追加伤害从 9 提至 14。',11],
 ['战地修复','每次战斗胜利恢复 4 生命。',5]
]
function equipped(i){return loadout.includes(i)}
function canBench(n){
 const left=deck.slice();left.splice(left.indexOf(n),1)
 return left.length>=5&&left.some(id=>[0,1,6,7,11].includes(id))
}
const stops={
 roof:[0,50,'雨港天台','⚔','巡游眼 · 胜利获得 65 信用点和一次五选一。',['radio','bazaar'],()=>enter(0)],
 radio:[1,28,'旧城信号','?','调查陌生信号，触发随机事件。之后可前往夜市或休息。',['market','rest'],eventStop],
 bazaar:[1,73,'地下集市','₵','购买单卡或卡包。之后可前往休息站或调查事件。',['rest','alley'],shopStop],
 market:[2,16,'霓虹夜市','₵','购买单卡或卡包，或付费移除一张出战牌。',['metro'],shopStop],
 rest:[2,50,'维修站','✚','免费恢复 12 生命，最高 36。',['metro'],restStop],
 alley:[2,84,'暗巷来电','?','触发随机事件，可能获得新卡或信用点。',['metro'],eventStop],
 metro:[3,50,'地下车站','⚔','双生镜 · 每三回合合击。胜利获得 45 信用点和五选一。',['bridge','red'],()=>enter(1)],
 bridge:[4,27,'高架桥','⚔','守桥机 · 胜利获得 50 信用点和五选一。可去商店或事件。',['towerShop','towerEvent'],()=>enter(2)],
 red:[4,74,'精英禁区','♛','赤冠 · 第二回合起少 1 行动点。胜利获得 95 信用点和五选二。',['towerShop','clinic'],()=>enter(2,true)],
 towerEvent:[5,16,'匿名委托','?','调查最后一条匿名委托，触发随机事件。',['memory'],eventStop],
 towerShop:[5,50,'塔下黑市','₵','最后一次购买单卡、卡包和删牌的机会。',['memory'],shopStop],
 clinic:[5,84,'急救站','✚','免费恢复 12 生命，最高 36。',['memory'],restStop],
 memory:[6,50,'备份室','✦','找回妹妹的记忆。选择修复自身或释放全城记忆。',['boss'],story],
 boss:[7,50,'核心塔','♛','首领 · 白夜。生命降至一半时攻击增加 4，击败它完成本周目。',[],()=>enter(3)]
}
function eventStop(){randomEvent('收到一段失真的录音。')}
function shopStop(){openShop('欢迎光临')}
function restStop(){const before=hp;heal(12);openMap('休整结束 · 恢复 '+(hp-before)+' 生命')}
function routes(){return trail.length?stops[trail.at(-1)][5]:['roof']}
function openMap(note){
 if($('modal').open)closeBox()
 phase='map';mapNotice=note;selected=null
 $('preview').replaceChildren()
 const box=$('cityMap')
 box.oncancel=e=>e.preventDefault()
 box.innerHTML='<div class="mapTop"><div><small>GODSEND　/　SECTOR 09</small><h1>雨城行进图</h1></div><div id="mapStats"></div><button onclick="pauseGame()">菜单　Esc</button></div><nav></nav><section id="mapPage"></section>'
 box.showModal();mapTab('path')
}
function mapTab(tab){
 currentTab=tab;queueMicrotask(checkpoint)
 const box=$('cityMap'),page=$('mapPage')
 $('mapStats').textContent=hero().name+' · '+hero().job+'　 周目 '+(cycle+1)+'　　生命 '+hp+' / 36　　₵ '+credits
 box.querySelector('nav').replaceChildren(...[['path','行进路线'],['cards','卡牌配置　'+deck.length+' / '+(deck.length+reserve.length)],['skills','被动技能　'+loadout.length+' / 2']].map(([key,label])=>action(label,()=>mapTab(key),false,key===tab?'active':'')))
 page.replaceChildren()
 if(tab==='path')drawRoute()
 if(tab==='cards')manageCards()
 if(tab==='skills')manageSkills()
 box.scrollTop=0
}
function drawRoute(){
 queueMicrotask(checkpoint)
 const current=trail.at(-1),available=routes()
 $('mapPage').innerHTML='<div class="mapInfo"><span id="notice"></span><span>✓ 已走过　 ● 当前位置　 <b>◇ 可前往</b></span></div><div id="graph"><svg viewBox="0 0 1000 400" preserveAspectRatio="none"></svg></div><div id="travel"></div>'
 $('notice').textContent=mapNotice
 const graph=$('graph'),svg=graph.firstChild
 const x=n=>6.25+n[0]*12.5
 for(const [id,node] of Object.entries(stops)){
  const [,y,name,glyph,desc,links]=node
  for(const target of links){
   const dest=stops[target],path=document.createElementNS('http://www.w3.org/2000/svg','path')
   const a=x(node)*10,b=x(dest)*10,m=(a+b)/2
   path.setAttribute('d','M '+a+' '+y*4+' C '+m+' '+y*4+' '+m+' '+dest[1]*4+' '+b+' '+dest[1]*4)
   path.setAttribute('class',id===current?'next':trail.includes(id)&&trail.includes(target)?'walked':'')
   svg.append(path)
  }
  const reachable=available.includes(id),here=current===id,passed=trail.includes(id)
  const b=action('',()=>{if(reachable){selected=id;drawRoute()}},!reachable,'stop '+(here?'here':passed?'passed':reachable?'next':'')+(id===selected?' chosen':''))
  b.dataset.stop=id;b.style.left=x(node)+'%';b.style.top=y+'%';b.title=desc
  const badge=id==='boss'?6:['⚔','₵','✚','?','♛','✦'].indexOf(glyph)
  b.innerHTML='<i><img src="pixel/node'+badge+'.png" alt=""></i><span>'+(passed&&!here?'✓ ':'')+name+'</span>'
  graph.append(b)
 }
 const text=document.createElement('div')
 text.innerHTML=selected?'<b>'+stops[selected][2]+'</b><p>'+stops[selected][4]+'</p>':'<b>选择下一站</b><p>点击亮起的节点查看详情，出发后无法折返。</p>'
 const list=document.createElement('div')
 list.append(action(loadout.length?loadout.map(i=>talents[i][0]).join(' · '):'配置被动技能',()=>mapTab('skills')))
 list.append(action('出发　▸',travel,!selected,'primary'))
 $('travel').append(text,list)
}
function travel(){
 if(phase!=='map'||!routes().includes(selected))return
 const id=selected;trail.push(id);$('cityMap').close();phase='travel';stops[id][6]()
}
function configHead(msg){
 const line=document.createElement('div');line.className='mapInfo'
 const span=document.createElement('span');span.textContent=msg
 line.append(span,action('完成 · 返回路线',()=>mapTab('path'),false,'primary'))
 $('mapPage').append(line)
}
function manageCards(){
 configHead('点击卡牌调入或调出一张，立即生效。出战需至少 5 张，且保留一张可直接造成伤害的牌。')
 const columns=document.createElement('div');columns.className='columns'
 for(const [title,from,to] of [['出战牌组',deck,reserve],['备用区',reserve,deck]]){
  const panel=document.createElement('div')
  panel.innerHTML='<h3>'+title+'　'+from.length+' 张</h3>'
  if(!from.length)panel.insertAdjacentHTML('beforeend','<p>调出的卡牌保留在这里，随时可以放回。</p>')
  for(const id of new Set(from.slice().sort((a,b)=>cards[a][1]-cards[b][1]))){
   const [name,type,cost,desc]=cards[id]
   const b=action('',()=>{
    if(from===deck&&!canBench(id))return
    const offsets=[...columns.children].map(el=>el.scrollTop)
    to.push(from.splice(from.indexOf(id),1)[0]);mapTab('cards')
    document.querySelectorAll('.columns>div').forEach((el,i)=>el.scrollTop=offsets[i])
   },from===deck&&!canBench(id),'deckRow')
   b.dataset.card=id;b.style.setProperty("--tier",tierColors[grade[id]])
   b.innerHTML='<div class="illustration"></div><div><b>'+name+' ×'+from.filter(n=>n===id).length+'</b>　'+rarity(id)+'　'+types[type]+' · '+cost+' 费<p>'+desc+'</p></div><strong>'+(from===deck?'→':'←')+'</strong>'
   illustrate(b.firstChild,id);panel.append(b)
  }
  columns.append(panel)
 }
 $('mapPage').append(columns)
}
function manageSkills(){
 configHead('选择最多 2 项被动技能，点击已装备技能即可卸下。无需抽取，下一场战斗自动生效。')
 const grid=document.createElement('div');grid.className='skillsGrid'
 talents.forEach(([name,desc,id],i)=>{
  const on=equipped(i)
  const b=action('',()=>{
   if(on)loadout.splice(loadout.indexOf(i),1)
   else if(loadout.length<2)loadout.push(i)
   mapTab('skills')
  },!on&&loadout.length===2,on?'equipped':'')
  b.dataset.skill=i;b.innerHTML='<div class="illustration"></div><h3>'+name+'</h3><p>'+desc+'</p><small>'+(on?'✓ 已装备':'＋ 装备')+'</small>'
  illustrate(b.firstChild,id);grid.append(b)
 })
 $('mapPage').append(grid)
}
