/* ===== V27.63 · Lector de huellas digitales (ZKTeco ZK9500 y compatibles) · sólo Almacén RAVE =====
   Es el mismo lector y el mismo agente que ya andan en los sistemas de Cannabismática y ONG. El navegador no puede hablar solo con un
   lector USB: en la PC del lector corre el AGENTE LOCAL («vbong-huellas.exe», carpeta descargas/), que usa el software oficial de ZKTeco
   (libzkfp.dll) y escucha sólo en 127.0.0.1. Cada pedido y cada respuesta van firmados (HMAC-SHA256, sello de tiempo y número de un solo uso).
   · Se guarda en la ficha sólo: referencia, hash de la plantilla, dedo, fecha, equipo y el CONSENTIMIENTO. Nunca la imagen de la huella.
     La plantilla queda cifrada (DPAPI de Windows) en la PC del lector y la comparación 1:N la hace el software de ZKTeco ahí.
   · Usos: Vender (☝ Huella identifica al cliente del Club) y el kiosco de fichaje del personal (Recursos Humanos).
   · Apagado hasta que el administrador confirma la revisión legal (dato biométrico, Ley 25.326). Siempre hay alternativa: nombre, DNI, PIN o QR.
   · El emparejamiento (clave) se guarda con el mismo nombre que usan los otros sistemas: si este navegador ya estaba emparejado, no hay que repetirlo. */
const HU_LS='vbong_huella_par',HU_CONS_V='H1-2026-12-06',HU_AG_VER='1.1.0';
const HU_CONS={c:'Acepto que el comercio registre una plantilla de mi huella digital (no la imagen) sólo para identificarme en el Club de clientes y en la caja. La plantilla queda cifrada en la computadora del lector y no se comparte con terceros. Puedo pedir que se borre cuando quiera, y siempre puedo identificarme con mi nombre o documento.',
 e:'Acepto que el comercio registre una plantilla de mi huella digital (no la imagen) sólo para fichar mi entrada y salida. La plantilla queda cifrada en la computadora del lector y no se comparte con terceros. Puedo pedir que se borre cuando quiera, y siempre puedo fichar con mi PIN o mi QR.'};
const HU_DEDOS=['Índice derecho','Pulgar derecho','Medio derecho','Índice izquierdo','Pulgar izquierdo','Medio izquierdo','Otro'];
const HU={st:null,ts:0,buscando:false,permiso:'',_cancel:false,_busy:false};
function huCfg(){const c=S.cfg.huella;return c&&typeof c==='object'?c:{};}
function huOn(){return !!huCfg().on;}
function huPuerto(){const p=+huCfg().puerto;return p>=1024&&p<=65535?p:52181;}
function huBase(){return 'http://127.0.0.1:'+huPuerto();}
function huPar(){try{const o=JSON.parse(localStorage.getItem(HU_LS)||'null');return o&&o.clave?o:null;}catch(e){return null;}}
function huGuardarPar(o){try{if(o)localStorage.setItem(HU_LS,JSON.stringify(o));else localStorage.removeItem(HU_LS);}catch(e){}}
function huB64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function huHex(buf){return Array.prototype.map.call(new Uint8Array(buf),x=>('0'+x.toString(16)).slice(-2)).join('');}
function huNonce(){const b=new Uint8Array(16);crypto.getRandomValues(b);return huHex(b);}
let huKey={k:null,c:''};
async function huLlave(cl){if(huKey.c===cl&&huKey.k)return huKey.k;const k=await crypto.subtle.importKey('raw',huB64(cl),{name:'HMAC',hash:'SHA-256'},false,['sign']);huKey={k,c:cl};return k;}
async function huHmac(cl,txt){const k=await huLlave(cl);return huHex(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(txt)));}
function huTiempo(p,ms){return Promise.race([p,new Promise((_,mal)=>setTimeout(()=>mal(new Error('tiempo')),ms))]);}
/* ---------- comunicación con el agente ---------- */
HU.estado=async()=>{try{const r=await huTiempo(fetch(huBase()+'/estado',{cache:'no-store'}),2500);const s=await r.json();return s&&s.agente==='vbong-huellas'?s:null;}catch(e){return null;}};
HU.pedir=async(ruta,cuerpo)=>{const p=huPar();if(!p)throw new Error('Este navegador no está emparejado con el lector. Andá a Periféricos → Lector de huellas → Emparejar.');
 const body=JSON.stringify(cuerpo||{}),ts=String(Date.now()),n=huNonce();const f=await huHmac(p.clave,['POST',ruta,ts,n,body].join('\n'));let r;
 try{r=await huTiempo(fetch(huBase()+ruta,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-VB-Ts':ts,'X-VB-Nonce':n,'X-VB-Firma':f},body}),8000);}
 catch(e){throw e&&e.message==='tiempo'?new Error('El agente del lector no responde.'):new Error('No se encuentra el agente del lector en esta PC.');}
 const t=await r.text(),fr=r.headers.get('X-VB-Firma')||'',esp=await huHmac(p.clave,n+'\n'+t);let j=null;try{j=JSON.parse(t);}catch(e){}
 if(r.status===401){const e1=new Error((j&&j.mensaje)||'El lector no reconoce este navegador: volvé a emparejarlo.');e1.codigo='no_emparejado';throw e1;}
 if(fr!==esp)throw new Error('La respuesta del lector no tiene una firma válida: se descartó.');
 if(!r.ok)throw new Error((j&&j.error)||'El lector respondió con un error.');return j;};
HU.esperar=(id,alPaso)=>new Promise((ok,mal)=>{const t0=Date.now();(function vuelta(){
 if(HU._cancel){HU._cancel=false;HU.pedir('/cancelar',{}).then(()=>{},()=>{});return mal(new Error('Cancelado.'));}
 HU.pedir('/trabajo',{id}).then(j=>{if(alPaso)alPaso(j);if(j.estado==='listo')return ok(j.resultado||{});
  if(j.estado==='error'||j.estado==='cancelado'){const e=new Error(j.mensaje||'No se pudo leer la huella.');e.res=j.resultado;return mal(e);}
  if(Date.now()-t0>120000)return mal(new Error('Se agotó el tiempo de lectura.'));setTimeout(vuelta,350);},mal);})();});
HU.detectar=async()=>{if(HU.buscando)return HU.st;HU.buscando=true;const s=await HU.estado();
 const antes=JSON.stringify(HU.st&&[HU.st.lector,HU.st.sdk,HU.st.emparejado]);HU.st=s;HU.ts=Date.now();HU.buscando=false;
 if(antes!==JSON.stringify(s&&[s.lector,s.sdk,s.emparejado]))huRepintar();return s;};
HU.listo=()=>{const s=HU.st;return !!(s&&s.sdk&&s.lector&&s.emparejado&&huPar());};
function huTxt(){const s=HU.st,p=huPar();
 if(!s)return{cls:'warn',t:'Agente no detectado en esta PC'};if(!s.sdk)return{cls:'warn',t:'Falta el software de ZKTeco'};if(!s.lector)return{cls:'warn',t:'Lector desconectado'};
 if(!s.emparejado||!p)return{cls:'warn',t:'Lector conectado · falta emparejar'};return{cls:'ok',t:'Lector listo'+(s.simulado?' (SIMULADO)':'')};}
function huEstadoTxt(){return huOn()?huTxt().t:'apagado (Periféricos → Lector de huellas)';}
function huRepintar(){try{document.querySelectorAll('[data-hu-st]').forEach(x=>{const e=huTxt();x.className='tag '+e.cls;x.textContent=e.t;});
 if(curScreen==='dispositivos'&&!document.querySelector('#modal-root .ov')&&typeof rerender==='function')rerender();}catch(e){}}
setInterval(()=>{if(huOn()&&!document.hidden&&typeof user!=='undefined'&&user)HU.detectar();},10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&huOn()&&user)HU.detectar();});
/* ---------- personas con huella ---------- */
const huRefOf=(t,id)=>(t==='e'?'e':'c')+String(id).replace(/[^A-Za-z0-9_-]/g,'').slice(0,36);
function huPersona(t,id){return t==='e'?S.employees.find(x=>x.id===id)||null:S.customers.find(x=>x.id===id&&!x.elim)||null;}
function huPorRef(ref){const t=ref[0];if(t!=='c'&&t!=='e')return null;const L=t==='e'?S.employees.filter(x=>x.active):S.customers.filter(x=>!x.elim);
 const o=L.find(x=>x.huella&&x.huella.ref===ref);return o?{t,o}:null;}
const huNombre=(t,o)=>t==='e'?o.name:custFull(o);
/* ---------- ventana de lectura (progreso) ---------- */
function huLectura(titulo,texto){const w=modal(titulo,`<div style="text-align:center;padding:.4rem"><div style="font-size:54px" aria-hidden="true">☝</div><p data-hu-msg aria-live="polite" style="font-size:1.1rem;font-weight:700">${esc(texto)}</p><p class="sm mut" data-hu-paso></p></div>`,{ok:false,cancelText:'Cancelar'});
 const x=w.querySelector('[data-m=x]');if(x)x.addEventListener('click',()=>{HU._cancel=true;});
 return{w,paso:j=>{const m=w.querySelector('[data-hu-msg]'),p=w.querySelector('[data-hu-paso]');if(m)m.textContent=j.mensaje||'';if(p)p.textContent=j.pasos>1?'Lectura '+j.paso+' de '+j.pasos:'';},cerrar:()=>{if(w.isConnected)w.remove();}};}
/* identificar: devuelve {t,o} (persona), {sinFicha:true} o null (sin coincidencia). Con opt.caja muestra el progreso ahí. */
async function huIdentificar(opt){opt=opt||{};
 if(!HU.listo())throw new Error('El lector no está listo: '+huTxt().t+'.');
 let L=null;const caja=opt.caja;
 if(caja)caja.textContent='Apoyá el dedo en el lector';else L=huLectura(opt.titulo||'Identificar por huella','Apoyá el dedo en el lector');
 const prog=caja?j=>{caja.textContent=j.mensaje||'';}:L.paso;
 try{const j=await HU.pedir('/identificar',{});const r=await HU.esperar(j.trabajo,prog);
  if(!r.ok){audit('HUELLA_SIN_COINCIDENCIA','Equipo '+(r.equipo||(HU.st&&HU.st.equipo)||''));return null;}
  const p=huPorRef(r.ref);audit('HUELLA_IDENTIFICADA',(p?(p.t==='e'?'empleado ':'cliente ')+huNombre(p.t,p.o):'referencia sin ficha')+' · equipo '+(r.equipo||''));
  if(p&&p.o.huella.hash&&r.hash&&p.o.huella.hash!==r.hash)toast('Atención: la huella de esta PC no coincide con la registrada en la ficha (se volvió a registrar en otro equipo).',1);
  return p||{sinFicha:true};
 }finally{if(caja)caja.textContent='';else L.cerrar();}}
/* ---------- tarjeta en Periféricos ---------- */
function huSdkAviso(s){const ver=String(s.version||'0').split(/[ .]/),m=HU_AG_VER.split('.');let viejo=false;for(let i=0;i<3;i++){const a=+ver[i]||0,b=+m[i]||0;if(a!==b){viejo=a<b;break;}}
 let h='';if(viejo&&!s.sdk)h+=`<div class="warnbox sm"><b>Actualizá el agente del lector (versión ${HU_AG_VER}).</b> Descargá de nuevo el <a href="descargas/vbong-huellas.exe?v=110" download>agente</a> y el <a href="descargas/Instalar%20agente%20de%20huellas.cmd?v=110" download>instalador</a> en la misma carpeta y ejecutá el instalador: reemplaza la versión anterior sin tocar las huellas guardadas.</div>`;
 if(!s.sdk&&s.sdkDetalle)h+=`<div class="warnbox sm"><b>Software de ZKTeco:</b> ${esc(s.sdkDetalle)}</div>`;
 if(!s.sdk&&!viejo&&!(s.sdkDetalle&&/^Buscando|bits: descarg/.test(s.sdkDetalle)))h+='<p class="sm mut">El instalador correcto es <b>«ZKFinger SDK for Windows»</b> (zkteco.com → Soporte → Descargas → SDK). El driver solo no trae la biblioteca <code>libzkfp.dll</code> que usa el sistema. Después de instalarlo, reiniciá la PC.</p>';
 if(s.sdk&&!s.lector)h+='<div class="warnbox sm">El software de ZKTeco está listo, pero no se ve el lector. Desenchufalo y volvé a enchufarlo (mejor directo a la PC, sin alargues ni hubs) y esperá unos segundos.</div>';
 return h;}
function huDiag(){const pm=HU.permiso,url=huBase()+'/estado';
 const perm=pm==='denied'?'<div class="warnbox sm"><b>El navegador tiene bloqueado el acceso al lector.</b> Tocá el ícono a la izquierda de la dirección → <b>Configuración del sitio</b> → <b>Red local</b> → <b>Permitir</b>, y recargá la página.</div>':pm==='prompt'?'<div class="infobox sm">Tocá <b>Buscar el lector ahora</b>. Si el navegador pregunta si este sitio puede <b>conectarse a dispositivos de la red local</b>, elegí <b>Permitir</b>.</div>':'';
 return `<div class="card flat" style="margin-top:.8rem"><b>¿Ya lo instalaste y no aparece? Revisá en este orden:</b>${perm}<ol class="sm" style="margin:.4rem 0 0;padding-left:1.2rem;display:grid;gap:.4rem">
 <li><b>¿El agente está abierto?</b> <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Abrir la prueba del agente</a>. Si se ve un texto que empieza con <code>{"agente":"vbong-huellas"</code>, funciona. Si dice «No se puede acceder a este sitio», buscá <b>vbong-huellas.exe</b> y abrilo con doble clic. Si Windows o el antivirus lo bloquearon: «Más información» → «Ejecutar de todas formas».</li>
 <li><b>¿El navegador tiene permiso?</b> Chrome y Edge piden permiso para que un sitio hable con programas de la PC: ícono a la izquierda de la dirección → <b>Configuración del sitio</b> → <b>Red local</b> → <b>Permitir</b>. En Brave, bajá además los escudos de este sitio.</li>
 <li>Tocá <b>Buscar el lector ahora</b>. Si dice «Falta el software de ZKTeco», instalá el ZKFinger SDK y reiniciá la PC.</li></ol></div>`;}
function huPersonasHtml(){const adm=can('devices');const E=S.employees.filter(e=>e.active),C=S.customers.filter(c=>!c.elim&&c.huella);const lista=(t,o)=>{const x=o.huella;
  return `<tr><td>${esc(huNombre(t,o))}</td><td>${t==='e'?'Personal':'Cliente'}</td><td>${x?`<span class="tag ok">registrada</span> <span class="sm mut">${esc(x.dedo||'')} · ${esc(fmtDT(x.ts))}</span>`:'<span class="tag">sin huella</span>'}</td>
  <td class="r">${adm?`<button class="btn sm" data-act="huReg" data-t="${t}" data-id="${esc(o.id)}" data-hu-btn ${HU.listo()?'':'disabled'}>${x?'Volver a registrar':'Registrar'}</button>${x?` <button class="btn sm" data-act="huQuitar" data-t="${t}" data-id="${esc(o.id)}">Quitar</button>`:''}`:''}</td></tr>`;};
 return `<h4 style="margin:1rem 0 .3rem">Huellas de las personas</h4><p class="sm mut">Para registrar una huella hace falta el lector listo y el <b>consentimiento</b> de la persona (el sistema se lo muestra antes de leer).</p>
 <div class="tw"><table><thead><tr><th>Persona</th><th>Es</th><th>Huella</th><th></th></tr></thead><tbody>${E.map(e=>lista('e',e)).join('')}${C.map(c=>lista('c',c)).join('')}</tbody></table></div>
 ${adm?`<div class="row" style="gap:.5rem;margin-top:.6rem"><button class="btn gold" data-act="huRegCli" data-hu-btn ${HU.listo()?'':'disabled'}>＋ Registrar la huella de un cliente</button></div>`:''}`;}
function huCard(){const adm=user&&user.role==='admin',c=huCfg(),s=HU.st,p=huPar(),on=huOn();
 const head=`<div class="row" style="justify-content:space-between;align-items:center;gap:.5rem"><h3 style="margin:0">☝ Lector de huellas digitales</h3>${on?`<span class="tag ${huTxt().cls}" data-hu-st>${esc(huTxt().t)}</span>`:'<span class="tag">Apagado</span>'}</div>
 <p class="sm">Compatible con ZKTeco <b>ZK9500</b> (y ZK4500, SLK20R, Live20R) con el software oficial de ZKTeco. Sirve para <b>identificar al cliente del Club</b> en Vender y para que el <b>personal fiche</b> apoyando el dedo. Es el mismo lector y el mismo programa que usan los otros sistemas de Vincular Business.</p>`;
 if(!on)return `<div class="card" id="hu-card" style="margin-top:1rem">${head}${adm?`<div class="warnbox sm">Es un dato biométrico (sensible). Antes de activarlo: revisión legal del comercio (Ley 25.326) y consentimiento de cada persona, que el sistema pide al registrar la huella.</div>
  <label class="row" style="gap:.5rem;align-items:center;min-height:44px"><input type="checkbox" id="hu-legal"> El comercio hizo la revisión legal y usará el consentimiento que pide el sistema.</label>
  <div class="row" style="margin-top:.4rem"><button class="btn gold" data-act="huOn">Activar lector de huellas</button></div>`:'<p class="sm mut">Lo activa el administrador.</p>'}</div>`;
 const kv=(k,v)=>`<div><span class="sm mut">${k}</span><br><b>${v}</b></div>`;
 return `<div class="card" id="hu-card" style="margin-top:1rem">${head}
 <div class="grid g2" style="gap:.6rem">${kv('Agente en esta PC',s?'Detectado · versión '+esc(s.version)+' · '+esc(s.equipo):'No detectado')}${kv('Software de ZKTeco',s?(s.sdk?'Instalado':(s.sdkDetalle&&/^Buscando/.test(s.sdkDetalle)?'Buscando…':'No se encuentra')):'—')}
 ${kv('Lector',s?(s.lector?'Conectado'+(s.info&&s.info.dpi?' · '+esc(s.info.ancho)+'×'+esc(s.info.alto)+' · '+esc(s.info.dpi)+' dpi':''):'No se detecta'):'—')}${kv('Este navegador',p&&s&&s.emparejado?'Emparejado con '+esc(p.equipo||s.equipo):'Sin emparejar')}${kv('Huellas guardadas en esta PC',s?esc(s.plantillas):'—')}</div>
 <div class="row" style="gap:.5rem;margin-top:.8rem;flex-wrap:wrap"><button class="btn" data-act="huBuscar">Buscar el lector ahora</button>${s?`<button class="btn gold" data-act="huPar">${p&&s.emparejado?'Volver a emparejar':'Emparejar este navegador'}</button>`:''}${HU.listo()?'<button class="btn" data-act="huProbar">Probar: identificar una huella</button>':''}${adm?'<button class="btn" data-act="huOff">Apagar</button>':''}</div>
 ${s?huSdkAviso(s):huDiag()}
 <details style="margin-top:.8rem"${s?'':' open'}><summary><b>Cómo se instala (una sola vez por PC)</b></summary><ol class="sm" style="margin:.4rem 0 0;padding-left:1.2rem;display:grid;gap:.4rem">
 <li>Enchufá el lector e instalá el software oficial de ZKTeco («ZKFinger SDK for Windows» o el driver del ZK9500) desde <a href="https://www.zkteco.com/en/ZKFingerSDKforWindows/ZKFinger-SDK-for-Windows" target="_blank" rel="noopener noreferrer">zkteco.com</a>.</li>
 <li>Descargá en la misma carpeta el <a href="descargas/vbong-huellas.exe?v=110" download>agente del lector</a> (Windows de 64 bits; <a href="descargas/vbong-huellas-32bits.exe?v=110" download>32 bits</a>) y el <a href="descargas/Instalar%20agente%20de%20huellas.cmd?v=110" download>instalador</a>. Ejecutá el instalador: copia el agente a tu usuario y lo deja arrancando solo con Windows (no pide administrador). Windows puede avisar que no está firmado: «Más información» → «Ejecutar de todas formas».</li>
 <li>Volvé a esta pantalla: el lector aparece solo. Tocá «Emparejar este navegador», mirá el código que aparece en la PC y escribilo acá. Si el navegador pregunta si el sitio puede acceder a dispositivos de la red local, respondé «Permitir».</li></ol></details>
 ${huPersonasHtml()}</div>`;}
{const sc=SCREENS.dispositivos;if(sc){const _r=sc.render;sc.render=function(){const h=_r.apply(this,arguments);try{if(huOn()&&(!HU.ts||Date.now()-HU.ts>8000))setTimeout(()=>HU.detectar(),0);
  if(huOn()&&HU.permiso===''&&!HU._pq){HU._pq=1;HU.verPermiso().then(st=>{if(st&&curScreen==='dispositivos')huRepintar();});}}catch(e){}return h+huCard();};}}
HU.verPermiso=async()=>{const P=navigator.permissions;if(!P||!P.query)return'';for(const n of['loopback-network','local-network-access','local-network']){try{const r=await P.query({name:n});HU.permiso=r.state||'';return HU.permiso;}catch(e){}}return'';};
/* ---------- acciones de la tarjeta ---------- */
A.huOn=()=>{if(!user||user.role!=='admin')return toast('Sólo el administrador lo activa.',1);const k=$('#hu-legal');if(!k||!k.checked)return toast('Confirmá la revisión legal para activarlo.',1);
 S.cfg.huella={on:true,puerto:huPuerto(),legal:{ts:now(),user:user.name,version:HU_CONS_V}};audit('HUELLA_ACTIVADA','Revisión legal confirmada por '+user.name+' · consentimiento '+HU_CONS_V);save();
 HU.detectar().then(()=>rerender());rerender();toast('Lector de huellas activado. Buscando el agente en esta PC…');};
A.huOff=()=>{if(!user||user.role!=='admin')return;confirmBox('Apagar el lector de huellas','Se deja de usar el lector en Vender y en el fichaje. Las huellas guardadas no se borran.',()=>{const c=huCfg();c.on=false;S.cfg.huella=c;audit('HUELLA_APAGADA','Las huellas guardadas no se borran');save();rerender();},'Apagar');};
A.huBuscar=async()=>{HU.ts=0;const s=await HU.detectar();await HU.verPermiso();rerender();toast(s?(s.lector?'Lector encontrado.':'Agente encontrado; el lector no está conectado.'):'No se encontró el agente en esta PC: seguí los pasos de «¿Ya lo instalaste y no aparece?».',!s);};
A.huPar=async()=>{try{const r=await fetch(huBase()+'/emparejar/iniciar',{method:'POST',cache:'no-store'});await r.json();}catch(e){return toast('No se encuentra el agente del lector en esta PC.',1);}
 modal('Emparejar el lector de huellas','<p style="margin:0">En la pantalla de <b>esta PC</b> apareció una ventana con un código de 6 números. Escribilo acá (vence en 5 minutos).</p><label for="hu-cod">Código</label><input id="hu-cod" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="off" style="font-size:1.4rem;letter-spacing:.3rem">',
  {okText:'Emparejar',onOk:async w=>{const c=($('#hu-cod').value||'').replace(/\D/g,'');if(c.length!==6){w._err('Son 6 números.');return false;}
   try{const r=await fetch(huBase()+'/emparejar/confirmar',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:c})});const j=await r.json();
    if(!r.ok||!j.clave){w._err(j.error||'Código incorrecto.');return false;}
    huGuardarPar({clave:j.clave,equipo:j.equipo||'',ts:new Date().toISOString()});huKey={k:null,c:''};audit('HUELLA_EMPAREJADA','Equipo '+(j.equipo||'')+' · navegador de '+user.name);
    HU.detectar().then(()=>rerender());toast('Lector emparejado con este navegador.');}catch(e){w._err('No se encuentra el agente del lector.');return false;}}});};
A.huProbar=async()=>{try{const p=await huIdentificar();toast(!p?'No se encontró esa huella en esta PC.':p.sinFicha?'La huella está en esta PC pero no en una ficha activa.':'Huella reconocida: '+huNombre(p.t,p.o)+'.',!p||p.sinFicha);}catch(e){toast(e.message,1);}};
/* ---------- registrar y quitar ---------- */
function huRegistrar(t,id){const o=huPersona(t,id);if(!o)return;if(!HU.listo())return toast('El lector no está listo: '+huTxt().t+'.',1);
 const w=modal('Registrar huella · '+huNombre(t,o),`<div class="card flat"><b>Consentimiento de la persona</b><p style="margin:.4rem 0 0">${esc(HU_CONS[t])}</p><p class="sm mut" style="margin:.4rem 0 0">Versión ${HU_CONS_V}. Leéselo; si no está de acuerdo, no se registra.</p></div>
  <label class="row" style="gap:.5rem;align-items:center;min-height:44px"><input type="checkbox" id="hu-ok"> La persona leyó y aceptó el consentimiento</label>
  <label for="hu-dedo">Dedo</label><select id="hu-dedo">${HU_DEDOS.map(d=>`<option>${esc(d)}</option>`).join('')}</select><p class="sm mut">Se lee 3 veces el mismo dedo. Apoyalo entero y levantalo entre lectura y lectura.</p>`,
  {okText:'Empezar la lectura',onOk:async w=>{if(!$('#hu-ok').checked){w._err('Sin el consentimiento de la persona no se registra la huella.');return false;}
   const dedo=$('#hu-dedo').value;setTimeout(()=>huEnrolar(t,id,dedo),30);return true;}});}
async function huEnrolar(t,id,dedo){const o=huPersona(t,id);if(!o)return;const ref=huRefOf(t,id),cons={ts:now(),user:user.name,version:HU_CONS_V};
 const L=huLectura('Registrar huella','Apoyá el dedo en el lector (1 de 3)');
 try{const j=await HU.pedir('/enrolar',{ref,dedo});const r=await HU.esperar(j.trabajo,L.paso);
  if(r.ref!==ref||!/^[0-9a-f]{64}$/.test(r.hash||''))throw new Error('El lector devolvió un resultado inesperado.');
  if(o.huella)(o.huellaHist=o.huellaHist||[]).push({ts:now(),user:user.name,accion:'reemplazada',hash:o.huella.hash,equipo:o.huella.equipo});
  o.huella={ref,hash:r.hash,dedo,ts:now(),user:user.name,equipo:r.equipo||'',consent:cons};
  audit('HUELLA_REGISTRADA',(t==='e'?'Personal ':'Cliente ')+huNombre(t,o)+' · '+dedo+' · equipo '+(r.equipo||'')+' · consentimiento '+HU_CONS_V);save();L.cerrar();rerender();toast('Huella registrada.');
 }catch(e){L.cerrar();const otro=e.res&&e.res.codigo==='huella_de_otro'?huPorRef(e.res.ref||''):null;toast(otro?'Esa huella ya está registrada en la ficha de '+huNombre(otro.t,otro.o)+'. No se registró.':e.message,1);}}
A.huReg=el=>{if(!can('devices'))return;huRegistrar(el.dataset.t,el.dataset.id);};
A.huRegCli=()=>{if(!can('devices'))return;const L=S.customers.filter(c=>!c.elim).sort((a,b)=>custFull(a).localeCompare(custFull(b),'es'));const lab=c=>custFull(c)+(c.dni?' · DNI '+c.dni:'')+' · N° '+c.num;
 modal('Registrar la huella de un cliente',`<label for="hu-cq">Cliente (nombre, apellido o DNI)</label><input id="hu-cq" list="hu-cl" autocomplete="off" placeholder="Empezá a escribir…"><datalist id="hu-cl">${L.slice(0,800).map(c=>`<option value="${esc(lab(c))}"></option>`).join('')}</datalist>`,
  {okText:'Seguir',onOk:w=>{const v=($('#hu-cq').value||'').trim();const c=L.find(x=>lab(x)===v)||L.filter(x=>lab(x).toLowerCase().includes(v.toLowerCase()))[0];if(!v||!c){w._err('Elegí un cliente de la lista.');return false;}setTimeout(()=>huRegistrar('c',c.id),30);return true;}});};
A.huQuitar=el=>{if(!can('devices'))return;const t=el.dataset.t,o=huPersona(t,el.dataset.id);if(!o||!o.huella)return;
 modal('Quitar la huella · '+huNombre(t,o),'<p style="margin:0">Se borra la huella de esta PC y de la ficha (la persona revoca el consentimiento). Lo que ya se vendió o fichó no cambia.</p><label for="hu-mot">Motivo *</label><input id="hu-mot" maxlength="120" placeholder="Ej.: lo pidió la persona">',
  {okText:'Quitar huella',onOk:async w=>{const mot=($('#hu-mot').value||'').trim();if(mot.length<3){w._err('Escribí el motivo.');return false;}const x=o.huella;let enPc=false;
   if(HU.listo()){try{await HU.pedir('/borrar',{ref:x.ref});enPc=true;}catch(e){}}
   (o.huellaHist=o.huellaHist||[]).push({ts:now(),user:user.name,accion:'quitada',hash:x.hash,equipo:x.equipo,motivo:mot,enPc});o.huella=null;
   audit('HUELLA_QUITADA',huNombre(t,o)+' · '+mot+(enPc?'':' · PENDIENTE borrar en el equipo '+(x.equipo||'')));save();rerender();
   toast(enPc?'Huella quitada de la ficha y de esta PC.':'Huella quitada de la ficha. No se pudo borrar de la PC del lector ('+(x.equipo||'?')+'): borrala desde esa PC.',!enPc);}});};
/* ---------- Vender: ☝ Huella identifica al cliente ---------- */
function huBtn(){const b=$('#hu-btn');if(!huOn()||typeof user==='undefined'||!user){if(b)b.remove();return;}if(b)return;const ref=$('#es-btn')||$('#psearch');if(!ref)return;
 const n=document.createElement('button');n.type='button';n.id='hu-btn';n.className='btn es-btn';n.dataset.act='huVender';n.innerHTML='☝ <span>Huella</span>';n.title='Identificar al cliente del Club con su huella';ref.after(n);}
A.huVender=async()=>{if(HU._busy)return;HU._busy=true;
 try{const p=await huIdentificar({titulo:'Identificar al cliente'});
  if(p&&!p.sinFicha&&p.t==='c'){pos.cust=p.o.id;pos.stamp='';pos.ctip='';pos.chanSet=null;if(typeof posCart==='function')posCart();toast('Cliente identificado por huella: '+custFull(p.o)+'.');}
  else toast(p&&!p.sinFicha?'Esa huella es de una persona del personal, no de un cliente.':'No se encontró esa huella. Buscalo por nombre o documento.',1);
 }catch(e){toast(e.message,1);}finally{HU._busy=false;}};
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(curScreen==='vender')huBtn();}catch(e){}return r;};}
/* ---------- Recursos Humanos: fichar con huella en el kiosco ---------- */
A.huKiosk=async()=>{if(HU._busy)return;HU._busy=true;const caja=$('#hu-kmsg'),b=$('#hu-kbtn');if(b)b.disabled=true;
 try{const p=await huIdentificar({caja});
  if(!p||p.sinFicha||p.t!=='e')return hrKMsg(!p?'No se encontró esa huella. Fichá con tu PIN o tu QR.':p.sinFicha?'La huella no está en una ficha activa. Fichá con tu PIN o tu QR.':'Esa huella no es de una persona del personal.',1);
  const e=p.o,r=hrPunch(e,'huella');if(r.err)return hrKMsg(r.err,1);hrKMsg(e.name+': '+(r.kind==='in'?'¡entrada':'salida')+' registrada '+hm(r.p.ts)+(r.kind==='in'?'!':''));
 }catch(e){hrKMsg(e.message,1);}finally{HU._busy=false;}};
{const _k=hrKioskRender;hrKioskRender=function(){const r=_k.apply(this,arguments);try{const k=$('#hr-kiosk'),alt=k&&k.querySelector('.hk-alt');
  if(alt){alt.querySelectorAll('span.tag.warn').forEach(x=>{if(/Huella/.test(x.textContent))x.remove();});
   if(huOn()&&!alt.querySelector('#hu-kbtn')&&!(hrK&&hrK.emp))alt.insertAdjacentHTML('beforeend',`<button class="btn" id="hu-kbtn" data-act="huKiosk">☝ Fichar con huella</button><span id="hu-kmsg" class="sm" aria-live="polite"></span>`);}}catch(e){}return r;};}
/* la tabla de modalidades de Recursos Humanos muestra el estado real del lector */
{const _f=hrFichaje;hrFichaje=function(){const h=_f.apply(this,arguments);if(!huOn())return h;const t=huTxt();return h.replace(/(<td>Lector de huella<\/td><td>)<span class="tag warn">[^<]*<\/span>/,'$1<span class="tag '+(t.cls==='ok'?'ok':'warn')+'">'+(t.cls==='ok'?'activa':'encendida')+'</span> <span class="sm mut">'+esc(t.t)+'</span>');};}
