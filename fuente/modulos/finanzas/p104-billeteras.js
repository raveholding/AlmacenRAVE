/* ===== Varias billeteras y bancos, y cada pago con su ticket (30/12/2026) · todo Vincular Business =====
   · «Cuentas de cobro» pasa a ser «Billeteras y bancos»: cada una dice cómo avisa: a mano · Mercado Pago conectada (1 a 5) · aviso del celular.
   · PG: pagos recibidos de todas las cuentas (servidor, a mano y, sólo en demos, de ejemplo) y a qué ticket corresponde cada uno.
   El vínculo se guarda en S.finRec, el mismo registro de Finanzas → Mercado Pago Point: ref 'mp:<pago>:<ticket>', con mv:1.
   Un pago a mano es otra fila de S.finRec con man:1. Nada de esto acredita ni cambia la venta: es control interno.
   Servidor: supabase/56-varias-billeteras.sql y la función «mpago». Sin eso sigue andando con la cuenta de siempre. */
const PG=(function(){
const DIA=864e5,VENT=20*60000,DEMO=()=>!IS_CLIENT&&!(window.RAVE_DEMO&&window.RAVE_DEMO.cli)&&!!window.RAVE_DEMO;
const TIPOS=['Mercado Pago','Ualá','Naranja X','Cuenta DNI','Brubank','Personal Pay','MODO','Lemon','Banco','Otra'];
const cloud=()=>typeof mpaReady==='function'&&mpaReady();
const veo=()=>!!user&&(typeof trOK==='function'?trOK()||user.role==='admin':['admin','supervisor','contador'].includes(user.role));
const edita=()=>!!user&&['admin','supervisor'].includes(user.role);
const recs=()=>S.finRec||(S.finRec=[]);
const todas=()=>Array.isArray(S.cfg&&S.cfg.payAcc)?S.cfg.payAcc:[];
/* a qué cuenta de cobro corresponde lo que manda el servidor */
function cta(c){c=c||'mp1';return todas().find(a=>/^mp[1-5]$/.test(c)?a.av===c:a.id===c)||null;}
const ctaN=c=>{const a=cta(c);return a?a.name:/^mp[1-5]$/.test(c||'mp1')?'Mercado Pago'+(c&&c!=='mp1'?' '+c.slice(2):''):'Otra cuenta';};
const avisa=c=>{const a=cta(c);return !a||a.avisa!==false;};
const CL={account_money:'tr',bank_transfer:'tr',transferencia:'tr',qr:'tr',modo:'tr',credit_card:'tj',debit_card:'tj',prepaid_card:'tj',tarjeta:'tj'};
const VA={tr:['transferencia','qr','modo'],tj:['debito','credito','qr','modo'],'':ACC_MEDS};
let SV={L:[],t:0,d:0,err:''},busy=null;
async function cargar(desde,ya){if(!cloud()||!veo())return;if(busy)return busy;if(!ya&&SV.d&&desde>=SV.d&&Date.now()-SV.t<20000)return;
 busy=(async()=>{try{const d=Math.min(desde,SV.d||desde);SV.L=await rpc('mp_pagos_leer',{p_comercio:cl.comercio.id,p_desde:new Date(d).toISOString()})||[];SV.d=d;SV.err='';}catch(e){SV.err=String(e.message||e).slice(0,140);}SV.t=Date.now();busy=null;})();return busy;}
/* demos: pagos de ejemplo que salen de sus propias ventas (uno de cada ocho no llega, y hay uno sin ticket) */
const h=s=>{let x=7;for(const c of String(s))x=(x*31+c.charCodeAt(0))>>>0;return x;};
function ejemplo(){const O=[],A=accList();S.sales.forEach(s=>{if(s.status==='anulada'||s.ts>Date.now()-4000||s.ts<Date.now()-45*DIA)return;salePays(s).forEach((p,i)=>{if(!['transferencia','qr','modo'].includes(p.m))return;const k=h(s.id+i);if(k%8===3)return;const a=(p.acc&&accById(p.acc))||(A.length?A.filter(a=>(a.meds||[]).includes(p.m))[0]:null);
  O.push({id:'ej'+k,ts:s.ts-(15+k%70)*1000,amt:p.a,acc:a?a.id:'',accN:a?a.name:['Mercado Pago','Ualá','Banco'][k%3],med:p.m==='transferencia'?'transferencia':'qr',op:String(70000000+k%9999999),src:'ej',st:'approved'});});});
 const t=Math.floor(Date.now()/DIA)*DIA+15.3*36e5,u=t>Date.now()?t-DIA:t;O.push({id:'ejsuelto',ts:u,amt:1250000,acc:'',accN:'Ualá',med:'transferencia',op:'70412266',src:'ej',st:'approved'});return O;}
const TXT={mp:'Mercado Pago lo confirmó',aviso:'según el aviso del celular',man:'cargado a mano',ej:'ejemplo de la demo'};
function lista(a,b){const O=SV.L.filter(p=>p.estado==='approved').map(p=>{const x=cta(p.cuenta);return{id:String(p.id),ts:Date.parse(p.fecha),amt:+p.monto,neto:p.neto,acc:x?x.id:'',accN:ctaN(p.cuenta),med:p.medio||'',op:p.origen==='aviso'?'':String(p.id),src:p.origen==='aviso'?'aviso':'mp',st:p.estado};});
 recs().filter(r=>r.man).forEach(r=>O.push({id:r.id,ts:r.ts,amt:r.br||r.imp,acc:r.acc||'',accN:(accById(r.acc)||{}).name||r.accN||'Otra cuenta',med:r.med||'transferencia',op:r.op||'',src:'man',st:'approved',nota:r.nota||'',by:r.by}));
 if(DEMO())O.push(...ejemplo());return O.filter(p=>p.ts>=a&&p.ts<=b).sort((x,y)=>y.ts-x.ts);}
/* cobros digitales de los tickets y de las cuentas corrientes */
function cobros(a,b){const O=[];S.sales.forEach(s=>{if(s.ts<a||s.ts>b||s.status==='anulada')return;salePays(s).forEach((p,i)=>{if(ACC_MEDS.includes(p.m))O.push({k:s.id+'#'+i,id:s.id,i,n:s.n,ts:s.ts,a:p.a,m:p.m,acc:p.acc||'',s});});});
 (S.fiadoPays||[]).forEach(f=>{if(f.ts<a||f.ts>b||!ACC_MEDS.includes(f.method))return;const c=custById(f.cust);O.push({k:f.id+'#0',id:f.id,i:0,n:'Cta. cte. '+(c?custFull(c):''),ts:f.ts,a:f.amount,m:f.method,acc:f.acc||'',f});});return O;}
const links=id=>recs().filter(r=>r.mv&&r.pid===id);
const linkDe=k=>recs().filter(r=>r.mv&&r.ck===k);
/* los que se cruzaron antes desde Finanzas (Point) no tienen ck: se leen igual */
function viejos(){recs().forEach(r=>{if(r.mv||!/^mp:/.test(r.ref||''))return;const[,p,s]=r.ref.split(':'),v=S.sales.find(x=>x.id===s);if(!v)return;const i=salePays(v).findIndex(x=>ACC_MEDS.includes(x.m));r.mv=1;r.pid=p;r.ck=s+'#'+Math.max(0,i);r.br=r.br||(salePays(v)[Math.max(0,i)]||{}).a||r.imp;});}
/* cruce: importe exacto, medio y cuenta compatibles y hasta 20 minutos. «único» = no hay otro candidato de ningún lado */
function cruce(a,b){viejos();const P=lista(a,b),C=cobros(a-VENT,b+VENT);const ligC=new Set(recs().filter(r=>r.mv).map(r=>r.ck));
 P.forEach(p=>{p.L=links(p.id);p.falta=p.amt-p.L.reduce((x,r)=>x+(r.br||0),0);p.C=[];});C.forEach(c=>{c.L=linkDe(c.k);c.P=[];});
 P.forEach(p=>{if(p.L.length)return;C.forEach(c=>{if(ligC.has(c.k)||c.a!==p.amt||!(VA[CL[p.med]||'']).includes(c.m)||(c.acc&&p.acc&&c.acc!==p.acc)||Math.abs(c.ts-p.ts)>VENT)return;p.C.push(c);c.P.push(p);});});
 P.forEach(p=>{p.C.sort((x,y)=>Math.abs(x.ts-p.ts)-Math.abs(y.ts-p.ts));p.uni=p.C.length===1&&p.C[0].P.length===1?p.C[0]:null;});C.forEach(c=>{c.uni=c.P.length===1&&c.P[0].C.length===1?c.P[0]:null;});return{P,C};}
function vincular(p,c,auto){if(!edita())return'Sólo el administrador o el supervisor identifica pagos.';if(!p||!c)return'Ese pago o ese ticket ya no está.';if(linkDe(c.k).length)return'El '+(c.s?'ticket '+c.n:'cobro')+' ya tiene su pago identificado.';
 const falta=p.amt-links(p.id).reduce((x,r)=>x+(r.br||0),0);if(falta<=0)return'Ese pago ya está identificado.';const b=Math.min(falta,c.a);
 recs().push({id:uid(),mv:1,pid:p.id,ck:c.k,br:b,fecha:dkey(p.ts),desc:p.accN+(p.op?' · op. '+p.op:''),imp:p.neto!=null&&b===p.amt?p.neto:b,ref:'mp:'+p.id+':'+c.id,reft:(c.s?'Venta ':'')+c.n,st:'ok',by:user.name,at:now()});
 audit('PAGO_IDENTIFICADO',p.accN+(p.op?' · op. '+p.op:'')+' · '+money(b)+' ↔ '+(c.s?'ticket ':'')+c.n+(auto?' (coincidencia única)':'')+(c.a!==p.amt?' · el cobro es de '+money(c.a):''),c.s?{ent:'venta',eid:c.id}:undefined);return'';}
function marcar(p,motivo){if(!edita())return'Sin permiso.';motivo=String(motivo||'').replace(/[<>]/g,'').trim();if(motivo.length<4)return'Escribí qué es (4 letras o más).';recs().push({id:uid(),mv:1,pid:p.id,ck:'',br:p.amt,fecha:dkey(p.ts),desc:p.accN+(p.op?' · op. '+p.op:''),imp:p.amt,ref:'mp:'+p.id+':nota',reft:motivo.slice(0,80),nota:1,st:'ok',by:user.name,at:now()});audit('PAGO_SIN_TICKET',p.accN+(p.op?' · op. '+p.op:'')+' · '+money(p.amt)+' · '+motivo);return'';}
function soltar(id){if(!edita())return'Sin permiso.';const L=links(id);if(!L.length)return'';S.finRec=recs().filter(r=>!(r.mv&&r.pid===id));audit('PAGO_DESVINCULADO',L[0].desc+' · '+L.map(r=>r.reft).join(', '));return'';}
function manual(o){if(!edita())return'Sólo el administrador o el supervisor carga pagos.';if(!(Number.isInteger(o.amt)&&o.amt>0))return'Escribí el importe.';const a=accById(o.acc);if(!a)return'Elegí la cuenta.';if(!(o.ts>0)||o.ts>Date.now()+3e5)return'Revisá la fecha y la hora.';
 const op=String(o.op||'').replace(/[^A-Za-z0-9-]/g,'').slice(0,40);if(typeof pdPan==='function'&&pdPan(op))return'Eso parece un número de tarjeta: no se guarda.';if(op&&recs().some(r=>r.man&&r.acc===a.id&&r.op===op))return'Esa operación ya está cargada.';
 const r={id:uid(),man:1,ts:o.ts,fecha:dkey(o.ts),desc:a.name+(op?' · op. '+op:''),imp:o.amt,br:o.amt,acc:a.id,accN:a.name,med:o.med||'transferencia',op,nota:'',ref:'',reft:'',st:'pend',by:user.name,at:now()};recs().push(r);audit('PAGO_CARGADO',r.desc+' · '+money(r.br)+' · '+fmtDT(r.ts));return{r};}
function borrar(id){if(!edita())return'Sin permiso.';const r=recs().find(x=>x.man&&x.id===id);if(!r)return'';if(links(id).length)return'Primero quitale el ticket.';S.finRec=recs().filter(x=>x!==r);audit('PAGO_BORRADO',r.desc+' · '+money(r.br));return'';}
return{TIPOS,cta,ctaN,avisa,cargar,lista,cruce,cobros,vincular,marcar,soltar,manual,borrar,links,linkDe,veo,edita,TXT,cloud,DEMO,err:()=>SV.err,todas};})();
window.PG=PG;

/* ---------- las filas de «Movimientos y pagos» no se mezclan con el extracto del banco ---------- */
if(typeof finMatch==='function'){const o=finMatch;finMatch=function(){const T=S.finRec,X=T.filter(r=>r.mv||r.man);if(!X.length)return o.apply(this,arguments);S.finRec=T.filter(r=>!(r.mv||r.man));try{return o.apply(this,arguments);}finally{S.finRec=S.finRec.concat(X);}};}
if(A.finRecClear)A.finRecClear=()=>{if(finRO())return;confirmBox('Vaciar la conciliación','Se borran los renglones del extracto cargado. No toca ventas, pagos ni los tickets identificados.',()=>{S.finRec=S.finRec.filter(r=>r.mv||r.man||/^mp:/.test(r.ref||''));audit('FINANZAS_CONCILIACION','vaciada');save();finRe();},'Vaciar');};
if(SCREENS.finanzas){const s=SCREENS.finanzas,o=s.render;s.render=function(){const T=S.finRec||[],X=T.filter(r=>r.mv||r.man);if(finTab!=='concil'||!X.length)return o.apply(this,arguments);S.finRec=T.filter(r=>!(r.mv||r.man));try{return o.apply(this,arguments);}finally{S.finRec=S.finRec.concat(X);}};}

/* ---------- Configuración → Billeteras y bancos ---------- */
const BL_AV={'':'No avisa solo: lo cargo a mano',cel:'Aviso del celular (la app de la billetera o el banco)',mp1:'Mercado Pago conectada',mp2:'Mercado Pago conectada · cuenta 2',mp3:'Mercado Pago conectada · cuenta 3',mp4:'Mercado Pago conectada · cuenta 4',mp5:'Mercado Pago conectada · cuenta 5'};
let blAv=null,blErr='';
async function blVer(){if(!PG.cloud())return;try{blAv=await rpc('cobro_avisos_ver',{p_comercio:cl.comercio.id})||[];blErr='';}catch(e){blAv=[];blErr=String(e.message||e);}const c=document.getElementById('acc-card');if(c&&(curScreen==='config'||curScreen==='billeteras'))c.outerHTML=accCfgCard();}
accCfgCard=function(){if(!user||user.role!=='admin')return'';const L=PG.todas();if(PG.cloud()&&blAv===null){blAv=[];setTimeout(blVer,50);}
 const est=a=>{if(a.active===false)return'<span class="tag bad">inactiva</span>';if(!a.av)return'<span class="tag">a mano</span>';if(PG.DEMO())return'<span class="tag sim">en la demo, simulado</span>';if(!PG.cloud())return'<span class="tag warn">necesita la nube</span>';if(a.av==='cel'){const x=(blAv||[]).find(v=>v.cuenta===a.id);return x?(x.ultimo?'<span class="tag ok">último aviso '+esc(fmtDT(Date.parse(x.ultimo)))+'</span>':'<span class="tag warn">esperando el primer aviso</span>'):'<span class="tag warn">falta conectar el celular</span>';}return'<span class="tag ok">avisa solo</span>';};
 return`<div class="card" style="margin-top:1rem" id="acc-card"><div class="row" style="flex-wrap:wrap"><h3 class="sp">Billeteras y bancos</h3><button class="btn sm gold" data-act="accEdit" data-id="">+ Agregar cuenta</button></div>
 <p class="sm mut">Cargá todas las cuentas donde te pagan: transferencias, QR, MODO o posnet. Al cobrar se elige a cuál entró. En Gestión de caja → Movimientos y pagos ves cada pago con su ticket${ownerMode()?'':', y el cierre dice <b>quién le tiene que pasar plata a quién</b>'}.</p>
 ${L.length?L.map(a=>`<div class="row" style="flex-wrap:wrap;gap:.4rem;border-top:1px solid var(--line);padding:.55rem 0;${a.active===false?'opacity:.6':''}"><span class="sp"><b>${esc(a.name)}</b> ${est(a)}<div class="sm mut">${a.tipo?esc(a.tipo)+' · ':''}De: ${esc(accOwnerName(a))} · ${(a.meds||[]).map(m=>esc(MET[m]||m)).join(', ')||'sin medios'}${a.avisa===false?' · sin cartel ni voz':''}</div></span>${a.av==='cel'&&PG.cloud()&&a.active!==false?`<button class="btn sm" data-act="blCel" data-id="${a.id}">📱 Conectar celular</button>`:''}<button class="btn sm" data-act="accEdit" data-id="${a.id}">Editar</button></div>`).join(''):'<p class="mut sm">Todavía no hay cuentas: los cobros digitales no piden a cuál entraron.</p>'}
 ${L.length&&!L.some(a=>a.av==='mp1')&&PG.cloud()?'<p class="sm warnbox">Ninguna cuenta está marcada como «Mercado Pago conectada». Editá la que corresponde para que los avisos lleven su nombre.</p>':''}</div>`;};
A.accEdit=el=>{if(!user||user.role!=='admin')return toast('Sólo el administrador',1);S.cfg.payAcc=PG.todas();const a=el&&el.dataset.id?accById(el.dataset.id):null,rubs=S.rubros.filter(r=>r.kind==='rubro'),av0=a?a.av||'':'';
 const w=modal(a?'Editar cuenta':'Nueva billetera o banco',`<label for="ac-t">Billetera o banco</label><select id="ac-t">${PG.TIPOS.map(t=>`<option ${a&&a.tipo===t?'selected':''}>${t}</option>`).join('')}</select>
 <label for="ac-n">Nombre (alias o cómo la llamás)</label><input id="ac-n" maxlength="60" autocomplete="off" value="${esc(a?a.name:'')}" placeholder="Ej.: juan.rave.mp">
 <label for="ac-av">¿Cómo te enterás de que entró un pago?</label><select id="ac-av">${Object.entries(BL_AV).map(([k,t])=>`<option value="${k}" ${av0===k?'selected':''}>${t}</option>`).join('')}</select><p class="sm mut" id="ac-ay" style="margin:.3rem 0"></p>
 <label class="chk"><input type="checkbox" id="ac-vz" ${a&&a.avisa===false?'':'checked'}> Avisar con cartel y voz cuando entra</label>
 <label for="ac-r">¿De quién es la plata que entra a esta cuenta?</label><select id="ac-r">${ownerMode()?'':rubs.map(r=>`<option value="${r.id}" ${a&&a.rubro===r.id?'selected':''}>${esc(r.owner?r.owner+' — '+r.name:r.name)}</option>`).join('')}<option value="" ${a&&!a.rubro||ownerMode()?'selected':''}>Del negocio (no es de un socio)</option></select>
 <label>Medios que entran a esta cuenta</label><div class="row" style="flex-wrap:wrap;gap:.6rem">${ACC_MEDS.map(m=>`<label class="chk" style="margin:0"><input type="checkbox" data-acm="${m}" ${(a?(a.meds||[]):['transferencia']).includes(m)?'checked':''}> ${esc(MET[m]||m)}</label>`).join('')}</div>
 ${a?`<label class="chk"><input type="checkbox" id="ac-on" ${a.active!==false?'checked':''}> Cuenta activa (desactivala si ya no se usa; los cierres anteriores no cambian)</label>`:''}`,
 {okText:'Guardar cuenta',onOk:w=>{const n=val('ac-n').trim();if(n.length<2)return w._err('Escribí el nombre de la cuenta.'),false;if(typeof pdPan==='function'&&pdPan(n))return w._err('Eso parece un número de tarjeta: no se guarda.'),false;
  if(S.cfg.payAcc.some(x=>norm(x.name)===norm(n)&&(!a||x.id!==a.id)))return w._err('Ya hay una cuenta con ese nombre.'),false;
  const meds=[...w.querySelectorAll('[data-acm]')].filter(x=>x.checked).map(x=>x.dataset.acm);if(!meds.length)return w._err('Elegí al menos un medio.'),false;
  const av=val('ac-av'),otra=/^mp/.test(av)&&S.cfg.payAcc.find(x=>x.av===av&&(!a||x.id!==a.id));if(otra)return w._err('«'+otra.name+'» ya es la «'+BL_AV[av]+'». Cambiala primero.'),false;
  const d={name:n,tipo:val('ac-t'),av,avisa:$('#ac-vz',w).checked,rubro:ownerMode()?'':val('ac-r'),meds,active:a?$('#ac-on',w).checked:true};
  if(a)Object.assign(a,d);else S.cfg.payAcc.push(Object.assign({id:uid()},d));audit(a?'CUENTA_COBRO_EDITAR':'CUENTA_COBRO_ALTA',n+' · '+d.tipo+' · de '+accOwnerName(d)+' · '+meds.join(',')+' · '+BL_AV[av]);
  save();rerender();toast('Cuenta guardada');}});
 const ay=()=>{const v=$('#ac-av',w).value;$('#ac-ay',w).textContent=v===''?'Cargás el pago en Movimientos y pagos → «Cargar pago recibido» y lo unís con su ticket.':v==='cel'?'Un celular Android con la app de la billetera reenvía la notificación. Después de guardar, tocá «Conectar celular».':v==='mp1'?'Es la cuenta de Mercado Pago que ya está conectada al sistema.':'Necesita la credencial de esa cuenta de Mercado Pago. La carga Vincular Business con el titular.';};ay();$('#ac-av',w).addEventListener('change',ay);};
A.blCel=async el=>{if(!user||user.role!=='admin')return toast('Sólo el administrador',1);const a=accById(el.dataset.id);if(!a||!PG.cloud())return;
 confirmBox('Conectar el celular de '+esc(a.name),'Se crea una clave para que ese celular mande los avisos de esta cuenta. Si ya había una, deja de servir.',async()=>{let k='';try{k=await rpc('cobro_aviso_crear',{p_comercio:cl.comercio.id,p_cuenta:a.id});}catch(e){return toast(/cobro_aviso|schema cache|404|does not exist/i.test(String(e.message||e))?'Falta actualizar el servidor (56-varias-billeteras.sql).':'No se pudo: '+String(e.message||e).slice(0,100),1);}
  audit('BILLETERA_CELULAR',a.name+' · clave nueva para los avisos');save();const url=CLOUD.url.replace(/\/$/,'')+'/functions/v1/mpago?c=aviso&k='+k,cu='{"titulo":"{not_title}","texto":"{notification}"}';
  const w=modal('Conectar el celular · '+esc(a.name),`<p>Hace falta un celular <b>Android</b> con la app de ${esc(a.tipo||'la billetera')} y la app gratuita <b>MacroDroid</b>, siempre con internet.</p>
  <ol style="padding-left:1.2rem;display:grid;gap:.5rem"><li>En MacroDroid creá una macro. Disparador: <b>Notificación recibida</b>, elegí sólo la app de ${esc(a.tipo||'la billetera')}.</li><li>Acción: <b>Petición HTTP</b>, método <b>POST</b>, con esta dirección:<div class="row" style="gap:.4rem;margin-top:.3rem"><input class="sp" id="bl-u" readonly value="${esc(url)}"><button class="btn sm" type="button" data-bl="bl-u">Copiar</button></div></li>
  <li>Contenido del cuerpo, tipo <b>application/json</b>:<div class="row" style="gap:.4rem;margin-top:.3rem"><input class="sp" id="bl-c" readonly value="${esc(cu)}"><button class="btn sm" type="button" data-bl="bl-c">Copiar</button></div></li><li>Guardá la macro, tocá <b>Probar conexión</b> acá y después pedí que te transfieran $ 1.</li></ol>
  <p class="sm warnbox">La dirección lleva una clave: no la compartas. Se muestra esta única vez.</p><p class="sm mut">Se guarda el importe y la hora, nunca el texto ni quién pagó. Es el aviso de la app: ante la duda, mirá la billetera antes de entregar.</p><div class="row"><button class="btn" type="button" id="bl-p">Probar conexión</button><span class="sm" id="bl-r" role="status"></span></div>`,{okText:'Listo',noCancel:true,wide:true});
  w.addEventListener('click',async e=>{const b=e.target.closest('[data-bl]');if(b){const i=w.querySelector('#'+b.dataset.bl);i.select();try{await navigator.clipboard.writeText(i.value);}catch(x){document.execCommand('copy');}b.textContent='Copiado';}
   if(e.target.id==='bl-p'){const r=w.querySelector('#bl-r');r.textContent='Probando…';try{const j=await(await fetch(url,{method:'POST',body:'{"prueba":true}'})).json();r.textContent=j.r==='prueba'?'✅ El servidor recibe los avisos de esta cuenta.':'No respondió bien: '+(j.error||'sin detalle');}catch(x){r.textContent='No se pudo conectar con el servidor.';}}});blAv=null;rerender();},'Crear clave');};

/* ---------- «Transferencias y avisos» con todas las cuentas ---------- */
let blF='';
if(typeof trShow==='function'){
 /* cada cartel y la voz dicen en qué cuenta entró; las cuentas sin aviso no suenan */
 {const o=mpaNotify;mpaNotify=function(p){if(p.id!=='prueba'&&!PG.avisa(p.cuenta))return;const n=PG.ctaN(p.cuenta),c0=avCartel,t0=mpaTxt;mpaTxt=q=>(MPA_TR.includes(q.medio)?'Transferencia aprobada en ':'Cobro aprobado en ')+n+' por '+money(q.monto);avCartel=(a,b,c)=>c0(a,b,p.id==='prueba'?c:n+(p.origen==='aviso'?' · según el aviso del celular':'')+(p.referencia?' · '+p.referencia:''));try{return o.apply(this,arguments);}finally{avCartel=c0;mpaTxt=t0;}};}
 {const o=trShow;trShow=function(on){const r=o.apply(this,arguments);const s=document.querySelector('#tr-pan .opts select');if(s&&on){s.setAttribute('aria-label','Billetera o banco');const N=[...new Set(['mp1'].map(PG.ctaN).concat(accList().filter(a=>a.av).map(a=>a.name)))];s.innerHTML='<option value="">Todas</option>'+N.map(n=>`<option ${n===blF?'selected':''}>${esc(n)}</option>`).join('');if(!s._bl){s._bl=1;s.addEventListener('change',()=>{blF=s.value;trPaint();});}
   const f=document.querySelector('#tr-pan footer');if(f&&!f.querySelector('[data-act=blIr]'))f.querySelector('[data-x]').insertAdjacentHTML('beforebegin','<button type="button" data-act="blIr">Ver con sus tickets</button>');}return r;};}
 {const o=trPaint;trPaint=function(){const T=TR_L;if(blF&&T)TR_L=T.filter(x=>PG.ctaN(x.cuenta)===blF);try{o.apply(this,arguments);}finally{TR_L=T;}
   const l=document.querySelector('#tr-pan .lst');if(trTab!=='tr'||!l||!T)return;const V=blF?T.filter(x=>PG.ctaN(x.cuenta)===blF):T;[...l.querySelectorAll('.it')].forEach((e,i)=>{const x=V[i];if(!x)return;const m=e.querySelector('.mut'),L=PG.links(String(x.id));if(m)m.textContent=fmtDT(Date.parse(x.fecha))+' · '+PG.ctaN(x.cuenta)+(x.origen==='aviso'?' · aviso del celular':' · op. '+x.id)+(L.length?' · '+L.map(r=>r.reft).join(', '):'');});};}
 A.blIr=()=>{trShow(false);go('movpagos');};}
