/* ===== V29.34 · Dividir la cuenta (motor común: Gastronomía, Cafetería y Camping) =====
   Tres formas: partes iguales, cada uno lo suyo (con platos compartidos) o un importe. Cada parte es una VENTA normal de Vender: su ticket, su
   medio de pago, su factura, su cliente. La mesa queda abierta con lo que falta y se cierra sola con la última parte.
   Una parte lleva fracciones de los productos (0,5 pizza): el stock baja lo justo y al cerrar se compensa el redondeo.
   Si una parte se anula, vuelve a faltar. Cuenta = {label, guests, solo, lines():[{pid,name,price,qty}], st(crear):objeto guardado, manda(lineas,texto)}. */
(function(){
if(typeof A==='undefined'||typeof commitSale!=='function'||window.DIV)return;
const E=1e-6,r6=x=>{const n=Math.round(x);return Math.abs(x-n)<1e-5?n:x;};
const parts=a=>((a.st()||{}).parts||[]).filter(p=>{const s=S.sales.find(x=>x.id===p.sale);return s&&s.status!=='anulada'&&s.status!=='rechazada';});
const suma=L=>L.reduce((a,l)=>a+Math.round(l.qty*l.price),0);
function resto(a){const u={};let g=0;parts(a).forEach(p=>{g+=p.g||0;});parts(a).forEach(p=>Object.entries(p.q).forEach(([k,q])=>{u[k]=(u[k]||0)+q;}));const C=a.lines(),R=C.map(l=>{const t=Math.min(l.qty,u[l.pid]||0);u[l.pid]=(u[l.pid]||0)-t;return Object.assign({},l,{qty:r6(l.qty-t)});}).filter(l=>l.qty>E&&l.qty*l.price>20); /* centavos sueltos del redondeo no son deuda */
 const x=suma(C)-g-suma(R);if(g&&x&&Math.abs(x)<=20&&R.length){const m=R.reduce((p,l)=>l.price*l.qty>p.price*p.qty?l:p);m.qty+=x/m.price;}return R;}
const total=a=>suma(a.lines()),falta=a=>suma(resto(a)),pagado=a=>total(a)-falta(a);
/* líneas que suman exactamente el importe pedido, con la misma proporción de cada producto */
function porImporte(L,imp){const T=suma(L);if(!(T>0)||imp>=T)return L;const f=imp/T,R=L.map(l=>Object.assign({},l,{qty:l.qty*f}));const g=R.slice().sort((x,y)=>y.price*y.qty-x.price*x.qty);for(let i=0;i<g.length&&suma(R)!==imp;i++)g[i].qty+=(imp-suma(R))/g[i].price;return R.filter(l=>l.qty>E&&Math.round(l.qty*l.price)>0);}
/* después de cobrar: true si no queda nada */
function anota(a,sale,antes){const st=a.st(true),L=a.lines(),q={};sale.items.forEach(i=>{if(L.some(l=>l.pid===i.pid))q[i.pid]=(q[i.pid]||0)+i.qty;});if(!Object.keys(q).length)return null;
 st.parts=(st.parts||[]).concat({sale:sale.id,q,g:suma(sale.items.filter(i=>q[i.pid])),ts:now()});
 st.d=st.d||{};S.products.forEach(p=>{const x=antes[p.id];if(x!==undefined&&!p.vbrSvc&&x!==p.stock)st.d[p.id]=(st.d[p.id]||0)+x-p.stock;});
 /* al cerrar: lo que bajó por partes (redondeado a 3 decimales cada vez) queda igual que si se hubiera cobrado todo junto */
 const fin=!resto(a).length;if(fin&&st.parts.length>1){const T=typeof kitNeed==='function'?kitNeed(L):{};Object.keys(T).forEach(k=>{const p=prod(k),x=p&&st.d[k]!==undefined?Math.round((T[k]-st.d[k])*1000)/1000:0;if(x&&Math.abs(x)<=.02)p.stock=Math.round((p.stock-x)*1000)/1000;});}
 audit('CUENTA_PARTE',a.label+' · parte '+st.parts.length+' · '+money(sale.total)+' · venta '+sale.n+(fin?' · cuenta completa':' · falta '+money(falta(a))));return fin;}
const foto=()=>{const o={};S.products.forEach(p=>{o[p.id]=p.stock;});return o;};
/* al terminar el ticket de una parte vuelve a ofrecer la siguiente */
function sigue(abrirla){let n=0;const t=setInterval(()=>{if(++n>600||!user||curScreen!=='vender'||pos.lines.length)return clearInterval(t);if(n<3||document.querySelector('#modal-root .ov'))return;clearInterval(t);abrirla();},300);}
const FR=[[1,'Solo'],[2,'Entre 2'],[3,'Entre 3'],[4,'Entre 4'],[5,'Entre 5'],[6,'Entre 6'],[8,'Entre 8']],num=q=>{const e=Math.floor(q+E),f=q-e,x=[[.5,'½'],[1/3,'⅓'],[2/3,'⅔'],[.25,'¼'],[.75,'¾']].find(z=>Math.abs(z[0]-f)<.002);return x?(e||'')+x[1]:f<.002?String(e):numAR(Math.round(q*100)/100,2);};
function abrir(a,op){op=op||{};const R=a.solo?a.lines():resto(a),T=suma(R),P=a.solo?[]:parts(a);if(!R.length||!(T>0))return toast('No queda nada para cobrar en '+a.label+'.',1);
 const G=(a.solo?0:(a.st()||{}).n)||a.guests||2;let modo=op.modo||'ig',n=op.n||Math.max(P.length?1:2,Math.min(30,G-P.length));const sel=R.map(()=>0),div=R.map(()=>1);let imp='';
 const cada=()=>n<=1?T:Math.min(T,Math.max(100,Math.round(T/n/100)*100));
 const w=modal('Dividir la cuenta · '+a.label,`<div class="dv-k"><div><small>Total</small><b>${money(a.solo?T:total(a))}</b></div>${P.length?`<div><small>Ya pagaron</small><b>${money(pagado(a))}</b></div>`:''}<div class="dv-f"><small>Falta cobrar</small><b>${money(T)}</b></div></div>
 ${P.length?`<ul class="dv-p" aria-label="Partes cobradas">${P.map((p,i)=>{const s=S.sales.find(x=>x.id===p.sale);return`<li>✓ Parte ${i+1}: <b>${money(s.total)}</b> · ${esc(salePayLabel(s))}</li>`;}).join('')}</ul>`:''}
 <div class="dv-t" role="tablist">${[['ig','Partes iguales'],...(a.solo?[]:[['su','Cada uno lo suyo']]),['im','Un importe']].map(([k,t])=>`<button type="button" role="tab" data-dv="${k}">${t}</button>`).join('')}</div><div class="dv-b"></div>`,
 {okText:'Cobrar',cancelText:'Cerrar',onOk:w=>{let L,tx;if(modo==='ig'){L=n<=1?R:porImporte(R,cada());tx=n<=1?'lo que falta':'parte '+(P.length+1)+' de '+(P.length+n);}
  else if(modo==='su'){L=R.map((l,i)=>Object.assign({},l,{qty:Math.min(l.qty,r6(sel[i]))})).filter(l=>l.qty>E);if(!L.length)return w._err('Marcá qué paga esta persona.'),false;tx='parte '+(P.length+1);}
  else{const x=Math.round(parseNum(imp)*100);if(!(x>0))return w._err('Escribí cuánto paga.'),false;if(x>T)return w._err('Es más de lo que falta ('+money(T)+').'),false;L=porImporte(R,x);tx='parte '+(P.length+1);}
  if(!openSess())return w._err('Abrí la caja antes de cobrar.'),false;
  if(pos.lines.length&&!(pos.dpSrc||pos.vbrSrc))return w._err('Hay una venta en curso en Vender: terminala o borrala primero.'),false;
  if(!a.solo&&modo==='ig')a.st(true).n=P.length+n;
  L=a.solo?[Object.assign({},R[0],{qty:1,price:suma(L)})]:L.map(l=>Number.isInteger(l.qty)?l:Object.assign({},l,{part:1}));$$('#modal-root .ov').forEach(x=>x!==w&&x.remove());setTimeout(()=>a.manda(L,tx),0);}});
 w.classList.add('dv');const B=w.querySelector('.dv-b'),ok=w.querySelector('.mf [data-m=ok]');
 const cobra=()=>{const x=modo==='ig'?cada():modo==='su'?R.reduce((s,l,i)=>s+Math.round(Math.min(l.qty,sel[i])*l.price),0):Math.round((parseNum(imp)||0)*100);ok.textContent=x>0?'Cobrar '+money(x):'Cobrar';w._err('');return x;};
 const pinta=()=>{w.querySelectorAll('[data-dv]').forEach(b=>{const s=b.dataset.dv===modo;b.setAttribute('aria-selected',s);b.tabIndex=s?0:-1;});
  if(modo==='ig')B.innerHTML=`<div class="dv-n"><span id="dv-l">${P.length?'¿Cuántos faltan pagar?':'¿Entre cuántos?'}</span><span class="dv-s"><button type="button" data-n="-1" aria-label="Uno menos">−</button><b aria-live="polite">${n}</b><button type="button" data-n="1" aria-label="Uno más">+</button></span></div><p class="dv-c">${n<=1?'Paga todo lo que falta':'Cada uno paga'} <b>${money(cada())}</b></p>${n>1&&cada()*n!==T?`<p class="sm mut">El último paga ${money(T-cada()*(n-1))}, por el redondeo.</p>`:''}`;
  else if(modo==='su')B.innerHTML=`<p class="sm mut">Marcá lo que paga esta persona. Si algo se compartió, elegí entre cuántos.</p><ul class="dv-i">${R.map((l,i)=>`<li class="${sel[i]?'on':''}"><div class="sp"><b>${esc(l.name)}</b><small>Quedan ${num(l.qty)} · ${money(l.price)} c/u</small></div><select data-d="${i}" aria-label="${esc(l.name)}: ¿se compartió?">${FR.map(([k,t])=>`<option value="${k}" ${div[i]===k?'selected':''}>${t}</option>`).join('')}</select><span class="dv-s"><button type="button" data-m1="${i}" aria-label="Quitar ${esc(l.name)}">−</button><b>${num(sel[i])}</b><button type="button" data-p1="${i}" aria-label="Sumar ${esc(l.name)}">+</button></span></li>`).join('')}</ul><button type="button" class="btn sm" data-todo>Marcar todo lo que falta</button>`;
  else B.innerHTML=`<label for="dv-x">¿Cuánto paga?</label><input id="dv-x" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(imp)}"><p class="sm mut">Se descuenta del total y el resto queda en la cuenta.</p>`;cobra();};
 w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.dv){modo=d.dv;pinta();const f=w.querySelector(modo==='im'?'#dv-x':'[data-dv="'+modo+'"]');f&&f.focus();}
  else if(d.n){n=Math.max(1,Math.min(30,n+(+d.n)));pinta();w.querySelector('[data-n="'+d.n+'"]').focus();}
  else if(d.p1!==undefined){const i=+d.p1;sel[i]=Math.min(R[i].qty,r6(sel[i]+1/div[i]));pinta();w.querySelector('[data-p1="'+i+'"]').focus();}
  else if(d.m1!==undefined){const i=+d.m1;sel[i]=Math.max(0,r6(sel[i]-1/div[i]));pinta();w.querySelector('[data-m1="'+i+'"]').focus();}
  else if('todo' in d){R.forEach((l,i)=>{sel[i]=l.qty;});pinta();}});
 w.addEventListener('change',e=>{if(e.target.dataset.d!==undefined){const i=+e.target.dataset.d;div[i]=+e.target.value;sel[i]=Math.min(R[i].qty,1/div[i]);pinta();w.querySelector('[data-d="'+i+'"]').focus();}});
 w.addEventListener('input',e=>{if(e.target.id==='dv-x'){imp=e.target.value;cobra();}});pinta();return w;}
window.DIV={abrir,resto,parts,falta,pagado,total,anota,foto,sigue,porImporte,suma};
const s=document.createElement('style');s.textContent=`.dv-k{display:flex;gap:.6rem;flex-wrap:wrap}.dv-k div{flex:1 1 110px;border:1px solid var(--line);border-radius:14px;padding:.55rem .8rem}.dv-k small{display:block;color:var(--mut)}.dv-k b{font-size:1.15rem}.dv-k .dv-f{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 10%,var(--card))}.dv-p{list-style:none;margin:.7rem 0 0;padding:0;font-size:.9rem;display:grid;gap:.2rem}.dv-t{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:.3rem;margin:1rem 0;background:color-mix(in srgb,var(--ink) 6%,transparent);border-radius:14px;padding:.3rem}.dv-t button{border:0;background:none;color:var(--ink);font:inherit;font-weight:600;font-size:.92rem;min-height:44px;border-radius:11px;cursor:pointer;padding:.2rem .3rem}.dv-t [aria-selected=true]{background:var(--card);box-shadow:0 1px 4px rgba(0,0,0,.2)}.dv-n{display:flex;justify-content:space-between;align-items:center;gap:1rem;font-weight:600}.dv-s{display:inline-flex;align-items:center;gap:.2rem;flex:none}.dv-s button{width:44px;height:44px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font-size:1.3rem;cursor:pointer}.dv-s b{min-width:2.4rem;text-align:center;font-size:1.1rem}.dv-c{font-size:1.05rem;margin:1rem 0 .3rem}.dv-c b{font-size:1.7rem;margin-left:.4rem}.dv-i{list-style:none;margin:0 0 .8rem;padding:0}.dv-i li{display:flex;align-items:center;gap:.6rem;padding:.5rem .2rem;border-bottom:1px solid var(--line)}.dv-i li.on{background:color-mix(in srgb,var(--gold) 9%,transparent)}.dv-i small{display:block;color:var(--mut)}.dv-i select{width:auto;min-width:104px;margin:0}@media(max-width:520px){.dv-i li{flex-wrap:wrap}.dv-i li .sp{flex:1 1 100%}.dv-i select{flex:1}.dv-t button{font-size:.82rem}}`;document.head.appendChild(s);
})();
