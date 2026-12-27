/* ===== V27.67 · Detalle de «Cajas cerradas» con diseño profesional + mensaje de WhatsApp ordenado =====
   Capa: no cambia cómo se cierra la caja, el sello ni los datos guardados. Sólo cómo se muestra el detalle de un cierre
   y el texto que se copia / se manda por WhatsApp (antes era el informe crudo, ahora un resumen claro). */
(function(){
if(typeof A==='undefined'||typeof modal!=='function'||!A.clview||typeof verifyClosure==='undefined')return;
const CSS=`
.dlg[aria-label^="Cierre de caja"]{width:min(980px,96vw);max-height:96vh}
.dlg[aria-label^="Cierre de caja"]{display:flex;flex-direction:column;overflow:hidden;padding:0}
.dlg[aria-label^="Cierre de caja"]>h3{padding:1rem 1.4rem .3rem;margin:0}
.dlg[aria-label^="Cierre de caja"]>.mb{flex:1;min-height:0;overflow:auto;padding:.7rem 1.4rem}
.dlg[aria-label^="Cierre de caja"]>.merr{padding:0 1.4rem}
.dlg[aria-label^="Cierre de caja"]>.mf{padding:.7rem 1.4rem;border-top:1px solid var(--line);margin:0}
.clp-head{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .6rem;margin-bottom:.9rem}
.clp-head .when{font-weight:700;font-size:1.02rem;margin-right:.3rem}
.clp-chip{display:inline-flex;align-items:center;gap:.3rem;padding:.2rem .65rem;border-radius:999px;border:1px solid var(--line);font-size:.8rem;font-weight:600;background:var(--card,transparent);white-space:nowrap}
.clp-chip.ok{border-color:rgba(46,160,90,.5);color:#2c8f55;background:rgba(46,160,90,.1)}
.clp-chip.bad{border-color:rgba(200,50,50,.55);color:#c0392b;background:rgba(200,50,50,.1)}
.clp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.7rem;margin-bottom:1rem}
.clp-k{border:1px solid var(--line);border-radius:14px;padding:.7rem .85rem;background:var(--card,transparent)}
.clp-k small{display:block;font-size:.74rem;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);font-weight:600}
.clp-k b{display:block;font-family:Georgia,serif;font-size:1.45rem;line-height:1.25;margin-top:.15rem;white-space:nowrap}
.clp-k span{display:block;font-size:.78rem;color:var(--mut);margin-top:.1rem}
.clp-k.good{border-color:rgba(46,160,90,.5)}.clp-k.good b{color:#2c8f55}
.clp-k.warn{border-color:rgba(200,50,50,.55)}.clp-k.warn b{color:#c0392b}
.clp-pay{display:flex;flex-wrap:wrap;gap:.4rem;margin:0 0 1rem}
.clp-sec{border:1px solid var(--line);border-radius:14px;padding:.8rem 1rem;margin-bottom:.9rem;background:var(--card,transparent)}
.clp-sec>h3{margin:0 0 .6rem;font-size:.95rem;letter-spacing:.02em}
.clp-sec h3{margin:1.1rem 0 .45rem}.clp-sec>h3:first-child{margin-top:0}
.clp-sec .tw{overflow-x:auto}
.clp-sec table{width:100%}
.clp-sec thead th{font-size:.72rem;letter-spacing:.03em;text-transform:uppercase;white-space:normal;line-height:1.2;vertical-align:bottom}
.clp-sec td.r,.clp-sec th.r{text-align:right}
.clp-sec td.r,.clp-sec td b{white-space:nowrap}
.clp-sec td,.clp-sec th{padding:.45rem .55rem}
.clp-txt summary{cursor:pointer;font-weight:600;font-size:.9rem;padding:.2rem 0}
.clp-txt .rep{margin-top:.6rem;max-height:260px;overflow:auto}
.clp-acts{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.9rem;padding-top:.8rem;border-top:1px solid var(--line)}
.clp-acts .btn{min-height:42px}
.clp-acts .wa{background:#1f9d55;border-color:#1f9d55;color:#fff;font-weight:700}
@media(max-width:760px){.clp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.clp-k b{font-size:1.25rem}.dlg[aria-label^="Cierre de caja"]>.mb{padding:.8rem .9rem}}
#arq-prev.clp-live{font-family:inherit;font-size:.95rem;line-height:1.55;white-space:pre-wrap;border-style:dashed}
@media print{.clp-acts{display:none}}
.clp-day .row{gap:.5rem;align-items:center}.clp-day input[type=date]{max-width:170px}
.clp-uni{border:1px solid var(--gold,#C8963E);border-radius:14px;padding:.8rem .9rem;margin:0 0 1rem;background:var(--selbg,rgba(200,150,62,.07))}
.clp-uni h3{margin:0 0 .5rem}
`;
function style(){let st=document.getElementById('clp-css');if(!st){st=document.createElement('style');st.id='clp-css';document.head.appendChild(st);}if(st.textContent!==CSS)st.textContent=CSS;}
const E=s=>typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const num=v=>+v||0;const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const metName=m=>(typeof MET!=='undefined'&&MET[m])||m;
const cajaTxt=c=>{const b='Caja '+c.caja,n=String(c.regName||'').trim();return !n||n.toLowerCase()===b.toLowerCase()?b:(/^caja\b/i.test(n)?n:b+' · '+n);};
const zTxt=c=>c.zn&&typeof zLabel==='function'?zLabel(c.caja,c.zn):'';
function diffInfo(d){if(d.declared===null||d.declared===undefined)return{t:'—',s:'sin efectivo contado',cls:''};
 if(num(d.diff)===0)return{t:money(0),s:'Sin diferencia ✔',cls:'good'};
 return num(d.diff)>0?{t:money(d.diff),s:'Sobrante',cls:'warn'}:{t:'- '+money(Math.abs(d.diff)),s:'Faltante',cls:'warn'};}

function rubrosOf(d){if(d.owner&&d.rub&&typeof S!=='undefined'){return (S.rubros||[]).filter(r=>r.kind==='rubro'||r.kind==='archivado').map(r=>Object.assign({id:r.id,name:r.name},d.rub[r.id]||{})).filter(r=>num(r.sold));}
 return (d.reparte||[]).concat(d.otros||[]);}
/* ---- mensaje para WhatsApp / copiar: corto, con negritas de WhatsApp (*así*) · sirve para el cierre sellado y para el arqueo en vivo ---- */
/* V27.74 · mensaje compacto con TODOS los datos del informe original (mostrador, medios, cuenta corriente, vuelto,
   cada rubro con ingresos/egresos y caja física, fondo, liquidación, ganancia y reparto, efectivo y detalle de los rubros que no reparten) */
function waFrom(d,m){const nm=(S.tenant&&(S.tenant.name||S.tenant.legal))||'Mi negocio';const L=[];const P=t=>L.push(t);const nb=()=>{if(L.length&&L[L.length-1]!=='')P('');};
 const dia=(()=>{try{const k=typeof dkey==='function'?dkey(m.ts):'';return typeof DIAS!=='undefined'&&typeof dowOfKey==='function'&&k?DIAS[dowOfKey(k)]:'';}catch(e){return'';}})();
 P((m.live?'🧮 *ARQUEO DE CAJA*':'🔒 *CIERRE DE CAJA*')+' · '+nm);
 P('📅 '+fmtDT(m.ts)+(dia?' '+dia:'')+' · '+m.caja+(m.z?' · '+(/^z/i.test(String(m.z))?'':'Z ')+m.z:''));
 P('👤 '+(m.live?'Arqueó: ':'Cerró: ')+m.user);nb();
 P('💰 *Mostrador total:* '+money(num(d.total))+' ('+num(d.count)+' venta'+(num(d.count)===1?'':'s')+')');
 const bm=d.byMethod||{};Object.keys(bm).filter(k=>k!=='fiado'&&num(bm[k].gross)).forEach(k=>{const x=bm[k];P('   • '+metName(k)+' '+money(x.gross)+(num(x.n)>1?' ('+x.n+')':'')+(num(x.fee)>0?' · comisión −'+money(x.fee).replace('$ ','$ ')+' · neto '+money(x.gross-x.fee):''));});
 P('✅ *Cobrado real (entró):* '+money(num(d.cobrado)));
 if(num(d.aCtaCte)>0){P('📒 *A cuenta corriente (NO entró a caja):* '+money(d.aCtaCte));if(num(d.aFiado)>0)P('   Fiado '+money(d.aFiado)+' · Cuenta corriente '+money(num(d.aCC)));}
 if(num(d.vueltoTot)>0)P('↩️ Vuelto entregado: '+money(d.vueltoTot)+' (ya descontado del efectivo)');
 if(d.pend&&num(d.pend.n))P('⚠️ Cobros digitales sin confirmar: '+d.pend.n+' · '+money(num(d.pend.total)));
 if(num(d.detMissing))P('⚠️ Cobros digitales sin detalle del comprobante: '+d.detMissing);
 const R=rubrosOf(d).filter(Boolean);const own=r=>r.owner&&r.owner!==r.name;
 if(R.length){nb();P((d.reparte||[]).length?'📦 *Por rubro (cada rubro es una persona)*':'📦 *Por rubro*');
  R.forEach(r=>{P('▪️ *'+(own(r)?String(r.owner).toUpperCase()+' — ':'')+r.name+'*');
   P('   Vendió '+money(num(r.sold))+' · Ganancia '+money(num(r.profit)));
   if(num(r.ing)||num(r.egr))P('   Ingresos/egresos: '+(num(r.ing)?'+ '+money(r.ing):'')+(num(r.ing)&&num(r.egr)?' · ':'')+(num(r.egr)?'− '+money(r.egr):'')+' _(sólo caja física)_');
   if(r.fis!==undefined||r.cash!==undefined){P('   Efectivo '+money(num(r.cash))+(num(r.dig)?' · digital '+money(r.dig):'')+(num(r.fia)?' · a cta. cte. '+money(r.fia):''));P('   *Caja física: '+money(num(r.fis))+'*');}});}
 if(num(d.fondo))P('🏦 Fondo de apertura y traspasos (no son de ningún rubro): '+money(d.fondo));
 const RP=d.reparte||[];
 if(RP.length){const nmR=r=>r.owner||r.name;nb();P('🧾 *Liquidación*');
  const gv=RP.reduce((t,r)=>t+num(r.profit),0);P('   Ganancia de ventas: '+RP.map(r=>nmR(r)+' '+money(num(r.profit))).join(' + ')+' = *'+money(gv)+'*');
  const su=RP.reduce((t,r)=>t+num(r.sueldo),0);if(su)P('   − '+(d.empName?d.empName:'Empleado')+(num(d.hours)?' '+numAR(d.hours)+' hs × '+money(d.rate):'')+' = '+money(su)+' · '+RP.map(r=>'sueldo '+nmR(r)+' −'+money(num(r.sueldo))).join(' · '));
  const ga=RP.reduce((t,r)=>t+num(r.gastos),0);if(ga)P('   − Gastos '+money(ga)+(num(d.gAuto)&&num(d.gManual)?' (caja '+money(d.gAuto)+' + otros '+money(d.gManual)+')':num(d.gManual)?' (cargados en «Otros gastos del día»)':'')+' · '+RP.map(r=>nmR(r)+' −'+money(num(r.gastos))).join(' · '));
  const tt=RP.reduce((t,r)=>t+num(r.tax),0),ff=RP.reduce((t,r)=>t+num(r.falta),0);
  P('   − Impuestos del día '+money(tt)+' · se separan para cada uno: '+RP.map(r=>nmR(r)+' '+money(num(r.taxOwn!==undefined?r.taxOwn:r.tax))).join(' · '));
  if(ff>0)P('   ⚠️ '+(su+ga>gv?'El empleado y los gastos ('+money(su+ga)+') son más que la ganancia ('+money(gv)+'): revisá lo cargado':'La ganancia no alcanza para los impuestos: faltan '+money(ff)));
  const ns=d.netSum!==undefined?num(d.netSum):RP.reduce((t,r)=>t+num(r.final),0);
  nb();P('📈 *Lo que sobra (ganancia a medias):* '+money(ns));
  P('🤝 *Le corresponde (la mitad):* '+RP.map(r=>nmR(r)+' *'+money(num(r.final))+'*').join(' · '));
  if(RP.some(r=>num(r.sep)))P('💼 *Se lleva cada uno (su mitad + sus impuestos):* '+RP.map(r=>nmR(r)+' *'+money(num(r.lleva!==undefined?r.lleva:r.final))+'*').join(' · '));
  const OT=d.otros||[];if(OT.length)P('   '+OT.map(r=>r.name+(own(r)?' ('+r.owner+')':'')+' '+money(num(r.net!==undefined?r.net:r.profit))).join(' · '));}
 if(typeof accReportLines==='function'&&d.accts){const X=[];try{accReportLines(d.accts,(t)=>X.push(t));}catch(e){}const Y=X.filter(t=>t!==undefined);if(Y.some(t=>String(t).trim())){nb();Y.forEach(t=>P(String(t)));}}
 if(m.cajas&&m.cajas.length>1){nb();P('🏪 *Por caja*');
  m.cajas.forEach(k=>P('• *'+k.name+'*: ventas '+money(num(k.total))+' · esperado '+money(num(k.exp))+(k.decl!==null&&k.decl!==undefined?' · contado '+money(k.decl)+' · '+(num(k.diff)===0?'✔':(num(k.diff)>0?'sobra ':'falta ')+money(Math.abs(k.diff))):'')));}
 nb();P('💵 *Efectivo'+(m.cajas&&m.cajas.length>1?' (todas las cajas)':'')+'*');
 P('   Apertura '+money(num(d.opening))+' + ventas en efectivo '+money(num(d.cashSales))+(num(d.ing)?' + ingresos '+money(d.ing):'')+(num(d.egr)?' − egresos '+money(d.egr):'')+((num(d.tin)||num(d.tout))?' ± traspasos '+money(num(d.tin)-num(d.tout)):''));
 if(d.declared!==null&&d.declared!==undefined)P('   Esperado *'+money(num(d.expectedCash))+'* · contado *'+money(d.declared)+'* · '+(num(d.diff)===0?'✔ sin diferencia':(num(d.diff)>0?'⬆️ sobrante '+money(d.diff):'⚠️ faltante '+money(Math.abs(d.diff)))));
 else P('   Esperado *'+money(num(d.expectedCash))+'*'+(m.live?' · contado _todavía sin cargar_':''));
 /* detalle de lo vendido por los rubros que no reparten (ej. Panadería) */
 const rubOf=id=>(S.rubros||[]).find(x=>x.id===id);
 R.filter(r=>num(r.sold)>0&&d.rub&&d.rub[r.id]&&d.rub[r.id].items&&!(rubOf(r.id)||{}).reparte&&!(d.reparte||[]).some(x=>x.id===r.id)).forEach(r=>{nb();
  P('🧺 *'+r.name+(own(r)?' ('+r.owner+')':'')+'* — vendió '+money(num(r.sold)));const it=d.rub[r.id].items;Object.keys(it).forEach(k=>P('   • '+k+' x'+numAR(num(it[k].qty),3)+' — '+money(num(it[k].total))));});
 if(m.obs){nb();P('📝 '+m.obs);}
 if(m.hash){nb();P('🔐 Sello '+m.hash.slice(0,12)+'… '+(m.ok?'(verificado)':'(⚠️ ALTERADO)'));}
 nb();P('_Sistema VB · Vincular Business_');
 return L.join('\n');}
/* ---- V27.70 · cierre de varias cajas: todo junto (cierre unificado o mismo día) ---- */
function sessDay(c){const se=(S.sessions||[]).find(x=>x.id===c.sessId);return typeof dkey==='function'?dkey(se&&se.openedAt?se.openedAt:c.ts):'';}
function groupOf(c){if(c.union)return S.closures.filter(x=>x.union===c.union);return [c];}
function dayGroup(day){return S.closures.filter(x=>sessDay(x)===day);}
function mergeData(cls){if(cls.length===1)return cls[0].data||{};
 const D={total:0,count:0,cobrado:0,opening:0,cashSales:0,ing:0,egr:0,tin:0,tout:0,expectedCash:0,declared:0,diff:0,aCtaCte:0,aFiado:0,aCC:0,vueltoTot:0,fondo:0,detMissing:0,pend:{n:0,total:0},byMethod:{},movs:[],rub:{}};let anyDecl=false;
 cls.forEach(c=>{const d=c.data||{};['total','count','cobrado','opening','cashSales','ing','egr','tin','tout','expectedCash','aCtaCte','aFiado','aCC','vueltoTot','fondo','detMissing'].forEach(k=>D[k]+=num(d[k]));
  if(d.pend){D.pend.n+=num(d.pend.n);D.pend.total+=num(d.pend.total);}if(!D.empName&&d.empName&&num(d.sueldo)){D.empName=d.empName;D.hours=d.hours;D.rate=d.rate;D.gAuto=d.gAuto;D.gManual=d.gManual;}
  Object.keys(d.rub||{}).forEach(id=>{const it=(d.rub[id]||{}).items||{};const T=D.rub[id]||(D.rub[id]={items:{}});Object.keys(it).forEach(k=>{const x=T.items[k]||(T.items[k]={qty:0,total:0});x.qty+=num(it[k].qty);x.total+=num(it[k].total);});});
  if(d.declared!==null&&d.declared!==undefined){anyDecl=true;D.declared+=num(d.declared);D.diff+=num(d.diff);}
  Object.keys(d.byMethod||{}).forEach(k=>{const b=D.byMethod[k]||(D.byMethod[k]={gross:0,n:0,fee:0});b.gross+=num(d.byMethod[k].gross);b.n+=num(d.byMethod[k].n);b.fee+=num(d.byMethod[k].fee);});
  (d.movs||[]).forEach(mv=>D.movs.push(Object.assign({caja:cajaTxt(c)},mv)));});
 if(!anyDecl){D.declared=null;D.diff=0;}
 const u=(cls[0].data||{}).uni;
 if(u&&cls.every(c=>c.data&&c.data.uni&&c.data.uni.gid===u.gid)){D.reparte=u.reparte||[];D.otros=u.otros||[];D.pool=(cls[0].data||{}).pool;}
 else{const by={},ord=[];cls.forEach(c=>rubrosOf(c.data||{}).forEach(r=>{const k=r.id||r.name;let x=by[k];if(!x){x=by[k]={id:r.id,name:r.name,owner:r.owner,sold:0,profit:0,fis:0,ing:0,egr:0,cash:0,dig:0,fia:0};ord.push(k);}
   ['sold','profit','fis','ing','egr','cash','dig','fia'].forEach(f=>x[f]+=num(r[f]));}));D.reparte=[];D.otros=ord.map(k=>by[k]);}
 return D;}
function cajasOf(cls){return cls.map(c=>{const d=c.data||{};return{name:cajaTxt(c),total:d.total,exp:d.expectedCash,decl:d.declared,diff:d.diff};});}
const waText=c=>{const g=groupOf(c);if(g.length>1){const last=g[g.length-1];return waFrom(mergeData(g),{ts:last.ts,caja:'Cierre unificado · '+g.map(cajaTxt).join(' + '),z:'',user:last.user,cajas:cajasOf(g),obs:last.obs});}
 return waFrom(c.data||{},{ts:c.ts,caja:cajaTxt(c),z:zTxt(c),user:c.user,hash:c.hash,ok:verifyClosure(c),obs:c.obs});};
const dayText=day=>{const g=dayGroup(day);if(!g.length)return'';const last=g[g.length-1];const users=[...new Set(g.map(c=>c.user))].join(', ');
 return waFrom(mergeData(g),{ts:last.ts,caja:g.length>1?'Resumen del día · '+g.length+' cierres ('+[...new Set(g.map(cajaTxt))].join(' + ')+')':cajaTxt(last),z:'',user:users,cajas:cajasOf(g)}).replace('🔒 *CIERRE DE CAJA*','📊 *RESUMEN DEL DÍA*');};

/* ---- arqueo en vivo (antes de cerrar): mismo mensaje en la vista previa, WhatsApp, copiar y correo ---- */
const liveText=c=>waFrom(c.a,{live:true,ts:now(),caja:(c.s.regName||('Caja '+c.s.caja)),z:'',user:user.name,obs:(c.inp&&c.inp.notes)||''});
const wa2html=t=>E(t).replace(/\*([^*\n]+)\*/g,'<b>$1</b>').replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,]|$)/g,'$1<i>$2</i>');
const plain=t=>t.replace(/\*([^*\n]+)\*/g,'$1').replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,]|$)/g,'$1$2');
if(typeof arqCtx==='function'&&typeof arqPreview==='function'){
 const _ap=arqPreview;
 arqPreview=function(){_ap.apply(this,arguments);try{const c=arqCtx();const p=document.getElementById('arq-prev');if(c&&p){style();p.className='rep clp-live';p.innerHTML=wa2html(liveText(c));}}catch(e){}};
 A.arqCopy=()=>{const c=arqCtx();if(c){copyText(liveText(c));audit('ARQUEO_COPIAR','');}};
 A.arqWa=()=>{const c=arqCtx();if(c){audit('ARQUEO_WHATSAPP','wa.me');openExternal(waLink(liveText(c),S.tenant.waReport));}};
 A.arqWeb=()=>{const c=arqCtx();if(c){audit('ARQUEO_WHATSAPP_WEB','');openExternal('https://web.whatsapp.com/send?text='+encodeURIComponent(liveText(c)));}};
 A.arqMail=()=>{const c=arqCtx();if(c){audit('ARQUEO_CORREO','mailto');location.href='mailto:?subject='+encodeURIComponent('Cierre de caja '+dmy(dkey(now())))+'&body='+encodeURIComponent(plain(liveText(c)));}};
}

/* ---- detalle ---- */
A.clview=el=>{const c=S.closures.find(x=>x.id===el.dataset.id);if(!c)return;const ok=verifyClosure(c);const d=c.data||{};style();
 const df=diffInfo(d);
 const tables=d.owner&&typeof ownerTablesHTML==='function'?ownerTablesHTML(d):(d.reparte&&d.reparte[0]&&d.reparte[0].fis!==undefined&&typeof arqTablesHTML==='function'?arqTablesHTML(d):'');
 const bm=d.byMethod||{};
 const pay=!d.owner?Object.keys(bm).filter(m=>num(bm[m].gross)).map(m=>`<span class="clp-chip">${E(metName(m))} <b>${money(bm[m].gross)}</b></span>`).join(''):'';
 const movs=(d.movs||[]);
 const html=`<div class="clp-head"><span class="when">${E(cap(new Date(c.ts).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})))} · ${E(new Date(c.ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'}))}</span>
 <span class="clp-chip">${E(cajaTxt(c))}</span>${zTxt(c)?`<span class="clp-chip">Corte ${E(zTxt(c))}</span>`:''}<span class="clp-chip">Cerró ${E(c.user)}</span>
 <span class="clp-chip ${ok?'ok':'bad'}" title="SHA-256 ${E(c.hash)}">${ok?'✔ Sello verificado':'⚠ Sello alterado'} · ${E(c.hash.slice(0,10))}…</span></div>
 <div class="clp-kpis"><div class="clp-k"><small>Ventas</small><b>${money(d.total)}</b><span>${num(d.count)} venta${num(d.count)===1?'':'s'} · cobrado ${money(d.cobrado)}</span></div>
 <div class="clp-k"><small>Efectivo esperado</small><b>${money(d.expectedCash)}</b><span>apertura ${money(d.opening)}</span></div>
 <div class="clp-k"><small>Efectivo contado</small><b>${d.declared===null||d.declared===undefined?'—':money(d.declared)}</b><span>lo que había en el cajón</span></div>
 <div class="clp-k ${df.cls}"><small>Diferencia</small><b>${df.t}</b><span>${df.s}</span></div></div>
 ${pay?`<div class="clp-pay">${pay}</div>`:''}
 ${tables?`<div class="clp-sec">${tables}</div>`:''}
 <div class="clp-sec"><h3>Ingresos y egresos de caja${movs.length?` (${movs.length})`:''}</h3><div class="tw"><table><tbody>${movs.map(m=>`<tr><td>${hm(m.ts)}</td><td>${E(m.type)}</td>${d.owner?'':`<td>${E(m.rubro)}</td>`}<td>${E(m.concept)}</td><td class="r">${money(m.amount)}</td></tr>`).join('')||'<tr><td class="mut">Sin movimientos en este turno.</td></tr>'}</tbody></table></div></div>
 ${typeof xferAfterHTML==='function'?xferAfterHTML(c):''}
 <div class="clp-sec"><h3>Notas de revisión <span class="sm mut" style="font-weight:400">(sólo se agregan)</span></h3>${(c.notes||[]).map(n=>`<p class="sm">${fmtDT(n.ts)} · ${E(n.user)}: ${E(n.text)}</p>`).join('')||'<p class="sm mut">Sin notas.</p>'}<label for="cn">Agregar nota</label><input id="cn" maxlength="200" placeholder="Ej.: faltante revisado con el encargado"></div>
 <details class="clp-sec clp-txt"><summary>Ver informe completo (texto sellado)</summary><div class="rep">${E(c.text)}</div></details>
 <div class="clp-acts"><button class="btn wa" data-act="clwa" data-id="${c.id}">Enviar por WhatsApp</button><button class="btn" data-act="clcopy" data-id="${c.id}">Copiar resumen</button><button class="btn" data-act="clsales" data-id="${c.id}">Ver ventas del turno</button>${typeof expBtn==='function'?expBtn('cierre',c.id):''}<button class="btn" onclick="window.print()">Imprimir</button></div>`;
 modal('Cierre de caja '+fmtDT(c.ts),html,{okText:'Guardar nota',onOk:()=>{const t=val('cn').trim();if(t){c.notes.push({ts:now(),user:user.name,text:t});audit('NOTA_CIERRE',t);save();}}});};
A.clcopy=el=>{const c=S.closures.find(x=>x.id===el.dataset.id);c&&copyText(waText(c));};
A.clwa=el=>{const c=S.closures.find(x=>x.id===el.dataset.id);if(c){audit('CIERRE_WHATSAPP','wa.me');openExternal(waLink(waText(c),S.tenant.waReport));}};
function rubTableHTML(D){const R=rubrosOf(D).filter(r=>num(r.sold)||num(r.fis)||num(r.ing)||num(r.egr));if(!R.length)return'<p class="sm mut">Sin ventas por rubro.</p>';const hasF=R.some(r=>r.fis!==undefined);
 const T=f=>R.reduce((t,r)=>t+num(r[f]),0);
 return`<div class="tw"><table data-nosort><thead><tr><th>Rubro</th><th class="r">Vendió</th><th class="r">Ganancia</th>${hasF?'<th class="r">Caja física</th>':''}</tr></thead><tbody>${R.map(r=>`<tr><td><b>${E(r.name)}</b>${r.owner&&r.owner!==r.name?`<div class="sm mut">${E(r.owner)}</div>`:''}</td><td class="r">${money(num(r.sold))}</td><td class="r">${money(num(r.profit))}</td>${hasF?`<td class="r">${money(num(r.fis))}</td>`:''}</tr>`).join('')}</tbody><tfoot><tr><th>Total</th><th class="r">${money(T('sold'))}</th><th class="r">${money(T('profit'))}</th>${hasF?`<th class="r">${money(T('fis'))}</th>`:''}</tr></tfoot></table></div>`;}
function cajasTableHTML(cls){return`<div class="tw"><table data-nosort><thead><tr><th>Caja</th><th>Cerró</th><th class="r">Ventas</th><th class="r">Esperado</th><th class="r">Contado</th><th class="r">Diferencia</th></tr></thead><tbody>${cls.map(c=>{const d=c.data||{};const df=diffInfo(d);return`<tr><td><b>${E(cajaTxt(c))}</b><div class="sm mut">${E(hm(c.ts))}</div></td><td>${E(c.user)}</td><td class="r">${money(num(d.total))}</td><td class="r">${money(num(d.expectedCash))}</td><td class="r">${d.declared===null||d.declared===undefined?'—':money(d.declared)}</td><td class="r ${num(d.diff)<0?'neg':''}">${df.t}</td></tr>`;}).join('')}</tbody></table></div>`;}
function groupHTML(cls,title){const D=mergeData(cls);const df=diffInfo(D);
 return`<div class="clp-kpis"><div class="clp-k"><small>Ventas</small><b>${money(num(D.total))}</b><span>${num(D.count)} venta${num(D.count)===1?'':'s'} · cobrado ${money(num(D.cobrado))}</span></div>
 <div class="clp-k"><small>Efectivo esperado</small><b>${money(num(D.expectedCash))}</b><span>${cls.length} caja${cls.length===1?'':'s'}</span></div>
 <div class="clp-k"><small>Efectivo contado</small><b>${D.declared===null?'—':money(D.declared)}</b><span>suma de los cajones</span></div>
 <div class="clp-k ${df.cls}"><small>Diferencia</small><b>${df.t}</b><span>${df.s}</span></div></div>
 <div class="clp-pay">${Object.keys(D.byMethod||{}).filter(m=>num(D.byMethod[m].gross)).map(m=>`<span class="clp-chip">${E(metName(m))} <b>${money(D.byMethod[m].gross)}</b></span>`).join('')}</div>
 <h3>Por rubro${title?' · '+E(title):''}</h3>${rubTableHTML(D)}${cls.length>1?`<h3 style="margin-top:1rem">Por caja</h3>${cajasTableHTML(cls)}`:''}`;}
/* detalle: si la caja se cerró junto con otras, arriba va el total de todas */
{const _cv=A.clview;A.clview=el=>{_cv(el);try{const c=S.closures.find(x=>x.id===el.dataset.id);const g=c?groupOf(c):[];if(g.length<2)return;const mb=document.querySelector('.dlg[aria-label^="Cierre de caja"] .mb');if(!mb)return;
 mb.insertAdjacentHTML('afterbegin',`<div class="clp-uni"><h3>Cierre unificado · ${g.length} cajas (${E(g.map(cajaTxt).join(' + '))})</h3>${groupHTML(g)}<p class="sm mut" style="margin:.5rem 0 0">Abajo, el detalle de esta caja sola. «Enviar por WhatsApp» manda el total de todas las cajas.</p></div>`);mb.scrollTop=0;setTimeout(()=>{mb.scrollTop=0;},60);}catch(e){}};}
/* Historial cerrado: resumen del día con todas las cajas */
let dayF='';
function lastDay(){const L=S.closures||[];return L.length?sessDay(L[L.length-1]):(typeof dkey==='function'?dkey(now()):'');}
function dayCardHTML(){if(!(S.closures||[]).length)return'';style();const day=dayF||lastDay();const g=dayGroup(day);
 return`<div class="card clp-day"><div class="row"><h3 class="sp">Resumen del día · todas las cajas</h3><label class="sm" for="clp-day">Día</label><input type="date" id="clp-day" value="${E(day)}"></div>
 ${g.length?groupHTML(g)+`<div class="clp-acts"><button class="btn wa" data-act="cldaywa">Enviar resumen por WhatsApp</button><button class="btn" data-act="cldaycopy">Copiar resumen</button></div>`:'<p class="mut">No hay cierres ese día.</p>'}
 <p class="sm mut" style="margin:.6rem 0 0">Junta todos los cierres de las cajas abiertas ese día (un turno que pasa la medianoche cuenta para el día en que abrió).</p></div>`;}
A.cldaywa=()=>{const t=dayText(dayF||lastDay());if(t){audit('CIERRE_DIA_WHATSAPP','wa.me');openExternal(waLink(t,S.tenant.waReport));}};
A.cldaycopy=()=>{const t=dayText(dayF||lastDay());t&&copyText(t);};
if(typeof SCREENS!=='undefined'&&SCREENS.cierres){const sc=SCREENS.cierres,_r=sc.render,_a=sc.after;
 sc.render=function(){const h=_r.apply(this,arguments);try{const c=dayCardHTML();if(!c)return h;const i=h.indexOf('<div class="card">');return i<0?h+c:h.slice(0,i)+c+h.slice(i);}catch(e){return h;}};
 sc.after=function(){_a&&_a.apply(this,arguments);const d=document.getElementById('clp-day');d&&d.addEventListener('change',e=>{dayF=e.target.value;rerender();});};}
window.clWaText=waText;window.clDayText=dayText;
})();
