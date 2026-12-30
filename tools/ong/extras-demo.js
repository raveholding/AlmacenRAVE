/* ---------- Funciones nuevas de Vincular Business 1.0 · conexión con la demo ONG (va dentro de su script principal) ---------- */
{const VBV='1.0',linX=L=>L.map(x=>({n:x.nombre,q:+x.cant||0,u:{g:'Gr.',u:'Und.'}[x.unidad]||x.unidad||'',v:Math.round((+x.aporte||0)*100)})),gX=()=>puede('config');
/* ejemplos: algunos recordatorios, para que se vea cómo funciona (sólo la primera vez) */
if(!Array.isArray(S.recs)){S.recs=S.pac.length?[{id:uid('RC'),t:'Llamar a los pacientes con REPROCANN por vencer',k:iso(hoy),h:'11:00',q:''},{id:uid('RC'),t:'Pedir frascos ámbar de 30 ml',k:iso(dia(1)),h:'',q:''},{id:uid('RC'),t:'Reunión de comisión directiva',k:iso(dia(4)),h:'18:00',q:''},{id:uid('RC'),t:'Mandar muestras al laboratorio',k:iso(dia(-1)),h:'',q:''}]:[];guardar()}
const nomV=p=>p?p.nombre:'Paciente',irV=(k)=>{const a=k.split(':');if(a[0]==='pac'){tabPac='datos';fichaPac(a[1])}else location.hash=k};
const VX=window.VBExtra.crear({clave:'demo-ong',btn:'btn sm',pri:'btn pri',inp:'in',clsTop:'chip',toastSel:'#toast',z:60,
 vars:'--xF:var(--s1);--xT:var(--tx);--xM:var(--mut);--xL:var(--ln);--xS:var(--s2);--xA:var(--ac);--xK:#fff;--xR:var(--no);--xV:var(--ok)',
 ok:()=>!!S.yo&&!!E(S.yo)&&!$('#app').hidden,modal:()=>!$('#md').hidden,on:k=>k==='informes'?modOn('informes'):S.cfg['x_'+k]!==false,
 hoy:()=>iso(new Date()),plata:c=>$$m(c/100),toast:m=>toast(m),ir:irV,log:(a,t)=>{log(a,t);guardar()},barra:()=>document.querySelector('#app header #campana'),calc:()=>window.vbCalc&&window.vbCalc(),
 tipos:{nota:['Recordatorios','📝','#C8963E'],reserva:['Reservas','📅','#2563eb'],turno:['Turnos','🕐','#7c3aed'],rep:['REPROCANN','🛡️','#c0392b'],doc:['Documentos','📄','#0891b2'],equipo:['Equipo','👔','#1a8f5a']},
 fechas:(a,b,p)=>{S.recs.filter(r=>!r.q||r.q===S.yo||gX()).forEach(r=>p(r.k,'nota',r.t,r.q?E(r.q)?.nombre||'':'',{h:r.h,rec:r.id,done:!!r.done,tarde:1}));
  if(puede('reservas')&&modOn('reservas'))S.res.forEach(r=>p(r.fecha,'reserva',nomV(P(r.pac)),r.det,{done:r.estado!=='pendiente',go:'reservas',tarde:1}));
  if(puede('solicitudes')&&modOn('solicitudes'))S.sol.forEach(x=>{if(x.tipo==='Turno'&&x.estado!=='Rechazada')p(x.turno,'turno',x.nombre,[x.fr,x.mot].filter(Boolean).join(' · '),{go:'solicitudes'})});
  if(puede('reprocann')&&modOn('reprocann'))S.pac.forEach(x=>{if(x.activo&&x.rep&&!x.rep.tramite)p(x.rep.vence,'rep','Vence el REPROCANN de '+x.nombre,'Socio '+x.socio,{go:'pac:'+x.id})});
  if(puede('legajos')&&modOn('legajos'))S.docs.forEach(x=>{if(x.vence&&!x.pac)p(x.vence,'doc','Vence: '+x.tit,'',{go:'legajos'})});
  if(puedeRH()&&modOn('rrhh'))S.rhsol.forEach(v=>{if(v.estado==='Aprobado'||v.estado==='Pendiente')p(v.desde,'equipo',(E(v.emp)?.nombre||'')+' · '+v.tipo,v.estado+(v.hasta!==v.desde?' · hasta el '+fcc(v.hasta):''),{go:'rrhh'})})},
 recs:{puede:()=>true,yo:()=>S.yo||'',quienes:()=>S.eq.filter(e=>e.id===S.yo||gX()).map(e=>[e.id,e.nombre]),leer:id=>{const r=S.recs.find(x=>x.id===id);return r&&{id:r.id,t:r.t,k:r.k,h:r.h||'',q:r.q||''}},
  guardar:f=>{let r=S.recs.find(x=>x.id===f.id);const n=!r;if(!r)S.recs.push(r={id:uid('RC')});Object.assign(r,{t:f.t,k:f.k,h:f.h,q:f.q});log('Recordatorio '+(n?'nuevo':'cambiado'),f.t+' · '+fch(f.k));guardar()},hecho:(id,v)=>{const r=S.recs.find(x=>x.id===id);if(!r)return;r.done=v?1:0;log('Recordatorio '+(v?'hecho':'pendiente'),r.t);guardar()}},
 consulta:{puede:()=>puede('dispensar'),anota:x=>log('Consulta de aporte',x.n+' · '+$$m(x.p/100)),
  lista:()=>[...S.stock.filter(s=>s.estado==='Disponible').map(s=>({id:'L:'+s.id,n:s.nombre,s:'Lote '+s.lote+(s.quimio?' · '+s.quimio:''),p:Math.round(s.aporte*100),por:s.unidad==='g'?'el gramo':'la unidad',st:s.cant.toLocaleString('es-AR')+(s.unidad==='g'?' Gr.':' Und.'),hay:s.cant>0,cods:[s.codigo,s.lote]})),...S.vprod.filter(x=>x.activo).map(x=>({id:'V:'+x.id,n:x.n,s:((VR(x.rub)||{}).n||'')+' · sin paciente',p:Math.round(x.precio*100),por:'la unidad',st:x.cant+' Und.',hay:x.cant>0,cods:[x.codigo]}))],
  agregar:id=>{const f=()=>id[0]==='V'?agregarV(id.slice(2)):agregar(id.slice(2));if(location.hash!=='#dispensar'){location.hash='dispensar';setTimeout(f,180)}else f()}},
 inf:{pacientes:()=>puede('pacientes'),csv:()=>gX(),nota:'Suma dispensas y ventas de mostrador. No cuenta lo anulado.',
  ops:(a,b)=>[...S.disp.filter(d=>!d.anulada&&d.fecha>=a&&d.fecha<=b).map(d=>({f:d.fecha,h:d.hora,id:d.nro?'N.º '+d.nro:'',pk:d.pac,pn:nomV(P(d.pac)),us:E(d.por)?.nombre||'',me:d.metodo||'Sin detalle',v:d.items.reduce((x,i)=>x+Math.round((+i.aporte||0)*100),0),items:d.items.map(i=>({k:'L'+i.nombre,n:i.nombre,q:+i.cant||0,u:i.unidad,v:Math.round((+i.aporte||0)*100)}))})),
   ...(S.ventas||[]).filter(v=>!v.anulada&&v.fecha>=a&&v.fecha<=b).map(v=>({f:v.fecha,h:v.hora,id:'Venta '+v.id,us:E(v.por)?.nombre||'',me:v.met,v:Math.round(v.total*100),items:v.items.map(i=>({k:'V'+i.nombre,n:i.nombre,s:i.rub,q:+i.cant||0,u:'u',v:Math.round((+i.importe||0)*100)}))}))]},
 descargar:(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}});
window.vbExtras=VX;{const c=document.createElement('style');c.textContent='@media(max-width:480px){#app header:has(#vbxBtn) .tit{visibility:hidden}}';document.head.appendChild(c)}
const durX=()=>{window.vbToastMs=VX.seg()*1000};durX();document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.av)durX()},true);
/* Informes: pantalla propia, para quien dirige */
SECS[0][1].push(['informes','Informes','📈']);PERM_DE.informes='cfg';
V.informes=()=>`<div class="top"><div><h1>Informes</h1><p>Qué se entrega, a quién y quién lo entrega. Tocá una fila para ver el detalle.</p></div></div>${VX.informes()}`;
/* Configuración: versión, avisos y qué funciones usa la ONG */
CSEC.splice(CSEC.findIndex(x=>x[0]==='datos'),0,['avisos','Avisos y sonidos','Dónde salen, cuánto duran y volumen']);
{const _c=cfgRows;cfgRows=function(){const R=_c.apply(this,arguments);R.funciones=VX.FN.filter(f=>f[0]!=='informes').map(([k,t,d])=>({t,d,h:sw('x_'+k,S.cfg['x_'+k]!==false)})).concat(R.funciones);R.avisos=[{t:'Avisos de este equipo',d:'',h:'',full:VX.avCuerpo()}];R.negocio.push({t:'Versión',d:'Sistema de gestión para ONG',h:'<b>Vincular Business '+VBV+'</b>'});return R}}
/* Dispensar: consultar sin cargar y motivo si la dispensa entera queda sin entregar */
{const _d=V.dispensar;V.dispensar=()=>{const h=_d();return S.cfg.x_consulta===false?h:h.replace(/(<input class="in" id="posQ"[^>]*>)/,'$1<button class="btn" type="button" data-vxc title="Ver un aporte sin cargarlo (Alt + P)">🔎 Consultar</button>')};Object.assign(V.dispensar,_d)}
const vaciaX=(t,ok,L,cb)=>VX.motivo(t,linX(L),ok,cb);
{const _t=tecla;tecla=function(k){if(k==='F7'&&D.items.length)return VX.abierta()?0:vaciaX('Borrar la operación','Borrar sin entregar',D.items,()=>_t('F7'));return _t.apply(this,arguments)}}
window.addEventListener('click',e=>{if(!e.target.closest||!S.yo)return;if(e.target.closest('[data-vxc]')){VX.consulta();return}
 const q=e.target.closest('[data-del]');if(q&&location.hash==='#dispensar'&&D.items.length===1&&S.cfg.x_motivo!==false){e.preventDefault();e.stopPropagation();vaciaX('Quitar el único producto','Quitar',D.items,()=>{D.items=[];render()});return}
 const x=e.target.closest('[data-dsc]'),pz=x&&S.pausa[+x.dataset.dsc];if(pz&&S.cfg.x_motivo!==false&&!x._vx){e.preventDefault();e.stopPropagation();vaciaX('Descartar la pausa','Descartar',pz.items,()=>{x._vx=1;x.click()})}},true);
/* buscador y campana */
{const _p=pintaNav;pintaNav=function(){const r=_p.apply(this,arguments);setTimeout(()=>VX.boton(1),0);return r}}
document.addEventListener('change',e=>{if(/^x_/.test(e.target.dataset&&e.target.dataset.cfg||''))setTimeout(()=>VX.boton(1),0)});
$('#campana').addEventListener('click',()=>setTimeout(()=>{const p=document.querySelector('.pop');if(p&&!p.querySelector('[data-vxa]')){const b=document.createElement('button');b.className='btn sm';b.type='button';b.dataset.vxa='1';b.style.margin='8px';b.textContent='⚙ Sonidos y avisos';b.onclick=()=>{p.remove();VX.avisos()};p.append(b)}},0));
if(S.yo&&E(S.yo))render()}
