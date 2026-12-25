// Browser-native cryptography. Decode large base64 files without a massive
// transient binary string or per-byte Array.from callback on iPhone.
export function decodeBase64(value){
 if(typeof value!=='string')throw new TypeError('Invalid gift data');
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(value);
 const pad=value.endsWith('==')?2:value.endsWith('=')?1:0;
 const result=new Uint8Array(Math.floor(value.length*3/4)-pad);
 const step=65536;let offset=0;
 for(let i=0;i<value.length;i+=step){
  const binary=atob(value.slice(i,i+step));
  for(let j=0;j<binary.length;j++)result[offset++]=binary.charCodeAt(j);
 }
 if(offset!==result.length)throw new TypeError('Invalid gift data');
 return result;
}
export async function decryptPackage(pkg,password,subtle=globalThis.crypto?.subtle){
 if(!subtle)throw new Error('HTTPS required');
 if(pkg.version!==1||pkg.iterations!==600000||pkg.algorithm!=='AES-256-GCM')throw new Error('Unsupported gift package');
 const salt=decodeBase64(pkg.salt),iv=decodeBase64(pkg.iv),encrypted=decodeBase64(pkg.data);
 if(salt.length!==16||iv.length!==12||encrypted.length<16)throw new Error('Invalid gift package');
 const km=await subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 const key=await subtle.deriveKey({name:'PBKDF2',salt,iterations:pkg.iterations,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
 const plain=await subtle.decrypt({name:'AES-GCM',iv,tagLength:128},key,encrypted);
 return JSON.parse(new TextDecoder().decode(plain));
}
export function boundedImageSize(width,height,limit=1536){
 const factor=Math.min(1,limit/Math.max(width,height));
 return [Math.max(1,Math.round(width*factor)),Math.max(1,Math.round(height*factor))];
}
// Do not load the frame-heavy help GIFs on the lock screen until requested.
export function loadHelpImages(dialog,load){
 for(const img of dialog.querySelectorAll('img[data-src]')){
  if(load){if(!img.hasAttribute('src'))img.src=img.dataset.src}
  else img.removeAttribute('src');
 }
}
