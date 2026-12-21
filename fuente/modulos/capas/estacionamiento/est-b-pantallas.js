/* ===== est-b · Capa ESTACIONAMIENTO · pantallas (V27.83) =====
   Mapa de la playa · Tickets y salidas · Mensuales · Cuentas de hoteles · Lavadero y taller · Tarifas. */
(function(){if(typeof isEstBuild!=='function'||!isEstBuild()||!window.EST||!window.VBR)return;
const X=window.EST,V=window.VBR,D=X.D;
const hoy=()=>dkey(now());
const pinSup=p=>(S.users||[]).some(u=>(u.role==='admin'||u.role==='supervisor')&&u.active!==false&&String(u.pin)===String(p||'').trim());
const tkCosto=(t,modo,hasta)=>{if(t.mens)return{tot:0,min:Math.ceil(((hasta||now())-t.in)/60000),det:['Mensual: sin cargo por hora']};return X.tarifa(t.tipo,(hasta||now())-t.in,modo||t.modo||'hora');};
const servTot=t=>(t.serv||[]).reduce((a,s)=>a+s.price,0);
const hotelN=id=>{const c=custById(id);return c?custFull(c):'—';};
const tkLbl=t=>'ticket #'+t.n+' · '+X.patFmt(t.pat);
/* ---------- impresión del ticket de ingreso con QR ---------- */
function imprimirTk(t){const k=X.cochDe(t.coch)||{};V.imprimir('Ticket '+t.n,`<h1>${esc(S.tenant.name)}</h1><p class="mut">${esc(S.tenant.address||'')}</p><p class="big">${esc(X.patFmt(t.pat))}</p>
 <table><tr><td>Ticket</td><td class="r">#${t.n}</td></tr><tr><td>Ingreso</td><td class="r">${esc(fmtDT(t.in))}</td></tr><tr><td>Cochera</td><td class="r">${esc(t.coch)} · ${esc(X.TIPOS[t.tipo])}</td></tr><tr><td>Modalidad</td><td class="r">${t.mens?'Mensual':t.hotel?'A cuenta de '+esc(hotelN(t.hotel)):{hora:'Por hora',dia:'Por día',noche:'Nocturna'}[t.modo]||'Por hora'}</td></tr></table>
 <div style="text-align:center;margin:10px 0">${typeof QR!=='undefined'?QR.svg('EST|'+t.n+'|'+X.patN(t.pat),4,2):''}</div><p class="mut">Sin ticket se cobra la tarifa de ticket perdido.</p>`);}
/* ---------- ingreso ---------- */
function ingreso(cochId){const k=X.cochDe(cochId);if(!k)return;if(k.man)return toast('Esa cochera está en mantenimiento.',1);if(X.tkDe(k.id))return toast('La cochera '+k.id+' ya está ocupada.',1);
 const hot=S.customers.filter(c=>c.estHotel&&c.status!=='baja');
 const w=modal('Registrar ingreso · cochera '+k.id,`<div class="grid g2"><div><label for="ei-p">Patente</label><input id="ei-p" maxlength="10" autocomplete="off" placeholder="AB 123 CD" style="text-transform:uppercase"></div>
 <div><label for="ei-t">Tipo de vehículo</label><select id="ei-t">${Object.entries(X.TIPOS).map(([t,n])=>`<option value="${t}" ${t===k.tipo?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
 <div class="grid g2"><div><label for="ei-m">Modalidad</label><select id="ei-m"><option value="hora">Por hora</option><option value="dia">Por día (24 h)</option><option value="noche">Nocturna</option></select></div>
 <div><label for="ei-h">A cuenta de (hotel o agencia con convenio)</label><select id="ei-h"><option value="">— Paga al salir —</option>${hot.map(c=>`<option value="${c.id}">${esc(custFull(c))}</option>`).join('')}</select></div></div>
 <div id="ei-info"></div><label for="ei-pin" id="ei-pinl" hidden>PIN del supervisor (mensual con la cuota vencida)</label><input id="ei-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" hidden>`,
 {okText:'Registrar ingreso',onOk:w=>{const pat=val('ei-p'),tipo=val('ei-t');if(!X.patOk(pat))return w._err('Revisá la patente (AB 123 CD o ABC 123).'),false;
  if(X.adentro().some(t=>X.patN(t.pat)===X.patN(pat)))return w._err('Esa patente ya está adentro.'),false;
  if(tipo==='bus'&&k.zona!=='E')return w._err('Los colectivos y combis van sólo en la zona E.'),false;if(tipo!=='bus'&&k.zona==='E'&&tipo!=='cam')return w._err('La zona E es para colectivos y combis.'),false;
  const m=X.mensDe(pat);if(k.fija&&(!m||m.id!==k.fija))return w._err('La cochera '+k.id+' es fija de un mensual: elegí otra.'),false;
  if(m&&X.morosoDe(m)){const p=val('ei-pin');if(!pinSup(p))return w._err('Mensual con la cuota vencida: hace falta el PIN del supervisor o cobrar la cuota.'),false;audit('EST_MOROSO_AUTORIZADO',X.patFmt(pat)+' · cuota vencida el '+V.dmy(m.hasta)+' · autorizó supervisor');}
  const E=D();const t={id:'tk'+(++E.n),n:E.n,pat:X.patFmt(pat),tipo,coch:k.id,in:now(),st:'adentro',serv:[],modo:val('ei-m'),hotel:val('ei-h')||'',mens:m?m.id:''};E.tk.push(t);
  audit('EST_INGRESO','#'+t.n+' · '+t.pat+' · cochera '+k.id+(t.mens?' · mensual':t.hotel?' · a cuenta de '+hotelN(t.hotel):''));save();imprimirTk(t);rerender();toast('Ingreso registrado: '+t.pat+' en '+k.id);}});
 const info=()=>{const m=X.mensDe(val('ei-p'));const b=w.querySelector('#ei-info');const mor=m&&X.morosoDe(m);
  b.innerHTML=m?`<div class="${mor?'warnbox':'okbox'}">Mensual: <b>${esc(custFull(custById(m.cust)))}</b>${m.coch?' · cochera fija '+esc(m.coch):''} · cuota ${mor?'<b>vencida</b> el '+V.dmy(m.hasta)+'. Pedí el PIN del supervisor o cobrá la cuota en «Mensuales».':'al día hasta el '+V.dmy(m.hasta)}</div>`:'';
  w.querySelector('#ei-pin').hidden=!mor;w.querySelector('#ei-pinl').hidden=!mor;if(m)w.querySelector('#ei-t').value=m.tipo;};
 w.querySelector('#ei-p').addEventListener('input',info);setTimeout(()=>{const p=w.querySelector('#ei-p');p&&p.focus();},50);}
/* ---------- salida ---------- */
function salida(t){const k=X.cochDe(t.coch)||{};const hot=t.hotel?custById(t.hotel):null;const serv=S.products.filter(p=>p.estLoc&&p.active);
 const draw=w=>{const modo=w.querySelector('#es-m')?w.querySelector('#es-m').value:t.modo;const r=tkCosto(t,modo);const conv=hot&&hot.estHotel?hot.estHotel.conv||0:0;const park=Math.round(r.tot*(100-conv)/100);
  w.querySelector('#es-det').innerHTML=`<table class="vbr-det"><tbody><tr><td>Tiempo</td><td class="r">${esc(X.durTxt(r.min))}</td></tr>${r.det.map(d=>`<tr><td colspan="2" class="sm mut">${esc(d)}</td></tr>`).join('')}
   <tr><td>Estacionamiento${conv?' (convenio −'+conv+' %)':''}</td><td class="r">${money(park)}</td></tr>${(t.serv||[]).map((s,i)=>`<tr><td>${esc((prod(s.pid)||{}).name||'')} <span class="sm mut">· ${esc(locN(prod(s.pid)))}</span> <button class="btn sm" data-x="${i}" aria-label="Quitar">✕</button></td><td class="r">${money(s.price)}</td></tr>`).join('')}
   <tr><td><b>Total</b></td><td class="r vbr-tot">${money(park+servTot(t))}</td></tr></tbody></table>`;w._park=park;w._modo=modo;};
 const w=modal(tkLbl(t)+' · cochera '+t.coch,`<p class="sm">${esc(X.TIPOS[t.tipo])} · ingresó ${esc(fmtDT(t.in))}${t.mens?' · <span class="tag ok">mensual</span>':''}${hot?' · <span class="tag">a cuenta de '+esc(custFull(hot))+'</span>':''}</p>
 ${t.mens?'':`<label for="es-m">Tarifa</label><select id="es-m"><option value="hora" ${t.modo==='hora'?'selected':''}>Por hora</option><option value="dia" ${t.modo==='dia'?'selected':''}>Por día (24 h)</option><option value="noche" ${t.modo==='noche'?'selected':''}>Nocturna</option><option value="perdido">Ticket perdido</option></select>`}
 <div id="es-det"></div><div class="row" style="margin:.4rem 0"><select id="es-sv" aria-label="Servicio del lavadero o el taller"><option value="">+ Lavadero o taller…</option>${serv.map(p=>`<option value="${p.id}">${esc(p.name)} · ${money(p.price)}</option>`).join('')}</select></div>
 <div class="row" style="margin-top:.6rem">${t.mens?'<button class="btn gold" data-a="mens">Registrar salida (mensual)</button>':''}${hot?'<button class="btn gold" data-a="cuenta">Registrar salida a cuenta</button>':''}${!t.mens?`<button class="btn ${hot?'':'gold'}" data-a="cobrar">Cobrar salida en Vender</button>`:''}${(t.mens||hot)&&servTot(t)?'<button class="btn" data-a="cobrar">Cobrar servicios en Vender</button>':''}<button class="btn" data-a="tk">Reimprimir ticket</button><button class="btn red" data-a="anular">Anular</button></div>`,{ok:false,cancelText:'Cerrar',wide:true});
 draw(w);
 w.addEventListener('change',e=>{if(e.target.id==='es-m')draw(w);if(e.target.id==='es-sv'&&e.target.value){const p=prod(e.target.value);t.serv.push({pid:p.id,price:p.price});audit('EST_SERVICIO',tkLbl(t)+' · '+p.name);save();e.target.value='';draw(w);}});
 w.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(x){t.serv.splice(+x.dataset.x,1);save();draw(w);return;}const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='tk')return imprimirTk(t);
  if(a==='anular'){const p=prompt('PIN del supervisor para anular el ticket');if(!pinSup(p))return toast('PIN incorrecto: no se anuló.',1);t.st='anulado';t.out=now();audit('EST_ANULADO',tkLbl(t));save();w.remove();rerender();return toast('Ticket anulado');}
  if(a==='mens'&&!servTot(t)){t.st='cobrado';t.out=now();t.total=0;audit('EST_SALIDA_MENSUAL',tkLbl(t));save();w.remove();rerender();return toast('Salida registrada (mensual).');}
  if(a==='cuenta'){const r=tkCosto(t,w._modo);const conv=hot.estHotel.conv||0;const park=Math.round(r.tot*(100-conv)/100);if(!(park>0))return toast('No hay importe para cargar a la cuenta.',1);
   const lines=[{pid:w._modo==='dia'?'es-p-dia':w._modo==='noche'?'es-p-noche':'es-p-hora',qty:1,price:park,name:'Estacionamiento '+X.patFmt(t.pat)+' · '+X.durTxt(r.min)}];
   const rr=V.aCuenta(lines,hot.id,tkLbl(t));if(rr.err)return toast(rr.err,1);t.st='cuenta';t.out=now();t.total=park;t.sale=rr.sale.id;t.fact=false;audit('EST_SALIDA_CUENTA',tkLbl(t)+' · '+custFull(hot)+' · '+money(park));save();
   if(servTot(t)){w.remove();return cobrarServ(t);}w.remove();rerender();return toast('Salida a cuenta de '+custFull(hot)+': '+money(park));}
  if(a==='cobrar'){const lines=[];if(t.st==='adentro'&&!t.mens&&!hot){const r=tkCosto(t,w._modo);if(r.tot>0)lines.push({pid:w._modo==='dia'?'es-p-dia':w._modo==='noche'?'es-p-noche':'es-p-hora',qty:1,price:r.tot,name:'Estacionamiento '+X.patFmt(t.pat)+' · '+X.durTxt(r.min)+(w._modo==='perdido'?' · ticket perdido':'')});t._modoCobro=w._modo;t._costo=r.tot;}
   (t.serv||[]).forEach(s=>lines.push({pid:s.pid,qty:1,price:s.price}));
   if(!lines.length){t.st='cobrado';t.out=now();t.total=0;audit('EST_SALIDA_SIN_CARGO',tkLbl(t)+' · dentro de la tolerancia');save();w.remove();rerender();return toast('Salida sin cargo (tolerancia).');}
   V.aVender(lines,{tipo:'est',id:t.id,label:tkLbl(t)});}});}
function cobrarServ(t){const lines=(t.serv||[]).map(s=>({pid:s.pid,qty:1,price:s.price}));if(lines.length)V.aVender(lines,{tipo:'est',id:t.id,label:'servicios del '+tkLbl(t)});}
/* todo servicio del lavadero o el taller cobrado en la caja (con ticket o directo en Vender) queda por cuenta y orden del locatario */
if(typeof commitSale==='function'){const _cs=commitSale;commitSale=function(){const r=_cs.apply(this,arguments);try{if(r&&r.sale&&r.sale.status!=='void')(r.sale.items||[]).forEach(it=>{const p=prod(it.pid);if(p&&p.estLoc)D().cxo.push({id:uid(),loc:p.estLoc,tk:r.sale.vbr&&r.sale.vbr.tipo==='est'?r.sale.vbr.id:'',pid:p.id,imp:typeof lineTotal==='function'?lineTotal(it):Math.round(it.qty*it.price),ts:now(),rendido:false,sale:r.sale.id});});}catch(e){}return r;};}
const locN=p=>{const l=p&&D().loc.find(x=>x.id===p.estLoc);return l?l.nombre:'la playa';};
V.alCobrar('est',(src,sale)=>{const t=D().tk.find(x=>x.id===src.id);if(!t)return;if(t.st==='adentro'){t.st='cobrado';t.out=now();t.modo=t._modoCobro||t.modo;}t.total=(t.total||0)+sale.total;t.sale=sale.id;
 (t.serv||[]).forEach(s=>{s.cxo=1;});
 audit('EST_SALIDA_COBRADA',tkLbl(t)+' · '+money(sale.total));});
/* ---------- Mapa de la playa ---------- */
reg('estmapa','Mapa de la playa','parking','sell',()=>{const E=D();const ad=X.adentro();const ocup=E.coch.filter(c=>X.tkDe(c.id)).length,libres=E.coch.filter(c=>!c.man&&!X.tkDe(c.id)).length;
 const hoyTk=E.tk.filter(t=>t.out&&dkey(t.out)===hoy()&&t.st!=='anulado');const rec=hoyTk.reduce((a,t)=>a+(t.total||0),0);
 const tile=c=>{const t=X.tkDe(c.id);const cls=c.man?'man':t?(t.hotel?'cta':t.mens?'mens':'ocu'):c.fija?'res':'libre';
  return `<button type="button" class="vbr-tile ${cls}" data-act="estCoch" data-id="${c.id}" aria-label="Cochera ${c.id}"><b>${c.id}</b><small>${t?esc(X.patFmt(t.pat)):c.man?'mantenimiento':c.fija?'fija mensual':'libre'}</small>${t?`<small>${esc(X.durTxt(Math.ceil((now()-t.in)/60000)))}</small>`:''}</button>`;};
 return `<div class="row"><h1 class="sp">Mapa de la playa</h1><button class="btn gold" data-act="estRapido">+ Ingreso rápido</button></div>
 <div class="grid g4"><div class="card kpi"><b>${ocup} / ${E.coch.length}</b><span>Cocheras ocupadas</span></div><div class="card kpi"><b>${libres}</b><span>Libres</span></div><div class="card kpi"><b>${ad.filter(t=>t.hotel).length}</b><span>Vehículos a cuenta de hoteles</span></div><div class="card kpi"><b>${money(rec)}</b><span>Salidas de hoy (${hoyTk.length})</span></div></div>
 <div class="card" style="margin-top:1rem"><div class="vbr-ley"><span><i style="background:#16a34a"></i>Libre</span><span><i style="background:var(--vbr-acc)"></i>Ocupada</span><span><i style="background:#7c3aed"></i>Hotel (a cuenta)</span><span><i style="background:#0891b2"></i>Mensual</span><span><i style="background:#d97706"></i>Fija de mensual</span><span><i style="background:#94a3b8"></i>Mantenimiento</span></div>
 ${X.ZONAS.map(([z,zn])=>`<h3 class="vbr-zona">${esc(zn)}</h3><div class="vbr-map">${E.coch.filter(c=>c.zona===z).map(tile).join('')}</div>`).join('')}</div>`;});
A.estCoch=el=>{const t=X.tkDe(el.dataset.id);if(t)salida(t);else ingreso(el.dataset.id);};
A.estRapido=()=>{const k=D().coch.find(c=>c.tipo==='auto'&&!c.man&&!c.fija&&!X.tkDe(c.id));if(!k)return toast('No hay cocheras libres para autos.',1);ingreso(k.id);};
A.estTk=el=>{const t=D().tk.find(x=>x.id===el.dataset.id);if(!t)return;if(t.st==='adentro')salida(t);else imprimirTk(t);};
/* ---------- Tickets y salidas ---------- */
let tkQ='';
reg('esttick','Tickets y salidas','file','sell',()=>{const q=X.patN(tkQ);const L=D().tk.filter(t=>!q||X.patN(t.pat).includes(q)).slice().sort((a,b)=>(b.out||b.in)-(a.out||a.in)).slice(0,400);
 const ST={adentro:['adentro','ok'],cobrado:['cobrado',''],cuenta:['a cuenta','warn'],anulado:['anulado','bad']};
 return `<div class="row"><h1 class="sp">Tickets y salidas</h1></div><div class="card"><input id="est-q" placeholder="Buscar por patente…" value="${esc(tkQ)}" style="max-width:320px">
 <div class="tw"><table><thead><tr><th>N.º</th><th>Patente</th><th>Tipo</th><th>Cochera</th><th>Ingreso</th><th>Salida</th><th>Estado</th><th class="r">Total</th><th></th></tr></thead><tbody>${L.map(t=>`<tr><td>${t.n}</td><td><b>${esc(X.patFmt(t.pat))}</b>${t.mens?' <span class="tag ok">mensual</span>':''}${t.hotel?' <span class="tag">'+esc(hotelN(t.hotel))+'</span>':''}</td><td>${esc(X.TIPOS[t.tipo])}</td><td>${esc(t.coch)}</td><td class="sm">${esc(fmtDT(t.in))}</td><td class="sm">${t.out?esc(fmtDT(t.out)):'—'}</td><td><span class="tag ${(ST[t.st]||['',''])[1]}">${(ST[t.st]||[t.st])[0]}</span></td><td class="r">${t.total!=null?money(t.total):'—'}</td><td class="r"><button class="btn sm" data-act="estTk" data-id="${t.id}">${t.st==='adentro'?'Salida':'Ticket'}</button></td></tr>`).join('')||'<tr><td colspan="9" class="mut">Sin tickets.</td></tr>'}</tbody></table></div></div>`;},
 ()=>{const i=$('#est-q');if(i)i.addEventListener('input',e=>{tkQ=e.target.value;const p=e.target.selectionStart;rerender();const n=$('#est-q');n.focus();n.setSelectionRange(p,p);});});
/* ---------- Mensuales ---------- */
reg('estmens','Mensuales','users','customers',()=>{const L=D().mens.filter(m=>m.activo!==false);const mor=L.filter(X.morosoDe);
 return `<div class="row"><h1 class="sp">Mensuales</h1><button class="btn gold" data-act="estMensNuevo">+ Mensual</button></div>
 <div class="grid g3"><div class="card kpi"><b>${L.length}</b><span>Mensuales activos</span></div><div class="card kpi"><b>${mor.length}</b><span>Con la cuota vencida</span></div><div class="card kpi"><b>${money(L.reduce((a,m)=>a+m.cuota,0))}</b><span>Cuotas del mes</span></div></div>
 <div class="card" style="margin-top:1rem"><div class="tw"><table><thead><tr><th>Cliente</th><th>WhatsApp</th><th>Patente</th><th>Cochera fija</th><th class="r">Cuota</th><th>Pagado hasta</th><th>Estado</th><th></th></tr></thead><tbody>${L.map(m=>{const c=custById(m.cust)||{};const mo=X.morosoDe(m);
  return `<tr><td><b>${esc(custFull(c))}</b></td><td>${esc(c.wa||'')}</td><td>${esc(X.patFmt(m.pat))}</td><td>${esc(m.coch||'—')}</td><td class="r">${money(m.cuota)}</td><td>${esc(V.dmy(m.hasta))}</td><td>${mo?'<span class="tag bad">vencida</span>':'<span class="tag ok">al día</span>'}</td><td class="r"><button class="btn sm${mo?' gold':''}" data-act="estCuota" data-id="${m.id}">Cobrar cuota</button></td></tr>`;}).join('')}</tbody></table></div>
 <p class="sm mut">Los mensuales no pagan por hora. Con la cuota vencida, el ingreso sólo se autoriza con el PIN del supervisor (queda en auditoría).</p></div>`;});
A.estCuota=el=>{const m=D().mens.find(x=>x.id===el.dataset.id);if(!m)return;V.aVender([{pid:'es-p-mens',qty:1,price:m.cuota,name:'Cuota mensual · '+X.patFmt(m.pat)+(m.coch?' · cochera '+m.coch:'')}],{tipo:'estmens',id:m.id,label:'la cuota de '+X.patFmt(m.pat)},m.cust);};
V.alCobrar('estmens',(src)=>{const m=D().mens.find(x=>x.id===src.id);if(!m)return;const base=m.hasta<hoy()?hoy():m.hasta;const d=new Date(base+'T12:00:00');d.setMonth(d.getMonth()+1);m.hasta=d.toISOString().slice(0,10);audit('EST_CUOTA',X.patFmt(m.pat)+' · pagado hasta '+V.dmy(m.hasta));});
A.estMensNuevo=()=>{const libres=D().coch.filter(c=>!c.fija&&!c.man&&c.zona!=='E');
 modal('Nuevo mensual',`<div class="grid g2"><div><label for="em-n">Nombre y apellido</label><input id="em-n" maxlength="40"></div><div><label for="em-w">WhatsApp</label><input id="em-w" inputmode="tel"></div></div>
 <div class="grid g3"><div><label for="em-p">Patente</label><input id="em-p" maxlength="10" style="text-transform:uppercase"></div><div><label for="em-t">Tipo</label><select id="em-t">${Object.entries(X.TIPOS).filter(([t])=>t!=='bus').map(([t,n])=>`<option value="${t}">${esc(n)}</option>`).join('')}</select></div>
 <div><label for="em-c">Cochera fija (opcional)</label><select id="em-c"><option value="">— Sin cochera fija —</option>${libres.map(c=>`<option>${c.id}</option>`).join('')}</select></div></div>`,
 {okText:'Guardar',onOk:w=>{const nm=val('em-n').trim().split(' ');if(nm[0].length<2)return w._err('Escribí el nombre.'),false;if(!normWA(val('em-w')))return w._err('WhatsApp inválido.'),false;if(!X.patOk(val('em-p')))return w._err('Revisá la patente.'),false;
  if(X.mensDe(val('em-p')))return w._err('Esa patente ya es de un mensual.'),false;
  const c=S.customers.find(x=>normWA(x.wa)===normWA(val('em-w')))||custCreate({name:nm[0],last:nm.slice(1).join(' '),wa:val('em-w'),club:false,comm:false},'mostrador');
  const coch=val('em-c');const m={id:'ms'+uid(),cust:c.id,pat:X.patFmt(val('em-p')),tipo:val('em-t'),coch,cuota:coch?9500000:7500000,hasta:addDays(hoy(),-1),activo:true};D().mens.push(m);if(coch)X.cochDe(coch).fija=m.id;
  audit('EST_MENSUAL_ALTA',m.pat+(coch?' · cochera '+coch:''));save();rerender();toast('Mensual cargado: cobrale la primera cuota.');}});};
/* ---------- Cuentas de hoteles ---------- */
reg('esthot','Cuentas de hoteles','hotel','customers',()=>{const H=S.customers.filter(c=>c.estHotel&&c.status!=='baja');
 return `<div class="row"><h1 class="sp">Cuentas de hoteles</h1></div><p class="sm mut">Los autos de huéspedes y los colectivos de excursiones salen a cuenta: no pasan por la caja y se cargan a la cuenta corriente del hotel con su convenio. A fin de período se emite una factura con todas las salidas pendientes (no se refactura).</p>
 ${H.map(c=>{const pend=D().tk.filter(t=>t.hotel===c.id&&t.st==='cuenta'&&!t.fact);const ad=X.adentro().filter(t=>t.hotel===c.id);const F=D().fact.filter(f=>f.hotel===c.id);
  return `<div class="card" style="margin-top:1rem"><div class="row"><h3 class="sp" style="margin:0">${esc(custFull(c))}</h3><span class="tag">convenio −${c.estHotel.conv||0} %</span><span>Saldo en cuenta: <b>${money(debtOf(c.id))}</b> de ${money(c.limit||0)}</span></div>
  <p class="sm">${ad.length} vehículo(s) adentro · ${pend.length} salida(s) sin facturar por ${money(pend.reduce((a,t)=>a+(t.total||0),0))}</p>
  ${pend.length?`<div class="tw"><table><thead><tr><th>Ticket</th><th>Patente</th><th>Salida</th><th class="r">Importe</th></tr></thead><tbody>${pend.map(t=>`<tr><td>#${t.n}</td><td>${esc(X.patFmt(t.pat))}</td><td>${esc(fmtDT(t.out))}</td><td class="r">${money(t.total)}</td></tr>`).join('')}</tbody></table></div>`:''}
  <div class="row"><button class="btn gold" data-act="estFact" data-id="${c.id}" ${pend.length?'':'disabled'}>Facturar período</button><button class="btn" data-act="cuPay" data-id="${c.id}" ${debtOf(c.id)>0?'':'disabled'}>Registrar cobro</button><button class="btn" data-act="cuEdit" data-id="${c.id}">Ficha y cuenta</button></div>
  ${F.length?`<p class="sm mut">Facturas emitidas: ${F.map(f=>esc(f.n)+' ('+money(f.total)+')').join(' · ')}</p>`:''}</div>`;}).join('')||'<div class="card"><p class="mut">Sin hoteles con convenio. Cargalos en Clientes.</p></div>'}`;});
A.estFact=el=>{const c=custById(el.dataset.id);const pend=D().tk.filter(t=>t.hotel===c.id&&t.st==='cuenta'&&!t.fact);if(!pend.length)return;const tot=pend.reduce((a,t)=>a+(t.total||0),0);
 confirmBox('Facturar período',`Se emite una factura A (simulada) a ${custFull(c)} con ${pend.length} salida(s) por ${money(tot)}. Esas salidas no se vuelven a facturar.`,()=>{const E=D();const n='A 0003-'+String(122+E.fact.length).padStart(8,'0');
  const f={id:uid(),n,hotel:c.id,ts:now(),desde:dkey(Math.min(...pend.map(t=>t.out))),hasta:hoy(),tks:pend.map(t=>t.id),total:tot};E.fact.push(f);pend.forEach(t=>{t.fact=f.id;});audit('EST_FACTURA_HOTEL',n+' · '+custFull(c)+' · '+money(tot));save();rerender();
  V.imprimir('Factura '+n,`<h1>Factura ${esc(n)} (simulada)</h1><p>${esc(S.tenant.legal||S.tenant.name)} → <b>${esc(custFull(c))}</b> · CUIT ${esc(c.taxid||'')}</p><p class="mut">Período ${V.dmy(f.desde)} al ${V.dmy(f.hasta)}</p><table>${pend.map(t=>`<tr><td>#${t.n} · ${esc(X.patFmt(t.pat))} · ${esc(fmtDT(t.out))}</td><td class="r">${money(t.total)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="r"><b>${money(tot)}</b></td></tr></table>`);toast('Factura '+n+' emitida');});};
/* ---------- Lavadero y taller (subalquileres) ---------- */
reg('estloc','Lavadero y taller','gota','cash_mov',()=>{const E=D();const per=hoy().slice(0,7);
 return `<div class="row"><h1 class="sp">Lavadero y taller</h1></div><p class="sm mut">Los servicios del lavadero y el taller se cobran en la caja de la playa <b>por cuenta y orden del locatario</b> (no son ingreso de la playa). En la rendición se compensan contra el canon + expensas del mes, menos la comisión.</p>
 ${E.loc.map(l=>{const P=E.cxo.filter(x=>x.loc===l.id&&!x.rendido);const cob=P.reduce((a,x)=>a+x.imp,0);const canonYa=E.rend.some(r=>r.loc===l.id&&r.per===per&&r.canon>0);const canon=canonYa?0:l.canon+l.expensas;const com=Math.round(cob*l.com/100);const neto=cob-com-canon;
  return `<div class="card" style="margin-top:1rem"><div class="row"><h3 class="sp" style="margin:0">${esc(l.nombre)}</h3><span class="tag">comisión ${l.com} %</span></div>
  <table class="vbr-det"><tbody><tr><td>Cobrado por su cuenta, sin rendir (${P.length})</td><td class="r">${money(cob)}</td></tr><tr><td>Comisión de la playa</td><td class="r">− ${money(com)}</td></tr><tr><td>Canon + expensas de ${per}${canonYa?' (ya descontado)':''}</td><td class="r">− ${money(canon)}</td></tr><tr><td><b>${neto>=0?'A pagar al locatario':'El locatario debe'}</b></td><td class="r vbr-tot">${money(Math.abs(neto))}</td></tr></tbody></table>
  <div class="row"><button class="btn gold" data-act="estRendir" data-id="${l.id}" ${P.length||!canonYa?'':'disabled'}>Rendir cobranzas</button></div>
  ${E.rend.filter(r=>r.loc===l.id).slice(-3).map(r=>`<p class="sm mut">${esc(fmtDT(r.ts))} · cobrado ${money(r.cob)} · comisión ${money(r.com)} · canon ${money(r.canon)} · ${r.neto>=0?'pagado':'a cobrar'} ${money(Math.abs(r.neto))}</p>`).join('')}</div>`;}).join('')}`;});
A.estRendir=el=>{const E=D();const l=E.loc.find(x=>x.id===el.dataset.id);const per=hoy().slice(0,7);const P=E.cxo.filter(x=>x.loc===l.id&&!x.rendido);const cob=P.reduce((a,x)=>a+x.imp,0);
 const canonYa=E.rend.some(r=>r.loc===l.id&&r.per===per&&r.canon>0);const canon=canonYa?0:l.canon+l.expensas;const com=Math.round(cob*l.com/100);const neto=cob-com-canon;
 confirmBox('Rendir cobranzas · '+l.nombre,`Cobrado ${money(cob)} − comisión ${money(com)} − canon y expensas ${money(canon)} = ${neto>=0?'se le pagan '+money(neto)+' (sale de la caja)':'debe '+money(-neto)+' (queda a cobrar)'}.`,()=>{
  if(neto>0){const rb=(S.rubros.find(r=>r.id==='es-lav')||{}).id;const er=addMov('egreso',rb,'Rendición '+l.nombre+' '+per,neto);if(er)return toast(er,1);}
  P.forEach(x=>{x.rendido=now();});E.rend.push({id:uid(),loc:l.id,per,ts:now(),cob,com,canon,neto,items:P.map(x=>x.id)});audit('EST_RENDICION',l.nombre+' · '+per+' · neto '+money(neto));save();rerender();toast('Rendición registrada');});};
/* ---------- Tarifas ---------- */
reg('esttar','Tarifas','gear','config',()=>{const T=D().cfg.tar;const row=(k,t)=>`<tr><td>${esc(t)}</td>${Object.keys(X.TIPOS).map(tp=>`<td>${numIn('et-'+k+'-'+tp,T[k][tp],'0')}</td>`).join('')}</tr>`;
 return `<div class="row"><h1 class="sp">Tarifas</h1></div><div class="card"><p class="sm mut">Una única función calcula todo: primera hora + fracciones de 30 minutos, con tolerancia y tope diario. También por día (24 h), nocturna y ticket perdido.</p>
 <div class="tw"><table data-vbt-off><thead><tr><th>Concepto ($)</th>${Object.values(X.TIPOS).map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${row('hora','Primera hora')}${row('frac','Cada 30 min adicionales')}${row('tope','Tope diario')}${row('dia','Por día (24 h)')}${row('noche','Nocturna')}</tbody></table></div>
 <div class="grid g2"><div><label for="et-tol">Tolerancia (minutos sin cargo)</label><input id="et-tol" inputmode="numeric" value="${T.tol}"></div><div><label for="et-per">Ticket perdido (recargo $)</label>${numIn('et-per',T.perdido,'0')}</div></div>
 <div class="row" style="margin-top:.6rem"><button class="btn gold" data-act="estTarGuardar">Guardar tarifas</button></div></div>
 <div class="card" style="margin-top:1rem"><h3>Simulador</h3><div class="grid g3"><div><label for="ts-t">Vehículo</label><select id="ts-t">${Object.entries(X.TIPOS).map(([t,n])=>`<option value="${t}">${esc(n)}</option>`).join('')}</select></div><div><label for="ts-m">Minutos</label><input id="ts-m" inputmode="numeric" value="135"></div><div><label for="ts-o">Tarifa</label><select id="ts-o"><option value="hora">Por hora</option><option value="dia">Por día</option><option value="noche">Nocturna</option><option value="perdido">Ticket perdido</option></select></div></div><div id="ts-r" style="margin-top:.5rem"></div></div>`;},
 ()=>{const f=()=>{const b=$('#ts-r');if(!b)return;const r=X.tarifa(val('ts-t'),(+val('ts-m')||0)*60000,val('ts-o'));b.innerHTML=`<p class="vbr-tot">${money(r.tot)}</p><p class="sm mut">${r.det.map(esc).join(' · ')}</p>`;};f();['ts-t','ts-m','ts-o'].forEach(id=>{const e=$('#'+id);e&&e.addEventListener('input',f);e&&e.addEventListener('change',f);});});
A.estTarGuardar=()=>{const T=D().cfg.tar;const N=JSON.parse(JSON.stringify(T));for(const k of ['hora','frac','tope','dia','noche'])for(const tp of Object.keys(X.TIPOS)){const v=cents(val('et-'+k+'-'+tp));if(isNaN(v)||v<0)return toast('Revisá los importes.',1);N[k][tp]=v;}
 const tol=parseInt(val('et-tol'),10);if(!(tol>=0&&tol<=60))return toast('La tolerancia va de 0 a 60 minutos.',1);N.tol=tol;const p=cents(val('et-per'));if(isNaN(p)||p<0)return toast('Revisá el recargo de ticket perdido.',1);N.perdido=p;
 D().cfg.tar=N;audit('EST_TARIFAS','tarifas actualizadas');save();rerender();toast('Tarifas guardadas');};
})();
