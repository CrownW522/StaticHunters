// The library belongs to this installation. The active tally belongs to one run.
const libraryKey='rainoff.library.v1',recordPrefix='rainoff.record.'
const library=new Set()
let tally,savedCards=0
function freshTally(){
 return {id:crypto.randomUUID(),total:0,battle:0,best:0,peak:0,combo:0,wins:0}
}
function indexCards(s){
 const known=[...s.deck,...(s.reserve||[]),...Object.keys(s.crew||{}).map(Number)]
 if(s.pack?.opened)known.push(...s.pack.ids)
 for(const id of known)if(Number.isInteger(id)&&cards[id])library.add(id)
}
function loadLibrary(){
 try{
  for(const id of JSON.parse(localStorage.getItem(libraryKey)||'[]'))if(Number.isInteger(id)&&cards[id])library.add(id)
  for(const {data} of slots())if(data&&!data.broken)indexCards(data)
  if(library.size)localStorage.setItem(libraryKey,JSON.stringify([...library]))
  savedCards=library.size
 }catch{warning('无法读取本机收藏。')}
}
function rememberRun(s){
 indexCards(s)
 if(library.size!==savedCards){
  localStorage.setItem(libraryKey,JSON.stringify([...library]))
  savedCards=library.size
 }
 const t=s.tally
 if(!t.total&&s.phase!=='lost'&&s.phase!=='play')return
 const key=recordPrefix+t.id
 // A reload, checkpoint or NG+ updates the same entry.
 const row={hero:s.heroId,cycle:s.cycle,chapter:s.chapter,lost:s.phase==='lost',clear:(s.phase==='won'||s.phase==='finalTalk')&&s.chapter===2,
  total:t.total,best:t.best,peak:t.peak,combo:t.combo,wins:t.wins}
 const old=JSON.parse(localStorage.getItem(key)||'null')
 if(old&&Object.keys(row).every(k=>row[k]===old[k]))return
 localStorage.setItem(key,JSON.stringify({...row,time:Date.now()}))
}
function records(){
 const entries=[]
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(!key.startsWith(recordPrefix))continue
   try{
    const item=JSON.parse(localStorage.getItem(key))
    if(heroes[item.hero]&&Number.isSafeInteger(item.total))entries.push({...item,id:key.slice(recordPrefix.length)})
   }catch{}
  }
 }catch{warning('无法读取本机积分记录。')}
 return entries.sort((a,b)=>b.total-a.total||b.time-a.time)
}
const pointsLabel=n=>n.toLocaleString('en-US')
function addPoints(points){
 tally.total+=points
 tally.battle+=points
 tally.best=Math.max(tally.best,tally.battle)
}
function scoreStrikes(outcome){
 // Use actual HP removed and absorption, even across a mid-hit armor rebuild.
 let life=outcome.before,gain=0
 for(const row of outcome.strikes){
  const damage=life-row.lifeAfter+row.absorb
  if(damage){
   gain+=damage+(row.hit>1?5:0)+(row.broken?30:0)
   tally.combo=Math.max(tally.combo,row.hit)
  }
  life=row.lifeAfter
 }
 tally.peak=Math.max(tally.peak,gain)
 addPoints(gain)
}
function scoreVictory(){
 tally.wins++
 addPoints(stage===3?500:elite?250:100)
}
function scoreSummary(){
 return '<div class="runResult">本局积分　<b>'+pointsLabel(tally.total)+'</b>　　单场最高　'+pointsLabel(tally.best)+'　　单次最高　'+pointsLabel(tally.peak)+'　　最高连击　'+tally.combo+'</div>'
}

function archive(page='cards'){
 menuBack=home
 systemBox.className='archive'
 systemBox.innerHTML='<div class="archiveHead"><div><small>STATIC HUNTERS　/　ARCHIVE</small><h1></h1></div><nav></nav></div><div class="archiveBody"><section id="shelf"></section><div id="inspect"></div></div>'
 const isBook=page==='cards'
 systemBox.querySelector('h1').textContent=isBook?'卡牌收藏':'积分榜'
 systemBox.querySelector('nav').append(action(isBook?'积分榜':'卡牌收藏',()=>archive(isBook?'scores':'cards')),action('返回主菜单　Esc',home,false,'primary'))
 if(isBook)browseLibrary()
 else leaderboard()
 if(!systemBox.open)systemBox.showModal()
 systemBox.scrollTop=0
}
const catalogNumber=n=>'NO. '+String(n+1).padStart(3,'0')
function browseLibrary(){
 const shelf=$('shelf'),inspect=$('inspect')
 const ordered=pool.slice().sort((a,b)=>Number(library.has(b))-Number(library.has(a))||a-b)
 shelf.innerHTML='<div id="libraryTools"><div></div><select aria-label="收录状态"><option>全部卡牌</option><option>已收录</option><option>未收录</option></select></div><div id="albumGrid"></div>'
 const grid=$('albumGrid'),tools=$('libraryTools'),state=tools.lastChild
 for(const school of schools)state.add(new Option(school.name+'流'))
 let tier=-1
 function detail(id){
  const known=library.has(id)
  const tint=known?tierColors[grade[id]]:'var(--mint)'
  inspect.style.setProperty('--tone',tint)
  inspect.innerHTML='<div class="archiveMeter"><span>收录进度</span><b>'+library.size+' / '+cards.length+'</b></div><div class="archiveProgress"><i style="width:'+100*library.size/cards.length+'%"></i></div><div class="exhibit"></div><div class="notes"></div>'
  const box=inspect.querySelector('.exhibit')
  if(known){
   const preview=card(id,null)
   preview.tabIndex=-1;preview.setAttribute('role','img');preview.setAttribute('aria-label',cards[id][0])
   box.append(preview)
  }else box.innerHTML='<div class="cardSeal"><span>◆</span><img src="pixel/logo.png" alt="Static Hunters"></div>'
  inspect.lastChild.innerHTML='<b>'+(id==null?'卡牌档案':catalogNumber(id)+'　 /　 '+(known?tiers[grade[id]]+' · '+(isCrew(id)?'支援':types[cards[id][1]]):'未收录'))+'</b><p>'+(known?(schools[schoolOf(id)]?.hint||(isCrew(id)?'支援可在地图上阵，重复招募可以升星。':'卡牌已收录，移出当前牌组后仍可在此查看。')):'开包翻出的卡牌和获得的卡牌会自动收录，所有存档共享。')+'</p>'
 }
 function select(b,id){
  grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
  b.setAttribute('aria-pressed','true');detail(id)
 }
 function drawGrid(){
  grid.replaceChildren()
  for(const b of tools.firstChild.children)b.setAttribute('aria-pressed',Number(b.dataset.tier)===tier)
  for(const id of ordered){
   const known=library.has(id)
   if(state.selectedIndex>=3&&schoolOf(id)!==state.selectedIndex-3)continue
   if((tier>=0&&grade[id]!==tier)||(state.selectedIndex===1&&!known)||(state.selectedIndex===2&&known))continue
   const b=action('',()=>select(b,id),false,'albumTile'+(known?'':' sealed'))
   b.dataset.id=id;b.style.setProperty('--tone',tierColors[grade[id]])
   b.innerHTML='<div class="illustration"></div><b>'+(known?cards[id][0]:catalogNumber(id))+'</b><small>'+tiers[grade[id]]+'　'+(known?(isCrew(id)?'支援':types[cards[id][1]]):'未收录')+'</small>'
   if(known)illustrate(b.firstChild,id)
   else b.firstChild.innerHTML='<span>◆</span>'
   grid.append(b)
  }
  grid.scrollTop=0
  if(grid.firstChild)select(grid.firstChild,Number(grid.firstChild.dataset.id))
  else{grid.innerHTML='<p class="noData">该筛选条件下没有卡牌</p>';detail(null)}
 }
 for(const i of [-1,0,1,2,3]){
  const b=action(tiers[i]||'全部',()=>{tier=i;drawGrid()})
  b.dataset.tier=i;b.style.setProperty('--tone',tierColors[i]||'#ffedca');tools.firstChild.append(b)
 }
 state.onchange=drawGrid
 drawGrid()
}
function leaderboard(){
 const shelf=$('shelf'),entries=records(),best=entries[0]
 const active=new Set(slots().map(s=>s.data?.tally?.id))
 shelf.innerHTML='<div id="rankTools"><b>潜入记录　 /　 '+entries.length+' 局</b><select aria-label="记录排序"><option>积分最高</option><option>最近更新</option></select></div><div id="rankTable"><div class="rankRow"><span>排名</span><span>角色 / 进度</span><span>击败</span><span>连击</span><span>单次最高</span><span>单场最高</span><span>本局积分</span></div></div>'
 const table=$('rankTable'),sort=$('rankTools').lastChild
 const rows=entries.map((item,i)=>{
  const row=document.createElement('div');row.className='rankRow'
  const state=item.lost?'战败':item.clear?'通关':active.has(item.id)?'进行中':'已结束'
  const time=new Date(item.time).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
  row.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span></span><span></span><span></span><span></span><span></span><strong></strong>'
  row.children[1].textContent=heroes[item.hero].name+' · '+state
  const note=document.createElement('small')
  note.textContent=time+'　'+(item.cycle+1)+'周目 · '+item.chapter+'章'
  row.children[1].append(note)
  ;[item.wins,item.combo,item.peak||0,item.best,item.total].forEach((n,k)=>row.children[k+2].textContent=pointsLabel(n))
  row.title=new Date(item.time).toLocaleString('zh-CN')
  return {row,time:item.time}
 })
 sort.onchange=()=>{
  const ordered=sort.selectedIndex?rows.slice().sort((a,b)=>b.time-a.time):rows
  table.append(...ordered.map(x=>x.row));table.scrollTop=0
 }
 sort.onchange()
 if(!entries.length)table.insertAdjacentHTML('beforeend','<p class="noData">暂无积分记录。开始战斗，打出你的第一击。</p>')
 $('inspect').innerHTML='<div class="recordTop"><svg viewBox="0 0 24 20" shape-rendering="crispEdges" aria-hidden="true"><path fill="#a76536" d="M5 1h14v2h4v6h-2v2h-4v2h-3v3h3v3H7v-3h3v-3H7v-2H3V9H1V3h4zm14 4v4h2V5zM3 5v4h2V5z" fill-rule="evenodd"/><path fill="#ffd465" d="M5 0h14v2H5zm1 3h12v6h-2v2h-3v4h-2v-4H8V9H6zm2 12h8v2H8z"/><path fill="#fff3c4" d="M7 3h2v5H7zM5 0h9v1H5z"/><path fill="#ed9c46" d="M16 3h2v5h-2zm-4 5h3v2h-3z"/></svg><small>◆　历史最高积分　◆</small><strong>'+pointsLabel(best?.total||0)+'</strong><span>'+(best?heroes[best.hero].name+'　 /　击败 '+best.wins+' 名敌人':'等待首次潜入')+'</span></div><div class="rules"><b>计分规则</b><p>每点有效伤害（含装甲）<i>+1</i></p><p>每回合从第二击起，每击<i>+5</i></p><p>击破装甲<i>+30</i></p><p>击败普通 / 精英 / 首领</p><b>+100　 /　 +250　 /　 +500</b></div><div class="notes">单次得分含支援追击，不含击败奖励和溢出伤害。读档或进入下一周目继续累计。</div>'
}

