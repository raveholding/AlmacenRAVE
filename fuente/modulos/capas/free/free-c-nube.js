/* ===== free-c · Respaldo en la nube del punto de venta GRATIS (cuenta gratis) =====
   La dirección y la clave publicable se ponen al armar la versión web (armar-free.sh). Sin eso, no hace nada.
   Offline-first: el punto de venta sigue guardando todo en este dispositivo.
   Con la cuenta activa, cada cambio se sube a la nube (aislado por usuario con RLS). */
(function(){
const fDT=t=>fmtDT(t),fD=t=>dmy(dkey(t)),close=()=>FREE.cerrar(),fabrir=(h,on)=>{FREE.cerrar();return FREE.modal(h,on);};
const NB_URL='__VB_SUPABASE_URL__',NB_KEY='__VB_SUPABASE_KEY__';
const NB_ON=FREE.web&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(NB_URL)&&NB_KEY.length>20;
if(!NB_ON)return;
const LS_SESS='vb-nube-sess',LS_PEND='vb-nube-pend';
const RUBROS=[['almacen_kiosco','Almacén / Kiosco'],['gastronomia','Gastronomía'],['indumentaria','Indumentaria'],['servicios','Servicios'],['otro','Otro']];
const PAISES=[['+54','🇦🇷 +54'],['+598','🇺🇾 +598'],['+56','🇨🇱 +56'],['+595','🇵🇾 +595'],['+591','🇧🇴 +591'],['+55','🇧🇷 +55'],['+51','🇵🇪 +51'],['+57','🇨🇴 +57'],['+52','🇲🇽 +52'],['+34','🇪🇸 +34'],['+1','🇺🇸 +1']];
const LEGAL='/legal#privacidad';
let sess=null,prof=null,busy=false,tSync=null,lastErr='',GOOGLE=false;
fetch(NB_URL+'/auth/v1/settings',{headers:{apikey:NB_KEY}}).then(r=>r.json()).then(j=>{GOOGLE=!!(j&&j.external&&j.external.google);}).catch(()=>{});
/* la sesión de la versión anterior quedó guardada sin el prefijo de este sistema: se trae una vez (y sólo se lee) */
[LS_SESS,LS_PEND].forEach(k=>{try{const v=localStorage[k];if(v&&!localStorage.getItem(k)&&!localStorage.getItem(k+'-ok'))localStorage.setItem(k,v);localStorage.setItem(k+'-ok','1');}catch(e){}});
const jget=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}};
const jset=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const NBS=()=>{const f=fcfg();if(!f.nube)f.nube={on:false,last:0,salesUpTo:0};return f.nube;};
const hace=t=>{if(!t)return'nunca';const m=Math.round((Date.now()-t)/6e4);return m<1?'hace un momento':m<60?'hace '+m+' min':m<1440?'hace '+Math.round(m/60)+' h':fD(t);};

/* --- API --- */
async function api(path,o){o=o||{};const h={apikey:NB_KEY,'Content-Type':'application/json'};
 if(o.auth!==false&&sess)h.Authorization='Bearer '+sess.access_token;Object.assign(h,o.h||{});
 const r=await fetch(NB_URL+path,{method:o.m||'GET',headers:h,body:o.b?JSON.stringify(o.b):undefined});
 const tx=await r.text();let d=null;try{d=tx?JSON.parse(tx):null;}catch(e){d=tx;}
 if(!r.ok){const e=new Error((d&&(d.msg||d.message||d.error_description||d.error))||('Error '+r.status));e.status=r.status;throw e;}return d;}
function keep(s){sess={access_token:s.access_token,refresh_token:s.refresh_token,exp:Date.now()+((s.expires_in||3600)-60)*1000,user:s.user||(sess&&sess.user)};jset(LS_SESS,sess);}
async function fresh(){if(!sess)return false;if(Date.now()<sess.exp)return true;
 try{keep(await api('/auth/v1/token?grant_type=refresh_token',{m:'POST',auth:false,b:{refresh_token:sess.refresh_token}}));return true;}
 catch(e){if(e.status===400||e.status===401){sess=null;jset(LS_SESS,null);}return false;}}
const uid=()=>sess&&sess.user&&sess.user.id;

/* --- sesión que vuelve de Google o del enlace del correo --- */
function fromHash(){const h=FREE.hash;if(!h)return false;FREE.hash='';const q=new URLSearchParams(h);
 keep({access_token:q.get('access_token'),refresh_token:q.get('refresh_token'),expires_in:+q.get('expires_in')||3600});return true;}
async function me(){const u=await api('/auth/v1/user');sess.user=u;jset(LS_SESS,sess);return u;}
async function loadProf(){const r=await api('/rest/v1/free_users?select=*&id=eq.'+uid());prof=r&&r[0]||null;return prof;}

/* --- sincronización --- */
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o;};
async function up(tab,rows){for(const c of chunk(rows,400))await api('/rest/v1/'+tab+'?on_conflict=user_id,id',{m:'POST',b:c,h:{Prefer:'resolution=merge-duplicates,return=minimal'}});}
async function sync(why){if(busy||!sess||!prof)return;if(!(await fresh()))return;if(FREE.bloq||!FREE.ok||!S.cfg.free||!(S.cfg.free.setup||{}).done)return;busy=true;paint();const N=NBS(),U=uid(),ts=new Date().toISOString();
 try{
  const prods=S.products.map(p=>({user_id:U,id:p.id,name:String(p.name||'').slice(0,200)||'(sin nombre)',price:Math.round(p.price||0),cost:Math.round(p.cost||0),stock:+p.stock||0,barcode:p.barcode||null,data:Object.assign({},p,{img:undefined}),updated_at:ts,deleted_at:null}));
  await up('free_products',prods);
  const cl=S.customers.map(c=>({user_id:U,id:c.id,name:String(custFull(c)||'').slice(0,200)||'(sin nombre)',phone:c.wa||null,balance:Math.round(debtOf(c.id)||0),data:Object.assign({},c,{secret:undefined,cardSecrets:undefined}),updated_at:ts,deleted_at:null}));
  await up('free_customers',cl);
  /* borrado lógico: lo que ya no está en este dispositivo se marca borrado en la nube */
  for(const [tab,list] of [['free_products',S.products],['free_customers',S.customers]]){
   const ids=new Set(list.map(x=>x.id));const cloud=await api('/rest/v1/'+tab+'?select=id&deleted_at=is.null');
   const gone=(cloud||[]).map(x=>x.id).filter(i=>!ids.has(i));
   for(const c of chunk(gone,100))await api('/rest/v1/'+tab+'?id=in.('+c.map(i=>'"'+String(i).replace(/"/g,'')+'"').join(',')+')',{m:'PATCH',b:{deleted_at:ts},h:{Prefer:'return=minimal'}});}
  const nuevas=S.sales.filter(s=>(s.ts||0)>(N.salesUpTo||0));
  await up('free_sales',nuevas.map(s=>({user_id:U,id:s.id,total_amount:Math.round(s.total||0),payment_method:s.method||null,items_json:s.items||[],data:s,created_at:new Date(s.ts||Date.now()).toISOString(),synced_at:ts})));
  if(nuevas.length)N.salesUpTo=Math.max(...nuevas.map(s=>s.ts||0));
  N.last=Date.now();N.on=true;
  await api('/rest/v1/free_backups?on_conflict=user_id',{m:'POST',b:{user_id:U,state:JSON.parse(JSON.stringify(S)),device:navigator.userAgent.slice(0,120),updated_at:ts},h:{Prefer:'resolution=merge-duplicates,return=minimal'}});
  lastErr='';save(false);
 }catch(e){lastErr=navigator.onLine?e.message:'sin internet';}
 busy=false;paint();}
function soon(ms){if(!sess||!prof)return;clearTimeout(tSync);tSync=setTimeout(()=>sync('auto'),ms==null?15000:ms);}

/* --- restaurar en un dispositivo nuevo --- */
async function cloudState(){const r=await api('/rest/v1/free_backups?select=state,updated_at&user_id=eq.'+uid());return r&&r[0]||null;}
function vacio(){return !S.products.length&&!S.sales.length&&!S.customers.length;}
const cuantos=st=>(st.customers||st.clients||[]).length;
async function ofrecerRestaurar(){const b=await cloudState();if(!b||!b.state)return false;
 const st=b.state;fabrir(`<h2>☁️ Tenés un respaldo en la nube</h2><p>Del ${esc(fDT(Date.parse(b.updated_at)))}: <b>${(st.products||[]).length}</b> productos, <b>${(st.sales||[]).length}</b> ventas y <b>${cuantos(st)}</b> clientes.</p><p class="sm">Se van a cargar en este dispositivo.</p><div class="row"><button class="btn gold" data-rs>Restaurar mis datos</button><button class="btn" data-x>Ahora no</button></div>`,m=>{
  m.querySelector('[data-x]').onclick=close;
  m.querySelector('[data-rs]').onclick=()=>{const n=FREE.leerCopia({app:'vb-puntodeventa',state:JSON.parse(JSON.stringify(st))});if(!n)return toast('El respaldo no se pudo leer. Escribinos y lo revisamos.',1);close();FREE.poner(n);Object.assign(NBS(),{on:true,salesUpTo:Math.max(0,...S.sales.map(s=>s.ts||0)),last:Date.now()});save();toast('Datos restaurados');};});return true;}

/* --- pantallas --- */
const opt=(l,v)=>l.map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${esc(t)}</option>`).join('');
function form(pre,google){pre=pre||{};const p=pre.pais||'+54';
 fabrir(`<h2>☁️ Creá tu cuenta de respaldo</h2><p class="sm" style="margin-top:-.2rem">Tus ventas e inventario seguros en la nube.</p>
 <form id="nbF" novalidate>
 <label class="f"><span>Nombre y apellido *</span><input id="nbN" autocomplete="name" placeholder="Ej.: Carlos Pérez" value="${esc(pre.name||'')}" ${google&&pre.name?'readonly':''} required></label>
 <label class="f"><span>WhatsApp / celular *</span><div style="display:flex;gap:.4rem"><select id="nbP" style="max-width:7.5rem">${opt(PAISES,p)}</select><input id="nbW" inputmode="numeric" autocomplete="tel-national" placeholder="Ej.: 387 4123456" value="${esc(pre.wa||'')}" required></div></label>
 <label class="f"><span>Correo electrónico *</span><input id="nbE" type="email" autocomplete="email" placeholder="tu@correo.com" value="${esc(pre.email||'')}" ${google?'readonly':''} required></label>
 <label class="f"><span>Rubro del negocio *</span><select id="nbR"><option value="">Elegí una opción</option>${opt(RUBROS,pre.rubro||'')}</select></label>
 <label style="display:flex;gap:.5rem;align-items:flex-start;margin:.5rem 0;font-size:.88rem"><input type="checkbox" id="nbT" ${pre.terms?'checked':''}> <span>Acepto los <a href="/legal" target="_blank" rel="noopener">términos</a> y la <a href="${LEGAL}" target="_blank" rel="noopener">política de privacidad</a>. *</span></label>
 <label style="display:flex;gap:.5rem;align-items:flex-start;margin:.2rem 0 .6rem;font-size:.88rem"><input type="checkbox" id="nbA" ${pre.partners?'checked':''}> <span>Acepto que Vincular Business comparta mi nombre, WhatsApp, correo y rubro con empresas aliadas para que me envíen ofertas (opcional; lo podés retirar cuando quieras desde esta misma pantalla).</span></label>
 <p class="sm" id="nbErr" style="color:var(--bad,#b42318);min-height:1.2em;margin:.2rem 0"></p>
 <button class="btn gold" style="width:100%" id="nbGo">${google?'Terminar y respaldar datos':'Crear cuenta y respaldar datos'}</button>
 ${google||!GOOGLE?'':'<button type="button" class="btn" style="width:100%;margin-top:.5rem" id="nbG"><b style="color:#4285F4">G</b>&nbsp; Continuar con Google</button>'}
 </form>
 <p class="sm" style="margin-top:.8rem">🔒 Usamos tus datos para guardar tu respaldo y para avisarte novedades y mejoras de Vincular Business. Sólo los compartimos con empresas aliadas si marcás esa opción. <a href="${LEGAL}" target="_blank" rel="noopener">Más info</a></p>
 <div class="row" style="justify-content:flex-end"><button class="btn sm" data-x>Cancelar</button></div>`,m=>{
  m.querySelector('[data-x]').onclick=close;
  const g=m.querySelector('#nbG');if(g)g.onclick=()=>{jset(LS_PEND,read(m,true));location.href=NB_URL+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname);};
  m.querySelector('#nbF').onsubmit=async e=>{e.preventDefault();const d=read(m),err=check(d,google);const E=m.querySelector('#nbErr');if(err){E.textContent=err;return;}
   const b=m.querySelector('#nbGo');b.disabled=true;b.textContent='Un momento…';jset(LS_PEND,d);
   try{if(google){await alta(d);}else{await api('/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname),{m:'POST',auth:false,b:{email:d.email,create_user:true,data:{full_name:d.name}}});codigo(d);}}
   catch(x){E.textContent=/rate|seconds/i.test(x.message)?'Esperá un minuto antes de pedir otro código.':'No se pudo continuar: '+x.message;b.disabled=false;b.textContent=google?'Terminar y respaldar datos':'Crear cuenta y respaldar datos';}};});}
function read(m,soft){const v=id=>{const e=m.querySelector(id);return e?(e.type==='checkbox'?e.checked:e.value.trim()):'';};
 return{name:v('#nbN'),pais:v('#nbP'),wa:v('#nbW').replace(/\D/g,''),email:v('#nbE').toLowerCase(),rubro:v('#nbR'),terms:v('#nbT'),partners:v('#nbA')};}
function check(d){if(d.name.length<3||!/\s/.test(d.name))return'Escribí tu nombre y apellido.';
 const full=d.pais.replace('+','')+d.wa;if(d.wa.length<6||full.length<8||full.length>15)return'Revisá el número de WhatsApp (sin 0 ni 15).';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email))return'Revisá el correo electrónico.';
 if(!d.rubro)return'Elegí el rubro de tu negocio.';if(!d.terms)return'Para crear la cuenta tenés que aceptar los términos y la privacidad.';return'';}
function codigo(d){fabrir(`<h2>📩 Revisá tu correo</h2><p>Te mandamos un correo a <b>${esc(d.email)}</b>. Abrilo <b>en este mismo dispositivo</b> y tocá el enlace para confirmar: vas a volver acá con el respaldo activado.</p>
 <p class="sm">¿No llegó? Mirá en «Spam» o «Promociones». Si el correo trae un código de 6 dígitos, también podés escribirlo acá:</p>
 <label class="f"><span>Código (opcional)</span><input id="nbC" inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="font-size:1.6rem;letter-spacing:.4em;text-align:center" autofocus></label>
 <p class="sm" id="nbErr" style="color:var(--bad,#b42318);min-height:1.2em"></p>
 <button class="btn gold" style="width:100%" id="nbOk">Confirmar</button>
 <div class="row" style="justify-content:space-between;margin-top:.6rem"><button class="btn sm" id="nbBack">← Corregir datos</button><button class="btn sm" id="nbRe">Reenviar código</button></div>`,m=>{
  const E=m.querySelector('#nbErr'),C=m.querySelector('#nbC');
  m.querySelector('#nbBack').onclick=()=>form(d);
  m.querySelector('#nbRe').onclick=async()=>{try{await api('/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname),{m:'POST',auth:false,b:{email:d.email,create_user:true}});toast('Código reenviado');}catch(x){E.textContent='Esperá un minuto antes de pedir otro código.';}};
  const ok=async()=>{const t=C.value.replace(/\D/g,'');if(t.length<6){E.textContent='Son 6 dígitos.';return;}
   try{keep(await api('/auth/v1/verify',{m:'POST',auth:false,b:{type:'email',email:d.email,token:t}}));await alta(d);}
   catch(x){E.textContent=/expired|invalid/i.test(x.message)?'El código no es válido o venció. Pedí otro.':'No se pudo confirmar: '+x.message;}};
  m.querySelector('#nbOk').onclick=ok;C.onkeydown=e=>{if(e.key==='Enter')ok();};});}
async function alta(d){const u=sess.user||await me();
 const row={id:u.id,full_name:d.name,whatsapp:d.pais==='+54'?'+549'+d.wa.replace(/^0/,'').replace(/^9/,''):d.pais+d.wa,email:(u.email||d.email).toLowerCase(),business_category:d.rubro,business_name:S.tenant.name||null,tax_id_cuit:S.tenant.cuit||null,
  auth_provider:(u.app_metadata&&u.app_metadata.provider)==='google'?'google':'email',consent_terms:true,consent_partners:!!d.partners,consent_at:new Date().toISOString()};
 await api('/rest/v1/free_users?on_conflict=id',{m:'POST',b:row,h:{Prefer:'resolution=merge-duplicates,return=minimal'}});
 jset(LS_PEND,null);await loadProf();
 if(vacio()&&await ofrecerRestaurar())return;
 NBS().salesUpTo=0;await sync('alta');listo();}
function listo(){const N=NBS();fabrir(`<div style="text-align:center"><div style="font-size:3rem;line-height:1">✅</div><h2>¡Respaldo activado con éxito!</h2><p>Tus ventas y productos ahora están seguros en la nube.</p>
 <p class="sm"><b>Sincronización automática: ${lastErr?'con error':'activa'}</b> · Último respaldo: ${hace(N.last)}</p>${lastErr?`<p class="sm" style="color:var(--bad,#b42318)">${esc(lastErr)}. Se reintenta solo.</p>`:''}
 <button class="btn gold" style="width:100%" data-gv>Ir a Ventas / Ver mi caja</button></div>`,m=>{m.querySelector('[data-gv]').onclick=()=>{close();if(user)go('vender');};});repinta();}
function estado(){const N=NBS();fabrir(`<h2>☁️ Respaldo en la nube</h2><p><b>${esc(prof.full_name)}</b> · ${esc(prof.email)}</p>
 <p class="sm">Sincronización automática: <b>${lastErr?'con error':busy?'subiendo…':'activa'}</b> · Último respaldo: <b>${hace(N.last)}</b></p>${lastErr?`<p class="sm" style="color:var(--bad,#b42318)">${esc(lastErr)}</p>`:''}
 <div class="row"><button class="btn gold" data-now>Respaldar ahora</button><button class="btn" data-out>Cerrar sesión en este dispositivo</button><button class="btn" data-x>Listo</button></div>
 <label style="display:flex;gap:.5rem;align-items:flex-start;margin:.8rem 0 0;font-size:.88rem"><input type="checkbox" id="nbAl" ${prof.consent_partners?'checked':''}> <span>Permito que compartan mi nombre, WhatsApp, correo y rubro con empresas aliadas para recibir ofertas.</span></label>
 <p class="sm" style="margin-top:.7rem">Si cambiás de computadora o celular, entrá a <b>${esc(location.host)}/gratis/usar</b> y tocá «Respaldar en la nube» con el mismo correo: vas a poder recuperar todo.</p>`,m=>{
  const al=m.querySelector('#nbAl');al.onchange=async()=>{const v=al.checked;al.disabled=true;try{if(!(await fresh()))throw new Error('volvé a entrar con tu correo');const b={consent_partners:v};if(v)b.consent_at=new Date().toISOString();await api('/rest/v1/free_users?id=eq.'+prof.id,{m:'PATCH',b,h:{Prefer:'return=minimal'}});prof.consent_partners=v;toast(v?'Permiso guardado.':'Listo: ya no compartimos tus datos.');}catch(x){al.checked=!v;toast('No se pudo cambiar: '+x.message);}al.disabled=false;};
  m.querySelector('[data-x]').onclick=close;m.querySelector('[data-now]').onclick=async()=>{await sync('manual');estado();};
  m.querySelector('[data-out]').onclick=()=>{sess=null;prof=null;jset(LS_SESS,null);NBS().on=false;save(false);close();repinta();toast('Sesión cerrada. Tus datos siguen en este dispositivo.');};});}
function abrir(){if(sess&&prof)return estado();const p=jget(LS_PEND)||{},c=fcfg().contacto||{};form({name:p.name||c.nombre,pais:p.pais,wa:p.wa||String(c.tel||'').replace(/^549?/,''),email:p.email,rubro:p.rubro,terms:p.terms,partners:p.partners});}
window.vbNube=abrir;

/* --- indicador, aviso y configuración --- */
const repinta=()=>{try{if(user)rerender();}catch(e){}};
function paint(){const t=document.getElementById('top');if(!t||!user)return;let e=document.getElementById('nbChip');if(!e){e=document.createElement('button');e.id='nbChip';e.type='button';e.className='btn sm';e.onclick=abrir;const s=t.querySelector('.sp');if(s)s.before(e);else t.appendChild(e);}
 const N=NBS(),x=sess&&prof?(busy?'Subiendo…':lastErr?'Sin conexión':'Respaldado '+hace(N.last)):'Respaldar gratis';if(e.dataset.x!==x){e.dataset.x=x;e.textContent='☁️ '+x;}}
FREE.nubeOn=()=>!!(sess&&prof&&!lastErr);
FREE.cfgNube=()=>`<div class="card" id="nbCfg"><h3>☁️ Respaldo gratis en la nube</h3><p class="sm mut">${sess&&prof?'Activo · último respaldo '+hace(NBS().last):'Tus ventas, productos y clientes guardados solos. Si se rompe o cambiás el equipo, los recuperás.'}</p><button class="btn ${sess&&prof?'':'gold'}" data-act="frNube">${sess&&prof?'Ver respaldo':'Activar el respaldo'}</button></div>`;
{const o=showPanel;showPanel=function(){const r=o.apply(this,arguments);paint();return r;};}
FREE.alGuardar=()=>soon();
setInterval(()=>soon(0),5*60*1000);window.addEventListener('online',()=>soon(2000));

/* --- arranque --- */
(async function(){for(let i=0;i<200&&!(FREE.ok);i++)await new Promise(r=>setTimeout(r,100));if(FREE.bloq)return;
 const back=fromHash();if(!back)sess=jget(LS_SESS);paint();if(!sess)return;
 try{if(!(await fresh()))return paint();if(back||!sess.user)await me();await loadProf();}catch(e){return paint();}
 if(!prof){const u=sess.user||{},m=u.user_metadata||{},p=jget(LS_PEND)||{};
  if(p.terms&&p.email&&u.email&&p.email===String(u.email).toLowerCase()&&!check(p)){try{await alta(p);return;}catch(e){}}
  form({name:m.full_name||m.name||p.name,email:u.email,pais:p.pais,wa:p.wa,rubro:p.rubro,terms:p.terms,partners:p.partners},true);return;}
 paint();repinta();if(back&&vacio()&&await ofrecerRestaurar())return;if(back)listo();soon(3000);})();
})();
