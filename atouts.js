/* Tri par atouts : partagé par le swipe et la Boussole (inséré par build.py à la place de __ATOUTS__).
   Chaque métier porte une liste de codes "at" ; TR = libellés, TN = choses à éviter. */
const TR=__T__,TN=TR.no,TL=Object.assign({},...TR.g.map(g=>g[1])),TRARE={};
const atList=m=>Array.isArray(m.at)?m.at:String(m.at||'').split(' ').filter(Boolean);
const atClean=(a,o)=>Array.isArray(a)?a.filter(k=>typeof k==='string'&&Object.hasOwn(o,k)):[];
/* métiers supprimés car en double : les anciens choix enregistrés suivent la fiche conservée */
const ALIAS={dataanalyst:'data'},unalias=a=>Array.isArray(a)?[...new Set(a.map(i=>ALIAS[i]||i))]:[];
function atInit(all){all.forEach(m=>atList(m).forEach(k=>TRARE[k]=(TRARE[k]||0)+1))}
/* ok = atouts retrouvés, ko = points à éviter présents. Classement : ok moins ko ; à égalité, les atouts rares départagent. */
function atScore(m,yes,no){const a=atList(m),ok=yes.filter(k=>a.includes(k)),ko=no.filter(k=>a.includes(k));
const tie=ok.reduce((s,k)=>s+1/(TRARE[k]||1)+(a.indexOf(k)<3?.02:0),0);return{ok,ko,s:ok.length-ko.length+Math.min(.9,tie)}}
/* Score unique « pour vous » (0-100), commun aux deux pages : moyenne pondérée des sources disponibles.
   test = questionnaire, atouts = cases cochées, goûts = métiers aimés / à revoir / refusés (dès GMIN aimés). */
const GMIN=3,SRCN={test:'Test',at:'Atouts',go:'Goûts'},SRCW={test:1,at:1,go:.8};
function gouts(all,y,n,r){y=y.filter(i=>all.some(m=>m.id===i));if(y.length<GMIN)return null;
const f=m=>[...[...m.ri].map((k,j)=>['r'+k,j?.5:1]),['s'+m.sect,1.5],['l'+m.n,.6],...atList(m).map(k=>['a'+k,.3])];
const by=new Map(all.map(m=>[m.id,m])),w={};[[y,1],[r,.5],[n,-.5]].forEach(([a,v])=>a.forEach(i=>{const m=by.get(i);if(m)f(m).forEach(([k,q])=>w[k]=(w[k]||0)+v*q)}));
const s=all.map(m=>[m.id,f(m).reduce((t,[k,q])=>t+q*(w[k]||0),0)/(3+atList(m).length*.3)]),lo=Math.min(...s.map(x=>x[1])),hi=Math.max(...s.map(x=>x[1]));
return hi>lo?new Map(s.map(([i,v])=>[i,Math.round((v-lo)/(hi-lo)*100)])):null}
/* renvoie Map id -> {p, parts} ou null si aucune source. test : objet {id:score} ou null */
function pourVous(all,o){const g=gouts(all,o.y,o.n,o.r),hasT=!!o.test,hasA=o.at.length>0;if(!g&&!hasT&&!hasA)return null;
return new Map(all.map(m=>{const t={};if(hasT&&Number.isFinite(o.test[m.id]))t.test=o.test[m.id];
if(hasA){const a=atScore(m,o.at,o.no);t.at=Math.max(0,Math.round((a.ok.length-a.ko.length)/o.at.length*100))}
if(g)t.go=g.get(m.id);const k=Object.keys(t),d=k.reduce((s,x)=>s+SRCW[x],0);
return[m.id,{p:d?Math.max(1,Math.min(99,Math.round(k.reduce((s,x)=>s+SRCW[x]*t[x],0)/d))):0,parts:t}]}))}
const partsTxt=t=>Object.entries(t).map(([k,v])=>SRCN[k]+' '+v+' %').join(' · ');
