// Static Hunters original scores. 16-bit PCM, stereo. One bar per phrase.
const fs=require('fs'),R=44100,pi=Math.PI*2,sin=Math.sin
fs.mkdirSync('build',{recursive:true})
for(const sea of [false,true]){
 const bars=32,steps=sea?12:16,beat=sea?3:4,unit=sea?9000:5000
 const total=bars*steps*unit,L=new Float32Array(total),D=new Float32Array(total)
 let seed=178
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
 function add(i,value,pan=0,delay=0){
  let j=i%total
  L[j]+=value*(1-pan);D[j]+=value*(1+pan)
  if(delay){
   j=(j+unit*3)%total;L[j]+=value*delay*(1+pan);D[j]+=value*delay*(1-pan)
   j=(j+unit*3)%total;L[j]+=value*delay*.38;D[j]+=value*delay*.23
  }
 }
 function note(pos,key,dur,amp,mode,pan=0){
  const f=440*2**((key-69)/12),count=Math.round(dur*unit),start=Math.round(pos*unit)
  const echo=['lead','bell','arp'].includes(mode)
  let phase=0
  for(let i=0;i<count;i++){
   const t=i/R,a=i/count
   phase+=f/R*(1+(echo?.004*sin(pi*t*5)*Math.min(1,5*t):0))
   const q=phase%1,p=phase*pi,tri=1-4*Math.abs(q-.5)
   let v
   switch(mode){
    case 'bass':v=(tri*.74+.26*(q<.42?1:-1))*(.58+.42*Math.exp(-12*t));break
    case 'lead':v=(Math.floor(q*32)<11?1:-1)*.52+tri*.34+sin(p)*.21;break
    case 'bell':v=(sin(p)+.48*sin(p*2+.8*sin(p*3))+.13*sin(p*4)) *Math.exp(-3.3*t);break
    case 'arp':v=(tri*.67+.28*(q<.24?1:-1))*Math.exp(-7*t);break
    case 'pad':v=(sin(p)+.32*sin(p*2.007))*.65*Math.sin(Math.PI*a);break
   }
   const env=Math.min(1,i/125,(count-i)/360)*(1-.22*a)
   add(start+i,Math.round(v*128)/128*amp*env,pan,echo?(sea?.26:.17):0)
  }
 }
 function drum(pos,kind,amp){
  const kick=kind===0,snare=kind===1
  let low=0,phase=0
  for(let i=0;i<R*(kick?.24:snare?.19:.08);i++){
   const t=i/R,noise=rnd()
   low=low*.78+.22*noise
   phase+=pi*(48+131*Math.exp(-39*t))/R
   const v=kick?sin(phase)*Math.exp(-16*t)+noise*.2*Math.exp(-210*t):snare?((noise-low)*.58+sin(t*pi*177)*.42)*Math.exp(-26*t):(noise-low)*Math.exp(-55*t)
   add(Math.floor(pos*unit)+i,v*amp,kick?0:snare?-.08:.28)
  }
 }
 // Degrees are relative to the tonic, using a minor scale with a bright sixth on the turnaround.
 const tonic=sea?50:52,scale=[0,2,3,5,7,8,10]
 const pitch=d=>tonic+scale[(d%7+7)%7]+12*Math.floor(d/7)
 const chords=sea?[0,-2,-4,-1,0,2,-2,-3]:[-2,-1,0,2,-2,-1,-3,0]
 const theme=sea?[
 [11,0,10,9,0,7,6,0,0,4,0,0],[5,0,7,9,0,0,10,0,9,7,0,0],
 [8,0,9,10,0,12,11,0,0,9,0,0],[6,0,0,8,0,0,10,0,9,8,0,0],
 [7,0,0,11,0,10,9,0,0,6,0,7],[9,0,11,13,0,0,12,0,11,9,0,0],
 [10,0,9,7,0,0,5,0,7,9,0,0],[8,0,0,6,0,4,6,0,0,0,0,0]
 ]:[
 [7,0,0,9,0,11,0,0,12,0,11,0,9,0,7,0],[6,0,0,0,8,0,9,0,10,0,0,8,0,6,0,0],
 [7,0,0,4,0,7,0,9,11,0,0,0,9,0,7,0],[9,0,0,0,0,0,6,0,4,0,0,0,0,0,0,0],
 [5,0,0,7,0,9,0,0,12,0,0,11,0,9,0,0],[10,0,8,0,6,0,0,8,0,10,0,0,12,0,13,0],
 [11,0,0,9,0,8,0,0,6,0,0,4,0,6,0,0],[7,0,0,0,11,0,0,0,7,0,0,0,0,0,0,0]
 ]
 for(let bar=0;bar<bars;bar++){
  const section=bar>>3,b=bar%8,root=chords[b],at=bar*steps,light=section===2
  const motif=theme[b]
  for(const d of [0,2,4])note(at,pitch(root+d),steps,.068,'pad',(d-2)*.27)
  for(let i=0;i<steps;i++){
   const now=at+i
   if(motif[i]&&(!light||i<steps/2)){
    let len=1
    while(i+len<steps&&!motif[i+len])len++
    const k=pitch(motif[i])
    note(now,k,len*.95,sea?.144:.126,sea||light?'bell':'lead',-.09)
    if(section===3||section===1&&i>=steps/2)note(now,k-12,len*.88,.074,sea?'lead':'bell',.35)
   }
   if(i%2===0||light||section===3){
    const d=(sea?[0,4,7,2,4,7]:[0,2,4,7,9,7,4,2])[i%(sea?6:8)]
    note(now,pitch(root+d+7),1.4,light?.087:.055,sea?'bell':'arp',i%4?.54:-.54)
   }
   if(i%beat===0||!light&&(sea?i%6===5:[3,6,10,14].includes(i))){
    note(now,pitch(root-7+(i%beat?7:0)),light?beat*.94:beat*.49,.235,'bass')
   }
   if(i===0||!light&&(sea?[5,6,9]:[6,8,11]).includes(i))drum(now,0,.45)
   if(!light&&(i===beat||i===beat*3))drum(now,1,.26)
   if(!light&&(i%2===0||section===3))drum(now,2,i%beat===0?.042:.09)
   if((b===7||b===3)&&i>=steps-3)drum(now,1,.098+(i-steps+3)*.045)
  }
 }
 let peak=0,energy=0
 const buf=Buffer.alloc(total*4)
 for(let j=0;j<2;j++){
  const src=j?D:L
  let dc=0,lo=0
  for(let i=0;i<total;i++){
   dc+=.003*(src[i]-dc)
   lo+=.74*(src[i]-dc-lo)
   const val=.93*Math.tanh(lo*1.38)
   energy+=val*val;peak=Math.max(peak,Math.abs(val))
   buf.writeInt16LE(Math.round(32767*val),4*i+j*2)
  }
 }
 console.log(total/R,peak,Math.sqrt(energy/(total*2)))
 fs.writeFileSync('build/'+(sea?'whale':'neon')+'.pcm',buf)
}
