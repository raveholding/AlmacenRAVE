/* ===== est-z · Capa ESTACIONAMIENTO · web pública e integración con la demo (V27.83) =====
   Web: tarifas al día (salen de la misma función de tarifa), cocheras libres ahora, mensuales y servicios del lavadero/taller, consulta del
   ticket por número y patente («¿cuánto debo?»), «Acceso del equipo» y doble clic en el logo. Integración: sección «Playa» en la barra,
   ingreso con un toque (encargado y cabina), la cabina entra directo al mapa, acento cian sin el naranja #FF841A. Sin push. */
(function(){if(typeof isEstBuild!=='function'||!isEstBuild()||!window.EST||!window.VBR)return;
const X=window.EST,V=window.VBR,D=X.D,esc0=V.esc;const ACC='#0e7490';
window.EST_API={
 ctx:()=>{const T=D().cfg.tar;return{tipos:X.TIPOS,T,libres:Object.keys(X.TIPOS).map(t=>[t,D().coch.filter(c=>c.tipo===t&&!c.man&&!c.fija&&!X.tkDe(c.id)).length]),
  serv:S.products.filter(p=>p.estLoc&&p.active).map(p=>({name:p.name,price:p.price/100,loc:(D().loc.find(l=>l.id===p.estLoc)||{}).nombre||''}))};},
 consulta:(n,pat)=>{const t=D().tk.find(x=>String(x.n)===String(n).replace(/\D/g,''));if(!t||X.patN(t.pat)!==X.patN(pat))return{ok:false,msg:'No encontramos ese ticket con esa patente.'};
  if(t.st!=='adentro')return{ok:true,msg:'Ese ticket ya salió ('+fmtDT(t.out)+').'};if(t.mens)return{ok:true,msg:'Sos mensual: no pagás por hora.'};
  const r=X.tarifa(t.tipo,now()-t.in,t.modo);return{ok:true,msg:'Ingresaste '+fmtDT(t.in)+' · '+X.durTxt(r.min)+' · a pagar hoy: '+money(r.tot)+(t.serv&&t.serv.length?' + servicios':'')+'.'};}};
V.pubHook(inj=>{const c=window.EST_API.ctx();const T=c.T;const m=v=>money(v);
 const fila=(k,t)=>`<tr><td>${esc0(t)}</td>${Object.keys(X.TIPOS).map(tp=>`<td class="r">${m(T[k][tp])}</td>`).join('')}</tr>`;
 const sec=`<section id="tarifas"><div class="wrap"><h2>Tarifas</h2><p class="lead">Primera hora y fracciones de 30 minutos, con ${T.tol} minutos de tolerancia y tope por día. Precios con IVA (ejemplo).</p>
 <div class="card" style="overflow:auto"><table><thead><tr><th></th>${Object.values(X.TIPOS).map(n=>`<th class="r">${esc0(n)}</th>`).join('')}</tr></thead><tbody>${fila('hora','Primera hora')}${fila('frac','Cada 30 min')}${fila('tope','Tope diario')}${fila('dia','Por día (24 h)')}${fila('noche','Nocturna')}</tbody></table><p style="color:var(--mut);font-size:14px">Ticket perdido: recargo de ${m(T.perdido)}.</p></div></div></section>
 <section id="libres" style="background:#fff"><div class="wrap"><h2>Cocheras libres ahora</h2><div class="grid">${c.libres.map(([t,n])=>`<div class="card"><small>${esc0(X.TIPOS[t])}</small><b>${n} libre${n===1?'':'s'}</b></div>`).join('')}</div></div></section>
 <section id="mensuales"><div class="wrap"><h2>Cocheras mensuales</h2><p class="lead">Cochera fija o rotativa, sin pagar por hora. Pagás la cuota del mes y entrás y salís cuando quieras.</p><div class="grid"><div class="card"><b>Rotativa</b><div class="price">${m(75000)} / mes</div><small>Ejemplo</small></div><div class="card"><b>Cochera fija</b><div class="price">${m(95000)} / mes</div><small>Ejemplo</small></div></div></div></section>
 <section id="servicios" style="background:#fff"><div class="wrap"><h2>Lavadero y taller</h2><p class="lead">Dejá el auto y te lo devolvemos limpio. Se paga junto con la salida.</p><div class="grid">${c.serv.map(s=>`<div class="card"><small>${esc0(s.loc)}</small><b>${esc0(s.name)}</b><div class="price">${m(s.price*100)}</div></div>`).join('')}</div></div></section>
 <section id="ticket"><div class="wrap"><h2>¿Cuánto debo?</h2><p class="lead">Con el número de ticket y la patente.</p><div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))"><div><label for="ct-n">N.º de ticket</label><input id="ct-n" inputmode="numeric"></div><div><label for="ct-p">Patente</label><input id="ct-p" style="text-transform:uppercase"></div></div><div class="ctas"><button class="btn acc" id="ct-b">Consultar</button></div><div id="ct-r"></div></div></div></section>`;
 const js=`<script>(function(){var P=null;try{P=window.parent.EST_API;}catch(e){}if(!P)return;document.getElementById('ct-b').addEventListener('click',function(){var r=P.consulta(document.getElementById('ct-n').value,document.getElementById('ct-p').value);var o=document.getElementById('ct-r');o.textContent='';var d=document.createElement('p');d.className='msg '+(r.ok?'ok':'err');d.textContent=r.msg;o.appendChild(d);});})();<\/script>`;
 return V.web({titulo:'Estacionamiento',acento:ACC,kick:'Playa de estacionamiento · Salta Capital',h1:'Estacioná tranquilo,<br><em>por hora, día o mes.</em>',bajada:'Cocheras para autos, camionetas, motos y colectivos, con lavadero y taller en el mismo lugar. Ticket con QR y tarifa transparente.',
  ctas:'<a class="btn acc" href="#tarifas">Ver tarifas</a><a class="btn ghost" href="#mensuales">Cocheras mensuales</a>',nav:[['tarifas','Tarifas'],['libres','Lugares libres'],['mensuales','Mensuales'],['servicios','Lavadero'],['ticket','Mi ticket']],secciones:sec,script:js},inj);});
V.integrar({sec:'Playa',pantallas:['estmapa','esttick','estmens','esthot','estloc','esttar'],extra:['personal','tareas','rrhh','portal','vales','crm'],acento:ACC,
 emo:{estmapa:'🅿️',esttick:'🎫',estmens:'📅',esthot:'🏨',estloc:'🧽',esttar:'💲'},
 desc:{estmapa:'Las 42 cocheras por zona: ingreso, salida y cobro.',esttick:'Tickets de hoy y el historial, con búsqueda por patente.',estmens:'Abonos mensuales, cuotas y morosos.',esthot:'Salidas a cuenta, convenios y factura del período.',estloc:'Cobros por cuenta y orden, canon y rendición.',esttar:'Hora, fracción, tope, día, nocturna y ticket perdido.'},
 qs:{esttar:'Sistema'},login:[['supervisor','Encargado: todo menos administración'],['mostrador','Cabina: ingresos, salidas y caja']],
 home:u=>u&&u.role==='mostrador'?'estmapa':''});
})();
