import {DEFAULT,SIZES,PAPERS,RIBBONS,BOWS,TAGS,lookup} from './catalog.js';
import {canvas,drawPaper,ribbonTexture,tagTexture} from './textures.js';
import {PaperCloth,PEEL_SWIPE_LIMIT,PEEL_FIRST_RIP,PEEL_TEAR_TENSION,fallingMeshes,peelPoint} from './paper-cloth.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normal=a=>mul(a,1/(Math.hypot(...a)||1));
const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
const hex=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const GRID=36;
const VERT=`attribute vec3 a_pos;attribute vec3 a_normal;attribute vec2 a_uv;
uniform float u_yaw,u_pitch; uniform vec2 u_extent;
varying mediump vec2 v_uv;varying mediump vec3 v_norm;varying mediump vec3 v_pos;
vec3 rot(vec3 p){float c=cos(u_yaw),s=sin(u_yaw);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(u_pitch);s=sin(u_pitch);return vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);}
void main(){vec3 p=rot(a_pos);gl_Position=vec4(p.x/u_extent.x,p.y/u_extent.y,-p.z/12.0,1.0);v_norm=rot(a_normal);v_uv=a_uv;v_pos=p;}`;
const FRAG=`precision mediump float;varying mediump vec2 v_uv;varying mediump vec3 v_norm;varying mediump vec3 v_pos;
uniform sampler2D u_tex;uniform vec3 u_color;uniform float u_textured,u_style,u_gloss,u_paperback;
void main(){vec4 tex=mix(vec4(1.),texture2D(u_tex,v_uv),u_textured);if(tex.a<.30)discard;if(u_paperback>0.5&&gl_FrontFacing)tex.rgb=mix(vec3(.96,.93,.86),tex.rgb,.07);vec3 n=normalize(v_norm);vec3 light=normalize(vec3(-.5,.8,1.2));float nd=max(dot(n,light),0.);float shade=.55+.48*nd;float spec=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),mix(15.,65.,min(u_gloss,1.)))*u_gloss;
vec3 refl=reflect(vec3(0.,0.,-1.),n);float ribbonShine=smoothstep(.72,.97,abs(refl.x*.65+refl.y*.76));float metallic=max(0.,u_gloss-1.);float weave=sin(v_uv.x*850.)*sin(v_uv.y*970.)*.025*min(1.,u_gloss);
if(u_style>1.5 && u_style<2.5){shade=.78+.26*nd;spec*=1.2;}if(u_style>2.5){shade=.83+.17*nd;spec*=.4;}
vec3 col=tex.rgb*u_color*(shade+weave)+spec*.55+metallic*(ribbonShine*.48+pow(abs(refl.y),9.)*.35);float luma=dot(col,vec3(.299,.587,.114));if(u_style>1.5&&u_style<2.5)col=mix(vec3(luma),col,1.18);if(u_style>2.5)col=mix(vec3(luma),col,.97);gl_FragColor=vec4(col,tex.a);}`;
function shader(gl,type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function face(name,o,u,v,n){return {name,o,u,v,n,w:Math.hypot(...u),h:Math.hypot(...v)}}
function faces(w,h,d,x=0,y=0,z=0){const a=w/2,b=h/2,k=d/2,off=p=>add(p,[x,y,z]);return [
 face('front',off([-a,b,k]),[w,0,0],[0,-h,0],[0,0,1]),
 face('back',off([a,b,-k]),[-w,0,0],[0,-h,0],[0,0,-1]),
 face('right',off([a,b,k]),[0,0,-d],[0,-h,0],[1,0,0]),
 face('left',off([-a,b,-k]),[0,0,d],[0,-h,0],[-1,0,0]),
 face('top',off([-a,b,-k]),[w,0,0],[0,0,d],[0,1,0]),
 face('bottom',off([-a,-b,k]),[w,0,0],[0,0,-d],[0,-1,0])
]}
function pos(f,u,v){return add(f.o,add(mul(f.u,u),mul(f.v,v)))}
function quad(f,u0=0,v0=0,u1=1,v1=1,offset=0){let p=(u,v)=>add(pos(f,u,v),mul(f.n,offset)),a=p(u0,v0),b=p(u1,v0),c=p(u1,v1),d=p(u0,v1);return verts([a,b,c,a,c,d],f.n,[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])}
function verts(pts,n,uvs){return pts.flatMap((p,i)=>[...p,...n,...uvs[i]])}
function cuboid(w,h,d,x,y,z){return faces(w,h,d,x,y,z).flatMap(f=>quad(f))}
function trans(data,fn,fnn){let res=[];for(let i=0;i<data.length;i+=8)res.push(...fn(data.slice(i,i+3),data.slice(i+6,i+8)),...fnn(data.slice(i+3,i+6)),...data.slice(i+6,i+8));return res}
function triHit(orig,dir,a,b,c){const e1=sub(b,a),e2=sub(c,a),h=cross(dir,e2),det=dot(e1,h);if(Math.abs(det)<1e-7)return null;let inv=1/det,s=sub(orig,a),u=dot(s,h)*inv;if(u<0||u>1)return null;let q=cross(s,e1),v=dot(dir,q)*inv;if(v<0||u+v>1)return null;let t=dot(e2,q)*inv;return t>0?t:null}
const soundURL=name=>new URL(name,import.meta.url).href;
const soundFiles={tear:'tear.wav',peel:'peel.wav',rip:'rip.wav',open:'open.wav'};
let audioContext=null;let interruptionAt=0;const decodedSounds=new Map(),loadingSounds=new Set();
export function unlockGiftAudio(trusted=false){
 // iOS requires audio to be unlocked from a trusted tap. Keep a shared
 // context so later pointer-move fractures can sound immediately.
 try{
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;
  if(audioContext?.state==='interrupted'){
   if(!interruptionAt)interruptionAt=Date.now();
   // WebKit can stay interrupted after a call, lock screen or app switch.
   // A later trusted tap may create a new shared context if resume failed.
   if(trusted&&Date.now()-interruptionAt>800){const old=audioContext;audioContext=null;old.close?.().catch(()=>{});interruptionAt=0}
  }else interruptionAt=0;
  if(!audioContext||audioContext.state==='closed')audioContext=new C();
  if(audioContext.state!=='running')audioContext.resume().catch(()=>{});
  for(const [kind,file] of Object.entries(soundFiles))if(!decodedSounds.has(kind)&&!loadingSounds.has(kind)){
   loadingSounds.add(kind);fetch(soundURL(file)).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>audioContext.decodeAudioData(b)).then(b=>decodedSounds.set(kind,b)).catch(()=>{}).finally(()=>loadingSounds.delete(kind));
  }
 }catch{}
 return audioContext;
}
// Parameterized cloth strips with a rolled edge and a return fold.
function cloth(fn,steps,across=4){
 const data=[]
 for(let i=0;i<steps;i++)for(let j=0;j<across;j++){
  const u=i/steps,v=j/across,U=(i+1)/steps,V=(j+1)/across
  const a=fn(u,v),b=fn(u,V),c=fn(U,V),d=fn(U,v)
  const n=normal(cross(sub(b,a),sub(d,a)))
  data.push(...verts([a,b,c,a,c,d],n,[[v,u],[V,u],[V,U],[v,u],[V,U],[v,U]]))
 }
 return data
}
function foldedBow(push,bd,t,w,d,top,style){
 const g=bd.geometry,pi=Math.PI,loops=g.loops,len=Math.min(w,d)*(style===2?.48:style===3?.38:.46)
 for(let j=0;j<loops;j++){
  const radial=loops>4
  const a=(radial?j*2*pi/loops:loops===4?[.31,pi-.31,-.29,pi+.29][j]:j*pi)+.12+Math.sin(j*4+bd.id)*.048
  const height=(style===2?.34:style===3?.22:.28)*g.height
  const short=radial?j%2:j>1
  const reach=len*g.spread*(short?.73:.94)*(.98+.04*Math.sin(j*31+bd.id))
  const strip=cloth((u,v)=>{
    const q=Math.sin(pi*u),wave=Math.sin(2*pi*u),side=v-.5
    const r=reach*q
    const yaw=a+.14*wave
    const y=top+.064+q*height*(short?1.1:.83)+.102*wave+side*q*.06*Math.sin(a+u*4)+.027*q*Math.cos(v*pi*2)
    const z=side*g.width*(.58+.63*q)+.032*wave
    return [Math.cos(yaw)*r-Math.sin(yaw)*z,y,Math.sin(yaw)*r+Math.cos(yaw)*z]
  },32)
  push('bow',strip,t,material(bd))
 }
 for(const sign of [-1,1]){
  push('bow',cloth((u,v)=>{
    const length=Math.min(.88,.60*g.tail),cut=u**6*(1-Math.abs(v*2-1))*.10
    const x=sign*(.035+u*length*w*.31+Math.sin(u*5)*.055+(v-.5)*g.width*.79-cut*.68)
    const y=top+.039+.018*Math.sin(pi*3*u)+Math.sin(pi*v)*.018
    const z=d*.47*u*Math.min(1,g.tail)+sign*.022*u-(v-.5)*g.width*.32-cut
    return [x,y,z]
  },24,6),t,material(bd))
 }
 push('bow',cloth((u,v)=>{
   const a=u*2*pi
   return [(v-.5)*.195,top+.126+Math.sin(a)*.095,.118*Math.cos(a)*(1-.14*Math.sin(v*pi))]
 },24),t,material(bd))
}

// Subdivided, slightly rounded paper faces; all styles preserve dimensions.
function roundedFace(f,dims,radius){
 const mesh=[],point=(u,v)=>{let p=pos(f,u,v),inner=dims.map(x=>x/2-radius),base=p.map((x,i)=>clamp(x,-inner[i],inner[i])),n=normal(sub(p,base));return {p:add(base,mul(n,radius)),n,uv:[u,v]}};
 const N=16;for(let i=0;i<N;i++)for(let j=0;j<N;j++){let a=point(i/N,j/N),b=point((i+1)/N,j/N),c=point((i+1)/N,(j+1)/N),d=point(i/N,(j+1)/N);for(let q of [a,b,c,a,c,d])mesh.push(...q.p,...q.n,...q.uv)}return mesh;
}
// Continuous closed bands, with curved turns instead of gaps between faces.
function ribbonLoop(dims,axis,width,offset,radius){
 let [w,h,d]=dims,A=h/2+offset,B=(axis===0?d:w)/2+offset,r=radius+offset,points=[];
 for(let corner=0;corner<4;corner++){let ca=corner*Math.PI/2,cb=ca+Math.PI/2,center=[Math.sign(Math.cos((ca+cb)/2))*(A-r),Math.sign(Math.sin((ca+cb)/2))*(B-r)];for(let k=0;k<=6;k++){let t=ca+(cb-ca)*k/6;points.push([center[0]+r*Math.cos(t),center[1]+r*Math.sin(t),Math.cos(t),Math.sin(t)])}}
 points.push(points[0]);let accum=[0];for(let i=1;i<points.length;i++)accum.push(accum.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 let mesh=[],vertex=(p,x,z)=>axis===0?[x,p[0],p[1]]:[p[1],p[0],x],n=p=>axis===0?[0,p[2],p[3]]:[p[3],p[2],0];
 for(let i=0;i<points.length-1;i++){let p=points[i],q=points[i+1],v=accum[i]/accum.at(-1),u=accum[i+1]/accum.at(-1);let a=vertex(p,-width/2),b=vertex(p,width/2),c=vertex(q,width/2),d=vertex(q,-width/2);for(let [p0,n0,uv] of [[a,n(p),[0,v]],[b,n(p),[1,v]],[c,n(q),[1,u]],[a,n(p),[0,v]],[c,n(q),[1,u]],[d,n(q),[0,u]]])mesh.push(...p0,...n0,...uv)}return mesh
}
function material(d){return d?.finish==='metal'||/metallic|foil|mirror/i.test(d?.name||'')?1.8:d?.finish==='satin'||d?.finish==='organza'? .85:d?.finish==='velvet'?.13:d?.finish==='glitter'?1.25:d?.gloss??.35}
export function flapTransform(f,amount){const a=amount*Math.PI*.81*(f.sign||1),c=Math.cos(a),s=Math.sin(a),r=p=>f.axis==='x'?[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c]:[p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]];return trans(f.mesh,p=>add(f.pivot,r(sub(p,f.pivot))),r)}
// Retained as a small exported geometry helper for testing.
export const peelPosition=peelPoint;
function snowDrift(f,amount){
 const mesh=[],rand=i=>((Math.sin(i*91.73+17.5)*43758.5453)%1+1)%1;
 for(let i=0;i<58;i++){
  const threshold=rand(i+530)*.87;if(amount<threshold)continue;
  let u=.035+rand(i*7)*.93,v=i%3===0?.035+rand(i*9)*.13:i%3===1?.83+rand(i*9)*.14:.12+rand(i*9)*.71;
  let p=pos(f,u,v),growth=Math.min(1,(amount-threshold)*3+.08),rx=(.035+rand(i+10)*.081)*growth,rz=rx*(.55+rand(i+70)*.6),height=(.013+rand(i+240)*.047)*growth;
  for(let j=0;j<12;j++){const a=j*Math.PI/6,b=(j+1)*Math.PI/6,point=(a,t)=>[p[0]+Math.cos(a)*rx*Math.sin(t)*(1+.11*Math.sin(a*5+i)),p[1]+.004+height*Math.cos(t),p[2]+Math.sin(a)*rz*Math.sin(t)];for(let k=0;k<3;k++){let t=k*Math.PI/6,T=(k+1)*Math.PI/6,A=point(a,t),B=point(b,t),C=point(b,T),D=point(a,T),n=normal(cross(sub(C,A),sub(D,A)));if(n[1]<0)n=mul(n,-1);if(k===0)mesh.push(...verts([A,C,D],n,[[.5,0],[1,1],[0,1]]));else mesh.push(...verts([A,B,C,A,C,D],n,[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]))}}
 }
 return mesh;
}
export class GiftBox{
 constructor(element,options={}){
  this.el=element;this.cfg={...DEFAULT,...options.config};this.onProgress=options.onProgress||(()=>{});this.onOpen=options.onOpen||(()=>{});this.onMessage=options.onMessage||(()=>{});this.interactive=options.interactive!==false;this.muted=options.muted??false;this.preview=options.preview??false;this.custom=options.custom||null;this.onScrap=options.onScrap||(()=>{});this.onMove=options.onMove||(()=>{});this.onUnavailable=options.onUnavailable||(()=>{});this.coarse=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;this.unwrapMethod=options.method||"tear";this.clothResolution=typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches?12:16;this.sway=0;this.velocity=0;
  this.canvas=document.createElement('canvas');this.canvas.className='gift-canvas';this.canvas.setAttribute('aria-label','Interactive 3D gift box: drag empty space to rotate, drag paper to unwrap');this.canvas.tabIndex=this.interactive?0:-1;this.el.append(this.canvas);
  try{this.gl=this.canvas.getContext('webgl',{alpha:true,antialias:!this.coarse,premultipliedAlpha:false,preserveDrawingBuffer:false})}catch{this.gl=null}if(!this.gl){this.el.classList.add('no-webgl');this.el.insertAdjacentHTML('beforeend','<p class="webgl-note">Your browser does not support WebGL. Enable hardware acceleration or try a current browser.</p>');return}
  const gl=this.gl;
  this.canvas.addEventListener('webglcontextlost',()=>{if(!this.disposed){this.contextLost=true;this.cancelGesture();this.onUnavailable()}});
  try{this.program=gl.createProgram();const vs=shader(gl,gl.VERTEX_SHADER,VERT),fs=shader(gl,gl.FRAGMENT_SHADER,FRAG);gl.attachShader(this.program,vs);gl.attachShader(this.program,fs);gl.linkProgram(this.program);gl.deleteShader?.(vs);gl.deleteShader?.(fs);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);
  this.buffer=gl.createBuffer();this.loc={};for(const a of ['a_pos','a_normal','a_uv'])this.loc[a]=gl.getAttribLocation(this.program,a);for(const u of ['u_yaw','u_pitch','u_extent','u_tex','u_color','u_textured','u_style','u_gloss','u_paperback'])this.loc[u]=gl.getUniformLocation(this.program,u);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);[ ['a_pos',3,0],['a_normal',3,12],['a_uv',2,24] ].forEach(([n,s,o])=>{gl.enableVertexAttribArray(this.loc[n]);gl.vertexAttribPointer(this.loc[n],s,gl.FLOAT,false,32,o)});gl.uniform1i(this.loc.u_tex,0);this.white=this.texture(null);
  this.yaw=-.61;this.pitch=.57;this.zoom=1;this.lid=0;this.opening=false;this.raf=0;this.pointer=null;this.tearMode=true;this.lastSfx=0;this.lastFlake=0;this.textures=[];this.sounds=Object.fromEntries(Object.entries(soundFiles).map(([k,f])=>[k,new Audio(soundURL(f))]));this.playingSounds=new Map();for(const a of Object.values(this.sounds))a.preload='auto';
  this.reset();if(typeof ResizeObserver==='function'){this.observer=new ResizeObserver(()=>this.invalidate());this.observer.observe(this.el)}else{this.resizer=()=>this.invalidate();globalThis.addEventListener?.('resize',this.resizer)}
  if(this.interactive){this.canvas.addEventListener('pointerdown',e=>this.down(e));this.canvas.addEventListener('pointermove',e=>this.move(e));this.canvas.addEventListener('pointerup',e=>this.up(e));for(const event of ['pointercancel','lostpointercapture'])this.canvas.addEventListener(event,e=>{if(this.pointer?.id===e.pointerId)this.cancelGesture()});this.canvas.addEventListener('keydown',e=>this.key(e))}
  }catch(e){this.destroy();throw e}
 }
 texture(c){let gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(c)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));if(c&&gl.generateMipmap&&!(c.width&(c.width-1))&&!(c.height&(c.height-1))){
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   }return t}
 reset(){
  if(!this.gl)return;for(let t of this.textures)this.gl.deleteTexture(t);for(const f of this.paperFaces||[]){if(f.c){f.c.width=1;f.c.height=1}}this.textures=[];this.lid=0;this.opening=false;this.didOpen=false;this.paperGone=false;this.untying=null;this.tagReading=false;this.tagCard?.remove();this.innerMeshes=[];this.cloth=null;this.clothUntil=0;this.peelRelease=null;this.peelScraps=[];this.snow=0;this.flapValues=[0,0,0,0];this.flapAnim=null;this.sway=0;if(this.el.dataset)this.el.dataset.style=String(this.cfg.style);this.removed={bow:!+this.cfg.bow,ribbon:!+this.cfg.ribbon,tag:!+this.cfg.tag};
  this.dims=SIZES[this.cfg.size]||SIZES.classic;let [w,h,d]=this.dims;this.outerDims=[w+.015,h+.015,d+.015];this.outer=faces(...this.outerDims);this.radius=this.cfg.style===2?.09:this.cfg.style===3?.006:.025;
  this.paperFaces=this.outer.map((f,i)=>{const c=canvas(512,512);drawPaper(c,this.cfg.paper,this.custom,this.cfg.fit,this.cfg.scale,f.w,f.h,i,this.outerDims);let t=this.texture(c),original=t;this.textures.push(t);return {...f,mesh:roundedFace(f,this.outerDims,this.radius),c,t,original,cells:new Uint8Array(GRID*GRID),dirty:false,i,peel:0,edge:null,tug:0,rips:0,gone:false}});
  this.total=GRID*GRID*6;this.count=0;if(this.unwrapMethod==='peel')this.cloth=new PaperCloth(this.paperFaces,this.outerDims,this.radius,this.clothResolution||16);this.buildBox();this.buildDecor();this.progress();this.invalidate()
 }
 setConfig(next,custom=this.custom){this.cfg={...this.cfg,...next};this.custom=custom;this.reset()}
 setSnow(amount){if(!this.gl||this.snow===amount)return;this.snow=amount;this.invalidate()}
 canCollectSnow(){return !this.paperGone&&!this.didOpen}
 setInner(config,custom,scale){if(!this.gl||!config)return;let dims=(SIZES[config.size]||SIZES.classic).map(x=>x*scale),[w,h,d]=dims,cy=-this.dims[1]/2+h/2+.05;this.innerMeshes=faces(w,h,d,0,cy,0).map((f,i)=>{let c=canvas(256);drawPaper(c,config.paper,custom,config.fit,config.scale,f.w,f.h,i,dims);let tex=this.texture(c);this.textures.push(tex);return {data:quad(f),tex}});this.invalidate()}
 resetView(){this.yaw=-.61;this.pitch=.57;this.zoom=1;this.invalidate()}
 setZoom(value){this.zoom=clamp(value,.65,1.85);this.invalidate();return this.zoom}
 setMuted(m){this.muted=m;if(m){for(let a of Object.values(this.sounds||{}))a.pause();for(let k of this.playingSounds?.keys()||[])this.stopSound(k)}}
 setMode(m){this.tearMode=m!=='rotate';if(m==='tear'||m==='peel'){let changed=m!==this.unwrapMethod;this.unwrapMethod=m;if(changed&&this.count>0)this.reset();if(m==='peel'&&!this.cloth)this.cloth=new PaperCloth(this.paperFaces,this.outerDims,this.radius,this.clothResolution||16);}this.onMessage(this.tearMode?(!Object.values(this.removed).every(Boolean)?'Tap or pull the ribbon, bow or tag to begin.':this.unwrapMethod==='peel'?'Pull the visible paper back and tug to rip it. Rotate to reach more wrapping.':'Swipe the wrapping paper to tear it.'):'Drag anywhere to rotate.')}
 buildBox(){const [w,h,d]=this.dims.map(x=>x-this.radius*.75),wall=.037,hh=h-.020,baseY=-h/2+hh/2;this.boxMeshes=[cuboid(w,wall,d,0,-h/2+wall/2,0),cuboid(w,hh,wall,0,baseY,d/2-wall/2),cuboid(w,hh,wall,0,baseY,-d/2+wall/2),cuboid(wall,hh,d-wall*2,-w/2+wall/2,baseY,0),cuboid(wall,hh,d-wall*2,w/2-wall/2,baseY,0)];
 // Flaps extend to the centerline of the matching wall; the hinge remains fixed.
 let y=h/2-.022,front=d/2-wall/2,side=w/2-wall/2,fd=front-.004,fw=side-.004;
 this.flaps=[
 {mesh:cuboid(w-.025,.038,fd,0,y,front-fd/2),pivot:[0,y,front],axis:'x',sign:1},
 {mesh:cuboid(w-.025,.038,fd,0,y,-front+fd/2),pivot:[0,y,-front],axis:'x',sign:-1},
 {mesh:cuboid(fw,.037,d-.045,-side+fw/2,y-.034,0),pivot:[-side,y-.034,0],axis:'z',sign:1},
 {mesh:cuboid(fw,.037,d-.045,side-fw/2,y-.034,0),pivot:[side,y-.034,0],axis:'z',sign:-1}];
 // Paper/cardboard grain and corrugated fold lines.
 const c=canvas(256),ctx=c.getContext('2d');ctx.fillStyle='#b88b58';ctx.fillRect(0,0,256,256);for(let i=0;i<5000;i++){let a=Math.random();ctx.fillStyle=a<.5?'#ead5ac39':'#71472029';ctx.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,.7)}this.cardboard=this.texture(c);this.textures.push(this.cardboard)
 }
 buildDecor(){
  const [w,h,d]=this.dims,top=h/2-.025;this.deco=[];
  const push=(type,data,tex,gloss=.25)=>this.deco.push({type,data,tex,gloss});
  if(+this.cfg.ribbon){let rd=lookup(RIBBONS,this.cfg.ribbon),rw=rd?.width??.24,t=this.texture(ribbonTexture(this.cfg.ribbon));this.textures.push(t);for(let axis of [0,1])push('ribbon',ribbonLoop([w+.015,h+.015,d+.015],axis,rw,.011+axis*.006,this.radius),t,material(rd));}
  if(+this.cfg.bow){let bd=lookup(BOWS,this.cfg.bow),geo=bd?.geometry,bg=material(bd),t=this.texture(ribbonTexture(this.cfg.bow,'bow'));this.textures.push(t);if(geo){foldedBow(push,bd,t,w,d,top,+this.cfg.style)}else{let len=Math.min(w,d)*(+this.cfg.style===2?.51:+this.cfg.style===3?.41:.48),loopHeight=+this.cfg.style===2?.28:+this.cfg.style===3?.16:.22,loopCount=[4,4,6,5,4][(+this.cfg.bow-1)%5];for(let j=0;j<loopCount;j++){let a=(j/loopCount)*Math.PI*2+.18;const point=(u,v)=>{let q=Math.sin(Math.PI*u),r=len*q*.88,y=top+.035+loopHeight*q+.08*Math.sin(u*Math.PI*2),z=.08*Math.sin(u*Math.PI*2)+(v-.5)*.20;return [Math.cos(a)*r-Math.sin(a)*z,y,Math.sin(a)*r+Math.cos(a)*z]};let data=[];for(let k=0;k<24;k++){let a0=point(k/24,0),a1=point(k/24,1),b0=point((k+1)/24,0),b1=point((k+1)/24,1),n=normal(cross(sub(a1,a0),sub(b0,a0)));data.push(...verts([a0,a1,b1,a0,b1,b0],n,[[0,k/24],[1,k/24],[1,(k+1)/24],[0,k/24],[1,(k+1)/24],[0,(k+1)/24]]))}push('bow',data,t,bg)}
   push('bow',cuboid(.23,.12,.22,0,top+.09,0),t,.55);
   for(let sign of [-1,1]){let a=[sign*.09,top+.055,0],b=[sign*.18,top+.055,.035],c=[sign*Math.min(w*.37,.62)+.05,top+.02,.48*d],dd=[sign*Math.min(w*.37,.62)-.08,top+.024,.43*d];push('bow',verts([a,b,c,a,c,dd],[0,1,0],[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]),t,.4)}
  }}
  if(+this.cfg.bow){const bd=lookup(BOWS,this.cfg.bow);push('bow',cuboid(.22,.082,.22,0,h/2+.038,0),null,material(bd));this.deco.at(-1).color=hex(bd.color)}
  if(+this.cfg.tag){
   const td=lookup(TAGS,this.cfg.tag),sticker=+this.cfg.tag>=21&&['stamp','postcard','label','sticker'].includes(td?.shape),tag=tagTexture(this.cfg.tag,this.cfg.from||'From',this.cfg.to||'To'),neck=['arch','ornament'].includes(td?.shape),holeU=neck?.5:(this.cfg.tag>=21?42/432:28/432),holeV=neck?28/300:.5;
   if(!sticker){const ctx=tag.getContext('2d');ctx.save();ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(holeU*432,holeV*300,4.2,0,Math.PI*2);ctx.fill();ctx.restore()}
   const tex=this.texture(tag);this.textures.push(tex);
   let tw=Math.min(w*.49,.72),th=tw*.695,z=d/2+(sticker?.023:.115),center=[w*.21,h*.05,z],a=sticker?0:-.23,uu=[tw*Math.cos(a),tw*Math.sin(a),sticker?0:-tw*.12],vv=[th*Math.sin(a),-th*Math.cos(a),sticker?0:th*.18],n=normal(cross(vv,uu)),f=face('tag',sub(center,mul(add(uu,vv),.5)),uu,vv,n);this.tagPivot=pos(f,holeU,holeV);this.tagSticker=sticker;
   if(!sticker){
    push('tag',quad(f,0,0,1,1,-.009),tex,.025);this.deco.at(-1).color=[.80,.78,.72];
    let start=[0,h/2+.045,0],end=add(this.tagPivot,[0,0,.015]),bend=[end[0]*.6,h/2+.055,d/2+.062];
    push('tag',cloth((u,v)=>{let p=u<.62?mix(start,bend,u/.62):mix(bend,end,(u-.62)/.38);return [p[0]+(v-.5)*.016,p[1]+.025*Math.sin(Math.PI*u),p[2]+.025*Math.sin(Math.PI*u)]},24,3),null,.12);this.deco.at(-1).color=[.78,.61,.35];this.deco.at(-1).cord=true;
   }
   push('tag',quad(f,0,0,1,1,.009),tex,.08);
  }
  if(this.cfg.style===2&&this.cfg.cartoonFace){let c=canvas(256,128),x=c.getContext('2d');x.fillStyle='#32222b';for(let a of [85,171]){x.beginPath();x.arc(a,48,11,0,Math.PI*2);x.fill()}x.beginPath();x.arc(128,63,29,0,Math.PI);x.lineWidth=9;x.lineCap='round';x.strokeStyle='#32222b';x.stroke();const t=this.texture(c);this.textures.push(t);this.faceDeco={data:quad(this.outer[0],.19,.32,.81,.69,.03),tex:t}}else this.faceDeco=null;

 }
 invalidate(){if(!this.gl||this.contextLost||this.disposed||this.raf)return;this.raf=requestAnimationFrame(t=>{this.raf=0;if(this.disposed||this.contextLost)return;try{this.render(t)}catch(e){this.contextLost=true;this.onUnavailable();console.warn('3D gift unavailable',e)}})}
 draw(data,color=[1,1,1],tex=null,gloss=0,paperback=false){let g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,this.buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STREAM_DRAW);g.bindTexture(g.TEXTURE_2D,tex||this.white);g.uniform3fv(this.loc.u_color,color);g.uniform1f(this.loc.u_textured,tex?1:0);g.uniform1f(this.loc.u_gloss,gloss);g.uniform1f(this.loc.u_paperback,paperback?1:0);g.drawArrays(g.TRIANGLES,0,data.length/8)}
 render(time){const gl=this.gl;if(!gl||this.contextLost||this.disposed)return;const rr=this.canvas.getBoundingClientRect(),dpr=Math.min(this.coarse?1.5:1.8,window.devicePixelRatio||1),ww=Math.max(1,Math.round(rr.width*dpr)),hh=Math.max(1,Math.round(rr.height*dpr));if(this.canvas.width!==ww||this.canvas.height!==hh){this.canvas.width=ww;this.canvas.height=hh}gl.viewport(0,0,ww,hh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  let ratio=ww/hh,max=Math.max(...this.dims),half=Math.max(1.55,max*.89)*(this.paperGone?1.10:1)/this.zoom;this.extent=[half*Math.max(1,ratio),half*Math.max(1,1/ratio)];gl.uniform2fv(this.loc.u_extent,this.extent);gl.uniform1f(this.loc.u_yaw,this.yaw);gl.uniform1f(this.loc.u_pitch,this.pitch);gl.uniform1f(this.loc.u_style,+this.cfg.style);
  const [w,h,d]=this.dims;let col=this.cfg.style===2?[1.13,1.1,1.06]:this.cfg.style===3?[1.2,1.17,1.12]:[1,1,1];for(let mesh of this.boxMeshes)this.draw(mesh,col,this.cardboard,.03);
  if(this.flapAnim){let a=this.flapAnim,t=clamp((time-a.start)/460,0,1);this.flapValues[a.i]=1-(1-t)**3;if(t>=1){this.flapAnim=null;this.progress();if(this.flapValues.every(x=>x>=1)){this.didOpen=true;this.progress();queueMicrotask(()=>this.onOpen())}}else this.invalidate()}
  if(this.paperGone&&this.innerMeshes?.length)for(let m of this.innerMeshes)this.draw(m.data,[1,1,1],m.tex,.08);
  for(let i of [2,3,0,1])this.draw(flapTransform(this.flaps[i],this.flapValues[i]),col,this.cardboard,.03);
  if(this.unwrapMethod==='peel'&&this.cloth){
   if(!this.paperGone){
    if(time<this.clothUntil){this.cloth.step();this.invalidate()}
    for(let f of this.paperFaces){let m=this.count>0?this.cloth.meshes[f.i]:f.mesh;if(m.length)this.draw(m,[1,1,1],f.original,lookup(PAPERS,this.cfg.paper)?.foil?.5:.06,true)}
   }
   for(let scrap of this.peelScraps){
    let t=clamp((time-scrap.start)/900,0,1);
    if(t>=1){scrap.done=true;this.onScrap('paper',this.cfg,'peel')}
    else{let meshes=fallingMeshes(scrap.meshes,t);for(let f of this.paperFaces)if(meshes[f.i].length)this.draw(meshes[f.i],[1,1,1],f.original,.06,true);this.invalidate()}
   }
   this.peelScraps=this.peelScraps.filter(s=>!s.done);
   if(this.paperGone&&this.peelRelease!==null&&this.peelScraps.length===0){this.peelRelease=null;this.onMessage('All the paper is off! Tap each cardboard flap to open it.');this.progress()}
  }else if(!this.paperGone){for(let f of this.paperFaces){if(f.dirty){gl.bindTexture(gl.TEXTURE_2D,f.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,f.c);gl.generateMipmap?.(gl.TEXTURE_2D);f.dirty=false}this.draw(f.mesh,[1,1,1],f.t,lookup(PAPERS,this.cfg.paper)?.foil?.5:.04)}}
  if(!this.paperGone&&this.faceDeco&&this.count/this.total<.06)this.draw(this.faceDeco.data,[1,1,1],this.faceDeco.tex,.03);
  if(this.canCollectSnow()&&this.snow>.004)this.draw(snowDrift(this.outer[4],this.snow),[.94,.97,1],null,.13);
  if(this.untying){let p=clamp((time-this.untying.start)/800,0,1);this.untying.amount=p;if(p>=1){this.untying=null;this.removed.bow=this.removed.ribbon=true;this.onScrap('ribbon',this.cfg);if(!this.removed.tag)this.readTag();else this.onMessage('Now unwrap the paper.');this.progress()}else this.invalidate()}
  this.sway*=.87;const sway=this.sway;if(Math.abs(sway)>.001)this.invalidate();
  for(let m of this.deco){if(this.removed[m.type])continue;const t=this.untying?.amount||0,animate=t>0||Math.abs(sway)>.001;let mesh=m.data;if(animate){mesh=trans(mesh,(p,uv)=>{let q=[...p];if(m.type==='bow'){q[0]+=sway*Math.max(0,p[1]-h/2)*.55;q[1]+=Math.sin(p[0]*5)*sway*.10}if(m.type==='tag'&&!this.tagSticker){if(m.cord){q[0]+=sway*.14*uv[1];q[2]+=Math.abs(sway)*.04*uv[1]}else{const pivot=this.tagPivot,angle=sway*.40,c=Math.cos(angle),s=Math.sin(angle),x=p[0]-pivot[0],y=p[1]-pivot[1];q[0]=pivot[0]+x*c-y*s+sway*.14;q[1]=pivot[1]+x*s+y*c;q[2]+=Math.abs(sway)*.04}}if(t&&m.type!=='tag'){if(m.type==='bow'){q[0]*=1+t*.9;q[1]=h/2+(q[1]-h/2)*(1-t*.8);q[2]*=1+t*.5}else{let loose=[(uv[1]-.5)*2.4, h/2+.07+Math.sin(uv[1]*Math.PI*3)*.15, (uv[0]-.5)*.25];q=mix(q,loose,Math.min(1,t*1.25))}q[0]+=t*(m.type==='bow'?.9:1.55);q[1]+=Math.sin(t*Math.PI)*.5-t*.98;q[2]+=t*.65}return q},n=>n)}this.draw(mesh,m.color||[1,1,1],m.tex,m.gloss)}

 }
 project(p){let c=Math.cos(this.yaw),s=Math.sin(this.yaw),q=[c*p[0]+s*p[2],p[1],-s*p[0]+c*p[2]];c=Math.cos(this.pitch);s=Math.sin(this.pitch);let y=c*q[1]-s*q[2],r=this.canvas.getBoundingClientRect(),[ex,ey]=this.extent||[2,2];return [r.left+r.width*(.5+q[0]/ex*.5),r.top+r.height*(.5-y/ey*.5)]}
 snowSources(){let f=this.outer[4],points=[];for(let i=0;i<50;i++){let u=.04+Math.random()*.92,v=Math.random()<.5?.05+Math.random()*.15:.80+Math.random()*.15;points.push(this.project(add(pos(f,u,v),[0,.022,0])))}return points}
 inverse(p){let c=Math.cos(-this.pitch),s=Math.sin(-this.pitch),q=[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c];c=Math.cos(-this.yaw);s=Math.sin(-this.yaw);return [q[0]*c+q[2]*s,q[1],-q[0]*s+q[2]*c]}
 ray(x,y){let r=this.canvas.getBoundingClientRect(),[ex,ey]=this.extent||[2,2],sx=((x-r.left)/r.width*2-1)*ex,sy=(1-(y-r.top)/r.height*2)*ey;return {o:this.inverse([sx,sy,8]),dir:this.inverse([0,0,-1])}}
 hit(x,y,decor=true){
  let {o,dir}=this.ray(x,y),best=null;
  if(this.unwrapMethod==='peel'&&!this.paperGone&&this.cloth){
   // The nearest *visible* mesh is the paper. A ray through a peeled hole
   // must stop on cardboard instead of pretending the old flat sheet exists.
   const cardboard=this.cardboardRay(o,dir);
   if(cardboard!==null)best={t:cardboard,type:'cardboard'};
   for(const f of this.paperFaces){
    // A folded bit belonging to a hidden face cannot be used as a shortcut
    // to peel that face: the original surface must face the camera.
    if(f.gone||dot(dir,f.n)>=-.035)continue;
    let m=this.count>0?this.cloth.meshes[f.i]:f.mesh;
    if(!m||!m.length)continue;
    for(let k=0;k<m.length;k+=24){
     const t=triHit(o,dir,m.slice(k,k+3),m.slice(k+8,k+11),m.slice(k+16,k+19));
     if(t!==null&&(!best||t<best.t+(best.type==='cardboard'?.018:0)))best={t,f,u:(m[k+6]+m[k+14]+m[k+22])/3,v:(m[k+7]+m[k+15]+m[k+23])/3,type:'paper',cloth:true}
    }
   }
  }else for(let f of this.paperFaces){let den=dot(dir,f.n);if(den>=-.00001)continue;let t=dot(sub(f.o,o),f.n)/den;if(t<0||best&&t>=best.t)continue;let p=add(o,mul(dir,t)),dd=sub(p,f.o),u=dot(dd,f.u)/(f.w*f.w),v=dot(dd,f.v)/(f.h*f.h);if(u>=0&&u<=1&&v>=0&&v<=1)best={t,f,u,v,type:'paper'}}
  if(decor)for(let m of this.deco){if(this.removed[m.type])continue;for(let k=0;k<m.data.length;k+=24){let t=triHit(o,dir,m.data.slice(k,k+3),m.data.slice(k+8,k+11),m.data.slice(k+16,k+19));if(t!==null&&(!best||t<best.t))best={t,type:m.type}}}
  return best
 }
 cardboardRay(o,dir){
  let near=-Infinity,far=Infinity;
  // The cardboard beneath the paper is a closed box until all paper is gone.
  const dims=this.dims||this.outerDims;
  for(let i=0;i<3;i++){
   let half=dims[i]/2-this.radius*.375;
   if(Math.abs(dir[i])<1e-9){if(Math.abs(o[i])>half)return null;continue}
   const a=(-half-o[i])/dir[i],b=(half-o[i])/dir[i];near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(far<near)return null;
  }
  return near>=0?near:far>=0?far:null
 }
 progress(){let p=this.paperGone?100:Math.floor(this.count/this.total*100);this.onProgress({percent:p,ready:this.paperGone&&Object.values(this.removed).every(Boolean)&&!this.flapAnim&&this.peelRelease===null,flaps:this.flapValues?.filter(x=>x>=1).length||0,removed:{...this.removed},opened:this.didOpen})}
 erase(x,y){
  if(this.paperGone||this.didOpen||this.untying||this.tagReading)return;
  let hit=this.hit(x,y);if(!hit)return;if(!Object.values(this.removed).every(Boolean)){if(hit.type!=='paper')this.remove(hit.type,x,y);else this.onMessage('Remove the ribbon, bow and tag first.');return}
  if(this.unwrapMethod==='peel')return;let {f,u,v}=hit,ctx=f.c.getContext('2d'),changed=0,radius=.202;let gx=u*GRID,gy=v*GRID,rx=radius/f.w*GRID,ry=radius/f.h*GRID;
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';
  const jit=(a,b)=>Math.sin(a*54.21+b*13.22+f.i*22.9)*.25;
  for(let j=Math.max(0,Math.floor(gy-ry-1));j<Math.min(GRID,gy+ry+1);j++)for(let i=Math.max(0,Math.floor(gx-rx-1));i<Math.min(GRID,gx+rx+1);i++){
   let idx=j*GRID+i;if(f.cells[idx])continue;if(((i+.5-gx)/rx)**2+((j+.5-gy)/ry)**2>1+Math.sin(i*34.7+j*9.2)*.24)continue;f.cells[idx]=1;changed++;
   let p=(a,b)=>[(a+(a===0||a===GRID?0:jit(a,b)))*512/GRID,(b+(b===0||b===GRID?0:jit(b,a)))*512/GRID];
   ctx.beginPath();[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)].forEach(([xx,yy],k)=>k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy));ctx.closePath();ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=.65;ctx.stroke()
  }ctx.globalCompositeOperation='source-over';if(!changed)return;this.count+=changed;f.dirty=true;this.onScrap('paper',this.cfg,'tear');if(this.count/this.total>=.94){this.paperGone=true;this.onMessage('Paper is off! Open the four cardboard flaps.')}this.flake(x,y,lookup(PAPERS,this.cfg.paper)?.bg||'#b9af97');this.sfx('tear');this.progress();this.invalidate()
 }
 advancePeel(f,amount,u=.5,v=.5){
  if(!f||f.gone||this.paperGone||amount<=0||!Object.values(this.removed).every(Boolean))return 0;
  if(f.edge===null)f.edge=[u,1-u,v,1-v].indexOf(Math.min(u,1-u,v,1-v));
  const target=(f.rips||0)>0?1:PEEL_FIRST_RIP;
  let ripped=false;const old=f.peel;f.peel=clamp(old+amount,0,target);f.tug=(f.tug||0)+Math.max(0,old+amount-target);
  if(!this.cloth)this.cloth=new PaperCloth(this.paperFaces,this.outerDims,this.radius,this.clothResolution||16);
  this.cloth.updateTargets();this.cloth.step();this.clothUntil=performance.now()+450;
  if(f.peel>=target&&f.tug>=PEEL_TEAR_TENSION){
   const cut=this.cloth.cutLoose(f,u,v);
   if(cut){
    ripped=true;f.tug=0;this.peelScraps??=[];this.peelScraps.push({start:performance.now(),meshes:cut.meshes});
    this.paperGone=this.paperFaces.every(q=>q.gone);if(this.paperGone)this.peelRelease=performance.now();
    this.onMessage(this.paperGone?'The last piece is coming off!':f.gone?'That section ripped off! Rotate the gift to reach the rest.':'The paper ripped! Pull on the paper that is still attached.');
   }else this.onMessage('Keep pulling the remaining paper.');
  }else this.onMessage(f.peel>=target?'Give the loose paper another tug to rip it off.':'Pull back the paper, then tug again to tear it.');
  this.count=this.paperGone?this.total:Math.max(this.count,this.total*this.cloth.fraction());
  this.sfx(ripped?'rip':'peel');this.progress();this.invalidate();return amount;
 }
 peelScale(f){
  // Scale to the projected face, not the entire canvas. A small side face
  // takes roughly the same number of swipes as a large face, even when zoomed.
  const r=this.canvas.getBoundingClientRect();
  if(!this.extent||!f)return Math.max(70,Math.min(r.width,r.height)*.48);
  const a=this.project(f.o),b=this.project(add(f.o,f.u)),c=this.project(add(f.o,f.v));
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]),height=Math.hypot(c[0]-a[0],c[1]-a[1]);
  return Math.max(55,Math.min(r.width,r.height)*.14,Math.min(width,height)*.65+Math.max(width,height)*.13)
 }
 remove(type,x,y){if(this.untying||this.tagReading||Object.values(this.removed).every(Boolean))return;if(!this.removed.ribbon||!this.removed.bow){this.untying={start:performance.now(),amount:0};this.onMessage('Untying the ribbon…');this.sfx('tear');this.invalidate()}else if(!this.removed.tag)this.readTag()}
 readTag(){if(this.tagReading)return;this.tagReading=true;this.onMessage('A little note before you open your gift.');const card=document.createElement('div');card.className='tag-reading';const c=tagTexture(this.cfg.tag,this.cfg.from||'From',this.cfg.to||'To');card.append(c);const b=document.createElement('button');b.className='btn btn-primary';b.textContent='Continue unwrapping';card.append(b);this.el.append(card);this.tagCard=card;b.focus();b.onclick=()=>{card.remove();this.tagReading=false;this.removed.tag=true;this.onScrap('tag',this.cfg);this.onMessage('Now unwrap the paper.');this.progress();this.invalidate()};}
 flake(x,y,color,big=false){let now=performance.now();if(now-this.lastFlake<80||matchMedia('(prefers-reduced-motion: reduce)').matches)return;this.lastFlake=now;let r=this.el.getBoundingClientRect();for(let i=0;i<(big?5:2);i++){let div=document.createElement('i');div.className='paper-flake';div.style.cssText='left:'+(x-r.left)+'px;top:'+(y-r.top)+'px;background:'+color+';--dx:'+((Math.random()-.5)*140)+'px;--spin:'+((Math.random()-.5)*400)+'deg;--size:'+(big?14:7+Math.random()*12)+'px';this.el.append(div);setTimeout(()=>div.remove(),700)}}
 stopSound(kind){
  const playing=this.playingSounds?.get(kind);if(playing){try{playing.stop()}catch{}this.playingSounds.delete(kind)}
  const a=this.sounds?.[kind];if(a){try{a.pause()}catch{}}
 }
 sfx(kind){
  if(this.muted||!this.sounds?.[kind])return;
  let now=performance.now();
  if((kind==='tear'||kind==='peel')&&now-(this.lastSfx||0)<280)return;
  if(kind==='rip'){this.stopSound('peel');this.stopSound('tear')}
  this.lastSfx=now;this.stopSound(kind);
  const gain=kind==='rip'?.9:kind==='peel'?.8:kind==='tear'?.42:.60;
  if(audioContext?.state==='running'&&decodedSounds.has(kind)){
   try{
    const source=audioContext.createBufferSource(),volume=audioContext.createGain();source.buffer=decodedSounds.get(kind);volume.gain.value=gain;source.connect(volume);volume.connect(audioContext.destination);
    this.playingSounds??=new Map();this.playingSounds.set(kind,source);source.onended=()=>{if(this.playingSounds.get(kind)===source)this.playingSounds.delete(kind);try{source.disconnect();volume.disconnect()}catch{}};source.start();return;
   }catch{}
  }
  let a=this.sounds[kind];try{a.currentTime=0;a.volume=gain;const play=a.play();play?.catch(()=>{})}catch{}
 }
 cancelGesture(){if(!this.pointer)return;const id=this.pointer.id;this.pointer=null;this.canvas.classList.remove('dragging');try{if(this.canvas.hasPointerCapture?.(id))this.canvas.releasePointerCapture(id)}catch{}this.onMove()}
 down(e){
  if(this.contextLost||this.disposed||e.button!==0&&e.pointerType==='mouse'||e.pointerType==='touch'&&e.isPrimary===false||this.pointer&&this.pointer.id!==e.pointerId||this.tagReading)return;
  if(!this.muted)unlockGiftAudio(e.isTrusted===true);e.preventDefault();try{this.canvas.setPointerCapture(e.pointerId)}catch{}
  const h=this.hit(e.clientX,e.clientY),flap=this.paperGone&&!this.didOpen?this.flapAt(e.clientX,e.clientY):-1;
  let mode=this.didOpen||!this.tearMode||!h?'rotate':this.paperGone?(flap>=0?'flap':'rotate'):'tear';
  if(flap>=0&&this.tearMode&&!this.didOpen)mode='flap';
  if(mode==='tear'&&this.unwrapMethod==='peel')mode=h?.type==='cardboard'?'idle':'peel';
  this.pointer={x:e.clientX,y:e.clientY,mode,id:e.pointerId,flap,h,distance:0,peeled:0,peelFace:h?.f||null};
  this.canvas.classList.add('dragging');this.onMove();
  if(mode==='tear'||mode==='peel'){
   if(h&&h.type!=='paper')this.remove(h.type,e.clientX,e.clientY);
   else if(!Object.values(this.removed).every(Boolean))this.onMessage('Remove the ribbon, bow and tag first.');
   else if(mode==='tear')this.erase(e.clientX,e.clientY);
  }
 }
 move(e){
  let p=this.pointer;if(!p||p.id!==e.pointerId)return;e.preventDefault();
  let dx=e.clientX-p.x,dy=e.clientY-p.y,len=Math.hypot(dx,dy);p.distance+=len;if(len>0)this.onMove(dx);
  if(p.mode==='flap'&&p.distance>7){this.open(p.flap);p.mode='done'}
  if(p.mode==='rotate'){this.sway=clamp(this.sway+dx*.012,-.7,.7);this.yaw+=dx*.009;this.pitch=clamp(this.pitch+dy*.008,-1.48,1.48);this.invalidate()}
  else if(p.mode==='tear'){let n=Math.min(40,Math.ceil(len/9));for(let i=1;i<=n;i++)this.erase(p.x+dx*i/n,p.y+dy*i/n)}
  // A swipe that began on exposed cardboard stays inert even if it crosses a paper edge.
  else if(p.mode==='peel'&&p.h?.type==='paper'&&len>0)this.pullGesture(p,len);
  p.x=e.clientX;p.y=e.clientY;
 }
 pullGesture(p,len){
  let f=p.peelFace;if(!f||f.gone||p.peeled>=PEEL_SWIPE_LIMIT)return;
  const amount=Math.min(PEEL_SWIPE_LIMIT-p.peeled,len/this.peelScale(f));
  const rips=f.rips||0;
  p.peeled+=this.advancePeel(f,amount,p.h.u,p.h.v)||0;
  if((f.rips||0)!==rips||f.gone)p.mode="done";
 }
 up(e){let p=this.pointer;if(!p||p.id!==e.pointerId)return;if(!this.muted)unlockGiftAudio(e.isTrusted===true);if(p.mode==='flap'&&p.distance<7)this.open(p.flap);this.cancelGesture()}
 key(e){const step=.14;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();this.onMove();this.yaw+=(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0);this.pitch=clamp(this.pitch+(e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0),-1.48,1.48);this.invalidate()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();this.onMove();this.assist()}}
 assist(){if(this.didOpen||this.untying||this.tagReading)return;let [type]=['bow','ribbon','tag'].filter(k=>!this.removed[k]);if(type){let r=this.el.getBoundingClientRect();this.remove(type,r.left+r.width/2,r.top+r.height/2);return}if(this.paperGone){this.open();return}if(this.unwrapMethod==='peel'){this.advancePeel(this.paperFaces.find(f=>!f.gone),.60,.02,.5);return}let f=this.paperFaces.find(f=>f.cells.includes(0));if(!f)return;let idx=f.cells.indexOf(0),i=idx%GRID,j=Math.floor(idx/GRID),ctx=f.c.getContext('2d');ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';for(let y=j;y<Math.min(GRID,j+15);y++)for(let x=i;x<Math.min(GRID,i+15);x++){let z=y*GRID+x;if(f.cells[z])continue;f.cells[z]=1;this.count++;ctx.fillRect(x*512/GRID-.5,y*512/GRID-.5,512/GRID+1,512/GRID+1)}ctx.globalCompositeOperation='source-over';f.dirty=true;if(this.count/this.total>=.94)this.paperGone=true;this.onScrap('paper',this.cfg,'tear');this.progress();this.sfx('tear');this.invalidate()}
 flapAt(x,y){const {o,dir}=this.ray(x,y),pending=this.flapValues[0]<1||this.flapValues[1]<1?[0,1]:[2,3];let best=-1,dist=Infinity;for(let i of pending)if(this.flapValues[i]<1){let m=this.flaps[i].mesh;for(let k=0;k<m.length;k+=24){let t=triHit(o,dir,m.slice(k,k+3),m.slice(k+8,k+11),m.slice(k+16,k+19));if(t!==null&&t<dist){best=i;dist=t}}}return best}
 open(preferred=-1){if(this.didOpen||this.flapAnim||this.peelRelease!==null||!this.paperGone||!Object.values(this.removed).every(Boolean))return false;let candidates=(this.flapValues[0]<1||this.flapValues[1]<1?[0,1]:[2,3]).filter(i=>this.flapValues[i]<1),i=candidates.includes(preferred)?preferred:(candidates[0]??-1);if(i<0)return false;this.flapAnim={i,start:performance.now()};this.sfx('open');this.onMessage(i===3?'Opening the last flap…':'Open the next cardboard flap.');this.progress();this.invalidate();return true}
 destroy(){if(this.disposed)return;this.disposed=true;this.cancelGesture();for(let k of Object.keys(this.sounds||{}))this.stopSound(k);this.tagCard?.remove();this.observer?.disconnect();if(this.resizer)globalThis.removeEventListener?.('resize',this.resizer);if(this.raf)cancelAnimationFrame(this.raf);for(const f of this.paperFaces||[]){if(f.c){f.c.width=1;f.c.height=1}}for(const tex of this.textures||[])this.gl?.deleteTexture(tex);if(this.white)this.gl?.deleteTexture(this.white);if(this.buffer)this.gl?.deleteBuffer?.(this.buffer);if(this.program)this.gl?.deleteProgram?.(this.program);this.canvas.remove();this.el?.querySelector?.('.webgl-note')?.remove();this.el?.classList?.remove('no-webgl');this.gl?.getExtension('WEBGL_lose_context')?.loseContext();this.canvas.width=1;this.canvas.height=1;this.gl=null}
}
