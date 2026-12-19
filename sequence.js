// Face anchors in the transparent sheets let the group scale without stretching anyone.
// Cards identify support characters. Position and depth are only for the rooftop.
const rooftopCast=[
 // ID, asset, face X (% of scene), standing height, floor Y, face X (% of PNG)
 [3,   'crow',  42.5,47,  74, 64],
 [18,  'mio',   38.65,42,  78, 56],
 [19,  'yue',   83.4,53,  74, 56],
 [21,  'en',    94.4,45,  76, 50],
 [null,'zero',  58.7,70,  91, 54],
 [23,  'ran',   70.3,70,  90, 67],
 [8,   'aoi',   50.1,51,  74, 49],
 [22,  'su',    78,  43,  78, 44],
 [20,  'ritsu', 89,  44,  80, 46]
]
function titleCast(){
 return '<div class="rooftopCast">'+rooftopCast.map(([id,key,x,height,ground,anchor])=>{
  const name=id===null?heroes[0].name:cards[id][0]
  return `<div class="hunter" data-key="${key}" data-name="${name}" style="--x:${x}%;--scale:${height};--floor:${ground}%;--anchor:${anchor}%;z-index:${ground}">
    <img src="pixel/portraits/${key}.png" alt="${name}" draggable="false">
    <i aria-hidden="true"></i><span>${name}</span>
   </div>`
 }).join('')+'</div>'
}
// The two gold lines are cut directly from the same foil artwork as the pack.
function titleMark(){
 return `<h1 aria-label="Static Hunters · 信标猎手"><svg aria-hidden="true" viewBox="84 85 846 400">
 <defs>
  <clipPath id="packType">
   <path d="M191 211L211 165H217L209 151L224 114L249 97H806L831 133L812 149L825 156L814 187L790 209H413V210Z"/>
   <path d="M91 334L149 206L898 204L907 252L896 258L910 266L923 319L893 349L635 337L523 331L203 348L94 349Z"/>
  </clipPath>
  <linearGradient id="ice" x2="0" y2="1">
   <stop stop-color="#2686ec"/><stop offset=".12" stop-color="#86fcff"/><stop offset=".39" stop-color="#fff"/>
   <stop offset=".49" stop-color="#cefaff"/><stop offset=".5" stop-color="#1973ce"/><stop offset=".8" stop-color="#33ecff"/><stop offset="1" stop-color="#dfffff"/>
  </linearGradient>
  <g id="hunterType" fill-rule="evenodd">
   <path d="M22 1H40L31 22V98H14V47L2 58V34L13 23ZM55 1H76L80 13H99V26H36V13H59ZM41 31H94V42H41ZM41 47H94V58H41ZM39 63H96V98H39ZM55 75V86H80V75Z"/>
   <path transform="translate(115)" d="M17 1H34V19H47V34H34V38L47 50V71L34 58V98H17V65L3 83V58L17 34H3V19H17ZM52 6H97V21H52ZM47 32H100V47H82V89L73 98H54L51 83H65V47H47ZM48 52H61L54 80H40ZM85 52H98L103 86H90Z"/>
   <path transform="translate(232)" d="M2 14L12 5L22 16L32 1L42 11L30 27L37 43V88L27 98H6L4 83H20V62L3 78V56L19 39L17 37L2 46V29L10 25ZM48 1H62V12H76V1H91V12H99V25H91V34H101V46H37V34H48V25H40V12H48ZM62 25V34H76V25ZM42 51H96V98H42ZM57 62V69H81V62ZM57 79V87H81V79Z"/>
   <path transform="translate(351)" d="M9 9L85 1L95 15L60 20V32H94V47H60V57H100V72H60V89L51 98H24L20 82H42V72H1V57H42V47H7V32H42V22L14 24Z"/>
  </g>
  <path id="pinion" d="M105 392H252L239 407H145L105 392ZM159 415H232L221 427H191ZM202 436H219L211 446ZM262 392H275L245 430H232Z"/>
 </defs>
 <image href="pixel/sequence/packet.png" width="1024" height="1536" clip-path="url(#packType)"/>
 <g transform="translate(294 360) skewX(-10)">
  <use href="#hunterType" y="9" fill="#144b95" stroke="#07071e" stroke-width="11" paint-order="stroke"/>
  <use href="#hunterType" y="5" fill="#175fba" stroke="#1477d3" stroke-width="3"/>
  <use href="#hunterType" fill="url(#ice)" stroke="#b4ffff" stroke-width="1.7" stroke-linejoin="bevel"/>
 </g>
 <g fill="url(#ice)"><use href="#pinion"/><use href="#pinion" transform="translate(1014 0) scale(-1 1)"/></g>
 </svg></h1>`
}
function titleMarkup(){
 return `<div class="titleScene" aria-hidden="true">${titleCast()}<canvas id="evening" width="960" height="540"></canvas></div>
 <div class="titleBody">
  ${titleMark()}
  <div id="titleActions"></div>
  <p id="lastRun"></p>
 </div>
 <div class="titleStrip">
  <div class="titleKeys"><kbd>↑ ↓ ← →</kbd> 选择 <kbd>ENTER</kbd> 确认 <kbd>F11</kbd> 全屏</div>
  <div id="titleTools"></div>
 </div>`
}
function titleSequence(area){
 const tools=$('titleTools'),buttons=[...area.children,...tools.children]
 const glyph=path=>'<svg viewBox="0 0 24 24" fill="currentColor"><path d="'+path+'"/></svg>'
 const navIcons={
  卡牌收藏:icons.card,积分榜:glyph('M6 3H18V5H22V12H20V14H16V16H13V19H18V21H6V19H11V16H8V14H4V12H2V5H6ZM6 7H4V12H6ZM18 7V12H20V7Z'),
  重新潜入:icons['arrow-right'],继续游戏:icons['arrow-right'],开始新游戏:icons.zap,
  存档管理:glyph('M3 3H19V5H21V21H3ZM7 3V9H16V3H14V7H12V3ZM7 13V19H17V13Z'),
  游戏设置:icons['settings-cog'],操作指南:glyph('M2 4H11V6H13V4H22V19H14V21H10V19H2ZM4 6V17H10V6ZM14 6V17H20V6Z'),
  退出游戏:glyph('M11 2H13V12H11ZM5 5H8V7H5V10H3V16H5V19H8V21H16V19H19V16H21V10H19V7H16V5H19V7H21V10H23V16H21V19H19V21H16V23H8V21H5V19H3V16H1V10H3V7H5Z')
 }
 buttons.forEach(btn=>{
  const icon=navIcons[btn.textContent]
  if(icon)btn.insertAdjacentHTML('afterbegin',icon.trim())
  if(btn.parentElement===area)btn.insertAdjacentHTML('afterbegin','<i class="housing" aria-hidden="true"><i></i></i>')
  btn.addEventListener('focus',()=>{if(phase==='home')chime(528,.055)})
 })
 const main=[...area.children],rows=main.slice(0,-4).map(btn=>[btn])
 rows.push(main.slice(-4,-2),main.slice(-2),[...tools.children])
 function navigate(e){
  const row=rows.findIndex(r=>r.includes(e.target))
  if(row<0||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  const col=rows[row].indexOf(e.target),back=e.key==='ArrowUp'||e.key==='ArrowLeft'
  const next=rows[(row+(back?-1:1)+rows.length)%rows.length]
  const side=e.key==='ArrowLeft'||e.key==='ArrowRight'
  const target=e.key==='Home'?buttons[0]:e.key==='End'?buttons.at(-1):
   side&&rows[row].length===2?rows[row][1-col]:next[col]||next[0]
  target.focus()
 }
 area.onkeydown=tools.onkeydown=navigate
 const canvas=$('evening'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 if(effects.reduced())return
 function glint(x,y,c,a,r){
  const grad=ctx.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(1,c+'00')
  ctx.globalAlpha=a;ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 let last=-99
 const x=w*.398,y=h*.101
 function draw(time){
  if(!canvas.isConnected||!systemBox.open)return
  requestAnimationFrame(draw)
  if(time-last<40)return
  last=time;ctx.clearRect(0,0,w,h)
  if(effects.reduced())return
  const t=time/1000
  ctx.globalCompositeOperation='lighter'
  // Coordinates on the 960 × 540 layer match the spire and its halo.
  const pulse=(t%4)/4
  glint(x,y,'#ff972f',.28+.45*Math.exp(-pulse*10),48)
  ctx.globalAlpha=.55*(1-pulse)**2
  ctx.beginPath();ctx.ellipse(x,h*.21,71+pulse*80,14+pulse*12,0,0,Math.PI*2)
  ctx.strokeStyle='#ffd284';ctx.stroke()
  for(let i=0;i<24;i++){
   const dx=260+(i*139%160),dy=223+(i*97%175)
   glint(dx,dy,i%2?'#ff9950':'#93e8ff',.25+.24*Math.sin(1.35*t+i),5)
  }
  if(prefs.rain){
   ctx.strokeStyle='#b0cefe'
   for(let i=0;i<175;i++){
    const sy=(i*231+t*(93+i%4*34))%(h+12),sx=(w+i*87-sy*.22)%w
    ctx.globalAlpha=.055+.045*(i%3)
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-1.6,sy+5+i%5);ctx.stroke()
   }
  }
  for(let i=0;i<38;i++){
   const dx=w-(i*91+t*(7+i%6*4))%w,dy=h-(i*51+t*(8+i%5)+10*Math.sin(t+i))%h
   if(dx<335)continue
   ctx.globalAlpha=.44+.35*Math.sin(i+2*t)
   ctx.fillStyle=i%3?'#ffc278':'#74f8ff';ctx.fillRect(dx|0,dy|0,1+i%2,1+i%2)
  }
 }
 requestAnimationFrame(draw)
}
