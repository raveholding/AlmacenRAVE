/* ===== V27.74 · Vender: artículo → cantidad → buscar =====
   V27.98 · SIEMPRE (regla de Vincular Business): se marque como se marque un artículo —tocándolo, buscándolo, con el lector, con la
   cámara, desde el buscador general o recién creado— se pasa directo a la cantidad.
   · Computadora: el cursor va a «Cant.» de esa línea con el número seleccionado; se escribe y con Enter vuelve a «Buscar artículo».
   · Celular: aparece la barra de cantidad (− número +) con el teclado numérico; marcar otro artículo la pasa a ese. No bloquea.
   · Lector: se puede seguir escaneando sin tocar nada. Si llega un código mientras el cursor está en la cantidad (teclas rápidas,
     o 6 cifras o más) la línea no se toca y ese código suma su artículo.
   Una letra va al buscador; más de 99 se confirma. Los productos por kilo, litro o gramos preguntan «¿Cuánto?» y las etiquetas de
   balanza ya traen el peso. Escape vuelve al buscador sin cambiar nada. */
(function(){
if(typeof A==='undefined'||typeof posFocusSearch!=='function')return;
let ask=0;
const touch=()=>typeof posTouchOnly==='function'&&posTouchOnly();
{const w=()=>{if(typeof wsAddPres==='function'&&!wsAddPres._pq){const _w=wsAddPres;wsAddPres=function(){ask=Date.now();return _w.apply(this,arguments);};wsAddPres._pq=1;}};w();}
{const _pa=A.padd;if(typeof _pa==='function')A.padd=function(){ask=Date.now();const r=_pa.apply(this,arguments);return r;};}
const qtyField=()=>{const i=pos.sel>=0?pos.sel:pos.lines.length-1;const L=pos.lines[i];if(!L||L.unit!=='u'||L.porG)return null;return document.querySelector(`#pcart [data-line="${i}"][data-fld="qty"]`);};
const _fs=posFocusSearch;
posFocusSearch=function(){
 if(ask&&Date.now()-ask<900){ask=0;if(touch()){barra();return;}
  setTimeout(()=>{if(typeof curScreen!=='undefined'&&curScreen!=='vender')return;if(document.querySelector('#modal-root .ov'))return;
   const f=qtyField();if(!f){_fs();return;}
   try{f.focus({preventScroll:false});f.select();f.dataset.orig=f.value;f.dataset.ask='1';f.closest('.cline')&&f.closest('.cline').classList.add('pq-ask');}catch(err){_fs();}},60);
  return;}
 ask=0;return _fs.apply(this,arguments);};
/* ---------- celular: barra de cantidad ---------- */
let bq=null,tB=0;
const linea=()=>{const i=pos.sel>=0?pos.sel:pos.lines.length-1,L=pos.lines[i];return L&&L.unit==='u'&&!L.porG?[i,L]:null;};
const nfmt=n=>String(n).replace('.',',');
function cerrar(){clearTimeout(tB);if(bq){bq.hidden=true;bq._l=null;}}
function aplicar(){clearTimeout(tB);if(!bq||bq.hidden||!bq._l||!bq._t)return;const i=pos.lines.indexOf(bq._l),n=bq.querySelector('input'),v=n.value.trim();if(i<0||!v||v===nfmt(bq._l.qty))return;
 const q=typeof parseNum==='function'?parseNum(v):parseFloat(v.replace(',','.'));if(!(q>0))return;if(/^\d{6,}$/.test(v)){n.value=nfmt(bq._l.qty);return;}lineEdit(i,'qty',v);if(bq._l)bq._l=pos.lines[i]||bq._l;const t=document.getElementById('es-t');if(t)t.textContent=money(posTotal());}
function ubica(){if(!bq||bq.hidden)return;const vv=window.visualViewport,k=vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0;bq.style.bottom=k>120?(k+8)+'px':'';}
function barra(){const a=linea();aplicar();if(!a){cerrar();return;}pos.sel=a[0];
 if(!bq){bq=document.createElement('div');bq.id='pq-bar';bq.setAttribute('role','group');bq.setAttribute('aria-label','Cantidad del artículo');
  bq.innerHTML='<b class="pq-n"></b><div class="pq-r"><button type="button" data-pq="-1" aria-label="Uno menos">−</button><input inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Cantidad"><button type="button" data-pq="1" aria-label="Uno más">+</button><button type="button" class="ok" data-pq="ok">Listo</button></div>';
  document.body.appendChild(bq);const n=bq.querySelector('input');
  n.addEventListener('input',()=>{bq._t=1;clearTimeout(tB);tB=setTimeout(aplicar,350);});n.addEventListener('change',aplicar);n.addEventListener('focus',()=>{setTimeout(ubica,250);});
  n.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();aplicar();n.blur();cerrar();}});
  bq.addEventListener('pointerdown',e=>{if(e.target.closest('[data-pq="1"],[data-pq="-1"]'))e.preventDefault();});
  bq.addEventListener('click',e=>{const b=e.target.closest('[data-pq]');if(!b)return;if(b.dataset.pq==='ok'){aplicar();n.blur();cerrar();return;}const v=(typeof parseNum==='function'?parseNum(n.value):parseFloat(n.value))||0,q=Math.max(1,v+(+b.dataset.pq));n.value=nfmt(q);bq._t=1;aplicar();});
  if(window.visualViewport){visualViewport.addEventListener('resize',ubica);visualViewport.addEventListener('scroll',ubica);}
  /* al ir a otra pantalla o abrir otra ventana (cobrar, ticket) la barra se va; con la cámara abierta se queda */
  setInterval(()=>{if(!bq.hidden){const o=document.querySelector('#modal-root .ov');if((typeof curScreen!=='undefined'&&curScreen!=='vender')||(o&&!o.classList.contains('es-ov'))||pos.lines.indexOf(bq._l)<0){aplicar();cerrar();}}},300);}
 const n=bq.querySelector('input'),L=a[1];bq._l=L;bq._t=0;bq.querySelector('.pq-n').textContent=L.name;n.value=nfmt(L.qty);bq.hidden=false;ubica();
 try{n.focus({preventScroll:true});n.select();}catch(e){}
 setTimeout(()=>{if(bq._l===L&&!bq._t&&pos.lines.indexOf(L)>=0){n.value=nfmt(L.qty);try{n.select();}catch(e){}}},80);}
let tk=[],fast=0;
const QF='#pcart input[data-fld="qty"]';
document.addEventListener('focusin',e=>{if(e.target&&e.target.matches&&e.target.matches(QF)){tk=[];fast=0;}});
const restore=t=>{if(t.dataset.orig!=null)t.value=t.dataset.orig;};
document.addEventListener('keydown',e=>{const t=e.target;if(!t||!t.matches||!t.matches(QF))return;
 if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  /* una letra al principio: era una búsqueda, va al buscador */
  if(t.dataset.ask==='1'&&!tk.length&&/[^\d.,\s]/.test(e.key)){e.preventDefault();restore(t);const s=document.getElementById('psearch');if(s){s.value=e.key;s.focus();s.dispatchEvent(new Event('input',{bubbles:true}));}return;}
  const n=Date.now();if(tk.length&&n-tk[tk.length-1]<=80)fast++;tk.push(n);return;}
 if(e.key==='Escape'){e.preventDefault();restore(t);tk=[];_fs();return;}
 if(e.key!=='Enter')return;
 const typed=String(t.value||'').replace(/\s/g,'');const rap=tk.length>=4&&fast>=tk.length-2,scan=rap||/^\d{6,}$/.test(typed);tk=[];fast=0;
 e.preventDefault();
 if(scan){/* lector sobre la cantidad: la línea queda como estaba; el código lo suma el lector (p3b) o, si el lector es lento, se suma acá */restore(t);if(!rap&&typeof addByCode==='function'&&!addByCode(typed)){toast('No encontré el código '+typed+'.',1);_fs();}return;}
 const i=+t.dataset.line;const q=typeof parseNum==='function'?parseNum(typed):parseFloat(typed.replace(',','.'));
 const go=()=>{if(typeof lineEdit==='function'&&t.value!==t.dataset.orig)lineEdit(i,'qty',t.value);_fs();};
 if(q>99&&typeof confirmBox==='function'){const v=t.value;restore(t);confirmBox('¿Cantidad '+v+'?','Vas a cargar '+v+' unidades en esta línea. ¿Es correcto?',()=>{if(typeof lineEdit==='function')lineEdit(i,'qty',v);_fs();},'Sí, cargar');return;}
 go();},true);
/* ---------- la misma regla en pedidos de venta, acopios, envíos entre depósitos y cotizaciones del chat ---------- */
setTimeout(()=>{const M={vbDAdd:['vb-dq',()=>vbDraft.items,'vb-dp'],vbAcAdd:['vb-aq',()=>vbAcDraft.items,'ac-p'],dpDAdd:['dt-q',()=>dpDraft.items,'dt-p'],omniQAdd:['om-qq',()=>omniQL,'oq-s']};
 Object.keys(M).forEach(k=>{const _a=A[k];if(typeof _a!=='function')return;const[c,L]=M[k];A[k]=function(el){const r=_a.apply(this,arguments);const id=el&&el.dataset&&el.dataset.id;
  setTimeout(()=>{try{const i=L().findIndex(x=>x.pid===id),f=i>=0&&document.querySelector('input.'+c+'[data-i="'+i+'"]');if(f){f.focus();f.select();f.dataset.pq=k;f.dataset.orig=f.value;}}catch(e){}},90);return r;};});
 document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||!t||!t.dataset||!t.dataset.pq||!M[t.dataset.pq])return;e.preventDefault();e.stopPropagation();const k=t.dataset.pq,v=String(t.value||'').trim(),s=()=>setTimeout(()=>{const i=document.getElementById(M[k][2]);if(i)i.focus();},80);
  if(/^\d{6,}$/.test(v)){t.value=t.dataset.orig;const p=S.products.find(x=>x.active&&(x.barcode===v||(!x.archived&&(x.codes||[]).some(k=>k&&k.c===v&&!(+k.u>1)))));if(p)A[k]({dataset:{id:p.id}});else{toast('No encontré el código '+v+'.',1);s();}return;}
  t.dispatchEvent(new Event('change',{bubbles:true}));s();},true);},0);
if(!document.getElementById('pq-css')){const st=document.createElement('style');st.id='pq-css';
 st.textContent='#pq-bar{position:fixed;left:10px;right:10px;bottom:calc(82px + env(safe-area-inset-bottom));z-index:10050;background:linear-gradient(var(--card,#fff),var(--card,#fff)),var(--bg,#fff);color:var(--ink,#111);border:2px solid var(--gold,#ff841a);border-radius:18px;padding:10px 12px;box-shadow:0 14px 40px rgba(0,0,0,.45)}#pq-bar[hidden]{display:none}body:has(#pq-bar:not([hidden])) #vbp-mbar{display:none!important}#pq-bar .pq-n{display:block;font-size:14px;margin:0 2px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pq-bar .pq-r{display:flex;gap:8px}#pq-bar button{flex:none;width:52px;height:50px;border-radius:12px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit;font-size:24px;font-weight:700}#pq-bar .ok{width:auto;padding:0 18px;font-size:16px;background:var(--gold,#ff841a);border-color:transparent;color:#141414}#pq-bar input{flex:1;min-width:0;height:50px;text-align:center;font-size:24px;font-weight:800;margin:0}@media print{#pq-bar{display:none!important}}#pcart .cline.pq-ask{outline:2px solid var(--gold,#ff841a);outline-offset:2px;border-radius:10px}#pcart .cline.pq-ask input[data-fld="qty"]{font-weight:800;font-size:1.1rem}';
 (document.head||document.documentElement).appendChild(st);}
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.matches&&t.matches(QF)){const c=t.closest('.cline');c&&c.classList.remove('pq-ask');t.dataset.ask='';}});
})();
