/* ===== V27.74 · Demos de Vincular Business: ajustes comunes =====
   1) Acceso al sistema: doble clic en el logo de la tienda (o el botón «Acceso del equipo») abre el ingreso, y una franja chica
      arriba de la tienda lo indica (se puede cerrar). Ninguna clave: se elige el usuario (dueño, operador…) como siempre.
   2) Centro Inteligente: no va en las demos (sólo en Almacén RAVE). Sigue figurando en los planes Pro y Total.
   3) «Menú y web» reúne las dos funciones de la web: Menú público (tienda) y Legal y cumplimiento.
   4) V27.80 · Notificaciones push sólo en demos de gastronomía, heladería y cafetería; pestaña con el logo «V» de Vincular Business;
      al elegir rubro se tapa la carga hasta que aparece la tienda (sin pantallazos de otras páginas).
   Sólo para demos (no se arma en el sistema de un cliente). */
(function(){
if(window.__vb2demo)return;window.__vb2demo=1;
const B=window.RAVE_BUILD||{};const ns=(B.db||location.pathname)+'|';
const lsG=k=>{try{return localStorage.getItem(ns+k);}catch(e){return null;}},lsS=(k,v)=>{try{localStorage.setItem(ns+k,v);}catch(e){}};

/* ---------- 4) pestaña con el logo de Vincular Business ---------- */
try{const V="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#242220'/><path d='M15 16h9l8 22 8-22h9L37 48h-10z' fill='#FF841A'/></svg>");
 document.querySelectorAll('link[rel~="icon"]').forEach(l=>l.remove());const l=document.createElement('link');l.rel='icon';l.href=V;document.head.appendChild(l);}catch(e){}
/* ---------- 5) al llegar de elegir rubro: tapa hasta que se ve la tienda ---------- */
try{const pre=document.getElementById('vb2-tapa');if(pre||window.name==='vb2-tienda'||/[?&]rubro=/.test(location.search)){
 const st=document.createElement('style');st.textContent='#vb2-tapa{position:fixed;inset:0;z-index:2147483646;background:#0b0b0d;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;color:#f4f1ea;font:600 15px Poppins,system-ui,sans-serif;transition:opacity .25s}#vb2-tapa i{width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.18);border-top-color:#FF841A;animation:vb2g 0.8s linear infinite}@keyframes vb2g{to{transform:rotate(360deg)}}';
 let t=pre;if(!t){document.head.appendChild(st);t=document.createElement('div');t.id='vb2-tapa';t.innerHTML='<i></i><span>Abriendo la demo…</span>';(document.body||document.documentElement).appendChild(t);}
 const t0=Date.now();const fin=()=>{t.style.opacity='0';setTimeout(()=>{t.remove();st.remove();const s0=document.getElementById('vb2-tapa-css');s0&&s0.remove();},260);};let d0=null,n0=0;
 const chk=()=>{const f=document.getElementById('pubframe')||document.querySelector('iframe[name=pubframe]');let ok=false;
  try{const d=f&&f.contentDocument;ok=!!(d&&d.readyState==='complete'&&d.body&&d.body.children.length&&!d.getElementById('moda-pre'));
   /* la tienda tiene que quedar quieta (mismo documento dos vueltas seguidas): si el marco se rearma, se espera */
   if(ok){if(d!==d0){d0=d;n0=0;ok=false;}else if(++n0<2)ok=false;}}catch(e){ok=!!f;}
  if(document.getElementById('vbr-ov'))ok=true;   /* el selector de rubro ya está a la vista */
  if(!ok&&!f&&document.readyState==='complete'&&Date.now()-t0>1200&&!document.querySelector('iframe[srcdoc]'))ok=true;   /* demos sin marco */
  if(/^#acceso/.test(location.hash))ok=true;
  if(ok||Date.now()-t0>7000){setTimeout(fin,ok?350:0);return;}setTimeout(chk,120);};
 setTimeout(chk,300);}}catch(e){}

/* ---------- 1) acceso ---------- */
function abrirAcceso(){try{if(window.RAVE_API&&typeof window.RAVE_API.openPanel==='function')return window.RAVE_API.openPanel();}catch(e){}
 const b=[...document.querySelectorAll('a,button')].find(x=>/acceso del equipo/i.test(x.textContent||''));if(b)return b.click();location.hash='#acceso';}
window.vbAbrirAcceso=abrirAcceso;
const LOGOS='.gfx-bar b,nav > div > b:first-child,.fx-brand,#brand-title,header .logo,header img,.brand-logo,.pub-logo,.hero-logo,.ap-logo,img[class*=logo],.logo,[data-vb-logo]';
/* V27.85 · píldora: SÓLO el botón «Entrar al sistema» (con ✕ para ocultarla), con el acento de cada demo (--vb2-acc / --vb2-ink, o el naranja
   que las capas tiñen), y se corre sola si tapa un botón o una barra fija del frente (abajo al centro → izquierda → más arriba). */
const RCSS=`.vb2-rib{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147482000;display:flex;align-items:center;gap:2px;
 box-sizing:border-box;padding:4px;border-radius:999px;background:rgba(18,18,22,.9);border:1px solid rgba(255,255,255,.12);box-shadow:0 10px 28px rgba(0,0,0,.28);
 backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:700 13px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;transition:opacity .2s}
.vb2-rib.vb2-izq{left:12px;transform:none}.vb2-rib.vb2-der{left:auto;right:12px;transform:none}
.vb2-rib button{font:inherit;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}
.vb2-rib .vb2-go{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:0 15px;border:0;border-radius:999px;background:var(--vb2-acc,#ff841a);color:var(--vb2-ink,#111);letter-spacing:.01em}
.vb2-rib .vb2-go svg{width:15px;height:15px;flex:none}.vb2-rib .vb2-go:hover{filter:brightness(1.08)}.vb2-rib .vb2-go:focus-visible,.vb2-rib .vb2-x:focus-visible{outline:2px solid #fff;outline-offset:2px}
.vb2-rib .vb2-x{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#a1a1aa;font-size:14px;line-height:1;padding:0}.vb2-rib .vb2-x:hover{color:#fff;background:rgba(255,255,255,.08)}
@media print{.vb2-rib{display:none}}`;
const ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>';
/* ¿la píldora tapa algo que se toca (botón, enlace, campo) o una barra fija del frente? */
const TOCA='a,button,input,select,textarea,summary,label,[role=button],[role=tab],[onclick],[tabindex]:not([tabindex="-1"])';
function tapa(doc,r){let n=0;try{const R=r.getBoundingClientRect();if(!R.width)return false;const fr=doc.defaultView.frameElement;const F=fr?fr.getBoundingClientRect():{left:0,top:0};
 const pts=[[R.left+6,R.top+R.height/2],[R.right-6,R.top+R.height/2],[R.left+R.width/2,R.top+3],[R.left+R.width/2,R.bottom-3],[R.left+R.width*.25,R.top+R.height/2],[R.left+R.width*.75,R.top+R.height/2]];
 const fija=e=>{for(let x=e,n=0;x&&x.nodeType===1&&n<12;x=x.parentElement,n++){const p=doc.defaultView.getComputedStyle(x).position;if(p==='fixed'||p==='sticky')return true;}return false;};
 for(const[x,y]of pts){const L=doc.elementsFromPoint(x,y).filter(e=>!r.contains(e));const e=L[0];
  if(e&&e!==doc.body&&e!==doc.documentElement&&(e.closest(TOCA)||fija(e)))n++;
  if(fr){const P=document.elementsFromPoint(x+F.left,y+F.top);for(const q of P){if(q===fr||q.contains(fr))break;if(q.closest('#vbg-ov,#vbr-ov,#vb2-tapa'))continue;if(q.closest(TOCA)){n++;break;}}}}
 }catch(e){}return n;}
const POS=[['',16],['vb2-izq',16],['vb2-der',16],['',74],['vb2-izq',74],['',132],['vb2-izq',132]];
const pon=(r,c,b)=>{r.classList.remove('vb2-izq','vb2-der');if(c)r.classList.add(c);r.style.bottom='calc('+b+'px + env(safe-area-inset-bottom,0px))';};
function ubicar(doc,r){if(!r||!r.isConnected)return;let best=null;for(const[c,b]of POS){pon(r,c,b);const n=tapa(doc,r);if(!n)return;if(!best||n<best[2])best=[c,b,n];}if(best)pon(r,best[0],best[1]);}
function ribbon(doc){if(!doc||!doc.body||doc.querySelector('.vb2-rib')||lsG('vb2.rib')==='0')return;
 if(!doc.getElementById('vb2-rcss')){const st=doc.createElement('style');st.id='vb2-rcss';st.textContent=RCSS;(doc.head||doc.body).appendChild(st);}
 const r=doc.createElement('div');r.className='vb2-rib';r.setAttribute('role','region');r.setAttribute('aria-label','Demo: acceso al sistema');
 r.innerHTML='<button type="button" class="vb2-go" title="También: doble clic en el logo">'+ICO+'<span>Entrar al sistema</span></button><button type="button" class="vb2-x" aria-label="Ocultar el botón Entrar al sistema" title="Ocultar">✕</button>';
 r.querySelector('.vb2-go').onclick=abrirAcceso;r.querySelector('.vb2-x').onclick=()=>{lsS('vb2.rib','0');r.remove();};
 doc.body.appendChild(r);const w=doc.defaultView;let t=0;const re=()=>{clearTimeout(t);t=setTimeout(()=>ubicar(doc,r),180);};
 try{w.addEventListener('scroll',re,{passive:true});w.addEventListener('resize',re);addEventListener('resize',re);}catch(e){}
 setTimeout(()=>ubicar(doc,r),60);setTimeout(()=>ubicar(doc,r),900);
 /* se revisa cada tanto (aparecen botones flotantes, se cierra la guía, cambia la página) */
 const iv=setInterval(()=>{if(!r.isConnected)return clearInterval(iv);if(!doc.hidden)ubicar(doc,r);},2500);}
function enganchar(doc){if(!doc||!doc.body||doc.__vb2)return;doc.__vb2=1;
 doc.addEventListener('dblclick',e=>{const t=e.target&&e.target.closest&&e.target.closest(LOGOS);if(t){e.preventDefault();abrirAcceso();}},true);
 const L=doc.querySelector(LOGOS);if(L&&!L.title)L.title='Doble clic: acceso del equipo';}
/* V27.86 · menú público a ancho completo (estética de Vincular Business): en escritorio los contenedores de cada frente pasan de
   ~1080–1220 px (y la carta de gastronomía de 560 px) a hasta 1520 px, con más columnas en las grillas. En celular no cambia nada. */
const ANCHO=`@media (min-width:1100px){
html body .sheet,html body .fx-in,html body .fx-fcols,html body .wrap,html body .vbleg-in,html body p.vbleg-mini,html body p.fx-vb{max-width:min(1520px,calc(100% - 48px))!important}
html body #root.cx{max-width:min(1480px,calc(100% - 48px))!important}
#root.cx>main.body{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:12px;align-items:start}
#root.cx>main.body>*:not(.item){grid-column:1/-1}#root.cx>main.body>.item{margin:0!important;height:100%}
}`;
function ancho(d){try{if(!d||!d.head||d.getElementById('vb2-ancho'))return;const st=d.createElement('style');st.id='vb2-ancho';st.textContent=ANCHO;d.head.appendChild(st);}catch(e){}}
function frames(){const f=document.getElementById('pubframe')||document.querySelector('iframe[name=pubframe]');
 if(f){const r0=document.querySelector('body>.vb2-rib');r0&&r0.remove();try{const d=f.contentDocument;if(d&&d.body&&d.body.children.length){enganchar(d);ribbon(d);ancho(d);}}catch(e){}return;}
 if(document.readyState!=='complete'||document.querySelector('iframe[srcdoc]'))return;
 /* demos sin marco: la tienda está en el mismo documento mientras no se ve el panel */
 const panel=document.getElementById('panel');const acc=[...document.querySelectorAll('a,button')].some(x=>x.offsetParent&&/acceso del equipo/i.test(x.textContent||''));
 const pub=acc&&(!panel||panel.hidden||getComputedStyle(panel).display==='none');   /* sólo si se ve la web (tiene «Acceso del equipo» a la vista) */
 enganchar(document);if(pub&&!/acceso|panel/.test(location.hash))ribbon(document);else{const r=document.querySelector('body>.vb2-rib');r&&r.remove();}}
setInterval(frames,1000);addEventListener('hashchange',()=>setTimeout(frames,50));

/* después de elegir el rubro la demo vuelve a la tienda (antes abría el ingreso) */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#vbr-ov .vbr-it')){try{window.name='vb2-tienda';}catch(x){}
 /* V29.28: las que no recargan (medicina, salud, taller, servicio técnico) también vuelven a su web */setTimeout(()=>{if(/^#acceso/.test(location.hash)&&!document.getElementById('vbr-ov'))try{window.name='';history.replaceState(null,'',location.pathname+location.search);dispatchEvent(new HashChangeEvent('hashchange'));}catch(x){}},60);}},true);
const volvio=(()=>{try{const v=window.name==='vb2-tienda';if(v)window.name='';return v;}catch(e){return false;}})();
if((volvio||/[?&]rubro=/.test(location.search))&&/^#acceso/.test(location.hash)){try{history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>{try{dispatchEvent(new HashChangeEvent('hashchange'));}catch(e){}},0);}catch(e){}}
/* ---------- 2) sin Centro Inteligente ---------- */
/* scrOk es const: se fija el «show» de cada pantalla y se bloquea para que otra capa no lo vuelva a cambiar */
const fija=(k,v)=>{try{const s=typeof SCREENS==='object'&&SCREENS[k];if(!s||s.__vb2)return;s.__vb2=1;const f=()=>v&&!(window.VB_APAGADA&&window.VB_APAGADA(k));Object.defineProperty(s,'show',{get:()=>f,set:()=>{},configurable:true});}catch(e){}};
fija('centro',false);fija('launch',false);   /* V27.86: Launch pad no va en ninguna demo */
const PUSH_OK=(B.capas||[]).some(c=>/^(gastro|gastronomia|cafe|cafeteria|heladeria)$/.test(c));
if(!PUSH_OK)fija('push',false);
const SIN=['centro','launch'].concat(PUSH_OK?[]:['push']);
const sinCentro=()=>{SIN.forEach(id=>document.querySelectorAll(`#side [data-id="${id}"],a[href="#panel/${id}"],[data-act="nav"][data-id="${id}"],.lp-go[data-id="${id}"],[data-go="${id}"],[data-qa="${id}"],.gi-mod[data-id="${id}"],[data-mod="${id}"]`).forEach(e=>{const li=e.closest(id==='push'?'li,.vbf-row':'li');(li||e).remove();}));};

/* ---------- 3) «Menú y web» con Menú público y Legal ---------- */
fija('menuadmin',true);fija('legal',true);   /* las dos funciones de la web, en todas las demos */
function menuWeb(){const side=document.getElementById('side');if(!side)return;
 const want=['menuadmin','legal'].map(id=>side.querySelector(`a[data-act="nav"][data-id="${id}"]`)).filter(Boolean);if(!want.length)return;
 const nm=b=>((b.dataset&&b.dataset.s)||((b.querySelector('.sp')||b).textContent)||'').trim();
 let hb=[...side.querySelectorAll('button.ux-sec')].find(b=>/^Menú y web$/i.test(nm(b)));let body=hb&&(document.getElementById(hb.getAttribute('aria-controls'))||hb.nextElementSibling);
 if(!hb){const sis=[...side.querySelectorAll('button.ux-sec')].find(b=>/^Sistema$/i.test(nm(b)));if(!sis)return;
  hb=sis.cloneNode(true);hb.dataset.s='Menú y web';hb.setAttribute('aria-controls','uxs-Menyweb');hb.setAttribute('aria-expanded','true');const sp=hb.querySelector('.sp');if(sp)sp.textContent='Menú y web';else hb.textContent='Menú y web';
  body=document.createElement('div');body.className='ux-sec-b';body.id='uxs-Menyweb';sis.parentNode.insertBefore(hb,sis);sis.parentNode.insertBefore(body,sis);}
 if(!body)return;want.forEach(a=>{if(a.parentNode!==body){const old=a.parentNode;body.appendChild(a);if(old&&old.classList&&old.classList.contains('ux-sec-b')&&!old.querySelector('a')){const h=old.previousElementSibling;if(h&&h.classList.contains('ux-sec'))h.remove();old.remove();}}});
 const ma=body.querySelector('a[data-id="menuadmin"]'),lg=body.querySelector('a[data-id="legal"]');if(ma&&lg&&ma.nextElementSibling!==lg)ma.insertAdjacentElement('afterend',lg);if(ma&&body.firstElementChild!==ma)body.insertBefore(ma,body.firstChild);}
/* ---------- 4) V27.86 · barra lateral sin repetidos y sin «RAVE» (marca de Almacén RAVE) ----------
   · el enlace al portal de Vincular Business del pie decía «Mi portal», igual que el «Mi portal» del equipo: pasa a «Portal VB»
   · entradas repetidas (mismo id) se dejan una sola vez; grupos con el mismo título se juntan en el primero
   · textos «Club RAVE» / «RAVE» visibles en la barra se cambian por «Club» */
function sinRepetidos(){const side=document.getElementById('side');if(!side)return;
 side.querySelectorAll('a.pt').forEach(a=>{if(/Mi portal/.test(a.textContent))a.innerHTML=a.innerHTML.replace('Mi portal','Portal VB');});
 const vis={};side.querySelectorAll('a[data-act="nav"][data-id]').forEach(a=>{const k=a.dataset.id;if(vis[k]){const li=a.closest('li');(li&&li.parentNode!==side?li:a).remove();}else vis[k]=1;});
 const nm=b=>((b.dataset&&b.dataset.s)||((b.querySelector('.sp')||b).textContent)||'').replace(/[▾▸]/g,'').trim();const H={};
 [...side.querySelectorAll('button.ux-sec')].forEach(b=>{const k=nm(b);const body=document.getElementById(b.getAttribute('aria-controls'))||b.nextElementSibling;
  if(H[k]&&body&&H[k]!==body){[...body.children].forEach(c=>H[k].appendChild(c));body.remove();b.remove();}else if(body)H[k]=body;});
 const tw=document.createTreeWalker(side,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode()))if(/\bRAVE\b/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/Club\s+RAVE/g,'Club').replace(/\s*\bRAVE\b/g,'');}
let q=0;const run=()=>{q=0;try{sinCentro();menuWeb();sinRepetidos();}catch(e){}};
const mo=new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run);});
const start=()=>{const s=document.getElementById('side');if(s)mo.observe(s,{childList:true,subtree:true});const v=document.getElementById('view');if(v)mo.observe(v,{childList:true});run();frames();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
