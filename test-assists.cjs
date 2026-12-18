// Run after build.ps1. Playwright uses temporary offline storage.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
  await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{
   newGame(1);$('confirmHero').click();prefs.volume=0;prefs.reduced=true;applyPrefs()
   enter(0)
  })
  for(const [id,n] of [[3,0],[8,26],[18,12],[19,27],[20,17],[21,7],[22,0],[23,24]]){
   const result=await p.evaluate(([id,n])=>{
    crew={[id]:2};squad=[id];assisted=[];hits=0;marked=true;shield=8;hp=18;armor=0;hull=max=800
    chain=[];ap=cards[n][2];hand=[n,28,12];render('')
    const check=cardOutcome(n)
    const text=forecast(n)
    if(assisted.length)throw Error('hover spent an assist')
    play(0)
    const delta=800-hull,ready=assisted.slice()
    ap=4;marked=true
    const repeated=cardOutcome(n).strikes.some(s=>s.assist)
    const encore=cardOutcome(28).strikes.at(-1).assist
    play(0);endTurn()
    return [check.damage===delta,text.includes('追击 +5'),ready,repeated,encore,assisted,hits]
   },[id,n])
   assert.deepEqual(result,[true,true,[id],false,id,[],0])
  }
  await p.evaluate(()=>{
   prefs.reduced=false;applyPrefs();crew={3:1,23:3};squad=[3,23];enter(2)
   hull=max=900;hand=[25,27,28,29,24];ap=4;render('')
   if(cardOutcome(25).strikes.length!==3)throw Error('expected double hit plus ninja')
   play(0);play(0);play(0)
  })
  await p.waitForSelector('#arena.assisting',{timeout:2000})
  // Wait for the full 13-hit queue rather than a transient gap between
  // two assists, which isn't painted on every machine.
  await p.waitForFunction(()=>!effects.active()&&!$('arena').classList.contains('assisting')&&$('streak').innerText.includes('13 HIT'),null,{timeout:8000})
  assert(await p.evaluate(()=>hits===13&&assisted.length===2&&$('enemy').querySelector('.line b:last-child').textContent===hull+' / '+max))
  await p.reload();await p.click('#resume')
  assert(await p.evaluate(()=>hits===13&&assisted.length===2&&!cardOutcome(24).strikes.some(s=>s.assist)))
  await p.evaluate(()=>{endTurn();hand=[28,24];render('');play(0)})
  assert(await p.evaluate(()=>assisted.length===0&&cardOutcome(24).strikes.some(s=>s.assist===23)))
  await p.evaluate(()=>{prefs.reduced=true;applyPrefs()})
  assert(!await p.isVisible('#arena.assisting'))
  assert.deepEqual(errors,[]);console.log('PASS 8 allies, forecasts, cooldown, encore, 13-hit burst, reload, reduced motion')
 }finally{await b.close()}
})()
