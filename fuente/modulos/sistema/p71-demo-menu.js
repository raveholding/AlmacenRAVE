/* =====================================================================
   V28.7 · MENÚ DE LAS DEMOS = MÓDULOS DE VINCULAR BUSINESS (sólo demos; va último, después de las capas de rubro)
   · En la barra quedan los módulos oficiales. Las pantallas propias del rubro que repetían un módulo (confirmaciones, gift cards,
     campañas, ventas y cobros, pedidos online, fotos, redes…) pasan a ser pestañas de ese módulo: no se quita ninguna función.
   · No toca rutas, permisos ni datos: si una pantalla está oculta por permiso o plan, su pestaña tampoco aparece.
   · Para sumar una pantalla nueva del rubro a un módulo, agregarla en JUNTAR.
   ===================================================================== */
(function(){
if(typeof IS_CLIENT!=='undefined'&&IS_CLIENT)return;if(typeof UX_GROUPS!=='object'||typeof SCREENS!=='object')return;
/* clave del módulo: [título, ícono, pestaña propia (si el módulo era una pantalla sola), pantallas que se suman] */
const tt=(id,def)=>()=>(SCREENS[id]&&SCREENS[id].t)||def;
const tWeb=UX_GROUPS.mweb&&UX_GROUPS.mweb.t;   /* ropa, bazar y ópticas: «Tienda online» */
const JUNTAR={
 atencion:[tt('crm','Atención al cliente'),'chat',['crm','Bandeja'],[['bccrm','Confirmaciones y reseñas'],['srvrec','Recordatorios'],['bcmkt','Listas automáticas'],['ur_mkt','Marketing']]],
 club:[null,null,null,[['cli360','Cliente 360 y promos'],['bcgift','Gift cards'],['ur_ruleta','Ruleta']]],
 inventario:[null,null,null,[['bcstock','Stock por sucursal'],['corrstock','Por depósito y patio'],['bcins','Insumos y costos'],['moda',null],['ur_fotos','Fotos y video']]],
 precios:[null,null,null,[['corrprecios','Por proveedor'],['esttar','Tarifas'],['cmptar','Tarifas y temporada']]],
 caja:[null,null,null,[['ur_ventas','Ventas'],['ur_pagos','Cobros']]],
 reparto:[null,null,null,[['omni','Pedidos online'],['ur_envios','Envíos y tarifas'],['ur_andreani','Andreani'],['ur_correo','Correo Argentino']]],
 web:[()=>((tWeb&&tWeb())||UX_TITLE.menuadmin||(SCREENS.menuadmin&&SCREENS.menuadmin.t)||'Menú público'),'globe',['menuadmin','Productos y secciones'],[['diseno','Diseño'],['ur_chk','Checkout y cobros']]],
 integra:[()=>'Integraciones','gear',['integ','Integraciones'],[['ur_apps','Aplicaciones'],['ur_igfb','Instagram y Facebook'],['ur_wa','WhatsApp'],['ur_tiktok','TikTok'],['ur_gshop','Google Shopping'],['ur_gpt','ChatGPT Ads'],['ur_pin','Pinterest'],['ur_mktp','Marketplaces']]],
 resumen:[()=>'Resumen','chart',['inicio','Resumen'],[['bimoda','Tablero'],['ur_stats','Ventas por canal']]],
 equipo:[tt('personal','Personal y fichaje'),'users',['personal','Personal y fichaje'],[['portal','Mi portal'],['srvcom','Productividad'],['srvamb','Seguridad y equipamiento']]],
 profes:[tt('bcbarb','Equipo y liquidación'),'users',['bcbarb','Liquidación'],[['bcrank','Ranking y trazabilidad']]]};
/* una capa de rubro puede sumar o reemplazar módulos (medicina) */
if(window.VB_CAPA_JUNTAR)Object.assign(JUNTAR,window.VB_CAPA_JUNTAR);
/* «Mensajes de redes» era otra bandeja simulada, igual a la de Atención al cliente: queda sólo la oficial */
if(SCREENS.ur_chat){SCREENS.ur_chat.show=()=>false;}
function sacar(id){let t='';for(const g of Object.keys(UX_GROUPS)){const it=UX_GROUPS[g].items||[];const i=it.findIndex(x=>x[0]===id);if(i>=0){t=it[i][1];it.splice(i,1);}}return t;}
function aplicar(){
 for(const k of Object.keys(JUNTAR)){const[t,icon,propia,hijas]=JUNTAR[k];const H=hijas.filter(x=>SCREENS[x[0]]);if(!H.length)continue;
  let G=UX_GROUPS[k];if(!G){if(!propia||!SCREENS[propia[0]])continue;sacar(propia[0]);G=UX_GROUPS[k]={t,icon:(SCREENS[propia[0]].icon)||icon,items:[propia.slice()]};}
  const jefe=G.items[0]&&G.items[0][0];if(!jefe)continue;
  H.forEach(([id,n])=>{if(G.items.some(x=>x[0]===id))return;const viejo=sacar(id);G.items.push([id,n||viejo||SCREENS[id].t]);});
  /* todas en la sección y en el lugar del módulo */
  const f=NAV.find(x=>x[0]===jefe);[...H].reverse().forEach(([id])=>{const i=NAV.findIndex(x=>x[0]===id);const r=i>=0?NAV.splice(i,1)[0]:[id,''];if(f){r[1]=f[1];NAV.splice(NAV.indexOf(f)+1,0,r);}else if(i>=0)NAV.splice(i,0,r);});
  G.items.forEach(([id])=>{[typeof UX_SEC_OF==='object'&&UX_SEC_OF,typeof QS_OF==='object'&&QS_OF].forEach(M=>{if(M&&M[jefe])M[id]=M[jefe];});});}
 /* grupos del rubro que quedaron sin pantallas */
 Object.keys(UX_GROUPS).forEach(g=>{if(!(UX_GROUPS[g].items||[]).length)delete UX_GROUPS[g];});}
/* «Vender» del Resumen con el color del rubro (salía dorado) */
try{const c=document.createElement('style');c.textContent='#side a[data-ux].on:not(.ux-pos-btn) .sp{color:#fff!important}html:not([data-theme=dark]) #qa-grid button.pri{background:color-mix(in srgb,var(--gold) 80%,#000)!important;border-color:transparent!important;color:#fff!important}html:not([data-theme=dark]) #qa-grid button.pri small,html:not([data-theme=dark]) #qa-grid button.pri b{color:#fff!important}';(document.head||document.documentElement).appendChild(c);}catch(e){}
const ap=()=>{try{aplicar();}catch(e){console.warn('demoMenu',e&&e.message);}if(window.VB_MENU_ORDEN)window.VB_MENU_ORDEN();};
ap();const _rt=route;route=function(){ap();return _rt.apply(this,arguments);};
/* las capas de rubro vuelven a fijar sus secciones al cambiar de rubro */
const _sh=uxSideHTML;uxSideHTML=function(){ap();return _sh.apply(this,arguments);};
})();
