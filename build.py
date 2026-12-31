#!/usr/bin/env python3
"""Génère index.html (swipe) ET boussole.html (Boussole complète) depuis metiers.json.
Un seul fichier de données : metiers.json -> "M". Ajouter un métier = un objet dans M, puis `python3 build.py`.
Les 51 premiers métiers (sans "neu") sont aussi dans les données natives de boussole.tpl.html ; ceux avec "neu":1
sont injectés dans la Boussole au moment du build, avec des champs dérivés (voir derive()).
Champs : id nom sect ri n nl niv rec desc acces sal fiche bmo neu ; optionnels : ch (chemins [type,texte,durée], types ini/alt/rec/vae/dir), q (qualification clé), reg (1 = obligatoire
pour exercer), jour (journée type, texte), plus / cont (listes : avantages, contraintes ; lus sur la fiche Onisep), dur (années), vals (liste), kw (mots-clés CV).
"at" (obligatoire) = codes des compétences, traits et conditions de travail du métier, libellés dans J["T"] (tri « Mes atouts »,
code commun dans atouts.js) ; c'est une estimation de notre part, pas une donnée Onisep. Règle : faits lus sur Onisep/France Travail, jamais inventés."""
import json,os,re,unicodedata
d=os.path.dirname(os.path.abspath(__file__))
J=json.load(open(f'{d}/metiers.json',encoding='utf-8'))
ids=[m['id'] for m in J['M']]
assert len(ids)==len(set(ids)),'id en double'
codes={k for g in J['T']['g'] for k in g[1]}|set(J['T']['no'])
for m in J['M']: assert m.get('at') and set(m['at'].split())<=codes,f"champ at absent ou inconnu : {m['id']}"
esc=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
atouts=open(f'{d}/atouts.js',encoding='utf-8').read().replace('__T__',esc(J['T']))
# --- version : date de publication (heure de Paris), affichée en bas des pages et comparée à version.json en ligne
from datetime import datetime
from zoneinfo import ZoneInfo
now=datetime.now(ZoneInfo('Europe/Paris')); v=now.strftime('%Y-%m-%d %H:%M')
json.dump({'v':v},open(f'{d}/version.json','w'))
version=f"""<p id="ver" role="status" style="margin:10px 0 0">Version du {now:%d/%m/%Y} à {now:%H:%M}<span></span></p>
<script>if(location.protocol.startsWith('http'))fetch('version.json',{{cache:'no-store'}}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{{const s=document.querySelector('#ver span');if(j.v<='{v}'){{s.textContent=' · à jour ✓';return}}
s.textContent=' · une version plus récente existe ';const b=document.createElement('button');b.textContent='Mettre à jour';b.style.cssText='font:inherit;padding:4px 12px;border-radius:99px;border:1px solid;background:none;color:inherit;cursor:pointer';b.onclick=()=>location.reload();s.append(b)}}).catch(()=>{{}})</script>"""
# --- swipe
t=open(f'{d}/template.html',encoding='utf-8').read()
open(f'{d}/index.html','w',encoding='utf-8').write(t.replace('__VERSION__',version).replace('__ATOUTS__',atouts).replace('__DATA__',esc({k:v for k,v in J.items() if k!='T'})))
# --- Boussole
Q={"boucher":"CAP boucher","sagefemme":"Diplôme d’État de docteur en maïeutique","pharmacien":"Diplôme d’État de docteur en pharmacie","medecin":"Diplôme d’État de docteur en médecine","orthophoniste":"Certificat de capacité d’orthophoniste","opticien":"BTS opticien-lunetier","veterinaire":"Diplôme d’État de docteur vétérinaire","ergo":"Diplôme d’État d’ergothérapeute","webdesigner":"BUT MMI, licence pro webdesign ou DN MADE numérique","chaudronnier":"CAP réalisations industrielles en chaudronnerie ou soudage","dessinateur":"BTS travaux publics, BUT génie civil ou licence pro bâtiment","viticulteur":"BPA ouvrier viticole ou CAPa métiers de l’agriculture","bucheron":"BPA bûcheron, CAPa travaux forestiers ou bac pro forêt","fleuriste":"CAP fleuriste","peintre":"CAP peintre applicateur de revêtements","architecte":"Diplôme d’État d’architecte (+ HMONP pour exercer en libéral)","notaire":"Master de droit notarial + diplôme supérieur de notariat","avocat":"Master 2 en droit + CRFPA + CAPA","acheteur":"Licence pro gestion des achats ou diplôme d’école","patissier":"CAP pâtissier","receptionniste":"CS accueil-réception ou BTS management en hôtellerie-restauration","pilote":"Formation ENAC sur concours ou voie militaire","photographe":"BTS photographie","ebeniste":"CAP ébéniste","illustrateur":"DN MADE graphisme, DNA ou bachelor arts narratifs","policier":"Concours de gardien de la paix","eje":"Diplôme d’État d’éducateur de jeunes enfants (DEEJE)","cm":"BUT information-communication ou licence pro e-marketing","juriste":"Master en droit (affaires, social…)","charpentier":"CAP charpentier bois","ass":"Diplôme d’État d’assistant de service social (DEASS)","manip":"DE ou DTS de manipulateur en électroradiologie","psychomot":"Diplôme d’État de psychomotricien","barman":"CAP commercialisation et services en hôtel-café-restaurant","chocolatier":"CAP chocolaterie-confiserie","expertcompta":"Diplôme d’expertise comptable (DEC)","pnc":"Attestation de formation de personnel navigant commercial (CCA)","bus":"CAP conducteur agent d’accueil en autobus et autocar ou titre professionnel","geometre":"BTS métiers du géomètre-topographe","soigneur":"Formation qualifiante reconnue par les parcs animaliers","eds":"BPJEPS, CS encadrement sportif ou licence STAPS (carte professionnelle)","plp":"Concours CAPLP + master enseignement","securite":"CAP agent de sécurité","chefrayon":"BTS management commercial opérationnel ou BTSA technico-commercial"}
REG={"sagefemme","pharmacien","medecin","orthophoniste","opticien","veterinaire","ergo","avocat","notaire","expertcompta","eje","ass","manip","psychomot","pnc","policier","pilote","architecte"}
DUR={0:.5,3:3,4:3,5:3,6:9,7:9,8:9}
DUR_OVR={"receptionniste":1,"pnc":1,"chocolatier":1}
VS={"S":["sens","contact"],"A":["creativite","autonomie"],"E":["autonomie","contact"],"R":["autonomie"],"I":["autonomie"],"C":["securite","equilibre"]}
def nrm(x): return unicodedata.normalize('NFD',x.lower()).encode('ascii','ignore').decode()
def derive(m):
    vals=list(dict.fromkeys(sum([VS[c] for c in m['ri'][:2]],[])))
    if m['sect'] in('Bâtiment','Agriculture et environnement') and 'exterieur' not in vals: vals.append('exterieur')
    if (m.get('sal') or 0)>=2500 and 'salaire' not in vals: vals.append('salaire')
    kw=[w for w in re.split(r'[^a-zàâçéèêëîïôûùüÿœ]+',m['nom'].lower()) if len(w)>3]
    kw=list(dict.fromkeys(nrm(w) for w in kw))
    return dict(vals=m.get('vals') or vals,kw=m.get('kw') or kw,dur=m.get('dur',DUR_OVR.get(m['id'],DUR[m['n']])),reg=int(m.get('reg',m['id'] in REG)),q=m.get('q') or Q.get(m['id']) or m['acces'].split('.')[0])
new=[m for m in J['M'] if m.get('neu')]
inj=['METIERS.push(']
x={};sal={};fiche={};bmo={}
rows=[]
for m in new:
    f=derive(m)
    rows.append([m['id'],m['nom'],m['sect'],m['ri'],m['nl'],f['dur'],f['vals'],int(bool(m.get('rec'))),m['desc'],m['acces']])
    x[m['id']]=[m['n'],f['reg'],f['q'],f['kw'],(m.get('ch') or [["ini",m['acces'],"Selon la formation"]])]
    if m.get('sal'): sal[m['id']]=[m['sal'],0]
    if m.get('fiche'): fiche[m['id']]=m['fiche']
    if m.get('bmo'): bmo[m['id']]=m['bmo']
dj=lambda o:json.dumps(o,ensure_ascii=False)
snippet=f"/* métiers ajoutés depuis metiers.json */\nMETIERS.push(...{dj(rows)});\nObject.assign(X,{dj(x)});\nObject.assign(SAL,{dj(sal)});\nObject.assign(FICHE,{dj(fiche)});\nObject.assign(BMO,{dj(bmo)});\n"
b=open(f'{d}/boussole.tpl.html',encoding='utf-8').read()
mk='const M = METIERS.map('
assert b.count(mk)==1
open(f'{d}/boussole.html','w',encoding='utf-8').write(b.replace('__VERSION__',version).replace(mk,snippet+atouts+f"const CONCRET={dj({m['id']:{k:m[k] for k in('jour','plus','cont') if m.get(k)} for m in J['M']}).replace('</','<\\/')};\n"+f"const AT={dj({m['id']:m['at'] for m in J['M']})};\n"+mk))
print(len(ids),'métiers ->',len(ids)-len(new),'natifs +',len(new),'injectés dans la Boussole')
