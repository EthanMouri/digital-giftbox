import {printFor,printFace,isPrint} from './artwork.js';
import {expandedRibbon,expandedTag,expandedBowPreview} from './holiday-art.js';
import {PAPERS,RIBBONS,BOWS,TAGS,lookup} from './catalog.js';
export function canvas(w=512,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const TAU=Math.PI*2;
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const line=(c,pts,color,width=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()};
const shape=(c,pts,color)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()};
const circle=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const ell=(c,x,y,rx,ry,a,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()};
const star=(c,x,y,r,color,inner=.42,n=5)=>{let pts=[];for(let i=0;i<n*2;i++){let a=-Math.PI/2+i*Math.PI/n,rr=i%2?r*inner:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}shape(c,pts,color)};
const leaf=(c,x,y,a,s,color)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-17,-13,-14,-29,0,-44);c.bezierCurveTo(16,-25,17,-12,0,0);c.fill();line(c,[[0,-3],[0,-35]],'#f8e5bf55',1);c.restore()};
function spruce(c,x,y,s,col='#32604b',snow=false){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#72513a';c.fillRect(-4,18,8,18);for(let i=0;i<4;i++){let yy=-48+i*18,w=13+i*9;shape(c,[[0,yy-17],[-w,yy+14],[-w*.38,yy+10],[-w*1.05,yy+22],[w*1.05,yy+22],[w*.38,yy+10],[w,yy+14]],col);if(snow)line(c,[[-w*.6,yy+12],[-w*.25,yy+9],[0,yy+11],[w*.36,yy+8]],'#eef1dc',2)}c.restore()}
function holly(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);for(let i=0;i<5;i++)leaf(c,0,0,-1.7+i*.78,.8+i%2*.2,i%2?'#426d46':'#254d3a');for(let i=0;i<3;i++){circle(c,Math.cos(i*2.09)*9,Math.sin(i*2.09)*8,7,'#ad3440');circle(c,Math.cos(i*2.09)*9-2,Math.sin(i*2.09)*8-2,1.7,'#f4c0a0')}c.restore()}
function snowflake(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);for(let a=0;a<6;a++){c.save();c.rotate(a*Math.PI/3);line(c,[[0,0],[0,-36]],col,1.9);for(let yy of [-14,-24]){line(c,[[-8,yy-7],[0,yy],[8,yy-7]],col,1.7)}circle(c,0,-36,2,col);c.restore()}circle(c,0,0,3,col);c.restore()}
function candy(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.rotate(.24);c.beginPath();c.moveTo(-13,35);c.lineTo(-13,-16);c.bezierCurveTo(-13,-45,25,-45,25,-18);c.strokeStyle='#fff4e4';c.lineWidth=15;c.lineCap='round';c.stroke();c.save();c.clip();c.restore();c.beginPath();c.moveTo(-13,35);c.lineTo(-13,-16);c.bezierCurveTo(-13,-45,25,-45,25,-18);c.strokeStyle='#be3546';c.setLineDash([7,10]);c.lineWidth=13;c.stroke();c.setLineDash([]);c.restore()}
function cabin(c,x,y,s,ink='#964b43'){c.save();c.translate(x,y);c.scale(s,s);shape(c,[[-36,4],[-36,40],[36,40],[36,4]],'#f0d6af');shape(c,[[-43,2],[0,-37],[43,2]],ink);line(c,[[-42,1],[0,-37],[42,1]],'#f9f3e8',5);c.fillStyle='#624f42';c.fillRect(-8,17,16,23);for(let a of [-24,22]){c.fillStyle='#6b786f';c.fillRect(a-7,11,14,14);line(c,[[a,11],[a,25]],'#eddeb9',1.7);line(c,[[a-7,18],[a+7,18]],'#eddeb9',1.7)}c.fillStyle=ink;c.fillRect(13,-40,11,22);line(c,[[-40,40],[40,40]],'#fff8e6',4);c.restore()}
function motif(c,m,p){const a=p.ink;switch(m){
 case 'hats':shape(c,[[-33,15],[-15,-22],[2,-43],[31,-6],[22,19]],'#b72b3d');ell(c,-4,18,35,10,.06,'#fff1d8');circle(c,22,-14,12,'#fff5e3');line(c,[[-26,8],[-11,-20]],'#e96b66',2);break;
 case 'trees':spruce(c,0,2,.98,a);star(c,0,-65,7,'#cead66');for(let i=0;i<8;i++){let y=-24+i*7,x=Math.sin(i*2.8)*Math.max(6,(y+40)*.48);circle(c,x,y,2.6,i%2?'#ae3547':'#d3a451')}break;
 case 'deer':ell(c,0,16,31,16,0,'#a9784b');ell(c,15,-2,13,23,-.35,'#bc8953');ell(c,25,-9,20,13,.12,'#c1905a');ell(c,31,-7,11,9,0,'#dbb78a');circle(c,42,-7,5,'#c62f42');circle(c,24,-14,2.8,'#382b23');ell(c,9,-25,8,16,-.6,'#a6774c');for(let x of [-20,-7,15,24])line(c,[[x,23],[x+1,42],[x+5,44]],'#704c35',4);line(c,[[14,-26],[6,-43],[-4,-49],[6,-43],[10,-55]],'#79533b',3);line(c,[[26,-23],[31,-42],[27,-53],[31,-42],[41,-48]],'#79533b',3);ell(c,-31,8,10,5,-.45,'#ddba8d');circle(c,-7,12,2,'#f2d4a4');circle(c,-14,9,2,'#f2d4a4');break;
 case 'snowmen':circle(c,0,23,29,'#fdf7e9');circle(c,0,-10,21,'#fff9ed');c.fillStyle='#294b59';c.fillRect(-16,-34,32,14);c.fillRect(-24,-23,48,7);line(c,[[-17,5],[17,5]],'#b54a46',7);line(c,[[10,8],[16,25]],'#b54a46',7);circle(c,-7,-12,2,'#31424a');circle(c,7,-12,2,'#31424a');shape(c,[[0,-7],[17,-3],[0,-1]],'#db8748');for(let y of [18,31])circle(c,0,y,3,'#416168');line(c,[[-22,17],[-38,0],[-40,-8]],'#94694a',2);line(c,[[22,17],[37,0],[40,-8]],'#94694a',2);break;
 case 'snowflakes':snowflake(c,0,0,1.2,a);break;
 case 'canes':candy(c,0,0,1);holly(c,-25,30,.47);break;
 case 'ginger':{const col='#a86436';circle(c,0,-30,20,col);line(c,[[-32,-10],[0,-3],[32,-10]],col,21);line(c,[[-16,36],[0,5],[16,36]],col,22);ell(c,0,5,19,26,0,col);for(let y of [-4,11,25])circle(c,0,y,3,'#f4e2c2');circle(c,-6,-32,2.8,'#fff0cc');circle(c,6,-32,2.8,'#fff0cc');line(c,[[-5,-23],[0,-21],[5,-23]],'#fff0cc',2);line(c,[[-35,-10],[-29,-5],[-24,-11]],'#fff0cc',2);line(c,[[24,-11],[29,-5],[35,-10]],'#fff0cc',2);break}
 case 'ornaments':{line(c,[[0,-60],[0,-31]],'#dabc7c',1.8);c.fillStyle='#b89553';c.fillRect(-9,-33,18,8);let gr=c.createRadialGradient(-14,-15,2,0,5,40);gr.addColorStop(0,'#f4d2a1');gr.addColorStop(.35,'#bd5257');gr.addColorStop(1,'#6d273b');ell(c,0,5,29,34,0,gr);for(let y of [-9,0,9])line(c,[[-25,y],[-8,y+7],[8,y-5],[25,y]],'#e7b96f',1.2);star(c,0,20,8,'#f1cf8b');break}
 case 'holly':holly(c,0,0,1.15);break;
 case 'stars':star(c,0,0,32,a,.34,8);star(c,0,0,18,'#f6df9d',.27,4);break;
 case 'village':cabin(c,0,4,.84);spruce(c,-43,17,.52,'#507769',true);spruce(c,43,17,.57,'#507769',true);break;
 case 'toile':spruce(c,-21,7,.76,a);spruce(c,21,18,.52,a);cabin(c,0,25,.47,a);for(let i=-35;i<=32;i+=7)line(c,[[i,49],[i+3,45]],a,.7);break;
 case 'forest':spruce(c,-24,-2,.89,'#748e77',true);spruce(c,24,10,.8,'#496e59',true);spruce(c,0,25,.64,'#8ea38b',true);break;
 case 'nutcracker':{c.fillStyle='#263a48';c.fillRect(-17,-44,34,21);c.fillStyle='#c3a365';c.fillRect(-18,-29,36,4);c.fillStyle='#e0b08d';c.fillRect(-15,-24,30,20);circle(c,-6,-17,2,'#48332a');circle(c,6,-17,2,'#48332a');line(c,[[-10,-10],[0,-6],[10,-10]],'#f6e7cf',3);c.fillStyle='#a5313e';c.fillRect(-19,-4,38,32);for(let x of [-25,25]){line(c,[[x,0],[x,25]],'#a5313e',11);line(c,[[x,20],[x,27]],'#e4bc75',3)}for(let x of [-9,9]){line(c,[[x,27],[x,51]],'#263a48',10);line(c,[[x-4,51],[x+5,51]],'#4e3634',5)}for(let y of [4,12,20]){line(c,[[-12,y],[12,y]],'#e4bc75',2);circle(c,0,y,2.3,'#f2d599')}break}
 case 'flowers':{for(let i=0;i<7;i++)leaf(c,0,0,i*TAU/7,.8,'#426951');for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);leaf(c,0,0,0,.71,i%2?'#c4474e':'#9f2c40');c.restore()}for(let i=0;i<7;i++)circle(c,Math.cos(i*.9)*6,Math.sin(i*.9)*6,2.4,'#e2bc68');break}
 case 'bells':{for(let j of [-1,1]){c.save();c.translate(j*17,6);c.rotate(j*.23);let g=c.createLinearGradient(-20,0,20,0);g.addColorStop(0,'#a47738');g.addColorStop(.45,'#f5d998');g.addColorStop(1,'#c18d43');c.fillStyle=g;c.beginPath();c.moveTo(-20,22);c.quadraticCurveTo(-12,5,-11,-12);c.bezierCurveTo(-10,-38,11,-38,12,-12);c.quadraticCurveTo(12,6,20,22);c.closePath();c.fill();ell(c,0,22,20,5,0,'#8a5c30');circle(c,0,26,5,'#d9b675');c.restore()}holly(c,0,-27,.55);break}
 default:star(c,0,0,26,a)
}}
function grain(c,w,h,seed,amount=.11){const rr=rng(seed);c.save();for(let i=0;i<w*h/35;i++){c.fillStyle=rr()<.5?'rgba(255,255,240,'+amount+')':'rgba(40,33,21,'+(amount*.55)+')';c.fillRect(rr()*w,rr()*h,rr()*1.8+.4,rr()*1.5+.4)}c.restore()}
const tiles=new Map();
function cacheTile(id,cv){tiles.delete(id);tiles.set(id,cv);if(tiles.size>28)tiles.delete(tiles.keys().next().value);return cv}
export function paperTile(id){id=+id;if(tiles.has(id))return cacheTile(id,tiles.get(id));let p=lookup(PAPERS,id)||PAPERS[0],cv=canvas(512),c=cv.getContext('2d');if(p.expanded)return printFor(id);c.fillStyle=p.bg;c.fillRect(0,0,512,512);const r=rng(id*721);
 if(p.motif==='plaid'){for(let k=0;k<512;k+=128){c.fillStyle='#17392daa';c.fillRect(k+14,0,40,512);c.fillRect(0,k+14,512,40);c.fillStyle='#e5be6b99';c.fillRect(k+3,0,3,512);c.fillRect(0,k+3,512,3);c.fillStyle='#f1d4ad44';c.fillRect(k+65,0,13,512);c.fillRect(0,k+65,512,13)}}
 else if(p.motif==='stripe'){c.save();c.translate(256,256);c.rotate(-Math.PI/4);for(let i=-800;i<800;i+=512/Math.SQRT2/4){c.fillStyle=p.ink;c.fillRect(i,-800,32,1600);c.fillStyle='#e59393';c.fillRect(i+38,-800,5,1600);c.fillStyle='#cfac6b';c.fillRect(i+68,-800,3,1600)}c.restore()}
 else if(p.motif==='lights'){for(let row=-1;row<4;row++){let y=row*128+50;c.strokeStyle='#789a70';c.lineWidth=3;c.beginPath();c.moveTo(-64,y);for(let k=-1;k<9;k++)c.quadraticCurveTo(k*64+32,y+(k%2?30:-30),k*64+64,y);c.stroke();for(let k=-1;k<9;k++){let x=k*64+27,dy=k%2?-13:13;c.save();c.translate(x,y+dy);c.rotate(k%2?-.45:.45);let col=['#e85a54','#53b67d','#5e9cde','#efd177'][(k+row*3+20)%4];let g=c.createRadialGradient(0,12,1,0,12,25);g.addColorStop(0,col+'66');g.addColorStop(1,col+'00');circle(c,0,12,25,g);c.fillStyle='#b5a36b';c.fillRect(-5,-4,10,10);ell(c,0,16,7,13,0,col);ell(c,-2,12,2,6,0,'#fff9dcaa');c.restore()}}}
 else if(p.motif==='nordic'){for(let y=0;y<512;y+=64){for(let x=0;x<512;x+=64){if(y%128===0)snowflake(c,x+32,y+32,.55,p.ink);else{shape(c,[[x+32,y+6],[x+56,y+32],[x+32,y+58],[x+8,y+32]],p.ink);shape(c,[[x+32,y+20],[x+44,y+32],[x+32,y+44],[x+20,y+32]],p.bg)}}line(c,[[0,y],[512,y]],'#e7c4aa',2)}}
 else{
  const wrapDraw=(xx,yy,paint)=>{xx=((xx%512)+512)%512;yy=((yy%512)+512)%512;for(let dx of [-512,0,512])for(let dy of [-512,0,512]){if(xx+dx<-75||xx+dx>587||yy+dy<-75||yy+dy>587)continue;c.save();c.translate(xx+dx,yy+dy);paint();c.restore()}};
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
   let xx=x*128+(y%2?64:0)+64,yy=y*128+64,angle=(r()-.5)*.38,sz=.84+r()*.20;
   wrapDraw(xx,yy,()=>{c.rotate(angle);c.scale(sz,sz);motif(c,p.motif,p)});
   let ax=xx+((y%2)?-35:35),ay=yy+62,aa=(r()-.5)*.6;
   wrapDraw(ax,ay,()=>{c.rotate(aa);
    if(['holly','flowers','bells','canes'].includes(p.motif)){for(let i=0;i<3;i++)leaf(c,0,0,-1+i*.8,.35,i%2?'#55765a':'#8d9b70');circle(c,2,-2,3,'#b04148')}
    else if(['forest','village','toile','trees'].includes(p.motif)){spruce(c,0,0,.37,p.ink,true)}
    else if(['snowmen','snowflakes'].includes(p.motif)){snowflake(c,0,0,.32,p.ink)}
    else if(['ornaments','stars','nutcracker'].includes(p.motif)){star(c,0,0,9,'#d3aa68',.42,4);circle(c,-12,3,1.8,'#e0bd80');circle(c,10,-3,1.5,'#e0bd80')}
    else if(p.motif==='ginger'){star(c,0,0,10,'#a86436',.55,5);star(c,0,0,5,'#f4e3c4',.55,5)}
    else{star(c,0,0,8,p.ink+'aa',.4,4);circle(c,10,7,1.8,p.ink+'aa')}
   })
  }
  for(let i=0;i<64;i++){let x=r()*512,y=r()*512,sz=r()*1.7+1.2;circle(c,x,y,sz,p.ink+'44')}
 }
 grain(c,512,512,id*1083,.10);return cacheTile(id,cv)}
// One unfolded band: front → right → back → left. Top and bottom
// are attached to the front edge. The last overlap is the physical seam.
export function drawPaper(target,id,custom,fit='repeat',scale=1,faceW=1.5,faceH=1.5,face=0,dims=[faceW,faceH,faceW]){
 const ctx=target.getContext('2d'),w=target.width,h=target.height,src=custom||paperTile(id);ctx.clearRect(0,0,w,h);
 if(custom&&fit==='single'){let ratio=Math.max(faceW/src.width,faceH/src.height)*Math.max(1,scale),dw=src.width*ratio*w/faceW,dh=src.height*ratio*h/faceH;ctx.drawImage(src,(w-dw)/2,(h-dh)/2,dw,dh);return}
 const [bw,bh,bd]=dims, offsets=[[0,0],[bw+bd,0],[bw,0],[2*bw+bd,0],[0,-bd],[0,bh]], [ox,oy]=offsets[face]||[0,0];
 const tw=Math.max(.10,(custom?1.25:isPrint(id)?1.38*Math.min(1.45,(lookup(PAPERS,id)?.tileScale||1.5)/1.45):.96)*scale),th=tw*src.height/src.width;
 ctx.save();ctx.scale(w/faceW,h/faceH);ctx.translate(-ox,-oy);ctx.imageSmoothingQuality='high';
 // Each face samples exactly the same coordinate system, not a fresh image crop.
 for(let y=Math.floor(oy/th)*th;y<oy+faceH;y+=th)for(let x=Math.floor(ox/tw)*tw;x<ox+faceW;x+=tw)ctx.drawImage(src,x,y,tw+.0005,th+.0005);
 ctx.restore();
}
export function ribbonTexture(id,kind='ribbon'){let cv=canvas(256,512),c=cv.getContext('2d'),d=lookup(kind==='bow'?BOWS:RIBBONS,id)||RIBBONS[0];if(d.expanded){expandedRibbon(c,d,printFor(id),kind);return cv}let g=c.createLinearGradient(0,0,256,0);g.addColorStop(0,d.color);g.addColorStop(.20,d.color);g.addColorStop(.45,d.finish==='velvet'?d.color:'#ffffff');g.addColorStop(.49,d.color);g.addColorStop(.84,d.color);g.addColorStop(1,'#302525');c.fillStyle=d.color;c.fillRect(0,0,256,512);c.globalAlpha=d.finish==='velvet'?.08:.23;c.fillStyle=g;c.fillRect(0,0,256,512);c.globalAlpha=1;
 if(['stripe','candy','plaid'].includes(d.finish)){c.save();c.translate(128,256);c.rotate(-.65);for(let i=-500;i<500;i+=70){c.fillStyle=d.finish==='candy'?'#f5ead5':d.finish==='plaid'?'#285447aa':'#e6c77b';c.fillRect(i,-500,20,1000)}c.restore()}
 if(d.finish==='snow'){for(let y=25;y<512;y+=75)for(let x=30;x<256;x+=85)snowflake(c,x,y,.33,'#7299a6')}
 if(d.finish==='edge'||d.finish==='metal'){c.fillStyle='#e5bc70';c.fillRect(6,0,4,512);c.fillRect(246,0,4,512)}
 grain(c,256,512,id*992,d.finish==='velvet'?.25:.15);return cv}
export function tagTexture(id,from='From',to='To'){let d=lookup(TAGS,id)||TAGS[0],cv=canvas(432,300),c=cv.getContext('2d');if(d.expanded){expandedTag(c,d,from,to,paperTile(d.paperId));return cv}c.fillStyle=d.bg;c.strokeStyle=d.ink;c.lineWidth=4;
 c.beginPath();if(d.shape===1){c.roundRect(7,7,418,286,30)}else if(d.shape===2){c.moveTo(48,7);c.lineTo(425,7);c.lineTo(425,293);c.lineTo(48,293);c.lineTo(7,238);c.lineTo(7,62);c.closePath()}else{c.roundRect(7,7,418,286,12)}c.fill();c.stroke();
 c.strokeStyle=d.ink+'99';c.lineWidth=1.5;c.strokeRect(22,22,388,256);circle(c,28,150,7,'#694a30');c.save();c.translate(363,56);c.scale(.58,.58);if(d.motif==='holly')holly(c,0,0,1);else if(d.motif==='snow')snowflake(c,0,0,1.1,d.ink);else if(d.motif==='trees')spruce(c,0,0,.75,d.ink);else if(d.motif==='flower')motif(c,'flowers',{ink:d.ink});else if(d.motif==='ornament')motif(c,'ornaments',{ink:d.ink});else star(c,0,0,31,d.ink,.4,5);c.restore();
 c.fillStyle=d.ink;c.font='600 19px Georgia';c.textAlign='left';c.fillText('TO',52,82);c.fillText('FROM',52,182);function write(text,y){let v=text||'—';c.font='italic 39px Georgia';while(c.measureText(v).width>340&&parseFloat(c.font.match(/\d+/)[0])>18)c.font=c.font.replace(/\d+px/,n=>parseInt(n)-1+'px');c.fillText(v.slice(0,45),52,y,340)}write(to,128);write(from,229);grain(c,432,300,id*338,.08);return cv}
export function thumbnail(kind,id){if(kind==='paper')return paperTile(id);if(kind==='ribbon')return ribbonTexture(id,kind);if(kind==='bow'){let d=lookup(BOWS,id),cv=canvas(320,260),c=cv.getContext('2d');if(d.expanded){expandedBowPreview(c,d,ribbonTexture(id,'bow'));return cv}c.fillStyle='#e8e2d6';c.fillRect(0,0,320,260);let gr=c.createLinearGradient(0,60,0,210);gr.addColorStop(0,d.color);gr.addColorStop(.44,d.color);gr.addColorStop(.5,'#fff5e2');gr.addColorStop(.56,d.color);gr.addColorStop(1,d.color);c.save();c.translate(160,120);c.shadowColor='#3e342a55';c.shadowBlur=8;c.shadowOffsetY=8;for(let j of [-1,1]){c.save();c.scale(j,1);c.fillStyle=d.color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(30,-68,126,-80,130,-19);c.bezierCurveTo(135,32,44,35,0,0);c.fill();c.globalAlpha=.4;c.fillStyle=gr;c.fill();c.globalAlpha=1;c.beginPath();c.moveTo(0,10);c.lineTo(50,100);c.lineTo(72,76);c.lineTo(99,82);c.lineTo(38,4);c.closePath();c.fillStyle=d.color;c.fill();c.restore()}c.shadowBlur=0;c.fillStyle=d.color;c.beginPath();c.roundRect(-23,-18,46,37,9);c.fill();c.globalAlpha=.35;c.fillStyle=gr;c.fill();c.restore();return cv}return tagTexture(id,'Gift giver','Someone special')}
