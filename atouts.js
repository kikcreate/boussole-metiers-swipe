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
