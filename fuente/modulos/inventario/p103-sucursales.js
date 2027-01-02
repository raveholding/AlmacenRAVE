/* ===== Sucursales: cada una con su caja y su depósito (30/12/2026) · todo Vincular Business =====
   Nace apagado (Módulos → «Sucursales», desde VB Crecer). Al prenderlo:
   · cada sucursal tiene su caja y su depósito, que se crean solos al darla de alta;
   · al abrir la caja de una sucursal, ese equipo descuenta el stock de su depósito;
   · el administrador mueve plata (traspasos entre cajas) y stock (remito interno) entre sucursales; nadie más, salvo que él lo habilite.
   Usa lo que ya existía: perfil de cajas «Multisucursal» (p3c), traspasos (p3f) y depósitos (p21). No hay otro libro ni otro stock.
   Apagarlo no borra nada. S.branches[].dep = depósito de la sucursal (si falta, el del mismo id). */
(function(){if(typeof dpSend!=='function'||typeof cashProfile!=='function'||typeof GI_MODS==='undefined')return;
const nube=()=>{try{return typeof CLOUD!=='undefined'&&!!CLOUD.on&&typeof cl==='object';}catch(e){return false;}};
GI_MODS.push({k:'sucursales',t:'Sucursales',d:'Cada sucursal con su caja y su depósito. El administrador mueve plata y stock entre ellas.',plan:'mayorista',scr:'cajasx',dep:['depots']});
const on=()=>{try{return cashProfile()==='branches'&&giOn('depots');}catch(e){return false;}};
window.VB_SUC=on;
const actS=()=>(S.branches||[]).filter(b=>b.active!==false);
const depDe=b=>b&&(dpById(b.dep)?b.dep:dpById(b.id)?b.id:'');
const cod=(p,L)=>{let n=1;while(L.some(x=>String(x.code).toLowerCase()===(p+n).toLowerCase()))n++;return p+n;};
/* una sucursal nueva nace con su depósito y su caja (una sola vez: lo que después se cambie o borre se respeta) */
function completar(){if(!on()||!user||user.role!=='admin')return;S.registers=S.registers||[];
 for(const b of actS()){if(!depDe(b)){const n=String(b.name).slice(0,40);dpList().push({id:b.id,name:n,suc:n});b.dep=b.id;audit('DEPOSITO_NUEVO',n+' · de la sucursal');}
  if(!b.lista){b.lista=1;if(!S.registers.some(r=>r.branchId===b.id&&r.type!=='main')){S.registers.push({id:uid(),code:cod('',S.registers),name:'Caja '+String(b.name).slice(0,34),type:'operational',branchId:b.id,parentId:'',active:true,created:now()});audit('CAJA_ALTA','Caja '+b.name+' · de la sucursal');}}}}
/* el equipo descuenta del depósito de la caja que está usando */
function alinear(){if(!on()||!user||typeof openSess!=='function')return;const s=openSess(),r=s&&s.regId&&regOf(s.regId),id=depDe(brOf((s&&s.branchId)||(r&&r.branchId)));if(id&&dpCur()!==id)dpSetCur(id);}
{const o=save;save=function(){try{completar();alinear();}catch(e){console.warn('suc',e&&e.message);}return o.apply(this,arguments);};}

/* prender y apagar */
function prender(){S.registers=S.registers||[];S.branches=S.branches||[];
 if(!S.registers.length){const r={id:uid(),code:String(S.tenant.caja||1),name:'Caja '+(S.tenant.caja||1),type:'operational',branchId:'',parentId:'',active:true,created:now()};S.registers.push(r);S.tenant.regId=r.id;S.sessions.filter(s=>!s.closedAt&&!s.regId&&s.caja===S.tenant.caja).forEach(s=>{s.regId=r.id;s.regName=r.name;});}
 if(!actS().length)S.branches.push({id:uid(),code:cod('',S.branches),name:'Casa central',active:true,dep:dpList()[0].id,lista:1});
 const c=actS()[0];if(!depDe(c))c.dep=dpList()[0].id;S.registers.forEach(r=>{if(!r.branchId)r.branchId=c.id;});S.sessions.forEach(s=>{if(!s.closedAt&&!s.branchId){const r=regOf(s.regId);if(r)s.branchId=r.branchId;}});
 S.cfg.cashProfile='branches';}
{const o=giSetMod;giSetMod=function(k,v){const dAntes=giOn('depots');
  if(k==='depots'&&!v&&cashProfile()==='branches'&&giCfg().sucursales)return'Primero apagá «Sucursales»: cada una tiene su depósito.';
  if(k==='sucursales'&&!v){const e=o.apply(this,arguments);if(!e){S.cfg.cashProfile=(S.registers||[]).some(r=>r.type==='main')?'main':'multi';save();}return e;}
  const e=o.apply(this,arguments);if(e)return e;
  if(v&&!dAntes&&giOn('depots'))estrenar();
  if(k==='sucursales'&&v){prender();save();}return e;};}
/* el interruptor dice la verdad aunque el perfil se haya cambiado en Configuración */
const cuadra=()=>{try{const c=giCfg(),v=on()?1:0;if(c.sucursales!==v&&(v||c.sucursales!==undefined))c.sucursales=v;}catch(e){}};
window.VB_SUC_CUADRA=cuadra;

/* mover stock entre sucursales: sólo el administrador (o quien él habilite). Recibir lo enviado sigue igual */
PERMS.mover_suc='Mover stock entre sucursales';
{const o=dpSend;dpSend=function(){if(on()&&!can('mover_suc'))return{err:'Sólo el Dueño mueve stock entre sucursales (o quien él habilite en Usuarios y permisos).'};return o.apply(this,arguments);};
 const n=A.dpSendNew;A.dpSendNew=function(){if(on()&&!can('mover_suc'))return toast('Sólo el Dueño mueve stock entre sucursales. Pedíselo desde acá: anotá qué hace falta en «Reposición».',1);return n.apply(this,arguments);};}
A.sucStock=()=>{if(dpList().length<2)return toast('Primero agregá otra sucursal.',1);A.dpSendNew();if(can('mover_suc'))go('depositos');};
/* «Cajas y sucursales»: arriba, qué tiene cada una y los dos botones */
{const s=SCREENS.cajasx;if(s){const o=s.render;s.render=function(){let h=o.apply(this,arguments);if(!on()||typeof h!=='string')return h;
  const L=actS(),P=S.products.filter(p=>p.active!==false&&!p.archived&&p.id!=='p_envio'),cv=can('view_cost');
  const c=`<div class="card" id="suc-card" style="margin-bottom:1rem"><div class="row" style="flex-wrap:wrap;gap:.5rem"><b class="sp" style="font-size:1.1rem">Qué tiene cada sucursal</b>${xfCan()?'<button class="btn gold" data-act="xfer">💵 Mover plata</button>':''}${can('mover_suc')?'<button class="btn gold" data-act="sucStock">📦 Mover stock</button>':''}${can('config')?'<button class="btn" data-act="brEdit" data-id="">+ Agregar sucursal</button>':''}</div>
  <div class="grid g3" style="margin-top:.8rem">${L.map(b=>{const d=depDe(b),R=(S.registers||[]).filter(r=>r.branchId===b.id&&r.active!==false),ab=R.filter(r=>openOf(r.id));let n=0,v=0;P.forEach(p=>{const q=d?dpQty(p.id,d):0;if(q>0){n++;v+=q*(+p.cost||0);}});
   return`<div class="suc-i" style="border:1px solid var(--line);border-radius:14px;padding:.8rem 1rem"><b>${esc(b.name)}</b><p class="sm" style="margin:.3rem 0 0">Caja: ${R.map(r=>esc(r.name)+(openOf(r.id)?' <span class="tag ok">abierta</span>':'')).join(', ')||'sin caja'}<br>Depósito: ${esc((dpById(d)||{}).name||'sin depósito')}<br>${n} artículos con stock${cv?' · '+money(Math.round(v)):''}</p></div>`;}).join('')}</div>
  <p class="sm mut" style="margin:.7rem 0 0">Este equipo descuenta de <b>${esc((dpById(dpCur())||{}).name||'')}</b>. Cambia solo al abrir la caja de otra sucursal.</p></div>`;
  h=h.replace('<button class="btn gold" data-act="xfer">Traspasar fondos</button>','');
  const i=h.indexOf('</h1>'),j=i<0?0:h.indexOf('</div>',i)+6;return h.slice(0,j)+c+h.slice(j);};}}

/* ---------- con nube: varios equipos a la vez ----------
   El reparto por depósito (S.dstk) se guardaba como número final: dos sucursales vendiendo juntas se pisaban. Cada equipo guarda SUS movimientos
   por depósito en un registro propio (S.dstkD, id «equipo~artículo») y S.dstk es la suma de todos. Lo que cambia por otro equipo nunca se carga a
   la sucursal de éste. S.dpB = stock total ya repartido por este equipo. El total del artículo sigue igual que siempre.
   Al prender los depósitos en un comercio que ya vende, sólo el equipo que los prendió reparte el stock que había (S.cfg.dpV). */
let estrenar=()=>{};
if(nube()&&typeof VB30_COLS!=='undefined'&&typeof applyRec==='function'&&VB30_COLS.some(x=>x.c==='dstk')){
 VB30_COLS.find(x=>x.c==='dstk').key='dstkD';
 const D=()=>S.dstkD||(S.dstkD=[]),B=()=>S.dpB||(S.dpB={}),z=n=>Math.round((+n||0)*1000)/1000,pd=r=>r.pid||r.id;
 /* índice por artículo: se completa con lo que se agrega y se rehace si algo se quitó; sin esto, bajar todo recorría la lista entera por cada renglón */
 let iA=null,iN=0,iU=null,iM=null;const de=pid=>{const L=D();if(iA!==L||L.length<iN||(iN&&L[iN-1]!==iU)){iA=L;iN=0;iM=new Map();}for(;iN<L.length;iN++){const k=pd(L[iN]),g=iM.get(k);g?g.push(L[iN]):iM.set(k,[L[iN]]);}iU=iN?L[iN-1]:null;return iM.get(pid)||[];};
 const suma=pid=>{const q={};let min={};de(pid).forEach(r=>{if(r.min&&!r.q){min=r.min;return;}for(const k in r.q)q[k]=z((q[k]||0)+r.q[k]);});return{q,min};};
 const todo=()=>{const M=new Map();D().forEach(r=>{let x=M.get(pd(r));if(!x)M.set(pd(r),x={q:{},min:{}});if(r.min&&!r.q){x.min=r.min;return;}for(const k in r.q)x.q[k]=z((x.q[k]||0)+r.q[k]);});return M;};
 const ver=(pid,x)=>{const r=dpRec(pid);r.q=Object.assign({},x.q);r.min=Object.assign({},x.min);};
 const mio=(pid,k,d)=>{const id=cl.dev+'~'+pid;let r=de(pid).find(x=>x.id===id);if(!r)D().push(r={id,pid,q:{}});r.q[k]=z((r.q[k]||0)+d);};
 const tot=x=>z(Object.values(x.q).reduce((a,b)=>a+(+b||0),0));
 estrenar=()=>{const M=todo();S.dpB={};for(const p of S.products)B()[p.id]=M.has(p.id)?tot(M.get(p.id)):0;S.cfg.dpV=S.dpV=(+S.cfg.dpV||0)+1;};
 /* pasa a «mis movimientos» lo que cambió en este equipo: traslados y conteos (S.dstk) y ventas, compras o ajustes (stock del artículo) */
 const uno=(p,x,v)=>{const cur=dpCur();let mov=0,ca=false;
  if(v){const K=new Set(Object.keys(v.q||{}).concat(Object.keys(x.q)));K.forEach(k=>{const d=z((+(v.q||{})[k]||0)-(x.q[k]||0));if(d){mio(p.id,k,d);x.q[k]=z((x.q[k]||0)+d);mov=z(mov+d);ca=true;}});
   if(canon(v.min||{})!==canon(x.min||{})){const id='m~'+p.id;let r=D().find(y=>y.id===id);if(!r)D().push(r={id,pid:p.id});r.min=Object.assign({},v.min);x.min=r.min;}}
  const st=z(p.stock),res=z(st-(B()[p.id]||0)-mov);if(res){mio(p.id,cur,res);x.q[cur]=z((x.q[cur]||0)+res);ca=true;}B()[p.id]=st;if(ca)ver(p.id,x);};
 const alDia=()=>{if((+S.cfg.dpV||0)===(+S.dpV||0))return;S.dpV=+S.cfg.dpV||0;const M=todo();S.dpB={};S.dstk=[];for(const p of S.products){B()[p.id]=z(p.stock);if(M.has(p.id))ver(p.id,M.get(p.id));}};
 dpSync=function(){if(!cl.ready||!giOn('depots')||!S.products)return;alDia();const M=todo(),V=new Map((S.dstk||[]).map(r=>[r.id,r]));
  for(const p of S.products){if(p.id==='p_envio')continue;const v=V.get(p.id);if(!v&&!M.has(p.id)&&!(+p.stock)&&!B()[p.id])continue;uno(p,M.get(p.id)||{q:{},min:{}},v);}};
 const _a=applyRec;applyRec=async function(r){
  if(r.coleccion==='prod'&&giOn('depots')){alDia();const a=prod(r.id);if(a&&S.dpB&&S.dpB[a.id]!==undefined)uno(a,suma(a.id),(S.dstk||[]).find(x=>x.id===a.id));const antes=a?z(a.stock):0,nuevo=!a||B()[r.id]===undefined;const o=await _a.apply(this,arguments);
   const d=prod(r.id);if(d)B()[r.id]=nuevo?z(d.stock):z(B()[r.id]+z(d.stock)-antes);else delete B()[r.id];return o;}
  if(r.coleccion==='dstk'){const pid=String((r.datos&&r.datos.pid)||(String(r.id).includes('~')?String(r.id).split('~').slice(1).join('~'):r.id));const p=prod(pid);if(p&&giOn('depots')&&S.dpB&&S.dpB[pid]!==undefined)uno(p,suma(pid),(S.dstk||[]).find(x=>x.id===pid));const o=await _a.apply(this,arguments);ver(pid,suma(pid));return o;}
  return _a.apply(this,arguments);};
 /* numeración sin repetidos: cada equipo numera con su caja (PV-2-00015) y sigue desde el último que existe, aunque se borre el navegador */
 const SEQ={seqPV:'sordr',seqRM:'remitos',seqAC:'acopios',seqTD:'tdep',seqTI:'counts',seqCR:'cobrRuta',seqCA:'cambios',seqDV:'devt',seqOP:'deals'};
 if(typeof vbSeq==='function'){const o=vbSeq;vbSeq=function(k,pre,w){if(!on()&&!(typeof ES_NUBE_VB==='function'&&ES_NUBE_VB()))return o.apply(this,arguments);const c=+S.tenant.caja||1,ini=/^R-0001-$/.test(pre)?'R-'+String(c).padStart(4,'0')+'-':pre+c+'-';let m=+(S[k+'@'+c])||0;
  (S[SEQ[k]]||[]).forEach(x=>{const n=String((x&&x.n)||'');if(n.indexOf(ini)===0)m=Math.max(m,+n.slice(ini.length)||0);});S[k+'@'+c]=++m;return ini+String(m).padStart(w||5,'0');};}
}
})();
