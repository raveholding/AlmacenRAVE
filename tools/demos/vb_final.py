#!/usr/bin/env python3
"""V27.64 · Lleva la estética final de Vincular Business (p41 tema VB + p50) a una demo armada desde una fuente vieja del Sistema VB
(Gastronomía, Gim.Club, Salud y estética, Centro de salud). Idempotente: reemplaza el bloque si ya está.
Uso: vb_final.py <plan esencial|mayorista|pro|total> <index.html> [...]   (opcional VBF_EXTRA=<archivo.js> que se agrega al final)"""
import sys,os,re
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos')
p41=open(os.path.join(F,'caja','p41-tema-noche.js'),encoding='utf8').read()
p50=open(os.path.join(F,'perfiles','p50-vb-final.js'),encoding='utf8').read()
p46=open(os.path.join(F,'sistema','p46-login-local.js'),encoding='utf8').read()
plan=sys.argv[1];assert plan in('esencial','mayorista','pro','total')
EX=os.environ.get('VBF_EXTRA','');ex='\n'.join(open(x,encoding='utf8').read() for x in EX.split(':') if x)
SHIM="""/* V27.64 · datos mínimos para la capa final en demos de fuente vieja (sin panel de Módulos) */
(function(){var t=document.title||'Demo';if(!window.RAVE_DEMO&&!window.VBF_DEMO)window.VBF_DEMO={nombre:t.split(/[·|-]/)[0].trim(),plan:'%s'};
 if(typeof GI_PLANS==='undefined'){window.GI_PLANS={esencial:{t:'VB Base',d:''},mayorista:{t:'VB Crecer',d:''},pro:{t:'VB Pro',d:''},total:{t:'VB Total',d:''}};window.GI_PORD=['esencial','mayorista','pro','total'];window.GI_EXIST=[];
  window.giPlan=function(){var p=window.S&&S.cfg&&S.cfg.plan;return GI_PORD.indexOf(p)>=0?p:(window.VBF_DEMO||{}).plan||'mayorista';};window.giInPlan=function(p){return GI_PORD.indexOf(p||'esencial')<=GI_PORD.indexOf(giPlan());};}})();
"""%plan
for P in sys.argv[2:]:
    s=open(P,encoding='utf8').read()
    s=re.sub(r'<script id="vb-final">.*?</script>\n?','',s,flags=re.S)
    js=SHIM+'\n'+('' if 'Tema «RAVE Noche»' in s else p41)+'\n'+p50+'\n'+p46+'\n'+ex
    js=js.replace('</script','<\\/script')
    i=s.rindex('</body>');s=s[:i]+'<script id="vb-final">'+js+'</script>\n'+s[i:]
    open(P,'w',encoding='utf8').write(s);print('OK',P)
