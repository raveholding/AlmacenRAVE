/* =====================================================================
   PANTALLAS CORTAS Y AVISO DE VERSIÓN NUEVA (30/12/2026) · Almacén RAVE, demos y clientes. Va al final de todo.
   Pedido del dueño: «los módulos siguen siendo muy largos» y «no entraron las mejoras».
   1 · Tarjetas plegables en las pantallas de configuración: queda abierta la primera; el resto se abre tocando el título. Nada se quita.
   2 · Resumen: los indicadores extra se abren con «Ver más indicadores». Launch pad y Exportar, en columnas.
   3 · Si se publicó una versión nueva, avisa y la trae entera (antes quedaba la vieja guardada hasta cerrar todo).
   El menú que abre un tema por vez está en p2c-ux.js (uxAbre) y los grupos en p102-menu-ordenado.js.
   ===================================================================== */
(function(){
const PL=['config','integ','dispositivos','nube','impex','fidplus','fidel','monedero','push','legal','menuadmin','reparto'];
const est=new Map(),TIT='h2,h3',V=()=>document.getElementById('view');
const cab=c=>{for(const x of c.children){if(x.matches(TIT))return x;if(x.classList.contains('row')&&x.querySelector(':scope>h2,:scope>h3'))return x;}return null;};
const nom=h=>curScreen+'|'+((h.matches(TIT)?h:h.querySelector(TIT)).textContent||'').trim();
const vis=c=>!c.classList.contains('ux-hid')&&!c.closest('.ux-hid')&&!c.hidden;
function pon(c,h,on){c.classList.add('pl-c');h.classList.add('pl-h');c.classList.toggle('pl-on',on);const t=h.matches(TIT)?h:h.querySelector(TIT);t.setAttribute('role','button');t.tabIndex=0;t.setAttribute('aria-expanded',on);}
function plegar(){const v=V();if(!v)return;v.dataset.s=curScreen||'';corto(v);if(!PL.includes(curScreen))return;
 const q=v.querySelector('#ux-sec-q'),L=[...v.querySelectorAll('.card')].filter(c=>!c.parentElement.closest('.card')&&!c.closest('#ux-secnav')&&!c.classList.contains('kpi')&&cab(c));
 v.classList.toggle('pl-todo',!!(q&&q.value.trim()));const W=L.filter(vis);
 if(W.length<2){L.forEach(c=>{if(c.classList.contains('pl-c')&&vis(c))pon(c,cab(c),true);});return;}
 const todo=!!v.querySelector('#ux-secnav [data-sec=all].on')&&curScreen==='config';
 W.forEach((c,i)=>{const h=cab(c),k=nom(h);pon(c,h,est.has(k)?est.get(k):!todo&&i===0);});sub(v);}
/* tarjetas con muchos subtítulos (Reparto): cada subtítulo también se pliega; los botones de guardar quedan siempre a la vista */
function sub(v){if(curScreen!=='reparto')return;v.querySelectorAll('.card.pl-c').forEach(c=>{const H=[...c.children].filter(x=>x.tagName==='H4');if(H.length<3)return;H.forEach(h=>{const k='4|'+h.textContent.trim(),on=!!est.get(k);h.classList.add('pl-4');h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',on);
 for(let s=h.nextElementSibling;s&&s.tagName!=='H4';s=s.nextElementSibling)if(!s.matches('.gold')&&!s.querySelector('.gold'))s.classList.toggle('pl-no',!on);});});}
const toca4=e=>{const h=e.target.closest&&e.target.closest('.pl-4');if(!h)return false;const k='4|'+h.textContent.trim();est.set(k,!est.get(k));sub(V());return true;};
function abre(e){const c=e&&e.closest&&e.closest('.pl-c:not(.pl-on)');if(!c)return;const h=cab(c);if(h){est.set(nom(h),true);pon(c,h,true);}}
const toca=e=>{const t=e.target;if(!t.closest)return;const h=t.closest('.pl-h');if(!h||!V().contains(h))return false;if(t.closest('button,a,input,select,label,summary')&&!t.closest(TIT))return false;const c=h.parentElement,on=!c.classList.contains('pl-on');est.set(nom(h),on);pon(c,h,on);return true;};
document.addEventListener('click',e=>{if(toca4(e)||toca(e))return;if(e.target.closest&&e.target.closest('#ux-secnav'))setTimeout(plegar,30);});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.pl-h,.pl-h>h2,.pl-h>h3,.pl-4')&&(toca4(e)||toca(e)))e.preventDefault();});
document.addEventListener('input',e=>{if(e.target.id==='ux-sec-q')setTimeout(plegar,30);});
/* un botón de otra pantalla que lleva a una tarjeta la encuentra abierta */
{const o=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){try{abre(this);}catch(e){}return o.apply(this,arguments);};}

/* menú: lo que se abre (o la pantalla en uso) queda a la vista, sin mover la página */
function aVista(){const s=document.getElementById('side');if(!s||!s.offsetHeight)return;const h=s.querySelector('.ux-sec[aria-expanded=true]'),on=s.querySelector('a[data-ux].on'),b=h&&h.nextElementSibling,p=s.querySelector('.bp-foot');if(!h&&!on)return;
 let c=(h||on).parentElement;while(c&&c!==s&&!/auto|scroll/.test(getComputedStyle(c).overflowY))c=c.parentElement;c=c||s;const piso=Math.min(c.getBoundingClientRect().bottom,p?p.getBoundingClientRect().top:1e9)-6,techo=c.getBoundingClientRect().top+6;
 const r=(b&&b.offsetHeight?b:on||h).getBoundingClientRect(),t=(h||on).getBoundingClientRect().top;const baja=r.bottom-piso;if(baja>0)c.scrollTop+=Math.min(baja,t-techo);}
{const o=A.uxSec;A.uxSec=function(){const r=o.apply(this,arguments);try{aVista();}catch(e){}return r;};}
{const s=document.getElementById('side');if(s)s.addEventListener('pointerenter',()=>setTimeout(()=>{try{aVista();}catch(e){}},330));}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#burger,#vb-tab'))setTimeout(()=>{try{aVista();}catch(x){}},40);});

/* ---------- 2 · Resumen corto ---------- */
const KM='rave.resumen.mas',mas=()=>{try{return localStorage.getItem(KM)==='1';}catch(e){return false;}};
function corto(v){if(curScreen!=='inicio'){v.classList.remove('rs-corto');return;}const t=v.querySelector(':scope>.ux-today');if(!t||!t.nextElementSibling)return;v.classList.toggle('rs-corto',!mas());
 let b=v.querySelector(':scope>#rs-mas');if(!b){b=document.createElement('button');b.type='button';b.id='rs-mas';b.className='btn';b.dataset.act='rsMas';t.after(b);}b.textContent=mas()?'Ver menos':'Ver más indicadores';b.setAttribute('aria-expanded',mas());}
A.rsMas=()=>{try{localStorage.setItem(KM,mas()?'0':'1');}catch(e){}corto(V());};
{const o=showPanel;showPanel=function(){const r=o.apply(this,arguments);try{plegar();setTimeout(plegar,60);setTimeout(plegar,500);}catch(e){}return r;};}

/* ---------- 3 · versión nueva ---------- */
const B=window.RAVE_BUILD||{},web=/^https:$/.test(location.protocol)||location.hostname==='localhost',K3='vb.act.'+(B.db||'');let hay='',luego=0;
async function mira(){if(!web||!B.ver||document.hidden||navigator.onLine===false)return;try{const r=await fetch('sw.js?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const m=/versión (\d{4}-\d\d-\d\d \d\d:\d\d UTC)/.exec(await r.text());hay=m&&m[1]>B.ver?m[1]:'';pinta();}catch(e){}}
const ocupado=()=>!!(typeof pos==='object'&&pos&&pos.lines&&pos.lines.length)||!!document.querySelector('#modal-root .ov');
function pinta(){let b=document.getElementById('act-b');const ver=hay&&user&&!document.getElementById('panel').hidden&&Date.now()>luego;if(!ver){if(b)b.remove();return;}if(b)return;
 b=document.createElement('div');b.id='act-b';b.setAttribute('role','status');b.innerHTML='<span class="sp"><b>Hay una versión nueva del sistema.</b> Tus datos no se tocan; te va a pedir la clave.</span><button type="button" class="btn sm gold" data-act="actYa">Actualizar</button><button type="button" class="btn sm" data-act="actLuego">Más tarde</button>';document.body.appendChild(b);}
A.actLuego=()=>{luego=Date.now()+36e5;pinta();};
A.actYa=async()=>{if(ocupado())return toast('Terminá primero la venta o la ventana abierta y volvé a tocar Actualizar.',1);await trae();};
async function trae(){const b=document.getElementById('act-b');if(b)b.querySelector('.sp').textContent='Descargando la versión nueva…';
 try{try{save();}catch(e){}const r=await fetch('./?t='+Date.now(),{cache:'no-store'});const x=r.ok?await r.clone().text():'';if(!x.includes('RAVE_BUILD'))throw 0;
  if(window.caches)for(const k of await caches.keys())if(k.startsWith('svb-app-'+B.db+'|'))await(await caches.open(k)).put('./',r.clone());
  if(navigator.serviceWorker){const g=await navigator.serviceWorker.getRegistration();if(g)await g.update().catch(()=>{});}
  if(typeof cloudSync==='function'&&typeof cl==='object'&&cl&&cl.comercio)await Promise.race([Promise.resolve(cloudSync(true)).catch(()=>{}),new Promise(s=>setTimeout(s,4000))]);
  location.reload();}catch(e){if(b)b.remove();luego=Date.now()+3e5;toast('No se pudo descargar la versión nueva. Revisá internet; el sistema sigue andando.',1);}}
/* en la pantalla de ingreso, sin nadie escribiendo, se actualiza sola (una vez por versión) */
async function sola(){await mira();if(!hay||user||!/^#acceso/.test(location.hash))return;if([...document.querySelectorAll('input')].some(i=>i.value&&!/checkbox|radio|hidden/.test(i.type)&&i.offsetParent))return;try{if(sessionStorage.getItem(K3)===hay)return;sessionStorage.setItem(K3,hay);}catch(e){return;}trae();}
setTimeout(sola,4000);setInterval(mira,6e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(mira,1500);});setInterval(pinta,15000);
window.VB_ACT={mira,estado:()=>hay};

/* todas las pestañas con ícono, del mismo juego */
if(typeof QS_EMO==='object')for(const[k,e]of Object.entries({control:'📋',movpagos:'🔎',billeteras:'🏦',sorteos:'🎁',cheques:'🧾',dolar:'💵',listas:'🏷️',produccion:'🏭',repesc:'📱',ur_apps:'🧩',vales:'🎟️'}))if(!QS_EMO[k])QS_EMO[k]=e;
const s=document.createElement('style');s.textContent=`.pl-no{display:none!important}.pl-4{cursor:pointer;padding:.55rem 0;border-top:1px solid var(--line)}.pl-4::after{content:' ▾';opacity:.65}.pl-4[aria-expanded=true]::after{content:' ▴'}.pl-h{cursor:pointer}.pl-c>.pl-h:is(h2,h3),.pl-c>.pl-h>:is(h2,h3){position:relative;padding-right:2rem}.pl-c>.pl-h:is(h2,h3)::after,.pl-c>.pl-h>:is(h2,h3)::after{content:'▾';position:absolute;right:.5rem;top:50%;transform:translateY(-50%);opacity:.65;font-size:1rem}.pl-c.pl-on>.pl-h:is(h2,h3)::after,.pl-c.pl-on>.pl-h>:is(h2,h3)::after{transform:translateY(-50%) rotate(180deg)}
.pl-h:focus-visible,.pl-h>:is(h2,h3):focus-visible{outline:3px solid var(--gold);outline-offset:2px;border-radius:6px}
#view:not(.pl-todo) .pl-c:not(.pl-on)>:not(.pl-h){display:none!important}#view:not(.pl-todo) .pl-c:not(.pl-on)>.pl-h{margin-bottom:0!important;border-bottom:0!important;padding-bottom:0}#view:not(.pl-todo) .pl-c:not(.pl-on){min-height:0!important}
#view .grid:has(>.pl-c),#view .grid:has(>div>.pl-c){align-items:start}
#view.rs-corto>.ux-today~:not(#rs-mas){display:none!important}#rs-mas{display:block;margin:1rem auto}
@media(min-width:1000px){#view[data-s=launch] #lp-body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.2rem 1.6rem;align-items:start}
#view[data-s=impex] .pl-c:not(.pl-c~.pl-c) table>tbody{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1.6rem}#view[data-s=impex] .pl-c:not(.pl-c~.pl-c) table>tbody>tr{display:flex;align-items:center;justify-content:space-between}#view[data-s=impex] .pl-c:not(.pl-c~.pl-c) table>tbody>tr>td:first-child{flex:1}}
#act-b{position:fixed;left:50%;bottom:max(1rem,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9000;display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;width:min(620px,calc(100vw - 1.6rem));padding:.8rem 1rem;border-radius:14px;background:var(--card);color:var(--ink);border:2px solid var(--gold);box-shadow:0 14px 40px rgba(0,0,0,.35)}#act-b .sp{flex:1 1 240px}
/* menú: cada tema con su ícono, todos alineados; lo que hay adentro, un escalón a la derecha con una línea que lo une */
#side .ux-sec>.mp-gi{display:inline-grid;place-items:center;flex:none;width:1.7rem;font-size:1.15rem;line-height:1}#side .ux-sec{gap:.65rem;margin-top:0;padding:.45rem .7rem;border-radius:12px;font-family:inherit;font-size:inherit;font-weight:500;letter-spacing:normal}#side .ux-sec>.sp{flex:1;min-width:0}#side .ux-sec[aria-expanded=true]{color:#fff;font-weight:600}#side .ux-chev{margin-left:auto;opacity:.6}
#side .ux-sec-b.ux-sec-solo{margin-left:0;padding-left:0;border-left:0}#side .ux-sec-b.ux-sec-solo a,#side .ux-sec-b.ux-sec-top a{padding-left:.7rem!important;margin-left:0}
#side .ux-sec:focus-visible{outline:3px solid var(--gold);outline-offset:-2px}
@media(max-width:900px){#side .ux-sec-b:not(.ux-sec-solo):not(.ux-sec-top){margin:0 0 .3rem 1.5rem;padding-left:.35rem;border-left:2px solid rgba(255,255,255,.12)}}
html:not(.mp-auto) #side .ux-sec-b:not(.ux-sec-solo):not(.ux-sec-top),html.mp-auto #side.mp-ab .ux-sec-b:not(.ux-sec-solo):not(.ux-sec-top){margin:0 0 .3rem 1.5rem;padding-left:.35rem;border-left:2px solid rgba(255,255,255,.12)}
#side .ux-sec-b:not(.ux-sec-solo):not(.ux-sec-top) a[data-ux]{padding-left:.5rem!important}
#side a[data-ux].on:not(.ux-pos-btn){background:color-mix(in srgb,var(--gold) 18%,transparent)!important;color:#fff!important;box-shadow:inset 3px 0 0 var(--gold)!important}
@media(max-width:1599px){.ux-tabs .vbk-btn{font-size:0;gap:0;min-width:40px;padding:.3rem .55rem;justify-content:center}.ux-tabs .vbk-btn kbd{display:none}.ux-tabs .vbk-btn .hc-n{font-size:.7rem}}
/* aviso del tema: con número cuando está cerrado; en la franja de íconos alcanza el punto */
#side .ux-sec[aria-expanded=true]>.ux-sb,html.mp-auto #side:not(.mp-ab) .ux-sb{display:none!important}#side .ux-sb{flex:none}#side .ux-sec{padding-right:.45rem;gap:.55rem}#side .ux-sec>.sp{margin-left:.1rem}#view .ux-ki{display:grid!important;place-items:center!important;padding:0!important;line-height:1!important}#view .ux-ki>*{margin:0!important}#side .ux-sec:has(.ux-sb>*) .ux-chev{margin-left:0}
/* celular: los botones flotantes y los avisos no tapan la barra de abajo ni el menú abierto */
@media(max-width:900px){body:has(#vb-tab:not([hidden])) .f2-q{right:68px;bottom:calc(81px + env(safe-area-inset-bottom));z-index:24}body:has(#vb-tab:not([hidden])) #toast{bottom:calc(84px + env(safe-area-inset-bottom))}body:has(#vb-tab:not([hidden])):has(.f2-q) #toast{bottom:calc(144px + env(safe-area-inset-bottom))}body:has(#vb-ov:not([hidden])) :is(.f2-q,#tr-fab){display:none!important}}
/* aire al final: los botones flotantes nunca tapan el último renglón */
#view[data-s=movpagos]{padding-bottom:9rem!important}@media(max-width:900px){body:has(#vb-tab:not([hidden])) #view:not([data-s=vender]){padding-bottom:calc(150px + env(safe-area-inset-bottom))!important}}
/* los dibujos negros (personas, anteojos) se aclaran donde el fondo es oscuro */
#vb-tab img.fe[alt^="👥"],html[data-theme=dark] img.fe[alt^="👥"],html[data-theme=dark] img.fe[alt^="👤"],html[data-theme=dark] img.fe[alt^="👓"],html[data-theme=dark] img.fe[alt^="🕶"]{filter:invert(1) hue-rotate(180deg) brightness(1.15)}
.vbk-btn .ux-bi{display:inline-flex}.vbk-btn img.fe,#panel #top .hc-ic img.fe{width:20px!important;height:20px!important}
@media print{#act-b,#rs-mas{display:none!important}}`;document.head.appendChild(s);
})();
