#!/usr/bin/env python3
"""Aplica a una demo ya armada: pantalla del cliente nueva (p5d-cscreen) y cobro profesional (p5e-cobro-pro).
Uso: vb_cobro.py <index.html> [...]   · idempotente · no toca nada más."""
import sys,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos','ventas')
OLD=open('/tmp/p5d-cscreen.bak',encoding='utf-8').read() if os.path.exists('/tmp/p5d-cscreen.bak') else None
NEW=open(os.path.join(F,'p5d-cscreen.js'),encoding='utf-8').read()
BAR=open(os.path.join(F,'p5f-barras-pro.js'),encoding='utf-8').read()
TK=open(os.path.join(F,'p5g-ticket-arriba.js'),encoding='utf-8').read()
POSOLD="(pos.lines.length?pos.lines.map((l,i)=>`<div class=\"cline${i===pos.sel?' sel':''}\">"
POSNEW="(pos.lines.length?pos.lines.map((l,i)=>[l,i]).reverse().map(([l,i])=>`<div class=\"cline${i===pos.sel?' sel':''}\">"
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
    if POSOLD in h:
        h=h.replace(POSOLD,POSNEW,1);msg.append('ticket invertido')
    elif POSNEW in h: msg.append('ticket ya')
    else: msg.append('TICKET NO COINCIDE')
    if 'function showPanel' in h and 'A.padd=' in h:
        if 'id="vb-ticket"' in h:
            a=h.index('<script id="vb-ticket">');z=h.index('</script>',a)+9;h=h[:a]+'<script id="vb-ticket">\n'+TK+'\n</script>'+h[z:]
        else:
            i=h.rindex('</body>');h=h[:i]+'<script id="vb-ticket">\n'+TK+'\n</script>\n'+h[i:]
    if 'function showPanel' in h:
        if 'id="vb-barras"' in h:
            a=h.index('<script id="vb-barras">');z=h.index('</script>',a)+9;h=h[:a]+'<script id="vb-barras">\n'+BAR+'\n</script>'+h[z:];msg.append('barras actualizadas')
        else:
            i=h.rindex('</body>');h=h[:i]+'<script id="vb-barras">\n'+BAR+'\n</script>\n'+h[i:];msg.append('barras OK')
    open(p,'w',encoding='utf-8').write(h);print(p,'|',', '.join(msg))
