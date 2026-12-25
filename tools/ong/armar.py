#!/usr/bin/env python3
"""Asistente inteligente para los sistemas ONG (demo ONG, Cannabismática y Medicinal Terps): el MISMO núcleo y el mismo cambio de precios
hablando que Almacén RAVE (fuente/modulos/asistente p59 y p61), más la ventana (ventana.js). Uso: python3 tools/ong/armar.py <salida.js>
Después: demo ONG → python3 tools/vb-mejoras.py · Cannabismática → python3 tools/build.py · Medicinal Terps → build_cliente.py"""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));A=os.path.join(H,'..','..','fuente','modulos','asistente');r=lambda p:open(p,encoding='utf8').read()
n=r(A+'/p59-asistente-nucleo.js');n=n[n.index('const ASN='):]
p=r(A+'/p61-asistente-precios.js');p=p[p.index('const aspW='):p.index('const aspProd=')]
open(sys.argv[1],'w',encoding='utf8').write("/* GENERADO con AlmacenRAVE/tools/ong/armar.py: no editar a mano. Asistente de Vincular Business (mismo núcleo que Almacén RAVE). */\n(function(){\n'use strict';\nif(window.VBAsis)return;\n"+n.strip()+'\n'+p.strip()+'\n'+r(H+'/ventana.js').strip()+'\nwindow.VBAsis={crear,ASN};\n})();\n')
print('OK',os.path.getsize(sys.argv[1]))
