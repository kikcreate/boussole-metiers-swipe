#!/usr/bin/env python3
"""Génère index.html à partir de template.html + metiers.json (voir README)."""
import json,os
d=os.path.dirname(os.path.abspath(__file__))
t=open(f'{d}/template.html',encoding='utf-8').read()
j=json.load(open(f'{d}/metiers.json',encoding='utf-8'))
ids=[m['id'] for m in j['M']]
assert len(ids)==len(set(ids)),'id en double'
open(f'{d}/index.html','w',encoding='utf-8').write(t.replace('__DATA__',json.dumps(j,ensure_ascii=False).replace('</','<\\/')))
print(len(ids),'métiers -> index.html')
