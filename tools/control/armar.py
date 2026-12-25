#!/usr/bin/env python3
"""Control de caja para los sistemas con caja propia. Uso: python3 tools/control/armar.py <cannabismatica|demo-ong|seba> <salida.js>
Cannabismática: js/m-control.js → tools/build.py (Medicinal Terps: build_cliente.py) · Demo ONG: js/vb-control.js → tools/vb-mejoras.py · Seba Chávez: tools/vb_control.js → tools/vb_mejoras.py"""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(H,f),encoding='utf8').read()
a=r({'cannabismatica':'ong-cannabismatica.js','demo-ong':'ong-demo.js','seba':'seba.js'}[sys.argv[1]]);assert a.count('/*TAPA*/')==1
open(sys.argv[2],'w',encoding='utf8').write('/* GENERADO con AlmacenRAVE/tools/control/armar.py: no editar a mano. */\n'+r('control.js').strip()+'\n'+a.replace('/*TAPA*/',r('tapa.js').strip())+'')
print('OK',sys.argv[2])
