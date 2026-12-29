/* ===== V29.37 · Descuento en % por renglón en Vender =====
   Cada renglón del ticket suma «Desc. %». Se calcula sobre el precio que le toca a ese cliente (lista, acuerdo, por cantidad o puesto a mano)
   y usa el mismo camino que cambiar el precio: precio mínimo, permiso del encargado para rebajas, auditoría y Control de caja siguen igual.
   Si cambia la cantidad o el cliente, se vuelve a calcular. En la venta queda en items[].bo y sale en el ticket. */
(function(){
if(window.BON||typeof lineEdit!=='function')return;
const boOn=typeof vbMod==='function'?vbMod('bonif','Descuento en % por renglón','Un casillero «Desc. %» en cada artículo del ticket.',{scr:'vender'}):()=>true;
const B=window.BON={},pct=n=>numAR(n,2),de=(b,p)=>Math.max(1,Math.round(b*(1-p/100)));
const saca=L=>{delete L.bon;delete L.bb;delete L.bm;};
/* precio sin el descuento, como lo daría el sistema ahora mismo */
function refresca(){const X=pos.lines.filter(L=>L.bon&&!L.bm&&L.price===de(L.bb,L.bon));pos.lines.forEach(L=>{if(L.bon&&L.price!==de(L.bb,L.bon))saca(L);});if(!X.length)return;
 X.forEach(L=>{delete L.man;L.price=L.bb;});if(typeof wsRecalc==='function')wsRecalc();
 X.forEach(L=>{const b=L.tr&&L.amt>0&&L.qty>0?Math.round(L.amt/L.qty):L.price;L.bb=b;L.list=b;L.price=de(b,L.bon);L.man=1;delete L.tr;delete L.amt;});}
{const o=posCart;posCart=function(){try{refresca();}catch(e){console.warn('bonif',e&&e.message);}const r=o.apply(this,arguments);pinta();return r;};}
function pinta(){const c=document.getElementById('pcart');if(!c)return;c.querySelectorAll('.cline .f').forEach(f=>{const q=f.querySelector('[data-line]');if(!q||f.querySelector('[data-fld=bon]'))return;const i=+q.dataset.line,L=pos.lines[i];if(!L||L.pid==='p_envio'||!boOn()&&!L.bon)return;
  f.classList.add('f4');f.insertAdjacentHTML('beforeend',`<div><label>Desc. %</label><input inputmode="decimal" maxlength="5" placeholder="0" data-line="${i}" data-fld="bon" value="${L.bon?esc(pct(L.bon)):''}" aria-label="Descuento en porcentaje de ${esc(L.name)}"></div>`);
  if(L.bon){const t=[...f.parentNode.querySelectorAll('.tag.warn')].find(x=>/modificado/.test(x.textContent));const h=`${pct(L.bon)} % de descuento · antes ${money(L.bb)} · ahorra ${money(Math.round(L.qty*L.bb)-Math.round(L.qty*L.price))}`;if(t){t.textContent=h;t.classList.add('bo-t');}else f.insertAdjacentHTML('afterend',`<div class="sm tag bo-t">${h}</div>`);}});}
{const o=lineEdit;lineEdit=function(i,fld,v){const L=pos.lines[i];
  if(fld!=='bon'){if(L&&L.bon&&fld==='price'&&cents(v)!==L.price){saca(L);}return o.apply(this,arguments);}
  if(!L)return;const t=String(v||'').replace('%','').trim(),n=t===''?0:parseNum(t);if(isNaN(n)||n<0||n>=100){toast('El descuento va de 0 a 99 %.',1);posCart();return;}
  const p=Math.round(n*100)/100,b=L.bon?L.bb:(L.tr&&L.amt>0?Math.round(L.amt/L.qty):L.price),m=L.bon?L.bm:L.man?1:0,antes=L.bon||0;if(p===antes){posCart();return;}
  if(!p){saca(L);L.price=b;if(m)L.man=1;else delete L.man;audit('DESCUENTO_RENGLON',L.name+' · '+pct(antes)+' % → sin descuento');pos.sel=i;posCart();return;}
  delete L.tr;delete L.amt;L.list=b;L.bon=p;L.bb=b;L.bm=m;L.price=L.price===de(b,p)?b:L.price;
  o.call(this,i,'price',pesosStr(de(b,p)));if(L.price!==de(b,p)&&pos.lines.indexOf(L)>=0&&!document.querySelector('#modal-root .ov')){L.price=de(b,p);L.man=1;posCart();}
  audit('DESCUENTO_RENGLON',L.name+' · '+pct(p)+' % · '+money(b)+' → '+money(de(b,p)));};}
/* «Guardar como precio del producto» no corresponde a un descuento */
if(typeof posSaveBtn==='function'){const o=posSaveBtn;posSaveBtn=function(L){return L&&L.bon?'':o.apply(this,arguments);};}
if(typeof wsLineInfo==='function'){const o=wsLineInfo;wsLineInfo=function(L){return L&&L.bon?'':o.apply(this,arguments);};}
const st=document.createElement('style');st.textContent='.cline .f.f4{grid-template-columns:1fr 1.15fr 1.15fr .8fr}.cline .f.f4 label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cline .f.f4 input{min-width:0;width:100%}.bo-t{margin-top:.3rem;color:var(--ok);background:color-mix(in srgb,var(--ok) 13%,transparent)!important}@media(max-width:480px){.cline .f.f4{gap:.3rem}.cline .f.f4 input{padding:.3rem .35rem}}';document.head.appendChild(st);
})();
