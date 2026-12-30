/* ===== nc-a · Capa NC · Movimiento Inteligente: un solo usuario, con cuenta propia (sin nube) =====
   La primera vez que Nahuel abre el sistema crea su cuenta: nombre, correo de Gmail y su PIN (4 a 6 números).
   Se guarda en este equipo (no hay servidor ni Supabase). Como no hay nube que mande correos, el PIN se recupera
   con el correo y un CÓDIGO DE RECUPERACIÓN que se muestra una sola vez al crear la cuenta (y cada vez que se usa). */
(function(){
if(typeof isNC!=='function'||!isNC())return;
const okMail=m=>/^[a-z0-9._%+-]+@gmail\.com$/i.test(String(m||'').trim());
const okPin=p=>/^\d{4,6}$/.test(String(p||''));
const mkCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';try{crypto.getRandomValues(new Uint8Array(10)).forEach(x=>{s+=a[x%a.length];});}catch(e){for(let i=0;i<10;i++)s+=a[Math.floor(Math.random()*a.length)];}return s.slice(0,5)+'-'+s.slice(5);};
const norm=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const acct=()=>(S&&S.cfg&&S.cfg.ncCuenta)||null;
const box=h=>{const L=$('#login');L.hidden=false;L.innerHTML=`<div class="lgin nc-lg"><section class="lg-form"><div class="lg-util"><span></span>${typeof themeBtn==='function'?themeBtn():''}</div><div class="lg-card"><div class="lg-id"><img src="${LOGO_MENU}" alt="Movimiento Inteligente"></div>${h}</div><footer class="lg-foot">Desarrollado por <b>VINCULAR BUSINESS</b></footer></section></div>`;};
const err=m=>{const e=$('#ncerr');if(e)e.textContent=m||'';return false;};
function crear(){box(`<h1 style="text-align:center;font-size:22px;margin:0 0 6px;color:var(--lg-tx)">Creá tu cuenta</h1>
 <p class="lg-note" style="text-align:center">Sos el único usuario de este sistema. Elegí tu PIN: lo vas a usar cada vez que entres.</p>
 <label for="nc-n">Tu nombre</label><input id="nc-n" autocomplete="name" value="Nahuel Cornu">
 <label for="nc-m">Correo de Gmail</label><input id="nc-m" type="email" autocomplete="email" placeholder="tunombre@gmail.com">
 <label for="nc-p">PIN (4 a 6 números)</label><input id="nc-p" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
 <label for="nc-p2">Repetí el PIN</label><input id="nc-p2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
 <div class="merr" id="ncerr" role="alert"></div>
 <div class="row" style="margin-top:.8rem"><button class="lg-go" data-act="ncCrear">Crear mi cuenta</button></div>
 <p class="lg-note" style="margin-top:.8rem">Los datos quedan guardados en este equipo. Al terminar te damos un código para recuperar el PIN si lo olvidás.</p>`);
 $('#nc-p2').addEventListener('keydown',e=>{if(e.key==='Enter')A.ncCrear();});}
A.ncCrear=()=>{const n=val('nc-n').trim(),m=val('nc-m').trim().toLowerCase(),p=val('nc-p'),p2=val('nc-p2');
 if(n.length<2)return err('Escribí tu nombre.');if(!okMail(m))return err('Ingresá un correo de Gmail válido (termina en @gmail.com).');
 if(!okPin(p))return err('El PIN tiene que tener de 4 a 6 números.');if(p!==p2)return err('Los dos PIN no coinciden.');
 const code=mkCode();S.users=[{id:'u-adm',name:n,role:'admin',pin:p,email:m}];S.cfg=S.cfg||{};S.cfg.ncCuenta={email:m,rec:code,at:Date.now()};
 try{if(S.puestos&&S.puestos[0])S.puestos[0].holders=n;}catch(e){}
 try{audit('CUENTA_CREADA','Cuenta única creada con '+m);}catch(e){}save();mostrarCodigo(code,'¡Cuenta creada!');};
function mostrarCodigo(code,t){box(`<h1 style="text-align:center;font-size:22px;margin:0 0 6px;color:var(--lg-tx)">${esc(t)}</h1>
 <p class="lg-note" style="text-align:center">Guardá este código de recuperación (sacale una captura o anotalo). Sirve para volver a entrar si olvidás el PIN y <b>no se vuelve a mostrar</b>.</p>
 <div class="lg-help" id="nc-cod" style="text-align:center;color:var(--lg-tx);font-size:1.7rem;font-weight:700;letter-spacing:.12em;padding:1rem">${esc(code)}</div>
 <div class="row" style="margin-top:.8rem"><button class="lg-go" data-act="ncEntrar">Ya lo guardé · Entrar</button></div>`);}
A.ncEntrar=()=>{const u=S.users[0];if(!u)return;try{_sl.call(window);}catch(e){}const lu=$('#lu'),lp=$('#lp');if(lu&&lp){lu.value=u.id;lp.value=u.pin;A.login();}else{user=u;location.hash='#panel/ginicio';}};
function olvide(){box(`<h1 style="text-align:center;font-size:22px;margin:0 0 6px;color:var(--lg-tx)">Recuperar mi PIN</h1>
 <p class="lg-note" style="text-align:center">Ingresá tu correo de Gmail y el código de recuperación que te dimos al crear la cuenta.</p>
 <label for="nc-m">Correo de Gmail</label><input id="nc-m" type="email" autocomplete="email">
 <label for="nc-c">Código de recuperación</label><input id="nc-c" autocomplete="off" placeholder="XXXXX-XXXXX">
 <label for="nc-p">PIN nuevo (4 a 6 números)</label><input id="nc-p" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
 <div class="merr" id="ncerr" role="alert"></div>
 <div class="row" style="margin-top:.8rem"><button class="lg-go" data-act="ncReset">Cambiar mi PIN</button></div><div><a class="lg-back" href="#acceso" data-act="ncVolver">Volver</a></div>`);}
let fails=0;
A.ncReset=()=>{const a=acct();if(!a)return err('No hay cuenta creada.');if(fails>=5)return err('Demasiados intentos. Recargá la página y probá de nuevo.');
 const m=val('nc-m').trim().toLowerCase(),c=norm(val('nc-c')),p=val('nc-p');
 if(m!==a.email||c!==norm(a.rec)){fails++;return err('El correo o el código no coinciden.');}
 if(!okPin(p))return err('El PIN nuevo tiene que tener de 4 a 6 números.');
 const u=S.users[0];if(u)u.pin=p;const code=mkCode();a.rec=code;try{audit('PIN_RECUPERADO','PIN cambiado con el código de recuperación');}catch(e){}save();mostrarCodigo(code,'PIN cambiado');};
A.ncVolver=()=>{showLogin();};
A.ncOlvide=()=>olvide();
const _sl=showLogin;
showLogin=function(){if(!acct()){crear();return;}
 const r=_sl.apply(this,arguments);
 try{const L=$('#login');const q=L.querySelector('.lg-quick');if(q)q.remove();const d=L.querySelector('details.lg-man');if(d){d.open=true;const sm=d.querySelector('summary');if(sm)sm.remove();d.style.cssText='border:0;margin:0;padding:0';}
  L.querySelectorAll('.lg-note').forEach(p=>p.remove());const h=L.querySelector('.lg-id h1');if(h)h.textContent='Hola, '+(S.users[0]?String(S.users[0].name).split(' ')[0]:'')+'';
  const lu=L.querySelector('#lu');if(lu&&S.users[0]){lu.value=S.users[0].id;lu.style.display='none';const lb=L.querySelector('label[for=lu]');if(lb)lb.style.display='none';}
  const a=L.querySelector('[data-lgpin]');if(a){const n=a.cloneNode(true);n.removeAttribute('data-lgpin');n.dataset.act='ncOlvide';a.replaceWith(n);}
  const lp=L.querySelector('#lp');if(lp)setTimeout(()=>lp.focus(),50);
 }catch(e){}
 return r;};
})();
