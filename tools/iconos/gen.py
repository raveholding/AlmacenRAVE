#!/usr/bin/env python3
"""Genera fuente/modulos/sistema/p5k-iconos.js: íconos Fluent Emoji (Microsoft, licencia MIT) embebidos para cada emoji
que usa el sistema. Requiere: npm i @iconify-json/fluent-emoji @iconify-json/fluent-emoji-flat  (pasar la carpeta del paquete como argumento)."""
import json,re,sys,os,glob,io,base64
import cairosvg
from PIL import Image
PX=56  # se dibuja a 56 px y se muestra a ~20-28 px: nítido también en pantallas de alta densidad
pkg=sys.argv[1] if len(sys.argv)>1 else '/tmp/fe/node_modules/@iconify-json/fluent-emoji'
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente')
d=json.load(open(os.path.join(pkg,'icons.json')));c=json.load(open(os.path.join(pkg,'chars.json'))) or json.load(open(os.path.join(os.path.dirname(pkg),'fluent-emoji-flat','chars.json')))  # el set a color no trae la tabla de caracteres: se usa la del set plano (mismos nombres)
pat=re.compile(r'(?:[\U0001F1E6-\U0001F1FF]{2})|(?:[←-⇿⌀-⏿①-⓿■-➿⤀-⥿⬀-⯿\U0001F000-\U0001FAFF](?:️)?(?:[\U0001F3FB-\U0001F3FF])?(?:‍[☀-➿\U0001F000-\U0001FAFF](?:️)?)*)')
SKIP=set('←→↑↓↔↕⟵⟶▲▼▶◀►◄■□▪▫●○◆◇★☆✓✔✕✖✗✘⧉⌫⏎↩↪↻↺⇧⇩⇦⇨⇄⇅')
src=''
for f in glob.glob(F+'/**/*.js',recursive=True)+glob.glob(F+'/**/*.html',recursive=True):
    if f.endswith('p5k-iconos.js') or '/all.js' in f: continue
    src+=open(f,encoding='utf-8',errors='ignore').read()
out={}
for m in pat.finditer(src):
    g=m.group(0)
    if g in SKIP or g.rstrip('️') in SKIP: continue
    k='-'.join('%x'%ord(ch) for ch in g);k2='-'.join('%x'%ord(ch) for ch in g if ord(ch)!=0xfe0f)
    n=c.get(k) or c.get(k2)
    if not n: continue
    ic=d['icons'].get(n)
    if not ic and n in d.get('aliases',{}): ic=d['icons'].get(d['aliases'][n]['parent'])
    if not ic: continue
    w=ic.get('width',d.get('width',32));h=ic.get('height',d.get('height',32))
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{PX}" height="{PX}">{ic["body"]}</svg>'
    k=g.replace('\ufe0f','')
    if k in out: continue
    png=cairosvg.svg2png(bytestring=svg.encode('utf-8'),output_width=PX,output_height=PX)
    im=Image.open(io.BytesIO(png)).convert('RGBA');b=io.BytesIO();im.save(b,'WEBP',quality=88,method=6)
    out[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'iconos.tpl.js'),encoding='utf-8').read()
js=js.replace('/*__MAPA__*/{}',json.dumps(out,ensure_ascii=False,separators=(',',':')))
open(os.path.join(F,'modulos','sistema','p5k-iconos.js'),'w',encoding='utf-8').write(js)
print('iconos',len(out),'bytes',len(js))
