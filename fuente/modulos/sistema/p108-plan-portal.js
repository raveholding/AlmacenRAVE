/* =====================================================================
   PLAN DEL PORTAL (01/01/2027) · los módulos siguen solos el plan que Vincular Business carga en su portal. Pedido del dueño.
   · Se arma con DEMO_PLAN_ID=<id del cliente en el portal>. Lee UN documento público (svb_planes/<id>): plan, módulos a elección y funciones
     sumadas aparte. Sin nombres, precios ni vencimientos. No manda nada.
   · Lo que el plan no trae sale del menú; los datos no se borran y vuelven al cambiar el plan.
   · La falta de pago NO pasa por acá: nunca apaga nada.
   · Sin internet, o si el portal no responde, vale lo último que llegó. Si nunca llegó nada, queda como se armó.
   · Crecer o Pro con módulos todavía sin elegir en el portal (Crecer 1, Pro 3): no se oculta ninguno por eso.
   · Lo que se gana con el plan nuevo se prende solo, una vez, cuando entra el administrador; después él lo apaga si quiere.
   ===================================================================== */
(function(){const D=window.RAVE_DEMO||{};if(!D.planId||typeof GI_MODS==='undefined')return;
const URL_='https://firestore.googleapis.com/v1/projects/vincular-business-5279e/databases/(default)/documents/svb_planes/'+D.planId,K='vb-plan-portal';
const PL={BASE:'esencial',CRECER:'mayorista',PRO:'pro',TOTAL:'total'};
/* módulos a elección → funciones del sistema */
const PAQ={ventas:['club_plus','sorteos','crm','pipeline'],equipo:['personal','rrhh','tareas','hr_vales'],logistica:['reparto','orders','presale','gps','remito_cai','stockpile'],digital:['menuadmin','wa_orders','b2b'],rubro:[]};
/* función sumada aparte en la ficha del portal → funciones del sistema */
const FX={listas:['listas','dolar'],produccion:['produccion'],toma:['count'],club:['club_plus','sorteos'],atencion:['crm'],tienda:['menuadmin'],turnoswa:['turnos_wa'],push:['push'],cartel:['estudio','cartelera'],equipo:PAQ.equipo,reparto:PAQ.logistica,finanzas:['finanzas','cheques'],contable:['contable'],asistente:['asistia']};
/* necesitan la nube: no se prenden solas en un sistema que todavía no la tiene */
const NUBE=['crm','push','turnos_wa','wa_orders','b2b','asistia','menuadmin'];
const lista=(t,O)=>[...new Set(String(t||'').split(',').filter(x=>Object.prototype.hasOwnProperty.call(O,x)))].sort();
const sano=x=>x&&PL[x.plan]?{plan:x.plan,mods:lista(x.mods,PAQ),fx:lista(x.fx,FX)}:null;
const sig=x=>x?[x.plan,x.mods,x.fx].join('|'):'';
/* mientras no estén elegidos todos los módulos que trae el plan, no se oculta ninguno (dueño de VB, 2/1/2027) */
const MAX={CRECER:1,PRO:3},falta=P=>P.mods.length<(MAX[P.plan]||0);
const fuera=(P,k)=>{if(!P)return null;
 /* stock por sucursal en uso: apagarlo mezclaría los depósitos */
 if((k==='sucursales'||k==='depots')&&((S&&S.cfg&&S.cfg.mods)||{})[k])return false;
 if(P.fx.some(f=>FX[f].includes(k)))return false;
 if(P.plan==='TOTAL'||P.plan==='BASE'||falta(P))return null;
 const q=Object.keys(PAQ).find(p=>PAQ[p].includes(k));return q&&!P.mods.includes(q)?true:null;};
let P=null;
const poner=x=>{P=x;window.VB_PLAN_P=x?PL[x.plan]:undefined;};
window.VB_PLAN_FUERA=k=>fuera(P,k);
try{poner(sano(JSON.parse(localStorage.getItem(K)||'null')&&(j=>({plan:j.plan,mods:j.mods.join(),fx:j.fx.join()}))(JSON.parse(localStorage.getItem(K)))));}catch(e){}

/* qué funciones habilita un plan (x=null: las del armado) */
const abre=x=>{const a=P;poner(x);try{const o={};GI_MODS.forEach(m=>{o['g:'+m.k]=giModOk(m);});Object.values(VB_FUNCION.temas()).flat().filter(r=>r.act==='mnMod').forEach(r=>{o['f:'+r.k]=r.ok!==false;});return o;}finally{poner(a);}};
function ajustar(){if(!P||!user||user.role!=='admin'||!window.VB_FUNCION||!S||!S.cfg)return;const v=S.cfg.planVB,s=sig(P);if(v&&v.s===s)return;
 const antes=abre(v?sano({plan:v.plan,mods:v.mods,fx:v.fx}):null),hoy=abre(P),sin=!CLOUD.on,mas=[];
 for(const c in hoy){const k=c.slice(2);if(!hoy[c]||antes[c]!==false||(sin&&NUBE.includes(k)))continue;const e=c[0]==='g'?giSetMod(k,true):VB_FUNCION.poner(k,1);if(!e)mas.push(c[0]==='g'?giMod(k).t:(SCREENS[k]||{}).t||k);}
 S.cfg.planVB={plan:P.plan,mods:P.mods.join(),fx:P.fx.join(),s,at:now()};audit('PLAN_PORTAL',GI_PLANS[giPlan()].t+(P.mods.length?' · módulos: '+P.mods.join(', '):'')+(mas.length?' · se prendió: '+mas.join(', '):''));save();
 if(v||mas.length)toast('Tu plan es '+GI_PLANS[giPlan()].t+(mas.length?'. Se sumó: '+mas.slice(0,4).join(', ')+(mas.length>4?' y '+(mas.length-4)+' más':''):''));}
let t=0,en=false;
async function leer(){if(en||!navigator.onLine||Date.now()-t<6*36e5)return;en=true;
 try{const r=await fetch(URL_,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});t=Date.now();if(!r.ok)return;
  const f=(await r.json()).fields||{},g=k=>(f[k]&&f[k].stringValue)||'',x=sano({plan:g('plan'),mods:g('mods'),fx:g('fx')});if(!x||sig(x)===sig(P))return;
  poner(x);try{localStorage.setItem(K,JSON.stringify(x));}catch(e){}
  if(user){ajustar();if(typeof VB_MENU_ORDEN==='function')VB_MENU_ORDEN();
   /* no se redibuja encima de una venta o de una ventana abierta: el menú cambia al pasar de pantalla */
   if(!document.querySelector('#modal-root .ov')&&curScreen!=='vender')rerender();}}
 catch(e){t=Date.now()-5.5*36e5;}finally{en=false;}}
window.VB_PLAN_LEER=()=>{t=0;return leer();};
{const o=showPanel;showPanel=function(){const r=o.apply(this,arguments);try{ajustar();leer();}catch(e){console.warn('plan',e&&e.message);}return r;};}
addEventListener('online',()=>{if(user)leer();});

/* Módulos: qué plan tiene y qué incluye */
const NOM={ventas:'Ventas y fidelización',equipo:'Equipo',logistica:'Logística',digital:'Tienda online',rubro:'Paquete del rubro'};
{let ok=false;const r0=route;route=function(){const x=r0.apply(this,arguments);if(!ok&&SCREENS.modulos&&SCREENS.modulos._mnR){ok=true;const c=SCREENS.modulos.render;SCREENS.modulos.render=function(){const h=c.apply(this,arguments);if(typeof h!=='string'||!P)return h;
 return h.replace(/(<div[^>]*id="mn-mods")/,()=>`<div class="card" id="pp-plan" style="margin-bottom:1rem"><h3 style="margin:0">Plan contratado: ${esc(GI_PLANS[giPlan()].t)}</h3>${['CRECER','PRO'].includes(P.plan)&&!falta(P)?`<p class="sm" style="margin:.3rem 0 0">Módulos elegidos: <b>${P.mods.map(m=>NOM[m]).join(', ')}</b>.</p>`:''}<p class="sm mut" style="margin:.3rem 0 0">Lo que no trae tu plan queda con candado. Tus datos no se borran. Para cambiarlo, hablá con Vincular Business.</p></div><div class="card" id="mn-mods"`);};if(curScreen==='modulos'&&user)rerender();}return x;};}
})();
