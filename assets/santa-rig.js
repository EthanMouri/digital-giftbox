// Original, drawn 2D character rig. Each silhouette, joint, prop and expression
// is authored here rather than animating a flattened illustration.
const PI=Math.PI,TAU=PI*2,ink='#492b31',gold='#e8ad53',cream='#fff0ce';
const palette=[
 ['#b46e3f','#7e4435','#f4c892'],['#d18d52','#925436','#ffdbab'],
 ['#ad693f','#723e32','#f2bd8a'],['#c98a55','#8a4c37','#ffdab0'],
 ['#b2794c','#74432d','#f7ca94'],['#d89b62','#995b3d','#ffe0af'],
 ['#b96943','#7f3c31','#f3c58f'],['#ca895a','#875039','#ffe1b1'],
 ['#d49554','#925031','#ffdbad']
];
function path(c,ops,fill,stroke=ink,w=2){c.beginPath();for(const o of ops){const [m,...a]=o;if(m==='M')c.moveTo(...a);else if(m==='L')c.lineTo(...a);else if(m==='Q')c.quadraticCurveTo(...a);else if(m==='C')c.bezierCurveTo(...a);else if(m==='Z')c.closePath()}if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill,stroke=ink,w=2,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function line(c,ops,stroke=ink,w=2){path(c,ops,null,stroke,w)}
function grad(c,x1,y1,x2,y2,a,b){const g=c.createLinearGradient(x1,y1,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function star(c,x,y,r,fill=cream){const p=[];for(let i=0;i<8;i++){let a=i*PI/4-PI/2,v=i%2?r*.23:r;p.push([i?'L':'M',x+Math.cos(a)*v,y+Math.sin(a)*v])}p.push(['Z']);path(c,p,fill,null)}
function bell(c,x,y,r=5){ellipse(c,x,y,r,r*1.05,grad(c,x-r,y-r,x+r,y+r,'#fff1a3','#cf832d'),ink,1.3);line(c,[['M',x-r*.7,y+r*.3],['Q',x,y+r*.65,x+r*.65,y+r*.3]],'#785130',1.2);ellipse(c,x,y+r*.3,r*.17,r*.15,'#523329',null)}
function leg(c,x,y,front,phase,far,color){
 c.save();c.translate(x,y);const swing=Math.sin(phase),knee=Math.cos(phase);
 const a=(front?-.28:.34)+swing*.58,b=(front?.72:-.7)+(.5+.5*knee)*.8*(front?1:-1);
 const seg=(len,width,angle,shade)=>{c.rotate(angle);path(c,[['M',-width/2,-3],['Q',-width*.7,len*.5,-width*.32,len],['L',width*.35,len],['Q',width*.7,len*.48,width/2,-2],['Z']],shade,ink,1.8);c.translate(0,len)};
 seg(24,13,a,color);seg(24,8,b,far?'#775044':'#a96a47');
 c.rotate(-a*.30-b*.25);path(c,[['M',-5,-2],['Q',2,-5,6,0],['L',9,8],['Q',1,11,-7,7],['Z']],far?'#44303b':'#392737',ink,1.5);line(c,[['M',-3,4],['L',6,4]],'#80636a',1.2);c.restore()
}
function antlers(c,far=false){
 c.save();if(far){c.translate(5,4);c.scale(.84,.88)}
 const col=far?'#86584b':'#d4ae7e',w=far?4:4.8;
 const branch=[['M',0,0],['C',-10,-12,-15,-24,-8,-41],['Q',-1,-49,3,-51],['M',-10,-28],['Q',-18,-31,-21,-39],['M',-10,-20],['Q',2,-26,4,-37],['M',-7,-40],['Q',-15,-46,-15,-55]];
 line(c,branch,ink,w+2.2);line(c,branch,col,w);
 c.restore()
}
function reindeer(c,x,y,scale,index,t,still,run=1){
 let [fur,shade,light]=palette[index],phase=still?index*.8:t*10.5*run+index*1.1,bob=still?0:Math.sin(phase)*3.6,lead=index===8;
 c.save();c.translate(x,y+bob);c.scale(scale,scale);c.rotate(still?0:Math.sin(phase)*.028);
 // Far limbs, then nearer limbs, sculpted body and collar.
 leg(c,19,29,false,phase+PI,true,shade);leg(c,80,28,true,phase+.7,true,shade);
 c.save();c.translate(9,17);c.rotate(still?-.1:Math.sin(phase+.9)*.24);path(c,[['M',0,0],['Q',-24,-15,-26,-29],['Q',-5,-30,6,-7],['Z']],fur);path(c,[['M',-25,-28],['Q',-18,-30,-12,-19],['L',-17,-11],['Z']],light,null);c.restore();
 path(c,[['M',4,22],['C',3,-5,18,-13,43,-9],['C',66,-7,76,-15,94,-23],['C',110,-19,107,8,94,26],['C',82,42,45,45,21,40],['Q',5,35,4,22],['Z']],grad(c,16,-8,52,43,fur,shade));
 path(c,[['M',17,33],['Q',45,42,73,32],['Q',85,28,89,21],['Q',84,41,63,43],['Q',35,49,17,36],['Z']],light,null);
 leg(c,25,32,false,phase,false,fur);leg(c,83,31,true,phase+PI*.67,false,fur);
 // A slightly springing neck and expressive articulated head.
 c.save();c.translate(89,0);c.rotate(still?0:Math.sin(phase+.4)*.065);
 path(c,[['M',-12,22],['Q',-4,-4,-1,-28],['Q',5,-45,18,-43],['Q',32,-28,28,-12],['Q',15,5,12,24],['Q',-1,31,-12,22],['Z']],grad(c,0,-40,17,25,fur,shade));
 path(c,[['M',8,-20],['Q',18,-23,24,-18],['Q',12,1,10,21],['Q',4,27,-2,22],['Q',8,6,8,-20],['Z']],light,null);
 c.save();c.translate(13,-38);c.rotate(still?0:Math.sin(phase+.7)*.048);
 // The paired branching antlers, velvet ears, face and muzzle.
 c.save();c.translate(-1,-12);antlers(c,true);c.restore();c.save();c.translate(-12,-12);antlers(c);c.restore();
 path(c,[['M',-11,-11],['Q',-24,-27,-37,-19],['Q',-34,-4,-15,1],['Z']],fur);path(c,[['M',-17,-10],['Q',-25,-20,-32,-17],['Q',-29,-9,-19,-5],['Z']],'#e69d87',null);
 path(c,[['M',-13,-13],['C',-1,-24,20,-19,27,-7],['Q',31,0,39,4],['Q',48,13,38,22],['Q',27,29,9,21],['Q',-6,17,-13,6],['Q',-21,-4,-13,-13],['Z']],grad(c,0,-18,23,26,fur,shade));
 path(c,[['M',16,3],['Q',32,-1,41,6],['Q',48,16,36,22],['Q',21,26,11,16],['Q',8,8,16,3],['Z']],light);
 let blink=!still&&((t+index*.21)%4.7)<.105;
 if(blink)line(c,[['M',5,-3],['Q',12,1,17,-4]],ink,2.5);
 else{ellipse(c,11,-4,7.3,9.7,'#fffbec',ink,1.6);ellipse(c,13,-2,3.6,5.5,'#32242c',null);ellipse(c,14,-5,1.5,1.5,'#fff',null)}
 line(c,[['M',3,-14],['Q',9,-19,17,-15]],ink,2.1);
 line(c,[['M',18,17],['Q',27,22,34,16]],'#764333',1.6);
 if(lead){const g=c.createRadialGradient(42,8,1,42,8,25);g.addColorStop(0,'rgba(255,83,77,.59)');g.addColorStop(.35,'rgba(255,64,45,.4)');g.addColorStop(1,'rgba(255,46,32,0)');ellipse(c,42,8,25,25,g,null);ellipse(c,41,7,7.8,6.6,grad(c,37,2,46,13,'#ff9f87','#cf2338'),ink,1.6);ellipse(c,39,4,2.5,1.8,'#fff9ce',null)}
 else{ellipse(c,41,7,7,5.8,'#56313b',ink,1.8);ellipse(c,39,4.5,2.2,1.5,'#b98280',null)}
 c.restore();
 // Red leather collar folds with the neck, bells swing independently.
 path(c,[['M',-8,-11],['Q',8,-1,24,0],['L',20,10],['Q',5,7,-11,1],['Z']],'#a82e3b');line(c,[['M',-7,-7],['Q',7,1,21,4]],gold,1.8);
 bell(c,3,8+(still?0:Math.sin(phase)*1.1),4.5);bell(c,15,12,4);
 c.restore();path(c,[['M',27,-9],['L',35,-8],['Q',50,13,43,42],['L',36,43],['Q',41,13,27,-9],['Z']],'#a63341');line(c,[['M',30,-7],['Q',44,13,40,41]],gold,1.5);
 c.restore()
}
function gift(c,x,y,w,h,angle,colors){c.save();c.translate(x,y);c.rotate(angle);path(c,[['M',0,0],['L',w,0],['L',w,h],['L',0,h],['Z']],colors[0]);path(c,[['M',-3,-4],['L',w+3,-4],['L',w+3,6],['L',-3,6],['Z']],colors[1]);path(c,[['M',w*.43,-4],['L',w*.57,-4],['L',w*.57,h],['L',w*.43,h],['Z']],colors[2],null);path(c,[['M',w*.5,-4],['C',w*.2,-24,-2,-9,w*.5,-4],['C',w*.9,-25,w+4,-10,w*.5,-4],['Z']],colors[2],ink,1.5);c.restore()}
// Detail is deliberately painted with contour-following paths rather than
// repeated decorations. Keep the face and sleigh legible even at phone scale.
function furEdge(c,points,fill='#fff2dc'){
 for(const [x,y,r] of points)ellipse(c,x,y,r,r*.84,fill,null);
}
function curl(c,x,y,s,angle=0,bright=false){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
 line(c,[['M',-8,-3],['C',-5,-12,8,-9,8,-2],['C',8,5,-2,7,-3,2],['Q',-2,-2,3,0]],bright?'#fff9e9':'#b9a89a',1.45);
 c.restore()
}
function santa(c,phase,still,greeting){
 const fur='#fff6e4',shade='#cdbfb1',red='#dc3c3e',redDark='#8c2637',skin='#f4bd93';
 c.save();c.translate(142,137);c.rotate(still?0:Math.sin(phase*2)*.018);c.scale(1.06,1.06);
 // Rich red velvet coat, black leather belt, tailored seams and fur lapels.
 path(c,[['M',-38,24],['C',-75,31,-80,78,-52,103],['Q',-5,124,53,94],['Q',72,52,39,26],['Z']],grad(c,-40,22,42,106,'#f36457',redDark),ink,2.5);
 path(c,[['M',-50,39],['Q',-70,73,-56,88],['Q',-32,99,-20,86],['Q',-48,69,-45,45],['Z']],'#a82e3b',null);
 line(c,[['M',-56,53],['Q',-63,67,-54,82],['M',43,41],['Q',55,56,54,71]],'#f78772',1.3);
 path(c,[['M',-65,78],['Q',-15,94,49,76],['L',51,92],['Q',-19,112,-64,95],['Z']],grad(c,0,78,0,100,'#4a3b42','#211e29'));
 line(c,[['M',-61,82],['Q',-17,96,46,80]],'#85716b',1.15);
 path(c,[['M',-5,81],['L',19,79],['L',23,99],['L',-3,103],['Z']],grad(c,-5,80,22,99,'#ffdb83','#bd792f'));
 path(c,[['M',1,87],['L',14,85],['L',16,95],['L',2,97],['Z']],'#352832',null);
 line(c,[['M',11,89],['L',23,88]],'#fff0a0',2.1);
 // Velvet wave sleeve, separate glove and cuff attached to the wrist.
 c.save();c.translate(-34,42);let wave=still?-.23:greeting?-.28+Math.sin(phase*8)*.43:-.32+Math.sin(phase*3.8)*.21;c.rotate(wave);
 path(c,[['M',0,9],['Q',-23,8,-40,-21],['Q',-48,-34,-43,-48],['L',-23,-50],['Q',-17,-23,7,-9],['Z']],grad(c,-35,-40,0,20,'#f56355',redDark));
 line(c,[['M',-32,-39],['Q',-29,-20,-14,-8]],'#ff8e78',1.7);
 line(c,[['M',-36,-23],['Q',-28,-14,-22,-12]],'#9a293a',1.6);
 path(c,[['M',-47,-47],['Q',-45,-59,-31,-58],['Q',-17,-57,-19,-44],['Q',-29,-35,-47,-47],['Z']],grad(c,-43,-58,-23,-39,fur,shade));
 furEdge(c,[[-43,-50,4],[-39,-54,4],[-33,-55,4],[-27,-53,4],[-21,-48,3]],'#fffaec');
 c.save();c.translate(-34,-56);c.rotate(still?0:Math.sin(phase*(greeting?9:4))*.19);
 path(c,[['M',-10,4],['Q',-22,-1,-20,-9],['Q',-18,-14,-9,-12],['Q',-19,-25,-10,-30],['Q',-5,-32,-1,-24],['Q',-3,-38,4,-39],['Q',11,-38,11,-25],['Q',15,-32,21,-28],['Q',25,-23,17,-10],['Q',22,-13,26,-8],['Q',29,-1,15,8],['Q',3,16,-10,4],['Z']],grad(c,-12,-30,18,12,'#4b3e4a','#28232d'),ink,2);
 line(c,[['M',-9,-12],['Q',0,-7,1,0],['M',1,-23],['Q',5,-19,6,-14],['M',15,-21],['L',11,-13]],'#77616a',1.2);
 line(c,[['M',-8,1],['Q',4,9,13,3]],'#92766a',.9);c.restore();c.restore();
 // A full head of white hair, curled sideburns, and forehead locks that
 // visibly peek out from beneath the cap.
 path(c,[['M',-46,10],['C',-55,4,-58,-13,-49,-22],['Q',-56,-38,-43,-40],['Q',-43,-53,-28,-48],['Q',-18,-63,-5,-52],['Q',9,-61,20,-49],['Q',37,-53,43,-38],['Q',56,-34,48,-20],['Q',58,-9,45,4],['Q',52,18,40,29],['L',-40,30],['Q',-56,24,-46,10],['Z']],grad(c,-14,-51,16,25,'#fff8e8','#c0b3ac'),ink,2);
 ellipse(c,35,-1,12,15,skin,ink,1.8);ellipse(c,-43,-1,12,15,skin,ink,1.8);
 line(c,[['M',-48,-5],['Q',-41,-11,-41,0],['Q',-48,3,-43,6]],'#c58271',1.3);
 line(c,[['M',39,-6],['Q',33,-8,35,0]],'#c58271',1.3);
 path(c,[['M',-43,-17],['Q',-37,-43,-7,-43],['Q',23,-42,37,-16],['Q',44,12,25,33],['Q',3,48,-24,31],['Q',-45,15,-43,-17],['Z']],grad(c,-20,-36,14,33,'#ffe1b8','#e6a07d'),ink,2);
 // Distinct swooped front curls on top, side curls at both temples.
 path(c,[['M',-45,-15],['Q',-56,-28,-42,-36],['Q',-47,-46,-29,-46],['Q',-24,-55,-13,-45],['Q',-6,-54,4,-46],['Q',16,-51,26,-43],['Q',39,-42,42,-32],['Q',49,-23,39,-12],['Q',36,-23,27,-23],['Q',32,-34,18,-29],['Q',6,-34,0,-26],['Q',-12,-35,-21,-25],['Q',-33,-29,-35,-17],['Z']],grad(c,-12,-45,4,-12,'#fffdf2','#d7cab8'),ink,1.5);
 for(const q of [[-44,-23,.72,-.7],[-49,-9,.65,-1],[-31,-36,.85,-.4],[-9,-41,.82,-.25],[13,-40,.82,.3],[34,-33,.75,.4],[43,-16,.63,1]])curl(c,...q);
 // Rounded cheek shading, laugh lines, friendly eyes and thin gold wire spectacles.
 ellipse(c,-27,7,11,7,grad(c,-32,1,-21,13,'#f4ac93','#dc806f'),null);
 ellipse(c,25,7,10,6,grad(c,20,1,29,13,'#f4ac93','#dc806f'),null);
 const blink=!still&&phase%4.4<.1;
 for(let x of [-19,16]){
  if(blink)line(c,[['M',x-6,-9],['Q',x,-4,x+6,-9]],ink,2.3);
  else{ellipse(c,x,-8,7.2,8.7,'#fff9ea',ink,1.2);ellipse(c,x+1,-7,3.4,5.2,'#587486',null);ellipse(c,x+1.6,-7.1,2.2,3.6,'#282b38',null);ellipse(c,x+2.6,-9.4,1.25,1.25,'#fff',null)}
  line(c,[['M',x-9,-21],['Q',x-3,-28,x+7,-22]],'#fff8e7',6.6);
  line(c,[['M',x-8,-21],['Q',x-3,-24,x+6,-21]],'#d5c4b5',1.05);
  ellipse(c,x,-5.5,12.2,11.5,null,'#91653a',1.7);
  line(c,[['M',x-9,-13],['Q',x-6,-16,x-1,-16]],'#ffdf94',1.4);
 }
 line(c,[['M',-7,-7],['Q',-1,-12,4,-8]],'#91653a',1.7);
 line(c,[['M',-31,-6],['L',-42,-11],['M',28,-7],['L',38,-12]],'#91653a',1.4);
 line(c,[['M',-37,5],['Q',-32,10,-31,15],['M',35,4],['Q',30,11,30,15]],'#b97a69',1.1);
 // Layered beard/sideburns, broad silhouette with distinct curly locks.
 path(c,[['M',-44,-1],['C',-56,7,-58,25,-48,38],['Q',-57,49,-43,54],['Q',-48,65,-34,68],['Q',-33,80,-20,77],['Q',-15,90,-1,83],['Q',12,94,24,81],['Q',39,84,40,69],['Q',53,67,51,52],['Q',64,40,51,29],['Q',57,14,43,4],['Q',31,21,12,24],['Q',-12,28,-28,18],['Z']],grad(c,-15,7,15,87,'#fffdf0','#c4b3a7'),ink,2.2);
 path(c,[['M',-38,22],['Q',-24,34,-19,64],['Q',-7,79,1,67],['Q',8,82,17,69],['Q',29,47,42,28],['Q',35,48,34,65],['Q',20,83,3,83],['Q',-18,83,-35,64],['Z']],'#eee3d1',null);
 for(const q of [[-43,12,.8,-1],[-46,29,.8,-.75],[-38,47,1,-.35],[-27,65,.94,-.2],[-13,73,.9,.1],[6,77,.82,.2],[25,67,.96,.35],[40,49,1,.6],[46,25,.8,1],[-28,30,.95,-.6],[-17,46,1,-.25],[-6,61,.88,-.15],[17,57,.92,.4],[29,35,.84,.65]])curl(c,...q);
 // Bright ridges catch light like individual white locks.
 line(c,[['M',-35,20],['Q',-24,38,-24,49],['M',-10,37],['Q',-3,48,-5,57],['M',36,24],['Q',24,41,21,47]],'#fffdf3',2.4);
 // Lively smiling mouth, voiced timed motion plus separate moustache wings.
 const speaking=greeting&&!still,open=speaking?5+10*Math.abs(Math.sin(phase*12.5)):5;
 path(c,[['M',-13,20],['Q',1,25,15,19],['Q',14,22+open,1,27+open],['Q',-11,25+open,-13,20],['Z']],'#68303d',ink,1.2);
 if(open>7){path(c,[['M',-8,24],['Q',2,27,10,23],['Q',8,31,-8,28],['Z']],'#fff4d8',null);ellipse(c,1,29+open*.5,6,open*.24,'#eb9586',null)}
 ellipse(c,-1,5,12,9,grad(c,-7,-2,5,14,'#f9cc9f','#db8c78'),ink,1.7);ellipse(c,-5,1.2,3.3,2.3,'#ffe2bd',null);
 path(c,[['M',0,12],['C',-10,5,-20,8,-26,14],['Q',-35,23,-44,17],['Q',-38,34,-22,31],['Q',-8,28,0,17],['Q',9,29,23,31],['Q',39,32,44,16],['Q',32,22,27,15],['C',18,8,9,6,0,12],['Z']],grad(c,0,9,0,33,'#fffdf0','#d9cbbb'),ink,1.6);
 line(c,[['M',-4,16],['Q',-18,14,-30,24],['Q',-35,27,-39,23],['M',5,16],['Q',18,13,30,23],['Q',35,27,40,22]],'#b6a597',1.2);
 // Plush folded cap is lifted just enough to show the white hairline.
 c.save();c.translate(-9,-46);c.rotate(still?0:Math.sin(phase*2.1)*.055);
 path(c,[['M',-39,1],['C',-29,-35,-7,-57,13,-60],['C',41,-65,61,-42,66,-18],['Q',48,-25,40,-8],['Q',30,3,31,12],['Z']],grad(c,-22,-55,39,11,'#f35b50','#9d293c'),ink,2.3);
 path(c,[['M',5,-53],['Q',28,-49,40,-20],['Q',38,-37,26,-48],['Z']],'#aa2938',null);
 line(c,[['M',-21,-28],['Q',-7,-50,12,-54],['M',18,-55],['Q',42,-51,53,-34]],'#ff8a73',1.8);
 ellipse(c,65,-18,13,12,grad(c,60,-27,72,-9,'#fffdf1','#dbccbb'),ink,1.5);
 furEdge(c,[[56,-22,4.2],[61,-28,4.7],[69,-26,4],[75,-20,4],[72,-11,4.5],[61,-9,4]],'#fff9e9');
 path(c,[['M',-43,-1],['Q',-25,-9,-7,-6],['Q',14,-8,34,0],['Q',43,8,35,17],['Q',19,22,0,15],['Q',-20,16,-41,14],['Q',-49,8,-43,-1],['Z']],grad(c,0,-8,0,19,'#fffdf2','#d2c2b0'),ink,1.8);
 furEdge(c,[[-41,3,4],[-32,-1,4.5],[-23,-2,4.6],[-14,-1,4.4],[-5,-2,4.5],[5,-1,4.6],[15,-1,4.5],[25,1,4.3],[34,5,4]],'#fffaf0');
 for(let x=-35;x<34;x+=9)line(c,[['M',x,8],['Q',x-1,11,x+2,14]],'#baaa99',.85);
 c.restore();
 // Second hand on reins; suede glove, fur cuff, subtle stitching.
 path(c,[['M',27,48],['Q',51,43,77,60],['Q',81,72,69,76],['Q',48,70,29,69],['Z']],grad(c,30,43,70,77,'#ee5e4e','#a4293b'));
 line(c,[['M',44,55],['Q',58,54,66,62]],'#f99a81',1.3);
 ellipse(c,73,65,10.5,12,grad(c,68,55,79,76,'#fffdf0','#d1c6b7'));
 ellipse(c,82,66,14,10,grad(c,75,58,91,75,'#4d4049','#28222e'),ink,1.9);
 line(c,[['M',77,64],['Q',87,58,92,65]],'#7b6871',1.1);
 c.restore()
}
function gildedStroke(c,ops,width=8){
 line(c,ops,'#432e31',width+3);
 line(c,ops,'#a96c30',width);
 line(c,ops,'#eec36c',width*.69);
 line(c,ops,'#fff1a9',width*.22)
}
function sleigh(c,t,still,greeting){
 c.save();
 // Far runner and supports make this a two-runner sleigh, not a flat sled.
 const farRunner=[['M',20,246],['Q',26,263,49,264],['L',248,264],['Q',282,264,293,245],['Q',300,231,289,230],['Q',279,229,280,239]];
 for(const [x,y] of [[65,224],[215,221]])gildedStroke(c,[['M',x,y],['Q',x+1,y+26,x+13,y+35]],5);
 gildedStroke(c,farRunner,7);
 // Tall upholstered back, red lacquer exterior and polished black trim.
 path(c,[['M',9,187],['Q',1,173,6,155],['Q',-4,145,5,128],['Q',17,119,29,130],['Q',36,146,40,168],['Q',97,176,155,178],['L',242,169],['Q',255,162,258,143],['Q',259,132,270,135],['Q',288,139,287,160],['L',278,201],['L',13,223],['Z']],grad(c,1,128,263,214,'#862a38','#502735'),ink,2.5);
 gildedStroke(c,[['M',9,145],['Q',2,134,13,132],['Q',23,131,27,149],['Q',35,166,46,173]],3.7);
 path(c,[['M',24,176],['Q',105,183,206,177],['Q',249,175,263,165],['L',267,192],['Q',179,207,47,199],['Z']],grad(c,50,174,51,201,'#9b4637','#532d34'),ink,1.7);
 for(let i=0;i<6;i++){let x=62+i*25;ellipse(c,x,187+Math.sin(i)*2,2.7,2.3,'#d9a269','#5c3537',.8)}
 // Tied sack with real cloth gathers and stitched toys, behind Santa.
 path(c,[['M',12,190],['C',-4,164,6,125,32,114],['Q',57,111,76,137],['Q',91,168,103,206],['Q',39,221,12,190],['Z']],grad(c,14,116,72,206,'#579376','#234b45'),ink,2);
 path(c,[['M',20,128],['Q',32,124,38,115],['Q',52,122,61,116],['L',58,132],['Q',34,140,20,128],['Z']],'#397058',ink,1.6);
 line(c,[['M',33,134],['Q',15,155,26,194],['M',49,136],['Q',66,159,64,198],['M',57,138],['Q',81,165,82,198]],'#2b5c4d',1.8);
 line(c,[['M',24,131],['Q',41,140,59,129],['M',42,137],['Q',32,149,20,145],['M',42,137],['Q',57,147,64,144]],'#e1b269',3);
 gift(c,15,116,27,32,-.20,['#b72c46','#e45d5a','#f4d18a']);gift(c,55,111,26,29,.29,['#f1c97d','#ffdfa4','#9a2841']);
 for(let i=0;i<4;i++)star(c,26+12*i,167+(i%2)*8,2.5,'#eed68d');
 santa(c,t,still,greeting);
 // Hand-shaped coachwork: high sweeping front, stepped red lacquer, black
 // pinstriping, gold rails, a recessed painted panel and brass rivets.
 path(c,[['M',7,181],['Q',23,194,59,195],['C',109,202,182,200,219,191],['Q',247,185,257,169],['Q',264,156,259,145],['Q',252,132,264,125],['Q',277,119,286,133],['Q',302,153,285,184],['Q',275,216,245,236],['Q',211,260,151,261],['C',77,264,30,245,13,220],['Q',5,204,7,181],['Z']],grad(c,0,125,0,261,'#fa4d49','#922437'),ink,3);
 path(c,[['M',14,185],['Q',66,214,171,204],['Q',248,201,273,166],['Q',281,151,267,136],['Q',271,127,279,137],['Q',292,155,279,180],['Q',256,217,180,219],['Q',72,229,17,204],['Z']],grad(c,2,168,4,224,'#382d35','#171c26'),ink,1.7);
 line(c,[['M',15,188],['Q',82,215,171,207],['Q',248,207,277,174],['Q',287,151,271,136]],'#f6d287',3.7);
 line(c,[['M',18,205],['Q',80,230,181,221],['Q',253,218,277,184]],'#cb8d49',2.1);
 path(c,[['M',26,212],['Q',98,235,176,229],['Q',224,225,255,211],['Q',241,233,201,242],['Q',109,262,41,230],['Z']],grad(c,35,209,190,248,'#df4548','#aa283c'),'#731f2f',1.5);
 // Inlaid antique gold flourish: asymmetric scrolls around a center star.
 const flourish=[['M',43,225],['C',62,220,79,238,96,233],['C',113,227,103,218,93,224],['Q',88,230,95,234],['C',119,243,127,221,139,231],['C',150,242,169,231,175,224],['C',187,212,200,228,190,232],['Q',182,234,181,226],['C',206,233,222,217,245,214]];
 line(c,flourish,'#823a35',3.6);line(c,flourish,'#ecc06f',1.9);
 for(const [x,y,r] of [[57,230,4],[135,237,6],[212,223,4]])star(c,x,y,r,'#fbe29b');
 // A second black accent sweeps along the lower edge of the red body.
 path(c,[['M',28,229],['Q',96,260,156,253],['Q',229,248,258,217],['Q',247,241,203,253],['Q',112,276,45,248],['Z']],grad(c,40,225,40,260,'#45313c','#231e28'),ink,1.35);
 line(c,[['M',43,244],['Q',110,269,202,251],['Q',237,240,249,228]],'#d49b51',1.5);
 for(const [x,y] of [[25,207],[58,218],[110,226],[165,224],[213,217],[254,197],[276,160]])ellipse(c,x,y,2.1,2.1,'#f2ce84','#674238',.8);
 // Near runner has distinct brass curved hooks and ornamental struts.
 for(const [x,y] of [[48,246],[211,244]]){
  gildedStroke(c,[['M',x,y],['Q',x-7,y+17,x+6,y+30]],7.5);
  gildedStroke(c,[['M',x+4,y+4],['Q',x+21,y+10,x+24,y+23]],3.6)
 }
 const runner=[['M',9,256],['Q',13,274,41,280],['L',240,280],['Q',282,280,296,255],['Q',309,232,298,222],['Q',285,211,275,223],['Q',267,235,279,241],['Q',289,243,290,233]];
 gildedStroke(c,runner,9);
 line(c,[['M',29,281],['Q',105,286,218,283]],'#a4642b',2.8);
 // A small pine sprig, bells and red silk bow at the nose; no repetitive garland strip.
 for(let i=0;i<7;i++){let x=249+i*3,y=180-i*3;line(c,[['M',x,y],['L',x-9,y-9],['M',x,y],['L',x+7,y+4]],i%2?'#548473':'#24624e',1.8)}
 for(const q of [[253,174],[259,172],[264,169]])ellipse(c,q[0],q[1],2.4,2.5,'#ef5a57','#652b36',.9);
 path(c,[['M',258,175],['Q',244,166,245,179],['Q',250,186,258,178],['Q',270,186,275,174],['Q',267,167,258,175],['Z']],grad(c,248,170,272,184,'#f66a57','#ab2c36'),ink,1.4);
 bell(c,255,187,4);bell(c,265,184,3.6);
 c.restore()
}
export const REINDEER_COUNT=9;
export function drawSantaFlight(c,t=0,{state='hover',reduced=false}={}){
 c.clearRect(0,0,1200,330);c.lineCap='round';c.lineJoin='round';
 let still=reduced,run=state==='hover'||state==='greeting'?.63:1.24,wave=state==='greeting';
 // Two staggered reindeer per rank, then the red-nosed leader. All nine
 // remain visible, with distinct coat palettes and independently cycling legs.
 let ranks=Array.from({length:4},(_,i)=>({x:315+i*171,y:126-i*5}));
 // Gold traces: their endpoints follow each moving rank and gently bow under load.
 for(let lane of [0,1]){
  let pts=[[224,207],...ranks.map((r,i)=>[r.x+(lane?21:0)+61,r.y+(lane?53:0)+(still?0:Math.sin(t*10.5*run+(i*2+lane)*1.1)*3.6)]),[1055,104]];
  for(let i=0;i<pts.length-1;i++){let [x,y]=pts[i],[nx,ny]=pts[i+1];let q=[['M',x,y],['Q',(x+nx)/2,(y+ny)/2+13,nx,ny]];line(c,q,'#472f38',4);line(c,q,lane?'#f2bd66':'#c89961',1.65)}
 }
 for(let i=0;i<4;i++)reindeer(c,ranks[i].x,ranks[i].y,.79,i*2,t,still,run);
 for(let i=0;i<4;i++)reindeer(c,ranks[i].x+21,ranks[i].y+53,.92,i*2+1,t,still,run);
 reindeer(c,1010,105,.95,8,t,still,run);
 sleigh(c,t,still,wave);
 // Hand-held reins over the scene, finishing at the first team's harness.
 const rein=[['M',225,210],['C',264,188,278,155,332,153]];line(c,rein,'#573645',3);line(c,rein,'#f8cc7b',1.3);
 // Tiny drifting glints trace the runners, not in reduced-motion mode.
 if(!still&&state!=='hover'){for(let i=0;i<10;i++){let a=((t*.55+i*.147)%1);c.globalAlpha=(1-a)*.8;star(c,30-a*29,266+Math.sin(i*13+t*3)*12,1.5+(1-a)*3);c.globalAlpha=1}}
}
export class SantaRig{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.last=-Infinity;this.epoch=null;this.draw(0,'arrival',true)}
 draw(ms,state,reduced=false){if(!this.ctx||this.canvas.hidden||(reduced||ms-this.last<33)&&this.prev===state&&this.reduced===reduced)return;this.last=ms;this.prev=state;this.reduced=reduced;this.epoch??=ms;const c=this.ctx,w=this.canvas.width,h=this.canvas.height;c.setTransform(w/1200,0,0,h/330,0,0);drawSantaFlight(c,(ms-this.epoch)/1000,{state,reduced});}
}
