#!/usr/bin/env python3
"""Genera despliegue-panel/mpago-index.ts (un solo archivo) a partir de functions/mpago/{handler,index}.ts"""
import re,os
b=os.path.dirname(os.path.abspath(__file__));R=lambda p:open(b+'/functions/mpago/'+p,encoding='utf8').read()
q=lambda s:re.sub(r'^export (?=(async|function|const|type))','',re.sub(r'^import .*\n','',s,flags=re.M),flags=re.M)
open(b+'/despliegue-panel/mpago-index.ts','w',encoding='utf8').write('// GENERADO con bundle_mpago.py: no editar a mano.\n'+q(R('handler.ts'))+'\n// ===== index.ts =====\n'+q(R('index.ts')));print('ok')
