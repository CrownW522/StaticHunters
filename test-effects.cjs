// Run after build.ps1. No live game profile or network access.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const page=await b.newPage({viewport:{width:1280,height:720},offline:true})
  page.setDefaultTimeout(4000)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
  // Match WebView2's local origin. file: image sprites taint canvas pixel reads.
  await page.route('https://rainoff.local/**',route=>route.fulfill({
   path:require('path').join(process.cwd(),'dist',new URL(route.request().url()).pathname)
  }))
  await page.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{prefs.auto=false})) // manual controls
  await page.goto('https://rainoff.local/index.html')
  await page.click('#newGame');await page.click('#confirmHero')
  await page.evaluate(()=>{
   prefs.volume=0;applyPrefs()
   enter(0)
   window.pixels=()=>$('combatFx').getContext('2d').getImageData(0,0,800,$('combatFx').height).data.some(v=>v)
   window.beforeFx=Math.random
   Math.random=()=>{throw new Error('FX touched game randomness')}
  })
  for(const i of [0,1,2,4,5,6,7,9,10,11,12,13,14,15,16,17,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41]){
   await page.evaluate(i=>{
    effects.reset();hits=coils=0;power=0;hand=[i];historyIds=[];chain=[];hull=max=500;assisted=[];ap=3;hp=18;marked=true
    render('');play(0)
   },i)
   await page.waitForFunction(()=>pixels(),null,{timeout:1800})
   await page.waitForSelector('.fxNumber',{timeout:2200})
  }
  await page.evaluate(()=>{Math.random=beforeFx;effects.reset()})
  for(let i=0;i<5;i++){
   await page.evaluate(i=>{hp=36;enter(Math.min(i,3),i===4);shield=i===0?60:0;endTurn()},i)
   await page.waitForSelector('.fxNumber')
   assert.equal(await page.evaluate(()=>pixels()),true)
  }
  await page.evaluate(()=>{effects.reset();prefs.shake=false;applyPrefs();useSkill()})
  await page.waitForSelector('.fxNumber')
  assert(await page.evaluate(()=>!document.getAnimations().some(a=>a.id.startsWith('shake-'))))
  assert(await page.evaluate(()=>audioBus===undefined))
  await page.evaluate(()=>{prefs.reduced=true;applyPrefs();hand=[0,7,8,9];render('');play(0);endTurn()})
  await page.waitForTimeout(440)
  assert(await page.evaluate(()=>!pixels()&&!document.querySelector('.fxNumber,.spentFx,.fxDust')))
  // A late elite can kill the hero in two turns. Isolate audio from that battle.
  await page.evaluate(()=>{prefs.volume=12;prefs.reduced=false;applyPrefs();hp=36;enter(0);hand=[2];render('');play(0)})
  assert(await page.evaluate(()=>audioBus?.state==='running'))
  await page.waitForTimeout(1300)
  assert(await page.evaluate(()=>!pixels()&&!document.querySelector('.fxNumber,.spentFx,.fxDust')))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(()=>{hand=[3,2,7,4];ap=4;render('');play(0);play(0);play(0)})
  await page.waitForTimeout(360)
  assert(await page.evaluate(()=>!pixels()&&!document.querySelector('.fxNumber,.spentFx,.fxDust')))
  await page.reload()
  assert(await page.evaluate(()=>!prefs.shake&&prefs.volume===12))
  assert.deepEqual(errors,[])
  console.log('PASS: offline, 34 cards, 5 enemies, RNG, cleanup, audio, shake and reduced motion')
 }finally{await b.close()}
})()
