/* ====================== huella y rostro del socio ======================
   Los dos vienen apagados: los prende el dueño en Panel → «Socios: huella y rostro», con la revisión legal confirmada.
   · Huella: el mismo lector ZKTeco y el mismo agente local que usa el sistema (127.0.0.1, pedidos firmados). Se registra desde la ficha del socio.
   · Rostro: la plantilla (números, nunca la foto) se guarda CIFRADA en este equipo con una clave que no se puede exportar.
     De fábrica pide el DNI y compara sólo contra esa persona; siempre exige parpadeo.
   · Reconocer a la persona no abre: la puerta la abre gxPasa(), que valida la cuota. */
const GXB_V='P1-2026-12-27';
const gxB=()=>{if(!S.gxbio||typeof S.gxbio!=='object')S.gxbio={hu:false,ros:false,solo:false,legal:null};return S.gxbio};
const gxSocio=id=>{const st=GX.st;return st&&st.gym&&(st.gym.m||{})[id]?(st.customers||[]).find(c=>c.id===id)||null:null};
const gxNom=c=>(c.name||'')+(c.last?' '+c.last:'');
const gxVigente=c=>!!c&&c.status!=='baja'&&!GX.st.gym.m[c.id].baja;
/* ---------- lector de huellas ---------- */
const GXH={cancel:false,busy:false};
const gxHuPar=()=>{try{const o=JSON.parse(localStorage.getItem('vbong_huella_par')||'null');return o&&o.clave?o:null}catch(_){return null}};
const gxHuBase=()=>{const p=+((GX.st&&GX.st.cfg&&GX.st.cfg.huella||{}).puerto);return 'http://127.0.0.1:'+(p>=1024&&p<=65535?p:52181)};
const gxT=(p,ms)=>Promise.race([p,new Promise((_,x)=>setTimeout(()=>x(new Error('El lector no responde.')),ms))]);
const gxHuEstado=()=>gxT(fetch(gxHuBase()+'/estado',{cache:'no-store'}),2500).then(r=>r.json()).then(s=>s&&s.agente==='vbong-huellas'?s:null).catch(()=>null);
async function gxHuFirma(cl,t){const k=await crypto.subtle.importKey('raw',Uint8Array.from(atob(cl),c=>c.charCodeAt(0)),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function gxHuPide(ruta,cuerpo){const p=gxHuPar();if(!p)throw new Error('Falta emparejar el lector en este equipo.');
 const body=JSON.stringify(cuerpo||{}),ts=String(Date.now()),n=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const f=await gxHuFirma(p.clave,['POST',ruta,ts,n,body].join('\n'));let r;
 try{r=await gxT(fetch(gxHuBase()+ruta,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-VB-Ts':ts,'X-VB-Nonce':n,'X-VB-Firma':f},body}),8000)}catch(e){throw new Error('No se encuentra el lector de huellas en este equipo.')}
 const t=await r.text();if(r.status===401)throw new Error('Hay que volver a emparejar el lector.');
 if((r.headers.get('X-VB-Firma')||'')!==await gxHuFirma(p.clave,n+'\n'+t))throw new Error('Respuesta del lector sin firma válida: se descartó.');
 let j={};try{j=JSON.parse(t)}catch(_){}if(!r.ok)throw new Error(j.mensaje||j.error||'El lector respondió con un error.');return j}
async function gxHuella(){const B=gxB();if(!B.hu||GXH.busy)return;if(!isEnabled())return toast('Portero fuera de servicio · '+hoursTxt(),3500);if(lockLeft()>0)return toast('Bloqueado '+lockLeft()+' s');
 GXH.busy=true;GXH.cancel=false;
 ov(`<div class="box"><div style="color:var(--y);width:96px;margin:0 auto">${ic('finger').replace('<svg','<svg style="width:96px;height:96px"')}</div><h2>Apoyá el dedo</h2><p id="gxhst">En el lector de la puerta</p><button class="btn" data-act="gxhcancel">Cancelar</button></div>`);
 try{const t0=now(),j=await gxHuPide('/identificar',{});let res=null;
  while(!res){if(GXH.cancel){gxHuPide('/cancelar',{}).catch(()=>{});return}
   const k=await gxHuPide('/trabajo',{id:j.trabajo});if(k.estado==='listo'){res=k.resultado||{};break}
   if(k.estado==='error'||k.estado==='cancelado')throw new Error(k.mensaje||'No se pudo leer la huella.');
   if(now()-t0>25000){gxHuPide('/cancelar',{}).catch(()=>{});throw new Error('No se apoyó ningún dedo.')}
   const e=$('#gxhst');if(e&&k.mensaje)e.textContent=k.mensaje;await sleep(300)}
  if(GXH.cancel)return;ov(null);await gxLoad();
  const c=res.ok?((GX.st&&GX.st.customers)||[]).find(x=>x.huella&&x.huella.ref===res.ref):null; // sin huella en la ficha (consentimiento retirado) no vale
  if(!c||!gxSocio(c.id))return bioFail('Huella no reconocida. Probá con tu DNI o el QR.','BIO_FAIL');
  gxPasa(c,'huella','Huella')
 }catch(e){ov(null);toast(e.message,4500)}finally{GXH.busy=false}}
/* ---------- rostro: plantillas cifradas ---------- */
let GXR={}; // idSocio -> {d,ts,consent} descifrado, sólo en memoria
const gxDb=()=>new Promise((ok,x)=>{const r=indexedDB.open(__K__+'rostros',1);r.onupgradeneeded=()=>{r.result.createObjectStore('k');r.result.createObjectStore('r')};r.onsuccess=()=>ok(r.result);r.onerror=()=>x(r.error)});
const gxOp=async(st,modo,fn)=>{const d=await gxDb();try{return await new Promise((ok,x)=>{const t=d.transaction(st,modo),q=fn(t.objectStore(st));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>x(t.error);t.onabort=()=>x(t.error)})}finally{d.close()}};
async function gxClave(){let k=await gxOp('k','readonly',s=>s.get('c'));if(!k){k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await gxOp('k','readwrite',s=>s.put(k,'c'))}return k}
async function gxRosGuarda(id,o){const k=await gxClave(),iv=crypto.getRandomValues(new Uint8Array(12)),x=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(id)},k,new TextEncoder().encode(JSON.stringify(o)));
 await gxOp('r','readwrite',s=>s.put({iv,x},id));GXR[id]=o}
async function gxRosBorra(id,mot){await gxOp('r','readwrite',s=>s.delete(id));delete GXR[id];audit('BIO_DELETE','Rostro de '+GXW[0]+' eliminado · '+mot)}
async function gxRosCarga(){const ids=await gxOp('r','readonly',s=>s.getAllKeys())||[];if(!ids.length)return;const k=await gxClave();
 for(const id of ids){try{const v=await gxOp('r','readonly',s=>s.get(id));GXR[id]=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:v.iv,additionalData:new TextEncoder().encode(id)},k,v.x)))}catch(_){}}
 await gxRosLimpia()}
/* quien se dio de baja no deja su rostro guardado */
async function gxRosLimpia(){if(!GX.n)return;for(const id of Object.keys(GXR)){const c=gxSocio(id);if(!gxVigente(c))await gxRosBorra(id,c?'baja de '+gxNom(c):'ficha eliminada')}}
setInterval(()=>{gxRosLimpia().catch(()=>{})},3600000);
window.gxCam=()=>!!gxB().ros;
function gxRostro(){const B=gxB();if(!B.ros)return;if(!isEnabled())return toast('Portero fuera de servicio · '+hoursTxt(),3500);if(lockLeft()>0)return toast('Bloqueado '+lockLeft()+' s');
 if(B.solo)return gxCara(Object.keys(GXR));
 startKeypad({mode:'rostro',guard:true,title:'Ingresá tu DNI',sub:'Después te reconoce la cámara',max:8,min:6,auto:false})}
async function gxRostroDni(code){await gxLoad();const r=gxFind('dni',code);if(!r.c)return failOne(r.err,'MEMBER_UNKNOWN');
 if(!GXR[r.c.id])return failOne('Todavía no registraste tu rostro. Entrá con DNI o QR y pedilo en recepción.','BIO_FAIL');gxCara([r.c.id])}
function gxCara(ids){FQ={cands:ids.filter(i=>GXR[i]).map(i=>({id:i,face:{d:GXR[i].d}})),thr:ids.length>1?0.42:0.48,margen:ids.length>1?0.07:0,
  listo:async u=>{FQ=null;await gxLoad();const c=gxSocio(u.id);if(!gxVigente(c))return bioFail('Rostro no reconocido','BIO_FAIL');gxPasa(c,'rostro',ids.length>1?'Rostro':'DNI y rostro')}};go('face')}
const gxTiles=dis=>{const B=gxB();return (B.hu?`<button class="tile" data-act="gxhuella" ${dis}>${ic('finger')}<span><b>Entrar con huella</b><small>Apoyá el dedo en el lector</small></span></button>`:'')+
 (B.ros?`<button class="tile" data-act="gxrostro" ${dis}>${ic('face')}<span><b>Entrar con rostro</b><small>${B.solo?'Mirá a la cámara y parpadeá':'Tu DNI y una mirada a la cámara'}</small></span></button>`:'')};
/* ---------- panel del dueño ---------- */
let gxQ='';
function gxBioTab(){const B=gxB(),chk=(k,t)=>`<label style="display:flex;gap:10px;align-items:center;margin:8px 0;color:var(--tx)"><input type="checkbox" data-act="gxbset" data-k="${k}" ${B[k]?'checked':''} ${B.legal?'':'disabled'}>${t}</label>`;
 const q=gxQ.trim().toLowerCase(),L=(GX.st&&GX.st.customers||[]).filter(c=>gxVigente(gxSocio(c.id))&&(q?(gxNom(c)+' '+(c.dni||'')).toLowerCase().includes(q):GXR[c.id])).slice(0,30);
 return `<h3>Huella y rostro de los ${GXW[1]}</h3><p class="sub">Opcional: lo decide el dueño. La puerta se abre sólo si la persona es reconocida y tiene la cuota al día.</p>
 <div class="card"><b>Antes de activarlo</b><p class="mut" style="margin:6px 0">Son datos personales sensibles (Ley 25.326). Hacé revisar el uso y el consentimiento por tu asesor legal. Siempre tiene que quedar otra forma de entrar: DNI, QR o tarjeta.</p>
  ${B.legal?`<span class="mut">Revisión confirmada el ${new Date(B.legal).toLocaleDateString('es-AR')}</span>`:'<button class="btn y" data-act="gxblegal">Confirmo la revisión legal</button>'}</div>
 <div class="card">${chk('hu','Permitir ingreso con huella (lector ZKTeco)')}<p class="mut" id="gxhuest" style="margin:0 0 8px">Buscando el lector…</p><button class="btn sm" data-act="gxbpar">Emparejar el lector</button>
  <p class="mut" style="margin:8px 0 0">La huella se registra en el sistema, desde la ficha del ${GXW[0]}, en este mismo equipo.</p></div>
 <div class="card">${chk('ros','Permitir ingreso con rostro (cámara de este equipo)')}${chk('solo','Reconocer sólo con la cara, sin pedir el DNI')}<p class="mut" style="margin:0">Pedir el DNI es más seguro: compara contra una sola persona. Siempre se exige parpadear, para que no sirva una foto.</p></div>
 <div class="card"><b>Rostros registrados: ${Object.keys(GXR).length}</b><input id="gxbq" placeholder="Buscar ${GXW[0]} por nombre o DNI" value="${esc(gxQ)}" style="margin:10px 0">
  ${L.map(c=>`<div class="row" style="justify-content:space-between;margin:8px 0"><span>${esc(gxNom(c))}${GXR[c.id]?' · <b>registrado</b>':''}</span><span class="row"><button class="btn sm y" data-act="gxbreg" data-id="${esc(c.id)}" ${B.legal?'':'disabled'}>${GXR[c.id]?'Volver a registrar':'Registrar rostro'}</button>${GXR[c.id]?`<button class="btn sm bad" data-act="gxbdel" data-id="${esc(c.id)}">Borrar</button>`:''}</span></div>`).join('')||`<p class="mut">${q?'Sin resultados.':'Buscá a la persona para registrarla.'}</p>`}</div>`}
function gxBioPinta(){const i=$('#gxbq');if(i)i.addEventListener('change',()=>{gxQ=i.value;admBody()});
 gxHuEstado().then(s=>{const e=$('#gxhuest');if(e)e.textContent=!s?'No se encuentra el agente del lector en este equipo.':!s.lector?'Agente encontrado, lector desconectado.':!(gxHuPar()&&s.emparejado)?'Lector conectado. Falta emparejarlo.':'Lector listo.'})}
const GXADM={
 gxblegal(){gxB().legal=now();save();audit('CONSENT','Revisión legal de biometría de '+GXW[1]+' confirmada · '+GXB_V);admBody()},
 gxbset(b){const B=gxB();if(!B.legal)return;B[b.dataset.k]=b.checked;save();audit('CONFIG','Biometría de '+GXW[1]+': '+({hu:'huella',ros:'rostro',solo:'rostro sin DNI'})[b.dataset.k]+(b.checked?' activado':' apagado'));build()},
 async gxbpar(){try{await gxT(fetch(gxHuBase()+'/emparejar/iniciar',{method:'POST',cache:'no-store'}),5000)}catch(_){return toast('No se encuentra el agente del lector en este equipo.',4500)}
  ov(`<div class="box"><h2>Emparejar el lector</h2><p>Escribí el código de 6 números que apareció en la pantalla de este equipo.</p><input id="gxcod" inputmode="numeric" maxlength="6" placeholder="000000" style="font-size:26px;letter-spacing:6px;text-align:center"><div class="row" style="justify-content:center;margin-top:12px"><button class="btn y" data-act="gxbparok">Emparejar</button><button class="btn" data-act="ovclose">Cancelar</button></div></div>`)},
 async gxbparok(){const c=($('#gxcod').value||'').replace(/\D/g,'');if(c.length!==6)return toast('Son 6 números.');
  try{const r=await fetch(gxHuBase()+'/emparejar/confirmar',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:c})}),j=await r.json();if(!r.ok||!j.clave)return toast(j.error||'Código incorrecto.');
   localStorage.setItem('vbong_huella_par',JSON.stringify({clave:j.clave,equipo:j.equipo||'',ts:new Date().toISOString()}));audit('CONFIG','Lector de huellas emparejado');ov(null);admBody();toast('Lector emparejado')}catch(_){toast('No se encuentra el agente del lector.')}},
 gxbreg(b){const c=gxSocio(b.dataset.id);if(!c||!gxB().legal)return;
  ov(`<div class="box"><h2>Consentimiento de ${esc(gxNom(c))}</h2><p style="text-align:left">Acepto que el gimnasio guarde una plantilla de mi rostro (no una foto) sólo para abrirme la puerta. Queda cifrada en este equipo y no se comparte. Puedo pedir que se borre cuando quiera y siempre puedo entrar con mi DNI o mi QR.</p><label style="display:flex;gap:10px;align-items:center;color:var(--tx);text-align:left"><input type="checkbox" id="gxcons">Lo leyó y lo aceptó (si es menor, lo aceptó su madre, padre o tutor)</label><div class="row" style="justify-content:center;margin-top:12px"><button class="btn y" data-act="gxbregok" data-id="${esc(c.id)}">Registrar</button><button class="btn" data-act="ovclose">Cancelar</button></div></div>`)},
 gxbregok(b){const c=gxSocio(b.dataset.id);if(!c)return;if(!$('#gxcons').checked)return toast('Sin el consentimiento no se registra.');
  faceEnroll({name:gxNom(c),alGuardar:async d=>{await gxRosGuarda(c.id,{d,ts:now(),consent:{ts:now(),v:GXB_V}});audit('CONSENT','Consentimiento de rostro '+GXB_V+' · '+gxNom(c),gxNom(c));audit('BIO_ENROLL','Rostro registrado · '+gxNom(c),gxNom(c));admBody();toast('Rostro registrado')}})},
 async gxbdel(b){const c=gxSocio(b.dataset.id);await gxRosBorra(b.dataset.id,'pedido desde el panel · '+(c?gxNom(c):''));admBody();toast('Rostro borrado')}
};
