/* Dry Streak Tracker: the maths. No page code in here, so it can be tested on its own. */
(function(root){
const LC=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
function lgam(x){x-=1;let a=LC[0],t=x+7.5;for(let i=1;i<9;i++)a+=LC[i]/(x+i);return 0.9189385332046728+(x+0.5)*Math.log(t)-t+Math.log(a)}
const lpmf=(n,p,i)=>i<0||i>n?-Infinity:lgam(n+1)-lgam(i+1)-lgam(n-i+1)+i*Math.log(p)+(n-i)*Math.log1p(-p);
/* chance of k or fewer, and k or more, successes in n goes. Each tail is summed on its own so tiny values stay exact */
function tails(n,p,k){
  if(n<=0)return{lo:1,hi:1};
  const lr=Math.log(p)-Math.log1p(-p);let lo=0,hi=0,v=Math.exp(lpmf(n,p,k)),L=lpmf(n,p,k);
  for(let i=k,l=L;i>=0;i--){const e=Math.exp(l);lo+=e;if(i<n*p&&e<lo*1e-17)break;l-=Math.log((n-i+1)/i)+lr}
  for(let i=k,l=L;i<=n;i++){const e=Math.exp(l);hi+=e;if(i>n*p&&e<hi*1e-17)break;l+=Math.log((n-i)/(i+1))+lr}
  return{lo:Math.min(1,lo),hi:Math.min(1,hi),v};
}
/* d: one in d a roll, x: rolls a kill, h: hidden hits that make one drop */
function dist(n,d,x,h,k){const N=n*x,p=h/d;if(h===1){const t=tails(N,p,k);return{c:t.lo,u:t.hi}}
  return{c:tails(N,p,Math.min(N,h*k+h-1)).lo,u:tails(N,p,Math.min(N,h*k)).hi}}
function none(n,d,x,h){if(n<=0)return 1;return h===1?Math.exp(n*x*Math.log1p(-1/d)):tails(n*x,h/d,Math.min(n*x,h-1)).lo}
function mean(n,d,x,h){if(h===1)return n*x/d;if(n<=0)return 0;let e=0;for(let j=1;j*h<=n*x;j++){const u=tails(n*x,h/d,j*h).hi;e+=u;if(u<1e-12&&j*h>n*x*h/d)break}return e}
/* chance of at least one more drop in the next m kills, given k drops so far */
function next(m,n,d,x,h,k){if(h===1)return 1-none(m,d,x,1);const p=h/d,N=n*x;let w=0,s=0;
  for(let r=0;r<h;r++){const a=Math.exp(lpmf(N,p,h*k+r)-lpmf(N,p,Math.min(N,h*k)));if(!(a>0))continue;w+=a;s+=a*tails(m*x,p,h-r>m*x?m*x:h-r).hi*(h-r>m*x?0:1)}
  return w?s/w:0}
function killsFor(t,d,x,h){let lo=0,hi=1;while(none(hi,d,x,h)>t)hi*=2;while(hi-lo>1){const m=Math.floor((lo+hi)/2);none(m,d,x,h)>t?lo=m:hi=m}return hi}
function Phi(z){const t=1/(1+.2316419*Math.abs(z)),q=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-q:q}
function invPhi(p){let a=-8,b=8;for(let i=0;i<60;i++){const m=(a+b)/2;Phi(m)<p?a=m:b=m}return(a+b)/2}
/* sure: the kill that always gives one, in place of its roll */
function luck(n,d,x,h,k,sure){if(sure&&n>=sure){n--;k=Math.max(0,k-1)}const{c,u}=dist(n,d,x,h,k),t=Math.max(Math.min(c,u),1e-300),dry=c<u,mid=n===0||t>.25;
  return{c,u,t,dry:dry&&!mid,lucky:!dry&&!mid,mid,pos:mid?(c+1-u)/2:dry?c:1-u,
    word:n===0?'Ready':mid?'On rate':dry?(t<=.01?'Bone dry':t<=.05?'Very dry':'Dry'):(t<=.05?'Spooned':'Running hot')}}
/* ---- raids. ToA follows the wiki's own points estimator (Module:Tombs of Amascut loot) */
const SC=[0,1,1.9,2.8,3.4,4,4.6,5.2,5.8];
function toa(L,s){L=Math.max(0,Math.min(600,L));s=Math.max(1,Math.min(8,s));
  const H=b=>Math.floor(b*(1+L/250)*SC[s]);let P=0;const a=(hp,m,c)=>{P+=Math.floor(hp*m*(c||1))};
  a(H(480),1);a(H(70),1,4);a(H(300),1.2);a(H(380),2);a(H(580),1.5);a(200,1);a(200,.5);a(H(375),1);a(H(130),1);a(H(260),1.5);a(H(140),2,2);a(H(880),2.5);a(80*s,1);a(130+Math.floor(95.81*(s-1)),2.5);P+=(300+450+400+2700)*s;
  let A=L;if(A>310){if(A>430)A=430+Math.floor((A-430)/2);A=310+Math.floor((A-310)/3)}
  let Q=L;if(Q>400)Q=Q>550?450:400+Math.floor((Q-400)/3);
  const purple=Math.min(P/Math.max(100*(10500-20*A),150000),.55);
  let f=70,l=70;if(L>=500){f=30;l=35}else if(L>=450){f=40-Math.floor((L-450)*.2);l=40-Math.floor((L-450)*.1)}else if(L>=400){f=40;l=50-Math.floor((L-400)*.2)}else if(L>=350){f=60-Math.floor((L-350)*.4);l=60-Math.floor((L-350)*.2)}else if(L>=300){f=70-Math.floor((L-300)*.2);l=70-Math.floor((L-300)*.2)}
  const W={"Tumeken's shadow (uncharged)":10,"Masori mask":20,"Masori body":20,"Masori chaps":20,"Elidinis' ward":30,"Osmumten's fang":f,"Lightbearer":l},sum=100+f+l,o={};
  for(const k in W)o[k]=purple*W[k]/sum/s/((L<(W[k]===f&&(k[0]==='O'||k[0]==='L')?50:150))?50:1);
  o["Tumeken's guardian"]=P/(100*(350000-700*Q))/s;return{points:P,purple,p:o}}
const TFA=[0,17,17,12.5,10.5,9.5,8.5,8,7.5];
/* settings: v version index, lvl raid level, team. Returns {d,x,h,est} or null when this version can't drop it */
function rate(e,i,s){
  let d=i.d;if(Array.isArray(d))d=d[s.v];let est=false;const t=Math.max(1,Math.min(e.team?e.team[1]:1,s.team||1));
  if(e.model==='toa'&&(i.w||i.toapet)){const r=toa(s.lvl,t).p[i.n];d=r?1/r:null;est=true}
  else if(i.w){const w=i.w[s.v]||i.w[0];est=true;
    if(e.model==='cox')d=867600/[30000,62000][s.v]*[60,56][s.v]/w;
    else if(e.model==='tob')d=[9.1,7.7][s.v]*[19,18][s.v]/w*t;
    else d=TFA[t]*t*15/w}
  else if(i.cox){d=867600/[30000,62000][s.v]*i.cox;est=true}
  if(!(d>=1))return null;
  return{d,x:i.x||1,h:i.h||1,est,sure:i.sure||0}}
/* one simulated run of n kills */
function roll(n,r,rnd){const N=(r.sure&&n>=r.sure?n-1:n)*r.x,p=r.h/r.d,q=Math.log1p(-p);let c=0,at=0;for(;;){at+=Math.max(1,Math.ceil(Math.log(1-rnd())/q));if(at>N)break;c++}return Math.floor(c/r.h)+(r.sure&&n>=r.sure?1:0)}
const avg=(n,d,x,h,sure)=>sure&&n>=sure?1+mean(n-1,d,x,h):mean(n,d,x,h);
root.DS={avg,tails,dist,none,mean,next,killsFor,invPhi,luck,toa,rate,roll};
})(typeof window!=='undefined'?window:globalThis);
