#!/usr/bin/env python3
"""Funciones nuevas (calendario, consultar, motivo, informes, avisos) para los sistemas ONG. Uso: python3 tools/ong/armar-extras.py <demo|ong> <salida.js>
Demo ONG: js/vb-extras.js → tools/vb-mejoras.py · ONG: ../cannabismatica/js/m-extras.js → tools/build_cliente.py clientes/medicinal-terps.json"""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(H,f),encoding='utf8').read().strip()
open(sys.argv[2],'w',encoding='utf8').write('/* GENERADO con AlmacenRAVE/tools/ong/armar-extras.py: no editar a mano. */\n'+r('extras.js')+'\n'+r({'demo':'extras-demo.js','ong':'extras-ong.js'}[sys.argv[1]])+'\n');print('OK',sys.argv[2])
