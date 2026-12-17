const heroes=[
 {name:'零号',job:'信号骇客',style:'标记爆发',skill:'幽灵入侵',effect:'造成 6 伤害并施加标记。',deck:[0,0,0,1,1,2,2,3,4,5],combo:[1,0],hint:'用幽灵入侵或追踪信标标记敌人，再用脉冲引爆。'},
 {name:'葵',job:'机甲工程师',style:'护盾反击',skill:'应急超载',effect:'获得 10 护盾和 1 行动点。',deck:[0,0,2,2,2,3,4,5,6,6],combo:[2,6],hint:'用应急超载叠加护盾，再打出反射回路。'}
]
let heroId=0,skillUsed=false,starterCount=0
const hero=()=>heroes[heroId]
const tiers=['普通','稀有','史诗','传说']
const tierColors=['#c3d2dd','#7ae4e7','#dc96ff','#ffd36d']
const grade=[0,0,0,1,1,0,1,3,2,2,1,3]
const groups=tiers.map((_,i)=>grade.flatMap((g,n)=>g===i?[n]:[]))
function rollCard(premium=false){
 const x=Math.random()*100
 const t=premium?(x<35?0:x<72?1:x<92?2:3):(x<60?0:x<86?1:x<97?2:3)
 return groups[t][Math.floor(Math.random()*groups[t].length)]
}
function fiveCards(premium=false){
 return Array.from({length:5},()=>rollCard(premium)).sort((a,b)=>grade[a]-grade[b])
}
function rarity(n){
 return '<span class="rarity" style="color:'+tierColors[grade[n]]+'">'+tiers[grade[n]]+'</span>'
}
function chooseHero(i){
 clearScreens();phase='select';slot=0;menuBack=home
 systemBox.className='heroSelect'
 systemBox.innerHTML='<small>GODSEND　 /　 01　身份接入</small><h2>选择潜入者</h2><p>每位角色携带 10 张固定卡牌。确认后开启 3 包补给，每包 5 张。</p><div id="roster"></div><div id="heroActions"></div>'
 let pick=0
 const confirm=action('',()=>{clearScreens();slot=i;lastData='';start(pick);checkpoint(true)},false,'primary')
 confirm.id='confirmHero'
 function select(index){
  pick=index;confirm.textContent='选择'+heroes[index].name+'　·　开包 ▸'
  ;[...$('roster').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===pick))
 }
 heroes.forEach((h,k)=>{
  const b=action('',()=>select(k),false,'identity')
  b.dataset.hero=k
  const list=[...new Set(h.deck)].map(n=>cards[n][0]+' ×'+h.deck.filter(v=>v===n).length)
  b.innerHTML='<div class="portrait"><i class="sprite"></i><small>0'+(k+1)+'　/　'+h.style+'</small></div><div class="bio"><h3>'+h.name+'　<em>'+h.job+'</em></h3><b>'+h.skill+'　·　Q</b><p>'+h.effect+'每场限用一次，不耗行动点。</p><div class="kit">'+list.map(s=>'<span>'+s+'</span>').join('')+'</div></div>'
  $('roster').append(b)
 })
 $('heroActions').append(action('返回主菜单',home),confirm)
 select(0);systemBox.showModal()
}
function starterPack(){
 draft('启程补给　'+(starterCount+1)+' / 3','全部收入备用区',fiveCards(),5,collectStarter,0,pool,null,'starter')
}
function collectStarter(){
 starterCount++
 if(starterCount<3){starterPack();return}
 openMap('15 张补给已入备用区。点击卡牌换装，或直接用初始牌组出战。')
 mapTab('cards')
}
function collectShop(){receipt='5 张卡牌已收入备用区，返回地图后可配置';shop()}
function useSkill(){
 if(phase!=='play'||skillUsed||document.querySelector('dialog[open]'))return
 skillUsed=true
 if(heroId===0){hull=Math.max(0,hull-6);marked=true}
 else{shield+=10;ap++}
 render(hero().skill+'　'+hero().effect)
 effects.fire(12+heroId,heroId?{block:10,points:1}:{damage:6,mark:true,kill:!hull})
 if(!hull)finish()
}
function renderHero(){
 document.body.dataset.hero=heroId
 const b=$('heroSkill')
 b.disabled=skillUsed
 b.title=hero().effect
 b.innerHTML='<i class="illustration"></i><div><b>'+hero().skill+'</b><span>'+(skillUsed?'本场已使用':'[Q] 战斗限一次')+'</span></div>'
 illustrate(b.firstChild,heroId?8:7)
}
