// Run against an offline build. A controlled clock makes hit-stop observable
// independently of how long the machine takes to capture the canvas.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=f=>p.evaluate(f),step=n=>p.clock.runFor(n)
  await p.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await p.route('https://rainoff.local/**',r=>r.fulfill({
   path:require('path').join(process.cwd(),'dist',new URL(r.request().url()).pathname)
  }))
  await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
  await p.goto('https://rainoff.local/index.html')
  await ev(()=>{
   prefs.music=0;prefs.volume=0;newGame(1);$('confirmHero').click()
   window.setupCut=()=>{
    enter(0);squad=[];armor=0;hull=max=7;hand=[24];render('');play(0)
   }
   window.strikesSeen=[];window.sounds=[]
   const original=actors.recoil,noise=percussion
   actors.recoil=s=>{
    strikesSeen.push({wall:performance.now(),game:effects.now(),hold:s.stop,dx:s.dx,dy:s.dy,path:s.path?.length})
    original(s)
   }
   percussion=name=>{sounds.push([name,performance.now()]);noise(name)}
   window.snapshotFx=()=>[$('combatFx'),...document.querySelectorAll('.rigged canvas')].map(c=>c.toDataURL())
   setupCut()
  })
  // The first animation frame can land anywhere within the first 16 ms.
  for(let i=0;i<19&&!await ev(()=>strikesSeen.length);i++)await step(16)
  assert.equal(await ev(()=>strikesSeen.length),1)
  assert(await ev(()=>strikesSeen[0].hold===42&&strikesSeen[0].path>4&&strikesSeen[0].dx>0&&strikesSeen[0].dy>0))
  assert(await ev(()=>sounds.some(([k,t])=>k==='swing'&&t<strikesSeen[0].wall)&&sounds.some(([k,t])=>k==='cut'&&t===strikesSeen[0].wall)))
  assert(await ev(()=>document.querySelector('#enemy .line b:last-child').textContent==='4 / 7'))
  assert(await ev(()=>{
   const c=document.querySelector('#rival canvas'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let opaque=0,white=0
   for(let i=0;i<data.length;i+=4)if(data[i+3]===255){
    opaque++;if(data[i]===255&&data[i+1]===255&&data[i+2]===255)white++
   }
   window.frozen=snapshotFx()
   return opaque>500&&opaque===white&&frozen.length===3
  }))
  await step(32)
  assert(await ev(()=>effects.now()===strikesSeen[0].game&&snapshotFx().every((png,i)=>png===frozen[i])))
  await step(64)
  assert(await ev(()=>parseFloat(document.querySelector('#rival canvas').style.translate)>0))
  await step(48)
  assert(await ev(()=>strikesSeen[1].hold===68&&strikesSeen[1].dy<0&&$('arena').classList.contains('finishing')))
  assert(await ev(()=>document.getAnimations().some(a=>a.id==='shake-rival')))
  await step(64)
  assert(await ev(()=>effects.now()===strikesSeen[1].game))
  await step(320)
  assert(await ev(()=>Math.abs(effects.now()-strikesSeen[1].game-88.48)<2&&$('modal').classList.contains('awaitImpact')))
  await step(650)
  assert(await ev(()=>!$('modal').classList.contains('fxResult')&&!$('decode').closest('[inert]')))
  await ev(()=>{prefs.shake=false;setupCut()})
  await step(420)
  assert(await ev(()=>!document.getAnimations().some(a=>a.id.startsWith('shake-'))))
  await ev(()=>{prefs.reduced=true;applyPrefs()})
  assert(await ev(()=>!effects.active()&&!$('modal').classList.contains('fxResult')&&!$('decode').closest('[inert]')))
  assert.deepEqual(errors,[])
  console.log('PASS timed cuts, paired sound, white sprite, frozen canvases, knockback, slow kill, loot and reduced motion')
 }finally{await b.close()}
})()
