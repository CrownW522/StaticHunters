// Run consecutive chapter-one battles on the real combat engine. Separate RNG
// streams per fight let us compare changes without different earlier draw counts.
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true})
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  const results=await p.evaluate(count=>{
   prefs.volume=prefs.music=0;prefs.reduced=true
   newGame(1);$('confirmHero').click();closeBox();slot=0
   render=show=showChain=()=>{}
   effects.fire=effects.dealCards=effects.spend=()=>{}
   settleDeath=()=>phase='lost';finish=()=>phase='won'
   const setupLevel=()=>({level:finalLesson,deaths:finalLesson,seen:true})
   const out=[]
   for(const plan of ['random','basic','prepared'])for(const red of [false,true])for(const id of [0,1]){
    const rows=Array.from({length:4},()=>({start:0,win:0,arrive:0,leave:0,early:0}))
    for(let i=0;i<count;i++){
     heroId=id;crew={};squad=[];loadout=[];deck=hero().deck.slice();reserve=[]
     hp=vitality();kit=newKit();tally=freshTally();training=setupLevel()
     for(let k=0;k<4;k++){
      let seed=31073+i*2387+k*582283
      Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
      if(k===0){
       recruit(id?8:3)
       if(plan!=='random')loadout=[0]
       if(plan==='prepared'){
        loadout.push(1)
        kit.mods=id?{2:'wall',6:'punch'}:{0:'punch',2:'wall'}
       }
      }
      if(k===3)heal(12)
      const row=rows[k]
      row.start++;row.arrive+=hp
      stage=k;elite=red&&k===2
      fight()
      while(phase==='play'&&round<=28){
       if(!skillUsed)useSkill()
       if(phase!=='play')break
       const valid=hand.map((n,j)=>j).filter(j=>cards[hand[j]][2]<=ap)
       if(!valid.length){endTurn();continue}
       if(plan==='random'){play(valid[Math.floor(Math.random()*valid.length)]);continue}
       const score=j=>{
        const n=hand[j],o=cardOutcome(n)
        return (o.lifeAfter===0?999:0)+o.damage+Math.min(Math.max(0,intent()-shield),o.block)*3+o.heal*2+
         (o.mark&&!marked?12:0)+(n===4?16:0)+(n===2&&hand.includes(6)&&ap>=2?15:0)+(cards[n][2]===0?9:0)
       }
       play(valid.map(j=>[j,score(j)]).sort((a,b)=>b[1]-a[1])[0][0])
      }
      if(phase!=='won'){if(round<=3)row.early++;break}
      row.win++;row.leave+=hp
     }
    }
    out.push({plan,red,hero:hero().name,rows:rows.map(r=>({...r,arrive:r.start?+(r.arrive/r.start).toFixed(1):null,leave:r.win?+(r.leave/r.win).toFixed(1):null}))})
   }
   return out
  },Number(process.argv[2]||100))
  console.log(JSON.stringify(results))
 }finally{await b.close()}
})()
