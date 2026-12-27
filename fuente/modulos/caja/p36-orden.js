/* ===== V27.53 · Orden del contenido en todas las pantallas (celular y tablet ≤ 820 px · sólo Almacén RAVE) =====
   Las mismas reglas en todo el sistema, para que se sienta un solo producto:
   1) Título arriba a lo ancho; la acción principal (botón dorado) grande, debajo.
   2) «Exportar CSV / Excel» juntos en un solo botón «⬇️ Exportar».
   3) Textos de ayuda largos plegados en «ℹ️ Ayuda» (los cortos quedan a la vista).
   4) Tarjetas de números en 2 columnas compactas.
   No cambia lo que hace cada pantalla: sólo el orden y lo que se ve primero. Vender queda como está. */
const VB_ORD_SKIP=new Set(['vender','pos']);
function vbOrden(){if(!cjNarrow()||VB_ORD_SKIP.has(curScreen))return;const v=$('#view');if(!v||v.dataset.ord==='1')return;v.dataset.ord='1';
 // 1) título y acción principal
 v.querySelectorAll('.row').forEach(r=>{const h=r.querySelector(':scope > h1');if(!h)return;r.classList.add('vb-hrow');const g=r.querySelector(':scope > .btn.gold');if(g)g.classList.add('vb-main');});
 // 2) exportar en un solo botón
 v.querySelectorAll('span.row.noprint').forEach(sp=>{const bs=sp.querySelectorAll(':scope > [data-act=exp]');if(bs.length<2||sp.closest('details'))return;
  const d=document.createElement('details');d.className='vb-exp';d.innerHTML='<summary class="btn sm">⬇️ Exportar</summary><div class="vb-exp-m"></div>';const m=d.querySelector('.vb-exp-m');
  bs.forEach(b=>{b.textContent=b.textContent.replace(/^Exportar\s*/,'');m.appendChild(b);});sp.replaceWith(d);});
 // 3) ayudas largas plegadas (se agrupan las que van seguidas)
 const longP=p=>{if(p.closest('table,.kpi,label,details,.ov,#modal-root,.ux-hero,.inv-pager,.cj-quick'))return false;if(p.querySelector('input,select,textarea,button'))return false;
  const t=(p.textContent||'').trim();return t.length>150&&(p.classList.contains('mut')||p.classList.contains('sm'));};
 const done=new Set();
 [...v.querySelectorAll('p')].forEach(p=>{if(done.has(p)||!longP(p))return;const grp=[p];let n=p.nextElementSibling;while(n&&n.tagName==='P'&&longP(n)){grp.push(n);n=n.nextElementSibling;}
  grp.forEach(x=>done.add(x));const box=document.createElement('div');p.before(box);grp.forEach(x=>box.appendChild(x));vbFold(box,'ayuda:'+curScreen+':'+done.size,'ℹ️ Ayuda',false);});
 // 5) filas de botones que no entran: pasan a la línea de abajo
 const par=new Set();v.querySelectorAll('.btn').forEach(b=>{const p=b.parentElement;if(p&&!p.closest('table,nav,.rtabs,.ux-tabs,details.vb-exp'))par.add(p);});
 par.forEach(r=>{if(r.scrollWidth>r.clientWidth+2&&getComputedStyle(r).display.includes('flex'))r.classList.add('vb-wrap');});
 // 4) números compactos
 v.querySelectorAll('.grid').forEach(g=>{const k=g.querySelectorAll(':scope > .kpi, :scope > .card.kpi');if(k.length>=2)g.classList.add('vb-kpis');});
 v.classList.add('vb-ord');
 try{const a=document.querySelector('#top #as-open');if(a&&!a.getAttribute('aria-label'))a.setAttribute('aria-label','Asistente');const o=document.querySelector('#top [data-act=logout]');if(o&&!o.getAttribute('aria-label'))o.setAttribute('aria-label','Salir');}catch(e){}}
{const _sp=showPanel;showPanel=function(){const v0=$('#view');if(v0)delete v0.dataset.ord;const r=_sp.apply(this,arguments);try{const v=$('#view');if(v){v.classList.remove('vb-ord');delete v.dataset.ord;}vbOrden();}catch(e){}return r;};}
document.addEventListener('click',e=>{document.querySelectorAll('details.vb-exp[open]').forEach(d=>{if(!d.contains(e.target)||e.target.closest('.vb-exp-m [data-act]'))setTimeout(()=>{d.open=false;},0);});},true);
(function(){const st=document.createElement('style');st.textContent=`
details.vb-exp{position:relative;display:inline-block}
details.vb-exp>summary{list-style:none;cursor:pointer}
details.vb-exp>summary::-webkit-details-marker{display:none}
.vb-exp-m{position:absolute;right:0;top:calc(100% + 4px);z-index:30;display:flex;flex-direction:column;gap:.3rem;padding:.4rem;border:1px solid var(--line);border-radius:10px;background:var(--bg,#fff);box-shadow:0 8px 24px rgba(0,0,0,.15);min-width:140px}
.vb-exp-m .btn{margin:0;justify-content:flex-start;min-height:42px}
@media (max-width:430px){
 #top #as-open,#top [data-act=logout]{font-size:0!important;min-width:44px;padding:0 .55rem}
 #top #as-open::before{content:'✨';font-size:18px}
 #top [data-act=logout]::before{content:'🚪';font-size:18px}
}
@media (max-width:820px){
 .vb-ord .vb-hrow{flex-wrap:wrap;gap:.5rem;align-items:center}
 .vb-ord .vb-wrap{flex-wrap:wrap!important;gap:.45rem;overflow:visible!important}
 .vb-ord .vb-wrap>*{max-width:100%;flex-shrink:0}
 .vb-ord .vb-wrap>.btn{white-space:normal;text-align:center}
 .vb-ord .vb-wrap>.btn.gold{flex:1 1 100%;width:auto!important;max-width:none!important;min-height:46px;justify-content:center}
 .vb-ord .vb-hrow>h1{flex:1 1 100%;margin-bottom:.1rem}
 .vb-ord .vb-hrow>.vb-main{flex:1 1 100%;min-height:48px;order:9;justify-content:center;font-size:15px}#view .vb-ord .vb-hrow+.ux-desc,#view .vb-hrow+p.ux-desc{margin-top:.55rem}
 .vb-ord .vb-hrow>select{max-width:none!important;flex:1 1 140px}
 .vb-ord .grid.vb-kpis{grid-template-columns:1fr 1fr!important;gap:.5rem}
 .vb-ord .grid.vb-kpis>.kpi{padding:.7rem .8rem;margin:0;min-width:0}
 .vb-ord .grid.vb-kpis>.kpi b{font-size:1.2rem;overflow-wrap:anywhere}
 .vb-ord .grid.vb-kpis>.kpi span{font-size:12px}
}`;document.head.appendChild(st);})();
