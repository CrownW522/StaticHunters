const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{await Promise.all([[800,360],[640,360],[915,412],[1024,768]].map(async ([width,height])=>{
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height},deviceScaleFactor:1})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>console.log(width,e.message))
 const tap=s=>p.locator(s).first().tap(),ev=f=>p.evaluate(f), snap=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'build/phone'+width+name+'.png'})}
 await p.goto(require('url').pathToFileURL(process.cwd()+'/build/droid/stage/assets/index.html').href)
 await ev(()=>{prefs.reduced=true;prefs.volume=prefs.music=0;prefs.auto=false;applyPrefs()})
 await snap('home');console.log(width,await ev(()=>[innerWidth,innerHeight,visualViewport.scale]))
 await tap('#newGame');await tap('#skipTraining');await snap('hero');await tap('#confirmHero');await snap('intro')
 await tap('#skipScene')
 for(let i=0;i<3;i++){await tap('#decode');if(!i)await snap('pack');await tap('#collect')}
 await tap('#cityMap nav button');await tap('[data-stop=roof]');await snap('map');await tap('#travel .primary');await snap('fight')
 const b=await p.locator('#hand .card').first().boundingBox(),cdp=await p.context().newCDPSession(p)
 const before=await ev(()=>hand.length)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
 await p.waitForTimeout(640)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForTimeout(150)
 assert.deepEqual(await ev(()=>[hand.length,flow.kept]),[before,0])
 await tap('#hand .card:not(.costly)');assert(await ev(()=>hand.length<5))
 await ev(()=>mobileBack());assert(await ev(()=>systemBox.open));console.log(width,'OK')
 }))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
