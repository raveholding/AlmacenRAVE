#!/usr/bin/env python3
"""Arma el index.html. Uso: python3 build.py demo|cliente [salida.html]
Variables de entorno (sólo cliente): SUPABASE_URL, SUPABASE_KEY (clave PUBLICABLE), RAVE_SLUG, PUBLIC_URL"""
import sys,os,json,subprocess,re
V=sys.argv[1] if len(sys.argv)>1 else 'demo'
assert V in('demo','cliente','kini','solo','v3')
# perfiles de demo (V26.43): kini = mayorista (KiniDistribuidoraDemo) · solo = comercio de un solo dueño (raveV2) · v3 = como Almacén RAVE con el equipo SVB R2AVE (raveV3)
PROFILE=V if V in('kini','solo','v3') else ''
KINI=V=='kini'
if PROFILE: V='demo'
out=sys.argv[2] if len(sys.argv)>2 else 'index.html'
# V27 · el código fuente está organizado por módulo (app/, nucleo/, sistema/, modulos/<área>/, integraciones/).
# Cada parte se busca por su nombre de archivo, así el orden de armado (lista `parts`) no depende de la carpeta.
import glob
# V27.78 · los LEEME.md de cada carpeta (p. ej. una por capa) no entran en el armado
_SF=[f for d in ('app','nucleo','sistema','modulos','integraciones') for f in glob.glob(d+'/**/*.*',recursive=True) if not f.endswith('.md')]
SRC={os.path.basename(f):f for f in _SF}
assert len(SRC)==len(set(_SF)),'nombre de archivo repetido en dos módulos'
def R(f): return SRC.get(f,f)
def EX(f): return os.path.exists(R(f))
B=lambda f:open(R(f),encoding='utf8').read()
subprocess.check_call(['python3','gen_data.py'],stdout=subprocess.DEVNULL);subprocess.check_call(['python3','assemble.py'],stdout=subprocess.DEVNULL)
url=os.environ.get('SUPABASE_URL','').rstrip('/');key=os.environ.get('SUPABASE_KEY','')
# DEMO_NUBE=1 (30/12/2026): sistema de un CLIENTE armado con el molde de las demos y conectado a su nube. Nace vacío (sin ejemplos), con ingreso
# por correo y clave, licencia y su propio espacio en el navegador. Lleva SUPABASE_URL, SUPABASE_KEY (publicable) y RAVE_SLUG.
NUBE=os.environ.get('DEMO_NUBE')=='1'
if NUBE: assert KINI and os.environ.get('DEMO_ID') and url and key and os.environ.get('RAVE_SLUG'),'DEMO_NUBE necesita DEMO_ID, SUPABASE_URL, SUPABASE_KEY y RAVE_SLUG'
if V=='demo' and not NUBE: url='';key=''
key=key.strip();url=url.strip()
assert not key or re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{20,60}|eyJ[A-Za-z0-9_.-]+',key) and key.count('sb_publishable_')<2,'La clave de la nube está mal formada (repetida, cortada o con saltos de línea): no se arma'  # 2/1/2027: una clave repetida dejó a la tienda sin nube
assert not re.search(r'service_role|sb_secret_',key),'¡Esa es una clave SECRETA! Usá la clave publicable (sb_publishable_…)'
if url: assert re.fullmatch(r'https://[A-Za-z0-9.-]+(:\d+)?',url),'URL inválida'
slug=os.environ.get('RAVE_SLUG','almacen-rave' if V=='cliente' else '')
pub=os.environ.get('PUBLIC_URL','https://raveholding.github.io/'+('AlmacenRAVE/' if V=='cliente' else 'raveV2/'))
import datetime
if KINI: pub=os.environ.get('PUBLIC_URL','https://raveholding.github.io/KiniDistribuidoraDemo/')
if PROFILE=='v3': pub=os.environ.get('PUBLIC_URL','https://raveholding.github.io/raveV3/')
# V27 · demos nuevas de Vincular Business: perfil kini con otra marca (DEMO_ID, DEMO_NOMBRE, DEMO_SLOGAN, DEMO_CANAL, DEMO_MODS).
# V27.1 · DEMO_PLAN (esencial | mayorista | total) y DEMO_PANTALLAS (ids de pantalla separados por coma): la demo muestra
#          sólo las pantallas de su rubro mientras siga en su plan; al elegir otro plan en «Módulos» se ve lo de ese plan.
# V27.6 · DEMO_CATALOGO=almacen (catálogo de almacén/kiosco, sin mayorista) y DEMO_FIJO=1 (el modelo de negocio viene armado y no se cambia).
# Cada demo usa su propia base en el navegador: todas las demos comparten el dominio raveholding.github.io.
DEMO=None
if KINI and os.environ.get('DEMO_ID'):
    DEMO={'real':os.environ.get('DEMO_REAL')=='1','id':os.environ['DEMO_ID'],'nombre':os.environ.get('DEMO_NOMBRE','Demo'),'slogan':os.environ.get('DEMO_SLOGAN','Demo de Vincular Business'),
          'canal':os.environ.get('DEMO_CANAL','may'),'mods':[m for m in os.environ.get('DEMO_MODS','').split(',') if m],
          'plan':os.environ.get('DEMO_PLAN','total'),'catalogo':os.environ.get('DEMO_CATALOGO',''),'fijo':os.environ.get('DEMO_FIJO','')=='1','cli':os.environ.get('DEMO_CLIENTE','')=='1','muestra':os.environ.get('DEMO_MUESTRA','')=='1','extras':[m for m in os.environ.get('DEMO_EXTRAS','').split(',') if m],'pantallas':[m for m in os.environ.get('DEMO_PANTALLAS','').split(',') if m],'rubro':re.sub(r'[^a-z0-9_-]','',os.environ.get('DEMO_RUBRO','').lower())}  # V27.81 · DEMO_RUBRO: rubro fijo dentro de una capa (gastro: cafeteria, parrilla…)
    if DEMO['plan'] not in ('esencial','mayorista','pro','total'): sys.exit('DEMO_PLAN inválido: '+DEMO['plan'])
    pub=os.environ.get('PUBLIC_URL','https://raveholding.github.io/'+DEMO['id']+'/')
build={'ver':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M')+' UTC','variant':V,'db':'rave-almacenrave-v1' if V=='cliente' else {'kini':'rave-kini-demo-v2','solo':'rave-solo-demo-v1','v3':'rave-v3-demo-v2'}.get(PROFILE,'rave-cliente-v3'),'publicUrl':pub}
if PROFILE: build['profile']=PROFILE
build['capas']=[c.strip() for c in os.environ.get('DEMO_CAPA','').split(',') if c.strip()]   # V27.80 · las demos saben qué capas de rubro llevan
if DEMO: build['db']='vb-demo-'+re.sub(r'[^a-z0-9]+','-',DEMO['id'].lower())+'-v2'
# DEMO_ENTREGA=1 (31/12/2026): sistema de un cliente ya vendido, sin nube todavía. Nace vacío, con su cuenta, y guarda en su propio espacio (no el de los ejemplos que se probaron antes).
ENTREGA=os.environ.get('DEMO_ENTREGA')=='1' and not NUBE
DB_ID=build['db']
if ENTREGA:
    assert DEMO and DEMO['real'],'DEMO_ENTREGA necesita DEMO_ID y DEMO_REAL=1'
    build['db']='vb-cli-'+re.sub(r'[^a-z0-9]+','-',DEMO['id'].lower())+'-local-v1';DEMO['entrega']=True
if DEMO and os.environ.get('DEMO_GOOGLE'): DEMO['google']=os.environ['DEMO_GOOGLE']
# DEMO_PLAN_ID=<id del cliente en el portal>: los módulos siguen solos el plan cargado ahí (p108-plan-portal.js)
if DEMO and os.environ.get('DEMO_PLAN_ID'): DEMO['planId']=re.sub(r'[^A-Za-z0-9_-]','',os.environ['DEMO_PLAN_ID'])
if NUBE: build.update(variant='cliente',nube=1,db='vb-cli-'+re.sub(r'[^a-z0-9]+','-',DEMO['id'].lower())+'-v1');DEMO['nube']=True;DEMO['muestra']=False
cfg='<script>window.RAVE_BUILD=%s;window.RAVE_CLOUD=%s;</script>\n'%(json.dumps(build),json.dumps({'url':url,'key':key,'slug':slug}))
# V27.6 aislar: cada demo usa sus propios nombres de datos, canales y caché del celular
if V=='demo': cfg=cfg.replace('</script>',"(function(){/* V27.6 · Cada demo guarda lo suyo: todas comparten raveholding.github.io y sin esto se mezclan datos entre demos (y con un sistema real abierto en el mismo navegador). */var B=window.RAVE_BUILD;if(!B||(B.variant!=='demo'&&!B.nube)||window.__vbNS)return;var ns=window.__vbNS=B.db+'|';try{var S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,P=function(st,x){x=String(x);return st===window.localStorage&&x.indexOf(ns)!==0?ns+x:x};S.getItem=function(x){return g.call(this,P(this,x))};S.setItem=function(x,v){return s.call(this,P(this,x),v)};S.removeItem=function(x){return r.call(this,P(this,x))};}catch(e){}try{var I=window.indexedDB,o=I.open.bind(I),d=I.deleteDatabase.bind(I),N=function(n){n=String(n);return n===B.db||n.indexOf(ns)===0?n:ns+n};I.open=function(n,v){return v===undefined?o(N(n)):o(N(n),v)};I.deleteDatabase=function(n){return d(N(n))};}catch(e){}try{var BC=window.BroadcastChannel;if(BC){var W=function(n){return new BC(ns+n)};W.prototype=BC.prototype;window.BroadcastChannel=W;}}catch(e){}try{/* 1.0.1 · la web pública va en un marco aparte: usa el mismo nombre de guardado, si no la tarjeta del Club abierta desde el enlace no aparecía */var F=HTMLIFrameElement.prototype,Q=Object.getOwnPropertyDescriptor(F,'srcdoc'),J='<scr'+'ipt>(function(){try{var ns='+JSON.stringify(ns)+',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,P=function(t,x){x=String(x);return t===window.localStorage&&x.indexOf(ns)!==0?ns+x:x};S.getItem=function(x){return g.call(this,P(this,x))};S.setItem=function(x,v){return s.call(this,P(this,x),v)};S.removeItem=function(x){return r.call(this,P(this,x))}}catch(e){}})();</scr'+'ipt>';Object.defineProperty(F,'srcdoc',{configurable:true,enumerable:true,get:Q.get,set:function(v){v=String(v);var m=/<head[^>]*>/i.exec(v);Q.set.call(this,m?v.slice(0,m.index+m[0].length)+J+v.slice(m.index+m[0].length):v)}});}catch(e){}})();"+'</script>',1)
# V27.6 reiniciar: botón «Reiniciar demo» en el ingreso y al pie del menú
if V=='demo' and os.environ.get('DEMO_REAL')!='1' and not NUBE: cfg=cfg.replace('</script>','(function(){/* V27.6 · Reiniciar demo: borra SÓLO lo de esta demo (sus datos del navegador, su base y la de tarjetas) y recarga con los ejemplos frescos, fechados hoy. */\nvar B=window.RAVE_BUILD;if(!B||B.variant!==\'demo\'||window.vbDemoReset)return;var ns=B.db+\'|\';\nwindow.vbDemoReset=function(sinPreguntar){\n var go=function(){try{var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(ns)===0)ks.push(k);}ks.forEach(function(k){localStorage.removeItem(k);});}catch(e){}\n  try{sessionStorage.clear();}catch(e){}\n  var n=0,fin=function(){if(++n<2)return;location.replace(location.pathname+\'#acceso\');setTimeout(function(){location.reload();},50);};\n  [B.db,\'rave-card\'].forEach(function(db){try{var r=indexedDB.deleteDatabase(db);r.onsuccess=r.onerror=r.onblocked=fin;}catch(e){fin();}});setTimeout(function(){n=1;fin();},1500);};\n if(sinPreguntar)return go();\n var msg=\'Se borra todo lo que se cargó en esta demo en este navegador (ventas, clientes, cambios y configuración) y vuelven los datos de ejemplo, fechados hoy. Las otras demos no se tocan.\';\n if(typeof confirmBox===\'function\')confirmBox(\'Reiniciar la demo\',msg,go,\'Reiniciar\');else if(window.confirm(\'Reiniciar la demo\\n\\n\'+msg))go();};\nvar css=\'.vb-rst{display:inline-flex;align-items:center;gap:.4rem;font:inherit;font-size:.85rem;padding:.55rem .9rem;border-radius:10px;border:1px dashed currentColor;background:transparent;color:inherit;opacity:.85;cursor:pointer}.vb-rst:hover{opacity:1}#side .vb-rst{margin:1rem .8rem 1.4rem;width:calc(100% - 1.6rem);justify-content:center}.vb-rst-login{display:flex;justify-content:center;margin:1.2rem 0 .4rem}\';\nvar poner=function(){if(!document.getElementById(\'vb-rst-css\')){var st=document.createElement(\'style\');st.id=\'vb-rst-css\';st.textContent=css;(document.head||document.documentElement).appendChild(st);}\n var side=document.getElementById(\'side\');if(side&&!side.querySelector(\'.vb-rst\')){var b=document.createElement(\'button\');b.type=\'button\';b.className=\'vb-rst\';b.textContent=\'↺ Reiniciar demo\';b.onclick=function(){window.vbDemoReset();};side.appendChild(b);}\n var box=document.querySelector(\'#login .lbox\')||((document.getElementById(\'lp\')||document.getElementById(\'pin\')||{}).parentElement);if(box&&box.nodeType===1&&!box.querySelector(\'.vb-rst-login\')){var w=document.createElement(\'div\');w.className=\'vb-rst-login\';w.innerHTML=\'<button type="button" class="vb-rst">↺ Reiniciar demo (dejarla como nueva)</button>\';w.firstChild.onclick=function(){window.vbDemoReset();};var ref=[].slice.call(box.querySelectorAll(\'p\')).find(function(p){return /Olvidaste/.test(p.textContent);});if(ref)ref.parentElement.insertBefore(w,ref.nextSibling);else box.appendChild(w);}};\nvar mo=new MutationObserver(function(){poner();});var arr=function(){poner();mo.observe(document.body,{childList:true,subtree:true});};\nif(document.body)arr();else document.addEventListener(\'DOMContentLoaded\',arr);})();'+'</script>',1)
# V27.11 al día: versión nueva publicada → la demo arranca limpia con los ejemplos nuevos
# DEMO_REAL=1: sistema de un cliente que trabaja sin nube. Sus datos viven en el navegador: una versión nueva nunca los borra (ni «al día», ni vigía, ni «Reiniciar demo»).
REAL=os.environ.get('DEMO_REAL')=='1' or NUBE
if V=='demo' and not REAL: cfg=cfg.replace('</script>',"(function(){/* V27.11 · demo siempre al día: si se publicó una versión nueva, se borran SÓLO los datos de esta demo guardados en el navegador y arranca con los ejemplos de la versión nueva */var B=window.RAVE_BUILD;if(!B||B.variant!=='demo'||!window.__vbNS)return;var ns=window.__vbNS,k='__build',cur=String(B.ver||'');try{if(localStorage.getItem(k)===cur)return;var ks=[];for(var i=0;i<localStorage.length;i++){var x=localStorage.key(i);if(x&&x.indexOf(ns)===0)ks.push(x);}ks.forEach(function(x){localStorage.removeItem(x);});try{sessionStorage.clear();}catch(e){}try{indexedDB.deleteDatabase(B.db);indexedDB.deleteDatabase('rave-card');}catch(e){}localStorage.setItem(k,cur);}catch(e){}})();"+'</script>',1)
# V29.20 · vigía de las demos: si a los 7 s de cargada la página sigue vacía, borra los datos de ESA demo y la abre de nuevo una vez; si vuelve a pasar, muestra un aviso con el detalle (nunca una pantalla en blanco)
VIGIA=r"""(function(){var B=window.RAVE_BUILD;if(!B||B.variant!=='demo'||window.__vbVigia)return;window.__vbVigia=1;
addEventListener('error',function(e){if(!window.__vbErr&&e&&e.message)window.__vbErr=e.message+' · '+(e.lineno||0)+':'+(e.colno||0);});
addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(!window.__vbErr&&r)window.__vbErr=String(r.message||r).slice(0,200);});
var N=0;
function vacia(){if(document.hidden||!innerWidth||!innerHeight)return false;for(var i=1;i<6;i++)for(var j=1;j<4;j++){var e=document.elementFromPoint(innerWidth*j/4,innerHeight*i/6);if(e&&e!==document.body&&e!==document.documentElement&&!e.closest('#vb2-tapa,#vbg-pill'))return false;}return true;}
function reabrir(){try{var g=[],i,k;for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k.indexOf(B.db+'|')===0)g.push(k);}g.forEach(function(k){localStorage.removeItem(k);});}catch(e){}
 try{indexedDB.deleteDatabase(B.db);}catch(e){}var h=/^#acceso/.test(location.hash)?'#acceso':'';setTimeout(function(){location.replace(location.pathname+'?r='+Date.now()+h);},300);}
function mirar(){if(!vacia()){N=0;return;}if(++N<2){setTimeout(mirar,1500);return;}
 if(!/[?&]r=\d/.test(location.search))return reabrir();
 var d=document.createElement('div');d.id='vb-vigia';d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#0b0b0d;color:#f4f1ea;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:500 16px/1.45 Inter,system-ui,sans-serif';
 d.innerHTML='<b style="font-size:21px">La demo no terminó de abrir</b><span>Tocá el botón para abrirla de nuevo con los datos de ejemplo.</span><button type="button" style="font:700 16px Inter,system-ui,sans-serif;border:0;border-radius:14px;padding:14px 24px;background:#FF841A;color:#170b00">Abrir de nuevo</button><small style="opacity:.6;max-width:320px;overflow-wrap:anywhere"></small>';
 d.querySelector('small').textContent='Detalle: '+(window.__vbErr||'sin respuesta del navegador')+' · '+B.ver;d.querySelector('button').onclick=reabrir;document.body.appendChild(d);}
function ini(){setTimeout(mirar,7000);}if(document.readyState==='complete')ini();else addEventListener('load',ini);})();"""
if V=='demo' and not REAL: cfg=cfg.replace('</script>',VIGIA+'</script>',1)
if DEMO: cfg=cfg.replace('</script>','window.RAVE_DEMO=%s;</script>'%json.dumps({k:DEMO.get(k,False) for k in ('real','nube','nombre','slogan','canal','mods','plan','pantallas','catalogo','fijo','cli','muestra','extras','rubro','entrega','google','planId')},ensure_ascii=False),1)
head=B('p1-head.html')
head=head.replace("connect-src 'none'","connect-src "+((url+' ') if url else '')+"https://ntfy.sh https://nominatim.openstreetmap.org https://router.project-osrm.org"+((" http://127.0.0.1:*" if (V=='cliente' or os.environ.get('HU')=='1') and EX('p44-huella.js') else " http://127.0.0.1:52181"))).replace("img-src data: blob:","img-src 'self' data: blob: https://ntfy.sh https://tile.openstreetmap.org https://*.basemaps.cartocdn.com")  # V27.19: mapa CARTO y ruteo OSRM de la Torre de Control · V26.68: portero SeguridadRave (avisos por ntfy y foto del timbre)
if DEMO and DEMO.get('google'): head=head.replace("script-src 'unsafe-inline'","script-src 'unsafe-inline' https://accounts.google.com/gsi/client",1).replace('connect-src ','connect-src https://accounts.google.com/gsi/ ',1).replace("frame-src 'self'","frame-src 'self' https://accounts.google.com/gsi/",1).replace("style-src 'unsafe-inline'","style-src 'unsafe-inline' https://accounts.google.com/gsi/style",1)
if V=='cliente':
    # SEO del menú público (V26.33): título, descripción, dirección canónica y datos del local para buscadores.
    # Reemplaza en Google la dirección vieja (raveholding.github.io/menu-rave) por la actual.
    seo_t='Almacén y Licorería RAVE · Menú digital · Salta'
    seo_d='Almacén y Licorería RAVE, Urquiza 1052, Salta, Argentina. Menú digital con precios, pedidos por WhatsApp (387 4574892) y Club RAVE.'
    ld={"@context":"https://schema.org","@type":"LiquorStore","name":"Almacén y Licorería RAVE","url":pub,"telephone":"+54 9 387 457 4892",
        "address":{"@type":"PostalAddress","streetAddress":"Urquiza 1052","addressLocality":"Salta","addressRegion":"Salta","addressCountry":"AR"}}
    seo=('<title>%s</title>\n<meta name="description" content="%s">\n<meta name="robots" content="index,follow">\n<link rel="canonical" href="%s">\n'
         '<meta property="og:type" content="website">\n<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n'
         '<meta property="og:locale" content="es_AR">\n<script type="application/ld+json">%s</script>')%(seo_t,seo_d,pub,seo_t,seo_d,pub,json.dumps(ld,ensure_ascii=False))
    head=head.replace('<title>Sistema RAVE · Almacén y Licorería RAVE — Demo</title>',seo)
# V27.85 · demos: tapa de carga desde el primer pintado (sin pantallazos de otras páginas al abrir) y pestaña con la «V»; p5p la saca cuando la tienda quedó quieta
if DEMO and os.environ.get('VB2')=='1': cfg+='''<script>(function(){try{var V="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#242220'/><path d='M15 16h9l8 22 8-22h9L37 48h-10z' fill='#FF841A'/></svg>");[].forEach.call(document.querySelectorAll('link[rel~="icon"]'),function(l){l.href=V;});}catch(e){}
try{if(/^#(acceso|panel)/.test(location.hash)&&!/[?&]rubro=/.test(location.search)&&window.name!=='vb2-tienda')return;var s=document.createElement('style');s.id='vb2-tapa-css';s.textContent='#vb2-tapa{position:fixed;inset:0;z-index:2147483646;background:#0b0b0d;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;color:#f4f1ea;font:600 15px Inter,system-ui,sans-serif;transition:opacity .25s}#vb2-tapa i{width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.18);border-top-color:#FF841A;animation:vb2g .8s linear infinite}@keyframes vb2g{to{transform:rotate(360deg)}}';document.head.appendChild(s);var t=document.createElement('div');t.id='vb2-tapa';t.innerHTML='<i></i><span>Abriendo la demo…</span>';document.documentElement.appendChild(t);setTimeout(function(){var x=document.getElementById('vb2-tapa');if(x)x.remove();},9000);}catch(e){}})();</script>
'''
head=head.replace('<style>',cfg+'<style>',1)
parts=['p2-core.js','p2b-sort.js','p2c-ux.js','p2e-movil.js','p2f-ui.js','p2g-launch.js','p3-ops.js','p3b-pos.js','p3p-payadj.js','p3n-posquick.js','p3c-cash.js','p3q-cortes.js','p3f-transfers.js','p3g-paydetail.js','p3h-expediente.js','p3i-rubcash.js','p3j-combos.js','p3k-owner.js','p3l-kini.js','p3o-solo.js','p3m-payacc.js','p3d-assist.js','p3e-saledetail.js','p3r-oper.js','p6-loyalty.js','p6c-custadmin.js','p6d-cardportable.js','p6e-wallet.js','p6b-wholesale.js','p6f-credito.js','p6g-wacliente.js','p6h-fidel.js','p6i-fiscal.js','p6j-crm.js','p6l-omni.js','p6m-omni2.js','p6k-sellonfc.js','p4-mods.js','p6n-geo.js','p4f-rrhh.js','p4c-compras.js','p4d-compras-ui.js','p4e-factura.js','p4b-online.js','p7a-dash.js','p7b-charts.js','p7d-finanzas.js','p7e-fin2.js','p7c-scale.js','p7-devices.js','p7d-nfc.js','p8-legal.js','p9-cloud.js','p9b-arca.js','p9c-tiendanube.js','p11-portero.js','p12-app.js','p13-reparto.js','p14-clubapp.js','p15-canales.js','p16-push.js','p5c-menusec.js','p29-producto-web.js','p5b-store.js','p5d-cscreen.js','p5-menu-boot.js']
parts=[p for p in parts if EX(p)]
# V28.1 · el portero no va más en ningún sistema: se ofrece aparte, dentro del sistema de seguridad integral. PORTERO=1 lo vuelve a armar.
PT_ON=os.environ.get('PORTERO')=='1'
if not PT_ON: parts=[p for p in parts if p!='p11-portero.js'];head=head.replace('connect-src https://ntfy.sh ','connect-src ').replace(' https://ntfy.sh','')
# V26.76 · Gestión integral (p17-gestion.js). GI=1 lo fuerza y GI=0 lo saca (pruebas).
# V26.77: Almacén RAVE pasa a ser el sistema único y lleva la gestión integral (todo APAGADO hasta que el administrador lo activa en Sistema → Módulos).
# V26.77 · Precios y etiquetas profesionales (p18-etiquetas.js), mismo criterio. raveV2 y raveV3 no lo llevan.
# V27.41 · botones grandes en Inicio y barra inferior clara en el celular: sólo Almacén RAVE
if (V=='cliente' or os.environ.get('QA')=='1') and EX('p2h-acciones.js'): parts.insert(parts.index('p2g-launch.js')+1,'p2h-acciones.js')
# V27.46 · vender fraccionado por peso o medida: sólo Almacén RAVE (después de p31 para que su «¿Cuánto?» vaya primero)
FR_ON=(V=='cliente' or os.environ.get('FR')=='1')
# V27.48 · aviso por voz y notificación de transferencias aprobadas de Mercado Pago: sólo Almacén RAVE
if (V=='cliente' or os.environ.get('MA')=='1') and EX('p7f-mpaviso.js') and 'p7e-fin2.js' in parts: parts.insert(parts.index('p7e-fin2.js')+1,'p7f-mpaviso.js')
# V27.47 · datos fiscales y QR de Data Fiscal en el pie de la tienda: sólo Almacén RAVE
if (V=='cliente' or os.environ.get('FS')=='1') and EX('p8b-fiscal.js') and 'p8-legal.js' in parts: parts.insert(parts.index('p8-legal.js')+1,'p8b-fiscal.js')
# V27.39 · Vender más visual (más vendidos, tarjetas con foto, barra del celular): por ahora sólo Almacén RAVE
if (V=='cliente' or os.environ.get('POS3')=='1') and EX('p31-posv3.js'): parts.insert(parts.index('p3n-posquick.js')+1,'p31-posv3.js')
if FR_ON and EX('p32-fraccion.js'): parts.insert(parts.index('p31-posv3.js')+1 if 'p31-posv3.js' in parts else parts.index('p3n-posquick.js')+1,'p32-fraccion.js')
# V27.32 · calculador de eventos (Ventas → Eventos y «Armá tu evento» en el menú): por ahora sólo Almacén RAVE
if (V=='cliente' or os.environ.get('EV')=='1') and EX('p30-eventos.js'): parts.insert(parts.index('p5c-menusec.js'),'p30-eventos.js')
if EX('p17-gestion.js') and (KINI or V=='cliente' or os.environ.get('GI')=='1') and os.environ.get('GI')!='0':
    parts.insert(parts.index('p5c-menusec.js'),'p17-gestion.js')
    if EX('p18-etiquetas.js'): parts.insert(parts.index('p5c-menusec.js'),'p18-etiquetas.js')
    # V26.78 · circuito mayorista, preventa/GPS/bot/portal, depósitos e inventario (todo apagado en el cliente hasta activarlo)
    # V27.25 · p26: «Hoy» (centro de trabajo diario) y Agenda de Atención al cliente, sobre el pipeline (p22).
    for f in ('p19-mayorista.js','p21-stock.js','p20-campo.js','p23-calle.js','p22-pipeline.js','p26-agenda-hoy.js'):
        if EX(f): parts.insert(parts.index('p5c-menusec.js'),f)
# V27.19 · Torre de Control (mapa, simulación y tablero de reparto) con los datos de ejemplo de Salta (p25b).
# V27.23 · también en la demo Mayorista. AlmacenRAVE la suma después, con sus datos reales.
if KINI and DEMO and DEMO['plan']=='mayorista' and DEMO['canal'] in ('may','both') and EX('p25-torre.js') and 'p23-calle.js' in parts:
    parts.insert(parts.index('p5c-menusec.js'),'p25b-torre-salta.js');parts.insert(parts.index('p5c-menusec.js'),'p25-torre.js')
# V27.27 · Notificaciones push: clientes que aceptaron mensajes, invitación y envío por WhatsApp (p28), sobre p16.
if EX('p28-push-optin.js') and 'p16-push.js' in parts:
    parts.insert(parts.index('p16-push.js')+1,'p28-push-optin.js')
# V27.26 · Preventistas y rutas + reposición automática (p27), sobre Proveedores y compras (p4c/p4d).
if EX('p27-preventistas.js') and 'p4d-compras-ui.js' in parts:
    parts.insert(parts.index('p4e-factura.js' if 'p4e-factura.js' in parts else 'p4d-compras-ui.js')+1,'p27-preventistas.js')
# V27.18 · Licencia, avisos de vencimiento, Consola VB y copias de seguridad: sólo el sistema con nube (cliente).
if (V=='cliente' or NUBE or os.environ.get('LIC')=='1') and EX('p24-licencia.js'): parts.insert(parts.index('p5c-menusec.js'),'p24-licencia.js')
# V26.37 · Centro Inteligente (p10-centro.js): módulo aislado.
# V26.40: aprobado por el dueño para Almacén RAVE (apagado por defecto; lo activa el administrador). Kini no lo lleva salvo CI=1.
# raveV2 (solo) y Kini no llevan el Centro Inteligente: es de raveV3 y de Almacén RAVE (apagado)
if (V in ('demo','cliente') and PROFILE not in('kini','solo')) or os.environ.get('CI')=='1': parts.append('p10-centro.js')
# V26.42 · Equipo SVB R2AVE (p10b-r2ave.js): extensión del Centro Inteligente SÓLO para la demo raveV2 hasta que el dueño
# apruebe la demostración. El cliente (Almacén RAVE) y Kini NO la llevan; con R2AVE=1 se fuerza (pruebas).
# V26.43: el equipo SVB R2AVE y su centro vivo SÓLO en raveV3 (perfil v3). El cliente, raveV2 y Kini no los llevan.
# V26.45: aprobado por el dueño para Almacén RAVE (2026-11-02): el cliente también lleva el equipo y el centro vivo.
if ('p10-centro.js' in parts and (PROFILE=='v3' or V=='cliente') and os.environ.get('R2AVE','1')!='0') or os.environ.get('R2AVE')=='1': parts.append('p10b-r2ave.js');parts.append('p10c-vivo.js') if EX('p10c-vivo.js') else None
# V26.52 · R2AVE en Telegram (p10d-telegram.js, prompt 4.35): Almacén RAVE (real, con la nube) y raveV3 (demo simulada). Kini y raveV2 no.
if EX('p10d-telegram.js') and ((V=='cliente' or PROFILE=='v3') and os.environ.get('TG','1')!='0' or os.environ.get('TG')=='1'): parts.append('p10d-telegram.js')
import base64
def kini_brand(h):
    # Marca de la demo Kini: logo y colores (se reemplazan con los del cliente cuando lleguen); los créditos de Vincular Business no se tocan
    lg=os.environ.get('KINI_LOGO','assets/kini-logo.webp')
    if os.path.exists(lg):
        mime='image/png' if lg.endswith('.png') else ('image/webp' if lg.endswith('.webp') else ('image/svg+xml' if lg.endswith('.svg') else 'image/jpeg'))
        uri='data:%s;base64,%s'%(mime,base64.b64encode(open(lg,'rb').read()).decode())
    else:
        svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" rx="22" fill="#1f3a5f"/><text x="160" y="98" font-family="Arial,Helvetica,sans-serif" font-size="74" font-weight="700" fill="#ffffff" text-anchor="middle">KINI</text><text x="160" y="140" font-family="Arial,Helvetica,sans-serif" font-size="22" letter-spacing="4" fill="#f2b33d" text-anchor="middle">DISTRIBUIDORA</text></svg>'
        uri='data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()
    h=re.sub(r'const LOGO_MENU="[^"]*"','const LOGO_MENU="%s"'%uri,h,count=1)
    lt=os.environ.get('KINI_LOGO_TICKET','')   # V27.6 · logo en negro sobre blanco para la impresora térmica (el de color con fondo oscuro sale como un bloque negro)
    if lt and os.path.exists(lt): uri='data:image/svg+xml;base64,'+base64.b64encode(open(lt,'rb').read()).decode() if lt.endswith('.svg') else 'data:image/png;base64,'+base64.b64encode(open(lt,'rb').read()).decode()
    h=re.sub(r'const LOGO_TICKET="[^"]*"','const LOGO_TICKET="%s"'%uri,h,count=1)
    c1=os.environ.get('KINI_C1','#1b1b1b');c2=os.environ.get('KINI_C2','#5fd33a');c3=os.environ.get('KINI_C3','#3fa521')
    h=h.replace('--ink:#242220;','--ink:%s;'%c1,1).replace('--gold:#c9963e;','--gold:%s;'%c2,1).replace('--gold2:#a87a28;','--gold2:%s;'%c3,1)
    h=h.replace('style="width:48px;height:27px;object-fit:cover;border-radius:6px"','style="width:40px;height:40px;object-fit:contain;border-radius:50%"')
    h=h.replace('Sistema RAVE','Sistema Kini').replace('alt="RAVE"','alt="Kini Distribuidora"')
    h=re.sub(r'<title>[^<]*</title>','<title>Kini Distribuidora · Demo</title>',h,count=1)
    # menú público (documento del iframe): logo, textos fijos y título
    h=re.sub(r'(class=\\"logo\\" src=\\")data:image/[a-z]+;base64,[A-Za-z0-9+/=]+',lambda m:m.group(1)+uri,h,count=1)
    for o,n in [('Almacén y Licorería RAVE, Urquiza 1052, Salta, Argentina. Contacto: WhatsApp 387 4574892.','Kini Distribuidora (demo de evaluación, datos de ejemplo).'),
                ('Almacén y Licorería · Urquiza 1052 · Salta, Argentina','Kini Distribuidora · demo'),
                ('Mirá el menú de Almacén y Licorería RAVE (Urquiza 1052, Salta): vinos, bebidas, cigarrillos y combos. Pedí por WhatsApp 👇','Mirá el catálogo mayorista de Kini Distribuidora. Pedí por WhatsApp 👇'),
                ('Check out the menu of Almacén y Licorería RAVE (Urquiza 1052, Salta): wines, drinks, cigarettes and combos. Order via WhatsApp 👇','Check out the Kini Distribuidora wholesale catalog. Order via WhatsApp 👇'),
                ('Almacén y Licorería RAVE','Kini Distribuidora'),('Almacén y Licorería · Salta','Distribuidora mayorista'),('RAVE DIGITAL','KINI DISTRIBUIDORA'),('Club RAVE','Club Kini'),('class=\\"foot-brand\\">RAVE<','class=\\"foot-brand\\">KINI<'),('alt=\\"RAVE','alt=\\"Kini'),('que RAVE guarde','que Kini Distribuidora guarde'),('RAVE Club','Kini Club'),('<title>RAVE','<title>Kini'),('Este menú incluye bebidas alcohólicas y tabaco.','Este catálogo incluye bebidas alcohólicas.'),('This menu includes alcoholic beverages and tobacco.','This catalog includes alcoholic beverages.')]:
        h=h.replace(o,n)
    h=h.replace('--gold:#c9963e','--gold:%s'%c2)
    h=h.replace('--gold-deep:#dba854','--gold-deep:%s'%c2)

    # V26.76: el menú público de Kini no lleva datos ocultos de RAVE (dirección, mapa, WhatsApp) ni la regla de envío gratis del macrocentro
    for o,n in [('Licoreria+RAVE+Urquiza+1052+Salta+Argentina','Salta+Argentina'),('Licoreria+RAVE,+Urquiza+1052,+Salta,+Argentina','Salta,+Argentina'),
                ('Grocery &amp; Liquor Store · Urquiza 1052 · Salta, Argentina','Wholesale distributor · demo'),('Urquiza 1052, Salta, Argentina','Salta, Argentina (demo)'),
                ('5493874574892','5493874484132'),
                ("envGratis:{on:true,zona:'el macrocentro de Salta'","envGratis:{on:false,zona:'la zona de reparto'"),
                ("envGratis:{zona:'el macrocentro de Salta',combos:2,vinos:3,palabras:['vino','tinto','malbec']}","envGratis:null"),
                ('Comprando **2 combos** o **3 vinos**, el envío es **gratis** dentro del macrocentro y alrededores.','Pedidos mayoristas con envío a toda la provincia (demo).'),
                ('Buy **2 combos** or **3 wines** and delivery is **free** in the downtown area and surroundings.','Wholesale orders with delivery across the province (demo).'),
                ('Grocery & Liquor store · Urquiza 1052 · Salta, Argentina','Wholesale distributor · demo'),('Grocery & Liquor store · Salta','Wholesale distributor'),
                ("mapQuery:'Licoreria RAVE, Salta","mapQuery:'Salta"),("dir:'Urquiza 1052, Salta'","dir:'Depósito Kini (demo), Salta'"),('placeholder="387 4574892"','placeholder="387 4000000"'),
                ('<strong>2 combos<\\/strong> o <strong>3 vinos<\\/strong>, el envío es <strong>gratis<\\/strong> dentro del macrocentro y alrededores.','pedidos mayoristas con envío a toda la provincia (demo).')]:
        h=h.replace(o,n)
    return h
def solo_brand(h,v3=False):
    # V26.63 · raveV2 = «Mi Negocio»: sistema genérico, sin rubro de negocio (verde comercial).
    #           raveV3 = «Corporación Demo»: visión empresarial, gestión integral (azul corporativo).
    # Nada de Almacén RAVE ni de bebidas/kiosco. Los créditos de Vincular Business no se tocan.
    if v3:
        NM,NMU,TAG,c1,c2,c3,lt='Corporación Demo','CORPORACIÓN DEMO','GESTIÓN INTEGRAL','#0f172a','#3b82f6','#1d4ed8','#60a5fa'
        LOC='Corporación Demo · Casa central · demo'
    else:
        NM,NMU,TAG,c1,c2,c3,lt='Mi Negocio','MI NEGOCIO','DEMO','#1f2a37','#2e8b74','#23695a','#5cc2a8'
        LOC='Mi Negocio · demo'
    fs='27' if v3 else '46'
    svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" rx="22" fill="%s"/><text x="160" y="92" font-family="Arial,Helvetica,sans-serif" font-size="%s" font-weight="700" fill="#ffffff" text-anchor="middle">%s</text><text x="160" y="136" font-family="Arial,Helvetica,sans-serif" font-size="20" letter-spacing="4" fill="%s" text-anchor="middle">%s</text></svg>'%(c1,fs,NMU,lt,TAG)
    uri='data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()
    h=re.sub(r'const LOGO_MENU="[^"]*"','const LOGO_MENU="%s"'%uri,h,count=1)
    h=re.sub(r'const LOGO_TICKET="[^"]*"','const LOGO_TICKET="%s"'%uri,h,count=1)
    h=h.replace('--ink:#242220;','--ink:%s;'%c1,1).replace('--gold:#c9963e;','--gold:%s;'%c2,1).replace('--gold2:#a87a28;','--gold2:%s;'%c3,1)
    h=h.replace('style="width:48px;height:27px;object-fit:cover;border-radius:6px"','style="width:48px;height:27px;object-fit:contain;border-radius:6px"')
    h=h.replace('Sistema RAVE','Sistema VB').replace('alt="RAVE"','alt="%s"'%NM)
    h=re.sub(r'<title>[^<]*</title>','<title>%s · %s · Sistema VB</title>'%(NM,'Gestión empresarial integral' if v3 else 'Sistema de gestión genérico'),h,count=1)
    h=re.sub(r'(class=\\"logo\\" src=\\")data:image/[a-z]+;base64,[A-Za-z0-9+/=]+',lambda m:m.group(1)+uri,h,count=1)
    CAT='nuestro catálogo' if not v3 else 'el catálogo corporativo'
    for o,n in [('Almacén y Licorería RAVE, Urquiza 1052, Salta, Argentina. Contacto: WhatsApp 387 4574892.','%s (demo de evaluación, datos de ejemplo).'%NM),
                ('Almacén y Licorería · Urquiza 1052 · Salta, Argentina',LOC),
                ('Mirá el menú de Almacén y Licorería RAVE (Urquiza 1052, Salta): vinos, bebidas, cigarrillos y combos. Pedí por WhatsApp 👇','Mirá %s de %s. Consultas y pedidos por WhatsApp 👇'%(CAT,NM)),
                ('Check out the menu of Almacén y Licorería RAVE (Urquiza 1052, Salta): wines, drinks, cigarettes and combos. Order via WhatsApp 👇','Check out the %s catalog. Questions and orders via WhatsApp 👇'%NM),
                ('Almacén y Licorería RAVE',NM),('Almacén y Licorería · Salta',LOC),('RAVE DIGITAL',NMU),('Club RAVE','Club '+NM),('class=\\"foot-brand\\">RAVE<','class=\\"foot-brand\\">%s<'%NMU),('alt=\\"RAVE','alt=\\"'+NM),('que RAVE guarde','que %s guarde'%NM),('RAVE Club',NM+' Club'),('<title>RAVE','<title>'+NM),
                ('Este menú incluye bebidas alcohólicas y tabaco.',''),('This menu includes alcoholic beverages and tobacco.','')]:
        h=h.replace(o,n)
    h=h.replace('--gold:#c9963e','--gold:%s'%c2).replace('--gold-deep:#dba854','--gold-deep:%s'%c2)
    # menú lateral: el ítem activo sobre el color de la marca lleva texto negro (contraste ≥ 4,5:1 en verde y en azul)
    h=h.replace('#side a.on{background:var(--gold);color:#1b1100;','#side a.on{background:var(--gold);color:#000;',1)
    # Centro Inteligente: variante más clara del acento para 4,5:1 sobre su fondo oscuro
    h=h.replace('--ci-acc:var(--gold,#c9963e)','--ci-acc:%s'%('#60a5fa' if v3 else '#45ad92'),1)
    h=h.replace('</style>','.btn.gold,.fk.gold,.fk.gold small,.cmp .btn.gold,html[data-theme=dark] .btn.gold,html[data-theme=dark] .fk.gold,html[data-theme=dark] .fk.gold small{color:#000!important}html[data-theme=dark] .cmp-tab.on{color:%s}html[data-theme=dark]{--gold2:%s}\n</style>'%(lt,lt),1)
    return h
vbj='const VB_BANNER="data:image/webp;base64,'+base64.b64encode(open('assets/vb-banner.webp','rb').read()).decode()+'";\n'
# V27.28 · kit CRUD (editar, borrar con deshacer, selección múltiple): va al final, después de todos los módulos.
if EX('p29-crud.js'): parts.append('p29-crud.js')
# V27.49 · Inventario rápido y legible (de a 60, tarjetas en celular, «Más filtros»): sólo Almacén RAVE
if (V=='cliente' or os.environ.get('IV')=='1') and EX('p33-inventario.js'): parts.append('p33-inventario.js')
# V27.50 · Caja más corta y rápida (acciones arriba, rubros y filtros plegados, tarjetas en celular): sólo Almacén RAVE
if (V=='cliente' or os.environ.get('IV')=='1') and EX('p34-caja.js'): parts.append('p34-caja.js')
# V27.51 · Mermas y devoluciones: «Cargar merma» en la pantalla, contadores en 0 ocultos y tarjetas en celular
if 'p34-caja.js' in parts and EX('p35-mermas.js'): parts.append('p35-mermas.js')
# V27.53 · orden del contenido en todas las pantallas (celular): título y acción principal, Exportar en un botón, ayudas plegadas, números compactos
if 'p34-caja.js' in parts and EX('p36-orden.js'): parts.append('p36-orden.js')
# V27.54 · Cargar factura: QR de ARCA con la cámara, foto/PDF sin inventar datos, origen de cada dato
if (V=='cliente' or os.environ.get('IV')=='1') and EX('p37-factura-qr.js') and 'p4e-factura.js' in parts: parts.append('p37-factura-qr.js')
# V27.55 · historial de precios por artículo y pantallas largas en secciones plegables (celular)
if 'p34-caja.js' in parts and EX('p38-precios-secciones.js') and 'p17-gestion.js' in parts: parts.append('p38-precios-secciones.js')
# V27.56 · Vender con el celular (escáner con la cámara) y pantallas de secciones de a una
if (V=='cliente' or os.environ.get('IV')=='1') and EX('p39-escaner-movil.js'): parts.append('p39-escaner-movil.js')
# V27.57 · diseño profesional en todas las pantallas (ayudas y notas técnicas plegadas, sin [VERIFICAR], tablas y tarjetas parejas)
if 'p34-caja.js' in parts and EX('p40-diseno.js'): parts.append('p40-diseno.js')
# V27.60 · tema «RAVE Noche» (negro + naranja) por defecto en Almacén RAVE
if (V=='cliente' or os.environ.get('RN')=='1') and EX('p41-tema-noche.js'): parts.append('p41-tema-noche.js')
# V27.61 · vencimientos y lotes (FEFO) + formulario de producto ordenado
if (V=='cliente' or os.environ.get('LT')=='1') and EX('p42-lotes.js'): parts.append('p42-lotes.js')
# V27.62 · estudio de diseño, kit de marca y cartelera TV
if (V=='cliente' or os.environ.get('ED')=='1') and EX('p43-estudio.js'): parts.append('p43-estudio.js')
# V27.63 · lector de huellas digitales ZKTeco (Periféricos, Vender y fichaje): sólo Almacén RAVE
if (V=='cliente' or os.environ.get('HU')=='1') and EX('p44-huella.js') and 'p4f-rrhh.js' in parts: parts.append('p44-huella.js')
# V27.60: las demos usan el lector con modo demostración rotulado (p7e); el sistema cliente usa el módulo propio (p44) — nunca los dos
elif EX('p7e-huella.js') and 'p7d-nfc.js' in parts: parts.insert(parts.index('p7d-nfc.js')+1,'p7e-huella.js')
# V27.64 · Acceso del equipo rediseñado (nube): sólo Almacén RAVE
if (V=='cliente' or NUBE or os.environ.get('LG')=='1') and EX('p45-login.js') and 'p9-cloud.js' in parts: parts.append('p45-login.js')
if (V=='cliente' or NUBE or os.environ.get('LG')=='1') and EX('p47-pin-nube.js') and 'p45-login.js' in parts: parts.append('p47-pin-nube.js')
if EX('p41-foto-apariencia.js'): parts.append('p41-foto-apariencia.js')  # V27.59 · fotos en el ticket + Apariencia
# V27.64 · demos VB: estética final (como el PDV), planes Base/Crecer/Pro/Total, módulos Pro y funciones que se prenden y apagan; y elegir el rubro al entrar
if DEMO and EX('p50-vb-final.js'): parts.append('p50-vb-final.js')
if DEMO and EX('p51-vb-rubros.js'): parts.append('p51-vb-rubros.js')
# V27.66 · Acceso del equipo con el diseño de Almacén RAVE en todas las versiones con usuario y PIN (demos)
if V!='cliente' and not NUBE and EX('p46-login-local.js'): parts.append('p46-login-local.js')
if DEMO and EX('p52-vb-frente.js'): parts.append('p52-vb-frente.js')  # V27.65 · frente de la tienda según el rubro
if EX('p5e-cobro-pro.js') and 'p3b-pos.js' in parts: parts.append('p5e-cobro-pro.js')  # V27.66 · cobro con diseño profesional
if EX('p5g-ticket-arriba.js') and 'p3b-pos.js' in parts: parts.append('p5g-ticket-arriba.js')
if EX('p5f-barras-pro.js') and 'p3b-pos.js' in parts: parts.append('p5f-barras-pro.js')  # V27.67 · barras limpias
if EX('p5h-cierre-pro.js') and 'p3b-pos.js' in parts: parts.append('p5h-cierre-pro.js')  # V27.68 · detalle de cierre + WhatsApp
if EX('p5i-calculadora.js') and 'p3b-pos.js' in parts: parts.append('p5i-calculadora.js')  # V27.69 · calculadora flotante de caja
if EX('p5j-ux-pro.js') and 'p3b-pos.js' in parts and (V=='cliente' or os.environ.get('QA')=='1'): parts.append('p5j-ux-pro.js')  # V27.70 · diseño UX unificado
if EX('p5l-barras-balanza.js') and 'p3b-pos.js' in parts and (V=='cliente' or os.environ.get('QA')=='1'): parts.append('p5l-barras-balanza.js')  # V27.73 · códigos de barra y balanza
if EX('p5k-iconos.js') and 'p3b-pos.js' in parts and (V=='cliente' or os.environ.get('QA')=='1'): parts.append('p5k-iconos.js')  # V27.71 · íconos Fluent en alta calidad
# V27.74 · VB2 = correcciones de diciembre: Vender (artículo → cantidad → buscar), Periféricos (secciones e interruptores) y listas nuevas
VB2=(V=='cliente' or os.environ.get('VB2')=='1') and 'p3b-pos.js' in parts
for f in ('p5m-cantidad.js','p5o-perif.js','p5n-tablas.js'):
    if VB2 and EX(f): parts.append(f)
if DEMO and VB2 and EX('p5p-demo-vb2.js'): parts.append('p5p-demo-vb2.js')
# V27.91 · la misma caja en la computadora y en el celular (p3c-cash.js, p9-cloud.js).
# V27.90 · cambiar precios hablando (p61).
# V27.89 · Asistente inteligente (avisos proactivos, voz e IA opcional): Almacén RAVE, demos y clientes nuevos (VB2). Módulo «asistia», según el plan. ASIS=1 lo fuerza y ASIS=0 lo saca.
if EX('p60-asistente-ia.js') and 'p17-gestion.js' in parts and (V=='cliente' or VB2 or os.environ.get('ASIS')=='1') and os.environ.get('ASIS')!='0':
    parts.append('p59-asistente-nucleo.js');parts.append('p60-asistente-ia.js');parts.append('p61-asistente-precios.js')
# V27.92 · comprar con el celular (p62), menú que se pliega (p63) e ingreso con huella + ficha del usuario (p64). REP=0 saca el escáner.
if EX('p62-reposicion.js') and 'p17-gestion.js' in parts and 'p4d-compras-ui.js' in parts and 'p29-producto-web.js' in parts and (V=='cliente' or VB2) and os.environ.get('REP')!='0':
    parts.append('p62a-lector1d.js');parts.append('p62-reposicion.js')
if EX('p63-menu-plegable.js') and (V=='cliente' or VB2): parts.append('p63-menu-plegable.js')
if EX('p64-huella-ficha.js') and 'p47-pin-nube.js' in parts: parts.append('p64-huella-ficha.js')
# V27.93 · logo nítido: sólo Almacén RAVE (los demás clientes usan el suyo con KINI_LOGO).
if EX('p65-logo-rave.js') and V=='cliente' and not KINI and PROFILE not in ('solo','v3') and not os.environ.get('KINI_LOGO'): parts.append('p65-logo-rave.js')
if EX('p66-barra-superior.js'): parts.append('p66-barra-superior.js')   # V27.95 · barra superior pareja en todos los sistemas
# V28.3 · control de caja: cierre ciego, tickets sin cobrar, permiso para rebajas, stock por depósito a la vista, conteo del día y pérdidas (p70). CTL=0 lo saca.
if EX('p70-control.js') and (V=='cliente' or VB2) and os.environ.get('CTL')!='0': parts.append('p70-control.js')
if EX('p84-motivo-ticket.js') and 'p70-control.js' in parts and (V=='cliente' or os.environ.get('MTV')=='1'): parts.append('p84-motivo-ticket.js')   # V29.17 · motivo obligatorio y detalle: primero Almacén RAVE
# V29.33 · calendario con botón arriba (Alt + A) e informes por producto, cliente y vendedor: primero Almacén RAVE; en demos con CAL=1
if EX('p86-calendario.js') and (V=='cliente' or os.environ.get('CAL')=='1'): parts.append('p86-calendario.js');parts.append('p87-informes.js')
# 31/12/2026 · ingreso y ficha de Vincular Business en sistemas entregados sin nube
if (ENTREGA or {'free','nc'}&set(build['capas'])) and EX('p106-acceso-local.js'): parts.append('p106-acceso-local.js')
# V29.13 · habla (p81, compartido) y Turnos por WhatsApp (p82 núcleo + p83 sistema), antes de las capas. TWA=0 lo saca.
if EX('p81-habla.js'): parts.append('p81-habla.js')
if EX('p83-turnos-wa.js') and 'p6m-omni2.js' in parts and (V=='cliente' or VB2) and os.environ.get('TWA')!='0': parts.append('p82-turnos-nucleo.js');parts.append('p83-turnos-wa.js')
# V29.22 · el asistente hace tareas del rubro (turnos, deudas, inactivos, WhatsApp, merma). TAR=0 lo saca.
if EX('p85-asistente-tareas.js') and 'p61-asistente-precios.js' in parts and 'p83-turnos-wa.js' in parts and os.environ.get('TAR')!='0': parts.append('p85-asistente-tareas.js')
# 31/12/2026 · el asistente arma presupuestos hablando y entiende mejor. APR=0 lo saca.
if 'p85-asistente-tareas.js' in parts and EX('p108-asistente-presupuesto.js') and os.environ.get('APR')!='0': parts.append('p108-asistente-presupuesto.js')
# V29.35 · listas de precios por grupo de clientes: primero Almacén RAVE; en demos con LST=1
if EX('p89-listas.js') and 'p6b-wholesale.js' in parts and (V=='cliente' or os.environ.get('LST')=='1'): parts.append('p89-listas.js')
# V29.36 · completar con ARCA (CUIT): primero Almacén RAVE; en demos con CUI=1
if EX('p90-cuit.js') and (V=='cliente' or os.environ.get('CUI')=='1'): parts.append('p90-cuit.js')
# V29.37 · descuento en % por renglón: primero Almacén RAVE; en demos con BON=1
if EX('p91-bonif.js') and (V=='cliente' or os.environ.get('BON')=='1'): parts.append('p91-bonif.js')
# V29.37 · nota de crédito parcial con ARCA: primero Almacén RAVE; en demos (simulada) con NCP=1
if EX('p92-nc-parcial.js') and (V=='cliente' or os.environ.get('NCP')=='1'): parts.append('p92-nc-parcial.js')
# V29.38 · producción con receta: primero Almacén RAVE; en demos con PRO=1
if EX('p93-produccion.js') and (V=='cliente' or os.environ.get('PRO')=='1'): parts.append('p93-produccion.js')
# V29.39 · cheques, sorteos, dólar, remito con CAI y Zebra: primero Almacén RAVE; en demos con EXT=1 (todos) o EXT=cheques,sorteos,dolar,remito-cai,zebra
for _m in ('p94-cheques.js','p95-sorteos.js','p96-dolar.js','p97-remito-cai.js','p98-zebra.js'):
    if EX(_m) and (V=='cliente' or os.environ.get('EXT')=='1' or _m[4:-3] in os.environ.get('EXT','').split(',')): parts.append(_m)
# V29.34 · dividir la cuenta: sólo rubros con mesas (gastronomía, cafetería y camping)
if EX('p88-dividir.js') and {'gastro','camping'}&set(c.strip() for c in os.environ.get('DEMO_CAPA','').split(',')): parts.append('p88-dividir.js')
# V27.77 · CAPAS DE RUBRO (fuente única): DEMO_CAPA=gimnasio,moda … agrega modulos/capas/<capa>/*.js en orden alfabético,
# después del núcleo. Cada capa usa prefijo propio en sus archivos (gym-*.js, moda-*.js …) porque los nombres deben ser únicos.
for _c in [c.strip() for c in os.environ.get('DEMO_CAPA','').split(',') if c.strip()]:
    _fs=sorted(glob.glob(os.path.join('modulos','capas',_c,'*.js')))
    assert _fs,'DEMO_CAPA sin archivos: '+_c
    for _f in _fs: parts.append(os.path.basename(_f))  # demos: acceso por el logo, sin Centro, «Menú y web» completo
    # V27.78 · <prefijo>-capa.json opcional: {"frame_src":[…]} suma orígenes a frame-src (p. ej. videos de YouTube embebidos del gimnasio)
    for _cj in sorted(glob.glob(os.path.join('modulos','capas',_c,'*-capa.json'))):
        _fr=[x for x in json.load(open(_cj,encoding='utf8')).get('frame_src',[]) if re.fullmatch(r'https://[A-Za-z0-9.-]+',x)]
        if _fr: head=head.replace("frame-src 'self' https://www.google.com","frame-src 'self' https://www.google.com "+' '.join(_fr),1)
        # V27.79 · {"media_src":["data:","blob:"]}: videos propios cargados en el navegador (capa moda: fotos y video de los productos)
        _ms=[x for x in json.load(open(_cj,encoding='utf8')).get('media_src',[]) if x in ('data:','blob:') or re.fullmatch(r'https://[A-Za-z0-9.-]+',x)]
        if _ms and 'media-src' not in head: head=head.replace("img-src 'self'","media-src "+' '.join(_ms)+"; img-src 'self'",1)
# V28.8 · «Avisos y sonidos»: posición, duración, volumen y sonido de cada aviso, por equipo.
if EX('p72-avisos.js') and (V=='cliente' or VB2 or 'p7f-mpaviso.js' in parts): parts.append('p72-avisos.js')
# V28.9 · la ventana «💸 Transferencias y avisos» de Vincular Business con los cobros reales (las demos ya la traen en vb_comercio.js)
if 'p7f-mpaviso.js' in parts and EX('p73-transferencias.js'): parts.append('p73-transferencias.js')
# V29.0 · Productos → «Recuperar fotos» (sólo con nube)
if EX('p74-fotos.js') and V=='cliente': parts.append('p74-fotos.js')
# 30/12/2026 · Cargar la lista del proveedor (Excel o PDF): Almacén RAVE, clientes con nube y donde se pida con LPR=1. El lector de PDF (pdf.js) va adentro, comprimido.
LPR=EX('p101-lista-proveedor.js') and 'p17-gestion.js' in parts and (V=='cliente' or NUBE or os.environ.get('LPR')=='1') and os.environ.get('LPR')!='0'
# V29.1 · Vender → «Consultar precio» sin pasar por el ticket
if EX('p75-consulta.js') and (V=='cliente' or VB2): parts.append('p75-consulta.js')
# V29.2 · producto vinculado con compras. Aprobado por el dueño el 27/12: también en las demos (NPC=0 lo apaga)
if EX('p77-permisos.js') and (V=='cliente' or os.environ.get('PRM')=='1'): parts.append('p77-permisos.js')  # V29.6 · primero Almacén RAVE
if EX('p76-producto-compra.js') and os.environ.get('NPC')!='0' and 'p27-preventistas.js' in parts and 'p4d-compras-ui.js' in parts: parts.append('p76-producto-compra.js')
if (V=='cliente' or os.environ.get('PRD')=='1') and EX('p78-producto-rapido.js') and 'p76-producto-compra.js' in parts: # V29.8 · primero Almacén RAVE
    parts.append('p78-producto-rapido.js');parts.append('p79-ventanas.js')
    if EX('p100-ordenar-productos.js') and (V=='cliente' or os.environ.get('ORD')=='1'): parts.append('p100-ordenar-productos.js')  # primero Almacén RAVE; en demos con ORD=1
    _of=' '.join('https://%s.%s.org'%(a,b) for b in('openfoodfacts','openbeautyfacts','openproductsfacts') for a in('world','images','static'))
    head=head.replace('connect-src ','connect-src '+_of+' ',1)
# 2/1/2027 · Ficha del producto por peso (balanza en «Datos y precio», mayorista en kilos y pestaña «Etiqueta»): demos con EPS=1 y Almacén RAVE (aprobado por el dueño el 2/1)
if (V=='cliente' or os.environ.get('EPS')=='1') and os.environ.get('EPS')!='0' and EX('p110-ficha-peso.js') and all(x in parts for x in('p78-producto-rapido.js','p5l-barras-balanza.js','p18-etiquetas.js')): parts.append('p110-ficha-peso.js')
# V28.7 · demos: en la barra sólo los módulos de Vincular Business (lo propio del rubro que los repetía va en pestañas). Siempre último.
if DEMO and VB2 and EX('p71-demo-menu.js'): parts.append('p71-demo-menu.js')
if DEMO and VB2 and EX('p99-ejemplos.js') and os.environ.get('EJ')!='0': parts.append('p99-ejemplos.js')  # V29.42 · ejemplos de las funciones nuevas
if LPR:
    parts.append('p101-lista-proveedor.js');vbj+='const VB_PDFJS=[%s];\n'%','.join('"%s"'%base64.b64encode(open('assets/pdfjs/'+f,'rb').read()).decode() for f in ('pdf.worker.min.js.gz','pdf.min.js.gz'))
# 30/12/2026 · Sucursales (cada una con su caja y su depósito) y menú ordenado con todo por interruptor: Almacén RAVE, demos y clientes. Siempre al final.
if (V=='cliente' or VB2) and 'p17-gestion.js' in parts:
    if 'p21-stock.js' in parts and 'p3c-cash.js' in parts and os.environ.get('SUC')!='0': parts.append('p103-sucursales.js')
    # billeteras y bancos, movimientos y pagos con su ticket, consumo propio al costo
    if 'p3m-payacc.js' in parts and 'p7e-fin2.js' in parts and os.environ.get('MVP')!='0': parts+=['p106-consumo.js','p104-billeteras.js','p105-movimientos.js']
    if os.environ.get('MNU')!='0': parts+=['p102-menu-ordenado.js','p107-corto.js']
    if DEMO and DEMO.get('planId'):
        parts.append('p108-plan-portal.js');head=head.replace('connect-src ','connect-src https://firestore.googleapis.com ',1)
if url and 'p45-login.js' in parts and 'p64-huella-ficha.js' in parts and EX('p109-invitacion.js'): parts.append('p109-invitacion.js')  # invitación en un enlace y recuperación del ingreso
html=head+'\n'+vbj+B('build/p0-data.js')+B('build/p0-pub.js')+"const SOCIAL_ICONS_OK=1;\n"+B('build/qr.js')+'\n'+'\n'.join(B(p) for p in parts)+'\n</script>\n</body></html>\n'
if KINI: html=kini_brand(html)
if DEMO:
    N=DEMO['nombre']
    for a,b in [('Kini Distribuidora',N),('KINI DISTRIBUIDORA',N.upper()),('Club Kini','Club '+N),('Kini Club',N+' Club'),('Sistema Kini','Sistema VB'),
                ('alt=\\"Kini','alt=\\"'+N),('class=\\"foot-brand\\">KINI<','class=\\"foot-brand\\">'+N.upper()+'<'),('<title>Kini','<title>'+N),
                ('Distribuidora mayorista · demo',DEMO['slogan']),('Kini: proveedores, deudas y orden de ejemplo','Datos de ejemplo: proveedores, deudas y orden'),('Wholesale distributor · demo',DEMO['slogan'])]:
        html=html.replace(a,b)
if DEMO:
    # V27.37 · las demos no muestran la fecha de compilación en Configuración (dato interno)
    import re as _re
    html=_re.sub(r"<p class=\"sm mut\">Sistema (?:RAVE|VB) · \$\{IS_CLIENT\?'versión del cliente':'demo de evaluación'\} · compilada \$\{esc\(BUILD_VER\)\}</p>",'',html)
if PROFILE in('solo','v3'): html=solo_brand(html,PROFILE=='v3')
# V26.69 · app instalable (PWA): manifiesto del sistema, manifiesto del Club, service worker e íconos junto al HTML
APPN={'demo-vb':(DEMO['nombre'] if DEMO else '','VB','Club VB'),'cliente':('AlmacenRAVE','RAVE','Club RAVE'),'kini':('Kini Distribuidora','Kini','Club Kini'),'v3':('Sistema VB Empresas','VB','Club VB'),'solo':('Sistema VB','VB','Club VB')}.get('cliente' if V=='cliente' else ('demo-vb' if DEMO else PROFILE),('Sistema RAVE','RAVE','Club RAVE'))
# V29.5 · debajo del ícono, en el teléfono, va el nombre del comercio (antes «VB» en todos)
if DEMO and DEMO.get('nombre'):
    _n=DEMO['nombre'].replace(' Demo','').strip();_n=_n if len(_n)<=16 else re.sub(r' (y|de|e)$','',_n[:17].rsplit(' ',1)[0]);APPN=(APPN[0],_n,APPN[2])
html=html.replace('<meta name="theme-color" content="#242220">','<meta name="theme-color" content="#242220">\n<link rel="manifest" id="pwa-man" href="app.webmanifest?i=2">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="%s">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'%APPN[1],1)
html=html.replace("base-uri 'none'","manifest-src 'self'; worker-src 'self'; base-uri 'none'",1)
# 30/12/2026 · el id del manifiesto se resuelve contra el DOMINIO: cada sistema lleva el suyo (ver tools/identidad-app.py). El de siempre queda sólo para Almacén RAVE.
def pwa_id(t):return '/?app='+t+('' if build['db']=='rave-almacenrave-v1' else '&de='+(DB_ID if ENTREGA else build['db']))   # el ícono ya instalado sigue siendo el mismo
def pwa_files(d):
    from PIL import Image,ImageDraw,ImageFont
    def icon(n,mask=False):
        bg='#242220'
        if not KINI and PROFILE not in('solo','v3'): bg=Image.open('build/logo_public.png').convert('RGB').getpixel((3,3))
        im=Image.new('RGB',(n,n),bg);dr=ImageDraw.Draw(im)
        if not KINI and PROFILE not in('solo','v3'):
            lg=Image.open('build/logo_public.png').convert('RGB');w=int(n*(.62 if mask else .82));h=int(lg.height*w/lg.width);lg=lg.resize((w,h),Image.LANCZOS);im.paste(lg,((n-w)//2,(n-h)//2))
        else:
            ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(n*(.42 if mask else .55)));t=APPN[1][:2]
            bb=dr.textbbox((0,0),t,font=ft);dr.text(((n-bb[2]-bb[0])/2,(n-bb[3]-bb[1])/2-bb[1]/2),t,font=ft,fill='#c9963e')
        return im
    for n in (180,192,512):icon(n).save(os.path.join(d,'app-%d.png'%n),optimize=True)
    icon(512,True).save(os.path.join(d,'app-512m.png'),optimize=True)
    # V29.5 · demos y clientes: ícono con su propio logo y color (tools/iconos-pwa.py), según el logo con que se compilan
    pk=os.path.join('..','tools','iconos','pwa',os.path.splitext(os.path.basename(os.environ.get('KINI_LOGO') or ''))[0] or '-')
    if DEMO and os.path.exists(os.path.join(pk,'app-512.png')):
        import shutil
        for n in('180','192','512','512m'):shutil.copy(os.path.join(pk,'app-%s.png'%n),os.path.join(d,'app-%s.png'%n))
    # V29.2 · Almacén RAVE: ícono propio aprobado por el dueño (tools/icono-rave.py)
    if V=='cliente' and not KINI and not DEMO and os.path.exists('assets/pwa/app-512.png'):
        import shutil
        for n in('180','192','512','512m'):shutil.copy('assets/pwa/app-%s.png'%n,os.path.join(d,'app-%s.png'%n))
    ic=[{'src':'app-192.png','sizes':'192x192','type':'image/png'},{'src':'app-512.png','sizes':'512x512','type':'image/png'},{'src':'app-512m.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]
    base={'lang':'es-AR','dir':'ltr','display':'standalone','display_override':['standalone','minimal-ui'],'background_color':'#242220','theme_color':'#242220','scope':'./','icons':ic}
    m1=dict(base,id=pwa_id('sistema'),name=APPN[0]+' · Sistema',short_name=APPN[1],description='Sistema de gestión: ventas, caja, stock, clientes, reparto y seguridad.',start_url='./#acceso',orientation='any',categories=['business','productivity'],
            shortcuts=[{'name':'Vender','url':'./#panel/vender'},{'name':'Reparto','url':'./#panel/reparto'},{'name':'Mi hoja de ruta','url':'./#panel/copiloto'}])
    m2=dict(base,id=pwa_id('club'),name=APPN[2],short_name=APPN[2][:12],description='Tu tarjeta del Club, beneficios, pedidos y contacto con el local.',start_url='./#mitarjeta',orientation='portrait',categories=['shopping','lifestyle'])
    json.dump(m1,open(os.path.join(d,'app.webmanifest'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
    json.dump(m2,open(os.path.join(d,'club.webmanifest'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
    sw=open(R('pwa-sw.js'),encoding='utf8').read().replace('__NS__',build['db']).replace('__VER__',build['ver']+' '+V).replace('__SBURL__',url or '').replace('__SBKEY__',key or '')
    open(os.path.join(d,'sw.js'),'w',encoding='utf8').write(sw)
open(out,'w',encoding='utf8').write(html)
pwa_files(os.path.dirname(os.path.abspath(out)))
m=re.search(r'\n<script>\n(.*?)\n</script>\n</body>',html,re.S)
open('all.js','w',encoding='utf8').write(m.group(1))
subprocess.check_call(['node','--check','all.js'])
print('BUILD OK',V,out,len(html))
