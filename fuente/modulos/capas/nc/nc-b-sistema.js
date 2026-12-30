/* ===== nc-b · Capa NC · Movimiento Inteligente: barra, accesos rápidos, tema y datos propios =====
   Es el sistema de un solo dueño, sin nube. No es una demo: sin «Entrar al sistema», sin «Reiniciar» y sin usuarios de prueba. */
(function(){
if(typeof isNC!=='function'||!isNC())return;
const B=window.RAVE_BUILD||{},ns=(B.db||'')+'|';
try{localStorage.setItem(ns+'vb2.rib','0');}catch(e){}
/* pantallas que no usa un entrenador que trabaja solo */
const NO=['gcanchas','gtorneos','glockers','gcontacto','gwod','gacad','gmapa','reparto','copiloto','torre','preventa','pedidosv','push','roles','nube'];
const ocultar=()=>NO.forEach(k=>{const s=SCREENS[k];if(s&&!s._ncNo){s._ncNo=1;Object.defineProperty(s,'show',{configurable:true,get:()=>()=>false,set(){}});}});
ocultar();setTimeout(ocultar,0);
/* barra lateral: Inicio y panel · Alumnos · Agenda y programas · Equipamiento */
const G3=[['gini','Inicio y panel',['ginicio','gdash']],['gsoc','Alumnos y planes',['gsocios','gacceso','gplanes','gcred']],['gent','Agenda y programas',['gagenda','grutinas','grx','gmaq']]];
const ORD=G3.flatMap(g=>g[2]);
function partir(){try{const M=UX_GROUPS.gym;if(!M)return;const N=Object.fromEntries(M.items);G3.forEach(([k,t,ids])=>{const it=ids.filter(x=>SCREENS[x]).map(x=>[x,N[x]||SCREENS[x].t||SCREENS[x].title||x]);if(!UX_GROUPS[k])UX_GROUPS[k]={t:()=>t,icon:'users',items:[]};UX_GROUPS[k].items.splice(0,UX_GROUPS[k].items.length,...it);ids.forEach(x=>{UX_SEC_OF[x]='Entrenamiento';});});
 delete UX_GROUPS.gym;UX_GROUPS.gym=M;}catch(e){console.warn('nc barra',e&&e.message);}}
window.gymSplit=partir;
if(typeof uxSideHTML==='function'){const o=uxSideHTML;uxSideHTML=function(nav){partir();try{if(Array.isArray(nav)){const pos=[],gs=[];nav.forEach((x,i)=>{if(ORD.includes(x[0])){pos.push(i);gs.push(x);}});gs.sort((a,b)=>ORD.indexOf(a[0])-ORD.indexOf(b[0]));const n=nav.slice();pos.forEach((p,j)=>{n[p]=gs[j];});arguments[0]=n;}}catch(e){}return o.apply(this,arguments);};}
if(typeof qaItems==='function'){const o=qaItems;qaItems=function(){const L=o.apply(this,arguments);try{const V=k=>typeof qaVis==='function'?qaVis(k):scrOk(k),s=typeof openSess==='function'?openSess():null;
 const R=[V('gagenda')&&['gagenda','📅','Agenda de hoy','Sesiones y asistencia','pri'],V('gsocios')&&['gsocios','👥','Alumnos','Altas, progreso y vencimientos'],V('grutinas')&&['grutinas','🏋️','Programas','Armarlos y enviarlos'],V('vender')&&['vender','🛒','Vender','Cobrar el plan o una clase'],
  V('gplanes')&&['gplanes','💳','Planes','Precios y sesiones'],V('caja')&&(s?['caja','💵','Caja abierta','Ingresos y egresos']:['caja','💵','Abrir caja','Con el efectivo inicial','warn']),V('crm')&&['crm','💬','Atención','WhatsApp e Instagram']].filter(Boolean);return R.length>=4?R:L;}catch(e){return L;}};}
partir();
try{Object.assign(window.VB_EMO||{},{gym:'🏋️',gini:'🏠',ginicio:'🏠',gdash:'📈',gsoc:'👥',gacceso:'✅',gsocios:'👥',gplanes:'💳',gcred:'🎟️',gent:'🏋️',grutinas:'🏋️',grx:'🤖',gmaq:'🛠️',gagenda:'📅'});}catch(e){}
/* ---------- empezar con mis datos ---------- */
const ejemplos=()=>(S.customers||[]).some(c=>c.origin==='ejemplo')||(S.products||[]).some(p=>p.demo&&!p.gymPlan);
A.ncEmpezar=()=>confirmBox('Empezar con mis datos','Se borran los alumnos, cobros, programas, agenda, productos, proveedores y movimientos de ejemplo. Quedan tu cuenta, la configuración, los planes con sus precios y la biblioteca de ejercicios. No se puede deshacer.',()=>{
 ['customers','sales','sessions','movs','closures','suppliers','pOrders','receipts','supLedger','transfers','transferEvents','payDetails','coupons','plans','members','agreements','creditOv','creditUse','punches','sordr','remitos','acopios','avisos','cambios','counts','dstk','evid','tdep','visits','envios','rutas'].forEach(k=>{if(Array.isArray(S[k]))S[k]=[];});
 S.products=(S.products||[]).filter(p=>p.gymPlan);S.products.forEach(p=>{delete p.demo;});S.employees=[];S.ctasks=[];S.seq={};
 ['sorteos','recetas'].forEach(k=>{S.cfg[k]=[];});if(S.cfg.usd)S.cfg.usd=null;S.cfg.listas=(S.cfg.listas||[]).filter(l=>!/\(ejemplo\)$/.test(l.name));S.cfg.ejIds=null;if(S.loyalty)S.loyalty.ledger=[];
 const g=S.gym;['classes','res','catt','att','acc','slots','routines','pays'].forEach(k=>{g[k]=[];});g.m={};const p=g.pro;if(p)Object.keys(p).forEach(k=>{if(Array.isArray(p[k])&&!/^(mods|ex|disc|courts|cats)$/.test(k))p[k]=[];});
 S.cfg.emptyStart=1;S.cfg.ncVacio=now();audit('DATOS_PROPIOS','se borraron los datos de ejemplo');try{pos.lines=[];}catch(e){}save();try{if(typeof pubReload==='function')pubReload();}catch(e){}rerender();toast('Listo: el sistema quedó sin ejemplos. Cargá tu primer alumno en Alumnos.');},'Borrar ejemplos');
{let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config){hecho=true;const rc=SCREENS.config.render;SCREENS.config.render=function(){const h=rc.apply(this,arguments);if(typeof h!=='string')return h;
 return `<div class="card" id="nc-card"><h3>Datos de ejemplo y datos propios</h3><p class="sm mut">${ejemplos()?'El sistema trae <b>alumnos, cobros y programas de ejemplo</b> para probarlo. Cuando quieras cargar los tuyos, borralos:':'Ya no hay datos de ejemplo: el sistema trabaja con tus datos.'} </p>${ejemplos()?'<button class="btn gold" data-act="ncEmpezar">Empezar con mis datos</button>':''}</div>`+h;};}return r;};}
/* ---------- respaldo: sin nube, el archivo descargado es la única copia fuera de este equipo ---------- */
const diasResp=()=>S.cfg.ncResp?Math.floor((now()-S.cfg.ncResp)/864e5):-1;
A.ncResp=()=>{S.cfg.ncResp=now();audit('RESPALDO_DESCARGADO','json');save();download('Movimiento-Inteligente-respaldo-'+dkey(now())+'.json',JSON.stringify({app:'Movimiento Inteligente',ts:now(),state:S}),'application/json');rerender();toast('Respaldo descargado. Guardalo en tu Drive o en un pendrive.');};
A.ncRest=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.id='nc-rest';i.style.display='none';document.body.appendChild(i);i.addEventListener('change',async()=>{let o=null;try{o=JSON.parse(await i.files[0].text());}catch(e){}i.remove();
 const n=o&&o.state;if(!n||o.app!=='Movimiento Inteligente'||!n.gym||!Array.isArray(n.users)||!n.users.length||!Array.isArray(n.customers))return toast('Ese archivo no es un respaldo de Movimiento Inteligente.',1);
 confirmBox('Restaurar respaldo','Se reemplaza TODO lo que hay en este equipo por el respaldo del '+dmy(dkey(o.ts))+' ('+n.customers.length+' alumnos, '+(n.sales||[]).length+' ventas). Si no estás seguro, descargá antes un respaldo de lo actual. Después entrás con el PIN que tenías en ese respaldo.',()=>{S=n;audit('RESPALDO_RESTAURADO',dkey(o.ts));save();toast('Respaldo restaurado');setTimeout(()=>{location.hash='#acceso';location.reload();},1600);},'Restaurar');});i.click();};
const respCard=()=>{const d=diasResp();return `<div class="card" id="nc-resp"><h3>Respaldo</h3><p class="sm mut">Tus datos están sólo en este equipo y este navegador. ${d<0?'<b>Todavía no descargaste ninguno.</b>':'Último: hace '+(d<1?'menos de un día':d+(d===1?' día':' días'))+'.'}</p><div class="row"><button class="btn gold" data-act="ncResp">Descargar respaldo</button><button class="btn" data-act="ncRest">Restaurar un respaldo</button></div></div>`;};
{let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config&&SCREENS.ginicio){hecho=true;['config','ginicio'].forEach(k=>{const o=SCREENS[k].render;SCREENS[k].render=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;const d=diasResp();return k==='config'||(!ejemplos()&&(d<0||d>=7))?respCard()+h:h;};});}return r;};}
/* ---------- la etiqueta de arriba y los avisos no hablan de «demo» ---------- */
if(typeof bizDemoBanner==='function')bizDemoBanner=()=>'';
const st=document.createElement('style');st.textContent='#top .demo-b{font-size:0!important}#top .demo-b::after{content:"DATOS DE EJEMPLO";font-size:11px}html.nc-vacio #top .demo-b{display:none!important}.lgin.nc-lg{grid-template-columns:1fr!important}.lgin .lg-show{display:none!important}.lgin{grid-template-columns:1fr!important;--lg-ac:#0f9f8a;--lg-ac2:#0c8574;--lg-on:#fff}html[data-theme=dark] .lgin{--lg-ac:#3de0c5;--lg-ac2:#6ff0da;--lg-on:#04122a}.lg-id img{border-radius:14px!important;height:84px!important}#login .lg-id img{height:84px!important}.g-hero.nc{background:linear-gradient(110deg,#060b21 0%,#0b1440 55%,#123a5c 100%)}';document.head.appendChild(st);
setInterval(()=>{try{document.documentElement.classList.toggle('nc-vacio',!ejemplos());}catch(e){}},1200);
})();
