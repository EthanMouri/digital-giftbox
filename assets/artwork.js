// Self-hosted public print library. Custom wrap photos never enter this cache.
const prints = new Map()
export const isPrint = id => Number.isInteger(+id) && +id >= 21 && +id <= 100
export function loadPrint(id) {
  id = +id
  if (!isPrint(id)) return Promise.resolve()
  if (prints.has(id)) return prints.get(id).ready
  const image = new Image()
  const ready = new Promise((resolve,reject)=>{
    const done=(ok)=>{clearTimeout(timeout);image.onload=image.onerror=null;if(ok)resolve(image);else reject(new Error('Christmas print unavailable: '+id))}
    const timeout=setTimeout(()=>done(false),15000);
    image.onload=()=>done(true)
    image.onerror=()=>done(false)
    image.src=new URL('./prints/' + id + '.webp', import.meta.url).href
  }).catch(error=>{prints.delete(id);throw error})
  prints.set(id,{image,ready})
  return ready
}
export function printFor(id) {
  const image = prints.get(+id)?.image
  if (!image?.naturalWidth) throw new Error('Christmas print unavailable: '+id)
  return image
}
export const loadDesign = config => Promise.all(
  ['paper','ribbon','bow','tag'].map(k => loadPrint(config[k]))
)

// Keep perspective correct on the six rectangular faces. Choose different
// regions of the same artwork so adjacent panels do not look stamped out.
export function printFace(ctx,image,w,h,faceW,faceH,face,id) {
  const poses = [[.5,.47,1],[.62,.9,1.07],[.9,.15,1.20],[.1,.76,1.15],[.24,.1,1.04],[.7,.8,1.25]]
  const [fx,fy,zoom] = poses[face] ?? poses[0]
  const lettering = id === 23 || id === 61
  if (lettering) {
    // Preserve the whole inscription even on the shallow box.
    ctx.drawImage(image,0,0,w,h)
    return
  }
  const scale = Math.max(faceW/image.width,faceH/image.height)*zoom
  const width = faceW/scale, height = faceH/scale
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image,(image.width-width)*fx,(image.height-height)*fy,width,height,0,0,w,h)
}
