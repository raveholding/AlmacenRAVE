/* ===== V27.74 · Demo de gimnasios: al abrirla se elige el rubro (como las demás demos) =====
   Gimnasio, Box/CrossFit, Personal trainer, Bienestar (pilates, yoga, danza), Academias (danza, teatro, modelaje),
   Artes marciales y Club deportivo (canchas y torneos). La demo queda armada con ese rubro (menú, módulos y app del socio)
   y se puede cambiar cuando se quiera: «Cambiar rubro» en el ingreso o en Configuración → Rubro y módulos.
   Usa el mismo cambio de rubro de Configuración (select #gp-v de p11-gym.js), así no hay dos lógicas. */
(function(){
if(typeof window.gProOn!=='function'||window.__vbGymR)return;window.__vbGymR=1;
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
function aplicar(v){const box=document.createElement('div');box.id='gpcfg';box.hidden=true;box.innerHTML='<select id="gp-v"><option value="'+v+'" selected>'+v+'</option></select>';
 document.body.appendChild(box);try{box.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}box.remove();put(v);}
function cerrar(){const o=document.getElementById('vbgr-ov');if(o)o.remove();document.documentElement.classList.remove('vbgr-open');}
function abrir(puede){if(document.getElementById('vbgr-ov'))return;const cur=get();
 const o=document.createElement('div');o.id='vbgr-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vbgr-t');
 o.innerHTML='<div class="vbgr-box"><p class="vbgr-k">Demo de Vincular Business · Gimnasios y deportes</p><h2 id="vbgr-t">¿Qué tipo de negocio tenés?</h2><p class="vbgr-s">Elegí tu rubro y la demo se arma con su menú, sus módulos y la app del socio. Lo podés cambiar cuando quieras.</p><div class="vbgr-grid">'
  +IT.map(([k,ic,t,d])=>'<button type="button" class="vbgr-it'+(k===cur?' on':'')+'" data-k="'+k+'"><span class="vbgr-ic" aria-hidden="true">'+ic+'</span><b>'+t+'</b><span>'+d+'</span>'+(k===cur?'<em>actual</em>':'')+'</button>').join('')
  +'</div>'+(puede?'<div class="vbgr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':'')+'</div>';
 o.addEventListener('click',e=>{const b=e.target.closest('.vbgr-it');if(b){aplicar(b.dataset.k);cerrar();const it=IT.find(x=>x[0]===b.dataset.k);if(typeof toast==='function')toast('Listo: demo de '+it[2].toLowerCase());return;}if(e.target.closest('[data-x]'))cerrar();});
 o.addEventListener('keydown',e=>{if(e.key==='Escape'&&puede)cerrar();});
document.body.appendChild(o);document.documentElement.classList.add('vbgr-open');setTimeout(()=>{const f=o.querySelector('.vbgr-it.on')||o.querySelector('.vbgr-it');f&&f.focus();},50);}
window.vbGymRubro=()=>abrir(true);
const st=document.createElement('style');st.textContent=`html.vbgr-open #vbg-ov{display:none!important}
#vbgr-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(5,5,7,.84);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:Poppins,Inter,system-ui,sans-serif}
.vbgr-box{width:min(980px,100%);background:#121214;color:#f4f4f5;border:1px solid #27272a;border-radius:22px;padding:1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbgr-k{margin:0 0 .3rem;color:#a3e635;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}.vbgr-box h2{margin:0 0 .4rem;font-size:1.6rem}.vbgr-s{margin:0 0 1.1rem;color:#a1a1aa}
.vbgr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.7rem}
.vbgr-it{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:.25rem;text-align:left;padding:1rem;border-radius:16px;border:1px solid #2e2e33;background:#18181b;color:inherit;font:inherit;cursor:pointer;min-height:44px}
.vbgr-it:hover,.vbgr-it:focus-visible{border-color:#a3e635;outline:none;background:#1d2016}.vbgr-it.on{border-color:#a3e635}
.vbgr-ic{font-size:1.7rem}.vbgr-it b{font-size:1rem}.vbgr-it span:not(.vbgr-ic){font-size:.82rem;color:#a1a1aa;line-height:1.35}
.vbgr-it em{position:absolute;top:.6rem;right:.7rem;font-style:normal;font-size:.7rem;font-weight:700;color:#a3e635}.vbgr-pie{display:flex;justify-content:flex-end;margin-top:1rem}`;
document.head.appendChild(st);
/* ingreso: «Cambiar rubro» al lado de «Reiniciar demo» */
setInterval(()=>{const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbgr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbgr-btn';b.textContent='🏋️ Cambiar rubro';b.onclick=()=>abrir(true);box.appendChild(b);}},1200);
/* primera vez: se pregunta antes de usar la demo */
const ini=()=>{if(!get())setTimeout(()=>abrir(false),400);};
if(document.readyState==='complete')ini();else addEventListener('load',ini);
})();
