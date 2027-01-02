/* ===== V29.13 · TURNOS POR WHATSAPP · el cliente saca, cambia y cancela su turno solo =====
   Conversación: TWN (p82, compartida con el servidor). Acá está lo del sistema:
   · FOTO  lo que se puede ofrecer, leído de la agenda real de cada rubro: profesionales (barbería, estética, salud, medicina), boxes del
     taller, clases del gimnasio, o la agenda de Atención al cliente en el resto. Va sin nombres ni teléfonos.
   · APLICAR  crea, mueve o cancela el turno en esa misma agenda. No hay una agenda aparte.
   · Pestaña «Turnos» en Atención al cliente: encender, ajustes, probar y ver los últimos.
   Clientes: APAGADO hasta que el administrador lo encienda. Demos: encendido. */
const TW_DEF={ant:60,dias:14,max:2,canc:120,conf:'conf',fer:true,cerr:'',svcs:'Turno, 30'};
const twC=()=>Object.assign({},TW_DEF,(S.cfg&&S.cfg.tw)||{});
const twPlan=()=>{try{const f=vbFuera('turnos_wa');if(f!==null)return !f;return giInPlan('pro')||vbLibre('turnos_wa');}catch(e){return true;}};
const twOn=()=>{const c=(S.cfg&&S.cfg.tw)||{};if(!twPlan())return false;return c.on===undefined?!IS_CLIENT&&!!twAg():!!c.on;};
const twSal=()=>{try{return typeof cl!=='undefined'&&cl.comercio&&cl.comercio.id||S.tenant.name;}catch(e){return'vb';}};
const twK=tel=>TWN.clave(tel,twSal());
const twHoy=()=>TWN.reloj(now()).day;
const twTel=x=>String(x||'').replace(/\D/g,'').slice(-10);
const twCli=tel=>{const d=twTel(tel);return d.length<8?null:(S.customers||[]).find(c=>c.status!=='baja'&&twTel(c.wa)===d)||null;};
const twLim=n=>String(n||'').replace(/ \(ejemplo\)/g,'').trim();

/* minutos de limpieza o espera entre turnos: se miden preguntándole a la agenda (cada rubro tiene los suyos) */
function twBuf(){try{const e=bcBarbs()[0],d=addDays(twHoy(),400+(bcDow(addDays(twHoy(),400))===0?1:0)),t={id:'_b',barb:e.id,day:d,t:840,dur:30,svcs:[],st:'conf'};G().turnos.push(t);let b=0;while(b<60&&!bcFree(e.id,d,870+b,10))b+=5;G().turnos=G().turnos.filter(x=>x!==t);return b;}catch(e){return 0;}}
/* servicios que usan un equipo compartido (láser…): los da el equipo, no el asistente */
const twEq=id=>{try{const E=(window.BCG&&BCG.EQUIP||{})[window.BCR?BCR.RK():''];return!!E&&!!E[BC_SVC.findIndex(s=>s[0]===id)];}catch(e){return false;}};
/* ---------- una agenda por rubro ---------- */
const TW_AG={
 prof:{ok:()=>typeof bcNewTurno==='function'&&typeof bcBarbs==='function',scr:'bcagenda',
  foto:h=>{const B=bcBarbs(),br=BC_BR.filter(b=>B.some(e=>e.bc.br===b.id)),H=[[BC_OPEN,BC_CLOSE]];return{salud:!!window.MDV||BC_SVC.some(([id])=>/consulta|odont|kinesio|psico|m[eé]dic/i.test((prod(id)||{}).name||'')),soloEsp:!!window.BCR&&!window.MDV&&['tatuajes','unas','estetica'].includes(BCR.RK()),pnota:window.MDV?'valor particular':'',buf:window.BCR&&BCR.CF?+BCR.CF().buf||0:twBuf(),paso:BC_STEP,hor:{1:H,2:H,3:H,4:H,5:H,6:H},sucs:br.map(b=>({id:b.id,n:b.name,dir:b.dir||''})),
   svcs:BC_SVC.map(([id])=>prod(id)).filter(p=>p&&p.active&&!p.archived&&p.svc&&!bcIsTip(p)&&!twEq(p.id)).map(p=>({id:p.id,n:p.name,d:p.svc.dur||30,p:p.price||0,k:/urgenc/i.test(p.name)?['urgente','urgencia','me duele','mucho dolor']:[]})),
   rec:B.map(e=>({id:e.id,n:bcBN(e.id),suc:e.bc.br,esp:e.bc.esp||''})),ocu:G().turnos.filter(t=>t.day>=h&&t.st!=='cancel'&&t.st!=='novino').flatMap(t=>(window.bcSegsOf?bcSegsOf(t):[[t.t,t.t+t.dur]]).map(([a,b])=>[t.barb,t.day,a,b-a,t.id])),
   tur:G().turnos.filter(t=>t.day>=h&&(t.st==='pend'||t.st==='conf')).map(t=>({id:t.id,k:twK(t.tel),c:t.twc||'',day:t.day,t:t.t,dur:t.dur,svc:t.svcs[0],rec:t.barb,st:t.st}))};},
  lista:()=>G().turnos.filter(t=>t.day>=twHoy()),hay:id=>G().turnos.find(t=>t.id===id),
  libre:a=>bcFree(a.rec,a.day,a.t,a.dur,a.k==='cambio'?a.tid:''),
  alta:(a,x)=>{const c=twCli(x.tel);const t=bcNewTurno({br:a.suc||bcEmp(a.rec).bc.br,barb:a.rec,day:a.day,t:a.t,dur:a.dur,svcs:[a.svc],name:a.nom,tel:x.tel,cust:c?c.id:'',origin:'whatsapp',note:a.rev?'⚠️ Se superpone con otro turno: revisar':'',st:a.rev?'pend':twC().conf,by:'WhatsApp'});t.id=a.tid;t.twc=a.c;return t.name;},
  cambio:(a,t)=>{t.day=a.day;t.t=a.t;t.barb=a.rec;t.dur=a.dur;if(a.suc)t.br=a.suc;if(a.rev)t.note='⚠️ Se superpone con otro turno: revisar';bcLog(t,a.rev?'pend':'conf','WhatsApp');return t.name;},
  baja:t=>{bcLog(t,'cancel','WhatsApp');return t.name;},conf:t=>{if(t.st==='pend')bcLog(t,'conf','WhatsApp');return t.name;}},
 box:{ok:()=>!!window.SRVT,scr:'srvturnos',
  foto:h=>{const T=SRVT.D().turnos.filter(t=>t.day>=h&&t.st!=='cancel'),m=[[540,780],[840,1080]];return{paso:60,hor:{1:m,2:m,3:m,4:m,5:m,6:[[540,780]]},sucs:[],pide:{txt:'¿Qué vehículo es? Escribime la patente, la marca y el modelo. Por ejemplo: AB123CD Gol 2015.',rx:'[a-z]{2}\\s*\\d{3}\\s*[a-z]{2}|[a-z]{3}\\s*\\d{3}|\\d{3}\\s*[a-z]{3}',err:'Me falta la patente. Por ejemplo: AB123CD Gol 2015.'},
   svcs:S.products.filter(p=>p.srvMO&&p.active!==false&&!p.archived).map(p=>({id:p.id,n:p.name,d:60,p:p.price||0})),rec:SRVT.BOX.map(b=>({id:'b'+b,n:'Box '+b,ver:false})),
   ocu:T.map(t=>['b'+t.box,t.day,t.h*60,60,t.id]),tur:T.filter(t=>t.st!=='llego').map(t=>({id:t.id,k:twK((custById(t.cust)||{}).wa),c:t.twc||'',day:t.day,t:t.h*60,dur:60,svc:t.svc,rec:'b'+t.box,st:t.st}))};},
  lista:()=>SRVT.D().turnos.filter(t=>t.day>=twHoy()),hay:id=>SRVT.D().turnos.find(t=>t.id===id),libre:a=>SRVT.libre(a.day,a.t/60,+a.rec.slice(1),a.k==='cambio'?a.tid:''),
  alta:(a,x)=>{const m=/([a-z]{2}\s*\d{3}\s*[a-z]{2}|[a-z]{3}\s*\d{3}|\d{3}\s*[a-z]{3})/i.exec(a.ext||'');const pat=(m?m[1]:'').toUpperCase().replace(/\s/g,'');
   const r=SRVT.alta({name:a.nom,tel:x.tel||'',pat,auto:String(a.ext||'').replace(m?m[1]:'','').replace(/^[\s,.-]+|[\s,.-]+$/g,''),day:a.day,h:a.t/60,svc:a.svc,origin:'whatsapp',st0:a.rev?'pend':twC().conf},+a.rec.slice(1));r.t.id=a.tid;r.t.twc=a.c;audit('TURNO_ALTA','WhatsApp · '+pat+' · '+a.day+' '+a.t/60+' h');return a.nom;},
  cambio:(a,t)=>{t.day=a.day;t.h=a.t/60;t.box=+a.rec.slice(1);t.st=a.rev?'pend':'conf';return t.name;},baja:t=>{t.st='cancel';audit('TURNO_CANCELADO','WhatsApp · '+t.name);return t.name;},conf:t=>{if(t.st==='pend')t.st='conf';return t.name;}},
 clase:{ok:()=>typeof isGymBuild==='function'&&isGymBuild()&&!isNC(),scr:'gclases',
  foto:h=>{const C=G().classes||[],N=[...new Set(C.map(c=>c.name))],cl=[];for(let i=0;i<=twC().dias;i++){const d=addDays(h,i),w=dowOfKey(d);C.filter(c=>c.day===w).forEach(c=>{const[a,b]=String(c.time).split(':');cl.push({id:c.id+'|'+d,svc:c.name,day:d,t:+a*60+ +b,cap:c.cap,n:G().res.filter(r=>r.cid===c.id&&r.date===d).length});});}
   return{sucs:[],hor:{},svcs:N.map(n=>({id:n,n,d:60})),rec:[],clases:cl,soc:S.customers.filter(c=>c.status!=='baja'&&c.wa).map(c=>twK(c.wa)).filter(Boolean),ocu:[],
    tur:G().res.filter(r=>r.date>=h).map(r=>{const c=C.find(x=>x.id===r.cid);if(!c)return null;const[a,b]=String(c.time).split(':');return{id:r.id,k:twK((custById(r.cust)||{}).wa),c:r.twc||'',day:r.date,t:+a*60+ +b,dur:60,svc:c.name,rec:c.id+'|'+r.date};}).filter(Boolean)};},
  lista:()=>G().res.filter(r=>r.date>=twHoy()),hay:id=>G().res.find(r=>r.id===id),
  libre:a=>{const[c,d]=a.rec.split('|'),k=G().classes.find(x=>x.id===c);return!!k&&G().res.filter(r=>r.cid===c&&r.date===d&&r.id!==a.tid).length<k.cap;},
  alta:(a,x)=>{const cu=twCli(x.tel);if(!cu)return'';const[c,d]=a.rec.split('|');if(!G().res.some(r=>r.cid===c&&r.date===d&&r.cust===cu.id))G().res.push({id:a.tid,cid:c,date:d,cust:cu.id,twc:a.c});audit('GYM_RESERVA','WhatsApp · '+a.svc+' · '+d);return custFull(cu);},
  cambio:(a,r)=>{[r.cid,r.date]=a.rec.split('|');return custFull(custById(r.cust));},baja:r=>{G().res=G().res.filter(z=>z!==r);return custFull(custById(r.cust));},conf:r=>custFull(custById(r.cust))},
 gral:{ok:()=>typeof omniAg==='function',scr:'crm',
  foto:h=>{const g=omniAg(),H=[[omniHM(g.ini)||540,omniHM(g.fin)||1200]],hor={};g.dias.forEach(d=>hor[d]=H);const L=String(twC().svcs||'').split('\n').map(l=>{const[n,d]=l.split(',');return{n:(n||'').trim().slice(0,40),d:Math.max(10,Math.min(240,+d||g.dur))};}).filter(x=>x.n).map((x,i)=>({id:x.n,n:x.n,d:x.d}));
   const T=omniAppts().filter(a=>TWN.reloj(a.at).day>=h);const m=a=>TWN.reloj(a.at);return{paso:g.dur,hor,sucs:[],svcs:L.length?L:[{id:'Turno',n:'Turno',d:g.dur}],rec:[{id:'g',n:'',ver:false,cap:g.cap}],ocu:T.map(a=>['g',m(a).day,m(a).min,a.dur||g.dur,a.id]),
    tur:T.filter(a=>a.at>now()).map(a=>({id:a.id,k:twK((convById(a.conv)||{}).wa),c:a.conv,day:m(a).day,t:m(a).min,dur:a.dur||g.dur,svc:a.what,rec:'g'}))};},
  lista:()=>convs().flatMap(c=>c.appts||[]).filter(a=>a.at>now()-864e5),hay:id=>{for(const c of convs()){const a=(c.appts||[]).find(z=>z.id===id&&z.st!=='cancelado');if(a)return a;}return null;},
  at:a=>new Date(a.day+'T'+TWN.hm(a.t)+':00-03:00').getTime(),
  libre:a=>omniBusy(TW_AG.gral.at(a),a.dur,a.k==='cambio'?a.tid:'')<omniAg().cap,
  alta:(a,x)=>{const c=x.conv;if(!c)return'';c.appts=(c.appts||[]).concat({id:a.tid,at:TW_AG.gral.at(a),dur:a.dur,what:a.svc,st:twC().conf==='pend'?'reservado':'confirmado',by:'WhatsApp',nom:a.nom});if(!c.cust&&(!c.name||c.name==='Cliente'))c.name=a.nom;return a.nom;},
  cambio:(a,t)=>{t.at=TW_AG.gral.at(a);t.dur=a.dur;t.rem=0;return t.nom||'';},baja:t=>{t.st='cancelado';return t.nom||'';},conf:t=>{t.st='confirmado';return t.nom||'';}}};
function twAg(){return['prof','box','clase','gral'].map(k=>TW_AG[k]).find(a=>{try{return a.ok();}catch(e){return false;}})||null;}
function twFoto(){const A0=twAg(),c=twC();if(!A0||!twOn())return{on:false};
 return Object.assign({on:true,v:1,nombre:S.tenant.name,dir:String((S.cfg&&S.cfg.address)||S.tenant.address||''),conf:c.conf,ant:+c.ant,dias:+c.dias,max:+c.max,canc:+c.canc,fer:!!c.fer,cerr:String(c.cerr||'').split(/[\s,;]+/).map(d=>{const m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(d);if(!m)return'';const f=y=>y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');let y=+(m[3]||twHoy().slice(0,4));return!m[3]&&f(y)<twHoy()?f(y+1):f(y);}).filter(Boolean)},A0.foto(twHoy()));}

/* ---------- aplicar en la agenda real. Se puede repetir: la misma acción no entra dos veces ---------- */
const twS=()=>{if(!S.tw)S.tw={log:[],ses:{}};return S.tw;};
function twAplicar(a,x,yaDicho){const A0=twAg(),L=twS().log;if(!A0||L.some(l=>l.id===a.id))return true;if(a.tel)x=Object.assign({},x,{tel:a.tel});const t=A0.hay(a.tid);if(a.k==='alta'?t:t&&(t.twh||[]).includes(a.id))return true;if(a.k!=='alta'&&!t)return false;
 if((a.k==='alta'||a.k==='cambio')&&!A0.libre(a)){if(!yaDicho)return false;a=Object.assign({},a,{rev:1});}
 if(t)t.twh=(t.twh||[]).concat(a.id).slice(-10);const nom=a.k==='alta'?A0.alta(a,x):A0[a.k](a.k==='cambio'?a:t,t);
 L.unshift({id:a.id,k:a.k,ts:now(),nom:nom||a.nom||'',day:a.day||'',t:a.t==null?null:a.t,rev:a.rev||0});twS().log=L.slice(0,300);
 audit('TURNO_WHATSAPP',({alta:'nuevo',cambio:'cambiado',baja:'cancelado',conf:'confirmado'})[a.k]+' · '+(nom||a.nom||'')+(a.day?' · '+a.day+' '+TWN.hm(a.t):''));save();return true;}

/* un mensaje → respuesta + agenda. x: {conv, id, tel, nombre, verif, mid} */
function twMsg(texto,x){const f=twFoto(),B=twS().ses;const cu=x.verif?twCli(x.tel):null,q={conv:x.id,tel:x.tel,k:twK(x.tel),verif:!!x.verif,cli:!!cu,nombre:cu?twLim(cu.name+' '+(cu.last||'')):'',ahora:now(),mid:x.mid||''};
 let r=TWN.paso(f,B[x.id]||null,texto,q);if(r.acc){const{ses,...a}=r.acc;if(!twAplicar(a,x))r=TWN.falla(twFoto(),r.acc,q);}
 if(r.ses&&(r.ses.st||r.ses.hum))B[x.id]=r.ses;else delete B[x.id];Object.keys(B).forEach(k=>{if(now()-B[k].ts>144e5)delete B[k];});return r;}

if(typeof crmBot==='function'){
 const _tb=crmBot;crmBot=async function(c,text){
  if(c&&twOn()&&CHAN_AUTO.includes(c.chan)&&!c.asg){let r=null;try{r=twMsg(text,{conv:c,id:c.id,tel:c.chan==='wa'?c.wa:'',verif:c.chan==='wa',mid:String(c.last||'')});}catch(e){r=null;}
   if(r&&r.ok){if(r.persona&&!c.tags.includes('derivado')){c.tags=c.tags.concat('derivado').slice(0,6);crmAdd(c,'sys','El asistente de turnos la derivó a una persona.',{kind:'sys'});}
    try{await crmSend(c,r.msg,{kind:'bot',by:'Asistente de turnos',noState:1});}catch(e){}save();return;}}
  return _tb.apply(this,arguments);};
 /* lo que ya respondió y tomó el servidor con el sistema cerrado: entra a la agenda al importar el mensaje */
 const _ti=crmInbound;crmInbound=function(p){const r=_ti.apply(this,arguments);if(r&&p&&p.acc&&p.acc.id&&p.acc.k){try{const c=convById(p.conv);const ok=twAplicar(p.acc,{conv:c,id:p.conv,tel:p.chan==='wa'?p.ext:''},true);const l=twS().log[0];
   if(c&&(!ok||(l&&l.id===p.acc.id&&l.rev))){crmAdd(c,'sys','⚠️ Revisar el turno: '+(ok?'se superpone con otro cargado en el local.':'no se pudo pasar a la agenda.'),{kind:'sys'});c.unread=true;}}catch(e){}}return r;};}

/* ---------- el servidor necesita la foto al día para contestar con la PC apagada ---------- */
const TWP={h:'',ok:null,b:false};
async function twPublicar(){if(TWP.b||typeof CLOUD==='undefined'||!CLOUD.on||!cl.ready||!cl.online||!cl.comercio||!user||!(S.cfg&&S.cfg.tw))return;const f=twFoto();if(f.on){const H=twAg().lista().filter(t=>/^tw/.test(t.id)||t.twh);f.hechas=[...new Set(twS().log.filter(l=>now()-l.ts<6048e5).map(l=>l.id).concat(...H.map(t=>[t.id].concat(t.twh||[]))))].slice(-3000);}
 const h=JSON.stringify(f)+twHoy();if(h===TWP.h)return;TWP.b=true;try{await rpc('tw_publicar',{p_comercio:cl.comercio.id,p_foto:f});TWP.h=h;TWP.ok=true;}catch(e){TWP.ok=false;}finally{TWP.b=false;}}
setInterval(()=>{twPublicar();},20000);

/* ---------- pestaña «Turnos» ---------- */
let twCh=[],twQ=null;
const TW_L={alta:['Nuevo','ok'],cambio:['Cambiado','warn'],baja:['Cancelado','bad'],conf:['Confirmó','ok']};
function twHTML(){const on=twOn(),c=twC(),A0=twAg(),L=twS().log,m=now()-30*864e5,U=L.filter(l=>l.ts>m),ad=typeof isAdm!=='function'||isAdm(),cli=(S.customers||[]).find(x=>x.wa&&x.status!=='baja');
 if(!A0)return'<p class="mut">Este sistema no tiene una agenda para dar turnos.</p>';const nube=typeof CLOUD!=='undefined'&&CLOUD.on;const tel=twQ===null?(cli?cli.wa:'5493875551234'):twQ;
 const kpi=(l,v)=>`<div class="card kpi"><span>${l}</span><b>${v}</b></div>`;
 return`<div class="row" style="flex-wrap:wrap;gap:.5rem;align-items:center"><h2 class="sp" style="margin:0">Turnos por WhatsApp <span class="tag ${on?'ok':''}">${on?'encendido':'apagado'}</span></h2>${A0.scr!=='crm'?`<button class="btn" data-act="nav" data-id="${A0.scr}">Ver la agenda</button>`:''}${ad?`<button class="btn ${on?'':'gold'}" data-act="twToggle">${on?'Apagar':'Encender'}</button>`:''}</div>
 <p class="sm mut">El cliente escribe y saca, cambia o cancela su turno solo. Ofrece únicamente lugares libres de tu agenda. Si no entiende, o el cliente lo pide, lo pasa a una persona.</p>
 ${nube?`<p class="sm">${!on?'':TWP.ok?'🟢 Contesta aunque la PC esté apagada.':'🟡 Por ahora contesta sólo el chat web y con el sistema abierto. Para WhatsApp falta instalar la parte del servidor.'}</p>`:'<p class="sm mut">En la demo se prueba acá al costado. En tu negocio contesta desde tu número de WhatsApp Business.</p>'}
 <div class="grid g4 tw-k">${kpi('Turnos nuevos · 30 días',U.filter(l=>l.k==='alta').length)}${kpi('Cambios',U.filter(l=>l.k==='cambio').length)}${kpi('Cancelaciones',U.filter(l=>l.k==='baja').length)}${kpi('Para revisar',U.filter(l=>l.rev).length)}</div>
 <div class="tw-g"><div class="card"><div class="row"><h3 class="sp" style="margin:0">Probar</h3><button class="btn sm" data-act="twReset">Empezar de nuevo</button></div>
  <label for="tw-tel">Escribe desde el número</label><input id="tw-tel" inputmode="tel" value="${esc(tel)}">
  <div class="tw-chat" id="tw-chat" role="log" aria-live="polite">${twCh.map(x=>`<div class="tw-b ${x.d}">${esc(x.t)}</div>`).join('')||'<p class="sm mut" style="text-align:center">Escribí como si fueras el cliente.</p>'}</div>
  <div class="row tw-ej" style="flex-wrap:wrap;gap:.3rem">${['Quiero un turno','¿Tenés lugar mañana a la tarde?','¿Cuándo tengo turno?','Cambiar turno','Cancelar turno'].map(t=>`<button type="button" class="btn sm" data-act="twSend" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
  <div class="row" style="gap:.4rem;margin-top:.4rem"><input id="tw-t" class="sp" placeholder="Mensaje del cliente" autocomplete="off" aria-label="Mensaje del cliente"><button class="btn gold" data-act="twSend">Enviar</button></div>
  <p class="sm mut">${IS_CLIENT?'Es una prueba: no guarda nada en tu agenda.':'En la demo el turno queda cargado de verdad en la agenda de ejemplo.'}</p></div>
 <div><div class="card"><h3 style="margin-top:0">Últimos movimientos</h3>${L.length?`<div class="tw"><table class="sm"><tbody>${L.slice(0,12).map(l=>`<tr><td>${dmy(TWN.reloj(l.ts).day)} ${TWN.hm(TWN.reloj(l.ts).min)}</td><td><span class="tag ${TW_L[l.k][1]}">${TW_L[l.k][0]}</span>${l.rev?' <span class="tag bad">Revisar</span>':''}</td><td>${esc(l.nom)}</td><td>${l.day?dmy(l.day)+' '+TWN.hm(l.t):''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sm mut">Todavía no hay.</p>'}</div>
 ${ad?`<div class="card" style="margin-top:.8rem"><h3 style="margin-top:0">Ajustes</h3><div class="grid g2"><div><label for="tw-ant">Anticipación mínima (minutos)</label><input id="tw-ant" type="number" min="0" max="2880" value="${+c.ant}"></div><div><label for="tw-dias">Hasta cuántos días adelante</label><input id="tw-dias" type="number" min="1" max="60" value="${+c.dias}"></div>
  <div><label for="tw-canc">Cambiar o cancelar hasta (minutos antes)</label><input id="tw-canc" type="number" min="0" max="2880" value="${+c.canc}"></div><div><label for="tw-max">Turnos por persona a la vez</label><input id="tw-max" type="number" min="1" max="10" value="${+c.max}"></div>
  <div><label for="tw-conf">El turno queda</label><select id="tw-conf"><option value="conf" ${c.conf==='conf'?'selected':''}>Confirmado al instante</option><option value="pend" ${c.conf==='pend'?'selected':''}>A confirmar por el equipo</option></select></div><div><label for="tw-cerr">Días cerrados</label><input id="tw-cerr" maxlength="300" value="${esc(c.cerr)}" placeholder="Ej.: 15/2, 16/2, 24/12"></div></div>
  ${A0===TW_AG.gral?`<label for="tw-svcs">Motivos de turno (uno por renglón: nombre, minutos)</label><textarea id="tw-svcs" rows="3" maxlength="600">${esc(c.svcs)}</textarea>`:''}
  <label class="chk"><input type="checkbox" id="tw-fer" ${c.fer?'checked':''}> <span>No dar turnos en feriados nacionales de fecha fija</span></label><button class="btn gold" data-act="twSave">Guardar</button></div>`:''}</div></div>`;}
A.twToggle=()=>{if(!isAdm())return toast('Sólo el administrador',1);if(!twPlan())return toast('Turnos por WhatsApp viene con VB Pro.',1);const v=!twOn();S.cfg.tw=Object.assign({},S.cfg.tw,{on:v});audit('TURNOS_WHATSAPP',v?'encendido':'apagado');save();twPublicar();crmPaint();toast(v?'Turnos por WhatsApp encendido':'Turnos por WhatsApp apagado');};
A.twSave=()=>{if(!isAdm())return toast('Sólo el administrador',1);const n=(id,a,b)=>{const v=Math.round(+val(id));return Number.isFinite(v)&&val(id)!==''&&v>=a&&v<=b?v:null;};const o={ant:n('tw-ant',0,2880),dias:n('tw-dias',1,60),canc:n('tw-canc',0,2880),max:n('tw-max',1,10)};
 if(Object.values(o).some(v=>v===null))return toast('Revisá los números de los ajustes.',1);o.conf=val('tw-conf')==='pend'?'pend':'conf';o.cerr=val('tw-cerr').replace(/[^\d/,; ]/g,'');const malo=o.cerr.split(/[\s,;]+/).filter(Boolean).find(d=>{const m=/^(\d{1,2})\/(\d{1,2})(\/\d{4})?$/.exec(d);return!m||+m[1]<1||+m[1]>31||+m[2]<1||+m[2]>12;});if(malo)return toast('No entiendo el día cerrado «'+malo+'». Escribilo así: 24/12.',1);
 o.fer=!!$('#tw-fer').checked;if($('#tw-svcs'))o.svcs=val('tw-svcs').replace(/[<>{}]/g,'').slice(0,600);S.cfg.tw=Object.assign({},S.cfg.tw,o);audit('TURNOS_WHATSAPP','ajustes');save();twPublicar();crmPaint();toast('Ajustes guardados');};
A.twReset=()=>{twCh=[];delete twS().ses['prueba'+twTel(val('tw-tel'))];crmPaint();};
A.twSend=el=>{const t=String(el&&el.dataset&&el.dataset.t||val('tw-t')).trim();if(!t)return;twQ=val('tw-tel');const d=twTel(twQ);if(d.length<8)return toast('Escribí un número de WhatsApp.',1);const id='prueba'+d;twCh.push({d:'in',t});
 if(!twOn())twCh.push({d:'sys',t:'Está apagado: el mensaje queda para el equipo.'});
 else{let r;const x={id,tel:twQ,verif:true,mid:uid()};if(TW_AG.gral===twAg())x.conv=twConvP(twQ);
  if(IS_CLIENT){const B=twS();B.ses=B.ses||{};const cu=twCli(twQ),q={conv:id,tel:twQ,k:twK(twQ),verif:true,cli:!!cu,nombre:cu?twLim(cu.name+' '+(cu.last||'')):'',ahora:now()};r=TWN.paso(twFoto(),B.ses[id]||null,t,q);if(r.ses)B.ses[id]=r.ses;}
  else r=twMsg(t,x);
  twCh.push(r.ok?{d:'out',t:r.msg}:{d:'sys',t:'No es de turnos: sigue el asistente de siempre o una persona.'});}
 twCh=twCh.slice(-60);crmPaint();setTimeout(()=>{const i=$('#tw-t');if(i&&!(el&&el.dataset&&el.dataset.t))i.focus({preventScroll:true});},30);};
/* agenda general: el turno vive en la conversación del cliente */
function twConvP(tel){const d=twTel(tel);return convs().find(c=>c.chan==='wa'&&twTel(c.wa)===d)||(IS_CLIENT?null:crmNew({chan:'wa',cust:(twCli(tel)||{}).id||'',name:'',wa:tel}));}
if(typeof crmTabAdd==='function'){crmTabAdd({k:'turnos',t:()=>'Turnos',ic:'🗓️',o:45,show:()=>!!twAg()});
 const _tbo=crmBody;crmBody=function(){return crmTab==='turnos'?twHTML():_tbo.apply(this,arguments);};
 const _tp=crmPaint;crmPaint=function(){const r=_tp.apply(this,arguments);if(crmTab==='turnos'){const b=$('#tw-chat');if(b)b.scrollTop=b.scrollHeight;}return r;};}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='tw-t'){e.preventDefault();A.twSend();}});
A.twIr=()=>{crmTab='turnos';go('crm');};
{const st=document.createElement('style');st.textContent=`.tw-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.8rem;margin-top:.8rem;align-items:start}.tw-g .card{margin:0}.tw-chat{height:22rem;overflow:auto;background:#e9e3da;border-radius:10px;padding:.6rem;margin:.5rem 0;display:flex;flex-direction:column;gap:.35rem}.tw-b{max-width:86%;padding:.45rem .7rem;border-radius:12px;white-space:pre-line;color:#1b1b1b;background:#fff;align-self:flex-start;font-size:.92rem;line-height:1.35;overflow-wrap:anywhere}.tw-b.in{align-self:flex-end;background:#d5f5c4}.tw-b.sys{align-self:center;background:#fff6d6;font-size:.82rem}@media(max-width:820px){.tw-g{grid-template-columns:minmax(0,1fr)}.tw-chat{height:19rem}}`;document.head.appendChild(st);}
/* acceso desde la agenda del rubro (las capas se cargan después de este archivo) */
setTimeout(()=>{try{const A0=twAg();if(!A0||A0.scr==='crm'||!SCREENS[A0.scr])return;const s=SCREENS[A0.scr],r0=s.render;s.render=function(){const h=r0.apply(this,arguments);return SCREENS.crm&&can(SCREENS.crm.perm)&&typeof h==='string'?h.replace('</h1>',`</h1><button class="btn" data-act="twIr">💬 Turnos por WhatsApp${twOn()?'':' (apagado)'}</button>`):h;};if(typeof curScreen!=='undefined'&&curScreen===A0.scr)rerender();}catch(e){}},0);
