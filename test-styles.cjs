// From the repository root after build.ps1. Temporary offline profile only.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  p.on('requestfailed',r=>errors.push(r.url()))
  p.setDefaultTimeout(4000)
  const ev=f=>p.evaluate(f)
  const shot=async name=>{if(process.env.FLOW_SHOTS)await p.screenshot({path:'build/'+name+'.png'})}
  await p.addInitScript(()=>{
   window.stageCards=ids=>{enter(0);armor=0;hull=max=500;squad=[];ap=8;hp=36;deck=ids.slice();hand=ids;draw=[0,1,2,5,10];discard=[];render('')}
  })
  await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
  await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
  await p.click('#newGame');
  await p.selectOption('#startSchool select','0')
  await ev(()=>{prefs.volume=prefs.music=0;prefs.reduced=true;applyPrefs()})
  await shot('schoolHero')
  await p.click('#confirmHero');await p.click('#skipScene')
  await p.click('#decode');await p.waitForSelector('#collect')
  assert(await ev(()=>cards.length===42&&pendingPack().ids.slice(0,2).every(n=>schoolOf(n)===0)))
  await p.reload();await p.click('#resume')
  await p.click('#reroll')
  assert(await ev(()=>pendingPack().ids.slice(0,2).every(n=>schoolOf(n)===0)))
  await p.click('#collect')
  for(let i=0;i<2;i++){await p.click('#decode');await p.click('#collect')}
  await ev(()=>{reserve=pool.slice(30);mapTab('cards')})
  await p.selectOption('#schoolTools select','0')
  await shot('schoolDeck')
  const inv=await ev(()=>[...deck,...reserve].sort())
  await p.click('#schoolTools button')
  assert(await ev(()=>deck.length===10&&[30,31,32,33].every(n=>deck.includes(n))))
  assert.deepEqual(await ev(()=>[...deck,...reserve].sort()),inv)
  await p.click('#schoolTools button')
  assert(await ev(()=>deck.join()===hero().deck.join()))
  await ev(()=>{$('cityMap').close();credits=100;openShop('')})
  await p.selectOption('#shopSchool select','2');await p.click('.pack')
  assert(await ev(()=>pendingPack().ids.slice(0,2).every(n=>schoolOf(n)===2)))
  await ev(()=>{

   stageCards([31,30,32,33,34])
   play(0);play(0);play(0)
  })
  await p.locator('#hand .card').first().click({button:'right'})
  assert(await ev(()=>flow.acid===11&&flow.nest===1&&flow.kept===0))
  await p.reload();await p.click('#resume')
  assert(await ev(()=>flow.kept===0&&flow.acid===11&&$('hand').firstChild.classList.contains('kept')))
  let loss=await ev(()=>{const old=hull;endTurn();return old-hull})
  assert.equal(loss,14)
  assert(await ev(()=>flow.acid===12&&hand.includes(33)&&hand.length===5&&cardOutcome(33).damage===36))
  await ev(()=>play(hand.indexOf(33)))
  assert(await ev(()=>flow.acid===0))
  const guard=await ev(()=>{
   stageCards([34,35,36,37,0]);play(0);play(0);play(0)
   const old=hull;endTurn()
   return [flow.bank,shield,old-hull,cardOutcome(37).damage]
  })
  // The opener now hits for 4. Every blocked point adds 1 counter damage and 2 release damage.
  assert.deepEqual(guard,[4,8,17,18])
  assert(await ev(()=>{hand=[37];play(0);return flow.bank===0}))
  const power=await ev(()=>{
   stageCards([39,40,38,41,0]);ap=3;play(0);play(0);endTurn()
   return [flow.charge,cardOutcome(38).strikes.length,cardOutcome(41).damage]
  })
  assert.deepEqual(power,[6,3,42])
  assert(await ev(()=>{hand=[38,41];play(0);play(0);return flow.charge===0}))
  assert(await ev(()=>{stageCards([31]);hull=3;hp=1;play(0);endTurn();return phase==='reward'&&hp===1&&tally.wins>0}))
  assert(await ev(()=>{stageCards([34]);hull=10;play(0);endTurn();return phase==='reward'&&hp===36}))
  await ev(()=>{
   enter(0);squad=[];hand=[30,33,34,38,41];deck=[...hand,37];flow.acid=6;flow.charge=3;flow.bank=5;render('右键保留一张牌至下回合')
   retain(1)
  })
  for(const [width,height] of [[1440,900],[960,620]]){
   await p.setViewportSize({width,height})
   await shot('schoolFight'+width)
   assert(await ev(()=>[...$('hand').children].every(el=>el.querySelector('p').offsetHeight<=74)))
  }
  await ev(()=>{home();archive();})
  await p.selectOption('#libraryTools select',{index:4})
  assert.equal(await p.locator('.albumTile:not(.sealed)').count(),4)
  await shot('schoolLib')
  await ev(()=>{home();newGame(2)})
  await shot('schoolSmall')
  assert(await ev(()=>$('confirmHero').getBoundingClientRect().bottom<=innerHeight))
  assert.deepEqual(errors,[])
  console.log('PASS 42 cards, targeted packs, loadout and undo, retained hand, corrosion, counter, charge, end-turn kills and saves')
 }finally{await browser.close()}
})()
