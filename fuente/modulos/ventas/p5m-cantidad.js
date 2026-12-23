/* ===== V27.74 · Vender: artículo → cantidad → buscar =====
   Al elegir un artículo tocándolo o buscándolo (Enter en el buscador), el cursor pasa a «Cant.» de esa línea con el número
   seleccionado: se escribe la cantidad y con Enter queda cargada y el cursor vuelve a «Buscar artículo».
   Con el lector de código de barras no se pregunta: suma 1 y sigue en el buscador (más rápido).
   Protecciones (revisión independiente): si en la cantidad llega un código de lector (teclas rápidas, mismo criterio que p3b,
   o 6 cifras o más) la línea no se toca y el código lo suma el lector; si se empieza a escribir una letra, va al buscador;
   una cantidad mayor a 99 se confirma. Los productos por kilo o litro ya preguntan «¿Cuánto?». En celulares táctiles no se
   mueve el cursor (abriría el teclado tapando el ticket). Escape vuelve al buscador sin cambiar nada. */
(function(){
if(typeof A==='undefined'||typeof posFocusSearch!=='function')return;
let ask=0;
const touch=()=>typeof posTouchOnly==='function'&&posTouchOnly();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="padd"]');if(b&&!b.disabled&&!touch())ask=Date.now();},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='psearch'&&!touch())ask=Date.now();},true);
if(typeof addByCode==='function'){const _ab=addByCode;addByCode=function(){const sv=ask;ask=0;const r=_ab.apply(this,arguments);if(!r)ask=sv;return r;};}
const qtyField=()=>{const i=pos.sel>=0?pos.sel:pos.lines.length-1;const L=pos.lines[i];if(!L||L.unit!=='u'||L.porG)return null;return document.querySelector(`#pcart [data-line="${i}"][data-fld="qty"]`);};
const _fs=posFocusSearch;
posFocusSearch=function(){
 if(ask&&Date.now()-ask<900){ask=0;
  setTimeout(()=>{if(typeof curScreen!=='undefined'&&curScreen!=='vender')return;if(document.querySelector('#modal-root .ov'))return;
   const f=qtyField();if(!f){_fs();return;}
   try{f.focus({preventScroll:false});f.select();f.dataset.orig=f.value;f.dataset.ask='1';f.closest('.cline')&&f.closest('.cline').classList.add('pq-ask');}catch(err){_fs();}},60);
  return;}
 ask=0;return _fs.apply(this,arguments);};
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
 const typed=String(t.value||'').replace(/\s/g,'');const scan=(tk.length>=4&&fast>=tk.length-2)||/^\d{6,}$/.test(typed);tk=[];fast=0;
 e.preventDefault();
 if(scan){/* lector de código sobre la cantidad: la línea queda como estaba; el código lo suma el lector (p3b) */restore(t);return;}
 const i=+t.dataset.line;const q=typeof parseNum==='function'?parseNum(typed):parseFloat(typed.replace(',','.'));
 const go=()=>{if(typeof lineEdit==='function'&&t.value!==t.dataset.orig)lineEdit(i,'qty',t.value);_fs();};
 if(q>99&&typeof confirmBox==='function'){const v=t.value;restore(t);confirmBox('¿Cantidad '+v+'?','Vas a cargar '+v+' unidades en esta línea. ¿Es correcto?',()=>{if(typeof lineEdit==='function')lineEdit(i,'qty',v);_fs();},'Sí, cargar');return;}
 go();},true);
if(!document.getElementById('pq-css')){const st=document.createElement('style');st.id='pq-css';
 st.textContent='#pcart .cline.pq-ask{outline:2px solid var(--gold,#ff841a);outline-offset:2px;border-radius:10px}#pcart .cline.pq-ask input[data-fld="qty"]{font-weight:800;font-size:1.1rem}';
 (document.head||document.documentElement).appendChild(st);}
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.matches&&t.matches(QF)){const c=t.closest('.cline');c&&c.classList.remove('pq-ask');t.dataset.ask='';}});
})();
