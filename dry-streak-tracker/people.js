/* People as little painted figures. Origin at the floor under the hips, facing +z */
import * as THREE from 'three';
import {Pile as Heap,setQ,fine,blob,limb,rbox,cyl,torus,tube,lathe,at} from './kit.js';
const SKIN=['#f3cdb0','#e8b48e','#d49a70','#b87850','#8d5636','#613a26','#f0c39f'],HAIR=['#2b1c14','#17120f','#4b2f1e','#7a4f2a','#b98746','#dcb971','#8b8783','#a94f28','#cfcac4'];
const TOP=['#46618a','#8fa7b8','#d8cbb2','#5c7460','#b58a5a','#726a86','#3b3f4a','#c4a75a','#e9e4d8','#6f8fa3','#a77a86','#4d6d6a','#94907e','#2f4858'],BOT=['#2c3646','#4a4a52','#6d6250','#3a4f6b','#22252c','#7d7667','#53604f'],SHOE=['#1d1d20','#ece8de','#5b3f2c','#3b3b44','#8a8f98'];
class Pile extends Heap{constructor(){super(true)}}
const pick=(R,a)=>a[R()*a.length|0];
/* the head is one soft egg. skinZ gives the front of it at any point, for laying features on */
const HW=.262,HH=.305,HD=.27,HN=2.45;
const skinZ=(x,y)=>HD/2*Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/(HW/2),HN)-Math.pow(Math.abs(y)/(HH/2),HN)),1/HN);
const line=(f,r)=>{const P=[];for(let i=0;i<=10;i++){const[x,y]=f(i/5-1);P.push(new THREE.Vector3(x,y,skinZ(x,y)+r*.25))}const c=new THREE.CatmullRomCurve3(P),g=new THREE.TubeGeometry(c,18,r,7,false).toNonIndexed();g.deleteAttribute('uv');const p=g.attributes.position;/* taper the corners */for(let i=0;i<p.count;i++){const u=Math.min(1,Math.abs(p.getX(i))/Math.abs(P[0].x)),k=u>.7?1-(u-.7)/.3*.65:1,X=p.getX(i),q=f(Math.max(-1,Math.min(1,X/Math.abs(P[0].x)))),z=skinZ(X,q[1])+r*.25;p.setY(i,q[1]+(p.getY(i)-q[1])*k);p.setZ(i,z+(p.getZ(i)-z)*k)}return g};
const patch=(a,b,lift)=>{const v=[],n=[],N=16,at3=q=>[q[0],q[1],skinZ(q[0],q[1])+lift];for(let i=0;i<N;i++)for(let k=0;k<3;k++){const s=i/N*2-1,t=(i+1)/N*2-1,mix=(u,w)=>{const A=a(u),B=b(u);return at3([A[0]+(B[0]-A[0])*w,A[1]+(B[1]-A[1])*w])};const A=mix(s,k/3),B=mix(t,k/3),C=mix(t,(k+1)/3),D=mix(s,(k+1)/3);v.push(...A,...D,...C,...A,...C,...B);for(let q=0;q<6;q++)n.push(0,-.25,.97)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g};
function head(R,o){const p=new Pile,s=o.skin,h=o.hair,fem=o.fem;
  p.add(blob(HW,HH,HD,HN,1,30),s);
  for(const q of[-1,1]){if(fine())p.add(blob(.035,.075,.05,2.2,1,10),s,at(q*.128,-.01,-.01,0,q*.3));
    if(o.asleep)p.add(torus(.02,.0042,3.14,10,5),'#3a2620',at(q*.054,.008,.127,0,0,3.14));else{p.add(blob(.029,.041,.02,2.1,1,12),'#231916',at(q*.053,.004,.1255));if(fine())p.add(blob(.009,.011,.007,2,1,8),'#ffffff',at(q*.053+.006,.014,.1345))}
    p.add(blob(.052,.012,.014,2.6,1,8),h,at(q*.056,.05+(o.mood||0)*.004,.126,0,0,q*-.12))}
  p.add(blob(.034,.052,.045,2.2,.7,10),s,at(0,-.028,.137));
  /* mouths are laid on the skin itself, so they follow its curve and never sink in */
  const lip=o.lipc,mw=fem?.029:.032,my=-.074;
  if(!fine());else if(o.mouth==='grin'){const top=t=>[t*mw*1.12,my+.006+.007*t*t],low=t=>[t*mw*1.12,my+.006+.007*t*t-.026*(1-t*t)];p.add(patch(top,low,.0016),'#7c2b2a');p.add(patch(t=>top(t*.9),t=>{const a=top(t*.9);return[a[0],a[1]-.0085*(1-t*t*.5)]},.0026),'#fffaf0');p.add(line(top,.0026),lip)}
  else if(o.mouth==='flat')p.add(line(t=>[t*mw*.8,my+.002*t*t],.003),lip);
  else p.add(line(t=>[t*mw,my-.004+.011*t*t+.0012*t*(o.mood||0)],.0032),lip);
  /* hair */
  const cap=(d=.29,y=.035,hh=.27)=>p.add(blob(.285,hh,d,2.5,1,20),h,at(0,y+.02,-.03,-.18));const st=o.style;
  if(st==='short'){cap();p.add(blob(.225,.075,.13,2.6,1,16),h,at(0,.121,.05,-.38))}
  if(st==='side'){cap();p.add(blob(.2,.075,.13,2.4,1,12),h,at(.035,.132,.075,-.3,0,-.22));p.add(blob(.1,.06,.1,2.2,1,10),h,at(-.075,.118,.075,-.2,0,.4))}
  if(st==='bob'||st==='long'){cap(.3,.04,.28);const L=st==='long'?.42:.27;p.add(blob(.31,L,.16,2.8,.92,16),h,at(0,-L/2+.13,-.085));for(const q of[-1,1])p.add(blob(.07,L*.82,.13,2.5,.8,10),h,at(q*.132,-L*.36+.09,.015,0,0,q*.04));p.add(blob(.238,.085,.1,2.7,1,16),h,at(0,.104,.066,-.42))}
  if(st==='bun'){cap(.29,.035,.27);p.add(blob(.13,.12,.13,2.1,1,12),h,at(0,.19,-.09))}
  if(st==='pony'){cap(.29,.035,.27);p.add(limb([0,.06,-.16],[0,-.17,-.215],.05,.02,10),h);p.add(torus(.034,.012,6.28,12,6),'#c98a2f',at(0,.06,-.17,1.2))}
  const nc=fine()?34:14,cs=fine()?.088:.13;if(st==='curly')for(let i=0;i<nc;i++){const a=i*2.399,y=1-i/nc*1.25,r=Math.sqrt(Math.max(0,1-y*y));if(Math.sin(a)*r>.62&&y<.62)continue;p.add(blob(cs,cs,cs,2,1,8),h,at(Math.cos(a)*r*.125,.03+y*.135,-.025+Math.sin(a)*r*.13))}
  if(st==='bald')p.add(blob(.278,.085,.24,2.4,1,14),h,at(0,-.02,-.055));
  if(st==='cap'){cap(.28,.02,.24);p.add(blob(.292,.17,.3,2.6,.9,18),o.hat,at(0,.105,-.015,-.06));p.add(blob(.23,.022,.19,2.6,1,14),o.hat,at(0,.062,.165,.12));p.add(blob(.026,.018,.026,2,1,8),o.hat,at(0,.193,-.02))}
  if(st==='beanie'){p.add(blob(.292,.23,.3,2.4,.86,18),o.hat,at(0,.105,-.025,-.12));p.add(blob(.305,.07,.312,3,1,18),o.hat,at(0,.055,-.02,-.12));p.add(blob(.08,.08,.08,2,1,10),'#efe9dc',at(0,.235,-.045));cap(.25,-.03,.2)}
  if(st==='akubra'){cap(.28,.02,.24);p.add(lathe([[0,.13],[.07,.135],[.118,.12],[.132,.05],[.135,0],[.2,-.008],[.248,.012],[.25,.004],[.2,-.02],[.13,-.012]],26),'#8a6238',at(0,.09,-.012,-.1));p.add(torus(.134,.012,6.28,24,6),'#4a321d',at(0,.105,-.012,1.47))}
  if(o.beard){p.add(patch(t=>[t*.118,-.03-.052*Math.pow(1-t*t,.55)-.008],t=>[t*.1,-.139+.03*t*t],.0085),h);p.add(blob(.222,.13,.215,2.5,1.08,20),h,at(0,-.092,.008));p.add(line(t=>[t*.043,-.052-.006*t*t],.0085),h)}
  if(o.glasses&&fine())for(const q of[-1,1]){p.add(torus(.036,.0055,6.28,16,6),'#26262b',at(q*.056,.006,.138));p.add(limb([q*.092,.012,.13],[q*.13,.012,-.01],.0045,.0045,6),'#26262b');if(q>0)p.add(limb([-.02,.012,.142],[.02,.012,.142],.0045,.0045,6),'#26262b')}
  if(o.phones){p.add(torus(.15,.013,3.14,20,8),'#23252b',at(0,.0,-.02));for(const q of[-1,1])p.add(blob(.05,.1,.09,2.6,1,12),o.hat||'#c98a2f',at(q*.148,-.005,-.015))}
  if(o.top2)o.top2(p);return p}
export function person(R,o={}){
  const fem=o.fem??R()<.5,style=o.style||(fem?pick(R,['bob','long','bun','pony','curly','bob','short','beanie']):pick(R,['short','side','short','curly','bald','cap','beanie','side']));
  const c=Object.assign({skin:pick(R,SKIN),hair:R()<.05?HAIR[7]:pick(R,HAIR.filter((_,i)=>i!==7)),top:pick(R,TOP),bot:pick(R,BOT),shoe:pick(R,SHOE),hat:pick(R,TOP),pose:pick(R,['lap','lap','phone','phone','crossed','asleep','window','book','bag','cup']),wear:pick(R,['tee','tee','shirt','hoodie','jacket','knit']),beard:!fem&&R()<.3,glasses:R()<.24,phones:R()<.12&&style!=='beanie'&&style!=='cap',mouth:['','','','grin','flat'][R()*5|0],mood:R()*2-1,w:.93+R()*.2,h:.95+R()*.1,fem,style},o);
  c.asleep=c.pose==='asleep';if(c.asleep&&c.mouth==='grin')c.mouth='';c.lipc=c.skin[0]==='@'?'@1*.62':({'#f3cdb0':'#a9564c','#f0c39f':'#a9564c','#e8b48e':'#97493d','#d49a70':'#833c31'})[c.skin]||(c.skin==='#b87850'?'#6b2f27':'#3f1a16');const p=new Pile,W=c.w,sh=(fem?.172:.19)*W,sk=c.skin,T=c.top,B=c.bot;const stand=c.pose==='wave'||c.up;
  const dark=(x,k)=>{if(x[0]==='@')return x.slice(0,2)+'*'+((+x.slice(3)||1)*k).toFixed(3);const n=parseInt(x.slice(1),16),f=v=>Math.round(Math.min(255,v*k)).toString(16).padStart(2,'0');return'#'+f(n>>16)+f(n>>8&255)+f(n&255)};
  let hy=stand?.86:.535,hz=c.up?0:stand?.16:0;/* hips */
  p.add(blob(.33*W,.22,.27*W,2.8,.96,18),B,at(0,hy+.02,hz-.015));
  p.add(blob((fem?.345:.385)*W,.54,.25*W,2.7,fem?1.02:1.1,22,-.02),T,at(0,hy+.31,hz-.02));p.add(blob((fem?.352:.37)*W,.2,.274*W,3.4,.99,20),T,at(0,hy+.135,hz-.014));p.add(blob((fem?.356:.374)*W,.035,.279*W,4,1,20),dark(T,.84),at(0,hy+.052,hz-.014));
  /* what they have on */
  if(c.wear==='jacket'){p.add(blob(.115,.44,.05,3.2,.9,14),'#efe8da',at(0,hy+.34,hz+.094,-.05));for(const q of[-1,1])p.add(limb([q*.062,hy+.55,hz+.07],[q*.052,hy+.13,hz+.118],.02,.015,8),dark(T,.74))}
  if(c.wear==='shirt'){for(const q of[-1,1])p.add(blob(.075,.035,.06,2.6,1,10),dark(T,1.18),at(q*.045,hy+.555,hz+.055,.3,0,q*.5));for(let i=0;i<4;i++)p.add(blob(.014,.014,.01,2,1,6),'#f5f1e6',at(0,hy+.47-i*.095,hz+.112-i*.001))}
  if(c.wear==='hoodie'){p.add(blob(.27*W,.15,.17,2.4,1,16),dark(T,.88),at(0,hy+.55,hz-.105,.4));p.add(blob(.2*W,.11,.05,3,1,12),dark(T,.86),at(0,hy+.17,hz+.105));for(const q of[-1,1])p.add(limb([q*.03,hy+.53,hz+.098],[q*.034,hy+.4,hz+.122],.006,.006,6),'#efe9dc')}
  if(c.wear==='knit')for(const y of[.2,.3,.4])p.add(torus(.172*W,.015,6.28,26,6),dark(T,1.22),at(0,hy+y,hz-.02,1.57,0,0,[1.06,.71,1]));
  if(c.wear==='vest'){p.add(blob(.4*W,.45,.268*W,2.8,1.06,20,-.02),'#f08a24',at(0,hy+.33,hz-.02));for(const y of[.24,.4])p.add(torus(.186*W,.014,6.28,26,6),'#e9ecec',at(0,hy+y,hz-.021,1.57,0,0,[1.07,.71,1]))}
  if(c.scarf){p.add(torus(.085,.036,6.28,20,10),c.scarf[0],at(0,hy+.58,hz-.005,1.45));for(let i=0;i<6;i++)p.add(rbox(.082,.052,.022,.009,2),c.scarf[i%2],at(.05,hy+.515-i*.05,hz+.122+(i>2?(3-i)*.002:0),-.03));for(let i=0;i<5;i++)p.add(limb([.018+i*.016,hy+.24,hz+.119],[.018+i*.016,hy+.205,hz+.117],.0045,.0035,5),c.scarf[0])}
  p.add(limb([0,hy+.54,hz-.025],[0,hy+.64,hz-.012],.058,.054,12),sk);
  /* legs */
  if(stand)for(const q of[-1,1]){p.add(limb([q*.085,hy,hz],[q*.092,.47,hz+.012],.088*W,.068,14),B);p.add(limb([q*.092,.47,hz+.012],[q*.095,.1,hz-.005],.068,.052,14),B);p.add(blob(.1,.09,.25,2.8,.9,14),c.shoe,at(q*.098,.05,hz+.05));p.add(blob(.108,.03,.262,3.4,1,14),'#e8e4da',at(q*.098,.017,hz+.05))}
  else for(const q of[-1,1]){const kn=.1+(fem?-.012:.02);p.add(limb([q*.085,hy,.0],[q*kn,hy+.005,.385],.088*W,.07,14),B);p.add(limb([q*kn,hy,.39],[q*kn,.13,.42],.066,.05,14),c.short?sk:B);p.add(blob(.098,.09,.24,2.8,.9,14),c.shoe,at(q*kn,.053,.47));p.add(blob(.106,.03,.252,3.4,1,14),'#e8e4da',at(q*kn,.018,.47))}
  /* arms */
  const S=q=>[q*(sh+.012),hy+.47,hz-.03],arm=(q,e,h,bare)=>{p.add(limb(S(q),e,.064,.051,16),T);if(bare)p.add(limb([e[0]*.86+S(q)[0]*.14,e[1]*.86+S(q)[1]*.14,e[2]*.86+S(q)[2]*.14],[e[0]*.99+S(q)[0]*.01,e[1]*.99+S(q)[1]*.01,e[2]*.99+S(q)[2]*.01],.056,.055,16),dark(T,.86));const sleeve=bare?sk:T;p.add(limb(e,h,bare?.044:.051,.037,12),sleeve);if(!bare){const d=[h[0]-e[0],h[1]-e[1],h[2]-e[2]],l=Math.hypot(...d);p.add(limb([h[0]-d[0]/l*.03,h[1]-d[1]/l*.03,h[2]-d[2]/l*.03],[h[0]-d[0]/l*.012,h[1]-d[1]/l*.012,h[2]-d[2]/l*.012],.045,.045,12),dark(T,.84))}
    const d=[h[0]-e[0],h[1]-e[1],h[2]-e[2]],l=Math.hypot(...d);p.add(blob(.07,.078,.062,2.3,1,12),sk,at(h[0]+d[0]/l*.03,h[1]+d[1]/l*.03,h[2]+d[2]/l*.03));p.add(limb([h[0]+d[0]/l*.02-q*.026,h[1]+d[1]/l*.02+.01,h[2]+d[2]/l*.02],[h[0]+d[0]/l*.04-q*.03,h[1]+d[1]/l*.04+.02,h[2]+d[2]/l*.04],.014,.011,8),sk)};
  const bare=c.wear==='tee'||c.wear==='vest';let hp=0,hyw=0,hr=(R()-.5)*.12;const P=c.pose;
  if(P==='lap'){for(const q of[-1,1])arm(q,[q*(sh+.055),hy+.21,.03],[q*.085,hy+.105,.24],bare);hyw=(R()-.5)*.5}
  if(P==='asleep'){for(const q of[-1,1])arm(q,[q*(sh+.045),hy+.21,.04],[q*.06,hy+.1,.22],bare);hr=(R()<.5?-1:1)*.42;hp=.22}
  if(P==='window'){for(const q of[-1,1])arm(q,[q*(sh+.055),hy+.21,.03],[q*.08,hy+.105,.25],bare);hyw=(c.side||1)*(.75+R()*.35)}
  if(P==='crossed'){arm(1,[sh+.055,hy+.23,.05],[-.075,hy+.27,.165],bare);arm(-1,[-sh-.055,hy+.22,.06],[.085,hy+.235,.185],bare);hyw=(R()-.5)*.5}
  if(P==='phone'){const q=R()<.5?1:-1;arm(q,[q*(sh+.045),hy+.23,.07],[q*.035,hy+.31,.265],bare);arm(-q,[-q*(sh+.05),hy+.21,.05],[-q*.05,hy+.2,.24],bare);p.add(rbox(.075,.15,.013,.006,2),'#1b1d23',at(0,hy+.375,.31,-.62));p.add(rbox(.064,.132,.004,.001,1),'#bfe0ff',at(0,hy+.379,.3035,-.62));hp=.38}
  if(P==='book'){for(const q of[-1,1]){arm(q,[q*(sh+.05),hy+.22,.07],[q*.105,hy+.25,.27],bare);p.add(rbox(.12,.17,.012,.004,2),c.hat,at(q*.058,hy+.315,.33,-.75,q*.3));p.add(rbox(.11,.158,.012,.003,1),'#f7f2e4',at(q*.056,hy+.323,.322,-.75,q*.3))}hp=.36}
  if(P==='bag'){p.add(blob(.27,.29,.17,3.6,.9,18),c.hat,at(0,hy+.22,.2,-.1));p.add(blob(.2,.13,.05,3.4,1,12),dark(c.hat,.8),at(0,hy+.17,.285,-.1));p.add(torus(.045,.011,3.14,12,6),dark(c.hat,.6),at(0,hy+.36,.19));for(const q of[-1,1])arm(q,[q*(sh+.07),hy+.2,.06],[q*.13,hy+.27,.24],bare)}
  if(P==='cup'){arm(1,[sh+.04,hy+.22,.07],[.05,hy+.27,.25],bare);arm(-1,[-sh-.05,hy+.21,.03],[-.085,hy+.105,.24],bare);p.add(cyl(.03,.04,.12,18),'#efe8da',at(.045,hy+.33,.292));p.add(cyl(.043,.04,.018,18),'#5b3b26',at(.045,hy+.397,.292));p.add(cyl(.038,.0405,.05,18),'#b98746',at(.045,hy+.325,.292,0,0,0,[1.02,1,1.02]))}
  if(P==='down'){for(const q of[-1,1])arm(q,[q*(sh+.085),hy+.2,hz-.03],[q*(sh+.05),hy-.05,hz+.07],bare);hyw=(R()-.5)*.8}
  if(P==='hips'){for(const q of[-1,1])arm(q,[q*(sh+.2),hy+.24,hz-.04],[q*(sh-.01),hy+.08,hz+.05],bare);hyw=(R()-.5)*.8}
  if(P==='cheer'){const a=R()*.08;for(const q of[-1,1])arm(q,[q*(sh+.15),hy+.62,hz+.02],[q*(sh+.07+a),hy+.9,hz+.06],bare);hp=-.12}
  if(P==='clap'){for(const q of[-1,1])arm(q,[q*(sh+.08),hy+.25,hz+.08],[q*.04,hy+.38,hz+.25],bare)}
  if(P==='pint'){arm(1,[sh+.12,hy+.28,hz+.08],[sh-.01,hy+.46,hz+.22],bare);arm(-1,[-sh-.085,hy+.2,hz-.03],[-sh-.05,hy-.05,hz+.07],bare);p.add(cyl(.032,.038,.11,14),'#e9a53a',at(sh-.015,hy+.52,hz+.27));p.add(cyl(.039,.039,.022,14),'#fff8e6',at(sh-.015,hy+.58,hz+.27))}
  if(P==='wave'){arm(1,[sh+.13,hy+.62,hz+.01],[sh+.1,hy+.9,hz+.04],false);arm(-1,[-sh-.1,hy+.2,hz-.02],[-sh-.055,hy-.05,hz+.06],false);hyw=.05;hr=.06}
  if(o.gear)o.gear(p,{hy,hz,sh,W,dark});
  if(o.look!=null)hyw=o.look;
  p.take(head(R,c).move(at(0,hy+.755,hz-.005,hp,hyw,hr)));
  return p.move(at(0,0,0,0,0,0,[1,1,1]))}

/* figures for the back of a crowd: a few dozen faces each, but the same shape and colours */
export function tiny(up,o={}){const p=new Pile;setQ(.2);const hy=up?.86:.535;p.add(blob(.4,.62,.27,2.7,1.05,7),'@3',at(0,hy+.27,0));p.add(blob(.26,.3,.27,2.3,1,7),'@1',at(0,hy+.755,.005));p.add(blob(.29,.24,.28,2.4,1,7),o.hat?'@5':'@2',at(0,hy+.83,-.035,-.2));
  if(up){for(const q of[-1,1])p.add(blob(.15,.86,.17,3,.95,5),'@4',at(q*.09,.43,.01))}else{p.add(blob(.34,.17,.52,3,1,6),'@4',at(0,hy+.01,.2));p.add(blob(.28,.5,.15,3,1,5),'@4',at(0,.27,.42))}
  for(const q of[-1,1])p.add(o.cheer?blob(.1,.6,.1,2.6,1,5):blob(.1,.46,.14,2.6,1,5),'@3',o.cheer?at(q*.25,hy+.72,.02,0,0,q*-.1):at(q*.225,hy+.26,.05,-.25));if(o.more)o.more(p,hy);setQ(1);return p}
export const PAL={SKIN,HAIR,TOP,BOT};
