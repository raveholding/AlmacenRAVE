#!/usr/bin/env python3
"""V27.66 · Acceso del equipo con el diseño de Vincular Business (Almacén RAVE V27.64) en demos con otro sistema
(Taller, Servicio técnico, Cafetería, Estudio contable). No cambia cómo se entra: reacomoda la pantalla de ingreso existente
en pantalla dividida (tarjeta + panel) con pie de Vincular Business. Idempotente. Uso: vb_login_skin.py <clave> <index.html>"""
import sys,re,json
K,P=sys.argv[1],sys.argv[2]
C={'taller':dict(cont='#login',card='#login > .lbox',test='',acc='#FF841A',title='Tu taller, ordenado y a la vista',sub='Órdenes por patente, turnos, repuestos y caja en un solo lugar.',k=[['🔧','Órdenes de trabajo','Por patente y por etapa'],['📅','Turnos','Agenda por puesto'],['💬','Presupuestos','Aprobados por WhatsApp']]),
 'servicio':dict(cont='.pub',card='.pub .wrap',test='Acceso del equipo',acc='#FF841A',title='Tu servicio técnico, a la vista',sub='Recepción, diagnóstico, presupuesto, reparación y entrega en un solo lugar.',k=[['📱','Equipos en el taller','Cada uno con su estado'],['🧾','Presupuestos','Aprobados por WhatsApp'],['💵','Caja y cobros','Al día']]),
 'cafeteria':dict(cont='.login',card='.login > .lcard',test='',acc='#FF841A',title='Tu cafetería, en un solo lugar',sub='Mesas, barra, cocina, delivery y caja conectados.',k=[['☕','Comandas a la barra','En segundos'],['🪑','Mesas y QR','Pedidos desde la mesa'],['💵','Caja','Cierre del turno al día']]),
 'ong':dict(cont='.pubpage',card='.pubpage > .card.login',test='Acceso del equipo',acc='#A78BFA',title='Tu asociación, ordenada y a la vista',sub='Pacientes, REPROCANN, dispensas con trazabilidad, donaciones y caja en un solo lugar.',k=[['🩺','Legajo del paciente','REPROCANN con vencimientos'],['🌿','Dispensas','Con lote y trazabilidad'],['🤝','Donaciones y socios','Al día']]),
 'contable':dict(cont='#login',card='#login > .lbox',test='',acc='#4C8DF6',title='Tu estudio, ordenado y a la vista',sub='Clientes, vencimientos, comprobantes y datos de ARCA en un solo lugar.',k=[['🗂️','Cartera de clientes','Con su CUIT y régimen'],['📅','Vencimientos','Avisos por WhatsApp'],['🏛️','Datos de ARCA','Sincronizados']])}[K]
CSS="""
.vbl-on{display:grid!important;grid-template-columns:minmax(0,45%) 55%;grid-auto-rows:auto;align-content:center;justify-items:center;min-height:100vh;padding:24px 0!important;margin:0!important;max-width:none!important;width:100%!important;background:#0B0B0D!important;font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;position:relative}
.vbl-on>*{grid-column:1}
.vbl-card{width:min(460px,calc(100% - 32px))!important;max-width:460px!important;background:rgba(20,20,23,.85)!important;border:1px solid rgba(255,255,255,.09)!important;border-radius:18px!important;box-shadow:0 18px 50px rgba(0,0,0,.28)!important;padding:24px 22px!important;color:#F4F4F5;margin:0 auto!important}
.vbl-show{grid-column:2!important;grid-row:1/span 20;align-self:stretch;justify-self:stretch;position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;padding:48px;overflow:hidden;background:radial-gradient(900px 600px at 70% 20%,color-mix(in srgb,var(--vbl-acc) 30%,transparent),transparent 60%),radial-gradient(700px 500px at 20% 90%,color-mix(in srgb,var(--vbl-acc) 14%,transparent),transparent 60%),linear-gradient(160deg,#141017,#0B0B0D 60%)}
.vbl-on h1,.vbl-on h2,.vbl-sw h2{font-family:inherit!important}
.vbl-sw{max-width:520px;width:100%;color:#F4F4F5}.vbl-sw h2{font-size:34px;line-height:1.15;margin:0 0 8px;font-weight:700;letter-spacing:-.02em;color:#fff}.vbl-sw>p{margin:0 0 22px;color:#C9C9CE;font-size:16px}
.vbl-k{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);margin-bottom:12px}
.vbl-k i{font-style:normal;font-size:26px;width:46px;height:46px;display:grid;place-items:center;border-radius:12px;background:color-mix(in srgb,var(--vbl-acc) 20%,transparent)}.vbl-k small{display:block;color:#A1A1AA;font-size:13px}.vbl-k b{font-size:19px;color:#fff}
.vbl-foot{margin-top:18px;text-align:center;font-size:12.5px;color:#A1A1AA}.vbl-foot b{color:#F4F4F5;letter-spacing:.04em}
.vbl-foot div{display:flex;gap:10px;justify-content:center;margin-top:8px}.vbl-foot a{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.12);display:grid;place-items:center;color:#A1A1AA;text-decoration:none}
.vbl-card .vbb,.vbl-card>.row:has(a[href*="wa.me"]),.vbl-card>.credit,.vbl-card>div:has(>.vbfoot){display:none!important}
.vbl-card .ubtn{background:#141417!important;border-color:#27272A!important;color:#F4F4F5!important}.vbl-card .ubtn *{color:inherit}
.vbl-card .ubtn:hover{border-color:var(--vbl-acc)!important}
.vbl-card>div:last-child:has(a[href*="wa.me"]){display:none!important}
/* listas de perfiles compactas: la pantalla entra sin bajar */
#login>.vbl-card{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;align-content:start}
#login>.vbl-card>*{grid-column:1/-1;margin-top:0!important;margin-bottom:0!important}
#login>.vbl-card>.ucard{grid-column:auto;min-height:0!important;padding:8px 10px!important}
#login>.vbl-card>.ucard *{font-size:13px}
#login>.vbl-card>.logo{height:60px!important;width:auto!important;justify-self:center}
#login>.vbl-card>.demoflag{font-size:12.5px!important;padding:10px 12px!important;line-height:1.4}
.vbl-card .users{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}
@media (max-width:1023px){.vbl-on{grid-template-columns:1fr}.vbl-show{display:none!important}}
"""
JS="""(function(){var C=__C__;
function el(t,c,h){var e=document.createElement(t);e.className=c;e.innerHTML=h;return e;}
function tick(){var cont=document.querySelector(C.cont);document.querySelectorAll('.vbl-on').forEach(function(x){if(x!==cont)x.classList.remove('vbl-on');});if(!cont)return;
 cont.classList.remove('vbl-on');var vis=getComputedStyle(cont).display!=='none'&&!cont.hidden&&cont.getClientRects().length>0;
 var ok=vis&&(!C.test||cont.textContent.indexOf(C.test)>=0);var card=document.querySelector(C.card);
 if(!ok||!card){cont.classList.remove('vbl-on');cont.querySelectorAll(':scope>.vbl-show,:scope>.vbl-foot').forEach(function(x){x.remove();});return;}
 cont.classList.add('vbl-on');Array.prototype.forEach.call(card.querySelectorAll('p,div,small'),function(x){if(x.children.length<5&&/^Desarrollado por/.test((x.textContent||'').trim()))x.style.display='none';});cont.style.setProperty('--vbl-acc',C.acc);card.classList.add('vbl-card');
 if(!cont.querySelector(':scope>.vbl-show'))cont.appendChild(el('aside','vbl-show','<div class="vbl-sw"><h2>'+C.title+'</h2><p>'+C.sub+'</p>'+C.k.map(function(k){return '<div class="vbl-k"><i>'+k[0]+'</i><div><small>'+k[1]+'</small><b>'+k[2]+'</b></div></div>';}).join('')+'</div>'));
 if(!cont.querySelector(':scope>.vbl-foot')){var f=el('footer','vbl-foot','Desarrollado por <b>VINCULAR BUSINESS</b><div><a href="https://wa.me/5493874484132?text='+encodeURIComponent('Hola Vincular Business! Quiero información sobre el sistema.')+'" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">💬</a><a href="https://www.vincularbusiness.com.ar/" target="_blank" rel="noopener" title="Web" aria-label="Web">🌐</a><a href="mailto:vincularbusiness@gmail.com" title="Correo" aria-label="Correo">✉️</a></div>');card.insertAdjacentElement('afterend',f);}}
setInterval(tick,400);document.addEventListener('DOMContentLoaded',tick);})();"""
s=open(P,encoding='utf8').read()
s=re.sub(r'<style id="vb-login-skin">.*?</style>\n?','',s,flags=re.S);s=re.sub(r'<script id="vb-login-skin">.*?</script>\n?','',s,flags=re.S)
j=s.find('</head>');s=s[:j]+'<style id="vb-login-skin">'+CSS+'</style>\n'+s[j:]
js=JS.replace('__C__',json.dumps(C,ensure_ascii=False))
mcsp=re.search(r"script-src ([^;\"]*)",s)
if mcsp and "'unsafe-inline'" not in mcsp.group(1) and 'sha256-' not in mcsp.group(1) and "'self'" in mcsp.group(1):
    # CSP sin scripts en línea (ONG): archivo aparte
    import os;d=os.path.join(os.path.dirname(os.path.abspath(P)),'js');os.makedirs(d,exist_ok=True)
    open(os.path.join(d,'vb-login-skin.js'),'w',encoding='utf8').write(js)
    s=re.sub(r'<script src="js/vb-login-skin.js[^"]*"></script>\n?','',s)
    i=s.rindex('</body>');s=s[:i]+'<script src="js/vb-login-skin.js?v=2766"></script>\n'+s[i:]
else:
    i=s.rindex('</body>');s=s[:i]+'<script id="vb-login-skin">'+js+'</script>\n'+s[i:]
# CSP con hash de scripts (Servicio técnico): se suma el hash de este bloque
import hashlib,base64
h="'sha256-"+base64.b64encode(hashlib.sha256(js.encode('utf8')).digest()).decode()+"'"
m=re.search(r"script-src ([^;\"]*)",s)
if m and 'sha256-' in m.group(1) and h not in m.group(1):
    s=s[:m.end(1)]+' '+h+s[m.end(1):]
open(P,'w',encoding='utf8').write(s);print('OK',K,P)
