/* =====================================================================
   V28.3 · CONTROL DE CAJA (25/12/2026) — módulo «control»
   1) Productos quitados del ticket: quitar, bajar cantidad, borrar la operación, descartar un ticket en pausa o cerrar el sistema con
      artículos cargados. Cada ticket lleva un número propio: si después se cobra, lo quitado es una corrección; si no, queda «sin cobrar».
   2) Cierre ciego: quien no es dueño ni encargado cuenta y entrega sin ver ventas ni lo esperado (un solo recuento). El turno queda
      cerrado y el dueño o el encargado lo revisa y lo sella. La nube no deja sellar a un empleado: por eso son dos pasos.
   3) Rebajas de precio por encima del límite: piden PIN o clave del encargado (o siguen con aviso; nunca frena la venta salvo que se pida).
   4) Stock por depósito a la vista en Inventario y Vender. 5) Conteo del día (10 productos). 6) Pérdidas del mes.
   Todo va en la Auditoría de siempre (encadenada y sincronizada): no hay colecciones nuevas ni SQL.
   ===================================================================== */
(function(){
if(typeof A==='undefined'||typeof pos==='undefined'||typeof SCREENS==='undefined'||window.__ctl)return;window.__ctl=1;
const TF=f=>{try{return f();}catch(e){return undefined;}};
const conGI=typeof GI_MODS!=='undefined'&&typeof giOn==='function';
if(conGI)GI_MODS.push({k:'control',t:'Control de caja (cierre ciego y tickets sin cobrar)',d:'Quien atiende cuenta la caja sin ver lo esperado, queda registro de lo que se quita de un ticket sin cobrar y se ven las pérdidas del mes.',plan:'esencial',scr:'control'});
const ini=()=>{if(conGI&&S&&S.cfg){const c=giCfg();if(c.control===undefined)c.control=1;}};
const on=()=>!!(S&&S.cfg)&&(!conGI||(ini(),giOn('control')));
const cfg=()=>Object.assign({ciego:true,ven:'enc',lim:20,obl:false,av:3},(S.cfg&&S.cfg.ctl)||{});
/* dueño: siempre ve todo. Encargado: quien puede cerrar la caja */
const gest=()=>!!user&&(user.role==='admin'||(cfg().ven!=='dueno'&&can('close_cash')));
/* V29.6 · «Control de caja» es un permiso propio. Mientras el administrador no toque los permisos, lo ve quien ya lo veía (cierra la caja). */
PERMS.control='Control de caja: tickets sin cobrar, rebajas y resumen por empleado';
const rolVe=r=>r==='admin'||(cfg().pm?(S.roles[r]||[]).includes('control'):cfg().ven!=='dueno'&&(S.roles[r]||[]).includes('close_cash'));
const veCtl=()=>!!user&&rolVe(user.role);
const separar=()=>{if(cfg().pm)return;Object.keys(S.roles).forEach(r=>{const L=S.roles[r];if(!Array.isArray(L))return;const v=rolVe(r),t=L.includes('control');if(v&&!t)L.push('control');if(!v&&t)S.roles[r]=L.filter(x=>x!=='control');});S.cfg.ctl=Object.assign({},S.cfg.ctl||{},{pm:1});};
const ciego=()=>on()&&!!user&&cfg().ciego&&!gest()&&can('cash_mov');
const deps=()=>TF(()=>conGI&&giOn('depots')&&typeof dpList==='function'&&dpList().length>1)||false;
const n3=q=>typeof numAR==='function'?numAR(q,3):String(q);
const cajaN=s=>typeof cajaNom==='function'?cajaNom(s):'Caja '+((s&&s.caja)||S.tenant.caja);
const ln=L=>n3(L.qty)+' × '+L.name,imp=(L,q)=>Math.round((q==null?L.qty:q)*L.price);
const lista=(X)=>X.map(ln).join(', ').slice(0,290),suma=X=>X.reduce((a,l)=>a+imp(l),0);

/* ---------- 1 · tickets ---------- */
const uidT=()=>'tk'+uid().slice(-8);const tid=()=>pos.ctk||(pos.ctk=uidT());
const base=new WeakMap(),espera=new WeakMap();let enVenta=0,baja=null,conQ=new Set();
const reg1=(ac,det,o)=>{conQ.add(o.eid);audit(ac,det+' · '+money(o.v)+' · caja '+S.tenant.caja,{ent:'ticket',eid:o.eid,old:o.it,nw:String(o.v),reason:o.por||''});};
function menos(L){const b=base.get(L);const t=espera.get(L);if(t){clearTimeout(t);espera.delete(L);}if(b!==undefined&&L.qty<b-1e-9){const d=Math.round((b-L.qty)*1000)/1000;base.set(L,L.qty);reg1('TICKET_MENOS',n3(d)+' × '+L.name+' (de '+n3(b)+' a '+n3(L.qty)+')',{eid:tid(),v:imp(L,d),it:n3(d)+' × '+L.name});}}
const vaciar=()=>pos.lines.forEach(L=>{if(espera.has(L))menos(L);});
{const _p=A.prm;if(_p)A.prm=function(el){const L=on()&&pos.lines[+el.dataset.i];if(L){const b=base.get(L);if(espera.has(L)){clearTimeout(espera.get(L));espera.delete(L);}const q=Math.max(b||0,L.qty);tid();reg1('TICKET_QUITADO',n3(q)+' × '+L.name,{eid:pos.ctk,v:imp(L,q),it:n3(q)+' × '+L.name});}return _p.apply(this,arguments);};}
{const _e=lineEdit;lineEdit=function(i,fld,v){const L=pos.lines[i],q0=L&&L.qty,p0=L&&L.price;const r=_e.apply(this,arguments);if(!L||!on())return r;
  if(pos.lines.indexOf(L)>=0){if(L.qty<q0){if(!base.has(L)||base.get(L)<q0)base.set(L,q0);clearTimeout(espera.get(L));espera.set(L,setTimeout(()=>{if(pos.lines.indexOf(L)>=0)menos(L);},4000));}
   else if(L.qty>q0&&(base.get(L)||0)<=L.qty){base.set(L,L.qty);clearTimeout(espera.get(L));espera.delete(L);}
   if(L.price<p0)rebaja(L,p0);}return r;};}
{const _c=commitSale;commitSale=function(m,a,c,lines){enVenta=!lines||lines===pos.lines?1:0;if(enVenta&&on())TF(vaciar);try{return _c.apply(this,arguments);}finally{enVenta=0;}};}
{const _a=audit;audit=function(ac,det,meta){if(!meta&&user&&S&&S.cfg&&on()){
  if(ac==='VENTA'&&enVenta&&pos.ctk&&conQ.has(pos.ctk))meta={ent:'ticket',eid:pos.ctk};
  else if(ac==='BORRAR_OPERACION'&&pos.lines.length)meta={ent:'ticket',eid:tid(),old:lista(pos.lines),nw:String(suma(pos.lines))};
  else if(ac==='PRESUPUESTO'&&pos.lines.length&&curScreen==='vender')meta={ent:'ticket',eid:tid()};
  else if(ac==='TICKET_ESPERA_DESCARTADO'&&baja)meta={ent:'ticket',eid:baja.tk||baja.id,old:lista(baja.lines),nw:String(suma(baja.lines))};}
 return _a.call(this,ac,det,meta);};}
if(typeof giHoldPut==='function'){const _p=giHoldPut;giHoldPut=function(){const k=pos.ctk;const r=_p.apply(this,arguments);if(r&&r.h){r.h.tk=k||uidT();pos.ctk='';}return r;};
 const _t=giHoldTake;giHoldTake=function(){const r=_t.apply(this,arguments);if(r&&r.h){pos.ctk=r.h.tk||uidT();if(S.audit.some(e=>e.eid===pos.ctk))conQ.add(pos.ctk);}return r;};
 const _d=A.giHoldDrop;if(_d)A.giHoldDrop=function(el){const h=giHolds().find(x=>x.id===el.dataset.id);baja=h?JSON.parse(JSON.stringify(h)):null;return _d.apply(this,arguments);};}
/* lo que está cargado y todavía no se cobró se recuerda en este equipo: si cierran el sistema, queda registrado */
let TAB='';try{TAB=sessionStorage.getItem('ctl.t')||uid();sessionStorage.setItem('ctl.t',TAB);}catch(e){TAB='x';}
const PK='ctl.tk.'+(typeof DBNAME!=='undefined'?DBNAME:'')+'.';
function recordar(){try{const k=PK+TAB;if(!pos.lines.length){if(listo)localStorage.removeItem(k);return;}if(!user||!on())return;localStorage.setItem(k,JSON.stringify({id:tid(),u:user.name,ts:Date.now(),it:lista(pos.lines),v:suma(pos.lines),n:pos.lines.length}));}catch(e){}}
function perdidos(inicio){try{for(let i=localStorage.length-1;i>=0;i--){const kk=localStorage.key(i)||'',j=kk.indexOf(PK);if(j<0)continue;const k=kk.slice(j);const mio=k===PK+TAB;if(mio&&!inicio)continue;let o=null;try{o=JSON.parse(localStorage.getItem(k));}catch(e){}
  if(!o){localStorage.removeItem(k);continue;}if(!mio&&Date.now()-o.ts<90000)continue;if(mio&&pos.lines.length)continue;localStorage.removeItem(k);
  reg1('TICKET_PERDIDO','Se cerró el sistema con '+o.n+' artículo(s) sin cobrar · atendía '+o.u,{eid:o.id,v:+o.v||0,it:o.it,por:o.u});}}catch(e){}}
setInterval(()=>{if(user&&on()&&pos.lines.length)recordar();if(user&&on())perdidos(false);},30000);
{const _c=posCart;posCart=function(){const r=_c.apply(this,arguments);if(!pos.lines.length)pos.ctk='';else{tid();pos.lines.forEach(L=>{if(!base.has(L)||(!espera.has(L)&&base.get(L)<L.qty))base.set(L,L.qty);});}recordar();return r;};}

/* ---------- 3 · permiso del encargado para rebajas ---------- */
let autAbierto=0;
function rebaja(L,p0){const C=cfg(),ref=+L.list||p0;if(gest()||autAbierto||!(C.lim>0)||!(ref>0)||L.price>=ref*(1-C.lim/100)-1)return;const pc=Math.round((1-L.price/ref)*100),i=pos.lines.indexOf(L),nv=L.price,pierde=Math.round((ref-nv)*L.qty),eid=tid();
 const vuelve=()=>{if(pos.lines.indexOf(L)>=0&&L.price===nv){L.price=p0;posCart();}};autAbierto=1;
 const w=modal('Rebaja de '+pc+' %',`<p><b>${esc(L.name)}</b>: de ${money(ref)} a ${money(nv)}.</p><p class="sm mut">Las rebajas de más de ${C.lim} % las autoriza el encargado.</p><label for="ct-a">Quién autoriza</label><select id="ct-a"><option value="">Buscando…</option></select><label for="ct-p">${nube()?'Su clave':'Su PIN'}</label><input id="ct-p" type="password" autocomplete="off" ${nube()?'':'inputmode="numeric"'}>${C.obl?'':'<button class="btn" type="button" id="ct-s" style="width:100%;margin-top:.8rem">Seguir y avisarle al encargado</button>'}`,
  {okText:'Autorizar',cancelText:'Dejar el precio anterior',onOk:async()=>{const r=await autoriza(val('ct-a'),val('ct-p'));if(r.err)return w._err(r.err),false;autAbierto=0;audit('REBAJA_AUTORIZADA',L.name+' · '+money(ref)+' → '+money(nv)+' · autorizó '+r.n,{ent:'ticket',eid,nw:String(pierde)});toast('Rebaja autorizada por '+r.n);}});
 const x=w.querySelector('[data-m=x]');if(x)x.addEventListener('click',()=>{autAbierto=0;vuelve();});
 const s=w.querySelector('#ct-s');if(s)s.onclick=()=>{autAbierto=0;audit('REBAJA_SIN_PERMISO',L.name+' · '+money(ref)+' → '+money(nv)+' ('+pc+' %)',{ent:'ticket',eid,nw:String(pierde)});w.remove();toast('Listo. El encargado lo va a ver en Control de caja.');};
 encargados().then(E=>{AUT=E;const e=w.querySelector('#ct-a');if(e)e.innerHTML=E.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('')||'<option value="">No hay encargados disponibles</option>';});}
let AUT=[];const nube=()=>TF(()=>typeof xfCloud==='function'&&xfCloud())||false;
async function encargados(){const ok=r=>r==='admin'||r==='supervisor';
 if(nube()){try{const R=await sel('miembros?select=usuario_id,rol,nombre,email&comercio_id=eq.'+cl.comercio.id);return R.filter(r=>ok(r.rol)).map(r=>({id:r.usuario_id,name:r.nombre||r.email,email:r.email}));}catch(e){return[];}}
 return S.users.filter(u=>ok(u.role)&&u.pin).map(u=>({id:u.id,name:u.name}));}
const fallo={n:0,t:0};
async function autoriza(id,cl0){const u=AUT.find(x=>x.id===id);if(!u)return{err:'Elegí quién autoriza.'};if(!cl0)return{err:'Falta el PIN o la clave.'};
 if(nube()){if(typeof xfAuthResolve!=='function')return{err:'No se puede verificar ahora.'};const r=await xfAuthResolve(AUT,id,cl0);return r.err?{err:r.err}:{n:u.name};}
 if(Date.now()<fallo.t)return{err:'Demasiados intentos. Esperá 2 minutos.'};
 if(!S.users.some(x=>x.id===id&&x.pin===cl0)){if(++fallo.n>=5){fallo.n=0;fallo.t=Date.now()+120000;audit('REBAJA_BLOQUEO','5 intentos de PIN fallidos');}return{err:'PIN incorrecto.'};}fallo.n=0;return{n:u.name};}

/* ---------- 2 · cierre ciego ---------- */
const DIG=['debito','credito'],TRA=['transferencia','qr','modo'];
const medios=s=>{const a=arqueoCalc(s,arqInputs(s)),g=K=>K.reduce((t,k)=>t+((a.byMethod[k]||{}).gross||0),0);return{ef:a.expectedCash,tj:g(DIG),tr:g(TRA),a};};
const porRevisar=()=>(S.sessions||[]).filter(s=>s.rend&&s.closedAt&&!S.closures.some(c=>c.sessId===s.id));
const BIL=[20000,10000,2000,1000,500,200,100,50];let ct={b:{},s:'',mo:'',tj:'',tr:'',no:''};
const ctVacio=s=>{ct={b:{},s,mo:'',tj:'',tr:'',no:''};};
const ctTot=()=>BIL.reduce((a,v)=>a+v*100*(parseInt(ct.b[v],10)||0),0)+(cents(ct.mo)||0);
const algo=()=>BIL.some(v=>ct.b[v]!==undefined&&ct.b[v]!=='')||ct.mo!=='';
reg('contar','Contar y entregar la caja','list','cash_mov',()=>{const s=openSess();if(!s)return`<h1>Contar y entregar la caja</h1><div class="card"><p>No hay ninguna caja abierta en este equipo.</p></div>`;if(ct.s!==s.id)ctVacio(s.id);const seg=!!s.cta1;
 const f=(id,l,v,ph)=>`<label for="${id}">${l}</label><input id="${id}" data-ct="${id.slice(3)}" inputmode="decimal" autocomplete="off" placeholder="${ph||''}" value="${esc(v)}">`;
 return`<h1>Contar y entregar la caja</h1><p class="mut">${esc(cajaN(s))} · abierta ${esc(fmtDT(s.openedAt))} por ${esc(s.openedBy||'')}</p>${seg?'<div class="warnbox"><b>Segundo conteo.</b> El primero no coincidió. Contá de nuevo con tranquilidad: este es el que queda.</div>':''}${typeof cajaDosHTML==='function'?cajaDosHTML([s.id]):''}
 <div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-top:0">Billetes</h3><div class="ct-b">${BIL.map(v=>`<label for="ct-b${v}">${money(v*100).replace(/,00$/,'')}</label><input id="ct-b${v}" data-cb="${v}" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(ct.b[v]||'')}" aria-label="Cantidad de billetes de ${v}"><span id="ct-x${v}" class="mut">${ct.b[v]?money(v*100*(parseInt(ct.b[v],10)||0)):''}</span>`).join('')}</div>${f('ct-mo','Monedas y otros billetes ($)',ct.mo,'0')}<p class="ct-t">Efectivo contado <b id="ct-tot">${money(ctTot())}</b></p></div>
 <div class="card"><h3 style="margin-top:0">Comprobantes</h3><p class="sm mut">Sumá los comprobantes que tenés. Si no hubo, dejalo vacío.</p>${f('ct-tj','Total de tarjetas ($)',ct.tj)}${f('ct-tr','Total de transferencias y QR ($)',ct.tr)}<label for="ct-no">Algo para avisar (opcional)</label><input id="ct-no" data-ct="no" maxlength="160" value="${esc(ct.no)}" placeholder="Ej.: se pagó el hielo de la caja"><button class="btn gold" style="width:100%;min-height:52px;margin-top:1rem" data-act="ctlEntregar">Entregar la caja</button><p class="sm mut">Al entregar, el turno se cierra y lo revisa el encargado.</p></div></div>`;},null,'Operación');
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||curScreen!=='contar')return;if(t.dataset.cb){const v=t.dataset.cb;ct.b[v]=t.value.replace(/\D/g,'');const x=$('#ct-x'+v);if(x)x.textContent=ct.b[v]?money(v*100*(+ct.b[v])):'';}else if(t.dataset.ct)ct[t.dataset.ct]=t.value;else return;const o=$('#ct-tot');if(o)o.textContent=money(ctTot());});
A.ctlEntregar=()=>{const s=openSess();if(!s||!user)return;if(!algo())return toast('Contá el efectivo (si no hay nada, poné 0 en Monedas).',1);if(pos.lines.length)return toast('Hay artículos cargados en Vender. Cobralos o borralos antes de entregar.',1);
 for(const k of['mo','tj','tr'])if(ct[k]!==''&&!(cents(ct[k])>=0))return toast('Revisá los importes: hay uno que no es un número.',1);const ef=ctTot(),tj=ct.tj===''?null:cents(ct.tj),tr=ct.tr===''?null:cents(ct.tr);
 confirmBox('Entregar la caja',`Contaste <b>${money(ef)}</b> en efectivo${tj!=null?', '+money(tj)+' en tarjetas':''}${tr!=null?', '+money(tr)+' en transferencias':''}. Después no se puede cambiar.`,()=>{
  const M=medios(s),mal=ef!==M.ef||(tj!=null&&tj!==M.tj)||(tr!=null&&tr!==M.tr);
  if(mal&&!s.cta1){s.cta1={ts:now(),user:user.name,ef,tj,tr};audit('CAJA_PRIMER_CONTEO',cajaN(s)+' · contado '+money(ef));save();ctVacio(s.id);rerender();toast('El conteo no coincide. Contá una vez más.',1);return;}
  s.rend={ts:now(),user:user.name,ef,tj,tr,no:String(ct.no||'').replace(/[<>]/g,'').slice(0,160),n:s.cta1?2:1};s.closedAt=s.rend.ts;audit('CAJA_ENTREGADA',cajaN(s)+' · contado '+money(ef)+(s.cta1?' · en el segundo conteo':''));ctVacio('');save();if(typeof cjSet==='function')TF(()=>cjSet(''));toast('Caja entregada. Gracias.');go('caja');},'Entregar');};
SCREENS.contar.show=()=>ciego()&&!!openSess();
['arqueo','cierres','cajasx'].forEach(k=>{const s=SCREENS[k];if(!s)return;const sh=s.show;s.show=()=>!ciego()&&(!sh||sh());});
/* revisión: el dueño abre el arqueo de siempre con el turno entregado */
let rev='';
{const _q=arqSess;arqSess=function(){if(rev&&gest()){const s=S.sessions.find(x=>x.id===rev);if(s&&!S.closures.some(c=>c.sessId===s.id))return s;rev='';}return _q.apply(this,arguments);};}
A.ctlRevisar=el=>{const s=S.sessions.find(x=>x.id===el.dataset.id);if(!s||!gest())return;rev=s.id;const d=arqDraft(s);d.declared=s.rend.ef?pesosStr(s.rend.ef):'0';if(!d.notes)d.notes=('Contó '+s.rend.user+(s.rend.no?': '+s.rend.no:'')).slice(0,200);if(curScreen==='arqueo')rerender();else go('arqueo');};
const dif=(c,e)=>c==null?'<span class="mut">sin cargar</span>':c===e?'<span class="tag ok">coincide</span>':`<b class="${c<e?'neg':''}">${c<e?'faltan ':'sobran '}${money(Math.abs(c-e))}</b>`;
function revHTML(){const L=porRevisar();if(!L.length||!gest())return'';return L.map(s=>{const M=medios(s),r=s.rend;return`<div class="card ct-rev"><div class="row"><h3 class="sp" style="margin:0">${esc(cajaN(s))} · entregada por ${esc(r.user)}</h3><span class="tag warn">Para revisar</span></div><p class="sm mut">${esc(fmtDT(r.ts))}${r.n>1?' · en el segundo conteo (el primero fue '+money((s.cta1||{}).ef||0)+')':''}${r.no?' · «'+esc(r.no)+'»':''}</p>
 <table data-nosort data-vbt-off class="nocards"><thead><tr><th></th><th class="r">Contó</th><th class="r">Debía haber</th><th class="r">Diferencia</th></tr></thead><tbody>${[['Efectivo',r.ef,M.ef],['Tarjetas',r.tj,M.tj],['Transferencias y QR',r.tr,M.tr]].map(x=>`<tr><td>${x[0]}</td><td class="r">${x[1]==null?'—':money(x[1])}</td><td class="r">${money(x[2])}</td><td class="r">${dif(x[1],x[2])}</td></tr>`).join('')}</tbody></table><button class="btn gold" style="margin-top:.7rem" data-act="ctlRevisar" data-id="${s.id}">Revisar y sellar el cierre</button></div>`;}).join('');}
/* el cierre sellado conserva la hora en que se entregó */
const hora=()=>{let c=0;(S.sessions||[]).forEach(s=>{if(s.rend&&s.closedAt!==s.rend.ts){s.closedAt=s.rend.ts;c=1;}});if(c)save();};
/* Caja sin importes que dejen deducir lo esperado */
function tapa(){const v=$('#view');if(!v||curScreen!=='caja'||!ciego())return;
 v.querySelectorAll('.card.kpi').forEach(k=>{if(!/^\s*apertura/i.test((k.querySelector('span')||{}).textContent||''))k.remove();});v.querySelectorAll('.cjtot,.ux-hero-k').forEach(e=>e.remove());
 v.querySelectorAll('.card').forEach(c=>{const h=c.querySelector('h3,summary');if(h&&/Caja de cada|Cobros a conciliar/i.test(h.textContent)&&c.id!=='cj-sales')c.remove();});
 v.querySelectorAll('#cj-sales>p.sm').forEach(p=>{if(/Por medio de pago|no suman/i.test(p.textContent))p.remove();});
 v.querySelectorAll('[data-act=nav][data-id=arqueo]').forEach(b=>{b.dataset.id='contar';b.textContent='🧮 Contar y entregar la caja';});v.querySelectorAll('[data-act=corteX]').forEach(b=>b.remove());}
if(typeof cjRefresh==='function'){const _r=cjRefresh;cjRefresh=function(){const r=_r.apply(this,arguments);TF(tapa);return r;};}

/* ---------- 4 · stock por depósito a la vista ---------- */
const dNom=d=>d.suc?d.suc+(d.name&&d.name!==d.suc?' ('+d.name+')':''):d.name;
const dTxt=id=>dpList().map(d=>dNom(d)+' '+n3(dpQty(id,d.id))).join(' · ');
A.ctlDep=el=>{const p=prod(el.dataset.id);if(!p||!deps())return;const tr=dpQty(p.id,VB_TR);modal('Stock de '+pfull(p),`<table data-nosort data-vbt-off class="nocards"><tbody>${dpList().map(d=>`<tr><td>${esc(dNom(d))}${d.id===dpCur()?' <span class="tag">este equipo</span>':''}</td><td class="r"><b>${n3(dpQty(p.id,d.id))}</b></td></tr>`).join('')}${tr?`<tr><td>En camino entre depósitos</td><td class="r">${n3(tr)}</td></tr>`:''}<tr><td><b>Total</b></td><td class="r"><b>${n3(+p.stock||0)}</b></td></tr></tbody></table>`,{okText:'Listo',noCancel:true});};
function depInv(){if(!deps()||curScreen!=='inventario')return;dpSync();document.querySelectorAll('#view table').forEach(tb=>{const i=[...tb.querySelectorAll('thead th')].findIndex(t=>/^\s*stock/i.test(t.textContent));if(i<0)return;tb.querySelectorAll('tbody tr').forEach(tr=>{const td=tr.children[i],b=tr.querySelector('[data-id]');if(!td||!b||td.querySelector('.ct-d')||!prod(b.dataset.id))return;const x=document.createElement('button');x.type='button';x.className='ct-d';x.dataset.act='ctlDep';x.dataset.id=b.dataset.id;x.textContent=dTxt(b.dataset.id);x.title='Ver el stock por depósito';td.appendChild(x);});});}
function depPos(){if(!deps())return;document.querySelectorAll('#pgrid [data-act=padd][data-id]').forEach(b=>{if(b.querySelector('.ct-dp')||!prod(b.dataset.id))return;const s=document.createElement('span');s.className='ct-dp';s.textContent=dTxt(b.dataset.id);b.appendChild(s);});}
if(typeof posGrid==='function'){const _g=posGrid;posGrid=function(){const r=_g.apply(this,arguments);TF(depPos);return r;};}

/* ---------- 5 · conteo del día ---------- */
if(typeof ivScope==='function'){
 const _s=ivScope;ivScope=function(c){return c&&c.pids?S.products.filter(p=>c.pids.includes(p.id)):_s.apply(this,arguments);};
 const hoyC=()=>ivList().find(c=>c.pids&&dkey(c.ts)===dkey(now()));
 const elige=()=>{const v={},u={},t=now();S.sales.forEach(s=>{if(s.status==='ok'&&s.ts>t-30*864e5)(s.items||[]).forEach(i=>{v[i.pid]=(v[i.pid]||0)+i.qty*i.price;});});ivList().forEach(c=>{if(c.state==='cerrado')Object.entries(c.c1||{}).forEach(([k,x])=>{u[k]=Math.max(u[k]||0,x.ts||0);});});
  const P=S.products.filter(p=>p.active!==false&&!p.archived&&!p.noStock&&p.id!=='p_envio'&&!(typeof isKit==='function'&&isKit(p))&&(v[p.id]||p.stock));const mx=Math.max(1,...P.map(p=>v[p.id]||0));
  return P.map(p=>({p,k:(p.stock<0?2:0)+(v[p.id]||0)/mx+Math.min(1,(t-(u[p.id]||0))/(45*864e5))-(u[p.id]>t-10*864e5?2:0)})).sort((a,b)=>b.k-a.k).slice(0,10).map(x=>x.p.id);};
 A.ctlConteo=()=>{let c=hoyC();if(!c){if(!can('count'))return toast('Sin permiso para contar.',1);const ids=elige();if(!ids.length)return toast('Todavía no hay productos con stock o ventas para contar.',1);
   c={id:uid(),n:typeof vbSeq==='function'?vbSeq('seqTI','TI-',4):'TI',ts:now(),user:user.name,rubro:'',name:'Conteo del día',state:'contando',c1:{},c2:{},dep:TF(()=>giOn('depots')?dpCur():'')||'',pids:ids};ivList().push(c);audit('INVENTARIO_INICIO',c.n+' · '+c.name+' · '+ids.length+' productos');save();}A.ivOpen({dataset:{id:c.id}});};
 const _n=ivCreate;ivCreate=function(rubro){const h=ivList().filter(c=>c.pids&&!['cerrado','anulado'].includes(c.state));h.forEach(c=>{c.rubro='_dia';});try{return _n.apply(this,arguments);}finally{h.forEach(c=>{c.rubro='';});}};
 window.__ctlConteo=()=>{if(curScreen!=='inventariof'||!on())return;const v=$('#view'),b=v&&v.querySelector('[data-act=ivNew]'),s=v&&v.querySelector('#iv-tbl');
  if(b&&!v.querySelector('[data-act=ctlConteo]')){const c=hoyC(),x=document.createElement('button');x.className='btn';x.dataset.act='ctlConteo';x.textContent=c?(c.state==='cerrado'?'✅ Conteo de hoy hecho':'📋 Seguir el conteo de hoy'):'📋 Conteo del día (10 productos)';b.before(x);}
  if(s&&!v.querySelector('.ct-l')){const h=v.querySelector('h2');const c=h&&ivList().find(c=>c.pids&&h.textContent.indexOf(c.n+' ')===0);if(c&&c.state!=='cerrado'){const d=document.createElement('div');d.className='card ct-l';d.innerHTML='<b>Para contar hoy</b><ul>'+c.pids.map(id=>prod(id)).filter(Boolean).map(p=>`<li class="${c.c1[p.id]?'ok':''}"><button type="button" class="btn sm" data-act="ctlElige" data-id="${p.id}">${c.c1[p.id]?'✓ ':''}${esc(pfull(p))}</button></li>`).join('')+'</ul><p class="sm mut">Tocá uno, contá lo que hay en la góndola y en el depósito y escribí el número.</p>';s.before(d);}}};
 A.ctlElige=el=>{const p=prod(el.dataset.id),h=document.querySelector('#view h2'),c=h&&ivList().find(c=>c.pids&&h.textContent.indexOf(c.n+' ')===0);if(!p||!c)return;modal('¿Cuántos hay?',`<label for="ct-q">${esc(pfull(p))}</label><input id="ct-q" inputmode="decimal" autocomplete="off" style="font-size:1.4rem">`,{okText:'Guardar',onOk:w=>{const q=parseNum(val('ct-q'));if(!(q>=0))return w._err('Escribí un número (0 si no queda).'),false;const r=ivCount(c.id,p.id,q,c.state==='revision'?2:1,true);if(r.err)return w._err(r.err),false;rerender();}});};}

/* ---------- pantalla ---------- */
const V={tab:'res',d:'7',m:0};
const SIN=['TICKET_BORRADO','BORRAR_OPERACION','TICKET_PERDIDO','TICKET_ESPERA_DESCARTADO'],QUI=['TICKET_QUITADO','TICKET_MENOS'];
const COMO={BORRAR_OPERACION:'borró el ticket',TICKET_PERDIDO:'se cerró el sistema',TICKET_ESPERA_DESCARTADO:'descartó un ticket en pausa',TICKET_QUITADO:'quitó los productos',TICKET_MENOS:'bajó cantidades'};
/* V29.4 y V29.7 · Almacén RAVE (pedido del dueño): los tickets anteriores al 28/12/2026 00:00 no cuentan; eran pruebas y consultas de precio. No se borra nada: siguen en la Auditoría */
const TK0=typeof DBNAME!=='undefined'&&DBNAME==='rave-almacenrave-v1'?Date.UTC(2026,11,28,3,0,0):0;
/* V29.7 · el dueño puede empezar de cero, borrar un ticket de la lista (y deshacerlo) o anotar qué pasó. Va en la Auditoría: ahí no se borra nada y se ve en todos los equipos */
const desde0=()=>Math.max(TK0,+cfg().desde||0);
const marcas=()=>{const M={};allAudit().forEach(e=>{if(e.ent!=='ctltk')return;const m=M[e.eid]||(M[e.eid]={tb:0,tn:0});if(e.action==='CONTROL_TICKET_NOTA'){if(e.ts>=m.tn){m.tn=e.ts;m.nota=e.reason||'';}}else if(e.ts>=m.tb){m.tb=e.ts;m.fuera=e.action==='CONTROL_TICKET_BORRADO';m.por=e.reason||'';m.quien=e.user;}});return M;};
function datos(desde,hasta){const E=allAudit(),MK=marcas(),t00=desde0(),T={},U={},t1=hasta||Infinity;const us=n=>U[n]||(U[n]={n,ven:0,q:0,qv:0,s:0,sv:0,c:0,r:0,rv:0,a:0});
 const vivo=new Set((S.holds||[]).map(h=>h.tk).filter(Boolean));if(pos.ctk&&pos.lines.length)vivo.add(pos.ctk);const pago=new Set();E.forEach(e=>{if(e.eid&&(e.action==='VENTA'||e.action==='PRESUPUESTO'))pago.add(e.eid);});
 E.forEach(e=>{if(e.ts<desde||e.ts>=t1)return;const a=e.action,v=+e.nw||0;if(a==='CAJON_ABIERTO')us(e.user).c++;else if(a==='ANULAR_VENTA')us(e.user).a++;else if(a==='REBAJA_SIN_PERMISO'||a==='REBAJA_AUTORIZADA'){const u=us(e.user);u.r++;u.rv+=v;}
  else if(e.ent==='ticket'&&e.ts>=t00&&(SIN.includes(a)||QUI.includes(a))){const k=T[e.eid]||(T[e.eid]={id:e.eid,u:(a==='TICKET_PERDIDO'&&e.reason)||e.user,ts:e.ts,q:[],v:0,p:{},b:null,fin:'',caja:(/caja (\S+)$/.exec(e.detail)||[])[1]||''});k.ts=Math.max(k.ts,e.ts);const it=e.old||'';
   if(SIN.includes(a)){k.fin=a;k.b=[it,v];}else{k.fin=k.fin||a;const n=it.slice(it.indexOf('× ')+2),x=k.p[n];if(!x||v>x[1])k.p[n]=[it,v];}}});
 /* el mismo producto no se cuenta dos veces: si seguía en el ticket cuando se borró, vale lo del final */
 Object.values(T).forEach(k=>{const P=Object.entries(k.p).filter(([n])=>!(k.b&&k.b[0].includes(n))).map(x=>x[1]);if(k.b)P.unshift(k.b);k.q=P.map(x=>x[0]);k.v=P.reduce((x,y)=>x+y[1],0);});
 S.sales.forEach(s=>{if(s.ts>=desde&&s.ts<t1&&s.status!=='anulada'&&s.user)us(s.user).ven++;});
 const sin=[],fuera=[];Object.values(T).forEach(k=>{const mk=MK[k.id]||{};k.nota=mk.nota||'';if(mk.fuera&&!pago.has(k.id)&&!vivo.has(k.id)){k.por=mk.por;k.quien=mk.quien;fuera.push(k);return;}const u=us(k.u);if(pago.has(k.id)||vivo.has(k.id)){u.q++;u.qv+=k.v;}else{u.s++;u.sv+=k.v;sin.push(k);}});
 return{U:Object.values(U).filter(u=>u.ven||u.q||u.s||u.c||u.r||u.a).sort((a,b)=>b.sv-a.sv||b.s-a.s),sin:sin.sort((a,b)=>b.ts-a.ts),fuera:fuera.sort((a,b)=>b.ts-a.ts)};}
const ini0=d=>{const x=new Date();x.setHours(0,0,0,0);return x.getTime()-(d-1)*864e5;};
function resHTML(){const D=datos(ini0(+V.d)),t=k=>D.U.reduce((a,u)=>a+u[k],0);const K=(b,s,m)=>`<div class="card kpi"><b class="${m?'neg':''}">${b}</b><span>${s}</span></div>`;
 return`<div class="row ct-ch" role="group" aria-label="Período">${[['1','Hoy'],['7','7 días'],['30','30 días']].map(([k,n])=>`<button class="btn sm ${V.d===k?'gold':''}" data-act="ctlD" data-d="${k}" aria-pressed="${V.d===k}">${n}</button>`).join('')}${isAdm()?`<span class="sp"></span>${cfg().desde&&cfg().desde>TK0?'<button class="btn sm" data-act="ctlCeroNo">↩️ Deshacer el reinicio</button>':''}<button class="btn sm" data-act="ctlCero">🔄 Empezar de cero</button>`:''}</div>${desde0()>ini0(+V.d)?`<p class="sm mut" style="margin:-.4rem 0 .8rem">Los tickets sin cobrar y corregidos cuentan desde el ${esc(fmtDT(desde0()))}.</p>`:''}
 <div class="grid g4">${K(t('s'),'Tickets sin cobrar · '+money(t('sv')),t('s'))}${K(t('q'),'Corregidos y cobrados')}${K(t('c'),'Cajón abierto sin venta')}${K(t('r'),'Rebajas grandes · '+money(t('rv')))}</div>
 <div class="card" style="margin-top:1rem"><h3 style="margin-top:0">Por empleado</h3>${D.U.length?`<div class="tw"><table><thead><tr><th>Empleado</th><th class="r">Ventas</th><th class="r">Sin cobrar</th><th class="r">Importe</th><th class="r">Corregidos</th><th class="r">Cajón</th><th class="r">Rebajas</th><th class="r">Anuladas</th></tr></thead><tbody>${D.U.map(u=>`<tr><td><b>${esc(u.n)}</b></td><td class="r">${u.ven}</td><td class="r">${u.s?`<b class="neg">${u.s}</b>`:0}</td><td class="r">${money(u.sv)}</td><td class="r">${u.q}</td><td class="r">${u.c}</td><td class="r">${u.r}</td><td class="r">${u.a}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Sin movimientos en este período.</p>'}<p class="sm mut">Un ticket sin cobrar no prueba nada por sí solo: el cliente puede haberse arrepentido. Mirá si se repite siempre con la misma persona.</p></div>
 <div class="card" style="margin-top:1rem"><h3 style="margin-top:0">Tickets sin cobrar</h3>${D.sin.length?`<div class="tw"><table><thead><tr><th>Cuándo</th><th>Quién</th><th>Productos</th><th>Qué pasó</th><th class="r">Importe</th>${isAdm()?'<th></th>':''}</tr></thead><tbody>${D.sin.slice(0,60).map(k=>`<tr><td>${esc(fmtDT(k.ts))}</td><td>${esc(k.u)}${k.caja?' <span class="sm mut">caja '+esc(k.caja)+'</span>':''}</td><td>${esc(k.q.filter(Boolean).join(', '))}</td><td>${COMO[k.fin]||''}${k.nota?`<br><span class="sm mut">📝 ${esc(k.nota)}</span>`:''}</td><td class="r">${money(k.v)}</td>${isAdm()?`<td class="r ct-ac"><button class="btn sm" data-act="ctlNota" data-id="${esc(k.id)}" data-n="${esc(k.nota)}">✏️ Editar</button> <button class="btn sm" data-act="ctlBorra" data-id="${esc(k.id)}" data-v="${k.v}" data-u="${esc(k.u)}">🗑️ Borrar</button></td>`:''}</tr>`).join('')}</tbody></table></div>${D.sin.length>60?`<p class="sm mut">Se muestran los últimos 60 de ${D.sin.length}.</p>`:''}`:'<p class="okbox">No hay tickets sin cobrar.</p>'}</div>${isAdm()&&D.fuera.length?`<details class="card" style="margin-top:1rem"><summary><b>Borrados de la lista (${D.fuera.length})</b></summary><div class="tw" style="margin-top:.7rem"><table data-nosort data-vbt-off class="nocards"><tbody>${D.fuera.slice(0,60).map(k=>`<tr><td>${esc(fmtDT(k.ts))}<br><span class="sm mut">${esc(k.u)} · ${money(k.v)}</span></td><td>${esc(k.q.filter(Boolean).join(', '))}<br><span class="sm mut">${esc(k.por||'Sin motivo')} · borró ${esc(k.quien||'')}</span></td><td class="r"><button class="btn sm" data-act="ctlVuelve" data-id="${esc(k.id)}">↩️ Deshacer</button></td></tr>`).join('')}</tbody></table></div><p class="sm mut">No cuentan en el resumen. En la Auditoría siguen todos.</p></details>`:''}`;}
const mkT=(ac,id,det,por)=>{audit(ac,det,{ent:'ctltk',eid:id,old:'',nw:'',reason:String(por||'').replace(/[<>]/g,'').trim().slice(0,160)});save();rerender();};
const MOT=['Era una prueba','Consulta de precio','El cliente se arrepintió','Se cobró en otro ticket'];
A.ctlBorra=el=>{if(!isAdm())return;const{id,v,u}=el.dataset;modal('Borrar de la lista',`<p>Ticket de ${esc(u||'')} por <b>${money(+v||0)}</b>. Deja de contar en el resumen. Lo podés deshacer cuando quieras.</p><label for="ct-mo2">Motivo</label><select id="ct-mo2">${MOT.map(m=>`<option>${m}</option>`).join('')}<option value="">Otro</option></select>`,{okText:'Borrar',onOk:()=>{mkT('CONTROL_TICKET_BORRADO',id,'Ticket sin cobrar de '+(u||'')+' · '+money(+v||0)+' · fuera del control',val('ct-mo2')||'Otro');toast('Borrado de la lista. Para volver atrás: «Borrados de la lista».');}});};
A.ctlVuelve=el=>{if(!isAdm())return;mkT('CONTROL_TICKET_DEVUELTO',el.dataset.id,'Ticket sin cobrar de vuelta en el control');toast('Volvió a la lista');};
A.ctlNota=el=>{if(!isAdm())return;const id=el.dataset.id;modal('Qué pasó con este ticket',`<label for="ct-nt">Nota</label><input id="ct-nt" maxlength="160" autocomplete="off" value="${esc(el.dataset.n||'')}" placeholder="Ej.: el cliente volvió y lo pagó"><p class="sm mut">Lo que se cargó en el ticket no se cambia: queda como prueba.</p>`,{okText:'Guardar',onOk:()=>{mkT('CONTROL_TICKET_NOTA',id,'Nota en un ticket sin cobrar',val('ct-nt'));toast('Nota guardada');}});};
A.ctlCero=()=>{if(!isAdm())return;confirmBox('Empezar de cero','Los tickets sin cobrar y corregidos hasta este momento dejan de contar para todos. Las ventas no se tocan, en la Auditoría sigue todo y lo podés deshacer.',()=>{const a=cfg().desde||0;S.cfg.ctl={...(S.cfg.ctl||{}),desde:now(),desdeAnt:a};audit('CONTROL_REINICIO','Control de caja: tickets sin cobrar desde cero');save();rerender();toast('Listo: cuenta desde ahora');},'Empezar de cero');};
A.ctlCeroNo=()=>{if(!isAdm()||!cfg().desde)return;const c={...S.cfg.ctl};c.desde=c.desdeAnt||0;delete c.desdeAnt;S.cfg.ctl=c;audit('CONTROL_REINICIO_DESHECHO','Control de caja: se deshizo el reinicio');save();rerender();toast('Volvió como estaba');};
function cieHTML(){const L=S.closures.slice(-40).reverse(),R=x=>(S.sessions.find(s=>s.id===x.sessId)||{}).rend;return(revHTML()||'<p class="okbox">No hay cajas para revisar.</p>')+`<div class="card" style="margin-top:1rem"><h3 style="margin-top:0">Últimos cierres</h3>${L.length?`<div class="tw"><table><thead><tr><th>Fecha</th><th>Caja</th><th>Contó</th><th>Selló</th><th class="r">Diferencia</th></tr></thead><tbody>${L.map(c=>{const d=+((c.data||{}).diff)||0;return`<tr><td>${esc(fmtDT(c.ts))}</td><td>${esc(cajaN(c))}</td><td>${esc((R(c)||{}).user||c.user)}</td><td>${esc(c.user)}</td><td class="r ${d<0?'neg':''}">${d?money(d):'sin diferencia'}</td></tr>`;}).join('')}</tbody></table></div>`:'<p class="mut">Todavía no hay cierres.</p>'}</div>`;}
function perHTML(){const h=new Date(),a=new Date(h.getFullYear(),h.getMonth()-V.m,1).getTime(),b=new Date(h.getFullYear(),h.getMonth()-V.m+1,1).getTime(),en=t=>t>=a&&t<b;const G={};
 if(typeof mermasL==='function')mermasL().filter(m=>en(m.ts)).forEach(m=>{const k=(typeof MERMA_T==='object'&&MERMA_T[m.tipo])||'Merma';const g=G[k]||(G[k]={n:0,v:0});g.n++;g.v+=+m.value||0;});let inv={n:0,v:0};TF(()=>ivList().forEach(c=>{if(c.state==='cerrado'&&en(c.closedAt)&&c.adj){if(c.adj.val<0){inv.n++;inv.v-=c.adj.val;}}}));
 let cf={n:0,v:0},cs={n:0,v:0};const suma1=d=>{if(d<0){cf.n++;cf.v-=d;}else if(d>0){cs.n++;cs.v+=d;}};S.closures.forEach(c=>{if(en(c.ts))suma1(+((c.data||{}).diff)||0);});porRevisar().forEach(s=>{if(en(s.rend.ts))suma1(s.rend.ef-medios(s).ef);});
 const F=Object.entries(G).map(([k,g])=>[k,g.n,g.v]);F.push(['Faltantes en los conteos de stock',inv.n,inv.v],['Faltantes de caja',cf.n,cf.v]);const tot=F.reduce((x,f)=>x+f[2],0);let vt=0;S.sales.forEach(s=>{if(s.status==='ok'&&en(s.ts))vt+=s.total;});const D=datos(a,b);
 return`<div class="row ct-ch">${[[0,'Este mes'],[1,'Mes pasado']].map(([k,n])=>`<button class="btn sm ${V.m===k?'gold':''}" data-act="ctlM" data-m="${k}" aria-pressed="${V.m===k}">${n}</button>`).join('')}</div><div class="card"><h3 style="margin-top:0">Pérdidas ${V.m?'del mes pasado':'de este mes'}</h3><p class="ct-t"><b class="${tot?'neg':''}">${money(tot)}</b>${vt&&tot?` <span class="mut">${numAR(tot/vt*100,1)} % de lo vendido</span>`:''}</p><div class="tw"><table data-nosort data-vbt-off class="nocards"><thead><tr><th>Motivo</th><th class="r">Veces</th><th class="r">Importe</th></tr></thead><tbody>${F.sort((x,y)=>y[2]-x[2]).map(f=>`<tr><td>${esc(f[0])}</td><td class="r">${f[1]}</td><td class="r">${money(f[2])}</td></tr>`).join('')}</tbody></table></div><p class="sm mut">La mercadería se cuenta al costo.${cs.v?' Además hubo '+cs.n+' sobrante(s) de caja por '+money(cs.v)+', que no se descuentan.':''} Aparte, tickets sin cobrar: ${D.sin.length} por ${money(D.sin.reduce((x,k)=>x+k.v,0))} a precio de venta.</p></div>`;}
function ajuHTML(){const C=cfg(),k=(id,c,t,s)=>`<label class="chk"><input type="checkbox" id="${id}" ${c?'checked':''}> <span><b>${t}</b><br><span class="sm mut">${s}</span></span></label>`;return`<div class="card"><h3 style="margin-top:0">Cómo se controla</h3>${k('ca-c',C.ciego,'Cierre ciego','Quien atiende cuenta la caja sin ver ventas ni lo que debería haber.')}
 <label for="ca-v">Quién ve lo esperado y las diferencias</label><select id="ca-v"><option value="enc" ${C.ven!=='dueno'?'selected':''}>El dueño y los encargados</option><option value="dueno" ${C.ven==='dueno'?'selected':''}>Sólo el dueño</option></select>
 <label for="ca-l">Pedir permiso si la rebaja supera el (%)</label><input id="ca-l" inputmode="numeric" value="${C.lim}"><p class="sm mut">Con 0 no se pide.</p>${k('ca-o',C.obl,'No dejar seguir sin permiso','Apagado: el vendedor puede seguir y te queda el aviso.')}
 <label for="ca-a">Avisar cuando alguien deje sin cobrar en el día (tickets)</label><input id="ca-a" inputmode="numeric" value="${C.av}"><button class="btn gold" style="margin-top:1rem" data-act="ctlGuardar">Guardar</button></div>`;}
reg('control','Control de caja','shield','close_cash',()=>{const R=porRevisar().length,T=[['res','Tickets'],['cie','Cierres'+(R?' ('+R+')':'')]];if(can('view_cost'))T.push(['per','Pérdidas del mes']);if(isAdm())T.push(['aju','Ajustes']);if(!T.some(x=>x[0]===V.tab))V.tab='res';
 return`<h1>Control de caja</h1><div class="ux-tabs" role="tablist">${T.map(([k,t])=>`<a role="tab" tabindex="0" data-act="ctlT" data-t="${k}" aria-selected="${k===V.tab}" class="${k===V.tab?'on':''}">${t}</a>`).join('')}</div><div style="margin-top:1rem">${{res:resHTML,cie:cieHTML,per:perHTML,aju:ajuHTML}[V.tab]()}</div>`;},null,'Operación');
SCREENS.control.show=()=>on()&&veCtl();Object.defineProperty(SCREENS.control,'perm',{configurable:true,enumerable:true,get:()=>S&&S.cfg&&cfg().pm?'control':'close_cash'});
A.ctlT=el=>{V.tab=el.dataset.t;rerender();};A.ctlD=el=>{V.d=el.dataset.d;rerender();};A.ctlM=el=>{V.m=+el.dataset.m;rerender();};
A.ctlGuardar=()=>{if(!isAdm())return;const l=parseNum(val('ca-l')),a=parseNum(val('ca-a'));if(!(l>=0&&l<=99))return toast('La rebaja va de 0 a 99 %.',1);if(!(a>=1&&a<=99))return toast('El aviso va de 1 a 99 tickets.',1);S.cfg.ctl={...(cfg().pm?{pm:1}:{}),...(cfg().desde?{desde:cfg().desde,desdeAnt:cfg().desdeAnt||0}:{}),ciego:$('#ca-c').checked,ven:val('ca-v'),lim:Math.round(l),obl:$('#ca-o').checked,av:Math.round(a)};audit('CONTROL_CONFIG','cierre ciego '+(S.cfg.ctl.ciego?'sí':'no')+' · rebaja '+S.cfg.ctl.lim+' %');save();toast('Guardado');rerender();};
if(typeof NAV!=='undefined'){let i=NAV.findIndex(x=>x[0]==='cierres');if(i<0)i=NAV.length-1;NAV.splice(i+1,0,['contar',NAV[i][1]],['control',NAV[i][1]]);}
try{UX_SEC_OF.contar=UX_SEC_OF.control=UX_SEC_OF.caja||'Operación comercial';}catch(e){}try{QS_OF.contar=QS_OF.control=QS_OF.caja;}catch(e){}try{QS_EMO.contar='🧮';QS_EMO.control='🔎';}catch(e){}
(window.VB_CAPA_PANTALLAS=window.VB_CAPA_PANTALLAS||[]).push('contar','control');
/* avisos: menú, campana y asistente */
if(typeof uxBadges==='function'){const _b=uxBadges;uxBadges=function(){const b=_b.apply(this,arguments);TF(()=>{if(!on()||!(gest()||veCtl()))return;const P=gest()?porRevisar().length:0,U=!veCtl()?[]:datos(ini0(1)).U.filter(u=>u.s>=cfg().av),tx=[];if(P)tx.push(P+(P===1?' caja entregada para revisar':' cajas entregadas para revisar'));U.forEach(u=>tx.push(u.n+' dejó '+u.s+' tickets sin cobrar hoy'));if(tx.length)b.control={n:P+U.length,c:'red',t:tx.join(' · ')};});return b;};}
let listo=0;
{const _s=showPanel;showPanel=function(){const r=_s.apply(this,arguments);TF(()=>{if(!user||!on())return;if(!listo){listo=1;perdidos(true);}if(curScreen!=='arqueo')rev='';hora();
  if(curScreen==='caja'){tapa();if(gest()&&porRevisar().length){const v=$('#view');if(v&&!v.querySelector('.ct-rev')){const d=document.createElement('div');d.innerHTML=revHTML();const h=v.querySelector('h1');const f=h&&h.closest('.row')||h;if(f&&f.parentNode)f.after(d);else v.prepend(d);}}}
  if(curScreen==='arqueo'&&rev){const v=$('#view'),s=S.sessions.find(x=>x.id===rev);v.querySelectorAll('.ux-hero').forEach(e=>e.remove());if(s&&s.rend&&!v.querySelector('.ct-av')){const d=document.createElement('div');d.className='warnbox ct-av';d.innerHTML=`<b>Estás revisando ${esc(cajaN(s))}, entregada por ${esc(s.rend.user)}.</b> El efectivo contado ya está cargado. Completá lo que falte y confirmá el cierre.`;v.prepend(d);}}
  depInv();if(window.__ctlConteo)__ctlConteo();});return r;};}
const st=document.createElement('style');st.id='ctl-css';st.textContent=`.ct-b{display:grid;grid-template-columns:auto 6.5rem 1fr;gap:.45rem .8rem;align-items:center}.ct-b label{margin:0;font-weight:700;white-space:nowrap}.ct-b input{margin:0;text-align:center;font-size:1.05rem}.ct-b span{text-align:right;font-variant-numeric:tabular-nums}.ct-t{font-size:1.05rem;margin:1rem 0 0;display:flex;justify-content:space-between;gap:.8rem;align-items:baseline;flex-wrap:wrap}.ct-t b{font-size:1.6rem;font-variant-numeric:tabular-nums}.ct-rev{margin:0 0 1rem;border-left:4px solid var(--gold,#ff841a)}.ct-rev td.r,.ct-ch~.card td.r{white-space:nowrap}.ct-ch{gap:.4rem;margin:0 0 1rem;flex-wrap:wrap}
.ct-d{all:unset;box-sizing:border-box;display:block;margin:.25rem 0 0 auto;font-size:.78rem;line-height:1.35;opacity:.85;cursor:pointer;text-decoration:underline dotted;text-align:right;max-width:15rem}.ct-d:focus-visible{outline:3px solid var(--gold,#ff841a)}.ct-dp{font-size:.74rem!important;opacity:.85;white-space:normal}
.ct-ac{white-space:nowrap}.ct-l ul{list-style:none;padding:0;margin:.6rem 0;display:flex;flex-wrap:wrap;gap:.4rem}.ct-l li.ok{opacity:.65}.ct-l button{white-space:normal;text-align:left}`;document.head.appendChild(st);
window.CTL={rolVe,separar,cfg,datos,porRevisar,ciego,gest,on,medios,perdidos};
})();
