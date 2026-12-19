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
 ['ginst',()=>{const v=['gcanchas','gtorneos','glockers'].filter(vis);return v.length===1&&v[0]==='glockers'?'Lockers':'Canchas y lockers';},['gcanchas','gtorneos','glockers']]];
function gymSplit(){try{const M=UX_GROUPS.gym;if(!M)return;const lbl=Object.fromEntries(M.items.map(i=>[i[0],i[1]]));const sec=W().g;
 GSPLIT.forEach(([key,t,ids])=>{const items=ids.filter(k=>lbl[k]).map(k=>[k,lbl[k]]);if(!UX_GROUPS[key])UX_GROUPS[key]={t,icon:'users',items:[]};UX_GROUPS[key].items.splice(0,UX_GROUPS[key].items.length,...items);ids.forEach(k=>{UX_SEC_OF[k]=sec;});});
 /* el grupo original queda último: así cada pantalla pertenece primero a su entrada nueva */
 delete UX_GROUPS.gym;UX_GROUPS.gym=M;}catch(e){}}
window.gymSplit=gymSplit;
if(typeof uxSideHTML==='function'){const o=uxSideHTML;uxSideHTML=function(){gymSplit();return o.apply(this,arguments);};}
gymSplit();
/* íconos de color (los mismos Fluent de la barra) para las entradas y pestañas del gimnasio */
try{Object.assign(window.VB_EMO||{},{gym:'🏋️',gini:'🏠',ginicio:'🏠',gdash:'📈',gsoc:'👥',gacceso:'🚪',gsocios:'👥',gplanes:'💳',gcred:'🎟️',gcontacto:'🥋',gent:'🏋️',gclases:'📅',grutinas:'🏋️',grx:'🤖',gwod:'🔥',gmaq:'🛠️',gacad:'🎭',gagenda:'📅',ginst:'🎾',gcanchas:'🎾',gtorneos:'🏆',glockers:'🔐'});}catch(e){}
})();
