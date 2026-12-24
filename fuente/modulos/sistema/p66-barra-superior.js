/* V27.97 · Barra superior pareja en todos los sistemas: mismos botones, mismo tamaño y ninguno queda fuera de la pantalla.
   Lo que se achica es el nombre del comercio (con «…») y no los íconos. Sólo estilo: no saca ni cambia funciones. */
(function(){
const s=document.createElement('style');s.id='bs-css';s.textContent=`
#panel #top{flex-wrap:nowrap}
#panel #top>*{flex:0 0 auto}
#panel #top>.sp{flex:1 1 0}
#panel #top>b{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#panel #top>.tag,#panel #top>.demo-b{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#panel #top>.ux-search,#panel #top>.ux-bell,#panel #top>.bp-ic,#panel #top>#as-open,#panel #top>#burger{box-sizing:border-box;height:40px!important;min-height:40px!important;border-radius:11px!important;margin-top:0;margin-bottom:0}
#panel #top>.ux-bell,#panel #top>.bp-ic,#panel #top>#as-open,#panel #top>#burger{width:40px!important;min-width:40px!important;padding:0!important;align-items:center;justify-content:center}
#panel #top>.ux-bell{display:inline-flex}
#panel #top img.fe{width:20px!important;height:20px!important;margin:0}
#panel #top .bcr-top{white-space:nowrap;margin:0!important;flex:0 1 auto;min-width:0}
#panel #top .bcr-top select{height:36px;max-width:210px;min-width:0;text-overflow:ellipsis}
@media(max-width:900px){#panel #top{gap:.45rem}#panel #top>b{flex:1 1 0}#panel #top>.sp{flex:0 0 0;margin-left:-.45rem}#panel #top>.ux-search{width:40px!important;min-width:40px!important;padding:0!important;display:inline-flex;align-items:center;justify-content:center;margin-left:0}}
@media(max-width:600px){#panel #top:has(.bcr-top)>b{display:none}#panel #top .bcr-top{flex:1 1 0;max-width:none!important;gap:0!important}#panel #top .bcr-top select{width:100%;max-width:100%}}
@media(max-width:1500px){#panel #top .bcr-top{font-size:0!important}#panel #top .bcr-top select{font-size:.82rem}}
`;document.head.appendChild(s);
})();
