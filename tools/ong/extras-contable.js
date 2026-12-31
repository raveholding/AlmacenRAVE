/* ---------- Vincular Business 1.0 · conexión con la demo de Estudio Contable ---------- */
(function(){
if(window.__vbX)return;window.__vbX=1;const VBV='1.0',d=document,E=esc,off=k=>CFG['x_'+k]===false;
const nomC=id=>{const c=CL.find(x=>x.id===+id);return c?c.n:'Cliente'},adm=()=>S.role==='admin',plural=(n,a,b)=>n+' '+(n===1?a:b);
/* ejemplos de recordatorios: sólo con los datos de ejemplo y la primera vez */
if(!Array.isArray(CFG.recs)){const h=k=>iso(addD(TODAY,k));CFG.recs=CFG.mode==='ejemplo'?[{id:'R1',t:'Pedir los extractos bancarios del mes',k:h(0),h:'11:00',q:''},{id:'R2',t:'Llamar por la clave fiscal vencida',k:h(1),h:'',q:''},{id:'R3',t:'Reunión de equipo: cierre del mes',k:h(3),h:'09:00',q:''},{id:'R4',t:'Mandar los recibos de sueldo a firmar',k:h(-1),h:'',q:''}]:[]}
const RC=()=>CFG.recs||(CFG.recs=[]);
const VX=window.VBExtra.crear({clave:'contable',btn:'btn sm',pri:'btn pri',inp:'vbx-in',clsTop:'ib',toastSel:'#toast',z:9994,
 vars:'--xF:var(--panel);--xT:var(--txt);--xM:var(--mut);--xL:var(--line);--xS:var(--panel2);--xA:var(--gold);--xK:#fff;--xR:var(--bad,#e5484d);--xV:var(--ok,#1a9d5f)',
 txt:{prod:'Concepto',porprod:'Por concepto',pac:'Cliente',porpac:'Por cliente',us:'Responsable',porus:'Por responsable',med:'Estado',pormed:'Por estado',ops:'Facturas',vacio:'No hay honorarios emitidos en estas fechas.',fl:null,val:'Honorarios',kval:'Honorarios facturados',kpac:'Clientes facturados',sinpac:'Sin cliente',lleva:'A quién se facturó',entrega:'Quién lo atiende',prods:'Conceptos',meds:'Estado de cobro',ult:'Últimas facturas'},
 ok:()=>!!S.role&&!d.body.classList.contains('pub')&&!$('#login.on'),modal:()=>!!$('#modal.on'),on:k=>!off(k),hoy:()=>iso(new Date()),
 plata:c=>'$ '+Math.round(c/100).toLocaleString('es-AR'),toast:m=>toast(m),ir:k=>go(k),log:(a,t)=>{logA(a+': '+t);save()},barra:()=>$('header.top [data-act=notif]'),calc:()=>window.vbCalc&&window.vbCalc(),
 tipos:{nota:['Recordatorios','📝','#C8963E'],imp:['Impuestos','🏛️','#c0392b'],turno:['Turnos','🕐','#7c3aed'],tarea:['Tareas','📌','#2563eb'],hon:['Honorarios','💳','#1a8f5a']},
 fechas:(a,b,p)=>{const yo=S.role;RC().filter(r=>!r.q||r.q===yo||adm()).forEach(r=>p(r.k,'nota',r.t,r.q?(USERS.find(u=>u.r===r.q)||{}).n||'':'',{h:r.h,rec:r.id,done:!!r.done,tarde:1}));
  if(can('agenda')||can('venc')){const G={};VEN.forEach(v=>{if(v.fecha<a||v.fecha>b)return;const ok=v.estado==='Presentado',k=v.fecha+'|'+v.tipo+'|'+ok;(G[k]=G[k]||{v,ok,L:[]}).L.push(v.cid)});Object.values(G).forEach(g=>p(g.v.fecha,'imp',g.v.tipo,g.L.length<3?g.L.map(nomC).join(' y '):plural(g.L.length,'cliente','clientes'),{done:g.ok,go:can('venc')?'venc':'agenda',tarde:1}))}
  if(can('tareas')){APPT.forEach(t=>p(t.d,'turno',nomC(t.cid),t.m,{h:t.h,go:'tareas'}));TASKS.forEach(t=>p(t.due,'tarea',t.t,(STAFF[t.who]||{}).n||'',{done:t.col===3,go:'tareas',tarde:1}))}
  if(can('hon'))FACT.forEach(f=>{if(f.est!=='Cobrada')p(f.ve,'hon','Vence el cobro a '+nomC(f.cid),ars(f.imp),{go:'hon',tarde:1})})},
 recs:{puede:()=>true,yo:()=>'',quienes:()=>USERS.filter(u=>u.r===S.role||adm()).map(u=>[u.r,u.n]),leer:id=>{const r=RC().find(x=>x.id===id);return r&&{id:r.id,t:r.t,k:r.k,h:r.h||'',q:r.q||''}},
  guardar:f=>{let r=RC().find(x=>x.id===f.id);const n=!r;if(n)RC().push(r={id:'R'+Date.now().toString(36)});Object.assign(r,{t:f.t,k:f.k,h:f.h,q:f.q});logA('Recordatorio '+(n?'nuevo':'cambiado')+': '+f.t);save()},hecho:(id,v)=>{const r=RC().find(x=>x.id===id);if(r){r.done=v?1:0;logA('Recordatorio '+(v?'hecho':'pendiente')+': '+r.t);save()}}},
 consulta:{puede:()=>false,lista:()=>[],agregar:()=>{}},
 inf:{pacientes:()=>true,csv:adm,nota:'Suma los honorarios por fecha de emisión, cobrados o no.',kpi:['Falta cobrar',(a,b)=>FACT.reduce((x,f)=>x+(f.est!=='Cobrada'&&f.em>=a&&f.em<=b?Math.round(f.imp*100):0),0),'de lo facturado en estas fechas'],
  ops:(a,b)=>FACT.filter(f=>f.em>=a&&f.em<=b).map(f=>{const c=CL.find(x=>x.id===f.cid),n=String(f.con||'Honorarios').replace(/^Honorarios (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) \d{4}$/i,'Abono mensual'),v=Math.round(f.imp*100);return{f:f.em,h:'',id:'F-'+f.id,pk:f.cid,pn:c?c.n:'Cliente',us:c&&STAFF[c.resp]?STAFF[c.resp].n:'—',me:estF(f),v,items:[{k:n,n,q:1,u:'u',v}]}})},
 descargar:(n,t)=>{const a=d.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);logA('Informe descargado: '+n)}});
window.vbExtras=VX;
/* carteles: letra blanca (salía negra sobre azul) y duración elegida */
let tT;toast=function(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),VX.seg()*1000)};
const st=d.createElement('style');st.textContent=`#toast{color:#fff!important;z-index:10020!important}.logo,.av{background:var(--gold)!important;color:#fff!important}
.vbx-in{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:11px;background:var(--panel);color:var(--txt);font:inherit;font-size:16px}.vbx .vbx-b svg{flex:none}
#vbxCal button,#vbxCal input{margin:0}.vbx-i .k4>div small:first-child{font-weight:600}.vbx-e{color:#e5484d}
.vbk,.vbk-btn{--s1:var(--panel);--bd:var(--line);--tx:var(--txt);--s2:var(--panel2);--mu:var(--mut);--ac:var(--gold);--ac-ink:#fff}
.agt i,.tabs button.on,.tabs button.on *,#vbp-mbar button,.aim.u,.chips button.on{color:#fff!important}.tabs button.on .badge{background:rgba(255,255,255,.22)!important;border-color:transparent!important}
html[data-theme=light] .up{color:#0f7a4f!important}html[data-theme=light] .modechip.demo{color:#8a5a00!important}
body:has(.vbx:not([hidden]),.vbx-m) :is(#aiFab,#vbc-fab,#vbs-fab){display:none!important}
#aiFab{background:var(--gold)!important;color:#fff!important}.vbx-mic{flex:none;width:46px;min-height:44px;font-size:18px;padding:0!important;display:inline-flex;align-items:center;justify-content:center}.vbx-mic[aria-pressed=true]{background:#c0392b!important;color:#fff;animation:vbxP 1.2s infinite}@keyframes vbxP{50%{opacity:.6}}
/* web del estudio: a todo el ancho, botones parejos */
#pub .pw{max-width:1680px;padding-left:clamp(16px,4vw,64px);padding-right:clamp(16px,4vw,64px)}#pub a.btn{text-decoration:none}#pub .pc .btn{text-align:center;justify-content:center}#pub .pc>.badge{align-self:flex-start}#pub .phero h1{max-width:980px}
#pub .pgrid{grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr))}
@media(max-width:560px){#pub .ptop .btn.wa,#pub .ptop .vbx-ent{flex:1 1 42%;justify-content:center;text-align:center;white-space:nowrap}#pub .pstats{display:grid;grid-template-columns:1fr 1fr;gap:14px}}
@media(max-width:900px){header.top #modeChip{display:none}}@media(max-width:900px){.cfg-grid{grid-template-columns:minmax(0,1fr)!important}.cfg-nav,.cfg-main{min-width:0}#toast{bottom:calc(84px + env(safe-area-inset-bottom))}#view .badge{white-space:normal}#view .card h3{flex-wrap:wrap}#view .grid>*{min-width:0}}
@media(max-width:560px){header.top #chipName,header.top #btnCobrar kbd{display:none}header.top{gap:5px!important;padding-left:10px;padding-right:10px}header.top .ib{width:38px;min-width:38px}header.top #chip{padding:3px;flex:none}}
.vbx .btn,.vbx-i .r1 .btn,.vbx-m .btn{min-height:40px}#side .mj-pin{background:var(--panel)!important;box-shadow:0 14px 0 14px var(--panel)}
@media(prefers-reduced-motion:reduce){.vbx-mic{animation:none!important}}`;d.head.appendChild(st);
/* web: botón para entrar a la demo */
{const _r=renderPublic;renderPublic=function(){const r=_r.apply(this,arguments),w=$('#pub .ptop .btn.wa');if(w&&!$('#pub .vbx-ent')){const b=d.createElement('button');b.type='button';b.className='btn pri vbx-ent';b.dataset.act='secret';b.textContent=S.role?'Volver al sistema':'Entrar al sistema';w.after(b)}return r}}
/* el ingreso se veía vacío al llegar desde la web */
{const _l=showLogin;showLogin=function(){_l.apply(this,arguments);$('#login').classList.add('vbl-on')}}
{const _w=wipeAll;wipeAll=function(){CFG.recs=[];return _w.apply(this,arguments)}}
/* Informes */
{const i=NAV.findIndex(n=>n[0]==='hon');NAV.splice(i>=0?i+1:NAV.length,0,['informes','Informes de honorarios','📈'])}
V.informes=()=>off('informes')?denied():`<div class="ph"><div><h1>Informes de honorarios</h1><p>Qué se factura, a quién y cuánto falta cobrar. Tocá una fila para ver el detalle.</p></div></div>${VX.informes()}`;
{const _c=can;can=function(v){return v==='informes'?!off('informes')&&adm():_c.apply(this,arguments)}}
/* Configuración: funciones, avisos y versión */
CFGS.splice(CFGS.findIndex(s=>s.k==='datos'),0,{k:'avisos',t:'Avisos y sonidos',d:'Dónde salen, cuánto duran y el volumen',ic:'🔊'});CFGS.push({k:'version',t:'Versión',d:'Qué versión del sistema usás',ic:'ℹ️'});
{const _x=cfgExtra;cfgExtra=function(k){let R=_x.apply(this,arguments)||[];
 if(k==='mods')R=R.concat([cfgCard('mods','Funciones de Vincular Business','<div class="vbx-i vbx-s">'+VX.FN.filter(f=>f[0]==='calendario'||f[0]==='informes').map(f=>`<label class="c"><input type="checkbox" data-vbx="${f[0]}" ${off(f[0])?'':'checked'}> <span><b>${E(f[0]==='informes'?'Informes de honorarios':f[1])}</b><br><small>${E(f[0]==='informes'?'Por concepto, cliente, responsable, día y estado, comparados con el período anterior.':f[2])}</small></span></label>`).join('')+'</div>')]);
 if(k==='avisos')R=R.concat([cfgCard('avisos','Avisos de este equipo','<p class="mut">Vale sólo para esta computadora o celular.</p><div class="vbx-i">'+VX.avCuerpo()+'</div>')]);
 if(k==='version')R=R.concat([cfgCard('version','Vincular Business '+VBV,'<p class="mut">Sistema de gestión para estudios contables.</p>')]);return R}}
d.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.vbx;if(!k||!adm())return;e.stopPropagation();CFG['x_'+k]=e.target.checked;logA('Función '+(e.target.checked?'activada':'apagada')+': '+k);save();buildNav();VX.boton(1)},true);
{const _n=buildNav;buildNav=function(){const r=_n.apply(this,arguments);setTimeout(()=>VX.boton(1),0);return r}}
/* Asistente: también por voz */
let oye=null;const SR=window.SpeechRecognition||window.webkitSpeechRecognition,lee=()=>{const L=d.querySelectorAll('#aiMsgs .aim.a'),u=L[L.length-1];if(!u)return;const c=u.cloneNode(true);c.querySelectorAll('details,button,table').forEach(x=>x.remove());const t=c.textContent.replace(/\s+/g,' ').trim().slice(0,320);if(t&&window.speechSynthesis){speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(t);s.lang='es-AR';speechSynthesis.speak(s)}};
function mic(){d.querySelectorAll('.aiin').forEach(f=>{if(f.querySelector('.vbx-mic'))return;const b=d.createElement('button');b.type='button';b.className='btn vbx-mic';b.textContent='🎤';b.title='Preguntar hablando';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',oye?'true':'false');b.onclick=escucha;f.insertBefore(b,f.querySelector('.btn.pri'))})}
function escucha(){if(oye){oye.stop();return}if(!SR){toast('Este navegador no escucha. Probá con Chrome.');return}const r=oye=new SR();r.lang='es-AR';r.interimResults=true;const pin=v=>d.querySelectorAll('.vbx-mic').forEach(b=>b.setAttribute('aria-pressed',v)),box=()=>d.querySelector((S.view==='asistente'?'#view':'#aiDrw')+' .aiin input');let t='';
 r.onresult=e=>{t=[...e.results].map(x=>x[0].transcript).join('');const i=box();if(i)i.value=t};r.onerror=e=>{if(e.error==='not-allowed')toast('Falta el permiso del micrófono en el navegador.')};r.onend=()=>{oye=null;pin('false');if(t.trim()){aiAsk(t);setTimeout(lee,150)}};pin('true');try{r.start()}catch(x){oye=null;pin('false')}}
new MutationObserver(mic).observe(d.body,{childList:true,subtree:true});mic();
/* ícono propio para instalarlo */
[['link','manifest','app.webmanifest?i=2'],['link','icon','app-192.png'],['link','apple-touch-icon','app-180.png']].forEach(([t,r,h])=>{if(!d.querySelector('link[rel="'+r+'"]')){const l=d.createElement(t);l.rel=r;l.href=h;d.head.appendChild(l)}});
if(d.body.classList.contains('pub'))renderPublic();else if(S.role)render();
})();
