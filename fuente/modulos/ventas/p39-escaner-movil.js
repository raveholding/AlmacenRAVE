/* ===== V27.56 · Vender con el celular: escáner de códigos con la cámara + pantallas de secciones de a una (sólo Almacén RAVE) =====
   1) Vender → botón «📷 Escanear»: abre la cámara trasera y lee códigos de barras (EAN-13, EAN-8, UPC, Code 128/39, ITF)
      y QR en modo continuo: cada código suma el artículo al ticket (con pitido y vibración), muestra lo último que entró
      y el total; el mismo código no se suma dos veces por quedar frente a la cámara: para otra unidad, se saca y se vuelve a pasar.
      Usa el mismo camino que la pistola lectora (addByCode): etiquetas de balanza, bultos mayoristas y fraccionados incluidos.
      Necesita Chrome o Edge (Android o compu). En iPhone se puede usar un lector Bluetooth o escribir el código.
   2) Pantallas con buscador de secciones (Nube, Periféricos, Integraciones, Usuarios…): al entrar se abre UNA sección
      (la última que usaste o la primera) en vez de todas juntas; «Todas» sigue disponible. Vale en computadora y celular. */
const ES_FMT=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','code_93','itf','codabar','qr_code'];
const esCan=()=>'BarcodeDetector' in window&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
let esStream=null,esTimer=0,esAc=null;
function esBeep(ok){try{esAc=esAc||new (window.AudioContext||window.webkitAudioContext)();const o=esAc.createOscillator(),g=esAc.createGain();o.frequency.value=ok?1250:330;g.gain.value=.12;o.connect(g);g.connect(esAc.destination);o.start();o.stop(esAc.currentTime+(ok?.09:.25));}catch(e){}
 try{navigator.vibrate&&navigator.vibrate(ok?60:[60,60,60]);}catch(e){}}
function esStop(){clearInterval(esTimer);esTimer=0;try{esStream&&esStream.getTracks().forEach(t=>t.stop());}catch(e){}esStream=null;}
async function esOpen(){if(!esCan())return toast('Este navegador no puede leer códigos con la cámara. Usá Chrome en Android, un lector Bluetooth, o escribí el código.',1);
 if(typeof openSess==='function'&&!openSess())return toast('Primero abrí la caja para vender.',1);
 let fm=ES_FMT;try{const sup=await BarcodeDetector.getSupportedFormats();fm=ES_FMT.filter(f=>sup.includes(f));if(!fm.length)fm=ES_FMT;}catch(e){}
 const w=modal('Escanear productos',`<div class="es-cam"><video id="es-v" playsinline muted autoplay></video><div class="es-line" aria-hidden="true"></div></div>
  <div class="es-st"><span id="es-s" aria-live="polite">Abriendo la cámara…</span><b id="es-t">${money(posTotal())}</b></div><ul id="es-l" class="es-l" aria-label="Últimos escaneados"></ul>
  <div class="row es-tools"><button type="button" class="btn" id="es-tor" hidden>🔦 Linterna</button><input id="es-man" inputmode="numeric" autocomplete="off" placeholder="o escribí el código" aria-label="Escribir el código"></div>`,
  {okText:'Listo, ver el ticket',noCancel:true,onOk:()=>{esStop();}});
 const ov=w.closest('.ov')||w;ov.classList.add('es-ov');new MutationObserver((_,o)=>{if(!document.body.contains(ov)){esStop();o.disconnect();if(typeof posCart==='function')posCart();}}).observe(document.body,{childList:true,subtree:true});
 const v=w.querySelector('#es-v'),st=w.querySelector('#es-s'),tot=w.querySelector('#es-t'),ul=w.querySelector('#es-l');
 const add=code=>{const n0=pos.lines.length,q0=pos.lines.reduce((a,l)=>a+(+l.qty||0),0);const ok=addByCode(code);
  const l=pos.lines[pos.lines.length-1];const changed=ok&&(pos.lines.length!==n0||pos.lines.reduce((a,x)=>a+(+x.qty||0),0)!==q0);
  esBeep(!!ok);const li=document.createElement('li');li.className=ok?'ok':'no';
  li.innerHTML=ok?(changed&&l?`<b>${esc(l.name)}</b><span>${money(lineTotal(l))}</span>`:`<b>Código ${esc(code)}</b><span>abrió la carga</span>`):`<b>No encontrado</b><span>${esc(code)}</span>`;ul.prepend(li);while(ul.children.length>4)ul.lastChild.remove();
  tot.textContent=money(posTotal());st.textContent=ok?'Listo. Apuntá al siguiente.':'Ese código no está cargado. Buscalo a mano o cargalo en Inventario.';};
 w.querySelector('#es-man').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const c=e.target.value.trim();if(c){add(c);e.target.value='';}}});
 try{esStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},advanced:[{focusMode:'continuous'}]},audio:false});v.srcObject=esStream;await v.play().catch(()=>{});}
 catch(e){st.textContent='No se pudo abrir la cámara: permití el acceso a la cámara en el navegador.';return;}
 try{const tr=esStream.getVideoTracks()[0];const cap=tr.getCapabilities?tr.getCapabilities():{};if(cap.torch){const b=w.querySelector('#es-tor');b.hidden=false;let on=false;b.addEventListener('click',()=>{on=!on;tr.applyConstraints({advanced:[{torch:on}]}).catch(()=>{});b.classList.toggle('gold',on);});}}catch(e){}
 st.textContent='Apuntá al código de barras.';const bd=new BarcodeDetector({formats:fm});let busy=false,last='',lastT=0,gone=0;
 esTimer=setInterval(async()=>{if(busy||!v.videoWidth)return;const top=[...document.querySelectorAll('#modal-root .ov')].pop();if(top&&top!==ov)return; /* hay otra ventana encima (p. ej. «¿Cuánto?» de un fraccionado) */
  busy=true;try{const r=await bd.detect(v);const raw=r.length?String(r[0].rawValue||'').trim():'';
   if(!raw){if(++gone>3)last='';}else{gone=0;const t=Date.now();if(raw!==last){last=raw;lastT=t;add(raw);}}}catch(e){}busy=false;},180);}
A.esOpen=()=>esOpen();
function esBtn(){const s=$('#psearch');if(!s||$('#es-btn'))return;const b=document.createElement('button');b.type='button';b.id='es-btn';b.className='btn es-btn';b.dataset.act='esOpen';
 b.innerHTML='📷 <span>Escanear</span>';b.title=esCan()?'Leer códigos con la cámara':'Tu navegador no lee códigos con la cámara (usá Chrome en Android)';if(!esCan()){b.classList.add('es-off');if(!cjNarrow())return;}s.after(b);}
/* ---------- secciones de a una ---------- */
{const _l=uxCgLoad;uxCgLoad=function(id){if(UX_CG[id])return _l.apply(this,arguments);let s='';try{s=localStorage.getItem('rave.ux.sec.'+id)||'';}catch(e){}return /^(\d+|all)$/.test(s)?s:'0';};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ux-secnav [data-sec]');if(!b||UX_CG[curScreen])return;try{localStorage.setItem('rave.ux.sec.'+curScreen,b.dataset.sec);}catch(x){}},true);
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(curScreen==='vender')esBtn();}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
.es-btn{min-height:46px;font-weight:700;white-space:nowrap}
.es-btn.es-off{opacity:.55}
.es-cam{position:relative;width:100%;aspect-ratio:4/3;max-height:46vh;background:#000;border-radius:14px;overflow:hidden}
.es-cam video{width:100%;height:100%;object-fit:cover}
.es-line{position:absolute;left:8%;right:8%;top:50%;height:2px;background:#ff3b30;box-shadow:0 0 10px #ff3b30}
.es-st{display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin:.6rem 0 .3rem;font-size:14px}
.es-st b{font-size:1.35rem;font-variant-numeric:tabular-nums}
.es-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.3rem}
.es-l li{display:flex;justify-content:space-between;gap:.6rem;padding:.45rem .6rem;border-radius:10px;border:1px solid var(--line);font-size:14px}
.es-l li.ok:first-child{background:#e3f4e8;border-color:#9fd3b0;color:#15603a}
.es-l li.no{background:#fde8e6;border-color:#f2b3ab;color:#8a1c12}
.es-tools{gap:.5rem;margin-top:.5rem}.es-tools input{flex:1;min-height:44px;font-size:16px}
@media (max-width:820px){.es-btn{flex:1 1 100%;min-height:52px;font-size:16px}.es-ov .modal,.es-ov>div{max-height:100dvh}}
`;document.head.appendChild(st);})();
