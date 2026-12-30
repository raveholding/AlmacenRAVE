/* ---------- Vincular Business 1.0 · conexión con el sistema del taller (Seba Chávez) ----------
   Capa: lee órdenes, turnos, tareas y ventas; sólo escribe recordatorios (lista nueva DB.recs, viaja sola por la nube, sin SQL).
   El mecánico y limpieza no ven precios, ventas ni informes. Cada función se prende o apaga en Configuración → Módulos. */
(function(){
if(window.__vbX||typeof DB==='undefined'||typeof V==='undefined'||!window.VBExtra)return;window.__vbX=1;
const VBV='1.0',d=document,E=h,mod=k=>modOn('x_'+k),cent=n=>Math.round((+n||0)*100),RC=()=>Array.isArray(DB.recs)?DB.recs:(DB.recs=[]);
const cn=id=>{const c=id&&cliOf(id);return c?c.n:''},vn=id=>{const v=id&&vehOf(id);return v?[v.pat,v.marca,v.mod].filter(x=>x&&x!=='—').join(' '):''},hm=t=>{const x=new Date(t);return isNaN(x)?'':String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')};
const vende=()=>can('ventas')&&canPrice(),usu=id=>(DB.users.find(u=>u.id===id)||{}).n||'';
const agrega=()=>{setTimeout(()=>{const q=[...d.querySelectorAll('.itbl [data-chg=vtline][data-f=qty]')].pop();if(q){q.focus();q.select()}},60)};
const VX=window.VBExtra.crear({clave:'taller',btn:'btn s',pri:'btn p',inp:'vbx-in',clsTop:'tb',toastSel:'#toast',z:80,
 vars:'--xF:var(--card);--xT:var(--tx);--xM:var(--mut);--xL:var(--bd);--xS:var(--hov);--xA:#FF841A;--xK:#0B0B0D;--xR:var(--bad);--xV:var(--ok)',
 txt:{rph:'Ej.: llamar al proveedor',ctit:'Consultar precio y stock',cno:'Pasá el lector o escribí el nombre. No se carga en la venta.',cph:'Código, marca o nombre',cag:'Agregar a la venta',mno:'Queda sin cobrar y registrado en Control de caja.',mot:['El cliente se arrepintió','No le alcanzó la plata','Me equivoqué al cargar','Era una consulta de precio','Se cargó en una orden de trabajo','Era una prueba'],porprod:'Por producto o servicio',prod:'Detalle',pac:'Cliente',porpac:'Por cliente',us:'Responsable',porus:'Por responsable',pormed:'Por medio de pago',ops:'Ventas y órdenes',vacio:'No hay ventas ni órdenes entregadas en estas fechas.',fl:null,val:'Importe',kval:'Vendido',kpac:'Clientes atendidos',sinpac:'Consumidor final',lleva:'Quién lo compra',entrega:'Quién lo hizo',prods:'Productos y servicios',meds:'Medios de pago',ult:'Últimas ventas y órdenes'},
 ok:()=>!!ME&&!!DB&&!!$('#uxtop'),modal:()=>!$('#modal').hidden||!!$('#uxk'),on:mod,hoy:TODAY,plata:c=>fmt(c/100).replace(/,00$/,''),toast:m=>toast(m),ir:k=>go(k),
 log:(a,t)=>{if(/^Control:/.test(a)){const L=DB.ctl||(DB.ctl=[]);L.unshift({ts:Date.now(),user:ME?ME.n:'',a,d:t});if(L.length>600)L.length=600}else audit(a,t);save()},
 barra:()=>d.querySelector('#uxtop .bell'),calc:()=>window.vbCalc&&window.vbCalc(),
 tipos:{nota:['Recordatorios','📝','#C8963E'],turno:['Turnos','🕐','#2563eb'],tarea:['Tareas','📌','#7c3aed'],service:['Service','🔧','#1a8f5a'],equipo:['Equipamiento','🛠️','#c0392b']},
 fechas:(a,b,p)=>{RC().forEach(r=>{if(!r.q||r.q===ME.id||isBoss())p(r.k,'nota',r.t,r.q?usu(r.q):'',{h:r.h||'',rec:r.id,done:!!r.done,tarde:1})});
  if(can('turnos'))DB.turnos.forEach(t=>{if(t.estado!=='Cancelado')p(t.fecha,'turno',cn(t.cliId)||'Turno',[vn(t.vehId),t.srv].filter(Boolean).join(' · '),{h:String(t.hora).padStart(2,'0')+':00',done:!!t.otId||t.estado==='Cumplido',go:'turnos'})});
  if(modOn('tareas')&&can('tareas'))(isBoss()?DB.tareas||[]:misTareas()).forEach(t=>p(t.venc,'tarea',t.t,isBoss()?usu(t.uid):'',{done:t.est==='Hecha',go:'tareas',tarde:1}));
  if(can('clientes'))DB.vehs.forEach(v=>{if(v.proxFecha)p(v.proxFecha,'service','Service de '+vn(v.id),cn(v.cliId),{go:'clientes'})});
  if(can('equipo'))(DB.equip||[]).forEach(e=>{if(e.prox)p(e.prox,'equipo','Mantenimiento: '+e.n,'',{go:'equipo'})})},
 recs:{puede:()=>true,yo:()=>ME.id,quienes:()=>DB.users.filter(u=>u.n&&u.activo!==false&&(u.id===ME.id||isBoss())).map(u=>[u.id,u.n]),leer:id=>{const r=RC().find(x=>x.id===id);return r?{id:r.id,t:r.t,k:r.k,h:r.h||'',q:r.q||''}:null},
  guardar:f=>{let r=RC().find(x=>x.id===f.id);const n=!r;if(n)RC().push(r={id:uid('rc')});Object.assign(r,{t:f.t,k:f.k,h:f.h,q:f.q});audit('Recordatorio '+(n?'nuevo':'cambiado'),f.t);save()},hecho:(id,v)=>{const r=RC().find(x=>x.id===id);if(r){r.done=v?1:0;audit('Recordatorio '+(v?'hecho':'pendiente'),r.t);save()}}},
 consulta:{puede:vende,anota:x=>{audit('Consulta de precio',x.n);save()},
  lista:()=>DB.repuestos.filter(r=>r.activo).map(r=>({id:r.id,n:r.desc,s:[r.marca,r.cod].filter(Boolean).join(' · '),p:cent(r2(r.pv*(1+(+r.iva||0)/100))),por:'con IVA',st:r.qty+' u.',hay:r.qty>0,cods:repCodes(r).map(String)})),
  agregar:id=>{const r=repOf(id);if(!r)return;if(VIEW!=='ventas')go('ventas');const ya=UI.vt.lines.filter(l=>l.repId===r.id).reduce((a,l)=>a+l.qty,0);if(ya+1>r.qty){toast('Stock insuficiente: hay '+r.qty+' de '+r.desc+'.',1);return}UI.vt.lines.push({k:'rep',repId:r.id,desc:r.desc+' ('+r.marca+')',qty:1,pu:r.pv,pu0:r.pv,iva:r.iva,costo:r.pc,dt:'%',dv:0});renderView();agrega()}},
 inf:{pacientes:()=>true,csv:isBoss,nota:'Suma las ventas de mostrador y las órdenes entregadas, con IVA y descuentos. Las órdenes cuentan el día que se entregaron.',kpi:['Mano de obra',(a,b)=>DB.ots.reduce((x,o)=>{if(o.estado!=='Entregado'||!(o.entregada>=a&&o.entregada<=b))return x;return x+reparte(o).filter(i=>i.m).reduce((y,i)=>y+i.v,0)},0),'de las órdenes entregadas'],
  ops:(a,b)=>{const o=[];DB.ots.forEach(x=>{if(x.estado!=='Entregado'||!(x.entregada>=a&&x.entregada<=b))return;const M=[...new Set((x.pagos||[]).map(p=>p.medio))];if(+x.ccTomado>0)M.push('Cuenta corriente');o.push({f:x.entregada,h:'',id:otNum(x),pk:x.cliId,pn:cn(x.cliId),us:usu(x.mecId)||x.entregadaPor||'—',me:M.join(' + ')||'Sin cobro',v:cent(otTotal(x).total),items:reparte(x)})});
   (DB.ventas||[]).forEach(x=>{if(x.anulada||x.fecha<a||x.fecha>b)return;o.push({f:x.fecha,h:hm(x.t),id:'VT-'+String(x.num).padStart(4,'0'),pk:x.cliId||'',pn:x.cliN||'',us:x.u||'—',me:x.medio,v:cent(x.total),items:reparte({items:x.lines},cent(x.total))})});return o}},
 descargar:(n,t)=>{const a=d.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);audit('Informe descargado',n);save()}});
/* el total de la orden o venta (con descuentos e IVA) repartido entre sus renglones, sin perder centavos */
function reparte(o,tot){tot=tot==null?cent(otTotal(o).total):tot;const L=(o.items||[]).filter(i=>i.qty>0),W=L.map(i=>Math.max(0,lnNet(i)*(o.sinIva?1:1+(+i.iva||0)/100))),s=W.reduce((a,b)=>a+b,0);let q=tot;return L.map((i,n)=>{const v=n===L.length-1?q:Math.round(s?tot*W[n]/s:tot/L.length);q-=v;return{k:(i.k==='mo'?'M':'R')+(i.repId||norm(i.desc)),n:i.desc,s:i.k==='mo'?'mano de obra':'',q:+i.qty,u:'u',v,m:i.k==='mo'}})}
window.vbExtras=VX;
/* carteles: duración elegida en este equipo */
toast=function(m,bad){const t=$('#toast');t.textContent=m;t.className='on'+(bad?' bad':'');clearTimeout(toast.k);toast.k=setTimeout(()=>t.className='',Math.max(VX.seg()*1000,String(m).length*55))};
const st=d.createElement('style');st.textContent=`.vbx-in{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border:1px solid var(--bd);border-radius:11px;background:var(--card);color:var(--tx);font:inherit;font-size:16px}
#uxtop .vbx-t svg{display:block}.vbx-m h2{font-size:1.15rem}.vbx .btn,.vbx-m .btn,.vbx-i .btn{min-height:42px}.vbx input[type=checkbox],.vbx-m input[type=radio]{min-height:0;width:20px}.vbx-o label{color:var(--tx)}
.vbk,.vbk-btn{--s1:var(--card);--s2:var(--hov);--mu:var(--mut);--ac:#FF841A;--ac-ink:#0B0B0D}#toast{z-index:120}
#side .uxp button:not(.b2),#side .uxp button:not(.b2) *{color:#0B0B0D!important}#side .uxs>.sh{color:#b4bcc7}
@media(max-width:900px){#uxtop .vbx-t{margin:0}}@media(max-width:900px){#side nav .si button.on,#side nav .si button.on *{color:#0B0B0D!important}#side nav .si button.on .badge2{color:#fff!important}}@media(max-width:350px){.vbx-i .k4 b{font-size:16px}}`;d.head.appendChild(st);
/* Informes: dueño y jefe de taller */
NAV.splice(NAV.findIndex(n=>n[0]==='reportes')+1,0,['informes','📈','Informes de ventas']);if(PERM.jefe.indexOf('informes')<0)PERM.jefe.push('informes');
{const s=UXSEC.find(x=>x[0]==='sys');s[2].splice(s[2].indexOf('reportes')+1,0,'informes')}if(typeof UX_DESC!=='undefined')UX_DESC.informes='Qué se vende, a quién y quién lo hizo, comparado con el período anterior. Tocá una fila para ver el detalle.';
V.informes=()=>isBoss()&&mod('informes')?'<div class="bar"><h2>Informes de ventas</h2></div>'+VX.informes():'<div class="card"><p>'+(isBoss()?'Los informes están apagados: se prenden en Configuración → Módulos.':'Sólo el dueño y el jefe de taller ven los informes.')+'</p></div>';
/* Módulos y Configuración */
MODS.push(['x_calendario','Calendario y recordatorios','El botón de calendario arriba en todas las pantallas (Alt + A): turnos, tareas, service y recordatorios'],['x_consulta','Consultar precio y stock','Ver un precio sin cargarlo en la venta (Alt + P)'],['x_motivo','Motivo de ventas sin cobrar','Si se vacía toda la venta de mostrador, pide el motivo. Se ve en Control de caja'],['x_informes','Informes de ventas','Por producto o servicio, cliente, responsable, día y medio de pago']);
window.cfAvi=()=>'<div class="card"><h3>Avisos y sonidos</h3><p class="sm mut">Vale sólo para este equipo.</p><div class="vbx-i">'+VX.avCuerpo()+'</div></div><div class="card"><h3>Vincular Business '+VBV+'</h3><p class="sm mut" style="margin:0">Sistema de gestión para talleres.</p></div>';
{const c0=V.config;V.config=()=>{const s=c0();if(ME.rol!=='dueno'||UI.cfTab!=='fun')return s;const i=s.lastIndexOf('</div></div>');return i<0?s:s.slice(0,i)+cfAvi()+s.slice(i)}}
/* Venta de mostrador: consultar, directo a la cantidad y motivo si la venta entera queda sin cobrar */
ACT.vbxc=()=>VX.consulta();
{const v0=V.ventas;V.ventas=()=>{const s=v0();if(!vende()||!mod('consulta'))return s;const i=s.indexOf('<span class="sp"></span>');return i<0?s:s.slice(0,i)+'<button class="btn s" data-act="vbxc" title="Ver un precio sin cargarlo (Alt + P)">🔎 Consultar precio</button>'+s.slice(i)}}
const lin=()=>UI.vt.lines.map(l=>({n:l.desc,q:+l.qty||0,u:'u.',v:cent(lnNet(l)*(UI.vt.sinIva?1:1+(+l.iva||0)/100))}));
{const v=ACT.vtvaciar,x=ACT.vtdel;ACT.vtvaciar=e=>{if(!UI.vt.lines.length)return v(e);VX.motivo('Vaciar la venta',lin(),'Vaciar sin cobrar',()=>v(e))};ACT.vtdel=e=>{if(UI.vt.lines.length!==1)return x(e);VX.motivo('Quitar el único producto',lin(),'Quitar',()=>{if(UI.vt.lines.length===1)x({i:0})})}}
/* la barra de arriba se rehace al cambiar de usuario o de pantalla */
{const r=renderShell;renderShell=function(){const x=r.apply(this,arguments);if(!mod('informes')){const b=$('#nav_informes');b&&b.remove()}setTimeout(()=>VX.boton(1),0);return x}}
d.addEventListener('change',e=>{if(/^x_/.test((e.target.dataset||{}).m||(e.target.dataset||{}).k||''))setTimeout(()=>{VX.boton(1)},50)});
{const r=renderView;let n=0;renderView=function(){const x=r.apply(this,arguments);
 /* los módulos nuevos no son pantallas: sin botón «Abrir», salvo Informes */
 d.querySelectorAll('.cfmod [data-act=go][data-v^=x_]').forEach(b=>{if(b.dataset.v==='x_informes')b.dataset.v='informes';else b.remove()});return x}
 new MutationObserver(()=>{if(n)return;n=1;requestAnimationFrame(()=>{n=0;const t=$('#uxtop'),b=$('#vbxBtn');if(t&&ME&&(!b||!t.contains(b)))VX.boton()})}).observe($('#app'),{childList:true,subtree:true})}
if(ME)renderShell();
})();
