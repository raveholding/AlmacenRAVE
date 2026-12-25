/* ===== Capa GIMNASIO · barra lateral =====
   El módulo maneja su lista de pantallas por rubro en UX_GROUPS.gym (gym-10 / gym-11 / gym-20). Acá se reparte en cuatro
   entradas con pestañas dentro de la sección «Gimnasio» de la barra de Almacén RAVE (misma barra, mismo ancho, mismos íconos):
   Inicio y panel · Socios y acceso · Clases y entrenamiento · Canchas y lockers. Cada rubro sigue mostrando sólo lo suyo. */
(function(){
if(typeof isGymBuild!=='function'||!isGymBuild()||isNC())return;
const W=()=>{try{return GW();}catch(e){return{SS:'Socios',g:'Gimnasio'};}};
const vis=k=>{try{return uxVis(k);}catch(e){return !!SCREENS[k];}};
const GSPLIT=[['gini',()=>'Inicio y panel',['ginicio','gdash']],
 ['gsoc',()=>W().SS+' y acceso',['gacceso','gsocios','gplanes','gcred','gcontacto']],
 ['gent',()=>'Clases y entrenamiento',['gclases','grutinas','grx','gwod','gmaq','gacad','gagenda']],
 ['ginst',()=>{const v=['gcanchas','gtorneos','glockers'].filter(vis);if(!v.length)return 'Mapa del local';return v.length===1&&v[0]==='glockers'?'Lockers y mapa':'Canchas y lockers';},['gcanchas','gtorneos','glockers','gmapa']]];
function gymSplit(){try{const M=UX_GROUPS.gym;if(!M)return;const lbl=Object.fromEntries(M.items.map(i=>[i[0],i[1]]));const sec=W().g;
 GSPLIT.forEach(([key,t,ids])=>{const items=ids.filter(k=>lbl[k]).map(k=>[k,lbl[k]]);if(!UX_GROUPS[key])UX_GROUPS[key]={t,icon:'users',items:[]};UX_GROUPS[key].items.splice(0,UX_GROUPS[key].items.length,...items);ids.forEach(k=>{UX_SEC_OF[k]=sec;});});
 /* el grupo original queda último: así cada pantalla pertenece primero a su entrada nueva */
 delete UX_GROUPS.gym;UX_GROUPS.gym=M;}catch(e){}}
window.gymSplit=gymSplit;
/* orden de las entradas: Inicio y panel · Socios y acceso · Clases y entrenamiento · Canchas y lockers (aunque un módulo se prenda después) */
const ORD=GSPLIT.flatMap(g=>g[2]);
if(typeof uxSideHTML==='function'){const o=uxSideHTML;uxSideHTML=function(nav){gymSplit();try{if(Array.isArray(nav)){const pos=[],gs=[];nav.forEach((x,i)=>{if(ORD.includes(x[0])){pos.push(i);gs.push(x);}});
 gs.sort((a,b)=>ORD.indexOf(a[0])-ORD.indexOf(b[0]));const n2=nav.slice();pos.forEach((p,j)=>{n2[p]=gs[j];});arguments[0]=n2;}}catch(e){}return o.apply(this,arguments);};}
/* «¿Qué querés hacer?» del Resumen con las tareas del gimnasio, y «Gimnasio hoy» justo debajo */
if(typeof qaItems==='function'){const o=qaItems;qaItems=function(){const L=o.apply(this,arguments);try{const V=k=>typeof qaVis==='function'?qaVis(k):scrOk(k);const w=W(),s=typeof openSess==='function'?openSess():null;
 const G=[V('vender')&&['vender','🛒','Vender','Cobrar cuota, pack o producto','pri'],V('gacceso')&&['gacceso','🚪','Control de acceso','QR, tarjeta o documento'],
  V('gsocios')&&['gsocios','👥',w.SS,'Altas, vencimientos y mora'],V('gplanes')&&['gplanes','💳',w.MM||'Membresías','Planes, precios y cuotas'],
  V('gclases')&&['gclases','📅','Clases de hoy','Cupos y reservas'],V('grutinas')&&['grutinas','🏋️','Rutinas','Con video de cada ejercicio'],
  V('caja')&&(s?['caja','💵','Caja abierta','Ingresos, egresos y ventas']:['caja','💵','Abrir caja','Con el efectivo inicial','warn']),V('crm')&&['crm','💬','Atención','WhatsApp e Instagram']].filter(Boolean);
 return G.length>=4?G:L;}catch(e){return L;}};}
if(typeof qaPaint==='function'){const o=qaPaint;qaPaint=function(){const r=o.apply(this,arguments);try{const b=document.getElementById('qa-box'),c=document.getElementById('g-hoy');if(b&&c&&b.nextElementSibling!==c)b.parentNode.insertBefore(c,b.nextSibling);}catch(e){}return r;};}
gymSplit();
/* íconos de color (los mismos Fluent de la barra) para las entradas y pestañas del gimnasio */
try{Object.assign(window.VB_EMO||{},{gym:'🏋️',gini:'🏠',ginicio:'🏠',gdash:'📈',gsoc:'👥',gacceso:'🚪',gsocios:'👥',gplanes:'💳',gcred:'🎟️',gcontacto:'🥋',gent:'🏋️',gclases:'📅',grutinas:'🏋️',grx:'🤖',gwod:'🔥',gmaq:'🛠️',gacad:'🎭',gagenda:'📅',ginst:'🎾',gcanchas:'🎾',gtorneos:'🏆',glockers:'🔐'});}catch(e){}
})();
