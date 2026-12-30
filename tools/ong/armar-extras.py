#!/usr/bin/env python3
"""Funciones nuevas (calendario, consultar, motivo, informes, avisos) para los sistemas ONG. Uso: python3 tools/ong/armar-extras.py <demo|ong|contable|taller> <salida.js>
Demo ONG: js/vb-extras.js → tools/vb-mejoras.py · ONG: ../cannabismatica/js/m-extras.js → tools/build_cliente.py clientes/medicinal-terps.json"""
import os,sys
H=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(H,f),encoding='utf8').read().strip()
calc=''
if sys.argv[1] in('contable','taller'):   # la misma calculadora (Alt + C) de los otros sistemas
    calc=open(os.path.join(H,'../../../cannabismatica/js/m-calc.js'),encoding='utf8').read()
    for a,b in(("||!window.CM)return;",")return;"),("const CM=window.CM;","const CM={acts:{},VIEWS:{}};")):
        assert calc.count(a)==1,a;calc=calc.replace(a,b)
    i=calc.index("const user=");j=calc.index("\n",i);calc=calc[:i]+"const user=()=>"+('!!S.role&&!document.body.classList.contains(\'pub\')' if sys.argv[1]=='contable' else 'typeof ME!==\'undefined\'&&!!ME&&!!document.getElementById(\'uxtop\')')+";"+calc[j:]
    if 'window.vbCalc=' not in calc:assert calc.count("CM.calcToggle=")==1;calc=calc.replace("CM.calcToggle=","window.vbCalc=CM.calcToggle=")
open(sys.argv[2],'w',encoding='utf8').write('/* GENERADO con AlmacenRAVE/tools/ong/armar-extras.py: no editar a mano. */\n'+calc+'\n'+r('extras.js')+'\n'+r({'demo':'extras-demo.js','ong':'extras-ong.js','contable':'extras-contable.js','taller':'extras-taller.js'}[sys.argv[1]])+'\n');print('OK',sys.argv[2])
