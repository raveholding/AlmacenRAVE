/* ===== V27.46 · Vender fraccionado por peso o medida (sólo Almacén RAVE) =====
   Al tocar (o escanear) un producto por kilo o por litro, en vez de sumar 1 Kg. se abre «¿Cuánto?»:
   gramos / kilos (o ml / litros), botones rápidos (100 · 250 · 500 Gr. · 1 Kg.), «por importe» ($ → cantidad) y «Leer balanza»
   si hay una conectada. El precio sale del producto ($ por Kg. o por L). Las etiquetas de balanza siguen igual (ya traen el peso). */
/* V27.86 (Almacén RAVE, pedido del dueño: «todavía no se puede vender por gramos»): los fiambres y quesos se cargan como
   «100 G JAMON» (precio cada 100 Gr., unidad «und»). Al tocarlos se abre «¿Cuántos gramos?» y la línea queda con la porción
   fraccionada (250 Gr. de «100 G JAMON» = 2,5 × $ 1.800). El stock se descuenta en porciones (2,5). */
function frPorG(p){if(!p||p.unit!=='u'||(typeof isKit==='function'&&isKit(p)))return 0;if(p.porG>0)return +p.porG;const m=/^\s*(\d{1,4})\s*(?:G|GR|GRS|GRAMOS?)\.?\s+\S/i.exec(p.name||'');return m&&+m[1]>0?+m[1]:0;}
function frUnits(p){if(frPorG(p))return{chico:'Gr.',grande:'Kg.',big:'gramos',q:[[50,'50 Gr.'],[100,'100 Gr.'],[150,'150 Gr.'],[200,'200 Gr.'],[250,'¼ Kg.'],[500,'½ Kg.']]};return p.unit==='l'?{chico:'Ml.',grande:'Lt.',big:'litros',q:[[250,'¼ L'],[500,'½ L'],[750,'¾ L'],[1000,'1 L'],[1500,'1,5 L']]}:{chico:'Gr.',grande:'Kg.',big:'kilos',q:[[100,'100 Gr.'],[200,'200 Gr.'],[250,'¼ Kg.'],[500,'½ Kg.'],[750,'¾ Kg.'],[1000,'1 Kg.']]};}
function frAdd(p,qty,src){qty=Math.round(qty*1000)/1000;if(!(qty>0))return toast('Indicá cuánto.',1);
 const cur=qtyIn(p.id);if(!canOver(p)&&cur+qty>stockOf(p)+1e-9){toast('Sin stock suficiente de '+p.name+' (quedan '+numAR(stockOf(p),3)+' '+(frPorG(p)?'porciones':unitLbl(p.unit))+')',1);return false;}
 if(!p.noStock&&cur+qty>stockOf(p)+1e-9)toast('Sin stock: se vende igual y queda en negativo ('+p.name+')');
 const pg=frPorG(p);pos.lines.push(Object.assign({pid:p.id,name:pfull(p),rubro:p.rubro,qty,price:p.price,cost:p.cost,unit:p.unit,list:p.price,src:src||'fraccionado'},pg?{porG:pg,g:Math.round(qty*pg)}:{}));pos.sel=pos.lines.length-1;posCart();
 try{const id=p.id;$$('[data-act="padd"][data-id="'+id+'"]').forEach(x=>{x.classList.remove('p3-hit');void x.offsetWidth;x.classList.add('p3-hit');setTimeout(()=>x.classList.remove('p3-hit'),450);});}catch(e){}
 if(typeof posFocusSearch==='function')posFocusSearch();return true;}
function frModal(p){const U=frUnits(p);const scOk=typeof scaleState==='function'&&typeof scaleRead==='function'&&(()=>{try{const s=scaleState();return !!(s&&(s.conn||s.on||s.port||s.lastT));}catch(e){return false;}})();
 const PG=frPorG(p);const w=modal((PG?'¿Cuántos gramos de ':'¿Cuánto de ')+pfull(p)+'?',`<p class="sm mut" style="margin-top:0">${PG?money(p.price)+' cada '+PG+' Gr. · stock '+numAR(stockOf(p)*PG/1000,3)+' Kg.':money(p.price)+' por '+U.grande+' · stock '+numAR(stockOf(p),3)+' '+unitLbl(p.unit)}</p>
  <div class="row fr-q" style="gap:.4rem;flex-wrap:wrap;margin:.2rem 0 .6rem">${U.q.map(([v,t])=>`<button type="button" class="btn" data-fr="${v}" style="min-height:48px;flex:1 1 70px;font-weight:700">${t}</button>`).join('')}</div>
  <div class="grid g2"><div><label for="fr-n">Cantidad</label><div class="row" style="gap:.3rem"><input id="fr-n" inputmode="decimal" autocomplete="off" placeholder="Ej.: 250" style="flex:1;font-size:1.3rem">
   <select id="fr-u" aria-label="Unidad"><option value="1">${U.chico}</option><option value="1000">${U.grande}</option></select></div></div>
   <div><label for="fr-m">o por importe ($)</label><input id="fr-m" inputmode="decimal" autocomplete="off" placeholder="Ej.: 3000" style="font-size:1.3rem"></div></div>
  ${scOk?'<button type="button" class="btn" id="fr-sc" style="margin-top:.6rem;width:100%;min-height:48px">⚖️ Leer balanza</button>':''}
  <p id="fr-r" class="fr-r" aria-live="polite" style="font-size:1.15rem;font-weight:800;margin:.8rem 0 0">—</p>`,
  {okText:'Agregar al ticket',onOk:x=>{const q=calc();if(!(q>0))return x._err('Indicá la cantidad o el importe.'),false;if(frAdd(p,q,src)===false)return false;}});
 let src='fraccionado';const N=w.querySelector('#fr-n'),UU=w.querySelector('#fr-u'),M=w.querySelector('#fr-m'),R=w.querySelector('#fr-r');
 function calc(){const m=parseNum(M.value);if(M.value.trim()&&m>0)return Math.round(m*100/p.price*1000)/1000;const n=parseNum(N.value);if(!(n>0))return 0;return PG?Math.round(n*(+UU.value)/PG*1000)/1000:Math.round(n*(+UU.value)/1000*1000)/1000;}
 function paint(){const q=calc();R.textContent=q>0?((PG?numAR(Math.round(q*PG),3)+' Gr.':numAR(q,3)+' '+unitLbl(p.unit))+' = '+money(Math.round(q*p.price))):'—';}
 N.addEventListener('input',()=>{if(N.value.trim())M.value='';src='fraccionado';paint();});UU.addEventListener('change',paint);
 M.addEventListener('input',()=>{if(M.value.trim())N.value='';src='por importe';paint();});
 w.querySelectorAll('[data-fr]').forEach(b=>b.addEventListener('click',()=>{N.value=b.dataset.fr;UU.value='1';M.value='';src='fraccionado';paint();const ok=w.querySelector('[data-m=ok]');if(ok)ok.focus();}));
 const sc=w.querySelector('#fr-sc');if(sc)sc.addEventListener('click',async()=>{sc.disabled=true;sc.textContent='⚖️ Leyendo…';const kg=await scaleRead(4000);sc.disabled=false;sc.textContent='⚖️ Leer balanza';
  if(kg==null)return toast('La balanza no dio un peso estable.',1);N.value=String(Math.round(kg*1000));UU.value='1';M.value='';src='balanza';paint();});
 setTimeout(()=>N.focus(),40);return w;}
{const _pa=A.padd;A.padd=function(el){const p=el&&el.dataset&&prod(el.dataset.id);if(p&&(p.unit==='kg'||p.unit==='l'||frPorG(p))&&!el.dataset.qty){frModal(p);return;}return _pa.apply(this,arguments);};}
