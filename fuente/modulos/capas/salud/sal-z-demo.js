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
window.VB_CAPA_PANTALLAS=BCS.concat(['crm','personal','tareas','rrhh','portal','vales','fidplus','monedero','canales']);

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
 BCS.forEach(k=>{if(typeof UX_SEC_OF==='object')UX_SEC_OF[k]=SEC;if(typeof QS_OF==='object')QS_OF[k]=k==='bcstock'||k==='bcins'?'Productos y stock':k==='bcmkt'||k==='bccrm'||k==='bcgift'?'Clientes y fidelidad':k==='bcbarb'||k==='bcrank'||k==='bcmis'?'Equipo':SEC;});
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
{const st=document.createElement('style');st.id='sal-cel';st.textContent='@media (max-width:600px){#view .ux-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}#view .ux-chip{min-width:0}#view .ux-chip *{overflow-wrap:anywhere;min-width:0}#view .ux-actw{flex-wrap:wrap;max-width:100%;row-gap:.4rem}#view .ux-actw>*{max-width:100%}#view .bc-gridw{max-width:100%}#view .bc-chairs{grid-template-columns:minmax(0,1fr)}#view .bc-bar{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}}';(document.head||document.documentElement).appendChild(st);}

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
})();
