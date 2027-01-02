/* =====================================================================
   INVITACIÓN Y PRIMER INGRESO (02/01/2027) · sistemas con nube. Pedido del dueño de VB: más profesional para el dueño del negocio y su equipo.
   · La invitación es UN enlace (#invitacion=…). Abre una bienvenida con su nombre, el negocio y el puesto: sólo elige su clave.
     El código viaja después del «#»: no llega a ningún servidor ni queda en la dirección. Sin el correo invitado no sirve, vale 14 días y se usa una vez.
   · «¿Olvidaste tu clave?»: el dueño la recupera con su correo y su código de recuperación; al equipo se la blanquea el dueño.
   ===================================================================== */
(function(){if(!CLOUD.on||typeof cloudLogin!=='function')return;
const K='vb-inv',b6=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),d6=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const sano=j=>j&&typeof j==='object'&&mailOk(String(j.e||''))&&/^[A-Za-z0-9-]{6,60}$/.test(String(j.c||''))?{e:String(j.e).toLowerCase(),c:String(j.c),n:String(j.n||'').slice(0,60),q:String(j.q||'').slice(0,80),p:String(j.p||'').slice(0,40),d:j.d?1:0}:null;
let I=null;
function toma(){const m=/^#invitacion=([\w-]{10,1500})/.exec(location.hash);if(!m)return false;let j=null;try{j=sano(JSON.parse(d6(m[1])));}catch(e){}history.replaceState(null,'',location.pathname+location.search+'#acceso');if(!j)return false;I=j;try{sessionStorage.setItem(K,JSON.stringify(j));}catch(e){}loginMode=I.d?'crear':'unirme';return true;}
if(!toma())try{I=sano(JSON.parse(sessionStorage.getItem(K)||'null'));if(I)loginMode=I.d?'crear':'unirme';}catch(e){}
addEventListener('hashchange',()=>{if(/^#invitacion=/.test(location.hash)&&toma()&&!user){location.hash='#acceso';cloudLogin();}},true);
const fin=()=>{I=null;try{sessionStorage.removeItem(K);}catch(e){}};
window.VB_INV_LINK=o=>location.href.split('#')[0].split('?')[0]+'#invitacion='+b6(JSON.stringify(o));
/* texto del mensaje: corto, con el enlace solo en su renglón para que se pueda tocar */
window.VB_INV_TXT=(o,quien)=>`Hola${o.n?' '+o.n.split(' ')[0]:''}:\n\n${o.d?`Ya está listo el sistema de ${o.q}. Creá tu cuenta de dueño desde este enlace:`:`${quien||'El administrador'} te sumó al sistema de ${o.q}${o.p?' como '+o.p:''}. Creá tu cuenta desde este enlace:`}\n\n${VB_INV_LINK(o)}\n\nTu usuario es ${o.e}. Sólo tenés que elegir tu clave.\nEl enlace es personal, vale 14 días y se usa una sola vez. No lo reenvíes.\n\n${o.d?'Vincular Business · vincularbusiness.com.ar · WhatsApp 387 448-4132':o.q}`;

const ayuda=()=>{const L=$('#login .lg-help');if(!L)return;const em=$('#cl-em'),b=$('#login [data-act=cloudForgot]');if(!em||!b)return;
 L.innerHTML='<h2>Recuperar el ingreso</h2><p class="lg-note">Elegí tu caso.</p>';const mail=em.previousElementSibling;
 const A1=document.createElement('details');A1.className='iv-c';A1.innerHTML='<summary><span aria-hidden="true">🔑</span><span><b>Soy el dueño</b><small>Te mandamos un correo para elegir otra clave</small></span></summary><ol><li>Escribí tu correo y tocá el botón.</li><li>Abrí el correo y elegí una clave nueva.</li><li>Al entrar te pedimos tu <b>código de recuperación</b>, el que guardaste al crear la cuenta. Protege los datos de tu negocio.</li></ol>';
 if(mail&&mail.tagName==='LABEL')A1.append(mail);b.textContent='Enviarme el correo';A1.append(em,b);const p=document.createElement('p');p.className='lg-note';p.innerHTML=`¿No tenés el código? <a href="https://vincularbusiness.com.ar/portal/" target="_blank" rel="noopener">Pedí ayuda desde tu portal</a>. Comprobamos que sos vos antes de tocar nada.`;A1.append(p);
 const A2=document.createElement('details');A2.className='iv-c';A2.innerHTML='<summary><span aria-hidden="true">👥</span><span><b>Trabajo en el negocio</b><small>Tu clave la restablece el dueño</small></span></summary><p>Pedile al dueño que entre a <b>Usuarios y permisos</b> y toque <b>«Restablecer acceso»</b> al lado de tu nombre. Te pasa una clave temporal, entrás con tu correo y elegís la tuya. No perdés nada.</p>';
 [A1,A2].forEach(x=>x.addEventListener('toggle',()=>{if(x.open)(x===A1?A2:A1).open=false;}));L.append(A1,A2);};
function bienvenida(){const L=$('#login .lg-card');if(!L||!$('#cl-em')||!$('#cl-co'))return;
 const h=L.querySelector('.lg-id h1'),p=L.querySelector('.lg-id p'),n=I.n.split(' ')[0];if(h)h.textContent='¡Hola'+(n?', '+n:'')+'!';
 if(p)p.innerHTML=I.d?`Este es el sistema de <b>${esc(I.q)}</b>. Creá tu cuenta de dueño.`:`Te sumaron al equipo de <b>${esc(I.q)}</b>${I.p?' como <b>'+esc(I.p)+'</b>':''}.`;
 L.querySelectorAll('.lg-seg,.lg-note,.lg-quick,.lg-huella,.lg-or').forEach(x=>x.remove());
 const pone=(id,v)=>{const i=$('#'+id);if(!i)return;if(!i.value||id!=='cl-pw')i.value=v;i.hidden=true;const l=L.querySelector(`label[for="${id}"]`);if(l)l.hidden=true;};
 pone('cl-em',I.e);pone('cl-co',I.c);if(I.d)pone('cl-nm',I.q);
 const s=I.n.trim().split(/\s+/),fn=$('#cl-fn'),fa=$('#cl-fa');if(fn&&!fn.value)fn.value=s[0]||'';if(fa&&!fa.value)fa.value=s.slice(1).join(' ');
 const u=document.createElement('div');u.className='iv-u';u.innerHTML=`<span aria-hidden="true">✉️</span><span><small>Tu usuario</small><b>${esc(I.e)}</b></span>`;const d=L.querySelector('.lg-dos');if(d)d.before(u);
 const l=L.querySelector('label[for="cl-pw"]');if(l)l.textContent='Elegí tu clave (10 caracteres o más)';const b=$('#cl-go');if(b)b.textContent='Crear mi cuenta';
 const v=L.querySelector('.lg-back');if(v){v.textContent='Ya tengo cuenta';v.removeAttribute('href');v.setAttribute('role','button');v.tabIndex=0;v.dataset.act='ivYa';}
 const f=fn&&!fn.value?fn:$('#cl-pw');if(f)setTimeout(()=>f.focus(),60);}
A.ivYa=()=>{const e=I&&I.e;fin();loginMode='ingresar';cloudLogin();const i=$('#cl-em');if(i&&e)i.value=e;};
{const o=cloudLogin;cloudLogin=function(){const r=o.apply(this,arguments);try{if(loginMode==='ayuda')ayuda();else if(I&&!cl.recoveryToken&&(loginMode==='unirme'||loginMode==='crear'))bienvenida();}catch(e){console.warn('invitación',e&&e.message);}return r;};}
{const o=cloudSignInFlow;cloudSignInFlow=async function(){const r=await o.apply(this,arguments);if(cl.ready&&user)fin();return r;};}
const st=document.createElement('style');st.textContent=`.iv-u{display:flex;align-items:center;gap:12px;padding:12px 14px;margin:4px 0 14px;border-radius:14px;border:1px solid color-mix(in srgb,currentColor 16%,transparent);background:color-mix(in srgb,currentColor 4%,transparent);text-align:left}.iv-u small{display:block;opacity:.7;font-size:12.5px}.iv-u b{overflow-wrap:anywhere}
.lg-help h2{font-size:20px;margin:0 0 2px}.iv-c{border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:14px;margin:10px 0;text-align:left}.iv-c summary{display:flex;gap:12px;align-items:center;min-height:60px;padding:10px 14px;cursor:pointer;list-style:none}.iv-c summary::-webkit-details-marker{display:none}.iv-c summary>span:first-child{font-size:22px}.iv-c summary small{display:block;opacity:.72;font-size:13px}.iv-c summary::after{content:'▾';margin-left:auto;opacity:.6}.iv-c[open] summary::after{transform:rotate(180deg)}.iv-c>:not(summary){margin-left:14px!important;margin-right:14px!important}.iv-c>input,.iv-c>button{width:calc(100% - 28px)!important}.iv-c>:last-child{margin-bottom:14px!important}.iv-c ol{padding-left:20px;margin:0 14px 10px}.iv-c li{margin:5px 0}`;document.head.appendChild(st);
})();
