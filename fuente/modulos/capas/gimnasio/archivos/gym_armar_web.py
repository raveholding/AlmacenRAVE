#!/usr/bin/env python3
"""Arma gym-50-web.js (web pública del gimnasio) desde gym-web-base.html + gym-web-kit.js.
Uso: python3 modulos/capas/gimnasio/archivos/gym_armar_web.py   (desde fuente/; idempotente)"""
import os,json
H=os.path.dirname(os.path.abspath(__file__))
doc=open(os.path.join(H,'gym-web-base.html'),encoding='utf8').read()
V=dict(NAME='Gimnasio Demo',KEY='svbgym',NC='false',WAFB='5493874484132',BG='#0a0a0a',BG2='#121212',CARD='#121212',ACC='#c6f135',ACC2='#d4ff4a',
       FD="'Poppins',system-ui,sans-serif",FU="'Poppins',system-ui,sans-serif",BODYBG='#0a0a0a',
       FONTS='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap">')
for a,b in V.items(): doc=doc.replace('__'+a+'__',b)
doc=doc.replace('/*VBKIT*/',open(os.path.join(H,'gym-web-kit.js'),encoding='utf8').read())
js=json.dumps(doc,ensure_ascii=False).replace('</','<\\/').replace('<!--','<\\!--').replace('<script','<\\script')
out=('/* ===== Capa GIMNASIO · web pública del gimnasio (generado por archivos/gym_armar_web.py: no editar a mano) =====\n'
     '   Planes, tienda, reservas de canchas online (#canchas), torneos y «Acceso del equipo» (doble clic en el logo). */\n'
     'const GYM_PUB_DOC='+js+';\n')
open(os.path.join(H,'..','gym-50-web.js'),'w',encoding='utf8').write(out);print('gym-50-web.js',len(out))
