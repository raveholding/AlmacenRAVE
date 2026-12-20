#!/usr/bin/env python3
"""Capa MODA · arma moda-40-tienda.js (la tienda pública del rubro como texto, para insertarla en el menú público).
Fuentes editables en esta carpeta: moda-tienda.css, moda-tienda.js (catálogo, ficha, talles, carrito), moda-frente.js (portada, pie y checkout)
y moda-cfg-<rubro>.js (textos de la portada e ilustraciones de cada rubro). Uso: python3 moda_armar_tienda.py   (no editar el .js generado)"""
import json,os
A=os.path.dirname(os.path.abspath(__file__))
rd=lambda f:open(os.path.join(A,f),encoding='utf-8').read()
q=lambda t:json.dumps(t,ensure_ascii=False).replace('</','<\\/')
cfg={f[9:-3]:rd(f) for f in sorted(os.listdir(A)) if f.startswith('moda-cfg-') and f.endswith('.js')}
out=('/* ===== Capa MODA · tienda pública del rubro (generado por archivos/moda_armar_tienda.py: no editar a mano) ===== */\n'
     'const MODA_TIENDA={css:%s,\njs:%s,\nfrente:%s,\ncfg:{%s},extra:[]};\n')%(q(rd('moda-tienda.css')),q(rd('moda-tienda.js')),q(rd('moda-frente.js')),','.join('%s:%s'%(q(k),q(v)) for k,v in cfg.items()))
open(os.path.join(A,'..','moda-40-tienda.js'),'w',encoding='utf-8').write(out)
print('moda-40-tienda.js',len(out))
