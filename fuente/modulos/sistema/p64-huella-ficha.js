/* =====================================================================
   V27.92 · INGRESO CON HUELLA O ROSTRO + FICHA DEL USUARIO (nube)
   · En la pantalla de acceso aparecen las personas que ya usan ESTE equipo: se toca el nombre y se entra con huella, PIN o contraseña.
   · Huella / rostro / Windows Hello: llave de acceso del propio equipo (WebAuthn). La contraseña queda cifrada con una llave que sólo sale del
     lector cuando la persona se identifica (extensión PRF): ni la huella ni la llave se guardan ni viajan. Si el equipo no lo permite, no se
     ofrece a medias: queda el PIN. La contraseña de siempre sigue funcionando.
   · Ficha: nombre, apellido, celular (opcional) y correo de la cuenta. Se guarda cifrada en la nube (tabla fichas_usuario, 50-fichas-usuario.sql).
     El nombre corto con el que figura en cajas y ventas NO cambia.
   ===================================================================== */
(function(){
if(typeof loginHtml!=='function'||typeof cloudSignInFlow!=='function'||!window.__PIN)return;
const PIN=window.__PIN,BK=m=>'bio:'+String(m||'').toLowerCase(),EQ='eq-gente',te2=new TextEncoder(),td2=new TextDecoder();
const HU={L:[],sel:'',bio:false,pass:null,pt:0,nom:null,ficha:undefined,equipo:null};
const soporta=async()=>{try{return !!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());}catch(e){return false;}};
const aad=m=>te2.encode('bio|'+String(m).toLowerCase());
async function llave(prf,salt){const k=await crypto.subtle.importKey('raw',prf,'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:te2.encode('vb-huella')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function leer(id,ps){const c=await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id,transports:['internal']}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:ps}}}}});
 const x=c&&c.getClientExtensionResults().prf;return x&&x.results&&x.results.first?new Uint8Array(x.results.first):null;}
/* crea la llave de acceso y guarda la contraseña cifrada con ella */
async function crear(email,pass){const ps=rnd(32),c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:(S.tenant&&(S.tenant.legal||S.tenant.name))||'Sistema'},user:{id:rnd(16),name:email,displayName:cl.nombre||email},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
  authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},attestation:'none',timeout:60000,extensions:{prf:{eval:{first:ps}}}}});
 const id=new Uint8Array(c.rawId),x=c.getClientExtensionResults().prf;if(!x||(!x.enabled&&!x.results))throw new Error('SIN_PRF');
 const s=x.results&&x.results.first?new Uint8Array(x.results.first):await leer(id,ps);if(!s)throw new Error('SIN_PRF');
 const salt=rnd(16),iv=rnd(12),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(email)},await llave(s,salt),te2.encode(pass)));
 if(!await kvPut(BK(email),{v:1,id:b64(id),ps:b64(ps),salt:b64(salt),iv:b64(iv),ct:b64(ct),ts:Date.now()}))throw new Error('No se pudo guardar en este equipo.');}
async function abrir(email){const r=await kvGet(BK(email));if(!r)return null;const s=await leer(unb64(r.id),unb64(r.ps));if(!s)throw new Error('SIN_PRF');
 return td2.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(r.iv),additionalData:aad(email)},await llave(s,unb64(r.salt)),unb64(r.ct)));}
const errBio=e=>e&&(e.name==='NotAllowedError'||e.name==='AbortError')?'No se confirmó la huella. Probá de nuevo o usá tu contraseña.':e&&e.message==='SIN_PRF'?'Este equipo no permite el ingreso con huella de forma segura. Podés crear un PIN en Nube.':'No se pudo usar la huella en este equipo. Entrá con tu contraseña.';
/* ---------- pantalla de acceso ---------- */
async function cargar(){const r=await kvGet(EQ);HU.L=Array.isArray(r)?r:[];if(!HU.sel)HU.sel=(cl.meta&&cl.meta.email)||(HU.L[0]||{}).email||'';HU.bio=!!(HU.sel&&await kvGet(BK(HU.sel)))&&await soporta();}
const ROLN={admin:'Administrador',supervisor:'Supervisor',mostrador:'Mostrador',operador:'Operador',repartidor:'Repartidor',contador:'Contador'};
const DEDO='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 11v3a9 9 0 0 1-1.500 5M8 11a4 4 0 0 1 8 0v2a15 15 0 0 1-1 6M5 15v-4a7 7 0 0 1 12-5M19 10v3a18 18 0 0 1-.500 4M7.500 18.500A12 12 0 0 0 8 15"/></svg>';
const _lh=loginHtml;loginHtml=function(mode,msg,pre){let h=_lh(mode,msg,HU.sel&&!(pre&&pre.email)?Object.assign({},pre,{email:HU.sel}):pre);
 if(mode==='ingresar'){let b='';
  if(HU.L.length)b+=`<div class="lg-quick"><b>¿Quién sos?</b><div class="lg-qs">${HU.L.map(p=>`<button type="button" class="${p.email===HU.sel?'pri':''}" data-act="lgPersona" data-e="${esc(p.email)}" aria-pressed="${p.email===HU.sel}"><span>${esc(p.nombre||p.email)}</span><small>${esc(ROLN[p.rol]||'')}</small></button>`).join('')}</div></div>`;
  if(HU.bio)b+=`<button type="button" class="lg-go lg-huella" data-act="lgHuella" id="lg-hu">${DEDO}<span>Entrar con huella o rostro</span></button><div class="lg-or">o de otra forma</div>`;
  if(b)h=h.replace('<div class="lg-seg"','<div class="lg-seg lg-seg2"').replace(/(<div class="lg-seg[\s\S]*?<\/div>)/,(m)=>m+b);}
 if(mode==='unirme'||mode==='crear'){const n=HU.nom||{};h=h.replace(mode==='crear'?'<label for="cl-nm">':'<label for="cl-em">',m=>`<div class="lg-dos"><div><label for="cl-fn">Nombre</label><input id="cl-fn" maxlength="40" autocomplete="given-name" value="${esc(n.nombre||'')}"></div><div><label for="cl-fa">Apellido</label><input id="cl-fa" maxlength="40" autocomplete="family-name" value="${esc(n.apellido||'')}"></div></div>`+m);}
 return h;};
const _cl=cloudLogin;cloudLogin=function(msg){_cl.apply(this,arguments);const f0=JSON.stringify([HU.L,HU.sel,HU.bio]);cargar().then(()=>{const L=document.querySelector('#login:not([hidden])');if(L&&JSON.stringify([HU.L,HU.sel,HU.bio])!==f0&&!(document.activeElement&&/^cl-/.test(document.activeElement.id||'')&&document.activeElement.value))_cl(msg);}).catch(()=>{});};
A.lgPersona=async el=>{HU.sel=el.dataset.e;PIN.st.sel=PIN.st.mail=HU.sel;PIN.st.has=!!(await kvGet('pin:'+HU.sel));HU.bio=!!(await kvGet(BK(HU.sel)))&&await soporta();loginMode='ingresar';_cl('');const f=document.getElementById('lg-hu')||document.getElementById('cl-pin')||document.getElementById('cl-pw');if(HU.bio)A.lgHuella(document.getElementById('lg-hu'));else if(f)f.focus();};
let ocup=false;A.lgHuella=async el=>{if(ocup)return;ocup=true;const email=HU.sel;lerr('');if(el)el.disabled=true;
 try{let p;try{p=await abrir(email);}catch(e){lerr(errBio(e));return;}if(!p){HU.bio=false;return _cl('Este equipo no tiene tu huella. Entrá con tu contraseña.');}
  try{await cloudSignInFlow(email,p,{});}catch(e){const m=errTxt(e);if(/contrase|incorrect|credencial|invalid/i.test(m)){await kvDel(BK(email));HU.bio=false;_cl('Tu contraseña cambió: entrá con la nueva y activá la huella otra vez.');}else lerr(m);}
 }finally{ocup=false;if(el&&el.isConnected)el.disabled=false;}};
{const _g=A.cloudGo;A.cloudGo=function(el){const m=el&&el.dataset.mode;if(m==='unirme'||m==='crear'){const n=val('cl-fn').trim(),a=val('cl-fa').trim();if(n.length<2||a.length<2)return lerr('Completá tu nombre y tu apellido.');HU.nom={nombre:n,apellido:a};}return _g.apply(this,arguments);};}
/* ---------- al entrar: recordar a la persona, ofrecer huella y pedir la ficha una vez ---------- */
const _sf=cloudSignInFlow;cloudSignInFlow=async function(email,pass,opts){const r=await _sf.apply(this,arguments);if(!cl.ready||!user)return r;
 try{const L=((await kvGet(EQ))||[]).filter(x=>x.email!==cl.email);L.unshift({email:cl.email,nombre:cl.nombre,rol:cl.rol,ts:Date.now()});HU.L=L.slice(0,8);HU.sel=PIN.st.sel=cl.email;await kvPut(EQ,HU.L);}catch(e){}
 HU.pass=pass&&!cl.passReset&&typeof pass==='string'&&pass.length>5&&!(opts&&(opts.google||opts.rawDek))?pass:null;clearTimeout(HU.pt);HU.pt=setTimeout(()=>{HU.pass=null;},180000);HU.ficha=undefined;setTimeout(despues,1200);return r;};
{const _o=A.logout;A.logout=function(){HU.pass=null;HU.ficha=undefined;HU.equipo=null;return _o.apply(this,arguments);};}
async function despues(){const uid=cl.uid;if(!user||document.querySelector('#modal-root .ov'))return;
 if(HU.nom&&cl.online){const n=HU.nom;HU.nom=null;try{await fGuardar({nombre:n.nombre,apellido:n.apellido,cel:''});}catch(e){HU.nom=n;}}
 const f=await fLeer();if(cl.uid!==uid||!user)return;if(f===null&&!await kvGet('ficha-no:'+uid)){fModal(true);return;}ofrecer();}
async function ofrecer(){if(!HU.pass||!user||document.querySelector('#modal-root .ov')||await kvGet('bio-no:'+cl.uid)||await kvGet(BK(cl.email))||!await soporta())return;const email=cl.email;
 const w=modal('¿Entrar con huella la próxima vez?',`<p style="margin-top:0">En este equipo vas a poder entrar con tu huella, tu rostro o Windows Hello, sin escribir la contraseña.</p><p class="sm mut">Activalo sólo si las huellas guardadas en este equipo son tuyas. La huella no sale del equipo.</p>`,{okText:'Activar huella',cancelText:'Ahora no',onOk:async w=>{const p=HU.pass;if(!p||cl.email!==email){toast('Pasó mucho tiempo: activala desde Nube.',1);return true;}
   try{await crear(email,p);HU.pass=null;audit('HUELLA_ACTIVADA','en este equipo');toast('Listo: la próxima vez entrás con tu huella.');return true;}catch(e){if(e&&e.message==='SIN_PRF')await kvPut('bio-no:'+cl.uid,1);w._err(errBio(e));return false;}}});
 w.addEventListener('click',e=>{if(e.target.closest('[data-m="x"]'))kvPut('bio-no:'+cl.uid,1);});}
A.bioSet=async()=>{if(!cl.uid||!cl.dekWrap)return toast('Primero ingresá a tu cuenta.',1);if(!await soporta())return toast('Este equipo no tiene huella, rostro ni Windows Hello activado. Podés usar un PIN.',1);
 const pass=await askText('Entrar con huella','Tu contraseña actual (se pide una sola vez)',{secret:true,ok:'Seguir'});if(!pass)return;try{await unwrapDek(cl.dekWrap,pass);}catch(e){return toast('Esa no es tu contraseña.',1);}
 try{await crear(cl.email,pass);HU.bio=true;await kvDel('bio-no:'+cl.uid);audit('HUELLA_ACTIVADA','en este equipo');toast('Listo: la próxima vez entrás con tu huella.');rerender();}catch(e){toast(errBio(e),1);}};
A.bioDel=async()=>{await kvDel(BK(cl.email));HU.bio=false;audit('HUELLA_QUITADA','en este equipo');toast('Este equipo ya no entra con tu huella.');rerender();};
A.eqOlvidar=async()=>{const m=cl.email;await kvPut(EQ,((await kvGet(EQ))||[]).filter(x=>x.email!==m));await kvDel(BK(m));await kvDel('pin:'+m.toLowerCase());HU.sel='';PIN.st.sel='';HU.bio=false;PIN.st.has=false;audit('EQUIPO_OLVIDADO','');toast('Tu nombre, tu huella y tu PIN ya no figuran en este equipo.');rerender();};
/* ---------- ficha ---------- */
const fAad=u=>'ficha|'+cl.comercio.id+'|'+u;
async function fLeer(){if(HU.ficha!==undefined)return HU.ficha;if(!cl.online||!cl.ready)return undefined;try{const r=await sel('fichas_usuario?select=ficha&comercio_id=eq.'+cl.comercio.id+'&usuario_id=eq.'+cl.uid);HU.ficha=r&&r[0]?await openJ(r[0].ficha,cl.dek,fAad(cl.uid)):null;}catch(e){return undefined;}return HU.ficha;}
async function fGuardar(d){const f={nombre:d.nombre,apellido:d.apellido,cel:d.cel||'',correo:cl.email};
 await hreq('/rest/v1/fichas_usuario?on_conflict=comercio_id,usuario_id',{method:'POST',body:{comercio_id:cl.comercio.id,usuario_id:cl.uid,ficha:await sealJ(f,cl.dek,fAad(cl.uid)),actualizado:new Date().toISOString()},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});HU.ficha=f;HU.equipo=null;audit('FICHA_USUARIO','ficha guardada');}
function fModal(primera){const f=HU.ficha||{};const w=modal(primera?'Completá tu ficha':'Mi ficha',`${primera?'<p style="margin-top:0">Es una sola vez. La ve sólo el administrador.</p>':''}<div class="grid g2"><div><label for="fu-n">Nombre</label><input id="fu-n" maxlength="40" autocomplete="given-name" value="${esc(f.nombre||cl.nombre||'')}"></div><div><label for="fu-a">Apellido</label><input id="fu-a" maxlength="40" autocomplete="family-name" value="${esc(f.apellido||'')}"></div></div>
 <label for="fu-m">Correo</label><input id="fu-m" value="${esc(cl.email)}" readonly aria-describedby="fu-mh"><p class="sm mut" id="fu-mh">Es el correo con el que entrás.</p><label for="fu-c">Celular (opcional)</label><input id="fu-c" type="tel" inputmode="tel" maxlength="30" autocomplete="tel" value="${esc(f.cel||'')}">`,
 {okText:'Guardar',cancelText:primera?'Ahora no':'Cancelar',onOk:async w=>{const n=val('fu-n').trim(),a=val('fu-a').trim(),c=val('fu-c').trim();if(n.length<2||a.length<2){w._err('Completá nombre y apellido.');return false;}if(c&&c.replace(/\D/g,'').length<8){w._err('Revisá el celular.');return false;}
  try{await fGuardar({nombre:n,apellido:a,cel:c});toast('Ficha guardada');if(primera)setTimeout(ofrecer,300);else rerender();return true;}catch(e){w._err(errTxt(e));return false;}}});
 if(primera)w.addEventListener('click',e=>{if(e.target.closest('[data-m="x"]')){kvPut('ficha-no:'+cl.uid,1);setTimeout(ofrecer,300);}});return w;}
A.fichaMia=async()=>{const f=await fLeer();if(f===undefined)return toast('Sin conexión: probá cuando vuelva internet.',1);fModal(false);};
async function fEquipo(){const b=document.getElementById('fu-eq');if(!b)return;try{const r=await sel('fichas_usuario?select=usuario_id,ficha&comercio_id=eq.'+cl.comercio.id),m=await sel('miembros?select=usuario_id,nombre,rol,email&comercio_id=eq.'+cl.comercio.id);const F={};for(const x of r||[]){try{F[x.usuario_id]=await openJ(x.ficha,cl.dek,fAad(x.usuario_id));}catch(e){}}
  b.innerHTML=(m||[]).map(x=>{const f=F[x.usuario_id];return`<div class="row" style="padding:.5rem 0;border-top:1px solid var(--line)"><div class="sp"><b>${esc(f?f.nombre+' '+f.apellido:x.nombre||x.email)}</b><br><span class="sm mut">${esc(x.email||'')}${f&&f.cel?' · '+esc(f.cel):''}</span></div><span class="tag ${f?'ok':'warn'}">${f?esc(ROLN[x.rol]||x.rol):'Falta completar'}</span></div>`;}).join('');}catch(e){b.textContent='No se pudieron cargar las fichas: '+errTxt(e);}}
{const c=UI_HOOK.usersCard,a=UI_HOOK.usersAfter;UI_HOOK.usersCard=function(){return (cl.rol==='admin'?'<div class="card" style="margin-top:1rem"><h3>Fichas del equipo</h3><div id="fu-eq" class="sm mut">Cargando…</div></div>':'')+(c?c.apply(this,arguments):'');};UI_HOOK.usersAfter=function(){fEquipo();return a?a.apply(this,arguments):undefined;};}
const nb=SCREENS.nube;if(nb){const _r=nb.render;nb.render=function(){const h=_r.apply(this,arguments);if(typeof h!=='string')return h;const t=HU.bio&&HU.sel===cl.email;return h.replace('<button class="btn" data-act="nbPass">',`<button class="btn" data-act="${t?'bioDel':'bioSet'}">${t?'Quitar huella de este equipo':'Entrar con huella'}</button><button class="btn" data-act="fichaMia">Mi ficha</button><button class="btn" data-act="eqOlvidar">Olvidarme en este equipo</button><button class="btn" data-act="nbPass">`);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#side .bp-user .bp-av,#side .bp-user .bp-nm');if(b&&cl.ready)A.fichaMia();});
const st=document.createElement('style');st.textContent=`.lg-quick{margin:0 0 14px}.lg-quick>b{display:block;font-size:14px;margin:0 0 10px;color:var(--lg-tx)}.lg-qs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lg-qs button{font:inherit;text-align:left;display:grid;gap:2px;padding:11px 12px;min-height:56px;border-radius:12px;border:1px solid var(--lg-bd);background:var(--lg-in);color:var(--lg-tx);cursor:pointer}.lg-qs button span{font-weight:700;font-size:14.5px}.lg-qs button small{font-size:12px;color:var(--lg-mu)}
.lg-qs button:hover,.lg-qs button:focus-visible{border-color:var(--lg-ac);outline:none}.lg-qs button.pri{background:var(--lg-ac);border-color:var(--lg-ac);color:var(--lg-on)}.lg-qs button.pri small{color:var(--lg-on);opacity:.85}
.lg-huella{display:flex!important;align-items:center;justify-content:center;gap:10px;height:52px!important;margin-top:0!important}.lg-huella:disabled svg,.lg-huella:disabled span{opacity:0}.lg-dos{display:grid;grid-template-columns:1fr 1fr;gap:10px}#side .bp-av,#side .bp-nm{cursor:pointer}`;document.head.appendChild(st);
cargar().catch(()=>{});window.__HU={HU,crear,abrir,soporta,cargar,fGuardar,fLeer};
})();
