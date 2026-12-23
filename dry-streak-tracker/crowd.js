/* A crowd from a small cast. Each cast member is modelled once at four levels of detail, then dressed differently every time they appear */
import * as THREE from 'three';
import {rng,setQ,sink,at} from './kit.js';
import {person,tiny,PAL} from './people.js';
const LV=[1,.5,.27],S5={skin:'@1',hair:'@2',top:'@3',bot:'@4',hat:'@5'};
export const LOOK={red:['#e02a18','#b21d10','#7e130a'],green:['#12a06a','#0b7a50','#07533a'],blue:['#2f66c4','#234f9c','#183768']};
/* slots: which parts of a figure take which colour of the person wearing it */
export function slotted(m){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float slot;attribute vec3 iSkin;attribute vec3 iHair;attribute vec3 iTop;attribute vec3 iBot;attribute vec3 iHat;').replace('#include <color_vertex>','#include <color_vertex>\nvColor*=slot<.5?vec3(1.):slot<1.5?iSkin:slot<2.5?iHair:slot<3.5?iTop:slot<4.5?iBot:iHat;')};m.customProgramCacheKey=()=>'slot';return m}
const COL=new Map,rgb=h=>{if(!COL.has(h)){const c=new THREE.Color(h);COL.set(h,[c.r,c.g,c.b])}return COL.get(h)};
export class Cast{
  /* specs: a list of outfits and poses. opt.shade darkens feet and laps, as between seats */
  constructor(specs,opt={}){this.s=specs;this.o=opt;this.g=new Map}
  geo(i,l){const k=i+'/'+l;if(!this.g.has(k)){const s=this.s[i];let p;if(l===3)p=tiny(s.up,Object.assign({hat:/cap|beanie|akubra/.test(s.style||'')},s,this.o.tiny||{}));else{setQ(LV[l]);p=person(rng(101+i*17),Object.assign({},S5,s));setQ(1)}const g=p.geo();const[a,b,f]=this.o.shade||[0,.8,.72];sink(g,a,b,f);this.g.set(k,g)}return this.g.get(k)}
  /* list: [x,y,z,turn,team?]. Those nearest hp get the most detail */
  fill(par,list,hp,mat,pal,seed=5,budget=[26,130,760]){const R=rng(seed),n=this.s.length,B=new Map,ord=list.map((p,i)=>[Math.hypot(p[0]-hp[0],(p[1]-hp[1])*1.5,p[2]-hp[2]),i]).sort((a,b)=>a[0]-b[0]);const lv=new Uint8Array(list.length);ord.forEach(([,i],r)=>{lv[i]=r<budget[0]?0:r<budget[1]?1:r<budget[2]?2:3});
    let last=-1;list.forEach((p,i)=>{let a=R()*n|0;if(a===last)a=(a+1)%n;last=a;const l=lv[i],k=a+'/'+l;(B.get(k)||B.set(k,[]).get(k)).push([p,pal(R,p,this.s[a]),.95+R()*.09,(R()-.5)*(this.o.sway??.1)])});
    const out=[],m=new THREE.Matrix4;for(const[k,L]of B){const[a,l]=k.split('/').map(Number),src=this.geo(a,l),g=new THREE.BufferGeometry;for(const q in src.attributes)g.setAttribute(q,src.attributes[q]);['iSkin','iHair','iTop','iBot','iHat'].forEach((q,j)=>{const A=new Float32Array(L.length*3);L.forEach((e,i)=>A.set(rgb(e[1][j]),i*3));g.setAttribute(q,new THREE.InstancedBufferAttribute(A,3))});
      const x=new THREE.InstancedMesh(g,mat,L.length);L.forEach(([p,,s,t],i)=>x.setMatrixAt(i,m.copy(at(p[0],p[1],p[2],0,(p[3]||0)+t,0,s))));x.castShadow=x.receiveShadow=true;x.computeBoundingSphere();x.boundingSphere.radius+=2;par.add(x);out.push(x)}return out}
}
/* everyday clothes, skipping whatever would be mistaken for the person being pointed at */
const near=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])<.16};
export const palette=(avoid,extra={})=>{const f=a=>a.filter(h=>!near(h,avoid)),T=f(extra.top||PAL.TOP),B=f(extra.bot||PAL.BOT),H=f(extra.hat||PAL.TOP.concat(['#e7a63c','#3d6fb0'])),pk=(R,a)=>a[R()*a.length|0];return(R,p)=>[pk(R,PAL.SKIN),pk(R,R()<.88?PAL.HAIR.filter((_,i)=>i!==7):PAL.HAIR),p[4]||pk(R,T),pk(R,B),pk(R,H)]};
/* the red (or green, or blue) one */
export function hero(kind,o={},q=1){const c=LOOK[kind];setQ(q);const p=person(rng(5),Object.assign({pose:'wave',style:'cap',wear:'hoodie',fem:false,beard:false,glasses:false,phones:false,mouth:'grin',skin:'#e8b48e',hair:'#4b2f1e',top:c[0],bot:c[1],shoe:c[2],hat:c[0],w:1.02,h:1},o));setQ(1);return p.geo()}
export const SIT=new Cast([
 {fem:false,style:'short',pose:'lap',wear:'tee'},{fem:true,style:'bob',pose:'phone',wear:'knit',glasses:true},{fem:false,style:'beanie',pose:'phone',wear:'hoodie',beard:true},{fem:true,style:'long',pose:'crossed',wear:'shirt'},
 {fem:false,style:'bald',pose:'lap',wear:'shirt',glasses:true},{fem:true,style:'bun',pose:'book',wear:'jacket',glasses:true},{fem:false,style:'side',pose:'asleep',wear:'tee'},{fem:true,style:'curly',pose:'cup',wear:'tee'},
 {fem:false,style:'cap',pose:'crossed',wear:'jacket'},{fem:true,style:'pony',pose:'lap',wear:'hoodie',phones:true},{fem:false,style:'curly',pose:'lap',wear:'knit',phones:true},{fem:false,style:'short',pose:'crossed',wear:'hoodie',beard:true},
 {fem:true,style:'short',pose:'bag',wear:'jacket'},{fem:false,style:'side',pose:'cup',wear:'shirt',beard:true}],{shade:[0,1.25,.5]});
