/* ===== V29.36 · Completar con ARCA: con el CUIT se cargan solos la razón social, la condición frente al IVA y el domicilio =====
   Sirve en la ficha del cliente, en «Receptor de la factura» del cobro y en la ficha del proveedor. Consulta la función «padron» de la nube
   (constancia de inscripción de ARCA, con el mismo certificado de la facturación; gratis). Sólo completa lo vacío: si algo no coincide
   con lo cargado, lo muestra y pregunta. Si ARCA no responde, se completa a mano como siempre. Sin nube (demo) usa datos de ejemplo. */
(function(){
if(window.CUI||typeof arcaCuitOk!=='function')return;
const cuiOn=typeof vbMod==='function'?vbMod('cuit_arca','Completar con ARCA (CUIT)','Con el CUIT se cargan solos la razón social, la condición frente al IVA y el domicilio de clientes y proveedores.'):()=>true;
const C=window.CUI={st:'',at:0,cache:{},busy:''},dig=s=>String(s||'').replace(/\D/g,''),nube=()=>typeof CLOUD!=='undefined'&&CLOUD.on,q=(w,id)=>w.querySelector('#'+id);
const tit=s=>String(s||'').toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()),N=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const fn=(accion,x)=>hreq('/functions/v1/padron',{method:'POST',fn:true,body:Object.assign({accion,comercio:cl.comercio.id,ambiente:arcaAmb()},x||{})});
/* ¿está activada en la nube? se pregunta una vez cada 10 minutos */
C.estado=async()=>{if(!nube())return C.st='listo';if(!cl.ready||!cl.comercio)return C.st='';if(C.st&&Date.now()-C.at<6e5)return C.st;C.at=Date.now();try{const r=await fn('estado');C.st=r&&r.listo?'listo':'no';}catch(e){C.st=e&&e.net?'':'no';}return C.st;};
function ejemplo(c){const j=/^3/.test(c),n=+c.slice(5,9),P=[['CASEROS','Salta','Salta'],['BALCARCE','Salta','Salta'],['BELGRANO','San Salvador de Jujuy','Jujuy'],['SAN MARTIN','San Miguel de Tucumán','Tucumán']][n%4],A=['GOMEZ','ROJAS','MAMANI','TORRES','FLORES'][n%5],B=['ANA','LUIS','CARLA','DIEGO','ROSA'][(n>>2)%5];
 return{cuit:c,tipo:j?'juridica':'fisica',nombre:j?'':B,apellido:j?'':A,razon:j?'COMERCIAL '+A+' SRL (EJEMPLO)':A+' '+B+' (EJEMPLO)',cond:j?'1':'6',categoria:'',activa:true,domicilio:P[0]+' '+(100+n%900),localidad:P[1],provincia:P[2],cp:'',avisos:[],demo:1};}
C.buscar=async c=>{c=dig(c);if(!arcaCuitOk(c))throw new Error('El CUIT no es válido: revisá los 11 números.');if(C.cache[c])return C.cache[c];
 if(!nube())return C.cache[c]=ejemplo(c);if(navigator.onLine===false)throw new Error('Sin internet: completalo a mano.');const r=await fn('buscar',{cuit:c});if(!r||!r.persona)throw new Error((r&&r.error)||'ARCA no respondió.');return C.cache[c]=r.persona;};
const COND={1:'Responsable Inscripto',4:'Exento',6:'Monotributista',13:'Monotributista Social'},dom=p=>[p.domicilio,p.localidad].filter(Boolean).join(', ');
/* de los datos de ARCA a los campos de cada ventana: [campo, valor, nombre, ¿se puede reemplazar sin preguntar?] */
const LUG={
 'fc-tx':{f:(w,p)=>{const nuevo=!w._custId&&!q(w,'cu-e'),pv=q(w,'cu-pv'),lc=q(w,'cu-lc'),fis=p.tipo==='fisica'&&p.nombre;const L=[['fc-rz',p.razon,'Razón social'],['fc-cond',p.cond,'Condición IVA'],['fc-dom',dom(p),'Domicilio fiscal']];
   if(nuevo){L.push(['cu-n',tit(fis?p.nombre:p.razon).slice(0,40),'Nombre','v']);if(fis)L.push(['cu-l',tit(p.apellido).slice(0,40),'Apellido','v']);const k=typeof provCanon==='function'?provCanon(p.provincia||''):'';if(pv&&k&&lc&&!lc.value.trim())L.push(['cu-pv',k,'Provincia',1]);if(lc)L.push(['cu-lc',tit(p.localidad),'Localidad','v']);}return L;},
  dup:c=>{const o=(S.customers||[]).find(x=>!x.elim&&x.status!=='baja'&&dig(x.taxid)===c);return o&&{id:o.id,n:custFull(o),t:'cliente'};}},
 'rc-n':{on:w=>['80','86'].includes((q(w,'rc-t')||{}).value),f:(w,p)=>[['rc-c',p.cond,'Condición IVA',1],['rc-nm',p.razon,'Nombre','v']]},
 'sp-cuit':{f:(w,p)=>{const nuevo=!q(w,'sp-act');return[['sp-rs',p.razon,'Razón social'],['sp-iva',{1:'Responsable Inscripto',4:'Exento',6:'Monotributista',13:'Monotributista'}[p.cond]||'','Condición IVA',nuevo?1:0],['sp-dir',dom(p),'Dirección']];},
  dup:c=>{const o=(S.suppliers||[]).find(x=>x.activo!==false&&dig(x.cuit)===c);return o&&{id:o.id,n:o.razon,t:'proveedor'};}}};
const vtxt=(el,v)=>{if(el.tagName!=='SELECT')return v;const o=[...el.options].find(x=>x.value===String(v));return o?o.textContent:v;};
function aplicar(w,inp,p,todo){const X=LUG[inp.id],dif=[];let n=0;X.f(w,p).forEach(([id,v,t,m])=>{const el=q(w,id);if(!el||el.disabled||!v)return;if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===String(v)))return;if(el.maxLength>0)v=String(v).slice(0,el.maxLength);const a=el.value.trim();
  if(a===String(v)||(a&&el.tagName!=='SELECT'&&N(a)===N(v)))return;if(!a||m===1||todo){el.value=v;n++;return;}if(m!=='v')dif.push([t,vtxt(el,a),vtxt(el,v)]);});
 if(inp.id==='rc-n'&&typeof arcaRcpSync==='function')arcaRcpSync(w);return{n,dif};}
function pinta(inp,h,cls){const b=inp.parentNode.querySelector('.cui-r');if(b){b.className='cui-r sm '+(cls||'');b.innerHTML=h;}}
function muestra(w,inp,p,r){const c=dig(inp.value),d=LUG[inp.id].dup&&LUG[inp.id].dup(c),otro=d&&!(d.t==='cliente'?w._cuiId===d.id:q(w,'sp-act'));
 pinta(inp,`<b>${esc(p.razon)}</b> · ${esc(COND[p.cond]||'condición IVA sin informar')}${dom(p)?'<br>'+esc(dom(p)):''}${p.demo?'<br><span class="mut">Demo: datos inventados. En tu sistema vienen de ARCA.</span>':''}${p.avisos.map(x=>`<br>⚠️ ${esc(x)}`).join('')}${otro?`<br>⚠️ Ya tenés un ${d.t} con este CUIT: <b>${esc(d.n)}</b>`:''}
 ${r.dif.length?`<div class="cui-d">No coincide con lo cargado:<ul>${r.dif.map(x=>`<li>${esc(x[0])}: <s>${esc(x[1])}</s> → <b>${esc(x[2])}</b></li>`).join('')}</ul><button type="button" class="btn sm" data-cui="usa">Usar los de ARCA</button></div>`:''}`,'cui-ok');}
async function trae(w,inp,mano){const c=dig(inp.value);if(!arcaCuitOk(c)){if(mano)pinta(inp,'Escribí los 11 números del CUIT.','cui-mal');return;}
 if(C.busy===c)return;C.busy=c;pinta(inp,'Buscando en ARCA…');try{const p=await C.buscar(c);const i=document.contains(inp)?inp:document.getElementById(inp.id);if(!i||dig(i.value)!==c)return;const ww=i.closest('.ov')||w;muestra(ww,i,p,aplicar(ww,i,p));}
 catch(e){const m=String((e&&e.message)||'ARCA no respondió.');if(document.contains(inp))pinta(inp,esc(e&&e.net?'Sin conexión: completalo a mano.':m)+(/autorizar/i.test(m)&&isAdm()?' <button type="button" class="btn sm" data-cui="ayuda">Cómo se hace</button>':''),'cui-mal');}finally{C.busy='';}}
const isAdm=()=>can('config');
C.ayuda=()=>modal('Activar «Completar con ARCA»',`<p>Es gratis y se hace una sola vez. Usa el mismo certificado con el que ya facturás.</p><ol><li><b>En ARCA</b> (con la clave fiscal del titular): <b>Administrador de Relaciones de Clave Fiscal</b> → <b>Nueva Relación</b> → <b>Buscar</b> → <b>ARCA</b> → <b>Web Services</b> → <b>Consulta de constancia de inscripción</b>. Después tocá el segundo <b>Buscar</b>, elegí el certificado del sistema${ARC.st&&ARC.st.config&&ARC.st.config.alias?` (<b>${esc(ARC.st.config.alias)}</b>)`:''} y <b>Confirmar</b> dos veces.</li><li><b>En la nube</b>: Vincular Business instala la función «padron».</li></ol><p class="sm mut">Mientras tanto los datos se cargan a mano, como siempre.</p>`,{okText:'Entendido'});
function pone(){if(!cuiOn())return;const R=document.getElementById('modal-root');if(!R)return;Object.keys(LUG).forEach(id=>{const i=R.querySelector('#'+id);if(!i||i._cui||i.disabled)return;const w=i.closest('.ov')||R;if(LUG[id].on&&!LUG[id].on(w))return;i._cui=1;
  const d=document.createElement('div');d.className='cui';d.innerHTML='<button type="button" class="btn sm" data-cui="trae" hidden>🔎 Completar con ARCA</button><div class="cui-r sm" aria-live="polite"></div>';i.parentNode.appendChild(d);
  const b=d.firstChild,c0=dig(i.value);w._cuiId=w._cuiId||C.abre||'';C.estado().then(s=>{b.hidden=s!=='listo'&&!isAdm();if(s==='listo'&&id==='rc-n'&&C.cache[c0])muestra(w,i,C.cache[c0],{dif:[]});});
  d.addEventListener('click',e=>{const a=(e.target.closest('[data-cui]')||{dataset:{}}).dataset.cui;if(a==='ayuda')return C.ayuda();if(a==='usa'){const p=C.cache[dig(i.value)];if(p){aplicar(w,i,p,1);muestra(w,i,p,{dif:[]});}return;}
   if(a==='trae'){if(C.st!=='listo'){C.at=0;C.estado().then(s=>s==='listo'?trae(w,i,1):C.ayuda());}else trae(w,i,1);}});
  let u=c0;i.addEventListener('input',()=>{const c=dig(i.value);if(c===u)return;u=c;pinta(i,'');if(C.st==='listo'&&arcaCuitOk(c)&&navigator.onLine!==false)trae(w,i);});});}
/* de quién es la ficha abierta: para no avisar que «ya existe» con su propio CUIT */
if(A.cuEdit){const o=A.cuEdit;A.cuEdit=function(el){C.abre=(el&&el.dataset&&el.dataset.id)||'';try{return o.apply(this,arguments);}finally{pone();C.abre='';}};}
const st=document.createElement('style');st.textContent='.cui{margin:.35rem 0 .2rem}.cui-r:empty{display:none}.cui-r{margin-top:.35rem;padding:.5rem .65rem;border-radius:10px;border:1px solid var(--line);line-height:1.45;overflow-wrap:anywhere}.cui-ok{border-left:4px solid var(--ok)}.cui-mal{border-left:4px solid var(--red)}.cui-d{margin-top:.35rem}.cui-d ul{margin:.2rem 0 .4rem;padding-left:1.1rem}.cui-d s{opacity:.65}';document.head.appendChild(st);
const go0=()=>{const R=document.getElementById('modal-root');if(!R)return setTimeout(go0,400);new MutationObserver(pone).observe(R,{childList:true,subtree:true});};go0();
})();
