// Deterministic standalone fights. No network, persistent profile, or writes to player saves.
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']})
 try{
  const p=await b.newPage({offline:true})
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  const rows=await p.evaluate(([count,onlyHero])=>{
   prefs.reduced=true;prefs.volume=prefs.music=0
   newGame(1);$('confirmHero').click();closeBox();slot=0
   render=showChain=show=()=>{}
   settleDeath=()=>phase='lost';finish=()=>phase='won'
   effects.fire=effects.spend=effects.dealCards=()=>{}
   const results=[]
   for(const [c,k,danger] of [[1,0],[1,1],[1,2],[1,2,true],[1,3],[2,0],[2,1],[2,2],[2,2,true],[2,3]]){
    for(const mode of ['random','ordered','built','built-random']){
     let wins=0,turns=0,life=0
     for(let i=0;i<count;i++){
      let seed=382901+i*4739
      Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
      setChapter(c);heroId=onlyHero??i%2;hp=vitality();stage=k;elite=!!danger
      const intro=c===1&&k===0
      training=intro?slotTraining(null):({level:finalLesson,deaths:finalLesson,seen:true})
      kit=newKit();tally=freshTally();crew={};squad=[];loadout=intro?[]:[0,1]
      if(!intro)recruit(heroId?8:3)
      deck=hero().deck.slice();reserve=[]
      const supply=Array.from({length:15},()=>rollCard())
      if(mode.startsWith('built')&&!intro){
       // Tune only with cards in the sample, no permanent growth or free legendary cards.
       for(const n of supply)obtain(n,reserve)
       const priorities=heroId?[36,9,34,26,35,37,10,29,25,14,13,17,27,6]:[25,27,7,15,17,10,29,13,11,9,30,31,38,34,14,24]
       const additions=priorities.filter(n=>reserve.includes(n)).slice(0,3)
       for(const id of additions){
        const drop=(heroId?[0,4,2]:[12,4,24]).find(n=>deck.includes(n))
        if(drop!==undefined)deck.splice(deck.indexOf(drop),1,id)
       }
       const plans=heroId?[[2,'wall'],[6,'punch'],[26,'rapid'],[14,'wall']]:[[0,'punch'],[2,'wall'],[1,'cell'],[24,'burst']]
       for(const [id,branch] of plans.slice(0,c===2?4:k===1?1:2))kit.mods[id]=branch
      }
      seed=1444138+i*3277
      fight()
      while(phase==='play'&&round<=24){
       if(!skillUsed)useSkill()
       if(phase!=='play')break
       const valid=hand.map((n,j)=>j).filter(j=>cards[hand[j]][2]<=ap)
       if(!valid.length){endTurn();continue}
       if(mode.endsWith('random')){play(valid[Math.floor(Math.random()*valid.length)]);continue}
       const value=j=>{
        const n=hand[j],o=cardOutcome(n)
        const blocked=Math.min(Math.max(0,intent()-shield),o.block)
        return (o.lifeAfter===0?999:0)+o.damage+blocked*3+o.heal*2+o.points*16+
         (o.mark&&!marked?12:0)+([9,36,32,40].includes(n)?35:0)+(n===4?16:0)+
         (n===2&&hand.includes(6)&&ap>=2?15:0)+(cards[n][2]===0?9:0)
       }
       play(valid.map(j=>[j,value(j)]).sort((a,b)=>b[1]-a[1])[0][0])
      }
      if(phase==='won'){wins++;life+=hp;turns+=round}
     }
     results.push({chapter:c,foe:foe().name,mode,wins:Math.round(wins*100/count),rounds:wins?+(turns/wins).toFixed(1):null,hp:wins?+(life/wins).toFixed(1):null})
    }
   }
   return results
  },[Number(process.argv[2]||100),process.argv[3]===undefined?null:Number(process.argv[3])])
  console.log(JSON.stringify(rows))
 }finally{await b.close()}
})()
