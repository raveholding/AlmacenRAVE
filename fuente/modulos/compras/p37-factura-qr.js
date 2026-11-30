/* ===== V27.54 · Cargar factura: QR de ARCA con la cámara y lectura sin inventar datos (sólo Almacén RAVE) =====
   Problema: la lectura con IA nunca estuvo instalada en el servidor; cuando fallaba, el lector de texto «adivinaba»
   (primera fecha, primer número parecido a un total, primer CUIT) y cargaba datos que no eran.
   Ahora (sin nada pago):
   1) «📷 Escanear el QR de la factura» en vivo con la cámara del celular (Chrome/Edge en Android y computadora):
      el QR de ARCA trae CUIT del emisor, tipo, punto de venta, número, fecha, total y CAE (dato fiscal, no se adivina).
   2) Con una foto: busca el QR en la imagen entera, achicada y por partes (en fotos grandes el lector a veces no lo ve).
   3) PDF con texto: sólo toma un dato si está con su etiqueta («Importe Total:», «Fecha de Emisión:», «Punto de Venta:»…);
      nunca toma el CUIT del propio comercio como si fuera el del proveedor.
   4) En la revisión, cada dato dice de dónde salió: «✅ QR de ARCA» o «⚠️ texto: revisá».
   La IA en la nube queda apagada (cuesta por uso y no está instalada). */
const FQ_TIPOS={1:['Factura','A'],2:['Nota de débito','A'],3:['Nota de crédito','A'],4:['Recibo','A'],6:['Factura','B'],7:['Nota de débito','B'],8:['Nota de crédito','B'],9:['Recibo','B'],11:['Factura','C'],12:['Nota de débito','C'],13:['Nota de crédito','C'],15:['Recibo','C'],51:['Factura','M'],52:['Nota de débito','M'],53:['Nota de crédito','M'],201:['Factura','A'],206:['Factura','B'],211:['Factura','C'],203:['Nota de crédito','A'],208:['Nota de crédito','B'],213:['Nota de crédito','C']};
const fqOwnCuit=()=>String((S.tenant&&S.tenant.cuit)||'').replace(/\D/g,'');
/* QR de ARCA: https://www.afip.gob.ar/fe/qr/?p=<base64 JSON> (también arca.gob.ar). Se valida que sea de ARCA y que el JSON tenga lo mínimo. */
facParseQr=function(raw){try{const u=new URL(String(raw).trim());if(!/(^|\.)(afip|arca)\.gob\.ar$/i.test(u.hostname))return null;const p=u.searchParams.get('p');if(!p)return null;
 let b=p.replace(/-/g,'+').replace(/_/g,'/').replace(/\s/g,'');while(b.length%4)b+='=';const j=JSON.parse(decodeURIComponent(escape(atob(b))));
 const cuit=String(j&&j.cuit||'').replace(/\D/g,'');if(cuit.length!==11||!(+j.importe>=0))return null;const T=FQ_TIPOS[+j.tipoCmp]||['Factura',''];
 const f=String(j.fecha||'');const fecha=/^\d{4}-\d{2}-\d{2}/.test(f)?f.slice(0,10):(/^\d{8}$/.test(f)?f.slice(0,4)+'-'+f.slice(4,6)+'-'+f.slice(6,8):'');
 return{src:'QR fiscal de ARCA',cuit,tipo:T[0],letra:T[1],pto:String(+j.ptoVta||''),nro:String(+j.nroCmp||''),fecha,total:Math.round((+j.importe||0)*100),cae:String(j.codAut||''),moneda:String(j.moneda||'PES'),
  qrKeys:['cuit','tipo','pto','nro','fecha','total']};}catch(e){return null;}};
async function fqDetect(src){const bd=new BarcodeDetector({formats:['qr_code']});const r=await bd.detect(src);for(const x of r){const q=facParseQr(x.rawValue);if(q)return q;}return null;}
facQrFromImage=async function(file){try{if(!('BarcodeDetector' in window))return null;const bm=await createImageBitmap(file);
 let q=await fqDetect(bm).catch(()=>null);if(q)return q;
 const W=bm.width,H=bm.height;const tries=[[0,0,W,H,1600],[0,0,W,H,1000],[0,H*.45,W,H*.55,1400],[W*.4,H*.5,W*.6,H*.5,1200],[0,H*.5,W*.6,H*.5,1200],[0,0,W,H*.5,1400]];
 for(const [x,y,w,h,mx] of tries){const s=Math.min(1,mx/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(bm,x,y,w,h,0,0,c.width,c.height);
  q=await fqDetect(c).catch(()=>null);if(q)return q;}}catch(e){}return null;};
/* Texto del PDF: sólo con etiqueta. Nada de «el primer número que aparece». */
facParseText=function(t){if(!t||t.length<20)return null;const T=t.replace(/\s+/g,' ');const r={src:'texto del PDF',txtKeys:[]};const own=fqOwnCuit();const k=x=>r.txtKeys.push(x);
 const cu=[...T.matchAll(/C\.?U\.?I\.?T\.?\s*(?:N[°ºo]\.?\s*)?:?\s*(\d{2})[-\s.]?(\d{8})[-\s.]?(\d)\b/gi)].map(m=>m[1]+m[2]+m[3]).filter(c=>c!==own&&(typeof arcaCuitOk!=='function'||arcaCuitOk(c)));if(cu.length){r.cuit=cu[0];k('cuit');}
 let m=T.match(/\b(FACTURA|NOTA DE CR[EÉ]DITO|NOTA DE D[EÉ]BITO|REMITO)\b\s*(?:COD\.?\s*\d+\s*)?\b([ABCM])\b/i)||T.match(/\b([ABCM])\b\s*(?:COD\.?\s*\d+\s*)?\b(FACTURA|NOTA DE CR[EÉ]DITO|NOTA DE D[EÉ]BITO|REMITO)\b/i);
 if(m){const w=/[ABCM]/.test(m[1])&&m[1].length===1?m[2]:m[1],l=m[1].length===1?m[1]:m[2];r.tipo=/CR/i.test(w)?'Nota de crédito':/D[EÉ]B/i.test(w)?'Nota de débito':/REM/i.test(w)?'Remito':'Factura';r.letra=l.toUpperCase();k('tipo');}
 m=T.match(/Punto de Venta:?\s*(\d{1,5})\s*Comp\.?\s*Nro:?\s*(\d{1,8})/i)||T.match(/(?:Comprobante|Comp\.|N[°º]|Nro\.?)\s*:?\s*(\d{4,5})\s*-\s*(\d{8})\b/i);if(m){r.pto=String(+m[1]);r.nro=String(+m[2]);k('pto');k('nro');}
 m=T.match(/Fecha de Emisi[oó]n:?\s*(\d{2})\/(\d{2})\/(\d{4})/i);if(m){r.fecha=m[3]+'-'+m[2]+'-'+m[1];k('fecha');}
 m=T.match(/Importe Total:?\s*\$?\s*([\d.,]+)/i)||T.match(/\bTOTAL\s*(?:A PAGAR|\$)\s*:?\s*\$?\s*([\d.,]+)/i);if(m){r.total=facNum(m[1]);k('total');}
 m=T.match(/Importe Neto Gravado:?\s*\$?\s*([\d.,]+)/i);if(m){r.neto=facNum(m[1]);k('neto');}
 m=T.match(/IVA\s*(?:21|10[.,]5|27)\s*%:?\s*\$?\s*([\d.,]+)/i);if(m){r.iva=facNum(m[1]);k('iva');}
 m=T.match(/Raz[oó]n Social:?\s*([^:]{3,60}?)\s+(?:Domicilio|Fecha|CUIT|Condici)/i);if(m){r.razon=m[1].trim();k('razon');}
 return r.txtKeys.length?r:null;};
/* La IA no está instalada: no se intenta (evita errores y datos mezclados). */
facAiCfg=function(){return{on:false};};
/* ---------- cámara en vivo ---------- */
let fqStream=null,fqTimer=0;
function fqStop(){clearInterval(fqTimer);fqTimer=0;try{fqStream&&fqStream.getTracks().forEach(t=>t.stop());}catch(e){}fqStream=null;}
async function fqScan(){if(!('BarcodeDetector' in window)||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return toast('Este navegador no lee QR con la cámara. Usá Chrome en el celular Android, o sacá una foto de la factura.',1);
 const w=modal('Escaneá el QR de la factura',`<p class="sm" style="margin-top:0">Apuntá la cámara al <b>código QR</b> de la factura (abajo, cerca del CAE). Se lee solo.</p>
  <div class="fq-cam"><video id="fq-v" playsinline muted autoplay></video><div class="fq-frame" aria-hidden="true"></div></div><p id="fq-s" class="sm mut" aria-live="polite">Abriendo la cámara…</p>`,{okText:'Cancelar',noCancel:true,onOk:()=>{fqStop();}});
 const ov=w.closest('.ov')||w;new MutationObserver((_,o)=>{if(!document.body.contains(ov)){fqStop();o.disconnect();}}).observe(document.body,{childList:true,subtree:true});
 const v=w.querySelector('#fq-v'),st=w.querySelector('#fq-s');
 try{fqStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});v.srcObject=fqStream;await v.play().catch(()=>{});}
 catch(e){st.textContent='No se pudo abrir la cámara: permití el acceso a la cámara en el navegador y probá de nuevo.';return;}
 st.textContent='Buscando el QR…';const bd=new BarcodeDetector({formats:['qr_code']});let busy=false,seen='';
 fqTimer=setInterval(async()=>{if(busy||!v.videoWidth)return;busy=true;try{const r=await bd.detect(v);for(const x of r){const q=facParseQr(x.rawValue);
   if(q){fqStop();try{navigator.vibrate&&navigator.vibrate(80);}catch(e){}ov.remove();fqOpenReview(q);return;}
   if(x.rawValue&&x.rawValue!==seen){seen=x.rawValue;st.textContent='Ese QR no es el fiscal de ARCA. Buscá el QR de la factura (junto al CAE).';}}}catch(e){}busy=false;},300);}
function fqOpenReview(q,file){const url=file?URL.createObjectURL(file):'';
 facS=Object.assign({cuit:'',razon:'',tipo:'Factura',letra:'',pto:'',nro:'',fecha:'',neto:0,iva:0,otros:0,total:0,lines:[],src:'a mano'},q,{url,isPdf:false,noImg:!file,tries:['QR fiscal: leído con la cámara'],name:file?file.name:'QR'});facReview();}
/* ---------- pantalla de carga ---------- */
A.facLoad=()=>{if(!can('purchases'))return toast('Sin permiso',1);const cam='BarcodeDetector' in window;
 const w=modal('Cargar factura de proveedor',`<div class="fq-opts">
  <button type="button" class="btn gold fq-big" data-fq="scan" ${cam?'':'disabled'}>📷 Escanear el QR de la factura<small>${cam?'Lo más rápido y seguro: los datos vienen de ARCA':'Necesita Chrome o Edge (en Android o compu)'}</small></button>
  <label class="btn fq-big" for="fac-f">🖼️ Foto o PDF de la factura<small>Busca el QR en la foto o lee el texto del PDF</small></label>
  <input id="fac-f" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" style="position:absolute;width:1px;height:1px;opacity:0">
  <button type="button" class="btn ghost fq-big" data-fq="hand">✍️ Cargar a mano<small>Si la factura no tiene QR</small></button></div>
  <p class="sm mut">Nada se guarda sin que lo revises. El sistema nunca completa un dato que no pudo leer con seguridad.</p><div id="fac-st" aria-live="polite"></div>`,{okText:'Cerrar',noCancel:true});
 const ov=w.closest('.ov')||w;
 w.querySelector('[data-fq=scan]').addEventListener('click',()=>{ov.remove();fqScan();});
 w.querySelector('[data-fq=hand]').addEventListener('click',()=>{ov.remove();fqOpenReview({src:'a mano'});});
 w.querySelector('#fac-f').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const st=w.querySelector('#fac-st');
  if(f.size>FAC_MAX)return st.innerHTML='<div class="warnbox sm">El archivo pesa más de 5 MB.</div>';
  if(!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)&&!/\.pdf$/i.test(f.name))return st.innerHTML='<div class="warnbox sm">Formato no admitido: JPG, PNG, WEBP o PDF.</div>';
  facRead(f,w);});};
/* ---------- revisión: de dónde salió cada dato ---------- */
{const _fr=facReview;facReview=function(){const d=facS;const r=_fr.apply(this,arguments);try{const ov=[...document.querySelectorAll('#modal-root .ov')].pop();if(!ov||!d)return r;
 const map={cuit:'fv-cuit',tipo:'fv-tipo',pto:'fv-pto',nro:'fv-nro',fecha:'fv-f',total:'fv-t',neto:'fv-n',iva:'fv-i',razon:'fv-rs'};
 const tag=(id,h)=>{const l=ov.querySelector('label[for="'+id+'"]');if(l&&!l.querySelector('.fq-src'))l.insertAdjacentHTML('beforeend',' '+h);};
 (d.qrKeys||[]).forEach(k=>map[k]&&tag(map[k],'<span class="fq-src ok">✅ QR de ARCA</span>'));
 (d.txtKeys||[]).forEach(k=>map[k]&&!(d.qrKeys||[]).includes(k)&&tag(map[k],'<span class="fq-src warn">⚠️ texto: revisá</span>'));
 if(d.noImg){const im=ov.querySelector('img[alt="Foto de la factura"]');const box=im?im.parentElement:null;if(box){im.remove();const pm=[...box.querySelectorAll('p.sm.mut')].find(x=>/compará con la imagen/.test(x.textContent));if(pm)pm.remove();box.insertAdjacentHTML('afterbegin',`<div class="card fq-qrok"><b>${d.qrKeys?'✅ Datos del QR fiscal de ARCA':'✍️ Carga a mano'}</b>${d.cae?`<p class="sm">CAE ${esc(d.cae)}</p>`:''}<p class="sm mut">${d.qrKeys?'El QR no trae la razón social ni los productos: si el proveedor ya está cargado se completa solo; los productos los elegís en la carga de remito.':'Completá los datos de la factura.'}</p></div>`);}}
 if(d.cae){const o=ov.querySelector('#fv-w');if(o)o.insertAdjacentHTML('beforebegin','<p class="sm">CAE: <b>'+esc(d.cae)+'</b></p>');}}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
.fq-opts{display:flex;flex-direction:column;gap:.6rem;margin:.2rem 0 .6rem}
.fq-big{display:flex;flex-direction:column;align-items:flex-start;gap:.15rem;min-height:64px;padding:.7rem 1rem;font-size:16px;font-weight:700;text-align:left;margin:0;cursor:pointer}
.fq-big small{font-weight:400;font-size:12.5px;opacity:.85}
.fq-cam{position:relative;width:100%;aspect-ratio:3/4;max-height:62vh;background:#000;border-radius:14px;overflow:hidden}
.fq-cam video{width:100%;height:100%;object-fit:cover}
.fq-frame{position:absolute;inset:18% 14%;border:3px solid rgba(255,255,255,.9);border-radius:14px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}
.fq-src{font-size:11px;font-weight:700;padding:.05rem .4rem;border-radius:999px;margin-left:.2rem;white-space:nowrap}
.fq-src.ok{background:#e3f4e8;color:#15603a}.fq-src.warn{background:#fff3d6;color:#7a4b00}
`;document.head.appendChild(st);})();
