/* ===== gas-z · Capa GASTRONÓMICA · integración con la demo de la fuente única (V27.81) =====
   1) Datos de ejemplo: sobre la base de la demo (perfil kini + RAVE_DEMO) se arma el local (pizzaBase/pizzaExtras + rubro de
      gas-b); caja, ventas, Club, clientes y RR. HH. son los del núcleo.
   2) Pantallas del salón dentro del molde de la demo (VB_CAPA_PANTALLAS) + reparto, push y Atención al cliente del núcleo.
   3) Ingreso: Mozo, Cocina y Cadete se eligen con un toque.
   4) Acento del rubro en tema claro y oscuro: el naranja #FF841A del tema oscuro del núcleo no lo pisa (como la capa gimnasio).
   5) ?rubro=<clave> en la raíz salta a la carpeta del rubro (como la demo vieja). */
(function(){
if(typeof isGastroBuild!=='function'||!isGastroBuild())return;
const D=window.RAVE_DEMO||{};
window.VB_CAPA_PANTALLAS=['dpsalon','dpmozo','dpcomandas','dpcocina','dpdelivery','dpferm','dpfichas','dpvoz','reparto','copiloto','push',
 'crm','personal','tareas','rrhh','portal','vales','fidplus','monedero','canales'];

/* ---------- 5 · ?rubro= en la raíz ---------- */
try{const q=new URLSearchParams(location.search).get('rubro');if(q&&GAS_KEYS.includes(q)&&q!==gasRubro()&&window.VB_GR_ROOT==='./'&&!gasSolo()){location.replace((q==='restaurante'?'./':q+'/')+location.hash);return;}}catch(e){}

/* ---------- 1 · datos de ejemplo ---------- */
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{
  pizzaBase(d);
  if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];
  if(!GRX.branches){d.cfg.cashProfile='simple';d.registers=[];}
  d.menu=Object.assign({},d.menu,{clubOn:true});
 }catch(e){console.warn('gastroBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{pizzaExtras();}catch(e){console.warn('gastroExtras',e&&e.message);}};}
/* proveedores y compras: los de la cocina (pizzaBase), no los de la distribuidora */
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;save();};}

/* ---------- 3 · ingreso con un toque para el equipo del salón ---------- */
const SUB={mozo:'Mesas, comandas y cuenta',cocina:'Comandas a preparar',repartidor:'Envíos del día'};
if(typeof showLogin==='function'){const o=showLogin;showLogin=function(){const r=o.apply(this,arguments);try{const L=document.getElementById('login'),qs=L&&L.querySelector('.lg-qs');if(!qs)return r;
  ['mozo','cocina','repartidor'].filter(rol=>rol!=='mozo'||GRX.salon!==false).forEach(rol=>{const u=(S.users||[]).find(x=>x.role===rol);if(!u||qs.querySelector('[data-lgu="'+u.id+'"]'))return;
   const b=document.createElement('button');b.type='button';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';b.innerHTML='<span>'+esc(u.name)+'</span><small>'+SUB[rol]+'</small>';
   b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();});qs.appendChild(b);});}catch(e){}return r;};}

/* celular: las tarjetas del Resumen y de las secciones no se salen de la pantalla (como gimnasio y moda) */
{const st=document.createElement('style');st.id='gas-cel';st.textContent='@media (max-width:600px){#view .ux-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}#view .ux-chip{min-width:0}#view .ux-chip *{overflow-wrap:anywhere;min-width:0}#view .ux-actw{flex-wrap:wrap;max-width:100%;row-gap:.4rem}#view .ux-actw>*{max-width:100%}}';(document.head||document.documentElement).appendChild(st);}
/* ---------- 4 · acento del rubro (no el naranja del tema oscuro del núcleo) ---------- */
const AC=GAS_ACC[gasRubro()]||GAS_ACC.restaurante,a=AC[0],a2=AC[1],a3=AC[2];
const hx=h=>{h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};const [r0,g0,b0]=hx(a),[r1,g1,b1]=hx(a2);
const GV=[[/#ff841a/gi,a],[/#ff8a1f/gi,a],[/#e86f05/gi,a2],[/#e36a00/gi,a2],[/#ea580c/gi,a2],[/#f27a12/gi,a],[/#ff9a4[25]/gi,a3],[/#ff9f4d/gi,a3],[/#ff7a1a/gi,a],[/#ff9433/gi,a3],[/#b8430a/gi,a2],
 [/rgba\(\s*255\s*,\s*132\s*,\s*26\s*,/gi,`rgba(${r0},${g0},${b0},`],[/rgb\(\s*255\s*,\s*132\s*,\s*26\s*\)/gi,`rgb(${r0},${g0},${b0})`],[/rgba\(\s*232\s*,\s*111\s*,\s*5\s*,/gi,`rgba(${r1},${g1},${b1},`]];
const tinte=t=>{let x=String(t||'');GV.forEach(([p,q])=>{x=x.replace(p,q);});return x;};
const ACSS=`html,html[data-theme],html.vbf,html.vbf[data-theme]{--gold:${a}!important;--gold2:${a2}!important;--gold-ink:${a}!important;--lg-ac:${a}!important;--lg-ac2:${a3}!important;--gas-acc:${a};--gas-lt:${a3}}
html[data-theme=light],html.vbf[data-theme=light]{--gold-ink:${a2}!important}`;
function hojas(doc){try{doc.querySelectorAll('style').forEach(st=>{if(st.id==='gas-acento')return;const t=st.textContent;if(!t||st.__ga===t)return;const n=tinte(t);if(n!==t)st.textContent=n;st.__ga=st.textContent;});
 let g=doc.getElementById('gas-acento');if(!g){g=doc.createElement('style');g.id='gas-acento';g.textContent=ACSS;(doc.head||doc.documentElement).appendChild(g);}else if(g.nextElementSibling)(doc.head||doc.documentElement).appendChild(g);}catch(e){}}
function enLinea(doc){try{doc.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{const st=e.getAttribute('style');if(st){const n=tinte(st);if(n!==st)e.setAttribute('style',n);}
 ['fill','stroke','stop-color'].forEach(k=>{const v=e.getAttribute(k);if(v){const n=tinte(v);if(n!==v)e.setAttribute(k,n);}});});}catch(e){}}
let tT=0;const pasar=()=>{hojas(document);clearTimeout(tT);tT=setTimeout(()=>{hojas(document);enLinea(document);const f=document.getElementById('pubframe');try{if(f&&f.contentDocument){hojas(f.contentDocument);enLinea(f.contentDocument);}}catch(e){}},60);};
hojas(document);
const mo=new MutationObserver(pasar);const arr=()=>{mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme','class']});pasar();};
if(document.body)arr();else document.addEventListener('DOMContentLoaded',arr);
setInterval(()=>{const f=document.getElementById('pubframe');try{const d=f&&f.contentDocument;if(d&&d.body&&!d.__gaMo){d.__gaMo=new MutationObserver(pasar);d.__gaMo.observe(d.documentElement,{childList:true,subtree:true});pasar();}}catch(e){}},700);
})();
