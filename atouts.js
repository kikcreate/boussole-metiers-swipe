/* Tri par atouts : partagé par le swipe et la Boussole (inséré par build.py à la place de __ATOUTS__).
   Chaque métier porte une liste de codes "at" ; TR = libellés, TN = choses à éviter. */
const TR=__T__,TN=TR.no,TL=Object.assign({},...TR.g.map(g=>g[1])),TRARE={};
const atList=m=>Array.isArray(m.at)?m.at:String(m.at||'').split(' ').filter(Boolean);
const atClean=(a,o)=>Array.isArray(a)?a.filter(k=>typeof k==='string'&&Object.hasOwn(o,k)):[];
/* métiers supprimés car en double : les anciens choix enregistrés suivent la fiche conservée */
const ALIAS={dataanalyst:'data'},unalias=a=>Array.isArray(a)?[...new Set(a.map(i=>ALIAS[i]||i))]:[];
function atInit(all){all.forEach(m=>atList(m).forEach(k=>TRARE[k]=(TRARE[k]||0)+1))}
/* profil nettoyé à partir de l'objet enregistré (boussole.v1). lv[k] = « beaucoup » pour un atout, « surtout pas » pour un point à éviter ;
   nmax = niveau d'études maximal, smin = salaire de départ souhaité */
function atProf(b){b=b||{};const y=atClean(b.at,TL),n=atClean(b.no,TN),l=b.lv&&typeof b.lv==='object'?b.lv:{},lv={};[...y,...n].forEach(k=>{if(l[k]===1)lv[k]=1});
const num=(v,d)=>typeof v==='number'&&v>=0?v:d,nmax=num(b.nmax,9),smin=num(b.smin,0);return{y,n,lv,nmax,smin,on:y.length+n.length>0||nmax<9||smin>0}}
/* ok = atouts retrouvés, ko = points à éviter présents, red = rédhibitoires, mi = atouts « beaucoup » absents, sk = souhaits non tenus.
   s sert au classement (à égalité, les atouts rares départagent), pct au score « pour vous ». */
function atScore(m,P){const a=atList(m),w=k=>P.lv[k]?2:1,sum=l=>l.reduce((t,k)=>t+w(k),0),ok=P.y.filter(k=>a.includes(k)),ko=P.n.filter(k=>a.includes(k)),red=ko.filter(k=>P.lv[k]);
const mi=P.y.filter(k=>P.lv[k]&&!a.includes(k)),sal=Array.isArray(m.sal)?m.sal[0]:m.sal,sk=[];if(m.n>P.nmax)sk.push('études plus longues que souhaité');if(sal&&sal<P.smin)sk.push('salaire de départ sous votre souhait');
const tie=ok.reduce((t,k)=>t+1/(TRARE[k]||1)+(a.indexOf(k)<3?.02:0),0),v=sum(ok)-ko.length;
return{ok,ko,red,mi,sk,s:v-3*sk.length-(red.length?100:0)+Math.min(.9,tie),pct:Math.max(0,Math.round(P.y.length?v/sum(P.y)*100:60-20*ko.length))}}
/* Score unique « pour vous » (0-100), commun aux deux pages : moyenne pondérée des sources disponibles.
   test = questionnaire, atouts = cases cochées, goûts = métiers aimés / à revoir / refusés (dès GMIN aimés). */
const GMIN=3,SRCN={test:'Test',at:'Atouts',go:'Goûts'},SRCW={test:1,at:1,go:.8};
function gouts(all,y,n,r){y=y.filter(i=>all.some(m=>m.id===i));if(y.length<GMIN)return null;
const f=m=>[...[...m.ri].map((k,j)=>['r'+k,j?.5:1]),['s'+m.sect,1.5],['l'+m.n,.6],...atList(m).map(k=>['a'+k,.3])];
const by=new Map(all.map(m=>[m.id,m])),w={};[[y,1],[r,.5],[n,-.5]].forEach(([a,v])=>a.forEach(i=>{const m=by.get(i);if(m)f(m).forEach(([k,q])=>w[k]=(w[k]||0)+v*q)}));
const s=all.map(m=>[m.id,f(m).reduce((t,[k,q])=>t+q*(w[k]||0),0)/(3+atList(m).length*.3)]),lo=Math.min(...s.map(x=>x[1])),hi=Math.max(...s.map(x=>x[1]));
return hi>lo?new Map(s.map(([i,v])=>[i,Math.round((v-lo)/(hi-lo)*100)])):null}
/* renvoie Map id -> {p, parts} ou null si aucune source. test : objet {id:score} ou null */
function pourVous(all,o){const g=gouts(all,o.y,o.n,o.r),hasT=!!o.test,hasA=o.P.on;if(!g&&!hasT&&!hasA)return null;
return new Map(all.map(m=>{const t={};if(hasT&&Number.isFinite(o.test[m.id]))t.test=o.test[m.id];
let a=null;if(hasA){a=atScore(m,o.P);t.at=a.pct}
if(g)t.go=g.get(m.id);const k=Object.keys(t),d=k.reduce((s,x)=>s+SRCW[x],0);
let p=d?k.reduce((s,x)=>s+SRCW[x]*t[x],0)/d:0;if(a){p*=Math.pow(.6,a.sk.length);if(a.red.length)p=Math.min(p,5)}
return[m.id,{p:Math.max(1,Math.min(99,Math.round(p))),parts:t,a}]}))}
const partsTxt=t=>Object.entries(t).map(([k,v])=>SRCN[k]+' '+v+' %').join(' · ');
