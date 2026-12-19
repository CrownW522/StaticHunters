// Offline, isolated browser. Run from the project root after build.ps1.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  for(const heroIndex of [0,1]){
   const p=await browser.newPage({offline:true,viewport:heroIndex?{width:960,height:620}:{width:1440,height:900}})
   p.setDefaultTimeout(5000)
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   const ev=f=>p.evaluate(f),click=q=>p.locator(q).first().click()
   const shot=async name=>{if(process.env.TRAINING_SHOTS)await p.screenshot({path:'build/training'+heroIndex+name+'.png'})}
   const resume=async()=>{
    const before=await ev(()=>snapshot())
    await p.reload();await click('#resume')
    assert.deepEqual(await ev(()=>snapshot()),before)
   }
   const route=async id=>{await click('[data-stop="'+id+'"]');await click('#travel .primary')}
   const check=async step=>{
    const keys=['path','cards','crew','skills','bench','grow'].slice(0,[2,3,4,5,5,6][step])
    assert.deepEqual(await ev(()=>[...document.querySelectorAll('#cityMap [data-tab]')].map(n=>n.dataset.tab).sort()),keys.sort())
    assert.equal(await ev(()=>training.level),step)
    await shot('route'+step)
    assert(await ev(()=>$('travel').getBoundingClientRect().bottom<=innerHeight+1),'bottom of route '+step)
    assert(await ev(()=>$('guideBar')&&$('cityMap').querySelector('nav').scrollWidth<=$('cityMap').querySelector('nav').clientWidth+2),'nav '+step)
   }
   const win=async()=>{
    await ev(()=>{armor=0;hull=1;hand=[0];ap=3;render('');play(0)})
    await click('#decode')
    await click('#actions #reroll + button')
   }
   await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
   await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
   await ev(()=>{prefs.volume=prefs.music=0;prefs.reduced=true;applyPrefs()})
   await click('#newGame');await click('.identity[data-hero="'+heroIndex+'"]')
   await shot('select')
   assert(await ev(()=>$('confirmHero').getBoundingClientRect().bottom<=innerHeight))
   await click('#confirmHero');await click('#skipScene')
   assert.equal(await ev(()=>heroId),heroIndex)
   assert(await ev(()=>!kit.parts&&!kit.claims&&!squad.length&&!Object.keys(crew).length))
   for(let i=0;i<3;i++){
    await click('#decode');await click('#reroll')
    assert(await ev(()=>pendingPack().ids.every(n=>!isCrew(n)&&n!==28)))
    await click('#collect')
   }
   await check(0)
   await ev(()=>{for(const id of ['skills','crew','bench','grow'])mapTab(id)})
   assert.equal(await ev(()=>currentTab),'path')
   await click('.lessonGo');await click('.mapInfo .primary')
   await click('.reviewLesson')
   assert.equal(await p.locator('.fieldGuide button:not(.primary)').count(),1)
   await p.keyboard.press('Escape')
   await route('roof')
   await shot('battle')
   assert(await ev(()=>armor===40&&hand[[...$('hand').children].findIndex(b=>b.classList.contains('signalTarget'))]===hero().combo[0]))
   await click('#hand .signalTarget')
   assert(await ev(()=>hand[[...$('hand').children].findIndex(b=>b.classList.contains('signalTarget'))]===hero().combo[1]))
   await click('#hand .signalTarget')
   await resume()
   for(let i=0;i<70&&await ev(()=>phase==='play');i++)await ev(()=>{
    if(!skillUsed){useSkill();return}
    const index=[1,2,4,0,6,26,24,12,14,5].map(n=>hand.indexOf(n)).find(i=>i>=0&&cards[hand[i]][2]<=ap)
    if(index===undefined)endTurn();else play(index)
   })
   assert.equal(await ev(()=>phase),'reward')
   assert(await ev(()=>!$('modal').textContent.includes('零件')&&!squad.length))
   await resume();await click('#decode');await click('#actions #reroll + button')
   await check(1);await resume()
   assert.deepEqual(await ev(()=>squad),[heroIndex?8:3])
   await click('.lessonGo');await shot('crew');await click('.mapInfo .primary')
   if(heroIndex){await route('bazaar');await click('#actions .primary')}
   else{await route('radio');await click('#actions button:last-child')}
   await check(2);await click('.lessonGo');await click('[data-skill="0"]');await click('.mapInfo .primary')
   assert(await ev(()=>equipped(0)&&!kit.parts))
   // A retry keeps the unlocked UI but starts with fresh run resources.
   const beforeRetry=await ev(()=>readSlot(1))
   await ev(()=>newGame(1));await click('.identity[data-hero="'+heroIndex+'"]');await click('#confirmHero')
   assert(await ev(()=>training.level===2&&squad.length===1&&!kit.parts&&!kit.claims&&!loadout.length))
   await p.evaluate(save=>{localStorage.setItem(slotKey(1),JSON.stringify(save));resumeSlot(1)},beforeRetry)
   await route('rest');await resume();await click('#actions button:last-child')
   await check(3);await click('.lessonDismiss');await resume()
   assert(await ev(()=>!$('guideBar')&&kit.parts===3))
   await click('.reviewLesson');await p.locator('.fieldGuide button').nth(3).click()
   await click('.mapInfo .primary');await click('[data-tab=bench]')
   assert(await ev(()=>kit.parts===3&&!kit.claims&&$('benchTabs').children.length===1))
   await shot('parts')
   await click('[data-mod="punch"]');await resume()
   assert(await ev(()=>kit.parts===2&&kit.mods[0]==='punch'))
   await click('.mapInfo .primary');await route('metro')
   assert(await ev(()=>shield===2))
   await win()
   await check(4);await resume()
   assert(await ev(()=>kit.claims===1&&kit.parts===3))
   await click('.lessonGo');await click('.relicCard:enabled');await click('.mapInfo .primary')
   await route(heroIndex?'red':'bridge');await win()
   await check(5);await click('.reviewLesson')
   assert.equal(await p.locator('.fieldGuide button:not(.primary)').count(),6)
   await shot('field')
   assert(await ev(()=>$('systemBox').scrollHeight<=$('systemBox').clientHeight+1),'field guide fits')
   await click('.fieldGuide button')
   assert.equal(await ev(()=>currentTab),'cards')
   await click('.mapInfo .primary');await click('.lessonGo')
   assert.equal(await ev(()=>growth().cores),heroIndex?4:3)
   await click('[data-implant="0"]');await resume()
   assert.equal(await ev(()=>vitality()),50)
   await ev(()=>newGame(1));await click('.identity[data-hero="'+heroIndex+'"]');await click('#confirmHero')
   assert.equal(await ev(()=>heroId),heroIndex)
   assert(await ev(()=>vitality()===50&&training.level===5&&kit.parts===1&&squad.length===1))
   await ev(()=>{newGame(2);$('confirmHero').click()})
   assert(await ev(()=>!training.level&&!kit.parts&&!squad.length))
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS guided route, rewards and save isolation for hero',heroIndex)
  }
 }finally{await browser.close()}
})()
