/* ===== V27.49 · Inventario rápido y legible (sólo Almacén RAVE) =====
   Problemas que resuelve: con 3.800+ artículos la tabla dibujaba todo de una (lenta y eterna), en celular el nombre del producto
   quedaba cortado fuera de la pantalla, los botones se apilaban y los filtros ocupaban media pantalla.
   - Muestra de a 60 artículos con «Ver 60 más» / «Ver todos» (el buscador sigue buscando en todo el inventario).
   - Celular y tablet (≤ 820 px): cada artículo es una tarjeta: nombre arriba completo, precio grande, stock con color
     (rojo = sin stock o negativo, amarillo = bajo), costo y margen en chico y los botones Editar · Stock · Eliminar en una fila.
   - Filtros secundarios (precio desde/hasta, orden, agrupar, stock bajo, archivados) plegados en «Más filtros».
   - Chip rápido «⚠️ Stock bajo» al lado de los rubros. */
const INV_STEP=window.innerWidth<=820?30:60;let invCap=INV_STEP,invCapOn=false,invFullN=0,invSig='',invMoreOpen=false;
const invNarrow=()=>window.innerWidth<=820;
{const _s=invSortL;invSortL=function(L){const r=_s.apply(this,arguments);if(!invCapOn)return r;invFullN+=r.length;return r.length>invCap?r.slice(0,invCap):r;};}
function invSigNow(){return JSON.stringify([invF.q,invF.rub,invF.low,invF.arch,invF.pmin,invF.pmax,invF.sort]);}
A.invMore=el=>{invCap=el&&el.dataset.all?1e9:invCap+INV_STEP;const y=window.scrollY;rerender();window.scrollTo(0,y);};
A.invLow=()=>{invF.low=!invF.low;rerender();};
function invPost(){const v=$('#view');if(!v)return;const tb=v.querySelector('table.inv');if(!tb)return;
 // etiquetas por columna (para la vista en tarjetas)
 const th=[...tb.querySelectorAll('thead th')].map(t=>t.textContent.replace(/[↕▲▼]/g,'').trim());
 tb.querySelectorAll('tbody tr:not(.rgroup)').forEach(tr=>{[...tr.children].forEach((td,i)=>{if(th[i]!=null)td.setAttribute('data-l',th[i]);if(i===tr.children.length-1&&td.querySelector('[data-act]'))td.classList.add('inv-act');});});
 tb.classList.add('inv2');
 // columnas que no aportan: «Precios por presentación» si ningún artículo visible tiene presentaciones
 const pi=th.findIndex(t=>/^Precios por/i.test(t));if(pi>=0){const cells=[...tb.querySelectorAll('tbody tr:not(.rgroup)')].map(tr=>tr.children[pi]).filter(Boolean);
  if(cells.length&&cells.every(td=>/^(sin presentaciones|—|-|)$/i.test((td.textContent||'').trim()))){const h=tb.querySelectorAll('thead th')[pi];if(h)h.classList.add('inv-hidecol');cells.forEach(td=>td.classList.add('inv-hidecol'));}}
 // agrupado por rubro: la columna «Rubro» repite el título del grupo
 const ri=th.findIndex(t=>t==='Rubro');if(ri>=0&&invF.group&&!invF.rub){const h=tb.querySelectorAll('thead th')[ri];if(h)h.classList.add('inv-grpcol');tb.querySelectorAll('tbody tr:not(.rgroup)').forEach(tr=>{const c=tr.children[ri];if(c)c.classList.add('inv-grpcol');});}
 // contador real y «ver más»
 const shown=tb.querySelectorAll('tbody tr:not(.rgroup)').length;const n=invFullN;
 const lv=v.querySelector('.card .row span.sm.mut[aria-live]');if(lv)lv.textContent=n+' resultado'+(n===1?'':'s');
 if(n>shown&&shown>0){const d=document.createElement('div');d.className='inv-pager';d.innerHTML=`<span class="sm mut">Mostrando ${(shown).toLocaleString('es-AR')} de ${(n).toLocaleString('es-AR')}</span><button class="btn" data-act="invMore">Ver ${INV_STEP} más</button><button class="btn ghost" data-act="invMore" data-all="1">Ver todos</button>`;tb.closest('.tw').after(d);}
 // chip rápido de stock bajo
 const tabs=v.querySelector('.rtabs');if(tabs&&!tabs.querySelector('.inv-lowchip')){const lowN=S.products.filter(p=>!p.archived&&p.stock<=stockMin(p)).length;if(lowN){const b=document.createElement('button');b.type='button';b.className='rtab inv-lowchip'+(invF.low?' on':'');b.dataset.act='invLow';b.setAttribute('aria-pressed',String(!!invF.low));b.innerHTML='⚠️ Stock bajo <b>'+(lowN).toLocaleString('es-AR')+'</b>';const add=tabs.querySelector('.rtab.add');tabs.insertBefore(b,add||null);}}
 // filtros secundarios plegados en pantallas chicas
 const iq=v.querySelector('#iq');const row=iq&&iq.parentElement;
 if(row&&invNarrow()&&!row.querySelector('.inv-more')){const det=document.createElement('details');det.className='inv-more';if(invMoreOpen||invF.pmin||invF.pmax||invF.sort||invF.arch)det.open=true;
  const act=[invF.pmin||invF.pmax?1:0,invF.sort?1:0,invF.arch?1:0,!invF.group?1:0].reduce((a,b)=>a+b,0);
  det.innerHTML='<summary>⚙️ Más filtros'+(act?' <b class="inv-dot">'+act+'</b>':'')+'</summary><div class="inv-more-b"></div>';const box=det.querySelector('.inv-more-b');
  ['#ipmin','#ipmax','#isort'].forEach(s=>{const e=row.querySelector(s);if(e)box.appendChild(e);});
  [...row.querySelectorAll('label.chk')].forEach(l=>box.appendChild(l));
  [...row.querySelectorAll('button[data-act=rubEdit]')].forEach(b=>box.appendChild(b));
  det.addEventListener('toggle',()=>{invMoreOpen=det.open;});row.appendChild(det);row.classList.add('inv-frow');
  const hint=v.querySelector('.card > p.sm.mut');if(hint&&/tildá artículos/.test(hint.textContent))hint.classList.add('inv-hide-m');}
}
{const _sp=showPanel;showPanel=function(id){const isInv=(id||curScreen)==='inventario'||(!id&&curScreen==='inventario');
 if(isInv){const s=invSigNow();if(s!==invSig){invSig=s;invCap=INV_STEP;}invFullN=0;invCapOn=true;}
 let r;try{r=_sp.apply(this,arguments);}finally{invCapOn=false;}
 try{if(curScreen==='inventario')invPost();}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
.inv-pager{display:flex;align-items:center;justify-content:center;gap:.6rem;flex-wrap:wrap;margin:.8rem 0 .2rem}
.inv-pager .btn{min-height:44px}
.rtab.inv-lowchip{border-color:#b7791f}
.rtab.inv-lowchip.on{background:#b7791f;color:#fff}
details.inv-more{flex:1 1 100%}
details.inv-more>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:.4rem;font-weight:600;list-style:none}
details.inv-more>summary::-webkit-details-marker{display:none}
.inv-dot{background:var(--gold);color:#1a1408;border-radius:999px;padding:0 .45rem;font-size:.8rem}
.inv-more-b{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;padding:.3rem 0 .4rem}
.inv-more-b select,.inv-more-b .chk,.inv-more-b .btn{grid-column:1/-1}
.inv-more-b input,.inv-more-b select{max-width:none!important;width:100%}
table.inv2 td.r,table.inv2 [data-l="Precio"],table.inv2 [data-l="Costo"],table.inv2 [data-l="Stock"]{font-variant-numeric:tabular-nums}
@media (min-width:821px){
 table.inv2 td.inv-act{white-space:nowrap}
 table.inv2 td.inv-act>*{display:inline-flex;vertical-align:middle;margin:0 0 0 .25rem}
 table.inv2 td.rb{min-width:185px}
 table.inv2 .inv-hidecol,table.inv2 .inv-grpcol{display:none}
 table.inv2 td.inv-act .btn{padding:0 .55rem;min-height:34px}
 table.inv2 td[data-l="Rubro"]{max-width:150px}
 table.inv2 td[data-l="Rubro"] .tag,table.inv2 td[data-l="Rubro"]>span{max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;vertical-align:middle}
 table.inv2 td[data-l^="Precios por"]{font-size:12px;color:var(--mut);max-width:120px}
}
@media (max-width:820px){
 .inv-frow #iq{max-width:none!important;flex:1 1 100%;min-height:46px;font-size:16px}
 .inv-hide-m{display:none}
 #view .tw:has(table.inv2){overflow:visible}
 table.inv2,table.inv2 tbody{display:block;width:100%}
 table.inv2 thead{display:none}
 table.inv2 tr{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .9rem;padding:.75rem .8rem;margin:0 0 .55rem;border:1px solid var(--line);border-left:4px solid var(--rc,var(--line));border-radius:12px;background:var(--raise,transparent)}
 table.inv2 tr.rgroup{border:0;background:transparent;padding:.6rem .1rem .2rem;margin:.4rem 0 .2rem}
 table.inv2 tr.rgroup td{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;padding:0;border:0}
 table.inv2 td{display:block;padding:0;border:0;text-align:left;min-width:0}
 table.inv2 td.ck{order:-1;flex:0 0 auto}
 table.inv2 td.ck input{width:22px;height:22px}
 #view .rtabs:has(.inv-lowchip),#view .card>.rtabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}
 #view .card>.rtabs .rtab{flex:0 0 auto}
 table.inv2 td.rb{flex:1 1 220px;font-size:15px;line-height:1.3;white-space:normal;overflow-wrap:anywhere}
 table.inv2 td[data-l="Precio"]{order:2;font-size:18px;font-weight:800;margin-right:auto}
 table.inv2 td[data-l="Stock"]{order:3;font-weight:700}
 table.inv2 td[data-l="Costo"],table.inv2 td[data-l="Margen"],table.inv2 td[data-l="Menú"]{order:4;font-size:12.5px;color:var(--mut)}
 table.inv2 td[data-l="Costo"]::before{content:'Costo '}
 table.inv2 td[data-l="Margen"]::before{content:'Margen '}
 table.inv2 td[data-l="Menú"]:not(:has(.tag))::before{content:'Menú: '}
 table.inv2 td.inv-act{order:9;flex:1 1 100%;display:flex;gap:.5rem;margin-top:.35rem}
 table.inv2 td.inv-act .btn{flex:1 1 0;min-height:44px;margin:0}
 table.inv2 td.inv-act .btn.danger{flex:0 0 52px}
}`;document.head.appendChild(st);})();
