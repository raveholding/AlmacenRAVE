/* ===== free-a · Punto de venta GRATIS desde la fuente única (31/12/2026) =====
   Las mismas pantallas del Sistema VB en su edición gratuita: 1 caja, 1 usuario, sin nube obligatoria. Se arma con tools/clientes/armar-free.sh.
   · Nace vacío (nunca carga ejemplos) y NUNCA borra datos: DEMO_REAL=1 y, si el navegador no contesta, no guarda encima.
   · Trae solo lo que el comercio ya tenía cargado en la versión anterior (base «vb-puntodeventa»), sin tocar el original.
   · Lo propio de esta edición vive en S.cfg.free. */
const FREE={ver:'2.0',web:/^https?:$/.test(location.protocol),wa:'5493874484132',sitio:'https://www.vincularbusiness.com.ar/',ok:false,unlocked:false};
const fcfg=()=>{const c=S.cfg||(S.cfg={});return c.free||(c.free={});};
(function(){
FREE.hash=/access_token=/.test(location.hash)?location.hash.slice(1):'';if(FREE.hash)history.replaceState(null,'',location.pathname+location.search);
const COL=['#2f6f8f','#5b7d3a','#8a5a2b','#7a4b8c','#b0532f','#2e7d6b','#94773a','#4a5a8c','#a33f5a','#4b6b3f'];
const cat=(n,i)=>({id:i?uid():'fr-gen',name:n,owner:'',reparte:false,alcohol:false,kind:'rubro',color:COL[i%COL.length],mNom:n,mTitle:n,mHint:'',layout:'rows'});
FREE.cat=n=>cat(n,S.rubros.length);
FREE.vacio=function(){const d=emptyState();d.rubros=d.rubros.filter(r=>r.kind!=='rubro');d.rubros.unshift(cat('General',0));
 d.users=[{id:'u-adm',name:'Administrador',role:'admin',pin:''}];d.tenant=Object.assign({},d.tenant,{name:'Mi negocio',legal:'',cuit:'',iva:'',address:'',phone:'',wa:'',ig:'',fb:'',caja:1});
 d.employees=[];d.puestos=[];d.mermas=[];d.quotes=[];d.fiadoPays=[];d.returns=[];d.holds=[];d.audit=[];d.ctasks=[];d.gifts=[];d.members=[];d.lastSale=null;
 if(d.registers&&d.registers.length)d.registers=[Object.assign({},d.registers[0],{name:'Caja 1'})];
 if(d.loyalty)Object.assign(d.loyalty,{ledger:[],usedOtp:{}});if(d.cfg.wholesale)Object.assign(d.cfg.wholesale,{on:false,only:false});d.cfg.disVacio=1;d.cfg.vbfTv0=1;d.cfg.emptyStart=1;d.fidDemo=d.operDemo=d.crmDemo=d.lbDemo=d.giDemo=1;
 d.cfg.plan='esencial';d.cfg.mods=Object.assign({},d.cfg.mods,{pos_hold:1,price_hist:1,consulta_precio:1,bonif:1,foto_auto:1,movpagos:1,price_bulk:1,labels:0,kiosk:0,control:0,motivo_ticket:0,consumo:0,sucursales:0,cuit_arca:0,nc_parcial:0,asistia:0});
 d.cfg.free={v:2,ch:0,bk:{last:0,mark:0},setup:{}};d.cfg.ticket=Object.assign({},d.cfg.ticket,{msg:'¡Gracias por tu compra!'});return d;};

/* ---------- lo cargado en la versión anterior ---------- */
const MED={ef:'efectivo',deb:'debito',cre:'credito',cc:'fiado',tr:'transferencia'},n0=x=>Number.isFinite(+x)?+x:0,ent=x=>Math.round(n0(x));
FREE.esViejo=o=>!!(o&&o.v===1&&o.biz&&Array.isArray(o.products)&&Array.isArray(o.sales)&&!o.tenant);
FREE.convertir=function(o){const d=FREE.vacio(),B=o.biz||{},st=o.setup||{},quien=String(st.acceptedBy||'').trim()||'Administrador';
 Object.assign(d.tenant,{name:B.name||'Mi negocio',address:B.addr||'',phone:B.phone||'',cuit:B.cuit||'',wa:normWA(B.phone)?waFull(normWA(B.phone)):''});d.users[0].name=quien;d.users[0].pin=String(o.pin||'');
 Object.assign(d.cfg.ticket,{msg:B.msg||'',w:B.w===58?58:80});
 Object.assign(d.cfg.free,{rubro:B.rubro||'',setup:st,contacto:o.contacto||null,ctoSnooze:o.ctoSnooze||0,bk:Object.assign({last:0,mark:0},o.backup),ch:o.changes||0,nube:o.nube?Object.assign({},o.nube):undefined,creado:o.created||now(),desde1:now()});
 /* categorías */
 const nom=[];const pon=x=>{x=String(x||'General').trim()||'General';if(!nom.some(y=>y.toLowerCase()===x.toLowerCase()))nom.push(x);};pon('General');(o.cats||[]).forEach(pon);o.products.forEach(p=>pon(p.cat));
 const R=nom.map((x,i)=>x==='General'?d.rubros[0]:cat(x,i)),rid=x=>(R.find(r=>r.name.toLowerCase()===String(x||'General').trim().toLowerCase())||R[0]).id;d.rubros=R.concat(d.rubros.filter(r=>r.kind!=='rubro'));
 /* productos */
 d.repo=[];d.products=o.products.map(p=>{if(n0(p.min)>0)d.repo.push({id:p.id,min:n0(p.min)});return{id:p.id,name:String(p.name||'Producto'),sub:'',grupo:'',rubro:rid(p.cat),price:ent(p.price),cost:ent(p.cost),stock:n0(p.stock),unit:p.unit==='kg'?'kg':'u',barcode:String(p.code||''),plu:'',menu:true,active:p.active!==false,desc:'',featured:(o.fav||[]).includes(p.id),pres:[]};});
 const P=new Map(d.products.map(p=>[p.id,p]));
 /* clientes */
 d.customers=(o.clients||[]).map((c,i)=>{const w=normWA(c.phone);return{id:c.id,num:i+1,name:String(c.name||'Cliente'),last:'',birth:'',wa:w?waFull(w):'',dni:/^\d{7,8}$/.test(String(c.doc||'').replace(/\D/g,''))?String(c.doc).replace(/\D/g,''):'',taxid:/^\d{11}$/.test(String(c.doc||'').replace(/\D/g,''))?String(c.doc).replace(/\D/g,''):'',cards:[],cardSecrets:{},origin:'mostrador',consent:{club:false,comm:false,analytics:false,version:'v1-2026',ts:c.created||now()},ts:c.created||now(),status:'activo',limit:ent(c.limit),secret:uid()+uid(),notes:!w&&c.phone?'Teléfono: '+c.phone:''};});
 const C=new Map(d.customers.map(c=>[c.id,c]));
 /* cajas y cierres */
 const caja=d.tenant.caja||1,reg=(d.registers&&d.registers[0])||{id:'r1',name:'Caja 1'},cob=ensRub(d),mov=(ts,sess,type,concept,amount,x)=>{if(amount>0)d.movs.push(Object.assign({id:uid(),ts,sessId:sess,type:type==='in'?'ingreso':'egreso',rubro:cob,rubroName:'Caja del negocio',concept:String(concept||'Movimiento').slice(0,120),amount:ent(amount),user:quien},x));};
 const ab=o.caja&&o.caja.open,cajas=(o.cierres||[]).slice().reverse().concat(ab?[ab]:[]);let zn=0;
 cajas.forEach(c=>{d.sessions.push({id:c.id,caja,regId:reg.id,regName:reg.name||'Caja 1',branchId:'',openedBy:quien,openedAt:c.ts,opening:ent(c.init),closedAt:c.closeTs||0});(c.movs||[]).forEach(m=>mov(m.ts,c.id,m.type,m.why,m.amt));});
 (o.ccPays||[]).forEach(p=>{const cl=C.get(p.cli),nm=cl?cl.name:'cliente';let mid='';if(p.m==='ef'&&p.caja&&d.sessions.some(s=>s.id===p.caja)){mov(p.ts,p.caja,'in','Cobro cuenta corriente · '+nm,p.amt);mid=d.movs[d.movs.length-1].id;}
  d.fiadoPays.push({id:p.id,cust:p.cli,ts:p.ts,amount:ent(p.amt),method:MED[p.m]||'efectivo',user:quien,mov:mid,rubro:'cobr'});});
 cajas.filter(c=>c.closeTs).forEach(c=>{zn++;const by={};Object.entries(c.by||{}).forEach(([k,v])=>{if(v)by[MED[k]||k]=ent(v);});const day=dkey(c.closeTs);
  const data={total:ent(c.total),n:c.nSales||0,cash:ent((c.by||{}).ef),expectedCash:ent(c.exp),declared:ent(c.counted),diff:ent(c.diff),byPay:by,movs:d.movs.filter(m=>m.sessId===c.id).map(m=>({ts:m.ts,type:m.type==='ingreso'?'Ingreso':'Egreso',rubro:'Caja del negocio',concept:m.concept,amount:m.type==='ingreso'?m.amount:-m.amount}))};
  const text=['CIERRE DE CAJA N.º '+c.n,reg.name+' · '+dmy(day),'Ventas: '+data.n+' · Total '+money(data.total),'Por medio de pago:',...Object.entries(by).map(([k,v])=>'  '+(MET[k]||k)+': '+money(v)),'Fondo inicial '+money(ent(c.init)),'Efectivo esperado '+money(data.expectedCash)+' · contado '+money(data.declared),'Diferencia '+money(data.diff)].join('\n');
  const cl={id:uid(),ts:c.closeTs,zn,sessId:c.id,caja,regId:reg.id,regName:reg.name||'Caja 1',branchId:'',user:quien,day,opening:ent(c.init),data,text,notes:[],obs:c.note||''};cl.hash=sha256(JSON.stringify({data,text,ts:cl.ts,user:quien,sess:c.id}));d.closures.push(cl);});
 /* ventas, con su descuento repartido entre los artículos */
 const S1=new Map();
 d.sales=o.sales.map(s=>{const its=(s.items||[]),brut=its.map(i=>Math.round(n0(i.price)*n0(i.qty))),sub=brut.reduce((a,b)=>a+b,0),dt=Math.max(0,sub-ent(s.total));let acc=0;
  const items=its.map((i,k)=>{const x=k===its.length-1?dt-acc:Math.min(brut[k],Math.round(sub?dt*brut[k]/sub:0));acc+=x;const p=P.get(i.pid);return{pid:i.pid||'',name:i.name,rubro:p?p.rubro:R[0].id,qty:n0(i.qty),price:ent(i.price),cost:ent(i.cost),list:ent(i.price),disc:x,unit:i.unit==='kg'?'kg':'u'};});
  const pays=(s.pays&&s.pays.length?s.pays:[{m:s.pay,a:s.total}]).map(p=>({m:MED[p.m]||'efectivo',a:ent(p.a),fee:0})),fi=pays.filter(p=>p.m==='fiado').reduce((a,p)=>a+p.a,0),c=C.get(s.cli),tot=ent(s.total);
  const v={id:s.id,n:caja+'-'+s.n,ts:s.ts,user:quien,caja,sessId:s.caja||'',items,total:tot,method:pays.length>1?'mixto':pays[0].m,doc:'ticket_interno',status:s.voided?'anulada':'ok',fee:0,channel:'local',cust:c?c.id:'',custName:c?c.name:'',coupon:'',benefit:dt>0?{kind:'desc',label:'Descuento'+(s.discPct?' '+s.discPct+' %':''),disc:dt}:null,recv:ent(s.recv),fiado:fi>0,pays,fiadoAmt:fi,paid:tot-fi,balance:fi,vuelto:ent(s.change),pstate:fi<=0?'pagada':fi>=tot?'pendiente':'parcial'};
  if(s.voided){v.voidAt=s.voided;v.voidReason=s.voidWhy||'Anulada';v.voidBy=quien;}S1.set(s.id,v);return v;});
 d.seq={[caja]:Math.max(n0(o.seq&&o.seq.sale),...o.sales.map(s=>n0(s.n)),0)};const ult=d.sales[d.sales.length-1];d.lastSale=ult?ult.id:null;
 /* notas de crédito → devoluciones parciales */
 (o.ncs||[]).forEach(n=>{const v=S1.get(n.sale),usa=new Set();const f=v&&v.total&&v.items.length?1:1;let ac=0;const lines=(n.items||[]).map((x,k)=>{const i=v?v.items.findIndex((y,j)=>!usa.has(j)&&y.pid===x.pid&&y.name===x.name):-1;if(i>=0)usa.add(i);const am=k===n.items.length-1?ent(n.total)-ac:Math.round(n0(x.price)*n0(x.qty)*f);ac+=am;return{i:Math.max(0,i),pid:x.pid,name:x.name,rubro:(P.get(x.pid)||{rubro:R[0].id}).rubro,qty:n0(x.qty),amount:am};});
  d.returns.push({id:n.id,sale:n.sale,saleN:v?v.n:String(n.saleN),cust:n.cli||'',ts:n.ts,lines,total:ent(n.total),refund:n.refund==='ef'?'efectivo':'otro',motivo:n.why||'Nota de crédito',user:quien,sessId:n.caja||''});
  if(n.refund==='cc'&&n.cli)d.fiadoPays.push({id:uid(),cust:n.cli,ts:n.ts,amount:ent(n.total),method:'condonado',user:quien,mov:'',rubro:'cobr',reason:'Nota de crédito N.º '+n.n});});
 d.cfg.free.antes={productos:d.products.length,ventas:d.sales.length,clientes:d.customers.length,cierres:d.closures.length,espera:(o.holds||[]).length};
 /* ventas en espera: quedan en pausa */
 d.holds=(o.holds||[]).map((h,k)=>{const lines=(h.cart||[]).map(l=>({pid:l.pid,name:l.name,rubro:(P.get(l.pid)||{rubro:R[0].id}).rubro,qty:n0(l.qty),price:ent(l.price),cost:ent(l.cost),unit:l.unit==='kg'?'kg':'u',list:ent(l.price)})),c=C.get(h.cli);return{id:h.id||uid(),n:'E-'+(k+1),ts:h.ts||now(),user:quien,caja,lines,cust:c?c.id:'',custName:c?c.name:'',method:'efectivo',arca:false,coupon:'',chanSet:null,quote:'',note:'',total:lines.reduce((a,l)=>a+Math.round(l.qty*l.price),0)};});d.seqH=d.holds.length;
 try{if(o.theme)localStorage.setItem('rave.theme',o.theme==='system'?'auto':o.theme==='light'?'light':'dark');}catch(e){}
 return d;};
function ensRub(d){const x=d.rubros.find(r=>r.id==='sys-gen');if(!x)d.rubros.push({id:'sys-gen',name:'Caja del negocio',kind:'sysgen',color:'#6b7280',sys:true,reparte:false,owner:'',active:true});return'sys-gen';}
/* la base anterior se abre por fuera del espacio propio de este sistema (los demás la llaman con su prefijo) y sólo se LEE */
FREE.leerViejo=()=>new Promise(res=>{let fin=0;const ya=v=>{if(!fin){fin=1;res(v);}};setTimeout(()=>ya(null),6000);
 try{const r=IDBFactory.prototype.open.call(indexedDB,FREE.dbVieja);r.onupgradeneeded=()=>{try{r.transaction.abort();}catch(e){}};r.onerror=e=>{try{e.preventDefault();}catch(x){}ya(null);};r.onsuccess=()=>{const db=r.result;try{const q=db.transaction('kv').objectStore('kv').get(FREE.keyVieja);q.onsuccess=()=>{ya(q.result||null);db.close();};q.onerror=()=>{ya(null);db.close();};}catch(e){ya(null);db.close();}};}catch(e){ya(null);}});
FREE.dbVieja='vb-puntodeventa';FREE.keyVieja='state';

/* ---------- arranque: sin ejemplos ---------- */
demoExtras=function(){S=FREE.vacio();S.cfg.free.nuevo=1;};
['fidDemoSeed','operDemoSeed','crmDemoSeed','demoDistriSeed'].forEach(k=>{try{if(typeof window[k]==='function')window[k]=()=>{};}catch(e){}});
kiniSeedAsync=async function(){
 if(S.cfg&&S.cfg.free&&S.cfg.free.nuevo){
  /* ¿de verdad está vacío? se vuelve a leer con tiempo: si había datos y no se pudieron abrir, no se guarda nada encima */
  const T={},x=await Promise.race([loadState0(),new Promise(r=>setTimeout(()=>r(T),15000))]);
  if(x===T||(x&&x.v===3)){let bien=false;if(x!==T){try{S=mergeDefaults(x);bien=true;}catch(e){}}if(!bien){FREE.bloq=1;FREE.ok=true;return;}}
  else{let v=null;try{v=await FREE.leerViejo();}catch(e){}if(v&&FREE.esViejo(v)&&v.setup&&v.setup.done){try{S=mergeDefaults(FREE.convertir(v));}catch(e){console.warn('convertir',e);FREE.bloq=1;FREE.ok=true;return;}FREE.traido=1;}
   delete fcfg().nuevo;save();}}
 fcfg();FREE.ok=true;try{FREE.listo&&FREE.listo();}catch(e){console.warn('free',e);}};

/* ---------- guardar: enseguida, con aviso si el equipo no pudo ---------- */
let t=null,pend=false;FREE.svOk=true;
FREE.guardar=async()=>{if(!pend||FREE.bloq)return;pend=false;const c=JSON.parse(JSON.stringify(S));try{const db=await idb();await new Promise((a,e)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(c,'state');tx.oncomplete=a;tx.onerror=()=>e(tx.error);tx.onabort=()=>e(tx.error);});if(!FREE.svOk){FREE.svOk=true;FREE.avisos&&FREE.avisos();}}
 catch(e){const era=FREE.svOk;FREE.svOk=false;if(era){toast('No se pudo guardar. Hacé una copia de seguridad ahora.',1);FREE.avisos&&FREE.avisos();}}};
save=function(chg){if(FREE.bloq)return;if(chg!==false){const f=fcfg();f.ch=(f.ch||0)+1;}pend=true;clearTimeout(t);t=setTimeout(FREE.guardar,60);if(chg!==false&&FREE.alGuardar)FREE.alGuardar();};
addEventListener('pagehide',()=>FREE.guardar());document.addEventListener('visibilitychange',()=>{if(document.hidden)FREE.guardar();});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}

/* ---------- sin límite cargado = sin límite, como siempre en esta edición ---------- */
if(typeof wsCreditCheck==='function'){const o=wsCreditCheck;wsCreditCheck=function(c){return c&&!(c.limit>0)?{ok:1}:o.apply(this,arguments);};}
/* ---------- «Buscar en la web»: catálogos abiertos y gratuitos, por código de barras ---------- */
if(typeof pwBuscar==='function')pwBuscar=async function(q,signal){const c=pwCode(q);if(c.tipo==='interno'||c.tipo==='invalido')return{ok:false,error:c.nota,etapa:'validacion'};
 if(c.tipo!=='ean')return{ok:false,error:'Por nombre, tocá «Buscar en Google». Acá se busca con el código de barras.',etapa:'vacio'};
 const own=S.products.find(p=>p.barcode===c.code||(p.codes||[]).some(k=>k&&k.c===c.code));if(own)return{ok:false,existe:own.id,error:'Ese código ya está cargado: '+own.name+'.',etapa:'duplicado'};
 if(!FREE.web)return{ok:false,error:'La búsqueda por código viene en la versión del navegador. Cargalo a mano.',etapa:'config'};if(!navigator.onLine)return{ok:false,error:'Sin conexión: cargalo a mano.',etapa:'red'};
 for(const h of['openfoodfacts','openbeautyfacts','openproductsfacts']){try{const r=await fetch('https://world.'+h+'.org/api/v2/product/'+c.code+'.json?fields=product_name,product_name_es,brands,quantity',{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)continue;const j=await r.json();const p=j&&j.status===1&&j.product;if(p&&(p.product_name_es||p.product_name))return{ok:true,fuente:{openfoodfacts:'off',openbeautyfacts:'obf',openproductsfacts:'opf'}[h],confianza:.8,nota:c.nota,borrador:{barcode:c.code,nombre:p.product_name_es||p.product_name,marca:String(p.brands||'').split(',')[0],presentacion:p.quantity||'',categoria_fuente:'',descripcion:'',imagenes:[]}};}catch(e){if(signal&&signal.aborted)throw e;}}
 return{ok:false,error:'No está en los catálogos gratuitos. Tocá «Buscar en Google» o cargalo a mano.',etapa:'vacio'};};
})();
