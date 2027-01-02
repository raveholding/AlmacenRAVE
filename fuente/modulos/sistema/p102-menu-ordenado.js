/* =====================================================================
   MENÚ ORDENADO Y MÓDULOS CON INTERRUPTOR (30/12/2026) · todo Vincular Business: Almacén RAVE, demos y clientes. Va al final.
   Pedido del dueño: módulos menos largos, sin repetidos y cada función donde corresponde; todo se prende o apaga según la necesidad y el plan.
   1 · Menú: las pantallas del mismo tema son pestañas de una sola entrada. No cambia rutas, permisos ni datos.
   2 · Configuración junta Integraciones, Periféricos, Nube, Copias e Importar / Exportar; saca las tarjetas que ya están en otra pantalla.
   3 · Módulos: agrupados por tema, con buscador. Las pantallas nuevas del rubro reciben su interruptor solas («Tu rubro»).
   Datos: S.cfg.mods['s_'+clave] = 0 apagado a mano, 1 prendido a mano, sin valor = como siempre.
   Para sumar una pantalla a un grupo: GRUPOS. Para describir un interruptor nuevo: CAT.
   ===================================================================== */
(function(){
if(typeof UX_GROUPS!=='object'||typeof SCREENS!=='object'||typeof GI_MODS==='undefined')return;
const D=window.RAVE_DEMO,has=id=>!!SCREENS[id],m0=()=>(S&&S.cfg&&S.cfg.mods)||{};
const uno=(g,t)=>()=>{const L=uxGroupItems(g).filter(([i])=>!hijo(i));return L.length===1?L[0][1]:t;};

/* ---------- 1 · grupos del menú: [clave, título, ícono, sección, pantallas en orden] ---------- */
const GRUPOS=()=>[
 ['resumen',null,'home','Resumen',[['inicio','Resumen'],['centro','Centro Inteligente'],['launch','Todas las pantallas']]],
 ['caja',null,'cash','Ventas y caja',[['caja','Caja actual'],['movpagos','Movimientos y pagos'],['billeteras','Billeteras y bancos'],['control','Control de caja'],['arqueo','Arqueo / cierre'],['cierres','Historial cerrado'],['cajasx','Cajas y sucursales']]],
 ['presup',has('obras')?'Presupuestos y obras':'Presupuestos y eventos','list','Ventas y caja',[['presup','Presupuestos'],['obras','Obras'],['corrcalc','Calculadora'],['eventos','Eventos']]],
 ['inventario',null,'box','Productos y stock',[['inventario','Inventario'],['inventariof','Toma de inventario'],['depositos','Depósitos'],['produccion','Producción'],['mermas','Mermas y consumo'],['prendas','Cargar y etiquetar'],['dpfichas','Fichas técnicas'],['dpsabores','Sabores']]],
 ['salon',null,'list',null,[['dpsalon','Salón'],['dppropinas','Propinas']]],
 ['precios',null,'list','Productos y stock',[['precios','Precios'],['listas','Listas de precios'],['etiquetas','Etiquetas']].concat(dolarEn()==='precios'?[['dolar','Costos en dólares']]:[])],
 ['prov','Compras y proveedores','truck','Productos y stock',[['proveedores','Proveedores'],['repesc','Comprar con el celular']].concat(dolarEn()==='prov'?[['dolar','Costos en dólares']]:[])],
 ['club',null,'users','Clientes',[['clientes','Clientes'],['fidel','Sellos'],['fidplus','Niveles y cumpleaños'],['monedero','Monedero'],['cupones','Cupones y membresías'],['sorteos','Sorteos'],['push','Avisos al celular']]],
 ['finanzas','Finanzas','cash','Finanzas',[['finanzas','Panorama'],['cheques','Cheques'],['contable','Contabilidad'],['informes','Informes de ventas']]],
 ['equipo','Personal','users','Equipo',[['personal','Fichaje'],['rrhh','Recursos Humanos'],['vales','Vales y adelantos']]],
 ['web',null,'globe','Menú y web',[['menuadmin','Productos y secciones'],['legal','Textos legales']]],
 ['marketing','Carteles y TV','list','Menú y web',[['estudio','Estudio de diseño'],['cartelera','Cartelera TV']]],
 ['configs','Configuración','gear','Sistema',[['config','General'],['integ','Integraciones'],['dispositivos','Periféricos'],['nube','Nube'],['copias','Copias de seguridad'],['impex','Importar / Exportar']]],
 ['usuarios','Usuarios y permisos','users','Sistema',[['roles','Usuarios y permisos'],['auditoria','Auditoría']]]];
/* el dólar va con los precios; si el negocio no usa esa pantalla, con las compras (nunca suelto) */
function dolarEn(){try{return has('dolar')&&(uxVis('precios')||uxVis('listas'))?'precios':'prov';}catch(e){return'prov';}}
/* las redes y aplicaciones del rubro son una segunda fila dentro de «Integraciones» */
const SUB={integ:['ur_apps','ur_igfb','ur_wa','ur_tiktok','ur_gshop','ur_gpt','ur_pin','ur_mktp']};
const hijo=i=>uxVis('integ')&&SUB.integ.includes(i);
function sacar(id){for(const g in UX_GROUPS){const it=UX_GROUPS[g].items||[],i=it.findIndex(x=>x[0]===id);if(i>=0)it.splice(i,1);}}
function orden(){
 for(const[k,t,ic,sec,L0]of GRUPOS()){let L=L0.filter(x=>has(x[0]));if(!L.length)continue;
  const jefe=L[0][0];let gk=uxGroupOf(jefe);
  /* el rubro ya lo puso en un grupo propio con otra pantalla al frente (medicina: Planes y presupuestos): se respeta */
  if(gk&&gk!==k&&UX_GROUPS[gk].items[0][0]!==jefe)continue;
  if(k==='configs')SUB.integ.forEach(x=>{if(has(x))L.push([x,SCREENS[x].t]);});
  if(!gk){if(L.length<2)continue;gk=k;UX_GROUPS[k]={t:()=>t||SCREENS[jefe].t,icon:SCREENS[jefe].icon||ic,items:[]};if(typeof QS_EMO==='object'&&!QS_EMO[k])QS_EMO[k]=k==='web'?'🌐':k==='marketing'?'🖌️':QS_EMO[jefe];}
  const G=UX_GROUPS[gk],mias=new Set(L.map(x=>x[0]));
  const extra=G.items.filter(x=>!mias.has(x[0])&&!(k==='caja'&&x[0]==='contar'));
  const viejos=Object.fromEntries(G.items);L=L.map(x=>[x[0],viejos[x[0]]&&k!=='equipo'&&k!=='web'&&k!=='configs'&&k!=='club'?viejos[x[0]]:x[1]]);
  L.forEach(x=>sacar(x[0]));G.items.splice(0,G.items.length,...L,...extra);
  if(!G._o){G._o=1;const t0=G.t;G.t=()=>{const V=uxGroupItems(gk).filter(([i])=>!hijo(i));if(V.length===1&&!['caja','club','inventario'].includes(k))return UX_TITLE[V[0][0]]&&V[0][0]!=='config'?UX_TITLE[V[0][0]]:(SCREENS[V[0][0]].t||V[0][1]);return t||t0();};}
  /* juntas en la barra, en la sección del tema */
  const f=NAV.find(x=>x[0]===jefe);if(f)[...G.items].reverse().forEach(([id])=>{if(id===jefe)return;const i=NAV.findIndex(x=>x[0]===id);if(i<0)return;const r=NAV.splice(i,1)[0];r[1]=f[1];NAV.splice(NAV.indexOf(f)+1,0,r);});
  G.items.forEach(([id])=>{[UX_SEC_OF,typeof QS_OF==='object'?QS_OF:null].forEach(M=>{if(M&&(sec||M[jefe]))M[id]=sec||M[jefe];});});}
 for(const g in UX_GROUPS)if(!(UX_GROUPS[g].items||[]).length)delete UX_GROUPS[g];
 if(!UX_SEC_ORDER.includes('Ventas y caja'))UX_SEC_ORDER.splice(1,0,'Ventas y caja');}
const ord=()=>{try{if(listo)cubrir();pant();orden();}catch(e){console.warn('menuOrden',e&&e.message);}};
window.VB_MENU_ORDEN=ord;   /* p71 (demos) lo llama después de lo suyo */

/* pestañas: con segunda fila cuando el tema tiene subtemas */
{const o=uxTabs;uxTabs=function(id){const g=uxGroupOf(id);if(!g||!UX_GROUPS[g].items.some(x=>x[0]==='integ')||!uxGroupItems(g).some(([i])=>hijo(i)))return o.apply(this,arguments);
 const tab=(k,t,on)=>`<a role="tab" data-act="nav" data-id="${k}" tabindex="0" aria-selected="${on}" class="${on?'on':''}">${esc(t)}${uxBadgeHTML(uxLast[k])}</a>`,I=uxGroupItems(g),en=id==='integ'||hijo(id);
 return`<div class="ux-tabs" role="tablist" aria-label="${esc(UX_GROUPS[g].t())}">${I.filter(([i])=>!hijo(i)).map(([k,t])=>tab(k,t,k===id||(k==='integ'&&en))).join('')}</div>`
  +(en?`<div class="ux-tabs mn-sub" role="tablist" aria-label="Integraciones">${tab('integ','Conexiones',id==='integ')}${I.filter(([i])=>hijo(i)).map(([k,t])=>tab(k,t,k===id)).join('')}</div>`:'');};}

/* ---------- 2 · interruptores ---------- */
const nat=(on,poner)=>({on,poner});
const tog=(on,act)=>nat(on,v=>{if(!!on()!==!!v&&typeof A[act]==='function')A[act]({dataset:{}});});
/* [clave, título, explicación, tema, plan, pantallas, interruptor propio] · clave = pantalla principal */
const CAT=[
 ['presup','Presupuestos','Armar un presupuesto, enviarlo y pasarlo a venta.','v','esencial',['presup']],
 ['eventos','Eventos','Calcula qué hace falta para una fiesta o reunión según los invitados.','v','esencial',['eventos'],typeof evCfg==='function'&&nat(()=>!!evCfg().on,v=>{evCfg().on=!!v;})],
 ['mermas','Mermas','Roturas, vencidos y devoluciones, con su motivo.','s','esencial',['mermas']],
 ['proveedores','Compras y proveedores','Facturas y remitos de compra, cuentas a pagar y pedidos a cada proveedor.','s','esencial',['proveedores']],
 ['cambios','Cambios de mercadería','Cambios al cliente mayorista y devolución al proveedor.','s','mayorista',['cambios']],
 ['pedidos','PedidosYa','Los pedidos de PedidosYa entran al sistema.','r','esencial',['pedidos']],
 ['reparto','Reparto y despacho','Pedidos a domicilio, repartidores, hoja de ruta y rendición.','r','mayorista',['reparto','copiloto','carga','torre','devoluciones'],typeof repCfg==='function'&&nat(()=>!!(S.cfg.rep&&S.cfg.rep.on),v=>{repCfg().on=!!v;})],
 ['fidel','Sellos','La tarjeta de sellos del cliente, con premio al completarla.','c','esencial',['fidel']],
 ['cupones','Cupones y membresías','Descuentos con código y abonos.','c','esencial',['cupones']],
 ['crm','Atención al cliente','WhatsApp, redes y web en una sola bandeja.','c','mayorista',['crm'],typeof crmCfg==='function'&&nat(()=>!!crmCfg().on,v=>{crmSet({on:!!v});})],
 ['push','Avisos al celular del cliente','Promos, pedidos listos y novedades del Club.','c','pro',['push'],typeof pushOn==='function'&&tog(pushOn,'pushToggle')],
 ['finanzas','Finanzas','Flujo de fondos, a cobrar, a pagar, bancos y resultado del mes.','f','pro',['finanzas'],typeof finOn==='function'&&tog(finOn,'finToggle')],
 ['contable','Contabilidad','Asientos, plan de cuentas y reportes para el contador.','f','total',['contable'],typeof acOn==='function'&&tog(acOn,'acToggle')],
 ['personal','Personal y fichaje','Entrada, salida y horas de cada persona.','e','mayorista',['personal']],
 ['rrhh','Recursos Humanos','Legajos, licencias y liquidación.','e','mayorista',['rrhh'],typeof hrOn==='function'&&tog(hrOn,'hrToggle')],
 ['tareas','Tareas','Lo que hay que hacer, quién y para cuándo.','e','mayorista',['tareas']],
 ['menuadmin','Tienda y menú online','Lo que ve el público. Apagarlo saca la pantalla; lo que ya está publicado sigue igual.','w','mayorista',['menuadmin','diseno']],
 ['legal','Textos legales','Términos, privacidad y datos fiscales de la página.','w','esencial',['legal']],
 ['estudio','Estudio de diseño','Carteles, promos y etiquetas con tus productos y precios.','w','pro',['estudio']],
 ['cartelera','Cartelera TV','Tus precios y promos en el televisor del local.','w','pro',['cartelera']],
 ['launch','Launch pad','Accesos directos a todo, en una sola pantalla.','x','esencial',['launch']],
 ['centro','Centro inteligente','Avisos y sugerencias sobre tu negocio.','x','total',['centro']],
 ['integ','Integraciones','Mercado Pago, WhatsApp, Google, Tiendanube y otras.','x','esencial',['integ']],
 ['impex','Importar y exportar','Pasar productos, clientes y ventas desde o hacia Excel.','x','esencial',['impex']]].filter(c=>has(c[0]));
const TEMA=[['v','🛒','Vender y caja'],['s','📦','Productos, stock y compras'],['r','🚚','Pedidos y reparto'],['c','⭐','Clientes y Club'],['f','💰','Finanzas'],['e','👥','Equipo'],['w','🌐','Web y marketing'],['z','🏬','Tu rubro'],['x','⚙️','Sistema']];
/* el rubro puede poner su nombre: entonces va primero y abierto */
const temas=()=>{const r=window.VB_RUBRO_TEMA;return r?[['z',r[0],r[1]]].concat(TEMA.filter(t=>t[0]!=='z')):TEMA;};
/* tema de cada función que ya tenía interruptor */
const DE={pos_hold:'v',consulta_precio:'v',bonif:'v',nc_parcial:'v',dividir:'v',cuit_arca:'v',control:'v',motivo_ticket:'v',sucursales:'v',movpagos:'v',consumo:'s',
 price_hist:'s',price_bulk:'s',labels:'s',kiosk:'s',depots:'s',count:'s',stockpile:'s',repesc:'s',listas:'s',produccion:'s',dolar:'s',zebra:'s',foto_auto:'s',lista_prov:'s',
 orders:'r',presale:'r',gps:'r',remito_cai:'r',club_plus:'c',pipeline:'c',wa_orders:'c',b2b:'c',sorteos:'c',turnos_wa:'c',cheques:'f',informes:'f',hr_vales:'e',asistia:'x',calendario:'x',heladeria:'z',plano_mesas:'z',qr_cuenta:'z',propinas:'z'};
const FXDE={paydetail:'v',payadj:'v',fiado:'v',huella:'e'};
/* no se apagan (sin esto el sistema no anda) o ya dependen de otro interruptor */
const FIJAS=['vender','caja','cajasx','billeteras','arqueo','cierres','contar','inventario','clientes','inicio','roles','auditoria','config','modulos','nube','copias','dispositivos','portal','vbconsola','monedero','fidplus','precios','pvcli','pvped','pvlisto','ur_chat'];
const DENTRO={mo_redes:SUB.integ,mo_envios:['ur_envios','ur_andreani','ur_correo'],mo_mkt:['ur_mkt','ur_ruleta'],mo_chk:['ur_chk'],mo_talles:['probador','prendas'],mo_taller:['taller']};
const libre=()=>!window.VB_PLAN_P&&(!D||!!(D.fijo&&(D.cli||(S&&S.cfg&&S.cfg.plan===D.plan))));
const planOk=(p,k)=>{const f=vbFuera(k);return f===null?giInPlan(p)||libre():!f;};
const DUE={};CAT.forEach(c=>c[5].forEach(id=>{DUE[id]=c;}));
const apagada=id=>{const c=DUE[id];return m0()['s_'+(c?c[0]:id)]===0||!!(c&&!planOk(c[4],c[0]));};
window.VB_APAGADA=apagada;
/* «ver» propio de cada pantalla, antes del interruptor */
const VER={};
function cubrir(){for(const id in SCREENS){const s=SCREENS[id];if(FIJAS.includes(id)||(s.show&&s.show===s._mn))continue;const o=s.show;VER[id]=()=>!o||!!o.apply(s);s.show=s._mn=function(){return!apagada(id)&&(!o||o.apply(this,arguments));};}}
/* prendida a mano: entra aunque el molde de la demo no la traía */
const pant=()=>{const P=window.VB_CAPA_PANTALLAS=window.VB_CAPA_PANTALLAS||[],M=m0();for(const k in M)if(M[k]===1&&/^[sv]_/.test(k)){const c=DUE[k.slice(2)];(c?c[5]:[k.slice(2)]).forEach(id=>{if(!P.includes(id))P.push(id);});}
 if(window.VB_SUC&&window.VB_SUC())['cajasx','depositos'].forEach(id=>{if(!P.includes(id))P.push(id);});};
const veria=id=>{const f=VER[id];if(!f)return false;try{if(f())return true;const P=window.VB_CAPA_PANTALLAS=window.VB_CAPA_PANTALLAS||[];if(P.includes(id))return false;P.push(id);const r=f();P.splice(P.indexOf(id),1);return!!r;}catch(e){return false;}};
const visto=id=>{try{return!!(VER[id]&&VER[id]());}catch(e){return false;}};
const NODEMO=['launch','centro','pedidos'];
/* pantallas del rubro sin interruptor propio */
function rubro(){const ya=new Set(FIJAS.concat(window.VB_FIJAS_RUBRO||[]));CAT.forEach(c=>c[5].forEach(i=>ya.add(i)));GI_MODS.forEach(m=>{if(m.scr)ya.add(m.scr);if(giMod(m.k)&&DENTRO[m.k])DENTRO[m.k].forEach(i=>ya.add(i));});
 return[...new Set(NAV.map(x=>x[0]))].filter(id=>has(id)&&!ya.has(id)&&(visto(id)||m0()['s_'+id]===0));}
const estado=c=>m0()['s_'+c[0]]!==0&&(!c[6]||c[6].on())&&(visto(c[0])||c[5].some(visto));
function poner(k,v){if(!giAdm())return'Sólo el administrador activa o desactiva módulos.';const c=DUE[k]&&DUE[k][0]===k?DUE[k]:null;if(!c&&(!has(k)||FIJAS.includes(k)))return'Función inexistente.';
 if(v&&c&&!planOk(c[4],c[0]))return'«'+c[1]+'» '+(giInPlan(c[4])?'no está entre los módulos contratados.':'viene con '+GI_PLANS[c[4]].t+'.');
 const M=S.cfg.mods||(S.cfg.mods={});M['s_'+k]=v?1:0;if(c&&c[6])c[6].poner(!!v);audit('MODULO_'+(v?'ACTIVADO':'DESACTIVADO'),c?c[1]:(SCREENS[k].t||k));ord();save();return'';}
window.VB_FUNCION={poner,estado:k=>{const c=CAT.find(x=>x[0]===k);return c?estado(c):m0()['s_'+k]!==0;},temas:()=>filas()};
A.mnMod=el=>{const k=el.dataset.k,on=el.dataset.on==='1',c=DUE[k],t=c?c[1]:(SCREENS[k]||{}).t||k;const f=()=>{const e=poner(k,on);if(e)return toast(e,1);toast(t+(on?': prendido':': apagado'));rerender();};
 on?f():confirmBox('Apagar '+esc(t),`<b>${esc(t)}</b> sale del menú. Los datos no se borran y vuelven al prenderlo.`,f,'Apagar');};
/* un módulo prendido a mano muestra su pantalla aunque el molde de la demo no la traía */
{const o=giSetMod;giSetMod=function(k,on){const e=o.apply(this,arguments);if(!e){pant();const m=giMod(k);if(m&&m.scr&&!FIJAS.includes(m.scr)){const M=giCfg();if(on)M['v_'+m.scr]=1;else delete M['v_'+m.scr];pant();save();}}return e;};}

/* ---------- 3 · pantalla Módulos ---------- */
const ab=new Set();let q='';
function filas(){vbModIni();if(window.VB_SUC_CUADRA)window.VB_SUC_CUADRA();const o={};TEMA.forEach(t=>o[t[0]]=[]);
 const add=(z,r)=>o[z].push(r);
 (window.VBF_FXL?window.VBF_FXL():[]).filter(f=>!giMod(f[0])).forEach(f=>{let on=false;try{on=!!f[3]();}catch(e){}add(FXDE[f[0]]||'z',{k:f[0],t:f[1],d:f[2],on,act:'vbfFx'});});
 GI_MODS.forEach(m=>{const ok=giModOk(m),s=m.scr&&VER[m.scr]&&!FIJAS.includes(m.scr)?m.scr:'';let on=giOn(m.k);
  if(s&&!DUE[s]&&ok){if(!visto(s)&&on)on=false;if(!on&&giOn(m.k)&&!veria(s))return;}
  add(DE[m.k]||'z',{k:m.k,t:m.t,d:m.d,on,ok,plan:m.plan,act:'giMod',scr:m.scr,dep:m.dep});});
 CAT.forEach(c=>{const ok=planOk(c[4],c[0]);if(ok&&!veria(c[0])&&m0()['s_'+c[0]]===undefined&&!(c[6]&&!c[6].on()))return;if(!IS_CLIENT&&!(D&&D.cli)&&NODEMO.includes(c[0]))return;
  add(c[3],{k:c[0],t:c[1],d:c[2],on:ok&&estado(c),ok,plan:c[4],act:'mnMod',scr:c[0]});});
 rubro().forEach(id=>add('z',{k:id,t:SCREENS[id].t,d:'Pantalla «'+SCREENS[id].t+'».',on:m0()['s_'+id]!==0,ok:true,plan:'esencial',act:'mnMod',scr:id}));
 return o;}
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function fila(r){const ok=r.ok!==false,mas=r.plan&&!giInPlan(r.plan);
 return`<div class="vbm-row ${ok?'':'lock'}" data-mod="${esc(r.k)}" data-b="${esc(norm(r.t+' '+r.d))}"><button class="vbm-sw ${r.on?'on':''}" ${ok?'':'disabled'} data-act="${r.act}" data-k="${esc(r.k)}" data-on="${r.on?0:1}" role="switch" aria-checked="${!!r.on}" aria-label="${esc(r.t)}"></button><span class="sp"><b>${esc(r.t)}</b>${mas?` <span class="tag">${ok?'':'🔒 '}${esc(GI_PLANS[r.plan].t)}</span>`:ok?'':' <span class="tag">🔒 No contratado</span>'}<br><span class="sm mut">${esc(r.d)}${r.dep&&r.dep.length?' Necesita: '+r.dep.map(x=>esc((giMod(x)||{}).t||x)).join(', ')+'.':''}</span></span>${r.on&&r.scr&&has(r.scr)&&uxVis(r.scr)?`<button class="btn sm" data-act="nav" data-id="${r.scr}">Abrir</button>`:''}</div>`;}
function lista(){const F=filas();let n=0,p=0;if(window.VB_RUBRO_TEMA&&!ab.z0){ab.z0=1;ab.add('z');}const H=temas().map(([z,ic,t])=>{const L=F[z];if(!L.length)return'';const e=L.filter(r=>r.on).length;n+=L.length;p+=e;
  return`<details class="mn-g" data-z="${z}" ${ab.has(z)?'open':''}><summary><span aria-hidden="true">${ic}</span><b class="sp">${t}</b><span class="sm mut">${e} de ${L.length}<span class="mn-p"> prendidos</span></span></summary><div class="vbm-list">${L.map(fila).join('')}</div></details>`;}).join('');
 return`<h3 style="margin-top:0">Módulos del sistema</h3><p class="sm mut">Prendé sólo lo que usás. Apagar algo lo saca del menú y no borra datos. Cada cambio queda en Auditoría.</p>
 <label for="mn-q" class="sr-only">Buscar un módulo</label><input id="mn-q" type="search" autocomplete="off" placeholder="Buscar un módulo o función" value="${esc(q)}">
 <p class="sm mut" style="margin:.6rem 0">${p} de ${n} prendidos · Siempre incluidos: vender, caja, stock, clientes, usuarios, configuración y auditoría.</p>${H}<p class="sm mut" id="mn-0" hidden>No hay módulos con esa palabra.</p>`;}
function filtrar(){const Q=norm(q).trim().split(/\s+/).filter(Boolean);let hay=0;document.querySelectorAll('#view .mn-g').forEach(g=>{let n=0;g.querySelectorAll('.vbm-row').forEach(r=>{const v=Q.every(w=>r.dataset.b.includes(w));r.hidden=!v;if(v)n++;});g.hidden=!!Q.length&&!n;hay+=n;g.open=Q.length?!!n:ab.has(g.dataset.z);});const z=document.getElementById('mn-0');if(z)z.hidden=!!hay;}
document.addEventListener('input',e=>{if(e.target.id==='mn-q'){q=e.target.value;filtrar();}});
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.mn-g>summary');if(!s||norm(q).trim())return;const g=s.parentNode,z=g.dataset.z;g.open?ab.delete(z):ab.add(z);});
function pantModulos(){const s=SCREENS.modulos;if(!s||s._mnR)return;s._mnR=1;const o=s.render;s.render=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;const T=document.createElement('template');T.innerHTML=h;
  const l=T.content.querySelector('.vbm-list');if(!l)return h;const c=l.closest('.card');c.id='mn-mods';c.innerHTML=lista();c.style.marginTop='0';
  const ant=T.content.querySelector('.card'),pri=ant&&(ant.closest('.grid')||ant);if(pri&&pri!==c){pri.before(c);pri.style.marginTop='1rem';}   /* primero los interruptores; abajo, el modelo de negocio y el plan */
  /* Pro y Total ya están en la lista, con su plan */
  const pro=T.content.querySelector('#vbf-pro');if(pro){const b=pro.querySelector('[data-act=vbfVerPro]');pro.replaceWith(...(b?[b]:[]));}
  const d=document.createElement('div');d.appendChild(T.content);return d.innerHTML;};
 const a=s.after;s.after=function(){const r=a&&a.apply(this,arguments);if(q)filtrar();return r;};}

/* ---------- 4 · Configuración sin tarjetas repetidas ---------- */
function pantConfig(){const s=SCREENS.config;if(!s||s._mnR)return;s._mnR=1;const o=s.render;s.render=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;const T=document.createElement('template');T.innerHTML=h;
  if(has('dispositivos')&&uxVis('dispositivos'))T.content.querySelectorAll('#nfc-card,#hu-cfg,#hu-card').forEach(c=>c.remove());
  T.content.querySelectorAll('.card').forEach(c=>{const t=((c.querySelector('h2,h3')||{}).textContent||'').trim();if((/^Ingreso con Google/.test(t)&&uxVis('roles'))||(c.id==='vbf-fx'))c.remove();});
  const d=document.createElement('div');d.appendChild(T.content);return d.innerHTML;};}

/* las pestañas van arriba de todo también en Configuración, que tiene su propio menú de temas */
if(typeof uxSecBuild==='function'){const o=uxSecBuild;uxSecBuild=function(){const r=o.apply(this,arguments);try{const v=document.getElementById('view'),t=v&&v.classList.contains('cfg2')&&v.querySelector(':scope>#cfg-main>.ux-tabs');if(t){const hd=v.querySelector(':scope>.vbf-head')||v;hd.insertBefore(t,hd.firstChild);}}catch(e){}return r;};}

const st=document.createElement('style');st.textContent=`#view.cfg2>.ux-tabs{grid-column:1/-1}.mn-g{border:1px solid var(--line);border-radius:14px;margin-top:.6rem;background:var(--card)}.mn-g>summary{display:flex;align-items:center;gap:.7rem;min-height:52px;padding:.4rem 1rem;cursor:pointer;list-style:none}.mn-g>summary::-webkit-details-marker{display:none}.mn-g>summary::after{content:'▾';color:var(--mut)}.mn-g[open]>summary::after{transform:rotate(180deg)}.mn-g>summary:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.mn-g .vbm-list{margin:0;padding:0 .8rem .8rem}.mn-g .vbm-row[hidden],.mn-g[hidden]{display:none!important}@media(max-width:600px){.mn-p,.mn-g .vbm-row .btn{display:none!important}.mn-g .vbm-list{padding:0 .4rem .6rem}}.ux-tabs.mn-sub{margin-top:-.6rem}.ux-tabs.mn-sub a{min-height:38px;font-weight:500;font-size:.93em}`;(document.head||document.documentElement).appendChild(st);

let listo=false;
const ini=()=>{if(!listo){listo=true;try{cubrir();pantModulos();pantConfig();}catch(e){console.warn('menuIni',e&&e.message);}}ord();};
{const r=route;route=function(){const x=r.apply(this,arguments);const v=listo;ini();if(!v)try{if(user&&curScreen&&typeof rerender==='function')rerender();}catch(e){}return x;};}
{const s=uxSideHTML;uxSideHTML=function(){ord();return s.apply(this,arguments);};}
})();
