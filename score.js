// Offline chapter loops. An input gesture starts playback; changing rooms
// within a chapter preserves the playback position.
const soundtrack=(()=>{
 const player=new Audio()
 player.loop=true
 player.preload='auto'
 const tracks=['neon','whale']
 let track=0,unlocked=false,pending=false
 function sync(){
  const next=phase&&phase!=='home'&&phase!=='select'&&phase!=='lost'?chapter:0
  if(next!==track){
   player.pause()
   track=next
   if(track)player.src='pixel/audio/'+tracks[track-1]+'.ogg'
  }
  player.volume=prefs.music/100*(systemBox.open ? .29 : phase==='play' ? .66 : .46)
  if(!unlocked||!track||!prefs.music||document.hidden){player.pause();return}
  if(player.paused&&!pending){
   pending=true
   const starting=track
   player.play().catch(()=>{}).finally(()=>{
    pending=false
    if(track!==starting)sync()
   })
  }
 }
 function unlock(){unlocked=true;sync()}
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(systemBox,{attributes:true,attributeFilter:['open']})
 return {sync,player}
})()

// Short percussive sounds share the existing effects bus. Noise has its
// own sequence to avoid changing loot rolls.
let burstBuffer
function percussion(kind){
 if(!prefs.volume)return
 try{
  const ctx=audioBus??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  if(!burstBuffer){
   burstBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.32),ctx.sampleRate)
   const samples=burstBuffer.getChannelData(0)
   let seed=890
   for(let i=0;i<samples.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    samples[i]=seed/2147483648-1
   }
  }
  const [hz,end,seconds,volume]={
   armor:[6800,410,.26,.39],guard:[3100,710,.19,.21],blast:[1250,130,.24,.45],
   swing:[390,4200,.144,.23],cut:[6800,990,.098,.31],rifle:[7700,420,.14,.34],card:[4200,1090,.078,.084],
   rip:[810,5300,.29,.21],dock:[1920,310,.108,.26]
  }[kind]
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime
  source.buffer=burstBuffer;filter.type='bandpass';filter.Q.value=.78
  filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+seconds)
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume*prefs.volume/100,t+(kind==='swing' ? .054 : .004))
  gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
  source.connect(filter).connect(gain).connect(ctx.destination);source.start(t);source.stop(t+seconds)
 }catch{}
}
function accent(s){
 if(s.blade)percussion('cut')
 if(s.broken){percussion('armor');chime(987,.14);chime(1480,.22,.045)}
 else if(s.blocked||s.absorb)percussion('guard')
 else if(s.assist===18||s.n===12||s.n===27)percussion('rifle')
 else if(s.heavy&&!s.blade)percussion('blast')
 if(s.rebuild){chime(220,.45);chime(147,.58,.09)}
 if(s.kill)for(const [i,n] of (s.foe<0?[392,494,587,784]:[330,262,165]).entries())chime(n,.39,.08*i)
}
document.addEventListener('click',e=>{
 if(e.target.closest('.hardware,.pin,.stop:not(:disabled)')){percussion('dock');chime(698,.08,.035)}
},true)

