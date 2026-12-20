/* ===== srv-b · Capa SERVICIOS · ÓRDENES DE TRABAJO (V27.82) =====
   Recepción (cliente + vehículo/equipo, falla, checklist de estado previo o accesorios, fotos, clave o patrón, términos y comprobante con N.º de orden)
   → diagnóstico → presupuesto con repuestos y mano de obra → aprobación del cliente (WhatsApp, en el local o desde el seguimiento web)
   → en reparación → control de calidad / prueba → listo (aviso por WhatsApp) → entrega con cobro en Vender (stock, caja, Club)
   y garantías que se crean solas. El técnico trabaja sin ver precios. Impresiones: recepción, orden, presupuesto, constancia de entrega
   y etiqueta de próximo service (taller). */
(function(){if(typeof isSrvBuild!=='function'||!isSrvBuild())return;
const X=window.SRV,T=X.T,W=X.W;
const D=()=>{if(!S.srv)S.srv={seq:{ot:1000,turno:0},bienes:[],ot:[],turnos:[],gar:[],web:[],lub:[],avisos:[]};return S.srv;};
const bien=id=>D().bienes.find(b=>b.id===id);
const cli=id=>(S.customers||[]).find(c=>c.id===id);
const cN=c=>c?custFull(c).replace(' (ejemplo)',''):'—';
const bT=b=>!b?'—':T?`${b.pat} · ${b.marca} ${b.modelo} ${b.anio||''}`.trim():`${b.tipo} ${b.marca} ${b.modelo}`;
const tecN=id=>{const e=(S.employees||[]).find(x=>x.id===id);return e?e.name.replace(' (ejemplo)',''):'Sin asignar';};
const tecs=()=>(S.employees||[]).filter(e=>e.active&&/^tec/.test(e.id));
const otOf=id=>D().ot.find(o=>o.id===id||String(o.n)===String(id));
const itP=it=>{const p=prod(it.pid);return it.price!=null?it.price:(p?p.price:0);};
const otTot=o=>(o.items||[]).reduce((a,it)=>a+Math.round(itP(it)*it.qty),0);
const canP=()=>!!user&&can('srv_precios');
const dmy=ts=>{const d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();};
const waTo=(tel,msg)=>{let d=String(tel||'').replace(/\D/g,'');if(!d)return'';if(d.length===10)d='549'+d;return 'https://wa.me/'+d+'?text='+encodeURIComponent(msg);};
const tag=st=>{const e=X.estOf(st);return `<span class="tag srv-st" style="background:${e[2]}1f;color:${e[2]};border:1px solid ${e[2]}55">${esc(e[1])}</span>`;};
const ACT=['recibido','diag','presu','aprob','proceso','control','listo'];
function setEst(o,st,by){if(o.st===st)return;o.st=st;o.log=(o.log||[]).concat([{s:st,t:now(),by:by||(user?user.name:'Sistema')}]);audit('OT_ESTADO','#'+o.n+' → '+X.estOf(st)[1]);}
window.srvSetEst=setEst;
/* mensajes por WhatsApp, listos para mandar (los envía una persona) */
function msg(o,k){const c=cli(o.cust),b=bien(o.bien),neg=S.tenant.name,n=c?c.name:'';const url=((window.RAVE_BUILD&&RAVE_BUILD.publicUrl)||location.href.split('#')[0])+'#orden='+o.n;
 return ({recibido:`Hola ${n}! Recibimos tu ${W.bien} (${bT(b)}) con la orden N.º ${o.n}. Podés seguir el estado acá: ${url} (con los últimos 4 números de tu WhatsApp). ${neg}`,
  presu:`Hola ${n}! Ya tenemos el presupuesto de la orden N.º ${o.n} (${bT(b)}): ${money(otTot(o))}.\n${(o.items||[]).map(it=>'• '+(prod(it.pid)||{}).name+(it.qty!==1?' × '+it.qty:'')).join('\n')}\nRespondé «APRUEBO» o aprobalo desde ${url}. ${neg}`,
  listo:`Hola ${n}! Tu ${W.bien} (${bT(b)}) de la orden N.º ${o.n} ya está listo para retirar. Total: ${money(otTot(o))}. Te esperamos. ${neg}`,
  demora:`Hola ${n}! Te escribimos por la orden N.º ${o.n}: estamos esperando un repuesto y la entrega se demora unos días. Te avisamos apenas esté. Disculpá la demora. ${neg}`})[k];}
A.srvWa=el=>{const o=otOf(el.dataset.id);if(!o)return;const c=cli(o.cust);if(!c||!c.wa)return toast('El cliente no tiene WhatsApp cargado.',1);const k=el.dataset.k;
 if(k==='presu'&&['recibido','diag'].includes(o.st))setEst(o,'presu');D().avisos.push({ot:o.id,k,ts:now()});audit('OT_WHATSAPP','#'+o.n+' · '+k);save();openExternal(waTo(c.wa,msg(o,k)));rerender();};

/* ---------- pantalla: órdenes de trabajo ---------- */
let F='act',Q='';
reg('srvot','Órdenes de trabajo','llave','srv_ot',()=>{const L=D().ot;const q=Q.toLowerCase();
 const cnt=k=>L.filter(o=>o.st===k).length;
 const fil=L.filter(o=>F==='act'?ACT.includes(o.st):F==='todas'?true:o.st===F).filter(o=>{if(!q)return true;const b=bien(o.bien),c=cli(o.cust);return (String(o.n)+' '+bT(b)+' '+cN(c)+' '+(b&&b.serie||'')+' '+o.falla).toLowerCase().includes(q);})
  .sort((a,b)=>b.ts-a.ts);
 const chips=[['act','Abiertas',L.filter(o=>ACT.includes(o.st)).length]].concat(X.EST.map(e=>[e[0],e[1],cnt(e[0])])).concat([['todas','Todas',L.length]]);
 const listos=L.filter(o=>o.st==='listo').length,presu=L.filter(o=>o.st==='presu').length,hoy=L.filter(o=>o.st==='entregado'&&dkey(o.entregado)===dkey(now())).length;
 return `<div class="row" style="flex-wrap:wrap;gap:.5rem;align-items:center"><h1 class="sp">Órdenes de trabajo</h1><input id="srv-q" type="search" placeholder="Buscar N.º, ${esc(W.id)}, cliente o falla" value="${esc(Q)}" style="max-width:300px" aria-label="Buscar orden"><button class="btn gold" data-act="srvNueva">+ Nueva orden</button></div>
 <div class="grid g4 srv-kpi" style="margin:.6rem 0"><div class="card kpi"><span>Abiertas</span><b>${L.filter(o=>ACT.includes(o.st)).length}</b><span>en el ${esc(W.loc)}</span></div><div class="card kpi"><span>Presupuestos sin respuesta</span><b>${presu}</b><span>esperan al cliente</span></div><div class="card kpi"><span>Listos para retirar</span><b>${listos}</b><span>avisá por WhatsApp</span></div><div class="card kpi"><span>Entregados hoy</span><b>${hoy}</b><span>con cobro y garantía</span></div></div>
 <div class="srv-chips" role="tablist">${chips.map(([k,l,n])=>`<button type="button" class="btn sm ${F===k?'gold':''}" data-act="srvF" data-f="${k}">${esc(l)} <b>${n}</b></button>`).join('')}</div>
 <div class="tw"><table><thead><tr><th>N.º</th><th>Fecha</th><th>Cliente</th><th>${esc(W.Bien)}</th><th>Trabajo</th><th>${esc(W.Tec)}</th><th>Estado</th>${canP()?'<th class="r">Total</th>':''}<th></th></tr></thead><tbody>
 ${fil.map(o=>{const c=cli(o.cust),b=bien(o.bien);return `<tr><td><b>#${o.n}</b></td><td>${dmy(o.ts)}</td><td>${esc(cN(c))}</td><td>${esc(bT(b))}</td><td class="sm">${esc(o.falla)}${o.area?'<div class="mut">'+esc(X.AREA_T[o.area]||'')+'</div>':''}</td><td class="sm">${esc(tecN(o.tec))}</td><td>${tag(o.st)}</td>${canP()?`<td class="r">${o.items.length?money(otTot(o)):'—'}</td>`:''}<td class="r"><button class="btn sm" data-act="srvOt" data-id="${o.id}">Abrir</button></td></tr>`;}).join('')||`<tr><td colspan="9" class="mut">No hay órdenes ${F==='act'?'abiertas':'con ese estado'}.</td></tr>`}</tbody></table></div>`;},null,'Taller');
A.srvF=el=>{F=el.dataset.f;rerender();};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='srv-q'){Q=e.target.value;clearTimeout(window._srvq);window._srvq=setTimeout(()=>{rerender();setTimeout(()=>{const x=$('#srv-q');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length);}},30);},300);}});

/* ---------- recepción: nueva orden ---------- */
A.srvNueva=el=>{const pre=el&&el.dataset&&el.dataset.bien?bien(el.dataset.bien):null;const C=(S.customers||[]).slice().sort((a,b)=>cN(a).localeCompare(cN(b),'es'));const sub=X.SUB[X.subK()];
 const areas=sub.areas;const chk=T?X.CHK:(X.CHK[areas[0]]||[]);
 const body=`<div class="grid g2"><div><label for="sn-c">Cliente</label><select id="sn-c"><option value="">+ Cliente nuevo</option>${C.map(c=>`<option value="${c.id}"${pre&&pre.cust===c.id?' selected':''}>${esc(cN(c))}</option>`).join('')}</select></div>
  <div id="sn-nw" class="grid g2"><div><label for="sn-n">Nombre y apellido</label><input id="sn-n" maxlength="60"></div><div><label for="sn-w">WhatsApp</label><input id="sn-w" inputmode="tel" maxlength="20" placeholder="387 400-0000"></div></div></div>
  <div class="grid g2"><div><label for="sn-b">${esc(W.Bien)}</label><select id="sn-b"></select></div><div><label for="sn-a">Área</label><select id="sn-a">${areas.map(a=>`<option value="${a}">${esc(X.AREA_T[a])}</option>`).join('')}</select></div></div>
  <div id="sn-bn" class="grid g3">${T?`<div><label for="sn-pat">Patente</label><input id="sn-pat" maxlength="10" placeholder="AB 123 CD" style="text-transform:uppercase"></div><div><label for="sn-mar">Marca</label><input id="sn-mar" maxlength="20"></div><div><label for="sn-mod">Modelo y año</label><input id="sn-mod" maxlength="30"></div>`
   :`<div><label for="sn-tipo">Tipo</label><select id="sn-tipo">${(X.TIPOS[areas[0]]||[]).map(t=>`<option>${t}</option>`).join('')}</select></div><div><label for="sn-mar">Marca y modelo</label><input id="sn-mar" maxlength="40"></div><div><label for="sn-ser">N.º de serie / IMEI</label><input id="sn-ser" maxlength="30"></div>`}</div>
  <div class="grid g2">${T?`<div><label for="sn-km">Kilometraje</label><input id="sn-km" inputmode="numeric" maxlength="7"></div>`:`<div><label for="sn-pass">Clave o patrón de desbloqueo</label><input id="sn-pass" maxlength="30" placeholder="Opcional (se guarda en la orden)"></div>`}<div><label for="sn-t">${esc(W.Tec)}</label><select id="sn-t"><option value="">Sin asignar</option>${tecs().map(e=>`<option value="${e.id}">${esc(tecN(e.id))} · ${esc(e.srvEsp||'')}</option>`).join('')}</select></div></div>
  <label for="sn-f">Falla o pedido del cliente</label><input id="sn-f" maxlength="120" placeholder="${T?'Ej.: ruido al frenar, service de los 60.000 km':'Ej.: pantalla rota, no carga'}">
  <h4 style="margin:.7rem 0 .3rem">${T?'Estado previo del vehículo':'Accesorios que deja'}</h4><div class="srv-chk">${chk.map((x,i)=>`<label class="chk"><input type="checkbox" class="sn-ck" value="${esc(x)}"> ${esc(x)}</label>`).join('')}</div>
  <label class="chk" style="margin-top:.5rem"><input type="checkbox" id="sn-ok" checked> El cliente acepta los términos: el diagnóstico ${T?'':'puede tener costo, '}los equipos/vehículos no retirados a los 90 días se consideran abandonados y la garantía cubre sólo el trabajo realizado.</label>`;
 const w=modal('Recepción · nueva orden de trabajo',body,{wide:true,okText:'Crear orden',onOk:w=>{
  let cid=val('sn-c');if(!cid){const n=val('sn-n').trim(),tel=val('sn-w').replace(/[^\d+]/g,'');if(n.length<3)return w._err('Escribí el nombre del cliente.'),false;if(tel.replace(/\D/g,'').length<8)return w._err('Escribí el WhatsApp del cliente.'),false;
   const P=n.split(/\s+/);const c={id:'sc'+uid(),num:S.customers.length+1,name:P[0],last:P.slice(1).join(' '),birth:'',wa:tel,dni:'',cards:[],cardSecrets:{},origin:'Recepción',consent:{club:false,comm:true,analytics:false,version:'v1-2026-demo',ts:now()},ts:now(),status:'activo',limit:0,secret:'srv-'+uid(),notes:'',channel:'minorista'};S.customers.push(c);cid=c.id;audit('CLIENTE_ALTA',n);}
  let bid=val('sn-b');if(!bid){let b;if(T){const p=val('sn-pat').trim().toUpperCase();if(p.length<6)return w._err('Escribí la patente.'),false;const ex=D().bienes.find(x=>x.pat.replace(/\s/g,'')===p.replace(/\s/g,''));if(ex)b=ex;else{const mm=val('sn-mod').trim();b={id:'bv'+uid(),cust:cid,pat:p,marca:val('sn-mar').trim()||'—',modelo:mm.replace(/\s*\d{4}$/,'')||'—',anio:+(mm.match(/\d{4}$/)||[0])[0]||'',km:+val('sn-km').replace(/\D/g,'')||0,aceite:'',combustible:'',prox:null,ts:now()};D().bienes.push(b);}}
   else{const mm=val('sn-mar').trim();if(mm.length<2)return w._err('Escribí marca y modelo del equipo.'),false;const P=mm.split(/\s+/);b={id:'be'+uid(),cust:cid,area:val('sn-a'),tipo:val('sn-tipo'),marca:P[0],modelo:P.slice(1).join(' ')||'—',serie:val('sn-ser').trim(),ts:now()};D().bienes.push(b);}bid=b.id;}
  const f=val('sn-f').trim();if(f.length<3)return w._err('Escribí la falla o el pedido del cliente.'),false;if(!$('#sn-ok').checked)return w._err('El cliente tiene que aceptar los términos.'),false;
  const km=T?(+val('sn-km').replace(/\D/g,'')||0):0;const b=bien(bid);if(T&&km&&b)b.km=Math.max(b.km||0,km);
  const o=window.srvNuevaOT({bien:bid,cust:cid,falla:f,area:val('sn-a'),tec:val('sn-t'),km:km||(b&&b.km)||0,chk:$$('.sn-ck',w).filter(x=>x.checked).map(x=>x.value),pass:T?'':val('sn-pass').trim()});
  audit('OT_ALTA','#'+o.n+' · '+bT(b));save();rerender();setTimeout(()=>{A.srvOt({dataset:{id:o.id}});},60);setTimeout(()=>imprimir(o,'recepcion'),250);toast('Orden #'+o.n+' creada. Se imprime el comprobante de recepción.');}});
 const fill=()=>{const cid=val('sn-c');$('#sn-nw',w).style.display=cid?'none':'';const B=D().bienes.filter(b=>b.cust===cid);$('#sn-b',w).innerHTML=B.map(b=>`<option value="${b.id}"${pre&&pre.id===b.id?' selected':''}>${esc(bT(b))}</option>`).join('')+`<option value="">+ ${esc(W.Bien)} nuevo</option>`;bn();};
 const bn=()=>{$('#sn-bn',w).style.display=val('sn-b')?'none':'';};
 $('#sn-c',w).addEventListener('change',fill);$('#sn-b',w).addEventListener('change',bn);fill();
 /* servicio técnico: el área cambia los tipos de equipo y los accesorios */
 if(!T)$('#sn-a',w).addEventListener('change',()=>{const ar=val('sn-a');const ti=$('#sn-tipo',w);if(ti)ti.innerHTML=(X.TIPOS[ar]||[]).map(t=>`<option>${t}</option>`).join('');const ck=$('.srv-chk',w);if(ck)ck.innerHTML=(X.CHK[ar]||[]).map(x=>`<label class="chk"><input type="checkbox" class="sn-ck" value="${esc(x)}"> ${esc(x)}</label>`).join('');});};

/* ---------- la orden ---------- */
let TAB='det';
A.srvOt=el=>{const o=otOf(el.dataset.id);if(!o)return;if(el.dataset.tab)TAB=el.dataset.tab;$$('#modal-root .ov').forEach(x=>x.remove());const c=cli(o.cust),b=bien(o.bien),P=canP();
 const nx={recibido:'diag',diag:'presu',presu:'aprob',aprob:'proceso',proceso:'control',control:'listo'}[o.st];
 const head=`<div class="row srv-oth" style="gap:.5rem;flex-wrap:wrap;align-items:center">${tag(o.st)}<b>${esc(cN(c))}</b>${c&&c.wa?`<span class="sm mut">${esc(c.wa)}</span>`:''}<span class="sm">${esc(bT(b))}${T&&o.km?' · '+o.km.toLocaleString('es-AR')+' km':''}</span><span class="sm mut">Ingresó ${dmy(o.ts)} · ${esc(tecN(o.tec))}</span></div>
  <div class="srv-steps" aria-label="Circuito de la orden">${ACT.concat(['entregado']).map(k=>{const i=ACT.concat(['entregado']).indexOf(k),cur=ACT.concat(['entregado']).indexOf(o.st);return `<span class="${k===o.st?'on':i<cur?'ok':''}">${esc(X.estOf(k)[1])}</span>`;}).join('')}</div>
  <div class="row" style="gap:.3rem;flex-wrap:wrap;margin:.5rem 0">${[['det','Detalle'],['presu','Presupuesto'],['ent','Entrega y garantía'],['hist','Historial']].map(([k,l])=>`<button type="button" class="btn sm ${TAB===k?'gold':''}" data-srvt="${k}">${l}</button>`).join('')}</div>`;
 let body='';
 if(TAB==='det')body=`<div class="grid g2"><div><label for="ot-f">Falla o pedido</label><input id="ot-f" value="${esc(o.falla)}" maxlength="120"></div><div><label for="ot-t">${esc(W.Tec)}</label><select id="ot-t"><option value="">Sin asignar</option>${tecs().map(e=>`<option value="${e.id}"${o.tec===e.id?' selected':''}>${esc(tecN(e.id))}</option>`).join('')}</select></div></div>
  <label for="ot-d">Diagnóstico</label><textarea id="ot-d" rows="3" placeholder="Qué se encontró y qué se recomienda">${esc(o.diag)}</textarea>
  <label for="ot-n">Notas internas</label><input id="ot-n" value="${esc(o.notas)}" maxlength="160">${!T?`<p class="sm">Clave o patrón: <b>${esc(o.pass||'—')}</b></p>`:''}
  <p class="sm"><b>${T?'Estado previo':'Accesorios'}:</b> ${o.chk.length?o.chk.map(esc).join(' · '):'—'}</p>
  ${(()=>{const tm=(o.tiempo||[]);const run=tm.find(x=>!x.fin);const min=Math.round(tm.reduce((a,x)=>a+((x.fin||now())-x.ini),0)/6e4);return `<div class="row" style="gap:.4rem;align-items:center;flex-wrap:wrap;margin:.3rem 0"><span class="sm">⏱ Tiempo de trabajo: <b>${min} min</b>${run?' · en curso ('+esc(tecN(run.tec))+')':''}</span><button type="button" class="btn sm" data-srv="crono">${run?'⏸ Pausar':'▶ Empezar'}</button></div>`;})()}
  ${['control','listo','entregado'].includes(o.st)?(()=>{const L=T?X.QA:(X.QA[o.area]||X.QA.cel);const q=o.qa||{};return `<h4 style="margin:.5rem 0 .2rem">${T?'Control de calidad':'Pruebas del equipo'}</h4><div class="srv-chk">${L.map(x=>`<label class="chk"><input type="checkbox" class="ot-qa" value="${esc(x)}"${q[x]?' checked':''}${o.st==='control'?'':' disabled'}> ${esc(x)}</label>`).join('')}</div>`;})():''}
  <div class="row" style="gap:.4rem;align-items:center;flex-wrap:wrap">${(o.fotos||[]).map(f=>`<img src="${f}" alt="Foto de la orden" style="width:84px;height:84px;object-fit:cover;border-radius:10px">`).join('')}<label class="btn sm" style="cursor:pointer">📷 Sumar foto<input type="file" id="ot-ph" accept="image/*" hidden></label></div>
  <div class="row" style="gap:.4rem;flex-wrap:wrap;margin-top:.6rem"><button type="button" class="btn" data-srv="saveDet">Guardar</button>${nx?`<button type="button" class="btn gold" data-srv="next" data-st="${nx}">Pasar a «${esc(X.estOf(nx)[1])}»</button>`:''}${o.st==='presu'?`<button type="button" class="btn" data-srv="rech">Rechazado por el cliente</button>`:''}</div>`;
 if(TAB==='presu'){const MO=S.products.filter(p=>p.srvMO&&p.active),RP=S.products.filter(p=>!p.srvMO&&!p.srvCombo&&p.active),CB=S.products.filter(p=>p.srvCombo&&p.active);
  body=`${P?'':'<p class="tag warn">Trabajás sin ver precios: cargá repuestos y mano de obra, el precio lo pone recepción.</p>'}
  <div class="tw"><table data-vbt-off><thead><tr><th>Ítem</th><th class="r">Cant.</th>${P?'<th class="r">Precio</th><th class="r">Importe</th>':''}<th></th></tr></thead><tbody>${o.items.map((it,i)=>{const p=prod(it.pid)||{name:'—'};return `<tr><td>${esc(p.name)}${p.srvMO?' <span class="tag">Mano de obra</span>':''}${p.unit==='l'?' <span class="tag">por litro</span>':''}</td><td class="r">${String(it.qty).replace('.',',')}${p.unit==='l'?' L':''}</td>${P?`<td class="r">${money(itP(it))}</td><td class="r">${money(Math.round(itP(it)*it.qty))}</td>`:''}<td class="r">${['entregado'].includes(o.st)?'':`<button type="button" class="btn sm" data-srv="del" data-i="${i}" aria-label="Quitar">✕</button>`}</td></tr>`;}).join('')||`<tr><td colspan="5" class="mut">Sin ítems todavía.</td></tr>`}</tbody>${P&&o.items.length?`<tfoot><tr><td colspan="3"><b>Total</b></td><td class="r"><b>${money(otTot(o))}</b></td><td></td></tr></tfoot>`:''}</table></div>
  ${o.st==='entregado'?'':`<div class="grid g3" style="align-items:end"><div><label for="ot-i">Agregar</label><select id="ot-i"><optgroup label="Mano de obra">${MO.map(p=>`<option value="${p.id}">${esc(p.name)}${P?' · '+money(p.price):''}</option>`).join('')}</optgroup>${CB.length?`<optgroup label="Combos de service">${CB.map(p=>`<option value="${p.id}">${esc(p.name)}${P?' · '+money(p.price):''}</option>`).join('')}</optgroup>`:''}<optgroup label="Repuestos e insumos">${RP.map(p=>`<option value="${p.id}">${esc(p.name)} ${esc(p.sub||'')}${P?' · '+money(p.price):''} · stock ${String(p.stock).replace('.',',')}</option>`).join('')}</optgroup></select></div>
   <div><label for="ot-q">Cantidad</label><input id="ot-q" inputmode="decimal" value="1"></div><div><button type="button" class="btn" data-srv="add">+ Agregar</button></div></div>`}
  ${o.aprob?`<p class="tag ok" style="margin-top:.5rem">✓ Aprobado el ${dmy(o.aprob.ts)} · ${esc(o.aprob.por)}</p>`:''}
  <div class="row" style="gap:.4rem;flex-wrap:wrap;margin-top:.6rem">${o.items.length&&['recibido','diag','presu'].includes(o.st)?`<button type="button" class="btn gold" data-act="srvWa" data-id="${o.id}" data-k="presu">💬 Enviar presupuesto por WhatsApp</button><button type="button" class="btn" data-srv="aprob">✓ Aprobado por el cliente</button>`:''}${o.items.length?`<button type="button" class="btn" data-srv="print" data-k="presupuesto">🖨 Imprimir presupuesto</button>`:''}</div>`;}
 if(TAB==='ent'){const G=D().gar.filter(g=>g.ot===o.id);const nxs=T&&b?proxDe(o,b):null;
  body=`${o.st==='entregado'?`<p class="tag ok">Entregado el ${dmy(o.entregado)}${o.pagado?' · cobrado':''}</p>`:o.st==='listo'?'<p class="sm">El trabajo está listo: avisá al cliente y cobralo en Vender al entregar.</p>':'<p class="sm mut">Cuando el trabajo pase a «Listo para retirar» se cobra y se entrega desde acá.</p>'}
  ${nxs?`<div class="card" style="padding:.6rem .8rem"><b>Próximo service</b><div class="sm">A los <b>${nxs.km.toLocaleString('es-AR')} km</b> o el <b>${nxs.f.split('-').reverse().join('/')}</b>, lo que llegue primero.</div></div>`:''}
  <h4 style="margin:.6rem 0 .3rem">Garantías</h4>${G.length?G.map(g=>`<div class="sm">🛡 ${esc(g.name)} · ${g.meses} mes(es) · hasta ${g.hasta.split('-').reverse().join('/')}</div>`).join(''):`<p class="sm mut">${o.st==='entregado'?'Sin garantía en estos ítems.':'Se crean solas al entregar, según la garantía de cada repuesto y mano de obra.'}</p>`}
  <div class="row" style="gap:.4rem;flex-wrap:wrap;margin-top:.6rem">${o.st==='listo'?`<button type="button" class="btn" data-act="srvWa" data-id="${o.id}" data-k="listo">💬 Avisar que está listo</button><button type="button" class="btn gold" data-srv="cobrar">Cobrar y entregar en Vender</button><button type="button" class="btn" data-srv="entSin">Entregar sin cobro (garantía)</button>`:''}
   ${ACT.includes(o.st)&&o.st!=='listo'?`<button type="button" class="btn" data-act="srvWa" data-id="${o.id}" data-k="demora">💬 Avisar demora</button>`:''}${o.st==='entregado'?`<button type="button" class="btn" data-srv="print" data-k="entrega">🖨 Constancia de entrega</button>${T?`<button type="button" class="btn" data-srv="print" data-k="etiqueta">🏷 Etiqueta de próximo service</button>`:''}`:''}</div>`;}
 if(TAB==='hist')body=`<div class="tw"><table data-vbt-off><tbody>${(o.log||[]).slice().reverse().map(l=>`<tr><td class="sm">${dmy(l.t)} ${new Date(l.t).toTimeString().slice(0,5)}</td><td>${tag(l.s)}</td><td class="sm">${esc(l.by||'')}</td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="gap:.4rem;flex-wrap:wrap;margin-top:.5rem"><button type="button" class="btn" data-srv="print" data-k="recepcion">🖨 Comprobante de recepción</button><button type="button" class="btn" data-srv="print" data-k="orden">🖨 Orden de trabajo</button><button type="button" class="btn" data-act="srvWa" data-id="${o.id}" data-k="recibido">💬 Mandar el seguimiento</button></div>`;
 const w=modal('Orden de trabajo #'+o.n,head+body,{wide:true,ok:false,cancelText:'Cerrar'});
 const re=t=>A.srvOt({dataset:{id:o.id,tab:t||TAB}});
 w.addEventListener('click',e=>{const t=e.target.closest('[data-srvt]');if(t){TAB=t.dataset.srvt;re();return;}const x=e.target.closest('[data-srv]');if(!x)return;const a=x.dataset.srv;
  if(a==='saveDet'||a==='next'){const qa=$$('.ot-qa',w);if(qa.length&&o.st==='control'){o.qa={};qa.forEach(x=>{if(x.checked)o.qa[x.value]=1;});if(a==='next'&&x.dataset.st==='listo'&&qa.some(x=>!x.checked)){save();toast('Marcá todas las pruebas de calidad antes de pasar a «Listo».',1);re();return;}}o.falla=val('ot-f').trim()||o.falla;o.tec=val('ot-t');o.diag=val('ot-d').trim();o.notas=val('ot-n').trim();if(a==='next'){if(x.dataset.st==='aprob'&&!o.aprob)o.aprob={ts:now(),por:'En el local · '+(user?user.name:'')};if(x.dataset.st==='presu'&&!o.items.length){toast('Cargá el presupuesto antes de enviarlo.',1);TAB='presu';re();return;}setEst(o,x.dataset.st);}save();toast(a==='next'?'Orden #'+o.n+': '+X.estOf(o.st)[1]:'Guardado');re();rerender();}
  if(a==='rech'){setEst(o,'rechazado');save();re();rerender();}
  if(a==='crono'){o.tiempo=o.tiempo||[];const run=o.tiempo.find(t=>!t.fin);if(run)run.fin=now();else o.tiempo.push({tec:o.tec||(user&&user.empId)||'',ini:now(),fin:0});audit('OT_CRONO','#'+o.n+(run?' pausa':' inicio'));save();re();}
  if(a==='add'){const pid=val('ot-i');const q=parseFloat(String(val('ot-q')).replace(',','.'));if(!(q>0))return toast('Cantidad inválida.',1);const p=prod(pid);const ex=o.items.find(i=>i.pid===pid);if(ex)ex.qty=Math.round((ex.qty+q)*100)/100;else o.items.push({pid,qty:p&&p.unit==='l'?Math.round(q*100)/100:Math.max(1,Math.round(q))});audit('OT_ITEM','#'+o.n+' · '+(p?p.name:pid));save();re();}
  if(a==='del'){o.items.splice(+x.dataset.i,1);save();re();}
  if(a==='aprob'){o.aprob={ts:now(),por:'En el local · '+(user?user.name:'')};setEst(o,'aprob');save();toast('Presupuesto aprobado: la orden pasa a «Aprobado».');re();rerender();}
  if(a==='print')imprimir(o,x.dataset.k);
  if(a==='cobrar')cobrar(o);
  if(a==='entSin'){entregar(o,null);save();re();rerender();}});
 const ph=w.querySelector('#ot-ph');if(ph)ph.addEventListener('change',()=>{const fl=ph.files&&ph.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const Wd=360,H=Math.round(im.height*Wd/im.width);const cv=document.createElement('canvas');cv.width=Wd;cv.height=H;cv.getContext('2d').drawImage(im,0,0,Wd,H);o.fotos=(o.fotos||[]).concat([cv.toDataURL('image/jpeg',.7)]).slice(-6);save();re();};im.src=rd.result;};rd.readAsDataURL(fl);});};

/* próximo service según el aceite usado */
function proxDe(o,b){const lub=(o.items||[]).find(it=>/^lu-.*-(l|4)$/.test(it.pid)||/^cb-/.test(it.pid));if(!lub&&!(o.items||[]).some(it=>it.pid==='mo-aceite'))return null;const id=lub?lub.pid:'';
 const km=(o.km||b.km||0)+(/5w30|cb-full/.test(id)?10000:/10w40|cb-semi/.test(id)?7500:5000);return{km,f:addDays(dkey(o.entregado||now()),180),aceite:/5w30|cb-full/.test(id)?'5W30':/10w40|cb-semi/.test(id)?'10W40':'15W40'};}
window.srvProxDe=proxDe;
function entregar(o,sale){const b=bien(o.bien);o.entregado=now();o.pagado=!!sale;if(sale)o.sale=sale.id;setEst(o,'entregado');window.srvCrearGar(o);
 if(T&&b){if(o.km)b.km=Math.max(b.km||0,o.km);const nx=proxDe(o,b);if(nx){b.prox={km:nx.km,f:nx.f};b.aceite=nx.aceite;D().lub.push({id:uid(),bien:b.id,ot:o.id,d:dkey(now()),km:o.km||b.km,aceite:nx.aceite,
  litros:(o.items||[]).filter(it=>prod(it.pid)&&prod(it.pid).unit==='l').reduce((a,it)=>a+it.qty,0)||4,filtros:(o.items||[]).filter(it=>/^fi-/.test(it.pid)).map(it=>(prod(it.pid)||{}).name),proxKm:nx.km,proxF:nx.f});}}
 audit('OT_ENTREGA','#'+o.n+(sale?' · venta '+sale.n:' · sin cobro'));}
window.srvEntregar=entregar;
/* cobrar en Vender: la orden pasa como renglones; al cobrar queda entregada, con garantías y próximo service */
function cobrar(o){if(!o.items.length)return toast('La orden no tiene ítems para cobrar.',1);if(typeof pos!=='object')return;
 if(pos.lines.length&&!(pos.srvSrc&&pos.srvSrc.ot===o.id))return toast('Hay una venta en curso en Vender: terminala o borrala primero.',1);
 pos.lines=o.items.map(it=>{const p=prod(it.pid);return{pid:p.id,name:pfull(p),rubro:p.rubro,qty:it.qty,price:itP(it),cost:p.cost||0,unit:p.unit==='l'?'l':'u',list:itP(it)};});
 pos.sel=pos.lines.length-1;if(o.cust)pos.cust=o.cust;pos.srvSrc={ot:o.id,label:'orden #'+o.n};audit('OT_A_COBRO','#'+o.n+' · '+money(otTot(o)));save();$$('#modal-root .ov').forEach(x=>x.remove());go('vender');
 setTimeout(()=>{try{if(typeof posCart==='function')posCart();}catch(e){}},200);}
window.srvCobrar=cobrar;
if(typeof commitSale==='function'){const _cs=commitSale;commitSale=function(method,arca,channel,lines,opts){const src=pos.srvSrc&&lines===pos.lines?pos.srvSrc:null;
 /* la mano de obra no tiene stock (tampoco dentro de un combo) */const keep=[];try{if((lines||[]).some(l=>{const p=prod(l.pid);return p&&(p.srvMO||p.srvCombo);}))S.products.forEach(p=>{if(p.srvMO)keep.push([p,p.stock]);});}catch(e){}
 const r=_cs.apply(this,arguments);try{keep.forEach(([p,s])=>{p.stock=s;});if(r&&r.sale&&src){const o=otOf(src.ot);if(o){r.sale.srv={ot:o.id,n:o.n};entregar(o,r.sale);}pos.srvSrc=null;}if(keep.length||src)save();}catch(e){console.warn(e);}return r;};}
if(SCREENS.vender){const _v=SCREENS.vender.render;SCREENS.vender.render=function(){const h=_v.apply(this,arguments);if(!pos.srvSrc)return h;
 return `<div class="srv-vbar"><span>Cobrando la <b>${esc(pos.srvSrc.label)}</b>: al cobrar queda entregada, con sus garantías${T?' y el próximo service':''}.</span><button class="btn sm" data-act="srvSrcX">Soltar la orden</button></div>`+h;};}
A.srvSrcX=()=>{pos.srvSrc=null;rerender();toast('La venta sigue en Vender, sin cerrar la orden.');};

/* ---------- impresiones ---------- */
function imprimir(o,k){const x=window.open('','_blank');if(!x)return toast('Permití las ventanas emergentes para imprimir.',1);const c=cli(o.cust),b=bien(o.bien),tn=S.tenant;const P=k!=='orden'||canP();
 const tit={recepcion:'Comprobante de recepción',orden:'Orden de trabajo',presupuesto:'Presupuesto',entrega:'Constancia de entrega',etiqueta:'Próximo service'}[k];
 if(k==='etiqueta'){const nx=b&&b.prox;x.document.write(`<!doctype html><title>${tit}</title><body style="font-family:Arial;margin:0"><div style="width:10cm;height:6cm;border:2px solid #000;box-sizing:border-box;padding:12px;display:flex;flex-direction:column;justify-content:space-between"><b style="font-size:18px">${esc(tn.name)}</b><div style="font-size:15px">Próximo service<br><b style="font-size:26px">${nx?nx.km.toLocaleString('es-AR')+' km':'—'}</b><br>o el <b>${nx?nx.f.split('-').reverse().join('/'):'—'}</b></div><small>${esc(bT(b))} · aceite ${esc(b&&b.aceite||'')} · ${esc(tn.phone||'')}</small></div></body>`);x.document.close();setTimeout(()=>x.print(),300);return;}
 const rows=(o.items||[]).map(it=>{const p=prod(it.pid)||{name:'—'};return `<tr><td>${esc(p.name)}</td><td style="text-align:right">${String(it.qty).replace('.',',')}</td>${P?`<td style="text-align:right">${money(itP(it))}</td><td style="text-align:right">${money(Math.round(itP(it)*it.qty))}</td>`:''}</tr>`;}).join('');
 const G=D().gar.filter(g=>g.ot===o.id);const nx=T&&b&&b.prox;
 x.document.write(`<!doctype html><title>${tit} #${o.n}</title><body style="font-family:Arial,sans-serif;padding:24px;max-width:720px;margin:auto;color:#111"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h2 style="margin:0">${esc(tn.name)}</h2><div style="color:#555;font-size:13px">${esc(tn.address||'')} · ${esc(tn.phone||'')}</div></div><div style="text-align:right"><div style="font-size:12px;color:#555">${tit}</div><div style="font-size:28px;font-weight:700">N.º ${o.n}</div><div style="font-size:12px">${dmy(k==='entrega'&&o.entregado?o.entregado:now())}</div></div></div><hr>
 <p><b>Cliente:</b> ${esc(cN(c))}${c&&c.wa?' · '+esc(c.wa):''}<br><b>${esc(W.Bien)}:</b> ${esc(bT(b))}${T&&o.km?' · '+o.km.toLocaleString('es-AR')+' km':''}${!T&&b&&b.serie?' · Serie '+esc(b.serie):''}<br><b>Falla o pedido:</b> ${esc(o.falla)}${o.diag?'<br><b>Diagnóstico:</b> '+esc(o.diag):''}</p>
 ${k==='recepcion'?`<p><b>${T?'Estado previo':'Accesorios recibidos'}:</b> ${o.chk.length?o.chk.map(esc).join(', '):'ninguno'}</p><p style="font-size:12px;color:#333">Seguí el estado de tu ${esc(W.bien)} en la web con el N.º de orden y los últimos 4 números de tu WhatsApp. El diagnóstico se informa antes de reparar y nada se hace sin tu aprobación. Los ${esc(W.bienes)} no retirados a los 90 días de avisado se consideran abandonados. La garantía cubre sólo el trabajo realizado y los repuestos colocados.</p><div style="margin-top:50px;display:flex;justify-content:space-between"><span>__________________<br>Firma del cliente</span><span>__________________<br>Recibió</span></div>`:''}
 ${k!=='recepcion'&&rows?`<table style="width:100%;border-collapse:collapse;font-size:14px" border="1" cellpadding="6"><thead><tr><th style="text-align:left">Detalle</th><th>Cant.</th>${P?'<th>Precio</th><th>Importe</th>':''}</tr></thead><tbody>${rows}</tbody>${P?`<tfoot><tr><td colspan="3"><b>Total</b></td><td style="text-align:right"><b>${money(otTot(o))}</b></td></tr></tfoot>`:''}</table>`:''}
 ${k==='presupuesto'?'<p style="font-size:12px">Presupuesto válido por 7 días. Precios con IVA incluido. Se aprueba por WhatsApp, en el local o desde el seguimiento web.</p>':''}
 ${k==='entrega'?`<p><b>Garantías:</b><br>${G.map(g=>'• '+esc(g.name)+': '+g.meses+' mes(es), hasta el '+g.hasta.split('-').reverse().join('/')).join('<br>')||'Sin garantía en estos ítems.'}</p>${nx?`<p><b>Próximo service:</b> a los ${nx.km.toLocaleString('es-AR')} km o el ${nx.f.split('-').reverse().join('/')}.</p>`:''}<div style="margin-top:40px">__________________<br>Recibí conforme</div>`:''}
 <p style="color:#888;font-size:11px;margin-top:30px">Documento no válido como factura · datos de ejemplo · demo Sistema VB</p></body>`);x.document.close();setTimeout(()=>x.print(),300);}
window.srvImprimir=imprimir;
window.SRVB={D,bien,cli,cN,bT,tecN,tecs,otOf,otTot,itP,canP,dmy,waTo,tag,msg,ACT};
})();
