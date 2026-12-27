/* Sistema VB · Lector de huellas digitales (ZKTeco ZK9500 y compatibles) · 2026-12-06
   Mismo agente local que ya se probó con el lector real en Cannabismática («vbong-huellas.exe», escucha sólo en 127.0.0.1:52181,
   usa el software oficial de ZKTeco, plantilla cifrada con DPAPI en la PC del lector, pedidos y respuestas firmados con HMAC-SHA256).
   Un solo emparejamiento por navegador sirve para todas las demos y sistemas de raveholding.github.io.
   Usos (configurables en Configuración → Periféricos → Lector de huellas):
   · FICHAJE DEL PERSONAL: botón «☝ Fichar con huella» en el modo kiosco de Recursos Humanos.
   · CLIENTES / SOCIOS / PACIENTES: botón ☝ en el cobro de Vender y en el buscador general; registro en la ficha del cliente.
   · Credencial del empleado: registrar o quitar su huella.
   En el legajo/ficha sólo se guarda: referencia, hash de la plantilla, dedo, fecha, equipo y CONSENTIMIENTO. Nunca la imagen.
   Siempre hay alternativa (PIN, QR, NFC, nombre, DNI). Sin agente o sin lector no se bloquea nada.
   DEMOSTRACIÓN: las demos online no tienen lector. Con «Modo demostración» el flujo se ve completo con un lector SIMULADO, rotulado
   en pantalla: no lee huellas reales ni usa datos biométricos. El sistema del cliente (IS_CLIENT) nace con el lector apagado. */
(function(g){
'use strict';
if(g.__vbHuella)return;g.__vbHuella=1;
const LSP='vbong_huella_par',LSS='vb_huella_sim',CONS_V='H1-2026-12-06';
const CONSENT='Acepto que el comercio registre una plantilla de mi huella digital (no la imagen) sólo para identificarme: fichar mi asistencia, '+
 'encontrar mi ficha o mis puntos al comprar. La plantilla queda cifrada en la computadora del lector y no se comparte con terceros. '+
 'Puedo pedir que se borre cuando quiera y siempre puedo identificarme con mi nombre, DNI, PIN o tarjeta.';
const DEDOS=['Índice derecho','Pulgar derecho','Medio derecho','Índice izquierdo','Pulgar izquierdo','Medio izquierdo','Otro'];
const DL='https://raveholding.github.io/Cannabismatica/descargas/';
const H=g.VBHuella={st:null,ts:0,buscando:false,permiso:''};
const $$=s=>Array.prototype.slice.call(document.querySelectorAll(s));
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cfg(){const c=S.cfg.huella;if(!c||typeof c!=='object')S.cfg.huella={on:false,sim:null,puerto:52181,usos:{fichaje:true,clientes:true}};
 const h=S.cfg.huella;if(!h.usos)h.usos={fichaje:true,clientes:true};return h;}
function esAdmin(){return !!user&&(user.role==='admin'||(typeof can==='function'&&can('settings')));}
function on(){return !!cfg().on;}
g.huOn=on;
g.huEstadoTxt=function(){return !on()?'apagado (Configuración → Lector de huellas)':(H.modo&&H.modo()==='sim')?'demostración (SIMULACIÓN)':(H.listo&&H.listo())?'lector listo':'falta conectar o emparejar el lector';};
function simOn(){const c=cfg();return c.sim===null||c.sim===undefined?!IS_CLIENT:!!c.sim;}
function puerto(){const p=+cfg().puerto;return p>=1024&&p<=65535?p:52181;}
function base(){return 'http://127.0.0.1:'+puerto();}
function par(){try{const o=JSON.parse(localStorage.getItem(LSP)||'null');return o&&o.clave?o:null;}catch(e){return null;}}
function guardarPar(o){try{if(o)localStorage.setItem(LSP,JSON.stringify(o));else localStorage.removeItem(LSP);}catch(e){}}
function b64b(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),x=>('0'+x.toString(16)).slice(-2)).join('');}
function nonce(){const b=new Uint8Array(16);g.crypto.getRandomValues(b);return hex(b);}
let kc={k:null,c:''};
function llave(cl){if(kc.c===cl&&kc.k)return Promise.resolve(kc.k);
 return g.crypto.subtle.importKey('raw',b64b(cl),{name:'HMAC',hash:'SHA-256'},false,['sign']).then(k=>{kc={k,c:cl};return k;});}
function hmac(cl,t){return llave(cl).then(k=>g.crypto.subtle.sign('HMAC',k,new TextEncoder().encode(t))).then(hex);}
function conT(p,ms){return Promise.race([p,new Promise((_,mal)=>setTimeout(()=>mal(new Error('tiempo')),ms))]);}
function sha(t){return g.crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(hex);}

/* ---------- comunicación con el agente (lector real) ---------- */
H.estado=function(){return conT(fetch(base()+'/estado',{cache:'no-store'}),2500).then(r=>r.json()).then(s=>s&&s.agente==='vbong-huellas'?s:null,()=>null);};
H.pedir=function(ruta,cuerpo){const p=par();if(!p)return Promise.reject(new Error('Este navegador no está emparejado con el lector. Andá a Configuración → Periféricos → Lector de huellas → Emparejar.'));
 const body=JSON.stringify(cuerpo||{}),ts=String(Date.now()),n=nonce();
 return hmac(p.clave,['POST',ruta,ts,n,body].join('\n')).then(f=>conT(fetch(base()+ruta,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-VB-Ts':ts,'X-VB-Nonce':n,'X-VB-Firma':f},body}),8000))
 .then(r=>r.text().then(t=>{const fr=r.headers.get('X-VB-Firma')||'';
  return hmac(p.clave,n+'\n'+t).then(esp=>{let j=null;try{j=JSON.parse(t);}catch(e){}
   if(r.status===401){const e1=new Error((j&&j.mensaje)||'El lector no reconoce este navegador: volvé a emparejarlo.');e1.codigo='no_emparejado';throw e1;}
   if(fr!==esp)throw new Error('La respuesta del lector no tiene una firma válida: se descartó.');
   if(!r.ok)throw new Error((j&&(j.mensaje||j.error))||'El lector respondió con un error.');
   return j;});}))
 .catch(e=>{if(e&&e.message==='tiempo')throw new Error('El agente del lector no responde.');throw e&&/fetch|network|Failed/i.test(e.message)?new Error('No se encuentra el agente del lector en esta PC.'):e;});};
H.esperar=function(id,alPaso){const t0=Date.now();
 return new Promise((ok,mal)=>{(function vuelta(){
  if(H._cancel){H._cancel=false;H.pedir('/cancelar',{}).then(()=>{},()=>{});return mal(new Error('Cancelado.'));}
  H.pedir('/trabajo',{id}).then(j=>{if(alPaso)alPaso(j);
   if(j.estado==='listo')return ok(j.resultado||{});
   if(j.estado==='error'||j.estado==='cancelado'){const e=new Error(j.mensaje||'No se pudo leer la huella.');e.res=j.resultado;return mal(e);}
   if(Date.now()-t0>120000)return mal(new Error('Se agotó el tiempo de lectura.'));
   setTimeout(vuelta,350);},mal);})();});};
H.detectar=function(){if(H.buscando)return Promise.resolve(H.st);H.buscando=true;
 return H.estado().then(s=>{const antes=JSON.stringify(H.st&&[H.st.lector,H.st.sdk,H.st.emparejado]);H.st=s;H.ts=Date.now();H.buscando=false;
  if(antes!==JSON.stringify(s&&[s.lector,s.sdk,s.emparejado]))pintarEstados();return s;});};
H.listo=function(){const s=H.st;return !!(s&&s.sdk&&s.lector&&s.emparejado&&par());};
/* modo efectivo: 'real' (agente + lector), 'sim' (demostración) o '' (nada) */
H.modo=function(){return H.listo()?'real':(simOn()?'sim':'');};
function txtEstado(){const s=H.st,p=par();
 if(s&&s.sdk&&s.lector&&s.emparejado&&p)return{cls:'ok',t:'Lector listo'+(s.simulado?' (SIMULADO)':'')};
 if(simOn()){return{cls:'warn',t:'Modo demostración (simulación)'};}
 if(!s)return{cls:'',t:'Agente no detectado en esta PC'};
 if(!s.sdk)return{cls:'warn',t:'Falta el software de ZKTeco'};
 if(!s.lector)return{cls:'warn',t:'Lector desconectado'};
 return{cls:'warn',t:'Lector conectado · falta emparejar'};}
function chipHtml(){const e=txtEstado();return '<span class="tag '+e.cls+'" data-hu-st>'+E(e.t)+'</span>';}
function pintarEstados(){$$('[data-hu-st]').forEach(x=>{const e=txtEstado();x.className='tag '+e.cls;x.textContent=e.t;});
 const c=document.getElementById('hu-cfg');if(c&&!document.querySelector('#modal-root .ov'))paintCfg();}
setInterval(()=>{if(on()&&!simOn()&&document.visibilityState==='visible'&&typeof user!=='undefined'&&user)H.detectar();},10000);

/* ---------- lector SIMULADO (demostración) ---------- */
function simDB(){try{return JSON.parse(localStorage.getItem(LSS)||'{}')||{};}catch(e){return{};}}
function simSave(o){try{localStorage.setItem(LSS,JSON.stringify(o));}catch(e){}}

/* ---------- ventana de lectura ---------- */
function dlg(titulo,cuerpo,botones){const root=document.getElementById('hr-kiosk')||document.getElementById('g-kiosk')||document.getElementById('modal-root');const w=document.createElement('div');w.className='ov';w.id='hu-dlg';w.style.zIndex='120';
 w.innerHTML='<div class="dlg" role="dialog" aria-modal="true" aria-label="'+E(titulo)+'"><h3>'+E(titulo)+'</h3><div class="mb">'+cuerpo+'</div><div class="mf">'+(botones||'')+'</div></div>';
 root.appendChild(w);const cerrar=()=>{w.remove();};return{el:w,cerrar,q:s=>w.querySelector(s)};}
function cartelSim(){return '<div class="hu-sim" style="border:1px dashed var(--bd,#999);border-radius:10px;padding:8px 10px;margin:0 0 10px;font-size:.86rem"><b>SIMULACIÓN</b> · Esta demo no tiene lector conectado ni usa huellas reales: los botones reemplazan al dedo. Con un ZKTeco ZK9500 y el agente instalado se lee la huella de verdad.</div>';}

/* identificar: resuelve {k,o} | null | {fuera:true} */
function owner(ref){if(!ref)return null;
 for(const e of S.employees||[])if(e.active&&e.huella&&e.huella.ref===ref)return{k:'emp',o:e};
 for(const c of S.customers||[])if(c.status!=='baja'&&c.huella&&c.huella.ref===ref)return{k:'cust',o:c};
 return null;}
function nombreDe(r){return r.k==='emp'?r.o.name:(typeof custFull==='function'?custFull(r.o):(r.o.name+' '+(r.o.last||'')));}
H.identificar=function(op){op=op||{};const tipos=op.tipos||['emp','cust'];
 const modo=H.modo();if(!modo)return Promise.reject(new Error(on()?'El lector no está listo: '+txtEstado().t+'.':'El lector de huellas está apagado (Configuración → Periféricos).'));
 const filtra=r=>r&&tipos.indexOf(r.k)>=0;
 if(modo==='sim')return new Promise(ok=>{
  const L=[];(tipos.indexOf('emp')>=0?(S.employees||[]).filter(e=>e.active&&e.huella):[]).forEach(e=>L.push({k:'emp',o:e}));
  (tipos.indexOf('cust')>=0?(S.customers||[]).filter(c=>c.status!=='baja'&&c.huella):[]).forEach(c=>L.push({k:'cust',o:c}));
  const d=dlg('Identificar por huella',cartelSim()+'<p style="margin:0 0 6px"><b>Elegí quién apoya el dedo:</b></p><div style="display:grid;gap:6px;max-height:46vh;overflow:auto">'+
   (L.length?L.slice(0,40).map((r,i)=>'<button type="button" class="btn" data-i="'+i+'">☝ '+E(nombreDe(r))+' <span class="sm mut">'+(r.k==='emp'?'· personal':'· cliente')+'</span></button>').join(''):'<p class="sm mut">Todavía no hay nadie con huella registrada.</p>')+
   '<button type="button" class="btn ghost" data-nada>Un dedo que no está registrado</button></div>','<button class="btn ghost" data-x>Cancelar</button>');
  d.el.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){d.cerrar();const r=L[+b.dataset.i];audit('HUELLA_IDENTIFICADA','(demostración) '+nombreDe(r));return ok(r);}
   if(e.target.closest('[data-nada]')){d.cerrar();audit('HUELLA_SIN_COINCIDENCIA','(demostración)');return ok(null);}
   if(e.target.closest('[data-x]')){d.cerrar();return ok(null);}});});
 const caja=op.caja,d=caja?null:dlg('Identificar por huella','<div style="text-align:center;padding:10px"><div style="font-size:54px" aria-hidden="true">☝</div><p data-hu-msg aria-live="polite" style="font-size:1.15rem;font-weight:700">Apoyá el dedo en el lector</p></div>','<button class="btn ghost" data-x>Cancelar</button>');
 if(d)d.el.addEventListener('click',e=>{if(e.target.closest('[data-x]')){H._cancel=true;}});
 const prog=j=>{const m=caja||(d&&d.q('[data-hu-msg]'));if(m)m.textContent=j.mensaje||'';};
 const fin=()=>{if(d)d.cerrar();};
 return H.pedir('/identificar',{}).then(j=>H.esperar(j.trabajo,prog)).then(r=>{fin();
  if(!r.ok){audit('HUELLA_SIN_COINCIDENCIA','equipo '+(r.equipo||''));return null;}
  const w=owner(r.ref);if(!w){audit('HUELLA_FUERA_DEL_SISTEMA','equipo '+(r.equipo||''));return{fuera:true};}
  if(!filtra(w))return{fuera:true};
  audit('HUELLA_IDENTIFICADA',nombreDe(w)+' · equipo '+(r.equipo||''));return w;},e=>{fin();throw e;});};

/* ---------- registrar / quitar ---------- */
function refDe(k,o){let r=(k==='emp'?'VBE-':'VBC-')+String(o.id).replace(/[^A-Za-z0-9_-]/g,'_');return r.slice(0,40);}
function puede(k){return k==='emp'?(typeof can==='function'&&can('staff')):(typeof can==='function'&&can('customers'));}
function owt(k,id){return k==='emp'?(S.employees||[]).find(e=>e.id===id):(S.customers||[]).find(c=>c.id===id);}
function fechaHora(t){try{return new Date(t).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
H.enrolar=function(k,id){const o=owt(k,id);if(!o)return;
 if(!on())return toast('El lector de huellas está apagado.',1);
 if(!puede(k))return toast('No tenés permiso para registrar huellas.',1);
 const modo=H.modo();if(!modo)return toast('El lector no está listo: '+txtEstado().t+'.',1);
 const nom=nombreDe({k,o});
 const w=modal('Registrar huella · '+nom,(modo==='sim'?cartelSim():'')+
  '<div class="card" style="box-shadow:none"><b>Consentimiento de '+(k==='emp'?'la persona':'el cliente')+'</b><p style="margin:6px 0 0">'+E(CONSENT)+'</p><p class="sm mut" style="margin:6px 0 0">Versión '+CONS_V+'. Leéselo; si no está de acuerdo, no se registra.</p></div>'+
  '<label class="chk"><input type="checkbox" id="hu-ok"> Leyó y aceptó el consentimiento</label>'+
  '<label for="hu-dedo">Dedo</label><select id="hu-dedo">'+DEDOS.map((d,i)=>'<option'+(i?'':' selected')+'>'+d+'</option>').join('')+'</select>'+
  '<p class="sm mut">Se lee 3 veces el mismo dedo.</p>',
  {okText:'Empezar la lectura',onOk:async w=>{
   if(!w.querySelector('#hu-ok').checked){w._err('Sin el consentimiento no se registra la huella.');return false;}
   const dedo=w.querySelector('#hu-dedo').value;empezar(k,o,dedo,modo);return true;}});};
function guardarHuella(k,o,dedo,r,modo){const ref=refDe(k,o),cons={ts:new Date().toISOString(),user:user?user.name:'',version:CONS_V};
 if(o.huella)(o.huellaHist=o.huellaHist||[]).push({ts:new Date().toISOString(),user:user?user.name:'',accion:'reemplazada',hash:o.huella.hash});
 o.huella={ref,hash:r.hash,dedo,ts:r.ts||new Date().toISOString(),user:user?user.name:'',equipo:r.equipo||'',consent:cons,sim:modo==='sim'?1:0};
 audit('HUELLA_REGISTRADA',nombreDe({k,o})+' · '+dedo+' · '+(modo==='sim'?'demostración':'equipo '+(r.equipo||''))+' · consentimiento '+CONS_V);
 save();pintarCampos(k,o.id);if(typeof rerender==='function'&&!document.querySelector('#modal-root .ov'))rerender();toast('Huella registrada.');}
function empezar(k,o,dedo,modo){const ref=refDe(k,o);
 if(modo==='sim'){let n=0;
  const d=dlg('Registrar huella',cartelSim()+'<div style="text-align:center;padding:6px"><div style="font-size:54px" aria-hidden="true">☝</div><p data-n style="font-size:1.1rem;font-weight:700">Apoyá el dedo (1 de 3)</p><button type="button" class="btn gold" data-ap>Apoyar el dedo</button></div>','<button class="btn ghost" data-x>Cancelar</button>');
  d.el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))return d.cerrar();
   if(e.target.closest('[data-ap]')){n++;if(n<3){d.q('[data-n]').textContent='Levantá el dedo y apoyalo otra vez ('+(n+1)+' de 3)';return;}
    d.cerrar();sha('sim|'+ref+'|'+Date.now()).then(h=>{const db=simDB();db[ref]=dedo;simSave(db);guardarHuella(k,o,dedo,{hash:h,equipo:'Demostración'},'sim');});}});return;}
 const d=dlg('Registrar huella','<div style="text-align:center;padding:10px"><div style="font-size:54px" aria-hidden="true">☝</div><p data-hu-msg aria-live="polite" style="font-size:1.15rem;font-weight:700">Apoyá el dedo en el lector (1 de 3)</p><p class="sm mut" data-hu-paso></p></div>','<button class="btn ghost" data-x>Cancelar</button>');
 d.el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))H._cancel=true;});
 const prog=j=>{const m=d.q('[data-hu-msg]'),p=d.q('[data-hu-paso]');if(m)m.textContent=j.mensaje||'';if(p)p.textContent=j.pasos>1?'Lectura '+j.paso+' de '+j.pasos:'';};
 H.pedir('/enrolar',{ref,dedo}).then(j=>H.esperar(j.trabajo,prog)).then(r=>{d.cerrar();
  if(r.ref!==ref||!/^[0-9a-f]{64}$/.test(r.hash||''))throw new Error('El lector devolvió un resultado inesperado.');
  guardarHuella(k,o,dedo,r,'real');},e=>{d.cerrar();const otro=e.res&&e.res.codigo==='huella_de_otro'?owner(e.res.ref):null;
  toast(otro?'Esa huella ya está registrada para '+nombreDe(otro)+'. No se registró.':e.message,1);});}
H.quitar=function(k,id){const o=owt(k,id);if(!o||!o.huella)return;if(!puede(k))return toast('No tenés permiso.',1);
 modal('Quitar la huella','<p style="margin:0">Se borra la huella de esta PC y de la ficha ('+(k==='emp'?'la persona':'el cliente')+' revoca el consentimiento).</p><label for="hu-mot">Motivo *</label><input id="hu-mot" maxlength="120" placeholder="Ej.: lo pidió el cliente">',
  {okText:'Quitar huella',onOk:async w=>{const mot=w.querySelector('#hu-mot').value.trim();if(mot.length<3){w._err('Escribí el motivo.');return false;}
   const x=o.huella;const fin=enPc=>{(o.huellaHist=o.huellaHist||[]).push({ts:new Date().toISOString(),user:user?user.name:'',accion:'quitada',hash:x.hash,motivo:mot,enPc});
    o.huella=null;const db=simDB();delete db[x.ref];simSave(db);audit('HUELLA_QUITADA',nombreDe({k,o})+' · '+mot+(enPc||x.sim?'':' · PENDIENTE borrar en el equipo '+(x.equipo||'')));save();pintarCampos(k,id);
    toast(enPc||x.sim?'Huella quitada.':'Huella quitada de la ficha. No se pudo borrar de la PC del lector: borrala desde esa PC.',!(enPc||x.sim));};
   if(x.sim||!H.listo()){fin(false);return true;}
   H.pedir('/borrar',{ref:x.ref}).then(()=>fin(true),()=>fin(false));return true;}});};

/* ---------- campo en la ficha (cliente) y en la credencial (empleado) ---------- */
function campoHtml(k,o){if(!o||!o.id)return '';const x=o.huella,ok=puede(k);
 return '<div class="nfc-field" data-huf="'+k+'|'+E(o.id)+'" style="margin-top:.6rem"><label>☝ Huella digital '+chipHtml()+'</label>'+
  (x?'<span class="tag ok">Registrada</span> <span class="sm mut">'+E(x.dedo||'')+' · '+E(fechaHora(x.ts))+(x.sim?' · demostración':'')+'</span>':'<span class="sm mut">Sin huella registrada.</span>')+
  (ok?'<div class="row" style="margin-top:.35rem"><button class="btn sm" type="button" data-act="huEnrolar" data-k="'+k+'" data-id="'+E(o.id)+'">'+(x?'Volver a registrar':'Registrar huella')+'</button>'+
   (x?'<button class="btn sm ghost" type="button" data-act="huQuitar" data-k="'+k+'" data-id="'+E(o.id)+'">Quitar</button>':'')+'</div>':'')+'</div>';}
H.campo=campoHtml;
function pintarCampos(k,id){$$('[data-huf]').forEach(el=>{const a=el.dataset.huf.split('|');if(k&&(a[0]!==k||a[1]!==id))return;const o=owt(a[0],a[1]);if(o)el.outerHTML=campoHtml(a[0],o);});}
A.huEnrolar=el=>H.enrolar(el.dataset.k,el.dataset.id);
A.huQuitar=el=>H.quitar(el.dataset.k,el.dataset.id);
if(typeof nfcFieldHTML==='function'){const o=nfcFieldHTML;g.nfcFieldHTML=function(k,x){return o.apply(this,arguments)+(on()?campoHtml(k,x):'');};}

/* ---------- tarjeta en Configuración → Periféricos ---------- */
function paintCfg(){const c=document.getElementById('hu-cfg');if(c)c.outerHTML=cfgCard();}
function cfgCard(){if(typeof user==='undefined'||!user)return '';const c=cfg(),s=H.st,p=par(),adm=esAdmin();let h='<div class="card" id="hu-cfg" style="margin-top:1rem"><div class="row" style="justify-content:space-between"><h3 style="margin:0">☝ Lector de huellas digitales</h3>'+(on()?chipHtml():'<span class="tag">Apagado</span>')+'</div>'+
 '<p class="sm mut">Compatible con ZKTeco <b>ZK9500</b> (y ZK4500, SLK20R, Live20R). Sirve para <b>fichar al personal</b> y para <b>identificar clientes, socios o pacientes</b>; nunca reemplaza al PIN, al nombre o al DNI.</p>';
 if(!on()){return h+(adm?'<div class="sm" style="padding:8px 10px;border:1px solid var(--bd,#ccc);border-radius:10px;margin:6px 0">Es un dato biométrico (sensible). Antes de activarlo: revisión legal del comercio (Ley 25.326 [VERIFICAR con asesor/a]) y consentimiento de cada persona, que el sistema pide al registrar la huella.</div>'+
   '<label class="chk"><input type="checkbox" id="hu-legal"> El comercio hizo la revisión legal y usará el consentimiento que pide el sistema.</label><div class="row" style="margin-top:.4rem"><button class="btn gold" data-act="huActivar">Activar lector de huellas</button></div>':'<p class="sm mut">Lo activa la administración.</p>')+'</div>';}
 h+='<div class="tw"><table><tbody>'+
  '<tr><td>Modo</td><td><b>'+(H.listo()?'Lector real'+(s&&s.simulado?' (SIMULADO por el agente)':''):simOn()?'Demostración (simulación)':'Lector real · sin conectar')+'</b></td></tr>'+
  '<tr><td>Agente en esta PC</td><td>'+(s?'Detectado · versión '+E(s.version)+' · '+E(s.equipo):'No detectado')+'</td></tr>'+
  '<tr><td>Software de ZKTeco</td><td>'+(s?(s.sdk?'Instalado':'No se encuentra'):'—')+'</td></tr>'+
  '<tr><td>Lector</td><td>'+(s?(s.lector?'Conectado':'No se detecta'):'—')+'</td></tr>'+
  '<tr><td>Este navegador</td><td>'+(p&&s&&s.emparejado?'Emparejado con '+E(p.equipo||s.equipo):'Sin emparejar')+'</td></tr>'+
  '<tr><td>Huellas guardadas en esta PC</td><td>'+(s?E(s.plantillas):'—')+'</td></tr></tbody></table></div>'+
  '<div class="row" style="margin-top:.6rem;flex-wrap:wrap"><button class="btn" data-act="huBuscar">Buscar el lector ahora</button>'+
  (s?'<button class="btn gold" data-act="huEmparejar">'+(p&&s.emparejado?'Volver a emparejar':'Emparejar este navegador')+'</button>':'')+
  '<button class="btn" data-act="huProbar">Probar: identificar una huella</button>'+(adm?'<button class="btn ghost" data-act="huApagar">Apagar</button>':'')+'</div>'+
  (adm?'<div style="margin-top:.7rem"><label class="chk"><input type="checkbox" id="hu-sim" '+(simOn()?'checked':'')+' data-act="huSim"> Modo demostración (lector simulado, rotulado «SIMULACIÓN»). Se usa sólo cuando no hay lector real listo.</label>'+
   '<label class="chk"><input type="checkbox" id="hu-u-f" '+(c.usos.fichaje?'checked':'')+' data-act="huUso" data-u="fichaje"> Fichar al personal con huella (modo kiosco)</label>'+
   '<label class="chk"><input type="checkbox" id="hu-u-c" '+(c.usos.clientes?'checked':'')+' data-act="huUso" data-u="clientes"> Identificar clientes, socios o pacientes (cobro y buscador)</label></div>':'')+
  '<details style="margin-top:.7rem"'+(s||simOn()?'':' open')+'><summary><b>Cómo se instala el lector real (una sola vez por PC)</b></summary><ol class="sm" style="margin:.5rem 0 0;padding-left:1.2rem">'+
  '<li>Enchufá el lector e instalá el software oficial de ZKTeco («ZKFinger SDK for Windows») desde <a href="https://www.zkteco.com/en/ZKFingerSDKforWindows/ZKFinger-SDK-for-Windows" target="_blank" rel="noopener noreferrer">zkteco.com</a>.</li>'+
  '<li>Descargá en la misma carpeta el <a href="'+DL+'vbong-huellas.exe" download>agente del lector</a> (Windows de 64 bits; <a href="'+DL+'vbong-huellas-32bits.exe" download>32 bits</a>) y el <a href="'+DL+'Instalar%20agente%20de%20huellas.cmd" download>instalador</a>, y ejecutá el instalador. Si Windows avisa que no está firmado: «Más información» → «Ejecutar de todas formas».</li>'+
  '<li>Volvé acá: el lector aparece solo. Tocá «Emparejar este navegador», mirá el código que aparece en la PC y escribilo. Si el navegador pregunta por dispositivos de la red local, respondé «Permitir».</li></ol>'+
  (!s?'<p class="sm mut">¿Ya lo instalaste? Probá abrir <a href="'+E(base()+'/estado')+'" target="_blank" rel="noopener noreferrer">la prueba del agente</a>: tiene que mostrar un texto que empieza con <code>{"agente":"vbong-huellas"</code>. Después tocá «Buscar el lector ahora».</p>':'')+'</details></div>';
 return h;}
if(typeof nfcCfgCard==='function'){const o=nfcCfgCard;g.nfcCfgCard=function(){return o.apply(this,arguments)+cfgCard();};}
A.huActivar=()=>{if(!esAdmin())return;const l=document.getElementById('hu-legal');if(!l||!l.checked)return toast('Confirmá la revisión legal para activarlo.',1);
 const c=cfg();c.on=true;audit('HUELLA_ACTIVADA','Revisión legal confirmada por '+(user?user.name:'')+' · consentimiento '+CONS_V);save();H.detectar().then(paintCfg);paintCfg();toast('Lector de huellas activado.');};
A.huApagar=()=>{if(!esAdmin())return;cfg().on=false;audit('HUELLA_APAGADA','Las huellas guardadas no se borran');save();paintCfg();toast('Lector de huellas apagado.');};
A.huSim=el=>{if(!esAdmin())return;cfg().sim=!!el.checked;save();pintarEstados();paintCfg();};
A.huUso=el=>{if(!esAdmin())return;cfg().usos[el.dataset.u]=!!el.checked;save();paintCfg();};
A.huBuscar=()=>{H.ts=0;H.detectar().then(s=>{paintCfg();toast(s?(s.lector?'Lector encontrado.':'Agente encontrado; el lector no está conectado.'):'No se encontró el agente en esta PC: seguí los pasos de instalación.',!s);});};
A.huProbar=()=>{H.identificar().then(r=>{toast(!r?'No se encontró esa huella.':r.fuera?'La huella está en la PC pero no en este sistema.':'Huella reconocida: '+nombreDe(r)+'.',!r||r.fuera);},e=>toast(e.message,1));};
A.huEmparejar=()=>{if(!esAdmin()&&!(typeof can==='function'&&can('settings')))return;
 fetch(base()+'/emparejar/iniciar',{method:'POST',cache:'no-store'}).then(r=>r.json()).then(()=>{
  modal('Emparejar el lector de huellas','<p style="margin:0">En la pantalla de <b>esta PC</b> apareció una ventana con un código de 6 números. Escribilo acá (vence en 5 minutos).</p><label for="hu-cod">Código</label><input id="hu-cod" inputmode="numeric" maxlength="6" placeholder="000000" style="font-size:1.4rem;letter-spacing:4px">',
   {okText:'Emparejar',onOk:async w=>{const c=w.querySelector('#hu-cod').value.replace(/\D/g,'');if(c.length!==6){w._err('Son 6 números.');return false;}
    try{const r=await fetch(base()+'/emparejar/confirmar',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:c})});const j=await r.json();
     if(!r.ok||!j.clave){w._err(j.error||'Código incorrecto.');return false;}
     guardarPar({clave:j.clave,equipo:j.equipo||'',ts:new Date().toISOString()});kc={k:null,c:''};audit('HUELLA_EMPAREJADA','Equipo '+(j.equipo||''));save();H.detectar().then(paintCfg);toast('Lector emparejado con este navegador.');return true;
    }catch(e){w._err('No se encuentra el agente del lector.');return false;}}});},()=>toast('No se encuentra el agente del lector en esta PC.',1));};

/* ---------- fichaje con huella (kiosco de Recursos Humanos) ---------- */
function kioskPaint(){const k=document.getElementById('hr-kiosk');if(!k||k.querySelector('[data-hu-fich]'))return;
 if(!on()||!cfg().usos.fichaje||typeof hrCfg!=='function'||!hrCfg().methods.finger)return;
 const alt=k.querySelector('.hk-alt');if(!alt)return;
 alt.insertAdjacentHTML('beforeend','<button class="btn gold" data-act="huFichar" data-hu-fich>☝ Fichar con huella</button>'+(H.modo()==='sim'?' <span class="tag warn">simulación</span>':''));}
A.huFichar=()=>{if(!document.getElementById('hr-kiosk'))return;H.identificar({tipos:['emp']}).then(r=>{
  if(!r||r.fuera)return hrKMsg('No se reconoció la huella. Probá de nuevo o fichá con tu PIN.',1);
  const e=r.o,p=hrPunch(e,'huella');if(p.err)return hrKMsg(p.err,1);
  hrKMsg(e.name+': '+(p.kind==='in'?'¡entrada':'salida')+' registrada '+(typeof hm==='function'?hm(p.p.ts):'')+(p.kind==='in'?'!':''));},
 e=>hrKMsg(e.message,1));};
if(typeof hrKioskRender==='function'){const o=hrKioskRender;g.hrKioskRender=function(){const r=o.apply(this,arguments);try{kioskPaint();}catch(e){}return r;};}

/* ---------- ☝ en el cobro y en el buscador general (clientes, socios, pacientes) ---------- */
function botonCliente(inp,alIdentificar){if(!inp||inp.dataset.hu||!on()||!cfg().usos.clientes||!H.modo())return;inp.dataset.hu='1';
 const b=document.createElement('button');b.type='button';b.className='btn sm';b.setAttribute('data-hu-c','1');b.title='Identificar con huella';b.textContent='☝ Huella';b.style.marginLeft='6px';
 b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();b.disabled=true;
  H.identificar({tipos:['cust']}).then(r=>{b.disabled=false;
   if(!r||r.fuera)return toast('No se encontró esa huella. Buscalo por nombre, WhatsApp o DNI.',1);
   alIdentificar(r.o,inp);toast('Cliente identificado por huella: '+nombreDe(r)+'.');},e=>{b.disabled=false;toast(e.message,1);});});
 inp.insertAdjacentElement('afterend',b);}
function porHuella(){botonCliente(document.getElementById('cb-q'),(c)=>{if(typeof A.cbcust==='function')A.cbcust({dataset:{id:c.id}});});
 botonCliente(document.getElementById('ux-q'),(c,inp)=>{inp.value=(typeof custFull==='function'?custFull(c):c.name);['input','keyup'].forEach(t=>inp.dispatchEvent(new Event(t,{bubbles:true})));inp.focus();});
 kioskPaint();}
/* versiones sin tarjeta NFC: la tarjeta del lector se agrega al final de Configuración */
function cfgSuelta(){if(typeof user==='undefined'||!user||!on()||document.getElementById('hu-cfg'))return;const v=document.getElementById('view');const h=v&&v.querySelector('h1');if(!h||h.textContent.trim()!=='Configuración')return;const d=document.createElement('div');d.innerHTML=cfgCard();while(d.firstChild)v.appendChild(d.firstChild);}
let pend=0;new MutationObserver(()=>{if(pend)return;pend=setTimeout(()=>{pend=0;try{porHuella();cfgSuelta();}catch(e){}},60);}).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- demostración: personal y clientes de ejemplo con huella simulada ---------- */
function demoSeed(){if(IS_CLIENT)return;const c=cfg();if(c.seeded||typeof user==='undefined'||!user)return;c.seeded=1;c.on=true;if(c.sim===null||c.sim===undefined)c.sim=true;
 const cons={ts:new Date().toISOString(),user:'Datos de ejemplo',version:CONS_V};const db=simDB();
 function marca(k,o,dedo){if(!o||o.huella)return;const ref=refDe(k,o);o.huella={ref,hash:('0123456789abcdef'.repeat(4)).slice(0,64),dedo,ts:new Date().toISOString(),user:'Datos de ejemplo',equipo:'Demostración',consent:cons,sim:1};db[ref]=dedo;}
 (S.employees||[]).filter(e=>e.active).slice(0,4).forEach(e=>marca('emp',e,'Índice derecho'));
 (S.customers||[]).filter(x=>x.status!=='baja').slice(0,4).forEach(x=>marca('cust',x,'Índice derecho'));
 simSave(db);if(typeof hrCfg==='function'){const h=hrCfg();h.methods.finger=true;}
 save();}
setInterval(()=>{try{demoSeed();}catch(e){}},1500);
})(window);
