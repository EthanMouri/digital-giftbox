// These are the centers of the actual bulbs in christmas-lit.png, not
// synthetic colored dots. Each patch softly restores the matching unlit
// photographic bulb and its immediate surroundings as the light dims.
export const PHOTO_WIDTH=1672,PHOTO_HEIGHT=941;
export const BULBS=Object.freeze([
 [1440,216,17],[1348,233,19],[1400,239,17],[1490,272,20],
 [1355,326,20],[1455,330,18],[1313,338,20],[1412,344,22],
 [1515,354,20],[1290,359,17],[1569,370,20],[1377,391,21],
 [1476,428,21],[1388,443,20],[1607,461,21],[1316,463,20],
 [1538,464,20],[1247,468,20],[1455,470,21],[1495,473,20],
 [1420,477,19],[1259,502,21],[1333,514,19],[1211,532,20],
 [1617,532,21],[1377,538,20],[1482,538,20],[1429,549,20],
 [1179,550,20],[1562,568,20],[1393,593,21],[1316,594,22],
 [1451,602,20],[1586,603,20],[1285,611,20],[1155,616,20],
 [1192,627,21],[1519,629,21],[1582,665,17],[1450,670,18],
 [1269,687,20]
]);
const noise=n=>((Math.sin(n*127.1+17.3)*43758.5453)%1+1)%1;
// No synchronized switching. Every bulb has its own slow envelope and phase.
// Return fraction of the illuminated bulb to dim; the star is not included.
export function bulbDim(index,time){
 const period=2.6+noise(index+2)*4.3,phase=noise(index+89)*Math.PI*2;
 const wave=(1+Math.sin(time/period*Math.PI*2+phase))*.5;
 const amount=(.46+.43*noise(index+21))*Math.pow(wave,3.3);
 return amount;
}
export class PhotoTwinkle{
 constructor(element){
  this.element=element;this.ctx=element.getContext('2d');this.patches=[];this.last=-Infinity;this.visible=false;
  // Only allocate the small rectangle containing the tree on the right.
  this.area={x:1000,y:180,w:672,h:552};
  const {x,y,w,h}=this.area;
  element.width=w;element.height=h;
  Object.assign(element.style,{left:(x/PHOTO_WIDTH*100)+'%',top:(y/PHOTO_HEIGHT*100)+'%',width:(w/PHOTO_WIDTH*100)+'%',height:(h/PHOTO_HEIGHT*100)+'%'});
  if(!this.ctx)return;const img=new Image();img.onload=()=>{try{this.prepare(img)}catch{this.patches=[]}};img.src=new URL('christmas.png',import.meta.url).href;
 }
 prepare(img){
  this.patches=BULBS.map(([x,y,r])=>{
   const patch=document.createElement('canvas');patch.width=patch.height=r*2;
   const ctx=patch.getContext('2d');if(!ctx)return null;
   ctx.drawImage(img,(x-r)*img.naturalWidth/PHOTO_WIDTH,(y-r)*img.naturalHeight/PHOTO_HEIGHT,r*2*img.naturalWidth/PHOTO_WIDTH,r*2*img.naturalHeight/PHOTO_HEIGHT,0,0,r*2,r*2);
   // Gentle falloff avoids visible rectangular edges and preserves other bulbs.
   const g=ctx.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,'#000');g.addColorStop(.28,'#000');g.addColorStop(.75,'#0005');g.addColorStop(1,'#0000');
   ctx.globalCompositeOperation='destination-in';ctx.fillStyle=g;ctx.fillRect(0,0,r*2,r*2);
   return {patch,x:x-r-this.area.x,y:y-r-this.area.y};
  }).filter(Boolean);
 }
 draw(now,active,reduced){
  if(!this.ctx)return;
  if(!active||reduced||!this.patches.length){if(this.visible){this.ctx.clearRect(0,0,this.area.w,this.area.h);this.visible=false}return}
  if(now-this.last<80)return;
  this.last=now;this.visible=true;
  const c=this.ctx;c.clearRect(0,0,this.area.w,this.area.h);
  for(let i=0;i<this.patches.length;i++){
   const p=this.patches[i];c.globalAlpha=bulbDim(i,now/1000);
   if(c.globalAlpha>.025)c.drawImage(p.patch,p.x,p.y)
  }
  c.globalAlpha=1;
 }
}
