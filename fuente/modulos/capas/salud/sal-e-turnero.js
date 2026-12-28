/* ===== sal-e · Página pública de Salud y Estética (V27.81) =====
   La web de la demo es el turnero (sal-d-turnero-doc.js, generado desde turnero.html): reservar turno en 4 pasos
   (servicios → sucursal y profesional → día y horario libre → datos), servicios, equipo, productos, Club y sucursales.
   Lee el sistema por window.BC_API (sal-a) y RAVE_API (núcleo). La tarjeta del Club (#mitarjeta) es la del núcleo. */
function salTurneroDoc(inj){const logo=typeof LOGO_MENU!=='undefined'?LOGO_MENU:'';let H=SAL_TURNERO_HTML.split('con quién te cortás').join('con quién te atendés').split("b.name.split(' ')[0]").join("(/^(Dra?|Lic|Od|Klg[oa])\\./.test(b.name)?b.name.split(' ')[0]+' '+b.name.split(' ').pop():b.name.split(' ')[0])");
 try{const P=window.BCR&&BCR.RP&&BCR.RP();if(P&&window.bcRub&&bcRub()!=='barberia')H=H.split('✂').join(P.ico||'★').split('Hola Mi Barbería!').join('Hola '+(S.tenant&&S.tenant.name||P.ten)+'!');}catch(e){}
 return H.split('__LOGO__').join(logo).replace('<body>','<body>'+(inj||''));}
if(typeof isSaludBuild==='function'&&isSaludBuild()&&typeof buildPubDoc==='function'){const _bp=buildPubDoc;
 buildPubDoc=function(){const h=_bp.apply(this,arguments);if(/^#(mitarjeta|tarjeta|sello=)/.test(location.hash||''))return h;
  const k=/<script>window\.__QS=[\s\S]*?<\/script><link rel="canonical" href="[^"]*">/.exec(h);return salTurneroDoc(k?k[0]:'');};
 /* «Ver la web como el cliente» de la agenda usa el mismo documento */
}
