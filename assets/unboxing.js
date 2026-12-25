import {SIZES,DEFAULT} from './catalog.js';
export const JOKES=['Surprise! It’s another box.','You’re getting warmer… probably.','Patience is a Christmas virtue.','Surely this is the last one, right?','Santa really went overboard this year.','At this point, the wrapping paper was the real gift.','Congratulations! You’ve unlocked more cardboard.','Your dedication to unwrapping is impressive.','The suspense is part of the present.'];
export function giftLayers(config){let out=[{...DEFAULT,...config}];for(const l of (config.layers||[]).slice(0,9))out.push({...DEFAULT,...l,style:config.style,cartoonFace:config.cartoonFace,tag:0,from:config.from,to:config.to,occasion:config.occasion});return out}
export function innerScale(parent,next){let a=SIZES[parent.size]||SIZES.classic,b=SIZES[next.size]||SIZES.classic;return Math.min(...a.map((v,i)=>(v-.13)/b[i]))*.76}

export function giftGreeting(config){return {to:config.to?'A gift for '+config.to+'.':'A gift for you.',from:config.from?'With love, '+config.from:''}}
