/* ===== Capa GIMNASIO · integración con la demo de la fuente única =====
   1) Datos de ejemplo: sobre la base de la demo (perfil kini + RAVE_DEMO) se arma el gimnasio (gymBase / gymExtras) y
      proveedores del rubro; la caja, las ventas, el Club y los clientes son los del núcleo.
   2) Web pública: la del gimnasio (planes, tienda, canchas online y torneos) dentro del marco del menú público de siempre.
   3) Elegir el rubro al abrir (8 tipos) con el aspecto de p51-vb-rubros.js; «Cambiar rubro» en el ingreso y en Configuración.
   4) Estilos SÓLO de las piezas del gimnasio (tableros, anillos, semáforo de acceso). Barra lateral, barra superior,
      tipografía y tablas son las de Almacén RAVE. */
(function(){
if(typeof isGymBuild!=='function'||!isGymBuild())return;
const D=window.RAVE_DEMO||{};
/* pantallas del gimnasio (y las del núcleo que usa: Atención al cliente, personal y RR. HH., Club completo) dentro del molde de la demo.
   Cada rubro del gimnasio después muestra sólo lo suyo (Configuración › Rubro y módulos). */
window.VB_CAPA_PANTALLAS=(window.VB_CAPA_PANTALLAS||[]).concat(['ginicio','gacceso','gsocios','gplanes','gclases','gagenda','grutinas','grx','gmaq','gdash','glockers','gcred','gcanchas','gtorneos','gcontacto','gwod','gacad',
 'crm','personal','tareas','rrhh','portal','vales','fidplus','monedero']);

/* ---------- 1 · datos de ejemplo ---------- */
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{gymBase(d);
  if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];d.customers=[];
  d.tenant=Object.assign({},d.tenant,{name:D.nombre||d.tenant.name,legal:D.nombre||d.tenant.legal,slogan:D.slogan||d.tenant.slogan});
  d.menu=Object.assign({},d.menu,{clubOn:true});(d.rubros||[]).forEach(x=>{if(x.id==='gm-memb')x.color='#4d7c0f';});}catch(e){console.warn('gymBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{
  /* el historial genérico del mostrador sólo deja ventas sueltas de la tienda (suplementos, bebidas, ropa): las cuotas las arma el gimnasio con sus socios */
  const plan=i=>{const p=prod(i.pid);return !!(p&&(p.gymPlan||p.noStock));};
  S.sales=S.sales.filter(s=>!(s.demo&&/^hs/.test(s.id)&&(s.cust||(s.items||[]).some(plan))));S.customers=[];gymExtras();}catch(e){console.warn('gymExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;const prev=user;user=user||{id:'u1',name:'ADMIN',role:'admin'};
  try{const P=[['Suplementos del Norte S.R.L. (ejemplo)','30712345671','Responsable Inscripto','ventas@ejemplo.com','(0387) 400-0001','Parque industrial, lote 4 (ejemplo)'],
    ['Bebidas Deportivas S.A. (ejemplo)','30698765433','Responsable Inscripto','pedidos@ejemplo.com','(0387) 400-0002','Salta (ejemplo)'],
    ['Textil Deportiva (ejemplo)','20301234563','Monotributista','','(0387) 400-0003','Salta (ejemplo)']];
   const ids=[];for(const [rs,cuit,iva,mail,tel,dir] of P){if(!arcaCuitOk(cuit))continue;const r=await LOCAL.supSave({razon_social:rs,cuit,condicion_iva:iva,email:mail||undefined,telefono:tel,direccion:dir});ids.push(r.id);}
   const c=id=>{const p=prod(id);return p?Math.max(100,Math.round((p.cost||p.price*0.7)/100)):0;};
   const R=(k,pr,tipo,nro,its)=>LOCAL.recibir({idempotency_key:k,proveedor_id:pr,tipo_comprobante:tipo,nro_comprobante:nro,condicion_pago:'credito',observaciones:'Compra de ejemplo a cuenta corriente',items:its.filter(([id])=>prod(id)).map(([id,q])=>({producto_id:id,cantidad:q,precio_costo:c(id)}))});
   if(ids[0])await R('gym-ej-rem-1',ids[0],'Factura','0001-00004521',[['gx1',6],['gx2',6],['gx3',48]]);
   if(ids[1])await R('gym-ej-rem-2',ids[1],'Remito','R-0002210',[['gx4',96],['gx5',48]]);
   if(ids[2])await R('gym-ej-rem-3',ids[2],'Remito','R-0000877',[['gx7',12],['gx9',10]]);
   if(ids[0])await LOCAL.ocSave({idempotency_key:'gym-ej-oc-1',proveedor_id:ids[0],estado:'Solicitada',observaciones:'Reposición de suplementos (ejemplo)',items:[['gx1',6],['gx2',10]].filter(([id])=>prod(id)).map(([id,q])=>({producto_id:id,cantidad:q,precio_costo_pactado:c(id)}))});
  }catch(e){console.warn('gymSeed',e&&e.message);}
  user=prev;audit('DEMO_EJEMPLOS','Gimnasio: proveedores, compras y orden de ejemplo');save();};}

/* fotos de ejemplo livianas (fondo del color de la categoría con el ícono), como en las demás demos */
const ICO={'gm-memb':'🏋️','gm-sup':'💪','gm-beb':'🥤','gm-ind':'👕','gm-serv':'📋','gm-acc':'🎽'};
const ICP=[[/pase diario/i,'🎫'],[/pack/i,'🎟️'],[/personal/i,'🤝'],[/clases/i,'🧘'],[/musculaci/i,'🏋️'],[/pase libre/i,'🏆'],[/barra/i,'🍫'],[/whey|prote[ií]na/i,'💪'],[/creatina/i,'🧪'],[/agua/i,'💧'],[/isot[oó]nica/i,'🥤'],[/yogur/i,'🥣'],[/remera/i,'👕'],[/toalla/i,'🧺'],[/guantes/i,'🥊'],[/evaluaci/i,'📋'],[/clase/i,'🧑‍🏫']];
function imgOf(color,ic){try{const W=240,H=160,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 g.fillStyle=color||'#2b3510';g.fillRect(0,0,W,H);const r=g.createRadialGradient(W*.3,H*.25,4,W*.3,H*.25,W*.8);r.addColorStop(0,'rgba(255,255,255,.36)');r.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(W/2,H/2,56,0,Math.PI*2);g.fill();g.font='72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(ic,W/2,H/2+4);
 let u=cv.toDataURL('image/webp',0.8);if(!/^data:image\/webp/.test(u))u=cv.toDataURL('image/jpeg',0.82);return u;}catch(e){return'';}}
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{const col=id=>((d.rubros||[]).find(x=>x.id===id)||{}).color;
  (d.products||[]).forEach(p=>{if(p.img||!/^(gm-)/.test(p.rubro||''))return;const m=ICP.find(x=>x[0].test(p.name));p.img=imgOf(col(p.rubro),m?m[1]:(ICO[p.rubro]||'🏋️'));});}catch(e){}return r;};}

/* ingreso: el usuario Entrenador (rutinas, mediciones y máquinas) también se elige con un toque */
if(!isNC()&&typeof showLogin==='function'){const o=showLogin;showLogin=function(){const r=o.apply(this,arguments);try{const L=document.getElementById('login'),qs=L&&L.querySelector('.lg-qs');const u=(S.users||[]).find(x=>x.role==='entrenador');
  if(qs&&u&&!qs.querySelector('[data-lgu="'+u.id+'"]')){const b=document.createElement('button');b.type='button';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';b.innerHTML='<span>'+esc(u.name)+'</span><small>Socios, clases, rutinas y máquinas</small>';
   b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();});qs.appendChild(b);}}catch(e){}return r;};}

/* ---------- 2 · web pública del gimnasio ---------- */
if(typeof buildPubDoc==='function'&&typeof GYM_PUB_DOC==='string'){const o=buildPubDoc;buildPubDoc=function(){const h=o.apply(this,arguments);
  /* se conserva lo que el núcleo inyecta en el documento (idioma, V4 y dirección canónica) */
  const m=/<script>window\.__QS=[\s\S]*?<\/script><link rel="canonical" href="[^"]*">/.exec(h);return GYM_PUB_DOC.replace('<body>','<body>'+(m?m[0]:''));};}
if(typeof pubSite==='function'){const o=pubSite;pubSite=function(){const r=o.apply(this,arguments);try{r.canchas=typeof canchasPublic==='function'?canchasPublic():null;r.clases=typeof clasesPublic==='function'?clasesPublic():null;}catch(e){}return r;};}
try{if(window.RAVE_API)window.RAVE_API.courtReq=x=>typeof canchasReq==='function'?canchasReq(x):{ok:false};}catch(e){}
try{if(window.RAVE_API){/* V27.86: RAVE_API.site quedaba con el pubSite del arranque (sin canchas ni clases): la web nunca mostraba esas secciones */window.RAVE_API.site=function(){return pubSite.apply(this,arguments);};window.RAVE_API.clsReq=x=>typeof clasesReq==='function'?clasesReq(x):{ok:false};window.RAVE_API.clsPub=()=>typeof clasesPublic==='function'?clasesPublic():null;}}catch(e){}

/* ---------- 3 · elegir el rubro al abrir ---------- */
const B=window.RAVE_BUILD||{};const K=(B.db||location.pathname)+'|vb2.gymv';
const get=()=>{try{return localStorage.getItem(K)||'';}catch(e){return '';}},put=v=>{try{localStorage.setItem(K,v);}catch(e){}};
const IT=[['gym','🏋️','Gimnasio','Musculación, clases, lockers, packs y app del socio con QR'],
 ['box','🔥','Box / CrossFit / funcional','WOD del día, reservas, packs de clases y marcas de los atletas'],
 ['danza','🧘','Bienestar: pilates, yoga y danza','Reservas con cupo, packs de clases y lista de espera'],
 ['academia','🎭','Academias: danza, teatro y modelaje','Legajos con tutores, grupos, cuotas familiares y eventos'],
 ['contacto','🥋','Artes marciales y deportes de contacto','Categorías, graduaciones, sparring y reservas'],
 ['club','⚽','Club deportivo: canchas y torneos','Turnos de canchas, torneos con posiciones y lockers'],
 ['pt','💪','Personal trainer','Alumnos, rutinas, sesiones y seguimiento por WhatsApp'],
 ['todo','✨','Todos los módulos','Para ver todo junto (demostración completa)']];
const listo=()=>typeof S!=='undefined'&&S&&S.gym&&typeof window.gProCfg==='function';
/* V29.32: el nombre de ejemplo acompaña al rubro (si nadie lo cambió a mano) */
const NOM={gym:'Gimnasio Demo',box:'Box Demo',danza:'Estudio Demo',academia:'Academia Demo',contacto:'Dojo Demo',club:'Club Demo',pt:'Entrenador Demo',todo:'Gimnasio Demo'};
function nombrar(v){try{if(NOM[v]&&Object.values(NOM).includes(S.tenant.name)&&S.tenant.name!==NOM[v]){S.tenant.name=NOM[v];save();if(typeof brand==='function')brand();}}catch(e){}}
/* usa el mismo cambio de rubro de Configuración › Rubro y módulos (select #gp-v), así no hay dos lógicas */
function aplicar(v){const run=()=>{const t0=window.toast;let tq=false;try{if(typeof toast==='function'){tq=true;toast=function(m){if(/^Guardado$/.test(String(m)))return;return t0.apply(this,arguments);};}}catch(e){}const box=document.createElement('div');box.id='gpcfg';box.hidden=true;box.innerHTML='<select id="gp-v"><option value="'+v+'" selected>'+v+'</option></select>';
  document.body.appendChild(box);try{box.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}box.remove();nombrar(v);if(tq)toast=t0;};
 put(v);if(listo())run();else{let n=0;const t=setInterval(()=>{if(listo()||++n>60){clearInterval(t);if(listo())run();}},250);}}
/* después de «Reiniciar demo» la base vuelve a «todos»: se reaplica el rubro elegido */
if(!isNC()){let n=0;const t=setInterval(()=>{if(++n>80)return clearInterval(t);if(!listo())return;clearInterval(t);const v=get();try{const p=S.gym.pro||{};if(v&&p.vert!==v)aplicar(v);}catch(e){}},300);}
function cerrar(){const o=document.getElementById('vbr-ov');if(o)o.remove();document.documentElement.classList.remove('vbr-open');}
function abrir(puede){if(document.getElementById('vbr-ov'))return;const cur=get();
 const o=document.createElement('div');o.id='vbr-ov';o.className='vbr-gym';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vbr-t');
 o.innerHTML=`<div class="vbr-box"><p class="vbr-k">Demo de Vincular Business · ${esc(D.nombre||'Gimnasios y deportes')}</p><h2 id="vbr-t">¿Qué tipo de negocio tenés?</h2><p class="vbr-s">Elegí tu rubro y la demo se arma con su web, sus módulos y la app del socio. Lo podés cambiar cuando quieras.</p>
  <div class="vbr-grid">${IT.map(([k,ic,t,d])=>`<button type="button" class="vbr-it${k===cur?' on':''}" data-k="${k}"><span class="vbr-ic" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span>${k===cur?'<em>actual</em>':''}</button>`).join('')}</div>
  ${puede?'<div class="vbr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':''}</div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('.vbr-it');if(b){const it=IT.find(x=>x[0]===b.dataset.k);aplicar(b.dataset.k);cerrar();if(typeof toast==='function')toast('Listo: demo de '+it[2].toLowerCase());try{if(typeof pubReload==='function')pubReload();}catch(x){}return;}if(e.target.closest('[data-x]'))cerrar();});
 o.addEventListener('keydown',e=>{if(e.key==='Escape'&&puede)cerrar();});
 document.body.appendChild(o);document.documentElement.classList.add('vbr-open');setTimeout(()=>{const f=o.querySelector('.vbr-it.on')||o.querySelector('.vbr-it');if(f)f.focus();},50);}
window.vbRubroElegir=window.vbGymRubro=()=>abrir(true);
if(typeof A==='object')A.vbRubro=()=>abrir(true);
/* ingreso: «Cambiar rubro» al lado de «Reiniciar demo» */
if(!isNC())setInterval(()=>{const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbr-btn';b.textContent='🏋️ Cambiar rubro';b.onclick=()=>abrir(true);box.appendChild(b);}},1200);
/* Configuración: tarjeta «Rubro de la demo» arriba (además de «Rubro y módulos» del gimnasio) */
function rubroCard(){const it=IT.find(x=>x[0]===get())||IT[IT.length-1];
 return`<div class="card" id="vbr-card"><h3>Rubro de la demo</h3><p class="sm mut">La demo está armada como <b>${esc(it[2])}</b>: el menú, la web y la app del socio muestran lo de ese rubro. Los socios, la caja y las ventas no se tocan.</p><button class="btn gold" data-act="vbRubro">Cambiar rubro</button></div>`;}
if(!isNC()){let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config){hecho=true;const o=SCREENS.config.render;SCREENS.config.render=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;return h+rubroCard();};}return r;};}
/* primera vez: se pregunta antes de usar la demo */
const primera=()=>{if(!isNC()&&!get()&&!document.getElementById('vbr-ov'))abrir(false);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(primera,300));else setTimeout(primera,300);

/* ---------- 4 · tema: el gimnasio arranca en oscuro (como la demo anterior); después se respeta lo que elija cada equipo ---------- */
try{const k='vbgym.tema';if(!localStorage.getItem(k)){localStorage.setItem('rave.theme','dark');localStorage.setItem('rave.tema','dark');localStorage.setItem(k,'1');if(typeof themeApply==='function')themeApply();}}catch(e){}

/* ---------- 5 · estilos ---------- */
const CSS=`#vbr-ov{position:fixed;inset:0;z-index:200;background:rgba(5,5,7,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbr-box{width:min(920px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:28px;padding:2rem 2rem 1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbr-k{margin:0 0 .4rem;color:var(--gold);font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase}
#vbr-t{margin:0;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;font-family:inherit;color:#fff}.vbr-s{color:#A1A1AA;margin:.4rem 0 1.3rem}
.vbr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.7rem}
.vbr-it{position:relative;font:inherit;text-align:left;display:grid;gap:.25rem;padding:1.1rem 1.15rem;border-radius:18px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer;transition:border-color .15s,transform .15s}
.vbr-it:hover,.vbr-it:focus-visible{border-color:var(--gold);transform:translateY(-1px);outline:none}.vbr-it.on{border-color:var(--gold);background:#181c10}
.vbr-it b{font-size:1.08rem}.vbr-it span{color:#A1A1AA;font-size:.88rem;line-height:1.4}.vbr-it .vbr-ic{font-size:1.9rem;color:inherit;line-height:1;margin-bottom:.2rem}
.vbr-it em{position:absolute;top:.8rem;right:.9rem;font-style:normal;font-size:.72rem;font-weight:700;color:#0B0B0D;background:var(--gold);border-radius:999px;padding:.15rem .55rem}
.vbr-pie{display:flex;justify-content:flex-end;margin-top:1.1rem}
html.vbr-open #vbg-ov{display:none!important}
@media (max-width:600px){.vbr-box{padding:1.3rem 1.1rem;border-radius:22px}#vbr-t{font-size:1.45rem}.vbr-grid{grid-template-columns:1fr}.vbr-it{grid-template-columns:auto 1fr;column-gap:.8rem;padding:.9rem 1rem}.vbr-it .vbr-ic{grid-row:span 2;align-self:center;margin:0}}
.g-idle{border:2px dashed var(--line,#ccc);border-radius:14px;padding:1.2rem;text-align:center;display:flex;flex-direction:column;gap:.3rem}
.g-gate{border-radius:14px;padding:1rem 1.1rem;border:2px solid}.g-gate.ok{background:var(--okbg);border-color:var(--ok);color:var(--ok)}.g-gate.warn{background:var(--warnbg);border-color:#c98a00;color:#8a5a00}.g-gate.bad{background:var(--redbg);border-color:var(--red);color:var(--red)}.g-gate.mute{border-color:var(--line,#ccc)}
html[data-theme=dark] .g-gate.warn{color:#f3c76a}.g-gt{font-weight:800;letter-spacing:.08em;font-size:.85rem}.g-gn{font-weight:700;font-size:1.6rem}.g-gate ul{margin:.4rem 0 0;padding-left:1.1rem}
.g-meter{height:8px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden;margin:.3rem 0}.g-meter i{display:block;height:100%;background:var(--gold);border-radius:99px}.g-meter.full i{background:var(--red)}
.g-days{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.8rem;margin-bottom:1rem}.g-cls{border-top:1px solid rgba(127,127,127,.2);padding:.5rem 0;display:flex;flex-direction:column;gap:.25rem}
.g-bars{display:grid;grid-template-columns:repeat(8,1fr);gap:.4rem;align-items:end;height:130px}.g-bars div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:.72rem;gap:.15rem}.g-bars i{display:block;width:70%;background:var(--gold);border-radius:6px 6px 0 0;min-height:2px}
.g-kiosk{position:fixed;inset:0;z-index:9000;background:var(--bg,#fff);overflow:auto;padding:1.2rem}.g-kin{max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:1rem}.g-clock{font-weight:700;font-size:1.6rem}
.g-home{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:1rem;align-items:start}.g-home>.g-hero{grid-column:1/-1}.g-main{display:flex;flex-direction:column;gap:1rem;min-width:0}.g-side{display:flex;flex-direction:column;gap:.8rem;min-width:0}
@media (max-width:1100px){.g-home{grid-template-columns:1fr}}
.g-hero{position:relative;overflow:hidden;border-radius:22px;min-height:230px;display:flex;align-items:center;background:linear-gradient(110deg,#0d0d0d 0%,#1c1f14 55%,#2b3510 100%);color:#fff;border:1px solid rgba(255,255,255,.06)}
.g-hero .g-art{position:absolute;right:0;top:0;height:100%;width:58%;opacity:.95;-webkit-mask-image:linear-gradient(90deg,transparent,#000 35%);mask-image:linear-gradient(90deg,transparent,#000 35%)}
.g-hero-t{position:relative;z-index:1;padding:1.6rem 2rem;max-width:560px}.g-kick{font-size:.78rem;font-weight:700;letter-spacing:.14em;opacity:.9}.g-hero h2{font-size:clamp(1.7rem,3.2vw,2.6rem);line-height:1.08;margin:.3rem 0 .5rem;font-weight:800;letter-spacing:-.01em;color:#fff}.g-hero h2 b{color:var(--gold)}.g-hero p{margin:0 0 1rem;opacity:.85}
.g-hero .btn:not(.gold){background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)}
.g-hero-logo{position:absolute;right:2rem;top:50%;transform:translateY(-50%);height:82%;max-height:200px;border-radius:20px;box-shadow:0 0 60px rgba(61,224,197,.35)}
.g-ico{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(127,127,127,.15);color:var(--gold)}.g-ico svg{width:20px;height:20px}
.g-stat{display:flex;flex-direction:column;gap:.6rem;cursor:pointer}.g-big{font-size:1.9rem;font-weight:800;line-height:1}.g-ring{flex:none;color:inherit}
.g-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem}.g-tile{position:relative;border:0;padding:0;border-radius:16px;overflow:hidden;cursor:pointer;aspect-ratio:4/3;background:#111;color:inherit}.g-tile .g-art{width:100%;height:100%;display:block}
.g-tag{position:absolute;left:.6rem;right:.6rem;bottom:.6rem;background:var(--gold);color:#000;font-weight:700;border-radius:10px;padding:.5rem;font-size:.92rem;text-align:center}
.g-serv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.8rem}.g-svc{display:flex;flex-direction:column;gap:.35rem;border:1px solid var(--line);background:rgba(127,127,127,.06);border-radius:16px;padding:.5rem;cursor:pointer;text-align:center;color:inherit;font:inherit}.g-svc .g-art{width:100%;aspect-ratio:16/10;border-radius:12px;display:block}.g-svc b{font-size:.86rem;letter-spacing:.04em;text-transform:uppercase}.g-svc span{font-size:.78rem;color:var(--mut)}
@media (max-width:760px){.g-tiles{grid-template-columns:1fr 1fr}.g-serv{grid-template-columns:1fr 1fr}.g-hero .g-art{width:100%;opacity:.25}.g-hero-logo{opacity:.25}}
.g-mini{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;gap:.4rem}.g-mini div{display:flex;flex-direction:column;gap:.1rem}.g-mini span{font-size:.78rem;color:var(--mut)}.g-acc{color:var(--gold);font-size:1.25rem}
html:not([data-theme=dark]) .g-acc{color:var(--gold2)}
.g-kcal b{display:block;font-size:1.05rem}.g-pb{display:grid;grid-template-columns:120px 1fr;gap:.6rem;align-items:center;font-size:.8rem;margin-top:.35rem}
.g-pair .card{display:flex;flex-direction:column;gap:.3rem}
.g-plan{display:flex;gap:.8rem;align-items:center;text-align:left;width:100%;cursor:pointer;color:inherit;font:inherit}.g-plan .g-art{width:84px;height:64px;border-radius:12px;flex:none}.g-plan b{display:block}.g-plan .g-meter{margin-top:.4rem}
.g-pill{font-size:.72rem;font-weight:700;background:var(--gold);color:#000;border-radius:99px;padding:.2rem .55rem;flex:none}
.gp-live{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ok,#22c55e);box-shadow:0 0 0 0 color-mix(in srgb,var(--ok,#22c55e) 60%,transparent);animation:gpPulse 1.8s infinite;margin-right:.4rem;vertical-align:middle}
@keyframes gpPulse{70%{box-shadow:0 0 0 9px transparent}100%{box-shadow:0 0 0 0 transparent}}
.gp-feed{list-style:none;margin:.5rem 0 0;padding:0;display:flex;flex-direction:column;gap:.35rem}.gp-feed li{display:flex;gap:.5rem;align-items:center;font-size:.86rem}.gp-feed li span:first-child{opacity:.6;font-variant-numeric:tabular-nums;min-width:3.2em}
@media (prefers-reduced-motion:reduce){.gp-live{animation:none!important}}`;
const st=document.createElement('style');st.id='gym-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
/* ---------- 6 · el sistema del gimnasio es VERDE (regla del dueño), en tema claro y oscuro ----------
   El núcleo de las demos pinta con naranja #FF841A (p41, p50, p43, p45/p46, p5j, p5p). Sin tocar el núcleo, la capa:
   a) cambia los naranjas de todas las hojas de estilo (también las que se agregan después y las del marco de la web) por el lima;
   b) cambia colores fijos en atributos (íconos SVG) y estilos en línea;
   c) cuida el contraste: texto oscuro #0b0b0d sobre lima y, en tema claro, verde oscuro para texto y bordes lima sobre blanco. */
const GV=[[/#ff841a/gi,'#c6f135'],[/#ff8a1f/gi,'#c6f135'],[/#e86f05/gi,'#9fca12'],[/#e36a00/gi,'#9fca12'],[/#ea580c/gi,'#9fca12'],[/#f27a12/gi,'#b5e02a'],[/#ff9a4[25]/gi,'#d4ff4a'],[/#ff9f4d/gi,'#d4ff4a'],[/#ff7a1a/gi,'#c6f135'],[/#e8be6e/gi,'#d4ff4a'],[/rgba\(\s*232\s*,\s*190\s*,\s*110\s*,/gi,'rgba(212,255,74,'],[/rgba\(\s*201\s*,\s*150\s*,\s*62\s*,/gi,'rgba(198,241,53,'],[/rgb\(\s*201\s*,\s*150\s*,\s*62\s*\)/gi,'rgb(198,241,53)'],[/#b8862f/gi,'#9fca12'],[/#e0b86a/gi,'#d4ff4a'],[/rgba\(\s*184\s*,\s*134\s*,\s*47\s*,/gi,'rgba(159,202,18,'],[/#3a2c14/gi,'#1a2205'],[/#1a140c/gi,'#0b0b0d'],[/#3a1e05/gi,'#1a2205'],[/#ff9433/gi,'#d4ff4a'],
 [/#b8430a/gi,'#3f6212'],[/#c8963e/gi,'#c6f135'],[/#c9963e/gi,'#c6f135'],[/#a87a28/gi,'#9fca12'],[/#dba854/gi,'#d4ff4a'],[/#17110b/gi,'#11160a'],[/#1f1a14/gi,'#181c10'],
 [/rgba\(\s*255\s*,\s*132\s*,\s*26\s*,/gi,'rgba(198,241,53,'],[/rgb\(\s*255\s*,\s*132\s*,\s*26\s*\)/gi,'rgb(198,241,53)']];
const verde=t=>{let o=String(t||'');GV.forEach(([a,b])=>{o=o.replace(a,b);});return o;};
const GCSS=`html,html[data-theme],html.vbf,html.vbf[data-theme]{--gold:#c6f135!important;--gold2:#9fca12!important;--gold-ink:#c6f135!important;--lg-ac:#c6f135!important;--lg-ac2:#d4ff4a!important}
html[data-theme=light],html.vbf[data-theme=light]{--gold-ink:#3f6212!important;--gold2:#4d7c0f!important}
.btn.gold,.btn.primary,.btn.on,.fk.gold,.fk.gold small,#qa-grid button.pri,#qa-grid button.pri small,#side a.on,#side a.on *,.ux-pos-btn,.ux-pos-btn *,.vb2-rib .vb2-go,.lg-qs .pri,.lg-qs .pri *,.lg-qs button.on,.lg-qs button.on *,.lg-go,.vbr-it em,.th-seg .on,.th-seg .on *,.ux-chip.on,.ux-chip.on *,.g-tag,.g-pill{color:#0b0b0d!important}
.vb2-rib .vb2-k{color:#c6f135!important;background:rgba(198,241,53,.16)!important}
html[data-theme=light] .ux-tabs a.on,html[data-theme=light] .lg-back,html[data-theme=light] a.lg-back{color:#3f6212!important;border-color:#4d7c0f!important}
html[data-theme=light] .g-acc{color:#3f6212!important}`;
function verdeHojas(doc){try{doc.querySelectorAll('style').forEach(st=>{if(st.id==='gym-verde')return;const t=st.textContent;if(!t||st.__gv===t)return;const n=verde(t);if(n!==t)st.textContent=n;st.__gv=st.textContent;});
 if(!doc.getElementById('gym-verde')){const g=doc.createElement('style');g.id='gym-verde';g.textContent=GCSS;(doc.head||doc.documentElement).appendChild(g);}else{const g=doc.getElementById('gym-verde');if(g.nextElementSibling)(doc.head||doc.documentElement).appendChild(g);}}catch(e){}}
const rgb=s=>{const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(s||'');return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null;};
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
const esLima=c=>c&&c[3]>.5&&c[1]>=200&&c[0]>=150&&c[0]<=215&&c[2]<=110;
function fondo(el){for(let e=el;e&&e.nodeType===1;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c&&c[3]>.5)return c;}return [255,255,255,1];}
function contraste(doc){try{const W=doc.defaultView;doc.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{
  const st=e.getAttribute('style');if(st){const n=verde(st);if(n!==st)e.setAttribute('style',n);}['fill','stroke','stop-color'].forEach(a=>{const v=e.getAttribute(a);if(v){const n=verde(v);if(n!==v)e.setAttribute(a,n);}});});
 const root=doc.body;if(!root)return;root.querySelectorAll('[data-gvc]').forEach(e=>{e.style.removeProperty('color');e.removeAttribute('data-gvc');});
 root.querySelectorAll('button,a,span,b,small,strong,em,i,div,p,h1,h2,h3,h4,label,td,th,li').forEach(e=>{if(!e.firstChild)return;const cs=W.getComputedStyle(e);const col=rgb(cs.color);if(!col)return;
  const bg=fondo(e);if(esLima(bg)&&lum(col)>.45){e.style.setProperty('color','#0b0b0d','important');e.setAttribute('data-gvc','1');return;}
  if(esLima(col)&&lum(bg)>.6){e.style.setProperty('color','#3f6212','important');e.setAttribute('data-gvc','1');}});}catch(e){}}
let gvT=0;const pasar=()=>{/* las hojas de estilo se corrigen en el acto (antes de pintar); el contraste, un instante después */verdeHojas(document);clearTimeout(gvT);gvT=setTimeout(()=>{verdeHojas(document);contraste(document);const f=document.getElementById('pubframe');try{if(f&&f.contentDocument){verdeHojas(f.contentDocument);contraste(f.contentDocument);}}catch(e){}},60);};
verdeHojas(document);
const gvMo=new MutationObserver(pasar);const gvArr=()=>{gvMo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme','class']});pasar();};
if(document.body)gvArr();else document.addEventListener('DOMContentLoaded',gvArr);
/* el marco de la web: cada vez que carga, mismo verde para la franja de acceso */
setInterval(()=>{const f=document.getElementById('pubframe');try{const d=f&&f.contentDocument;if(d&&d.body&&!d.__gvMo){d.__gvMo=new MutationObserver(pasar);d.__gvMo.observe(d.documentElement,{childList:true,subtree:true});pasar();}}catch(e){}},700);
})();
