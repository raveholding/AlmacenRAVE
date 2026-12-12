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
function waFrom(d,m){const nm=(S.tenant&&(S.tenant.name||S.tenant.legal))||'Mi negocio';const L=[];
 L.push((m.live?'🧮 *ARQUEO DE CAJA*':'🔒 *CIERRE DE CAJA*')+' · '+nm);
 L.push('📅 '+fmtDT(m.ts)+'  ·  '+m.caja+(m.z?'  ·  Corte Z '+m.z:''));
 L.push('👤 '+(m.live?'Arqueó: ':'Cerró: ')+m.user);L.push('');
 L.push('💰 *Ventas:* '+money(d.total)+' ('+num(d.count)+' venta'+(num(d.count)===1?'':'s')+')');
 L.push('✅ *Cobrado real:* '+money(d.cobrado));
 const bm=d.byMethod||{};Object.keys(bm).filter(k=>num(bm[k].gross)).forEach(k=>L.push('      • '+metName(k)+': '+money(bm[k].gross)+(k==='fiado'?' (no entró a caja)':'')));
 const R=rubrosOf(d).filter(r=>r&&(num(r.sold)||num(r.fis)||num(r.tax)||num(r.ing)||num(r.egr)));
 if(R.length){L.push('');L.push((d.reparte||[]).length?'📦 *Por rubro / socio*':'📦 *Por rubro*');
  R.forEach(r=>{L.push('• *'+(r.owner&&r.owner!==r.name?r.owner+' — ':'')+r.name+'*');
   L.push('     Vendió '+money(num(r.sold))+' · Ganancia '+money(num(r.profit))+(r.fis!==undefined?' · Caja física '+money(num(r.fis)):''));
   const ex=[];if(num(r.sueldo))ex.push('sueldo '+money(r.sueldo));if(num(r.gastos))ex.push('gastos '+money(r.gastos));if(num(r.tax))ex.push('impuesto '+money(r.tax)+(num(r.falta)>0?' (faltan '+money(r.falta)+')':''));
   if(ex.length)L.push('     '+ex.join(' · ')+' → neto '+money(r.net));});
  if(R.length>1)L.push('     _Total rubros: vendió '+money(R.reduce((t,r)=>t+num(r.sold),0))+' · ganancia '+money(R.reduce((t,r)=>t+num(r.profit),0))+'_');
  const RP=R.filter(r=>num(r.final)||r.final===0).filter(r=>(d.reparte||[]).some(x=>x.id===r.id));
  if(d.pool&&RP.length>1){L.push('🤝 *Reparto final:* '+RP.map(r=>(r.owner||r.name)+' '+money(r.final)).join(' · '));}}
 if(m.cajas&&m.cajas.length>1){L.push('');L.push('🏪 *Por caja*');
  m.cajas.forEach(k=>L.push('• *'+k.name+'*: ventas '+money(k.total)+' · esperado '+money(k.exp)+(k.decl!==null&&k.decl!==undefined?' · contado '+money(k.decl)+' · '+(num(k.diff)===0?'✔':(num(k.diff)>0?'sobra ':'falta ')+money(Math.abs(k.diff))):'')));}
 L.push('');L.push(m.cajas&&m.cajas.length>1?'🧾 *Efectivo (todas las cajas)*':'🧾 *Efectivo en caja*');
 L.push('Apertura '+money(d.opening)+' + ventas en efectivo '+money(d.cashSales)+(num(d.ing)?' + ingresos '+money(d.ing):'')+(num(d.egr)?' − egresos '+money(d.egr):'')+((num(d.tin)||num(d.tout))?' + traspasos '+money(num(d.tin)-num(d.tout)):''));
 L.push('Esperado: *'+money(d.expectedCash)+'*');
 if(d.declared!==null&&d.declared!==undefined){L.push('Contado: *'+money(d.declared)+'*');
  L.push(num(d.diff)===0?'✔ Sin diferencia':(num(d.diff)>0?'⬆️ Sobrante '+money(d.diff):'⚠️ Faltante '+money(Math.abs(d.diff))));}
 else if(m.live)L.push('Contado: _todavía sin cargar_');
 if(m.obs)L.push('','📝 '+m.obs);
 if(m.hash){L.push('');L.push('🔐 Sello '+m.hash.slice(0,12)+'… '+(m.ok?'(verificado)':'(⚠️ ALTERADO)'));}
 L.push('');L.push('_Sistema VB · Vincular Business_');
 return L.join('\n');}
/* ---- V27.70 · cierre de varias cajas: todo junto (cierre unificado o mismo día) ---- */
function sessDay(c){const se=(S.sessions||[]).find(x=>x.id===c.sessId);return typeof dkey==='function'?dkey(se&&se.openedAt?se.openedAt:c.ts):'';}
function groupOf(c){if(c.union)return S.closures.filter(x=>x.union===c.union);return [c];}
function dayGroup(day){return S.closures.filter(x=>sessDay(x)===day);}
function mergeData(cls){if(cls.length===1)return cls[0].data||{};
 const D={total:0,count:0,cobrado:0,opening:0,cashSales:0,ing:0,egr:0,tin:0,tout:0,expectedCash:0,declared:0,diff:0,byMethod:{},movs:[]};let anyDecl=false;
 cls.forEach(c=>{const d=c.data||{};['total','count','cobrado','opening','cashSales','ing','egr','tin','tout','expectedCash'].forEach(k=>D[k]+=num(d[k]));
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
