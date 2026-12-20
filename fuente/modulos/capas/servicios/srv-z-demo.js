/* ===== srv-z · Capa SERVICIOS · integración con la demo de la fuente única (V27.82) =====
   1) Pantallas en el molde de la demo (VB_CAPA_PANTALLAS) y en la sección «Taller» / «Servicio técnico» de la barra lateral de Almacén RAVE.
   2) Elegir el rubro al abrir: Taller mecánico, Lubricentro, Taller + lubricentro o Gomería / Celulares, Computación, Audio y TV o Multiservicio.
   3) Ingreso con un toque: jefe de taller, recepción y mecánico/técnico (el técnico entra a las órdenes y no ve precios).
   4) Acento del rubro (azul del taller, violeta del servicio técnico): el naranja #FF841A del núcleo no lo pisa. Sin push. */
(function(){if(typeof isSrvBuild!=='function'||!isSrvBuild()||!window.SRV)return;
const X=window.SRV,T=X.T,W=X.W;
const SEC=T?'Taller':'Servicio técnico';
const MIAS=T?['srvot','srvturnos','srvlub','srvbien','srvgar','srvrec','srvcom','srvamb']:['srvot','srvbien','srvgar','srvrec','srvcom'];
window.VB_CAPA_PANTALLAS=MIAS.concat(['crm','personal','tareas','rrhh','portal','vales','fidplus','monedero']);
function secciones(){try{if(typeof UX_SEC_ORDER==='object'&&!UX_SEC_ORDER.includes(SEC))UX_SEC_ORDER.splice(1,0,SEC);if(typeof QS_SEC==='object'&&!QS_SEC.includes(SEC))QS_SEC.splice(1,0,SEC);
 MIAS.forEach(k=>{if(typeof UX_SEC_OF==='object')UX_SEC_OF[k]=SEC;if(typeof QS_OF==='object')QS_OF[k]=k==='srvcom'||k==='srvamb'?'Equipo':k==='srvrec'?'Clientes y fidelidad':SEC;});
 if(typeof NAV==='object'){MIAS.forEach(k=>{if(!NAV.some(x=>x[0]===k))NAV.push([k,SEC]);});NAV.forEach(x=>{if(MIAS.includes(x[0]))x[1]=SEC;});}
 if(typeof QS_EMO==='object')Object.assign(QS_EMO,{srvot:'🔧',srvturnos:'📅',srvlub:'🛢️',srvbien:T?'🚗':'📱',srvgar:'🛡️',srvrec:'📣',srvcom:'🏆',srvamb:'🧯'});
 if(typeof UX_DESC==='object')Object.assign(UX_DESC,{srvot:'Recepción, diagnóstico, presupuesto, aprobación, reparación, control y entrega con cobro.',srvturnos:'Agenda por día y box, y los pedidos de turno de la web.',srvlub:'Cambio de aceite y filtros con kilometraje, próximo service y recordatorios.',srvbien:T?'Vehículos por patente con su historial.':'Equipos por N.º de serie con su historial.',srvgar:'Garantías que se crean solas y reclamos.',srvrec:'Mensajes de WhatsApp listos para mandar.',srvcom:'Mano de obra entregada y comisión por '+W.tec+'.',srvamb:'Mantenimiento de equipos, matafuegos y retiro de aceite usado.'});
 /* el sub-rubro elegido muestra sólo lo suyo */
 if(SCREENS.srvlub){SCREENS.srvlub.show=()=>X.subK()!=='mec';}if(SCREENS.srvturnos){SCREENS.srvturnos.show=()=>true;}
 if(typeof UX_COMPACT_OK==='object')['srvot','srvturnos'].forEach(k=>{if(!UX_COMPACT_OK.includes(k))UX_COMPACT_OK.push(k);});}catch(e){}}
secciones();setTimeout(secciones,0);
/* al entrar: recepción y técnico van directo a las órdenes */
try{const _hs=homeScreen;homeScreen=function(){try{if(user&&(user.role==='tecnico'||user.role==='mostrador'))return 'srvot';}catch(e){}return _hs.apply(this,arguments);};}catch(e){}
if(typeof showPanel==='function'){const o=showPanel;showPanel=function(id){if(user&&user.role==='tecnico'&&!MIAS.concat(['tareas','portal']).includes(id)&&SCREENS.srvot)return o.call(this,'srvot');return o.apply(this,arguments);};}

/* ---------- ingreso con un toque ---------- */
if(typeof showLogin==='function'){const o=showLogin;showLogin=function(){const r=o.apply(this,arguments);try{const L=document.getElementById('login'),qs=L&&L.querySelector('.lg-qs');if(!qs)return r;
  [['supervisor',(T?'Taller':'Laboratorio')+', órdenes, stock y equipo'],['mostrador','Recepción, órdenes, turnos y caja'],['tecnico','Sus órdenes, sin precios']].forEach(([rol,sub])=>{const u=(S.users||[]).find(x=>x.role===rol);if(!u||qs.querySelector('[data-lgu="'+u.id+'"]'))return;
   const b=document.createElement('button');b.type='button';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';b.innerHTML='<span>'+esc(u.name)+'</span><small>'+sub+'</small>';
   b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();});qs.appendChild(b);});}catch(e){}return r;};}

/* ---------- elegir el rubro al abrir ---------- */
const Bd=window.RAVE_BUILD||{};const K=(Bd.db||location.pathname)+'|vb2.srvv';
const get=()=>{try{return localStorage.getItem(K)||'';}catch(e){return '';}},put=v=>{try{localStorage.setItem(K,v);}catch(e){}};
const IT=T?[['mec','🔧','Taller mecánico','Órdenes por patente, presupuestos, turnos por box, repuestos y garantías'],['lub','🛢️','Lubricentro','Cambio de aceite y filtros con km, aceite por litro, combos y próximo service'],
  ['mix','🚗','Taller + lubricentro','Todo junto: mecánica, electricidad, lubricentro y gomería'],['gom','🛞','Gomería','Parches, cubiertas, alineación y balanceo con turnos']]
 :[['cel','📱','Celulares y tablets','Pantallas, baterías y pines de carga con checklist de accesorios'],['pc','💻','Computación','Notebooks, PC e impresoras: diagnóstico, SSD y limpieza'],
  ['audio','🔊','Audio, TV y consolas','Parlantes, Smart TV, consolas y joysticks'],['todo','🛠️','Multiservicio','Todos los equipos juntos']];
const listo=()=>typeof S!=='undefined'&&S&&S.srv&&S.cfg;
function aplicar(v){put(v);const run=()=>{S.cfg.srvSub=v;audit('RUBRO_DEMO',X.SUB[v].t);save();secciones();try{if(typeof pubReload==='function')pubReload();}catch(e){}try{rerender();}catch(e){}};
 if(listo())run();else{let n=0;const t=setInterval(()=>{if(listo()||++n>60){clearInterval(t);if(listo())run();}},250);}}
{let n=0;const t=setInterval(()=>{if(++n>80)return clearInterval(t);if(!listo())return;clearInterval(t);const v=get();if(v&&X.SUB[v]&&S.cfg.srvSub!==v)aplicar(v);},300);}
function cerrar(){const o=document.getElementById('vbr-ov');if(o)o.remove();document.documentElement.classList.remove('vbr-open');}
function abrir(puede){if(document.getElementById('vbr-ov'))return;const cur=get();
 const o=document.createElement('div');o.id='vbr-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vbr-t');
 o.innerHTML=`<div class="vbr-box"><p class="vbr-k">Demo de Vincular Business · ${esc(T?'Talleres':'Servicio técnico')}</p><h2 id="vbr-t">¿Qué tipo de ${T?'taller':'servicio técnico'} tenés?</h2><p class="vbr-s">Elegí tu rubro y la demo se arma con su web, sus servicios y sus pantallas. Lo podés cambiar cuando quieras.</p>
  <div class="vbr-grid">${IT.map(([k,ic,t,d])=>`<button type="button" class="vbr-it${k===cur?' on':''}" data-k="${k}"><span class="vbr-ic" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span>${k===cur?'<em>actual</em>':''}</button>`).join('')}</div>
  ${puede?'<div class="vbr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':''}</div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('.vbr-it');if(b){const it=IT.find(x=>x[0]===b.dataset.k);aplicar(b.dataset.k);cerrar();if(typeof toast==='function')toast('Listo: demo de '+it[2].toLowerCase());return;}if(e.target.closest('[data-x]'))cerrar();});
 o.addEventListener('keydown',e=>{if(e.key==='Escape'&&puede)cerrar();});
 document.body.appendChild(o);document.documentElement.classList.add('vbr-open');setTimeout(()=>{const f=o.querySelector('.vbr-it.on')||o.querySelector('.vbr-it');if(f)f.focus();},50);}
window.vbRubroElegir=()=>abrir(true);if(typeof A==='object')A.vbRubro=()=>abrir(true);
setInterval(()=>{const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbr-btn';b.textContent=(T?'🔧':'🛠️')+' Cambiar rubro';b.onclick=()=>abrir(true);box.appendChild(b);}},1200);
const primera=()=>{if(/^#(acceso|panel)/.test(location.hash||''))return;/* entrando directo al equipo no se pregunta */if(!get()&&!document.getElementById('vbr-ov'))abrir(false);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(primera,300));else setTimeout(primera,300);
/* Configuración: tarjeta «Rubro de la demo» */
{let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config){hecho=true;const o=SCREENS.config.render;SCREENS.config.render=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;
  return h+`<div class="card" id="vbr-card"><h3>Rubro de la demo</h3><p class="sm mut">La demo está armada como <b>${esc(X.SUB[X.subK()].t)}</b>: la web y el menú muestran lo de ese rubro. Las órdenes, la caja y las ventas no se tocan.</p><button class="btn gold" data-act="vbRubro">Cambiar rubro</button></div>`;};}return r;};}

/* ---------- estilos: selector, piezas propias y celular ---------- */
const CSS=`#vbr-ov{position:fixed;inset:0;z-index:200;background:rgba(5,5,7,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbr-box{width:min(920px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:28px;padding:2rem 2rem 1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbr-k{margin:0 0 .4rem;color:var(--srv-acc);font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase;filter:brightness(1.6)}
#vbr-t{margin:0;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;font-family:inherit;color:#fff}.vbr-s{color:#A1A1AA;margin:.4rem 0 1.3rem}
.vbr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.7rem}
.vbr-it{position:relative;font:inherit;text-align:left;display:grid;gap:.25rem;padding:1.1rem 1.15rem;border-radius:18px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer;transition:border-color .15s,transform .15s}
.vbr-it:hover,.vbr-it:focus-visible{border-color:var(--srv-acc);transform:translateY(-1px);outline:none}.vbr-it.on{border-color:var(--srv-acc)}
.vbr-it b{font-size:1.08rem}.vbr-it span{color:#A1A1AA;font-size:.88rem;line-height:1.4}.vbr-it .vbr-ic{font-size:1.9rem;color:inherit;line-height:1;margin-bottom:.2rem}
.vbr-it em{position:absolute;top:.8rem;right:.9rem;font-style:normal;font-size:.72rem;font-weight:700;color:#fff;background:var(--srv-acc);border-radius:999px;padding:.15rem .55rem}
.vbr-pie{display:flex;justify-content:flex-end;margin-top:1.1rem}html.vbr-open #vbg-ov{display:none!important}
.srv-chips{display:flex;gap:.35rem;flex-wrap:wrap;margin:.2rem 0 .7rem}.srv-chk{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.2rem .8rem}
.srv-steps{display:flex;flex-wrap:wrap;gap:.3rem;margin:.6rem 0}.srv-steps span{font-size:.78rem;padding:.25rem .6rem;border-radius:99px;background:rgba(127,127,127,.14);color:var(--mut)}.srv-steps span.ok{background:color-mix(in srgb,#16a34a 16%,transparent);color:#15803d}.srv-steps span.on{background:var(--srv-acc);color:#fff}
.srv-vbar{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;padding:.55rem .8rem;border-radius:12px;margin-bottom:.6rem;background:color-mix(in srgb,var(--srv-acc) 12%,transparent);border:1px solid color-mix(in srgb,var(--srv-acc) 40%,transparent)}
.srv-agenda{display:grid;gap:.35rem;margin-top:.6rem}.srv-ag-h,.srv-ag-r{display:grid;grid-template-columns:54px repeat(3,minmax(0,1fr));gap:.35rem;align-items:stretch}.srv-ag-h b{text-align:center;font-size:.85rem}
.srv-ag-free{border:1px dashed var(--line,#ccc);border-radius:10px;min-height:52px;display:grid;place-items:center;color:var(--mut);font-size:.8rem}
.srv-ag-t{display:flex;flex-direction:column;align-items:flex-start;gap:.05rem;text-align:left;font:inherit;color:inherit;border:1px solid color-mix(in srgb,var(--srv-acc) 45%,transparent);background:color-mix(in srgb,var(--srv-acc) 10%,transparent);border-radius:10px;padding:.35rem .5rem;cursor:pointer;min-height:52px;min-width:0}
.srv-ag-t small{color:var(--mut);font-size:.74rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}.srv-ag-t.conf{border-left:4px solid #16a34a}.srv-ag-t.llego{border-left:4px solid var(--srv-acc)}
@media (max-width:600px){.vbr-box{padding:1.3rem 1.1rem;border-radius:22px}#vbr-t{font-size:1.45rem}.vbr-grid{grid-template-columns:1fr}.vbr-it{grid-template-columns:auto 1fr;column-gap:.8rem;padding:.9rem 1rem}.vbr-it .vbr-ic{grid-row:span 2;align-self:center;margin:0}
 #view .grid.g4,#view .grid.g3{grid-template-columns:repeat(2,minmax(0,1fr))!important}#view .kpi{min-width:0}#view .kpi *{overflow-wrap:anywhere}#view .ux-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}#view .ux-chip{min-width:0}#view .ux-actw{flex-wrap:wrap;max-width:100%;row-gap:.4rem}#view .ux-actw>*{max-width:100%}#ux-secnav .ux-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}#ux-secnav .ux-chip{min-width:0}#ux-secnav .ux-chip *{overflow-wrap:anywhere}
 .srv-ag-h,.srv-ag-r{grid-template-columns:40px repeat(3,minmax(0,1fr))}.srv-ag-t b{font-size:.8rem}.srv-chk{grid-template-columns:1fr}}`;
const st=document.createElement('style');st.id='srv-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);

/* ---------- acento del rubro (mismo método que salud: var(--srv-acc) en lugar de los naranjas del núcleo) ---------- */
const ACC=T?'#2563eb':'#7c3aed';document.documentElement.style.setProperty('--srv-acc',ACC);
const GV=[/#ff841a/gi,/#ff8a1f/gi,/#e86f05/gi,/#e36a00/gi,/#ea580c/gi,/#f27a12/gi,/#ff9a4[25]/gi,/#ff9f4d/gi,/#ff7a1a/gi,/#ff9433/gi,/#b8430a/gi,/rgba?\(\s*255\s*,\s*132\s*,\s*26\s*(,\s*[\d.]+\s*)?\)/gi];
const tinte=(t,v)=>{let x=String(t||'');GV.forEach(p=>{x=x.replace(p,v);});return x;};
const ACSS=`html,html[data-theme],html.vbf,html.vbf[data-theme]{--gold:var(--srv-acc)!important;--gold2:var(--srv-acc)!important;--gold-ink:var(--srv-acc)!important;--lg-ac:var(--srv-acc)!important;--lg-ac2:var(--srv-acc)!important}
.btn.gold,.fk.gold,.fk.gold small,html[data-theme=dark] .btn.gold,html[data-theme=dark] .fk.gold,html[data-theme=dark] .fk.gold small,#side a.on,#side a.on *,.ux-pos-btn,.ux-pos-btn *,.vb2-rib .vb2-go{color:#fff!important}
html[data-theme=dark]{--gold-ink:color-mix(in srgb,var(--srv-acc) 60%,#fff)!important}`;
function hojas(doc){try{doc.querySelectorAll('style').forEach(s=>{if(s.id==='srv-acento')return;const t=s.textContent;if(!t||s.__sa===t)return;const n=tinte(t,'var(--srv-acc)');if(n!==t)s.textContent=n;s.__sa=s.textContent;});
 let g=doc.getElementById('srv-acento');if(!g){g=doc.createElement('style');g.id='srv-acento';g.textContent=ACSS;(doc.head||doc.documentElement).appendChild(g);}else if(g.nextElementSibling)(doc.head||doc.documentElement).appendChild(g);
 if(doc.documentElement.style.getPropertyValue('--srv-acc')!==ACC)doc.documentElement.style.setProperty('--srv-acc',ACC);}catch(e){}}
function enLinea(doc){try{doc.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{const s=e.getAttribute('style');if(s&&e!==doc.documentElement){const n=tinte(s,'var(--srv-acc)');if(n!==s)e.setAttribute('style',n);}
 ['fill','stroke','stop-color'].forEach(k=>{const v=e.getAttribute(k);if(v){const n=tinte(v,ACC);if(n!==v)e.setAttribute(k,n);}});});}catch(e){}}
let tT=0;const pasar=()=>{hojas(document);clearTimeout(tT);tT=setTimeout(()=>{hojas(document);enLinea(document);const f=document.getElementById('pubframe');try{if(f&&f.contentDocument){hojas(f.contentDocument);enLinea(f.contentDocument);}}catch(e){}},60);};
hojas(document);
const mo=new MutationObserver(pasar);const arr=()=>{mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme','class']});pasar();};
if(document.body)arr();else document.addEventListener('DOMContentLoaded',arr);
setInterval(()=>{const f=document.getElementById('pubframe');try{const d=f&&f.contentDocument;if(d&&d.body&&!d.__saMo){d.__saMo=new MutationObserver(pasar);d.__saMo.observe(d.documentElement,{childList:true,subtree:true});pasar();}}catch(e){}},700);
})();
