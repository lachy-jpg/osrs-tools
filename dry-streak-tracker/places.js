/* Dry Streak Tracker: the 3D places, built like small painted models. Everything is made in code; nothing is a game asset. */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {rng,Pile,rbox,extrude,at} from './kit.js';
import {tex,cloth,road} from './street.js';
import {hero as figure,slotted,palette,LOOK} from './crowd.js';
import {PLACES} from './sets.js';
import {NAMES,SAYS} from './world.js';
const {Color,Vector3,Matrix4,Quaternion}=THREE;
const STUDIO=['#dcd8cc','#3a403f'];
const rounded=(w,l,r)=>{const s=new THREE.Shape,x=w/2,y=l/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
/* top view of a crowd, painted flat, for the copies seen from far away */
const TOPS=['#46618a','#8fa7b8','#d8cbb2','#5c7460','#b58a5a','#726a86','#c7a93f','#e9e4d8','#6f8fa3','#a77a86','#4d6d6a','#2f4858'],HAIRS=['#2b1c14','#4b2f1e','#7a4f2a','#b98746','#dcb971','#8b8783','#17120f'];
function crowdTex(size,W,D,P,base,r,team){const h=Math.round(size*D/W);return tex(size,h,x=>{const s=size/W;base(x,s);const R=rng(17);for(const p of P){const a=(p[0]+W/2)*s,b=(p[2]+D/2)*s,q=Math.max(.8,r*s);x.fillStyle=team?team(R,p)||TOPS[R()*12|0]:TOPS[R()*12|0];x.beginPath();x.ellipse(a,b,q*1.05,q*.72,0,0,7);x.fill();if(q>1.4){x.fillStyle=HAIRS[R()*7|0];x.beginPath();x.arc(a,b,q*.6,0,7);x.fill()}}})}
/* ================================================================ the stage */
export const INFO=Object.fromEntries(Object.entries(PLACES).map(([k,v])=>[k,{cap:v.cap,one:v.one,n:v.n,many:v.many}]));
const KEEP=new Map,kept=(k,f)=>{if(!KEEP.has(k)){if(k[0]==='b'){const o=[...KEEP.keys()].filter(q=>q[0]==='b');if(o.length>=(matchMedia('(pointer:coarse)').matches?1:3))KEEP.delete(o[0])}if(KEEP.size>16)KEEP.delete(KEEP.keys().next().value);KEEP.set(k,f())}return KEEP.get(k)};
export function mount(host,opt){
  const cv=document.createElement('canvas');host.prepend(cv);let gl;
  gl=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.keep});
  gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.toneMapping=THREE.NeutralToneMapping;gl.info.autoReset=false;
  const coarse=matchMedia('(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion:reduce)');
  const cam=new THREE.PerspectiveCamera(24,1,.1,1000);let focus=null,from=null,quiet=false,scene=null,S=null,cur={},t=1,yaw=0,rise=1,raf=0,anim=null,ratio=Math.min(devicePixelRatio||1,coarse?1.75:2),slow=0,was=0,soft=true,built='',W=0,H=0;
  const env=new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment,.03).texture;
  /* the paints */
  const std=o=>new THREE.MeshStandardMaterial(o),M={paint:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.9,clearcoatRoughness:.12,side:2}),trim:std({vertexColors:true,roughness:.55,metalness:.08,side:2}),wood:std({vertexColors:true,roughness:.8,side:2}),matte:std({vertexColors:true,roughness:.95,side:2}),glow:new THREE.MeshBasicMaterial({vertexColors:true}),
   glass:new THREE.MeshPhysicalMaterial({color:'#bcd6de',transparent:true,opacity:.17,roughness:.04,envMapIntensity:2.2,side:2,depthWrite:false}),dark:std({color:'#1d2a36',roughness:.12,metalness:.3,envMapIntensity:1.6}),water:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.12,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.1}),
   cloth:std({map:cloth(),roughness:.95}),skin:slotted(std({roughness:.66,vertexColors:true})),hero:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.35,clearcoatRoughness:.3})};
  for(const k in M)M[k].userData.keep=true;const box={value:null};
  const comp=new EffectComposer(gl,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4})),rp=new RenderPass(new THREE.Scene,cam);comp.addPass(rp);
  /* the soft top and bottom of a photo taken close to a small model */
  const lens=new ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2},s:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 px;uniform float s;void main(){float k=smoothstep(.2,.62,abs(u.y-.5))*s;vec4 c=texture2D(tDiffuse,u);if(k>.02){float n=1.;for(int i=1;i<26;i++){float a=float(i)*2.39996,r=sqrt(float(i)/25.)*k;c+=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*r*px);n+=1.;}c/=n;}vec2 v=u-.5;c.rgb*=1.-dot(v,v)*.2;gl_FragColor=c;}`});comp.addPass(lens);comp.addPass(new OutputPass);
  const you=opt.label,v=new Vector3,m4=new Matrix4,q=new Quaternion,Y=new Vector3(0,1,0),one=new Vector3(1,1,1);
  function free(){if(!scene)return;scene.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){if(m.userData.keep)continue;if(m.map&&!m.map.userData.keep)m.map.dispose();m.dispose()}if(o.isInstancedMesh)o.dispose()});if(S&&S.sun.shadow.map)S.sun.shadow.map.dispose();scene=null}
  function inst(geo,mat,list,sh=true){const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{q.setFromAxisAngle(Y,p[3]||0);m4.compose(v.set(p[0],p[1],p[2]),q,one);m.setMatrixAt(i,m4)});m.castShadow=m.receiveShadow=!!sh;m.computeBoundingSphere();return m}
  const put=(g,mat,par,cast=true)=>{const m=new THREE.Mesh(g,typeof mat==='string'?M[mat]:mat);m.castShadow=cast&&mat!=='glass'&&mat!=='glow';m.receiveShadow=mat!=='glow';if(mat==='glass')m.renderOrder=4;par.add(m);return m};
  const plan=()=>{const cap=PLACES[cur.place].cap,N=Math.max(1,cur.N),many=!cur.mid&&cap/N>=1.5,copies=cur.mid||many?1:Math.max(1,Math.round(N/cap)),reds=many?Math.min(cap-1,Math.round(cap/N)):1;return{copies,reds,shown:Math.min(copies,coarse?1600:2500)}};
  function build(){
    const D=PLACES[cur.place],night=cur.dark?1:0,B=kept('b'+cur.place+night,()=>D.build(night));free();scene=new THREE.Scene;
    const{copies,reds,shown}=plan();
    const asp=(W||700)/(H||420),ideal=Math.sqrt(shown*asp*1.15*B.D/B.W);let cols=1,bs=1e9;for(let c=1;c<=Math.min(shown,Math.ceil(ideal*1.7)+1);c++){const q=Math.ceil(shown/c),z=Math.abs(Math.log(c/ideal))+(q>1?(c*q-shown)/c*.55:0);if(z<bs){bs=z;cols=c}}const rows=Math.ceil(shown/cols);
    const mc=Math.min(cols-1,Math.floor(cols*.56)),mr=rows<3?0:Math.min(rows-2,Math.floor(rows*.5));const cells=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(!(i===mc&&j===mr))cells.push([i,j,Math.hypot((i-mc)*B.W,(j-mr)*B.D)]);
    /* the last row can be short: drop the spare cells from the far edge */
    const spare=cols*rows-shown;cells.length-=spare;if(spare&&rows>1)for(const c of cells)if(c[1]===rows-1)c[0]+=spare/2;
    const G0=new THREE.Group;scene.add(G0);const lucky=cur.lucky,kind=cur.mid?'blue':lucky?'green':'red';
    const solo=copies===1&&B.solo,bw=solo?solo[0]:cols*B.W,bd=solo?solo[1]:rows*B.D,cx=solo?solo[2]||0:((cols-1)/2-mc)*B.W,cz=solo?0:((rows-1)/2-mr)*B.D,span=Math.max(bw,bd);
    scene.environment=env;scene.environmentIntensity=night?(B.env?.[1]??.2):(B.env?.[0]??.42);const bg=new Color(STUDIO[night]);scene.background=bg;
    scene.add(new THREE.HemisphereLight(night?'#cfdcff':'#dbe8ff',night?'#8f86a0':'#c4ab84',night?.7:.55));
    const sun=new THREE.DirectionalLight(night?'#a9bcf0':'#ffeed6',night?1.25:3.6);sun.castShadow=true;sun.shadow.mapSize.set(coarse?2048:4096,coarse?2048:4096);sun.shadow.radius=3;scene.add(sun,sun.target);
    /* the table it all stands on */
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(span*60+3000,span*60+3000),new THREE.MeshBasicMaterial({color:bg,toneMapped:false}));fl.rotation.x=-Math.PI/2;const th=solo?B.depth||.55:Math.max(.55,Math.min(B.H*.12+.4,span*.02));fl.position.set(cx,-th-.03-span*.004,cz);scene.add(fl);
    const pw=bw*2.1,pd2=bd*2.1,pool=new THREE.Mesh(new THREE.PlaneGeometry(pw,pd2),new THREE.MeshBasicMaterial({map:kept('pool',()=>{const t=tex(256,256,(x,w)=>{const im=x.createImageData(w,w);for(let j=0;j<w;j++)for(let i=0;i<w;i++){const u=Math.max(0,Math.abs(i/w-.5)*2.1-.5)*2,z=Math.max(0,Math.abs(j/w-.5)*2.1-.5)*2;im.data[(j*w+i)*4+3]=150*Math.pow(1-Math.min(1,Math.hypot(u,z)/.95),2.4)}x.putImageData(im,0,0)});t.userData.keep=true;return t}),transparent:true,depthWrite:false,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.set(cx,-th-.02,cz);scene.add(pool);
    if((!solo||B.slabSolo)&&!B.noslab){const e=solo?0:Math.min(span*.03+1,8),w=bw+e,l=bd+e,rr=Math.min(w,l)*.02+.2,g=extrude(rounded(w,l,rr),Math.max(.1,th-.1),.05);put(new Pile().add(g,B.edge||'#33383d',at(cx,-th+.04,cz,-1.5708)).geo(),'trim',scene,false);const gm=new THREE.ShapeGeometry(rounded(w,l,rr),12);{const u=gm.attributes.uv,p=gm.attributes.position,k=B.gscale||6;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/k,p.getY(i)/k)}const mt=kept('g'+cur.place,()=>{const t=B.ground();t.userData.keep=true;t.repeat.set(1,1);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});const m=new THREE.Mesh(gm,std(Object.assign({map:mt,roughness:.96},B.gmat)));m.rotation.x=-Math.PI/2;m.position.set(cx,0,cz);m.receiveShadow=true;scene.add(m)}
    const lay={cols,rows,W:B.W,D:B.D,x0:-mc*B.W,z0:-mr*B.D,solo:!!solo,near:cells.slice().sort((a,b)=>a[2]-b[2]).slice(0,8)};lay.all=[[mc,mr],...cells];
    for(const[g,m,c]of B.parts)put(g,m,G0,c!==false);const lamps=[];const ctx={scene,G0,M,put,inst,title:cur.title,sub:cur.sub,night,lay,redo(){gl.shadowMap.needsUpdate=true}};const tick=B.extra?B.extra(ctx):null;
    /* who is red */
    const P=B.P,R=rng(cur.place.length*31+7),hero=B.hero,H0=new Set([hero]);while(H0.size<reds)H0.add(R()*P.length|0);
    const rest=[];P.forEach((p,i)=>{if(!H0.has(i))rest.push(p)});if(focus!=null&&!H0.has(focus))focus=null;const who=focus==null?hero:focus,hp=P[who];const order=[who,...[...H0].filter(i=>i!==who)];
    const h3=[hp[0],hp[1],hp[2]],pal=palette(LOOK[kind][0],B.pal);let dotsOf=null,close=rest;
    if(B.big){dotsOf=B.dots(ctx,rest,h3,pal,[...H0].filter(i=>i!==who).map(i=>P[i]),LOOK[kind]);close=dotsOf.close}
    B.cast.fill(G0,close,h3,M.skin,pal,5,coarse?[10,50,400]:B.lod);
    const hi=order.filter(i=>!B.big||i===who||Math.hypot(P[i][0]-hp[0],P[i][1]-hp[1],P[i][2]-hp[2])<15).map(i=>P[i]);
    {const g=put(figure(kind,B.hero0),'hero',G0);g.position.set(hp[0],hp[1],hp[2]);g.rotation.y=hp[3]||0;if(hi.length>1)G0.add(inst(figure(kind,B.hero0,hi.length>60?.27:.5),M.hero,hi.slice(1)))}
    /* a map pin over each, sized to the camera so it reads from any distance */
    const pin=new Pile;pin.add(new THREE.CylinderGeometry(.045,.012,1,10).toNonIndexed().deleteAttribute('uv'),'#d9dcdf',at(0,.5,0));pin.add(new THREE.SphereGeometry(.23,20,14).toNonIndexed().deleteAttribute('uv'),LOOK[kind][0],at(0,1.12,0));
    const beams=new THREE.InstancedMesh(pin.geo(),new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:1,emissive:LOOK[kind][0],emissiveIntensity:night?.28:.08}),hi.length);beams.frustumCulled=false;scene.add(beams);
    /* the other copies */
    let flat=null;const spots=c=>[(c[0]-mc)*B.W,0,(c[1]-mr)*B.D,0];
    if(B.copies)flat=B.copies(ctx,cells.map(spots));
    else if(cells.length){const L=cells.map(spots),near=L.slice().sort((a,b)=>Math.hypot(a[0],a[2])-Math.hypot(b[0],b[2])).slice(0,B.nearN??8),far=L.filter(p=>!near.includes(p));
      const ct=kept('c'+cur.place,()=>{const t=crowdTex(B.ts,B.uv[0],B.uv[1],P,B.paint,B.pr,B.team);t.userData.keep=true;return t}),tops=std({map:ct,roughness:.9,side:2,emissive:night?'#ffe2ae':'#000000',emissiveMap:ct,emissiveIntensity:night?.5:0});const all=(set,l)=>{for(const[g,m]of set){const x=inst(g,m==='top'?tops:M[m],l,m!=='glass'&&m!=='glow');x.frustumCulled=false;scene.add(x)}};
      if(near.length){all(B.near||B.far,near);if(B.crowd){const g=new THREE.Group;scene.add(g);B.cast.fill(g,near.flatMap((o,k)=>P.map(p=>[p[0]+o[0],p[1],p[2]+o[2],p[3]])),h3,M.skin,pal,31,[0,0,0])}}if(far.length)all(B.far,far)}
    /* pull-back distance that fits every copy at this panel shape */
    S={B,D,sun,tick,lamps,dots:dotsOf,shade:0,hp:new Vector3(hp[0],hp[1]+1.3,hp[2]),hi,beams,G0,flat,cells,copies,shown,reds,W:bw,Dp:bd,solo:!!solo,c:new Vector3(cx,0,cz),face:hp[3],cols,rows,tags:null,order,hero,who,night};
    rp.scene=scene;if(B.world&&W)tags(rest,hp);built=key();gl.shadowMap.needsUpdate=true;return S}
  /* one shadow map: tight around the person close up, over the whole model from further out */
  function shade(d){const B=S.B,r=Math.max(B.W,B.D)*.62,near=r>30&&d<42,k=near?1:2;if(S.shade===k)return;S.shade=k;const s=S.sun,n=S.night,R=near?24:r,c=near?S.hp:v.set(S.solo?S.B.solo[2]||0:0,0,0),h=B.H+R;s.target.position.copy(c);s.position.set(c.x+(n?-.5:.52)*(h+R),c.y+(n?1.05:.95)*(h+R),c.z+(n?.4:.58)*(h+R));s.target.updateMatrixWorld();Object.assign(s.shadow.camera,{left:-R*1.1,right:R*1.1,top:R*1.1,bottom:-R*1.1,near:.5,far:(h+R)*2.6});s.shadow.camera.updateProjectionMatrix();s.shadow.normalBias=.01+R*.0024;s.shadow.bias=-.0005;gl.shadowMap.needsUpdate=true}
  /* names and chat over whoever stands near you */
  function tags(rest,hp){const R=rng(77),L=rest.map(p=>[Math.hypot(p[0]-hp[0],p[2]-hp[2]),p]).filter(a=>a[0]>1.6&&a[0]<11).sort((a,b)=>a[0]-b[0]),g=new THREE.Group,ns=NAMES.slice(),ss=SAYS.slice(),used=[[0,.05,.34]];
    const o=[t,yaw,rise];t=0;yaw=0;rise=1;view();let n=0;for(const[,p]of L){if(n>=7)break;const y=p[1]+2.15;v.set(p[0],y,p[2]).project(cam);if(Math.abs(v.x)>.78||v.y>.86||v.y<-.6||v.z>1)continue;const w=1.55/(cam.aspect*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(new Vector3(p[0],y,p[2]))),h=.17;if(used.some((u,i)=>Math.abs(u[0]-v.x)<u[2]+w*.85&&Math.abs(u[1]-v.y)<(i?h:.62)))continue;used.push([v.x,v.y,w*.85]);
      const say=n%2===1,q=say?ss.splice(R()*ss.length|0,1)[0]:ns.splice(R()*ns.length|0,1)[0];n++;const tx=tex(512,64,(x)=>{x.font='600 36px "IBM Plex Sans",sans-serif';x.textAlign='center';x.lineWidth=8;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.8)';x.fillStyle=say?'#ffe14d':'#ffffff';x.strokeText(q,256,46,500);x.fillText(q,256,46,500)});
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,fog:false}));sp.scale.set(3.1,.39,1);sp.position.set(p[0],y,p[2]);sp.renderOrder=7;g.add(sp)}
    [t,yaw,rise]=o;S.G0.add(g);S.tags=g}
  const key=()=>[cur.place,cur.dark,cur.mid,cur.lucky,...Object.values(plan()).slice(1),cur.place==='theatre'?cur.title+cur.sub:'',focus,Math.round((W||1)/(H||1)*4)].join('|');
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  function fitDist(pitch){/* distance at which the four corners of the whole field just fit */
    const vt=Math.tan(cam.fov*Math.PI/360)*(S.copies>3?.92:.84),ht=vt*cam.aspect,a=yaw1()+yaw;let d=10;const s=Math.sin(a),c=Math.cos(a),sp=Math.sin(pitch),cp=Math.cos(pitch);
    for(const x of[-1,1])for(const z of[-1,1])for(const h of[0,S.B.H]){const X=x*S.W/2,Z=z*S.Dp/2,r=X*c-Z*s,f=X*s+Z*c,up=h*cp-f*sp,to=f*cp+h*sp;d=Math.max(d,Math.abs(r)/ht+to,Math.abs(up)/vt+to)}return d}
  const yaw1=()=>S.copies>1?S.B.yawN??.42:S.B.yaw1??yaw0();
  const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
  const yaw0=()=>S.B.turns?(from?turn(from.face,S.face,from.k):S.face)+.42:S.B.yaw0??.5;
  function view(){const e=t,pn=S.B.pitch?.[0]??.5,po=S.copies>1?.8:S.B.pitch?.[1]??.62,p=pn+(po-pn)*Math.min(1,e*1.25),d0=Math.min(S.D.near*(cam.aspect<1?1.25:1),S.B.maxd?S.B.maxd(S.hp):1e9),d1=Math.max(d0*1.6,fitDist(po)),d=d0*Math.pow(d1/d0,e),k=(d-d0)/(d1-d0),a=yaw0()+(yaw1()-yaw0())*ease(Math.min(1,e*1.1))+yaw;
    const F=(from?v.copy(from.hp).lerp(S.hp,from.k):v.copy(S.hp)).multiply(new Vector3(1,rise,1)).lerp(S.c.clone().setY(S.copies>1?0:S.B.H*(S.B.mid??.25)),k);cam.position.set(F.x+Math.sin(a)*Math.cos(p)*d,F.y+Math.sin(p)*d,F.z+Math.cos(a)*Math.cos(p)*d);cam.lookAt(F);cam.near=Math.max(.05,d*.03);cam.far=d*4+Math.max(S.W,S.Dp)*4+600;cam.updateProjectionMatrix();cam.updateMatrixWorld();return d}
  function draw(){raf=0;if(!S||!W)return;const t0=performance.now();if(anim)step();const d=view();
    S.G0.scale.y=Math.max(.002,rise);if(S.flat){S.flat.visible=rise<.995;S.flat.material.opacity=Math.max(0,1-rise*1.6);S.flat.position.y=.5+rise*3}
    shade(d);if(S.tick)S.tick(d,t);if(S.dots)S.dots.at(d,H*ratio/(2*Math.tan(cam.fov*Math.PI/360)),cam);
    if(S.tags)S.tags.visible=d<36&&rise>.8;
    S.pd=d>(S.B.pinAt||22);const far=S.pd,ph=S.ph=Math.max(1.1,d*.05),lift=S.B.lift||1.95;S.hi.forEach((p,i)=>{const s=!i?(far?1:.001):S.reds>14?(far?.42:.45):.72;m4.compose(v.set(p[0],p[1]*rise+lift,p[2]),q.identity(),one.setScalar(Math.max(.001,ph*s)));S.beams.setMatrixAt(i,m4)});one.setScalar(1);S.beams.instanceMatrix.needsUpdate=true;
    lens.uniforms.s.value=soft?.85:0;lens.enabled=soft;gl.info.reset();comp.render();v.set(S.hp.x,(S.hp.y-1.3)*rise+lift+(far?ph*1.42:.22),S.hp.z).project(cam);const x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;you.style.transform=`translate(${Math.round(Math.max(70,Math.min(W-70,x)))}px,${Math.round(Math.max(44,Math.min(H-40,y)))}px) translate(-50%,-100%)`;you.style.opacity=rise>.5?1:0;
    if(opt.onZoom)opt.onZoom(t);const ms=was?t0-was:0;was=anim?t0:0;if(anim&&ms>36&&ms<900){if(++slow>5){slow=0;if(ratio>1.25){ratio=Math.max(1,ratio-.4);size(true)}else soft=false}}if(anim)ask()}
  const ask=()=>{if(!raf&&!quiet)raf=requestAnimationFrame(draw)};
  function step(){const n=performance.now();if(!anim.s)anim.s=n;let e=(n-anim.s)/1000;for(const[len,f]of anim.k){if(e<len){f(e/len);return}f(1);e-=len}anim=null}
  /* opening shot: map first for the world, then you, then the pull-back */
  function play(){from=null;if(focus!=null){focus=null;build();if(opt.onLook)opt.onLook(true)}if(still.matches){t=1;rise=1;anim=null;ask();return}const k=[];if(S.B.world){t=1;rise=0;const t1=1;k.push([.9,()=>{rise=0;t=.86}],[3.2,x=>{rise=ease(Math.min(1,x*1.5));t=.86*(1-ease(x))}])}else{t=0;rise=1}k.push([1.5,()=>{t=0}],[S.copies>1?4.6:3.4,x=>{t=ease(x)}]);anim={k};ask()}
  function look(i){/* glide from the person on screen to another one like them */
    if(!S||i===S.who)return;const a={hp:S.hp.clone(),face:S.face,k:0},t0=t,far=a.hp.clone();focus=i===S.hero?null:i;const y=yaw;build();yaw=y;from=a;rise=1;const L=far.distanceTo(S.hp),lift=Math.min(.55,L/(L+60)*.8);
    if(opt.onLook)opt.onLook(S.who===S.hero);if(still.matches){from=null;t=0;anim=null;ask();return}anim={k:[[1.7,x=>{const e=ease(x);if(from)from.k=e;t=t0*(1-e)+Math.sin(Math.PI*x)*lift*(1-t0);if(x>=1)from=null}]]};ask()}
  function to(x,sec=1.5){from=null;const a=t;rise=1;if(still.matches){t=x;anim=null}else anim={k:[[sec,e=>{t=a+(x-a)*ease(e)}]]};ask()}
  function size(f){const r=host.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||((!f||f==='now')&&w===W&&h===H))return;W=w;H=h;gl.setPixelRatio(ratio);gl.setSize(w,h,false);comp.setPixelRatio(ratio);comp.setSize(w,h);lens.uniforms.px.value.set(5.2/w,5.2/h).multiplyScalar(Math.max(.7,h/620));cam.aspect=w/h;cam.updateProjectionMatrix();if(S&&built!==key()){clearTimeout(rs);if(f!=='now')rs=setTimeout(()=>{if(S&&W&&built!==key()){build();ask()}},220)}ask()}
  let rs=0;
  /* scroll over the picture to zoom, but only when he means it: a scroll that began elsewhere, or as the picture slid under the pointer, keeps moving the page. So does one that has hit the limit */
  let wt=0,mine=false,since=-1e9;const zoomBy=x=>{anim=null;from=null;rise=1;t=Math.max(0,Math.min(1,t+x));ask()};
  cv.addEventListener('pointerenter',()=>{since=performance.now()});cv.addEventListener('pointerdown',()=>{since=-1e9});
  addEventListener('wheel',e=>{const n=performance.now();if(n-wt>220)mine=e.target===cv&&!anim&&n-since>300&&n-lastMove>300;wt=n},{passive:true,capture:true});
  let lastMove=-1e9;addEventListener('scroll',()=>{lastMove=performance.now()},{passive:true});
  cv.addEventListener('wheel',e=>{if(!S||(!mine&&!e.ctrlKey))return;const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);if(!dy)return;if(!e.ctrlKey&&(dy>0?t>=1:t<=0)){mine=false;return}e.preventDefault();zoomBy(Math.max(-90,Math.min(90,dy*(e.ctrlKey?5:1)))*.0011)},{passive:false});
  /* two fingers do the same on a phone */
  for(const n of['touchstart','touchmove'])cv.addEventListener(n,e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
  const fing=new Map;let pd=0;const gap=()=>{const[a,b]=[...fing.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  let down=null;cv.addEventListener('pointerdown',e=>{fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size===2){pd=gap();down=null;return}if(fing.size>2)return;down={x:e.clientX,y:e.clientY,yaw,m:0};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener('pointermove',e=>{if(fing.has(e.pointerId))fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size===2){const g=gap();if(pd>0&&g>0)zoomBy(-Math.log(g/pd)*.32);pd=g;return}if(!down)return;const dx=e.clientX-down.x;down.m=Math.max(down.m,Math.abs(dx));if(down.m>4){yaw=down.yaw-dx*.007;if(!anim)ask()}});
  const up=e=>{fing.delete(e.pointerId);pd=0;if(down&&down.m<=4&&e.type==='pointerup'){tap(e)}down=null};
  function tap(e){const r=cv.getBoundingClientRect(),ex=e.clientX-r.left,ey=e.clientY-r.top;let b=null,bd=34;for(const i of S.order){const p=S.B.P[i];v.set(p[0],(p[1]+1)*rise,p[2]).project(cam);if(v.z>1)continue;const x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;let q=Math.hypot(ex-x,ey-y);if(S.reds<=60){const sc=i===S.who?(S.pd?1:0):S.reds>14?.43:.72;if(sc){v.set(p[0],p[1]*rise+(S.B.lift||1.95)+S.ph*sc*1.12,p[2]).project(cam);q=Math.min(q,Math.hypot(ex-(v.x*.5+.5)*W,ey-(-v.y*.5+.5)*H))}}if(i===S.who)q-=8;if(q<bd){bd=q;b=i}}if(b==null)return;if(b===S.who)you.click();else look(b)}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(opt.onLost)opt.onLost()});
  new ResizeObserver(()=>size()).observe(host);
  return{set(o,go,hold){const was=cur.place,k0=built;cur=Object.assign({},cur,o);if(was!==cur.place)focus=null;size('now');if(!W)return null;if(key()!==k0){const f0=focus;build();if(f0!==focus&&opt.onLook)opt.onLook(true);yaw=was===cur.place?yaw:0}if(go)play();else if(hold&&!still.matches){anim=null;t=S.B.world?.86:0;rise=S.B.world?0:1;ask()}else if(built!==k0)ask();return{copies:S.copies,shown:S.shown,reds:S.reds}},
    zoom(x){anim=null;from=null;rise=1;t=Math.max(0,Math.min(1,x));ask()},to,play,look,me(){if(S&&S.who!==S.hero)look(S.hero);else to(0)},others:()=>S.order.filter(i=>i!==S.who),pause(on){if(on===quiet)return;quiet=on;if(on){cancelAnimationFrame(raf);raf=0;if(anim){anim=null;from=null;t=1;rise=1}}else ask()},where(i){const p=S.B.P[i];v.set(p[0],(p[1]+1)*rise,p[2]).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]},redraw:ask,at:(x,r=1,a=0)=>{anim=null;t=x;rise=r;yaw=a;draw()},get t(){return t},info:()=>gl.info.render,turn(a){yaw+=a;ask()}}}
