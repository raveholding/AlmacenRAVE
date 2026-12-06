/* ===== V27.48 · Aviso por voz y notificación cuando entra una transferencia de Mercado Pago (sólo Almacén RAVE) =====
   El servidor trae cada minuto los cobros de la cuenta de Mercado Pago (transferencias a alias/CVU, QR, Point) a mp_pagos (función «mpago»
   + pg_cron «vb-mpago»). Con el sistema abierto (dueño o encargado), cada 20 s se leen los nuevos: cuando uno queda APROBADO
   dice en voz alta «Transferencia aprobada de $ …», muestra una notificación del navegador y un aviso en pantalla.
   Sólo avisa de lo que Mercado Pago confirma como acreditado (estado «approved»): nunca por un comprobante o captura del cliente. */
const MPA_KEY='vb.mpa.visto';
function mpaCfg(){return S.cfg.mpAviso||(S.cfg.mpAviso={on:true,voz:true,noti:true});}
function mpaSeen(){try{return JSON.parse(localStorage.getItem(MPA_KEY)||'null');}catch(e){return null;}}
function mpaSetSeen(a){try{localStorage.setItem(MPA_KEY,JSON.stringify(a.slice(-300)));}catch(e){}}
const MPA_TR=['account_money','bank_transfer'];
function mpaTxt(p){const imp=money(p.monto);return (MPA_TR.includes(p.medio)?'Transferencia aprobada de ':'Cobro aprobado de Mercado Pago por ')+imp;}
function mpaSpeak(t){try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t.replace(/\$\s?/g,'').replace(/\./g,'')+' pesos. Ya se acreditó.');u.lang='es-AR';u.rate=1;
 const vs=speechSynthesis.getVoices?speechSynthesis.getVoices():[];const v=vs.find(x=>/^es[-_]AR/i.test(x.lang))||vs.find(x=>/^es/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
function mpaNotify(p){const c=mpaCfg(),t=mpaTxt(p);
 if(c.voz)mpaSpeak(t);
 if(c.noti&&typeof Notification!=='undefined'&&Notification.permission==='granted'){try{new Notification('✅ '+t,{body:'Mercado Pago · '+fmtDT(Date.parse(p.fecha))+(p.referencia?' · '+p.referencia:''),tag:'mp-'+p.id,renotify:false});}catch(e){}}
 toast('✅ '+t+' · ya impactó en Mercado Pago');
 try{(S.mpAvisos||(S.mpAvisos=[])).unshift({id:p.id,t:Date.now(),monto:p.monto,medio:p.medio});S.mpAvisos.length=Math.min(S.mpAvisos.length,50);}catch(e){}
 if(typeof audit==='function')audit('MP_COBRO_AVISADO',t+' · op. '+p.id);}
let mpaBusy=false,mpaLast=0,mpaErr='';
function mpaReady(){return typeof pushCloud==='function'&&!!pushCloud()&&typeof cl!=='undefined'&&!!cl&&!!cl.comercio;}
async function mpaRead(){return await rpc('mp_pagos_leer',{p_comercio:cl.comercio.id,p_desde:new Date(Date.now()-6*36e5).toISOString()})||[];}
async function mpaCheck(force){if(mpaBusy||!mpaCfg().on||!mpaReady())return;
 if(!force&&Date.now()-mpaLast<18000)return;mpaBusy=true;mpaLast=Date.now();
 try{const L=await mpaRead();mpaErr='';
  let seen=mpaSeen();const ok=L.filter(p=>p.estado==='approved');
  if(seen===null){mpaSetSeen(ok.map(p=>p.id));return;}   // primera vez en este equipo: no repite lo viejo
  const nuevos=ok.filter(p=>!seen.includes(p.id)).reverse();
  nuevos.forEach((p,i)=>setTimeout(()=>mpaNotify(p),i*3500));
  if(nuevos.length){seen=seen.concat(nuevos.map(p=>p.id));mpaSetSeen(seen);if(typeof f2MPLoad==='function')f2MPLoad();}
 }catch(e){mpaErr=String(e.message||e);}finally{mpaBusy=false;}}
setInterval(()=>mpaCheck(false),20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mpaCheck(true);});
A.mpaTog=el=>{const c=mpaCfg(),k=el.dataset.k;c[k]=!c[k];save();
 if(k==='noti'&&c.noti&&typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission().then(()=>rerender());
 rerender();};
A.mpaTest=()=>{const c=mpaCfg();if(c.noti&&typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission();mpaNotify({id:'prueba',monto:1250000,medio:'account_money',fecha:new Date().toISOString()});};
function mpaCard(){const c=mpaCfg(),cloud=typeof pushCloud==='function'&&pushCloud();const np=typeof Notification==='undefined'?'no disponible en este equipo':Notification.permission==='granted'?'permitidas':Notification.permission==='denied'?'bloqueadas en el navegador':'falta permitir';
 const sw=(k,t)=>`<label class="row" style="gap:.5rem;align-items:center;min-height:44px"><input type="checkbox" data-act="mpaTog" data-k="${k}" ${c[k]?'checked':''}> ${t}</label>`;
 return `<div class="card" id="mpa-card"><h2>🔔 Aviso de transferencias aprobadas (Mercado Pago)</h2>
 <p class="sm" style="margin-top:0">Cuando entra una transferencia a tu alias/CVU de Mercado Pago y queda <b>acreditada</b>, el sistema lo dice en voz alta y muestra una notificación. No hace falta revisar la app de Mercado Pago. Funciona con el sistema abierto (en la compu de caja o en el celular).</p>
 ${sw('on','Avisarme de los cobros aprobados')}${sw('voz','Decirlo en voz alta')}${sw('noti','Notificación en pantalla ('+np+')')}
 <div class="row" style="gap:.5rem;margin-top:.4rem"><button class="btn" data-act="mpaTest">🔊 Probar aviso</button></div>
 ${!cloud?'<p class="sm warnbox">Necesita la sincronización en la nube activa.</p>':mpaErr?`<p class="sm warnbox">Todavía no disponible (${esc(mpaErr)}).</p>`:''}
 <details style="margin-top:.5rem"><summary><b>Conectar la cuenta de Mercado Pago (una sola vez)</b></summary><ol class="sm" style="margin:.4rem 0 0;padding-left:1.2rem;display:grid;gap:.4rem">
 <li>Con la cuenta de Mercado Pago del negocio, entrá a <b>mercadopago.com.ar/developers</b> → <b>Tus integraciones</b> → <b>Crear aplicación</b> (producto «Checkout Pro» o «Pagos online»).</li>
 <li>En la aplicación, copiá el <b>Access Token de producción</b>.</li>
 <li>En Supabase → Edge Functions → Secrets, cargá <b>MP_ACCESS_TOKEN</b> con ese valor (no se lo des a nadie ni lo pegues en un chat).</li>
 <li>Volvé acá y tocá <b>Probar aviso</b>. El servidor consulta Mercado Pago cada minuto: no hace falta nada más.</li></ol></details>
 <p class="sm mut">Sólo avisa lo que Mercado Pago confirma como aprobado: nunca te fíes de un comprobante o captura que manda el cliente. Otras billeteras y bancos no tienen conexión.</p></div>`;}
{const _fp=f2Point;f2Point=function(){return mpaCard()+_fp.apply(this,arguments);};}
