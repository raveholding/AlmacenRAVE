/* ===== V27.65 · Ingreso con PIN o con clave (Almacén RAVE, nube) =====
   · En «Nube → PIN de este equipo» cada persona crea un PIN de 4 a 8 números para ESTE equipo (pide la contraseña una sola vez).
   · En la pantalla de acceso, si el equipo tiene PIN, aparece «Ingresar con PIN»; la contraseña sigue funcionando igual abajo.
   · El PIN no reemplaza a la contraseña en la nube: abre, sólo en este equipo, la contraseña guardada cifrada (PBKDF2 200.000 vueltas + llave
     del equipo que no se puede exportar). A los 5 PIN equivocados se borra y hay que entrar con la contraseña. Si cambia la contraseña, el PIN deja de servir.
   · «Cerrar sesión» no borra el PIN (para eso está); «Quitar PIN» o «Olvidar equipo» sí. */
(function(){
if(typeof loginHtml!=='function'||typeof cloudSignInFlow!=='function'||typeof kdfKey!=='function')return;
const PN={has:false,mail:'',max:5};
const kk=m=>'pin:'+String(m||'').toLowerCase();
const pinOk=p=>/^\d{4,8}$/.test(String(p||''));
async function devKey(){let r=await kvGet('pin-dev');if(!r||!r.key){const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);r={key};await kvPut('pin-dev',r);}return r.key;}
const aad=m=>te.encode('pin|'+String(m).toLowerCase());
async function pinSave(email,pass,pin){
 const salt=rnd(16),iv=rnd(12),iv2=rnd(12),it=200000;const k=await kdfKey(pin,salt,it);
 const inner=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(email)},k,te.encode(pass)));
 const dk=await devKey();const outer=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv2,additionalData:aad(email)},dk,inner));
 await kvPut(kk(email),{v:1,email:String(email).toLowerCase(),salt:b64(salt),it,iv:b64(iv),iv2:b64(iv2),ct:b64(outer),fails:0,ts:Date.now()});}
/* devuelve {pass} o {err:'mal'|'bloq'|'nada', left} */
async function pinOpen(email,pin){
 const r=await kvGet(kk(email));if(!r)return{err:'nada'};
 if(!pinOk(pin))return{err:'mal',left:Math.max(0,PN.max-(r.fails||0))};
 try{const dk=await devKey();
  const inner=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(r.iv2),additionalData:aad(email)},dk,unb64(r.ct)));
  const k=await kdfKey(pin,unb64(r.salt),r.it);
  const pass=td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(r.iv),additionalData:aad(email)},k,inner));
  if((r.fails||0)){r.fails=0;await kvPut(kk(email),r);}
  return{pass};
 }catch(e){r.fails=(r.fails||0)+1;if(r.fails>=PN.max){await kvDel(kk(email));return{err:'bloq',left:0};}await kvPut(kk(email),r);return{err:'mal',left:PN.max-r.fails};}}
const td=new TextDecoder();
async function pinLoad(){const m=PN.sel||(cl.meta&&cl.meta.email)||''; /* V27.92: PN.sel = persona elegida en la pantalla de acceso */PN.mail=m;PN.has=!!(m&&await kvGet(kk(m)));return PN.has;}
/* ---- pantalla de acceso ---- */
const _lh=loginHtml;
loginHtml=function(mode,msg,pre){let h=_lh(mode,msg,pre);
 if(mode!=='ingresar'||!PN.has)return h;
 const blk=`<div class="lg-pin" style="margin:.2rem 0 .7rem"><label for="cl-pin">PIN de este equipo</label><input id="cl-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="••••">
 <button type="button" class="lg-go" data-act="pinGo" id="pin-go" style="margin-top:.5rem;width:100%">Ingresar con PIN</button><div class="lg-or" style="text-align:center;margin:.7rem 0 .2rem;opacity:.7;font-size:.85rem">o con tu contraseña</div></div>`;
 return h.replace('<label for="cl-em">',blk.replace('class="lg-pin"','class="lg-pin" data-pin="1"')+'<label for="cl-em">');};
const _cl=cloudLogin;
cloudLogin=function(msg){_cl(msg);const was=PN.has;pinLoad().then(h=>{if(h!==was&&document.querySelector('#login:not([hidden])'))_cl(msg);}).catch(()=>{});};
A.pinGo=async el=>{const email=(PN.mail||val('cl-em')||'').trim().toLowerCase(),pin=val('cl-pin');lerr('');
 if(!pinOk(pin))return lerr('El PIN son de 4 a 8 números.');
 el.disabled=true;
 try{const r=await pinOpen(email,pin);
  if(r.err==='bloq'){PN.has=false;cloudLogin('Demasiados PIN equivocados: entrá con tu contraseña y creá el PIN de nuevo.');return;}
  if(r.err==='nada'){PN.has=false;return cloudLogin('Este equipo no tiene PIN. Entrá con tu contraseña.');}
  if(r.err)return lerr('PIN incorrecto. Te quedan '+r.left+' intento'+(r.left===1?'':'s')+'.');
  try{await cloudSignInFlow(email,r.pass,{});}
  catch(e){const m=errTxt(e);if(/contrase|incorrect|credencial|invalid/i.test(m)){await kvDel(kk(email));PN.has=false;cloudLogin('Tu contraseña cambió: entrá con la nueva y creá el PIN otra vez.');}else lerr(m);}
 }catch(e){lerr(errTxt(e));}finally{el.disabled=false;}};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='cl-pin'){e.preventDefault();const b=document.getElementById('pin-go');if(b)b.click();}});
/* ---- Nube: crear / quitar ---- */
A.pinSet=async()=>{if(!cl.uid||!cl.dekWrap)return toast('Primero ingresá a tu cuenta.',1);
 const pass=await askText('PIN de este equipo','Tu contraseña actual (se pide una sola vez, para guardarla cifrada en este equipo)',{secret:true,ok:'Seguir'});if(!pass)return;
 try{await unwrapDek(cl.dekWrap,pass);}catch(e){return toast('Esa no es tu contraseña.',1);}
 const p1=await askText('Elegí tu PIN','PIN de 4 a 8 números',{secret:true,num:true,ok:'Seguir'});if(!p1)return;
 if(!pinOk(p1))return toast('El PIN son de 4 a 8 números.',1);
 const p2=await askText('Repetí tu PIN','Escribilo otra vez',{secret:true,num:true,ok:'Guardar'});if(!p2)return;
 if(p1!==p2)return toast('Los PIN no coinciden.',1);
 try{await pinSave(cl.email,pass,p1);PN.has=true;PN.mail=cl.email;audit('PIN_EQUIPO_CREADO','');toast('Listo: la próxima vez podés entrar con tu PIN en este equipo.');rerender();}catch(e){toast(errTxt(e),1);}};
A.pinDel=async()=>{if(!cl.email)return;await kvDel(kk(cl.email));PN.has=false;audit('PIN_EQUIPO_QUITADO','');toast('PIN quitado de este equipo.');rerender();};
const nb=SCREENS&&SCREENS.nube;
if(nb&&typeof nb.render==='function'){const _r=nb.render;nb.render=function(){let h=_r.apply(this,arguments);
 const tiene=PN.has&&PN.mail===cl.email;
 const add=`<button class="btn" data-act="${tiene?'pinDel':'pinSet'}" title="Entrar a este equipo con un PIN de 4 a 8 números">${tiene?'Quitar PIN de este equipo':'PIN para este equipo'}</button>`;
 return typeof h==='string'?h.replace('<button class="btn" data-act="nbPass">',add+'<button class="btn" data-act="nbPass">'):h;};
 pinLoad().then(()=>{}).catch(()=>{});}
window.__PIN={save:pinSave,open:pinOpen,load:pinLoad,st:PN};
})();
