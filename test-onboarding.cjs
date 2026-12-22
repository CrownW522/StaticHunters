const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const ev=f=>p.evaluate(f),click=q=>p.locator(q).first().click(),errors=[]
 p.setDefaultTimeout(3500)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.goto(require('url').pathToFileURL(process.cwd()+(process.env.PHONE?'/build/droid/stage/assets':'/dist')+'/index.html').href)
 const snap=async name=>{await p.waitForTimeout(480);await p.screenshot({path:'build/'+name+'.png'})}
 await ev(()=>{prefs.reduced=true;prefs.auto=false;prefs.music=prefs.volume=0;applyPrefs()})
 await snap('legacyTitle')
 await click('#newGame')
 for(let d=0;d<7;d++){
  console.log('death count',d)
  assert.equal(await ev(()=>document.querySelector('.identity[data-hero="1"]').disabled),d<2)
  assert.equal(await p.locator('#skipTraining').count(),0)
  if(!d)await snap('legacySelect')
  await click('#confirmHero')
  assert.deepEqual(await ev(()=>[training.level,training.deaths,kit.parts,squad.length,hp]),[d,d,+!!(d>=4),+!!(d>=5),d>3?50:46])
  await click('#skipScene')
  for(let i=0;i<3;i++){await click('#decode');await click('#collect')}
  await ev(()=>mapTab('path'))
  assert.deepEqual(await ev(()=>['skills','grow','bench','crew'].map(k=>!!document.querySelector('[data-tab="'+k+'"]'))),[d>=1,d>=3,d>=4,d>=5])
  assert.equal(await ev(()=>kit.claims),+(d>=6))
  if(d===3){
   await ev(()=>mapTab('grow'))
   await click('[data-implant="0"]')
   assert.equal(await ev(()=>vitality()),50)
  }
  if(d<5){
   assert(await ev(()=>Array.from({length:500},()=>rollCard()).every(n=>!isCrew(n)&&n!==28)))
   assert(await ev(()=>{ $('cityMap').close();openShop('');return stock.every(s=>availableCard(s.n))}))
   assert(await ev(()=>{randomEvent('',3);return !$('actions').textContent.includes('招募')}))
   if(d<4)assert(await ev(()=>{restStop();return !$('actions').textContent.includes('零件')}))
  }
  const before=await ev(()=>growth().cores)
  await ev(()=>{ $('cityMap').close();trail=['roof','radio','rest','metro','bridge'];enter(0);armor=0;hull=1;hand=[0];render('');play(0)})
  assert.equal(await ev(()=>growth().cores),before)
  await ev(()=>{closeBox();openMap('');mapTab('path')})
  assert.equal(await ev(()=>training.level),d)
  if(!d)await snap('legacyMap')
  await ev(()=>{$('cityMap').close();enter(2);hp=1;shield=0;tally.wins=4;tally.combo=10;endTurn()})
  await p.waitForSelector('#modal.inheritance')
  assert.equal(await ev(()=>growth().cores),before+4)
  if(!d){
   await snap('legacyDeath')
   await click('#deathActions button');await p.keyboard.press('Escape')
   await p.reload()
   await ev(()=>resumeSlot(1))
   await p.waitForSelector('#modal.inheritance')
   await ev(()=>{prefs.auto=false;prefs.reduced=true;applyPrefs();checkpoint(true)})
  }
  assert.deepEqual(await ev(()=>{const s=readSlot(1);return [s.profiles[0].cores,s.training.deaths,s.phase]}),[before+4,d+1,'lost'])
  if(d===1){
   await p.setViewportSize({width:1024,height:604})
   await snap('legacyAoi')
  }
  assert(await ev(()=>document.querySelector('#deathActions').getBoundingClientRect().bottom<=innerHeight+1))
  await click('#deathActions .primary')
 }
 await click('[data-hero="1"]');await click('#confirmHero')
 assert(await ev(()=>heroId===1&&growth().cores===0&&training.deaths===7))
 await ev(()=>{newGame(2);$('confirmHero').click()})
 assert(await ev(()=>!training.level&&!squad.length&&!growth().cores&&!kit.parts))
 assert.deepEqual(errors,[])
 console.log('PASS unlocks, death payout, reload, character and slot isolation')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
