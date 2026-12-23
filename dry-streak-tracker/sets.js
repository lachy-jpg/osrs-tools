/* The models themselves. Each returns where people sit, the parts of the one you are in, and a lighter version for the copies behind it */
import * as THREE from 'three';
import {rng,Pile,blob,limb,rbox,box,cyl,torus,tube,lathe,extrude,at,sink,loft,plan,slab,flatQuad} from './kit.js';
import {SIT,Cast} from './crowd.js';
import {tex,road,paving,grass,street} from './street.js';
import * as Bus from './bus.js';
import {theatre} from './theatre.js';
import {plane} from './plane.js';
import {ship} from './ship.js';
import {footy} from './footy.js';
import {world} from './world.js';
const V=THREE.Vector3;
/* ================================================================ bus */
function busSet(night){
  const b=Bus.body(),gB=b.B.geo(),gR=b.R.geo(),seats=Bus.seats(),P=seats.map(([x,y,z],i)=>[x,y-.04,z,0]);P.push([...Bus.DRIVER,0]);
  let n=0;b.F.forEach(f=>n+=f.attributes.position.count);const F=new THREE.BufferGeometry;for(const[k,m]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*m);let i=0;for(const f of b.F){a.set(f.attributes[k].array,i);i+=f.attributes[k].array.length}F.setAttribute(k,new THREE.BufferAttribute(a,m))}
  const wheels=new Pile;for(const z of[3.5,-2.75])for(const q of[-1,1])wheels.add(cyl(.47,.47,.27,16),'#1a1b1d',at(q*(Bus.W/2-.13),.47,z,0,0,1.5708)).add(cyl(.27,.27,.02,14),'#b9c0c4',at(q*(Bus.W/2+.002),.47,z,0,0,1.5708));
  const inside=new Pile;inside.add(box(Bus.W-.2,.06,Bus.L-.3),'#4b535b',at(0,Bus.FL-.03,0));for(const p of P)inside.add(box(.44,.08,.42),'#3f6194',at(p[0],p[1]+.42,p[2])).add(box(.44,.66,.09),'#355381',at(p[0],p[1]+.8,p[2]-.27,-.13));for(let i=0;i<10;i++)for(const q of[-1,1])inside.add(box(.05,1.2,.08),'#1b2026',at(q*(Bus.W/2-.04),1.7,-4.9+i));
  const far=new Pile;far.add(slab(Bus.W,Bus.L,.42,.27,.62,2),'#22395a').add(slab(Bus.W,Bus.L,.42,.62,1.1,2),'#f3ecda').add(slab(Bus.W-.05,Bus.L-.05,.4,1.1,2.32,2),'#1b2833').add(slab(Bus.W,Bus.L,.42,2.32,2.68,2,.14),'#f3ecda').add(box(2.0,.3,.06),'#0f1216',at(0,2.17,Bus.L/2)).add(box(1.72,.2,1.25),'#e6dfcc',at(0,2.8,-4.72)).add(box(Bus.W+.02,.06,Bus.L-1),'#e7a63c',at(0,.65,0));for(const z of[3.5,-2.75])far.add(box(Bus.W+.04,.8,.86),'#17181a',at(0,.42,z));
  const top=flatQuad(2.02,8.95,2.69,0,.575);{const u=top.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,.5+(u.getY(i)-.5)*8.95/Bus.L+.575/-Bus.L*-1*-1)}
  return{P,hero:13,cast:SIT,W:4.1,D:14.6,H:2.7,solo:[11.4,17.4,1.1],lod:[52,60,60],yaw1:.72,ground:()=>road(),gscale:6,uv:[2.02,Bus.L],ts:256,nearN:6,crowd:true,pr:.2,paint:(x,k)=>{x.fillStyle='#4b535b';x.fillRect(0,0,999,9999);x.fillStyle='#2f4d78';for(const p of P)x.fillRect((p[0]-.22+1.01)*k,(p[2]-.3+Bus.L/2)*k,.44*k,.5*k);x.fillStyle='#f3ecda';for(const z of[2.93,.9,-1.13])x.fillRect(0,(z-.06+Bus.L/2)*k,999,.12*k)},
   parts:[[gB,'paint'],[sink(b.D.geo(),.1,1,.62),'trim'],[b.LT.geo(),'trim',false],[sink(b.S.geo(),Bus.FL,1.35,.6),'trim'],[F,'cloth'],...b.G.map(g=>[g,'glass'])],
   near:[[gB,'paint'],[gR,'paint'],[inside.geo(),'trim'],[wheels.geo(),'trim'],...b.G.map(g=>[g,'glass']),...b.RG.map(g=>[g,'glass'])],far:[[far.geo(),'paint'],[top,'top']],
   extra(c){const{G0,M,put,scene,lay}=c,lid=new THREE.Group;G0.add(lid);const lp=M.paint.clone();lp.transparent=true;lp.userData={};const rt=M.trim.clone();rt.transparent=true;rt.userData={};const rg=M.glass.clone();rg.opacity=.13;rg.userData={};const st=new THREE.MeshStandardMaterial({color:'#fff3da',emissive:'#ffe9bd',emissiveIntensity:night?3.2:.5,transparent:true});
     const a=put(gR,lp,lid),r=put(b.RD.geo(),rt,lid),l=put(b.LS.geo(),st,lid,false);const pn=b.RG.map(g=>{const m=put(g,rg,lid,false);m.receiveShadow=false;m.renderOrder=5;return m});
     const sign=tex(1024,176,(x,w,h)=>{x.fillStyle='#0b0d10';x.fillRect(0,0,w,h);x.font='700 118px "IBM Plex Mono",Menlo,monospace';x.textAlign='center';x.fillStyle='#ffb52e';x.fillText(c.title,w/2,130,w-70);x.fillStyle='#0b0d10';for(let i=0;i<w;i+=6)x.fillRect(i,0,1.7,h);for(let i=0;i<h;i+=6)x.fillRect(0,i,w,1.7)});
     const face=(w,h,map,x,y,z,ry,basic)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map,toneMapped:false}):new THREE.MeshStandardMaterial({map,roughness:.5}));m.position.set(x,y,z);m.rotation.y=ry;G0.add(m)};face(1.84,.29,sign,0,2.17,Bus.L/2-.006,0,true);
     const plate=tex(256,72,(x,w,h)=>{x.fillStyle='#f7f5ec';x.fillRect(0,0,w,h);x.fillStyle='#1d3f86';x.font='700 54px "IBM Plex Sans",Arial';x.textAlign='center';x.fillText('DRY·075',w/2,55)});face(.4,.108,plate,0,.52,Bus.L/2+.0755,0);face(.4,.108,plate,0,.52,-Bus.L/2-.0295,Math.PI);
     const ad=tex(1024,150,(x,w,h)=>{x.fillStyle='#22395a';x.fillRect(0,0,w,h);x.fillStyle='#f3ecda';x.font='800 84px "Bricolage Grotesque","IBM Plex Sans",Arial';x.textAlign='left';x.fillText('Next drop, surely',44,104);x.fillStyle='#e7a63c';x.beginPath();x.arc(w-90,h/2,38,0,7);x.fill();x.fillStyle='#22395a';x.font='800 50px "IBM Plex Sans",Arial';x.textAlign='center';x.fillText('?',w-90,h/2+18)});for(const q of[1,-1])face(2.6,.36,ad,q*(Bus.W/2+.006),.885,.4,q*Math.PI/2);
     if(night){for(const z of[3.2,0,-3.4]){const p=new THREE.PointLight('#ffe2ae',5.5,7,1.6);p.position.set(0,2.35,z);G0.add(p)}for(const q of[-1,1]){const h=new THREE.SpotLight('#fff0cc',38,13,.5,.7,1.3);h.position.set(q*.9,.7,Bus.L/2+.1);h.target.position.set(q*1.1,0,Bus.L/2+5);G0.add(h,h.target)}}
     if(lay.solo){street(G0,M);if(night){const s=new THREE.SpotLight('#ffcf8f',95,16,.95,.7,1.4);s.position.set(1.12,5.8,-6.3);s.target.position.set(1.42,0,-5.2);G0.add(s,s.target)}}
     else{const L=new Pile;for(const[i,j]of lay.all)L.add(box(.12,.006,12.6),'#ece8dc',at(lay.x0+(i-.5)*lay.W,.006,lay.z0+j*lay.D));for(let j=0;j<lay.rows;j++)L.add(box(.12,.006,12.6),'#ece8dc',at(lay.x0+(lay.cols-.5)*lay.W,.006,lay.z0+j*lay.D));put(L.geo(),'wood',scene,false)}
     let was=-1;return d=>{const o=Math.max(0,Math.min(1,(13-d)/4)),k=1-Math.min(1,o*1.15);lid.position.y=o*1.6;lp.opacity=st.opacity=rt.opacity=k;rg.opacity=.13*k;lp.transparent=rt.transparent=k<.995;lid.visible=k>.02;a.castShadow=r.castShadow=o<.5;const s=a.castShadow&&lid.visible?1:0;if(s!==was){was=s;c.redo()}}}}}
export const PLACES={
 bus:{one:'a full bus',n:'full bus',many:'full buses',cap:50,near:5.6,build:busSet},
 theatre:{one:'a packed movie theatre',n:'packed movie theatre',many:'packed movie theatres',cap:200,near:7.4,build:theatre},
 plane:{one:'a full plane',n:'full plane',many:'full planes',cap:300,near:6.4,build:plane},
 ship:{one:'a full cruise ship',n:'full cruise ship',many:'full cruise ships',cap:5000,near:8.5,build:ship},
 footy:{one:'a full footy stadium',n:'full footy stadium',many:'full footy stadiums',cap:60000,near:7.6,build:footy},
 world:{one:'a full fantasy world',n:'full fantasy world',many:'full fantasy worlds',cap:2000,near:9.5,build:world},
};
