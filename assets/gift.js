import {loadDesign} from './artwork.js';
import {GiftBox,unlockGiftAudio} from './box.js';
import {canvas,drawPaper} from './textures.js';
import {installIcons,icon} from './icons.js';
import {PAPERS,RIBBONS,lookup} from './catalog.js';
import {ChristmasScene} from './christmas.js';
import {GiftMusic,publicMusic} from './music.js';
import {GiftViewer} from './viewer.js';
import {decodeBase64 as b64,decryptPackage,boundedImageSize,loadHelpImages} from './recipient-utils.js';
import {giftLayers,giftGreeting,innerScale,JOKES} from './unboxing.js';
const $=s=>document.querySelector(s);installIcons();
const packageURL=new URL('gift.enc.json',location.href);
const scene=new ChristmasScene(),viewer=new GiftViewer();let data,box,pickupBox,method='peel',layer=0,layers=[],customs=new Map(),finished=false,transitioning=false,soundMuted=false,lastScrap=0,physicalScale=1;
const music=new GiftMusic(publicMusic(document.body.dataset.music,document.body.dataset.occasion),{greeting:scene.enabled,onChange:updateMusicButtons});
const musicButtons=['#lock-music','#pickup-music','#gift-music'].map($);
function updateMusicButtons(m){for(const b of musicButtons){b.hidden=m.track==='none';b.setAttribute('aria-pressed',m.enabled);b.textContent=m.enabled?'Music on':'Music off';b.title=m.enabled&&!m.started?'Music is enabled and will start on your next interaction':'Toggle background music';}}
updateMusicButtons(music);
$('#reveal').addEventListener('play',e=>{if(e.target.matches('audio,video'))music.duck(true)},true);
for(const event of ['pause','ended','close'])$('#reveal').addEventListener(event,()=>music.duck(false),true);
for(const b of musicButtons)b.addEventListener('click',()=>{music.setEnabled(!music.enabled)});
function activateAudio(e){if(musicButtons.some(b=>b.contains(e.target)))return;music.activate(e.isTrusted===true)}
document.addEventListener('pointerdown',activateAudio,{passive:true});document.addEventListener('click',activateAudio);document.addEventListener('touchend',activateAudio,{passive:true});document.addEventListener('keydown',activateAudio);
// Attempt autoplay; iOS and other browsers can defer it until a trusted gesture.
if(music.enabled)music.activate();
const pause=ms=>new Promise(r=>setTimeout(r,document.body.classList.contains('reduced-motion')||matchMedia('(prefers-reduced-motion:reduce)').matches?25:ms));

function selectDefaultMethod(){method='peel';document.querySelector('input[name="method"][value="peel"]').checked=true}
selectDefaultMethod();
// The recipient, never a stored gift option or restored radio state, chooses Tear Away.
addEventListener('pageshow',()=>{if(!$('#locked').hidden)selectDefaultMethod()});
const helpDialog=$('#method-dialog');
$('#method-help').onclick=()=>{loadHelpImages(helpDialog,true);helpDialog.showModal()};$('#close-method').onclick=()=>helpDialog.close();helpDialog.addEventListener('close',()=>loadHelpImages(helpDialog,false));
async function decrypt(password){
 const response=await fetch(packageURL,{cache:'no-store'});if(!response.ok)throw Error('Gift unavailable');
 return decryptPackage(await response.json(),password)
}
async function loadPhoto(id,a){
 if(!a)return;
 const url=URL.createObjectURL(new Blob([b64(a.data)],{type:a.mime})),im=new Image();
 try{
  // Safari may reject decode() even though onload succeeds. Install handlers first.
  await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=url});
  const [w,h]=boundedImageSize(im.naturalWidth,im.naturalHeight,matchMedia('(pointer:coarse)').matches?1536:2048);
  const c=canvas(w,h),ctx=c.getContext('2d');if(!ctx)throw Error('Image memory unavailable');ctx.drawImage(im,0,0,w,h);customs.set(+id,c);
 }catch{}finally{URL.revokeObjectURL(url);im.removeAttribute('src')}
}
async function prepare(result){
 if(!result.config||!result.content)throw Error('Invalid gift');
 data=result;layers=giftLayers(data.config);customs.clear();
 // Decode one custom photo at a time; large photos and nested gifts otherwise
 // create an avoidable spike in decoded image memory on mobile Safari.
 await loadPhoto(data.config.paper,data.customWrap);
 for(const [id,v] of Object.entries(data.customWraps||{}))await loadPhoto(id,v);
 delete data.customWrap;delete data.customWraps;
 for(let c of layers)if(c.paper>=101&&!customs.has(c.paper))c.paper=10;
 try{await loadDesign(layers[0])}catch{ /* 3D fallback still permits revealing the gift. */ }
}
$('#unlock-form').addEventListener('submit',async e=>{e.preventDefault();const pw=$('#password').value.trim();if(!pw||transitioning)return;transitioning=true;if(!soundMuted)unlockGiftAudio();music.activate(true);method=document.querySelector('input[name="method"]:checked').value;$('#unlock-button').disabled=true;$('#unlock-status').textContent='Unlocking your gift…';try{if(!globalThis.crypto?.subtle)throw Error('HTTPS required');await prepare(await decrypt(pw));if(data.customMusic?.data){music.select(data.config.music,b64(data.customMusic.data).buffer);delete data.customMusic}else if(data.config.music&&data.config.music!=='default'&&data.config.music!==music.track){music.select(data.config.music)}scene.clear(true);$('#password').value='';$('#unlock-status').textContent='';$('#locked').hidden=true;transitioning=true;if(scene.enabled){$('#pickup').hidden=false;$('#pick-gift').disabled=true;$('#pickup-title').textContent='A Christmas gift for '+(data.config.to||'you')+'.';try{pickupBox=new GiftBox($('#pickup-stage'),{config:layers[0],custom:customs.get(layers[0].paper)||null,muted:true,interactive:false,onUnavailable:()=>{scene.box=null;$('#pick-gift').classList.add('pickup-fallback');pickupBox?.destroy();pickupBox=null}});if(pickupBox.gl){scene.box=pickupBox;pickupBox.setZoom(1.25)}else $('#pick-gift').classList.add('pickup-fallback')}catch{pickupBox?.destroy();pickupBox=null;scene.box=null;$('#pick-gift').classList.add('pickup-fallback')}await scene.deliver(()=>soundMuted?Promise.resolve():music.greet());$('#pick-gift').disabled=false;$('#pick-gift').focus({preventScroll:true});animatePickup()}else await begin();}catch(err){$('#locked').hidden=false;$('#pickup').hidden=true;$('#unlock-status').textContent=err.message==='HTTPS required'?'This gift needs a secure HTTPS link. Open the published link in Safari.':err.name==='OperationError'?'That password is incorrect. Please try again.':'Could not unlock the gift. Check the link, password and connection.';if(err.name!=='OperationError')console.error(err)}finally{$('#unlock-button').disabled=false;transitioning=false}});
$('#pick-gift').onclick=async()=>{if(transitioning)return;if(!soundMuted)unlockGiftAudio();transitioning=true;$('#pick-gift').classList.add('lifting');scene.pickup();await pause(550);scene.box=null;pickupBox?.destroy();pickupBox=null;$('#pickup').hidden=true;await begin();transitioning=false};
function animatePickup(){
 const old=pickupBox;if(!old?.gl)return;
 const start=performance.now();
 const tick=t=>{if(pickupBox!==old||$('#pick-gift').classList.contains('lifting'))return;
  const q=((t-start)%4600)-3300,active=q>=0&&q<740&&!document.body.classList.contains('reduced-motion')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wave=active?Math.sin(q/740*Math.PI)*Math.sin(q/740*Math.PI*5):0;
  if(active||old.yaw!==-.61){old.yaw=-.61+wave*.14;old.pitch=.57+wave*.065;old.invalidate()}
  requestAnimationFrame(tick);
 };requestAnimationFrame(tick);
}
async function begin(){const c=data.config;const greeting=giftGreeting(layers[0]);$('#gift-to').textContent=greeting.to;$('#gift-from').textContent=greeting.from;$('#gift-occasion').textContent=c.occasion?c.occasion.replace(/-/g,' ')+' '+(c.year||''):'A surprise';$('#unlocked').hidden=false;window.scrollTo(0,0);const panel=$('#box-panel');panel.classList.add('pickup-enter');setTimeout(()=>panel.classList.remove('pickup-enter'),900);$('#method-label').textContent=method==='peel'?'Peel & unwrap':'Tear away';await showLayer()}
async function showLayer(){let c=layers[layer];const next=layers[layer+1];finished=false;$('#reopen').hidden=true;$('#fallback-open').hidden=true;
 try{await loadDesign(c);const nextReady=next?await loadDesign(next).then(()=>true,()=>false):false;if(!box){box=new GiftBox($('#stage'),{config:c,custom:customs.get(c.paper)||null,method,onProgress:progress,onMessage:t=>$('#stage-message').textContent=t,onOpen:opened,muted:soundMuted,onUnavailable:()=>{if(!finished)enableFallback();else{box?.destroy();box=null;scene.box=null;updateZoom()}},onMove:dx=>scene.clear(true,dx),onScrap:scrap});if(!box.gl)throw Error('No WebGL')}else box.setConfig(c,customs.get(c.paper)||null);if(box.gl){box.resetView();if(nextReady)box.setInner?.(next,customs.get(next.paper),innerScale(c,next));scene.startUnwrapping(box);box.setMode(method);updateZoom()}}catch{enableFallback()}
}
function enableFallback(){box?.destroy();box=null;scene.box=null;$('#stage-message').textContent='3D is unavailable. You can still open the gift one box at a time.';$('#fallback-open').hidden=false;$('#fallback-open').disabled=false;updateZoom()}
function progress(p){$('#percent').textContent=p.percent+'%';$('#bar').style.width=p.percent+'%';$('.progress-track').setAttribute('aria-valuenow',p.percent);if(p.ready&&!p.opened)$('#stage-message').textContent='The wrapping is off! Tap or swipe each cardboard flap to open it.'}
function updateZoom(){let z=box?.zoom||1;$('#zoom-in').disabled=!box||z>=1.84;$('#zoom-out').disabled=!box||z<=.66;$('#zoom-reset').disabled=!box||Math.abs(z-1)<.01}
function zoom(value){if(!box)return;scene.clear(true);box.setZoom(value);updateZoom()}
$('#zoom-in').onclick=()=>zoom((box?.zoom||1)*1.2);$('#zoom-reset').onclick=()=>zoom(1);$('#zoom-out').onclick=()=>zoom((box?.zoom||1)/1.2);
const scrapTextures=new Map();
function scrapArt(c,method){
 let texture=scrapTextures.get(c.paper+':'+c.fit+':'+c.scale);if(!texture){texture=canvas(256);drawPaper(texture,c.paper,customs.get(c.paper)||null,c.fit,c.scale,1.7,1.7,0,[1.7,1.7,1.7]);scrapTextures.set(c.paper+':'+c.fit+':'+c.scale,texture)}
 let el=canvas(152,104),ctx=el.getContext('2d'),peel=method==='peel',rnd=(a,b)=>a+Math.random()*(b-a);
 // A tessellated piece with torn edges, creases, printed facets, and pale reverse.
 let A=[rnd(5,17),rnd(31,46)],B=[rnd(35,48),rnd(7,19)],C=[rnd(97,116),rnd(15,28)],D=[rnd(137,149),rnd(46,61)],E=[rnd(100,130),rnd(78,96)],F=[rnd(29,52),rnd(80,98)],O=[rnd(62,83),rnd(43,60)];
 if(peel){A=[6,34];B=[22,9];C=[142,17];D=[146,67];E=[118,92];F=[13,83];O=[65,53]}
 const pts=[A,B,C,D,E,F],shade=[-.16,.12,-.1,-.27,.13,-.07];
 for(let i=0;i<6;i++){let a=pts[i],b=pts[(i+1)%6];ctx.save();ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...O);ctx.lineTo(...b);ctx.lineTo((b[0]+a[0])/2+rnd(-4,4),(b[1]+a[1])/2+rnd(-5,5));ctx.closePath();ctx.clip();if((i===3&&peel)||(i===4&&!peel&&Math.random()<.65)){ctx.fillStyle='#eee9db';ctx.fillRect(0,0,152,104)}else ctx.drawImage(texture,Math.random()*100,Math.random()*100,150,150,0,0,152,104);ctx.fillStyle=shade[i]>0?'rgba(255,255,255,'+shade[i]+')':'rgba(20,15,10,'+(-shade[i])+')';ctx.fillRect(0,0,152,104);ctx.restore();ctx.beginPath();ctx.moveTo(...O);ctx.lineTo(...a);ctx.strokeStyle=i%2?'#fffaedb0':'#33292070';ctx.lineWidth=1.3;ctx.stroke()}
 return el;
}
function scrap(kind,c,method='tear'){let now=performance.now();if(kind==='paper'&&method==='tear'&&now-lastScrap<155)return;lastScrap=now;const pile=$('#debris');let el=kind==='paper'?scrapArt(c,method):document.createElement('i');el.className='discarded '+kind+(method==='peel'&&kind==='paper'?' peeled':'');let side=Math.random()<.5;el.style.cssText='--color:'+(lookup(RIBBONS,c.ribbon)?.color||'#bd945a')+';--x:'+(side?3+Math.random()*26:69+Math.random()*24)+'%;--y:'+(Math.random()*9+Math.min(9,pile.children.length*.08))+'%;--angle:'+((Math.random()-.5)*155)+'deg;--s:'+(.7+Math.random()*.65);pile.append(el);let pieces=pile.querySelectorAll('.discarded.paper');if(pieces.length>85)pieces[0].remove()}
function discardBox(c){const p=document.createElement('div');p.className='discarded-box';let n=$('#debris').querySelectorAll('.discarded-box').length;p.style.cssText='--x:'+(n%2?75+(n%3)*4:5+(n%3)*6)+'%;--y:'+(3+Math.floor(n/2)*3)+'%;--scale:'+Math.max(.35,physicalScale)+';--angle:'+(n%2?12:-14)+'deg';for(let i=0;i<4;i++)p.append(document.createElement('i'));$('#debris').append(p)}
async function opened(){if(transitioning||finished)return;transitioning=true;$('#fallback-open').disabled=true;const c=layers[layer];if(layer<layers.length-1){let message=c.message||JOKES[layer%JOKES.length];$('#layer-message').textContent=message;$('#layer-message').hidden=false;await pause(650);discardBox(c);physicalScale*=innerScale(c,layers[layer+1]);layer++;await showLayer();$('#stage').classList.add('inner-emerge');await pause(1000);$('#stage').classList.remove('inner-emerge');$('#stage-message').textContent='Another gift! Keep unwrapping.'}else{$('#layer-message').hidden=true;$('#layer-message').textContent='';finished=true;$('#fallback-open').hidden=true;$('#reopen').hidden=false;$('#stage-message').textContent='Enjoy your gift!';try{viewer.show(data.content)}catch{$('#stage-message').textContent='Your gift is open. Tap View gift again to retry the file preview.'}}transitioning=false}
$('#fallback-open').onclick=()=>{if(!transitioning&&!box)opened()};$('#reopen').onclick=()=>{try{viewer.show(data.content)}catch{$('#stage-message').textContent='The file could not be previewed. Try again after closing other browser tabs.'}};
$('#reset').onclick=()=>{if(!transitioning)$('#confirm-reset').showModal()};$('#cancel-reset').onclick=$('#cancel-reset-x').onclick=()=>$('#confirm-reset').close();$('#confirm-reset-button').onclick=async()=>{if(transitioning)return;transitioning=true;$('#confirm-reset').close();viewer.clear();layer=0;physicalScale=1;finished=false;$('#debris').replaceChildren();$('#layer-message').hidden=true;$('#layer-message').textContent='';scene.clear();try{await showLayer()}finally{transitioning=false}};
$('#sound').onclick=()=>{soundMuted=!soundMuted;if(!soundMuted)unlockGiftAudio();box?.setMuted(soundMuted);$('#sound').setAttribute('aria-pressed',!soundMuted);$('#sound').innerHTML=icon(soundMuted?'mute':'sound')+(soundMuted?'Sound off':'Sound on')};
// iPhone Safari can freeze a page in the back/forward cache or interrupt
// Web Audio when the user changes apps. Do not destroy a frozen gift.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){box?.cancelGesture?.();music.suspend()}
 else{box?.invalidate();pickupBox?.invalidate();music.activate()}
});
addEventListener('pageshow',e=>{if(e.persisted){box?.invalidate();pickupBox?.invalidate();music.activate()}});
addEventListener('pagehide',e=>{if(e.persisted){music.suspend();box?.cancelGesture?.();return}music.destroy();viewer.clear();box?.destroy();pickupBox?.destroy()});
