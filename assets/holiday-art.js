// Illustrated Christmas collection. No retailer images are imported or traced.
const T=Math.PI*2,WHITE='#fff5e3',GREEN='#28694c',RED='#c63043',GOLD='#d6ad65';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()};
const oval=(c,x,y,w,h,col,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.fill()};
function poly(c,pts,col,stroke=null,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(c,pts,col,w=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function curve(c,col,w,fn){c.beginPath();fn(c);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function path(c,col,fn,stroke=null,w=1){c.beginPath();fn(c);c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function rect(c,x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function at(c,x,y,s,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function star(c,r,col,n=5,inner=.38){let pts=[];for(let i=0;i<n*2;i++){let a=-Math.PI/2+i*Math.PI/n,rr=i%2?r*inner:r;pts.push([Math.cos(a)*rr,Math.sin(a)*rr])}poly(c,pts,col)}
function tagPath(c,shape){
 c.beginPath();
 if(shape==='oval'){c.ellipse(216,150,207,141,0,0,T)}
 else if(shape==='ornament'){c.moveTo(42,126);c.bezierCurveTo(42,59,102,28,191,16);c.lineTo(191,7);c.lineTo(241,7);c.lineTo(241,16);c.bezierCurveTo(340,26,421,67,421,150);c.bezierCurveTo(421,236,344,290,216,290);c.bezierCurveTo(88,290,11,236,11,150);c.quadraticCurveTo(11,135,42,126)}
 else if(shape==='shield'){c.moveTo(25,16);c.lineTo(407,16);c.lineTo(407,187);c.quadraticCurveTo(370,250,216,293);c.quadraticCurveTo(62,250,25,187)}
 else if(shape==='arch'){c.moveTo(45,290);c.lineTo(45,108);c.bezierCurveTo(45,-20,387,-20,387,108);c.lineTo(387,290)}
 else if(shape==='banner'){c.moveTo(10,15);c.lineTo(422,15);c.lineTo(399,150);c.lineTo(422,285);c.lineTo(10,285);c.lineTo(33,150)}
 else if(shape==='heritage'){c.moveTo(54,9);c.lineTo(411,9);c.quadraticCurveTo(422,9,422,22);c.lineTo(422,279);c.quadraticCurveTo(422,290,410,290);c.lineTo(54,290);c.lineTo(9,243);c.lineTo(9,57)}
 else if(shape==='ticket'){c.moveTo(25,10);c.lineTo(405,10);c.lineTo(405,27);c.quadraticCurveTo(405,42,422,42);c.lineTo(422,258);c.quadraticCurveTo(405,258,405,290);c.lineTo(25,290);c.lineTo(25,273);c.quadraticCurveTo(25,258,10,258);c.lineTo(10,42);c.quadraticCurveTo(25,42,25,10)}
 else if(shape==='scallop'||shape==='stamp'){let n=shape==='stamp'?16:8;c.moveTo(20,15);for(let i=0;i<n;i++)c.quadraticCurveTo(20+(i+.5)*392/n,1,20+(i+1)*392/n,15);for(let i=0;i<10;i++)c.quadraticCurveTo(428,15+(i+.5)*270/10,412,15+(i+1)*270/10);for(let i=n;i>0;i--)c.quadraticCurveTo(20+(i-.5)*392/n,299,20+(i-1)*392/n,285);for(let i=10;i>0;i--)c.quadraticCurveTo(3,15+(i-.5)*270/10,20,15+(i-1)*270/10)}
 else c.roundRect(10,10,412,280,12);
 c.closePath()
}
// Trim and stationery are drawn from the same print plates as the papers.
// A few graphic ribbons are woven in color instead of using a picture panel.
function cover(c,img,x,y,w,h,fx=.5,fy=.5) {
 const z=Math.max(w/img.width,h/img.height)
 c.drawImage(img,(img.width-w/z)*fx,(img.height-h/z)*fy,w/z,h/z,x,y,w,h)
}
function glaze(c,x0,y0,x1,y1,stops){
 const g=c.createLinearGradient(x0,y0,x1,y1)
 for(const [t,col] of stops)g.addColorStop(t,col)
 return g
}
export function expandedRibbon(c,d,art,kind){
 const r=rng(d.id*369),skin=d.finish,selvage=d.id%4,print=d.print
 const metal=skin==='metal',velvet=skin==='velvet'
 const base=d.color,accent=d.accent,trim=d.secondary
 rect(c,0,0,256,512,base)
 if(print==='star'){
   // Three distinct metallic brocades with mixed-scale embroidered stars.
   const phases={45:[.2,1,.3],62:[.85,1.7,.5],100:[1.9,2.4,.7]}
   const [phase,freq,scale]=phases[d.id]||[0,1,.5]
   for(let j=0;j<13;j++){
     const x=128+Math.cos(phase+j*freq)*65,y=20+j*39
     at(c,x,y,1,phase+j*.24,()=>star(c,j%3?12:22+scale*10,accent,j%3?4:8,.29))
     at(c,256-x,y+14,1,.15,()=>star(c,7,WHITE,4,.21))
   }
   for(let i=0;i<210;i++)dot(c,14+r()*228,r()*512,r()*1.5,accent)
   for(let x of [12,18,236,242])rect(c,x,0,2,512,accent)
 }else if([23,61,97].includes(d.id)){
   c.save();c.translate(128,256);c.rotate(-Math.PI/2)
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=d.id===61?'#872c35':accent
   c.font='italic 64px Georgia,serif';c.fillText(d.id===97?'Joyeux Noël':'Merry Christmas',0,0,422)
   for(let s of [-1,1]){
    line(c,[[-256,s*90],[256,s*90]],trim,4)
    for(let j=-3;j<=3;j++)at(c,j*70,s*66,1,0,()=>star(c,j%2?7:13,accent,4,.26))
   }c.restore()
 }else if(print==='glitter'){
   for(let i=0;i<9000;i++)dot(c,r()*256,r()*512,.2+r()*1.6,[trim+'80',accent+'a0','#fff4c666','#60361140'][i%4])
   for(let i=0;i<24;i++)at(c,r()*256,r()*512,.35+r()*.8,0,()=>star(c,7,WHITE,4,.17))
 }else if(print==='stitch'){
   for(let x of [27,229]){
     c.setLineDash([9,6]);line(c,[[x,0],[x,512]],accent,3);c.setLineDash([])
   }
   if(d.id===39)for(let x of [45,211])rect(c,x,0,6,512,'#cbdee7')
 }else if([22,28,36,44,73,78,83].includes(d.id)){
   c.save();c.translate(128,256);c.rotate([22,73,78].includes(d.id)?-.85:d.id===36?.25:0)
   for(let x=-512;x<512;x+=128){
    rect(c,x,-600,33,1200,accent);rect(c,x+38,-600,5,1200,accent)
    rect(c,x+64,-600,15,1200,trim);rect(c,x+84,-600,3,1200,trim)
   }c.restore()
 }else if([24,26,33,38,45,47,55,62,67,82,94,100].includes(d.id)){
   // A narrower inlaid panel with a broad woven ground.
   const inset=32+selvage*10
   cover(c,art,inset,0,256-2*inset,512,d.id%3*.25+.25)
   for(let x of [inset-7,259-inset])rect(c,x,0,4,512,accent)
 }else{
   const inset=[8,16,24,10][selvage]
   cover(c,art,inset,0,256-inset*2,512,.23+((d.id*17)%55)/100)
   if(skin==='organza')rect(c,0,0,256,512,base+'44')
   if(kind==='bow')rect(c,0,0,256,512,base+'17')
 }
 for(let x=0;x<256;x+=2)rect(c,x,0,1,512,x%4?'#ffffff10':'#16091010')
 for(let y=0;y<512;y+=skin==='grosgrain'?4:skin==='linen'?3:7)rect(c,0,y,256,1,skin==='grosgrain'?'#190b1940':'#00000010')
 if(velvet||skin==='linen'){
  for(let i=0;i<9000;i++)rect(c,256*r(),512*r(),1,1+3*r(),i%2?'#16071121':'#ffedca22')
 }
 const shine=metal?'#fff5d880':velvet?'#ffe8da22':'#ffffef49'
 rect(c,0,0,256,512,glaze(c,0,0,256,0,[[0,'#13051290'],[.04,'#fffde738'],[.13,'#280f160f'],[.31,shine],[.58,'#ffefd100'],[.79,'#230b1926'],[.96,'#fffad843'],[1,'#1e040c99']]))
 for(let s of [0,1]){
  c.save();if(s){c.translate(256,0);c.scale(-1,1)}
  rect(c,2,0,3,512,metal?'#fee596':accent)
  if(selvage===0||skin==='edge')rect(c,9,0,3,512,trim)
  if(selvage===2||skin==='cotton'){c.setLineDash([5,5]);line(c,[[10,0],[10,512]],trim,2);c.setLineDash([])}
  c.restore()
 }
}

const inkColors=['#164035','#842b35','#273957','#452632','#254c52']
export function expandedTag(c,d,from,to,art){
 const id=d.id,shape=d.shape,ink=inkColors[(id*7+Math.floor(id/10))%5],cream='#fff6e1',gold='#ceaa66'
 const side=['heritage','stamp','ticket'].includes(shape),round=['oval','ornament'].includes(shape)
 const dark=[26,30,32,35,37,39,41,45,50,52,55,60,62,63,64,65,67,68,69,72,76,80,82,84,90,96,100].includes(id)
 const fg=dark?cream:ink,bg=dark?ink:cream
 c.save();tagPath(c,shape);c.clip()
 cover(c,art,0,0,432,300,.5,.4)
 let cx=216,cy=150,span=260,gap=75,header=0
 if(side){
  const right=shape==='ticket'
  const x=right?0:168
  cx=right?137:290;span=200
  rect(c,x,0,264,300,bg)
  const spine=right?260:172
  rect(c,spine,0,4,300,gold)
  c.setLineDash([3,5]);line(c,[[spine+(right?-9:9),0],[spine+(right?-9:9),300]],gold,1.7);c.setLineDash([])
  header=54;cy=168;gap=77
 }else if(round){
  oval(c,216,150,148,96,bg)
  c.beginPath();c.ellipse(216,150,139,87,0,0,T);c.strokeStyle=gold;c.lineWidth=2;c.stroke()
  span=205;gap=69
 }else if(['scallop','arch','postcard'].includes(shape)){
  const y=shape==='postcard'?90:104
  rect(c,0,y,432,300-y,bg);rect(c,0,y,432,4,gold)
  cx=216;cy=y+86;gap=67;span=270
 }else if(shape==='shield'){
  rect(c,55,41,322,170,bg,22);cy=124;gap=70;span=260
  c.strokeStyle=gold;c.lineWidth=1.8;c.beginPath();c.roundRect(61,47,310,158,17);c.stroke()
 }else{
  rect(c,73,35,286,230,bg,shape==='banner'?0:27);header=66;cy=165;gap=75;span=236
  c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(84,45,264,210)
 }
 if(header){
   c.font='bold 15px Georgia,serif';c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(d.greeting,cx,header,span-10)
   line(c,[[cx-45,header+18],[cx+45,header+18]],gold,1.5)
 }
 for(const [i,label,value] of [[-1,'TO',to],[1,'FROM',from]]){
  const y=cy+i*gap/2
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=dark?'#f2cc89':fg;c.font='bold 14px Arial,sans-serif';c.fillText(label,cx,y-19)
  c.fillStyle=fg;c.font=(id%3===0?'bold 30px ':'italic 36px ')+'Georgia,serif'
  c.fillText((value||'—').slice(0,45),cx,y+10,span)
 }
 c.restore();tagPath(c,shape);c.lineWidth=3;c.strokeStyle=gold;c.stroke()
 let x=shape==='arch'||shape==='ornament'?216:42,y=x===216?28:150
 dot(c,x,y,9,gold);dot(c,x,y,6,'#422d20');dot(c,x-1,y-1,3,'#100c09')
}

// Fabric folds are shaded independently across the loops, knot and tails.
export function expandedBowPreview(c,d,texture){
 const g=d.geometry,n=g.loops,r=rng(d.id*71)
 rect(c,0,0,320,260,'#ede8df')
 c.translate(160,n<=4?111:130)
 function fabric(x,y,w,h,knot=false){
  c.save();c.fillStyle=d.color;c.shadowColor='#20100266';c.shadowBlur=8;c.shadowOffsetY=6;c.fill();c.strokeStyle='#46182059';c.lineWidth=1;c.stroke()
  c.shadowColor='transparent';c.clip()
  c.save();c.translate(x+w,y);c.rotate(Math.PI/2);c.drawImage(texture,0,0,h,w);c.restore()
  rect(c,x,y,w,h,glaze(c,x,y,x+w,y,[[0,'#1c0716bf'],[.16,'#14031271'],[.48,'#fff8eb7a'],[.74,'#3a180815'],[.95,'#1c070f80'],[1,'#190b13af']]))
  rect(c,x,y,w,h,glaze(c,x,y,x,y+h,[[0,'#14021691'],[.14,'#fffceb66'],[.46,'#1f041317'],[.77,'#17050d24'],[1,'#1005189c']]))
  c.restore()
 }
 for(let s of [1,-1]){
  c.save();c.scale(s,1)
  const len=Math.min(129,93*g.tail*(1+r()*.16)),w=44*g.width/.2
  c.rotate(s*.075)
  c.beginPath();c.moveTo(-6,4);c.bezierCurveTo(23,19,20,len*.74,len*.6-w*.36,len)
  c.lineTo(len*.6+4,len-27);c.lineTo(len*.6+w*.55,len-17);c.bezierCurveTo(45,len*.5,49,13,15,1);c.closePath()
  fabric(-8,0,160,140);c.restore()
 }
 for(let j=0;j<n;j++){
  const dense=n>4,angle=dense?j*T/n+.11:n===4?[.18,Math.PI-.18,-.36,Math.PI+.36][j]:j?Math.PI+.15:-.19
  const len=(dense?107:132)*(.94+.07*r())*(n===4&&j>1?.84:n===12&&j%2?.72:1)
  const h=(dense?35:43)*g.height
  c.save();c.rotate(angle)
  c.beginPath();c.moveTo(-9,-3);c.bezierCurveTo(len*.38,-h*.48,len*.94,-h*1.7,len,-h*.35)
  c.bezierCurveTo(len*1.15,h*.87,len*.55,h*.99,-7,5);c.closePath()
  fabric(-10,-h*1.3,len*1.23,h*2.5)
  curve(c,'#20091677',3,p=>{p.moveTo(9,2);p.quadraticCurveTo(len*.48,h*.44,len*.87,h*.22)})
  curve(c,'#ffefc789',1.5,p=>{p.moveTo(7,-3);p.quadraticCurveTo(len*.58,-h*.68,len*.84,-h*.54)})
  c.restore()
 }
 c.rotate(-.1);c.beginPath();c.roundRect(-22,-22,44,44,11);fabric(-22,-22,44,44,true)
}
