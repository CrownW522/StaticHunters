// One lesson per completed site. Persist the highest milestone in this save slot,
// independently of the current route (which resets on a retry or a new chapter).
const lessons=[
 {key:'cards',label:'出战牌组',icon:'card',cta:'查看牌组',
  text:()=> '战斗会自动播放。补给在备用区，到卡牌配置换牌、设定出牌策略。'},
 {key:'crew',label:'角色支援',icon:'user',cta:'查看队员',
  text:()=>heroId?'领航员已自动上阵。先叠盾再攻击可提高伤害，每回合首次触发还会追击。':'鸦已自动上阵。先标记再攻击可提高伤害，每回合首次触发还会追击。'},
 {key:'skills',label:'被动技能',icon:'zap',cta:'装备被动',
  text:()=> '被动不消耗行动点。试试「偏光护甲」，每回合自动获得 2 护盾。'},
 {key:'bench',label:'零件升级',icon:'settings-cog',cta:'升级卡牌',
  text:()=> '前两次升级各耗 1 零件，之后各耗 2 枚。同名牌一起变强，本局不能换分支。'},
 {key:'relics',label:'遗物',icon:'shield',cta:'挑选遗物',
  text:()=> '从三件遗物中免费选一件。选好就生效，跨章节保留，不占手牌。'},
 {key:'grow',label:'永久改造',icon:'heart',cta:'查看改造',
  text:()=> '已积累 '+growth().cores+' 枚晶核。用它提升角色属性，同一存档重新潜入时仍然保留。'}
]
const finalLesson=lessons.length-1
const freeTraining=()=>({level:finalLesson,seen:true,free:true})
let training=freeTraining()
function slotTraining(data){
 return data&&!data.broken?data.training||freeTraining():{level:0,seen:false,free:false}
}
function unlocked(key){
 const index=lessons.findIndex(item=>item.key===key)
 return key==='path'||index>=0&&training.level>=index
}
function advanceTraining(){
 const target=chapter===1&&!cycle?Math.min(trail.length,finalLesson):finalLesson
 while(training.level<target){
  const key=lessons[++training.level].key
  training.seen=false
  if(key==='crew')recruit(heroId?8:3)
  // Initial part + first victory. Nothing is spent or rolled while locked.
  if(key==='bench'){kit.parts+=2;kit.section='mods'}
  if(key==='relics'){earnRelic();kit.section='relics'}
 }
}
function learned(key){
 if(lessons[training.level].key===key)training.seen=true
}
function showLesson(lesson=lessons[training.level]){
 if(lesson.key==='bench'||lesson.key==='relics')kit.section=lesson.key==='bench'?'mods':'relics'
 mapTab(lesson.key==='relics'?'bench':lesson.key)
}
function renderLesson(){
 if(training.seen)return
 const l=lessons[training.level],bar=$('notice').parentElement
 bar.id='guideBar'
 bar.setAttribute('role','region');bar.setAttribute('aria-label','行动指引')
 bar.innerHTML='<div class="signalBadge">'+icons[l.icon]+'</div><div><b>'+(training.level?'新解锁':'首次出发')+'　/　'+l.label+'</b><p></p></div>'
 bar.querySelector('p').textContent=l.text()
 bar.append(action(l.cta+' ▸',()=>showLesson(l),false,'lessonGo'),action('知道了',()=>{
  training.seen=true;mapTab('path')
 },false,'lessonDismiss'))
}
function guideTarget(){
 const lesson=lessons[training.level]
 if(training.seen)return
 const key=lesson.key==='relics'?'bench':lesson.key
 if(currentTab==='path')$('cityMap').querySelector('[data-tab="'+key+'"]')?.classList.add('signalTarget')
 if(currentTab!==key)return
 const selectors={cards:'.columns>div:nth-child(2) .deckRow',crew:'.deployed',skills:'[data-skill="0"]',bench:'#forks button:not(:disabled)',relics:'.relicCard:enabled',grow:'[data-implant="0"]:enabled'}
 const target=$('mapPage').querySelector(selectors[lesson.key])
 if(target)target.classList.add('signalTarget')
}
function firstBattleHint(){
 if(unlocked('crew')||phase!=='play'||!hull)return
 const playable=hand.findIndex(n=>cards[n][2]<=ap)
 if(playable<0){
  $('end').classList.add('signalTarget')
  return '行动点不够了，按空格结束回合，下一回合会补牌。'
 }
 if(round!==1)return
 const [setup,payoff]=hero().combo
 const ready=heroId?shield>0:marked
 const next=ready?payoff:setup
 const i=hand.indexOf(next)
 if(i>=0&&cards[next][2]<=ap&&hand.includes(payoff)){
  $('hand').children[i].classList.add('signalTarget')
  return ready?'打出「'+cards[next][0]+'」'+(heroId?'，护盾越多，反击越强。':'引爆标记，造成两段伤害。'):
   '先打「'+cards[setup][0]+'」'+(heroId?'叠盾':'标记敌人')+'。左上角数字是行动点消耗。'
 }
 if(hand.includes(2)&&shield<intent()&&ap>0)return '敌人将攻击 '+intent()+' 点，试试折光屏障抵挡伤害。'
 if(!skillUsed)return '按 Q 使用职业技能，不消耗行动点，每场战斗限一次。'
}

function fieldGuide(){
 const back=()=>systemBox.close()
 const area=panelMenu('行动指引',back)
 area.className='fieldGuide'
 // Review never advances the route, spends resources or reissues a reward.
 const notes=[
  '左侧出战，右侧备用，同名最多带 2 张。可记忆 5 套牌组，同名副本可合成至五星。至少留下 8 张和一种可循环攻击牌。',
  '最多上阵两名队员，不占手牌。满足卡面条件时伤害提高，每回合首次触发还会追加一次攻击。',
  '最多装备两项。下场战斗自动生效，回地图可以免费更换。',
  '胜利可得零件。前两种牌各耗 1 枚，以后各耗 2 枚。全部同名牌共享分支。',
  '击败精英或首领后可再选一件。遗物自动生效，重新开局清空。',
  '用战斗获得的晶核提升角色属性。同一存档的两位主角分别保留各自的改造。'
 ]
 for(const [index,item] of lessons.entries()){
  if(index>training.level)break
  const row=action('',()=>{back();showLesson(item)})
  row.innerHTML=icons[item.icon]+'<div><b>'+item.label+'</b><p>'+notes[index]+'</p></div><span>▸</span>'
  area.append(row)
 }
 if(training.level<finalLesson){
  const next=document.createElement('p')
  const conditions=['击败雨港天台的巡游眼','完成旧城信号或地下集市','抵达地下车站前的最后一站并完成探索','击败地下车站的双生镜','击败守桥机或精英赤冠']
  next.textContent='下一项　'+conditions[training.level]+'，解锁'+lessons[training.level+1].label+'。'
  area.append(next)
 }
 area.append(action('返回地图',back,false,'primary'))
}
