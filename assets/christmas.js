import {SantaRig} from './santa-rig.js';
import {PhotoTwinkle} from './tree-twinkle.js';
// Local Christmas scene, with continuously controlled Santa motion and layered snow.
const $=s=>document.querySelector(s);
const reduce=()=>document.body.classList.contains('reduced-motion')||Boolean(globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches);
export const UNWRAP_SNOW_IDLE_MS=10000;
const rand=i=>((Math.sin(i*127.1+31.7)*43758.5453)%1+1)%1;
function crystal(c,x,y,r,a,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=a;c.strokeStyle='#eef7ff';c.lineWidth=Math.max(.55,r*.13);c.lineCap='round';
 if(r<1.4){c.fillStyle='#f2f8ff';c.fillRect(-.5,-.5,1,1)}
 else{c.beginPath();for(let i=0;i<6;i++){let t=i*Math.PI/3,dx=Math.cos(t),dy=Math.sin(t);c.moveTo(0,0);c.lineTo(dx*r,dy*r);for(let q of [.46,.74]){let k=r*q,b=r*.23;c.moveTo(dx*(k+b*.35)-dy*b,dy*(k+b*.35)+dx*b);c.lineTo(dx*k,dy*k);c.lineTo(dx*(k+b*.35)+dy*b,dy*(k+b*.35)-dx*b)}}c.stroke()}
 c.restore();
}
export class ChristmasScene{
 constructor(){
  this.enabled=document.body.dataset.occasion==='christmas';this.amount=0;this.box=null;this.particles=[];this.burst=[];this.shedding=null;this.lastSnow=performance.now();this.lastInteraction=this.lastSnow;this.last=performance.now();this.santaState='arrival';const motion=$('#motion');motion.checked=false;
  motion.addEventListener('change',()=>{document.body.classList.toggle('reduced-motion',motion.checked);if(reduce()){if(this.santaState==='arrival'||this.santaState==='departure'){try{this.flight?.finish()}catch{this.flight?.cancel()}}else this.flight?.pause();this.burst=[];this.shedding=null}else this.flight?.play();this.box?.invalidate();this.twinkle?.draw(performance.now(),document.body.classList.contains('tree-lit'),reduce())});
  if(!this.enabled)return;
  $('#holiday-scene').hidden=false;$('#snow-shed').hidden=false;$('#lock-title').textContent='A secret Christmas delivery';$('#lock-description').textContent='Santa has a special present, just for you. Give him the secret delivery password to light the tree.';
  this.santa=$('#santa');this.santaRig=new SantaRig(this.santa);this.santa.style.transform='translate(0,0)';this.santa.style.opacity='1';
  const lights=$('#tree-lights'),visual=document.body.dataset.visual;
  // The realistic scene crossfades to the illuminated photograph; keep
  // the distinct illustration-based tree decorations for other styles.
  if(visual==='2'||visual==='3'){
   const rows=visual==='2'?[[.81,.265,.88,.30,7],[.78,.318,.89,.325,9],[.75,.44,.94,.47,12],[.74,.52,.95,.59,14],[.70,.68,.94,.66,15]]:[[.80,.28,.89,.30,7],[.76,.46,.91,.43,10],[.74,.53,.95,.60,13],[.71,.72,.96,.66,14]];
   for(let [x,y,x2,y2,n] of rows)for(let i=0;i<n;i++){let t=i/(n-1),e=document.createElement('i');e.style.cssText='left:'+((x+(x2-x)*t)*100)+'%;top:'+((y+(y2-y)*t+.025*Math.sin(t*Math.PI))*100)+'%;--light:'+['#ff595c','#6bf694','#6bbcff','#ffdb7e'][i%4]+';--speed:'+(2.7+rand(i*19+n)*3.9)+'s;--delay:'+(-rand(i*71+n)*5.5)+'s';lights.append(e)}
  }
  if(visual==='1'){const lightCanvas=document.createElement('canvas');lightCanvas.className='photo-twinkle';lights.append(lightCanvas);this.twinkle=new PhotoTwinkle(lightCanvas)}
  this.canvas=$('#snow-canvas');this.ctx=this.canvas.getContext('2d');this.cap=$('#lock-snow');this.shedCanvas=$('#snow-shed');this.shedCtx=this.shedCanvas.getContext('2d');
  this.coarse=matchMedia('(pointer:coarse)').matches;
  this.resize=()=>{this.dpr=Math.min(this.coarse?1.5:2,devicePixelRatio||1);const w=Math.round(innerWidth*this.dpr),h=Math.round(innerHeight*this.dpr);for(const c of [this.canvas,this.shedCanvas]){if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;}this.paintCap()};this.resize();addEventListener('resize',this.resize);
  for(let i=0;i<(this.coarse?80:105);i++)this.particles.push(this.particle(true));
  const tick=t=>{if(!document.hidden&&(!this.coarse||t-this.last>=30)){let dt=Math.min(50,t-this.last);this.last=t;this.advanceSnow(t);this.santaRig.draw(t,this.santaState,reduce()||matchMedia('(prefers-reduced-motion:reduce)').matches);this.draw(dt);this.twinkle?.draw(t,document.body.classList.contains('tree-lit'),reduce()||document.hidden)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
  $('#password').addEventListener('input',()=>this.clear(true));
  if(!reduce()&&this.santa.animate){this.flight=this.santa.animate([{transform:'translate(-150%,-47%) rotate(-7deg) scale(.55)',opacity:0},{transform:'translate(-32%,-7%) rotate(2deg) scale(.92)',opacity:1,offset:.72},{transform:'translate(0,0) rotate(0)',opacity:1}],{duration:2750,easing:'cubic-bezier(.2,.75,.3,1)',fill:'forwards'});this.flight.onfinish=()=>{if(this.santaState==='arrival'){this.flight.cancel();this.hover()}}}else{this.santaState='hover';this.hover()}
  if('DeviceMotionEvent' in window&&matchMedia('(pointer:coarse)').matches){$('#shake').hidden=false;$('#shake').onclick=async()=>{try{if(typeof DeviceMotionEvent.requestPermission==='function'&&await DeviceMotionEvent.requestPermission()!=='granted'){$('#shake').textContent='Shake not enabled';return}let last=0;addEventListener('devicemotion',e=>{let a=e.accelerationIncludingGravity;if(a&&Math.abs(Math.hypot(a.x||0,a.y||0,a.z||0)-9.81)>6&&performance.now()-last>650){last=performance.now();this.clear(true)}});$('#shake').textContent='Shake enabled';$('#shake').disabled=true}catch{$('#shake').textContent='Shake unavailable'}}}
 }
 hover(){this.santaState='hover';if(!this.santa.animate)return;this.flight=this.santa.animate([{transform:'translate(0,0)'},{transform:'translate(0,9px) rotate(1deg)'}],{duration:2600,direction:'alternate',iterations:Infinity,easing:'ease-in-out'});if(reduce())this.flight.pause()}
 particle(initial=false){let r=.8+Math.random()**1.7*5;return {x:Math.random()*innerWidth,y:initial?Math.random()*innerHeight:-12,r,v:.28+r*.16+Math.random()*.32,a:.24+Math.random()*.58,angle:Math.random()*Math.PI,spin:(Math.random()-.5)*.012,w:Math.random()*6.28}}
 isUnwrapping(){return $('#locked').hidden&&$('#pickup').hidden}
 startUnwrapping(box,now=performance.now()){
  this.box=box;this.lastInteraction=now;this.lastSnow=now;this.shedding=null;this.burst=[];this.amount=0;box?.setSnow(0);
 }
 advanceSnow(now){
  const unwrap=this.isUnwrapping();
  if(reduce()||document.hidden){this.lastSnow=now;if(unwrap)this.lastInteraction=now;return}
  // A finger resting on the canvas is activity too, even if it is stationary.
  if(unwrap&&(this.box?.pointer||this.box?.tagReading||this.box?.untying||this.box?.flapAnim))this.lastInteraction=now;
  const elapsed=now-this.lastSnow;if(elapsed<110)return;
  const before=this.amount,previous=this.lastSnow;this.lastSnow=now;
  if(this.shedding){const t=Math.min(1,(now-this.shedding.start)/340);this.amount=this.shedding.amount*(1-t)**2;if(t>=1)this.shedding=null}
  else if(unwrap){
   const idleAt=(this.lastInteraction??now)+UNWRAP_SNOW_IDLE_MS;
   if(!this.box||this.box.canCollectSnow?.()===false||now<=idleAt){this.amount=0}
   else{const activeMs=Math.max(0,now-Math.max(previous,idleAt));this.amount=Math.min(1,this.amount+.007*Math.min(.3,activeMs/1000))}
  }else{
   const rate=!$('#locked').hidden?.125:.095;this.amount=Math.min(1,this.amount+rate*Math.min(.3,elapsed/1000));
  }
  if(this.amount!==before){this.paintCap();this.box?.setSnow(this.amount)}
 }
 draw(dt){let c=this.ctx,b=this.shedCtx;if(!c||!b)return;
  for(let ctx of [c,b]){ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,innerWidth,innerHeight)}if(reduce())return;
  let k=dt/16.67;for(let p of this.particles){p.y+=p.v*k;p.x+=(.17+Math.sin(p.y*.014+p.w)*.42)*k;p.angle+=p.spin*k;if(p.y>innerHeight+12||p.x>innerWidth+14)Object.assign(p,this.particle());crystal(c,p.x,p.y,p.r,p.a,p.angle)}
  // Shed snow remains visible above the scene, even when the source disappears.
  // Gravity, drag, spinning flakes and gust-induced turbulence carry it off screen.
  for(let p of this.burst){
   p.age+=dt;const gust=p.wind*Math.exp(-p.age/1050)+Math.sin(p.age*.005+p.phase)*.36;
   p.dx+=(gust-p.dx*.035)*k;p.dy+=(.17-p.dy*.018)*k;
   p.x+=p.dx*k;p.y+=p.dy*k;p.angle+=p.spin*k;
   let a=Math.min(1,(innerHeight+40-p.y)/70)*Math.max(0,1-Math.max(0,p.age-3000)/1100);
   if(p.clump){b.save();b.translate(p.x,p.y);b.rotate(p.angle);b.globalAlpha=Math.max(0,a);let g=b.createLinearGradient(0,-p.r,0,p.r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#bbcfe5');b.fillStyle=g;b.beginPath();b.ellipse(0,0,p.r,p.r*.56,0,0,Math.PI*2);b.fill();b.restore()}
   else crystal(b,p.x,p.y,p.r,Math.max(0,a),p.angle);
  }
  this.burst=this.burst.filter(p=>p.y<innerHeight+50&&p.x>-150&&p.x<innerWidth+150&&p.age<4200);
 }
 paintCap(){
  if(!this.cap||$('#locked').hidden)return;let w=Math.max(1,this.cap.clientWidth),h=42,dpr=Math.min(2,devicePixelRatio||1);if(this.cap.width!==Math.round(w*dpr)||this.cap.height!==Math.round(h*dpr)){this.cap.width=Math.round(w*dpr);this.cap.height=Math.round(h*dpr)}
  this.capSources=[];let c=this.cap.getContext('2d');if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);if(this.amount<.01)return;
  // Variable, overlapping drifts with soft blue shadow, granular icing and crystals.
  for(let i=0;i<47;i++){let threshold=rand(i+400)*.9;if(this.amount<threshold)continue;let g=Math.min(1,(this.amount-threshold)*3+.12),x=7+rand(i*3)*(w-14),base=29+rand(i*5)*3,rx=(12+rand(i+75)*21)*g,ry=(4+rand(i+77)*11)*g;let grad=c.createLinearGradient(0,base-ry,0,base+ry*.5);grad.addColorStop(0,'#ffffff');grad.addColorStop(.66,'#e8f3ff');grad.addColorStop(1,'#aac7e1');c.beginPath();c.ellipse(x,base,rx,ry,0,0,Math.PI*2);c.fillStyle=grad;c.fill();this.capSources.push([x,base-ry*.65]);for(let n=0;n<8;n++){let a=rand(i*41+n)*Math.PI,b=rand(i*71+n)*.85;let xx=x+Math.cos(a)*rx*b,yy=base-Math.sin(a)*ry*b;c.fillStyle=n%3?'#ffffffaa':'#b6d1e555';c.fillRect(xx,yy,.7+rand(n+i)*1.4,.7+rand(n+i)*1.4)}}
 }
 clear(burst=false,direction=0,now=performance.now()){
  if(!this.enabled)return;
  const unwrap=this.isUnwrapping();if(unwrap)this.lastInteraction=now;
  if(!burst||reduce()){this.shedding=null;this.amount=0;this.paintCap();this.box?.setSnow(0);return}
  if(this.shedding)return;
  if(this.amount<(unwrap?.004:.018)){if(unwrap&&this.amount>0){this.amount=0;this.box?.setSnow(0)}return}
  const amount=this.amount,lock=!$('#locked').hidden,capRect=this.cap.getBoundingClientRect();
  let points=lock?(this.capSources||[]).map(([x,y])=>[capRect.left+x,capRect.top+y]):this.box?.snowSources?.();
  if(!points?.length){const r=(lock?$('#lock-card'):!$('#pickup').hidden?$('#pickup-stage'):$('#stage')).getBoundingClientRect();points=Array.from({length:24},()=>[r.left+r.width*(.2+Math.random()*.6),r.top+r.height*.18])}
  const sign=Math.sign(direction)|| (Math.random()<.5?-1:1),count=Math.max(unwrap?3:12,Math.min(100,Math.ceil(amount*112)));
  for(let i=0;i<count;i++){let p=points[i%points.length],clump=i%4===0;this.burst.push({x:p[0]+(Math.random()-.5)*16,y:p[1]+(Math.random()-.5)*5,r:clump?2.5+Math.random()*5:1+Math.random()*3.7,dx:sign*(.8+Math.random()*3)+(Math.random()-.5)*3,dy:-1.8-Math.random()*4,wind:sign*(.10+Math.random()*.24),age:0,angle:Math.random()*6.28,spin:(Math.random()-.5)*.12,phase:Math.random()*6.28,clump})}
  if(this.burst.length>320)this.burst.splice(0,this.burst.length-320);
  this.shedding={amount,start:now};
 }
 async deliver(greet=()=>Promise.resolve()){
  if(!this.enabled)return;this.clear();document.body.classList.add('tree-lit');this.santaState='greeting';document.body.classList.add('santa-delivering');
  // Santa finishes greeting the recipient before the team accelerates away.
  await greet();this.santaState='departure';
  let style=getComputedStyle(this.santa),transform=style.transform,opacity=style.opacity;this.flight?.cancel();
  if(reduce()||matchMedia('(prefers-reduced-motion:reduce)').matches||!this.santa.animate){this.santa.hidden=true;this.santaState='gone';document.body.classList.remove('santa-delivering');return}
  this.flight=this.santa.animate([{transform,opacity},{transform:'translate(330%,-110%) scale(.23)',opacity:0}],{duration:2400,easing:'ease-in',fill:'forwards'});
  let flightTimeout;try{await Promise.race([this.flight.finished,new Promise(r=>{flightTimeout=setTimeout(r,3500)})])}catch{}finally{clearTimeout(flightTimeout)}this.santa.hidden=true;this.santaState='gone';document.body.classList.remove('santa-delivering');
 }
 pickup(){if(!this.enabled)return;document.body.classList.add('picking-up');this.clear(true)}
}
