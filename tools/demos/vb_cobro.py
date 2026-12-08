#!/usr/bin/env python3
"""Aplica a una demo ya armada: pantalla del cliente nueva (p5d-cscreen) y cobro profesional (p5e-cobro-pro).
Uso: vb_cobro.py <index.html> [...]   · idempotente · no toca nada más."""
import sys,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos','ventas')
OLD=open('/tmp/p5d-cscreen.bak',encoding='utf-8').read() if os.path.exists('/tmp/p5d-cscreen.bak') else None
NEW=open(os.path.join(F,'p5d-cscreen.js'),encoding='utf-8').read()
COB=open(os.path.join(F,'p5e-cobro-pro.js'),encoding='utf-8').read()
for p in sys.argv[1:]:
    h=open(p,encoding='utf-8').read();msg=[]
    if 'TE SUGERIMOS' in h: msg.append('cs ya nuevo')
    elif OLD and OLD in h: h=h.replace(OLD,NEW,1);msg.append('cs OK')
    else: msg.append('cs NO COINCIDE (sin cambios)')
    if 'id="vb-cobro"' in h:
        a=h.index('<script id="vb-cobro">');z=h.index('</script>',a)+9;h=h[:a]+'<script id="vb-cobro">\n'+COB+'\n</script>'+h[z:];msg.append('cobro actualizado')
    elif 'function cobroView' in h:
        i=h.rindex('</body>');h=h[:i]+'<script id="vb-cobro">\n'+COB+'\n</script>\n'+h[i:];msg.append('cobro OK')
    else: msg.append('sin cobro')
    open(p,'w',encoding='utf-8').write(h);print(p,'|',', '.join(msg))
