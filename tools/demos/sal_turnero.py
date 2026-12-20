#!/usr/bin/env python3
"""V27.81 · Capa salud: arma fuente/modulos/capas/salud/sal-d-turnero-doc.js a partir de turnero.html (página pública con
el turnero online en 4 pasos, servicios, equipo, productos, Club y sucursales) + turnero-kit.js (chat y «Mi cuenta»).
El turnero se edita en turnero.html y se corre esto.  Uso: python3 tools/demos/sal_turnero.py"""
import os,json
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos','capas','salud')
h=open(os.path.join(D,'turnero.html'),encoding='utf8').read()
k=os.path.join(D,'archivos','turnero-kit.js')
if os.path.exists(k): h=h.replace('/*VBKIT*/',open(k,encoding='utf8').read())
js=('/* ===== sal-d-turnero-doc · ARCHIVO GENERADO por tools/demos/sal_turnero.py desde turnero.html + archivos/turnero-kit.js (no editar a mano) =====\n'
    '   Página pública de Salud y Estética: __LOGO__ y el acento del rubro se completan al abrirla (sal-e-turnero.js). */\n'
    'const SAL_TURNERO_HTML='+json.dumps(h,ensure_ascii=False).replace('</','<\\/')+';\n')
open(os.path.join(D,'sal-d-turnero-doc.js'),'w',encoding='utf8').write(js);print('sal-d-turnero-doc.js',len(js))
