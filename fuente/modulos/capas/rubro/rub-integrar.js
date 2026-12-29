/* ===== rub · Capa RUBRO · piezas comunes de integración para las capas nuevas (V27.83: estacionamiento, camping, corralón) =====
   Se apila ANTES de la capa del rubro: DEMO_CAPA=rubro,<capa>. No hace nada por sí sola: la capa del rubro llama a
   · VBR.integrar({sec,pantallas,extra,emo,desc,qs,home,login,acento,rubros,rubroKey,rubroTitulo,rubroPregunta})
     → pantallas en el molde y en su sección de la barra, ingreso con un toque, selector de rubro al abrir (opcional),
       tarjeta «Rubro de la demo» en Configuración y acento propio (sin el naranja #FF841A del núcleo, como servicios/salud);
   · VBR.web({titulo,kick,h1,bajada,ctas,nav,secciones,acento}) → documento de la web pública (por buildPubDoc), con el logo
     que se toca dos veces para entrar (lo engancha el núcleo) y «Acceso del equipo».
   Mismo criterio que srv-z-demo.js (V27.82), escrito una vez para las tres capas. */
(function(){
const VBR=window.VBR={};
const esc0=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
VBR.esc=esc0;
VBR.integrar=function(o){
 const SEC=o.sec,MIAS=o.pantallas||[];
 window.VB_CAPA_PANTALLAS=(window.VB_CAPA_PANTALLAS||[]).concat(MIAS.concat(o.extra||[]));
 function secciones(){try{if(typeof UX_SEC_ORDER==='object'&&!UX_SEC_ORDER.includes(SEC))UX_SEC_ORDER.splice(1,0,SEC);if(typeof QS_SEC==='object'&&!QS_SEC.includes(SEC))QS_SEC.splice(1,0,SEC);
  MIAS.forEach(k=>{if(typeof UX_SEC_OF==='object')UX_SEC_OF[k]=SEC;if(typeof QS_OF==='object')QS_OF[k]=(o.qs&&o.qs[k])||SEC;});
  if(typeof NAV==='object'){MIAS.concat(o.nav||[]).forEach(k=>{if(SCREENS[k]&&!NAV.some(x=>x[0]===k))NAV.push([k,SEC]);});NAV.forEach(x=>{if(MIAS.includes(x[0])||(o.nav||[]).includes(x[0]))x[1]=SEC;});}
  if(typeof QS_EMO==='object'&&o.emo)Object.assign(QS_EMO,o.emo);if(typeof UX_DESC==='object'&&o.desc)Object.assign(UX_DESC,o.desc);
  if(typeof UX_COMPACT_OK==='object')(o.compact||MIAS.slice(0,2)).forEach(k=>{if(!UX_COMPACT_OK.includes(k))UX_COMPACT_OK.push(k);});
  if(o.secciones)o.secciones();}catch(e){}}
 secciones();setTimeout(secciones,0);VBR.secciones=secciones;
 if(o.home){try{const _hs=homeScreen;homeScreen=function(){try{const h=o.home(user);if(h&&SCREENS[h])return h;}catch(e){}return _hs.apply(this,arguments);};}catch(e){}}
 /* ---------- ingreso con un toque ---------- */
 if(o.login&&typeof showLogin==='function'){const sl=showLogin;showLogin=function(){const r=sl.apply(this,arguments);try{const L=document.getElementById('login'),qs=L&&L.querySelector('.lg-qs');if(!qs)return r;
  o.login.forEach(([id,sub])=>{const u=(S.users||[]).find(x=>x.id===id||x.role===id);if(!u||qs.querySelector('[data-lgu="'+u.id+'"]'))return;
   const b=document.createElement('button');b.type='button';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';b.innerHTML='<span>'+esc0(u.name)+'</span><small>'+esc0(sub)+'</small>';
   b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();});qs.appendChild(b);});}catch(e){}return r;};}
 /* ---------- selector de rubro al abrir (opcional) ---------- */
 if(o.rubros&&o.rubros.length){const IT=o.rubros;const Bd=window.RAVE_BUILD||{};const K=(Bd.db||location.pathname)+'|vb2.'+o.rubroKey;
  const get=()=>{try{return localStorage.getItem(K)||'';}catch(e){return '';}},put=v=>{try{localStorage.setItem(K,v);}catch(e){}};
  const listo=()=>typeof S!=='undefined'&&S&&S.cfg&&(!o.listo||o.listo());
  const cur=()=>(typeof S==='object'&&S&&S.cfg&&S.cfg[o.rubroKey])||IT[0][0];VBR.rubro=cur;
  function aplicar(v){put(v);const run=()=>{S.cfg[o.rubroKey]=v;const it=IT.find(x=>x[0]===v);audit('RUBRO_DEMO',it?it[2]:v);save();secciones();if(o.alCambiar)try{o.alCambiar(v);}catch(e){}try{if(typeof pubReload==='function')pubReload();}catch(e){}try{rerender();}catch(e){}};
   if(listo())run();else{let n=0;const t=setInterval(()=>{if(listo()||++n>60){clearInterval(t);if(listo())run();}},250);}}
  {let n=0;const t=setInterval(()=>{if(++n>80)return clearInterval(t);if(!listo())return;clearInterval(t);const v=get();if(v&&IT.some(x=>x[0]===v)&&S.cfg[o.rubroKey]!==v)aplicar(v);},300);}
  function cerrar(){const x=document.getElementById('vbr-ov');if(x)x.remove();document.documentElement.classList.remove('vbr-open');}
  function abrir(puede){if(document.getElementById('vbr-ov'))return;const c=get();
   const ov=document.createElement('div');ov.id='vbr-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','vbr-t');
   ov.innerHTML=`<div class="vbr-box"><p class="vbr-k">Demo de Vincular Business · ${esc0(o.rubroTitulo)}</p><h2 id="vbr-t">${esc0(o.rubroPregunta)}</h2><p class="vbr-s">Elegí tu rubro y la demo se arma con su web y sus pantallas. Lo podés cambiar cuando quieras.</p>
    <div class="vbr-grid">${IT.map(([k,ic,t,d])=>`<button type="button" class="vbr-it${k===c?' on':''}" data-k="${k}"><span class="vbr-ic" aria-hidden="true">${ic}</span><b>${esc0(t)}</b><span>${esc0(d)}</span>${k===c?'<em>actual</em>':''}</button>`).join('')}</div>
    ${puede?'<div class="vbr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':''}</div>`;
   ov.addEventListener('click',e=>{const b=e.target.closest('.vbr-it');if(b){const it=IT.find(x=>x[0]===b.dataset.k);aplicar(b.dataset.k);cerrar();if(typeof toast==='function')toast('Listo: demo de '+it[2].toLowerCase());return;}if(e.target.closest('[data-x]'))cerrar();});
   ov.addEventListener('keydown',e=>{if(e.key==='Escape'&&puede)cerrar();});
   document.body.appendChild(ov);document.documentElement.classList.add('vbr-open');setTimeout(()=>{const f=ov.querySelector('.vbr-it.on')||ov.querySelector('.vbr-it');if(f)f.focus();},50);}
  window.vbRubroElegir=()=>abrir(true);if(typeof A==='object')A.vbRubro=()=>abrir(true);
  setInterval(()=>{const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbr-btn';b.textContent='🔁 Cambiar rubro';b.onclick=()=>abrir(true);box.appendChild(b);}},1200);
  const primera=()=>{if(/^#panel/.test(location.hash||''))return;if(!get()&&!document.getElementById('vbr-ov'))abrir(false);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(primera,300));else setTimeout(primera,300);
  {let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config){hecho=true;const rc=SCREENS.config.render;SCREENS.config.render=function(){const h=rc.apply(this,arguments);if(typeof h!=='string')return h;
    const it=IT.find(x=>x[0]===cur())||IT[0];return h+`<div class="card" id="vbr-card"><h3>Rubro de la demo</h3><p class="sm mut">La demo está armada como <b>${esc0(it[2])}</b>: la web y el menú muestran lo de ese rubro. La caja y las ventas no se tocan.</p><button class="btn gold" data-act="vbRubro">Cambiar rubro</button></div>`;};}return r;};}}
 /* ---------- estilos del selector y del celular ---------- */
 const CSS=`#vbr-ov{position:fixed;inset:0;z-index:200;background:rgba(5,5,7,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbr-box{width:min(920px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:28px;padding:2rem 2rem 1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbr-k{margin:0 0 .4rem;color:var(--vbr-acc);font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase;filter:brightness(1.6)}
#vbr-t{margin:0;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;font-family:inherit;color:#fff}.vbr-s{color:#A1A1AA;margin:.4rem 0 1.3rem}
.vbr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.7rem}
.vbr-it{position:relative;font:inherit;text-align:left;display:grid;gap:.25rem;padding:1.1rem 1.15rem;border-radius:18px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer;transition:border-color .15s,transform .15s}
.vbr-it:hover,.vbr-it:focus-visible{border-color:var(--vbr-acc);transform:translateY(-1px);outline:none}.vbr-it.on{border-color:var(--vbr-acc)}
.vbr-it b{font-size:1.08rem}.vbr-it span{color:#A1A1AA;font-size:.88rem;line-height:1.4}.vbr-it .vbr-ic{font-size:1.9rem;color:inherit;line-height:1;margin-bottom:.2rem}
.vbr-it em{position:absolute;top:.8rem;right:.9rem;font-style:normal;font-size:.72rem;font-weight:700;color:#fff;background:var(--vbr-acc);border-radius:999px;padding:.15rem .55rem}
.vbr-pie{display:flex;justify-content:flex-end;margin-top:1.1rem}html.vbr-open #vbg-ov{display:none!important}
.vbr-map{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:.45rem}.vbr-tile{font:inherit;text-align:left;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;padding:.5rem .55rem;cursor:pointer;min-height:68px;display:flex;flex-direction:column;gap:.1rem;min-width:0}
.vbr-tile b{font-size:.95rem}.vbr-tile small{font-size:.74rem;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vbr-tile.libre{border-left:5px solid #16a34a}.vbr-tile.ocu{border-left:5px solid var(--vbr-acc);background:color-mix(in srgb,var(--vbr-acc) 8%,var(--card))}
.vbr-tile.res{border-left:5px solid #d97706}.vbr-tile.man{border-left:5px solid #94a3b8;opacity:.75}.vbr-tile.cta{border-left:5px solid #7c3aed;background:color-mix(in srgb,#7c3aed 8%,var(--card))}.vbr-tile.mens{border-left:5px solid #0891b2}
.vbr-ley{display:flex;gap:.8rem;flex-wrap:wrap;font-size:.8rem;color:var(--mut);margin:.3rem 0 .6rem}.vbr-ley i{display:inline-block;width:.7rem;height:.7rem;border-radius:3px;margin-right:.3rem;vertical-align:middle}
.vbr-zona{margin:.8rem 0 .3rem;font-size:.95rem}.vbr-bar{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;padding:.55rem .8rem;border-radius:12px;margin-bottom:.6rem;background:color-mix(in srgb,var(--vbr-acc) 12%,transparent);border:1px solid color-mix(in srgb,var(--vbr-acc) 40%,transparent)}
.vbr-tot{font-size:1.3rem;font-weight:800;white-space:nowrap}.vbr-det td{padding:.3rem .4rem}
@media (max-width:600px){.vbr-box{padding:1.3rem 1.1rem;border-radius:22px}#vbr-t{font-size:1.45rem}.vbr-grid{grid-template-columns:1fr}.vbr-it{grid-template-columns:auto 1fr;column-gap:.8rem;padding:.9rem 1rem}.vbr-it .vbr-ic{grid-row:span 2;align-self:center;margin:0}
 .vbr-map{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}#view .grid.g4,#view .grid.g3{grid-template-columns:repeat(2,minmax(0,1fr))!important}}`;
 if(!document.getElementById('vbr-css')){const st=document.createElement('style');st.id='vbr-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);}
 /* ---------- acento del rubro: var(--vbr-acc) en lugar de los naranjas del núcleo ---------- */
 const ACC=o.acento||'#0e7490';document.documentElement.style.setProperty('--vbr-acc',ACC);
 const GV=[/#ff841a/gi,/#ff8a1f/gi,/#e86f05/gi,/#e36a00/gi,/#ea580c/gi,/#f27a12/gi,/#ff9a4[25]/gi,/#ff9f4d/gi,/#ff7a1a/gi,/#ff9433/gi,/#b8430a/gi,/rgba?\(\s*255\s*,\s*132\s*,\s*26\s*(,\s*[\d.]+\s*)?\)/gi];
 const tinte=(t,v)=>{let x=String(t||'');GV.forEach(p=>{x=x.replace(p,v);});return x;};
 const ACSS=`html,html[data-theme],html.vbf,html.vbf[data-theme]{--gold:var(--vbr-acc)!important;--gold2:var(--vbr-acc)!important;--gold-ink:var(--vbr-acc)!important;--lg-ac:var(--vbr-acc)!important;--lg-ac2:var(--vbr-acc)!important}
.btn.gold,.fk.gold,.fk.gold small,html[data-theme=dark] .btn.gold,html[data-theme=dark] .fk.gold,html[data-theme=dark] .fk.gold small,#side a.on,#side a.on *,.ux-pos-btn,.ux-pos-btn *,.vb2-rib .vb2-go{color:#fff!important}
html[data-theme=dark]{--gold-ink:color-mix(in srgb,var(--vbr-acc) 60%,#fff)!important}`;
 function hojas(doc){try{doc.querySelectorAll('style').forEach(s=>{if(s.id==='vbr-acento')return;const t=s.textContent;if(!t||s.__va===t)return;const n=tinte(t,'var(--vbr-acc)');if(n!==t)s.textContent=n;s.__va=s.textContent;});
  let g=doc.getElementById('vbr-acento');if(!g){g=doc.createElement('style');g.id='vbr-acento';g.textContent=ACSS;(doc.head||doc.documentElement).appendChild(g);}else if(g.nextElementSibling)(doc.head||doc.documentElement).appendChild(g);
  if(doc.documentElement.style.getPropertyValue('--vbr-acc')!==ACC)doc.documentElement.style.setProperty('--vbr-acc',ACC);}catch(e){}}
 function enLinea(doc){try{doc.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{const s=e.getAttribute('style');if(s&&e!==doc.documentElement){const n=tinte(s,'var(--vbr-acc)');if(n!==s)e.setAttribute('style',n);}
  ['fill','stroke','stop-color'].forEach(k=>{const v=e.getAttribute(k);if(v){const n=tinte(v,ACC);if(n!==v)e.setAttribute(k,n);}});});}catch(e){}}
 let tT=0;const pasar=()=>{hojas(document);clearTimeout(tT);tT=setTimeout(()=>{hojas(document);enLinea(document);const f=document.getElementById('pubframe');try{if(f&&f.contentDocument){hojas(f.contentDocument);enLinea(f.contentDocument);}}catch(e){}},60);};
 hojas(document);
 const mo=new MutationObserver(pasar);const arr=()=>{mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme','class']});pasar();};
 if(document.body)arr();else document.addEventListener('DOMContentLoaded',arr);
 setInterval(()=>{const f=document.getElementById('pubframe');try{const d=f&&f.contentDocument;if(d&&d.body&&!d.__vaMo){d.__vaMo=new MutationObserver(pasar);d.__vaMo.observe(d.documentElement,{childList:true,subtree:true});pasar();}}catch(e){}},700);
};
/* ---------- web pública genérica (documento para buildPubDoc) ---------- */
VBR.webCSS=acc=>`:root{--acc:${acc};--fg:#0f172a;--mut:#64748b;--line:#e2e8f0;--bg:#f8fafc;--card:#fff}
*{box-sizing:border-box}body{margin:0;font:400 16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--fg);background:var(--bg)}
.wrap{max-width:1100px;margin:0 auto;padding:0 18px}a{color:var(--acc)}
header.top{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
header.top .wrap{display:flex;align-items:center;gap:14px;min-height:64px}header.top img{height:42px;width:auto;border-radius:10px;cursor:pointer}header.top b{font-size:17px}
nav.nav{display:flex;gap:4px;margin-left:auto;flex-wrap:wrap}nav.nav a{padding:8px 10px;border-radius:10px;text-decoration:none;color:var(--fg);font-weight:600;font-size:14px}nav.nav a:hover{background:#f1f5f9}
.hero{background:linear-gradient(120deg,#0b1220 0%,#111827 55%,var(--acc) 150%);color:#fff;padding:56px 0 48px}.hero .wrap{display:grid;grid-template-columns:1.3fr .7fr;gap:28px;align-items:center}
.kick{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#e2e8f0;background:rgba(255,255,255,.08);padding:6px 10px;border-radius:99px}
.hero h1{font-size:clamp(30px,5vw,50px);line-height:1.05;margin:14px 0 12px;letter-spacing:-.02em}.hero h1 em{font-style:normal;color:color-mix(in srgb,var(--acc) 55%,#fff)}.hero p{color:#cbd5e1;max-width:560px}
.hero .logo img{width:min(260px,60vw);border-radius:26px;box-shadow:0 30px 70px rgba(0,0,0,.5)}.ctas{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--fg);font:700 15px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none}
.btn.acc{background:var(--acc);border-color:var(--acc);color:#fff}.btn.ghost{background:transparent;color:inherit;border-color:rgba(255,255,255,.35)}.btn.sm{min-height:38px;padding:0 12px;font-size:14px}
section{padding:44px 0}section h2{font-size:28px;margin:0 0 6px;letter-spacing:-.01em}.lead{color:var(--mut);margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px}
.card b{display:block;font-size:16px}.card small{color:var(--mut)}.price{font-weight:800;color:var(--acc);font-size:18px;margin-top:6px}
label{display:block;font-size:13px;font-weight:600;color:var(--mut);margin:8px 0 4px}input,select,textarea{width:100%;min-height:46px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font:inherit;background:#fff;color:var(--fg)}textarea{padding:10px 12px;min-height:80px}
.msg{padding:10px 12px;border-radius:12px;margin:10px 0}.msg.ok{background:#dcfce7;color:#14532d}.msg.err{background:#fee2e2;color:#7f1d1d}
table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid var(--line);text-align:left}td.r,th.r{text-align:right}
footer{background:#0f172a;color:#cbd5e1;padding:30px 0 60px;font-size:14px}footer b{color:#fff}
@media (max-width:760px){.hero .wrap{grid-template-columns:1fr;text-align:center}.hero .logo{order:-1}.hero p{margin:0 auto}.ctas{justify-content:center}nav.nav{display:none}}`;
VBR.web=function(o,inj){const logo=typeof LOGO_MENU!=='undefined'?LOGO_MENU:'';const tn=(typeof S==='object'&&S&&S.tenant)||{};const wa=String(tn.wa||'').replace(/\D/g,'');
 return `<!doctype html><html lang="es" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc0(tn.name||o.titulo)} · ${esc0(o.titulo)}</title><style>${VBR.webCSS(o.acento)}${o.css||''}</style></head><body>${inj||''}
<header class="top"><div class="wrap"><img src="${logo}" alt="${esc0(tn.name||'')}" class="logo" title="Doble clic: acceso del equipo"><b>${esc0(tn.name||'')}</b><nav class="nav" aria-label="Secciones">${(o.nav||[]).map(([h,t])=>`<a href="#${h}">${esc0(t)}</a>`).join('')}<a href="#" data-a="panel">Acceso del equipo</a></nav></div></header>
<div class="hero"><div class="wrap"><div><span class="kick">${esc0(o.kick||'')}</span><h1>${o.h1}</h1><p>${o.bajada||''}</p><div class="ctas">${o.ctas||''}${wa?`<a class="btn ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></div><div class="logo"><img src="${logo}" alt=""></div></div></div>
<main>${o.secciones||''}</main>
<footer><div class="wrap"><p><b>${esc0(tn.name||'')}</b> · ${esc0(tn.address||'')}</p><p>Demo de evaluación: precios, clientes y movimientos son de ejemplo.</p><p>Desarrollado por <b>VINCULAR BUSINESS</b> · Celular (387) 4484132 · vincularbusiness@gmail.com</p><p><a href="#" data-a="panel" style="color:#cbd5e1">Acceso del equipo</a></p></div></footer>
<script>(function(){'use strict';var R=null;try{R=window.parent.RAVE_API;}catch(e){}document.addEventListener('click',function(e){var el=e.target.closest('[data-a="panel"]');if(!el)return;e.preventDefault();try{if(R&&R.openPanel)R.openPanel();}catch(x){}});})();<\/script>
${o.script||''}</body></html>`;};
VBR.pubHook=function(gen){if(typeof buildPubDoc!=='function')return;const _bp=buildPubDoc;buildPubDoc=function(){const h=_bp.apply(this,arguments);if(/^#(mitarjeta|tarjeta|sello=)/.test(location.hash||''))return h;
 const k=/<script>window\.__QS=[\s\S]*?<\/script><link rel="canonical" href="[^"]*">/.exec(h);try{return gen(k?k[0]:'');}catch(e){console.warn('web del rubro',e);return h;}};};
/* utilidades comunes */
VBR.dmy=s=>String(s||'').slice(0,10).split('-').reverse().join('/');
VBR.hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
VBR.imprimir=function(titulo,html){const w=window.open('','_blank','width=420,height=640');if(!w){toast('El navegador bloqueó la ventana de impresión.',1);return;}
 w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc0(titulo)}</title><style>body{font:14px/1.4 Arial,sans-serif;margin:16px;color:#000}h1{font-size:18px;margin:0 0 6px}table{width:100%;border-collapse:collapse}td,th{padding:4px 2px;border-bottom:1px dashed #999;text-align:left}td.r{text-align:right}.big{font-size:22px;font-weight:700}.mut{color:#555;font-size:12px}</style></head><body>${typeof LOGO_TICKET!=='undefined'?`<img src="${LOGO_TICKET}" alt="" style="max-width:160px;display:block;margin:0 auto 8px">`:''}${html}<p class="mut">Demo de Vincular Business · comprobante de ejemplo, no válido como factura.</p><script>setTimeout(function(){window.print()},300)<\/script></body></html>`);w.document.close();};
/* manda líneas a Vender con precio fijado (servicios sin stock) y engancha el cierre de la venta */
VBR.aVender=function(lines,src,custId){if(typeof pos!=='object')return false;if(pos.lines.length&&!(pos.vbrSrc&&pos.vbrSrc.id===src.id)){toast('Hay una venta en curso en Vender: terminala o borrala primero.',1);return false;}
 pos.lines=lines.map(l=>{const p=prod(l.pid);return{pid:p.id,name:l.name||pfull(p),rubro:p.rubro,qty:l.qty,price:l.price,cost:p.cost||0,unit:p.unit==='l'?'l':'u',list:l.price,...(l.part?{part:1}:{})};});pos.sel=pos.lines.length-1;if(custId)pos.cust=custId;pos.vbrSrc=src;
 $$('#modal-root .ov').forEach(x=>x.remove());go('vender');setTimeout(()=>{try{if(typeof posCart==='function')posCart();}catch(e){}},200);return true;};
const CIERRES={};VBR.alCobrar=(tipo,fn)=>{CIERRES[tipo]=fn;};
if(typeof commitSale==='function'){const _cs=commitSale;commitSale=function(method,arca,channel,lines,opts){const src=typeof pos==='object'&&pos.vbrSrc&&lines===pos.lines?pos.vbrSrc:null;
 const keep=[];try{S.products.forEach(p=>{if(p.vbrSvc){keep.push([p,p.stock]);p.stock=1e9;}});}catch(e){} /* los servicios no tienen stock */
 let r;try{r=_cs.apply(this,arguments);}finally{keep.forEach(([p,s])=>{p.stock=s;});}try{keep.forEach(([p,s])=>{p.stock=s;});if(r&&r.sale&&src){r.sale.vbr={tipo:src.tipo,id:src.id};if(CIERRES[src.tipo])CIERRES[src.tipo](src,r.sale);pos.vbrSrc=null;}if(keep.length||src)save();}catch(e){console.warn(e);}return r;};}
if(typeof SCREENS==='object'&&SCREENS.vender){const _v=SCREENS.vender.render;SCREENS.vender.render=function(){const h=_v.apply(this,arguments);if(!pos.vbrSrc)return h;
 return `<div class="vbr-bar"><span>Cobrando <b>${esc0(pos.vbrSrc.label)}</b>: al cobrar se cierra solo.</span><button class="btn sm" data-act="vbrSrcX">Soltar</button></div>`+h;};}
if(typeof A==='object')A.vbrSrcX=()=>{pos.vbrSrc=null;rerender();toast('La venta sigue en Vender, sin cerrar la operación.');};
/* los servicios que se cobran desde su pantalla (estadía, tarifa calculada…) no se ofrecen en la grilla de Vender (sí al buscarlos) */
if(typeof posGrid==='function'){const _pg=posGrid;posGrid=function(){const q=String((typeof pos==='object'&&pos.q)||'').trim();if(q||!S||!Array.isArray(S.products))return _pg.apply(this,arguments);
 const P=S.products;S.products=P.filter(p=>!p.posHide);try{return _pg.apply(this,arguments);}finally{S.products=P;}};}
/* carga directa a la cuenta corriente de un cliente (sin pasar por Vender), con la caja abierta */
VBR.aCuenta=function(lines,custId,label){const c=custById(custId);if(!c)return{err:'Elegí la cuenta.'};const L=lines.map(l=>{const p=prod(l.pid);return{pid:p.id,name:l.name||pfull(p),rubro:p.rubro,qty:l.qty,price:l.price,cost:p.cost||0,unit:'u',list:l.price};});
 const keep=S.products.filter(p=>p.vbrSvc).map(p=>[p,p.stock]);const r=commitSale('fiado','',undefined,L,{custId});keep.forEach(([p,s])=>{p.stock=s;});if(r&&r.sale&&label)r.sale.vbrLabel=label;if(!r.err)save();return r;};
})();
