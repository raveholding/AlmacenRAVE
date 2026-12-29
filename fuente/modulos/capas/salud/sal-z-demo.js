/* ===== sal-z · Capa SALUD Y ESTÉTICA · integración con la demo de la fuente única (V27.81) =====
   1) Datos de ejemplo: sobre la base de la demo (perfil kini + RAVE_DEMO) se arma el local de turnos (barberBase/barberExtras:
      2 sucursales con su caja, profesionales, servicios con duración, productos, clientes, turnos e historial).
   2) Pantallas de turnos dentro del molde de la demo (VB_CAPA_PANTALLAS) y en la sección «Agenda y turnos» de la barra lateral.
   3) Los servicios no tienen stock: Vender no los descuenta.
   4) Ingreso: profesional y recepción se eligen con un toque.
   5) Acento del rubro (rojo de la barbería, o el de peluquería, spa, uñas, tatuajes): el naranja #FF841A del tema oscuro
      del núcleo no lo pisa. Sin push (no es rubro gastronómico). */
(function(){
if(typeof isSaludBuild!=='function'||!isSaludBuild())return;
const SEC='Agenda y turnos';
const BCS=['bchoy','bcagenda','bcficha','bcdia','bccrm','bcins','bcgift','bcbarb','bcrank','bcmis','bcstock','bcmkt'];
window.VB_CAPA_PANTALLAS=(window.VB_CAPA_PANTALLAS||[]).concat(BCS.concat(['crm','personal','tareas','rrhh','portal','vales','fidplus','monedero','canales']));

/* ---------- 1 · datos de ejemplo ---------- */
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{barberBase(d);
  /* el ingreso con un toque del núcleo usa ADMIN · 1234 */const ad=(d.users||[]).find(u=>u.role==='admin');if(ad)ad.pin='1234';
  if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];d.menu=Object.assign({},d.menu,{clubOn:true});
 }catch(e){console.warn('saludBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{barberExtras();}catch(e){console.warn('saludExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;save();};}

/* ---------- 2 · barra lateral: todo lo de turnos en «Agenda y turnos» ---------- */
try{if(typeof UX_SEC_ORDER==='object'){const i=UX_SEC_ORDER.indexOf('Barbería');if(i>=0)UX_SEC_ORDER.splice(i,1);if(!UX_SEC_ORDER.includes(SEC))UX_SEC_ORDER.splice(1,0,SEC);}
 if(typeof QS_SEC==='object'&&!QS_SEC.includes(SEC))QS_SEC.splice(1,0,SEC);
 BCS.forEach(k=>{if(typeof UX_SEC_OF==='object')UX_SEC_OF[k]=SEC;if(typeof QS_OF==='object')QS_OF[k]=k==='bcstock'||k==='bcins'?'Productos y stock':k==='bcmkt'||k==='bccrm'||k==='bcgift'?'Clientes':k==='bcbarb'||k==='bcrank'||k==='bcmis'?'Equipo':SEC;});
 if(typeof NAV==='object')NAV.forEach(x=>{if(BCS.includes(x[0]))x[1]=SEC;});
 if(typeof QS_EMO==='object')Object.assign(QS_EMO,{bchoy:'💈',bcagenda:'📅',bcficha:'📋',bcdia:'🗓️',bccrm:'⭐',bcins:'🧴',bcgift:'🎁',bcbarb:'💇',bcrank:'🏆',bcmis:'📈',bcstock:'📦',bcmkt:'📣'});
 window.uxSecHook=null;}catch(e){}

/* ---------- 3 · los servicios no tienen stock ---------- */
if(typeof commitSale==='function'){const o=commitSale;commitSale=function(method,arca,channel,lines){const L=lines||(typeof pos==='object'?pos.lines:[])||[];
  const keep=[];try{L.forEach(l=>{const p=prod(l.pid);if(p&&p.svc)keep.push([p,p.stock]);});}catch(e){}
  const r=o.apply(this,arguments);try{keep.forEach(([p,s])=>{p.stock=s;});if(keep.length)save();}catch(e){}return r;};}

/* ---------- 4 · ingreso con un toque ---------- */
if(typeof showLogin==='function'){const o=showLogin;showLogin=function(){const r=o.apply(this,arguments);try{const L=document.getElementById('login'),qs=L&&L.querySelector('.lg-qs');if(!qs)return r;
  [['supervisor','Encargado: su sucursal, caja y equipo'],['barbero','Su agenda, Vender y Mis números'],['mostrador','Hoy en el local, agenda y caja']].forEach(([rol,sub])=>{const u=(S.users||[]).find(x=>x.role===rol);if(!u||qs.querySelector('[data-lgu="'+u.id+'"]'))return;
   const b=document.createElement('button');b.type='button';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';b.innerHTML='<span>'+esc(u.name)+'</span><small>'+sub+'</small>';
   b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();});qs.appendChild(b);});}catch(e){}return r;};}

/* celular: tarjetas del Resumen y acciones de cada pantalla dentro de la pantalla */
{const st=document.createElement('style');st.id='sal-cel';st.textContent='#view .btn>svg{width:18px;height:18px;flex:none}#pos-mbar button{background:var(--sal-acc)!important;color:#fff!important}#view .warnbox{flex-wrap:wrap}@media (max-width:600px){#view .ux-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}#view .ux-chip{min-width:0}#view .ux-chip *{overflow-wrap:anywhere;min-width:0}#view .bc-gridw{max-width:100%}#view .bc-chairs{grid-template-columns:minmax(0,1fr)}#view .bc-bar{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}}';(document.head||document.documentElement).appendChild(st);}

/* ---------- 5 · acento del rubro ----------
   El acento sale del rubro elegido (sal-b pinta --gold en <html>); por defecto, el rojo de la barbería. Los naranjas fijos del núcleo
   pasan a var(--sal-acc) en las hojas de estilo y en los estilos en línea, así siguen al rubro sin recompilar. */
const DEF='#d3263a';
const acc=()=>{const v=(document.documentElement.style.getPropertyValue('--gold')||'').trim();return /^#[0-9a-f]{6}$/i.test(v)?v:DEF;};
const GV=[/#ff841a/gi,/#ff8a1f/gi,/#e86f05/gi,/#e36a00/gi,/#ea580c/gi,/#f27a12/gi,/#ff9a4[25]/gi,/#ff9f4d/gi,/#ff7a1a/gi,/#ff9433/gi,/#b8430a/gi,/rgba?\(\s*255\s*,\s*132\s*,\s*26\s*(,\s*[\d.]+\s*)?\)/gi];
const tinte=(t,v)=>{let x=String(t||'');GV.forEach(p=>{x=x.replace(p,v);});return x;};
const ACSS=`html,html[data-theme],html.vbf,html.vbf[data-theme]{--gold:var(--sal-acc)!important;--gold2:var(--sal-acc)!important;--gold-ink:var(--sal-acc)!important;--lg-ac:var(--sal-acc)!important;--lg-ac2:var(--sal-acc)!important}
.btn.gold,.fk.gold,.fk.gold small,html[data-theme=dark] .btn.gold,html[data-theme=dark] .fk.gold,html[data-theme=dark] .fk.gold small,#side a.on,#side a.on *,.ux-pos-btn,.ux-pos-btn *,.vb2-rib .vb2-go{color:#fff!important}`;
function hojas(doc){try{doc.querySelectorAll('style').forEach(st=>{if(st.id==='sal-acento')return;const t=st.textContent;if(!t||st.__sa===t)return;const n=tinte(t,'var(--sal-acc)');if(n!==t)st.textContent=n;st.__sa=st.textContent;});
 let g=doc.getElementById('sal-acento');if(!g){g=doc.createElement('style');g.id='sal-acento';g.textContent=ACSS;(doc.head||doc.documentElement).appendChild(g);}else if(g.nextElementSibling)(doc.head||doc.documentElement).appendChild(g);
 const v=doc===document?acc():(document.documentElement.style.getPropertyValue('--sal-acc')||DEF);if(doc.documentElement.style.getPropertyValue('--sal-acc')!==v)doc.documentElement.style.setProperty('--sal-acc',v);}catch(e){}}
function enLinea(doc){try{const a=acc();doc.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{const st=e.getAttribute('style');if(st&&e!==doc.documentElement){const n=tinte(st,'var(--sal-acc)');if(n!==st)e.setAttribute('style',n);}
 ['fill','stroke','stop-color'].forEach(k=>{const v=e.getAttribute(k);if(v){const n=tinte(v,a);if(n!==v)e.setAttribute(k,n);}});});}catch(e){}}
/* el acento propio del rubro se lee del --gold en línea que pone sal-b; se guarda antes de que la hoja !important lo tape */
let tT=0;const pasar=()=>{hojas(document);clearTimeout(tT);tT=setTimeout(()=>{hojas(document);enLinea(document);const f=document.getElementById('pubframe');try{if(f&&f.contentDocument){hojas(f.contentDocument);enLinea(f.contentDocument);}}catch(e){}},60);};
hojas(document);
const mo=new MutationObserver(pasar);const arr=()=>{mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme','class','style']});pasar();};
if(document.body)arr();else document.addEventListener('DOMContentLoaded',arr);
setInterval(()=>{const f=document.getElementById('pubframe');try{const d=f&&f.contentDocument;if(d&&d.body&&!d.__saMo){d.__saMo=new MutationObserver(pasar);d.__saMo.observe(d.documentElement,{childList:true,subtree:true});pasar();}}catch(e){}},700);

/* ---------- 6 · V27.85 · elegir el rubro al abrir (como medicina y taller) ----------
   Sin ?rubro= en la URL ni elección guardada, se pregunta el tipo de local. Medicina tiene su propio selector. */
{const IT=[['barberia','💈','Barbería','Cortes, fade, barba y perfilado con turnos por barbero'],['peluqueria','💇','Peluquería y estilismo','Corte, color y peinados con fichas colorimétricas'],
  ['estetica','🌸','Spa y estética','Faciales, masajes y depilación con anamnesis y paquetes'],['unas','💅','Uñas y pestañas','Semipermanente, esculpidas y lifting con señas'],
  ['tatuajes','🖋️','Tatuajes y piercing','Sesiones, señas, consentimiento firmado y fichas del cliente']];
 const Bd=window.RAVE_BUILD||{};const K=(Bd.db||location.pathname)+'|vb2.salv';
 const get=()=>{try{return window.bcRubGuardado?window.bcRubGuardado():(sessionStorage.getItem(K)||'');}catch(e){return '';}};
 const listo=()=>typeof S!=='undefined'&&S&&S.bc&&S.bc.turnos&&S.cfg;
 function aplicar(v){if(window.bcRubElegir)window.bcRubElegir(v);const run=()=>{const box=document.createElement('div');box.hidden=true;box.innerHTML='<select class="bcr-sel"><option value="'+v+'" selected>'+v+'</option></select>';
   document.body.appendChild(box);try{box.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}box.remove();};
  if(listo())run();else{let n=0;const t=setInterval(()=>{if(listo()||++n>60){clearInterval(t);if(listo())run();}},250);}}
 function cerrar(){const o=document.getElementById('vbr-ov');if(o)o.remove();document.documentElement.classList.remove('vbr-open');}
 function abrir(puede){if(document.getElementById('vbr-ov'))return;const cur=get();
  const o=document.createElement('div');o.id='vbr-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vbr-t');
  o.innerHTML=`<div class="vbr-box"><p class="vbr-k">Demo de Vincular Business · Salud y estética</p><h2 id="vbr-t">¿Qué tipo de local tenés?</h2><p class="vbr-s">Elegí tu rubro y la demo se arma con su web de turnos, sus servicios, su equipo y sus fichas. Lo podés cambiar cuando quieras.</p>
   <div class="vbr-grid">${IT.map(([k,ic,t,d])=>`<button type="button" class="vbr-it${k===cur?' on':''}" data-k="${k}"><span class="vbr-ic" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span>${k===cur?'<em>actual</em>':''}</button>`).join('')}</div>
   ${puede?'<div class="vbr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':''}</div>`;
  o.addEventListener('click',e=>{const b=e.target.closest('.vbr-it');if(b){const it=IT.find(x=>x[0]===b.dataset.k);aplicar(b.dataset.k);cerrar();if(typeof toast==='function')toast('Listo: demo de '+it[2].toLowerCase());return;}if(e.target.closest('[data-x]'))cerrar();});
  o.addEventListener('keydown',e=>{if(e.key==='Escape'&&puede)cerrar();});
  document.body.appendChild(o);document.documentElement.classList.add('vbr-open');setTimeout(()=>{const f=o.querySelector('.vbr-it.on')||o.querySelector('.vbr-it');if(f)f.focus();},50);}
 const CSS=`#vbr-ov{position:fixed;inset:0;z-index:200;background:rgba(5,5,7,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbr-box{width:min(920px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:28px;padding:2rem 2rem 1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbr-k{margin:0 0 .4rem;color:#e4e4e7;font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase}
#vbr-t{margin:0;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;font-family:inherit;color:#fff}.vbr-s{color:#A1A1AA;margin:.4rem 0 1.3rem}
.vbr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.7rem}
.vbr-it{position:relative;font:inherit;text-align:left;display:grid;gap:.25rem;padding:1.1rem 1.15rem;border-radius:18px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer;transition:border-color .15s,transform .15s}
.vbr-it:hover,.vbr-it:focus-visible{border-color:#a1a1aa;transform:translateY(-1px);outline:none}.vbr-it.on{border-color:#e4e4e7}
.vbr-it b{font-size:1.08rem}.vbr-it span{color:#A1A1AA;font-size:.88rem;line-height:1.4}.vbr-it .vbr-ic{font-size:1.9rem;color:inherit;line-height:1;margin-bottom:.2rem}
.vbr-it em{position:absolute;top:.8rem;right:.9rem;font-style:normal;font-size:.72rem;font-weight:700;color:#111;background:#e4e4e7;border-radius:999px;padding:.15rem .55rem}
.vbr-pie{display:flex;justify-content:flex-end;margin-top:1.1rem}html.vbr-open #vbg-ov{display:none!important}
@media (max-width:600px){.vbr-box{padding:1.3rem 1.1rem;border-radius:22px}#vbr-t{font-size:1.45rem}.vbr-grid{grid-template-columns:1fr}.vbr-it{grid-template-columns:auto 1fr;column-gap:.8rem;padding:.85rem .95rem}.vbr-it .vbr-ic{grid-row:span 2;font-size:1.6rem;margin:0}.vbr-it em{top:.55rem;right:.6rem}}`;
 const iniciar=()=>{if(window.VB_MED||isBacanoBuild())return;
  if(!document.getElementById('sal-vbr-css')){const st=document.createElement('style');st.id='sal-vbr-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);}
  window.vbRubroElegir=()=>abrir(true);if(typeof A==='object')A.vbRubro=()=>abrir(true);
  setInterval(()=>{const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbr-btn';b.textContent='✂ Cambiar rubro';b.onclick=()=>abrir(true);box.appendChild(b);}},1200);
  setTimeout(()=>{if(/^#panel/.test(location.hash||''))return;/* V29.28: desde la web se entra por #acceso y también se pregunta, como en Mostrador y Gimnasio */if(!get()&&!document.getElementById('vbr-ov'))abrir(false);},300);};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else setTimeout(iniciar,0);}
/* ---------- Vender sin foto: el ícono del rubro en los servicios y la inicial en los productos ---------- */
{const COL=['#fde8d7','#e3f0fb','#e6f5e9','#fbe7ef','#efe9fb','#fff4d6','#e0f4f4','#f6ece2'];
 const pinta=()=>document.querySelectorAll('#pos-top .pt-ni').forEach(el=>{const b=el.closest('[data-id]');if(!b||el.dataset.bci===b.dataset.id)return;el.dataset.bci=b.dataset.id;el.dataset.vbx='1';const n=((b.querySelector('b')||{}).textContent||'').trim();
  let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))>>>0;el.style.cssText='background:'+COL[h%COL.length]+';color:#5a4a3a;font-weight:700';el.textContent=String(b.dataset.id).startsWith('sv-')?(()=>{try{const k=BCR.RP().ico;return !k||k==='✂'?'✂️':k;}catch(e){return '✂️';}})():(n.charAt(0).toUpperCase()||'·');});
 let q=0;new MutationObserver(()=>{if(q||curScreen!=='vender')return;q=1;requestAnimationFrame(()=>{q=0;pinta();});}).observe(document.body,{childList:true,subtree:true});}
})();
