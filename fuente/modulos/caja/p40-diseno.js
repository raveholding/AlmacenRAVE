/* ===== V27.57 · Diseño profesional en TODAS las pantallas (computadora y celular · sólo Almacén RAVE) =====
   Lo de Inventario llevado al resto del sistema, sin cambiar lo que hace cada pantalla:
   1) Textos de ayuda largos plegados en «ℹ️ Ayuda» también en la computadora (en el celular ya estaban).
   2) Notas técnicas para el instalador (migraciones .sql, Supabase, Edge Functions…) fuera de la vista del dueño:
      plegadas en «🛠 Notas para el instalador» al final de su bloque.
   3) Se sacan las marcas internas «[VERIFICAR …]» que se veían en pantalla.
   4) Estilo parejo: tarjetas, títulos, tablas (encabezado fijo al bajar, fila resaltada al pasar el mouse), avisos y botones.
   5) Barra de arriba en una sola fila: el selector de tema muestra sólo los íconos. */
const VB_TECH=/\.sql\b|SQL Editor|\bSupabase\b|Edge Function|service[_ ]role|\bRPC\b|migraci[oó]n|clave publicable|\bsecret(o)?s?\b de la funci/i;
function vbTopA11y(){try{const m=document.querySelector('#top a[href="#menu"]');if(m){m.setAttribute('aria-label','Ver menú público');m.title='Ver menú público';}const a=document.querySelector('#top #as-open');if(a){a.setAttribute('aria-label','Asistente');a.title='Asistente';}document.querySelectorAll('#top .tag').forEach(t=>{const x=(t.textContent||'').trim();t.classList.toggle('vb-top-q',x==='Operativo'||/^Perif[ée]ricos 0\/0$/.test(x)||x==='');});const o=document.querySelector('#top [data-act=logout]');if(o){o.setAttribute('aria-label','Salir');o.title='Salir';}}catch(e){}}
const VB_SKIP_PRO=new Set(['vender','pos']);
function vbMovable(e){return !e.id&&!e.querySelector('[id],input,select,textarea,button,a.btn,[data-act]')&&!e.closest('table,label,details,.ov,#modal-root,.kpi,.ux-hero,#ux-secnav,#ux-cg-head,.inv-pager,.cj-quick,.es-cam');}
function vbStripVerif(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/\[VERIFICAR/i.test(n.nodeValue)?1:2});const L=[];while(w.nextNode())L.push(w.currentNode);
 L.forEach(n=>{n.nodeValue=n.nodeValue.replace(/\s*\[VERIFICAR[^\]]*\]/gi,'');});}
function vbTechNotes(v){const cand=[...v.querySelectorAll('p, .warnbox, .okbox, div.sm, small')].filter(e=>vbMovable(e)&&VB_TECH.test(e.textContent||'')&&!e.parentElement.closest('.vb-tech'));
 const by=new Map();cand.forEach(e=>{if(cand.some(o=>o!==e&&o.contains(e)))return;const host=e.closest('.card')||v;if(!by.has(host))by.set(host,[]);by.get(host).push(e);});
 by.forEach((L,host)=>{const box=document.createElement('div');box.className='vb-tech';L.forEach(e=>box.appendChild(e));host.appendChild(box);vbFold(box,'tech:'+curScreen,'🛠 Notas para el instalador',false);});}
function vbHelpWide(v){if(cjNarrow())return;const longP=p=>vbMovable(p)&&(p.classList.contains('mut')||p.classList.contains('sm'))&&(p.textContent||'').trim().length>170&&!p.classList.contains('ux-sub');
 const done=new Set();[...v.querySelectorAll('p')].forEach(p=>{if(done.has(p)||!longP(p))return;const grp=[p];let n=p.nextElementSibling;while(n&&n.tagName==='P'&&longP(n)){grp.push(n);n=n.nextElementSibling;}
  grp.forEach(x=>done.add(x));const box=document.createElement('div');p.before(box);grp.forEach(x=>box.appendChild(x));vbFold(box,'ayuda:'+curScreen+':'+done.size,'ℹ️ Ayuda',false);});}
function vbPosTop(){try{const tp=$('#top');if(tp)document.documentElement.style.setProperty('--topH',(tp.offsetHeight||56)+'px');if(curScreen!=='vender')return;const fb=$('#fbar');const fx=e=>e&&/fixed|sticky/.test(getComputedStyle(e).position)?e.offsetHeight:0;document.documentElement.style.setProperty('--pos3-top',(fx(tp)+fx(fb))+'px');}catch(e){}}
let vbRz=0;window.addEventListener('resize',()=>{clearTimeout(vbRz);vbRz=setTimeout(vbPosTop,120);});
function vbPro(){vbTopA11y();vbPosTop();requestAnimationFrame(vbPosTop);if(VB_SKIP_PRO.has(curScreen))return;const v=$('#view');if(!v)return;try{vbStripVerif(v);}catch(e){}try{vbTechNotes(v);}catch(e){}try{vbHelpWide(v);}catch(e){}v.classList.add('vb-pro');}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{vbPro();}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
/* tarjetas y títulos */
.vb-pro .card{border-radius:14px;box-shadow:0 1px 2px rgba(20,14,4,.05),0 6px 18px rgba(20,14,4,.05)}
.vb-pro .card>h3:first-child,.vb-pro .card>.row:first-child>h3{font-size:1.05rem;letter-spacing:.005em}
.vb-pro h1{letter-spacing:-.01em}
/* ayudas y notas plegadas: discretas */
details.vbf[data-k^="ayuda"]>summary,details.vbf[data-k^="tech"]>summary{font-size:13px;font-weight:600;min-height:34px;color:var(--mut);gap:.35rem}
details.vbf[data-k^="ayuda"][open],details.vbf[data-k^="tech"][open]{background:var(--raise,rgba(0,0,0,.02));border-radius:10px;padding:0 .7rem .4rem}
details.vbf[data-k^="ayuda"]>summary::after,details.vbf[data-k^="tech"]>summary::after{margin-left:.2rem}
.vb-tech{margin-top:.4rem}
/* tablas */
.vb-pro .tw{border-radius:12px}
.vb-pro table:not(.vbc) thead th{font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);position:sticky;top:0;z-index:1;background:var(--card,var(--bg,#fff))}
.vb-pro table:not(.vbc) tbody tr:hover>td{background:rgba(201,151,59,.07)}
.vb-pro table td.r,.vb-pro table th.r{font-variant-numeric:tabular-nums}
/* avisos */
.vb-pro .warnbox,.vb-pro .okbox{border-radius:12px}
/* botones: altura cómoda y pareja */
.vb-pro .btn:not(.sm){min-height:40px}
/* barra de arriba en una fila: el tema sólo con íconos */
@media (max-width:1700px) and (min-width:821px){
 #top .th-seg [data-t] span{display:none}#top .th-seg [data-t]{padding:0 .5rem;min-width:36px}
 #top .ux-av .sm{display:none}
 #top .tag.vb-top-q{display:none}
 #top .ux-search .ux-sph{display:none}#top .ux-search{min-width:0}
 #top #as-open,#top [data-act=logout],#top a[href="#menu"]{font-size:0!important;min-width:40px;padding:0 .55rem}
 #top #as-open::before{content:'✨';font-size:17px}#top [data-act=logout]::before{content:'🚪';font-size:17px}#top a[href="#menu"]::before{content:'🌐';font-size:17px}
 #top #as-open img.fe,#top [data-act=logout] img.fe,#top a[href="#menu"] img.fe{display:none}/* V27.76: sin ícono doble */
}
`;document.head.appendChild(st);})();
