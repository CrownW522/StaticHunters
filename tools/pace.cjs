const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({offline:true})
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{slotTraining=data=>data?.training||{level:finalLesson,deaths:finalLesson,seen:true};})
console.log(await p.evaluate(args=>{
 if(args.includes('--no-buffer'))bufferRate=()=>0
 const upgraded=args.includes('--workshop')
 const styles=upgraded||args.includes('--schools')
 const withArmor=!args.includes('--no-armor')
 if(!withArmor)startArmor=()=>{armor=0;secondShell=false}
 let seed=672891;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 prefs.reduced=true;prefs.volume=0;prefs.music=0
 newGame(1);$('confirmHero').click();closeBox();slot=0
 render=()=>{};showChain=()=>{};settleDeath=()=>phase='lost';finish=()=>phase='won';effects.fire=effects.spend=effects.dealCards=()=>{}
 const results=[]
 for(const style of (styles?[0,1,2]:[-1]))for(let c of [1,2])for(let k of (styles?[0,3]:[0,1,2,3])){
 let sum=0,won=0,single=0,life=0
 for(let j=0;j<100;j++){
 setChapter(c);heroId=j%2;hp=vitality();loadout=[0,1];crew={3:1,8:1,23:1};squad=[heroId?8:3,23]
 deck=hero().deck.concat(k===0&&c===1?[]:[25,27,28,14]);if(styles){reserve=[0,1,2,3].map(i=>30+style*4+i);assemble(style)}
 if(upgraded){
  // Representative builds for the two chapter entrances and the bosses.
  kit=newKit()
  kit.owned=[[1,3,6],[4,5,7],[2,8,5]][style].slice(0,c+(k===3?1:0))
  const path=[['rapid','reserve','nest','echo'],['sting','wall','carry','coil'],['burst','reserve','wall','siphon']][style]
  for(let m=0;m<(c===1&&k===0?1:4);m++)kit.mods[30+4*style+m]=path[m]
 }
 stage=k;elite=false;fight()
 while(phase==='play'&&round<=18){
 if(!skillUsed)useSkill()
 if(phase!=='play')break
 const index=[10,31,39,25,1,32,36,40,30,34,35,38,33,37,41,13,15,17,27,29,11,5,9,4,16,14,2,7,12,0,6,24,26,28].map(n=>hand.indexOf(n)).find(i=>i>=0&&cards[hand[i]][2]<=ap)
 if(index==null)endTurn();else play(index)
 }

 if(phase==='won'){won++;life+=hp;sum+=round;if(round===1)single++}
 }
 results.push({style,chapter:c,stage:k,wins:won,turnsPerWin:+(sum/won).toFixed(2),firstTurnWins:single,meanHealth:Math.round(life/won)})
 }
 return results
},process.argv.slice(2)))
}finally{await b.close()}})()
