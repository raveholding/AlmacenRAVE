/* ===== V29.1 · Vender → «🔎 Consultar precio» (Alt + P) =====
   Para decirle el precio a un cliente sin cargar nada en el ticket: se pasa el lector (o se escribe el nombre) y se ve el precio grande.
   No toca el ticket, así que no figura como producto quitado en Control de caja. Queda en Auditoría como «consulta de precio».
   Si el cliente lo lleva: «Agregar al ticket». El lector puede leer un producto atrás de otro. */
const pcOn=typeof vbMod==='function'?vbMod('consulta_precio','Consultar precio en Vender','Ver un precio sin cargarlo en el ticket (Alt + P). No figura como producto quitado.',{scr:'vender'}):()=>true;
let pcP=null,pcU={id:'',t:0};
function pcBusca(c){c=String(c||'').trim();if(!c)return{L:[]};let p=S.products.find(x=>x.active&&!x.archived&&x.barcode&&x.barcode===c);if(p)return{p};
 p=S.products.find(x=>x.active&&!x.archived&&(x.codes||[]).some(k=>k&&k.c===c));if(p)return{p};
 if(typeof wsPres==='function')for(const x of S.products){if(!x.active||x.archived)continue;const k=wsPres(x).find(y=>y.barcode&&y.barcode===c);if(k)return{p:x,k};}
 const E=typeof scaleLabelParse==='function'?scaleLabelParse(c,typeof scaleLabelsCfg==='function'?scaleLabelsCfg():null,S.cfg.scaleMode||'peso'):null;
 if(E&&!E.err){p=S.products.find(x=>x.active&&x.plu&&String(+x.plu)===E.plu);if(p)return{p,eti:E};}
 if(/^\d{6,}$/.test(c))return{L:[],cod:c};return{L:posFind(c)};}
function pcFicha(p,k,E){pcP=p;const src=typeof prodImg==='function'?prodImg(p):'',P=typeof wsPres==='function'&&typeof wsOn==='function'&&wsOn()?wsPres(p):[],u=p.unit!=='u'?' / '+unitLbl(p.unit):'';
 if(pcU.id!==p.id||Date.now()-pcU.t>60000)audit('CONSULTA_PRECIO',pfull(p)+' · '+money(p.price)+u);pcU={id:p.id,t:Date.now()};
 let et='';if(E){const imp=E.mode==='peso'?Math.round(E.kg*p.price):E.priceC;if(imp>0)et=`<p style="margin:.3rem 0">Esta etiqueta: <b>${money(imp)}</b>${E.mode==='peso'?' ('+esc(numAR(E.kg,3))+' '+esc(unitLbl(p.unit))+')':''}</p>`;}
 return`<div class="pc-f">${src?`<img src="${esc(src)}" alt="">`:''}<div class="pc-n">${esc(pfull(p))}</div><div class="pc-p">${money(p.price)}<small>${esc(u)}</small></div>${et}${P.length?`<ul class="pc-u">${P.map(x=>`<li${k&&k.lv===x.lv?' class="on"':''}><span>${esc(wsLvName(x.lv))} × ${esc(numAR(x.qty,3))}</span><b>${money(Math.round(x.unit*x.qty))}</b><span class="sm mut">${money(x.unit)} c/u</span></li>`).join('')}</ul>`:''}<div class="sm mut">Stock: ${esc(stockTxt(p))}</div>
 <button type="button" class="btn" data-pc="add">+ Agregar al ticket</button></div>`;}
let pcCam=null;function pcCamStop(){if(!pcCam)return;clearInterval(pcCam.t);try{pcCam.s&&pcCam.s.getTracks().forEach(t=>t.stop());}catch(e){}pcCam=null;}
A.pcAbrir=()=>{if(!pcOn()||!user||!can('sell')||$('#modal-root .ov'))return;pcP=null;const cam=typeof esCan==='function'&&esCan();
 const w=modal('Consultar precio',`<p class="sm mut" style="margin-top:0">Pasá el lector o escribí el nombre. No se carga en el ticket.</p><div class="row" style="gap:.5rem;flex-wrap:nowrap"><input id="pc-q" class="sp" style="min-width:0" autocomplete="off" placeholder="Código o nombre" aria-label="Código o nombre del producto">${cam?'<button type="button" class="btn" data-pc="cam" aria-label="Leer con la cámara" title="Leer con la cámara">📷</button>':''}</div><div id="pc-c"></div><div id="pc-r" aria-live="polite"></div>`,{noCancel:true,okText:'Cerrar'});
 const q=w.querySelector('#pc-q'),r=w.querySelector('#pc-r');let tm=0;
 const lista=L=>{pcP=null;r.innerHTML=L.length?`<div class="pc-l">${L.slice(0,12).map(p=>`<button type="button" class="btn" data-pc="ver" data-id="${esc(p.id)}"><span class="sp">${esc(pfull(p))}</span><b>${money(p.price)}</b></button>`).join('')}</div>${L.length>12?`<p class="sm mut">Hay ${L.length-12} más: escribí otra palabra.</p>`:''}`:'<p class="mut">No encontré ningún producto.</p>';};
 const busca=(t,fin)=>{const x=pcBusca(t);if(x.p){r.innerHTML=pcFicha(x.p,x.k,x.eti);q.select();return true;}if(x.cod){pcP=null;r.innerHTML=`<p class="mut">El código <b>${esc(x.cod)}</b> no está cargado.</p>`;if(fin)q.select();return false;}
  if(fin&&x.L.length===1){r.innerHTML=pcFicha(x.L[0]);q.select();return true;}lista(x.L);return false;};
 const suma=()=>{const p=pcP;if(!p)return;w.remove();pcCamStop();if(curScreen!=='vender')go('vender');A.padd({dataset:{id:p.id}});};
 q.addEventListener('input',()=>{clearTimeout(tm);const t=q.value.trim();if(!t){r.innerHTML='';pcP=null;return;}tm=setTimeout(()=>{if(t.length>1&&!/^\d{4,}$/.test(t))busca(t,false);},220);});
 q.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();e.stopPropagation();clearTimeout(tm);const t=q.value.trim();if(t)busca(t,true);});
 w.addEventListener('click',async e=>{const b=e.target.closest('[data-pc]');if(!b)return;const k=b.dataset.pc;if(k==='add')return suma();if(k==='ver'){const p=prod(b.dataset.id);if(p){r.innerHTML=pcFicha(p);q.focus();q.select();}return;}
  if(k==='cam'){const c=w.querySelector('#pc-c');if(pcCam){pcCamStop();c.innerHTML='';return;}c.innerHTML='<div class="es-cam" style="max-height:30vh;margin-top:.5rem"><video playsinline muted autoplay></video><div class="es-line" aria-hidden="true"></div></div>';const v=c.querySelector('video'),o=pcCam={t:0,s:null};
   try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});if(pcCam!==o){s.getTracks().forEach(t=>t.stop());return;}o.s=s;v.srcObject=s;await v.play().catch(()=>{});
    let fm=ES_FMT;try{const sp=await BarcodeDetector.getSupportedFormats();fm=ES_FMT.filter(f=>sp.includes(f));if(!fm.length)fm=ES_FMT;}catch(x){}const bd=new BarcodeDetector({formats:fm});let ult='',nada=0,oc=false;
    o.t=setInterval(async()=>{if(oc||!v.videoWidth)return;oc=true;try{const d=await bd.detect(v),raw=d.length?String(d[0].rawValue||'').trim():'';if(!raw){if(++nada>3)ult='';}else{nada=0;if(raw!==ult){ult=raw;q.value=raw;esBeep(busca(raw,true));}}}catch(x){}oc=false;},180);}
   catch(x){pcCamStop();c.innerHTML='<p class="sm warnbox">No se pudo abrir la cámara: permitila en el navegador o escribí el código.</p>';}}});
 new MutationObserver((_,o)=>{if(!document.body.contains(w)){clearTimeout(tm);pcCamStop();o.disconnect();if(curScreen==='vender'&&!$('#modal-root .ov')&&typeof posFocusSearch==='function'&&!matchMedia('(pointer:coarse)').matches)posFocusSearch();}}).observe($('#modal-root'),{childList:true});
 setTimeout(()=>q.focus(),40);};
document.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyP'&&user&&!$('#panel').hidden&&can('sell')){e.preventDefault();if(!e.repeat)A.pcAbrir();}});
function pcBtn(){const s=$('#psearch');if(!pcOn()){const x=$('#pc-btn');if(x)x.remove();return;}if(!s||$('#pc-btn'))return;const b=document.createElement('button');b.type='button';b.id='pc-btn';b.className='btn';b.dataset.act='pcAbrir';b.textContent='🔎 Consultar precio';b.title='Ver un precio sin cargarlo en el ticket (Alt + P)';
 const a=s.parentElement.querySelector('[data-act="posNewItem"]')||$('#es-btn')||s;a.after(b);}
{const _s=showPanel;showPanel=function(){const r=_s.apply(this,arguments);try{if(curScreen==='vender'&&can('sell'))pcBtn();}catch(e){}return r;};}
(function(){const s=document.createElement('style');s.id='pc-css';s.textContent=`#pc-btn{min-height:46px;white-space:nowrap}.pc-f{text-align:center;padding:.8rem 0 .2rem}.pc-f img{width:120px;height:120px;object-fit:contain;border-radius:12px;background:#fff}.pc-n{font-weight:700;font-size:1.1rem;margin:.4rem 0 .1rem}.pc-p{font-size:clamp(2.4rem,9vw,3.4rem);font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}.pc-p small{font-size:1.1rem;font-weight:600;color:var(--mut)}.pc-f .btn{margin-top:.8rem;min-height:46px}
.pc-u{list-style:none;margin:.5rem 0;padding:0}.pc-u li{display:flex;gap:.7rem;justify-content:space-between;align-items:center;padding:.35rem .6rem;border-bottom:1px solid var(--line)}.pc-u .on{background:color-mix(in srgb,var(--gold) 18%,transparent);border-radius:8px}.pc-l{display:flex;flex-direction:column;gap:.35rem;margin-top:.6rem;max-height:46vh;overflow:auto}.pc-l .btn{display:flex;justify-content:space-between;gap:.8rem;text-align:left;width:100%;min-height:46px;white-space:normal;flex:none}
@media(max-width:820px){#pc-btn{flex:1 1 100%;min-height:50px}}`;document.head.appendChild(s);})();
