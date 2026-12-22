const heroes=[
 {name:'零号',job:'信号骇客',style:'标记爆发',skill:'幽灵入侵',effect:'造成 6 伤害并施加标记。',deck:[0,0,24,1,1,2,2,12,4,5],combo:[1,0],hint:'用幽灵入侵或追踪信标标记敌人，再用脉冲引爆。'},
 {name:'葵',job:'机甲工程师',style:'护盾反击',skill:'应急超载',effect:'获得 10 护盾和 1 行动点。',deck:[0,26,2,2,34,14,4,5,6,6],combo:[2,6],hint:'用应急超载叠加护盾，再打出反射回路。'}
]
let heroId=0,skillUsed=false,starterCount=0
const hero=()=>heroes[heroId]
const tiers=['普通','稀有','史诗','传说']
const tierColors=['#c3d2dd','#7ae4e7','#dc96ff','#ffd36d']
const grade=[0,0,0,1,1,0,1,3,2,2,1,3,0,1,0,1,2,3,1,2,2,3,1,2,0,1,0,2,2,3,0,1,2,3,0,1,2,3,0,1,2,3]
const groups=tiers.map((_,i)=>grade.flatMap((g,n)=>g===i?[n]:[]))
function rollCard(premium=false,school=-1){
 const x=Math.random()*100
 const t=premium?(x<35?0:x<72?1:x<92?2:3):(x<60?0:x<86?1:x<97?2:3)
 if(school>=0)return 30+4*school+t
 const candidates=groups[t].filter(availableCard)
 return candidates[Math.floor(Math.random()*candidates.length)]
}
function fiveCards(premium=false,school=-1){
 if(school>=0)return Array.from({length:5},(_,i)=>rollCard(premium,i<2?school:-1))
 return Array.from({length:5},()=>rollCard(premium)).sort((a,b)=>grade[a]-grade[b])
}
function rarity(n){
 return '<span class="rarity" style="color:'+tierColors[grade[n]]+'">'+tiers[grade[n]]+'</span>'
}
function chooseHero(i){
 clearScreens();phase='select';soundtrack.sync();slot=0;menuBack=home
 systemBox.className='heroSelect'
 systemBox.innerHTML='<small>STATIC HUNTERS　 /　 01　身份接入</small><h2>选择潜入者</h2><p></p><div id="roster"></div><div id="heroActions"></div>'
 focusSchool=-1
 const choice=document.createElement('div');choice.id='startSchool'
 const hint=document.createElement('span')
 const defaultHint='自选流派后，每包前两张固定该流派，稀有度仍随机。'
 hint.textContent=defaultHint
 choice.append(selectSchool(-1,'自由补给',k=>{
  focusSchool=k
  hint.textContent=k<0?'每包 5 张，从已开放的卡牌中随机抽取。':'每包前两张定向。'+schools[k].hint
 }),hint)
 const data=readSlot(i),saved=data?.profiles||{},progress=slotTraining(data)
 const next=lessons[progress.level+1]
 systemBox.querySelector('p').textContent='每人携带 10 张牌，开局拆 3 包。'+(next?'下次阵亡解锁「'+next.label+'」。':'全部功能已继承。')
 $('roster').before(choice)
 let pick=0
 const confirm=action('',()=>{clearScreens();slot=i;lastData='';training=progress;delete training.receipt;start(pick);checkpoint(true)},false,'primary')
 confirm.id='confirmHero'
 function select(index){
  pick=index;confirm.textContent='选择'+heroes[index].name+'　·　进入序章 ▸'
  ;[...$('roster').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===pick))
 }
 heroes.forEach((h,k)=>{
  const b=action('',()=>select(k),false,'identity')
  b.dataset.hero=k
  const list=[...new Set(h.deck)].map(n=>cards[n][0]+' ×'+h.deck.filter(v=>v===n).length)
  b.innerHTML=`<div class="portrait"><img class="pilotArt" src="pixel/portraits/${k?'aoi':'zero'}.png" alt="${h.name}"><i class="sprite"></i><small>0`+(k+1)+'　/　'+h.style+(saved[k]&&unlocked('grow',progress)?' · 改造 '+saved[k].levels.reduce((a,b)=>a+b,0)+' 级':'')+'</small></div><div class="bio"><h3>'+h.name+'　<em>'+h.job+'</em></h3><b>'+h.skill+'　·　Q</b><p>'+h.effect+'每场限用一次，不耗行动点。</p><div class="kit">'+list.map(s=>'<span>'+s+'</span>').join('')+'</div></div>'
  if(k===1&&!unlocked('aoi',progress)){
   b.disabled=true
   b.querySelector('.portrait small').textContent='锁定　/　累计阵亡 2 次后加入'
   b.querySelector('.bio h3 em').textContent='机甲工程师　'+progress.deaths+' / 2'
  }
  $('roster').append(b)
 })
 $('heroActions').append(action('返回主菜单',home),confirm)
 select(0);systemBox.showModal()
}
function starterPack(){
 draft('启程补给　'+(starterCount+1)+' / 3',unlocked('crew')?'全部收入备用区':'全部收入备用区，稍后可换进出战牌组',fiveCards(false,focusSchool),5,collectStarter,0,pool,null,'starter',focusSchool)
}
function collectStarter(){
 starterCount++
 if(starterCount<3){starterPack();return}
 if(unlocked('relics'))earnRelic()
 openMap(unlocked('relics')?'补给已收下。工坊可选 1 件遗物，并升级 1 种卡牌。':'补给已收下。点击雨港天台，准备首战。')
 if(!training.deaths||training.level===finalLesson)mapTab('cards')
}
function collectShop(){receipt=unlocked('crew')?'已收下补给，角色已进入支援栏':'补给已放入备用区';shop()}
function useSkill(){
 if(phase!=='play'||skillUsed||document.querySelector('dialog[open]'))return
 skillUsed=true
 const burst=heroId?null:calculateHits(0,6,0,1,false,true)
 contribution('skill',burst||{strikes:[],block:10})
 if(heroId===0){resolveStrikes(burst);marked=true}
 else{shield+=10;ap++}
 render(hero().skill+'　'+(burst?'造成 '+burst.damage+' 伤害并标记':hero().effect))
 effects.fire(42+heroId,heroId?{block:10,points:1}:{...burst,mark:true,kill:!hull})
 if(burst)showChain(burst)
 if(!hull)finish()
}
function renderHero(){
 document.body.dataset.hero=heroId
 const b=$('heroSkill')
 b.disabled=skillUsed
 b.title=hero().effect
 b.innerHTML='<i class="illustration"></i><div><b>'+hero().skill+'</b><span>'+(skillUsed?'本场已使用':'[Q] 战斗限一次')+'</span></div>'
 hunterArt(b.firstChild,heroId?'aoi':'zero')
}
