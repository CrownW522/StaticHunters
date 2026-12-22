// Run after build.ps1. No access to the player's WebView profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1600,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  await p.route('https://rainoff.local/**',r=>r.fulfill({path:path.join(process.cwd(),'dist',new URL(r.request().url()).pathname)}))
  await p.goto('https://rainoff.local/index.html')
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
  await p.evaluate(async()=>{
   const names=['zero','aoi','mio','ran','su','ritsu']
   for(const key of names){
    const portrait=new Image();portrait.src='pixel/portraits/'+key+'.png';await portrait.decode()
    const img=new Image()
    img.src='pixel/hunters/'+key+'.png'
    await img.decode()
   }
   for(const [id,name] of [[8,'aoi'],[18,'mio'],[20,'ritsu'],[22,'su'],[23,'ran']]){
    const el=document.createElement('i')
    illustrate(el,id)
    if(!el.style.backgroundImage.includes('/'+name+'.png'))throw Error('card '+id)
   }
   prefs.auto=false;prefs.music=0;prefs.volume=0
  })
  for(const [id,name] of ['zero','aoi'].entries()){
   await p.evaluate(i=>{
    newGame(1)
    document.querySelectorAll('#roster .identity')[i].click()
    $('confirmHero').click()
    enter(0)
   },id)
   await p.waitForSelector('#ally.rigged')
   assert((await p.locator('#heroSkill .illustration').evaluate(el=>el.style.backgroundImage)).includes('/'+name+'.png'))
   const poses=await p.evaluate(()=>{
    const now=effects.now(),c=$('ally').querySelector('canvas')
    const read=t=>{
     actors.sync(now+t)
     const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let pixels=0
     for(let i=3;i<data.length;i+=4)if(data[i]>128)pixels++
     return pixels
    }
    actors.act(false,'attack')
    const counts=[read(0),read(115),read(255)]
    actors.act(false,'hurt')
    counts.push(read(92))
    return counts
   })
   assert(poses.every(n=>n>3000)&&new Set(poses).size===4,name+' animation '+poses)
   await p.evaluate(()=>{prefs.reduced=true;applyPrefs();actors.sync(effects.now(),true)})
   const fallback=await p.locator('#ally').evaluate(el=>getComputedStyle(el).backgroundImage)
   assert(fallback.includes(id?'aoi.png':'cast.png'))
   await p.evaluate(()=>{prefs.reduced=false;applyPrefs();clearScreens();home()})
  }
  assert.deepEqual(errors,[])
  console.log('PASS portraits, six card images, both heroes, action poses and reduced motion')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
