/* ===== dis-d · Capa DISTCLI · sistema de cliente CON NUBE (build.py, DEMO_NUBE=1 · 30/12/2026) =====
   Con la nube cada persona entra con su correo y su clave, así que no hay lista de usuarios con PIN en el equipo. Preventa, reparto, fichas y
   comisiones sí necesitan saber quién es quién: se toma del equipo del comercio en el servidor (nombre y puesto, sin claves) y se guarda
   para cuando no hay internet. Los «dueños/supervisores con PIN» siguen vacíos: esas autorizaciones usan la clave de la nube. */
(function(){if(typeof ES_NUBE_VB!=='function'||!ES_NUBE_VB()||typeof cl!=='object')return;
/* pantallas que en las demos no hacen falta y con nube sí: estado de la nube y equipo */
(window.VB_CAPA_PANTALLAS=window.VB_CAPA_PANTALLAS||[]).push('nube','roles','auditoria','copias');
let t=0;
function poner(){if(!S||!cl.ready)return;const L=S.equipoNube||[];if(L.length&&(!(S.users||[]).length||S.users.some(u=>!u.nube)||S.users.length!==L.length||L.some((x,i)=>S.users[i].id!==x.id||S.users[i].role!==x.role||S.users[i].name!==x.name)))S.users=L.map(x=>Object.assign({nube:1,active:true},x));}
/* el dueño deja creada la configuración de reparto: si la crea un repartidor, el servidor la rechaza */
const rep=()=>{try{if(cl.ready&&cl.rol==='admin'&&!S.cfg.rep&&typeof repCfg==='function'){repCfg();save();}}catch(e){}};
async function traer(f){if(!cl.ready||!cl.online||!cl.comercio||(!f&&Date.now()-t<120000))return;t=Date.now();
 try{const m=await sel('miembros?select=usuario_id,rol,nombre,email&comercio_id=eq.'+cl.comercio.id+'&order=creado');if(!Array.isArray(m)||!cl.ready)return;
  S.equipoNube=m.map(x=>({id:x.usuario_id,name:x.nombre||String(x.email||'').split('@')[0]||'Sin nombre',role:x.rol}));poner();}catch(e){t=Date.now()-90000;}}
{const _s=cloudSync;cloudSync=async function(f){const r=await _s.apply(this,arguments);poner();rep();await traer(!(S&&S.users||[]).length);return r;};}
{const _r=route;route=function(){try{poner();}catch(e){}return _r.apply(this,arguments);};}
window.VB_EQUIPO_NUBE=()=>traer(true);

/* «Operador» no puede guardar el stock por sucursal en el servidor: para vender está «Mostrador» */
try{delete ROLES_LBL.operador;}catch(e){}

/* ---------- numeración sin repetidos: cada equipo numera con su caja (PV-2-00015) y sigue desde el último que existe, aunque se borre el navegador ---------- */
const SEQ={seqPV:'sordr',seqRM:'remitos',seqAC:'acopios',seqTD:'tdep',seqTI:'counts',seqCR:'cobrRuta',seqCA:'cambios',seqDV:'devt',seqOP:'deals'};
if(typeof vbSeq==='function'){vbSeq=function(k,pre,w){const c=+S.tenant.caja||1,ini=/^R-0001-$/.test(pre)?'R-'+String(c).padStart(4,'0')+'-':pre+c+'-';let m=+(S[k+'@'+c])||0;
 (S[SEQ[k]]||[]).forEach(x=>{const n=String((x&&x.n)||'');if(n.indexOf(ini)===0)m=Math.max(m,+n.slice(ini.length)||0);});S[k+'@'+c]=++m;return ini+String(m).padStart(w||5,'0');};}

/* ---------- stock por sucursal con varios equipos a la vez ----------
   El reparto por depósito (S.dstk) se guardaba como número final: dos sucursales vendiendo juntas se pisaban. Con nube cada equipo guarda
   SUS movimientos por depósito en un registro propio (S.dstkD, id «equipo~artículo») y S.dstk es la suma de todos. Lo que cambia por otro
   equipo nunca se carga a la sucursal de éste. S.dpB = stock total ya repartido por este equipo. El total del artículo sigue igual que siempre. */
if(typeof dpSync==='function'&&typeof VB30_COLS!=='undefined'&&typeof applyRec==='function'){
 VB30_COLS.find(x=>x.c==='dstk').key='dstkD';
 const D=()=>S.dstkD||(S.dstkD=[]),B=()=>S.dpB||(S.dpB={}),z=n=>Math.round((+n||0)*1000)/1000;
 const suma=pid=>{const q={};let min={};D().forEach(r=>{if(r.pid!==pid)return;if(r.min){min=r.min;return;}for(const k in r.q)q[k]=z((q[k]||0)+r.q[k]);});return{q,min};};
 const todo=()=>{const M=new Map();D().forEach(r=>{let x=M.get(r.pid);if(!x)M.set(r.pid,x={q:{},min:{}});if(r.min){x.min=r.min;return;}for(const k in r.q)x.q[k]=z((x.q[k]||0)+r.q[k]);});return M;};
 const ver=(pid,x)=>{const r=dpRec(pid);r.q=Object.assign({},x.q);r.min=Object.assign({},x.min);};
 const mio=(pid,k,d)=>{const id=cl.dev+'~'+pid;let r=D().find(x=>x.id===id);if(!r)D().push(r={id,pid,q:{}});r.q[k]=z((r.q[k]||0)+d);};
 /* pasa a «mis movimientos» lo que cambió en este equipo: traslados y conteos (S.dstk) y ventas, compras o ajustes (stock del artículo) */
 const uno=(p,x,v)=>{const cur=dpCur();let mov=0,ca=false;
  if(v){const K=new Set(Object.keys(v.q||{}).concat(Object.keys(x.q)));K.forEach(k=>{const d=z((+(v.q||{})[k]||0)-(x.q[k]||0));if(d){mio(p.id,k,d);x.q[k]=z((x.q[k]||0)+d);mov=z(mov+d);ca=true;}});
   if(canon(v.min||{})!==canon(x.min||{})){const id='m~'+p.id;let r=D().find(y=>y.id===id);if(!r)D().push(r={id,pid:p.id});r.min=Object.assign({},v.min);x.min=r.min;}}
  const st=z(p.stock),res=z(st-(B()[p.id]||0)-mov);if(res){mio(p.id,cur,res);x.q[cur]=z((x.q[cur]||0)+res);ca=true;}B()[p.id]=st;if(ca)ver(p.id,x);};
 dpSync=function(){if(!cl.ready||!giOn('depots')||!S.products)return;const M=todo(),V=new Map((S.dstk||[]).map(r=>[r.id,r]));
  for(const p of S.products){if(p.id==='p_envio')continue;const v=V.get(p.id);if(!v&&!M.has(p.id)&&!(+p.stock)&&!B()[p.id])continue;uno(p,M.get(p.id)||{q:{},min:{}},v);}};
 const _a=applyRec;applyRec=async function(r){
  if(r.coleccion==='prod'){const a=prod(r.id);if(a&&S.dpB&&giOn('depots')&&S.dpB[a.id]!==undefined)uno(a,suma(a.id),(S.dstk||[]).find(x=>x.id===a.id));const antes=a?z(a.stock):0,nuevo=!a||B()[r.id]===undefined;const o=await _a.apply(this,arguments);
   const d=prod(r.id);if(d)B()[r.id]=nuevo?z(d.stock):z(B()[r.id]+z(d.stock)-antes);else delete B()[r.id];return o;}
  if(r.coleccion==='dstk'){const pid=String((r.datos&&r.datos.pid)||String(r.id).split('~').slice(1).join('~'));const p=prod(pid);if(p&&B()[pid]!==undefined)uno(p,suma(pid),(S.dstk||[]).find(x=>x.id===pid));const o=await _a.apply(this,arguments);ver(pid,suma(pid));return o;}
  return _a.apply(this,arguments);};}
})();
