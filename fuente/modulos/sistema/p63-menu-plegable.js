/* =====================================================================
   V27.92 · MENÚ LATERAL QUE SE PLIEGA SOLO (sólo computadora: más de 900 px)
   · Automático: queda una franja con los íconos; al acercar el mouse, tocarla o llegar con el teclado, se abre encima sin mover la pantalla.
   · Botón al pie «Dejar fijo» / «Plegar solo». Se recuerda en este equipo y por usuario.
   · En el celular no cambia nada: sigue el botón ☰. No toca rutas, permisos ni acciones.
   ===================================================================== */
(function(){
const K=()=>'vb_menu:'+(user?String(user.id||user.name||''):'');
const fijo=()=>{try{return localStorage.getItem(K())==='fijo';}catch(e){return false;}};
const H=document.documentElement,css=document.createElement('style');
css.textContent=`
#side .mp-pin{all:unset;box-sizing:border-box;cursor:pointer;display:none;align-items:center;gap:.6rem;min-height:40px;padding:.3rem .55rem;border-radius:10px;border:1px solid rgba(255,255,255,.18);color:#e9e4da;font-size:.85rem;font-weight:600;white-space:nowrap}
#side .mp-pin:hover{background:rgba(255,255,255,.1)}#side .mp-pin:focus-visible{outline:3px solid var(--gold);outline-offset:2px}#side .mp-pin svg{width:18px;height:18px;flex:none}
@media (min-width:901px){
#side .mp-pin{display:flex}
html.mp-auto #side{width:68px!important;min-width:68px!important;max-width:68px!important;flex:0 0 auto!important;overflow-x:hidden;scrollbar-width:none!important;scrollbar-gutter:auto!important;transition:min-width .16s ease,max-width .16s ease,margin-right .16s ease;z-index:40}html.mp-auto #side::-webkit-scrollbar{width:0}
html.mp-auto #side.mp-ab{width:256px!important;min-width:256px!important;max-width:256px!important;margin-right:-188px;box-shadow:12px 0 34px rgba(0,0,0,.35)}
html.mp-auto #side a,html.mp-auto #side .ux-sec,html.mp-auto #side .brand span{white-space:nowrap}
html.mp-auto #side:not(.mp-ab) .brand{justify-content:center;padding-left:0;padding-right:0}html.mp-auto #side:not(.mp-ab) .brand img{width:44px!important}
html.mp-auto #side:not(.mp-ab) .brand span,html.mp-auto #side:not(.mp-ab) a>.sp,html.mp-auto #side:not(.mp-ab) a>span:not(.ux-bdw):not(.qs-e):not(.sp),html.mp-auto #side:not(.mp-ab) .ux-kbd,html.mp-auto #side:not(.mp-ab) .bp-nm,html.mp-auto #side:not(.mp-ab) .bp-out,html.mp-auto #side:not(.mp-ab) .bp-dev,html.mp-auto #side:not(.mp-ab) .mp-pin span,html.mp-auto #side:not(.mp-ab)>div.sm{display:none!important}
html.mp-auto #side:not(.mp-ab) a[data-act=nav]{justify-content:center;gap:0;padding-left:0!important;padding-right:0!important;position:relative}
html.mp-auto #side:not(.mp-ab) .ux-sec,html.mp-auto #side:not(.mp-ab) .sec{height:1px;min-height:0;padding:0;margin:.55rem .4rem;background:rgba(255,255,255,.14);overflow:hidden;font-size:0;border:0;pointer-events:none}html.mp-auto #side:not(.mp-ab) .ux-sec *{display:none}
html.mp-auto #side:not(.mp-ab) .ux-bdw{position:absolute;right:6px;top:7px;width:9px;height:9px;border-radius:50%;overflow:hidden;font-size:0}html.mp-auto #side:not(.mp-ab) .ux-bdw>*{display:block!important;width:9px!important;height:9px!important;min-width:0!important;padding:0!important;font-size:0!important;border-radius:50%}
html.mp-auto #side:not(.mp-ab) .bp-foot>*:not(.mp-pin):not(.bp-user){display:none!important}html.mp-auto #side:not(.mp-ab) .ux-sec-b{margin-left:0!important;padding-left:0!important;border-left-color:transparent!important}html.mp-auto #side:not(.mp-ab) a[data-act=nav]{margin-left:0!important;margin-right:0!important}
html.mp-auto #side:not(.mp-ab) .bp-user,html.mp-auto #side:not(.mp-ab) .mp-pin{justify-content:center;padding-left:0;padding-right:0}
}
@media (prefers-reduced-motion:reduce){html.mp-auto #side{transition:none}}
@media print{html.mp-auto #side{display:none!important}}`;document.head.appendChild(css);
const PIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',IF=PIN+'<path d="M12 17v5M9 3h6l-1 7 4 4H6l4-4z"/></svg>',IP=PIN+'<path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/></svg>';
let tO=0,tC=0;const S0=()=>document.getElementById('side');
const abrir=v=>{const s=S0();if(s)s.classList.toggle('mp-ab',!!v);};
function pinta(){const s=S0();if(!s||!user)return;const f=fijo();H.classList.toggle('mp-auto',!f);if(f)abrir(false);
 s.querySelectorAll('a[data-act=nav]').forEach(a=>{const t=(a.querySelector('.sp')||a.querySelector('span:not(.ux-bdw):not(.qs-e)')||{}).textContent;if(t){a.title=f?'':t.trim();if(!a.getAttribute('aria-label'))a.setAttribute('aria-label',t.trim());}});
 let b=s.querySelector('.mp-pin');const pie=s.querySelector('.bp-foot')||s;if(!b){b=document.createElement('button');b.type='button';b.className='mp-pin';b.dataset.act='menuFijar';pie.insertBefore(b,pie===s?null:pie.firstChild);}
 b.innerHTML=(f?IP:IF)+'<span>'+(f?'Plegar solo':'Dejar fijo')+'</span>';b.title=f?'El menú se pliega solo':'Dejar el menú siempre abierto';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',f);}
A.menuFijar=()=>{const f=!fijo();try{localStorage.setItem(K(),f?'fijo':'auto');}catch(e){}pinta();toast(f?'Menú fijo.':'El menú ahora se pliega solo.');};
const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{pinta();}catch(e){}return r;};
function arma(){const s=S0();if(!s||s.dataset.mp)return;s.dataset.mp='1';
 s.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;clearTimeout(tC);tO=setTimeout(()=>abrir(true),120);});
 s.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;clearTimeout(tO);tC=setTimeout(()=>abrir(false),220);});
 s.addEventListener('focusin',e=>{try{if(e.target.matches(':focus-visible'))abrir(true);}catch(x){}});s.addEventListener('focusout',e=>{if(!s.contains(e.relatedTarget)&&!s.matches(':hover'))abrir(false);});
 /* pantalla táctil: el primer toque en la franja la abre y recién el segundo elige */
 s.addEventListener('click',e=>{if(e.pointerType!=='touch'||!H.classList.contains('mp-auto')||window.innerWidth<=900||s.classList.contains('mp-ab'))return;e.preventDefault();e.stopPropagation();abrir(true);},true);
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!s.contains(e.target))abrir(false);},true);
 s.addEventListener('keydown',e=>{if(e.key==='Escape')abrir(false);});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arma);else arma();
})();
