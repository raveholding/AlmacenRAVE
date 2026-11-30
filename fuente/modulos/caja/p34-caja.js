/* ===== V27.50 · Caja más corta y rápida (sólo Almacén RAVE) =====
   Antes, en el celular la pantalla de Caja medía más de 3.000 px: la tabla «Caja de cada rubro» apretada y con párrafos
   largos, los botones de ingreso/egreso perdidos abajo y los filtros de ventas siempre abiertos.
   - Botones grandes «+ Ingreso · − Egreso · Arqueo y cierre» justo debajo del estado de la caja.
   - «Caja de cada rubro» y la explicación, plegadas (se ve el total; se abre con un toque).
   - Filtros de «Ventas de esta caja» plegados en «🔎 Filtros» (se abren solos si hay alguno puesto).
   - En celular, números en 2 columnas y las tablas (movimientos, rubros) como tarjetas.
   Ayudas reutilizables para los próximos módulos: vbCards(tabla) y vbFold(elemento, título, abierto). */
function vbCards(tb){if(!tb||tb.classList.contains('vbc'))return;const th=[...tb.querySelectorAll('thead th')].map(t=>t.textContent.replace(/[↕▲▼]/g,'').trim());
 tb.querySelectorAll('tbody tr').forEach(tr=>{const c=[...tr.children];if(c.length===1)return tr.classList.add('vbc-full');c.forEach((td,i)=>{if(th[i])td.setAttribute('data-l',th[i]);if(!th[i]&&i>0&&td.querySelector('button,[data-act]'))td.classList.add('vbc-act');});});
 tb.classList.add('vbc');}
const VB_FOLD={};
function vbFold(el,key,title,open){if(!el||el.closest('details.vbf'))return null;const d=document.createElement('details');d.className='vbf';d.dataset.k=key;
 d.open=VB_FOLD[key]!=null?VB_FOLD[key]:!!open;d.innerHTML='<summary>'+title+'</summary>';el.parentNode.insertBefore(d,el);d.appendChild(el);
 d.addEventListener('toggle',()=>{VB_FOLD[key]=d.open;});return d;}
const cjNarrow=()=>window.innerWidth<=820;
function cjFiltersOn(){try{return !!(CJF.ch||CJF.st||CJF.med||CJF.q||CJF.vend||CJF.h1||CJF.h2);}catch(e){return false;}}
function cjFoldSales(){const f=document.querySelector('#cj-sales .cjflt');if(!f)return;vbFold(f,'cjflt','🔎 Filtros y búsqueda de ventas'+(cjFiltersOn()?' <b class="vbf-dot">activos</b>':''),cjFiltersOn());}
{const _r=cjRefresh;cjRefresh=function(){const r=_r.apply(this,arguments);try{cjFoldSales();vbAutoCards(document.getElementById('cj-sales'));}catch(e){}return r;};}
function cjPost(){const v=$('#view');if(!v)return;const s=typeof openSess==='function'?openSess():null;if(!s)return;
 // 1) acciones rápidas arriba
 const io=[...v.querySelectorAll('.row')].find(r=>r.querySelector('[data-act=mov][data-type=ingreso]'));
 if(io&&!v.querySelector('.cj-quick')){const q=document.createElement('div');q.className='cj-quick';q.setAttribute('role','group');q.setAttribute('aria-label','Acciones de caja');
  q.innerHTML='<button class="btn" data-act="mov" data-type="ingreso">➕ Ingreso</button><button class="btn" data-act="mov" data-type="egreso">➖ Egreso</button><button class="btn gold" data-act="nav" data-id="arqueo">🧮 Arqueo y cierre</button>';
  const top=v.querySelector('.row h1')&&v.querySelector('.row h1').parentElement.querySelector('[data-act=nav][data-id=arqueo]');if(top)top.classList.add('cj-hide-m');
  const hero=v.querySelector('.ux-hero');(hero?hero:v.querySelector('.grid.g4')||io).after(q);io.remove();}
 // 2) caja de cada rubro plegada, con el total en el título
 const rc=[...v.querySelectorAll('.card')].find(c=>{const h=c.querySelector('h3');return h&&/Caja de cada/.test(h.textContent);});
 if(rc){const h=rc.querySelector('h3');let tot='';const tr=[...rc.querySelectorAll('tbody tr')].find(x=>/^Total/i.test((x.children[0]||{}).textContent||''));if(tr&&tr.children[1])tot=' · '+tr.children[1].textContent.trim();
  const box=document.createElement('div');while(h.nextSibling)box.appendChild(h.nextSibling);rc.appendChild(box);
  const ps=[...box.querySelectorAll(':scope > p.sm, :scope > p.sm.mut')];if(ps.length){const ex=document.createElement('div');ps.forEach(p=>ex.appendChild(p));box.appendChild(ex);vbFold(ex,'cjrubx','ℹ️ ¿Cómo se calcula?',false);}
  const t=h.textContent;h.remove();const d=vbFold(box,'cjrub','🧾 '+esc(t)+'<b class="vbf-tot">'+esc(tot)+'</b>',false);if(d)d.classList.add('vbf-h');
  rc.querySelectorAll('table').forEach(vbCards);}
 // 3) movimientos como tarjetas en celular
 v.querySelectorAll('.card').forEach(c=>{const h=c.querySelector('h3');if(h&&/^Movimientos/.test(h.textContent))c.querySelectorAll('table').forEach(vbCards);});
 cjFoldSales();
 v.classList.add('cj2');}
/* V27.52 · en celular, toda tabla que no entra en la pantalla pasa sola a tarjetas (todos los módulos, salvo Vender) */
const VB_NOCARDS=new Set(['vender','pos','arqueo']);
function vbAutoCards(root){if(!cjNarrow()||VB_NOCARDS.has(curScreen))return;const v=root||$('#view');if(!v)return;
 v.querySelectorAll('table:not(.vbc):not(.inv):not(.nocards)').forEach(tb=>{if(tb.closest('.ov,#modal-root,[data-nocards]'))return;const w=tb.closest('.tw')||tb.parentElement;
  const cols=tb.querySelectorAll('thead th').length;if(cols<3)return;if(tb.scrollWidth>(w.clientWidth||v.clientWidth)+4||cols>=5){vbCards(tb);if(w&&w.classList.contains('tw'))w.classList.add('vbc-w');}});}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{vbAutoCards();requestAnimationFrame(()=>{try{vbAutoCards();}catch(e){}});setTimeout(()=>{try{vbAutoCards();}catch(e){}},350);}catch(e){}return r;};}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(curScreen==='caja')cjPost();else{const v=$('#view');if(v)v.classList.remove('cj2');}}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
.cj-quick{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:.5rem;margin:.8rem 0}
.cj-quick .btn{min-height:52px;font-size:15px;font-weight:700;margin:0;justify-content:center}
details.vbf{margin:.2rem 0}
details.vbf>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;font-weight:700;list-style:none}
details.vbf>summary::-webkit-details-marker{display:none}
details.vbf>summary::after{content:'▾';margin-left:auto;opacity:.6;transition:transform .15s}
details.vbf[open]>summary::after{transform:rotate(180deg)}
details.vbf-h>summary{font-size:1.05rem}
.vbf-tot{margin-left:.3rem;font-variant-numeric:tabular-nums}
.vbf-dot{background:var(--gold);color:#1a1408;border-radius:999px;padding:0 .5rem;font-size:.75rem}
@media (max-width:820px){
 .cj2 .grid.g4{grid-template-columns:1fr 1fr!important;gap:.5rem}
 .cj2 .grid.g4>.card.kpi{padding:.7rem .8rem;margin:0}
 .cj2 .grid.g4>.card.kpi b{font-size:1.2rem}
 .cj2 .grid.g4>.card.kpi span{font-size:12px}
 .cj-quick{grid-template-columns:1fr 1fr}
 .cj-hide-m{display:none!important}
 .cj-quick .btn.gold{grid-column:1/-1}
 .cj2 .tw:has(table.vbc){overflow:visible}
 .tw.vbc-w{overflow:visible}
 nav.ux-tabs{max-width:100%;overflow-x:auto;scrollbar-width:none}
 table.vbc,table.vbc tbody{display:block;width:100%}
 table.vbc thead{display:none}
 table.vbc tr{display:flex;flex-wrap:wrap;align-items:center;gap:.1rem .7rem;padding:.5rem .65rem;margin:0 0 .4rem;font-size:13.5px;border:1px solid var(--line);border-radius:10px}
 table.vbc tr.vbc-full{border:0;padding:.3rem 0}
 table.vbc td{display:block;padding:0;border:0;text-align:left;min-width:0;font-variant-numeric:tabular-nums}
 table.vbc td:first-child{flex:1 1 100%;font-weight:700}
 table.vbc td[data-l]:not(:first-child):not(.vbc-act)::before{content:attr(data-l) ': ';font-size:11.5px;color:var(--muted);font-weight:400}
 table.vbc td.vbc-act{flex:1 1 100%}
 table.vbc td.vbc-act .btn{min-height:40px}
}`;document.head.appendChild(st);})();
