/* ===== sal-e · Página pública de Salud y Estética (V27.81) =====
   La web de la demo es el turnero (sal-d-turnero-doc.js, generado desde turnero.html): reservar turno en 4 pasos
   (servicios → sucursal y profesional → día y horario libre → datos), servicios, equipo, productos, Club y sucursales.
   Lee el sistema por window.BC_API (sal-a) y RAVE_API (núcleo). La tarjeta del Club (#mitarjeta) es la del núcleo. */
function salTurneroDoc(inj){const logo=typeof LOGO_MENU!=='undefined'?LOGO_MENU:'';return SAL_TURNERO_HTML.split('__LOGO__').join(logo).replace('<body>','<body>'+(inj||''));}
if(typeof isSaludBuild==='function'&&isSaludBuild()&&typeof buildPubDoc==='function'){const _bp=buildPubDoc;
 buildPubDoc=function(){const h=_bp.apply(this,arguments);if(/^#(mitarjeta|tarjeta|sello=)/.test(location.hash||''))return h;
  const k=/<script>window\.__QS=[\s\S]*?<\/script><link rel="canonical" href="[^"]*">/.exec(h);return salTurneroDoc(k?k[0]:'');};
 /* «Ver la web como el cliente» de la agenda usa el mismo documento */
}
