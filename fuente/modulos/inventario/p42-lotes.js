/* ===== V27.61 · Vencimientos y lotes (FEFO: primero vence, primero sale) · sólo Almacén RAVE =====
   Adaptación del pedido «Control de Vencimientos y Gestión de Lotes» al sistema real (una página, datos cifrados que
   se sincronizan con la nube como el resto): no hace falta migración en Supabase.
   Datos:  producto → lotes:true · vtoDias (aviso, 15) · vtoBlock (true = no se puede vender vencido)
           S.lotes   → {id,pid,cod,vto:'AAAA-MM-DD',ini,qty,cost,est:'ACTIVO'|'AGOTADO'|'MERMADO',ts,user}
           S.lotMov  → {id,lote,pid,tipo,qty,ref,user,ts}   (INGRESO_COMPRA · INGRESO_INICIAL · VENTA_POS · VENTA_COMBO ·
                                                              MERMA_VENCIMIENTO · AJUSTE_MANUAL · DEVOLUCION)
   Reglas:
   - Venta (y cada artículo de un combo): se descuenta de los lotes por fecha de vencimiento (y por fecha de ingreso si empatan).
     Si un lote a descontar está vencido y el producto «bloquea», la venta no se hace y dice qué retirar de la góndola;
     si sólo «avisa», el cajero confirma antes de cobrar. La auditoría de la venta dice qué lotes salieron.
   - El stock del producto sigue siendo el de siempre (compras, ajustes y recuentos lo mueven como antes). Si entra stock sin fecha
     (por ejemplo una compra), se muestra «N sin fecha» para asignarle vencimiento en el Gestor de lotes; si el stock baja por un
     ajuste, se descuenta de los lotes por FEFO. Ingresar un lote nuevo suma stock.
   - «Pasar a merma»: el saldo del lote queda en 0 (MERMADO), se registra en Mermas como «Vencimiento» con su pérdida y queda en Auditoría. */
const lotesL=()=>S.lotes||(S.lotes=[]);const lotMovL=()=>S.lotMov||(S.lotMov=[]);
const LT_TODAY=()=>dkey(now());
const ltDays=v=>Math.round((Date.parse(v+'T00:00:00')-Date.parse(LT_TODAY()+'T00:00:00'))/864e5);
const ltOn=p=>!!(p&&p.lotes&&!isKit(p));
const ltAct=pid=>lotesL().filter(l=>l.pid===pid&&l.est==='ACTIVO'&&l.qty>1e-9).sort((a,b)=>a.vto<b.vto?-1:a.vto>b.vto?1:a.ts-b.ts);
const ltSum=pid=>Math.round(ltAct(pid).reduce((a,l)=>a+l.qty,0)*1000)/1000;
const ltR=x=>Math.round(x*1000)/1000;
function ltMov(l,tipo,qty,ref){lotMovL().push({id:uid(),lote:l.id,pid:l.pid,tipo,qty:ltR(qty),ref:String(ref||'').slice(0,100),user:user?user.name:'sistema',ts:now()});}
const ltName=l=>(l.cod?'Lote '+l.cod:'Lote del '+dmy(dkey(l.ts)))+' · vto '+dmy(l.vto);
/* estado del producto: vencidos, por vencer, sin fecha */
function ltState(p){if(!ltOn(p))return null;const L=ltAct(p.id);const al=Math.max(0,+p.vtoDias||15);
 const venc=L.filter(l=>ltDays(l.vto)<0),prox=L.filter(l=>{const d=ltDays(l.vto);return d>=0&&d<=al;});
 const sinf=Math.max(0,ltR((+p.stock||0)-ltSum(p.id)));
 return{L,venc,prox,sinf,next:L[0]||null,qv:ltR(venc.reduce((a,l)=>a+l.qty,0)),qp:ltR(prox.reduce((a,l)=>a+l.qty,0)),al};}
/* FEFO: qué lotes saldrían para vender qty */
function ltPlan(pid,qty){const out=[];let r=qty;for(const l of ltAct(pid)){if(r<=1e-9)break;const t=Math.min(l.qty,r);out.push({l,t:ltR(t)});r=ltR(r-t);}return{out,rest:Math.max(0,r)};}
function ltTake(pid,qty,tipo,ref){const P=ltPlan(pid,qty);P.out.forEach(({l,t})=>{l.qty=ltR(l.qty-t);if(l.qty<=1e-9){l.qty=0;l.est='AGOTADO';}ltMov(l,tipo,-t,ref);});return P;}
/* ---------- venta ---------- */
function ltSaleCheck(lines){const need=kitNeed(lines);const venc=[],block=[];
 for(const pid in need){const p=prod(pid);if(!ltOn(p))continue;const P=ltPlan(pid,need[pid]);const v=P.out.filter(x=>ltDays(x.l.vto)<0);if(!v.length)continue;
  const it={p,lots:v};(p.vtoBlock?block:venc).push(it);}
 return{venc,block};}
{const _cs=commitSale;commitSale=function(method,arca,channel,lines,opts){const LL=lines||pos.lines;
 try{const C=ltSaleCheck(LL);if(C.block.length){const x=C.block[0];audit('LOTE_VENCIDO_BLOQUEADO',pfull(x.p)+' · '+x.lots.map(o=>ltName(o.l)).join(' · '));
   return{err:'LOTE_VENCIDO_BLOQUEADO: «'+pfull(x.p)+'» tiene mercadería vencida ('+x.lots.map(o=>'vto '+dmy(o.l.vto)).join(', ')+'). Retirala de la góndola y pasala a merma en Inventario → Stock.'};}}catch(e){}
 const kitPids=new Set();(LL||[]).forEach(l=>{const p=prod(l.pid);if(isKit(p))p.kit.forEach(k=>kitPids.add(k.pid));});const need=kitNeed(LL);
 const r=_cs.apply(this,arguments);if(!r||r.err||!r.sale)return r;
 try{const det=[];for(const pid in need){const p=prod(pid);if(!ltOn(p))continue;const P=ltTake(pid,need[pid],kitPids.has(pid)?'VENTA_COMBO':'VENTA_POS',r.sale.n||r.sale.id);
   if(P.out.length)det.push(pfull(p)+': '+P.out.map(o=>numAR(o.t,3)+' de '+ltName(o.l)).join(' + ')+(P.rest>0?' + '+numAR(P.rest,3)+' sin fecha':''));}
  if(det.length){r.sale.lots=det;audit('VENTA_LOTES',(r.sale.n||'')+' · '+det.join(' · '));save();}}catch(e){}
 return r;};}
/* aviso antes de cobrar si hay vencidos en modo «avisar» */
let ltOk='';
{const _cb=A.cobrar;A.cobrar=function(){try{const C=ltSaleCheck(pos.lines);const key=JSON.stringify(pos.lines.map(l=>[l.pid,l.qty]));
 if(C.block.length){const x=C.block[0];return toast('No se puede vender «'+pfull(x.p)+'»: está vencido (vto '+dmy(x.lots[0].l.vto)+'). Retiralo y pasalo a merma.',1);}
 if(C.venc.length&&ltOk!==key){const self=this,args=arguments;
  modal('Hay productos vencidos en el ticket',`<div class="warnbox"><b>⚠️ Vencido:</b> ${C.venc.map(x=>esc(pfull(x.p))+' (vto '+x.lots.map(o=>dmy(o.l.vto)).join(', ')+')').join(' · ')}</div><p class="sm">Este producto está configurado para <b>avisar</b> y permitir la venta. ¿Cobrás igual?</p>`,
   {okText:'Cobrar igual',onOk:()=>{ltOk=key;audit('VENTA_VENCIDO_CONFIRMADA',C.venc.map(x=>pfull(x.p)).join(' · '));setTimeout(()=>{try{_cb.apply(self,args);}finally{ltOk='';}},0);}});return;}}catch(e){}
 return _cb.apply(this,arguments);};}
/* carrito: «Vence en X días» / «Vencido» en cada línea */
{const _pc=posCart;posCart=function(){const r=_pc.apply(this,arguments);try{document.querySelectorAll('#pcart .cline').forEach(c=>{const i=+((c.querySelector('[data-line]')||{}).dataset||{}).line;const l=pos.lines[i];if(!l)return;
 const p=prod(l.pid);const pids=isKit(p)?p.kit.map(k=>k.pid):[l.pid];let worst=null;
 pids.forEach(pid=>{const q=prod(pid);if(!ltOn(q))return;const P=ltPlan(pid,kitNeed([l])[pid]||l.qty);P.out.forEach(o=>{const d=ltDays(o.l.vto);if(d<=(+q.vtoDias||15)&&(worst==null||d<worst))worst=d;});});
 if(worst==null)return;const row=c.querySelector('.row');if(!row||row.querySelector('.lt-cart'))return;const b=document.createElement('span');b.className='tag lt-cart '+(worst<0?'bad':'warn');b.textContent=worst<0?'🚨 Vencido':worst===0?'⚠️ Vence hoy':'⚠️ Vence en '+worst+' día'+(worst===1?'':'s');row.insertBefore(b,row.querySelector('[data-act=prm]'));});}catch(e){}return r;};}
/* ---------- devoluciones: vuelve a los lotes de esa venta ---------- */
{const _dc=devCommit;devCommit=function(s,lines){const r=_dc.apply(this,arguments);if(!r||r.err)return r;
 try{(lines||[]).forEach(x=>{const it=s.items[x.i];if(!it)return;const p=prod(it.pid);if(!ltOn(p))return;let q=x.qty;
  const mv=lotMovL().filter(m=>m.pid===p.id&&(m.ref===s.n||m.ref===s.id)&&m.qty<0).reverse();
  for(const m of mv){if(q<=1e-9)break;const l=lotesL().find(z=>z.id===m.lote);if(!l||l.est==='MERMADO')continue;const t=Math.min(-m.qty,q);l.qty=ltR(l.qty+t);l.est='ACTIVO';ltMov(l,'DEVOLUCION',t,s.n);q=ltR(q-t);}});save();}catch(e){}return r;};}
/* ---------- ajustes y recuentos: si baja el stock, sale de los lotes por FEFO ---------- */
{const _sa=stockAdjust;stockAdjust=function(p,d,mot){const r=_sa.apply(this,arguments);try{if(ltOn(p)&&d<0){const exceso=ltR(ltSum(p.id)-Math.max(0,+p.stock||0));if(exceso>0)ltTake(p.id,exceso,'AJUSTE_MANUAL',String(mot||'').slice(0,60));save();}}catch(e){}return r;};}
/* ---------- operaciones de lote ---------- */
function ltAdd(p,o,silentStock){const qty=ltR(+o.qty);if(!(qty>0))return{err:'La cantidad tiene que ser mayor a cero.'};if(!/^\d{4}-\d{2}-\d{2}$/.test(o.vto||''))return{err:'Falta la fecha de vencimiento.'};
 const l={id:uid(),pid:p.id,cod:String(o.cod||'').replace(/[<>]/g,'').trim().slice(0,100),vto:o.vto,ini:qty,qty,cost:o.cost>0?Math.round(o.cost):null,est:'ACTIVO',ts:now(),user:user?user.name:'sistema'};
 lotesL().push(l);ltMov(l,o.tipo||'INGRESO_COMPRA',qty,o.ref||'');
 if(!silentStock){p.stock=ltR((+p.stock||0)+qty);if(typeof stockHist==='function')try{stockHist(p,qty,'Ingreso de lote');}catch(e){}}
 audit(o.tipo==='INGRESO_INICIAL'?'LOTE_FECHA_ASIGNADA':'LOTE_INGRESO',pfull(p)+' · '+numAR(qty,3)+' · '+ltName(l)+(silentStock?' (stock existente)':''));return{l};}
function ltMerma(l,obs){const p=prod(l.pid);if(!p||l.est!=='ACTIVO'||!(l.qty>0))return{err:'Ese lote no tiene saldo.'};const q=l.qty;
 const cost=l.cost!=null?l.cost:(+p.cost||0);l.qty=0;l.est='MERMADO';ltMov(l,'MERMA_VENCIMIENTO',-q,obs||'');
 if(typeof mermaRecord==='function'){mermaRecord(p,-q,'vencimiento','Vencimiento de mercadería · '+ltName(l)+(obs?' · '+obs:''));const m=mermasL()[mermasL().length-1];if(m&&m.pid===p.id){m.cost=cost;m.value=Math.round(q*cost);m.lote=l.id;}}
 p.stock=ltR((+p.stock||0)-q);audit('MERMA_VENCIMIENTO',pfull(p)+' · '+numAR(q,3)+' · '+ltName(l)+' · pérdida '+money(Math.round(q*cost))+(obs?' · '+obs:''));return{q,value:Math.round(q*cost)};}
function ltSet(l,nq,mot){const p=prod(l.pid);nq=ltR(nq);if(isNaN(nq)||nq<0)return{err:'Cantidad inválida.'};const d=ltR(nq-l.qty);if(!d)return{};
 l.qty=nq;l.est=nq>0?'ACTIVO':'AGOTADO';ltMov(l,'AJUSTE_MANUAL',d,mot);p.stock=ltR((+p.stock||0)+d);audit('LOTE_AJUSTE',pfull(p)+' · '+ltName(l)+' · '+(d>0?'+':'')+numAR(d,3)+' · '+mot);return{};}
/* ---------- Gestor de lotes (botón «Stock» de un producto con vencimiento) ---------- */
function ltRowsHTML(p){const L=lotesL().filter(l=>l.pid===p.id&&l.est==='ACTIVO'&&l.qty>0).sort((a,b)=>a.vto<b.vto?-1:a.vto>b.vto?1:a.ts-b.ts);const al=+p.vtoDias||15;
 if(!L.length)return '<p class="mut">No hay lotes activos.</p>';
 return `<div class="tw"><table class="lt-t"><thead><tr><th>Lote / ingreso</th><th>Vencimiento</th><th>Estado</th><th class="r">Disponible</th><th></th></tr></thead><tbody>${L.map(l=>{const d=ltDays(l.vto);const st=d<0?`<span class="tag bad">🚨 Vencido hace ${-d} d</span>`:d<=al?`<span class="tag warn">⚠️ ${d===0?'Vence hoy':'Faltan '+d+' d'}</span>`:`<span class="tag ok">Faltan ${d} d</span>`;
  return `<tr><td><b>${esc(l.cod||'Sin número')}</b><div class="sm mut">${esc(dmy(dkey(l.ts)))}${l.cost!=null&&can('view_cost')?' · '+money(l.cost)+' c/u':''}</div></td><td>${esc(dmy(l.vto))}</td><td>${st}</td><td class="r"><b>${numAR(l.qty,3)}</b> ${esc(unitLbl(p.unit))}</td>
  <td class="lt-acts"><button class="btn sm" data-lt="adj" data-id="${l.id}">Ajustar</button>${d<=al?`<button class="btn sm danger" data-lt="mer" data-id="${l.id}">Pasar a merma</button>`:''}</td></tr>`;}).join('')}</tbody></table></div>`;}
function ltManager(p){const S0=ltState(p);
 const body=()=>{const s=ltState(p);return `<div class="lt-head"><div><div class="sm mut">Stock total</div><b class="lt-big">${numAR(+p.stock||0,3)} ${esc(unitLbl(p.unit))}</b>${s.sinf>0?`<div class="tag warn" style="margin-top:.3rem">${numAR(s.sinf,3)} sin fecha de vencimiento</div>`:''}</div>
  <div class="row" style="gap:.4rem;flex-wrap:wrap"><button class="btn gold" data-lt="new">+ Ingresar nuevo lote</button>${s.sinf>0?`<button class="btn" data-lt="asig">Asignar fecha a las ${numAR(s.sinf,3)} sin fecha</button>`:''}</div></div>
  <div id="lt-form" hidden class="card lt-form"><div class="grid g4"><div><label for="lt-q">Cantidad</label><input id="lt-q" inputmode="decimal" autocomplete="off"></div><div><label for="lt-v">Vencimiento</label><input id="lt-v" type="date" min="2000-01-01"></div><div><label for="lt-c">N.° de lote (opcional)</label><input id="lt-c" maxlength="100"></div>${can('view_cost')?`<div><label for="lt-k">Costo unitario (opcional)</label><input id="lt-k" inputmode="decimal" placeholder="${esc(pesosStr(+p.cost||0))}"></div>`:''}</div>
  <div class="row" style="gap:.4rem"><button class="btn gold" data-lt="save">Guardar lote</button><button class="btn ghost" data-lt="cancel">Cancelar</button></div><p class="sm mut" id="lt-mode"></p></div>
  <div id="lt-rows">${ltRowsHTML(p)}</div>
  <p class="sm mut">Al vender se descuenta primero el lote que vence antes. ${p.vtoBlock?'<b>No se puede vender</b> un lote vencido.':'Si hay un lote vencido, el cajero tiene que <b>confirmar</b> antes de cobrar.'} Aviso: ${+p.vtoDias||15} días antes. <button class="btn sm ghost" data-lt="plain">Ajuste común de stock</button></p>`;};
 const w=modal('Lotes · '+pfull(p),`<div id="lt-box">${body()}</div>`,{wide:true,okText:'Cerrar',noCancel:true,onOk:()=>{rerender();}});
 let mode='new';const box=w.querySelector('#lt-box');const paint=()=>{box.innerHTML=body();};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-lt]');if(!b)return;const k=b.dataset.lt;const f=box.querySelector('#lt-form');
  if(k==='new'||k==='asig'){mode=k;f.hidden=false;const s=ltState(p);box.querySelector('#lt-mode').textContent=k==='asig'?'Le pone fecha al stock que ya tenés (no suma stock).':'Suma stock: es mercadería que entra.';if(k==='asig')box.querySelector('#lt-q').value=String(s.sinf).replace('.',',');box.querySelector('#lt-q').focus();return;}
  if(k==='cancel'){f.hidden=true;return;}
  if(k==='plain'){const ov=w.closest('.ov')||w;ov.remove();return LT_PADJ({dataset:{id:p.id}});}
  if(k==='save'){const q=parseNum(val('lt-q')),v=val('lt-v'),c=val('lt-c'),kc=box.querySelector('#lt-k')?cents(val('lt-k')):NaN;const s=ltState(p);
   if(!(q>0))return toast('Indicá la cantidad.',1);if(!v)return toast('La fecha de vencimiento es obligatoria.',1);if(mode==='asig'&&q>s.sinf+1e-9)return toast('Sólo hay '+numAR(s.sinf,3)+' sin fecha.',1);
   const r=ltAdd(p,{qty:q,vto:v,cod:c,cost:kc>0?kc:null,tipo:mode==='asig'?'INGRESO_INICIAL':'INGRESO_COMPRA'},mode==='asig');if(r.err)return toast(r.err,1);save();toast('Lote guardado');paint();return;}
  const l=lotesL().find(x=>x.id===b.dataset.id);if(!l)return;
  if(k==='mer'){modal('Pasar a merma',`<p>Se da de baja todo el saldo del lote: <b>${numAR(l.qty,3)} ${esc(unitLbl(p.unit))}</b> · ${esc(ltName(l))}.</p><p class="sm">Queda en <b>Mermas</b> como «Vencimiento de mercadería» con su pérdida y en Auditoría.</p><label for="lt-o">Observaciones (opcional)</label><input id="lt-o" maxlength="100">`,
   {okText:'Pasar a merma',onOk:()=>{const r=ltMerma(l,val('lt-o'));if(r.err)return toast(r.err,1);save();toast('Merma registrada: '+money(r.value));paint();}});return;}
  if(k==='adj'){modal('Ajustar lote',`<p>${esc(ltName(l))} · hoy: <b>${numAR(l.qty,3)}</b></p><label for="lt-n">Cantidad real</label><input id="lt-n" inputmode="decimal" value="${esc(String(l.qty).replace('.',','))}"><label for="lt-m">Motivo</label><input id="lt-m" maxlength="100">`,
   {okText:'Guardar',onOk:x=>{const n=parseNum(val('lt-n'));if(val('lt-m').trim().length<3)return x._err('El motivo es obligatorio.'),false;const r=ltSet(l,n,val('lt-m').trim());if(r.err)return x._err(r.err),false;save();paint();}});}});
 return w;}
const LT_PADJ=A.padj;
A.padj=function(el){const p=prod(el&&el.dataset&&el.dataset.id);if(ltOn(p))return ltManager(p);return LT_PADJ.apply(this,arguments);};
A.ltOpen=el=>{const p=prod(el.dataset.id);if(p)ltManager(p);};
/* ---------- Inventario: semáforo en Stock y filtro «Vencimientos» ---------- */
let ltF=false;
A.ltFilter=()=>{ltF=!ltF;rerender();};
{const _s=invSortL;invSortL=function(L){if(!ltF||!invCapOn)return _s.apply(this,arguments);
 const rank=p=>{const s=ltState(p);if(!s)return null;if(s.venc.length)return -1e6+ltDays(s.venc[0].vto);if(s.prox.length)return ltDays(s.prox[0].vto);return null;};
 const F=(L||[]).filter(p=>rank(p)!=null);const r=_s.call(this,F);return r.slice().sort((a,b)=>rank(a)-rank(b));};}
function ltInvPost(){const v=$('#view');if(!v)return;const tb=v.querySelector('table.inv');if(!tb)return;
 tb.querySelectorAll('tbody tr:not(.rgroup)').forEach(tr=>{const id=(tr.querySelector('[data-id]')||{}).dataset;const p=id&&prod(id.id);const s=ltState(p);if(!s)return;
  const td=tr.querySelector('td[data-l="Stock"]')||[...tr.children].find(c=>/und|kg|lt|\bl\b/.test(c.textContent)&&c.classList.contains('r'));if(!td||td.querySelector('.lt-pill'))return;
  const b=document.createElement('div');b.className='lt-pill';
  if(s.venc.length)b.innerHTML=`<span class="tag bad">🚨 ${numAR(s.qv,3)} vencido${s.qv===1?'':'s'}</span>`;
  else if(s.prox.length){const d=ltDays(s.prox[0].vto);b.innerHTML=`<span class="tag warn">⚠️ ${numAR(s.qp,3)} vence${s.qp===1?'':'n'} en ${d} d</span>`;}
  else if(s.next)b.innerHTML=`<span class="tag ok">Vto: ${esc(dmy(s.next.vto))}</span>`;
  if(s.sinf>0)b.innerHTML+=`<span class="tag">${numAR(s.sinf,3)} sin fecha</span>`;td.appendChild(b);});
 const tabs=v.querySelector('.rtabs');const n=S.products.filter(p=>{const s=ltState(p);return s&&(s.venc.length||s.prox.length);}).length;
 if(tabs&&!tabs.querySelector('.lt-chip')&&(n||ltF)){const b=document.createElement('button');b.type='button';b.className='rtab lt-chip'+(ltF?' on':'');b.dataset.act='ltFilter';b.setAttribute('aria-pressed',String(ltF));b.innerHTML='⏳ Próximos a vencer / vencidos <b>'+n+'</b>';const add=tabs.querySelector('.rtab.add');tabs.insertBefore(b,add||null);}}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(curScreen==='inventario')ltInvPost();}catch(e){}return r;};}
/* ---------- Formulario de producto: más ordenado + vencimiento ---------- */
{const _pe=A.pedit;A.pedit=function(el){const p=S.products.find(x=>x.id===(el&&el.dataset&&el.dataset.id))||null;const w=_pe.apply(this,arguments);try{const n=document.querySelectorAll('#pm-n');const box=n.length?(n[n.length-1].closest('.modal, .ov > div')||n[n.length-1].parentElement):null;ltForm(box,p);}catch(e){}return w;};}
function ltForm(w,p){if(!w||!w.querySelector('#pm-n')||w.querySelector('#pm-lt'))return;const ov=w.closest('.ov')||w;const q=s=>w.querySelector(s);
 /* 1) presentación y grupo/bodega: fuera de la vista (se conservan los datos guardados) */
 const sub=q('#pm-sub');if(sub){const g=sub.closest('.grid');if(g)g.hidden=true;}
 /* 2) reglas y control */
 const ns=q('#pm-ns'),ac=q('#pm-a');const lblOf=x=>x&&x.closest('label');
 const ru=document.createElement('div');ru.className='card pf-rules';ru.innerHTML=`<h4>Reglas y control</h4>
  <label class="chk"><input type="checkbox" id="pm-lt" ${p&&p.lotes?'checked':''}> Controla vencimiento / lotes</label>
  <div id="pm-ltp" class="pf-ltp" ${p&&p.lotes?'':'hidden'}><div class="grid g2"><div><label for="pm-ltd">Días de aviso previo</label><input id="pm-ltd" inputmode="numeric" value="${p&&p.vtoDias!=null?p.vtoDias:15}"></div>
   <div><label for="pm-ltb">En caja, si está vencido</label><select id="pm-ltb"><option value="0" ${p&&p.vtoBlock?'':'selected'}>Avisar al cajero (permitir venta)</option><option value="1" ${p&&p.vtoBlock?'selected':''}>Bloquear la venta</option></select></div></div>
   <div id="pm-lti"><p class="sm mut" id="pm-ltih">Lote inicial del stock que cargás ahora:</p><div class="grid g2"><div><label for="pm-ltv">Fecha de vencimiento</label><input id="pm-ltv" type="date"></div><div><label for="pm-ltc">N.° de lote (opcional)</label><input id="pm-ltc" maxlength="100"></div></div></div></div>`;
 const before=lblOf(ns)||lblOf(ac);if(before)before.parentNode.insertBefore(ru,before);else q('#pm-n').parentNode.appendChild(ru);
 [ns,ac].map(lblOf).filter(Boolean).forEach(l=>ru.appendChild(l));
 const kb=q('#kit-box');if(kb)ru.after(kb); /* «Es un combo» queda junto a las reglas, con su armado */
 /* 3) opciones avanzadas y menú digital: plegadas */
 const adv=document.createElement('details');adv.className='vbf pf-adv';adv.innerHTML='<summary>⚙️ Opciones avanzadas y menú digital</summary><div class="pf-advb"></div>';const ab=adv.querySelector('.pf-advb');
 const pick=[];const plu=q('#pm-plu');if(plu)pick.push(plu.closest('div.grid>div')||plu.parentElement);
 const mk=q('#pm-mk');if(mk){pick.push(q('label[for="pm-mk"]'),mk);}
 const d=q('#pm-d');if(d){pick.push(q('label[for="pm-d"]'),d);}const e=q('#pm-e');if(e){pick.push(q('label[for="pm-e"]'),e);}
 const mp=q('#mpb');if(mp)pick.push(mp);const pm=lblOf(q('#pm-m'));if(pm)pick.push(pm);
 (q('#kit-box')&&q('#kit-box').previousElementSibling===ru?q('#kit-box'):ru).after(adv);pick.filter(Boolean).forEach(x=>{if(!ab.contains(x)&&!x.contains(ru))ab.appendChild(x);});
 /* precios mayoristas por presentación: plegado (abierto si el producto ya tiene presentaciones) */
 const wp=q('#wp-box');if(wp&&!wp.closest('details')){const dd=document.createElement('details');dd.className='vbf pf-ws';dd.open=!!(p&&p.pres&&p.pres.length);dd.innerHTML='<summary>📦 Precios mayoristas por presentación'+(p&&p.pres&&p.pres.length?' <span class="tag">'+p.pres.length+'</span>':'')+'</summary>';wp.before(dd);dd.appendChild(wp);}
 /* comportamiento */
 const lt=q('#pm-lt'),pan=q('#pm-ltp'),ini=q('#pm-lti'),st=q('#pm-st');
 const needIni=()=>{const s=parseNum((st&&st.value)||'0');if(!p)return s>0;return !p.lotes&&s>0&&ltSum(p.id)<s;};
 const upd=()=>{pan.hidden=!lt.checked;ini.hidden=!(lt.checked&&needIni());const h=q('#pm-ltih');if(h)h.textContent=p?'Fecha de vencimiento del stock que ya tenés:':'Lote inicial del stock que cargás ahora:';};
 lt.addEventListener('change',upd);if(st)st.addEventListener('input',upd);upd();
 const ok=ov.querySelector('[data-m=ok]');if(!ok)return;
 ok.addEventListener('click',ev=>{if(!lt.checked){LT_PEND={pid:p?p.id:null,name:val('pm-n').trim(),on:false};return;}
  const dd=parseInt(val('pm-ltd'),10);if(!(dd>=0&&dd<=365)){ev.stopImmediatePropagation();ev.preventDefault();return toast('Días de aviso: entre 0 y 365.',1);}
  if(!ini.hidden&&!val('pm-ltv')){ev.stopImmediatePropagation();ev.preventDefault();q('#pm-ltv').focus();return toast('Poné la fecha de vencimiento del lote inicial.',1);}
  LT_PEND={pid:p?p.id:null,name:val('pm-n').trim(),on:true,dias:dd,block:val('pm-ltb')==='1',vto:ini.hidden?'':val('pm-ltv'),cod:val('pm-ltc'),n0:S.products.length};
  setTimeout(ltApplyPend,0);},true);}
let LT_PEND=null;
function ltApplyPend(){const P=LT_PEND;LT_PEND=null;if(!P)return;const p=P.pid?prod(P.pid):S.products.slice(P.n0).find(x=>x.name===P.name);if(!p)return; /* no se guardó (error en el formulario) */
 if(!P.on){if(p.lotes){p.lotes=false;audit('LOTES_DESACTIVADO',pfull(p));save();}return;}
 const was=!!p.lotes;p.lotes=true;p.vtoDias=P.dias;p.vtoBlock=P.block;
 if(P.vto){const falt=ltR((+p.stock||0)-ltSum(p.id));if(falt>0)ltAdd(p,{qty:falt,vto:P.vto,cod:P.cod,cost:+p.cost||null,tipo:'INGRESO_INICIAL'},true);}
 if(!was)audit('LOTES_ACTIVADO',pfull(p)+' · aviso '+P.dias+' d · '+(P.block?'bloquea vencidos':'avisa vencidos'));save();rerender();}
(function(){const st=document.createElement('style');st.textContent=`
.lt-pill{display:flex;flex-wrap:wrap;gap:.25rem;margin-top:.25rem}.lt-pill .tag{font-size:11px;white-space:nowrap}
.tag.warn{background:#FFF1D6;color:#7A4B00;border-color:#F1C46B}.tag.bad{background:#FDE8E6;color:#8A1C12;border-color:#F2B3AB}.tag.ok{background:#E3F4E8;color:#15603A;border-color:#9FD3B0}
html[data-theme=dark] .tag.warn{background:#2A1F0B;color:#FFC46B;border-color:#5A3F12}html[data-theme=dark] .tag.bad{background:#2A1212;color:#FF8A80;border-color:#5A2020}html[data-theme=dark] .tag.ok{background:#0F2418;color:#7EE0A8;border-color:#1E4A30}
.rtab.lt-chip.on{background:#c0392b;border-color:#c0392b;color:#fff}
.lt-head{display:flex;justify-content:space-between;align-items:flex-end;gap:.8rem;flex-wrap:wrap;margin-bottom:.7rem}.lt-big{font-size:1.6rem;font-variant-numeric:tabular-nums}
.lt-form{margin:.4rem 0 .8rem;padding:.8rem}.lt-acts{white-space:nowrap;text-align:right}.lt-acts .btn{margin-left:.25rem}
.lt-cart{margin-right:.3rem}
.pf-rules{margin:.8rem 0;padding:.8rem}.pf-rules h4{margin:0 0 .4rem;font-size:.95rem}.pf-ltp{margin:.3rem 0 .5rem;padding:.6rem;border:1px dashed var(--line);border-radius:12px}
details.pf-adv,details.pf-ws{margin:.4rem 0}details.pf-adv>summary,details.pf-ws>summary{font-weight:700}.pf-advb{padding:.3rem 0}
`;document.head.appendChild(st);})();
