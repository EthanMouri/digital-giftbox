import {NEW_PAPERS,NEW_RIBBONS,NEW_BOWS,NEW_TAGS,COLLECTIONS} from './holiday-collection.js';
export const PAPERS=[
 ["Festive glow","#123e39","#f2ccb0","lights","Multicolour lights on evergreen"],
 ["Santa's workshop","#f5ead6","#b82e3e","hats","Vintage red hats and fine stars"],
 ["Christmas firs","#efe6cf","#30634b","trees","Hand-drawn evergreen silhouettes"],
 ["Woodland reindeer","#d7c3a0","#71462e","deer","Little red-nosed woodland reindeer"],
 ["Frosted friends","#c2dce0","#427476","snowmen","Illustrated snowmen and falling snow"],
 ["Midnight snowfall","#193853","#e8e5d7","snowflakes","Intricate silver snowflakes"],
 ["Candy cane lane","#f5e4da","#a52e3c","canes","Candy stripes with sprigs of holly"],
 ["Gingerbread bakery","#c4a37d","#7f4c32","ginger","Iced cookies on toasted kraft"],
 ["Nostalgic ornaments","#1a5550","#e4b87a","ornaments","Retro glass baubles"],
 ["Winter botanicals","#f3edda","#345e46","holly","Watercolour-inspired foliage"],
 ["Gilded night","#192e43","#d9ad64","stars","Metallic gold celestial stars"],
 ["Heritage tartan","#8b2938","#294a38","plaid","Traditional woven tartan"],
 ["Snowy village","#d5e1df","#9f403b","village","Illustrated snowy cottages"],
 ["Holiday toile","#f2e8d5","#993c46","toile","Red ink woodland scenery"],
 ["Nordic knit","#a53843","#f2e6ce","nordic","Classic Scandinavian Fair Isle"],
 ["Alpine forest","#c4d3c6","#416a54","forest","Layered winter pines"],
 ["The nutcracker","#f3e0cc","#a82e3c","nutcracker","Vintage wooden soldiers"],
 ["Poinsettia garden","#173f38","#bd4650","flowers","Crimson blooms and leaves"],
 ["Golden bells","#843843","#e7c17c","bells","Gilded bells with evergreen"],
 ["Peppermint twist","#fcf1dc","#bc3647","stripe","Glazed candy diagonal stripes"]
].map((p,i)=>({id:i+1,name:p[0],bg:p[1],ink:p[2],motif:p[3],description:p[4]})).concat(NEW_PAPERS);
const decor=[
 ["Cranberry satin","#a82c3d","satin"],["Evergreen satin","#235744","satin"],["Champagne gold","#c99b55","metal"],["Silver frost","#b5c5ca","metal"],["Ivory silk","#e7d9bb","satin"],["Burgundy velvet","#691f35","velvet"],["Forest velvet","#183d31","velvet"],["Red velvet","#bd263b","velvet"],["Gilded edge","#a52f3c","edge"],["Gold metallic","#e0b75e","metal"],["Candy cane","#d74652","candy"],["Heritage plaid","#9d3b45","plaid"],["Midnight navy","#203b5c","satin"],["Icy blue","#9cc6dc","satin"],["Copper shimmer","#b8754a","metal"],["Holly green","#367751","edge"],["Kraft linen","#bca17c","linen"],["Snowflake white","#ebe7dd","snow"],["Red & gold stripe","#a6333e","stripe"],["Dusty rose","#bb7d82","satin"]
];
export const RIBBONS=decor.map((d,i)=>({id:i+1,name:d[0],color:d[1],finish:d[2]})).concat(NEW_RIBBONS);
export const BOWS=decor.map((d,i)=>({id:i+1,name:d[0]+" bow",color:d[1],finish:d[2],loops:i%5===2?6:i%4===3?4:2})).concat(NEW_BOWS);
const tags=[
 ["Classic ivory","#f3e5cb","#8b2b38","holly"],["Cranberry scallop","#a83243","#f6e6cc","stars"],["Evergreen ticket","#244b3e","#e9d19d","trees"],["Gold-edged cream","#f6ead5","#9e7040","frame"],["Snowflake blue","#dae8ec","#426b85","snow"],["Kraft & sprig","#ccad85","#365b40","holly"],["Candy stripe","#fff2e1","#b62d43","stripe"],["Santa's post","#b53543","#fff0d7","stamp"],["Vintage ornament","#e7ddd0","#9a4850","ornament"],["Midnight stars","#253751","#e8c27f","stars"],["Rustic plaid","#e0c3a1","#842e38","plaid"],["Winter pine","#d8e1cd","#37664f","trees"],["Silver mist","#e3ebec","#617982","frame"],["Gingerbread","#cda77d","#70422d","stamp"],["Nordic ivory","#f1e4d1","#ad3448","snow"],["Poinsettia","#f1d7d0","#942f43","flower"],["Gold foil","#d8bd80","#4b3d2e","frame"],["Noel red","#9b3140","#f6dcb3","stars"],["Woodland sage","#d3dcc6","#4b6a4a","holly"],["Frosted ticket","#edf0ec","#496c82","snow"]
];
export const TAGS=tags.map((t,i)=>({id:i+1,name:t[0],bg:t[1],ink:t[2],motif:t[3],shape:i%4})).concat(NEW_TAGS);
export {COLLECTIONS};
export const BUILTIN_MAX=100;
export const CUSTOM_MIN=101;
export const STYLES=[{id:1,name:"Realistic",desc:"Soft light · fine paper texture"},{id:2,name:"Playful",desc:"Bright color · rounded highlights"},{id:3,name:"Minimal",desc:"Clean lines · soft contrast"}];
export const SIZES={classic:[1.66,1.2,1.42],cube:[1.45,1.45,1.45],wide:[2.02,.95,1.32],tall:[1.27,1.77,1.25]};
export const DEFAULT={style:1,paper:10,ribbon:1,bow:1,tag:1,from:"",to:"",occasion:"christmas",year:2026,size:"classic",fit:"repeat",scale:1,customId:101};
export const lookup=(list,id)=>list.find(x=>x.id===+id);
export const two=n=>String(n).padStart(2,"0");
