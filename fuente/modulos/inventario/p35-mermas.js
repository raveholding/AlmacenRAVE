/* ===== V27.51 · Mermas y devoluciones más claras (sólo Almacén RAVE) =====
   - Botón «➕ Cargar merma» en la misma pantalla: buscás el artículo y se abre el ajuste con el tipo «rotura» ya elegido
     (antes había que ir a Inventario → Stock).
   - En celular: los contadores en 0 se ocultan (queda la pérdida total y lo que pasó), la explicación va plegada
     y las tablas de mermas y devoluciones se ven como tarjetas (la pérdida ya no queda cortada fuera de la pantalla).
   Usa vbCards / vbFold de p34-caja.js. */
A.mmNew=()=>{if(!can('edit_products'))return toast('Sin permiso',1);
 const w=modal('Cargar merma',`<label for="mm-q">¿Qué artículo?</label><input id="mm-q" autocomplete="off" placeholder="Nombre o código" style="font-size:16px"><div id="mm-r" class="mm-r" role="listbox" aria-label="Artículos"></div><p class="sm mut">Después elegís el tipo (rotura, vencimiento, robo/faltante, consumo interno), la cantidad y el motivo.</p>`,{okText:'Cerrar',noCancel:true});
 const q=w.querySelector('#mm-q'),r=w.querySelector('#mm-r');
 const paint=()=>{const t=norm(q.value.trim());const L=t?S.products.filter(p=>!p.archived&&!isKit(p)&&(norm(p.name).includes(t)||String(p.code||'')===q.value.trim())).slice(0,8):[];
  r.innerHTML=L.map(p=>`<button type="button" class="btn mm-it" data-id="${esc(p.id)}"><b>${esc(pfull(p))}</b><span class="sm mut">stock ${esc(stockTxt(p))}</span></button>`).join('')||(t?'<p class="sm mut">No hay artículos con ese nombre.</p>':'');};
 let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(paint,150);});
 r.addEventListener('click',e=>{const b=e.target.closest('.mm-it');if(!b)return;const ov=w.closest('.ov')||w;const x=ov.querySelector('[data-m=ok]');if(x)x.click();
  setTimeout(()=>{A.padj({dataset:{id:b.dataset.id}});const t=$('#aj-t');if(t&&[...t.options].some(o=>o.value==='rotura')){t.value='rotura';t.dispatchEvent(new Event('change',{bubbles:true}));}const d=$('#aj-d');if(d)d.focus();},60);});
 setTimeout(()=>q.focus(),40);};
function mmPost(){const v=$('#view');if(!v)return;
 const h=v.querySelector('h1');const row=h&&h.parentElement;
 if(row&&!v.querySelector('[data-act=mmNew]')&&can('edit_products')){const b=document.createElement('button');b.className='btn gold mm-new';b.dataset.act='mmNew';b.textContent='➕ Cargar merma';row.appendChild(b);}
 const info=[...v.querySelectorAll(':scope > p.sm.mut')].find(p=>/Ajustar stock/.test(p.textContent));if(info)vbFold(info,'mminfo','ℹ️ ¿Cómo se cargan?',false);
 v.querySelectorAll('.grid.g4 > .card.kpi').forEach(k=>{const b=k.querySelector('b');if(b&&/^(\$\s?)?0$/.test(b.textContent.trim().replace(/ /g,' ')))k.classList.add('mm-zero');});
 v.querySelectorAll('.card table').forEach(vbCards);v.classList.add('mm2');}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(curScreen==='mermas')mmPost();else{const v=$('#view');if(v)v.classList.remove('mm2');}}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
.mm-new{min-height:46px}
.mm-r{display:flex;flex-direction:column;gap:.4rem;margin:.5rem 0;max-height:50vh;overflow:auto}
.mm-r .mm-it{display:flex;justify-content:space-between;align-items:center;gap:.6rem;min-height:48px;text-align:left;margin:0}
@media (max-width:820px){
 .mm2 .grid.g4{grid-template-columns:1fr 1fr!important;gap:.5rem}
 .mm2 .grid.g4>.card.kpi{padding:.7rem .8rem;margin:0}
 .mm2 .grid.g4>.card.kpi.mm-zero{display:none}
 .mm2 .grid.g4>.card.kpi b{font-size:1.2rem}
 .mm2 .mm-new{flex:1 1 100%}
 .mm2 .tw:has(table.vbc){overflow:visible}
}`;document.head.appendChild(st);})();
