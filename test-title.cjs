// From the repository root after build.ps1. No writes to the player's profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1600,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  p.setDefaultTimeout(4800)
  await p.addInitScript(()=>{
   window.hostMessages=[]
   Object.defineProperty(window.chrome,'webview',{value:{postMessage:s=>hostMessages.push(s)}})
  })
  await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>document.fonts.ready)
  const snap=name=>process.env.TITLE_SHOTS?p.screenshot({path:'build/'+name+'.png'}):null
  assert.equal(await p.title(),'Static Hunters · 信标猎手')
  await p.waitForSelector('#newGame')
  await p.waitForSelector('.hunter img')
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.hunter img')].map(img=>img.decode())))
  assert.deepEqual(await p.locator('.hunter').evaluateAll(nodes=>nodes.map(n=>n.dataset.name)),await p.evaluate(()=>[3,18,19,21,null,23,8,22,20].map(n=>n===null?'零号':cards[n][0])))
  await snap('titleNew')
  await p.hover('[data-key="zero"] span')
  assert((await p.evaluate(()=>getComputedStyle(document.querySelector('[data-key="zero"]'),'::after').content)).includes('零号'))
  await p.mouse.move(0,0)
  const key=k=>p.keyboard.press(k)
  for(const [k,name] of [['Home','开始新游戏'],['ArrowDown','卡牌收藏'],['ArrowRight','积分榜'],['ArrowDown','游戏设置'],['ArrowLeft','存档管理'],['ArrowDown','操作指南'],['End','退出游戏']]){
   await key(k)
   assert.equal(await p.evaluate(()=>document.activeElement.textContent.trim().replace(/[\d /,]+$/,'')),name)
  }
  await key('Enter')
  assert.deepEqual(await p.evaluate(()=>hostMessages),['exit'])
  for(const name of ['操作指南','游戏设置','存档管理','卡牌收藏','积分榜']){
   await p.getByRole('button',{name}).click()
   assert.equal(await p.locator('.titleScreen').count(),0)
   await key('Escape')
   await p.waitForSelector('#newGame')
  }
  await p.click('#newGame');await p.click('#confirmHero');await p.click('#skipScene')
  await p.waitForSelector('#decode');await p.mouse.move(10,10)
  assert((await p.locator('#decode .foil').evaluate(el=>getComputedStyle(el).backgroundImage)).includes('packet.png'))
  await p.waitForTimeout(500);await snap('titlePacket')
  await p.reload();await p.waitForSelector('#resume')
  for(const [width,height] of [[960,620],[1024,768],[1280,720],[1920,1080],[2560,1080]]){
   await p.setViewportSize({width,height})
   await snap('title'+width)
   assert(await p.evaluate(()=>{
    const faces=[...document.querySelectorAll('.hunter')].map(person=>{
     const r=person.querySelector('img').getBoundingClientRect()
     return {x:person.getBoundingClientRect().left,y:r.y+r.height*.1,feet:r.bottom}
    })
    if(faces.some(({x,y,feet})=>y<0||x<=0||x>=innerWidth||feet>innerHeight*.93))return false
    const last=document.querySelector('#lastRun').getBoundingClientRect()
    return last.bottom<document.querySelector('.titleStrip').getBoundingClientRect().top&&
     [...document.querySelectorAll('.titleScreen button,.titleScreen h1')].every(el=>{
      const r=el.getBoundingClientRect()
      return el.scrollWidth<=el.clientWidth+1&&r.top>=0&&r.bottom<=innerHeight
     })
   }),'layout '+width)
  }
  await p.click('#resume')
  await p.waitForSelector('#decode')
  assert.deepEqual(errors,[])
  console.log('Title, keyboard, submenus, pack save/resume and five window sizes passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
