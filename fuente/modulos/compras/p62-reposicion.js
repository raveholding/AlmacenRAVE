/* =====================================================================
   V27.92 · COMPRAR CON EL CELULAR (escáner de reposición mayorista) — módulo «repesc», se prende y apaga en Módulos
   En el pasillo del mayorista: se apunta al código de barras (o se saca una foto) y aparece la ficha para decidir: stock, cuántos días
   dura, lo ya pedido, vencimientos, último costo, margen con el costo de hoy y cuánto conviene llevar. Arma un borrador que después se
   guarda como orden de compra de siempre.
   · Todo se calcula en el teléfono con los datos ya bajados: funciona sin señal. Sólo guardar la orden y la lectura de fotos con IA
     necesitan internet. El borrador es por usuario y queda en el estado cifrado del equipo (S.repoDraft).
   · NO cambia stock, costos ni precios del inventario: eso pasa al cargar el remito, como siempre.
   · En el producto se agregan dos datos opcionales: bulto (unidades por bulto) y codes [{c,u}] (códigos extra: c = código, u = unidades).
   · Costos y márgenes: sólo con el permiso «view_cost».
   ===================================================================== */
if(typeof GI_MODS!=='undefined')GI_MODS.push({k:'repesc',t:'Comprar con el celular (escáner de reposición)',d:'En el mayorista, apuntá al código de barras o sacá una foto y mirá stock, días que dura, vencimientos, último costo y margen. Arma la orden de compra, también sin señal.',plan:'mayorista',scr:'repesc'});
const rpOn=()=>typeof giOn==='function'&&giOn('repesc');
{const _i=typeof asisInit==='function'?asisInit:null;const ini=()=>{try{const c=giCfg();if(c.repesc===undefined&&IS_CLIENT)c.repesc=1;}catch(e){}};if(_i)asisInit=function(){const r=_i.apply(this,arguments);ini();return r;};
 const _s=showPanel;showPanel=function(){ini();return _s.apply(this,arguments);};}
const RP={pid:'',code:'',met:'ean',modo:'u',q:1,cost:null,stream:null,t:0,foto:'',cand:null,ia:null,last:'',gone:0,t0:0,calc:null,calcAt:0,msg:''};
const rpUid=()=>user?String(user.id||user.name||'x'):'x';
function rpD(){const D=S.repoDraft||(S.repoDraft={});const k=rpUid();return D[k]||(D[k]={items:[],ts:now()});}
const rpItem=pid=>rpD().items.find(i=>i.pid===pid);
const rpCv=()=>can('view_cost');
const rpN=(n,d)=>numAR(Math.round(n*1000)/1000,d===undefined?(n%1?1:0):d);
const rpUn=p=>p.unit==='kg'?'Kg.':p.unit==='l'?'Lt.':'u.';
/* unidades por bulto: lo guardado en el producto; si no, la presentación mayorista más chica */
const rpBulto=p=>{const i=rpItem(p.id);if(RP.pid===p.id&&RP.b>0)return RP.b;if(i&&i.b>0)return i.b;if(+p.bulto>0)return +p.bulto;const k=(Array.isArray(p.pres)?p.pres:[]).filter(x=>x&&x.qty>1).sort((a,b)=>a.qty-b.qty)[0];return k?+k.qty:0;};
/* ---------- ventas de 30 días, compras y pedidos ---------- */
function rpCalc(){if(RP.calc&&now()-RP.calcAt<6e4)return RP.calc;const t=now(),d0=t-30*864e5,q={};let old=t;
 for(const s of S.sales){if(s.status==='anulada'||s.status==='rechazada'||!(s.ts>0))continue;if(s.ts<old)old=s.ts;if(s.ts<d0)continue;
  for(const it of s.items||[]){if(Array.isArray(it.kit)&&it.kit.length)it.kit.forEach(k=>{q[k.pid]=(q[k.pid]||0)+it.qty*k.qty;});else q[it.pid]=(q[it.pid]||0)+(+it.qty||0);}}
 const tr={},lc={};(S.pOrders||[]).filter(o=>o.estado==='Solicitada').forEach(o=>(o.items||[]).forEach(i=>{tr[i.pid]=(tr[i.pid]||0)+(+i.qty||0);}));
 (S.receipts||[]).forEach(r=>(r.items||[]).forEach(i=>{const ts=r.ts||0;if(i.cost>0&&(!lc[i.pid]||ts>lc[i.pid].ts))lc[i.pid]={ts,cost:i.cost,prov:(cmpProv(r.provId)||{}).razon||''};}));
 RP.calc={q,tr,lc,dias:Math.max(1,Math.min(30,Math.ceil((t-Math.max(old,d0))/864e5)))};RP.calcAt=t;return RP.calc;}
function rpCtx(p){const C=rpCalc(),st=+p.stock||0,v=C.q[p.id]||0,prom=v/C.dias,tr=C.tr[p.id]||0,b=rpBulto(p);
 const dias=prom>0?Math.max(0,st)/prom:null;const lt=typeof ltState==='function'&&ltOn(p)?ltState(p):null;const falta=Math.max(0,prom*14-Math.max(0,st)-tr);
 const sug=p.unit==='u'?(b>1?Math.ceil(falta/b-.15)*b:Math.ceil(falta)):Math.round(falta*10)/10;
 return{st,v,prom,tr,b,dias,sem:dias===null?'':dias<3?'bad':dias<=7?'warn':'ok',lt,sug:Math.max(0,sug),lc:C.lc[p.id]||null,ventana:C.dias};}
/* ---------- códigos ---------- */
function rpFind(code){code=String(code||'').trim();if(!code)return null;const A0=S.products.filter(p=>!p.archived);
 let p=A0.find(x=>x.barcode&&String(x.barcode)===code);if(p)return{p,u:1};
 for(const x of A0){const k=(x.codes||[]).find(k=>k&&k.c===code);if(k)return{p:x,u:+k.u||1};}
 for(const x of A0){const k=(Array.isArray(x.pres)?x.pres:[]).find(k=>k&&k.barcode&&String(k.barcode)===code);if(k)return{p:x,u:+k.qty||1};}
 const alt=code.length===12?'0'+code:code.length===13&&code[0]==='0'?code.slice(1):'';if(alt){p=A0.find(x=>x.barcode&&String(x.barcode)===alt);if(p)return{p,u:1};}
 try{const w=pwCode(code);if(w.bulto){p=A0.find(x=>x.barcode&&String(x.barcode)===w.code);if(p)return{p,u:rpBulto(p)||1,caja:1};}}catch(e){}
 return null;}
/* los códigos extra también sirven en Vender (sólo si el código no es de otro producto) */
{const _a=addByCode;addByCode=function(code){const c=String(code||'').trim();if(c&&!S.products.some(p=>p.active&&p.barcode===c)){const p=S.products.find(x=>x.active&&!x.archived&&(x.codes||[]).some(k=>k&&k.c===c));
  if(p){const u=+p.codes.find(k=>k.c===c).u||1;if(u>1&&!canOver(p)&&u>p.stock){toast('Sin stock suficiente de '+p.name,1);return true;}for(let i=0;i<Math.min(u,1);i++)A.padd({dataset:{id:p.id}});
   if(u>1){const l=pos.lines.filter(x=>x.pid===p.id).pop();if(l){l.qty=Math.round((l.qty+u-1)*1000)/1000;posCart();}}return true;}}
 return _a.apply(this,arguments);};}
/* ---------- parecido por texto (foto o nombre escrito) ---------- */
const rpNorm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d),(\d)/g,'$1.$2');
function rpMed(t){const m=/(\d+(?:\.\d+)?)\s*(ml|cc|cm3|litros?|lts?|l|kilos?|kgs?|k|gramos?|grs?|g)\b/.exec(rpNorm(t));if(!m)return 0;const v=+m[1],u=m[2];return Math.round(/^(l|lt)/.test(u)||/^k/.test(u)?v*1000:v);}
const RP_STOP=new Set(['de','la','el','los','las','con','sin','para','por','und','unidad','unidades','un','una','y','a','en','x','gr','grs','ml','cc','lt','lts','kg','g','l','contenido','neto','industria','argentina']);
const rpTok=t=>[...new Set(rpNorm(t).replace(/[^a-z0-9. ]/g,' ').split(/\s+/).map(w=>w.replace(/^\.+|\.+$/g,'')).filter(w=>w.length>1&&!RP_STOP.has(w)&&!/^\d+(\.\d+)?(ml|cc|l|lt|lts|g|gr|grs|kg|k)?$/.test(w)))];
function rpParecidos(q,extra){const Q=rpTok(q),X=new Set([...Q,...rpTok(extra||'')]);if(!X.size)return[];const mq=rpMed(q)||rpMed(extra),hit=(w,Z)=>{for(const z of Z)if(z===w||(w.length>3&&z.length>3&&(z.startsWith(w)||w.startsWith(z))))return 1;return 0;};
 return S.products.filter(p=>!p.archived&&p.active!==false&&!isKit(p)).map(p=>{const T=rpTok([p.name,p.sub,p.marca].join(' '));if(!T.length)return null;const cp=T.filter(w=>hit(w,X)).length/T.length;if(!cp)return null;
   const cq=Q.length?Q.filter(w=>hit(w,T)).length/Q.length:cp;let c=.6*cp+.4*cq;const mp=rpMed([p.name,p.sub].join(' '));if(mq&&mp)c=Math.abs(mq-mp)/Math.max(mq,mp)<.03?Math.min(1,c+.08):c*.6;else if(mq||mp)c*=.92;return{p,c:Math.round(c*100)/100};}).filter(x=>x&&x.c>=.3).sort((a,b)=>b.c-a.c).slice(0,3);}
/* ---------- cámara ---------- */
const rpCamOk=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function rpBeep(ok){if(typeof esBeep==='function')return esBeep(ok);try{navigator.vibrate&&navigator.vibrate(80);}catch(e){}}
function rpStop(){clearInterval(RP.t);RP.t=0;try{RP.stream&&RP.stream.getTracks().forEach(t=>t.stop());}catch(e){}RP.stream=null;}
function rpCerrar(){rpStop();const o=$('#rp-ov');if(o)o.remove();document.documentElement.classList.remove('rp-abierto');if(curScreen==='repesc')rerender();}
A.rpCerrar=()=>rpCerrar();
let rpBD=null;async function rpLeer(v){if('BarcodeDetector' in window){if(!rpBD){let f=typeof ES_FMT!=='undefined'?ES_FMT:['ean_13','ean_8','upc_a','code_128','qr_code'];try{const s=await BarcodeDetector.getSupportedFormats();f=f.filter(x=>s.includes(x));}catch(e){}rpBD=f.length?new BarcodeDetector({formats:f}):0;}
  if(rpBD){const r=await rpBD.detect(v);return r.length?String(r[0].rawValue||'').trim():'';}}
 if(typeof VBLector==='undefined')return'';const W=v.videoWidth||v.width,H=v.videoHeight||v.height,s=Math.min(1,900/W),c=rpLeer.c||(rpLeer.c=document.createElement('canvas'));const h0=H*.5;c.width=Math.round(W*s);c.height=Math.round(h0*s);
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,0,(H-h0)/2,W,h0,0,0,c.width,c.height);return VBLector.leer(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);}
A.rpAbrir=async()=>{if(!can('purchases'))return toast('Tu rol no puede cargar compras.',1);if($('#rp-ov'))return;RP.pid='';RP.cand=null;RP.foto='';RP.msg='';RP.last='';RP.calc=null;
 const o=document.createElement('div');o.id='rp-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Comprar con el celular');
 o.innerHTML=`<div class="rp-top"><button type="button" class="btn" data-act="rpCerrar" aria-label="Cerrar">✕</button><b class="sp">Reposición</b><span id="rp-net"></span><button type="button" class="btn" data-act="rpLista" id="rp-cnt"></button></div>
 <div class="rp-cam"><video id="rp-v" playsinline muted autoplay></video><div class="rp-guia" aria-hidden="true"></div><p id="rp-st" aria-live="polite">Abriendo la cámara…</p>
  <div class="rp-bts"><button type="button" class="btn" id="rp-luz" hidden aria-pressed="false">🔦 Luz</button><button type="button" class="btn" data-act="rpFoto">📸 Buscar por foto</button><button type="button" class="btn" data-act="rpEscribir">⌨️ Escribir</button></div></div><div id="rp-sh" class="rp-sh"></div>`;
 document.body.appendChild(o);document.documentElement.classList.add('rp-abierto');rpPinta();rpIA();rpCompras();const st=$('#rp-st'),v=$('#rp-v');
 if(!rpCamOk()){st.textContent='Este navegador no deja usar la cámara. Tocá «Escribir».';o.classList.add('sincam');return;}
 try{RP.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});if(!$('#rp-ov'))return rpStop();v.srcObject=RP.stream;await v.play().catch(()=>{});}
 catch(e){st.textContent='No se pudo abrir la cámara: permitila en el navegador, o tocá «Escribir».';o.classList.add('sincam');return;}
 try{const tr=RP.stream.getVideoTracks()[0],cap=tr.getCapabilities?tr.getCapabilities():{};if(cap.focusMode&&cap.focusMode.includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
  if(cap.torch){const b=$('#rp-luz');b.hidden=false;let on=false;b.onclick=()=>{on=!on;tr.applyConstraints({advanced:[{torch:on}]}).catch(()=>{});b.setAttribute('aria-pressed',on);b.classList.toggle('gold',on);};}}catch(e){}
 st.textContent='Apuntá al código de barras';RP.t0=now();RP.gone=0;let busy=false,ult='',veces=0;
 RP.t=setInterval(async()=>{if(!$('#rp-ov'))return rpStop();if(busy||!v.videoWidth||document.hidden||document.querySelector('#modal-root .ov'))return;const a=document.activeElement;if(a&&a.closest&&a.closest('#rp-sh')&&/INPUT|SELECT/.test(a.tagName))return;
  busy=true;try{const c=await rpLeer(v);if(!c){if(++RP.gone>4)RP.last='';if(!RP.pid&&!RP.cand&&now()-RP.t0>4000)st.textContent='¿No lee el código? Tocá «Buscar por foto».';}
   else{RP.gone=0;if(c===ult)veces++;else{ult=c;veces=1;}if(c!==RP.last&&(veces>1||'BarcodeDetector' in window)){RP.last=c;rpCodigo(c);}}}catch(e){}busy=false;},200);};
function rpCodigo(c){const f=rpFind(c);RP.t0=now();RP.code=c;RP.cand=null;RP.foto='';if(f){rpBeep(true);rpVer(f.p,'ean',f.u);}else{rpBeep(false);RP.pid='';RP.msg='nuevo';rpPinta();}}
function rpVer(p,met,u){const it=rpItem(p.id);RP.pid=p.id;RP.met=met;RP.b=0;RP.msg='';RP.cand=met==='foto'?RP.cand:null;const b=rpBulto(p);if(u>1&&u!==b)RP.b=u;
 RP.modo=(u>1||b>1)&&p.unit==='u'?'b':'u';RP.cost=it&&it.cost>0?it.cost:null;const s=$('#rp-st');if(s)s.textContent='Listo. Podés apuntar al siguiente.';rpPinta();}
/* ---------- foto ---------- */
function rpCuadro(max,cal){const v=$('#rp-v');if(!v||!v.videoWidth)return'';const s=Math.min(1,max/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*s);c.height=Math.round(v.videoHeight*s);c.getContext('2d').drawImage(v,0,0,c.width,c.height);return c.toDataURL('image/jpeg',cal);}
const rpFn=b=>hreq('/functions/v1/asistente',{method:'POST',fn:true,body:Object.assign({comercio:cl.comercio.id},b)});
async function rpIA(){if(RP.ia!==null||typeof CLOUD==='undefined'||!CLOUD.on||!cl.ready)return;try{const j=await rpFn({accion:'estado'});RP.ia=!!(j&&j.ia&&j.foto);}catch(e){}}
async function rpCompras(){try{if(typeof cmpCloud==='function'&&cmpCloud()&&navigator.onLine!==false){await CMP.load();RP.calc=null;if($('#rp-ov')&&RP.pid&&!rpEdit())rpPinta();}}catch(e){}}
const rpEdit=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#rp-sh')&&/INPUT|SELECT/.test(a.tagName));};
A.rpFoto=async()=>{RP.foto=rpCuadro(800,.75);if(!RP.foto)return A.rpEscribir();RP.pid='';RP.code='';RP.cand=null;try{navigator.vibrate&&navigator.vibrate(40);}catch(e){}
 if(RP.ia&&navigator.onLine!==false){RP.msg='leyendo';rpPinta();const foto=RP.foto;
  try{const j=await rpFn({accion:'foto',imagen:foto});if(RP.foto!==foto)return;const d=j&&j.datos||{};const q=[d.marca,d.producto,d.variante,d.contenido].filter(Boolean).join(' ');RP.leido=q;const L=rpParecidos(q,d.texto);
   if(L[0]&&L[0].c>=.85&&!(L[1]&&L[0].c-L[1].c<.06)){RP.cand=L;RP.conf=L[0].c;rpBeep(true);return rpVer(L[0].p,'foto',1);}
   RP.cand=L.filter(x=>x.c>=.5);RP.msg='foto';RP.q0=q;return rpPinta();}catch(e){if(RP.foto!==foto)return;RP.msg='foto';RP.q0='';toast('No se pudo leer la foto: '+errTxt(e)+' Buscalo por nombre.',1);return rpPinta();}}
 RP.msg='foto';RP.q0='';rpPinta();setTimeout(()=>{const i=$('#rp-q');if(i)i.focus();},50);};
A.rpEscribir=()=>{RP.pid='';RP.cand=null;RP.foto='';RP.msg='foto';RP.q0='';rpPinta();setTimeout(()=>{const i=$('#rp-q');if(i)i.focus();},50);};
A.rpEste=el=>{const p=prod(el.dataset.id);if(p){rpBeep(true);const f=RP.foto,c=RP.cand;rpVer(p,f?'foto':'nombre',1);RP.foto=f;RP.cand=c;RP.conf=0;rpPinta();}};
A.rpOtros=()=>{const L=(RP.cand||[]).filter(x=>x.p.id!==RP.pid);RP.pid='';RP.cand=L;RP.msg='foto';RP.q0=RP.leido||'';rpPinta();};
/* foto chica para el producto, sólo si no tiene */
async function rpFotoProd(p,src){if(!src||p.img||!can('edit_products'))return;try{const im=new Image();await new Promise((r,x)=>{im.onload=r;im.onerror=x;im.src=src;});const l=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=360;c.getContext('2d').drawImage(im,(im.width-l)/2,(im.height-l)/2,l,l,0,0,360,360);
  p.img=c.toDataURL('image/webp',.72);p.imgOff=false;p.imgTs=Date.now();audit('FOTO_PRODUCTO',p.name+' · foto tomada en la reposición');save();toast('Foto guardada en '+p.name);rpPinta();}catch(e){toast('No se pudo guardar la foto.',1);}}
A.rpUsarFoto=()=>{const p=prod(RP.pid);if(p)rpFotoProd(p,RP.foto);};
/* ---------- alta y códigos extra ---------- */
A.rpNuevo=()=>{if(!can('edit_products'))return toast('Tu rol no puede crear productos. Anotalo y cargalo después.',1);const foto=RP.foto,code=RP.code,nom=RP.leido||RP.q0||'';
 pEditAfter=np=>{if(foto)rpFotoProd(np,foto);RP.calc=null;rpVer(np,code?'ean':'nombre',1);toast('Producto creado: '+np.name);};
 A.pedit({dataset:{id:''}});const b=$('#pm-b'),n=$('#pm-n');if(b&&code)b.value=code;if(n&&nom)n.value=nom.charAt(0).toUpperCase()+nom.slice(1);};
function rpVincular(p,code){const w=modal('Sumar un código a '+pfull(p),`<label for="rp-vc">Código</label><input id="rp-vc" inputmode="numeric" autocomplete="off" maxlength="40" value="${esc(code||'')}"><label for="rp-vu">¿Cuántas unidades trae ese código?</label><input id="rp-vu" inputmode="numeric" autocomplete="off" value="1"><p class="sm mut">1 si es la unidad. Si es la caja o el pack, poné cuántas unidades trae: al leerlo en Vender suma esa cantidad.</p>`,
 {okText:'Guardar código',onOk:w=>{const c=val('rp-vc').trim(),u=parseInt(val('rp-vu'),10);if(!/^[\w.\-]{4,40}$/.test(c))return w._err('Ese código no es válido.'),false;if(!(u>=1&&u<=9999))return w._err('Escribí cuántas unidades trae.'),false;const f=rpFind(c);if(f&&!f.caja)return w._err('Ese código ya es de «'+pfull(f.p)+'».'),false;
  p.codes=(p.codes||[]).concat([{c,u}]).slice(-20);if(u>1&&!(+p.bulto>0))p.bulto=u;audit('CODIGO_EXTRA',pfull(p)+' · '+c+' ×'+u);save();rpVer(p,'ean',u);toast('Código guardado');}});return w;}
A.rpVincular=()=>{if(!can('edit_products'))return toast('Tu rol no puede cambiar productos.',1);const p=prod(RP.pid);if(p)rpVincular(p,rpFind(RP.code)?'':RP.code);};
A.rpVincularA=()=>{if(!can('edit_products'))return toast('Tu rol no puede cambiar productos.',1);const code=RP.code;const w=modal('¿De qué producto es el código '+code+'?',`<label for="rp-vq">Buscar producto</label><input id="rp-vq" autocomplete="off" placeholder="Nombre o marca"><div id="rp-vl" class="rp-lis"></div>`,{ok:false,cancelText:'Cerrar'});
 $('#rp-vq',w).addEventListener('input',e=>{$('#rp-vl',w).innerHTML=rpBuscar(e.target.value).map(p=>`<button type="button" class="btn" data-v="${esc(p.id)}">${esc(pfull(p))}</button>`).join('');});
 $('#rp-vl',w).addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){w.remove();rpVincular(prod(b.dataset.v),code);}});};
const rpBuscar=q=>{q=String(q||'').trim();if(q.length<2)return[];const Q=invQueryParse(q);const L=S.products.filter(p=>p.active!==false&&!p.archived&&!isKit(p)&&prodMatch(p,Q)).slice(0,6);return L.length?L:rpParecidos(q).map(x=>x.p);};
/* ---------- cantidades y costo ---------- */
const rpCosto=p=>RP.cost!==null?RP.cost:(rpItem(p.id)||{}).cost||(rpCalc().lc[p.id]||{}).cost||+p.cost||0;
function rpPone(p,u,suma){const L=rpD().items;let i=rpItem(p.id);if(!i){if(L.length>=200){toast('El borrador llegó a 200 productos: guardalo y empezá otro.',1);return;}i={pid:p.id,q:0,ts:now(),m:RP.met};L.push(i);}
 i.q=Math.max(0,Math.round((suma?i.q+u:u)*1000)/1000);i.b=rpBulto(p)||0;i.cost=rpCosto(p);i.sin=0;i.ts=now();rpD().ts=now();if(!i.q)L.splice(L.indexOf(i),1);save();}
A.rpMas=el=>{const p=prod(RP.pid);if(!p)return;const b=rpBulto(p);rpPone(p,RP.modo==='b'&&b>1?b:1,true);try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}rpPinta();};
A.rpMenos=()=>{const p=prod(RP.pid),i=p&&rpItem(p.id);if(!i)return;const b=rpBulto(p),u=RP.modo==='b'&&b>1?b:1;rpPone(p,Math.max(0,i.q-u));rpPinta();};
A.rpSug=()=>{const p=prod(RP.pid);if(p){rpPone(p,rpCtx(p).sug);rpPinta();}};
A.rpModo=el=>{RP.modo=el.dataset.m;rpPinta();};
A.rpSin=()=>{const p=prod(RP.pid);if(!p)return;let i=rpItem(p.id);if(i&&i.sin){rpD().items=rpD().items.filter(x=>x!==i);}else{if(!i){i={pid:p.id,q:0,ts:now(),m:RP.met};rpD().items.push(i);}i.q=0;i.sin=1;}save();rpPinta();};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#rp-sh'))return;const p=prod(RP.pid);
 if(t.id==='rp-cq'&&p){const n=parseNum(t.value);if(!(n>=0))return toast('Cantidad inválida.',1);const b=rpBulto(p);if(p.unit==='u'&&n%1)return toast('Este producto va por unidad entera.',1);rpPone(p,RP.modo==='b'&&b>1?n*b:n);rpPinta();}
 if(t.id==='rp-b'&&p){const n=parseInt(t.value,10);if(!(n>=1&&n<=9999))return toast('Escribí cuántas unidades trae el bulto.',1);RP.b=n;RP.modo=n>1?'b':'u';if(can('edit_products')&&+p.bulto!==n){p.bulto=n;audit('BULTO_PRODUCTO',pfull(p)+' · '+n+' por bulto');}const i=rpItem(p.id);if(i)i.b=n;save();rpPinta();}
 if(t.id==='rp-c'&&p){const c=cents(t.value),b=rpBulto(p);if(!(c>0)){RP.cost=null;return rpPinta();}RP.cost=Math.round(RP.modo==='b'&&b>1?c/b:c);const i=rpItem(p.id);if(i&&i.q){i.cost=RP.cost;save();}rpPinta();}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='rp-q'){const v=t.value.trim();const f=/^\d{6,}$/.test(v)?rpFind(v):null;RP.q0=v;$('#rp-ql').innerHTML=(f?[f.p]:rpBuscar(v)).map(rpFila).join('')||(v.length>1?'<p class="sm mut">Sin resultados.</p>':'');}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&/^rp-(q|cq|c|b)$/.test(e.target.id||'')){e.preventDefault();e.target.blur();}else if(e.key==='Escape'&&$('#rp-ov')&&!document.querySelector('#modal-root .ov'))rpCerrar();});
/* ---------- ficha ---------- */
const rpImg=p=>p.img?`<img src="${esc(p.img)}" alt="">`:`<span class="rp-ini" aria-hidden="true">${esc(p.name.charAt(0).toUpperCase())}</span>`;
function rpFila(p){const c=rpCtx(p);return`<button type="button" class="rp-fila" data-act="rpEste" data-id="${esc(p.id)}">${rpImg(p)}<span><b>${esc(pfull(p))}</b><small>Stock ${rpN(c.st)} ${rpUn(p)} · ${money(p.price)}</small></span></button>`;}
const rpBul=(n,b,u)=>rpN(n)+' '+u+(b>1&&u==='u.'?' / '+rpN(Math.round(n/b*10)/10)+' bultos':'');
function rpFicha(p){const c=rpCtx(p),i=rpItem(p.id),b=c.b,u=rpUn(p),bul=RP.modo==='b'&&b>1,cv=rpCv(),lt=c.lt,cost=rpCosto(p),ref=(c.lc&&c.lc.cost)||+p.cost||0;
 const dif=RP.cost!==null&&ref>0?Math.round((RP.cost-ref)/ref*1000)/10:null,mg=p.price>0&&cost>0?Math.round((p.price-cost)/p.price*1000)/10:null;
 const met=RP.met==='foto'?(RP.conf?'📸 Foto · parecido '+Math.round(RP.conf*100)+' %':'📸 Elegido por foto'):RP.met==='ean'?'Código '+esc(RP.code||p.barcode||''):'Buscado por nombre';
 const av=[];if(lt){if(lt.qv>0)av.push(['bad','Vencido: '+rpN(lt.qv)+' '+u]);const n=lt.L.find(l=>ltDays(l.vto)>=0);if(n){const d=ltDays(n.vto);av.push([d<=lt.al?'warn':'','Vence '+(d===0?'hoy':d===1?'mañana':'en '+d+' días')+' ('+dmy(n.vto)+'): '+rpN(n.qty)+' '+u]);}}
 if(c.v===0&&c.st>0)av.push(['warn','No se vendió en '+c.ventana+' días']);else if(c.prom>0&&c.dias>60)av.push(['warn','Rota poco: vendiste '+rpN(c.v)+' en '+c.ventana+' días']);if(i&&i.sin)av.push(['bad','Marcado: no había en el mayorista']);if(cv&&mg!==null&&mg<0)av.push(['bad','Con ese costo perdés plata']);
 return`<div class="rp-id">${rpImg(p)}<div class="sp"><b>${esc(pfull(p))}</b><small>${met}${p.price?' · vendés a '+money(p.price):''}</small></div>${RP.met==='foto'?'<button type="button" class="btn sm" data-act="rpOtros">No es este</button>':''}</div>
 <div class="rp-g"><div><small>Stock</small><b class="${c.st<=0?'neg':''}">${rpBul(c.st,b,u)}</b></div><div><small>Dura</small><b><i class="rp-sem ${c.sem}"></i>${c.dias===null?'sin ventas':c.dias<1?'menos de 1 día':Math.round(c.dias)+(Math.round(c.dias)===1?' día':' días')}${c.sem==='bad'?' · crítico':c.sem==='warn'?' · reponer':''}</b></div><div><small>Ya pedido</small><b>${c.tr?rpBul(c.tr,b,u):'nada'}</b></div></div>
 ${av.length?`<div class="rp-av">${av.map(a=>`<span class="tag ${a[0]}">${esc(a[1])}</span>`).join('')}</div>`:''}
 ${p.unit==='u'?`<div class="rp-l"><div class="rp-seg" role="group" aria-label="Contar por"><button type="button" data-act="rpModo" data-m="u" aria-pressed="${!bul}">Unidad</button><button type="button" data-act="rpModo" data-m="b" aria-pressed="${bul}" ${b>1?'':'disabled'}>Bulto</button></div><label>Bulto de <input id="rp-b" inputmode="numeric" autocomplete="off" value="${b>1?b:''}" placeholder="—" aria-label="Unidades por bulto"> u.</label></div>`:''}
 ${cv?`<div class="rp-l"><label for="rp-c">Costo hoy ${bul?'del bulto':p.unit==='u'?'por unidad':'por '+u}</label><input id="rp-c" inputmode="decimal" autocomplete="off" value="${RP.cost!==null?esc(pesosStr(bul?RP.cost*b:RP.cost)):''}" placeholder="${ref?esc(pesosStr(bul?ref*b:ref)):'$'}"><span class="rp-m">${dif!==null?`<b class="${dif>0?'neg':dif<0?'pos':''}">${dif>0?'▲ +':dif<0?'▼ ':''}${numAR(dif,1)} %</b>`:''}${mg!==null?`<small>Ganás ${numAR(mg,1)} %</small>`:''}</span></div>
 <p class="rp-u">${ref?'Último costo '+money(ref)+(b>1&&p.unit==='u'?' por unidad':'')+(c.lc?' · '+esc(c.lc.prov||'proveedor')+' · '+dmy(dkey(c.lc.ts)):' (del inventario)'):'Sin costo cargado'}</p>`:''}
 <div class="rp-q"><button type="button" class="btn" data-act="rpMenos" aria-label="Sacar ${bul?'un bulto':'uno'}" ${i&&i.q?'':'disabled'}>−</button><label><input id="rp-cq" inputmode="decimal" autocomplete="off" aria-label="Cantidad a comprar" value="${i&&i.q?rpN(bul?i.q/b:i.q):''}" placeholder="0"><small>${bul?'bultos':p.unit==='u'?'unidades':u}${bul&&i&&i.q?' · '+rpN(i.q)+' u.':''}</small></label><button type="button" class="btn gold" data-act="rpMas">+1 ${bul?'bulto':p.unit==='u'?'unidad':u}</button></div>
 <div class="rp-x">${c.sug>0&&(!i||i.q!==c.sug)?`<button type="button" class="btn" data-act="rpSug">Para 14 días: ${rpBul(c.sug,b,u)}</button>`:''}<button type="button" class="btn" data-act="rpSin" aria-pressed="${!!(i&&i.sin)}">${i&&i.sin?'Sí había':'No había'}</button>${can('edit_products')?`<button type="button" class="btn" data-act="rpVincular">Sumar código</button>${RP.foto&&!p.img?'<button type="button" class="btn" data-act="rpUsarFoto">Usar la foto</button>':''}`:''}</div>`;}
function rpTotal(){return rpD().items.reduce((a,i)=>a+Math.round((i.q||0)*(i.cost||0)),0);}
function rpPinta(){const s=$('#rp-sh');if(!s)return;const n=rpD().items.filter(i=>i.q>0).length,on=typeof cl==='undefined'||!CLOUD.on||(cl.online&&navigator.onLine!==false);
 $('#rp-cnt').textContent='🛒 '+n;$('#rp-cnt').setAttribute('aria-label','Ver borrador: '+n+' productos');
 const min=typeof cl!=='undefined'&&cl.lastOk?Math.round((now()-cl.lastOk)/6e4):null;$('#rp-net').innerHTML=on?'<span class="tag ok">En línea</span>':`<span class="tag warn">Sin señal${min!==null?' · datos de hace '+(min<60?min+' min':Math.round(min/60)+' h'):''}</span>`;
 const p=RP.pid&&prod(RP.pid);let h='';
 if(p)h=rpFicha(p);
 else if(RP.msg==='leyendo')h='<p class="rp-c"><b>Leyendo la foto…</b></p>';
 else if(RP.msg==='nuevo')h=`<div class="rp-c"><b>El código ${esc(RP.code)} no está cargado</b><p class="sm mut">Puede ser un producto nuevo, o la caja de uno que ya tenés.</p><div class="rp-x"><button type="button" class="btn gold" data-act="rpNuevo">+ Producto nuevo</button><button type="button" class="btn" data-act="rpVincularA">Es de uno que ya tengo</button></div></div>`;
 else if(RP.msg==='foto')h=`<div class="rp-c">${RP.foto?`<div class="rp-id"><img src="${RP.foto}" alt="Foto tomada"><div class="sp"><b>${RP.cand&&RP.cand.length?'¿Es alguno de estos?':RP.leido&&RP.q0?'No lo encontré: '+esc(RP.leido):'¿Qué producto es?'}</b><small>${RP.ia?'Elegilo o escribí el nombre':'Escribí la marca o el nombre'}</small></div></div>`:''}${(RP.cand||[]).map(x=>rpFila(x.p)).join('')}
  <input id="rp-q" type="search" autocomplete="off" placeholder="Nombre, marca o código" aria-label="Buscar producto" value="${esc(RP.cand&&RP.cand.length?'':RP.q0||'')}"><div id="rp-ql">${RP.q0&&!(RP.cand&&RP.cand.length)?rpBuscar(RP.q0).map(rpFila).join(''):''}</div><div class="rp-x"><button type="button" class="btn" data-act="rpNuevo">+ Producto nuevo</button></div></div>`;
 else h='<p class="rp-c mut">Apuntá a un producto y acá vas a ver si conviene comprarlo.</p>';
 s.innerHTML=h;}
/* ---------- borrador → orden de compra ---------- */
A.rpLista=()=>{rpCerrar();if(curScreen!=='repesc')go('repesc');};
A.rpQuitar=el=>{const D=rpD();D.items=D.items.filter(i=>i.pid!==el.dataset.id);save();rerender();};
A.rpVaciar=()=>confirmBox('Vaciar el borrador','Se borra la lista que armaste en este equipo. El inventario no cambia.',()=>{rpD().items=[];save();rerender();},'Vaciar');
A.rpGuardar=()=>{const L=rpD().items.filter(i=>i.q>0&&prod(i.pid)&&!prod(i.pid).archived);if(!L.length)return toast('El borrador está vacío.',1);const provs=cmpArr('suppliers').filter(s=>s.activo!==false);
 if(!provs.length)return toast('Primero cargá el proveedor en Proveedores y compras.',1);if(cmpCloud()&&navigator.onLine===false)return toast('Sin señal: el borrador queda guardado en este equipo. Guardá la orden cuando vuelva internet.',1);
 const D=rpD(),sin=D.items.filter(i=>i.sin).map(i=>pfull(prod(i.pid)||{name:'?'}));D.key=D.key||cmpKey();
 modal('Guardar como orden de compra',`<label for="rp-pv">¿A quién le comprás?</label><select id="rp-pv">${provs.map(s=>`<option value="${esc(s.id)}" ${s.id===D.prov?'selected':''}>${esc(s.razon)}</option>`).join('')}</select><p><b>${L.length} producto${L.length===1?'':'s'}</b>${rpCv()?' · '+money(rpTotal()):''}</p><p class="sm mut">Queda como borrador en Proveedores y compras. El stock y los costos cambian recién cuando cargás el remito.</p>`,
 {okText:'Guardar orden',onOk:async w=>{D.prov=val('rp-pv');try{await CMP.ocSave({proveedor_id:D.prov,estado:'Borrador',observaciones:('Cargada con el celular.'+(sin.length?' No había: '+sin.join(', '):'')).slice(0,500),items:L.map(i=>({producto_id:i.pid,cantidad:i.q,precio_costo_pactado:c2p(i.cost||0)})),idempotency_key:D.key});
   S.repoDraft[rpUid()]={items:[],ts:now(),prov:D.prov};audit('REPOSICION_ORDEN',L.length+' productos · '+cmpProvName(D.prov));save();toast('Orden guardada en Proveedores y compras');cmpS.tab='oc';cmpS.oest='todas';go('proveedores');return true;}catch(e){w._err(e.message||String(e));return false;}}});};
function rpPantalla(){const D=rpD(),L=D.items.filter(i=>prod(i.pid)),cv=rpCv(),si=L.filter(i=>i.q>0),no=L.filter(i=>i.sin);
 return`<div class="row"><h1 class="sp">Comprar con el celular</h1></div><p class="mut" style="margin-top:0">Apuntá al código en el mayorista y mirá stock, cuánto dura y qué margen te deja.</p>
 <button type="button" class="btn gold rp-big" data-act="rpAbrir">📷 Escanear productos</button>
 <div class="card" style="margin-top:1rem"><div class="row"><h3 class="sp" style="margin:0">Borrador de compra</h3>${cv&&si.length?`<b>${money(rpTotal())}</b>`:''}</div>
 ${si.length?si.map(i=>{const p=prod(i.pid);return`<div class="rp-it">${rpImg(p)}<button type="button" class="rp-nm" data-act="rpEditar" data-id="${esc(p.id)}"><b>${esc(pfull(p))}</b><small>${rpBul(i.q,i.b,rpUn(p))}${cv?i.cost?' · '+money(i.cost)+' c/u · '+money(Math.round(i.q*i.cost)):' · sin costo':''}</small></button><button type="button" class="btn sm" data-act="rpQuitar" data-id="${esc(p.id)}" aria-label="Quitar ${esc(p.name)}">✕</button></div>`;}).join(''):'<p class="mut">Todavía no agregaste productos.</p>'}
 ${no.length?`<p class="sm mut"><b>No había:</b> ${no.map(i=>esc(pfull(prod(i.pid)))).join(', ')}</p>`:''}
 ${si.length||no.length?`<div class="row" style="margin-top:.8rem;flex-wrap:wrap">${si.length?'<button type="button" class="btn gold" data-act="rpGuardar">Guardar como orden de compra</button>':''}<button type="button" class="btn" data-act="rpVaciar">Vaciar</button></div>`:''}</div>`;}
A.rpEditar=async el=>{const p=prod(el.dataset.id);if(!p)return;await A.rpAbrir();RP.code='';rpVer(p,'nombre',1);};
reg('repesc','Comprar con el celular','truck','purchases',rpPantalla,null,'Operación');SCREENS.repesc.show=rpOn;
/* V27.97 · va en «Productos y stock», debajo de Proveedores, con el ícono del celular */
try{if(typeof QS_OF==='object')QS_OF.repesc='Productos y stock';if(typeof QS_EMO==='object')QS_EMO.repesc='📱';if(typeof UX_SEC_OF==='object')UX_SEC_OF.repesc='Productos y stock';}catch(e){}
{const i=NAV.findIndex(x=>x[0]==='proveedores');NAV.splice(i+1,0,['repesc',i>=0?NAV[i][1]:'Productos y stock']);}
{const _c=cmpRender;const nueva=function(){const h=_c.apply(this,arguments);return rpOn()?h.replace('<button class="btn" data-act="cmpOcNew">','<button class="btn" data-act="nav" data-id="repesc">📷 Con el celular</button><button class="btn" data-act="cmpOcNew">'):h;};cmpRender=nueva;if(SCREENS.proveedores)SCREENS.proveedores.render=nueva;}
window.addEventListener('hashchange',()=>{if($('#rp-ov')&&!/repesc/.test(location.hash)){rpStop();$('#rp-ov').remove();document.documentElement.classList.remove('rp-abierto');}});
{const _o=A.logout;A.logout=function(){rpStop();const o=$('#rp-ov');if(o)o.remove();document.documentElement.classList.remove('rp-abierto');RP.ia=null;return _o.apply(this,arguments);};}
document.addEventListener('visibilitychange',()=>{if($('#rp-ov')&&RP.stream&&!document.hidden){const v=$('#rp-v');v&&v.play().catch(()=>{});}});
(function(){const st=document.createElement('style');st.textContent=`
html.rp-abierto,html.rp-abierto body{overflow:hidden}
#rp-ov{position:fixed;inset:0;z-index:90;background:var(--bg);color:inherit;display:flex;flex-direction:column;height:100dvh}
#rp-ov .rp-top{display:flex;align-items:center;gap:.5rem;padding:.5rem .7rem;padding-top:max(.5rem,env(safe-area-inset-top))}#rp-ov .btn{min-height:44px}
#rp-ov .rp-cam{position:relative;flex:1 1 34%;min-height:150px;background:#000;overflow:hidden}#rp-ov video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#rp-ov.sincam .rp-cam{flex:0 0 auto;min-height:0;background:none;padding:.6rem}#rp-ov.sincam video,#rp-ov.sincam .rp-guia,#rp-ov.sincam [data-act=rpFoto]{display:none}#rp-ov.sincam #rp-st,#rp-ov.sincam .rp-bts{position:static;background:none;color:inherit;transform:none}
#rp-ov .rp-guia{position:absolute;left:12%;right:12%;top:50%;height:34%;transform:translateY(-62%);border:2px solid var(--gold);border-radius:14px}
#rp-st{position:absolute;left:50%;transform:translateX(-50%);top:.5rem;margin:0;padding:.3rem .7rem;border-radius:99px;background:rgba(0,0,0,.65);color:#fff;font-size:.85rem;width:max-content;max-width:92%;text-align:center}
#rp-ov .rp-bts{position:absolute;left:0;right:0;bottom:1.4rem;display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap;padding:0 .5rem}
#rp-ov .rp-sh{flex:0 1 auto;max-height:66dvh;overflow:auto;background:var(--card);border-top:1px solid var(--line);border-radius:18px 18px 0 0;margin-top:-14px;position:relative;padding:.8rem;padding-bottom:max(.8rem,env(safe-area-inset-bottom))}
#rp-sh small{display:block;color:var(--mut);font-size:.78rem;font-weight:400}.rp-id{display:flex;gap:.6rem;align-items:center}.rp-id .sp{min-width:0}.rp-id img,.rp-fila img,.rp-it img,.rp-ini{width:46px;height:46px;border-radius:10px;object-fit:cover;flex:none}
.rp-ini{display:grid;place-items:center;border:1px solid var(--line);font-weight:700}
.rp-g{display:grid;grid-template-columns:1fr 1.15fr .85fr;gap:.4rem;margin:.6rem 0}.rp-g>div{border:1px solid var(--line);border-radius:12px;padding:.4rem .5rem}.rp-g b{font-size:.92rem;line-height:1.2}
.rp-sem{display:inline-block;width:.6rem;height:.6rem;border-radius:50%;background:var(--mut);margin-right:.3rem}.rp-sem.bad{background:var(--red)}.rp-sem.warn{background:#e0a100}.rp-sem.ok{background:#2fa463}
.rp-av{display:flex;flex-wrap:wrap;gap:.3rem;margin:.2rem 0 .5rem}.rp-l{display:flex;align-items:center;gap:.5rem;margin:.4rem 0}.rp-l label{margin:0;font-size:.85rem;flex:1}#rp-ov input{min-height:44px;font-size:16px;margin:0}
.rp-l #rp-b{width:4rem;display:inline-block;text-align:center}.rp-l #rp-c{width:7.5rem}.rp-m{min-width:4.8rem;text-align:right;font-size:.9rem}.rp-u{margin:0 0 .4rem;font-size:.78rem;color:var(--mut)}#rp-ov .pos{color:var(--ok)}
.rp-seg{display:flex;border:1px solid var(--line);border-radius:12px;overflow:hidden}.rp-seg button{all:unset;cursor:pointer;padding:.55rem .8rem;font-size:.88rem;font-weight:600}.rp-seg button[aria-pressed=true]{background:var(--gold);color:#1b1100}.rp-seg button:disabled{opacity:.4}
.rp-q{display:grid;grid-template-columns:56px 1fr 1.3fr;gap:.5rem;align-items:start;margin:.5rem 0}.rp-q .btn{min-height:52px;font-size:1.05rem;font-weight:700;justify-content:center}.rp-q label{margin:0;text-align:center}#rp-ov .rp-q input{min-height:52px;text-align:center;font-size:1.3rem;font-weight:700}
.rp-x{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.5rem}.rp-c{padding:.3rem 0;margin:0}.rp-fila,.rp-nm{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:.6rem;align-items:center;width:100%;padding:.45rem;border:1px solid var(--line);border-radius:12px;margin:.4rem 0}.rp-fila:focus-visible,.rp-nm:focus-visible{outline:3px solid var(--gold)}
.rp-it{display:flex;gap:.6rem;align-items:center;padding:.5rem 0;border-top:1px solid var(--line)}.rp-nm{display:block;border:0;margin:0;padding:0;flex:1;min-width:0}.rp-nm small{display:block;color:var(--mut)}.rp-big{width:100%;min-height:60px;font-size:1.1rem;justify-content:center}.rp-lis .btn{width:100%;margin:.25rem 0;justify-content:flex-start;text-align:left}
@media(min-width:760px){#rp-ov .rp-top,#rp-ov .rp-cam,#rp-ov .rp-sh{width:100%;max-width:560px;margin-left:auto;margin-right:auto}.rp-big{width:auto}}
`;document.head.appendChild(st);})();
