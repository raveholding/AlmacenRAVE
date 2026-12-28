/* ===== Capa MODA · integración con la demo de la fuente única =====
   1) Datos de ejemplo del rubro sobre la base de la demo (kiniBase / kiniExtras / kiniSeedAsync del núcleo).
   2) Tienda pública del rubro dentro del marco del menú público de siempre (catálogo con talles, ficha, carrito, TikTok,
      cupón de bienvenida, mayorista y checkout). Con «Acceso del equipo» y doble clic en el logo, como todas las demos.
   3) Barra lateral de Almacén RAVE: cada pantalla del rubro va en su sección (mismo ancho, mismos íconos de color) y las
      pantallas hermanas en una sola entrada con pestañas.
   4) Módulos que se prenden y apagan (Configuración › Módulos).
   Estética: la de Almacén RAVE. Acá sólo hay estilos de las piezas propias del rubro. */
(function(){
if(typeof isModaDemo!=='function'||!isModaDemo())return;
const R=MR();
const OPT=R.key==='optica';
/* ---------- pantallas del rubro dentro del molde de la demo ---------- */
const MOD_SCR={mo_talles:['probador'],mo_taller:['taller'],mo_envios:['ur_envios','ur_andreani','ur_correo'],mo_redes:['ur_igfb','ur_gshop','ur_gpt','ur_tiktok','ur_pin','ur_wa','ur_mktp'],
 mo_mkt:['ur_mkt','ur_ruleta'],mo_chk:['ur_chk']};
window.VB_CAPA_PANTALLAS=(window.VB_CAPA_PANTALLAS||[]).concat(['prendas','probador','moda','omni','taller','bimoda','cli360','diseno','ur_ventas','ur_stats','ur_pagos','ur_envios','ur_andreani','ur_correo',
 'ur_ruleta','ur_apps','ur_mkt','ur_chat','ur_igfb','ur_gshop','ur_gpt','ur_tiktok','ur_pin','ur_wa','ur_mktp','ur_fotos','ur_chk',
 'crm','personal','tareas','rrhh','portal','vales','fidplus','monedero','reparto','copiloto','legal','integ','impex','presup','mermas','menuadmin']);
/* sin ropa no hay probador ni talleres de confección */
if(!R.ropa){['probador','taller','diseno'].forEach(k=>{if(SCREENS[k])SCREENS[k].show=()=>false;});}

/* ---------- 1 · datos de ejemplo ---------- */
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{nlBase(d);}catch(e){console.warn('modaBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{nlExtras();}catch(e){console.warn('modaExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;try{await nlSeedAsync();}catch(e){console.warn('modaSeed',e&&e.message);}};}

/* ---------- 2 · tienda pública del rubro ---------- */
const swap=t=>{const H=R.hex||{};let s=t;Object.keys(H).forEach(a=>{s=s.split(a).join(H[a]);if(a[0]==='#'){s=s.split(a.toLowerCase()).join(H[a]);}});return s;};
let TCACHE=null;
function tiendaHTML(){if(TCACHE)return TCACHE;const T=typeof MODA_TIENDA==='object'?MODA_TIENDA:null;if(!T)return'';const st=R.store||{};
 const fxr={nombre:(window.RAVE_DEMO||{}).nombre||'',bajada:st.bajada,sub:st.sub,fichaDef:st.fichaDef,feat:st.feat,cambios:st.cambios,desc:st.desc,acc:st.acc,best:st.best,heroT:st.heroT,hero:st.hero,talle:R.talle};
 const q=s=>String(s).replace(/<\/(script)/gi,'<\\/$1');
 TCACHE='<style id="moda-tienda-css">'+swap(T.css)+(R.css||'')+'</style>'
  +'<script>window.FXR='+q(JSON.stringify(fxr))+';'+q((window.MODA_TIENDA_CFG||{})[R.key]||T.cfg[R.key]||T.cfg.moda||'')+'<\/script>'
  +'<script>'+q(swap(T.js))+'<\/script><script>'+q(swap(T.frente))+'<\/script>'+(T.extra||[]).concat(window.MODA_TIENDA_EXTRA||[]).map(x=>'<script>'+q(swap(x))+'<\/script>').join('')+(T.extraCss||[]).concat(window.MODA_TIENDA_EXTRA_CSS||[]).map(x=>'<style>'+swap(x)+'</style>').join('');
 return TCACHE;}
if(typeof buildPubDoc==='function'){const o=buildPubDoc;buildPubDoc=function(){const h=o.apply(this,arguments);try{const t0=tiendaHTML();if(!t0)return h;
  /* V27.85 · el menú base no se ve nunca: el documento arranca oculto y se muestra cuando la tienda del rubro ya se armó; píldora con el color de la tienda */
  const t=t0+'<style>.vb2-rib{--vb2-acc:var(--k,#14302C);--vb2-ink:#fff}</style><script>(function(){var f=function(){setTimeout(function(){var s=document.getElementById("moda-pre");if(s)s.remove();},150);};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f();setTimeout(function(){var s=document.getElementById("moda-pre");if(s)s.remove();},2500);})();<\/script>';
  let hh=h;const b0=hh.indexOf('<body');if(b0>=0){const b1=hh.indexOf('>',b0)+1;hh=hh.slice(0,b1)+'<style id="moda-pre">body>*{visibility:hidden!important}</style>'+hh.slice(b1);}
  const i=hh.lastIndexOf('</body>');return i>0?hh.slice(0,i)+t+hh.slice(i):hh+t;}catch(e){console.warn('modaTienda',e&&e.message);return h;}};}

/* ---------- 3 · barra lateral ---------- */
const TL=R.talles||'Talles';
try{
 Object.assign(UX_GROUPS,{
  mtab:{t:()=>'Tablero del negocio',icon:'chart',items:[['bimoda','Tablero'],['ur_stats','Ventas por canal']]},
  mven:{t:()=>'Ventas y cobros',icon:'cart',items:[['ur_ventas','Todas las ventas'],['ur_pagos','Cobros y medios de pago']]},
  monl:{t:()=>'Pedidos online y envíos',icon:'truck',items:[['omni','Pedidos online'],['ur_envios','Envíos y tarifas'],['ur_andreani','Andreani'],['ur_correo','Correo Argentino']]},
  mvar:{t:()=>R.ropa?TL+', fotos y video':'Variantes, fotos y video',icon:'box',items:[['moda',R.ropa?TL+' y stock':'Variantes y ubicaciones'],['ur_fotos','Fotos y video']]},
  matc:{t:()=>'Atención al cliente',icon:'chat',items:[['crm','Bandeja'],['ur_chat','Mensajes de redes']]},
  mmkt:{t:()=>'Marketing y campañas',icon:'mega',items:[['ur_mkt','Campañas'],['ur_ruleta','Ruleta'],['push','Notificaciones push']]},
  mweb:{t:()=>R.tienda||'Tienda online',icon:'globe',items:[['menuadmin','Productos y secciones'],['diseno','Diseño'],['ur_chk','Checkout y cobros']]},
  mred:{t:()=>'Redes y canales de venta',icon:'globe',items:[['ur_igfb','Instagram y Facebook'],['ur_wa','WhatsApp'],['ur_tiktok','TikTok'],['ur_gshop','Google Shopping'],['ur_gpt','ChatGPT Ads'],['ur_pin','Pinterest'],['ur_mktp','Marketplaces']]},
  mapp:{t:()=>'Integraciones y apps',icon:'gear',items:[['integ','Integraciones'],['ur_apps','Aplicaciones']]}});
 const SEC={bimoda:'Resumen',ur_stats:'Resumen',ur_ventas:'Ventas y caja',ur_pagos:'Ventas y caja',probador:'Ventas y caja',omni:'Pedidos y reparto',ur_envios:'Pedidos y reparto',ur_andreani:'Pedidos y reparto',ur_correo:'Pedidos y reparto',
  moda:'Productos y stock',ur_fotos:'Productos y stock',taller:'Productos y stock',cli360:'Clientes',ur_chat:'Clientes',ur_mkt:'Clientes',ur_ruleta:'Clientes',
  diseno:'Menú y web',ur_chk:'Menú y web',ur_igfb:'Menú y web',ur_gshop:'Menú y web',ur_gpt:'Menú y web',ur_tiktok:'Menú y web',ur_pin:'Menú y web',ur_wa:'Menú y web',ur_mktp:'Menú y web',ur_apps:'Sistema'};
 if(typeof QS_OF==='object')Object.assign(QS_OF,SEC);if(typeof UX_SEC_OF==='object')Object.assign(UX_SEC_OF,SEC);
 if(typeof UX_TITLE==='object')Object.assign(UX_TITLE,{probador:'Probador y looks',taller:'Talleres y producción',cli360:'Cliente 360 y promos'});
 if(typeof QS_EMO==='object')Object.assign(QS_EMO,{mtab:'📈',bimoda:'📈',ur_stats:'📈',mven:'🧾',ur_ventas:'🧾',ur_pagos:'💳',probador:'👗',monl:'📮',omni:'📮',ur_envios:'📮',ur_andreani:'📦',ur_correo:'📦',
  mvar:'🎨',moda:'🎨',ur_fotos:'🎨',taller:'🧵',cli360:'⭐',matc:'💬',ur_chat:'💬',mmkt:'📣',ur_mkt:'📣',ur_ruleta:'🎡',mweb:'🌐',ur_chk:'🌐',diseno:'🌐',mred:'📱',ur_igfb:'📱',ur_wa:'📱',ur_tiktok:'📱',
  ur_gshop:'📱',ur_gpt:'📱',ur_pin:'📱',ur_mktp:'📱',mapp:'🔌',ur_apps:'🔌'});
}catch(e){console.warn('modaBarra',e&&e.message);}
if(window.PRENDAS_BARRA)window.PRENDAS_BARRA();
/* «¿Qué querés hacer?» del Resumen: suma Pedidos online y la Tienda online */
if(typeof qaItems==='function'){const o=qaItems;qaItems=function(){const L=o.apply(this,arguments);try{const V=k=>typeof qaVis==='function'?qaVis(k):scrOk(k);const add=[];
 if(R.ropa&&V('prendas'))add.push(['prendas','🏷️','Cargar y etiquetar','Código y etiqueta en segundos']);
 if(V('omni'))add.push(['omni','📮','Pedidos online','Preparar y enviar']);if(V('menuadmin'))add.push(['menuadmin','🌐',R.tienda||'Tienda online','Productos, fotos y diseño']);
 if(R.ropa&&V('probador'))add.push(['probador','👗','Probador y talles','Buscador de talle y looks']);
 const i=L.findIndex(x=>x[0]==='clientes');L.splice(i<0?L.length:i,0,...add);}catch(e){}return L;};}

/* ---------- 4 · módulos que se prenden y apagan ---------- */
try{if(typeof GI_MODS!=='undefined'&&Array.isArray(GI_MODS)){const M=[
  R.ropa&&{k:'mo_talles',t:'Probador, talles y looks',d:'Buscador de talle con las medidas del cliente, matriz talle × color, traspasos entre local, depósito y online y armador de looks.',plan:'esencial',scr:'probador'},
  R.ropa&&{k:'mo_taller',t:'Talleres y producción',d:'Órdenes de producción a talleres de confección por curva de talles (corte, confección, terminación, recibida).',plan:'mayorista',scr:'taller'},
  {k:'mo_chk',t:'Checkout de la tienda online',d:'Vender y cobrar en la tienda: datos, entrega y pago (Mercado Pago, transferencia o en el local); el pedido entra solo a «Pedidos online».',plan:'esencial',scr:'ur_chk'},
  {k:'mo_envios',t:'Envíos con Andreani y Correo Argentino',d:'Tarifas por zona, cotización en el carrito y guías de envío (en la demo, simuladas).',plan:'esencial',scr:'ur_envios'},
  {k:'mo_redes',t:'Redes y canales de venta',d:'TikTok, Instagram y Facebook, WhatsApp, Google Shopping, ChatGPT Ads, Pinterest y marketplaces.',plan:'esencial',scr:'ur_igfb'},
  {k:'mo_mkt',t:'Marketing, campañas y ruleta',d:'Audiencias, campañas por WhatsApp y la ruleta de premios de la tienda.',plan:'esencial',scr:'ur_mkt'}].filter(Boolean);
 M.forEach(m=>{if(!GI_MODS.some(x=>x.k===m.k))GI_MODS.push(m);});
 const D=window.RAVE_DEMO;if(D&&Array.isArray(D.mods))M.forEach(m=>{if(!D.mods.includes(m.k))D.mods.push(m.k);});
 Object.entries(MOD_SCR).forEach(([k,ids])=>ids.forEach(id=>{const s=SCREENS[id];if(!s)return;const sh=s.show;s.show=()=>(typeof giOn!=='function'||giOn(k))&&(!sh||sh());}));}}catch(e){console.warn('modaMods',e&&e.message);}

/* ---------- pestañas de la tienda y sin PedidosYa (el comercio reparte por cadetería y correo) ---------- */
if(typeof uxAfter==='function'){const o=uxAfter;uxAfter=function(id){o.apply(this,arguments);try{if(typeof urAfter==='function')urAfter(id);}catch(e){}};}
if(typeof uxTodayHTML==='function'){const o=uxTodayHTML;uxTodayHTML=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;
 return h.replace(/<div class="card kpi ux-k"><span>Pedidos delivery \(PedidosYa\)<\/span><b>[^<]*<\/b><small>[^<]*<\/small><\/div>/,()=>{let n=0;try{n=NL().orders.filter(o=>!['entregado','cancelado','devuelto'].includes(o.state)).length;}catch(e){}
  return '<div class="card kpi ux-k" data-act="nav" data-id="omni" style="cursor:pointer"><span>Pedidos online por enviar</span><b>'+n+'</b><small>cadetería y Correo Argentino</small></div>';});};}
/* sin venta restringida por edad en estos rubros */
try{const t=setInterval(()=>{if(typeof S==='object'&&S&&S.cfg){clearInterval(t);if(S.cfg.restricted!==false){S.cfg.restricted=false;}}},400);setTimeout(()=>clearInterval(t),10000);}catch(e){}
/* presentaciones del rubro (Pack x6 / Caja o Curva x12 / Bulto x48) en los textos de ayuda del mayorista */
{const fix=()=>{try{const v=document.getElementById('view');if(!v)return;const w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT);const c12=R.ropa?'Curva x12':'Caja x12';let n;
  while((n=w.nextNode())){const t=n.nodeValue;if(!/Display|Fardo|Pallet/.test(t))continue;n.nodeValue=t.replace(/Display\/Fardo\/Pallet/g,'Pack/'+c12.split(' ')[0]+'/Bulto').replace(/\bDisplay\b/g,'Pack x6').replace(/\bFardo\b/g,c12).replace(/\bPallet\b/g,'Bulto x48');}
  v.querySelectorAll('input[placeholder]').forEach(i=>{if(/Display|Fardo|Pallet/.test(i.placeholder))i.placeholder=i.placeholder.replace(/Display/g,'Pack x6').replace(/Fardo/g,c12).replace(/Pallet/g,'Bulto x48');});}catch(e){}};
 if(typeof showPanel==='function'){const o=showPanel;showPanel=function(){const r=o.apply(this,arguments);setTimeout(fix,0);return r;};}
 try{new MutationObserver(()=>{clearTimeout(fix._t);fix._t=setTimeout(fix,60);}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}}

/* ---------- estilos SÓLO de las piezas del rubro (sin barra, superior, tipografía ni tablas propias) ---------- */
const CSS=`.ur-tabs{margin:0 0 .9rem}.ur-bar{align-items:center;gap:.5rem;margin:0 0 .8rem;padding:.5rem .7rem;border:1px solid var(--line);border-radius:12px}
.ur-chat{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:.8rem;align-items:start}@media(max-width:760px){.ur-chat{grid-template-columns:minmax(0,1fr)}}
#view input.ur-chk{width:18px;height:18px;min-height:0;min-width:0;flex:none;padding:0;margin:0;accent-color:var(--gold)}
.ur-f select,.ur-f input{width:auto;min-width:170px;max-width:100%;flex:0 1 auto}
/* V27.83: los accesos del Resumen en el celular los acomoda el núcleo (p5j-ux-pro) */`;
const st=document.createElement('style');st.id='moda-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
})();
