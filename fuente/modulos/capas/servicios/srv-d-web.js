/* ===== srv-d · Capa SERVICIOS · WEB PÚBLICA del taller / servicio técnico (V27.82) =====
   Entra por buildPubDoc (como el turnero de salud y la carta de gastronomía). Lee el sistema por window.SRV_API (esta capa) y RAVE_API (núcleo):
   · Seguimiento por N.º de orden + últimos 4 números del WhatsApp, con el circuito de estados y el presupuesto, que el cliente puede APROBAR desde la web.
   · Turnos online (taller): el cliente elige trabajo y día y ve sólo los horarios libres; el pedido queda «para confirmar» en el sistema.
   · Servicios con precio desde, duración y garantía · Tienda con stock (disponible / últimas unidades / sin stock, nunca la cantidad),
     carrito con retiro, colocación o envío a domicilio que se manda por WhatsApp · Club (sumarse) · «Acceso del equipo». */
(function(){if(typeof isSrvBuild!=='function'||!isSrvBuild()||!window.SRVB)return;
const X=window.SRV,T=X.T,W=X.W,B=window.SRVB,D=B.D;
const last4=t=>String(t||'').replace(/\D/g,'').slice(-4);
window.SRV_API={
 ctx:()=>{const sub=X.SUB[X.subK()];const ar=sub.areas;const tn=S.tenant||{};
  return {T,sub:X.subK(),subT:sub.t,name:tn.name,slogan:tn.slogan,address:tn.address,phone:tn.phone,wa:String(tn.wa||'').replace(/\D/g,''),W,
   svcs:S.products.filter(p=>p.srvMO&&p.active&&ar.includes(p.srvMO.area)).map(p=>({id:p.id,name:p.name,price:p.price/100,area:X.AREA_T[p.srvMO.area],min:p.srvMO.min,gar:p.srvMO.gar})),
   prods:S.products.filter(p=>!p.srvMO&&p.active&&p.menu!==false&&(T||true)).map(p=>({id:p.id,name:p.name,sub:p.sub||'',price:p.price/100,unit:p.unit,cat:((S.rubros||[]).find(r=>r.id===p.rubro)||{}).name||'',combo:!!p.srvCombo,st:p.srvCombo?'ok':p.stock<=0?'no':p.stock<=(p.unit==='l'?10:3)?'low':'ok',gar:p.srvGar||0,inst:T&&/^(re-|ne-|fi-)/.test(p.id)})),
   est:X.EST.map(e=>[e[0],e[1]])};},
 track:(n,l4)=>{const o=D().ot.find(x=>String(x.n)===String(n).replace(/\D/g,''));if(!o)return{ok:false,msg:'No encontramos esa orden. Revisá el número.'};const c=B.cli(o.cust);
  if(!c||!l4||last4(c.wa)!==String(l4).replace(/\D/g,''))return{ok:false,msg:'Los últimos 4 números del WhatsApp no coinciden con la orden.'};const b=B.bien(o.bien);
  return{ok:true,n:o.n,st:o.st,stT:X.estOf(o.st)[1],bien:B.bT(b),falla:o.falla,diag:o.diag,ingreso:B.dmy(o.ts),tec:B.tecN(o.tec).split(' ')[0],aprob:!!o.aprob,
   items:o.st==='recibido'||o.st==='diag'?[]:(o.items||[]).map(it=>({name:(prod(it.pid)||{}).name||'—',qty:it.qty,imp:Math.round(B.itP(it)*it.qty)/100})),total:B.otTot(o)/100,
   log:(o.log||[]).map(l=>({s:X.estOf(l.s)[1],d:B.dmy(l.t)})),prox:T&&b&&b.prox?b.prox:null,gar:D().gar.filter(g=>g.ot===o.id).map(g=>({name:g.name,hasta:g.hasta}))};},
 approve:(n,l4,ok)=>{const r=window.SRV_API.track(n,l4);if(!r.ok)return r;const o=D().ot.find(x=>x.n===r.n);if(o.st!=='presu')return{ok:false,msg:'Esta orden no tiene un presupuesto para aprobar.'};
  if(ok===false){window.srvSetEst(o,'rechazado','Cliente (web)');save();return{ok:true,msg:'Listo: avisamos al '+W.loc+' que no querés hacer el trabajo. Podés retirar tu '+W.bien+'.'};}
  o.aprob={ts:now(),por:'Web (seguimiento)'};window.srvSetEst(o,'aprob','Cliente (web)');save();try{if(typeof rerender==='function'&&typeof curScreen!=='undefined'&&curScreen==='srvot')rerender();}catch(e){}
  return{ok:true,msg:'¡Gracias! Aprobaste el presupuesto: ya empezamos con el trabajo.'};},
 days:()=>{const L=[];const t=dkey(now());for(let i=1;i<=12;i++){const d=addDays(t,i);if(new Date(d+'T12:00:00').getDay()!==0)L.push(d);}return L;},
 libres:d=>T&&window.srvLibres?window.srvLibres(d):[],
 turno:o=>{if(!T)return{ok:false};const nm=String(o.name||'').replace(/[<>]/g,'').trim().slice(0,50),tel=String(o.tel||'').replace(/[^\d+]/g,'').slice(0,20),pat=String(o.pat||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,10);
  if(nm.length<3)return{ok:false,msg:'Falta tu nombre.'};if(tel.replace(/\D/g,'').length<8)return{ok:false,msg:'Revisá tu WhatsApp.'};if(pat.replace(/\s/g,'').length<6)return{ok:false,msg:'Revisá la patente.'};
  const p=prod(o.svc);if(!p||!p.srvMO)return{ok:false,msg:'Elegí el trabajo.'};if(!window.srvLibres(o.day).includes(+o.h))return{ok:false,msg:'Ese horario se acaba de ocupar. Elegí otro.'};
  const x={id:'tw'+uid(),ts:now(),name:nm,tel,pat,auto:String(o.auto||'').replace(/[<>]/g,'').slice(0,40),svc:p.id,day:o.day,h:+o.h,st:'pend'};D().web.push(x);audit('TURNO_WEB_PEDIDO',nm+' · '+pat+' · '+o.day+' '+o.h+' h');save();
  return{ok:true,msg:'¡Listo! Pediste turno para el '+o.day.split('-').reverse().join('/')+' a las '+o.h+':00. Te confirmamos por WhatsApp.',wa:'https://wa.me/'+String(S.tenant.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent('Hola! Pedí turno por la web para el '+o.day.split('-').reverse().join('/')+' a las '+o.h+':00 ('+p.name+', '+pat+'). Soy '+nm+'.')};}};

const CSS=`:root{--acc:${T?'#2563eb':'#7c3aed'};--acc2:${T?'#1d4ed8':'#6d28d9'};--fg:#0f172a;--mut:#64748b;--line:#e2e8f0;--bg:#f8fafc;--card:#fff}
*{box-sizing:border-box}body{margin:0;font:400 16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--fg);background:var(--bg)}
.wrap{max-width:1100px;margin:0 auto;padding:0 18px}a{color:var(--acc2)}
header.top{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
header.top .wrap{display:flex;align-items:center;gap:14px;min-height:64px}header.top img{height:42px;width:auto;border-radius:10px;cursor:pointer}header.top b{font-size:17px}
nav.nav{display:flex;gap:4px;margin-left:auto;flex-wrap:wrap}nav.nav a{padding:8px 10px;border-radius:10px;text-decoration:none;color:var(--fg);font-weight:600;font-size:14px}nav.nav a:hover{background:#eef2ff}
.hero{background:linear-gradient(120deg,#0b1220 0%,#111827 55%,var(--acc2) 140%);color:#fff;padding:56px 0 48px}.hero .wrap{display:grid;grid-template-columns:1.3fr .7fr;gap:28px;align-items:center}
.kick{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#c7d2fe;background:rgba(255,255,255,.08);padding:6px 10px;border-radius:99px}
.hero h1{font-size:clamp(32px,5vw,52px);line-height:1.05;margin:14px 0 12px;letter-spacing:-.02em}.hero h1 em{font-style:normal;color:#a5b4fc}.hero p{color:#cbd5e1;max-width:560px}
.hero .logo img{width:min(260px,60vw);border-radius:26px;box-shadow:0 30px 70px rgba(0,0,0,.5)}.ctas{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--fg);font:700 15px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none}
.btn.acc{background:var(--acc);border-color:var(--acc);color:#fff}.btn.ghost{background:transparent;color:inherit;border-color:rgba(255,255,255,.35)}.btn.sm{min-height:38px;padding:0 12px;font-size:14px}
section{padding:44px 0}section h2{font-size:28px;margin:0 0 6px;letter-spacing:-.01em}.lead{color:var(--mut);margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px}
.svc b{display:block;font-size:16px}.svc small{color:var(--mut)}.price{font-weight:800;color:var(--acc2);font-size:18px;margin-top:6px}
.trk{display:grid;grid-template-columns:1fr 1fr auto;gap:10px;align-items:end}label{display:block;font-size:13px;font-weight:600;color:var(--mut);margin-bottom:4px}
input,select{width:100%;min-height:46px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font:inherit;background:#fff;color:var(--fg)}
.steps{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.steps span{font-size:12.5px;padding:6px 10px;border-radius:99px;background:#f1f5f9;color:var(--mut)}.steps span.ok{background:#dcfce7;color:#166534}.steps span.on{background:var(--acc);color:#fff}
.msg{padding:10px 12px;border-radius:12px;margin:10px 0}.msg.ok{background:#dcfce7;color:#14532d}.msg.err{background:#fee2e2;color:#7f1d1d}
table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid var(--line);text-align:left}td.r{text-align:right;white-space:nowrap}
.st{font-size:12px;font-weight:700;padding:3px 8px;border-radius:99px}.st.ok{background:#dcfce7;color:#166534}.st.low{background:#fef3c7;color:#92400e}.st.no{background:#fee2e2;color:#991b1b}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.chips button{border:1px solid var(--line);background:#fff;border-radius:99px;padding:8px 12px;font:600 13.5px inherit;font-family:inherit;cursor:pointer}.chips button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.slots{display:flex;flex-wrap:wrap;gap:6px}.slots button{min-width:72px}.slots button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:30;background:#0f172a;color:#fff;padding:10px 0}.bar .wrap{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar select,.bar input{min-height:40px;max-width:220px}
footer{background:#0f172a;color:#cbd5e1;padding:30px 0 90px;font-size:14px}footer b{color:#fff}
@media (max-width:760px){.hero .wrap{grid-template-columns:1fr;text-align:center}.hero .logo{order:-1}.hero p{margin:0 auto}.ctas{justify-content:center}nav.nav{display:none}.trk{grid-template-columns:1fr}.bar .wrap>*{flex:1 1 140px;max-width:none}}`;
function doc(inj){const logo=typeof LOGO_MENU!=='undefined'?LOGO_MENU:'';const c=window.SRV_API.ctx();
 const h1=T?(c.sub==='lub'?'Tu cambio de aceite,<br><em>en 30 minutos.</em>':c.sub==='gom'?'Gomería y tren delantero,<br><em>sin esperas.</em>':'Tu auto en buenas manos,<br><em>con turno y seguimiento.</em>'):'Reparamos tu equipo<br><em>y lo seguís online.</em>';
 return `<!doctype html><html lang="es" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(c.name)} · ${esc(c.subT)}</title><style>${CSS}</style></head><body>${inj||''}
<header class="top"><div class="wrap"><img src="${logo}" alt="${esc(c.name)}" class="logo"><b>${esc(c.name)}</b><nav class="nav" aria-label="Secciones"><a href="#seguimiento">Seguí tu orden</a>${T?'<a href="#turnos">Turnos</a>':''}<a href="#servicios">Servicios</a><a href="#tienda">Tienda</a><a href="#club">Club</a></nav></div></header>
<div class="hero"><div class="wrap"><div><span class="kick">${esc(c.subT)} · Salta Capital</span><h1>${h1}</h1><p>${T?'Presupuesto antes de tocar nada, aviso por WhatsApp en cada paso, garantía escrita y recordatorio del próximo service.':'Recepción con comprobante y N.º de orden, diagnóstico, presupuesto que aprobás desde el celular, garantía escrita y aviso cuando está listo.'}</p>
<div class="ctas">${T?'<a class="btn acc" href="#turnos">Pedí tu turno</a>':''}<a class="btn ${T?'ghost':'acc'}" href="#seguimiento">Seguí tu ${esc(W.bien)}</a>${c.wa?`<a class="btn ghost" href="https://wa.me/${c.wa}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></div><div class="logo"><img src="${logo}" alt="${esc(c.name)}"></div></div></div>
<main>
<section id="seguimiento"><div class="wrap"><h2>Seguí tu ${esc(W.bien)}</h2><p class="lead">Con el número de orden (está en tu comprobante) y los últimos 4 números de tu WhatsApp.</p>
<div class="card"><div class="trk"><div><label for="tk-n">N.º de orden</label><input id="tk-n" inputmode="numeric" maxlength="8"></div><div><label for="tk-w">Últimos 4 del WhatsApp</label><input id="tk-w" inputmode="numeric" maxlength="4"></div><button class="btn acc" data-a="track">Consultar</button></div><div id="tk-r"></div></div></div></section>
${T?`<section id="turnos" style="background:#fff"><div class="wrap"><h2>Pedí tu turno</h2><p class="lead">Elegí el trabajo y el día: te mostramos sólo los horarios libres. Te confirmamos por WhatsApp.</p>
<div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))"><div><label for="tu-s">Trabajo</label><select id="tu-s">${c.svcs.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div><div><label for="tu-d">Día</label><select id="tu-d">${window.SRV_API.days().map(d=>`<option value="${d}">${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][new Date(d+'T12:00:00').getDay()]} ${d.split('-').reverse().slice(0,2).join('/')}</option>`).join('')}</select></div>
<div><label for="tu-p">Patente</label><input id="tu-p" maxlength="10" placeholder="AB 123 CD" style="text-transform:uppercase"></div><div><label for="tu-a">Marca, modelo y año</label><input id="tu-a" maxlength="40" placeholder="Fiat Cronos 2022"></div><div><label for="tu-n">Nombre y apellido</label><input id="tu-n" maxlength="50"></div><div><label for="tu-w">WhatsApp</label><input id="tu-w" inputmode="tel" maxlength="20"></div></div>
<label style="margin-top:12px">Horarios libres</label><div class="slots" id="tu-h"></div><div class="ctas"><button class="btn acc" data-a="turno">Pedir turno</button></div><div id="tu-r"></div></div></div></section>`:''}
<section id="servicios"><div class="wrap"><h2>Servicios</h2><p class="lead">Precios de referencia con IVA: el presupuesto final te lo pasamos antes de empezar.</p><div class="grid">${c.svcs.map(s=>`<div class="card svc"><small>${esc(s.area)}</small><b>${esc(s.name)}</b><small>${s.min} min aprox.${s.gar?' · garantía '+s.gar+' mes(es)':''}</small><div class="price">desde $ ${Math.round(s.price).toLocaleString('es-AR')}</div></div>`).join('')}</div></div></section>
<section id="tienda" style="background:#fff"><div class="wrap"><h2>Tienda</h2><p class="lead">${T?'Lubricantes por litro o envase, filtros, repuestos y accesorios. Retiralo, pedí la colocación o te lo enviamos.':'Repuestos y accesorios con garantía. Retiralo o te lo enviamos.'}</p><div class="chips" id="tn-c"></div><div class="grid" id="tn-g"></div></div></section>
<section id="club"><div class="wrap"><h2>Club de clientes</h2><p class="lead">Sumá sellos con cada ${T?'service':'reparación'} y llevate premios. Sin costo.</p><div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))"><div><label for="cj-n">Nombre y apellido</label><input id="cj-n" maxlength="50"></div><div><label for="cj-w">WhatsApp</label><input id="cj-w" inputmode="tel" maxlength="20"></div><div><label for="cj-b">Fecha de nacimiento</label><input id="cj-b" type="date"></div><div><label for="cj-d">DNI</label><input id="cj-d" inputmode="numeric" maxlength="9"></div></div><label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:500"><input type="checkbox" id="cj-c" style="width:auto;min-height:0" checked> Acepto recibir avisos por WhatsApp (soy mayor de 18)</label><div class="ctas"><button class="btn acc" data-a="club">Sumarme al Club</button></div><div id="cj-m"></div></div></div></section>
</main>
<footer><div class="wrap"><p><b>${esc(c.name)}</b> · ${esc(c.subT)} · ${esc(c.address||'')}</p><p>Demo de evaluación: precios, órdenes y clientes son de ejemplo.</p><p>Desarrollado por <b>VINCULAR BUSINESS</b> · Celular (387) 4484132 · vincularbusiness@gmail.com</p><p id="acc"><button class="btn sm" data-a="panel">🔒 Acceso del equipo</button></p></div></footer>
<div class="bar" id="cb" hidden><div class="wrap"><span id="cb-t" style="flex:1;min-width:160px"></span><select id="cb-m" aria-label="Entrega"><option value="retiro">Retiro en el local</option>${T?'<option value="colocacion">Con colocación en el taller</option>':''}<option value="envio">Envío a domicilio</option></select><input id="cb-d" placeholder="Dirección de entrega" hidden maxlength="90"><button class="btn sm" data-a="cclear">Vaciar</button><button class="btn sm acc" data-a="csend">Enviar pedido por WhatsApp</button></div></div>
<script>(function(){'use strict';var P=null,R=null;try{P=window.parent.SRV_API;R=window.parent.RAVE_API;}catch(e){}if(!P)return;
var $=function(s){return document.querySelector(s);},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var money=function(v){return '$ '+Math.round(v).toLocaleString('es-AR');};var C=P.ctx(),cart={},cat='',hsel=null;
function track(n,w){var r=P.track(n,w),o=$('#tk-r');if(!r.ok){o.innerHTML='<p class="msg err">'+esc(r.msg)+'</p>';return;}
 var cur=C.est.map(function(e){return e[0];}).indexOf(r.st);var steps=C.est.filter(function(e){return e[0]!=='rechazado';}).map(function(e,i){return '<span class="'+(e[0]===r.st?'on':i<cur?'ok':'')+'">'+esc(e[1])+'</span>';}).join('');
 o.innerHTML='<h3 style="margin:14px 0 4px">Orden N.º '+r.n+' · '+esc(r.stT)+'</h3><p style="margin:0;color:#64748b">'+esc(r.bien)+' · ingresó el '+esc(r.ingreso)+' · '+esc(r.falla)+'</p><div class="steps">'+steps+'</div>'+(r.diag?'<p><b>Diagnóstico:</b> '+esc(r.diag)+'</p>':'')+
  (r.items.length?'<table><tbody>'+r.items.map(function(i){return '<tr><td>'+esc(i.name)+(i.qty!==1?' × '+String(i.qty).replace('.',','):'')+'</td><td class="r">'+money(i.imp)+'</td></tr>';}).join('')+'<tr><td><b>Total</b></td><td class="r"><b>'+money(r.total)+'</b></td></tr></tbody></table>':'')+
  (r.st==='presu'?'<div class="ctas"><button class="btn acc" data-a="aprobar">✓ Aprobar el presupuesto</button><button class="btn" data-a="rechazar">No, gracias</button></div>':'')+
  (r.prox?'<p><b>Próximo service:</b> '+r.prox.km.toLocaleString('es-AR')+' km o el '+r.prox.f.split('-').reverse().join('/')+'</p>':'')+(r.gar.length?'<p><b>Garantía:</b> '+r.gar.map(function(g){return esc(g.name)+' hasta el '+g.hasta.split('-').reverse().join('/');}).join(' · ')+'</p>':'')+'<div id="tk-a"></div>';}
function slots(){var o=$('#tu-h');if(!o)return;var L=P.libres($('#tu-d').value);hsel=null;o.innerHTML=L.length?L.map(function(h){return '<button class="btn sm" data-h="'+h+'">'+h+':00</button>';}).join(''):'<span style="color:#64748b">No quedan horarios ese día.</span>';}
function prods(){var cats=[];C.prods.forEach(function(p){if(cats.indexOf(p.cat)<0)cats.push(p.cat);});$('#tn-c').innerHTML=['<button class="'+(cat?'':'on')+'" data-c="">Todo</button>'].concat(cats.map(function(c){return '<button class="'+(cat===c?'on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>';})).join('');
 $('#tn-g').innerHTML=C.prods.filter(function(p){return !cat||p.cat===cat;}).map(function(p){var st={ok:'Disponible',low:'Últimas unidades',no:'Sin stock'}[p.st];var q=cart[p.id]||0;
  return '<div class="card svc"><small>'+esc(p.cat)+'</small><b>'+esc(p.name)+'</b><small>'+esc(p.sub)+(p.gar?' · garantía '+p.gar+' meses':'')+'</small><div class="price">'+money(p.price)+(p.unit==='l'?' /litro':'')+'</div><div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:8px"><span class="st '+p.st+'">'+st+'</span>'+(p.st==='no'?'':'<span>'+(q?'<button class="btn sm" data-m="'+p.id+'" aria-label="Quitar">−</button> <b>'+String(q).replace('.',',')+(p.unit==='l'?' L':'')+'</b> ':'')+'<button class="btn sm acc" data-p="'+p.id+'" aria-label="Agregar">+</button></span>')+'</div></div>';}).join('');
 var n=Object.keys(cart).length,t=Object.keys(cart).reduce(function(a,id){var p=C.prods.filter(function(x){return x.id===id;})[0];return a+(p?p.price*cart[id]:0);},0);$('#cb').hidden=!n;$('#cb-t').textContent=n+' artículo(s) · '+money(t);}
document.addEventListener('click',function(e){var el=e.target.closest('[data-a],[data-h],[data-c],[data-p],[data-m]');if(!el)return;
 if(el.dataset.h){hsel=+el.dataset.h;$$('#tu-h button').forEach(function(b){b.classList.toggle('on',b===el);});return;}
 if(el.dataset.c!==undefined&&el.closest('#tn-c')){cat=el.dataset.c;prods();return;}
 if(el.dataset.p){var p=C.prods.filter(function(x){return x.id===el.dataset.p;})[0];cart[p.id]=(cart[p.id]||0)+(p.unit==='l'?1:1);prods();return;}
 if(el.dataset.m){cart[el.dataset.m]--;if(cart[el.dataset.m]<=0)delete cart[el.dataset.m];prods();return;}
 var a=el.dataset.a;
 if(a==='track')track($('#tk-n').value,$('#tk-w').value);
 if(a==='aprobar'||a==='rechazar'){var r=P.approve($('#tk-n').value,$('#tk-w').value,a==='aprobar');track($('#tk-n').value,$('#tk-w').value);var m=$('#tk-a');if(m)m.innerHTML='<p class="msg '+(r.ok?'ok':'err')+'">'+esc(r.msg)+'</p>';}
 if(a==='turno'){var o=$('#tu-r');if(!hsel){o.innerHTML='<p class="msg err">Elegí un horario.</p>';return;}var r2=P.turno({svc:$('#tu-s').value,day:$('#tu-d').value,h:hsel,pat:$('#tu-p').value,auto:$('#tu-a').value,name:$('#tu-n').value,tel:$('#tu-w').value});
  o.innerHTML='<p class="msg '+(r2.ok?'ok':'err')+'">'+esc(r2.msg)+(r2.ok&&r2.wa?' <a href="'+esc(r2.wa)+'" target="_blank" rel="noopener">Avisar por WhatsApp</a>':'')+'</p>';if(r2.ok)slots();}
 if(a==='club'){if(!R||!R.clubJoin)return;var r3=R.clubJoin({nombre:$('#cj-n').value,whatsapp:$('#cj-w').value,cumple:$('#cj-b').value,dni:$('#cj-d').value,comm:$('#cj-c').checked});$('#cj-m').innerHTML='<p class="msg '+(r3.ok?'ok':'err')+'">'+esc(r3.msg)+'</p>';}
 if(a==='cclear'){cart={};prods();}
 if(a==='csend'){var md=$('#cb-m').value,dir=$('#cb-d').value.trim();if(md==='envio'&&dir.length<5){alert('Escribí la dirección de entrega.');return;}
  var txt='Hola! Quiero hacer este pedido:\\n'+Object.keys(cart).map(function(id){var p=C.prods.filter(function(x){return x.id===id;})[0];return '• '+p.name+' × '+String(cart[id]).replace('.',',')+(p.unit==='l'?' L':'');}).join('\\n')+'\\nEntrega: '+{retiro:'retiro en el local',colocacion:'con colocación en el taller',envio:'envío a '+dir}[md];
  window.open('https://wa.me/'+C.wa+'?text='+encodeURIComponent(txt),'_blank','noopener');cart={};prods();}
 if(a==='panel'){try{if(R&&R.openPanel)R.openPanel();}catch(x){}}});
document.addEventListener('change',function(e){if(e.target.id==='tu-d')slots();if(e.target.id==='cb-m')$('#cb-d').hidden=e.target.value!=='envio';});
prods();slots();var m=/orden=(\\d+)/.exec(window.parent.location.hash||'');if(m){$('#tk-n').value=m[1];setTimeout(function(){var s=document.getElementById('seguimiento');if(s)s.scrollIntoView();$('#tk-w').focus();},300);}
})();<\/script></body></html>`;}
if(typeof buildPubDoc==='function'){const _bp=buildPubDoc;buildPubDoc=function(){const h=_bp.apply(this,arguments);if(/^#(mitarjeta|tarjeta|sello=)/.test(location.hash||''))return h;
 const k=/<script>window\.__QS=[\s\S]*?<\/script><link rel="canonical" href="[^"]*">/.exec(h);return doc(k?k[0]:'');};}
})();
