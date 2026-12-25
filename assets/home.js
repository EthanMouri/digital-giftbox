import {GiftBox} from './box.js'
import {loadPrint} from './artwork.js'
import {installIcons} from './icons.js'
installIcons()
async function hero() {
  const paper = await loadPrint(31).then(()=>31,()=>10)
  const box = new GiftBox(document.querySelector('#hero-stage'),{
    config:{style:1,paper,ribbon:1,bow:1,tag:1,from:'With love',to:'You'},muted:true,preview:true
  })
  box.setMode('rotate')
}
hero()
for (const id of [25,32,52,85]) {
  const el=document.createElement('div')
  document.querySelector('#mini-collection').append(el)
  loadPrint(id).then(image=>{
    const c=document.createElement('canvas')
    c.width=image.width;c.height=image.height
    c.getContext('2d').drawImage(image,0,0)
    el.append(c)
  }).catch(()=>el.remove())
}
