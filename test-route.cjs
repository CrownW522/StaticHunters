const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true})
  const ev=fn=>p.evaluate(fn),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const snap=async name=>{if(process.env.ROUTE_SHOTS)await p.screenshot({path:'build/'+name+'.png'})}
  await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
  await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
  await ev(()=>{prefs.reduced=true;prefs.volume=prefs.music=0;applyPrefs();newGame(1);$('confirmHero').click()})
  assert(await ev(()=>hp===46&&vitality()===46))
  await ev(()=>{
   closeBox();trail=['roof','radio','rest','metro'];loadout=[0,1];credits=125;tally.total=1675;hp=29;kit.parts=3
   openMap('双生镜已击败，选择前往高架桥或精英禁区。')
  })
  await p.click('[data-stop=red]')
  await ev(()=>document.fonts.ready)
  for(const [width,height] of [[1440,900],[960,620],[1280,720],[1920,1080],[2560,1080]]){
   await p.setViewportSize({width,height})
   await snap('rail'+width)
   assert(await ev(()=>$('travel').getBoundingClientRect().bottom<=innerHeight+1),'route overflow '+width)
   assert(await ev(()=>[...document.querySelectorAll('#mapStats,#mapStats>div,.mapTop')].every(el=>el.scrollWidth<=el.clientWidth+2)),'stats overflow '+width)
  }
  await p.setViewportSize({width:1280,height:720})
  await ev(()=>{heroId=1;hp=10;cycle=1;credits=1024;tally.total=123456;mapTab('path')})
  await snap('railKoi')
  assert(await ev(()=>document.querySelector('.dangerHP [role=meter]').getAttribute('aria-valuenow')==='10'))
  await ev(()=>{cycle=0;hp=41;heroId=0;credits=125;tally.total=1675;travel();endTurn()})
  assert(await ev(()=>round===2&&ap>=3&&charged(2)&&bufferRate()===0&&intent()===14))
  await snap('redDuel')
  await ev(()=>{ap=0;endTurn()})
  assert(await ev(()=>round===3&&ap===2))
  await ev(()=>{hp=3;shield=1;render('')})
  await snap('lastStand')
  assert(await ev(()=>$('end').classList.contains('lethal')))
  const n=await ev(()=>{
   let checks=0
   for(const c of [1,2])for(const s of [0,1,2,3,4])for(const r of [1,2,3,5,7,8])for(const acid of [0,6]){
    hp=vitality();setChapter(c);enter(s===4?2:s,s===4)
    round=r;hits=2;armor=3;flow.dealt=burstGoal()-4;flow.acid=acid;shield=7
    if(stage===3)hull=max/2+1
    render('')
    if(acid&&charged(r)&&!$('pressure').textContent.includes('腐蚀将打断'))throw Error('Missing acid interrupt')
    const shown=+$('moves').dataset.loss,before=hp
    if(!Number.isFinite(shown))throw Error('Missing forecast')
    endTurn()
    const recovered=stage===3&&c===2&&r%3===0&&acid?3:0
    if(hp!==Math.min(vitality(),before-shown+recovered))throw Error([c,s,r,acid,shown,hp])
    checks++
   }
   return checks
  })
  assert.equal(n,120);assert.deepEqual(errors,[])
  console.log('PASS route HUD, both pilots, elite timing and 120 end-turn forecasts')
 }finally{await b.close()}
})()
