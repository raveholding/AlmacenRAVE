#!/usr/bin/env python3
"""Regla y mejoras de Vincular Business para los sistemas con fuente propia (Bacano, Di Parma, Movimiento Inteligente, consultorios):
marcar un artículo pasa siempre a la cantidad (p5m), menú que se pliega (p63) y barra superior pareja (p5f + p66).
Es una capa al final de la página: no cambia funciones ni datos. --asistente suma el asistente inteligente completo (p59–p61). Uso: python3 tools/mejoras/inyectar.py <index.html> [--sin-barra] [--sin-portal] [--asistente | --sin-asistente] [--control]  (repetible)."""
import os,re,sys
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos')
r=lambda p:open(os.path.join(F,p),encoding='utf8').read()
p=sys.argv[1];SIN='--sin-barra' in sys.argv;s=open(p,encoding='utf8').read();js=[]
b=r('ventas/p5f-barras-pro.js');i=b.index('/* ===== V27.67 · Barra superior y menú lateral más limpios');f=b.find('/* =====',i+20)
if not SIN and 'function fixTop' not in re.sub(r'<script id="vb-mejoras">.*?</script>','',s,flags=re.S): js.append(b[i:f] if f>0 else b[i:])
if '--asistente' in sys.argv: js.append('window.VB_ASIS=1;');js+=[r('asistente/'+x) for x in('p59-asistente-nucleo.js','p60-asistente-ia.js','p61-asistente-precios.js')]
if '--asistente' in sys.argv: js.append("{const st=document.createElement('style');st.textContent='#as-dock.asis{background:linear-gradient(var(--card,#fff),var(--card,#fff)),var(--bg,#fff)!important}#as-dock.asis .as-log{background:none!important}@media(max-width:760px){.ux-chips{max-width:100%;grid-template-columns:repeat(2,minmax(0,1fr))}.ux-chips>.ux-chip{min-width:0;max-width:100%;box-sizing:border-box}.ux-chips .ux-mc-t{min-width:0}.ux-chips>.ux-chip{overflow:hidden}.ux-chips .ux-mc-t>*{max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere}}';document.head.appendChild(st);}")
js+=[r('ventas/p5m-cantidad.js'),r('sistema/p63-menu-plegable.js'),r('sistema/p66-barra-superior.js')]
if '--control' in sys.argv: js.append(r('caja/p70-control.js'))
# el asistente va sólo en los planes Total o personalizados que lo llevan: acá se oculta (no se borra nada)
if '--sin-asistente' in sys.argv: js.append("{const st=document.createElement('style');st.textContent='#top #as-open,#as-dock,#as-fab{display:none!important}';document.head.appendChild(st);try{assistCfgCard=function(){return '';};}catch(e){}try{UX_CG.config.forEach(g=>{if(/^Asistente/.test(g[2]))g[2]='Lectura de facturas';});}catch(e){}['asToggle','asMic'].forEach(k=>{if(A[k])A[k]=()=>{};});}")
if '--sin-portal' in sys.argv: js.append("{const st=document.createElement('style');st.textContent='#side .bp-dev a:not(.wa){display:none!important}';document.head.appendChild(st);}")
s=re.sub(r'<script id="vb-mejoras">.*?</script>\n?','',s,flags=re.S);k=s.rindex('</body>')
s=s[:k]+'<script id="vb-mejoras">\n'+'\n'.join(js).replace('</script','<\\/script')+'\n</script>\n'+s[k:]
open(p,'w',encoding='utf8').write(s);print('mejoras VB ok',p,len(s))
