/* A city bus as a painted model. Front faces +z; doors are on its left (+x), driver on the right, as in Australia */
import * as THREE from 'three';
import {Pile,blob,limb,rbox,cyl,torus,tube,lathe,extrude,at} from './kit.js';
export const L=11.8,W=2.56,FL=.36;const CREAM='#f3ecda',NAVY='#22395a',GOLD='#e7a63c',DARK='#1b2026',STEEL='#b9c0c4';
const RC=.42;/* corner radius seen from above */
/* outline of the body from above, as points with outward normals */
function plan(inset=0,n=10){const x=W/2-inset,z=L/2-inset,r=RC-inset*.6,o=[];const c=[[x-r,z-r,0],[-x+r,z-r,1],[-x+r,-z+r,2],[x-r,-z+r,3]];for(const[cx,cz,k]of c)for(let i=0;i<=n;i++){const a=(k+i/n)*Math.PI/2;o.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}return o}
/* wrap a ring of colour around that outline. prof: [y, inset] from bottom to top. keep(x,z): leave gaps */
function wrap(prof,keep){const p=[],nn=[];const rows=prof.map(([y,i])=>plan(i).map(q=>[q[0],y,q[1],q[2],q[3]]));for(let j=0;j<rows.length-1;j++){const dy=prof[j+1][0]-prof[j][0],di=prof[j+1][1]-prof[j][1],l=Math.hypot(dy,di)||1,ny=di/l,nh=dy/l;const A=rows[j],B=rows[j+1],n=A.length;for(let i=0;i<n;i++){const k=(i+1)%n,a=A[i],b=A[k],c=B[k],d=B[i];if(keep&&!keep((a[0]+b[0])/2,(a[2]+b[2])/2))continue;for(const q of[a,d,c,a,c,b]){p.push(q[0],q[1],q[2]);nn.push(q[3]*nh,ny,q[4]*nh)}}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));return g}
const WZ=[3.5,-2.75],DOOR=[4.72],DW=1.2,WR=.47;/* wheels and door along the bus */
const PX=1.01,PANES=[[2.98,5.05],[.95,2.88],[-1.08,.85],[-3.9,-1.18]];
const POLES=[[.31,3.98],[-.31,2.98],[.31,2.2],[-.31,1.42],[.31,.64],[-.31,-.14],[.31,-.92],[-.31,-1.7],[.31,-2.48],[-.31,-3.26],[.31,-4.04]];
/* 49 seats and the driver make fifty */
export const PITCH=.785;
export function seats(){const s=[];for(let i=0;i<11;i++)for(const x of[-1.0,-.53,.53,1.0])s.push([x,FL,3.42-i*PITCH]);for(let i=0;i<5;i++)s.push([-.99+i*.495,FL+.14,-5.2]);return s}
export const DRIVER=[-.68,FL+.12,L/2-1.32];
export function body(){const B=new Pile,D=new Pile,G=[],LT=new Pile,R=new Pile,RD=new Pile;/* painted shell, trim and insides, glass, lights */
  const mid=(x,z)=>Math.abs(x)<W/2-.02||Math.abs(z)>L/2-RC-.001;/* corners and ends only: the long sides are cut from sheet */
  const ends=(x,z)=>Math.abs(z)>L/2-RC-.001;
  /* skirt */
  B.add(wrap([[.27,.05],[.31,.012],[.36,0],[.62,0]],ends),NAVY);B.add(wrap([[.62,0],[1.08,0]],ends),CREAM);B.add(wrap([[.615,-.006],[.62,-.012],[.68,-.012],[.685,-.006]],ends),GOLD);
  /* long sides, cut in fine columns around the wheel arches and the door */
  const arch=(z,y0)=>{let y=y0;for(const w of WZ){const d=Math.abs(z-w),R=WR+.115;if(d<R)y=Math.max(y,.47+Math.sqrt(R*R-d*d))}return y},inDoor=(q,z)=>q>0&&DOOR.some(d=>Math.abs(z-d)<DW/2);
  const strip=(q,y0,y1,out,tuck=0)=>{const p=[],n=[],z1=L/2-RC,N=440,X=q*(W/2+out);for(let i=0;i<N;i++){const a=-z1+i*2*z1/N,b=-z1+(i+1)*2*z1/N;if(inDoor(q,(a+b)/2))continue;const ya=arch(a,y0),yb=arch(b,y0);if(ya>=y1&&yb>=y1)continue;const t=Math.min(ya,y1),u=Math.min(yb,y1),xl=X-q*tuck;const A=[t===y0?xl:X,t,a],Bb=[X,y1,a],C=[X,y1,b],E=[u===y0?xl:X,u,b];for(const v of q>0?[A,Bb,C,A,C,E]:[A,C,Bb,A,E,C]){p.push(...v);n.push(q,0,0)}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g};
  for(const q of[-1,1]){B.add(strip(q,.27,.36,0,.05),NAVY);B.add(strip(q,.36,.62,0),NAVY);B.add(strip(q,.62,1.08,0),CREAM);B.add(strip(q,.62,.685,.009),GOLD);
    /* wheel arch lips and dark wells */
    for(const w of WZ){B.add(torus(WR+.115,.026,3.14,28,8),DARK,at(q*(W/2+.004),.47,w,0,1.5708,0));D.add(cyl(WR+.11,WR+.11,.2,28),'#0d0f12',at(q*(W/2-.4),.47,w,0,0,1.5708));D.add(cyl(WR+.112,WR+.112,.34,28,true),'#15181c',at(q*(W/2-.175),.47,w,0,0,1.5708))}}
  /* window line, pillars, upper band and roof edge */
  B.add(wrap([[1.08,0],[1.11,-.008],[1.14,0]],(x,z)=>!(x>W/2-.02&&DOOR.some(d=>Math.abs(z-d)<DW/2))&&!(z>L/2-.6)&&ends(x,z)),NAVY);
  for(const q of[-1,1]){let from=-(L/2-RC);const run=(a,b)=>{if(b-a>.05)B.add(rbox(.05,.065,b-a,.015,2),NAVY,at(q*(W/2-.012),1.11,(a+b)/2))};if(q>0)for(const d of[...DOOR].sort((a,b)=>a-b)){run(from,Math.min(d-DW/2,L/2-RC));from=d+DW/2}run(from,L/2-RC)}
  R.add(wrap([[2.33,0],[2.46,.002],[2.54,.018],[2.6,.05],[2.645,.1],[2.675,.165],[2.69,.24]]),CREAM);R.add(wrap([[2.69,.24],[2.68,.2],[2.33,.05]].reverse()),'#d9d5c8');B.add(wrap([[2.285,-.004],[2.3,-.012],[2.33,-.012],[2.345,-.004]]),NAVY);
  const pil=[-4.5,-3.25,-2.0,-.75,.5,1.75,3.0,4.08];for(const z of pil)for(const q of[-1,1]){if(q>0&&DOOR.some(d=>Math.abs(z-d)<DW/2-.05))continue;D.add(rbox(.045,1.18,.075,.015,2),DARK,at(q*(W/2-.03),1.71,z))}
  for(const q of[-1,1])for(const z of[1,-1])D.add(limb([q*(W/2-.13),1.1,z*(L/2-.135)],[q*(W/2-.13),2.32,z*(L/2-.135)],.045,.045,12),z>0?DARK:NAVY);
  /* glass, as one wrapped sheet, a little inside the body */
  G.push(wrap([[1.1,.022],[2.32,.022]],(x,z)=>!(x>W/2-.05&&DOOR.some(d=>Math.abs(z-d)<DW/2))&&z<L/2-.2));/* the windscreen runs lower */G.push(wrap([[1.0,.012],[2.02,.012]],(x,z)=>z>L/2-.42));
  /* front: sign, face, lights, wipers, mirrors, bumper, plate */
  D.add(rbox(1.98,.34,.07,.03,3),'#0f1216',at(0,2.17,L/2-.045));B.add(wrap([[.9,-.004],[1.0,-.004],[1.02,.01]],(x,z)=>z>L/2-.42),DARK);
  D.add(rbox(1.5,.13,.05,.03,3),DARK,at(0,.78,L/2+.004));for(let i=0;i<9;i++)D.add(rbox(.1,.018,.02,.006,1),'#4b535a',at(-.56+i*.14,.78,L/2+.034));
  B.add(rbox(2.14,.2,.14,.06,3),DARK,at(0,.36,L/2-.01));B.add(blob(.2,.15,.03,3,1,16),GOLD,at(0,.92,L/2+.012));
  for(const q of[-1,1]){D.add(blob(.34,.2,.12,2.7,1,20),'#20262c',at(q*.86,.62,L/2-.035,0,q*.16));LT.add(blob(.14,.14,.06,2,1,18),'#fff6dc',at(q*.9,.62,L/2+.018,0,q*.16));LT.add(blob(.085,.1,.05,2.2,1,14),'#ffb03a',at(q*.755,.62,L/2+.026,0,q*.1));D.add(torus(.072,.009,6.28,22,8),STEEL,at(q*.9,.62,L/2+.036,0,q*.16));LT.add(blob(.075,.05,.04,2.4,1,10),'#fff2cf',at(q*.8,.38,L/2+.062));
    D.add(tube([[q*(W/2-.14),2.36,L/2-.06],[q*(W/2+.1),2.38,L/2+.16],[q*(W/2+.13),2.2,L/2+.2]],.018,8,14),DARK);D.add(blob(.15,.36,.09,3.4,1,16),DARK,at(q*(W/2+.13),2.0,L/2+.2));D.add(rbox(.12,.3,.008,.004,1),'#c9dbe6',at(q*(W/2+.13),2.0,L/2+.153));
    D.add(tube([[q*.12,.98,L/2+.02],[q*.42,1.3,L/2+.032],[q*.78,1.62,L/2-.005]],.009,6,12),'#15181c')}
  D.add(rbox(.42,.12,.016,.008,2),'#fbfaf5',at(0,.52,L/2+.066));
  /* back */
  D.add(rbox(1.5,.5,.03,.03,3),'#2d3a4c',at(0,.83,-L/2-.004));for(let i=0;i<6;i++)D.add(rbox(1.2,.022,.02,.008,1),'#141a22',at(0,.67+i*.06,-L/2-.022));B.add(rbox(2.14,.19,.13,.06,3),DARK,at(0,.36,-L/2+.012));for(const q of[-1,1]){LT.add(blob(.1,.28,.05,2.8,1,14),'#d5281d',at(q*1.02,.86,-L/2+.028,0,-q*.4));LT.add(blob(.1,.1,.05,2.4,1,12),'#ffae35',at(q*1.02,1.03,-L/2+.03,0,-q*.4))}D.add(rbox(.42,.12,.016,.008,2),'#fbfaf5',at(0,.52,-L/2-.02));
  /* wheels */
  const T=new Pile;for(const w of WZ)for(const q of[-1,1]){const m=at(q*(W/2-.13),.47,w,0,0,-q*1.5708);T.add(lathe([[.26,-.13],[.4,-.135],[.45,-.12],[.47,-.085],[.47,.085],[.45,.12],[.4,.135],[.27,.13]],40),'#1a1b1d',m);T.add(lathe([[0,.05],[.07,.055],[.09,.035],[.16,.045],[.2,.09],[.262,.12],[.29,.128]],36),STEEL,m);T.add(cyl(.055,.045,.05,18),'#8b949a',m.clone().multiply(at(0,.075,0)));for(let i=0;i<8;i++){const a=i/8*6.283;T.add(cyl(.013,.011,.022,8),'#6f777d',m.clone().multiply(at(Math.cos(a)*.125,.052,Math.sin(a)*.125)))}for(let i=0;i<30;i++){const a=i/30*6.283;T.add(rbox(.012,.15,.03,.004,1),'#0f1011',m.clone().multiply(at(Math.cos(a)*.468,0,Math.sin(a)*.468,0,-a)))}}
  D.take(T);
  /* inside: floor, step, walls below the windows, engine box under the back row */
  D.add(rbox(W-.1,.07,L-.12,.02,2),'#5d6771',at(0,FL-.035,0));D.add(rbox(W-.12,.14,.98,.02,2),'#66707a',at(0,FL+.07,-5.28));D.add(rbox(.5,.006,9.6,.002,1),'#7a858e',at(0,FL+.003,-.6));for(const q of[-1,1])D.add(rbox(.03,.008,9.6,.003,1),GOLD,at(q*.262,FL+.003,-.6));D.add(rbox(1.0,.12,1.3,.03,3),'#4e5760',at(-.7,FL+.06,L/2-1.1));
  for(const q of[-1,1]){let from=-(L/2-.3);const run=(a,b)=>{if(b-a>.05)D.add(rbox(.03,.74,b-a,.01,1),'#d9dcda',at(q*(W/2-.075),.73,(a+b)/2))};if(q>0)for(const d of[...DOOR].sort((a,b)=>a-b)){run(from,d-DW/2);from=d+DW/2}run(from,L/2-.3);for(const w of WZ)D.add(blob(.46,.4,1.16,5,.94,18),'#c9cfd0',at(q*(W/2-.28),FL+.14,w))}
  /* driver's cab, on the right */
  D.add(rbox(1.0,.5,.4,.1,4),'#2b3138',at(-.66,.98,L/2-.36,-.25));D.add(torus(.19,.018,6.28,30,8),'#15181b',at(-.68,1.24,L/2-.62,-1.0));D.add(limb([-.68,1.0,L/2-.5],[-.68,1.23,L/2-.62],.026,.022,8),'#15181b');for(let i=0;i<3;i++){const a=i*2.094+.5;D.add(limb([-.68,1.232,L/2-.62],[-.68+Math.cos(a)*.18,1.232+Math.sin(a)*.1,L/2-.62+Math.sin(a)*.152],.012,.012,6),'#15181b')}LT.add(rbox(.24,.12,.01,.004,1),'#7fd0e8',at(-.68,1.215,L/2-.33,-.95));
  D.add(rbox(1.04,1.05,.03,.012,2),'#aab4b9',at(-.7,1.15,L/2-1.66));D.add(rbox(.03,.62,.62,.012,2),'#aab4b9',at(-.18,.94,L/2-1.34));D.add(rbox(.2,.34,.16,.04,3),'#3c6fae',at(.02,1.28,L/2-1.05,0,-.4));LT.add(rbox(.12,.1,.008,.003,1),'#9fe3c0',at(.055,1.33,L/2-.97,-.2,-.4));
  /* yellow poles and rails */
  const Y='#f0b32c',pole=(x,z,y=FL,t=2.4)=>{RD.add(cyl(.0165,.0165,t-y,14),Y,at(x,(t+y)/2,z));RD.add(cyl(.032,.028,.03,14),Y,at(x,y+.015,z))};for(const[x,z]of POLES)pole(x,z);for(const x of[-.34,.34]){RD.add(tube([[x,2.32,3.2],[x,2.16,3.1],[x,2.15,1],[x,2.15,-3],[x,2.16,-4.7],[x,2.32,-4.8]],.0155,10,60),Y);for(let i=0;i<9;i++){const z=2.7-i*.86;RD.add(tube([[x,2.15,z-.05],[x,2.02,z-.055],[x,1.965,z],[x,2.02,z+.055],[x,2.15,z+.05]],.008,6,14),'#30353b')}}
  for(const[x,z]of POLES)RD.add(blob(.045,.07,.045,3,1,12),'#d8301c',at(x,1.5,z+.012));
  /* doors: two folding leaves each */
  for(const d of DOOR)for(const q of[-1,1]){D.add(rbox(.045,1.9,.05,.012,2),DARK,at(W/2-.02,1.29,d+q*(DW/2-.02)));const z=d+q*DW/4;D.add(rbox(.04,.07,DW/2-.05,.012,2),DARK,at(W/2-.02,.36,z));D.add(rbox(.04,.07,DW/2-.05,.012,2),DARK,at(W/2-.02,2.22,z));D.add(rbox(.04,1.85,.035,.01,2),DARK,at(W/2-.02,1.29,d+q*.025));D.add(tube([[W/2-.07,.9,z],[W/2-.11,1.1,z],[W/2-.07,1.45,z]],.012,8,12),Y);const g=new THREE.PlaneGeometry(DW/2-.07,1.8);g.deleteAttribute('uv');g.applyMatrix4(at(W/2-.02,1.29,z,0,1.5708));G.push(g.toNonIndexed())}
  /* bench frames and shells are painted; the padding carries its own cloth */
  const S=new Pile,F=[];for(const[x,y,z]of[...seats(),DRIVER]){const back=z<-5;S.add(rbox(.445,.06,.44,.028,3),'#3a434d',at(x,y+.375,z-.02));S.add(rbox(.44,.66,.05,.028,3),'#3a434d',at(x,y+.74,z-.272,-.13));if(!back){S.add(limb([x,y,z-.03],[x,y+.35,z-.03],.026,.026,10),'#8d969c');S.add(tube([[x-.16,y+1.02,z-.31],[x-.15,y+1.1,z-.322],[x,y+1.115,z-.324],[x+.15,y+1.1,z-.322],[x+.16,y+1.02,z-.31]],.014,8,18),Y)}
    for(const[w,h,dd,m]of[[.41,.085,.41,at(x,y+.425,z-.01,-.03)],[.405,.6,.075,at(x,y+.75,z-.228,-.13)]]){const g=rbox(w,h,dd,.034,4).clone(),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)*2.4+x*3;uv[i*2+1]=(h>.2?p.getY(i):p.getZ(i))*2.4}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.applyMatrix4(m);F.push(g)}}
  /* the lid: roof skin, hatches, air con */
  /* glass roof, like a sightseeing coach: a painted frame, four big panes, air con at the back */
  {const o=plan(.2),s=new THREE.Shape;o.forEach((q,i)=>i?s.lineTo(q[0],-q[1]):s.moveTo(q[0],-q[1]));for(const[a,b]of PANES){const h=new THREE.Path,x=PX,r=.09,y0=-b,y1=-a;h.moveTo(-x+r,y0);h.lineTo(x-r,y0);h.quadraticCurveTo(x,y0,x,y0+r);h.lineTo(x,y1-r);h.quadraticCurveTo(x,y1,x-r,y1);h.lineTo(-x+r,y1);h.quadraticCurveTo(-x,y1,-x,y1-r);h.lineTo(-x,y0+r);h.quadraticCurveTo(-x,y0,-x+r,y0);s.holes.push(h)}R.add(extrude(s,.03,.014),CREAM,at(0,2.678,0,-1.5708));
    for(const[a,b]of PANES){for(const q of[-1,1]){R.add(rbox(.022,.02,b-a-.12,.006,1),DARK,at(q*(PX-.012),2.715,(a+b)/2));R.add(rbox(PX*2-.16,.02,.022,.006,1),DARK,at(0,2.715,(a+b)/2+q*((b-a)/2-.012)))}}}
  R.add(rbox(1.72,.2,1.25,.09,4),'#e6dfcc',at(0,2.82,-4.72));for(const q of[-1,1]){R.add(torus(.24,.02,6.28,30,8),'#8e938f',at(q*.45,2.922,-4.72,1.57));R.add(cyl(.225,.225,.01,28),'#3a4046',at(q*.45,2.918,-4.72));for(let i=0;i<4;i++)R.add(rbox(.44,.01,.014,.004,1),'#8e938f',at(q*.45,2.927,-4.72,0,i*.785))}
  const RG=PANES.map(([a,b])=>{const g=new THREE.PlaneGeometry(PX*2-.02,b-a-.02);g.deleteAttribute('uv');g.applyMatrix4(at(0,2.705,(a+b)/2,-1.5708));return g.toNonIndexed()});
  const LS=new Pile;for(const q of[-1,1])LS.add(rbox(.07,.02,9.4,.008,2),'#fff4da',at(q*1.1,2.55,-.3));/* ceiling lights */
  return{B,D,G,LT,S,F,R,RD,LS,RG}}
