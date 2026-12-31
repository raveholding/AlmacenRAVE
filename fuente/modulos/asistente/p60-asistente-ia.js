/* =====================================================================
   ASISTENTE INTELIGENTE (V27.89) — módulo «asistia» que se prende y apaga según el plan (VB Total)
   Suma al asistente de texto y voz que ya existía (app/p3d-assist.js), sin sacarle nada:
   · Avisos: una sola bandeja con lo urgente, las oportunidades y el resumen. La campana abre esta bandeja.
   · Voz ida y vuelta: Alt + V mantenido (o el botón 🎙) para hablar; lee las respuestas en castellano de Argentina.
   · IA opcional (función «asistente» en la nube): entiende frases libres. SIN clave sigue funcionando con reglas gratis.
     La IA nunca ejecuta: a lo sumo propone una frase que pasa por el mismo registro de acciones, permisos y confirmación.
   · Modo público (clientes): Telegram y WhatsApp, apagado hasta que el administrador lo prende. «Probar como cliente» acá.
   Apagado el módulo, queda el asistente de siempre.
   ===================================================================== */
const ASIS={tab:'hablar',pub:false,av:[],at:0,ia:null,iaMsg:'',cloud:null,hold:false,nuevos:new Set(),toasted:false,hist:[]};
/* demo de Vincular Business (no los sistemas de clientes que usan el mismo molde): se ve en todas; al elegir un plan en la vista previa, aparece sólo en VB Total */
/* Telegram y WhatsApp: poner en true cuando estén instaladas en la nube las funciones «telegram» y «canales» de V27.89 */
const ASIS_CANALES=true;
/* «muestra»: sistema de un cliente que todavía lo está evaluando (Membranas Salta, Repuestos T): se ve como en las demos, sin tocar sus datos */
const ASIS_MUESTRA=!IS_CLIENT&&!!(window.RAVE_DEMO||{}).muestra;
const ASIS_DEMO=!IS_CLIENT&&(!!window.ASIS_TEST||ASIS_MUESTRA||/demo de Vincular Business/i.test(String((window.RAVE_DEMO||{}).slogan||'')));
if(typeof GI_MODS!=='undefined')GI_MODS.push({k:'asistia',t:'Asistente inteligente (voz, avisos e IA)',d:'Avisa solo lo urgente y las oportunidades (stock que se termina, vencimientos, lo que no se vende, combos, fechas, caja), responde por voz o escrito y puede atender clientes por Telegram y WhatsApp.'+(ASIS_DEMO?' En tu negocio viene con VB Total.':''),get plan(){return ASIS_DEMO&&!(S&&S.cfg&&S.cfg.planVisto)?'esencial':'total';},scr:'config'});
const asisOn=()=>{try{return typeof giOn==='function'&&giOn('asistia')&&asCfg().on!==false;}catch(e){return false;}};
const asisRol=()=>!user?'cliente':user.role==='admin'?'dueno':user.role==='supervisor'?'encargado':'vendedor';
const asisGest=()=>['dueno','encargado'].includes(asisRol());
const asisC=()=>{const c=asCfg();return c.ia||(c.ia={});};
const asisNube=()=>!!(IS_CLIENT&&typeof CLOUD!=='undefined'&&CLOUD.on&&typeof cl!=='undefined'&&cl.ready&&cl.comercio);
/* primera vez: en Almacén RAVE y en las demos arranca prendido; en los demás sistemas lo prende el administrador en Módulos */
function asisInit(){try{if(typeof giCfg!=='function'||!S||!S.cfg)return;const c=giCfg();if(c.asistia===undefined&&(ASIS_DEMO||IS_CLIENT||window.VB_ASIS))c.asistia=1;
 /* sistemas con fuente propia (tools/mejoras/inyectar.py --asistente): la primera vez arranca con voz; después manda lo que elija el dueño */
 if(window.VB_ASIS&&!S.cfg.asisVB){S.cfg.asisVB=1;S.cfg.assistant=Object.assign({},S.cfg.assistant||{},{on:true,voice:true});}
 if(ASIS_DEMO&&c.asistia&&!S.cfg.asisDemo){S.cfg.asisDemo=1;S.cfg.assistant=Object.assign({},S.cfg.assistant||{},{on:true,voice:true,tts:false});
  /* datos de ejemplo para que se vea: lo más vendido queda con poco stock y otro producto tiene un lote por vencer */
  if(ASIS_MUESTRA)return void document.documentElement.classList.toggle('asis-on',asisOn());
  const q={};S.sales.forEach(s=>{if(s.status==='ok'&&s.ts>now()-14*864e5)(s.items||[]).forEach(i=>{q[i.pid]=(q[i.pid]||0)+i.qty;});});
  const L=Object.keys(q).map(prod).filter(p=>p&&p.unit==='u'&&!isKit(p)&&!p.noStock&&p.stock>8&&!p.vars&&!p.variants).sort((a,b)=>q[b.id]-q[a.id]);if(L[0])L[0].stock=Math.max(1,Math.round(q[L[0].id]/10));
  if(L[1]&&typeof lotesL==='function'&&!lotesL().length&&!S.bc&&!SCREENS.gsocios){L[1].lotes=true;lotesL().push({id:'as-ej-lote',pid:L[1].id,cod:'EJ-12',vto:dkey(now()+5*864e5),ini:6,qty:6,cost:L[1].cost,est:'ACTIVO',ts:now()-20*864e5,user:'ejemplo'});}}}catch(e){}
 try{document.documentElement.classList.toggle('asis-on',asisOn());}catch(e){}}

['vbfPlan','giPlan'].forEach(k=>{if(typeof A[k]!=='function')return;const o=A[k];A[k]=function(){try{S.cfg.planVisto=1;const p=GI_PORD.includes((arguments[0]||{}).value)?arguments[0].value:((arguments[0]||{}).dataset||{}).p;if(p==='total'&&giCfg().asistia===undefined)giCfg().asistia=1;}catch(e){}return o.apply(this,arguments);};});

/* ---------- datos del comercio que ve el cliente ---------- */
function asisPub(){const c=asisC(),m=S.menu||{},h=m.hours||{};
 const med=c.medios!==undefined?c.medios:'efectivo, tarjeta, transferencia y QR';
 return{nombre:S.tenant.name||'',rubro:c.rubro||(S.rubros||[]).filter(r=>r.kind==='rubro').map(r=>r.name).slice(0,4).join(', '),direccion:c.direccion!==undefined?c.direccion:(S.tenant.address||''),
  horarios:c.horarios!==undefined?c.horarios:(h.open&&h.close?'de '+h.open+' a '+h.close:''),medios:med,envios:c.envios||'',promos:c.promos||'',turnos:c.turnos||''};}
const asisCat=()=>S.products.filter(p=>p.menu&&p.active!==false&&!p.archived).map(p=>({n:pfull(p),p:p.price,d:!!p.noStock||stockOf(p)>0||(typeof canOver==='function'&&canOver(p)&&isKit(p))}));

/* ---------- avisos ---------- */
const asisK=()=>'asis.vistos.'+DBNAME+'.'+(user?user.id||user.name:'');
const asisVistos=()=>{try{const o=JSON.parse(localStorage.getItem(asisK())||'{}');const t=now();Object.keys(o).forEach(k=>{if(o[k]<t)delete o[k];});return o;}catch(e){return{};}};
function asisMarcar(clave,ms){const o=asisVistos();o[clave]=now()+ms;try{localStorage.setItem(asisK(),JSON.stringify(o));}catch(e){}}
function asisDatos(){const pend=[];try{Object.entries(uxBadges()).forEach(([k,x])=>{if(k!=='caja'&&SCREENS[k]&&uxVis(k))pend.push({k,n:x.n,c:x.c,t:x.t});});}catch(e){}
 let deudas=null;try{if(asisGest()&&typeof finCustOpen==='function'){const L=finCustOpen().filter(o=>o.due&&o.due<now());deudas={vencido:L.reduce((a,o)=>a+(+o.amt||0),0),clientes:new Set(L.map(o=>o.cust)).size};}}catch(e){}
 return{ahora:now(),ciudad:(S.tenant.address||'')+' '+(asisC().direccion||''),comida:window.RAVE_DEMO||window.VB_ASIS?!SCREENS.gsocios&&!S.bc&&!!(S.rubros||[]).some(r=>/bebida|almac|vino|comida|carne|fiambr|kiosc|cafe|pizza|panader|golosin/i.test(r.name)):true,prods:S.products,ventas:S.sales,lotes:(S.lotes||[]).filter(l=>{const p=prod(l.pid);return p&&p.lotes;}),cierres:S.closures||[],turnos:S.sessions||[],deudas,pend};}
function asisCalc(force){if(!user||!asisOn())return[];if(!force&&ASIS.at&&now()-ASIS.at<120000&&ASIS.u===user.name)return ASIS.av;
 let L=[];try{L=ASN.paraRol(ASN.avisos(asisDatos()),asisRol());}catch(e){console.error('asistente: avisos',e);}
 const off=asisC().tipos||{};const v=asisVistos();L=L.filter(a=>!v[a.clave]&&off[a.tipo]!==0&&(!a.scr||(SCREENS[a.scr]&&uxVis(a.scr))));
 if(ASIS.u!==user.name)ASIS.nuevos=new Set();ASIS.av=L;ASIS.at=now();ASIS.u=user.name;return L;}
function asisCampana(){try{const b=document.querySelector('#top .ux-bell');if(!b)return;const L=asisCalc();const u=L.filter(a=>a.tag==='Urgente').length,n=L.length;const k=u+'/'+n;if(b.dataset.asis===k)return;b.dataset.asis=k;let s=b.querySelector('.ux-bd');if(!n){s&&s.remove();}else{if(!s){s=document.createElement('span');b.appendChild(s);}s.className='ux-bd '+(u?'red':'amber');s.textContent=n>99?'99+':n;}b.setAttribute('aria-label','Avisos'+(n?' ('+n+(u?', '+u+' urgentes':'')+')':''));}catch(e){}}
/* aviso al entrar y cuando aparece algo urgente nuevo. En voz alta sólo si se prende, y nunca lee montos ni datos de caja */
function asisRonda(){if(!user||!asisOn()||$('#panel').hidden)return;const L=asisCalc(true);const U=L.filter(a=>a.tag==='Urgente'&&!ASIS.nuevos.has(a.clave));L.forEach(a=>ASIS.nuevos.add(a.clave));asisCampana();
 if(U.length){const m=U.length===1?'Aviso urgente: '+U[0].t:'Tenés '+U.length+' avisos urgentes. Tocá la campana.';if(!document.querySelector('#modal-root .ov')&&curScreen!=='vender')toast('✨ '+m);
  if(asCfg().hablaSolo){const p=U.find(a=>!a.g);asisDecir((U.length===1?'Hay un aviso urgente. ':'Hay '+U.length+' avisos urgentes. ')+(p?p.t:''),true);}}
 if(AS.open&&ASIS.tab==='avisos'&&!$('#as-dock').contains(document.activeElement))asPaint();}
setInterval(()=>{try{asisRonda();}catch(e){}},300000);
const ASIS_IC={stock:'📦',vto:'⏳',quieto:'🐢',combo:'🎁',fecha:'📅',precio:'🏷️',caja:'💵',deuda:'💳',pend:'🔔',ventas:'📊'};
const ASIS_TIPOS={stock:'Stock que se termina',vto:'Vencimientos',quieto:'Productos que no se venden',combo:'Combos sugeridos',fecha:'Fechas comerciales',precio:'Precios por debajo del costo',caja:'Caja abierta y diferencias',deuda:'Deudas vencidas',pend:'Pendientes de los módulos',ventas:'Resumen de ventas de ayer'};
A.asisIr=el=>{const a=ASIS.av.find(x=>x.id===el.dataset.id);if(!a)return;AS.open=false;const p=a.pid&&prod(a.pid);
 if(a.scr==='inventario'&&typeof invF==='object'){invF.q=p?pfull(p):'';invF.low=!p&&a.tipo==='stock';invF.rub='';}if(a.scr==='finanzas'&&typeof finTab!=='undefined')finTab='hoy';go(a.scr);asPaint();};
A.asisListo=el=>{const a=ASIS.av.find(x=>x.id===el.dataset.id);if(!a)return;asisMarcar(a.clave,el.dataset.h?+el.dataset.h*36e5:45*864e5);audit('ASISTENTE_AVISO',(el.dataset.h?'pospuesto':'resuelto')+' · '+a.id+' · '+a.t.slice(0,120));save();asisCalc(true);asisCampana();asPaint();};
A.asisLeer=el=>{const L=el.dataset.id?ASIS.av.filter(x=>x.id===el.dataset.id):ASIS.av.slice(0,4);asisDecir(L.map(a=>a.t+' '+a.a).join('\n')||'No hay avisos.',true);};
A.asisTab=el=>{ASIS.tab=el.dataset.t;if(ASIS.tab==='avisos')asisCalc(true);asPaint();};
A.asisModo=el=>{ASIS.pub=el.dataset.p==='1';AS.pending=null;ASIS.hist=[];asPush('a',ASIS.pub?ASN.publico('hola',asisPub()).msg:'Volviste al modo del equipo.','');asPaint();};
A.asisDecir=el=>asRun(el.dataset.q,'text');
/* se engancha al entrar (después de las capas de rubro, que también cambian la campana) */
function asisCampanaOn(){if(!A.uxBell||A.uxBell._asis)return;const _b=A.uxBell;A.uxBell=function(){if(!asisOn())return _b.apply(this,arguments);if(AS.open&&ASIS.tab==='avisos'){AS.open=false;return asPaint();}ASIS.tab='avisos';AS.open=true;asisCalc(true);asisCampana();asPaint();};A.uxBell._asis=1;}
{const _s=showPanel;showPanel=function(){asisInit();asisCampanaOn();const r=_s.apply(this,arguments);try{if(asisOn()){asisCampana();if(ASIS.ses!==user){ASIS.ses=user;ASIS.pub=false;ASIS.hist=[];ASIS.tab='hablar';setTimeout(()=>{asisRonda();asisEstado();},1200);}asPaint();}}catch(e){}return r;};}

/* ---------- voz ---------- */
let asisVz=null;function asisVoz(){if(asisVz)return asisVz;try{const V=speechSynthesis.getVoices();asisVz=V.find(v=>/es[-_]AR/i.test(v.lang))||V.find(v=>/es[-_](419|MX|US|UY|CL)/i.test(v.lang))||V.find(v=>/^es/i.test(v.lang))||null;}catch(e){}return asisVz;}
function asisDecir(t,force){try{if(!window.speechSynthesis||(!force&&!asCfg().tts))return;speechSynthesis.cancel();const h=ASN.hablado(t);(h.match(/[^.!?]+[.!?]*/g)||[h]).slice(0,14).forEach(x=>{if(!x.trim())return;const u=new SpeechSynthesisUtterance(x.trim());u.lang='es-AR';const v=asisVoz();if(v)u.voice=v;u.rate=1.03;speechSynthesis.speak(u);});}catch(e){}}
{const _s=asSay;asSay=function(t){return asisOn()?asisDecir(String(t).replace(/\s*·\s*costo [^·\n]*?(?=\.?(?:\n|$)|\s·)/gi,'')):_s(t);};/* el costo se ve en pantalla, pero no se dice en voz alta delante de un cliente */}
{const _m=A.asMic;A.asMic=function(){if(!asisOn())return _m.apply(this,arguments);if(AS.listening){try{asRec&&asRec.stop();}catch(e){}return;}asisOir(false);};}
/* V29.18 · por qué no anda el micrófono, en palabras: distingue permiso, servicio de voz del teléfono, app equivocada y micrófono ocupado */
const VOZ_UA=()=>{const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),and=/Android/i.test(u);return{ios,and,cel:ios||and,app:/; wv\)|FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|MicroMessenger|GSA\//.test(u),sam:/SamsungBrowser/.test(u),ff:/Firefox|FxiOS/.test(u),crios:/CriOS/.test(u),inst:!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches))};};
async function vozDiag(err){const q=VOZ_UA();let mic='';if(q.app)return'Estás dentro de otra aplicación (WhatsApp, Instagram o el buscador) y ahí no funciona la voz. Abrí el enlace en '+(q.ios?'Safari':'Chrome')+'.';
 if(err==='network')return'El servicio de voz no respondió. Revisá internet y probá de nuevo.';
 if(err!=='audio-capture')try{if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());mic='ok';}}catch(e){mic=e&&e.name||'error';}
 if(err==='audio-capture'||/NotReadable|NotFound|Abort/.test(mic))return'Otra aplicación está usando el micrófono, o no hay uno conectado. Cerrá llamadas y grabadores y probá de nuevo.';
 if(mic&&mic!=='ok')return'El micrófono está bloqueado para esta página. '+(q.ios?'En el iPhone: Ajustes → Apps → '+(q.crios?'Chrome':'Safari')+' → Micrófono → Permitir.':'Tocá el ícono a la izquierda de la dirección → Permisos → Micrófono → Permitir.')+' Después recargá la página.';
 if(q.sam||q.ff)return'Este navegador no tiene reconocimiento de voz. Abrí la página en Chrome.';
 if(q.ios)return'El permiso está bien, pero el iPhone no dio la voz. Activá Ajustes → General → Teclado → Activar dictado, y abrí la página en Safari'+(q.inst?', no desde el ícono de la pantalla de inicio':'')+'.';
 if(q.and)return'El permiso del navegador está bien, pero falta el del servicio de voz del teléfono. Andá a Ajustes → Aplicaciones → Google → Permisos → Micrófono → Permitir.';
 return'El permiso está bien, pero este navegador no dio la voz. Usá Chrome o Edge.';}
function asisOir(hold){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR||!asCfg().voice)return toast(SR?'La voz está apagada: se prende en Configuración → Asistente.':'Este navegador no reconoce voz. Usá Chrome o Edge.',1);
 try{speechSynthesis.cancel();}catch(e){}
 try{const r=asRec=new SR();r.lang='es-AR';r.interimResults=true;r.continuous=!!hold;r.maxAlternatives=5;let fin='',conf=1,err='',alt=null,nf=0;const auto=!!ASIS.auto;ASIS.auto=false;
  r.onresult=ev=>{let it='';for(let i=ev.resultIndex;i<ev.results.length;i++){const x=ev.results[i];if(x.isFinal){fin+=' '+x[0].transcript;nf++;alt=nf===1?[...x].map(y=>y.transcript):null;if(x[0].confidence>0)conf=Math.min(conf,x[0].confidence);}else it+=x[0].transcript;}const i=$('#as-i');if(i)i.value=(fin+' '+it).trim();};
  r.onerror=ev=>{err=ev.error||'error';};
  r.onend=()=>{AS.listening=false;ASIS.hold=false;const i=$('#as-i');let t=(fin.trim()||(i&&i.value)||'').trim();if(i)i.value='';
   /* el dictado da varias versiones: se queda con la que el asistente entiende */if(alt&&alt.length>1&&window.asElige)t=(asElige(alt.map(y=>String(y).trim()).filter(Boolean))||t).trim();
   if(t&&(conf>=.4||window.asEntiende&&asEntiende(t)>=2)&&(t.length>1||/\d/.test(t)))return asRun(t,'voice');
   if(auto&&(!err||err==='no-speech'||err==='aborted'))return asPaint();
   const m=err==='not-allowed'||err==='service-not-allowed'?'El micrófono está bloqueado. Permitilo en el candado de la barra del navegador.':err==='network'?'Para hablar hace falta internet. Podés escribir.':'No te escuché bien. ¿Me lo repetís?';if(err&&err!=='no-speech'&&err!=='aborted'){vozDiag(err).then(x=>{asPush('a',x,'');asPaint();});return;}asPush('a',m,'');if(!err||err==='no-speech')asSay(m);asPaint();};
  AS.open=true;ASIS.tab='hablar';AS.listening=true;ASIS.hold=!!hold;asPaint();r.start();}catch(e){AS.listening=false;asPush('a','El micrófono no está disponible. Usá texto.','');asPaint();}}
document.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyV'&&user&&asisOn()&&!$('#panel').hidden){e.preventDefault();if(!e.repeat&&!AS.listening)asisOir(true);}},true);
document.addEventListener('keyup',e=>{if(ASIS.hold&&(e.code==='KeyV'||e.key==='Alt')){e.preventDefault();ASIS.hold=false;setTimeout(()=>{try{asRec&&asRec.stop();}catch(x){}},250);}},true);

/* si preguntó algo y le hablaron, vuelve a escuchar solo cuando termina de leer (una vez; si no se habla, se queda callado) */
function asisOtra(){const k=AS.pending&&AS.pending.key,t0=Date.now();const ver=()=>{if(!AS.open||AS.listening||!AS.pending||AS.pending.key!==k||document.querySelector('#modal-root .ov')||document.hidden)return;let h=false;try{h=speechSynthesis.speaking||speechSynthesis.pending;}catch(e){}if(h&&Date.now()-t0<45000)return void setTimeout(ver,300);const i=$('#as-i');if(i&&i.value)return;ASIS.auto=true;asisOir(false);};setTimeout(ver,500);}

/* ---------- preguntas nuevas (reglas gratis) ---------- */
const asisLista=(L,vac)=>({state:'ejecutado',msg:L.length?L.slice(0,4).map(a=>'• '+ASN.avisoTxt(a)).join('\n')+(L.length>4?'\n… y '+(L.length-4)+' más en la pestaña Avisos.':''):vac});
const asisTipo=(t,v)=>()=>asisLista(ASN.paraRol(ASN.avisos(asisDatos()),asisRol()).filter(a=>a.tipo===t),v);
const ASIS_Q=[];
function asisReg(d){if(ACTIONS.has(d.id))return;const m=d.match;assistRegister(Object.assign({risk:'read',confirm:'none',offline:true,idempotent:true,perm:'sell',service:'asistente'},d,{match:t=>asisOn()?m(t):null}));ASIS_Q.push(d.id);}
const asisRx=r=>t=>r.test(t)?{}:null;
asisReg({id:'asistente.avisos',desc:'Decirte lo importante del día',example:'qué tengo que hacer hoy',match:asisRx(/^(?:(?:mostrame |decime |ver )?(?:los |las )?(?:avisos|alertas|novedades|pendientes)|que hay de nuevo|que tengo que hacer(?: hoy)?|que (?:me )?conviene(?: hacer)?(?: hoy)?|como arrancamos|que es lo (?:mas )?(?:urgente|importante)|hay algo urgente|resumen(?: del dia| de hoy)?|buen(?:os)? dias?|buenas)$/),run:()=>asisLista(asisCalc(true),'Está todo en orden: no hay avisos pendientes.')});
asisReg({id:'asistente.vencimientos',desc:'Ver qué está por vencer',example:'qué se vence',match:asisRx(/^(?:que (?:se |esta por |hay por )?venc\w*(?: esta semana| hoy)?|vencimientos|productos (?:vencidos|por vencer))$/),run:asisTipo('vto','No hay lotes por vencer. El control funciona en los productos que tienen fecha de vencimiento cargada.')});
asisReg({id:'asistente.reponer',desc:'Ver qué pedir según lo que se vende',example:'qué hay que pedir',match:asisRx(/^(?:que (?:hay que |tengo que |conviene )?(?:pedir|comprar|reponer|encargar)|que se (?:termina|esta por terminar|acaba)|pedido sugerido|lista de compras)$/),run:asisTipo('stock','Nada de lo que se vende se termina en los próximos 3 días.')});
asisReg({id:'asistente.quietos',desc:'Ver qué dejó de venderse',example:'qué no se vende',match:asisRx(/^(?:que no se (?:vende|mueve)|productos (?:sin movimiento|parados|quietos)|que (?:esta parado|liquidar|hay que liquidar))$/),run:()=>asisGest()?asisTipo('quieto','No hay productos con stock que hayan dejado de venderse.')():{state:'rechazado',msg:'Eso lo ve el encargado o el dueño.'}});
asisReg({id:'asistente.combo',desc:'Sugerirte un combo',example:'qué combo armo',match:asisRx(/^(?:que (?:combo|promo|promocion|oferta)s?(?: (?:armo|hago|conviene|puedo (?:armar|hacer)|me conviene))?|(?:sugerime|armame|proponeme|recomendame) (?:un |una )?(?:combo|promo|promocion|oferta)|combos? sugeridos?)$/),run:()=>asisGest()?asisTipo('combo','Todavía no hay dos productos que se compren juntos lo suficiente para sugerir un combo.')():{state:'rechazado',msg:'Eso lo ve el encargado o el dueño.'}});
asisReg({id:'asistente.fechas',desc:'Ver la próxima fecha comercial',example:'qué fecha viene',match:asisRx(/^(?:(?:que|cual es la) (?:proxima )?fecha(?: comercial)?(?: viene| sigue)?|que (?:feriado|fiesta) viene|proximas? fechas?(?: comerciales)?)$/),run:()=>{const L=ASN.fechas(now(),S.tenant.address).slice(0,3);return{state:'ejecutado',msg:L.map(x=>'• '+x.t+': '+(x.d===0?'hoy':x.d===1?'mañana':'el '+(+x.k.slice(8))+'/'+(+x.k.slice(5,7))+', faltan '+x.d+' días')).join('\n')};}});
asisReg({id:'asistente.ventas.periodo',desc:'Ventas de la semana o del mes',example:'cuánto vendimos esta semana',match:t=>{const m=t.match(/^(?:ventas|cuanto vendimos|cuanto se vendio|como venimos|cuanto llevamos vendido)(?: de| en| este| esta| la| el)* (semana|mes)$/);return m?{p:m[1]}:null;},run:p=>{if(!asisGest())return{state:'rechazado',msg:'Los totales de ventas los ve el encargado o el dueño.'};
 const d=new Date();const a=p.p==='mes'?new Date(d.getFullYear(),d.getMonth(),1).getTime():new Date(d.getFullYear(),d.getMonth(),d.getDate()-6).getTime();const V=S.sales.filter(s=>s.status==='ok'&&s.ts>=a);const t=V.reduce((x,s)=>x+s.total,0);return{state:'ejecutado',msg:(p.p==='mes'?'Este mes':'En los últimos 7 días')+' vendiste '+money(t)+' en '+V.length+' ventas'+(V.length?', con un promedio de '+money(Math.round(t/V.length))+' por ticket':'')+'.'};}});
asisReg({id:'asistente.mas_vendidos',desc:'Ver lo más vendido',example:'qué es lo más vendido',match:asisRx(/^(?:que (?:es lo que )?(?:mas se vende|se vende mas)|(?:que es )?lo mas vendido|mas vendidos)(?: esta semana)?$/),run:()=>{const m={};S.sales.forEach(s=>{if(s.status==='ok'&&s.ts>now()-7*864e5)(s.items||[]).forEach(i=>{m[i.name]=(m[i.name]||0)+i.qty;});});const L=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,5);return{state:'ejecutado',msg:L.length?'Lo más vendido en 7 días:\n'+L.map(([n,q])=>'• '+n+': '+ASN.cant(q)).join('\n'):'No hay ventas en los últimos 7 días.'};}});
/* las nuevas van primero y el vendedor no ve totales de ventas */
{const _i=assistInterpret;assistInterpret=function(raw){if(asisOn()&&!AS.pending){const t=asFold(raw);for(const id of ASIS_Q){const a=ACTIONS.get(id),m=a.match(t);if(m)return{act:a,params:m,text:raw};}}return _i.apply(this,arguments);};}
{const a=ACTIONS.get('reports.sales.read');if(a){const _r=a.run;a.run=function(){if(asisOn()&&!asisGest())return{state:'rechazado',msg:'Los totales de ventas los ve el encargado o el dueño.'};return _r.apply(this,arguments);};}}
/* producto nombrado sin fórmula: «tenemos fernet», «fernet branca» */
function asisProd(raw){if(!can('sell'))return null;const L=ASN.buscar(S.products.filter(p=>!p.archived&&p.active!==false).map(p=>({n:pfull(p),id:p.id})),raw);if(!L.length||L.length>8)return null;
 if(L.length===1)return asStockMsg(prod(L[0].id));AS.pending={type:'choose',opts:L.map(x=>x.id),then:'stock',key:uid()};return{state:'pregunta',msg:'¿Cuál de estos?\n'+L.map((x,i)=>(i+1)+') '+x.n+' — '+money(prod(x.id).price)).join('\n')};}

/* ---------- IA (opcional, en la nube) ---------- */
async function asisEstado(){if(!asisNube())return;try{const r=await hreq('/functions/v1/asistente',{method:'POST',fn:true,body:{accion:'estado',comercio:cl.comercio.id}});ASIS.cloud=r;ASIS.ia=!!r.ia;ASIS.iaMsg='';}catch(e){ASIS.ia=false;ASIS.iaMsg='La función «asistente» todavía no responde en la nube.';}if(curScreen==='config'&&!document.querySelector('#modal-root .ov')&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))rerender();}
function asisContexto(q){const g=asisGest();const V=S.sales.filter(s=>s.status==='ok'&&s.ts>now()-8*864e5),d0=dkey(now()),d1=dkey(now()-864e5);const T=L=>({ventas:L.length,total:money(L.reduce((a,s)=>a+s.total,0))});
 const P=ASN.buscar(S.products.filter(p=>!p.archived&&p.active!==false).map(p=>({n:pfull(p),id:p.id})),q).slice(0,8).map(x=>{const p=prod(x.id);return{producto:x.n,precio:money(p.price),stock:stockTxt(p)};});
 const o={fecha:new Date().toLocaleString('es-AR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),pantalla:(SCREENS[curScreen]||{}).t||'',avisos:asisCalc().slice(0,10).map(a=>({id:a.id,etiqueta:a.tag,situacion:a.t,accion:a.a})),productos_mencionados:P,ticket:pos.lines.map(l=>l.qty+' × '+l.name)};
 if(g){const m={};V.forEach(s=>(s.items||[]).forEach(i=>{m[i.name]=(m[i.name]||0)+i.qty;}));o.ventas_hoy=T(V.filter(s=>dkey(s.ts)===d0));o.ventas_ayer=T(V.filter(s=>dkey(s.ts)===d1));o.ventas_7_dias=T(V.filter(s=>s.ts>now()-7*864e5));o.mas_vendidos_7_dias=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,q])=>n+': '+ASN.cant(q));const s=openSess();if(s&&can('close_cash'))try{o.caja={abierta_desde:fmtDT(s.openedAt),efectivo_esperado:money(arqueoCalc(s,arqInputs(s)).expectedCash)};}catch(e){}}
 return o;}
async function asisIA(raw,origin){const r=await hreq('/functions/v1/asistente',{method:'POST',fn:true,body:{accion:'preguntar',comercio:cl.comercio.id,texto:raw,voz:!!asCfg().tts,publico:ASIS.pub,datos:ASIS.pub?null:asisContexto(raw),comercio_info:asisPub(),comandos:ASIS.pub?[]:assistAvailable().filter(a=>a.example).map(a=>a.example),historial:ASIS.hist.slice(-4)}});
 const p=ASN.partir(r.texto);if(!ASIS.pub&&p.cmd){const it=assistInterpret(p.cmd);if(it&&it.act&&it.act.risk!=='critical'){const x=assistHandle(p.cmd,'ia');if(x)return Object.assign({},x,{msg:(x.state==='rechazado'?'':'Entendí «'+p.cmd+'».\n')+x.msg});}}
 return{state:'',msg:p.texto||'No tengo una respuesta con los datos que hay.',ia:1};}
{const _r=asRun;asRun=function(raw,origin){if(!asisOn())return _r.apply(this,arguments);raw=String(raw||'').slice(0,300).trim();if(!raw||AS.busy)return;asPush('u',raw);ASIS.tab='hablar';
 const fin=r=>{AS.busy=false;if(r){asPush('a',r.msg,r.state,r.go);AS.log[AS.log.length-1].ia=r.ia;ASIS.hist.push({u:raw,a:String(r.msg).slice(0,300)});if(['ejecutado','borrador','pendiente de sincronización'].includes(r.state))AS.lastSummary=r.msg;asSay(r.msg);}asPaint();const i=$('#as-i');i&&i.focus();if(origin==='voice'&&r&&AS.pending&&['pregunta','confirmar'].includes(r.state))asisOtra();};
 let r=null,libre=false;
 try{if(ASIS.pub){const x=ASN.publico(raw,Object.assign(asisPub(),{productos:asisCat()}));libre=!x.ok;r={state:'',msg:x.msg};}
  else{const it=assistInterpret(raw);libre=!(it&&it.act);r=libre?asisProd(raw):assistHandle(raw,origin);
   if(!r)r={state:'',msg:window.asNoEntendi?asNoEntendi(raw):'No entendí eso y no hice nada. Probá con «qué tengo que hacer hoy», «qué hay que pedir» o «ayuda».'};else if(libre&&r.state)libre=false;}}
 catch(e){r={state:'fallido',msg:'Hubo un error interno del asistente; no se guardó nada.'};}
 if(!libre||!ASIS.ia||!asisNube()||!cl.online)return fin(r);
 AS.busy=true;asPaint();asisIA(raw,origin).then(fin,e=>fin(Object.assign({},r,{msg:e&&e.status===429?'Llegamos al tope de consultas con IA de hoy. '+r.msg:r.msg})));};}

/* ---------- panel ---------- */
asBtn=function(){return assistOn()?`<button class="btn sm" id="as-open" data-act="asToggle" aria-haspopup="dialog" aria-expanded="${AS.open}">Asistente</button>`:'';};
{const _p=asPaint;asPaint=function(){if(!user||!asisOn()){const d=$('#as-dock');if(d)d.classList.remove('asis');return _p.apply(this,arguments);}
 const d=asDock();const show=AS.open&&!$('#panel').hidden;d.hidden=!show;d.classList.add('asis');const ob=$('#as-open');if(ob)ob.setAttribute('aria-expanded',String(!!show));if(!show)return;
 const voz=asCfg().voice&&asSpeechOK(),L=ASIS.av,H=ASIS.tab==='hablar',ini=$('#as-i')?$('#as-i').value:'';
 const chips=ASIS.pub?['¿A qué hora abren?','¿Cómo puedo pagar?','¿Tienen promos?']:asisGest()?[...(window.ASPR&&uxVis('presup')?['Armame un presupuesto']:[]),'Qué tengo que hacer hoy','Qué hay que pedir','Cuánto vendimos hoy','Qué combo armo']:[...(window.ASPR&&uxVis('presup')?['Armame un presupuesto']:[]),'Qué tengo que hacer hoy','Qué hay que pedir','Qué se vence'];
 d.innerHTML=`<div class="as-h"><b>${ASIS.pub?'Asistente · como cliente':'Asistente'}</b><span class="tag sm" id="as-st" role="status">${AS.listening?'🎙 Te escucho…':AS.busy?'Pensando…':'Listo'}</span>${window.speechSynthesis?`<button class="btn sm" data-act="asisMudo" aria-pressed="${!!asCfg().tts}" aria-label="${asCfg().tts?'Dejar de leer en voz alta':'Leer en voz alta'}" title="${asCfg().tts?'Lee en voz alta':'No lee en voz alta'}">${asCfg().tts?'🔊':'🔇'}</button>`:''}<button class="btn sm" data-act="asClose" aria-label="Cerrar asistente">✕</button></div>
 <div class="asis-tabs" role="tablist"><button role="tab" aria-selected="${H}" class="${H?'on':''}" data-act="asisTab" data-t="hablar">Hablar</button><button role="tab" aria-selected="${!H}" class="${H?'':'on'}" data-act="asisTab" data-t="avisos">Avisos${L.length?' ('+L.length+')':''}</button></div>
 ${H?`<div class="as-log" id="as-log" aria-live="polite" tabindex="0">${AS.log.length?AS.log.map(m=>`<div class="as-m ${m.who}"><span class="as-w">${m.who==='u'?(ASIS.pub?'Cliente':'Vos'):'Asistente'}${m.ia?' · IA':''}${m.state&&!['ejecutado','pregunta','confirmar'].includes(m.state)?` · <span class="tag ${m.state==='rechazado'||m.state==='fallido'?'bad':'warn'}">${esc(m.state)}</span>`:''}</span><div>${esc(m.t).replace(/\n/g,'<br>')}</div>${m.go?`<button class="btn sm gold" data-act="asGo" data-id="${esc(m.go)}">Ir a «${esc((SCREENS[m.go]||{}).t||m.go)}»</button>`:''}</div>`).join(''):`<p class="sm mut">${ASIS.pub?'Preguntá como si fueras un cliente. Sólo ve productos publicados, precios, horarios y pagos.':'Preguntame por stock, precios, ventas o qué conviene hacer hoy.'}</p>`}</div>
 ${AS.pending&&AS.pending.type==='confirm'?`<div class="row" style="margin:.4rem 0"><button class="btn gold sp" data-act="asYes">Confirmar</button><button class="btn sp" data-act="asNo">Cancelar</button></div>`:`<div class="asis-chips">${chips.map(c=>`<button data-act="asisDecir" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>`}
 <div class="row as-in"><input id="as-i" aria-label="Escribí tu pedido" placeholder="${ASIS.pub?'Escribí como cliente':'Escribí o hablá'}" autocomplete="off" maxlength="300"><button class="btn gold" data-act="asSend">Enviar</button>${voz?`<button class="btn ${AS.listening?'red':''}" data-act="asMic" aria-pressed="${AS.listening}" aria-label="${AS.listening?'Detener micrófono':'Hablar'}">🎙</button>`:''}</div>
 <p class="sm mut asis-pie">${voz?'<span class="asis-pc">Mantené <b>Alt + V</b> para hablar. </span>':''}${can('config')?`<button class="asis-ln" data-act="asisModo" data-p="${ASIS.pub?0:1}">${ASIS.pub?'Volver al equipo':'Probar como cliente'}</button>`:''}</p>`
 :`<div class="as-log asis-av" id="as-log" tabindex="0">${L.length?L.map(a=>`<article class="asis-a t-${a.tag[0]}"><header><span class="asis-tag">${a.tag}</span><span class="asis-id">${a.id}</span></header><p><span aria-hidden="true">${ASIS_IC[a.tipo]||'•'}</span> ${esc(a.t)}</p><p class="asis-ac"><b>${esc(a.a)}</b></p><div class="row">${a.scr?`<button class="btn sm gold" data-act="asisIr" data-id="${a.id}">${a.pid?'Ver producto':'Abrir '+esc((SCREENS[a.scr]||{}).t||'')}</button>`:''}<button class="btn sm" data-act="asisListo" data-id="${a.id}">Listo</button><button class="btn sm" data-act="asisListo" data-h="3" data-id="${a.id}">Más tarde</button>${window.speechSynthesis?`<button class="btn sm" data-act="asisLeer" data-id="${a.id}" aria-label="Escuchar aviso">🔊</button>`:''}</div></article>`).join(''):'<p class="mut" style="padding:1rem;text-align:center">Está todo en orden. No hay avisos pendientes.</p>'}</div>`}`;
 const i=$('#as-i');if(i&&ini)i.value=ini;const l=$('#as-log');if(l&&H)l.scrollTop=l.scrollHeight;};}
A.asisMudo=()=>{const c=asCfg();c.tts=!c.tts;if(!c.tts)try{speechSynthesis.cancel();}catch(e){}save();asPaint();};
(function(){const s=document.createElement('style');s.id='asis-css';s.textContent=`#as-dock.asis{width:min(420px,calc(100vw - 24px));max-height:min(78vh,640px)}#as-dock.asis .as-log{max-height:none;min-height:150px}
html.asis-on.asis-on #top #as-open{display:inline-flex!important}html.asis-on #top #as-open:has(img)::before{content:none!important}html.asis-on #top #as-open img{display:inline-block!important}html.asis-on.asis-on #as-dock:not([hidden]){display:flex!important}
.asis-tabs{display:flex;gap:.3rem;margin-bottom:.5rem;border-bottom:1px solid var(--line,#ddd)}.asis-tabs button{flex:1;min-height:42px;background:none;border:0;border-bottom:3px solid transparent;font:inherit;font-weight:600;color:inherit;opacity:.7;cursor:pointer}.asis-tabs button.on{opacity:1;border-bottom-color:var(--gold,#c9963e)}
.asis-chips{display:flex;gap:.35rem;overflow-x:auto;padding:.45rem 0 0;scrollbar-width:none}.asis-chips button{flex:0 0 auto;border:1px solid var(--line,#ccc);background:none;color:inherit;border-radius:999px;padding:.4rem .75rem;font:inherit;font-size:.84rem;cursor:pointer;min-height:36px}
.asis-pie{margin:.35rem 0 0!important;display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}.asis-ln{background:none;border:0;padding:.2rem 0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}
#as-dock .asis-av{padding:.4rem;background:none;border:0}.asis-a{border:1px solid var(--line,#ddd);border-radius:12px;padding:.6rem .75rem;margin:0 0 .55rem;background:var(--card,#fff)}.asis-a p{margin:.3rem 0;line-height:1.4;font-size:.94rem}.asis-a header{display:flex;justify-content:space-between;align-items:center}.asis-a .row{gap:.35rem;flex-wrap:wrap;margin-top:.4rem}.asis-id{font-size:.7rem;opacity:.55;letter-spacing:.05em}
.asis-tag{font-size:.72rem;font-weight:700;border-radius:6px;padding:.15rem .5rem;background:#e8e6e1;color:#2b2926}.t-U .asis-tag{background:#b3261e;color:#fff}.t-O .asis-tag{background:#1d6b45;color:#fff}
@media(max-width:760px){.asis-pc{display:none}#as-dock.asis{left:8px;right:8px;width:auto;bottom:calc(8px + env(safe-area-inset-bottom));max-height:82vh}}@media print{#as-dock{display:none!important}}`;document.head.appendChild(s);})();

/* ---------- configuración ---------- */
{const _c=assistCfgCard;assistCfgCard=function(){const h=_c.apply(this,arguments);if(!can('config')||typeof giOn!=='function'||!giOn('asistia'))return h;return asisCard()+(!h?'':`<details class="card" style="margin-top:1rem"><summary><b>Qué puede hacer el asistente (detalle técnico)</b></summary>${h}</details>`);};}
const asisCh=(id,on,t,x)=>`<label class="chk"><input type="checkbox" data-asis="${id}" ${on?'checked':''} ${x||''}> ${t}</label>`;
function asisCard(){const c=asCfg(),i=asisC(),p=asisPub(),t=i.tipos||{},K=(ASIS.cloud||{}).config||{},nube=asisNube(),st=ASIS.ia?'<span class="tag ok">IA activada</span>':'<span class="tag">Sin IA: reglas gratis</span>';
 const f=(id,l,v,ph)=>`<div><label for="ai-${id}">${l}</label><input id="ai-${id}" value="${esc(v)}" maxlength="240" placeholder="${esc(ph||'')}"></div>`;
 return`<div class="card" id="asis-card" style="margin-top:1rem"><div class="row"><h3 class="sp" style="margin:0">Asistente inteligente</h3>${st}</div>
 <p class="sm mut">Avisa lo importante, responde por voz o escrito y no cambia nada sin tu confirmación.</p>
 ${asisCh('on',c.on!==false,'Asistente prendido')}
 ${asisCh('voice',c.voice,'Hablarle por micrófono (botón 🎙 o Alt + V)'+(asSpeechOK()?'':' — este navegador no lo ofrece'),asSpeechOK()?'':'disabled')}
 ${asisCh('tts',c.tts,'Leer las respuestas en voz alta')}
 ${asisCh('hablaSolo',c.hablaSolo,'Decir en voz alta cuando aparece algo urgente (no dice datos de caja)')}
 <p class="sm mut">Chrome y Edge envían el audio a su servicio para pasarlo a texto. El sistema no guarda audio.</p>
 <h4>Qué avisa</h4><div class="grid g2">${Object.entries(ASIS_TIPOS).map(([k,n])=>asisCh('t:'+k,t[k]!==0,n)).join('')}</div>
 <h4>Lo que puede decirles a los clientes</h4><p class="sm mut">Además usa los productos publicados en tu menú, con precio y si hay o no hay. Nunca da costos, ventas, caja ni cantidades.</p>
 <div class="grid g2">${f('rubro','Rubro',p.rubro)}${f('direccion','Dirección',p.direccion)}${f('horarios','Horarios',p.horarios,'Ej.: todos los días de 9 a 24')}${f('medios','Medios de pago',p.medios)}${f('envios','Envíos',p.envios,'Ej.: Hacemos envíos en el centro, desde $ 1.500.')}${f('promos','Promoción vigente',p.promos)}${f('turnos','Turnos y reservas',p.turnos,'Ej.: Los turnos se piden en la web.')}</div>
 ${IS_CLIENT?`<h4>Telegram y WhatsApp</h4>${nube?`<p class="sm mut">Quien no está autorizado recibe sólo respuestas para clientes. Lo decide el servidor, no el mensaje.</p>
 ${asisCh('n:publico_tg',K.publico_tg,'Contestar a clientes por Telegram',ASIS_CANALES?'':'disabled')}
 ${asisCh('n:publico_wa',K.publico_wa,'Contestar a clientes por WhatsApp (si no sabe, queda para una persona en Atención al cliente)',ASIS_CANALES?'':'disabled')}
 ${ASIS_CANALES?'':'<p class="sm mut">Telegram y WhatsApp están listos y probados; falta instalarlos en la nube.</p>'}
 ${asisCh('n:ia',K.ia!==false,'Usar IA cuando las reglas no alcanzan')}
 <div class="grid g2"><div><label for="ai-tope">Tope de consultas con IA por día</label><input id="ai-tope" inputmode="numeric" value="${K.ia_max_dia===undefined?60:+K.ia_max_dia}"></div><div><label for="ai-num">WhatsApp autorizados del equipo</label><input id="ai-num" value="${esc((K.numeros||[]).map(x=>x.numero+' '+x.email).join('; '))}" placeholder="5493875551234 correo@delusuario.com; …"><p class="sm mut">Número con 549 y el correo con que entra al sistema. Toma el rol de ese usuario.</p></div></div>
 ${ASIS.ia?'':`<p class="sm warnbox">Para la IA falta cargar una clave en Supabase → Edge Functions → Secrets: <code>ANTHROPIC_API_KEY</code>, <code>OPENAI_API_KEY</code> o <code>GEMINI_API_KEY</code>. Tiene costo por uso según el proveedor. No se escribe acá.</p>`}`:'<p class="sm mut">Se configura con la nube conectada.</p>'}`:window.VB_ASIS?'':'<p class="sm mut">En tu negocio también atiende por Telegram y WhatsApp, y con IA entiende cualquier frase. En esta demo responde con reglas, sin conexión.</p>'}
 <div class="row"><button class="btn gold" data-act="asisGuardar">Guardar</button><button class="btn" data-act="asisProbar">Probar como cliente</button></div></div>`;}
A.asisProbar=()=>{AS.open=true;ASIS.tab='hablar';A.asisModo({dataset:{p:'1'}});};
A.asisGuardar=async()=>{if(!can('config'))return toast('No tenés permiso',1);const c=asCfg(),i=asisC(),q=k=>{const e=document.querySelector('[data-asis="'+k+'"]');return e?e.checked:undefined;};
 ['on','voice','tts','hablaSolo'].forEach(k=>{c[k]=!!q(k);});i.tipos={};Object.keys(ASIS_TIPOS).forEach(k=>{if(!q('t:'+k))i.tipos[k]=0;});['rubro','direccion','horarios','medios','envios','promos','turnos'].forEach(k=>{i[k]=ASN.limpio(val('ai-'+k),240);});
 audit('ASISTENTE_CONFIG','asistente inteligente'+(c.on?'':' apagado'));save();asisCalc(true);
 if(asisNube()&&$('#ai-tope')){const nums=[];for(const x of val('ai-num').split(/[;\n]/).map(s=>s.trim()).filter(Boolean)){const m=/^\+?([\d\s-]{8,20})\s+(\S+@\S+)$/.exec(x);if(!m)return toast('Revisá los números: «549… correo@…» separados por punto y coma.',1);nums.push({numero:m[1].replace(/\D/g,''),email:m[2].toLowerCase()});}
  try{const r=await rpc('asis_guardar',{p_comercio:cl.comercio.id,p:{publico_tg:!!q('n:publico_tg'),publico_wa:!!q('n:publico_wa'),ia:!!q('n:ia'),ia_max_dia:Math.max(0,Math.min(1000,parseInt(val('ai-tope'),10)||0)),datos:asisPub(),numeros:nums}});ASIS.cloud=Object.assign({},ASIS.cloud||{},{config:r});}catch(e){return toast('Se guardó en el sistema, pero la nube no aceptó el cambio: '+String(e.message||e).slice(0,120),1);}}
 toast('Asistente guardado');rerender();};
