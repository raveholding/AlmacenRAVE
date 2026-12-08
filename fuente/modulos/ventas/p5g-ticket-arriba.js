/* ===== V27.68 · Ticket de venta: el último producto cargado va arriba y el ticket vuelve al inicio =====
   El orden de cobro y de los renglones no cambia (sólo cómo se muestran). */
(function(){
if(typeof A==='undefined'||typeof A.padd!=='function')return;
function top(){try{const c=document.getElementById('pcart');let e=c;while(e&&e!==document.body){if(e.scrollHeight>e.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(e).overflowY))e.scrollTop=0;e=e.parentElement;}}catch(x){}}
const _p=A.padd;A.padd=function(){const r=_p.apply(this,arguments);top();return r;};
})();
