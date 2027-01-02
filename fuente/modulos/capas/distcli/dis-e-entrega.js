/* ===== dis-e · Capa DISTCLI · sistema ENTREGADO, todavía sin nube (DEMO_ENTREGA=1 · 31/12/2026) =====
   El cliente ya compró: nace vacío, el Dueño crea su cuenta la primera vez y arma su equipo en Usuarios y permisos.
   Los datos viven en este navegador: una versión nueva nunca los borra y hay copia para descargar y restaurar.
   Nada se simula: lo que necesita la nube (factura ARCA, QR automático, mensajes de la web) queda apagado hasta conectarla. */
(function(){if(typeof ES_ENTREGA!=='function'||!ES_ENTREGA())return;
const B=window.RAVE_BUILD||{},NOM=(window.RAVE_DEMO||{}).nombre||'Sistema',E={ok:false,svOk:true};window.VB_ENTREGA=E;
try{localStorage.setItem('vb2.rib','0');}catch(e){}   /* al sistema se entra con doble clic en el logo o #acceso */
const cta=()=>(S&&S.cfg&&S.cfg.entrega)||null;

/* ---------- 1 · sin ejemplos ---------- */
const vacio=()=>{const d=DEF();d.users=[];d.audit=[];d.employees=[];d.quotes=[];d.mermas=[];d.returns=[];d.holds=[];d.fiadoPays=[];
 d.tenant.wa='5493875528110';d.tenant.legal='';d.tenant.caja=1;
 d.cfg.mods=Object.assign({},d.cfg.mods,{s_crm:0,cuit_arca:0});d.cfg.crm=Object.assign({},d.cfg.crm,{on:false});
 ['sorteos','recetas'].forEach(k=>{d.cfg[k]=[];});d.cfg.usd=null;d.cfg.listas=(d.cfg.listas||[]).filter(l=>!/\(ejemplo\)$/.test(l.name));d.cfg.ejIds=null;d.cfg.huella=Object.assign({},d.cfg.huella,{on:false,sim:false});if(d.cfg.rep)d.cfg.rep.reps=[];
 d.fidDemo=d.operDemo=d.crmDemo=d.lbDemo=d.giDemo=1;d.menu.promo={on:false,es:'',en:''};return d;};
demoExtras=function(){S=vacio();E.nuevo=true;};
['fidDemoSeed','operDemoSeed','crmDemoSeed','demoDistriSeed'].forEach(k=>{if(typeof window[k]==='function')window[k]=()=>{};});
/* si el navegador no pudo abrir la base, no se guarda nada encima de lo que ya estaba */
kiniSeedAsync=async function(){if(E.nuevo){const T={},x=await Promise.race([loadState0(),new Promise(r=>setTimeout(()=>r(T),15000))]);
  if(x===T)E.bloq=true;else if(x&&x.v===3){try{S=mergeDefaults(x);}catch(e){E.bloq=true;}}E.nuevo=false;}E.ok=true;};
let t=null,pend=false;
E.guardar=async()=>{if(!pend||E.bloq||!cta())return;pend=false;const c=JSON.parse(JSON.stringify(S));try{const db=await idb();await new Promise((a,e)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(c,'state');tx.oncomplete=a;tx.onerror=tx.onabort=()=>e(tx.error);});E.svOk=true;}
 catch(e){if(E.svOk)toast('No se pudo guardar. Descargá un respaldo ahora (Configuración).',1);E.svOk=false;}};
/* se encadena: el guardado de siempre reparte el stock por sucursal antes de escribir */
{const o=save;save=function(){if(E.bloq||!cta())return;o.apply(this,arguments);pend=true;clearTimeout(t);t=setTimeout(E.guardar,80);};}
addEventListener('pagehide',()=>E.guardar());document.addEventListener('visibilitychange',()=>{if(document.hidden)E.guardar();});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}

/* ---------- 2 · ingreso y ficha de Vincular Business (modulos/sistema/p106-acceso-local.js) ---------- */
VB_ACCESO({nombre:NOM,listo:()=>E.ok,bloq:()=>E.bloq,cuenta:cta,restaurar:'enRest',crearCuenta:(u,rec)=>{S.cfg.entrega={rec,at:now()};try{(S.puestos||[]).forEach(x=>{if(x.id==='pu_soc')x.holders=u.name;});}catch(e){}audit('CUENTA_CREADA','Cuenta del Dueño');}});

/* ---------- 3 · nada simulado ---------- */
const falta=(t,x)=>modal(t,`<p>${x}</p><p class="sm mut">Se activa cuando Vincular Business conecte la nube de ${esc(NOM)}.</p>`,{okText:'Entendido',noCancel:true});
A.parca=()=>{pos.arca=false;falta('Factura electrónica ARCA','Por ahora la venta sale con <b>ticket interno</b>, que no reemplaza a la factura. Seguí facturando como hasta hoy.');};
A.f2Fact=()=>falta('Facturar ventas','La facturación desde el sistema todavía no está conectada.');
if(typeof commitSale==='function'){const o=commitSale;commitSale=function(m,arca,...x){return o.call(this,m,false,...x);};}
MET.transferencia='Transferencia / QR';
/* «Buscar en la web»: catálogos abiertos por código de barras (los demás datos, a mano o con Google) */
if(typeof pwBuscar==='function')pwBuscar=async function(q,signal){const c=pwCode(q);if(c.tipo==='interno'||c.tipo==='invalido')return{ok:false,error:c.nota,etapa:'validacion'};if(c.tipo!=='ean')return{ok:false,error:'Por nombre, tocá «Buscar en Google». Acá se busca con el código de barras.',etapa:'vacio'};
 const own=S.products.find(p=>p.barcode===c.code||(p.codes||[]).some(k=>k&&k.c===c.code));if(own)return{ok:false,existe:own.id,error:'Ese código ya está cargado: '+own.name+'.',etapa:'duplicado'};if(!navigator.onLine)return{ok:false,error:'Sin conexión: cargalo a mano.',etapa:'red'};
 for(const h of['openproductsfacts','openfoodfacts','openbeautyfacts']){try{const r=await fetch('https://world.'+h+'.org/api/v2/product/'+c.code+'.json?fields=product_name,product_name_es,brands,quantity',{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)continue;const j=await r.json(),p=j&&j.status===1&&j.product;if(p&&(p.product_name_es||p.product_name))return{ok:true,fuente:{openfoodfacts:'off',openbeautyfacts:'obf',openproductsfacts:'opf'}[h],confianza:.8,nota:c.nota,borrador:{barcode:c.code,nombre:p.product_name_es||p.product_name,marca:String(p.brands||'').split(',')[0],presentacion:p.quantity||'',categoria_fuente:'',descripcion:'',imagenes:[]}};}catch(e){if(signal&&signal.aborted)throw e;}}
 return{ok:false,error:'No está en los catálogos gratuitos. Tocá «Buscar en Google» o cargalo a mano.',etapa:'vacio'};};
function limpia(){const M=$('#modal-root');if(M){const c=M.querySelector('#pw-res p');if(c&&/^Demostración|catálogo de ejemplo/.test(c.textContent))c.textContent='Con el código de barras se completan nombre y foto cuando está en los catálogos gratuitos. El precio lo ponés vos.';}
 const v=$('#view');if(!v||$('#panel').hidden)return;document.querySelectorAll('#top .demo-b').forEach(e=>e.remove());const hu=$('#hu-cfg');if(hu)hu.remove();
 v.querySelectorAll('[data-act=parca] b').forEach(b=>{if(b.textContent!=='Ticket')b.textContent='Ticket';});
 v.querySelectorAll('.ux-k').forEach(k=>{if(/PedidosYa/.test(k.textContent))k.style.display='none';});
 v.querySelectorAll('button').forEach(b=>{if(/simulad/i.test(b.textContent))b.remove();});
 v.querySelectorAll('p,small,span,td').forEach(p=>{if(p.children.length)return;const x=p.textContent;if(/las facturas se simulan/.test(x))p.textContent='La factura electrónica se conecta junto con la nube.';else if(/Huella: demostración/.test(x))p.textContent=x.replace(/\s*Huella: demostración.*$/,'');});
 v.querySelectorAll('p').forEach(p=>{if(/^\s*Tip: en Configuración podés cargar/.test(p.textContent))p.remove();});
 v.querySelectorAll('.warnbox').forEach(e=>{if(/Hardware sin probar/.test(e.textContent))e.innerHTML='<span>Conectá la impresora, el lector o la balanza: el navegador te pide elegirlo la primera vez y después lo recuerda.</span>';});
 if(curScreen==='modulos'||curScreen==='config'||curScreen==='dispositivos')v.querySelectorAll('.card').forEach(c=>{const h=c.querySelector('h3');if(c.id==='vbf-plan'||c.classList.contains('vb-add')||(h&&/^\s*(Tu plan|Modelo de negocio|Datos de (la demo|ejemplo)|Adicionales|Rubro de la demo|Lector de huellas|Facturación electrónica)/i.test(h.textContent.replace(/^[^\wÁÉÍÓÚáéíóúñ]+/,''))))c.remove();});}
let q=0;new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;try{limpia();}catch(e){}});}}).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- 4 · respaldo (hasta tener la nube es la única copia fuera del equipo) y primeros pasos ---------- */
const dias=()=>S.cfg.resp?Math.floor((now()-S.cfg.resp)/864e5):-1,slug=NOM.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\W+/g,'-');
A.enResp=()=>{S.cfg.resp=now();audit('RESPALDO_DESCARGADO','');save();download(slug+'-respaldo-'+dkey(now())+'.json',JSON.stringify({app:NOM,ts:now(),state:S}),'application/json');rerender();toast('Respaldo descargado. Guardalo en tu Drive o en un pendrive.');};
A.backupDl=A.enResp;
A.enRest=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.id='en-file';i.style.display='none';document.body.appendChild(i);i.addEventListener('change',async()=>{let o=null;try{o=JSON.parse(await i.files[0].text());}catch(e){}i.remove();const n=o&&o.state;
 if(!n||o.app!==NOM||n.v!==3||!Array.isArray(n.products)||!Array.isArray(n.users)||!n.users.length||!n.cfg||!n.cfg.entrega)return toast('Ese archivo no es un respaldo de '+NOM+'.',1);
 confirmBox('Restaurar respaldo',`Se reemplaza TODO lo de este equipo por el respaldo del <b>${dmy(dkey(o.ts))}</b> (${n.products.length} productos, ${(n.customers||[]).length} clientes, ${(n.sales||[]).length} ventas). Después entrás con los usuarios de ese respaldo.`,async()=>{S=mergeDefaults(n);user=null;audit('RESPALDO_RESTAURADO',dkey(o.ts));save();await E.guardar();location.hash='#acceso';showLogin();toast('Respaldo restaurado');},'Restaurar');});i.click();};
const tResp=()=>{const d=dias();return`<div class="card" id="en-resp"><h3>💾 Respaldo</h3><p class="sm mut">Los datos están en este equipo y este navegador; en otro equipo no se ven. ${d<0?'<b>Todavía no descargaste ningún respaldo.</b>':'Último: '+(d<1?'hoy':'hace '+d+(d===1?' día':' días'))+'.'}</p><div class="row"><button class="btn gold" data-act="enResp">Descargar respaldo</button><button class="btn" data-act="enRest">Restaurar un respaldo</button></div></div>`;};
const pasos=()=>[['Completá los datos del negocio y de cada sucursal','config',!!S.cfg.enDatos||!!S.tenant.legal],['Cargá tus productos (uno por uno, con la lista del proveedor o desde Excel)','inventario',S.products.filter(p=>!p.vbrSvc).length>0],['Cargá clientes y proveedores','clientes',S.customers.length>0],['Sumá a tu equipo, cada uno con su puesto','roles',S.users.length>1],['Abrí la caja de tu sucursal y hacé la primera venta','caja',S.sales.length>0]];
const tPasos=()=>{const P=pasos(),n=P.filter(p=>p[2]).length;return n===P.length||S.cfg.enPasos===0?'':`<div class="card" id="en-pasos" style="display:block!important"><div class="row"><h3 class="sp" style="margin:0">Primeros pasos · ${n} de ${P.length}</h3><button class="btn sm" data-act="enOcultar">Ocultar</button></div>${P.map(p=>`<button type="button" class="en-p${p[2]?' ok':''}" data-act="nav" data-id="${p[1]}"><span aria-hidden="true">${p[2]?'✅':'⬜'}</span><span class="sp">${p[0]}</span><span aria-hidden="true">›</span></button>`).join('')}</div>`;};
A.enOcultar=()=>{S.cfg.enPasos=0;save();rerender();};
{const o=showPanel;showPanel=function(){const r=o.apply(this,arguments);try{limpia();const v=$('#view'),d=dias();if(curScreen==='caja'&&!$('#en-cajas')){const H=tCajas(),k=v.querySelector('.grid.g4');if(H&&k)k.insertAdjacentHTML('beforebegin',H);const j=v.querySelector('[data-act=cajaSoltar]');if(j)(j.closest('.warnbox')||j).remove();}if(curScreen==='inicio'&&isAdm()&&!$('#en-pasos')){const h=v.querySelector('h1'),x=(h&&(h.closest('.row')||h))||null,H=tPasos()+((S.sales.length||S.products.filter(p=>!p.vbrSvc).length)&&(d<0||d>=3)?tResp().replace('class="card"','class="card" style="display:block!important"'):'');if(H){if(x&&x.parentElement===v)x.insertAdjacentHTML('afterend',H);else v.insertAdjacentHTML('afterbegin',H);}}}catch(e){console.warn('entrega',e);}return r;};}
/* las dos cajas en un solo equipo mientras no haya nube: se elige con cuál se trabaja y cada una lleva su stock y su arqueo */
const tCajas=()=>{const a=openSess();if(!a||!can('sell'))return'';const R=(S.registers||[]).filter(r=>r.active!==false&&r.type!=='main');if(R.length<2)return'';
 return`<div class="card" id="en-cajas"><h3>Caja de este equipo</h3><p class="sm mut">Vende y descuenta stock de la sucursal elegida. Cada caja tiene su propio arqueo.</p><div class="row">${R.map(r=>{const s=S.sessions.find(x=>!x.closedAt&&x.regId===r.id),on=s&&s.id===a.id;return`<button class="btn ${on?'gold':''}" data-act="enCaja" data-id="${esc(r.id)}" ${on?'aria-pressed="true"':''}>${esc(r.name)}${on?' · en uso':s?' · abierta':' · abrir'}</button>`;}).join('')}</div></div>`;};
A.enCaja=el=>{const r=S.registers.find(x=>x.id===el.dataset.id),s=r&&S.sessions.find(x=>!x.closedAt&&x.regId===r.id);if(!r||!can('sell'))return;const pone=x=>{cjSet(x.id);save();rerender();toast('Trabajás con '+r.name);};if(s)return pone(s);
 modal('Abrir '+r.name,`<label for="en-ap">Efectivo inicial $</label>${numIn('en-ap',0,'0')}`,{okText:'Abrir caja',onOk:w=>{const v=cents(val('en-ap')||'0');if(isNaN(v)||v<0)return w._err('Ingresá el efectivo inicial.'),false;if(S.sessions.some(x=>!x.closedAt&&x.regId===r.id))return w._err('Esa caja ya está abierta.'),false;
  const n={id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:v,closedAt:0,regId:r.id,regName:r.name,branchId:r.branchId||''};S.sessions.push(n);audit('APERTURA_CAJA',money(v)+' · '+r.name);if(typeof xfAfterOpen==='function')xfAfterOpen(n);pone(n);}});};
/* Configuración: el respaldo ocupa el lugar de «Empezar con mis datos» (acá no hay ejemplos) */
{let ok=false;const r0=route;route=function(){const r=r0.apply(this,arguments);if(!ok&&SCREENS.config){ok=true;const c=SCREENS.config.render;SCREENS.config.render=function(){const h=c.apply(this,arguments);if(typeof h!=='string')return h;const d=document.createElement('div');d.innerHTML=h;const x=d.querySelector('#dis-card');if(x)x.outerHTML=tResp();return d.innerHTML;};}return r;};}
/* ---------- 5 · web pública sin nube: lo que carga el dueño vive en su equipo, los visitantes no lo ven ----------
   Mientras no haya productos a la vista se consulta por WhatsApp; el Club queda para cuando esté la nube (una inscripción no le llegaría a nadie). */
const WCSS='#club-mini,.vbleg-in>*:has(svg):not(button):not([data-vbarr]),html.en-sin #fx-shop,html.en-sin #toolbar,html.en-sin #catalogo-menu,html.en-sin #fx-cats,html.en-sin .fx-links [data-go=cats],html.en-sin .fx-links [data-go=best],html.en-sin .fx-links [data-go=shop],html.en-sin .fx-cart,html.en-sin .v3-small{display:none!important}.fx-how b{display:block}';
const WA=()=>String((S&&S.tenant&&S.tenant.wa)||'').replace(/\D/g,'');
function web(){document.querySelectorAll('iframe').forEach(f=>{let d;try{d=f.contentDocument;}catch(e){return;}if(!d||!d.querySelector('#vbfx'))return;const R=d.documentElement;
 if(!d.getElementById('en-css')){const x=d.createElement('style');x.id='en-css';x.textContent=WCSS;d.head.appendChild(x);
  d.querySelectorAll('.vbleg-in *').forEach(e=>{if(!e.children.length&&/a completar/.test(e.textContent))e.style.display='none';});
  d.querySelectorAll('.vbleg-in a[href^="mailto:vincularbusiness"]').forEach(e=>{const t=e.previousSibling;if(t&&t.nodeType===3)t.textContent=t.textContent.replace(/·\s*$/,'');e.remove();});
  d.querySelectorAll('.vbleg-in').forEach(e=>e.querySelectorAll('*').forEach(x=>{if(!x.querySelector('svg,img,button')&&/DATA FISCAL/i.test(x.textContent)){const b=x.closest('a,.vbleg-qr,.vbleg-df')||x;b.style.display='none';}}));}
 const sin=!S||!S.products.some(p=>p.active!==false);if(!sin||R.classList.contains('en-sin'))return;R.classList.add('en-sin');
 const L=[['Contanos','Qué necesitás y para qué superficie, por WhatsApp.'],['Te cotizamos','Precio, stock y cantidad recomendada para tu obra.'],['Retirá o recibí','Pasá por la sucursal o coordinamos la entrega.']];
 d.querySelectorAll('#fx-how li').forEach((li,i)=>{if(L[i]){li.querySelector('b').textContent=L[i][0];li.querySelector('span').textContent=L[i][1];}});
 d.querySelectorAll('#vbfx [data-suc]').forEach(b=>{b.dataset.enSuc=b.dataset.suc;b.removeAttribute('data-suc');b.textContent=b.textContent.replace(/^Comprar/,'Consultar');});
 d.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-en-suc]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const s=(S.branches||[]).find(x=>x.id===b.dataset.enSuc);
  window.open('https://wa.me/'+WA()+'?text='+encodeURIComponent('Hola '+S.tenant.name+', quiero hacer una consulta'+(s?' en '+s.name.replace(/^.*· /,''):'')+'.'),'_blank','noopener');},true);});}
setInterval(web,150);
const st=document.createElement('style');st.textContent=`.lgin.en-lg{--lg-ac:#FF6B00;--lg-ac2:#C74E00;--lg-on:#140800}.en-lg .lg-id img{height:84px!important}
#modal-root [data-act=cbmet][data-m=qr],#modal-root [data-act=cbmet][data-m=modo],#modal-root #cb-ctip [data-act=parca]{display:none!important}
#hu-cfg,label:has(#hu-sim){display:none!important}
.en-p{display:flex;width:100%;gap:.7rem;align-items:center;text-align:left;font:inherit;color:inherit;background:none;border:0;border-top:1px solid var(--line);padding:.75rem .2rem;cursor:pointer;min-height:48px}.en-p.ok{opacity:.6}#en-pasos,#en-resp,#en-cajas{margin-bottom:1rem}`;document.head.appendChild(st);
})();
