#!/usr/bin/env python3
"""Identidad de cada app instalable (PWA).

Por qué existe: el `id` del manifiesto se resuelve contra el DOMINIO, no contra la carpeta. Con id './?app=sistema' en
todos, Chrome veía a todos los sistemas de raveholding.github.io como UNA sola app, y el 30/12/2026 la app instalada de
Almacén RAVE terminó abriendo Membranas Salta. Cada sistema tiene que tener un id propio.

  identidad-app.py poner <carpeta>              le pone id propio a cada manifiesto (y pide el manifiesto nuevo sin pasar por la copia guardada)
  identidad-app.py revisar <repo>=<carpeta> …   falla (sale con 1) si dos sistemas comparten id o si alguno usa el de Almacén RAVE

Almacén RAVE conserva su id de siempre ('/?app=sistema' y '/?app=club') para no dejar huérfanas las apps ya instaladas
en el local: es el ÚNICO que puede usarlo.
"""
import json,os,re,sys
from urllib.parse import urljoin
O='https://raveholding.github.io'
RAVE='rave-almacenrave-v1'
def lee(f):return open(f,encoding='utf8',newline='').read()
def manis(d):
    for r,ds,fs in os.walk(d):
        ds[:]=[x for x in ds if x not in('.git','node_modules','fuente','tools')]
        for f in fs:
            if f.endswith('.webmanifest'):yield os.path.join(r,f)
def base(carpeta):
    f=os.path.join(carpeta,'index.html')
    if os.path.exists(f):
        m=re.search(r'"db": ?"([^"]+)"',lee(f))
        if m:return m.group(1)
def propio(tipo,clave):return '/?app=%s'%tipo if clave==RAVE else '/?app=%s&de=%s'%(tipo,clave)
def poner(d,clave=None):
    n=0
    for f in manis(d):
        t=lee(f);j=json.loads(t);v=j.get('id') or ''
        m=re.search(r'[?&]app=(\w+)',v)
        if not m:continue
        c=base(os.path.dirname(f)) or clave
        if not c:sys.exit('sin clave para '+f)
        nuevo=propio(m.group(1),c)
        if v==nuevo or c==RAVE:continue
        t2=re.sub(r'("id"\s*:\s*)"[^"]*"',lambda x:x.group(1)+json.dumps(nuevo),t,count=1)
        assert json.loads(t2)['id']==nuevo
        open(f,'w',encoding='utf8',newline='').write(t2);n+=1
    return n
def revisar(pares):
    vis={};mal=0;tot=0
    for p in pares:
        repo,d=p.split('=',1)
        for f in manis(d):
            j=json.loads(lee(f));url='%s/%s/%s'%(O,repo,os.path.relpath(f,d))
            ini=urljoin(url,j.get('start_url') or './');i=j.get('id')
            k=urljoin(O+'/',i) if i else ini.split('#')[0]
            tot+=1
            if k in vis and vis[k]!=url:print('REPETIDO',k,'\n   ',vis[k],'\n   ',url);mal+=1
            vis[k]=url
            if k in(O+'/?app=sistema',O+'/?app=club') and repo!='AlmacenRAVE':print('USA EL DE RAVE',url);mal+=1
    print('%d apps, %d problemas'%(tot,mal));return mal
if __name__=='__main__':
    a=sys.argv
    if a[1]=='poner':print(poner(a[2],a[3] if len(a)>3 else None),'manifiestos')
    elif a[1]=='revisar':sys.exit(1 if revisar(a[2:]) else 0)
