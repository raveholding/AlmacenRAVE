/* ===== med-z · Capa MEDICINA · integración con la demo de la fuente única (V27.82) =====
   Va DESPUÉS de la capa salud (DEMO_CAPA=salud,medicina): usa su motor de turnos (agenda por sucursal y profesional, turnero web,
   Hoy en el local, liquidación, stock, campañas, confirmaciones 24/48 h) y med-a (sala de espera, historia clínica, odontograma,
   coberturas y copago, planes y presupuestos, recetas y órdenes imprimibles, liquidación de profesionales, tablero clínico).
   1) Elegir el rubro al abrir: Consultorio médico, Odontología, Centro médico multiprofesional, Kinesiología o Psicología.
   2) Pantallas clínicas en el molde de la demo y en la sección «Agenda y turnos» de la barra lateral de Almacén RAVE.
   3) Acento del rubro (azul petróleo por defecto) sin el naranja del núcleo (lo resuelve sal-z con var(--sal-acc)). Sin push. */
(function(){
if(typeof isMedBuild!=='function'||!isMedBuild()||!window.BCR)return;
const SEC='Agenda y turnos',MD=['mddash','mdsala','mdvoz','mdhce','mdplan','mdcob','mdliq'];
window.VB_CAPA_PANTALLAS=(window.VB_CAPA_PANTALLAS||[]).filter(k=>k!=='bcficha'&&k!=='bcgift').concat(MD);
/* acento clínico desde el primer pintado (sal-b lo cambia según el rubro elegido) */
try{const P=BCR.RP&&BCR.R[(BCR.RK&&BCR.RK())||'medico'];document.documentElement.style.setProperty('--gold',(P&&P.acc)||'#0e7490');}catch(e){document.documentElement.style.setProperty('--gold','#0e7490');}
/* barra lateral: lo clínico en «Agenda y turnos»; coberturas y liquidación también en el buscador de secciones */
function secciones(){try{MD.forEach(k=>{if(typeof UX_SEC_OF==='object')UX_SEC_OF[k]=SEC;if(typeof QS_OF==='object')QS_OF[k]=k==='mdcob'||k==='mdliq'?'Ventas y caja':SEC;});
 if(typeof NAV==='object')NAV.forEach(x=>{if(MD.includes(x[0]))x[1]=SEC;});
 if(typeof QS_EMO==='object')Object.assign(QS_EMO,{mddash:'📊',mdsala:'🪑',mdvoz:'🎙',mdhce:'📋',mdplan:'🧾',mdcob:'🏥',mdliq:'💵',bchoy:'🩺'});}catch(e){}}
secciones();setTimeout(secciones,0);

/* admisión: un paciente nuevo (turno pedido por la web o por teléfono) queda dado de alta al llegar a la sala, con su historia clínica */
function admitir(t){if(!t||t.cust)return;const tel=String(t.tel||'').replace(/[^\d+]/g,'');let c=tel&&typeof bcCustByTel==='function'?bcCustByTel(tel):null;
 if(!c){const P=String(t.name||'Paciente').trim().split(/\s+/);c={id:'mdp'+uid(),num:(S.customers||[]).length+1,name:P[0],last:P.slice(1).join(' '),birth:'',wa:tel,dni:'',cards:[],cardSecrets:{},origin:t.origin==='web'?'Web':'Recepción',
  consent:{club:false,comm:true,analytics:false,version:'v1-2026-demo',ts:now()},ts:now(),status:'activo',limit:0,secret:'md-'+uid(),notes:'Paciente nuevo: completar DNI, cobertura y antecedentes.',channel:'minorista',bc:{br:t.br,barb:t.barb,svc:(t.svcs||[])[0],freq:1,churn:false,nuevo:true,real:true}};
  S.customers.push(c);audit('PACIENTE_ALTA',(c.name+' '+c.last).trim()+' · turno #'+t.n);}
 t.cust=c.id;}
if(typeof bcLog==='function'){const _l=bcLog;bcLog=function(t,s){try{if(['llego','llam','atend','fin','hecho'].includes(s))admitir(t);}catch(e){}return _l.apply(this,arguments);};}

/* ---------- 1 · elegir el rubro al abrir ---------- */
const B=window.RAVE_BUILD||{};const K=(B.db||location.pathname)+'|vb2.medv';
/* V29.28: la elección dura la visita (sessionStorage), como en Salud y Estética; ?rubro=odonto|medico|clinica|kinesio|psico entra directo */
const get=()=>{try{return sessionStorage.getItem(K)||'';}catch(e){return '';}},put=v=>{try{sessionStorage.setItem(K,v);}catch(e){}};
try{localStorage.removeItem(K);}catch(e){}
{const AL={odontologia:'odonto',dentista:'odonto',consultorio:'medico',medicina:'medico',centro:'clinica',kinesiologia:'kinesio',psicologia:'psico'},m=/[?&]rubro=([a-z]+)/i.exec(location.search);let v=m?m[1].toLowerCase():'';v=AL[v]||v;if(['medico','odonto','clinica','kinesio','psico'].includes(v))put(v);}
const IT=[['medico','🩺','Consultorio médico','Clínica médica, chequeos, certificados, recetas y órdenes'],
 ['odonto','🦷','Odontología','Odontograma por pieza y cara, planes de tratamiento y presupuestos'],
 ['clinica','🏥','Centro médico multiprofesional','Varias especialidades, consultorios y liquidación por profesional'],
 ['kinesio','🦴','Kinesiología y fisioterapia','Evaluación, sesiones con paquete y evolución del dolor'],
 ['psico','🧠','Psicología y salud mental','Entrevistas, sesiones, consentimiento y evolución privada']];
const listo=()=>typeof S!=='undefined'&&S&&S.bc&&S.bc.turnos&&typeof BCR.R==='object';
/* usa el mismo cambio de rubro de Configuración (select .bcr-sel de sal-b), así no hay dos lógicas */
function aplicar(v){const run=()=>{if(S.cfg.bcRub===v&&S.bc._rubV===v)return;const box=document.createElement('div');box.hidden=true;box.innerHTML='<select class="bcr-sel"><option value="'+v+'" selected>'+v+'</option></select>';
  document.body.appendChild(box);try{box.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}box.remove();try{if(typeof pubReload==='function')pubReload();}catch(e){}/* la web de turnos cambia en el momento */};
 put(v);if(window.bcRubElegir)window.bcRubElegir(v);if(listo())run();else{let n=0;const t=setInterval(()=>{if(listo()||++n>60){clearInterval(t);if(listo())run();}},250);}}
/* después de «Reiniciar demo» la base vuelve al rubro por defecto: se reaplica el elegido */
{let n=0;const t=setInterval(()=>{if(++n>80)return clearInterval(t);if(!listo())return;clearInterval(t);const v=get();if(v&&BCR.R[v])aplicar(v);else{/* sin elegir todavía: que el ingreso y la web digan «consultorio», no «barbería» */try{if((S.bc._rubV||'barberia')!==BCR.RK()){window.bcRubApply();if(/^#acceso/.test(location.hash))showLogin();if(typeof pubReload==='function')pubReload();}}catch(e){}}},300);}
function cerrar(){const o=document.getElementById('vbr-ov');if(o)o.remove();document.documentElement.classList.remove('vbr-open');}
function abrir(puede){if(document.getElementById('vbr-ov'))return;const cur=get();
 const o=document.createElement('div');o.id='vbr-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vbr-t');
 o.innerHTML=`<div class="vbr-box"><p class="vbr-k">Demo de Vincular Business · Medicina</p><h2 id="vbr-t">¿Qué especialidad atendés?</h2><p class="vbr-s">Elegí tu especialidad y la demo se arma con su web de turnos, sus servicios, sus profesionales y su historia clínica. Lo podés cambiar cuando quieras.</p>
  <div class="vbr-grid">${IT.map(([k,ic,t,d])=>`<button type="button" class="vbr-it${k===cur?' on':''}" data-k="${k}"><span class="vbr-ic" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span>${k===cur?'<em>actual</em>':''}</button>`).join('')}</div>
  ${puede?'<div class="vbr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':''}</div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('.vbr-it');if(b){const it=IT.find(x=>x[0]===b.dataset.k);aplicar(b.dataset.k);cerrar();if(typeof toast==='function')toast('Listo: demo de '+it[2].toLowerCase());return;}if(e.target.closest('[data-x]'))cerrar();});
 o.addEventListener('keydown',e=>{if(e.key==='Escape'&&puede)cerrar();});
 document.body.appendChild(o);document.documentElement.classList.add('vbr-open');setTimeout(()=>{const f=o.querySelector('.vbr-it.on')||o.querySelector('.vbr-it');if(f)f.focus();},50);}
/* inicio igual al de las demás demos («¿Qué querés hacer?»), con los accesos del consultorio adelante; el Tablero clínico sigue en el menú */
if(typeof qaItems==='function'){const o=qaItems;qaItems=function(){const L=o.apply(this,arguments);try{const V=k=>typeof qaVis==='function'?qaVis(k):scrOk(k);const add=[['mdsala','🪑','Sala de espera','Quién llegó y quién sigue'],['bcagenda','📅','Agenda de turnos','Dar y mover turnos'],['mdhce','📋','Historia clínica','Evoluciones y recetas'],['mdvoz','🎙','Asistente del consultorio','Completá la ficha hablando']].filter(x=>V(x[0])&&!L.some(y=>y[0]===x[0]));L.splice(1,0,...add);}catch(e){}return L;};}
window.vbRubroElegir=()=>abrir(true);
if(typeof A==='object')A.vbRubro=()=>abrir(true);
setInterval(()=>{const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbr-btn';b.textContent='🩺 Cambiar especialidad';b.onclick=()=>abrir(true);box.appendChild(b);}},1200);
const primera=()=>{if(/^#panel/.test(location.hash||''))return;/* V29.28: desde la web se entra por #acceso y también se pregunta, como en Mostrador y Gimnasio */if(!get()&&!document.getElementById('vbr-ov'))abrir(false);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(primera,300));else setTimeout(primera,300);

/* ---------- 2 · estilos del selector (mismo aspecto que p51 y el gimnasio) y celular sin desbordes ---------- */
const CSS=`#vbr-ov{position:fixed;inset:0;z-index:200;background:rgba(5,5,7,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbr-box{width:min(920px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:28px;padding:2rem 2rem 1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbr-k{margin:0 0 .4rem;color:var(--gold);font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase}
#vbr-t{margin:0;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;font-family:inherit;color:#fff}.vbr-s{color:#A1A1AA;margin:.4rem 0 1.3rem}
.vbr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.7rem}
.vbr-it{position:relative;font:inherit;text-align:left;display:grid;gap:.25rem;padding:1.1rem 1.15rem;border-radius:18px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer;transition:border-color .15s,transform .15s}
.vbr-it:hover,.vbr-it:focus-visible{border-color:var(--gold);transform:translateY(-1px);outline:none}.vbr-it.on{border-color:var(--gold)}
.vbr-it b{font-size:1.08rem}.vbr-it span{color:#A1A1AA;font-size:.88rem;line-height:1.4}.vbr-it .vbr-ic{font-size:1.9rem;color:inherit;line-height:1;margin-bottom:.2rem}
.vbr-it em{position:absolute;top:.8rem;right:.9rem;font-style:normal;font-size:.72rem;font-weight:700;color:#fff;background:var(--gold);border-radius:999px;padding:.15rem .55rem}
.vbr-pie{display:flex;justify-content:flex-end;margin-top:1.1rem}html.vbr-open #vbg-ov{display:none!important}
@media (max-width:600px){.vbr-box{padding:1.3rem 1.1rem;border-radius:22px}#vbr-t{font-size:1.45rem}.vbr-grid{grid-template-columns:1fr}.vbr-it{grid-template-columns:auto 1fr;column-gap:.8rem;padding:.9rem 1rem}.vbr-it .vbr-ic{grid-row:span 2;align-self:center;margin:0}
 #view svg{max-width:100%;height:auto}#view .card.kpi b{font-size:1.12rem!important;white-space:nowrap;overflow-wrap:normal;letter-spacing:-.02em}#view .grid.g4,#view .grid.g3{grid-template-columns:repeat(2,minmax(0,1fr))!important}}`;
const st=document.createElement('style');st.id='med-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
})();
