const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900},offline:true}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('requestfailed',r=>errors.push(r.url()))
 p.setDefaultTimeout(6500)
 await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
 await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
 const ev=fn=>p.evaluate(fn),click=q=>p.locator(q).first().click()
 const snap=async(name,delay=250)=>{await p.waitForTimeout(delay);await p.screenshot({path:'build/'+name+'.png'})}
 const reload=async()=>{
  const s=await ev(()=>JSON.stringify(snapshot()))
  await p.reload();await click('#resume')
  assert.equal(await ev(()=>JSON.stringify(snapshot())),s)
 }
 const go=async id=>{await click('[data-stop='+id+']');await click('#travel .primary')}
 await click('#newGame');await click('#confirmHero');await click('#skipScene')
 await ev(()=>{prefs.volume=0;applyPrefs();draft('启程补给 1 / 3','全部收入备用区',[12,15,18,20,17],5,collectStarter,0,pool,null,'starter')})
 await click('#decode');await p.waitForSelector('#collect')
 await snap('tide-loot',1360);await click('#collect')
 for(let i=0;i<2;i++){await click('#decode');await click('#collect')}
 await click('[data-tab=crew]');await snap('support')
 assert(await ev(()=>Object.keys(crew).length>=3&&squad.length===2&&![...deck,...reserve].some(isCrew)))
 await click('[data-crew="3"]');await click('[data-crew="20"]');await reload()
 await ev(()=>{document.getElementById('cityMap').close();enter(3);armor=0;secondShell=false;hull=1;hand=[0];render('');play(0)})
 await click('#decode');await click('#content .card');await reload();await click('#skipScene');await click('#actions .primary')
 assert(await ev(()=>chapter===2&&phase==='map'&&hp===46&&squad.includes(20)))
 await reload();await snap('depth-map')
 await go('roof')
 await ev(()=>{crew={20:1,23:1};squad=[20,23];round=3;hits=0;hand=[16,12,13,14,15];armor=0;hull=max=400;render('')})
 const before=await ev(()=>intent())
 await click('#hand .card');await click('#hand .card')
 assert(await ev(()=>hits===5&&coils===1&&hull===400-4-5-9-4-4&&assisted.length===2))
 assert.equal(await ev(()=>intent()),before-7)
 await p.waitForSelector('.fxNumber small')
 await p.waitForFunction(()=>document.querySelector('#streak strong')?.textContent.includes('5 HIT'))
 await reload()
 await ev(()=>{
  for(let n=0;n<30;n++){
   if(isCrew(n))continue
   ap=cards[n][2];marked=true;hull=max=600;hand=[n];render('')
   const expected=cardOutcome(n)
   play(0)
   if(hull!==600-expected.damage)throw Error(cards[n][0])
   effects.reset()
  }
 })
 await ev(()=>{trail=['roof'];openMap('破潮')})
 await go('shop');await click('#actions .primary');await go('rest');await click('#actions .primary');await go('rift');await reload();await click('#actions button:last-child');await go('red')
 await ev(()=>{armor=0;secondShell=false;hull=1;hand=[0];render('');play(0)})
 await click('#decode');await click('#content .card');await click('#content .card')
 await go('safe');await click('#actions .primary');await go('memory');await reload();await click('#actions button');await go('boss')
 await ev(()=>{hand=[1,17,12,16,14];coils=1;render('鲸歌响起');play(0)})
 await p.waitForTimeout(680);await ev(()=>play(0));await snap('depth-boss',550)
 await p.waitForTimeout(860);await reload()
 await ev(()=>{armor=0;secondShell=false;hull=1;hand=[0];ap=1;render('');play(0)})
 await click('#decode');await click('#content .card');await reload();await click('#skipScene');await click('#actions .primary')
 assert(await ev(()=>chapter===1&&cycle===1&&hp===46))
 await ev(()=>{
  $('cityMap').close();enter(0);const s=snapshot()
  delete s.crew;delete s.squad;delete s.hits;delete s.coils;delete s.chapter
  s.deck=[0,1,2,3,4,8,8];s.reserve=[3,3,8,7];s.hand=[0,1,8,2,4];s.draw=[3,8];s.discard=[]
  localStorage.setItem(slotKey(2),JSON.stringify(s));resumeSlot(2)
 })
 assert(await ev(()=>crew[3]===3&&crew[8]===3&&deck.length>=5&&![...hand,...draw,...discard,...deck,...reserve].some(isCrew)))
 assert.deepEqual(errors,[]);console.log('PASS chapter transition, crew, all damage forecasts, tide, cells, boss, NG+, migration')
 }finally{await browser.close()}
})()
