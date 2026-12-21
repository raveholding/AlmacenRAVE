/* ===== Capa MODA · pantallas: probador y looks, talles y stock, pedidos online, talleres, tablero, Cliente 360 y diseño =====
   Portado de la demo «Ropa y Accesorios» (antes compilación aparte `newlook`) a la fuente única: corre sobre el núcleo de
   Almacén RAVE (perfil kini + RAVE_DEMO) y usa sus piezas (reg/SCREENS, S, A, go, modal, toast, audit, money, esc, Vender, caja,
   clientes, Club, menú público). Los datos de cada rubro vienen de moda-05-rubros.js (MR()). Todo dato es de EJEMPLO. */
/* ===== Pantallas de moda (se suman a las de la demo final) ===== */
Object.assign(IC,{hanger:'M12 7a2 2 0 1 0-2-2M12 7v2l9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 15l9-6',chart:'M4 20V8M10 20V4M16 20v-9M22 20H2',factory:'M3 21V9l6 4V9l6 4V4h6v17z',tag:'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',ruler:'M3 17L17 3l4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2'});
const nlCh={},nlIn={};
document.addEventListener('change',e=>{const el=e.target.closest('[data-nlchg]');if(el&&nlCh[el.dataset.nlchg])nlCh[el.dataset.nlchg](el,e);});
document.addEventListener('input',e=>{const el=e.target.closest('[data-nlinp]');if(el&&nlIn[el.dataset.nlinp])nlIn[el.dataset.nlinp](el,e);});
const nlUI={fit:{cust:'',m:{pecho:'',cintura:'',cadera:'',altura:'',pie:'',pref:'regular'},fam:'rem-bas',color:'',size:'',look:{top:'rem-bas|negro',bot:'jea-rec|denimo',abr:'',acc:'acc-cin|negro',cal:''}},moda:{tab:'mat',fam:'rem-bas',view:'tot',cat:'nl-rem',loc:'loc',count:null},omni:{tab:'kan'},bi:{days:30},c360:{id:'',q:''},tal:{}};
const nlOpt=(arr,sel)=>arr.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(sel)?'selected':''}>${esc(t)}</option>`).join('');
const nlFamOpts=(sel,cats)=>{const fm=nlFamMap();return Object.values(fm).filter(f=>!cats||cats.includes(f.cat)).map(f=>`<option value="${f.id}" ${f.id===sel?'selected':''}>${esc(f.name)}</option>`).join('');};
const nlColName=k=>(NL_COL[k]||[k])[0],nlColHex=k=>(NL_COL[k]||['','#999'])[1];
const nlSw=k=>`<i class="swatch" style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${safeColor(nlColHex(k))};border:1px solid #0003;vertical-align:-2px"></i>`;
const nlLocChip=(p)=>{if(!p)return'<span class="tag">sin variante</span>';const l=p.stock,d=(p.loc&&p.loc.dep)||0,o=(p.loc&&p.loc.onl)||0;const cls=(l+d+o)<=0?'bad':(l<=0?'warn':'ok');return `<span class="tag ${cls}" title="Local / Depósito / Online">${l} / ${d} / ${o}</span>`;};
function nlMeasOf(){const f=nlUI.fit;const m={};['pecho','cintura','cadera','altura','pie'].forEach(k=>{const v=parseNum(String(f.m[k]||'').replace(',','.'));if(!isNaN(v)&&v>0)m[k]=v;});m.pref=f.m.pref||'regular';return m;}
function nlLoadCust(id){const f=nlUI.fit;f.cust=id;const c=id?custById(id):null;const m=(c&&c.nl&&c.nl.m)||{};['pecho','cintura','cadera','altura','pie'].forEach(k=>{f.m[k]=m[k]?String(m[k]).replace('.',','):'';});f.m.pref=m.pref||'regular';f.size='';}
/* qué producto del muñeco corresponde a una familia y color */
function nlGarment(o,famId,ck,earn){const f=nlFamMap()[famId];if(!f)return;const hex=nlColHex(ck);
 if(['nl-rem','nl-cam'].includes(f.cat)){o.top=hex;o.topEase=earn;o.crop=famId==='rem-rib';}
 else if(f.cat==='nl-abr'){o.top=hex;o.topEase=earn;o.long=famId==='tap-pan';}
 else if(f.cat==='nl-ves'){if(famId==='pol-ple'){o.skirt=hex;}else{o.top=hex;o.long=true;o.topEase=earn;}}
 else if(f.cat==='nl-pan'){o.bot=hex;o.botEase=earn;o.short=famId==='sho-den';}
 else if(f.cat==='nl-acc'){o.acc=hex;}else if(f.cat==='nl-cal'){o.shoe=hex;}}
function nlFitHTML(){const F=nlUI.fit;const m=nlMeasOf();const fm=nlFamMap()[F.fam];if(!fm)return'';const res=nlFitCalc(F.fam,m);
 if(!F.color||!fm.colors.includes(F.color))F.color=fm.colors[0];
 if(!F.size||!NL_SIZES[fm.chart].includes(F.size))F.size=res.best&&res.dims!==0&&res.rows.length&&Object.keys(m).some(k=>k!=='pref')?res.best.size:NL_SIZES[fm.chart][Math.floor(NL_SIZES[fm.chart].length/2)];
 const sel=res.rows.find(r=>r.size===F.size)||res.best;const hasM=fm.dims.some(d=>m[d]>0);
 const ease=sel?(sel.avgDev+fm.ideal+(NL_PREF[m.pref]||0)):0;
 const o={};nlGarment(o,F.fam,F.color,ease);
 const stock=nlStockOf(F.fam,F.color,F.size);
 const rowsH=res.rows.map(r=>{const st=nlStockOf(F.fam,F.color,r.size);const best=hasM&&res.best&&res.best.size===r.size;const dtxt=Object.entries(r.dev).map(([k,v])=>k+' '+(v>0?'+':'')+String(v).replace('.',',')+' cm').join(' · ');
  return `<tr class="${r.size===F.size?'sel':''}" style="${r.size===F.size?'background:#fbf0f3':''}"><td><b>${esc(r.size)}</b>${best?' <span class="tag ok">Recomendado</span>':''}</td><td>${hasM?`<div class="bar" style="width:110px"><i style="width:${r.score}%"></i></div><span class="sm">${r.score} / 100</span>`:'—'}</td><td>${esc(hasM?r.label:'—')}<div class="sm mut">${esc(dtxt)}</div></td><td>${nlLocChip(st&&st.p)}</td><td class="r"><button class="btn sm" data-act="nlFitSize" data-sz="${esc(r.size)}">Probar</button></td></tr>`;}).join('');
 let alt='';if(stock&&stock.p){const sp=stock.p;
  if(sp.stock<=0&&stock.dep>0)alt+=`<div class="warnbox">No hay en el salón, pero hay <b>${stock.dep}</b> en el Depósito. <button class="btn sm" data-act="nlFitMove" data-id="${sp.id}">Pedir traspaso al salón (${Math.min(3,stock.dep)})</button></div>`;
  else if(sp.stock<=0&&stock.onl>0)alt+=`<div class="warnbox">Sólo queda stock en <b>Online</b> (${stock.onl}). Podés <button class="btn sm" data-act="nlFitOrder" data-id="${sp.id}">Crear pedido online / retiro</button></div>`;
  else if(sp.stock<=0)alt+=`<div class="errbox">Sin stock de este talle en ninguna ubicación. Probá el talle vecino o pedí reposición a un taller.</div>`;}
 const near=hasM&&res.best&&res.rows.filter(r=>r.size!==F.size&&r.score>=res.best.score-12).map(r=>r.size);
 return `<div class="grid g2" style="align-items:start"><div>
  <div class="row" style="flex-wrap:wrap;gap:.4rem"><b class="sp">${esc(fm.name)}</b>${fm.colors.map(k=>`<button class="btn sm ${k===F.color?'gold':''}" data-act="nlFitColor" data-c="${k}">${nlSw(k)} ${esc(nlColName(k))}</button>`).join('')}</div>
  ${hasM?'':'<div class="warnbox" style="margin-top:.5rem">Cargá al menos una medida ('+esc(fm.dims.join(', ')||'ninguna: talle único')+') para calcular el calce.</div>'}
  ${res.note.map(t=>`<p class="sm mut">⚠ ${esc(t)}</p>`).join('')}
  <div class="tw"><table><thead><tr><th>Talle</th><th>Puntaje</th><th>Calce</th><th title="Local / Depósito / Online">Stock L/D/O</th><th></th></tr></thead><tbody>${rowsH}</tbody></table></div>
  ${alt}${near&&near.length?`<p class="sm mut">Talles cercanos con buen puntaje: <b>${near.join(', ')}</b> (según tu preferencia de calce).</p>`:''}
  <div class="row" style="margin-top:.6rem;flex-wrap:wrap"><span class="sm mut sp">Talle elegido: <b>${esc(F.size)}</b> · ${stock&&stock.p?money(stock.p.price):''}</span>
   <button class="btn gold" data-act="nlFitAdd" ${stock&&stock.p?'':'disabled'}>Agregar al ticket (POS)</button><button class="btn" data-act="nlFitOrder" data-id="${stock&&stock.p?stock.p.id:''}" ${stock&&stock.p?'':'disabled'}>Pedido online</button></div></div>
  <div>${nlAvatar(m,o)}<p class="sm mut" style="text-align:center">Muñeco a escala de las medidas cargadas${hasM?' · comodidad estimada '+(ease>=0?'+':'')+String(Math.round(ease*10)/10).replace('.',',')+' cm':''}. Es una guía visual, no una foto.</p></div></div>`;}
function nlLookItems(){const L=nlUI.fit.look;const m=nlMeasOf();const out=[];
 [['top','Parte de arriba'],['bot','Parte de abajo'],['abr','Abrigo'],['acc','Accesorio'],['cal','Calzado']].forEach(([slot,lbl])=>{const v=L[slot];if(!v)return;const [fam,col]=v.split('|');const f=nlFamMap()[fam];if(!f)return;
  const rs=nlFitCalc(fam,m);const hasM=f.dims.some(d=>m[d]>0);const sz=hasM&&rs.best?rs.best.size:NL_SIZES[f.chart][Math.floor(NL_SIZES[f.chart].length/2)];
  const st=nlStockOf(fam,col,sz);out.push({slot,lbl,fam,col,sz,hasM,score:hasM&&rs.best?rs.best.score:0,st,p:st&&st.p,f});});
 return out;}
function nlLookHTML(){const m=nlMeasOf();const items=nlLookItems();const L=nlUI.fit.look;const fm=nlFamMap();
 const slotSel=(slot,cats)=>{const opts=[['','— sin '+({top:'producto de arriba',bot:'producto de abajo',abr:'abrigo',acc:'accesorio',cal:'calzado'}[slot])+' —']];Object.values(fm).filter(f=>cats.includes(f.cat)||(slot==='bot'&&f.id==='pol-ple')||(slot==='top'&&['ves-mid','ves-cam'].includes(f.id)&&false)).forEach(f=>f.colors.forEach(c=>opts.push([f.id+'|'+c,f.name+' · '+nlColName(c)])));
  return `<select data-nlchg="look" data-slot="${slot}" aria-label="${slot}">${nlOpt(opts,L[slot])}</select>`;};
 const o={};items.forEach(it=>{const rs=nlFitCalc(it.fam,m);const r=rs.rows.find(x=>x.size===it.sz);const ease=r?(r.avgDev+it.f.ideal+(NL_PREF[m.pref]||0)):0;nlGarment(o,it.fam,it.col,ease);});
 const lines=items.filter(i=>i.p).map(i=>({pid:i.p.id,qty:1,price:i.p.price,rubro:i.p.rubro}));const tot=lines.reduce((a,l)=>a+l.price,0);const q=nlPromoCalc(lines,nlUI.fit.cust);
 const noStock=items.filter(i=>!i.p||(i.st&&i.st.loc+i.st.dep+i.st.onl<=0));
 return `<div class="grid g2" style="align-items:start"><div>
  <div class="grid g2"><div><label>Parte de arriba</label>${slotSel('top',['nl-rem','nl-cam'])}</div><div><label>Parte de abajo</label>${slotSel('bot',['nl-pan'])}</div><div><label>Abrigo</label>${slotSel('abr',['nl-abr'])}</div><div><label>Accesorio</label>${slotSel('acc',['nl-acc'])}</div><div><label>Calzado</label>${slotSel('cal',['nl-cal'])}</div></div>
  <div class="tw" style="margin-top:.6rem"><table><thead><tr><th>Producto</th><th>Talle</th><th>Stock L/D/O</th><th class="r">Precio</th></tr></thead><tbody>${items.map(i=>`<tr><td>${esc(i.lbl)}: ${esc(i.f.name)} ${nlSw(i.col)} ${esc(nlColName(i.col))}</td><td><b>${esc(i.sz)}</b>${i.hasM?' <span class="sm mut">('+i.score+')</span>':' <span class="sm mut">sin medidas</span>'}</td><td>${nlLocChip(i.p)}</td><td class="r">${i.p?money(i.p.price):'—'}</td></tr>`).join('')||'<tr><td colspan="4" class="mut">Elegí al menos un producto.</td></tr>'}</tbody></table></div>
  <div class="row" style="margin:.5rem 0"><span class="sp mut">Suma de productos</span><b>${money(tot)}</b></div>
  ${q.best?`<div class="okbox">Promoción aplicable: <b>${esc(q.best.name)}</b> (${esc(q.best.why)}) · −${money(q.best.disc)} → <b>${money(tot-q.best.disc)}</b></div>`:'<p class="sm mut">Con un look completo (arriba + abajo + accesorio) se activa la promoción «Look completo».</p>'}
  ${noStock.length?`<div class="warnbox">Sin variante o sin stock en: ${noStock.map(i=>esc(i.lbl)).join(', ')}.</div>`:''}
  <div class="row" style="flex-wrap:wrap;margin-top:.5rem"><button class="btn gold" data-act="nlLookAdd" ${lines.length?'':'disabled'}>Agregar look al ticket (POS)</button><button class="btn" data-act="nlLookOrder" ${lines.length?'':'disabled'}>Armar pedido online con link de pago</button></div></div>
  <div>${nlAvatar(m,o)}</div></div>`;}
function nlPaintFit(){const a=$('#nl-fit-out');if(a)a.innerHTML=nlFitHTML();const b=$('#nl-look-out');if(b)b.innerHTML=nlLookHTML();}
reg('probador','Probador y looks','hanger','sell',()=>{const F=nlUI.fit;const cs=S.customers.filter(c=>!c.elim&&c.channel!=='mayorista');
 return `<div class="row"><h1 class="sp">Probador virtual y buscador de talle</h1><span class="tag sim">${IS_CLIENT?'PENDIENTE DE CONFIGURACIÓN':'DEMO · MEDIDAS DE EJEMPLO'}</span></div>
 <p class="sm mut">Elegí a la clienta (o cargá medidas a mano), el modelo y mirá el talle recomendado, el calce de cada talle y el stock en <b>Local / Depósito / Online</b>. La recomendación compara tu medida con el cuerpo de cada talle y con la comodidad del corte (fórmula en la ayuda de abajo).</p>
 <div class="card"><div class="grid g4"><div><label for="nl-cu">Clienta / cliente</label><select id="nl-cu" data-nlchg="cust"><option value="">— cargar a mano —</option>${cs.map(c=>`<option value="${c.id}" ${c.id===F.cust?'selected':''}>${esc(custFull(c))}</option>`).join('')}</select></div>
  ${[['pecho','Pecho (cm)'],['cintura','Cintura (cm)'],['cadera','Cadera (cm)'],['altura','Altura (cm)'],['pie','Largo del pie (cm)']].map(([k,t])=>`<div><label for="nl-m-${k}">${t}</label><input id="nl-m-${k}" inputmode="decimal" data-nlinp="meas" data-k="${k}" value="${esc(F.m[k]||'')}" placeholder="—"></div>`).join('')}
  <div><label for="nl-pref">Preferencia de calce</label><select id="nl-pref" data-nlchg="pref">${nlOpt([['ajustado','Ajustado'],['regular','Regular'],['holgado','Holgado']],F.m.pref)}</select></div></div>
  <div class="row" style="margin-top:.5rem"><button class="btn sm" data-act="nlSaveMeas" ${F.cust?'':'disabled'}>Guardar medidas en la ficha</button><span class="sm mut">${F.cust?'':'Elegí una clienta para guardar sus medidas.'}</span></div></div>
 <div class="card"><h3>Buscador de talle (Fit Finder)</h3><label for="nl-fam">Modelo</label><select id="nl-fam" data-nlchg="fam">${nlFamOpts(F.fam)}</select><div id="nl-fit-out" style="margin-top:.7rem"></div>
  <details style="margin-top:.6rem"><summary class="sm">¿Cómo se calcula?</summary><p class="sm mut">Para cada talle: comodidad real = (cuerpo del talle + holgura de corte) − tu medida; comodidad ideal = ideal del modelo + tu preferencia (ajustado −3 cm, regular 0, holgado +4 cm). El desvío es real − ideal; si queda <b>más chico</b> que lo ideal se penaliza ×4 (×2 en tejidos elásticos); si queda más grande se resta 1 por cm. Puntaje = 100 − 4 × desvío promedio. Es una estimación: probate el producto.</p></details></div>
 <div class="card"><h3>Armador de looks (Mix &amp; Match)</h3><p class="sm mut">Combiná productos y mirá cómo quedan en el muñeco, con el talle recomendado de cada una, el stock y la promoción que corresponde.</p><div id="nl-look-out"></div></div>`;},
 ()=>{nlPaintFit();},'Moda');
nlCh.cust=el=>{nlLoadCust(el.value);rerender();};
nlCh.pref=el=>{nlUI.fit.m.pref=el.value;nlUI.fit.size='';nlPaintFit();};
nlCh.fam=el=>{nlUI.fit.fam=el.value;nlUI.fit.color='';nlUI.fit.size='';nlPaintFit();};
nlCh.look=el=>{nlUI.fit.look[el.dataset.slot]=el.value;nlPaintFit();};
nlIn.meas=el=>{nlUI.fit.m[el.dataset.k]=el.value;nlUI.fit.size='';clearTimeout(nlIn._t);nlIn._t=setTimeout(nlPaintFit,180);};
A.nlFitSize=el=>{nlUI.fit.size=el.dataset.sz;nlPaintFit();};
A.nlFitColor=el=>{nlUI.fit.color=el.dataset.c;nlPaintFit();};
A.nlSaveMeas=()=>{const c=custById(nlUI.fit.cust);if(!c)return;const m=nlMeasOf();c.nl=c.nl||{};c.nl.m=m;audit('MEDIDAS_CLIENTA',custFull(c)+' · medidas actualizadas');save();toast('Medidas guardadas en la ficha');};
function nlFitLogAdd(fam,size){NL().fitLog.push({id:uid(),ts:now(),cust:nlUI.fit.cust||'',fam,size,sale:''});}
function nlToPos(p,qty){const L=pos.lines.find(l=>l.pid===p.id);if(L)L.qty+=qty;else pos.lines.push({pid:p.id,name:pfull(p),rubro:p.rubro,qty:qty,price:p.price,cost:p.cost,unit:p.unit,list:p.price});pos.sel=pos.lines.length-1;}
A.nlFitAdd=()=>{const F=nlUI.fit;const st=nlStockOf(F.fam,F.color,F.size);if(!st||!st.p)return;if(st.p.stock<=0)toast('Sin stock en el salón: se vende igual y queda en negativo');
 nlToPos(st.p,1);if(F.cust)pos.cust=F.cust;pos.nlSrc='probador';nlFitLogAdd(F.fam,F.size);save();toast('Agregado al ticket: '+pfull(st.p));go('vender');};
A.nlFitMove=el=>{const p=prod(el.dataset.id);if(!p)return;const q=Math.min(3,(p.loc&&p.loc.dep)||0);const r=nlMove(p.id,'dep','loc',q,'Reposición para probador');if(r.err)return toast(r.err,1);toast('Traspaso hecho: '+q+' u al salón');rerender();};
A.nlFitOrder=el=>{const p=prod(el.dataset.id);if(!p)return;nlOrderModal([{pid:p.id,qty:1}],nlUI.fit.cust);};
A.nlLookAdd=()=>{const items=nlLookItems().filter(i=>i.p);if(!items.length)return;items.forEach(i=>nlToPos(i.p,1));if(nlUI.fit.cust)pos.cust=nlUI.fit.cust;pos.nlSrc='probador';items.forEach(i=>nlFitLogAdd(i.fam,i.sz));save();toast('Look agregado al ticket ('+items.length+' productos)');go('vender');};
A.nlLookOrder=()=>{const items=nlLookItems().filter(i=>i.p);nlOrderModal(items.map(i=>({pid:i.p.id,qty:1})),nlUI.fit.cust);};

/* ===== Moda y stock: matriz talle × color con 3 ubicaciones, traspasos, mermas y toma de inventario ===== */
function nlMatrixHTML(){const M=nlUI.moda;const fm=nlFamMap()[M.fam];if(!fm)return'';const sizes=NL_SIZES[fm.chart];
 const val=(p)=>M.view==='loc'?p.stock:M.view==='dep'?((p.loc&&p.loc.dep)||0):M.view==='onl'?((p.loc&&p.loc.onl)||0):nlTotal(p);
 let colTot=sizes.map(()=>0),grand=0;
 const rows=fm.colors.map(ck=>{let rt=0;const cells=sizes.map((sz,i)=>{const st=nlStockOf(M.fam,ck,sz);if(!st)return'<td class="r mut">—</td>';const v=val(st.p);rt+=v;colTot[i]+=v;grand+=v;
   const bg=v<=0?'#fde8e8':v<=2?'#fff3d6':'#e8f5e9';return `<td class="r" style="background:${bg};cursor:pointer" data-act="nlCell" data-id="${st.p.id}" title="Local ${st.loc} · Depósito ${st.dep} · Online ${st.onl}"><b>${v}</b><div class="sm mut" style="font-size:.7rem">${st.loc}/${st.dep}/${st.onl}</div></td>`;}).join('');
  return `<tr><td>${nlSw(ck)} ${esc(nlColName(ck))}</td>${cells}<td class="r"><b>${rt}</b></td></tr>`;}).join('');
 return `<div class="tw"><table><thead><tr><th>Color</th>${sizes.map(s=>`<th class="r">${esc(s)}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th>Total</th>${colTot.map(v=>`<th class="r">${v}</th>`).join('')}<th class="r">${grand}</th></tr></tfoot></table></div><p class="sm mut">Cada celda muestra el stock según la vista elegida y, debajo, <b>Local / Depósito / Online</b>. Tocá una celda para mover o ajustar.</p>`;}
function nlQuiebres(){const out=[];S.products.filter(p=>p.fam&&p.active).forEach(p=>{const d=(p.loc&&p.loc.dep)||0;if(p.stock<=0&&d>0)out.push(p);});return out;}
function nlProdOpts(sel){return S.products.filter(p=>p.fam&&p.active).map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(pfull(p))} · ${p.stock}/${(p.loc&&p.loc.dep)||0}/${(p.loc&&p.loc.onl)||0}</option>`).join('');}
reg('moda',MR().ropa?'Moda: talles y stock':'Variantes y stock','box','edit_products',()=>{const M=nlUI.moda;const T=[['mat',MR().ropa?'Matriz talle × color':'Matriz variante × color'],['mov','Traspasos y mermas'],['inv','Toma de inventario'],['his','Movimientos']];
 const q=nlQuiebres();let body='';
 if(M.tab==='mat'){body=`<div class="card"><div class="row" style="flex-wrap:wrap"><label class="sp" for="nl-mf">Modelo</label><select id="nl-mf" data-nlchg="mfam" style="max-width:340px">${nlFamOpts(M.fam)}</select>
   ${[['tot','Total'],['loc','Local'],['dep','Depósito'],['onl','Online']].map(([k,t])=>`<button class="btn sm ${M.view===k?'gold':''}" data-act="nlView" data-v="${k}">${t}</button>`).join('')}</div><div style="margin-top:.6rem">${nlMatrixHTML()}</div></div>
   <div class="card"><div class="row"><h3 class="sp">Quiebres en el salón con stock en el depósito (${q.length})</h3>${q.length?`<button class="btn gold sm" data-act="nlReponerTodo">Reponer todo desde el depósito</button>`:''}</div>
   <div class="tw"><table><thead><tr><th>Producto</th><th class="r">Local</th><th class="r">Depósito</th><th class="r">Online</th><th></th></tr></thead><tbody>${q.slice(0,25).map(p=>`<tr><td>${esc(pfull(p))}</td><td class="r neg">${p.stock}</td><td class="r">${p.loc.dep}</td><td class="r">${p.loc.onl}</td><td class="r"><button class="btn sm" data-act="nlFitMove" data-id="${p.id}">Reponer ${Math.min(3,p.loc.dep)}</button></td></tr>`).join('')||'<tr><td colspan="5" class="mut">Sin quiebres: el salón está completo.</td></tr>'}</tbody></table></div></div>`;}
 if(M.tab==='mov'){body=`<div class="grid g2"><div class="card"><h3>Traspaso entre ubicaciones</h3><label for="nl-tp">Producto (Local / Depósito / Online)</label><select id="nl-tp">${nlProdOpts('')}</select>
   <div class="grid g3"><div><label for="nl-tf">Desde</label><select id="nl-tf">${nlOpt([['dep','Depósito'],['loc','Local (salón)'],['onl','Online']],'dep')}</select></div><div><label for="nl-tt">Hacia</label><select id="nl-tt">${nlOpt([['loc','Local (salón)'],['dep','Depósito'],['onl','Online']],'loc')}</select></div><div><label for="nl-tq">Cantidad</label><input id="nl-tq" inputmode="numeric" placeholder="1"></div></div>
   <label for="nl-tm">Motivo</label><input id="nl-tm" maxlength="80" placeholder="Reposición semanal"><button class="btn gold" style="margin-top:.6rem" data-act="nlDoMove">Hacer traspaso</button></div>
   <div class="card"><h3>Merma (rotura, extravío, defecto)</h3><label for="nl-mp">Producto</label><select id="nl-mp">${nlProdOpts('')}</select>
   <div class="grid g2"><div><label for="nl-mw">Ubicación</label><select id="nl-mw">${nlOpt([['loc','Local (salón)'],['dep','Depósito'],['onl','Online']],'loc')}</select></div><div><label for="nl-mq">Cantidad</label><input id="nl-mq" inputmode="numeric" placeholder="1"></div></div>
   <label for="nl-mmo">Motivo (obligatorio)</label><input id="nl-mmo" maxlength="80" placeholder="Mancha de fábrica"><button class="btn red" style="margin-top:.6rem" data-act="nlDoMerma">Registrar merma</button></div></div>`;}
 if(M.tab==='inv'){const c=M.count;body=`<div class="card"><h3>Toma de inventario cíclica</h3><div class="grid g3"><div><label for="nl-ic">Categoría</label><select id="nl-ic">${nlOpt(S.rubros.filter(r=>/^nl-/.test(r.id)).map(r=>[r.id,r.name]),M.cat)}</select></div><div><label for="nl-il">Ubicación</label><select id="nl-il">${nlOpt([['loc','Local (salón)'],['dep','Depósito'],['onl','Online']],M.loc)}</select></div><div style="align-self:end"><button class="btn gold" data-act="nlCountStart">Generar planilla</button></div></div>
   ${c?`<div class="tw" style="margin-top:.7rem"><table><thead><tr><th>Producto</th><th class="r">Sistema</th><th class="r">Contado</th></tr></thead><tbody>${c.rows.map((r,i)=>`<tr><td>${esc(r.name)}</td><td class="r">${r.sys}</td><td class="r"><input data-nlinp="cnt" data-i="${i}" inputmode="numeric" style="width:90px;text-align:right" placeholder="${r.sys}" value="${r.v===''?'':esc(String(r.v))}"></td></tr>`).join('')}</tbody></table></div><p class="sm mut">Dejá en blanco lo que coincide con el sistema. Sólo se ajustan las diferencias, con auditoría.</p><button class="btn gold" data-act="nlCountApply">Aplicar conteo</button>`:'<p class="sm mut">Elegí categoría y ubicación para generar la planilla de conteo.</p>'}</div>
   <div class="card"><h3>Historial de tomas</h3><div class="tw"><table><thead><tr><th>Fecha</th><th>Ubicación</th><th>Detalle</th><th class="r">Con diferencia</th><th class="r">Valor</th></tr></thead><tbody>${NL().counts.slice().reverse().map(x=>`<tr><td>${fmtDT(x.ts)}</td><td>${esc(NL_LN[x.loc]||x.loc)}</td><td>${esc(x.label)}</td><td class="r">${x.adj} / ${x.items}</td><td class="r ${x.val<0?'neg':''}">${money(x.val)}</td></tr>`).join('')||'<tr><td colspan="5" class="mut">Todavía no hay tomas.</td></tr>'}</tbody></table></div></div>`;}
 if(M.tab==='his'){body=`<div class="card"><div class="row"><h3 class="sp">Movimientos entre ubicaciones, mermas y conteos</h3></div><div class="tw"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Producto</th><th class="r">Cant.</th><th>Detalle</th><th>Usuario</th></tr></thead><tbody>${NL().moves.slice().reverse().slice(0,120).map(m=>`<tr><td class="sm">${fmtDT(m.ts)}</td><td><span class="tag ${m.type==='merma'?'bad':''}">${esc(m.type)}</span></td><td>${esc(m.name)}</td><td class="r">${m.qty}</td><td class="sm">${m.type==='traspaso'?esc(NL_LN[m.from]+' → '+NL_LN[m.to]):''} ${esc(m.motivo||'')}</td><td class="sm">${esc(m.user)}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">Sin movimientos todavía.</td></tr>'}</tbody></table></div></div>`;}
 return `<div class="row"><h1 class="sp">${MR().ropa?'Moda: talles, colores y ubicaciones':'Variantes, colores y ubicaciones'}</h1></div><div class="rtabs" role="tablist">${T.map(([k,t])=>`<button class="rtab ${M.tab===k?'on':''}" data-act="nlModaTab" data-t="${k}">${t}</button>`).join('')}</div>${body}`;},null,'Moda');
nlCh.mfam=el=>{nlUI.moda.fam=el.value;rerender();};
nlIn.cnt=el=>{const c=nlUI.moda.count;if(c)c.rows[+el.dataset.i].v=el.value;};
A.nlModaTab=el=>{nlUI.moda.tab=el.dataset.t;rerender();};
A.nlView=el=>{nlUI.moda.view=el.dataset.v;rerender();};
A.nlCell=el=>{const p=prod(el.dataset.id);if(!p)return;const d=(p.loc&&p.loc.dep)||0,o=(p.loc&&p.loc.onl)||0;
 modal(pfull(p),`<p class="sm mut">Stock hoy — Local: <b>${p.stock}</b> · Depósito: <b>${d}</b> · Online: <b>${o}</b></p><div class="grid g3"><div><label for="nlc-f">Mover desde</label><select id="nlc-f">${nlOpt([['dep','Depósito'],['loc','Local'],['onl','Online']],'dep')}</select></div><div><label for="nlc-t">Hacia</label><select id="nlc-t">${nlOpt([['loc','Local'],['dep','Depósito'],['onl','Online']],'loc')}</select></div><div><label for="nlc-q">Cantidad</label><input id="nlc-q" inputmode="numeric" placeholder="1"></div></div>`,
  {okText:'Mover',onOk:w=>{const r=nlMove(p.id,val('nlc-f'),val('nlc-t'),parseNum(val('nlc-q')),'Desde la matriz');if(r.err)return w._err(r.err),false;toast('Traspaso hecho');rerender();}});};
A.nlReponerTodo=()=>{const q=nlQuiebres();confirmBox('Reponer el salón','Se pasan hasta 3 unidades por producto del Depósito al Local en '+q.length+' productos sin stock en el salón.',()=>{let n=0;q.forEach(p=>{const k=Math.min(3,p.loc.dep);if(k>0&&!nlMove(p.id,'dep','loc',k,'Reposición masiva').err)n++;});toast('Reposición hecha en '+n+' productos');rerender();},'Reponer');};
A.nlDoMove=()=>{const r=nlMove(val('nl-tp'),val('nl-tf'),val('nl-tt'),parseNum(val('nl-tq')||'0'),val('nl-tm').trim());if(r.err)return toast(r.err,1);toast('Traspaso hecho');rerender();};
A.nlDoMerma=()=>{const r=nlMerma(val('nl-mp'),val('nl-mw'),parseNum(val('nl-mq')||'0'),val('nl-mmo').trim());if(r.err)return toast(r.err,1);toast('Merma registrada');rerender();};
A.nlCountStart=()=>{const cat=val('nl-ic'),w=val('nl-il');nlUI.moda.cat=cat;nlUI.moda.loc=w;const L=S.products.filter(p=>p.fam&&p.active&&p.rubro===cat);nlUI.moda.count={w,cat,rows:L.map(p=>({pid:p.id,name:pfull(p),sys:nlLocGet(p,w),v:''}))};rerender();};
A.nlCountApply=()=>{const c=nlUI.moda.count;if(!c)return;const counted=c.rows.map(r=>[r.pid,r.v===''||isNaN(parseNum(String(r.v)))?r.sys:Math.max(0,Math.round(parseNum(String(r.v))))]);
 confirmBox('Aplicar la toma de inventario','Se ajustan las diferencias en '+NL_LN[c.w]+' y queda registrada con su valorización.',()=>{const rec=nlApplyCount(c.w,counted,rubName(c.cat));nlUI.moda.count=null;toast('Toma aplicada: '+rec.adj+' diferencias · '+money(rec.val));rerender();},'Aplicar');};

/* ===== Pedidos online / omnicanal, talleres, tablero de moda y Cliente 360 ===== */
const nlSupName=id=>{const s=(S.suppliers||[]).find(x=>x.id===id);return s?s.razon:'—';};
const nlStTag=s=>`<span class="tag ${s==='cancelado'||s==='devuelto'?'bad':s==='entregado'?'ok':s==='nuevo'?'warn':''}">${esc(NL_OST[s]||s)}</span>`;
/* ---- nuevo pedido online (modal reutilizable desde el probador) ---- */
function nlOrderModal(lines,cust){
 const L=(lines&&lines.length?lines:[]).map(l=>({pid:l.pid,qty:l.qty||1}));
 const cs=S.customers.filter(c=>!c.elim);
 const body=()=>`<div class="tw"><table><thead><tr><th>Producto</th><th class="r">Online</th><th class="r">Cant.</th><th class="r">Precio</th></tr></thead><tbody>${L.map((l,i)=>{const p=prod(l.pid);return `<tr><td>${esc(pfull(p))}</td><td class="r">${nlLocGet(p,'onl')}</td><td class="r"><input data-nlinp="olq" data-i="${i}" inputmode="numeric" value="${l.qty}" style="width:60px;text-align:right"></td><td class="r">${money(p.price*l.qty)}</td></tr>`;}).join('')||'<tr><td colspan="4" class="mut">Sin productos.</td></tr>'}</tbody></table></div>
  <label for="no-p">Agregar producto</label><select id="no-p"><option value="">— elegir —</option>${nlProdOpts('')}</select>
  <div class="grid g2"><div><label for="no-c">Clienta</label><select id="no-c"><option value="">— nueva / sin ficha —</option>${cs.map(c=>`<option value="${c.id}" ${c.id===cust?'selected':''}>${esc(custFull(c))}</option>`).join('')}</select></div><div><label for="no-n">Nombre (si no tiene ficha)</label><input id="no-n" maxlength="60"></div>
  <div><label for="no-t">Entrega</label><select id="no-t">${nlOpt([['envio','Envío a domicilio'],['retiro','Retiro en el local']],'envio')}</select></div><div><label for="no-k">Canal de venta</label><select id="no-k">${nlOpt([['web','Tienda web'],['ig','Instagram'],['wa','WhatsApp']],'web')}</select></div></div>
  <label for="no-a">Dirección de entrega</label><input id="no-a" maxlength="120" placeholder="Calle y número, barrio (ejemplo)"><label for="no-s">Costo de envío ($)</label><input id="no-s" inputmode="decimal" placeholder="3500">
  <p class="sm mut">Al crear el pedido se <b>reserva el stock del bucket Online</b>. Si no alcanza, traspasá desde el Depósito en «${MR().ropa?'Moda: talles y stock':'Variantes y stock'}».</p>`;
 const w=modal('Nuevo pedido online',body(),{wide:true,okText:'Crear pedido',onOk:w=>{
  const f={lines:L.filter(l=>l.qty>0),cust:val('no-c'),name:val('no-n').trim(),shipType:val('no-t'),channel:val('no-k'),addr:val('no-a').trim(),shipCost:Math.round((parseNum(val('no-s')||'0')||0)*100)};
  if(!f.cust&&!f.name)return w._err('Falta la clienta o el nombre.'),false;if(f.shipType==='envio'&&!f.addr)return w._err('Falta la dirección de entrega.'),false;
  const r=nlOrderCreate(f);if(r.err)return w._err(r.err),false;toast('Pedido '+r.o.n+' creado');nlUI.omni.tab='kan';go('omni');rerender();}});
 const repaint=()=>{const mb=w.querySelector('.mb');const keep={c:val('no-c'),n:val('no-n'),t:val('no-t'),k:val('no-k'),a:val('no-a'),s:val('no-s')};mb.innerHTML=body();['c','n','t','k','a','s'].forEach(k=>{const e=document.getElementById('no-'+k);if(e)e.value=keep[k];});};
 w.addEventListener('change',e=>{if(e.target.id==='no-p'&&e.target.value){const ex=L.find(l=>l.pid===e.target.value);if(ex)ex.qty++;else L.push({pid:e.target.value,qty:1});repaint();}});
 w.addEventListener('input',e=>{const el=e.target.closest('[data-nlinp="olq"]');if(el){const q=Math.round(parseNum(el.value)||0);L[+el.dataset.i].qty=q;}});
 return w;}
nlIn.olq=()=>{};
/* ---- pantalla omnicanal ---- */
const NL_FLOW=['nuevo','pagado','picking','packing','despachado','entregado'];
function nlCardHTML(o){const idx=NL_FLOW.indexOf(o.state);const c=o.cust?custById(o.cust):null;const nm=c?custFull(c):o.name;
 return `<div class="card" style="margin:.4rem 0;padding:.6rem"><div class="row"><b class="sp">${esc(o.n)}</b>${nlStTag(o.state)}</div><div class="sm">${esc(nm)} · ${o.lines.reduce((a,l)=>a+l.qty,0)} producto(s) · <b>${money(nlOrderTotal(o))}</b></div><div class="sm mut">${o.ship.type==='retiro'?'Retiro en local':'Envío'} · ${esc({web:'Web',ig:'Instagram',wa:'WhatsApp'}[o.channel]||o.channel)}${o.pay.state==='pagado'?' · pago confirmado':' · pago pendiente'}</div><div style="margin-top:.4rem"><button class="btn sm" data-act="nlOrdOpen" data-id="${o.id}">Abrir</button></div></div>`;}
reg('omni','Pedidos online y envíos','cart','sell',()=>{const n=NL();const t=nlUI.omni.tab;const T=[['kan','Tablero de pedidos'],['dev','Devoluciones']];let body='';
 if(t==='kan'){const act=n.orders.filter(o=>!['cancelado','devuelto'].includes(o.state));
  body=`<div class="row" style="margin:.4rem 0"><span class="sp mut sm">Los pedidos reservan stock del bucket <b>Online</b>. Al confirmarse el pago nace una venta de canal online que <b>no toca la caja física</b>.</span><button class="btn gold" data-act="nlOrdNew">+ Nuevo pedido</button></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:.6rem;align-items:start">${NL_FLOW.map(s=>{const L=act.filter(o=>o.state===s);return `<div><h4 style="margin:.2rem 0">${NL_OST[s]} <span class="tag">${L.length}</span></h4>${L.map(nlCardHTML).join('')||'<p class="sm mut">—</p>'}</div>`;}).join('')}</div>
  ${n.orders.some(o=>['cancelado','devuelto'].includes(o.state))?`<h4>Cancelados / devueltos</h4>${n.orders.filter(o=>['cancelado','devuelto'].includes(o.state)).map(nlCardHTML).join('')}`:''}`;}
 else{body=`<div class="card"><h3>Registrar devolución</h3><div class="grid g3"><div><label for="dv-p">Producto</label><select id="dv-p">${nlProdOpts('')}</select></div><div><label for="dv-q">Cantidad</label><input id="dv-q" inputmode="numeric" placeholder="1"></div><div><label for="dv-r">Motivo</label><select id="dv-r">${nlOpt(Object.entries(NL_RSN),'talle_chico')}</select></div>
  <div><label for="dv-c">Clienta</label><select id="dv-c"><option value="">— sin ficha —</option>${S.customers.filter(c=>!c.elim).map(c=>`<option value="${c.id}">${esc(custFull(c))}</option>`).join('')}</select></div><div><label for="dv-f">Reintegro</label><select id="dv-f">${nlOpt([['vale','Vale de compra'],['efectivo','Efectivo'],['cambio','Cambio de talle']],'vale')}</select></div><div style="align-self:end"><button class="btn gold" data-act="nlDoReturn">Registrar</button></div></div>
  <p class="sm mut">El producto vuelve al salón; si el motivo es «Defecto de fábrica» se registra como merma. El vale se emite como cupón de un solo uso.</p></div>
  <div class="card"><h3>Historial</h3><div class="tw"><table><thead><tr><th>N.º</th><th>Fecha</th><th>Producto</th><th class="r">Cant.</th><th>Motivo</th><th>Reintegro</th><th class="r">Valor</th></tr></thead><tbody>${n.returns.slice().reverse().slice(0,80).map(r=>`<tr><td>${esc(r.n)}</td><td class="sm">${fmtDT(r.ts)}</td><td>${esc(r.name)}</td><td class="r">${r.qty}</td><td>${esc(NL_RSN[r.reason]||r.reason)}</td><td>${esc(r.refund)}${r.coupon?' <span class="sm mut">'+esc(r.coupon)+'</span>':''}</td><td class="r">${money(r.value)}</td></tr>`).join('')||'<tr><td colspan="7" class="mut">Sin devoluciones.</td></tr>'}</tbody></table></div></div>`;}
 return `<div class="row"><h1 class="sp">Pedidos online y envíos</h1><span class="tag sim">LINK DE PAGO, ENVÍOS Y GUÍAS SIMULADOS</span></div><div class="rtabs">${T.map(([k,x])=>`<button class="rtab ${t===k?'on':''}" data-act="nlOmniTab" data-t="${k}">${x}</button>`).join('')}</div>${body}`;},null,'Moda');
A.nlOmniTab=el=>{nlUI.omni.tab=el.dataset.t;rerender();};
A.nlOrdNew=()=>nlOrderModal([],'');
A.nlDoReturn=()=>{const r=nlReturn({pid:val('dv-p'),qty:parseNum(val('dv-q')||'1'),reason:val('dv-r'),cust:val('dv-c'),refund:val('dv-f')});if(r.err)return toast(r.err,1);toast('Devolución '+r.r.n+(r.r.coupon?' · vale '+r.r.coupon:''));rerender();};
A.nlOrdOpen=el=>{const o=NL().orders.find(x=>x.id===el.dataset.id);if(!o)return;const c=o.cust?custById(o.cust):null;const st=o.state;
 const link=o.pay.link||'';
 const btn=(a,t,cls)=>`<button class="btn ${cls||''}" data-act="${a}" data-id="${o.id}">${t}</button>`;
 let acts='';
 if(st==='nuevo')acts=(o.pay.link?'':btn('nlOrdLink','Generar link de pago','gold'))+(o.pay.link?btn('nlOrdPaid','Simular pago aprobado','gold')+btn('nlOrdCopy','Copiar link'):'')+(o.pay.link?`<a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent('Hola! Tu pedido '+o.n+' de Accesorios para Ellos por '+moneyTxt(nlOrderTotal(o))+' (ejemplo). Pagalo acá: '+link)}">Enviar por WhatsApp</a>`:'');
 if(st==='pagado')acts=btn('nlOrdPick','Pasar a picking','gold')+btn('nlOrdPrint','Imprimir lista de picking');
 if(st==='picking')acts=btn('nlOrdPack','Pasar a packing','gold')+btn('nlOrdPrint','Imprimir lista de picking');
 if(st==='packing')acts=btn('nlOrdShip',o.ship.type==='retiro'?'Listo para retirar':'Despachar (genera guía simulada)','gold');
 if(st==='despachado')acts=btn('nlOrdDeliv','Marcar entregado','gold');
 if(!['entregado','cancelado','devuelto'].includes(st))acts+=btn('nlOrdCancel','Cancelar pedido','red');
 const w=modal('Pedido '+o.n,`<div class="row">${nlStTag(st)}<span class="sp"></span><b>${money(nlOrderTotal(o))}</b></div>
  <p class="sm">${esc(c?custFull(c):o.name)} · ${o.ship.type==='retiro'?'Retiro en local':esc(o.ship.addr||'')+' · '+esc(o.ship.carrier||'')}${o.ship.track?' · guía <b>'+esc(o.ship.track)+'</b>':''}</p>
  <div class="tw"><table><thead><tr><th>Producto</th><th class="r">Cant.</th><th class="r">Precio</th></tr></thead><tbody>${o.lines.map(l=>`<tr><td>${esc(l.name)}</td><td class="r">${l.qty}</td><td class="r">${money(l.price*l.qty)}</td></tr>`).join('')}${o.disc?`<tr><td>Promo: ${esc(o.discTxt)}</td><td></td><td class="r neg">−${money(o.disc)}</td></tr>`:''}${o.ship.cost?`<tr><td>Envío</td><td></td><td class="r">${money(o.ship.cost)}</td></tr>`:''}</tbody></table></div>
  ${link?`<p class="sm">Link de pago (simulado): <code>${esc(link)}</code></p>`:''}
  <div class="row" style="flex-wrap:wrap;gap:.4rem;margin:.5rem 0">${acts}</div>
  <h4>Historial</h4><ul class="sm">${o.log.slice().reverse().map(x=>`<li>${fmtDT(x.ts)} · ${esc(x.user)} · ${esc(x.t)}</li>`).join('')}</ul>`,{wide:true,okText:'Cerrar',onOk:()=>true});};
const moneyTxt=c=>money(c);
const nlOrdAct=(el,fn)=>{const o=NL().orders.find(x=>x.id===el.dataset.id);if(!o)return;fn(o);save();document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());rerender();};
A.nlOrdLink=el=>nlOrdAct(el,o=>{o.pay.link='https://pagos.urban-ejemplo.test/p/'+o.n+'-'+Math.random().toString(36).slice(2,8);nlOrderLog(o,'Link de pago generado (simulado)');toast('Link generado (simulado)');setTimeout(()=>A.nlOrdOpen(el),50);});
A.nlOrdCopy=el=>{const o=NL().orders.find(x=>x.id===el.dataset.id);try{navigator.clipboard.writeText(o.pay.link);toast('Link copiado');}catch(_){toast('Copialo a mano: '+o.pay.link);}};
A.nlOrdPaid=el=>nlOrdAct(el,o=>{o.pay={state:'pagado',link:o.pay.link,method:'qr'};o.state='pagado';nlOrderSale(o);nlOrderLog(o,'Pago aprobado (simulado) · se generó la venta online');audit('PEDIDO_PAGADO',o.n+' · simulado');toast('Pago simulado: venta online creada');});
A.nlOrdPick=el=>nlOrdAct(el,o=>{o.state='picking';nlOrderLog(o,'En picking');});
A.nlOrdPack=el=>nlOrdAct(el,o=>{o.state='packing';nlOrderLog(o,'En packing');});
A.nlOrdShip=el=>nlOrdAct(el,o=>{o.state='despachado';if(o.ship.type!=='retiro')o.ship.track='AR'+String(Math.floor(Math.random()*1e9)).padStart(9,'0')+' (ejemplo)';nlOrderLog(o,o.ship.type==='retiro'?'Listo para retirar':'Despachado · guía '+o.ship.track);});
A.nlOrdDeliv=el=>nlOrdAct(el,o=>{o.state='entregado';nlOrderLog(o,'Entregado');});
A.nlOrdCancel=el=>{const o=NL().orders.find(x=>x.id===el.dataset.id);if(!o)return;confirmBox('Cancelar pedido '+o.n,'Se devuelve el stock reservado al bucket Online.'+(o.sale?' El pedido ya estaba pagado: se anula también la venta online.':''),()=>{nlOrderRestore(o);o.state='cancelado';if(o.sale){const s=S.sales.find(x=>x.id===o.sale);if(s)s.status='anulada';}nlOrderLog(o,'Cancelado · stock restituido');audit('PEDIDO_CANCELADO',o.n);save();document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());rerender();},'Cancelar pedido');};
A.nlOrdPrint=el=>{const o=NL().orders.find(x=>x.id===el.dataset.id);if(!o)return;const w=window.open('','_blank');if(!w)return toast('El navegador bloqueó la ventana de impresión',1);
 w.document.write(`<html><head><title>Picking ${esc(o.n)}</title><style>body{font:14px sans-serif;padding:20px}td,th{border-bottom:1px solid #999;padding:6px;text-align:left}</style></head><body><h2>Lista de picking ${esc(o.n)}</h2><p>Accesorios para Ellos · ${esc(o.ship.type==='retiro'?'Retiro':'Envío')} · ${esc(o.ship.addr||'')}</p><table><tr><th>Producto</th><th>Cant.</th><th>OK</th></tr>${o.lines.map(l=>`<tr><td>${esc(l.name)}</td><td>${l.qty}</td><td>☐</td></tr>`).join('')}</table><p style="margin-top:30px;font-size:11px">${esc(VB.name)} · ${esc(VB.phone)} · ${esc(VB.mail)}</p></body></html>`);w.document.close();w.focus();w.print();};

/* ===== Talleres y producción ===== */
const NL_PST=['corte','confeccion','terminacion','recibida'];const NL_PSL={corte:'Corte',confeccion:'Confección',terminacion:'Terminación',recibida:'Recibida'};
const NL_CURVAS={'1-2-2-2-1':[1,2,2,2,1],'2-3-3-2-1':[2,3,3,2,1],'1-1-1-1-1':[1,1,1,1,1]};
reg('taller','Talleres y producción','factory','purchases',()=>{const n=NL();const ops=n.prod;
 const debt=(n.talleres||[]).reduce((a,id)=>{const s=(S.suppliers||[]).find(x=>x.id===id);return a+(s&&s.saldo>0?s.saldo:0);},0);
 const inProc=ops.filter(o=>o.state!=='recibida').reduce((a,o)=>a+o.lines.reduce((b,l)=>b+l.qty,0),0);
 return `<div class="row"><h1 class="sp">Talleres y producción</h1><button class="btn gold" data-act="nlOpNew">+ Nueva orden de producción</button></div>
 <div class="grid g3"><div class="kpi"><small>Deuda a talleres</small><b>${money(debt)}</b></div><div class="kpi"><small>Órdenes en curso</small><b>${ops.filter(o=>o.state!=='recibida').length}</b></div><div class="kpi"><small>Productos en proceso</small><b>${inProc}</b></div></div>
 <p class="sm mut">Cada orden nace como <b>orden de compra al taller</b> (con su costo pactado) y avanza de corte a recibida. Al recibirla entra al Depósito y la deuda queda en la cuenta corriente del taller. <button class="btn sm" data-act="nlGoProv">Ir a Proveedores y compras</button></p>
 <div class="card"><div class="tw"><table><thead><tr><th>Orden</th><th>Taller</th><th>Modelo</th><th class="r">Productos</th><th class="r">Costo pactado</th><th>Entrega</th><th>Estado</th><th></th></tr></thead><tbody>${ops.slice().reverse().map(o=>{const f=nlFamMap()[o.fam];const q=o.lines.reduce((a,l)=>a+l.qty,0),c=o.lines.reduce((a,l)=>a+l.qty*l.cost,0);const i=NL_PST.indexOf(o.state);
  return `<tr><td>${esc(o.n)}${o.demo?' <span class="tag sim">ejemplo</span>':''}</td><td>${esc(nlSupName(o.taller))}</td><td>${esc(f?f.name:o.fam)} ${nlSw(o.color)} ${esc(nlColName(o.color))}</td><td class="r">${q}</td><td class="r">${money(c)}</td><td class="sm">${o.state==='recibida'?'—':esc(new Date(o.eta).toLocaleDateString('es-AR'))}</td><td><span class="tag ${o.state==='recibida'?'ok':''}">${NL_PSL[o.state]}</span></td><td class="r">${o.state==='recibida'?'':`<button class="btn sm gold" data-act="nlOpNext" data-id="${o.id}">${i<2?'Pasar a '+NL_PSL[NL_PST[i+1]]:'Recibir en Depósito'}</button>`}</td></tr>`;}).join('')||'<tr><td colspan="8" class="mut">Sin órdenes.</td></tr>'}</tbody></table></div></div>`;},null,'Moda');
A.nlGoProv=()=>go('proveedores');
A.nlOpNext=async el=>{const n=NL();const o=n.prod.find(x=>x.id===el.dataset.id);if(!o)return;const i=NL_PST.indexOf(o.state);
 if(i<2){o.state=NL_PST[i+1];audit('PRODUCCION',o.n+' → '+NL_PSL[o.state]);save();rerender();return;}
 try{await nlRecibirADeposito({idempotency_key:'nl-op-'+o.id,proveedor_id:o.taller,tipo_comprobante:'Remito',nro_comprobante:'R-'+o.n,condicion_pago:'credito',orden_compra_id:o.oc,observaciones:'Recepción '+o.n,items:o.lines.map(l=>({producto_id:l.pid,cantidad:l.qty,precio_costo:l.cost}))});
  o.state='recibida';audit('PRODUCCION',o.n+' recibida en Depósito');save();toast(o.n+' recibida en el Depósito');rerender();}catch(e){toast(String(e&&e.message||e),1);}};
A.nlOpNew=()=>{const tal=(NL().talleres||[]).map(id=>[id,nlSupName(id)]);if(!tal.length)return toast('Primero cargá un taller en Proveedores y compras',1);
 const fams=Object.values(nlFamMap()).filter(f=>f.chart!=='u'&&f.chart!=='calz');
 modal('Nueva orden de producción',`<div class="grid g2"><div><label for="op-t">Taller</label><select id="op-t">${nlOpt(tal,'')}</select></div><div><label for="op-f">Modelo</label><select id="op-f">${fams.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select></div>
  <div><label for="op-c">Color</label><select id="op-c"></select></div><div><label for="op-k">Curva de talles (por talle, de menor a mayor)</label><select id="op-k">${nlOpt(Object.keys(NL_CURVAS).map(k=>[k,k]),'1-2-2-2-1')}</select></div>
  <div><label for="op-m">Múltiplo (curvas)</label><input id="op-m" inputmode="numeric" value="3"></div><div><label for="op-p">Costo pactado por producto ($)</label><input id="op-p" inputmode="decimal" placeholder="8000"></div></div><p class="sm mut">Se crea una orden de compra al taller por cada talle de la curva.</p>`,
  {okText:'Crear orden',onOk:async w=>{const fam=val('op-f'),col=val('op-c'),tal=val('op-t'),mult=Math.max(1,Math.round(parseNum(val('op-m')||'1'))),cost=Math.round((parseNum(val('op-p')||'0')||0)*100);
   if(!(cost>0))return w._err('Ingresá el costo pactado.'),false;const f=nlFamMap()[fam];const sizes=NL_SIZES[f.chart];const cv=NL_CURVAS[val('op-k')];
   const items=[];sizes.slice(0,cv.length).forEach((sz,i)=>{const p=S.products.find(x=>x.fam===fam&&x.color===col&&x.talle===sz);if(p)items.push({producto_id:p.id,cantidad:cv[i]*mult,precio_costo_pactado:cost});});
   if(!items.length)return w._err('No hay variantes para ese modelo y color.'),false;
   try{const n=NL();const oc=await LOCAL.ocSave({idempotency_key:'nl-op-n-'+uid(),proveedor_id:tal,estado:'Solicitada',observaciones:'Orden de producción',items});
    n.prod.push({id:uid(),n:'OP-'+String(n.prod.length+1).padStart(3,'0'),taller:tal,fam,color:col,lines:items.map(i=>({pid:i.producto_id,qty:i.cantidad,cost:i.precio_costo_pactado})),state:'corte',ts:now(),eta:now()+7*86400000,oc:oc.id||oc.orden_compra_id||''});
    audit('PRODUCCION','Nueva orden · '+f.name);save();toast('Orden creada');rerender();}catch(e){w._err(String(e&&e.message||e));return false;}}});
 const sync=()=>{const f=nlFamMap()[val('op-f')];const c=document.getElementById('op-c');if(c&&f)c.innerHTML=f.colors.map(k=>`<option value="${k}">${esc(nlColName(k))}</option>`).join('');};
 sync();document.getElementById('op-f').addEventListener('change',sync);};

/* ===== Tablero de moda (BI) ===== */
reg('bimoda',MR().ropa?'Tablero de moda':'Tablero del negocio','chart','view_cost',()=>{const n=NL();const days=nlUI.bi.days;const since=dkey(now()-(days-1)*86400000);
 const sales=S.sales.filter(s=>s.status==='ok'&&dkey(s.ts)>=since&&s.items.some(i=>(prod(i.pid)||{}).fam));
 const gmv=sales.reduce((a,s)=>a+s.total,0),tk=sales.length?Math.round(gmv/sales.length):0;
 const units=sales.reduce((a,s)=>a+s.items.reduce((b,i)=>b+i.qty,0),0),upt=sales.length?units/sales.length:0;
 const cost=sales.reduce((a,s)=>a+s.items.reduce((b,i)=>b+(i.cost||0)*i.qty,0),0),mg=gmv>0?(gmv-cost)/gmv*100:0;
 const fit=n.fitLog.filter(f=>dkey(f.ts)>=since);const sesions=new Set(fit.map(f=>dkey(f.ts)+'|'+(f.cust||f.id))).size;
 const viaP=sales.filter(s=>s.nlSrc==='probador').length,dir=sales.filter(s=>s.nlSrc!=='probador').length;
 const visits=Object.entries(n.traffic).filter(([k])=>k>=since).reduce((a,[,v])=>a+v,0);
 const convP=sesions>0?viaP/sesions*100:null,convD=(visits-sesions)>0?dir/(visits-sesions)*100:null;
 const rets=n.returns.filter(r=>dkey(r.ts)>=since);const retU=rets.reduce((a,r)=>a+r.qty,0),retPct=units>0?retU/units*100:0;
 const byDay={};sales.forEach(s=>{const k=dkey(s.ts);byDay[k]=(byDay[k]||0)+s.total;});const dk=[];for(let i=days-1;i>=0;i--)dk.push(dkey(now()-i*86400000));const mx=Math.max(1,...dk.map(k=>byDay[k]||0));
 const ch={loc:0,onl:0};sales.forEach(s=>{ch[s.channel==='online'?'onl':'loc']+=s.total;});
 const rt={};rets.forEach(r=>{rt[r.talle||'?']=(rt[r.talle||'?']||0)+r.qty;});const rr={};rets.forEach(r=>{rr[r.reason]=(rr[r.reason]||0)+r.qty;});
 const fam={};sales.forEach(s=>s.items.forEach(i=>{const p=prod(i.pid);if(!p||!p.fam)return;const f=fam[p.fam]=fam[p.fam]||{u:0,v:0,c:0};f.u+=i.qty;f.v+=i.price*i.qty;f.c+=(i.cost||0)*i.qty;}));
 const abc=Object.entries(fam).sort((a,b)=>b[1].v-a[1].v);let acc=0;const tot=abc.reduce((a,[,x])=>a+x.v,0)||1;
 const abcR=abc.map(([id,x])=>{acc+=x.v;const pc=acc/tot*100;return{id,x,cls:pc-x.v/tot*100<80?'A':pc-x.v/tot*100<95?'B':'C'};});
 const sold={};S.sales.filter(s=>s.status==='ok'&&dkey(s.ts)>=since).forEach(s=>s.items.forEach(i=>{sold[i.pid]=(sold[i.pid]||0)+i.qty;}));
 const slow=S.products.filter(p=>p.fam&&p.active&&nlTotal(p)>0&&!(sold[p.id]>0)).sort((a,b)=>nlTotal(b)*b.cost-nlTotal(a)*a.cost);
 const slowVal=slow.reduce((a,p)=>a+nlTotal(p)*(p.cost||0),0);
 const stv={loc:0,dep:0,onl:0};S.products.filter(p=>p.fam&&p.active).forEach(p=>{['loc','dep','onl'].forEach(w=>{stv[w]+=Math.max(0,nlLocGet(p,w))*(p.cost||0);});});
 const stU=S.products.filter(p=>p.fam&&p.active).reduce((a,p)=>a+Math.max(0,nlTotal(p)),0);const sell=(units+stU)>0?units/(units+stU)*100:0;
 const pc=v=>v==null?'N/D':String(Math.round(v*10)/10).replace('.',',')+' %';
 return `<div class="row"><h1 class="sp">${MR().ropa?'Tablero de moda':'Tablero del negocio'}</h1><span class="tag sim">${IS_CLIENT?'':'DATOS DE EJEMPLO'}</span><button class="btn sm gold" data-act="nlVisit">+1 ingreso al local</button></div>
 <div class="row" style="flex-wrap:wrap">${[7,14,30].map(d=>`<button class="btn sm ${days===d?'gold':''}" data-act="nlBiDays" data-d="${d}">${d} días</button>`).join('')}<span class="sm mut">Del ${since} a hoy · zona horaria de Salta</span></div>
 <div class="grid g4">
  <div class="kpi"><small>GMV (ventas brutas)</small><b>${money(gmv)}</b><span class="sm mut">Σ total de ventas${MR().ropa?' de moda':''}</span></div>
  <div class="kpi"><small>Ticket promedio</small><b>${money(tk)}</b><span class="sm mut">GMV ÷ ${sales.length} ventas</span></div>
  <div class="kpi"><small>Productos por ticket (UPT)</small><b>${String(Math.round(upt*100)/100).replace('.',',')}</b><span class="sm mut">${units} u ÷ ${sales.length}</span></div>
  <div class="kpi"><small>Margen bruto estimado</small><b>${pc(mg)}</b><span class="sm mut">(ventas − costo) ÷ ventas · no descuenta gastos</span></div>
  <div class="kpi"><small>${MR().ropa?'Conversión con guía de talle':'Conversión con asesoramiento'}</small><b>${pc(convP)}</b><span class="sm mut">${viaP} ventas ÷ ${sesions} consultas${MR().ropa?' de talle':''}</span></div>
  <div class="kpi"><small>Conversión directa</small><b>${pc(convD)}</b><span class="sm mut">${dir} ventas ÷ (${visits} ingresos − ${sesions} sesiones)</span></div>
  <div class="kpi"><small>Devoluciones</small><b>${pc(retPct)}</b><span class="sm mut">${retU} u devueltas ÷ ${units} vendidas</span></div>
  <div class="kpi"><small>Sell-through</small><b>${pc(sell)}</b><span class="sm mut">vendidas ÷ (vendidas + stock actual)</span></div></div>
 <div class="grid g2"><div class="card"><h3>Ventas por día</h3><div style="display:flex;align-items:flex-end;gap:2px;height:120px" role="img" aria-label="Ventas por día">${dk.map(k=>`<i title="${k}: ${money(byDay[k]||0)}" style="flex:1;background:var(--gold,#14302C);height:${Math.round((byDay[k]||0)/mx*100)}%;min-height:1px"></i>`).join('')}</div>
  <details><summary class="sm">Ver como tabla</summary><div class="tw"><table><thead><tr><th>Día</th><th class="r">Ventas</th></tr></thead><tbody>${dk.slice().reverse().map(k=>`<tr><td>${k}</td><td class="r">${money(byDay[k]||0)}</td></tr>`).join('')}</tbody></table></div></details></div>
  <div class="card"><h3>Mix de canal</h3><div class="tw"><table><thead><tr><th>Canal</th><th class="r">Ventas</th><th class="r">Participación</th></tr></thead><tbody><tr><td>Local</td><td class="r">${money(ch.loc)}</td><td class="r">${pc(gmv?ch.loc/gmv*100:null)}</td></tr><tr><td>Online</td><td class="r">${money(ch.onl)}</td><td class="r">${pc(gmv?ch.onl/gmv*100:null)}</td></tr></tbody></table></div>
  <h3>Stock valorizado a costo</h3><div class="tw"><table><tbody>${['loc','dep','onl'].map(w=>`<tr><td>${NL_LN[w]}</td><td class="r">${money(stv[w])}</td></tr>`).join('')}</tbody></table></div></div></div>
 <div class="grid g2"><div class="card"><h3>${MR().ropa?'Devoluciones por talle':'Devoluciones por variante'}</h3><div class="tw"><table><thead><tr><th>${MR().ropa?'Talle':'Variante'}</th><th class="r">Unidades</th></tr></thead><tbody>${Object.entries(rt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="r">${v}</td></tr>`).join('')||'<tr><td colspan="2" class="mut">Sin devoluciones.</td></tr>'}</tbody></table></div>
  <h3>Por motivo</h3><div class="tw"><table><tbody>${Object.entries(rr).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(NL_RSN[k]||k)}</td><td class="r">${v}</td></tr>`).join('')||'<tr><td class="mut">—</td></tr>'}</tbody></table></div></div>
  <div class="card"><h3>Ranking ABC por modelo</h3><div class="tw"><table><thead><tr><th>Modelo</th><th class="r">Unid.</th><th class="r">Ventas</th><th class="r">Margen</th><th>Clase</th></tr></thead><tbody>${abcR.slice(0,14).map(({id,x,cls})=>`<tr><td>${esc((nlFamMap()[id]||{}).name||id)}</td><td class="r">${x.u}</td><td class="r">${money(x.v)}</td><td class="r">${pc(x.v?(x.v-x.c)/x.v*100:null)}</td><td><span class="tag ${cls==='A'?'ok':cls==='C'?'warn':''}">${cls}</span></td></tr>`).join('')||'<tr><td colspan="5" class="mut">Sin datos suficientes.</td></tr>'}</tbody></table></div><p class="sm mut">A = hasta el 80 % acumulado de ventas · B = hasta 95 % · C = el resto.</p></div></div>
 <div class="card"><h3>Slow movers (sin ventas en ${days} días) · capital inmovilizado ${money(slowVal)}</h3><div class="tw"><table><thead><tr><th>Producto</th><th class="r">Stock total</th><th class="r">Valor a costo</th></tr></thead><tbody>${slow.slice(0,15).map(p=>`<tr><td>${esc(pfull(p))}</td><td class="r">${nlTotal(p)}</td><td class="r">${money(nlTotal(p)*(p.cost||0))}</td></tr>`).join('')||'<tr><td colspan="3" class="mut">Todo rota.</td></tr>'}</tbody></table></div></div>${nlNotifyCard()}`;},null,'Moda');
A.nlBiDays=el=>{nlUI.bi.days=+el.dataset.d;rerender();};
A.nlVisit=()=>{const n=NL();const k=dkey(now());n.traffic[k]=(n.traffic[k]||0)+1;save();toast('Ingreso registrado');rerender();};

/* ===== Cliente 360 y reglas de promoción ===== */
reg('cli360','Cliente 360 y promos','users','customers',()=>{const n=NL();const C=nlUI.c360;const q=asFold(C.q||'');
 const list=S.customers.filter(c=>!c.elim&&(!q||asFold(custFull(c)).includes(q))).slice(0,40);const c=C.id?custById(C.id):null;
 let card='<p class="sm mut">Elegí una clienta de la lista para ver su ficha completa.</p>';
 if(c){const nl=c.nl||{};const m=nl.m||{};const sales=S.sales.filter(s=>s.cust===c.id&&s.status==='ok');const tot=sales.reduce((a,s)=>a+s.total,0);const pts=n.points[c.id]||0;
  const rets=n.returns.filter(r=>r.cust===c.id);const ords=n.orders.filter(o=>o.cust===c.id);const plog=(n.pLog||[]).filter(x=>x.cust===c.id).slice(-8).reverse();
  const sug=['rem-bas','jea-rec','cam-lin'].map(f=>{const r=nlFitCalc(f,m);return r.best&&Object.keys(m).some(k=>k!=='pref'&&m[k])?`${esc((nlFamMap()[f]||{}).name)}: <b>${esc(r.best.size)}</b>`:null;}).filter(Boolean);
  card=`<div class="row"><h3 class="sp">${esc(custFull(c))}</h3><span class="tag">${esc({vip:'VIP',frecuente:'Frecuente',nueva:'Nueva',ocasional:'Ocasional'}[nl.seg]||nl.seg||'Sin segmento')}</span></div>
  <div class="grid g4"><div class="kpi"><small>Compras</small><b>${sales.length}</b></div><div class="kpi"><small>Total comprado</small><b>${money(tot)}</b></div><div class="kpi"><small>Puntos</small><b>${pts}</b></div><div class="kpi"><small>Devoluciones</small><b>${rets.length}</b></div></div>
  <div class="grid g3" style="margin-top:.6rem"><div><label for="c3-s">Segmento</label><select id="c3-s">${nlOpt([['','Sin segmento'],['nueva','Nueva'],['ocasional','Ocasional'],['frecuente','Frecuente'],['vip','VIP']],nl.seg||'')}</select></div><div><label for="c3-y">Estilo</label><input id="c3-y" maxlength="60" value="${esc(nl.style||'')}" placeholder="Casual, formal…"></div><div style="align-self:end"><button class="btn gold" data-act="nlC360Save">Guardar</button></div></div>
  <p class="sm">Medidas: ${['pecho','cintura','cadera','altura','pie'].map(k=>m[k]?k+' '+m[k]:'').filter(Boolean).join(' · ')||'sin cargar'} · calce ${esc(m.pref||'regular')} <button class="btn sm" data-act="nlC360Fit">Abrir en el probador</button></p>
  ${sug.length?`<p class="sm">Talle sugerido: ${sug.join(' · ')}</p>`:''}
  <div class="card" style="background:#fbf0f3"><b>Puntos: ${pts}</b> (1 punto cada $ 1.000 de compra) <button class="btn sm gold" data-act="nlRedeem" ${pts>=100?'':'disabled'}>Canjear 100 pts → vale $ 5.000</button>
  <ul class="sm">${plog.map(x=>`<li>${fmtDT(x.ts)} · ${x.pts>0?'+':''}${x.pts} · ${esc(x.why)}</li>`).join('')||'<li class="mut">Sin movimientos.</li>'}</ul></div>
  <h4>Últimas compras</h4><div class="tw"><table><tbody>${sales.slice(-6).reverse().map(s=>`<tr><td>${fmtDT(s.ts)}</td><td>${esc(s.n)}</td><td>${esc(s.channel==='online'?'Online':'Local')}${s.nlSrc==='probador'?' · probador':''}</td><td class="r">${money(s.total)}</td></tr>`).join('')||'<tr><td class="mut">Sin compras.</td></tr>'}</tbody></table></div>
  ${ords.length?`<p class="sm">Pedidos online: ${ords.map(o=>esc(o.n)+' ('+esc(NL_OST[o.state])+')').join(', ')}</p>`:''}
  ${rets.length?`<p class="sm">Devoluciones: ${rets.map(r=>esc(r.name)+' – '+esc(NL_RSN[r.reason])).join('; ')}</p>`:''}`;}
 return `<div class="row"><h1 class="sp">Cliente 360 y promociones</h1></div>
 <div class="grid g2" style="align-items:start"><div class="card"><label for="c3-q">Buscar clienta</label><input id="c3-q" data-nlinp="c3q" value="${esc(C.q||'')}" placeholder="Nombre"><div style="max-height:360px;overflow:auto;margin-top:.4rem">${list.map(x=>`<button class="btn sm ${x.id===C.id?'gold':''}" style="display:block;width:100%;text-align:left;margin:2px 0" data-act="nlC360Pick" data-id="${x.id}">${esc(custFull(x))}${x.channel==='mayorista'?' · mayorista':''}</button>`).join('')||'<p class="sm mut">Sin resultados.</p>'}</div></div>
 <div class="card">${card}</div></div>
 <div class="card"><h3>Reglas de promoción</h3><p class="sm mut">Se aplica <b>una sola</b> regla por compra (la de mayor beneficio) y nunca se acumula con cupón o membresía: gana el mayor.</p>
 <div class="tw"><table><thead><tr><th>Regla</th><th>Detalle</th><th>Activa</th></tr></thead><tbody>${n.promos.map(r=>`<tr><td>${esc(r.name)}</td><td class="sm">${esc(r.note)}${r.pct?' · '+r.pct+' %':''}</td><td><label><input type="checkbox" data-nlchg="promo" data-id="${r.id}" ${r.on?'checked':''}> ${r.on?'Sí':'No'}</label></td></tr>`).join('')}</tbody></table></div></div>`;},null,'Moda');
nlIn.c3q=el=>{nlUI.c360.q=el.value;clearTimeout(nlIn._c);nlIn._c=setTimeout(()=>{const p=el.selectionStart;rerender();const e=document.getElementById('c3-q');if(e){e.focus();try{e.setSelectionRange(p,p);}catch(_){}}},200);};
nlCh.promo=el=>{const r=NL().promos.find(x=>x.id===el.dataset.id);if(r){r.on=el.checked;audit('PROMO',r.name+(r.on?' activada':' desactivada'));save();rerender();}};
A.nlC360Pick=el=>{nlUI.c360.id=el.dataset.id;rerender();};
A.nlC360Save=()=>{const c=custById(nlUI.c360.id);if(!c)return;c.nl=c.nl||{};c.nl.seg=val('c3-s');c.nl.style=val('c3-y').trim();audit('CLIENTE_360',custFull(c)+' · segmento '+(c.nl.seg||'—'));save();toast('Ficha guardada');rerender();};
A.nlC360Fit=()=>{nlLoadCust(nlUI.c360.id);go('probador');};
A.nlRedeem=()=>{const n=NL();const id=nlUI.c360.id;if((n.points[id]||0)<100)return;confirmBox('Canjear puntos','Se descuentan 100 puntos y se emite un vale de $ 5.000 de un solo uso.',()=>{n.points[id]-=100;const code='PTS'+Math.random().toString(36).slice(2,7).toUpperCase();S.coupons.push({id:uid(),code,type:'amt',value:500000,min:0,from:'',to:'',maxUses:1,perCust:1,aud:'todos',active:true,note:'Canje de puntos (ejemplo)',uses:[]});(n.pLog=n.pLog||[]).push({ts:now(),cust:id,pts:-100,why:'Canje · vale '+code});audit('PUNTOS_CANJE',code);save();toast('Vale '+code+' emitido');rerender();},'Canjear');};

/* ===== Avisos de reposición (pedidos desde la ficha) + guía de diseño urbano ===== */
function nlNotifyCard(){const n=NL();const L=n.notify.slice().reverse();
 const row=x=>{const f=nlFamMap()[x.fam]||{name:x.fam};const p=S.products.find(q=>q.fam===x.fam&&q.color===x.color&&q.talle===x.talle);const st=p?Math.max(0,(p.stock||0)+((p.loc&&p.loc.onl)||0)):0;
  const dig=String(x.contact).replace(/\D/g,'');const msg=encodeURIComponent('Hola! Volvió el '+f.name+' ('+nlColName(x.color)+', talle '+x.talle+') que habías pedido (mensaje de ejemplo).');
  const link=dig.length>=8?`<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${dig}?text=${msg}">Avisar por WhatsApp</a>`:`<a class="btn sm" href="mailto:${esc(x.contact)}?subject=${encodeURIComponent('Volvió tu producto')}&body=${msg}">Avisar por mail</a>`;
  return `<tr><td>${fmtDT(x.ts)}</td><td>${esc(f.name)} · ${esc(nlColName(x.color))} · ${esc(x.talle)}</td><td>${esc(x.contact)}</td><td class="r">${st}</td><td>${st>0?link:'<span class="mut sm">sin stock todavía</span>'} <button class="btn sm ghost" data-act="nlNotifyDel" data-id="${x.id}" aria-label="Quitar aviso">✕</button></td></tr>`;};
 return `<div class="card"><h3>Avisos de reposición pedidos desde la tienda <span class="tag sim">ejemplo</span></h3><p class="sm mut">Cada vez que alguien toca «Avisarme cuando vuelva» en un talle agotado queda acá. Cuando entra stock, avisás con un toque. Es demanda real de talles que hoy no podés vender: sirve para decidir qué reponer.</p>
 <div class="tw"><table><thead><tr><th>Cuándo</th><th>Producto</th><th>Contacto</th><th class="r">Stock online</th><th></th></tr></thead><tbody>${L.slice(0,25).map(row).join('')||'<tr><td colspan="5" class="mut">Todavía nadie pidió aviso. Probalo desde la tienda: elegí un talle agotado.</td></tr>'}</tbody></table></div></div>`;}
A.nlNotifyDel=el=>{const n=NL();n.notify=n.notify.filter(x=>x.id!==el.dataset.id);save();rerender();};

/* ===== Guía de diseño UX/UI (identidad urbana en blanco y negro) ===== */
Object.assign(IC,{pen:'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z'});
const nlDs={chip:'M',done:false};
const NLDS_FLOW=[
 ['1 · Descubrir','Portada con buscador, chips por categoría y «Mis medidas». Productos agrupados por modelo (19 en vez de 190 variantes).','Entran por Instagram/WhatsApp; la tienda abre en la grilla, no en un formulario.'],
 ['2 · Explorar','Tarjeta por modelo: precio, colores, rango de talles, «Últimas unidades» y «Tu talle M» si ya cargaste medidas.','Filtrar por categoría y buscar por color o nombre. Sin login.'],
 ['3 · Ficha (PDP)','Producto y «En el cuerpo», color, talle con stock real, calce según compras, guía cm/in, «Combina con».','Es la pantalla que decide: ahí se resuelve la duda de talle.'],
 ['4 · Carrito','Barra fija con cantidad y total; pedido con producto, color y talle; envío bonificado con barra de avance.','Se puede volver a la ficha sin perder el carrito.'],
 ['5 · Entrega y cupón','Retiro, envío local o a otra provincia; cupón de la tarjeta de cliente.','Costos visibles antes de confirmar.'],
 ['6 · Confirmación','Pedido por WhatsApp: el local confirma stock y cobro (link de pago simulado en la demo).','No se simula un pago: se confirma con una persona.'],
 ['7 · Post-compra','Aviso cuando vuelve un talle, cambio por talle y devoluciones con motivo que alimentan el «cómo calza».','Cada devolución mejora la próxima recomendación.']];
const NLDS_PDP=[
 ['Selector de talle con stock','Un botón por talle: disponible, «Quedan 2», agotado (tachado, pero tocable para pedir aviso). Mínimo 52 px de alto.','En la demo'],
 ['Talle recomendado','Etiqueta «TU TALLE» calculada con tus medidas y tu preferencia de calce (motor de calce de la demo).','En la demo'],
 ['Mis medidas','Altura, pecho, cintura, cadera y pie, guardadas sólo en el dispositivo. Se cargan una vez y valen para todas los productos.','En la demo'],
 ['Slider de calce','Ajustado · Regular · Holgado: desplaza la recomendación de talle.','En la demo'],
 ['Guía de talles','Tabla del cuerpo por talle, fila del talle recomendado resaltada, cm/pulgadas, nota sobre estar entre dos talles.','En la demo'],
 ['Cómo calza (comunidad)','Barra normal / chico / grande y una frase accionable («tiende a quedar chico: pedí el siguiente»). Se alimenta con devoluciones por talle.','En la demo (base de ejemplo + devoluciones reales)'],
 ['Vista «En el cuerpo»','Muñeco a escala de tus medidas con el producto, el color y el talle elegidos. No es una foto ni reemplaza probarse el producto.','En la demo'],
 ['Avisarme cuando vuelva','Captura contacto en el talle agotado y lo muestra en el tablero para reponer y avisar.','En la demo'],
 ['CTA fijo','Siempre visible: «Elegí tu talle» → «Agregar al carrito» → «Agregado ✓». Si el talle está agotado cambia a «Avisarme».','En la demo']];
const NLDS_MICRO=[
 ['Entrada de la grilla','Las tarjetas aparecen escalonadas con un fundido lento al entrar en pantalla.','900 ms · ease-out'],
 ['Tarjeta al tocar','La ilustración se acerca apenas (4 %) y sin saltos; al presionar baja la opacidad.','1,4 s'],
 ['Abrir la ficha','Hoja que sube desde abajo; la ilustración entra con escala 94 → 100 %.','340 ms'],
 ['Elegir talle','El botón se rellena de negro con un fundido y hay una vibración corta en celulares. Sin rebotes.','350 ms'],
 ['Cambio de color','El producto se redibuja con fundido; el círculo de color gana anillo.','450 ms'],
 ['Intentar agregar sin talle','La botonera se sacude apenas y el scroll la centra; el mensaje se anuncia por voz.','400 ms'],
 ['Agregar al carrito','Un pequeño cuadrado negro vuela hasta la barra del carrito, la barra se desplaza un instante y el botón confirma con ✓.','620 ms + 450 ms'],
 ['Envío bonificado','La barra de avance crece con cada producto y cambia el mensaje al llegar al umbral.','500 ms'],
 ['Carga','Esqueleto con brillo mientras se prepara la ilustración.','≈ 280 ms']];
function nlDesignHTML(){
 const sw=(h,n,t,tx)=>`<div style="flex:1;min-width:120px;background:${h};color:${tx};border:1.5px solid #14302C;padding:14px 10px"><b style="font-size:.95rem">${n}</b><div class="sm" style="opacity:.85">${h.toUpperCase()}</div><div class="sm">${t}</div></div>`;
 return `<style>.nlds .dsc{border:1.5px solid var(--ink);padding:14px;margin:.6rem 0;background:var(--card)}.nlds table{width:100%}.nlds .chips{display:flex;gap:8px;flex-wrap:wrap;margin:.6rem 0}.nlds .dc{min-width:54px;min-height:48px;border:1.5px solid var(--ink);background:var(--card);font-weight:700;cursor:pointer;color:var(--ink);transition:transform .12s,background .2s,color .2s}.nlds .dc:active{transform:scale(.92)}.nlds .dc[aria-checked=true]{background:var(--ink);color:var(--card);animation:nldsPop .3s}.nlds .dc.out{opacity:.5;text-decoration:line-through}.nlds .cta{min-height:52px;padding:0 20px;background:var(--ink);color:var(--card);border:1.5px solid var(--ink);font-weight:700;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;transition:background .2s,color .2s}.nlds .cta.done{background:var(--card);color:var(--ink)}@keyframes nldsPop{0%{transform:scale(.9)}60%{transform:scale(1.08)}100%{transform:scale(1)}}.nlds .flow{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}.nlds .flow>div{border:1.5px solid var(--ink);padding:10px;background:var(--card)}.nlds .flow b{font-family:Anton,Impact,sans-serif;letter-spacing:.04em;text-transform:uppercase;font-weight:400;font-size:1.05rem}@media(prefers-reduced-motion:reduce){.nlds *{animation:none!important;transition:none!important}}</style>
 <div class="nlds"><div class="row"><h1 class="sp">Diseño minimalista · guía UX/UI</h1><a class="btn gold" href="#menu" target="_blank" rel="noopener">Abrir la tienda y probar la ficha</a></div>
 <p class="mut">Cómo está pensada la tienda para una marca de moda con estilo minimalista y de alta moda (exclusividad, orden y elegancia): flujo, ficha de producto para resolver el talle, animaciones, paleta y tipografía. Todo lo que figura «En la demo» ya funciona en la tienda pública de esta demo (datos de ejemplo).</p>
 <div class="dsc"><h2>1 · Flujo de usuario: del descubrimiento al pago</h2><div class="flow">${NLDS_FLOW.map(([a,b,c])=>`<div><b>${a}</b><p class="sm" style="margin:.3rem 0">${b}</p><p class="sm mut" style="margin:0">${c}</p></div>`).join('')}</div>
  <p class="sm mut" style="margin-top:.6rem">Fricciones que ataca el diseño: no saber el talle (guía + «tu talle» + calce de otros), talle agotado (aviso en vez de perder la venta), no saber el costo de envío (barra y opciones antes de confirmar), perder el carrito al mirar otra producto (carrito persistente y ficha superpuesta).</p></div>
 <div class="dsc"><h2>2 · Ficha de producto: componentes para el problema del talle</h2><div class="tw"><table><thead><tr><th>Componente</th><th>Qué hace</th><th>Estado</th></tr></thead><tbody>${NLDS_PDP.map(([a,b,c])=>`<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="dsc"><h2>3 · Microinteracciones</h2><div class="tw"><table><thead><tr><th>Momento</th><th>Qué pasa</th><th>Duración</th></tr></thead><tbody>${NLDS_MICRO.map(([a,b,c])=>`<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
  <p class="sm mut">Con «reducir movimiento» activado en el dispositivo, todo se muestra sin animar (fundidos y vuelos desactivados). Probá abajo:</p>
  <div role="radiogroup" aria-label="Talle de prueba" class="chips">${['XS','S','M','L','XL'].map(s=>`<button type="button" class="dc ${s==='XL'?'out':''}" role="radio" aria-checked="${nlDs.chip===s}" data-act="nlDsChip" data-s="${s}">${s}</button>`).join('')}</div>
  <button type="button" class="cta ${nlDs.done?'done':''}" data-act="nlDsAdd">${nlDs.done?'✓ Agregado':'Agregar al carrito'}</button></div>
 <div class="dsc"><h2>4 · Paleta y tipografía</h2><div style="display:flex;flex-wrap:wrap;gap:8px">${sw('#14302C','Negro tinta','Texto, botón principal, barra del carrito','#fff')}${sw('#ffffff','Blanco','Fondo y aire','#14302C')}${sw('#F6F4EF','Piedra','Fondo del producto','#14302C')}${sw('#E6E1D6','Hilo','Líneas de 1 px','#14302C')}${sw('#66706B','Gris humo','Texto secundario','#fff')}</div>
  <p class="sm">Contraste: blanco sobre negro 18,9 : 1 · gris humo sobre blanco 5,0 : 1 (ambos superan AA). Principios: fondos neutros (blanco, piedra y negro entero), <b>mucho espacio en blanco</b>, líneas de 1 px en vez de cajas, sin sombras ni vidrio, esquinas rectas, botones rectangulares con letras espaciadas, una sola columna de lectura y la <b>producto como protagonista</b>: es lo único con color. Las señales (stock, agotado, calce) se resuelven con forma y texto, nunca sólo con color. En el panel interno los indicadores de estado (por ejemplo el velocímetro de la meta) conservan un color funcional de la demo base.</p>
  <div style="margin:.6rem 0"><div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:2.6rem;font-weight:300;line-height:1.05">Cormorant Garamond · <i>Titulares</i></div><div class="sm mut">Serif de contraste alto, en peso fino (300) y minúsculas; cursiva para aclaraciones («Denim claro»). Nombres de producto y títulos.</div><div style="font-size:.8rem;font-weight:400;margin-top:.8rem;letter-spacing:.24em;text-transform:uppercase">Jost · Texto e interfaz</div><div class="sm mut">Sans geométrica estilo Futura, pesos 300 y 400. Etiquetas en mayúsculas con tracking +20–26 %, cuerpo 12–15 px con interlineado 1,6; precios con tracking +14 %.</div></div></div>
 <div class="dsc"><h2>5 · Qué medir</h2><p class="sm">Tasa de devolución por talle (tablero de moda) · % de fichas con talle elegido antes de agregar · uso de «Mis medidas» · avisos de reposición por talle · conversión ficha → carrito → pedido. En esta demo sólo hay datos de ejemplo: no son resultados de ningún comercio real.</p></div></div>`;}
reg('diseno','Diseño y estilo','pen','sell',()=>nlDesignHTML(),null,'Moda');
A.nlDsChip=el=>{if(el.dataset.s==='XL'){toast('Talle XL agotado (ejemplo): en la tienda se ofrece «Avisarme»');return;}nlDs.chip=el.dataset.s;rerender();};
A.nlDsAdd=()=>{nlDs.done=true;rerender();setTimeout(()=>{nlDs.done=false;if(location.hash.indexOf('diseno')>=0)rerender();},1400);};


