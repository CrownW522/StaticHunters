// Run after build.ps1. An isolated browser does not modify the player's profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  const ev=f=>p.evaluate(f)
  const snap=async n=>{if(process.env.BENCH_SHOTS)await p.screenshot({path:'build/'+n+'.png'})}
  p.setDefaultTimeout(5000)
  await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
  await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
  await ev(()=>{prefs.music=prefs.volume=0;prefs.reduced=true;applyPrefs()})
  await p.click('#newGame');
  await p.selectOption('#startSchool select','0')
  await p.click('#confirmHero');await p.click('#skipScene')
  for(let i=0;i<3;i++){await p.click('#decode');await p.click('#collect')}
  await p.click('#cityMap nav .unclaimed')
  const choices=await ev(()=>kit.offers)
  assert.equal(new Set(choices).size,3)
  assert(choices.includes(1))
  await p.reload();await p.click('#resume')
  assert.deepEqual(await ev(()=>kit.offers),choices)
  await snap('relic_pick')
  await p.click('[data-relic="1"]')
  assert(await ev(()=>owns(1)&&kit.claims===0))
  await p.click('#benchTabs button:nth-child(2)')
  await p.click('[data-plan="0"]')
  await snap('card_upgrade')
  await p.click('[data-mod="toxin"]')
  await p.reload();await p.click('#resume')
  assert(await ev(()=>kit.mods[0]==='toxin'&&kit.parts===0&&owns(1)))
  assert.equal(await p.locator('#forks button:disabled').count(),2)
  await ev(()=>{kit.parts=3;chooseFork(0,'punch');kit.owned=[1,3,8];kit.section='relics';kit.offers=[0,5,7];kit.claims=1;mapTab('bench')})
  assert(await ev(()=>kit.parts===3&&kit.mods[0]==='toxin'))
  await snap('relic_rack')
  for(const [width,height] of [[960,620],[1280,720],[1440,900],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(const section of ['relics','mods']){
    const sizes=await p.evaluate(section=>{
     kit.section=section;mapTab('bench')
     const box=$('cityMap')
     return [box.scrollWidth-box.clientWidth,box.scrollHeight-box.clientHeight,...[...box.querySelectorAll('#forks button,.relicCard,#cityMap nav')].map(e=>e.scrollWidth-e.clientWidth)]
    },section)
    if(width===960)await snap('small_'+section)
    assert(sizes.every(n=>n<4),width+' '+section+' '+sizes)
   }
  }
  await p.setViewportSize({width:1440,height:900})
  await ev(()=>{mapTab('path');selected='roof';drawRoute()})
  await snap('bench_map')
  await p.click('#travel .primary')
  await ev(()=>{hand=[0,1,24,30,2];render('')})
  assert(await ev(()=>forecast(0).includes('腐蚀 0 → 5')))
  await snap('bench_fight')
  await ev(()=>{play(0);checkpoint()})
  await p.reload();await p.click('#resume')
  assert(await ev(()=>flow.acid===5&&kit.mods[0]==='toxin'))
  const forksTested=await ev(()=>{
   let tested=0
   const check=(flag,msg)=>{if(!flag)throw new Error(msg)}
   for(const n of pool.filter(n=>!isCrew(n))){
    check(forks[n].length===2,'no fork '+n)
    for(const key of forks[n]){
     kit=newKit();kit.mods[n]=key;enter(0);hp=15;armor=0;marked=true;hull=max=600
     flow.bank=12;flow.acid=8;flow.charge=4
     squad=[];ap=6;hand=[n];discard=[]
     const before=JSON.stringify(snapshot()),out=cardOutcome(n)
     forecast(n);check(before===JSON.stringify(snapshot()),'preview mutation')
     play(0)
     check(600-hull===out.damage&&out.block===shield&&ap===6-cards[n][2]+out.points&&hp===15+out.heal,'incorrect forecast '+n+'/'+key)
     const valid={
      punch:out.strikes[0]?.base>=10,rapid:out.strikes.length>=2,wall:shield>=5,
      toxin:flow.acid>=11,cell:flow.charge===6,tag:marked,heal:hp===24,spark:out.points>0,sting:flow.spikes>=7,
      carry:flow.carry,echo:flow.acid===4,charge:flow.charge===2,coil:flow.bank===7,double:power===5,
      coat:coat===8,burst:out.strikes[0]?.base>=4,nest:flow.nest===2,reserve:discard.includes(n),siphon:shield===6
     }
     check(valid[key],'bad upgrade '+n+'/'+key);tested++
    }
   }
   return tested
  })
  assert.equal(forksTested,68)
  await ev(()=>{
   const check=(ok,msg)=>{if(!ok)throw new Error(msg)}
   kit=newKit();kit.owned=[0,1,2,3,4,5,6,7,8];hp=12;enter(0);squad=[]
   check(shield===5&&flow.charge===2,'opening')
   marked=true;hits=4;armor=2;hand=[0,5];ap=3
   const hit=cardOutcome(0)
   check(hit.strikes[0].wheel&&hit.block===7,'fifth + mark')
   play(0);check(hp===15,'repair')
   round=2 // Round one would be fully cancelled by the armor break.
   retain(0);endTurn();check(ap===4&&shield===9,'retention + frost')
   chain=[1,3];hand=[2,2];play(0);check(ap===4,'resonance')
   chain=[1,3];play(0);check(ap===3,'resonance cooldown')
   kit=newKit()
   for(let c=1;c<=2;c++){
    setChapter(c)
    for(let stage=0;stage<5;stage++){
     hp=36;enter(Math.min(stage,3),stage===4)
     round=c===1&&stage===1?3:2;shield=0;marked=false;ap=2
     const before=intent(),rule=enemyRule()
     check(rule.active&&!rule.met,'initial '+c+'/'+stage)
     ap=0;marked=true;chain=[1,3];hits=4;shield=40;flow.kept=0
     check(enemyRule().met,'response '+c+'/'+stage)
     if(rule.extra||rule.kind==='mirror')check(intent()<before,'damage '+c+'/'+stage)
     if(stage===4){endTurn();check(ap===3,'recovered AP')}
    }
   }
   setChapter(1);enter(2);round=2;armor=10;endTurn();check(armor===22,'repair guard')
   setChapter(2);hp=36;enter(1);round=2;hull=max-20;endTurn();check(hull===max-10,'leech')
   enter(3);hp=16;round=3;shield=40;hits=3;endTurn();check(hp===19,'surge')
   enter(2,true);hull=1;armor=0;hand=[0];play(0)
   check(kit.parts===3&&kit.claims===1,'elite drops')
   const choices=kit.offers.join();checkpoint()
   check(readSlot(slot).kit.offers.join()===choices,'saving drops')
   closeBox();openMap('');mapTab('bench')
   for(let j=0;j<10;j++){earnRelic();chooseRelic(kit.offers[0])}
   check(new Set(kit.owned).size===9&&!kit.offers.length&&!kit.claims,'duplicate relics')
   start(0);check(!kit.owned.length&&!Object.keys(kit.mods).length&&kit.parts===1,'new run')
  })
  assert.deepEqual(errors,[])
  console.log('PASS 68 branches, 9 relics, 10 encounters, load/save, rewards and four resolutions')
 }finally{await b.close()}
})()
