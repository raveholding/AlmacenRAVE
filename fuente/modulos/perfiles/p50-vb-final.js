/* ===== V27.64 · Estética final de Vincular Business, planes de la web y funciones que se prenden y apagan (demos VB) =====
   Sólo entra en las demos de Vincular Business (perfil kini con RAVE_DEMO). No toca cálculos, ventas, caja ni datos guardados.
   1) Estética: la del Punto de Venta gratis y Almacén RAVE (negro #0B0B0D, tarjetas #141417, naranja #FF841A), letra sin serifa,
      menú lateral sobrio, barra superior liviana y pantallas con aire. Configuración como el PDV: secciones a la izquierda y
      un panel con filas «título + explicación | control», con interruptores.
   2) Planes iguales a la web: Base · Crecer · Pro · Total (las claves internas siguen siendo esencial/mayorista/total y se suma pro).
      Módulos sólo Pro y Total: Launch pad, Centro inteligente, Portero y seguridad (opcional), Estudio de diseño y Cartelera TV,
      Notificaciones push y Finanzas (con Contabilidad). En Base y Crecer no aparecen en el menú y se ven en «Módulos» bloqueados.
   3) Funciones opcionales (Configuración → Funciones): cada una se prende o apaga y queda en Auditoría. */
(function(){
const D=(typeof window!=='undefined'&&(window.RAVE_DEMO||window.VBF_DEMO))||null;if(!D)return;
const g=window;

/* ---------- 2 · planes ---------- */
try{
 GI_PLANS.esencial={t:'VB Base',d:'Vender, caja y cierres, stock, precios y etiquetas, clientes y Club.'};
 GI_PLANS.mayorista={t:'VB Crecer',d:'Base + venta mayorista, cuenta corriente, personal, Atención al cliente y más módulos.'};
 GI_PLANS.pro={t:'VB Pro',d:'Crecer + Launch pad, Centro inteligente, Estudio de diseño y Cartelera TV, Notificaciones push y Finanzas. Portero y seguridad opcional.'};
 GI_PLANS.total={t:'VB Total',d:'Todo el sistema: además asistente de voz e IA, bots y contabilidad completa, con prioridad en soporte.'};
 if(!GI_PORD.includes('pro'))GI_PORD.splice(GI_PORD.indexOf('total'),0,'pro');
 GI_EXIST.forEach(x=>{if(/^Finanzas|^Contabilidad|^Notificaciones push/.test(x.t))x.plan='pro';});
}catch(e){}
const enPlan=p=>{try{return giInPlan(p);}catch(e){return true;}};
const PRO=[['launch','Launch pad','Todo el sistema a un toque: accesos, favoritos y recientes.','🚀'],
 ['centro','Centro inteligente','Mapa del negocio, alertas y sugerencias en una sola pantalla.','✨'],
 ['estudio','Estudio de diseño','Carteles, promos y etiquetas con tus productos y precios, listos para imprimir o compartir.','🎨'],
 ['cartelera','Cartelera TV','Tus precios y promos en el televisor del local, con «AGOTADO» en vivo.','📺'],
 ['push','Notificaciones push','Avisos al celular de tus clientes: promos, pedidos listos y novedades del Club.','🔔'],
 ['finanzas','Finanzas','Flujo de fondos, a cobrar, a pagar, bancos y resultado del mes.','💰'],
 ['contable','Contabilidad','Asientos, plan de cuentas y reportes para el contador.','📒'],
 ['seguridad','Portero y seguridad','Quién entra y sale, alarmas y avisos al celular del dueño. Opcional: se prende si tu negocio lo necesita.','🛡️']];
const PROK=PRO.map(x=>x[0]);
const porteroOn=()=>!!(S&&S.cfg&&S.cfg.mods&&S.cfg.mods.portero);
const proOk=k=>enPlan('pro')&&(k!=='seguridad'||porteroOn());
/* se guarda el «show» propio de cada pantalla antes de que el molde del rubro (lista de pantallas de la demo) lo envuelva:
   los módulos Pro dependen del plan, no del molde */
const ORIG={};
function gatePro(){if(typeof SCREENS!=='object')return;PROK.forEach(k=>{const s=SCREENS[k];if(!s)return;if(!(k in ORIG))ORIG[k]=s.show||null;const sh=ORIG[k];s.show=()=>proOk(k)&&(!sh||sh());s._vbPro=1;});}
gatePro();

/* ---------- 3 · funciones que se prenden y apagan ---------- */
function fx(){const c=S.cfg.fx||(S.cfg.fx={});return c;}
const fiadoOn=()=>fx().fiado!==false;
g.vbFiadoOn=fiadoOn;
function marcar(){try{const h=document.documentElement;h.classList.add('vbf');h.classList.toggle('vbf-nofiado',!!(S&&S.cfg&&!fiadoOn()));
  h.classList.toggle('vbf-base',!enPlan('mayorista'));h.classList.toggle('vbf-noia',!enPlan('total'));}catch(e){}}
const FX=[
 /* [clave, título, explicación, leer(), escribir(v)] */
 ['paydetail','Detalle de los cobros digitales','Al cobrar con tarjeta, transferencia o QR se pide el número de operación o cupón para controlar la caja.',
  ()=>typeof pdCfg==='function'&&pdCfg().on,v=>{const p=S.cfg.pay||(S.cfg.pay={});const d=p.detail||(p.detail={});d.on=!!v;if(v&&!d.since)d.since=now();}],
 ['payadj','Recargos y descuentos por medio de pago','Por ejemplo: 10 % de recargo con crédito o 5 % de descuento en efectivo. Las reglas se ajustan en «Ventas y cobros».',
  ()=>!!(S.payadj&&S.payadj.on),v=>{S.payadj=Object.assign({rules:{}},S.payadj||{},{on:!!v});}],
 ['fiado','Fiado y cuenta corriente','Vender a cuenta de un cliente (libreta) y cobrarle después. Apagado, la opción no aparece al cobrar.',
  ()=>fiadoOn(),v=>{fx().fiado=!!v;}],
 ['pos_hold','Ticket en espera','Pausar una venta, atender a otro cliente y retomarla después.',()=>typeof giOn==='function'&&giOn('pos_hold'),v=>giSetMod('pos_hold',!!v)],
 ['price_hist','Historial de precios','Cada cambio de precio queda registrado y arma la lista de etiquetas para reimprimir.',()=>typeof giOn==='function'&&giOn('price_hist'),v=>giSetMod('price_hist',!!v)],
 ['price_bulk','Actualización masiva de precios','Subir o bajar precios por categoría o proveedor, con vista previa y deshacer.',()=>typeof giOn==='function'&&giOn('price_bulk'),v=>giSetMod('price_bulk',!!v)],
 ['kiosk','Verificador de precios para clientes','Una tablet con lector para que el cliente consulte precios en la góndola.',()=>typeof giOn==='function'&&giOn('kiosk'),v=>giSetMod('kiosk',!!v)],
 ['huella','Lector de huellas digitales','Fichar al personal e identificar clientes con la huella (en esta demo, simulado).',()=>!!(S.cfg.huella&&S.cfg.huella.on),v=>{S.cfg.huella=Object.assign({},S.cfg.huella||{},{on:!!v});}]];
const fxVis=f=>{if(['pos_hold','price_hist','price_bulk','kiosk'].includes(f[0]))return typeof giMod==='function'&&!!giMod(f[0])&&enPlan(giMod(f[0]).plan);
 if(f[0]==='huella')return typeof VBHuella!=='undefined';return true;};
function sw(on,attrs){return`<button type="button" class="vbf-sw${on?' on':''}" role="switch" aria-checked="${on?'true':'false'}" ${attrs}></button>`;}
const fxAll=()=>FX.concat(Array.isArray(g.VBF_FX)?g.VBF_FX:[]);
function fxCard(){if(!user||user.role!=='admin')return'';const L=fxAll().filter(fxVis);
 return`<div class="card" id="vbf-fx"><h3>Funciones del sistema</h3><p class="sm mut">Prendé sólo lo que usás. Apagar una función no borra datos: vuelven al prenderla. Cada cambio queda en Auditoría.</p>
 <div class="vbf-rows">${L.map(f=>{let on=false;try{on=!!f[3]();}catch(e){}return`<div class="vbf-row"><div class="vbf-rt"><b>${esc(f[1])}</b><span>${esc(f[2])}</span></div>${sw(on,`data-act="vbfFx" data-k="${f[0]}" aria-label="${esc(f[1])}"`)}</div>`;}).join('')}</div></div>`;}
A.vbfFx=el=>{if(!user||user.role!=='admin')return toast('Sólo el administrador cambia las funciones',1);const f=fxAll().find(x=>x[0]===el.dataset.k);if(!f)return;
 let on=false;try{on=!!f[3]();}catch(e){}const r=f[4](!on);if(typeof r==='string'&&r)return toast(r,1);
 audit('FUNCION_'+(on?'APAGADA':'PRENDIDA'),f[1]);save();marcar();toast(f[1]+(on?': apagado':': prendido'));rerender();};
/* fiado apagado: no se ofrece al cobrar ni se puede elegir */
if(typeof A.fpay==='function'){const o=A.fpay;A.fpay=function(el){if(el&&el.dataset&&el.dataset.m==='fiado'&&!fiadoOn())return toast('El fiado y la cuenta corriente están apagados (Configuración → Funciones).',1);return o.apply(this,arguments);};}
if(typeof A.cobrar==='function'){const o=A.cobrar;A.cobrar=function(){try{if(!fiadoOn()&&typeof pos==='object'&&pos.method==='fiado')pos.method='efectivo';}catch(e){}return o.apply(this,arguments);};}

/* ---------- Módulos Pro y Total (pantalla Módulos) ---------- */
function proCard(){const p=enPlan('pro');const wa=t=>'https://wa.me/5493874484132?text='+encodeURIComponent('Hola Vincular Business, probé la demo «'+(D.nombre||'Sistema VB')+'» y quiero información sobre: '+t);
 return`<div id="vbf-pro"><div class="row" style="align-items:center;margin-top:1.4rem;padding-top:1.2rem;border-top:1px solid #222225"><h4 class="sp" style="margin:0;font-size:1.05rem">Módulos de los planes Pro y Total</h4><span class="tag ${p?'ok':''}">${p?'incluidos en tu plan':'🔒 desde VB Pro'}</span></div>
 <p class="sm mut">${p?'Están disponibles en este plan. Portero y seguridad es opcional: se prende sólo si tu negocio lo necesita.':'Tu plan es '+esc(GI_PLANS[giPlan()].t)+'. Estos módulos vienen con VB Pro y VB Total. En la demo podés verlos con la vista previa.'}</p>
 <div class="vbf-rows">${PRO.filter(x=>SCREENS[x[0]]).map(([k,t,d,ic])=>{const ok=proOk(k);const opt=k==='seguridad';
  return`<div class="vbf-row${p?'':' lock'}"><span class="vbf-ic" aria-hidden="true">${ic}</span><div class="vbf-rt"><b>${esc(t)}</b><span>${esc(d)}</span></div>${p?(opt?sw(porteroOn(),`data-act="vbfPortero" aria-label="Portero y seguridad"`):'')+(ok?`<button class="btn sm" data-act="nav" data-id="${k}">Abrir</button>`:''):`<a class="btn sm" target="_blank" rel="noopener" href="${wa(t)}">Pedir información</a>`}</div>`;}).join('')}</div>
 ${!p&&!IS_CLIENT?'<div class="row" style="margin-top:.9rem"><button class="btn gold" data-act="vbfVerPro">Ver la demo con el plan Pro</button></div>':''}</div>`;}
/* el texto del modelo de negocio dice el plan del molde: se muestra el plan real */
const planTxt=h=>h.replace(/Plan VB (?:Base|Crecer|Pro|Total)\./g,()=>'Plan '+GI_PLANS[giPlan()].t+'.');
function planCard(){const pl=giPlan();return`<div class="card" id="vbf-plan"><div class="row" style="align-items:center"><h3 class="sp" style="margin:0">Tu plan: ${esc(GI_PLANS[pl].t)}</h3>${IS_CLIENT?'':'<span class="tag">vista previa de la demo</span>'}</div>
 <p class="sm mut" style="margin:.4rem 0 0">${esc(GI_PLANS[pl].d)}</p>${IS_CLIENT?'<p class="sm mut">El plan lo fija Vincular Business según el contrato.</p>':`<div class="vbf-plans" role="group" aria-label="Ver la demo con otro plan">${GI_PORD.map(p=>`<button type="button" class="vbf-pl${p===pl?' on':''}" data-act="vbfPlan" data-p="${p}" aria-pressed="${p===pl}"><b>${esc(GI_PLANS[p].t.replace('VB ',''))}</b></button>`).join('')}</div><p class="sm mut" style="margin:.5rem 0 0">Tocá un plan para ver qué se suma. No cambia tus datos.</p>`}${proCard()}</div>`;}
A.vbfPlan=el=>{if(IS_CLIENT||!user||user.role!=='admin')return toast('Sólo el administrador',1);const p=el.dataset.p;if(!GI_PORD.includes(p))return;S.cfg.plan=p;audit('PLAN_VISTA_PREVIA',GI_PLANS[p].t);save();marcar();toast('Vista previa: '+GI_PLANS[p].t);rerender();};
if(typeof g.vbAddonsHTML==='function'){const o=g.vbAddonsHTML;g.vbAddonsHTML=function(){const h=o.apply(this,arguments);return String(h).replace(/<div class="vb-add-i">(?:(?!<div class="vb-add-i">)[\s\S])*?Portero y seguridad[\s\S]*?Pedir información<\/a><\/div>/,'');};}
A.vbfVerPro=()=>{if(!user||user.role!=='admin')return toast('Sólo el administrador',1);S.cfg.plan='pro';audit('PLAN_VISTA_PREVIA','VB Pro');save();marcar();toast('Vista previa: VB Pro. Lo volvés a cambiar en Módulos.');rerender();};
A.vbfPortero=()=>{if(!user||user.role!=='admin')return toast('Sólo el administrador',1);const c=S.cfg.mods||(S.cfg.mods={});c.portero=c.portero?0:1;audit('MODULO_'+(c.portero?'ACTIVADO':'DESACTIVADO'),'Portero y seguridad');save();toast('Portero y seguridad '+(c.portero?'prendido':'apagado'));rerender();};

/* ---------- Configuración: secciones como el Punto de Venta ---------- */
try{if(typeof UX_CG==='object'&&UX_CG.config){UX_CG.config.splice(0,UX_CG.config.length,
 ['Negocio',/modelo de negocio|tipo de negocio|^comercio|rubros|categor[ií]as|cajas y sucursales|rubro de la demo/i,'Modelo de negocio, datos del comercio, categorías y cajas','M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6'],
 ['Funciones',/funciones del sistema|adicionales/i,'Prendé o apagá lo que usás','M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4'],
 ['Ventas y cobros',/cobro|recargo|fiado|cuenta corriente|mayorista|medio de pago|precio|factura|arca/i,'Medios de pago, recargos, fiado y mayorista','M3 7h18v10H3zM3 11h18M7 15h3'],
 ['Clientes y Club',/nfc|club|fideliz|cliente/i,'Club, tarjetas y app del cliente','M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8'],
 ['Usuario y seguridad',/ingreso|seguridad|recuperaci|huella|permiso/i,'Ingreso, huella y seguridad','M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
 ['Apariencia',/apariencia|tema del panel|ticket|foto/i,'Tema, tamaño de letra y fotos','M12 3a9 9 0 1 0 9 9c0-1.7-1.3-3-3-3h-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2zM7.5 11.5h.01M10.5 7.5h.01M15.5 7.5h.01'],
 ['Asistente e IA',/\bia\b|asistente|telegram|r2ave|centro|lectura de facturas/i,'Asistente, IA y bots','M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z'],
 ['Respaldo y datos',/respaldo|datos de la demo|restaurar|apps para instalar|copias/i,'Copias, datos y apps','M4 7c0-2 16-2 16 0v10c0 2-16 2-16 0zM4 7c0 2 16 2 16 0M4 12c0 2 16 2 16 0']);}}catch(e){}
/* el título de la pantalla queda arriba de todo (como el PDV) y el panel lleva sólo la sección */
if(typeof uxSecBuild==='function'){const o=uxSecBuild;uxSecBuild=function(){const r=o.apply(this,arguments);try{const v=document.getElementById('view');
  if(v&&v.classList.contains('cfg2')){const m=v.querySelector(':scope>#cfg-main');if(m){let hd=v.querySelector(':scope>.vbf-head');if(!hd){hd=document.createElement('div');hd.className='vbf-head';v.insertBefore(hd,v.firstChild);}
   const h=m.querySelector(':scope>h1, :scope>.row:has(>h1)');const d=m.querySelector(':scope>.ux-desc');if(h&&h.parentNode===m)hd.appendChild(h);if(d&&d.parentNode===m)hd.appendChild(d);}}}catch(e){}return r;};}

/* ---------- route: una sola vez, después de los demás ---------- */
let listo=false;const _rt=route;
route=function(){const r=_rt.apply(this,arguments);if(!listo&&typeof SCREENS==='object'){listo=true;
  try{gatePro();
   /* el plan de la demo es el de la web (el molde del modelo de negocio lo había pasado a Crecer) */
   if(S&&S.cfg&&!S.cfg.vbfPlan0){S.cfg.vbfPlan0=1;if(D.plan&&GI_PORD.includes(D.plan)&&S.cfg.plan!==D.plan){S.cfg.plan=D.plan;save();}}
   /* secciones del menú como Almacén RAVE (la demo vieja los pasaba a «Logística e inventario» y «Operación comercial») */
   if(typeof QS_OF==='object'&&typeof UX_SEC_OF==='object'){Object.keys(UX_SEC_OF).forEach(k=>{if(!QS_OF[k])delete UX_SEC_OF[k];});Object.assign(UX_SEC_OF,QS_OF);}
   if(SCREENS.config&&!SCREENS.config._vbf){SCREENS.config._vbf=1;const o=SCREENS.config.render;SCREENS.config.render=function(){let h=o.apply(this,arguments);if(typeof h!=='string')return h;h=planTxt(h);const k='<div class="card vb-add';return h.includes(k)?h.replace(k,fxCard()+k):h+fxCard();};}
   if(SCREENS.modulos&&!SCREENS.modulos._vbf){SCREENS.modulos._vbf=1;const o=SCREENS.modulos.render;SCREENS.modulos.render=function(){let h=o.apply(this,arguments);if(typeof h!=='string')return h;h=planTxt(h);
     h=h.replace(/(<div class="vbm-list">)((?:<div class="vbm-row off-ro">[\s\S]*?<\/span><\/span><\/div>)+)/,(m,a,b)=>'<p class="vbf-fijos"><b>Siempre incluidos:</b> '+[...b.matchAll(/<b>([^<]+)<\/b>/g)].map(x=>x[1]).join(' · ')+'</p>'+a);
     const i=h.indexOf('<div class="card"');return i>0?h.slice(0,i)+planCard()+h.slice(i):h+planCard();};}
  }catch(e){console.warn('vbf',e&&e.message);}
  try{if(typeof rerender==='function'&&curScreen)rerender();}catch(e){}}
 marcar();return r;};
setInterval(marcar,2000);

/* ---------- 1 · estética ---------- */
const C={bg:'#0B0B0D',card:'#141417',card2:'#1B1B1F',or:'#FF841A',line:'#27272A',line2:'#222225',mut:'#A1A1AA',ink:'#FFFFFF'};
const CSS=`
html.vbf{--vbf-panel:#141417;--vbf-line:#27272A;--vbf-line2:#222225;--vbf-hov:#121215;--vbf-on:#18181B;--vbf-onb:#2A2A2E;--vbf-txt:#D4D4D8;--vbf-off:#27272A;--vbf-knob:#A1A1AA}
html.vbf{--gold:#FF841A!important;--gold2:#E86F05!important}
html.vbf[data-theme=light]{--gold-ink:#B8430A}
html.vbf[data-theme=light]{--vbf-panel:#fff;--vbf-line:#E4E4E7;--vbf-line2:#EDEDEF;--vbf-hov:#F4F4F5;--vbf-on:#F4F4F5;--vbf-onb:#E4E4E7;--vbf-txt:#3F3F46;--vbf-off:#E4E4E7;--vbf-knob:#fff}
html.vbf body,html.vbf button,html.vbf input,html.vbf select,html.vbf textarea{font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
html.vbf body *:not(code):not(kbd):not(pre):not(samp):not(.mono):not(svg *){font-family:inherit!important}
html.vbf h1,html.vbf h2,html.vbf h3,html.vbf h4{letter-spacing:-.02em}
html.vbf h1{font-size:1.85rem;font-weight:800;margin:.2rem 0 .35rem}
html.vbf h2{font-weight:750}html.vbf h3{font-weight:700}
html.vbf .ux-desc{font-size:.98rem;color:var(--mut);margin:0 0 1.2rem;max-width:70ch}
/* menú lateral sobrio */
html.vbf #side{padding:.4rem .7rem 1rem}
html.vbf #side .brand{padding:.9rem .5rem 1rem}
html.vbf #side .brand span{font-weight:800;font-size:1.05rem}
html.vbf #side a[data-act=nav]:not(.ux-pos-btn){border-radius:12px;padding:.55rem .75rem;margin:1px 0;font-weight:550;font-size:.95rem;color:#D4D4D8;border:1px solid transparent;line-height:1.25}
html.vbf #side a[data-act=nav]:not(.ux-pos-btn):hover{background:#141417;color:#fff}
html.vbf #side a[data-act=nav].on:not(.ux-pos-btn){background:#18181B!important;border-color:#2A2A2E!important;color:#fff!important;font-weight:700;box-shadow:inset 3px 0 0 ${C.or}!important}
html.vbf #side .ux-sec{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#71717A;padding:1.1rem .75rem .35rem;background:none}
html.vbf #side .ux-pos-btn{border-radius:14px;box-shadow:0 8px 22px rgba(255,132,26,.18)!important;margin:.2rem 0 .7rem}
/* barra superior liviana */
html.vbf #top{gap:.5rem;min-height:60px;z-index:20}html.vbf #ux-secnav{top:var(--topH,60px)}
html.vbf #top #cloudtag:empty{display:none}
html.vbf #top .th-seg span{display:none}
html.vbf #top .th-seg button{padding:.42rem .55rem}
html.vbf #top .demo-b{border-radius:999px;font-size:.68rem;letter-spacing:.04em}
@media (max-width:1500px){html.vbf #top .tag.ok,html.vbf #top #devtag{display:none}}
@media (max-width:1180px){html.vbf #top .ux-av .sm{display:none}}
/* tarjetas y botones con más aire */
html.vbf #view{padding-top:1.4rem}
html.vbf .card{border-radius:20px;padding:1.25rem 1.35rem}
html.vbf .btn{border-radius:12px;font-weight:650}
html.vbf .tag{border-radius:999px;font-weight:650}
/* interruptor */
.vbf-sw{flex:none;position:relative;width:46px;height:26px;border-radius:999px;border:1px solid var(--vbf-line);background:var(--vbf-off);cursor:pointer;padding:0;transition:background .15s}
.vbf-sw::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--vbf-knob);transition:left .15s,background .15s}
.vbf-sw.on{background:${C.or};border-color:${C.or}}.vbf-sw.on::after{left:23px;background:#fff}
.vbf-sw:focus-visible{outline:2px solid ${C.or};outline-offset:2px}
.vbf-rows{display:grid;margin-top:.6rem}
.vbf-row{display:flex;align-items:center;gap:1rem;padding:1rem 0;border-top:1px solid var(--vbf-line2)}
.vbf-row:first-child{border-top:0}
.vbf-row.lock{opacity:.75}
.vbf-rt{flex:1;min-width:0;display:grid;gap:.15rem}.vbf-rt b{font-size:1rem}.vbf-rt span{color:var(--mut);font-size:.9rem;line-height:1.4}
.vbf-ic{font-size:1.4rem;width:2rem;text-align:center;flex:none}
/* casillas como interruptores (Configuración y tarjetas de pantalla) */
html.vbf #view .card label.chk:has(>input[type=checkbox]),html.vbf .ov label.chk:has(>input[type=checkbox]){display:flex;flex-direction:row-reverse;justify-content:space-between;align-items:center;gap:1rem;padding:.75rem 0;font-weight:550}
html.vbf #view .card label.chk>input[type=checkbox],html.vbf .ov label.chk>input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:46px;height:26px;border-radius:999px;background:var(--vbf-off);border:1px solid var(--vbf-line);cursor:pointer;margin:0;transition:background .15s}
html.vbf #view .card label.chk>input[type=checkbox]::after,html.vbf .ov label.chk>input[type=checkbox]::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--vbf-knob);transition:left .15s}
html.vbf #view .card label.chk>input[type=checkbox]:checked,html.vbf .ov label.chk>input[type=checkbox]:checked{background:${C.or};border-color:${C.or}}
html.vbf #view .card label.chk>input[type=checkbox]:checked::after,html.vbf .ov label.chk>input[type=checkbox]:checked::after{left:23px;background:#fff}
html.vbf #view .card label.chk>input[type=checkbox]:disabled{opacity:.5}
/* Configuración: título arriba, secciones a la izquierda y un panel */
html.vbf #view.cfg2{display:grid!important;grid-template-columns:250px minmax(0,1fr);grid-template-areas:"hd hd" "nav main";column-gap:2rem;align-items:start}
html.vbf #view.cfg2>.vbf-head{grid-area:hd}
html.vbf #view.cfg2>#ux-secnav{grid-area:nav;position:sticky;top:76px;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0}
html.vbf #view.cfg2>#cfg-main{grid-area:main;background:var(--vbf-panel);border:1px solid var(--vbf-line);border-radius:28px;padding:2rem 2.25rem;min-width:0}
html.vbf #view.cfg2 #ux-secnav .ux-secq{margin-bottom:.6rem}
html.vbf #view.cfg2 #ux-secnav .ux-secq input{border-radius:12px;background:transparent}
html.vbf #view.cfg2 #ux-secnav #ux-sec-res{display:none}
html.vbf #view.cfg2 #ux-secnav .ux-chips{display:grid!important;gap:.2rem;grid-template-columns:1fr!important;overflow:visible!important}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg{display:flex;align-items:center;gap:.75rem;width:100%;text-align:left;background:transparent!important;border:1px solid transparent!important;border-radius:14px;padding:.75rem .9rem;color:var(--vbf-txt)!important;font-weight:600;box-shadow:none!important;min-height:0}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg:hover{background:var(--vbf-hov)!important;color:var(--ink)!important}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg.on{background:var(--vbf-on)!important;border-color:var(--vbf-onb)!important;color:var(--ink)!important}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg svg{color:var(--vbf-knob);flex:none}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg.on svg{color:${C.or}}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg .cg-t small,html.vbf #view.cfg2 #ux-secnav .ux-chip.cg .cg-n{display:none}
html.vbf #view.cfg2 #ux-secnav .ux-chip.cg .cg-t b{font-weight:inherit;font-size:1rem}
html.vbf #view.cfg2 #ux-secnav .ux-chip:not(.cg){display:none}
html.vbf #cfg-main>#ux-cg-head h2{font-size:1.45rem;margin:0 0 .3rem;display:flex;gap:.6rem;align-items:center}
html.vbf #cfg-main>#ux-cg-head h2 svg{display:none}
html.vbf #cfg-main>#ux-cg-head p{font-size:.98rem;margin:0 0 .6rem}
html.vbf #cfg-main .grid.g2{display:block!important}
html.vbf #cfg-main .card{background:transparent!important;border:0!important;border-top:1px solid var(--vbf-line2)!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:1.4rem 0!important}
html.vbf #cfg-main>#ux-cg-head+.card,html.vbf #cfg-main>#ux-cg-head+.grid>.card:first-child{border-top:0!important}
html.vbf #cfg-main .card>h3,html.vbf #cfg-main .card .row>h3{font-size:1.12rem;margin:0 0 .35rem}
html.vbf #cfg-main .card{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,340px);column-gap:1.5rem;align-items:center}
html.vbf #cfg-main .card>*{grid-column:1/-1}
html.vbf #cfg-main .card>label[for]{grid-column:1;margin:0;padding:.9rem 0;font-weight:650;color:var(--ink);border-top:1px solid var(--vbf-line2);font-size:.98rem}
html.vbf #cfg-main .card>label[for]+input,html.vbf #cfg-main .card>label[for]+select,html.vbf #cfg-main .card>label[for]+textarea{grid-column:2;margin:0;align-self:center}
html.vbf #cfg-main .card>label.chk{grid-column:1/-1;border-top:1px solid var(--vbf-line2)}
html.vbf #cfg-main .card>.btn.gold,html.vbf #cfg-main .card>button.btn.gold{justify-self:end;grid-column:1/-1;margin-top:1rem!important}
html.vbf #cfg-main input:not([type=checkbox]):not([type=radio]):not([type=range]),html.vbf #cfg-main select{min-height:46px;border-radius:14px}
html.vbf #cfg-main #vbf-fx,html.vbf #cfg-main #vbf-fx>*{display:block}
@media (max-width:900px){
 html.vbf #view.cfg2{display:block!important}
 html.vbf #view.cfg2>#ux-secnav{position:static;margin:0 0 .8rem}
 html.vbf #view.cfg2 #ux-secnav .ux-chips{display:flex!important;overflow-x:auto!important;gap:.4rem;padding-bottom:.3rem;scrollbar-width:none}
 html.vbf #view.cfg2 #ux-secnav .ux-chip.cg{width:auto;flex:none;padding:.55rem .85rem;border-color:var(--vbf-off)!important}
 html.vbf #view.cfg2>#cfg-main{padding:1.2rem 1.1rem;border-radius:22px}
 html.vbf #cfg-main .card{display:block}
 html.vbf #cfg-main .card>label[for]{display:block;border-top:0;padding:.8rem 0 .35rem}
 html.vbf h1{font-size:1.5rem}}
/* Módulos */
.vbf-fijos{margin:.6rem 0 0;color:var(--mut);font-size:.92rem}.vbf-fijos b{color:var(--ink)}
.vbf-plans{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin-top:.9rem}
.vbf-pl{font:inherit;padding:.75rem .5rem;border-radius:14px;border:1px solid var(--vbf-line);background:var(--vbf-on);color:var(--ink);cursor:pointer}
.vbf-pl.on{background:${C.or};border-color:${C.or};color:#0B0B0D}
html.vbf .vbm-list{gap:0!important}
html.vbf .vbm-row{flex-direction:row-reverse;border:0!important;border-top:1px solid var(--vbf-line2)!important;border-radius:0!important;background:transparent!important;padding:1rem 0!important}
html.vbf .vbm-row:first-child{border-top:0!important}
html.vbf .vbm-sw{width:46px;height:26px;border:1px solid var(--vbf-line);background:var(--vbf-off)}
html.vbf .vbm-sw::after{top:3px;left:3px;width:18px;height:18px;background:var(--vbf-knob)}
html.vbf .vbm-sw.on{background:${C.or};border-color:${C.or}}html.vbf .vbm-sw.on::after{left:23px;background:#fff}
/* menú lateral claro cuando el tema es claro */
html.vbf[data-theme=light] #side{background:#fff;color:#1c1b19;border-right:1px solid #E7E5E0}
html.vbf[data-theme=light] #side .brand,html.vbf[data-theme=light] #side .brand span{color:#0F1115}
html.vbf[data-theme=light] #side a[data-act=nav]:not(.ux-pos-btn){color:#3F3F46}
html.vbf[data-theme=light] #side a[data-act=nav]:not(.ux-pos-btn):hover{background:#F4F4F5;color:#0F1115}
html.vbf[data-theme=light] #side a[data-act=nav].on:not(.ux-pos-btn){background:#FFF3E6!important;border-color:#FFD2A6!important;color:#0F1115!important}
html.vbf[data-theme=light] #side .ux-sec,html.vbf[data-theme=light] #side .sec{color:#8A8A93}
html.vbf[data-theme=light] #side .sm{color:#6B6B73!important}html.vbf[data-theme=light] #side .sm b{color:#0F1115!important}
html.vbf[data-theme=light] #side .sm a{color:#C85E00!important}
html.vbf[data-theme=light] #side .bp-foot{border-top:1px solid #E7E5E0}
html.vbf[data-theme=light] #side .bp-nm b{color:#0F1115!important}html.vbf[data-theme=light] #side .bp-nm span{color:#6B6B73!important}
html.vbf[data-theme=light] #side .bp-out{color:#52525B!important}
html.vbf[data-theme=light] #side .bp-dev,html.vbf[data-theme=light] #side .bp-dev span{color:#6B6B73!important}html.vbf[data-theme=light] #side .bp-dev b{color:#0F1115!important}
html.vbf[data-theme=light] #side .bp-dev a:not(.wa){color:#C85E00!important}
html.vbf[data-theme=light] #side .vb-rst{color:#52525B!important}
/* asistente de voz e IA: sólo VB Total */
html.vbf-noia #as-open,html.vbf-noia #as-dock{display:none!important}
/* fiado apagado */
html.vbf-nofiado [data-m="fiado"],html.vbf-nofiado option[value="fiado"],html.vbf-nofiado #ck-cfg{display:none!important}
`;
const st=document.createElement('style');st.id='vbf-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
/* tema: las demos abren en CLARO (panel y tienda pública); se puede cambiar con el selector y se respeta después */
try{const k='vbf.tema.v2';if(!localStorage.getItem(k)){localStorage.setItem('rave.theme','light');localStorage.setItem('rave.tema','light');localStorage.setItem(k,'1');if(typeof themeApply==='function')themeApply();}}catch(e){}
marcar();
})();
