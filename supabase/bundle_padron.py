#!/usr/bin/env python3
"""Genera despliegue-panel/padron-index.ts (un solo archivo) a partir de arca/core.ts y padron/{padron,index}.ts"""
import re,os
b=os.path.dirname(os.path.abspath(__file__));f=b+'/functions/';R=lambda p:open(f+p,encoding='utf8').read()
core=R('arca/core.ts');imps=[l for l in core.split('\n') if l.startswith('import ')];cb='\n'.join(l for l in core.split('\n') if not l.startswith('import '))
q=lambda s:re.sub(r'^export (?=(async|function|const|interface))','',re.sub(r'^import .*\n','',s,flags=re.M),flags=re.M)
open(b+'/despliegue-panel/padron-index.ts','w',encoding='utf8').write('// GENERADO con bundle_padron.py: no editar a mano.\n'+'\n'.join(imps)+'\n// ===== core.ts =====\nnamespace core {\n'+cb+'\n}\n// ===== padron.ts =====\n'+q(R('padron/padron.ts'))+'\n// ===== index.ts =====\n'+q(R('padron/index.ts')))
print('ok')
