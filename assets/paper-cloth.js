// A single connected wrapping-paper net, subdivided into a lightweight cloth.
// The five shared fold edges are welded. Different face textures are draw batches,
// not separate pieces of paper. Excess tension can cut a connected group of loose triangles.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};
const pos=(f,u,v)=>f.o.map((x,i)=>x+f.u[i]*u+f.v[i]*v);
const dist=(a,b)=>Math.hypot(...sub(a,b));
export const edgeDistance=(e,u,v)=>[u,1-u,v,1-v][e];
export const PEEL_SWIPE_LIMIT=.60;
export const PEEL_FIRST_RIP=.76;
export const PEEL_TEAR_TENSION=.06;
export function peelPoint(f,edge,progress,u,v){
 const h=edge<2,reverse=edge===1||edge===3,q=edgeDistance(edge,u,v),other=h?v:u,L=h?f.w:f.h;
 const depth=clamp(progress+Math.sin(progress*Math.PI)*(.09*(other-.5)+.027*Math.sin(other*6.28)),0,1);
 const base=pos(f,u,v),axis=unit(h?f.u:f.v).map(x=>x*(reverse?-1:1));
 if(q>=depth)return base.map((x,i)=>x+f.n[i]*.003);
 const length=(depth-q)*L,r=Math.min(.26,Math.max(.045,depth*L*.42))*(.84+.24*Math.sin(other*Math.PI));
 const angle=Math.min(length/r,Math.PI*.83),extra=Math.max(0,length-r*angle);
 // A flexible curl, with diagonal microcreases on the loose lip.
 const rough=Math.min(1,length/.22)*(.035*Math.sin(other*25+length*13)+.026*Math.sin(other*47-length*17));
 return base.map((x,i)=>x+axis[i]*(length-r*Math.sin(angle)-extra*Math.cos(angle))+f.n[i]*(.006+r*(1-Math.cos(angle))+extra*Math.sin(angle)+rough));
}
function rounded(p,dims,r){
 const base=p.map((x,i)=>clamp(x,-dims[i]/2+r,dims[i]/2-r)),n=unit(sub(p,base));
 return base.map((x,i)=>x+n[i]*(r+.003));
}
export class PaperCloth{
 constructor(faces,dims,radius,N=16){
  this.faces=faces;this.dims=dims;this.N=N;this.nodes=[];this.links=[];this.patches=[];this.meshes=[];
  const [w,h,d]=dims,offsets=[[0,0],[w+d,0],[w,0],[2*w+d,0],[0,-d],[0,h]],nodes=new Map(),links=new Set(),index=(i,j)=>i*(N+1)+j;
  for(let f of faces){
   let [ox,oy]=offsets[f.i],ids=[],triangles=[];
   for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    let u=i/N,v=j/N,s=ox+f.w*u,t=oy+f.h*v,key=Math.round(s*1e6)+','+Math.round(t*1e6),id=nodes.get(key);
    if(id===undefined){id=this.nodes.length;nodes.set(key,id);let home=rounded(pos(f,u,v),dims,radius);this.nodes.push({home,p:[...home],prev:[...home],refs:[],s,t,pinned:true,target:home})}
    this.nodes[id].refs.push({f,u,v});ids.push(id);
   }
   const addLink=(a,b,stiff)=>{let key=a<b?a+':'+b:b+':'+a;if(links.has(key))return;links.add(key);let x=this.nodes[a],y=this.nodes[b];this.links.push({a,b,rest:Math.hypot(x.s-y.s,x.t-y.t),stiff})};
   for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    let a=ids[index(i,j)];if(i<N)addLink(a,ids[index(i+1,j)],.76);if(j<N)addLink(a,ids[index(i,j+1)],.76);
    if(i<N&&j<N){let b=ids[index(i+1,j)],c=ids[index(i+1,j+1)],d0=ids[index(i,j+1)];addLink(a,c,.44);addLink(b,d0,.44);
     const verts=[[a,i/N,j/N],[b,(i+1)/N,j/N],[c,(i+1)/N,(j+1)/N],[d0,i/N,(j+1)/N]];
     // Alternating diagonals create natural triangular wrinkles.
     triangles.push(...((i+j)%2?[[verts[0],verts[1],verts[3]],[verts[1],verts[2],verts[3]]]:[[verts[0],verts[1],verts[2]],[verts[0],verts[2],verts[3]]]));
    }
   }
   this.patches.push({f,ids,triangles});
  }
  this.totalTriangles=this.patches.reduce((n,p)=>n+p.triangles.length,0);
  this.updateTargets();this.updateMeshes();
 }
 updateTargets(){
  for(let n of this.nodes){
   // A fold remains on the box until the adjacent paper has also been lifted.
   n.pinned=!n.refs.length||n.refs.some(({f,u,v})=>f.peel<=0||(f.peel<1&&edgeDistance(f.edge??0,u,v)>=f.peel));
   if(n.pinned){n.target=n.home;continue}
   const targets=n.refs.map(({f,u,v})=>peelPoint(f,f.edge??0,f.peel,u,v));
   n.target=[0,1,2].map(i=>targets.reduce((s,p)=>s+p[i],0)/targets.length);
   // Nudge free paper out of the box; emboss small creases rather than simply
   // translating panels. At a shared edge the same node is used on both sides.
   const bump=.035*Math.sin(n.s*29+n.t*19)+.024*Math.sin(n.s*47-n.t*34);
   const outward=unit(n.refs.reduce((a,{f})=>a.map((x,i)=>x+f.n[i]),[0,0,0]));
   n.target=n.target.map((x,i)=>x+outward[i]*bump);
  }
 }
 step(iterations=4){
  for(const n of this.nodes){
   if(n.pinned){n.p=[...n.home];n.prev=[...n.home];continue}
   let p=n.p;n.p=p.map((x,i)=>x+(x-n.prev[i])*.66+(n.target[i]-x)*.21);n.prev=p;
  }
  const bounds=this.dims.map(x=>x/2+.005);
  for(let j=0;j<iterations;j++){
   for(let {a,b,rest,stiff} of this.links){
    let x=this.nodes[a],y=this.nodes[b];if(x.pinned&&y.pinned)continue;
    let d0=sub(y.p,x.p),length=Math.hypot(...d0);if(length<1e-6)continue;
    let error=(length-rest)/length*stiff,mx=x.pinned?0:y.pinned?1:.5,my=y.pinned?0:x.pinned?1:.5;
    for(let k=0;k<3;k++){x.p[k]+=d0[k]*error*mx;y.p[k]-=d0[k]*error*my}
   }
   // Collision: loose paper must go around the cardboard, not through it.
   for(let n of this.nodes){if(n.pinned||n.p.some((x,i)=>Math.abs(x)>=bounds[i]))continue;
    let gaps=n.p.map((x,i)=>bounds[i]-Math.abs(x)),k=gaps.indexOf(Math.min(...gaps));
    n.p[k]=(Math.sign(n.p[k])||Math.sign(n.home[k])||1)*bounds[k];
   }
  }
  this.updateMeshes();
 }
 updateMeshes(){
  this.meshes=this.patches.map(({triangles})=>{
   let out=[];
   for(let tri of triangles){
    let pts=tri.map(([i])=>this.nodes[i].p),n=unit(cross(sub(pts[2],pts[0]),sub(pts[1],pts[0])));
    for(let k=0;k<3;k++)out.push(...pts[k],...n,tri[k][1],tri[k][2]);
   }return out;
  });
 }
 // On excessive tension, cut one connected loose section across the net.
 // Flood through shared triangle edges, including welded folds. Untouched
 // triangles cannot enter the cut, even if the swipe crosses onto them.
 cutLoose(face,u0=.5,v0=.5){
  if(!face||face.peel<PEEL_FIRST_RIP)return null;
  const eligible=[],byEdge=new Map(),key=(a,b)=>a<b?a+':'+b:b+':'+a;
  for(const patch of this.patches)for(const tri of patch.triangles){
   const f=patch.f;if(f.peel<=0)continue;
   const u=tri.reduce((s,v)=>s+v[1],0)/3,v=tri.reduce((s,v)=>s+v[2],0)/3;
   // An uncut adjacent area must have been lifted, with an irregular tear lip.
   const other=(f.edge??0)<2?v:u;const row=(Math.floor(other*this.N)+.5)/this.N;
   // A coarse, uneven paper-fiber fracture crosses the strip rather than
   // separating a perfect rectangular panel along its edge.
   const rough=.09*Math.sin(row*24+f.i*2.3)+.055*Math.sin(row*53+f.i*4.1)+.025*Math.cos(row*91);
   if(f.peel<1&&edgeDistance(f.edge??0,u,v)>Math.max(0,f.peel-.055+rough))continue;
   const item={patch,tri};eligible.push(item);
   for(let j=0;j<3;j++){let k=key(tri[j][0],tri[(j+1)%3][0]);if(!byEdge.has(k))byEdge.set(k,[]);byEdge.get(k).push(item)}
  }
  const near=item=>{const u=item.tri.reduce((s,v)=>s+v[1],0)/3,v=item.tri.reduce((s,v)=>s+v[2],0)/3;return (u-u0)**2+(v-v0)**2};
  const seed=eligible.filter(x=>x.patch.f===face).sort((a,b)=>near(a)-near(b))[0];if(!seed)return null;
  // The last tug on a face also catches any tiny already-loose scraps
  // separated by the earlier jagged fracture, instead of stranding them.
  const starts=face.peel>=1?eligible.filter(x=>x.patch.f===face):[seed];
  const seen=new Set(starts),queue=[...starts];
  for(let i=0;i<queue.length;i++){const {tri}=queue[i];for(let j=0;j<3;j++)for(let item of byEdge.get(key(tri[j][0],tri[(j+1)%3][0]))||[])if(!seen.has(item)){seen.add(item);queue.push(item)}}
  const groups=this.patches.map(()=>[]),removed=new Set(queue.map(x=>x.tri));
  for(let {patch,tri} of queue)groups[patch.f.i].push(tri);
  const meshes=groups.map(tris=>this.meshFor(tris));
  // Only these triangles are removed. Shared vertices and links of remaining
  // wrapping survive; boundaries become free edges rather than new face sheets.
  for(let patch of this.patches){patch.triangles=patch.triangles.filter(t=>!removed.has(t));patch.f.gone=patch.triangles.length===0;if(groups[patch.f.i].length)patch.f.rips=(patch.f.rips||0)+1}
  this.rebuildTopology();this.updateTargets();this.updateMeshes();
  return {meshes,triangles:removed.size};
 }
 rebuildTopology(){
  for(let n of this.nodes)n.refs=[];
  const links=new Set(),refs=new Set(),key=(a,b)=>a<b?a+':'+b:b+':'+a;
  this.links=[];
  for(let {f,triangles} of this.patches)for(let tri of triangles){
   for(let [id,u,v] of tri){let k=id+':'+f.i;if(!refs.has(k)){refs.add(k);this.nodes[id].refs.push({f,u,v})}}
   for(let j=0;j<3;j++){let a=tri[j][0],b=tri[(j+1)%3][0],k=key(a,b);if(links.has(k))continue;links.add(k);let x=this.nodes[a],y=this.nodes[b],ds=x.s-y.s,dt=x.t-y.t;this.links.push({a,b,rest:Math.hypot(ds,dt),stiff:Math.abs(ds)<1e-6||Math.abs(dt)<1e-6?.76:.44})}
  }
 }
 meshFor(triangles){
  let out=[];
  for(let tri of triangles){let pts=tri.map(([i])=>this.nodes[i].p),n=unit(cross(sub(pts[2],pts[0]),sub(pts[1],pts[0])));for(let k=0;k<3;k++)out.push(...pts[k],...n,tri[k][1],tri[k][2])}
  return out;
 }
 fraction(){
  let active=0,loose=0;
  for(let {f,triangles} of this.patches){active+=triangles.length;for(let tri of triangles){const u=(tri[0][1]+tri[1][1]+tri[2][1])/3,v=(tri[0][2]+tri[1][2]+tri[2][2])/3;if(f.peel>=1||f.peel>0&&edgeDistance(f.edge??0,u,v)<f.peel)loose++}}
  return (this.totalTriangles-active+loose*.70)/this.totalTriangles;
 }
}
// A torn section leaves as one object, with the printed faces still aligned.
export function fallingMeshes(meshes,t){
 const e=t*t,center=[0,0,0];let count=0;
 for(let mesh of meshes)for(let i=0;i<mesh.length;i+=8){for(let k=0;k<3;k++)center[k]+=mesh[i+k];count++}
 if(!count)return meshes;for(let k=0;k<3;k++)center[k]/=count;
 const a=t*.95,c=Math.cos(a),s=Math.sin(a),scale=1-.18*t,dir=unit(center),snap=1-Math.exp(-t*15);
 return meshes.map(mesh=>{let out=[];for(let i=0;i<mesh.length;i+=8){
  let x=(mesh[i]-center[0])*scale,y=(mesh[i+1]-center[1])*scale,z=(mesh[i+2]-center[2])*scale;
  let nx=mesh[i+3],ny=mesh[i+4],nz=mesh[i+5];
  out.push(center[0]+x*c-y*s+dir[0]*snap*.45+t*.45,center[1]+x*s+y*c+dir[1]*snap*.35-e*3.05,center[2]+z+dir[2]*snap*.48+t*.12,nx*c-ny*s,nx*s+ny*c,nz,mesh[i+6],mesh[i+7]);
 }return out});
}
