/* Small modelling kit: rounded, smooth-shaded parts made in code, merged into single meshes with a colour per part */
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
export const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* one dial for how finely everything is modelled: 1 is close-up, .25 is a face in a crowd */
let K=1;export const setQ=k=>{K=k},fine=()=>K>.4;const sg=(n,lo)=>Math.max(lo,Math.round(n*K));
const M=THREE.Matrix4,V=THREE.Vector3,Q=THREE.Quaternion,E=THREE.Euler;
export const at=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>new M().compose(new V(x,y,z),new Q().setFromEuler(new E(rx,ry,rz)),typeof s==='number'?new V(s,s,s):new V(...s));
const bare=g=>{const t=g.toNonIndexed;g.toNonIndexed=function(){return this.index?t.call(this):this};if(g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');return g};
const cache=new Map,memo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
/* a ball pushed towards a box: n=2 is a ball, 4 a soft block, 8 nearly a box. top narrows it upwards */
export function blob(w,h,d,n=3,top=1,seg=18,lean=0){seg=sg(seg,5);return memo(['b',w,h,d,n,top,seg,lean].join(),()=>{let g=mergeVertices(bare(new THREE.SphereGeometry(1,seg,Math.max(K<1?4:8,Math.round(seg*.7)))),1e-4);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1/Math.pow(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n,1/n);x*=k;y*=k;z*=k;const t=1+(top-1)*(y*.5+.5);p.setXYZ(i,x*w/2*t,y*h/2,z*d/2*t+lean*(y*.5+.5))}g.computeVertexNormals();return g.toNonIndexed()})}
/* a limb: rounded at both ends, thicker at one than the other */
export function limb(a,b,ra,rb,seg=12){const A=new V(...a),B=new V(...b),L=A.distanceTo(B),pts=[],N=sg(5,1);seg=sg(seg,4);for(let i=0;i<=N;i++){const t=-Math.PI/2+i/N*Math.PI/2;pts.push(new THREE.Vector2(Math.max(1e-4,Math.cos(t)*ra),Math.sin(t)*ra))}for(let i=0;i<=N;i++){const t=i/N*Math.PI/2;pts.push(new THREE.Vector2(Math.max(1e-4,Math.cos(t)*rb),L+Math.sin(t)*rb))}const g=bare(new THREE.LatheGeometry(pts,seg));const q=new Q().setFromUnitVectors(new V(0,1,0),B.clone().sub(A).normalize());g.applyMatrix4(new M().compose(A,q,new V(1,1,1)));return g.toNonIndexed()}
export const box=(w,h,d)=>bare(new THREE.BoxGeometry(w,h,d)).toNonIndexed();
export const rbox=(w,h,d,r=.02,s=3)=>K<.4?box(w,h,d):memo(['r',w,h,d,r,s].join(),()=>{const x=Math.max(.001,w/2-r),y=Math.max(.001,h/2-r),z=Math.max(.001,d/2-r);const g=bare(new THREE.BoxGeometry(w,h,d,s*2,s*2,s*2)),p=g.attributes.position,nn=g.attributes.normal,c=new V,q=new V;
  for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);/* push the segments into the corners */const f=(v,H,I)=>{const k=v/H;const a=Math.abs(k),e=Math.sign(k);return a<1e-6?0:a>=.999?e*H:e*(I+(H-I)*Math.max(0,(a-.34)/.66))};q.set(f(q.x,w/2,x),f(q.y,h/2,y),f(q.z,d/2,z));c.set(Math.max(-x,Math.min(x,q.x)),Math.max(-y,Math.min(y,q.y)),Math.max(-z,Math.min(z,q.z)));q.sub(c);if(q.lengthSq()<1e-12)q.fromBufferAttribute(nn,i);q.normalize();nn.setXYZ(i,q.x,q.y,q.z);p.setXYZ(i,c.x+q.x*r,c.y+q.y*r,c.z+q.z*r)}return g.toNonIndexed()});
export const cyl=(r0,r1,h,n=24,open=false)=>bare(new THREE.CylinderGeometry(r1,r0,h,sg(n,5),1,open)).toNonIndexed();
export const tube=(pts,r,n=8,seg=24)=>bare(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)),false,'catmullrom',.3),sg(seg,4),r,sg(n,4),false)).toNonIndexed();
export const torus=(R,r,arc=6.2832,a=20,b=8)=>bare(new THREE.TorusGeometry(R,r,sg(b,3),sg(a,6),arc)).toNonIndexed();
export const lathe=(pts,n=28)=>bare(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),sg(n,6))).toNonIndexed();
export const extrude=(shape,depth,bevel=.015)=>bare(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:16})).toNonIndexed();
/* a pile of coloured parts */
export class Pile{constructor(slots){this.g=[];this.slots=slots}
  add(geo,color,m){const g=geo.clone();if(g.attributes.uv)g.deleteAttribute("uv");if(m)g.applyMatrix4(m);let sl=0,c;if(color[0]==='@'){sl=+color[1];const k=+color.slice(3)||1;c=new THREE.Color(k,k,k)}else c=new THREE.Color(color);if(this.slots){const n=g.attributes.position.count;g.setAttribute('slot',new THREE.BufferAttribute(new Float32Array(n).fill(sl),1))}const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));this.g.push(g);return this}
  move(m){this.g.forEach(g=>g.applyMatrix4(m));return this}
  take(o){this.g.push(...o.g);return this}
  geo(){return mergeGeometries(this.g,false)}}
/* cheap soft shading: things low down between the seats get darker, as they would in life */
export function sink(geo,y0,y1,floor){const p=geo.attributes.position,c=geo.attributes.color;for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,(p.getY(i)-y0)/(y1-y0))),k=floor+(1-floor)*t*t*(3-2*t);c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}return geo}
/* a skin stretched over rows of points; every row the same length. closed joins the last point back to the first */
export function loft(rows,closed){const n=rows[0].length,p=[],ix=[];for(const r of rows)for(const q of r)p.push(...q);for(let j=0;j<rows.length-1;j++)for(let i=0;i<(closed?n:n-1);i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g.toNonIndexed()}
/* outline of a block with rounded corners, seen from above */
export const plan=(w,l,r,n=5)=>{const o=[],x=w/2-r,z=l/2-r;for(const[a,b,k]of[[x,z,0],[-x,z,1],[-x,-z,2],[x,-z,3]])for(let i=0;i<=n;i++){const t=(k+i/n)*Math.PI/2;o.push([a+Math.cos(t)*r,b+Math.sin(t)*r])}return o};
/* a rounded block standing on y0, with a small bevel at the top. Light enough to use hundreds of times */
export function slab(w,l,r,y0,y1,n=5,bev=.06){const f=(e,y)=>plan(w-e*2,l-e*2,Math.max(.01,r-e),n).map(([x,z])=>[x,y,z]);const a=f(0,y0),b=f(0,y1-bev),c=f(bev*.35,y1-bev*.3),d=f(bev,y1);const s=[loft([a,b],true),loft([b,c,d],true)],p=[];for(let i=1;i<d.length-1;i++)p.push(...d[0],...d[i+1],...d[i]);const t=new THREE.BufferGeometry;t.setAttribute('position',new THREE.Float32BufferAttribute(p,3));t.computeVertexNormals();return mergeGeometries([...s,t],false)}
export const flatQuad=(w,l,y=0,x=0,z=0)=>{const g=new THREE.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);g.translate(x,y,z);return g.toNonIndexed()};
