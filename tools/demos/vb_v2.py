#!/usr/bin/env python3
"""V27.74 · Lleva a una demo ya publicada las mejoras de diciembre de Almacén RAVE, sin volver a compilarla:
  - Vender: artículo → cantidad → buscar (p5m-cantidad.js)
  - Periféricos: secciones que bajan hasta lo elegido e interruptores sanos (p5o-perif.js)
  - Listas nuevas: Filtrar · Columnas · Fecha, paginado, iniciales y WhatsApp (p5n-tablas.js)
  - Demo: franja «doble clic en el logo», sin Centro Inteligente, «Menú y web» con Menú público y Legal (p5p-demo-vb2.js)
  - Extras opcionales por demo (por ejemplo el elegir rubro del gimnasio): rutas extra al final.
Idempotente (reemplaza el bloque entre /*VB2-INI*/ y /*VB2-FIN*/). Cada parte se protege sola si la demo no tiene esa pantalla.
Uso: python3 vb_v2.py <index.html> [extra.js ...]   ·   python3 vb_v2.py --kit <salida.js> (arma el kit para copiar a una demo)"""
import sys,os,re
H=os.path.dirname(os.path.abspath(__file__));F=os.path.join(H,'..','..','fuente')
SRC=[os.path.join(F,p) for p in ('modulos/ventas/p5m-cantidad.js','modulos/sistema/p5o-perif.js','modulos/sistema/p5n-tablas.js','modulos/perfiles/p5p-demo-vb2.js')]
# en el repositorio de una demo no está la fuente: se usa la copia armada tools/vb2_kit.js (se genera con --kit)
if not os.path.exists(SRC[0]): SRC=[os.path.join(H,'vb2_kit.js')]
if sys.argv[1:2]==['--kit']:
    open(sys.argv[2],'w',encoding='utf8').write('\n'.join(open(f,encoding='utf8').read() for f in SRC));print('kit',sys.argv[2]);sys.exit(0)
p=sys.argv[1];extra=sys.argv[2:]
s=open(p,encoding='utf8').read()
js='\n'.join(open(f,encoding='utf8').read() for f in SRC+extra)
assert '</script' not in js.lower(),'un módulo contiene </script>'
blk='<script>/*VB2-INI*/\n'+js+'\n/*VB2-FIN*/</script>'
s=re.sub(r'<script>/\*VB2-INI\*/.*?/\*VB2-FIN\*/</script>\n?','',s,flags=re.S)
i=s.lower().rfind('</body>')
if i<0: s=s+blk+'\n'
else: s=s[:i]+blk+'\n'+s[i:]
open(p,'w',encoding='utf8').write(s)
print('VB2 OK',p,len(s))
