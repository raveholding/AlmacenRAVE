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

/* numeración por caja y stock por sucursal con varios equipos: modulos/inventario/p103-sucursales.js */
})();
