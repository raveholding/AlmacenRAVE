/* ===== free-d · Barra lateral del punto de venta GRATIS: igual a la de Almacén RAVE (31/12/2026) =====
   Mismos temas, nombres, orden, íconos y comportamiento: cada tema cerrado con su ícono, uno abierto por vez (el de la pantalla en uso) y
   lo de adentro un escalón a la derecha, con su línea. El aspecto es el del núcleo (p5f, p63 y p107): acá no se cambia.
   Lo que viene con un plan se ve en su lugar, con candado, y abre su propuesta. */
(function(){if(typeof FREE==='undefined'||typeof uxSideHTML!=='function')return;
/* [clave, título, pantallas que la marcan] · 0 = con candado */
const T=[['Ventas y caja','💵',[['caja','Gestión de caja','💵',['caja','arqueo','cierres']],['movpagos','Movimientos y pagos','💳',['movpagos']],['presup','Presupuestos','📋',0]]],
 ['Productos y stock','📦',[['inventario','Stock e inventario','📦',['inventario','frimp']],['precios','Precios','🏷️',['precios']],['proveedores','Proveedores','🚚',0]]],
 ['Clientes y fidelidad','⭐',[['clientes','Clientes y fiado','👥',['clientes']],['fidel','Club con sellos','⭐',0]]],
 ['Informes','📊',[['frrep','Informes','📊',['frrep']]]],
 ['Web y marketing','🌐',[['menuadmin','Tienda online','🛍️',0],['estudio','Carteles y TV','🎨',0]]],
 ['Sistema','⚙️',[['frcfg','Configuración','⚙️',['frcfg','dispositivos']],['frfun','Más funciones','✨',['frfun']],['frayu','Ayuda','❓',['frayu']]]]];
const it=(k,t,e,on,bd)=>`<a data-act="nav" data-id="${k}" data-ux="${k}" class="${on?'on':''}" data-qe="1" tabindex="0" role="link"><span class="qs-e" aria-hidden="true">${e}</span><span class="sp">${t}</span><span class="ux-bdw">${bd||''}</span></a>`;
uxSideHTML=function(nav,id){uxLast=uxBadges();const B=uxLast;
 let h=`<a data-act="nav" data-id="vender" data-ux="vender" class="ux-pos-btn${id==='vender'?' on':''}" tabindex="0" role="link" aria-keyshortcuts="F1" data-qe="1"><span class="qs-e" aria-hidden="true">🛒</span><span class="sp">Vender POS</span><kbd class="ux-kbd" aria-hidden="true">F1</kbd><span class="ux-bdw"></span></a><div class="ux-sec-b ux-sec-top">${it('inicio','Resumen','📊',id==='inicio')}</div>`;
 const act=(T.find(([,,L])=>L.some(x=>x[3]&&x[3].includes(id)))||[''])[0];if(act!==uxAbreIn){uxAbreIn=act;uxAbre=null;}
 T.forEach(([s,e,L],n)=>{if(L.length===1){const x=L[0];h+=`<div class="ux-sec-b ux-sec-solo" data-s="${s}">${it(x[0],x[1],x[2],x[3].includes(id))}</div>`;return;}
  const ab=uxAbre===null?s===act:s===uxAbre;h+=`<button type="button" class="ux-sec" data-act="uxSec" data-s="${s}" aria-expanded="${ab}" aria-controls="fr-s${n}"><span class="mp-gi" aria-hidden="true">${e}</span><span class="sp">${s}</span><span class="ux-bdw ux-sb" data-ks="${L.map(x=>x[0]).join(',')}">${uxBadgeHTML(uxSecBadge(L.map(x=>x[0])))}</span><span class="ux-chev" aria-hidden="true">▾</span></button><div class="ux-sec-b" id="fr-s${n}" ${ab?'':'hidden'}>`
  +L.map(([k,t,i,on])=>on?it(k,t,i,on.includes(id),uxBadgeHTML(B[k])):`<a data-act="frCand" data-k="${k}" class="fr-lk" data-qe="1" tabindex="0" role="button" aria-label="${t}: viene con el Sistema VB"><span class="qs-e" aria-hidden="true">${i}</span><span class="sp">${t}</span><span class="fr-ck" aria-hidden="true">🔒</span></a>`).join('')+'</div>';});return h;};
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#side .fr-lk')){e.preventDefault();e.target.click();}});
const LOGO='<svg class="fr-lg" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="24" fill="#000"/><g transform="translate(16.4 23) scale(.62)"><path d="M8 20 L38 80 L68 20" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="#FF7A1A" stroke-width="8" stroke-linecap="round"><path d="M82 18a22 22 0 0 1 0 26"/><path d="M97 7a40 40 0 0 1 0 48"/></g></g></svg>';
function pinta(){const s=$('#side');if(!s||!user)return;const b=s.querySelector('.brand');if(b&&!b.dataset.fr){b.dataset.fr=1;b.innerHTML=LOGO+'<span><b>VB Punto de Venta</b><small>Edición gratuita</small></span>';}
 const f=s.querySelector('.bp-foot');if(!f)return;const a=f.querySelector('.bp-acts');if(a&&!f.querySelector('.fr-mas')){const m=document.createElement('button');m.type='button';m.className='fr-mas';m.dataset.act='nav';m.dataset.id='frfun';m.textContent='🚀 Mejorar sistema';a.appendChild(m);}
 const n=f.querySelector('.bp-nm span');if(n&&!n.dataset.fr){n.dataset.fr=1;n.textContent='Dueño · Caja '+(S.tenant.caja||1);}}
{const o=showPanel;showPanel=function(){const r=o.apply(this,arguments);try{pinta();}catch(e){console.warn('barra',e);}return r;};}
new MutationObserver(()=>{try{pinta();}catch(e){}}).observe($('#side'),{childList:true,subtree:true});
const st=document.createElement('style');st.textContent=`
#side .brand{display:flex;align-items:center;gap:.65rem}#side .fr-lg{width:40px;height:40px;flex:none}#side .brand span{display:block;min-width:0;line-height:1.25}#side .brand b,#side .brand small{display:block;white-space:nowrap}#side .brand span b{color:#fff;font-size:1rem}#side .brand small{color:#a79c89;font:500 .78rem/1.3 Poppins,system-ui,sans-serif;letter-spacing:0}html.mp-auto #side:not(.mp-ab) .brand .fr-lg+span{display:none!important}
#side .fr-lk{cursor:pointer;opacity:.72}#side .fr-lk:hover{opacity:1}#side .fr-lk .sp{flex:1;min-width:0}#side .fr-ck{margin-left:auto;flex:none}#side .fr-ck img.fe{width:15px;height:15px}html.mp-auto #side:not(.mp-ab) .fr-lk{display:none!important}
/* «Vender» siempre con el destello dorado de Almacén RAVE (pedido del dueño, 31/12) */
#side a.ux-pos-btn{outline:3px solid #f3d79c;outline-offset:1px;margin:.4rem 0 .8rem;box-shadow:0 0 18px rgba(243,215,156,.35),0 4px 14px rgba(201,150,62,.25)}
#side .bp-av{background:#FF841A!important;color:#1b1100!important}#side .bp-acts{align-items:center}#side .fr-mas{flex:1;min-width:0;min-height:44px;padding:0 .5rem;border-radius:12px;border:1px solid #c9873f;background:rgba(255,132,26,.08);color:#ffd9b0;font:600 .85rem Poppins,system-ui,sans-serif;cursor:pointer;white-space:nowrap}#side .fr-mas:hover{background:rgba(255,132,26,.2)}#side .fr-mas:focus-visible,#side .fr-lk:focus-visible{outline:3px solid var(--gold);outline-offset:-2px}html.mp-auto #side:not(.mp-ab) .fr-mas{display:none}
#side .ux-bdw:empty{display:none}#side{display:flex;flex-direction:column}#side>*{flex:none}#side .bp-foot{margin-top:auto!important}#side .ux-sec>.sp,#side .ux-sec-b a>.sp{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#side .ux-sec-b a.fr-lk{padding-left:.5rem!important;padding-right:.45rem}#side .fr-lk .qs-e{display:inline-grid;place-items:center;flex:none;width:1.7rem;font-size:1.15rem;line-height:1}#side .ux-sec-b:not(.ux-sec-solo):not(.ux-sec-top) a{padding-right:.35rem}`;document.head.appendChild(st);
})();
