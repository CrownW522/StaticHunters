let cardFilter=-1
function socketRail(ids,name,kind){
 const rail=document.createElement('div')
 rail.className='sockets'
 for(let i=0;i<2;i++){
  const item=document.createElement('div')
  item.className=ids[i]==null?'empty':'filled'
  item.innerHTML='<i></i>'+kind+' 0'+(i+1)+'　<b>'+(ids[i]==null?'未装配':name(ids[i]))+'</b>'
  rail.append(item)
 }
 $('mapPage').append(rail)
}

const implants=[
 ['钛心泵','生命上限',4,3,2,5,'安装时同步恢复 4 点生命。'],
 ['偏转骨架','开场护盾',2,3,2,2,'每场战斗首回合获得额外护盾。'],
 ['神经准星','首击伤害',2,2,3,1,'每回合首次攻击的第一段获得额外基础伤害。'],
 ['再生滤芯','战后修复',2,2,3,4,'每次获胜后自动恢复生命。']
]
let profiles={}
function growth(){
 return profiles[heroId]??= {cores:0,levels:[0,0,0,0]}
}
function stat(i){return (profiles[heroId]?.levels[i]||0)*implants[i][2]}
const startingLife=46
function vitality(){return startingLife+stat(0)}
function storedLimit(s){return startingLife+implants[0][2]*(s.profiles?.[s.heroId]?.levels?.[0]||0)}
function upgrade(i){
 const data=growth(),[name,,amount,cap,cost]=implants[i]
 if(phase!=='map'||currentTab!=='grow'||!unlocked('grow')||data.cores<cost||data.levels[i]>=cap)return
 learned('grow');data.cores-=cost;data.levels[i]++
 if(!i)heal(amount)
 mapNotice='已安装 '+name+'　等级 '+data.levels[i]
 mapTab('grow')
 checkpoint(true)
}
function workshop(){
 const data=growth()
 configHead('战胜普通敌人、精英、首领分别获得 1、2、3 枚晶核。安装后永久生效，同一存档内两位主角各自保留成长。')
 const grid=document.createElement('div');grid.id='implants'
 const header=document.createElement('div');header.className='sockets'
 header.innerHTML='<div class="filled">'+hero().name+'　生命 '+hp+' / '+vitality()+'</div><div class="filled">◆ 晶核　'+data.cores+'</div>'
 $('mapPage').append(header,grid)
 implants.forEach(([name,prop,amount,cap,price,art,desc],i)=>{
  const level=data.levels[i],full=level===cap
  const b=action('',()=>upgrade(i),full||price>data.cores,'hardware')
  b.dataset.implant=i
  b.style.setProperty('--tier',['#ff89a0','#73ece9','#ffce76','#b8a1ff'][i])
  const value=(i===0?startingLife:0)+stat(i)
  b.innerHTML='<div class="illustration"></div><h3>'+name+'</h3><strong>'+prop+'　'+value+(full?'':' → '+(value+amount))+'</strong><p>'+desc+'</p><div class="solder">'+Array.from({length:cap},(_,k)=>'<i class="'+(k<level?'lit':'')+'"></i>').join('')+'</div><small>'+(full?'已满级':(price>data.cores?'晶核不足':'安装')+'　◆ '+price)+'</small>'
  illustrate(b.firstChild,art);grid.append(b)
 })
}


// Simulate the complete attack before changing either health bar. A boss can
// rebuild armor once, including halfway through a multi-hit card.
let armor=0,fracture=false,secondShell=false
function startArmor(){
 armor=!unlocked('crew')&&chapter===1&&!stage?40:(elite?100:[76,86,98,102][stage])+(chapter===2?24:0)
 secondShell=stage===3
}
function planImpact(strikes){
 let remaining=hull,guard=armor,phaseTwo=secondShell,pressure=flow.pressure
 for(const row of strikes){
  // The first 24 points each turn land at full strength. Once the armor
  // breaks, the rest of this hit and every later hit pass through normally.
  const rate=bufferRate()
  if(guard&&rate&&!row.direct){
   const free=Math.max(0,24-pressure)
   const surplus=Math.max(0,row.damage-free)
   const covered=Math.min(surplus,Math.max(0,guard-free)/(1-rate))
   row.damped=Math.min(row.damage-1,Math.round(covered*rate))
   row.damage-=row.damped
  }
  if(!row.direct)pressure+=row.damage
  let pending=row.damage
  row.absorb=0
  while(pending>0&&remaining>0){
   if(guard>0){
    const used=Math.min(guard,pending)
    pending-=used;guard-=used;row.absorb+=used
    if(!guard)row.broken=true
   }else{
    const limit=phaseTwo?Math.floor(max/2):0
    const loss=Math.min(pending,Math.max(0,remaining-limit))
    remaining-=loss;pending-=loss
    if(phaseTwo&&remaining<=limit){
     phaseTwo=false;guard=chapter===2?88:66;row.rebuild=true
    }
   }
  }
  row.lifeAfter=remaining;row.guardAfter=guard
 }
 return {lifeAfter:remaining,guardAfter:guard,phaseTwo}
}
function armorReadout(value){
 const el=$('armorReadout')
 if(!el)return
 el.textContent=(value?'◈ 装甲 '+value:'◇ 无装甲')+(fracture?'　破甲 · 攻击 −4':'')+(secondShell?'　半血重装':'')
 if(value&&chapter===1&&charged(round))el.textContent+='　重击轮 · 无缓冲'
 if(value&&bufferRate())el.textContent+='　'+(flow.pressure>=24?'缓冲中':'再打 '+(24-flow.pressure)+' 后')+' 减伤 '+Math.round(bufferRate()*100)+'%'
 el.title='装甲存在时，第一章重击轮无缓冲，其他轮次前三回合每回合超过 24 点的伤害依次减免 70%、45%、20%。腐蚀和反击不减免。'
 el.classList.toggle('cracked',fracture)
}

