// Consecutive fights, no card rewards or shopping. Run from the repository root.
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true})
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  const data=await p.evaluate(count=>{
   prefs.volume=prefs.music=0;prefs.reduced=true
   newGame(1);$('confirmHero').click();closeBox();slot=0
   render=show=showChain=()=>{}
   effects.fire=effects.dealCards=effects.spend=()=>{}
   settleDeath=()=>phase='lost';finish=()=>phase='won'
   const setupLevel=()=>({level:finalLesson,deaths:finalLesson,seen:true})
   const out=[]
   for(const setup of [0,1,2])for(const id of [0,1]){
    const rows=Array.from({length:8},()=>({wins:0,turns:0,hp:0,actions:0}))
    for(let i=0;i<count;i++){
     heroId=id;crew={};squad=[];loadout=[];deck=hero().deck.slice();reserve=[]
     hp=vitality();kit=newKit();tally=freshTally();training=setupLevel()
     for(let k=0;k<8;k++){
      let seed=31073+i*2387+k*582283
      Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
      if(k===0){recruit(id?8:3);if(setup)loadout=[0]}
      if(k===2&&setup===2){
       loadout.push(1)
       kit.mods=id?{2:'wall',6:'punch'}:{0:'punch',2:'wall'}
       recruit(id?23:20)
      }
      if(k===3||k===7)heal(12)
      if(k===4)hp=vitality()
      setChapter(k<4?1:2);stage=k%4;elite=stage===2&&i%2===1
      fight()
      let acts=0
      while(phase==='play'&&round<=32){
       executeAction(nextAction())
       if(++acts>250)throw Error('planner stalled')
      }
      if(phase!=='won')break
      const row=rows[k]
      row.wins++;row.turns+=round;row.actions+=acts;row.hp+=hp
     }
    }
    const mean=(v,n)=>n?(v/n).toFixed(1):'-'
    out.push([hero().name,setup,...rows.map(r=>[r.wins,mean(r.turns,r.wins),mean(r.actions,r.wins),mean(r.hp,r.wins)].join('/'))].join('  '))
   }
   return out
  },Number(process.argv[2]||100))
  console.log(data.join('\n'))
 }finally{await b.close()}
})()
