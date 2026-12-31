/* ===== V27.66 · Acceso del equipo (demos con usuario y PIN): mismo diseño que Almacén RAVE (V27.64) =====
   · Pantalla dividida en la computadora (formulario + panel con números de ejemplo); en tablet y celular, sólo el formulario.
   · Usuario y PIN con «ojo», botón Ingresar grande, «← Volver al menú», pie «Desarrollado por VINCULAR BUSINESS» con WhatsApp,
     web y correo (sin banner). Claro / oscuro / sistema.
   · Demo: los usuarios de prueba son botones que completan usuario y PIN de un toque.
   · Mismos ids y acciones de siempre (#lu, #lp, #lerr, data-act=login): el ingreso no cambia, sólo el diseño. */
(function(){
if(typeof showLogin!=='function'||(window.RAVE_BUILD&&window.RAVE_BUILD.variant==='cliente'))return;
const css=`
#login:has(.lgin):not([hidden]){display:block;padding:0;min-height:100vh;min-height:100dvh;background:var(--lg-bg)}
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
@media (prefers-reduced-motion:reduce){.lgin *{transition:none!important;animation:none!important}}
#login .lg-card{padding:20px 20px 18px}#login .lg-id{margin-bottom:12px}#login .lg-id img{height:44px}#login .lg-id h1{font-size:22px}
.lg-quick>b{display:block;font-size:14px;margin:0 0 10px;color:var(--lg-tx)}
.lg-qs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lg-qs button{font:inherit;text-align:left;display:grid;gap:2px;padding:11px 12px;border-radius:12px;border:1px solid var(--lg-bd);background:var(--lg-in);color:var(--lg-tx);cursor:pointer;transition:border-color .15s,background .15s}
.lg-qs button span{font-weight:700;font-size:14.5px}.lg-qs button small{font-size:12px;color:var(--lg-mu);line-height:1.3}
.lg-qs button:hover,.lg-qs button:focus-visible{border-color:var(--lg-ac);outline:none}
.lg-qs button.pri{background:var(--lg-ac);border-color:var(--lg-ac);color:var(--lg-on)}.lg-qs button.pri small{color:var(--lg-on);opacity:.8}
.lg-qn{margin:8px 0 0;font-size:12px;color:var(--lg-mu);text-align:center}
.lg-man{margin-top:12px;border-top:1px solid var(--lg-bd);padding-top:8px}.lg-man summary{cursor:pointer;font-size:13.5px;font-weight:600;color:var(--lg-mu);padding:6px 0;list-style:none;text-align:center}
.lg-man summary::-webkit-details-marker{display:none}.lg-man summary::after{content:' ▾'}.lg-man[open] summary::after{content:' ▴'}
@media (max-width:420px){.lg-qs{grid-template-columns:1fr}}
.lg-demo{margin:16px 0 0;padding:12px 0 0;border-top:1px solid var(--lg-bd)}
.lg-demo>b{display:block;font-size:12.5px;color:var(--lg-mu);font-weight:600;margin-bottom:8px}
.lg-us{display:flex;flex-wrap:wrap;gap:6px}
.lg-us button{font:inherit;font-size:13px;font-weight:600;padding:7px 11px;border-radius:999px;border:1px solid var(--lg-bd);background:var(--lg-in);color:var(--lg-tx);cursor:pointer}
.lg-us button:hover,.lg-us button.on{border-color:var(--lg-ac);color:var(--lg-ac)}
.lg-card .lbox{all:unset;display:block}
.lg-card .vb-rst-login{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0 0}
.lg-card .vb-rst{font-size:12.5px;width:auto!important;margin:0!important;padding:.45rem .7rem!important}
.lgin select{width:100%;height:48px;padding:0 14px;border-radius:10px;border:1px solid var(--lg-bd);background:var(--lg-in);color:var(--lg-tx);font:inherit;font-size:16px}
#login:has(.lgin):not([hidden]){display:block!important;padding:0!important;background:var(--lg-bg)}#login[hidden]{display:none!important}`;
if(!document.getElementById('lg-css')){const st=document.createElement('style');st.id='lg-css';st.textContent=css;document.head.appendChild(st);}
else{const st=document.createElement('style');st.id='lg-css2';st.textContent=css.slice(css.indexOf('.lg-demo'));document.head.appendChild(st);}
const EYE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
if(!A.lgEye)A.lgEye=el=>{const i=document.getElementById(el.dataset.for);if(!i)return;const v=i.type==='password';i.type=v?'text':'password';el.style.color=v?'var(--lg-ac)':'';i.focus();};
const WA='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>';
const WEB='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20"/></svg>';
const MAIL='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const V=(typeof VB==='object'&&VB)||{name:'VINCULAR BUSINESS',wa:'5493874484132',mail:'vincularbusiness@gmail.com',web:'https://www.vincularbusiness.com.ar/'};
const wa=t=>'https://wa.me/'+String(V.wa||'5493874484132').replace(/\D/g,'')+'?text='+encodeURIComponent(t);
const foot=()=>`<footer class="lg-foot"><div>Desarrollado por <b>${esc(V.name||'VINCULAR BUSINESS')}</b></div><div class="lg-ic"><a href="${wa('Hola Vincular Business! Quiero información sobre el sistema.')}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp de Vincular Business" title="WhatsApp">${WA}</a>${V.web?`<a href="${V.web}" target="_blank" rel="noopener noreferrer" aria-label="Sitio web de Vincular Business" title="Web">${WEB}</a>`:''}<a href="mailto:${esc(V.mail||'')}" aria-label="Correo de Vincular Business" title="Correo">${MAIL}</a></div></footer>`;
const money=n=>'$ '+Math.round(n).toLocaleString('es-AR');
function kpis(){let v=0,c=0,st=0;try{const d0=new Date();d0.setHours(0,0,0,0);v=(S.sales||[]).filter(s=>s.status==='ok'&&s.ts>=+d0).reduce((a,s)=>a+s.total,0)/100;c=(S.customers||[]).length;st=(S.products||[]).filter(p=>p.active!==false&&p.unit!=='kg'&&typeof p.stock==='number'&&p.stock<=5&&!p.kit).length;}catch(e){}
 return [['💵','Ventas de hoy',v?money(v):'$ 482.300','▲ al día'],['⭐','Clientes del Club',(c||1248).toLocaleString('es-AR')+' clientes','Club activo'],['📦','Stock y vencimientos',st?st+' productos por reponer':'Todo en orden','Al día']];}
const show=()=>`<aside class="lg-show" aria-hidden="true"><div class="lg-sw"><h2>Tu negocio, ordenado y a la vista</h2><p>Ventas, stock, clientes y caja en un solo lugar, desde la compu o el celular.</p><div class="lg-kp">${kpis().map(k=>`<div class="lg-k"><i>${k[0]}</i><div><small>${k[1]}</small><b>${esc(k[2])}</b></div><em>${esc(k[3])}</em></div>`).join('')}</div><p class="lg-ej">Datos de esta demo.</p></div></aside>`;
const _sl=showLogin;
showLogin=function(){const r=_sl.apply(this,arguments);try{const L=document.getElementById('login');const lu=L&&L.querySelector('#lu');if(!lu||L.querySelector('.lgin'))return r;
  const box=L.querySelector('.lbox')||L;const img=box.querySelector('img');const logo=img?img.getAttribute('src'):'';
  const ps=[...box.querySelectorAll('p')].map(p=>p.textContent.trim());const hint=ps.find(t=>/\d{4}/.test(t)&&/usuario|prueba|demo/i.test(t))||'';
  const opts=[...lu.options].map(o=>({v:o.value,t:o.textContent.trim()}));
  /* «Nombre · 1234 / Otro · 0000» → botones que completan usuario y PIN */
  const pares=[];const h2=hint.replace(/^[\s\S]*?(prueba|usuarios)[^:]*:/i,'');
  h2.replace(/([^\d\/·:|]+?)\s*[·:\-]?\s*(\d{4})\b/g,(m,n,pin)=>{n=n.replace(/^[\s,;.\-]+|[\s,;.\-]+$/g,'');if(!n)return m;const k=n.toLowerCase().split(/[ ,(]/)[0];
   const o=opts.find(x=>x.t.toLowerCase().startsWith(k))||opts.find(x=>x.t.toLowerCase().includes(k));if(o&&!pares.some(p=>p.v===o.v))pares.push({v:o.v,t:n.length>26?o.t.split(/[·(]/)[0].trim():n,pin});return m;});
  const nom=(typeof S==='object'&&S&&S.tenant&&(S.tenant.name||S.tenant.legal))||'';
  /* sólo los usuarios que tienen pantallas en esta demo (un repartidor sin reparto no tiene nada para ver) */
  const U=id=>((typeof S==='object'&&S&&S.users)||[]).find(u=>String(u.id)===String(id));
  const VC=window.__lgVis||(window.__lgVis={});const vis=id=>{if(id in VC)return VC[id];const u=U(id);if(!u||typeof SCREENS!=='object'||typeof uxVis!=='function')return 1;let n=0;const prev=user;try{user=u;n=Object.keys(SCREENS).filter(k=>{try{return uxVis(k);}catch(e){return false;}}).length;}catch(e){n=1;}user=prev;if(!prev)VC[id]=n;return n;};
  const ROL={admin:'Ve y configura todo el sistema',supervisor:'Caja, stock, clientes y equipo',mostrador:'Vender, cobrar y caja',operador:'Vender y cobrar',cajero:'Vender, cobrar y caja',caja:'Vender, cobrar y caja',repartidor:'Sus repartos y la hoja de ruta',empleado:'Su portal: fichadas, turnos y recibos',contador:'Reportes, finanzas y contabilidad',preventista:'Pedidos y cobranza en la calle',mozo:'Mesas y pedidos del salón',moza:'Mesas y pedidos del salón',barra:'Pedidos de la barra',barista:'Pedidos de la barra',cocina:'Comandas de la cocina',deposito:'Armado de pedidos y stock',recepcion:'Turnos, agenda y cobros',terapeuta:'Su agenda y sus clientes',medico:'Su agenda e historias clínicas',profesional:'Su agenda y sus clientes',encargado:'Su sucursal: caja, turnos y equipo'};
  const rolDe=id=>{const u=U(id);const r=String(u&&u.role||'').toLowerCase();return ROL[r]||Object.entries(ROL).find(([k])=>r.includes(k))?.[1]||'';};
  const P2=pares.filter(p=>vis(p.v)>0);
  L.innerHTML=`<div class="lgin"><section class="lg-form"><div class="lg-util">${typeof appBtn==='function'?appBtn():'<span></span>'}<button type="button" class="btn sm bp-ic bp-th" data-act="bpTheme" aria-label="Cambiar tema claro u oscuro" title="Tema claro u oscuro" style="width:42px;height:42px;padding:0;display:inline-grid;place-items:center;font-size:20px;border-radius:12px;margin-left:auto">🌓</button></div>
   <div class="lg-card"><div class="lg-id">${logo?`<img src="${logo}" alt="">`:''}<h1>Acceso del equipo</h1><p>${esc(nom)}</p></div>
   ${P2.length?`<div class="lg-quick"><b>Elegí con qué usuario querés probar</b><div class="lg-qs">${P2.map((p,i)=>`<button type="button" class="${i?'':'pri'}" data-lgu="${esc(p.v)}" data-pin="${p.pin}"><span>${esc(p.t)}</span><small>${esc(rolDe(p.v))}</small></button>`).join('')}</div><p class="lg-qn">Entrás con un toque · cada usuario ve sólo lo de su puesto</p></div><details class="lg-man"><summary>Ingresar con usuario y PIN</summary>`:''}
   <label for="lu">Usuario</label><select id="lu">${opts.map(o=>`<option value="${esc(o.v)}">${esc(o.t)}</option>`).join('')}</select>
   <label for="lp">PIN</label><div class="lg-pw"><input id="lp" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN"><button type="button" class="lg-eye" data-act="lgEye" data-for="lp" aria-label="Mostrar el PIN" title="Mostrar u ocultar el PIN">${EYE}</button></div>
   <div class="lg-aux"><a href="#" data-lgpin="1">¿Olvidaste tu PIN?</a></div>
   <div class="merr" id="lerr" role="alert"></div>
   <button class="lg-go" data-act="login">Ingresar</button>
   ${P2.length?'</details><div class="merr" id="lerr2" role="alert"></div>':(hint?`<p class="lg-note" style="margin-top:12px">${esc(hint)}</p>`:'')}
   <div class="lbox"></div><a class="lg-back" href="#menu">← Volver al menú</a></div>${foot()}</section>${show()}</div>`;
  const fp=L.querySelector('[data-lgpin]');if(fp)fp.addEventListener('click',e=>{e.preventDefault();const m=L.querySelector('#lerr');if(m)m.textContent='Pedile tu PIN al administrador del comercio: lo cambia en Usuarios y permisos.';});
  const lp=L.querySelector('#lp');lp.addEventListener('keydown',e=>{if(e.key==='Enter')A.login();});
  L.querySelectorAll('[data-lgu]').forEach(b=>b.addEventListener('click',()=>{L.querySelector('#lu').value=b.dataset.lgu;lp.value=b.dataset.pin;L.querySelectorAll('[data-lgu]').forEach(x=>x.classList.toggle('on',x===b));A.login();
   setTimeout(()=>{const le=document.getElementById('lerr'),l2=document.getElementById('lerr2');if(l2&&le&&le.textContent)l2.textContent=le.textContent;},60);}));
 }catch(e){console.warn('login',e&&e.message);}return r;};
})();
