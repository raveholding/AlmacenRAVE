/* ===== V26 · 4.14 Cajas flexibles, caja principal y multisucursal =====
   Perfil de operación por comercio (cfg.cashProfile): simple (por defecto, igual que siempre) · multi · main · branches.
   · Una sola fuente de verdad: las SESIONES de caja de siempre (turnos) llevan regId/branchId; no hay un segundo libro de caja.
   · Traspasos entre cajas (ctransf): un único registro con importe entero en centavos, rubro obligatorio y las dos sesiones
     vinculadas. NO se cuentan como ingreso ni egreso en los consolidados (no hay doble conteo): sólo mueven el efectivo
     esperado de cada sesión. Se escriben una vez; se corrigen con un traspaso inverso vinculado (nunca se editan).
   · El consolidado es de LECTURA: no mueve efectivo ni toca cierres sellados.
   · Aislamiento por sucursal en el servidor: PENDIENTE (hoy los miembros ven todas las sucursales del comercio). */
const CASH_PROFILES={simple:'Simple · una caja por equipo',multi:'Varias cajas',main:'Varias cajas + caja principal',branches:'Multisucursal (cajas + principal por sucursal)'};
const CASH_DESC={simple:'Como siempre: cada equipo tiene su caja. No se muestra ninguna pantalla extra.',
 multi:'Definís cajas (por equipo, turno, responsable o sector). Cada apertura se asigna a una caja y hay un consolidado de lectura.',
 main:'Además de las cajas operativas hay una caja principal que recibe fondos por traspasos registrados (nunca se suman dos veces).',
 branches:'Agrega sucursales: cada caja pertenece a una sucursal y el consolidado se ve por sucursal y total. El aislamiento de datos por sucursal en el servidor está pendiente: hoy todo el equipo ve todas las sucursales.'};
const cashProfile=()=>(S.cfg&&S.cfg.cashProfile)||'simple';
const cashOn=()=>cashProfile()!=='simple';
const mainOn=()=>cashProfile()==='main'||cashProfile()==='branches';
const brOn=()=>cashProfile()==='branches';
const regOf=id=>(S.registers||[]).find(r=>r.id===id);
const brOf=id=>(S.branches||[]).find(b=>b.id===id);
const regName=id=>{const r=regOf(id);return r?r.name:'(caja eliminada)';};
/* --- apertura de sesión con caja asignada --- */
function cashOpenPick(){if(!cashOn())return'';const rs=(S.registers||[]).filter(r=>r.active!==false);
 if(!rs.length)return`<p class="errtxt">No hay cajas definidas. ${can('config')?'Creá una en <a href="#panel/cajasx">Cajas y sucursales</a>.':'Pedile al administrador que defina las cajas.'}</p>`;
 const free=rs.filter(r=>!S.sessions.some(s=>!s.closedAt&&s.regId===r.id));
 const pre=(free.find(cajaMia)||free.find(r=>r.id===S.tenant.regId)||free[0]||{}).id;
 return`<label for="ap-reg">Caja a abrir</label><select id="ap-reg">${rs.map(r=>`<option value="${r.id}" ${(pre===r.id)?'selected':''} ${free.includes(r)?'':'disabled'}>${esc(r.name)}${r.type==='main'?' (principal)':''}${brOn()&&r.branchId?' · '+esc((brOf(r.branchId)||{}).name||''):''}${free.includes(r)?'':' · ya abierta'}</option>`).join('')}</select>`;}
function cashOpenCheck(){if(!cashOn())return{extra:{}};const id=val('ap-reg')||S.tenant.regId;const r=regOf(id);
 if(!r||r.active===false)return{err:'Elegí la caja que vas a abrir.'};
 if(S.sessions.some(s=>!s.closedAt&&s.regId===r.id))return{err:'Esa caja ya está abierta en otro equipo. Para usarla también acá, tocá «Seguir con esa caja».'};
 return{extra:{regId:r.id,regName:r.name,branchId:r.branchId||''}};}
/* ===== V27.91 · LA MISMA CAJA EN LA COMPUTADORA Y EN EL CELULAR =====
   Cada persona sigue con SU caja abierta desde cualquier equipo (corte de luz, reparto, segundo puesto): no se abre otra, se suma a la misma
   sesión. Las ventas y movimientos llevan el sessId de esa caja, así que el arqueo y el cierre son uno solo. El número del equipo (S.tenant.caja)
   sigue siendo propio, para que los tickets no se repitan. La elección queda en ESTE equipo y por usuario; al cerrarse la caja se suelta sola. */
let CJ_J=null;const CJ_K='vb_caja_sigo';
const cjUid=()=>user?String(user.id||user.name||''):'';
function cjMap(){if(!CJ_J){try{CJ_J=JSON.parse(localStorage.getItem(CJ_K)||'{}')||{};}catch(e){CJ_J={};}}return CJ_J;}
function cjSet(id){const m=cjMap();if(id)m[cjUid()]=id;else delete m[cjUid()];try{localStorage.setItem(CJ_K,JSON.stringify(m));}catch(e){}}
function cajaJoin(){if(!user)return null;const id=cjMap()[cjUid()];return id?S.sessions.find(s=>s.id===id&&!s.closedAt)||null:null;}
const cjF=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'').replace(/^caja /,'').trim();
/* ¿la caja lleva el nombre de quien ingresó? «Guille» → Guillermo, «Caja Nico» → Nicolas */
function cajaMia(r){const a=cjF(r&&(r.name||r.regName)),b=cjF(user&&user.name).split(' ')[0];return a.length>2&&b.length>2&&(a===b||b.startsWith(a)||a.startsWith(b+' '));}
/* cajas abiertas en otro equipo que esta persona puede seguir: las suyas; el administrador, cualquiera */
function cajaSigo(){if(!user||openSess()||!can('sell'))return[];const L=S.sessions.filter(s=>!s.closedAt&&!s.demo);
 const mia=s=>s.openedBy===user.name||cajaMia(s);const M=L.filter(mia);return can('config')&&cashOn()?M.concat(L.filter(s=>!mia(s))):M;}
const cajaNom=s=>s.regName?'Caja '+String(s.regName).replace(/^caja /i,''):'Caja '+s.caja;
function cajaSigoHTML(){const L=cajaSigo();if(!L.length)return'';
 return`<div class="cj-sigo"><p style="margin-top:0"><b>Ya hay una caja abierta en otro equipo.</b> Seguí con la misma acá: todo suma a un solo arqueo.</p>${L.map((s,i)=>`<button class="btn ${i?'':'gold'}" style="width:100%;min-height:48px;margin:.25rem 0" data-act="cajaSeguir" data-id="${esc(s.id)}">Seguir con ${esc(cajaNom(s))}<span class="sm" style="font-weight:400"> · abrió ${esc(s.openedBy||'')} ${fmtDT(s.openedAt)}</span></button>`).join('')}</div><hr>`;}
function cajaSigoBtn(){const s=cajaSigo()[0];return s?`<br><button class="btn gold" style="margin-top:.5rem;min-height:44px" data-act="cajaSeguir" data-id="${esc(s.id)}">Seguir con ${esc(cajaNom(s))}</button>`:'';}
A.cajaSeguir=el=>{const s=cajaSigo().find(x=>x.id===el.dataset.id);if(!s)return toast('Esa caja ya no está abierta.',1);cjSet(s.id);audit('CAJA_SEGUIR',cajaNom(s)+' · también en este equipo');save();rerender();toast('Listo: seguís con '+cajaNom(s));};
A.cajaSoltar=()=>{const s=cajaJoin();cjSet('');if(s)audit('CAJA_SOLTAR',cajaNom(s)+' · este equipo dejó de usarla');save();rerender();toast('Listo. La caja sigue abierta en el otro equipo.');};
function cajaJoinHTML(s){const j=cajaJoin();if(j&&s&&j.id===s.id)return`<div class="warnbox row" style="gap:.6rem;flex-wrap:wrap"><span class="sp"><b>Usás ${esc(cajaNom(s))} también en este equipo.</b> Hay un solo arqueo. Antes de cerrarla, fijate que los dos equipos digan «☁ Al día».</span><button class="btn sm" data-act="cajaSoltar">Dejar de usarla acá</button></div>`;return'';}
/* arqueo: avisa si la caja se usó en más de un equipo (una venta sin subir no entraría en el cierre) */
function cajaDosHTML(ids){const S0=S.sessions.filter(s=>ids.includes(s.id));const n=S0.filter(s=>S.sales.some(v=>v.sessId===s.id&&v.caja!==undefined&&String(v.caja)!==String(s.caja)));
 return n.length?`<div class="warnbox"><b>${n.map(s=>esc(cajaNom(s))).join(', ')}: se vendió desde más de un equipo.</b> Antes de cerrar, abrí el sistema en el celular con internet y esperá a que diga «☁ Al día», así entran todas las ventas.</div>`:'';}
const cashFree=()=>(S.registers||[]).filter(r=>r.active!==false&&!S.sessions.some(s=>!s.closedAt&&s.regId===r.id));
const cashAllBusy=()=>cashOn()&&(S.registers||[]).some(r=>r.active!==false)&&!cashFree().length;
const cashBusyHTML=()=>`<p class="sm">Todas las cajas están abiertas.${cajaSigo().length?' Seguí con una de las de arriba.':' Pedile al administrador que cierre una o agregue otra.'}${can('config')?' Si necesitás una más, creala en <a href="#panel/cajasx">Cajas y sucursales</a>.':''}</p>`;
const cashHdr=s=>s&&s.regName?` · ${esc(s.regName)}`:'';
/* --- tarjeta en Configuración (sólo admin) --- */
function cashCfgCard(){const pr=cashProfile();
 return`<div class="card" style="margin-top:1rem"><h3>Cajas y sucursales</h3><p class="sm mut">Perfil de operación. El modo simple es el de siempre y no agrega pantallas. Cambiar el perfil no borra ni mueve datos anteriores ni toca cierres sellados.</p>
 <label for="cx-p">Perfil</label><select id="cx-p">${Object.entries(CASH_PROFILES).map(([k,v])=>`<option value="${k}" ${pr===k?'selected':''}>${esc(v)}</option>`).join('')}</select>
 <p class="sm mut" id="cx-d">${esc(CASH_DESC[pr])}</p>
 <div class="row"><button class="btn gold" data-act="cashProfileSave">Aplicar perfil</button>${cashOn()?'<button class="btn" data-act="nav" data-id="cajasx">Abrir «Cajas y sucursales»</button>':''}</div></div>`;}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='cx-p'){const d=$('#cx-d');if(d)d.textContent=CASH_DESC[e.target.value]||'';}});
A.cashProfileSave=()=>{if(!can('config'))return toast('Sólo el administrador',1);const nv=val('cx-p'),ov=cashProfile();if(!CASH_PROFILES[nv])return;if(nv===ov)return toast('Ya está en ese perfil');
 modal('Cambiar perfil de cajas',`<p>De <b>${esc(CASH_PROFILES[ov])}</b> a <b>${esc(CASH_PROFILES[nv])}</b>.</p><p class="sm">No se borra ni se mueve nada: las sesiones y cierres anteriores quedan como estaban${nv==='simple'?'; las cajas y traspasos que definiste se conservan guardados pero dejan de usarse':''}.</p>${S.sessions.some(s=>!s.closedAt)?'<p class="warnbox">Hay una caja abierta. Seguirá abierta con su configuración actual.</p>':''}`,
 {okText:'Cambiar perfil',onOk:()=>{S.cfg.cashProfile=nv;
  if(nv!=='simple'&&!(S.registers||[]).length){S.registers=S.registers||[];const r={id:uid(),code:String(S.tenant.caja),name:'Caja '+S.tenant.caja,type:'operational',branchId:'',parentId:'',active:true,created:now()};S.registers.push(r);S.tenant.regId=r.id;}
  if(nv==='branches'&&!(S.branches||[]).length){S.branches=S.branches||[];const b={id:uid(),code:'1',name:'Casa central',active:true};S.branches.push(b);(S.registers||[]).forEach(r=>{if(!r.branchId)r.branchId=b.id;});}
  audit('CAJA_PERFIL',ov+' → '+nv);save();rerender();toast('Perfil aplicado');}});};
/* --- alta / edición de cajas y sucursales (admin) --- */
A.regEdit=el=>{if(!can('config'))return toast('Sólo el administrador',1);const r=el&&el.dataset.id?regOf(el.dataset.id):null;
 const brs=(S.branches||[]).filter(b=>b.active!==false);const mains=(S.registers||[]).filter(x=>x.type==='main'&&x.active!==false&&(!r||x.id!==r.id));
 modal(r?'Editar caja':'Nueva caja',`<label for="rg-n">Nombre</label><input id="rg-n" maxlength="40" value="${esc(r?r.name:'')}" autocomplete="off">
 <label for="rg-c">Código (único)</label><input id="rg-c" maxlength="12" value="${esc(r?r.code:'')}" autocomplete="off">
 <label for="rg-t">Tipo</label><select id="rg-t"><option value="operational" ${!r||r.type!=='main'?'selected':''}>Operativa (vende y cobra)</option>${mainOn()?`<option value="main" ${r&&r.type==='main'?'selected':''}>Principal (recibe fondos por traspaso)</option>`:''}</select>
 ${brOn()?`<label for="rg-b">Sucursal</label><select id="rg-b"><option value="">— Elegí —</option>${brs.map(b=>`<option value="${b.id}" ${r&&r.branchId===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select>`:''}
 ${mainOn()?`<label for="rg-p">Depende de la caja principal (opcional)</label><select id="rg-p"><option value="">— Ninguna —</option>${mains.map(m=>`<option value="${m.id}" ${r&&r.parentId===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select>`:''}`,
 {okText:'Guardar',onOk:w=>{const name=val('rg-n').trim(),code=val('rg-c').trim(),type=val('rg-t')||'operational',bid=brOn()?val('rg-b'):'',par=mainOn()?val('rg-p'):'';
  if(!name)return w._err('Falta el nombre.'),false;if(!code)return w._err('Falta el código.'),false;
  if((S.registers||[]).some(x=>x.code.toLowerCase()===code.toLowerCase()&&(!r||x.id!==r.id)))return w._err('Ya hay una caja con ese código.'),false;
  if(brOn()&&!bid)return w._err('Elegí la sucursal de la caja.'),false;
  if(type==='main'&&(S.registers||[]).some(x=>x.type==='main'&&x.active!==false&&(x.branchId||'')===(bid||'')&&(!r||x.id!==r.id)))return w._err('Ya hay una caja principal'+(brOn()?' en esa sucursal':'')+'.'),false;
  if(par){const pm=regOf(par);if(!pm||pm.type!=='main')return w._err('La caja de la que depende debe ser principal.'),false;if(type==='main')return w._err('Una caja principal no depende de otra.'),false;if(brOn()&&(pm.branchId||'')!==bid)return w._err('La caja principal debe ser de la misma sucursal.'),false;}
  if(r&&r.type==='main'&&type!=='main'&&(S.registers||[]).some(x=>x.parentId===r.id))return w._err('Hay cajas que dependen de esta principal: cambialas primero.'),false;
  const d={name,code,type,branchId:bid,parentId:type==='main'?'':par};
  if(r){Object.assign(r,d);audit('CAJA_EDITAR',name);}else{S.registers=S.registers||[];S.registers.push(Object.assign({id:uid(),active:true,created:now()},d));audit('CAJA_ALTA',name+' · '+type);}
  save();rerender();toast('Caja guardada');}});};
A.regToggle=el=>{if(!can('config'))return toast('Sólo el administrador',1);const r=regOf(el.dataset.id);if(!r)return;
 if(r.active!==false){if(S.sessions.some(s=>!s.closedAt&&s.regId===r.id))return toast('Está abierta: cerrá la caja antes de desactivarla.',1);if((S.registers||[]).some(x=>x.parentId===r.id&&x.active!==false))return toast('Hay cajas que dependen de esta principal.',1);r.active=false;}else{r.active=true;}
 audit('CAJA_ESTADO',r.name+' '+(r.active?'activa':'inactiva'));save();rerender();};
A.brEdit=el=>{if(!can('config'))return toast('Sólo el administrador',1);const b=el&&el.dataset.id?brOf(el.dataset.id):null;
 modal(b?'Editar sucursal':'Nueva sucursal',`<label for="br-n">Nombre</label><input id="br-n" maxlength="40" value="${esc(b?b.name:'')}" autocomplete="off"><label for="br-c">Código (único)</label><input id="br-c" maxlength="12" value="${esc(b?b.code:'')}" autocomplete="off">`,
 {okText:'Guardar',onOk:w=>{const name=val('br-n').trim(),code=val('br-c').trim();if(!name||!code)return w._err('Completá nombre y código.'),false;
  if((S.branches||[]).some(x=>x.code.toLowerCase()===code.toLowerCase()&&(!b||x.id!==b.id)))return w._err('Ya hay una sucursal con ese código.'),false;
  if(b){Object.assign(b,{name,code});audit('SUCURSAL_EDITAR',name);}else{S.branches=S.branches||[];S.branches.push({id:uid(),name,code,active:true});audit('SUCURSAL_ALTA',name);}save();rerender();}});};
A.brToggle=el=>{if(!can('config'))return toast('Sólo el administrador',1);const b=brOf(el.dataset.id);if(!b)return;
 if(b.active!==false&&(S.registers||[]).some(r=>r.branchId===b.id&&r.active!==false))return toast('Tiene cajas activas: desactivalas primero.',1);b.active=b.active===false;audit('SUCURSAL_ESTADO',b.name);save();rerender();};
A.devReg=()=>{if(!can('config'))return;const id=val('dv-reg');if(id&&!regOf(id))return;if(id&&S.sessions.some(s=>!s.closedAt&&s.caja===S.tenant.caja&&s.regId&&s.regId!==id))return toast('Cerrá la caja abierta de este equipo antes de cambiarla.',1);S.tenant.regId=id;audit('CAJA_EQUIPO',regName(id));save();rerender();toast('Listo');};
/* --- traspaso de fondos entre cajas --- */
function openOf(regId){return S.sessions.find(s=>!s.closedAt&&s.regId===regId);}
/* --- consolidado de lectura --- */
/* V26.27 · el consolidado es DEL DÍA: un turno que cruza la medianoche (abierto ayer, cerrado hoy) sólo aporta lo que pasó ese día.
   Antes se sumaba el turno entero y aparecían como «ventas de hoy» las de ayer. */
function arqDay(sess,day){const inD=x=>x&&dkey(x.ts)===day;const keep={sales:S.sales,movs:S.movs,transfers:S.transfers,transferEvents:S.transferEvents};
 try{S.sales=S.sales.filter(inD);S.movs=S.movs.filter(inD);S.transfers=(S.transfers||[]).filter(inD);S.transferEvents=(S.transferEvents||[]).filter(inD);return arqueoCalc(sess,arqInputs(sess));}
 finally{Object.assign(S,keep);}}
function cashRows(day,brFilter){
 const inDay=s=>dkey(s.openedAt)<=day&&(!s.closedAt||dkey(s.closedAt)>=day);
 const regs=(S.registers||[]).filter(r=>!brFilter||r.branchId===brFilter);const rows=[];
 const calc=s=>{const full=arqueoCalc(s,arqInputs(s));const a=Object.assign({},arqDay(s,day),{expectedCash:full.expectedCash});const k=S.closures.find(c=>c.sessId===s.id);return{s,a,diff:k?k.data.diff:null};};
 regs.forEach(r=>{const ss=S.sessions.filter(s=>s.regId===r.id&&inDay(s)).map(calc);
  rows.push({r,ss,n:ss.length,sales:ss.reduce((x,c)=>x+c.a.total,0),cash:ss.reduce((x,c)=>x+c.a.cashSales,0),ing:ss.reduce((x,c)=>x+c.a.ing,0),egr:ss.reduce((x,c)=>x+c.a.egr,0),
   tin:ss.reduce((x,c)=>x+c.a.tin,0),tout:ss.reduce((x,c)=>x+c.a.tout,0),exp:ss.filter(c=>!c.s.closedAt).reduce((x,c)=>x+c.a.expectedCash,0),open:ss.some(c=>!c.s.closedAt)});});
 return rows;}
function cajasMainHTML(){
 const day=cxF.day||dkey(now());const brs=(S.branches||[]).filter(b=>b.active!==false);const f=brOn()?cxF.br:'';
 const rows=cashRows(day,f);const adm=can('config');const T=k=>rows.reduce((x,r)=>x+r[k],0);
 const legacy=S.sessions.filter(s=>!s.regId&&(dkey(s.openedAt)===day||!s.closedAt)).map(s=>arqueoCalc(s,arqInputs(s)));
 const rowHtml=r=>`<tr><td><b>${esc(r.r.name)}</b>${r.r.type==='main'?' <span class="tag warn">principal</span>':''}${r.r.active===false?' <span class="tag bad">inactiva</span>':''}</td>${brOn()?`<td>${esc((brOf(r.r.branchId)||{}).name||'—')}</td>`:''}<td>${r.open?'<span class="tag ok">abierta</span>':(r.n?'cerrada':'—')}</td><td class="r">${money(r.sales)}</td><td class="r">${money(r.ing)}</td><td class="r">${money(r.egr)}</td><td class="r">${money(r.tin)}</td><td class="r">${money(r.tout)}</td><td class="r">${r.open?money(r.exp):'—'}</td></tr>`;
 const tbl=`<div class="tw"><table id="cx-res"><thead><tr><th>Caja</th>${brOn()?'<th>Sucursal</th>':''}<th>Estado</th><th class="r">Ventas</th><th class="r">Ingresos</th><th class="r">Egresos</th><th class="r">Traspasos recibidos</th><th class="r">Traspasos enviados</th><th class="r">Efectivo esperado (abiertas)</th></tr></thead><tbody>${rows.map(rowHtml).join('')||`<tr><td colspan="${brOn()?9:8}" class="mut">No hay cajas definidas.</td></tr>`}</tbody>
  <tfoot><tr><th>TOTAL consolidado</th>${brOn()?'<th></th>':''}<th></th><th class="r">${money(T('sales'))}</th><th class="r">${money(T('ing'))}</th><th class="r">${money(T('egr'))}</th><th class="r">${money(T('tin'))}</th><th class="r">${money(T('tout'))}</th><th class="r">${money(T('exp'))}</th></tr></tfoot></table></div>`;
 const tr=(S.transfers||[]).slice().reverse();const regsAll=(S.registers||[]).slice();
 return`<p class="sm mut">Perfil: <b>${esc(CASH_PROFILES[cashProfile()])}</b>. Consolidado de <b>lectura</b>: no mueve efectivo ni toca cierres. Los traspasos entre cajas se muestran aparte y no se suman como ingreso ni egreso.</p>
 <div class="card"><div class="row"><h3 class="sp">Consolidado del día</h3><label class="sm" for="cx-day">Día</label><input type="date" id="cx-day" value="${day}" style="max-width:170px">${brOn()?`<label class="sm" for="cx-br">Sucursal</label><select id="cx-br" style="max-width:220px"><option value="">Todas</option>${brs.map(b=>`<option value="${b.id}" ${cxF.br===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select>`:''}</div>${tbl}
 ${legacy.length?`<p class="sm mut">Hay ${legacy.length} sesión(es) de antes del cambio de perfil, sin caja asignada: no están en esta tabla (siguen en «Cajas cerradas»).</p>`:''}
 <p class="sm mut">Ventas, ingresos, egresos y traspasos: <b>sólo lo del día elegido</b> (un turno que cruza la medianoche aporta a cada día lo suyo). Efectivo esperado: todo el turno abierto, desde la apertura. Fórmula: efectivo esperado = apertura + ventas en efectivo + ingresos − egresos − pagos de caja + traspasos recibidos − traspasos enviados. Zona horaria del comercio. Actualizado ${fmtDT(now())}.</p></div>
 <div class="card" style="margin-top:1rem"><div class="row"><h3 class="sp">Cajas</h3>${adm?'<button class="btn sm" data-act="regEdit" data-id="">+ Caja</button>':''}</div>
 <div class="tw"><table><thead><tr><th>Código</th><th>Nombre</th><th>Tipo</th>${brOn()?'<th>Sucursal</th>':''}<th>Depende de</th><th>Estado</th><th></th></tr></thead><tbody>${regsAll.map(r=>`<tr><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td>${r.type==='main'?'principal':'operativa'}</td>${brOn()?`<td>${esc((brOf(r.branchId)||{}).name||'—')}</td>`:''}<td>${esc(r.parentId?regName(r.parentId):'—')}</td><td>${r.active===false?'<span class="tag bad">inactiva</span>':'<span class="tag ok">activa</span>'}</td><td class="r">${adm?`<button class="btn sm" data-act="regEdit" data-id="${r.id}">Editar</button> <button class="btn sm" data-act="regToggle" data-id="${r.id}">${r.active===false?'Activar':'Desactivar'}</button>`:''}</td></tr>`).join('')||`<tr><td colspan="7" class="mut">Sin cajas.</td></tr>`}</tbody></table></div>
 ${adm?`<div class="row" style="margin-top:.7rem"><label for="dv-reg" class="sm">Este equipo opera la caja</label><select id="dv-reg" style="max-width:260px"><option value="">— Elegir al abrir —</option>${regsAll.filter(r=>r.active!==false).map(r=>`<option value="${r.id}" ${S.tenant.regId===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select><button class="btn sm" data-act="devReg">Guardar</button></div>`:''}</div>
 ${brOn()?`<div class="card" style="margin-top:1rem"><div class="row"><h3 class="sp">Sucursales</h3>${adm?'<button class="btn sm" data-act="brEdit" data-id="">+ Sucursal</button>':''}</div><div class="tw"><table><thead><tr><th>Código</th><th>Nombre</th><th>Estado</th><th></th></tr></thead><tbody>${(S.branches||[]).map(b=>`<tr><td>${esc(b.code)}</td><td>${esc(b.name)}</td><td>${b.active===false?'<span class="tag bad">inactiva</span>':'<span class="tag ok">activa</span>'}</td><td class="r">${adm?`<button class="btn sm" data-act="brEdit" data-id="${b.id}">Editar</button> <button class="btn sm" data-act="brToggle" data-id="${b.id}">${b.active===false?'Activar':'Desactivar'}</button>`:''}</td></tr>`).join('')||'<tr><td colspan="4" class="mut">Sin sucursales.</td></tr>'}</tbody></table></div></div>`:''}
 ${mainOn()?xfCfgCard():''}`;}
reg('cajasx','Cajas y sucursales','cash','close_cash',()=>{const tab=mainOn()&&cxF.tab==='tr'?'tr':'cajas';
 return`<div class="row"><h1 class="sp">Cajas y sucursales</h1>${mainOn()&&xfCan()?'<button class="btn gold" data-act="xfer">Traspasar fondos</button>':''}</div>${xferPendingHome()}
 ${mainOn()?`<div class="row noprint" role="tablist"><button class="btn sm ${tab==='cajas'?'gold':''}" role="tab" aria-selected="${tab==='cajas'}" data-act="cxTab" data-tab="cajas">Cajas y consolidado</button><button class="btn sm ${tab==='tr'?'gold':''}" role="tab" aria-selected="${tab==='tr'}" data-act="cxTab" data-tab="tr">Traspasos${(S.transfers||[]).length?' ('+(S.transfers||[]).length+')':''}</button></div>`:''}
 ${tab==='tr'?`<div id="xf-reg">${xfRegistryHTML()}</div>`:cajasMainHTML()}`;},
 ()=>{const d=$('#cx-day');d&&d.addEventListener('change',e=>{cxF.day=e.target.value;rerender();});const b=$('#cx-br');b&&b.addEventListener('change',e=>{cxF.br=e.target.value;rerender();});},'Operación');
const cxF={day:'',br:'',tab:'cajas'};
A.cxTab=el=>{cxF.tab=el.dataset.tab==='tr'?'tr':'cajas';rerender();};
/* aviso de fondos en tránsito para las cajas abiertas de este equipo (arriba de Cajas y sucursales) */
function xferPendingHome(){const s=openSess();return s?xferPendingCard(s):'';}
SCREENS.cajasx.show=cashOn;
