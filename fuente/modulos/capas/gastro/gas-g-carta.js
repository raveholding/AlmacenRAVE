/* ===== gas-g-carta · Carta del cliente de la capa gastronómica (V27.81) =====
   La web pública de Gastronomía / Cafetería es la carta (gas-f-carta-doc.js, generada desde carta.html): mesa por QR o NFC
   (?mesa=I4), retiro y delivery, seguimiento del pedido en vivo y Club. La tarjeta del Club (#mitarjeta, sellos por QR)
   sigue siendo el documento del núcleo. Logo de la demo (LOGO_MENU) y acento del rubro: nada de naranja fijo. */
function gasCartaColors(h){const a=GAS_ACC[gasRubro()]||GAS_ACC.restaurante;
 return String(h).replace(/--co:#ff7f00/g,'--co:'+a[0]).replace(/--co2:#b84f00/g,'--co2:'+a[1]).replace(/#ff9a3d/gi,a[2]).replace(/#ff7f00/gi,a[0]).replace(/rgba\(255,127,0,/g,'rgba(0,0,0,');}
function gasCartaDoc(inj){const logo=typeof LOGO_MENU!=='undefined'?LOGO_MENU:'';
 return gasCartaColors(GAS_CARTA_HTML.split('__LOGO__').join(logo)).replace('<body>','<body>'+(inj||''));}
if(isGastroBuild()&&typeof buildPubDoc==='function'){
 const CARD_RX=/^#(mitarjeta|tarjeta|sello=)/;let coreShown=false,backTab='';
 const _bp=buildPubDoc;
 buildPubDoc=function(){const h=_bp.apply(this,arguments);
  if(CARD_RX.test(location.hash||'')){coreShown=true;return h;}   /* tarjeta y app del Club del núcleo */
  coreShown=false;let m='';try{const q=new URLSearchParams(location.search);m=(q.get('mesa')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);}catch(e){}
  /* se conserva lo que el núcleo inyecta (idioma, V4 y dirección canónica) */
  const k=/<script>window\.__QS=[\s\S]*?<\/script><link rel="canonical" href="[^"]*">/.exec(h);
  const tab=backTab;backTab='';
  return gasCartaDoc((k?k[0]:'')+'<script>window.__DPMESA='+JSON.stringify(m)+';window.__DPTAB='+JSON.stringify(tab)+';<\/script>');};
 window.DP_OPEN_CARD=tab=>{location.hash='#mitarjeta'+(tab?'/'+tab:'');const f=document.getElementById('pubframe');if(f)f.srcdoc=buildPubDoc();};
 /* al cerrar la tarjeta (el núcleo saca #mitarjeta de la dirección) se vuelve a la carta, en la pestaña Club */
 setInterval(()=>{if(!coreShown||CARD_RX.test(location.hash||''))return;const f=document.getElementById('pubframe'),pub=document.getElementById('pub');if(!f||(pub&&pub.hidden))return;
  let open=false;try{open=!!f.contentDocument.querySelector('#mt-full');}catch(e){}if(!open){backTab='club';f.srcdoc=buildPubDoc();}},800);
}
