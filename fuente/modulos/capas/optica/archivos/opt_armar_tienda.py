#!/usr/bin/env python3
"""Capa ÓPTICA · arma opt-40-tienda.js: textos e ilustraciones del frente (opt-cfg.js, con el dibujo de armazones a escala)
y el probador virtual de la tienda (opt-probador.js / .css). Uso: python3 opt_armar_tienda.py   (no editar el .js generado)"""
import json,os
A=os.path.dirname(os.path.abspath(__file__))
rd=lambda f:open(os.path.join(A,f),encoding='utf-8').read()
q=lambda t:json.dumps(t,ensure_ascii=False).replace('</','<\\/')
out=('/* ===== Capa ÓPTICA · tienda (generado por archivos/opt_armar_tienda.py: no editar a mano). La inserta la capa moda en el menú público. ===== */\n'
 '(window.MODA_TIENDA_CFG=window.MODA_TIENDA_CFG||{}).optica=%s;\n(window.MODA_TIENDA_EXTRA=window.MODA_TIENDA_EXTRA||[]).push(%s);\n(window.MODA_TIENDA_EXTRA_CSS=window.MODA_TIENDA_EXTRA_CSS||[]).push(%s);\n')%(q(rd('opt-cfg.js')),q(rd('opt-probador.js')),q(rd('opt-probador.css')))
open(os.path.join(A,'..','opt-40-tienda.js'),'w',encoding='utf-8').write(out);print('opt-40-tienda.js',len(out))
