// Music and greeting share the gift's already user-activated Web Audio
// context. No network or third-party audio service is used by a recipient.
import {unlockGiftAudio} from './box.js';
export const MUSIC_TRACKS={
 'silent-night':{label:'Silent Night · gentle piano and bells',file:'silent-night.mp3'},
 'deck-the-halls':{label:'Deck the Halls · festive instrumental',file:'deck-the-halls.mp3'},
 'none':{label:'No background music',file:null}
};
export const DEFAULT_MUSIC='silent-night';
export const validMusic=value=>typeof value==='string'&&(value==='default'||Object.hasOwn(MUSIC_TRACKS,value)||/^custom-(?:10[1-9]|1[1-9][0-9]|[2-9][0-9]{2}|[1-9][0-9]{3})$/.test(value));
export const publicMusic=(value,occasion='christmas')=>value&&validMusic(value)&&Object.hasOwn(MUSIC_TRACKS,value)?value:value==='default'||!value||String(value).startsWith('custom-')?(String(occasion).toLowerCase()==='christmas'?DEFAULT_MUSIC:'none'):'none';
const asset=file=>new URL(file,import.meta.url).href;
const decode=async(ctx,bytes)=>ctx.decodeAudioData(await bytes);
const loaded=(file)=>fetch(asset(file)).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function bounded(p,ms){let timer;return Promise.race([p,new Promise(r=>{timer=setTimeout(()=>r(null),ms)})]).finally(()=>clearTimeout(timer))}
export class GiftMusic{
 constructor(track,{greeting=false,onChange=()=>{}}={}){
  this.track=track;this.enabled=track!=='none';this.optedOut=false;this.onChange=onChange;this.greetingEnabled=greeting;this.generation=0;this.source=null;this.started=false;this.preload(track);if(greeting)this.voice=loaded('santa-greeting.wav').catch(()=>null);
 }
 preload(id){this.bytes=MUSIC_TRACKS[id]?.file?loaded(MUSIC_TRACKS[id].file).catch(()=>null):null;this.buffer=null}
 activate(trusted=false){
  const ctx=unlockGiftAudio(trusted);
  if(ctx&&ctx!==this.ctx){
   if(this.ctx){this.ctx.removeEventListener?.('statechange',this.stateChanged);this.stop()}
   this.ctx=ctx;
   this.stateChanged=()=>{this.started=Boolean(this.enabled&&this.source&&ctx.state==='running');this.onChange(this)};
   ctx.addEventListener?.('statechange',this.stateChanged);
  }
  if(this.ctx&&this.enabled)this.start();
  this.stateChanged?.();
  return this.ctx
 }
 async start(){
  if(!this.enabled||!this.ctx||this.source||this.loading||!this.bytes)return;
  const generation=this.generation;this.loading=true;
  try{
   const ctx=this.ctx,bytes=await this.bytes;if(!bytes)return;
   let buffer=this.buffer||await decode(ctx,bytes.slice(0));if(generation!==this.generation||!this.enabled)return;
   this.buffer=buffer;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(ctx.destination);source.start(0);gain.gain.setTargetAtTime(.17,ctx.currentTime,.16);this.source=source;this.gain=gain;this.started=ctx.state==='running';
  }catch{}finally{if(generation===this.generation){this.loading=false;this.onChange(this)}}
 }
 stop(){this.generation++;this.loading=false;if(this.source){try{this.source.stop()}catch{}this.source.disconnect();this.gain?.disconnect();this.source=null}this.started=false}
 setEnabled(enabled){this.optedOut=!enabled;this.enabled=Boolean(enabled)&&this.track!=='none';if(!this.enabled)this.stop();else this.activate(true);this.onChange(this)}
 select(track,buffer=null){this.stop();this.track=track;this.preload(track);if(buffer)this.bytes=Promise.resolve(buffer);this.enabled=track!=='none'&&!this.optedOut;this.onChange(this);if(this.enabled)this.start()}
 suspend(){if(this.ctx?.state==='running')this.ctx.suspend?.().catch(()=>{})}
 duck(down){if(this.gain&&this.ctx)this.gain.gain.setTargetAtTime(down?.045:.17,this.ctx.currentTime,.15)}
 async greet(){
  // Call only after successful password decryption. A user gesture
  // previously unlocked the context; keep voice separate from the music.
  try{
   if(!this.ctx||!this.voice){await wait(1200);return}
   const bytes=await bounded(this.voice,2000);if(!bytes){await wait(1200);return}
   const buffer=await bounded(decode(this.ctx,bytes.slice(0)),2000);if(!buffer)return;
   const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();gain.gain.value=.83;source.buffer=buffer;source.connect(gain);gain.connect(this.ctx.destination);this.duck(true);source.start();
   await Promise.race([new Promise(r=>source.onended=r),wait((buffer.duration+.35)*1000)]);source.disconnect();gain.disconnect();
  }catch{await wait(800)}finally{this.duck(false)}
 }
 destroy(){this.stop();this.ctx?.removeEventListener?.('statechange',this.stateChanged)}
}
