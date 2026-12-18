// Original pixel lettering and beacon for the title screen and Windows launcher.
// Regenerate from the project root with node tools/branding.cjs (requires pngjs).
const fs=require('node:fs'),{PNG}=require('pngjs')
const glyphs={
 S:['1fe','3ff','3ff','380','380','3fe','1ff','007','007','3ff','3ff','3fe'],
 T:['3ff','3ff','3ff','078','078','078','078','078','078','078','078','078'],
 A:['0fc','1fe','3ff','387','387','387','3ff','3ff','3ff','387','387','387'],
 I:Array(12).fill('00f'),
 C:['1fe','3ff','3ff','387','380','380','380','380','387','3ff','3ff','1fe'],
 H:['387','387','387','387','3ff','3ff','3ff','387','387','387','387','387'],
 U:['387','387','387','387','387','387','387','387','387','3ff','3ff','1fe'],
 N:['387','3c7','3c7','3e7','3f7','3f7','3bf','3bf','39f','38f','38f','387'],
 E:['3ff','3ff','3ff','380','3fc','3fc','3fc','380','380','3ff','3ff','3ff'],
 R:['3fe','3ff','3ff','387','387','3ff','3fe','3f8','3bc','39e','38f','387']
}
function pixel(img,x,y,color,w=1,h=1){
 const c=parseInt(color,16)
 for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
  if(i<0||i>=img.width||j<0||j>=img.height)continue
  const k=(i+j*img.width)*4
  img.data.writeUInt32BE(c*256+255,k)
 }
}
const mark=new PNG({width:184,height:65})
function word(s,x,y,face,side){
 const mask=[]
 for(const ch of s){
  glyphs[ch].forEach((row,i)=>{
   for(let j=0;j<10;j++)if(parseInt(row,16)&(512>>j))
    mask.push([x+j*2-(ch==='I'?12:0),i*2])
  })
  x+=ch==='I'?12:24
 }
 for(let depth=5;depth>=0;depth--)for(const [xx,yy] of mask){
  for(let k=0;k<2;k++){
   const i=yy+k
   pixel(mark,xx-Math.floor(i/4),y+i+depth,depth?side[depth-1]:face.find(([end])=>i<=end)[1],2)
  }
 }
}
// A radio diamond with open waves and a lightning cutout.
function beacon(img,x,y){
 const p=(a,b,c,w=1,h=1)=>pixel(img,x+a,y+b,c,w,h)
 for(let i=0;i<10;i++){
  const d=Math.min(8,1+i)
  p(14-d,5+i,'fff7dc',2*d,1)
  p(14-d,24-i,'ffac40',2*d,1)
 }
 for(let i=0;i<8;i++){
  p(15-Math.floor(i/2),7+i,'10112c',3,1)
  p(13-Math.floor(i/2),15+i,'10112c',3,1)
 }
 p(10,14,'10112c',8,2)
 for(let i=-10;i<=10;i++){
  const gap=Math.floor(i*i/19)
  for(const off of [0,5]){
   if(off&&Math.abs(i)>7)continue
   const dx=gap+off
   p(dx,12+i,'64f4ff',2,1);p(26-dx,12+i,'64f4ff',2,1)
  }
 }
}
word('STATIC',52,2,[[11,'fffbee'],[13,'e3fcff'],[21,'b2e9ff'],[23,'77dbff']],['346ca7','346ca7','233569','101029','101029'])
word('HUNTERS',11,32,[[1,'fffbc8'],[10,'ffe58a'],[12,'ffcd61'],[21,'ffac46'],[23,'ff793c']],['cc4755','cc4755','892451','66154b','341438'])
beacon(mark,13,0)
for(const [x,y,c,w] of [[1,46,'ffcd61',14],[0,51,'ffac46',10],[171,37,'ffe58a',12],[167,41,'ffe58a',14],[166,9,'fffbee',15],[165,13,'e3fcff',12]])pixel(mark,x,y,c,w,2)
fs.writeFileSync('pixel/logo.png',PNG.sync.write(mark))
const icon=new PNG({width:32,height:32})
for(let i=0;i<32;i++){
 const inset=Math.max(0,4-Math.min(i,31-i))
 pixel(icon,inset,i,'10112c',32-2*inset)
}
beacon(icon,2,2)
const header=Buffer.alloc(22),png=PNG.sync.write(icon)
header[2]=1;header[4]=1;header[6]=32;header[7]=32;header[10]=1;header[12]=32
header.writeUInt32LE(png.length,14);header[18]=22
fs.writeFileSync('pixel/game.ico',Buffer.concat([header,png]))
