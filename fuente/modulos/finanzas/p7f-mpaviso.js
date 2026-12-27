/* ===== V27.48 · Aviso por voz y notificación cuando entra una transferencia de Mercado Pago (sólo Almacén RAVE) =====
   El servidor trae cada minuto los cobros de la cuenta de Mercado Pago (transferencias a alias/CVU, QR, Point) a mp_pagos (función «mpago»
   + pg_cron «vb-mpago»). Con el sistema abierto (dueño o encargado), cada 20 s se leen los nuevos: cuando uno queda APROBADO
   dice en voz alta «Transferencia aprobada de $ …», muestra una notificación del navegador y un aviso en pantalla.
   Sólo avisa de lo que Mercado Pago confirma como acreditado (estado «approved»): nunca por un comprobante o captura del cliente. */
const MPA_KEY='vb.mpa.visto';
/* V28.8 · se configura en «Avisos y sonidos» (p72-avisos.js), por equipo */
function mpaCfg(){return avCfg().mp;}
function mpaSeen(){try{return JSON.parse(localStorage.getItem(MPA_KEY)||'null');}catch(e){return null;}}
function mpaSetSeen(a){try{localStorage.setItem(MPA_KEY,JSON.stringify(a.slice(-300)));}catch(e){}}
const MPA_TR=['account_money','bank_transfer'];
function mpaTxt(p){const imp=money(p.monto);return (MPA_TR.includes(p.medio)?'Transferencia aprobada de ':'Cobro aprobado de Mercado Pago por ')+imp;}
function mpaSpeak(t){try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t.replace(/\$\s?/g,'').replace(/\./g,'')+' pesos. Ya se acreditó.');u.lang='es-AR';u.rate=1;u.volume=avVol();
 const vs=speechSynthesis.getVoices?speechSynthesis.getVoices():[];const v=vs.find(x=>/^es[-_]AR/i.test(x.lang))||vs.find(x=>/^es/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
function mpaNotify(p){const c=mpaCfg(),t=(p.id==='prueba'?'Prueba. ':'')+mpaTxt(p);
 if(avVol()){if(c.son==='voz')mpaSpeak(t);else if(c.son==='tono')avTono([[1047,0,.14],[1319,.15,.14],[1568,.3,.32]],.28*avVol());}
 if(c.noti&&typeof Notification!=='undefined'&&Notification.permission==='granted'){try{new Notification('✅ '+t,{body:'Mercado Pago · '+fmtDT(Date.parse(p.fecha))+(p.referencia?' · '+p.referencia:''),tag:'mp-'+p.id,renotify:false,silent:true});}catch(e){}}
 if(p.id==='prueba')return avCartel('Prueba de aviso',money(p.monto),'Así te avisa cuando la plata ya impactó');
 avCartel(MPA_TR.includes(p.medio)?'Transferencia aprobada · ya impactó':'Cobro aprobado · ya impactó',money(p.monto),'Mercado Pago'+(p.referencia?' · '+p.referencia:''));
 try{(S.mpAvisos||(S.mpAvisos=[])).unshift({id:p.id,t:Date.now(),monto:p.monto,medio:p.medio});S.mpAvisos.length=Math.min(S.mpAvisos.length,50);}catch(e){}
 if(typeof audit==='function')audit('MP_COBRO_AVISADO',t+' · op. '+p.id);}
let mpaBusy=false,mpaLast=0,mpaErr='';
/* V28.8 · sólo se anuncia lo que entra AHORA. Al ingresar, lo anterior se da por visto (ya lo avisó el turno anterior u otro equipo) y no suena.
   Si el equipo estuvo sin internet o suspendido, lo que entró mientras tanto va junto en un solo cartel. */
const MPA_RECIEN=5*60000;let mpaSes=null,mpaOk=0;
function mpaReady(){return typeof pushCloud==='function'&&!!pushCloud()&&typeof cl!=='undefined'&&!!cl&&!!cl.comercio;}
async function mpaRead(){return await rpc('mp_pagos_leer',{p_comercio:cl.comercio.id,p_desde:new Date(Date.now()-6*36e5).toISOString()})||[];}
async function mpaCheck(force){if(mpaBusy||!mpaCfg().on||!mpaReady())return;
 if(!force&&Date.now()-mpaLast<18000)return;mpaBusy=true;mpaLast=Date.now();
 try{const L=await mpaRead();mpaErr='';
  let seen=mpaSeen();const ok=L.filter(p=>p.estado==='approved');const quien=(typeof user!=='undefined'&&user&&user.name)||mpaSes||'';
  const ingreso=seen===null||mpaSes===null||quien!==mpaSes,corte=Date.now()-mpaOk>MPA_RECIEN;mpaSes=quien;mpaOk=Date.now();
  if(seen===null){mpaSetSeen(ok.map(p=>p.id));return;}   // primera vez en este equipo: no repite lo viejo
  const nuevos=ok.filter(p=>!seen.includes(p.id)).reverse();if(!nuevos.length)return;
  mpaSetSeen(seen.concat(nuevos.map(p=>p.id)));if(typeof f2MPLoad==='function')f2MPLoad();
  const recien=p=>Date.now()-Date.parse(p.fecha)<MPA_RECIEN;
  let uno=ingreso||corte?nuevos.filter(recien):nuevos,junto=ingreso?[]:nuevos.filter(p=>!uno.includes(p));if(uno.length>3){junto=junto.concat(uno);uno=[];}
  if(junto.length===1){uno=junto.concat(uno);junto=[];}
  uno.forEach((p,i)=>setTimeout(()=>mpaNotify(p),i*3500));
  if(junto.length){const t='Entraron '+junto.length+' cobros de Mercado Pago por '+money(junto.reduce((a,p)=>a+(+p.monto||0),0));avCartel('Entraron '+junto.length+' cobros mientras no había conexión',money(junto.reduce((a,p)=>a+(+p.monto||0),0)),'El detalle está en 💸 Transferencias y avisos');if(typeof audit==='function')audit('MP_COBRO_AVISADO',t);}
 }catch(e){mpaErr=String(e.message||e);}finally{mpaBusy=false;}}
setInterval(()=>mpaCheck(false),20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mpaCheck(true);});
function mpaCard(){const c=mpaCfg(),cloud=typeof pushCloud==='function'&&pushCloud();
 return `<div class="card" id="mpa-card"><h2>🔔 Aviso de transferencias aprobadas (Mercado Pago)</h2>
 <p class="sm" style="margin-top:0">Cuando entra una transferencia a tu alias/CVU de Mercado Pago y queda <b>acreditada</b>, el sistema te avisa. No hace falta revisar la app de Mercado Pago. Funciona con el sistema abierto (en la compu de caja o en el celular).</p>
 <p class="sm">${c.on?'<span class="tag ok">Prendido en este equipo</span>':'<span class="tag warn">Apagado en este equipo</span>'}</p>
 <div class="row" style="gap:.5rem;margin-top:.4rem"><button class="btn" data-act="trAbrir">💸 Transferencias y avisos</button><button class="btn" data-act="avAbrir">⚙ Avisos y sonidos</button><button class="btn" data-act="avProbar">🔊 Probar aviso</button></div>
 ${!cloud?'<p class="sm warnbox">Necesita la sincronización en la nube activa.</p>':mpaErr?`<p class="sm warnbox">Todavía no disponible (${esc(mpaErr)}).</p>`:''}
 <details style="margin-top:.5rem"><summary><b>Conectar la cuenta de Mercado Pago (una sola vez)</b></summary><ol class="sm" style="margin:.4rem 0 0;padding-left:1.2rem;display:grid;gap:.4rem">
 <li>Con la cuenta de Mercado Pago del negocio, entrá a <b>mercadopago.com.ar/developers</b> → <b>Tus integraciones</b> → <b>Crear aplicación</b> (producto «Checkout Pro» o «Pagos online»).</li>
 <li>En la aplicación, copiá el <b>Access Token de producción</b>.</li>
 <li>En Supabase → Edge Functions → Secrets, cargá <b>MP_ACCESS_TOKEN</b> con ese valor (no se lo des a nadie ni lo pegues en un chat).</li>
 <li>Volvé acá y tocá <b>Probar aviso</b>. El servidor consulta Mercado Pago cada minuto: no hace falta nada más.</li></ol></details>
 <p class="sm mut">Sólo avisa lo que Mercado Pago confirma como aprobado: nunca te fíes de un comprobante o captura que manda el cliente. Otras billeteras y bancos no tienen conexión.</p></div>`;}
{const _fp=f2Point;f2Point=function(){return mpaCard()+_fp.apply(this,arguments);};}
