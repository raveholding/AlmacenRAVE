#!/usr/bin/env python3
"""V27.64 · Estética Vincular Business (negro #0B0B0D + naranja #FF841A) para demos que NO salen de la fuente del Sistema VB
(Camping, Estacionamiento, Estudio contable, Taller). Sólo cambia colores y letra con variables CSS: no toca funciones ni datos.
Idempotente (reemplaza el bloque). Uso: vb_skin.py <clave> <index.html>   claves: camping, estacionamiento, contable, taller, servicio, cafeteria"""
import sys,re
K,P=sys.argv[1],sys.argv[2]
VB='--bg:#0B0B0D;--panel:#141417;--panel2:#1B1B1F;--panel3:#222226;--line:#27272A;--line2:#34343A;--mut:#A1A1AA;--mut2:#71717A;'
FONT='body,button,input,select,textarea{font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
S={
 'camping':dict(js="try{if(!localStorage.getItem('svb_camping_tema'))localStorage.setItem('svb_camping_tema','dark');}catch(e){}",
  css='html:root:not([data-theme=light]){'+VB+'--tx:#F4F4F5;--acc:#FF841A!important;--acc2:#FFA552!important;--accTx:#0B0B0D!important;--topbg:rgba(11,11,13,.9)}html[data-theme=light]{--acc:#E86F05!important;--acc2:#C85E00!important;--accTx:#fff!important}'),
 'estacionamiento':dict(js='',css='html:root{'+VB+'--tx:#F4F4F5;--acc:#FF841A!important;--acc2:#FFA552!important;--accTx:#0B0B0D!important;--res:#FF841A;--abo:#FF841A}'),
 'contable':dict(js='',rep={'#d4af37':'#4C8DF6','rgba(212,175,55':'rgba(76,141,246','#f0d77a':'#8BB8FF','#c79a2b':'#2F6FE0','#d4a72c':'#3B7BEA','#a9831a':'#1D4ED8','#7a5d0d':'#1E40AF'},
  css='html:not([data-theme=light]){--bg:#0A0F17;--panel:#101722;--panel2:#152030;--line:#22303F;--txt:#E8EDF4;--mut:#8D9AAE;--gold:#4C8DF6;--gold2:#8BB8FF}html[data-theme=light]{--bg:#F4F6FA;--panel:#FFFFFF;--panel2:#F7F9FC;--line:#DCE3EE;--txt:#0F1B2D;--mut:#55637A;--gold:#1D4ED8;--gold2:#1E40AF}'),
 'servicio':dict(js='',css='html:root{--serif:"Plus Jakarta Sans",Inter,system-ui,sans-serif;--bg:#0B0B0D;--card:#141417;--line:#27272A;--ink:#F4F4F5;--mut:#A1A1AA;--c1:#FF841A;--c1d:#E86F05;--c1l:#2A1D10;--c1m:#5A3410;--c2:#FFA552;--c2l:#2A1D10;--sh:none;color-scheme:dark}body{background:var(--bg);color:var(--ink)}input,select,textarea{background:#0F0F12!important;color:#F4F4F5!important;border-color:#27272A!important}.pub{background:#0B0B0D!important}.top{background:rgba(11,11,13,.92)!important}a.btn:not(.primary),.seg,.tbl-wrap,.foot,.toast{background:#141417!important;color:#F4F4F5!important}th{background:#18181B!important}.alert.bad{background:#2A1414!important;color:#FFB4AB!important}.alert.info{background:#10213A!important;color:#BBD5FF!important}.alert.ok{background:#0F2418!important;color:#A7E3BF!important}.alert.warn{background:#2A1F10!important;color:#F5D9A8!important}.side{background:#0B0B0D!important;border-right:1px solid #27272A}.nav a[aria-current=page]{background:#18181B!important;color:#fff!important;box-shadow:inset 3px 0 0 #FF841A}'),
 'cafeteria':dict(js='',css='html:root{--bg:#0B0B0D;--panel:#141417;--panel2:#1B1B1F;--panel3:#222226;--line:#27272A;--line2:#34343A;--tx:#F4F4F5;--mut:#A1A1AA;--mut2:#71717A;--ink:#0B0B0D;--acc:#FF841A;--acc2:#FFA552;--accTx:#0B0B0D;--accS:rgba(255,132,26,.18);color-scheme:dark}input,select,textarea{background:#0F0F12!important;color:#F4F4F5!important}.top{background:rgba(11,11,13,.94)!important}.toast{background:#141417!important;color:#F4F4F5!important}.login{background:#0B0B0D!important}.lcard{background:#141417!important;color:#F4F4F5!important;border:1px solid #27272A}'),
 'taller':dict(js="try{if(!localStorage.getItem('vb.theme'))localStorage.setItem('vb.theme','dark');}catch(e){}",
  css='html[data-theme=dark]{--bg:#0B0B0D!important;--card:#141417!important;--bd:#27272A!important;--tx:#F4F4F5!important;--mut:#A1A1AA!important;--zebra:#18181B!important;--hov:#1F1F23!important;--grafito:#27272A!important;--noche:#0B0B0D!important}html{--azul:#FF841A!important}')}
spec=S[K]
s=open(P,encoding='utf8').read()
for x,y in spec.get('rep',{}).items(): s=s.replace(x,y)
s=re.sub(r'<style id="vb-skin">.*?</style>\n?','',s,flags=re.S);s=re.sub(r'<script id="vb-skin-js">.*?</script>\n?','',s,flags=re.S)
css=spec['css'].replace('!important!important','!important')
# las variables se fuerzan con !important; el resto de las reglas siguen siendo las del sistema
css=re.sub(r'(--[\w-]+:[^;!}]+)(?=[;}])',r'\1!important',css)
blk='<style id="vb-skin">/* V27.64 · estética Vincular Business */'+css+FONT+'</style>\n'
if spec['js']: blk='<script id="vb-skin-js">'+spec['js']+'</script>\n'+blk
i=s.find('<head>');i=s.find('>',i)+1 if i>=0 else 0
j=s.find('</head>')
s=s[:i]+'\n'+(('<script id="vb-skin-js">'+spec['js']+'</script>\n') if spec['js'] else '')+s[i:]
j=s.find('</head>');s=s[:j]+'<style id="vb-skin">/* V27.64 · estética Vincular Business */'+css+FONT+'</style>\n'+s[j:]
open(P,'w',encoding='utf8').write(s);print('OK',K,P)
