// Independent Edge profile; no player data.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  p.setDefaultTimeout(4000)
  const ev=fn=>p.evaluate(fn),click=q=>p.locator(q).first().click(),errors=[]
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
  const snap=n=>p.screenshot({path:'build/'+n+'.png'})
  await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
  await ev(()=>{prefs.reduced=true;applyPrefs();newGame(1);$('confirmHero').click()
   closeBox();reserve=[0,0,0,0,0,1,2,4,5,7,7,7,9,16,30,31,32,33];openMap('');mapTab('cards')})
  await snap('memoryDeck')
  assert(await ev(()=>document.querySelector('.columns>div:last-child [data-card="0"]').disabled))
  const memory='#deckTools button:first-child',upgrade='#deckTools button:last-child'
  await click(memory)
  assert.equal(await p.locator('.blueprintMenu input').count(),5)
  for(let i=0;i<5;i++){
   await p.locator('.blueprintMenu input').nth(i).fill('测试 '+(i+1))
   await p.locator('.blueprintMenu section').nth(i).locator('button').first().click()
  }
  await snap('memory')
  assert(await ev(()=>readBlueprints().every((s,i)=>s.name==='测试 '+(i+1))))
  await p.keyboard.press('Escape')
  await click('.columns>div:first-child [data-card="0"]')
  await click('.columns>div:last-child [data-card="7"]')
  await click('#tacticPanel button:nth-of-type(3)')
  const inv=()=>ev(()=>[...deck,...reserve].sort().join())
  const before=await inv()
  await click(memory);await click('.blueprintMenu section .primary')
  assert(await ev(()=>deck.join()===hero().deck.join()&&kit.tactic===0))
  assert.equal(await inv(),before)
  await click(upgrade)
  await snap('starForge')
  assert(await ev(()=>document.querySelector('.starForge section').getBoundingClientRect().height<130))
  for(let i=0;i<4;i++)await click('[data-fuse="0"]')
  assert(await ev(()=>cardStars(0)===5&&copies(deck,0)===2&&copies(reserve,0)===1&&undoBuild===null))
  assert(await p.isDisabled('[data-fuse="0"]'))
  await snap('starMax')
  await p.keyboard.press('Escape');await p.reload();await click('#resume')
  assert(await ev(()=>cardStars(0)===5&&readBlueprints().length===5))
  await ev(()=>{reserve=reserve.filter(n=>n!==1);mapTab('cards')})
  await click(upgrade);await click('[data-fuse="1"]');await click('#menuItems .danger')
  assert(await ev(()=>deck.length===9&&cardStars(1)===2))
  await p.keyboard.press('Escape');await click(memory)
  assert(await p.locator('.blueprintMenu section .primary').first().isDisabled())
  assert((await p.locator('.blueprintMenu section em').first().textContent()).includes('追踪信标'))
  await p.keyboard.press('Escape')
  await ev(()=>{deck=[0,0,1,2,2,4,5,6];reserve=[];mapTab('cards');fuseCard(0);fuseCard(2)})
  assert(await ev(()=>deck.length===8&&cardStars(2)===1))
  await ev(()=>{obtain(0,deck);obtain(0,deck);crew={};squad=[];for(let i=0;i<6;i++)recruit(3)})
  assert(await ev(()=>crew[3]===5&&bonus(3)===1.75&&copies(deck,0)===2&&copies(reserve,0)===2))
  await ev(()=>{reserve.push(30,30,30,30,31,32,33);assemble(0)})
  assert(await ev(()=>deck.length===10&&deck.every(n=>copies(deck,n)<=2)))
  await ev(()=>{mapTab('cards')})
  await p.setViewportSize({width:960,height:620});await snap('memorySmall')
  for(const q of [memory,upgrade]){
   await click(q)
   assert(await ev(()=>systemBox.scrollWidth<=systemBox.clientWidth+2))
   await p.keyboard.press('Escape')
  }
  await ev(()=>{
   $('cityMap').close();enter(0);armor=0;marked=false;hull=max=1000;hp=10;squad=[];kit.mods={}
   for(const n of pool.filter(n=>!isCrew(n))){
    kit.stars[n]=1
    const a=cardOutcome(n)
    kit.stars[n]=5
    const b=cardOutcome(n)
    if(cardDescription(n)===cards[n][3])throw Error('Unchanged description '+n)
    if(!(a.damage<b.damage||a.block<b.block||a.heal<b.heal||(a.mod.acid||0)<b.mod.acid||n===4))throw Error('No boost '+n)
   }
   hand=[4,0,9];ap=3;play(0)
   if(power!==7)throw Error('Power bonus')
   const dmg=cardOutcome(0).damage
   play(0);if(hull!==1000-dmg)throw Error('Preview mismatch')
   play(0);if(coat!==9)throw Error('Coat bonus')
   newGame(2);$('confirmHero').click()
   if(cardStars(0)!==1||!readBlueprints()[4])throw Error('New run isolation')
  })
  assert.deepEqual(errors,[])
  console.log('PASS five decks, missing cards, copy limit, reserve and deployed fusion, persistence, all card bonuses, support stars')
 }finally{await browser.close()}
})()
