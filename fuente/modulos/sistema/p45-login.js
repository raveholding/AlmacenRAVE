/* ===== V27.64 · Acceso del equipo rediseñado (Almacén RAVE, nube) =====
   · Computadora: pantalla dividida 45/55 (formulario + panel visual). Tablet y celular: sólo el formulario, a pantalla completa (100dvh).
   · Pestañas «Ingresar / Crear comercio / Tengo invitación»; «¿Olvidaste tu clave?» queda como un único enlace bajo la contraseña.
   · Ingresar con Google, ojo para ver la contraseña, botón con indicador de carga, «← Volver al menú» y pie «Desarrollado por VINCULAR BUSINESS» (sin banner).
   · Mismos campos, ids y acciones de siempre (cl-em, cl-pw, cl-co, cl-nm, cloudGo, cloudMode…): el ingreso no cambia, sólo el diseño.
   · Colores: los del sistema (RAVE Noche, naranja #FF841A) y soporte claro/oscuro/sistema. Tipografía: la sans-serif del dispositivo (sin descargar fuentes).
   · Preparado para un futuro «Ingreso rápido con PIN» de cajeros: ver el comentario [PIN] más abajo. */
(function(){
const css=`
#login:has(.lgin){display:block;padding:0;min-height:100vh;min-height:100dvh;background:var(--lg-bg)}
.lgin{width:100%;--lg-bg:#0B0B0D;--lg-card:rgba(20,20,23,.82);--lg-bd:rgba(255,255,255,.09);--lg-tx:#F4F4F5;--lg-mu:#A1A1AA;--lg-ac:#FF841A;--lg-ac2:#FF9A42;--lg-on:#0B0B0D;--lg-in:#101013;--lg-er:#FF8A80;
 font-family:'Plus Jakarta Sans',Inter,Outfit,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--lg-tx);background:var(--lg-bg);min-height:100vh;min-height:100dvh;display:grid;grid-template-columns:1fr;position:relative}
html[data-theme=light] .lgin{--lg-bg:#F6F6F7;--lg-card:rgba(255,255,255,.92);--lg-bd:rgba(0,0,0,.10);--lg-tx:#18181B;--lg-mu:#52525B;--lg-ac:#E36A00;--lg-ac2:#F27A12;--lg-on:#fff;--lg-in:#fff;--lg-er:#B3261E}
.lgin *{box-sizing:border-box}
.lgin h1,.lgin h2{font-family:inherit}
.lg-form{display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:100vh;min-height:100dvh;padding:12px 18px 16px;gap:12px}
.lg-util{width:100%;max-width:440px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.lg-util .th-seg{margin:0}.lg-util .btn{min-height:36px}
.lg-card{width:100%;max-width:440px;background:var(--lg-card);border:1px solid var(--lg-bd);border-radius:18px;padding:24px 22px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 18px 50px rgba(0,0,0,.28)}
.lg-id{text-align:center;margin-bottom:14px}
.lg-id img{border-radius:12px;display:block;margin:0 auto 10px;height:56px;width:auto;max-width:180px;object-fit:contain;background:none;border:0;border-radius:0}
.lg-id h1{margin:0;font-size:24px;font-weight:650;letter-spacing:-.01em;color:var(--lg-tx)}
.lg-id p{margin:2px 0 0;font-size:14px;color:var(--lg-mu)}
.lg-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--lg-in);border:1px solid var(--lg-bd);border-radius:12px;padding:4px;margin:0 0 16px}
.lg-seg button{appearance:none;border:0;background:transparent;color:var(--lg-mu);font:inherit;font-size:13px;font-weight:600;min-height:40px;padding:6px 2px;border-radius:9px;cursor:pointer;transition:background .18s,color .18s}
.lg-seg button:hover{color:var(--lg-tx)}
.lg-seg button[aria-selected=true]{background:var(--lg-ac);color:var(--lg-on);box-shadow:0 2px 10px rgba(255,132,26,.28)}
.lgin label{display:block;font-size:13px;font-weight:600;color:var(--lg-mu);margin:12px 0 6px}
.lgin input{width:100%;height:48px;padding:0 14px;border-radius:10px;border:1px solid var(--lg-bd);background:var(--lg-in);color:var(--lg-tx);font:inherit;font-size:16px;transition:border-color .15s,box-shadow .15s}
.lgin input:focus{outline:none;border-color:var(--lg-ac);box-shadow:0 0 0 3px rgba(255,132,26,.25)}
.lg-pw{position:relative}.lg-pw input{padding-right:50px}
.lg-eye{position:absolute;right:4px;top:4px;width:40px;height:40px;border:0;border-radius:8px;background:transparent;color:var(--lg-mu);cursor:pointer;display:grid;place-items:center}
.lg-eye:hover{color:var(--lg-tx)}.lg-eye:focus-visible{outline:2px solid var(--lg-ac)}
.lg-aux{display:flex;justify-content:flex-end;margin:8px 0 2px}
.lgin a{color:var(--lg-ac);text-decoration:none;font-weight:600}.lgin a:hover{text-decoration:underline}
.lg-g .btn,.lg-g button{width:100%;min-height:48px;border-radius:10px;justify-content:center;background:transparent;border:1px solid var(--lg-bd);color:var(--lg-tx);margin:0}
.lg-or{display:flex;align-items:center;gap:10px;color:var(--lg-mu);font-size:13px;margin:14px 0 0}
.lg-or::before,.lg-or::after{content:"";flex:1;height:1px;background:var(--lg-bd)}
.lg-go{width:100%;height:48px;margin-top:16px;border:0;border-radius:10px;background:var(--lg-ac);color:var(--lg-on);font:inherit;font-size:16px;font-weight:700;cursor:pointer;transition:background .15s,transform .1s;position:relative}
.lg-go:hover{background:var(--lg-ac2)}.lg-go:active{transform:scale(.99)}
.lg-go:disabled{cursor:progress;opacity:.85;color:transparent}
.lg-go:disabled::after{content:"";position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;border:3px solid rgba(0,0,0,.25);border-top-color:var(--lg-on);border-radius:50%;animation:lgsp .7s linear infinite}
@keyframes lgsp{to{transform:rotate(360deg)}}
.lgin .merr{color:var(--lg-er);font-size:14px;margin-top:10px;min-height:0}.lgin .merr:empty{display:none}
.lg-back{display:block;text-align:center;margin-top:14px;font-size:14px}
.lg-help{font-size:14px;line-height:1.5;color:var(--lg-mu);background:var(--lg-in);border:1px solid var(--lg-bd);border-radius:12px;padding:12px 14px;margin:0 0 4px}
.lg-help b{color:var(--lg-tx)}.lg-help p{margin:0 0 8px}.lg-help p:last-child{margin:0}
.lg-note{font-size:13px;color:var(--lg-mu);margin:0 0 4px}
.lg-foot{width:100%;max-width:440px;text-align:center;font-size:12.5px;color:var(--lg-mu)}
.lg-foot b{color:var(--lg-tx);letter-spacing:.04em}
.lg-ic{display:flex;justify-content:center;gap:10px;margin-top:8px}
.lg-ic a{width:40px;height:40px;border-radius:10px;border:1px solid var(--lg-bd);display:grid;place-items:center;color:var(--lg-mu)}
.lg-ic a:hover{color:var(--lg-ac);border-color:var(--lg-ac);text-decoration:none}
.lg-show{display:none}
@media (max-width:767px){.lg-seg button{font-size:12px}.lg-util .th-seg button span,.lg-util .app-inst span{display:none}.lg-card{padding:20px 16px;border-radius:16px}.lg-form{padding:10px 14px 14px;gap:8px}.lg-id img{height:48px}.lg-id{margin-bottom:10px}}
@media (min-width:1024px){
 .lgin{grid-template-columns:45% 55%}
 .lg-form{height:100vh;overflow:auto}
 .lg-show{display:flex;position:relative;overflow:hidden;align-items:center;justify-content:center;padding:48px;background:radial-gradient(900px 600px at 70% 20%,rgba(255,132,26,.28),transparent 60%),radial-gradient(700px 500px at 20% 90%,rgba(255,132,26,.12),transparent 60%),linear-gradient(160deg,#17110B,#0B0B0D 60%)}
 .lg-show::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--lg-bg),transparent 30%);pointer-events:none}
 html[data-theme=light] .lg-show::before{display:none}
 .lg-sw{position:relative;max-width:520px;width:100%;color:#F4F4F5}
 .lg-sw h2{font-size:34px;line-height:1.15;margin:0 0 8px;font-weight:700;letter-spacing:-.02em;color:#fff}
 .lg-sw>p{margin:0 0 22px;color:#C9C9CE;font-size:16px}
 .lg-kp{display:grid;gap:12px}
 .lg-k{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
 .lg-k i{font-style:normal;font-size:26px;width:46px;height:46px;display:grid;place-items:center;border-radius:12px;background:rgba(255,132,26,.18)}
 .lg-k small{display:block;color:#A1A1AA;font-size:13px}.lg-k b{font-size:20px;color:#fff}
 .lg-k em{margin-left:auto;font-style:normal;font-size:13px;color:#7BE0A0;font-weight:700}
 .lg-ej{margin-top:14px;font-size:12px;color:#8B8B94}
}
@media (prefers-reduced-motion:reduce){.lgin *{transition:none!important;animation:none!important}}`;
const st=document.createElement('style');st.id='lg-css';st.textContent=css;document.head.appendChild(st);
const EYE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const pw=(id,ac)=>`<div class="lg-pw"><input id="${id}" type="password" autocomplete="${ac}" autocapitalize="none" spellcheck="false"><button type="button" class="lg-eye" data-act="lgEye" data-for="${id}" aria-label="Mostrar la contraseña" title="Mostrar u ocultar la contraseña">${EYE}</button></div>`;
A.lgEye=el=>{const i=document.getElementById(el.dataset.for);if(!i)return;const ver=i.type==='password';i.type=ver?'text':'password';el.setAttribute('aria-label',ver?'Ocultar la contraseña':'Mostrar la contraseña');el.style.color=ver?'var(--lg-ac)':'';i.focus();};
const WA='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.300 2.400 1.500.3.1.5.1.6-.1l.9-1.100c.2-.3.4-.2.6-.1l1.900.9c.3.1.5.2.5.3.1.2.1.8-.1 1.400z"/></svg>';
const WEB='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20"/></svg>';
const MAIL='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const foot=()=>`<footer class="lg-foot"><div>Desarrollado por <b>${VB.name}</b></div><div class="lg-ic"><a href="${vbWa('Hola Vincular Business! Necesito ayuda con el sistema.')}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp de Vincular Business" title="WhatsApp">${WA}</a>${VB.web?`<a href="${VB.web}" target="_blank" rel="noopener noreferrer" aria-label="Sitio web de Vincular Business" title="Web">${WEB}</a>`:''}<a href="mailto:${VB.mail}?subject=${encodeURIComponent('Soporte · '+(S.tenant.legal||'Almacén RAVE'))}" aria-label="Escribir a soporte técnico" title="Soporte">${MAIL}</a></div></footer>`;
const show=()=>`<aside class="lg-show" aria-hidden="true"><div class="lg-sw"><h2>Tu negocio, ordenado y a la vista</h2><p>Ventas, stock, clientes y caja en un solo lugar, desde la compu o el celular.</p><div class="lg-kp">
 <div class="lg-k"><i>💵</i><div><small>Ventas de hoy</small><b>$ 482.300</b></div><em>▲ 12%</em></div>
 <div class="lg-k"><i>🎁</i><div><small>Clientes del Club</small><b>1.248 socios</b></div><em>+9 hoy</em></div>
 <div class="lg-k"><i>📦</i><div><small>Control de stock y vencimientos</small><b>3 productos por reponer</b></div><em>Al día</em></div></div>
 <p class="lg-ej">Imagen de ejemplo del sistema.</p></div></aside>`;
loginHtml=function(mode,msg,pre){const em=esc((pre&&pre.email)||(cl.meta&&cl.meta.email)||'');
 const tab=(k,t)=>`<button type="button" role="tab" aria-selected="${mode===k||(k==='ingresar'&&mode==='ayuda')}" data-act="cloudMode" data-mode="${k}">${t}</button>`;
 const mail=`<label for="cl-em">Correo</label><input id="cl-em" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="${em}">`;
 let f='',btn=mode==='ingresar'?'Ingresar':'Continuar';
 if(mode==='ingresar'){const g=googleBtnHtml();f=`${g?`<div class="lg-g">${g}</div><div class="lg-or">o con tu correo</div>`:''}${mail}<label for="cl-pw">Contraseña</label>${pw('cl-pw','current-password')}<div class="lg-aux"><a href="#" data-act="cloudMode" data-mode="ayuda">¿Olvidaste tu clave?</a></div>`;}
 else if(mode==='crear')f=`<p class="lg-note">Para dueños. Vincular Business te da un <b>código de invitación</b> (se pide una sola vez).</p><label for="cl-nm">Nombre del comercio</label><input id="cl-nm" maxlength="80" autocomplete="organization">${mail}<label for="cl-pw">Contraseña (mínimo 10 caracteres)</label>${pw('cl-pw','new-password')}<label for="cl-co">Código de invitación de Vincular Business</label><input id="cl-co" autocomplete="off" autocapitalize="none">`;
 else if(mode==='unirme')f=`<p class="lg-note">Para el equipo. El administrador te da un <b>código de acceso</b> y tu correo queda invitado.</p><label for="cl-em">Correo (el mismo con el que te invitaron)</label><input id="cl-em" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="${em}"><label for="cl-pw">Elegí tu contraseña (mínimo 10 caracteres)</label>${pw('cl-pw','new-password')}<label for="cl-co">Código de acceso</label><input id="cl-co" autocomplete="off" autocapitalize="none">`;
 else{btn='';f=`<div class="lg-help"><p><b>¿Olvidaste tu contraseña?</b> Pedísela al <b>administrador de tu comercio</b> (no al soporte del desarrollador): en <b>Usuarios y permisos → Equipo</b> toca <b>«Restablecer acceso»</b> y te pasa una <b>clave temporal</b>. Entrás por «Ingresar» con tu correo y esa clave, y el sistema te pide elegir tu contraseña nueva. No perdés nada.</p>
  <p><b>Si sos el administrador:</b> escribí tu correo y pedí el correo para elegir otra; después usá tu <b>código de recuperación</b> (el que guardaste al crear el comercio) para volver a abrir los datos.</p></div>${mail}<button type="button" class="lg-go" data-act="cloudForgot" style="margin-top:12px">Enviarme un correo para elegir otra</button>${googleOn?'<p class="lg-note" style="margin-top:10px">También podés entrar con «Ingresar con Google» si tu Gmail está asociado.</p>':''}`;}
 /* [PIN] Futuro «Ingreso rápido con PIN (4 dígitos)» para cajeros en la compu del mostrador: sumar un 4.º botón en .lg-seg y un modo 'pin' acá, con el mismo contenedor. */
 return `<div class="lgin"><section class="lg-form"><div class="lg-util">${typeof appBtn==='function'?appBtn():'<span></span>'}<button type="button" class="btn sm bp-ic bp-th" data-act="bpTheme" aria-label="Cambiar tema claro u oscuro" title="Tema claro u oscuro" style="width:42px;height:42px;padding:0;display:inline-grid;place-items:center;font-size:20px;border-radius:12px;margin-left:auto">🌓</button></div>
 <div class="lg-card"><div class="lg-id"><img src="${window.LOGO_FINO||LOGO_MENU}" alt="RAVE"><h1>Acceso del equipo</h1><p>${esc(S.tenant.legal||'Sistema RAVE')}</p></div>
 <div class="lg-seg" role="tablist" aria-label="Cómo querés entrar">${tab('ingresar','Ingresar')}${tab('crear','Crear comercio')}${tab('unirme','Tengo invitación')}</div>
 ${f}<div class="merr" id="lerr" role="alert">${esc(msg||'')}</div>
 ${btn?`<button class="lg-go" data-act="cloudGo" data-mode="${mode}" id="cl-go">${btn}</button>`:''}
 <a class="lg-back" href="#menu">← Volver al menú</a></div>${foot()}</section>${show()}</div>`;};
})();
