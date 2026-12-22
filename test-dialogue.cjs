// Run after build.ps1. Test real save slots in isolated offline contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  for(const hero of [0,1]){
   const p=await browser.newPage({offline:true,viewport:hero?{width:960,height:620}:{width:1600,height:900}})
   p.setDefaultTimeout(4000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('requestfailed',r=>errors.push(r.url()))
   const ev=fn=>p.evaluate(fn),click=id=>p.click(id),key=k=>p.keyboard.press(k)
   const reload=async()=>{
    const save=await ev(()=>JSON.stringify(snapshot()))
    await p.reload();await click('#resume')
    assert.equal(await ev(()=>JSON.stringify(snapshot())),save)
   }
   async function checkLine(){
    await ev(()=>Promise.all([...document.querySelectorAll('.speakerArt')].map(i=>i.decode())))
    assert(await ev(()=>{
     const line=chapterScript(phase).lines[dialogueLine],active=document.querySelector('.speakerArt.speaking')
     const text=document.querySelector('.speechLine')
     return text.innerText===line[1]&&active.dataset.cast===line[0]&&active.src.endsWith('/portraits/'+line[0]+'.png')&&
      document.querySelectorAll('.speakerArt').length===2&&$('who').textContent===voices[line[0]][0]&&
      $('talkNext').getBoundingClientRect().bottom<=innerHeight&&text.scrollWidth<=text.clientWidth+1&&
      document.querySelector('.speechPanel').getBoundingClientRect().top>innerHeight*.4
    }))
   }
   async function finishScene(){
    while(await ev(()=>$('talkNext')!==null)){
     await checkLine()
     await key('Space')
    }
   }
   async function shoot(name){
    if(!process.env.STORY_SHOTS||hero)return
    await p.waitForTimeout(300)
    await p.screenshot({path:'build/dialogue-'+name+'.png'})
   }
   await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
   await ev(()=>{prefs.reduced=true;prefs.volume=prefs.music=0;applyPrefs()})
   await click('#newGame');await click('.identity[data-hero="'+hero+'"]');await click('#confirmHero')
   assert.equal(await ev(()=>phase),'prologue')
   assert.equal(await ev(()=>$('who').textContent),hero?'葵':'零号')
   await checkLine();await shoot('intro')
   await click('.speechLine');await checkLine()
   await key('ArrowLeft');assert.equal(await ev(()=>dialogueLine),0)
   await key('ArrowRight');await key('ArrowRight')
   await key('d');assert(!await ev(()=>$('collection').open))
   await key('Escape');await click('#menuItems button:last-of-type');await click('#resume')
   assert.equal(await ev(()=>dialogueLine),2)
   await reload();await finishScene()
   assert(await ev(()=>phase==='reward'&&pendingPack().mode==='starter'&&starterCount===0&&!pendingPack().opened))
   for(let i=0;i<3;i++){await click('#decode');await click('#collect')}
   for(const ch of [1,2]){
    await ev(()=>{$('cityMap').close();enter(3);ending=heroId===1;armor=0;secondShell=false;hull=1;hand=[0];ap=1;render('');play(0)})
    await click('#decode');await click('#content .card')
    assert.equal(await ev(()=>phase),ch===1?'towerTalk':'finalTalk')
    assert.equal(await ev(()=>records()[0].clear),ch===2)
    await checkLine();await key('Space');await shoot(ch===1?'tower':'tide')
    await reload()
    const assets=await ev(()=>JSON.stringify([deck,reserve,crew,credits,tally.total]))
    await key('ArrowRight');await checkLine()
    assert((await ev(()=>document.querySelector('.speechLine').innerText)).includes(ch===1?(hero?'放出了':'里面还有'):(hero?'汽笛':'私人录音')))
    if(hero)await click('#skipScene')
    else await finishScene()
    assert.equal(await ev(()=>phase),'won')
    await reload()
    assert.equal(await ev(()=>JSON.stringify([deck,reserve,crew,credits,tally.total])),assets)
    await click('#actions .primary')
    assert(await ev(()=>phase==='map'&&hp===vitality()))
   }
   assert(await ev(()=>chapter===1&&cycle===1&&!ending))
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS hero',hero,'opening, pause, save, both bosses, branch, NG+')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
