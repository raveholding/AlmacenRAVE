#!/usr/bin/env python3
"""Regla y mejoras de Vincular Business para los sistemas con fuente propia (Bacano, Di Parma, Movimiento Inteligente, consultorios):
marcar un artículo pasa siempre a la cantidad (p5m), menú que se pliega (p63) y barra superior pareja (p5f + p66).
Es una capa al final de la página: no cambia funciones ni datos. Uso: python3 tools/mejoras/inyectar.py <index.html> [--sin-barra] [--sin-portal]  (repetible)."""
import os,re,sys
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos')
r=lambda p:open(os.path.join(F,p),encoding='utf8').read()
p=sys.argv[1];SIN='--sin-barra' in sys.argv;s=open(p,encoding='utf8').read();js=[]
b=r('ventas/p5f-barras-pro.js');i=b.index('/* ===== V27.67 · Barra superior y menú lateral más limpios');f=b.find('/* =====',i+20)
if not SIN and 'function fixTop' not in re.sub(r'<script id="vb-mejoras">.*?</script>','',s,flags=re.S): js.append(b[i:f] if f>0 else b[i:])
js+=[r('ventas/p5m-cantidad.js'),r('sistema/p63-menu-plegable.js'),r('sistema/p66-barra-superior.js')]
if '--sin-portal' in sys.argv: js.append("{const st=document.createElement('style');st.textContent='#side .bp-dev a:not(.wa){display:none!important}';document.head.appendChild(st);}")
s=re.sub(r'<script id="vb-mejoras">.*?</script>\n?','',s,flags=re.S);k=s.rindex('</body>')
s=s[:k]+'<script id="vb-mejoras">\n'+'\n'.join(js).replace('</script','<\\/script')+'\n</script>\n'+s[k:]
open(p,'w',encoding='utf8').write(s);print('mejoras VB ok',p,len(s))
