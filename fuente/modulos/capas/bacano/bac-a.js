/* ===== bac-a · Capa BACANO (DEMO_CAPA=salud,bacano) · Bacano Show Room · Barber Shop (V29.10) =====
   Bacano sale de la fuente única: núcleo de Almacén RAVE + capa salud (turnos) + esta capa, que sólo tiene lo propio del cliente:
   · rubro barbería fijo (no se elige ni se cambia el tipo de local);
   · usuarios y PIN de siempre; sin usuarios de contador ni de portal del empleado;
   · no lleva Mi portal, Finanzas, Contabilidad, Reparto, Hoja de ruta ni asistente (pedido del cliente y del dueño);
   · barbero obligatorio al cobrar un servicio, turno de mostrador y sucursal única opcional: en sal-a (isBacanoBuild).
   Nombre, direcciones, cupones y textos: tools/clientes/bacano_marca.py. */
(function(){if(typeof isBacanoBuild!=='function'||!isBacanoBuild())return;
const NO=['portal','finanzas','contable','reparto','copiloto','push'];
/* ---------- rubro fijo ---------- */
try{window.bcRubElegir('barberia');}catch(e){}
/* ---------- usuarios y módulos ---------- */
function limpiar(d){d.users=(d.users||[]).filter(u=>u.role!=='contador'&&u.role!=='empleado');const ad=d.users.find(u=>u.role==='admin');if(ad){ad.pin='1111';ad.name='Administrador';}
 d.cfg=d.cfg||{};['fin','rep','acct'].forEach(k=>{if(d.cfg[k])d.cfg[k].on=false;});if(d.roles&&d.roles.barbero)d.roles.barbero=d.roles.barbero.filter(x=>x!=='portal');}
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{limpiar(d);}catch(e){console.warn('bacano',e&&e.message);}return r;};}
const ocultar=()=>{NO.forEach(k=>{const s=SCREENS[k];if(s&&!s._bacNo){s._bacNo=1;Object.defineProperty(s,'show',{configurable:true,get:()=>()=>false,set(){}});}});};
ocultar();setTimeout(ocultar,0);
/* Cajas y sucursales: la caja de cada local, la principal y «¿Más de una sucursal?» */
(window.VB_CAPA_PANTALLAS=window.VB_CAPA_PANTALLAS||[]).push('cajasx');
/* ---------- ingreso: los seis usuarios con un toque y su PIN ---------- */
if(typeof showLogin==='function'){const o=showLogin;showLogin=function(){try{const n=S.users.length;S.users=S.users.filter(u=>u.role!=='contador'&&u.role!=='empleado');if(S.users.length!==n)save();}catch(e){}const r=o.apply(this,arguments);try{const L=document.getElementById('login'),q=L&&L.querySelector('.lg-qs');if(!q)return r;
 const SUB={supervisor:'Encargado: su sucursal, caja y equipo',barbero:'Su agenda, Vender y Mis números',mostrador:'Hoy en el local, agenda y caja'};
 (S.users||[]).forEach(u=>{let b=q.querySelector('[data-lgu="'+u.id+'"]');if(b){b.dataset.pin=u.pin||'';return;}if(!SUB[u.role])return;
  b=document.createElement('button');b.type='button';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';b.innerHTML='<span>'+esc(u.name)+'</span><small>'+SUB[u.role]+'</small>';
  b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();});q.appendChild(b);});}catch(e){}return r;};}
/* ---------- la barra del barbero aparece o se va apenas se agrega o quita un servicio ---------- */
if(typeof posCart==='function'){const c=posCart;posCart=function(){const r=c.apply(this,arguments);try{if(curScreen==='vender'&&document.querySelector('.bc-vbar')){const svc=pos.lines.some(l=>String(l.pid).startsWith('sv-'));
 if(!pos.bcSrc&&svc!==!!document.querySelector('#bc-vb'))setTimeout(()=>{if(curScreen==='vender')rerender();},0);}}catch(e){}return r;};}
})();
