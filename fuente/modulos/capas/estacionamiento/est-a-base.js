/* ===== est-a · Capa ESTACIONAMIENTO (DEMO_CAPA=rubro,estacionamiento · DEMO_CATALOGO=estacionamiento) · base (V27.83) =====
   Playa de estacionamiento sobre el núcleo de Almacén RAVE (Vender, caja con arqueo, clientes y cuenta corriente, facturación simulada,
   menú público, legales, RR. HH.). Esta capa suma: cocheras por zona y tipo, tickets de ingreso/salida con QR, una única función de tarifa
   (primera hora + fracciones de 30 min con tolerancia y tope diario; por día, nocturna y ticket perdido), mensuales con cuota y morosos
   (ingreso sólo con PIN de supervisor), cuentas corrientes de hoteles con convenio y factura del período, y los subalquileres
   (lavadero y taller): servicios cobrados en la caja de la playa por cuenta y orden del locatario, canon + expensas y rendición con comisión.
   Todo rotulado «ejemplo». */
function isEstBuild(){const D=typeof window!=='undefined'&&window.RAVE_DEMO;return !!(D&&D.catalogo==='estacionamiento');}
(function(){if(!isEstBuild())return;
try{Object.assign(IC,{auto:'M5 16h14M3 16v-4l2-5h14l2 5v4M7 19a1.5 1.5 0 1 0 0-.01M17 19a1.5 1.5 0 1 0 0-.01',
 parking:'M5 3h14v18H5zM9 17V7h4a3 3 0 0 1 0 6H9',hotel:'M3 21V7l9-4 9 4v14M8 21v-5h8v5M8 10h2M14 10h2',gota:'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z'});}catch(e){}
const TIPOS={auto:'Auto',cam:'Camioneta / SUV',moto:'Moto',bus:'Colectivo / combi'};
/* 42 cocheras en 5 zonas */
const ZONAS=[['A','Zona A · autos','auto',12],['B','Zona B · autos','auto',10],['C','Zona C · camionetas','cam',8],['D','Zona D · motos','moto',8],['E','Zona E · colectivos y combis','bus',4]];
const TAR0={tol:10,hora:{auto:250000,cam:300000,moto:120000,bus:800000},frac:{auto:120000,cam:150000,moto:60000,bus:400000},tope:{auto:1800000,cam:2200000,moto:900000,bus:5000000},
 dia:{auto:2000000,cam:2500000,moto:1000000,bus:5500000},noche:{auto:900000,cam:1100000,moto:500000,bus:2500000},perdido:500000};
const D=()=>S.est||(S.est={cfg:{tar:JSON.parse(JSON.stringify(TAR0))},coch:[],tk:[],mens:[],loc:[],cxo:[],rend:[],fact:[],n:1000});
/* ===== una única función de tarifa ===== */
function tarifa(tipo,ms,modo){const T=D().cfg.tar;const min=Math.max(0,Math.ceil(ms/60000));const h=T.hora[tipo]||T.hora.auto,f=T.frac[tipo]||T.frac.auto,tp=T.tope[tipo]||T.tope.auto;
 const det=[];let tot=0;
 if(modo==='dia'){const d=Math.max(1,Math.ceil(min/1440));tot=d*(T.dia[tipo]||T.dia.auto);det.push(d+' día(s) × '+money(T.dia[tipo]||T.dia.auto));}
 else if(modo==='noche'){tot=T.noche[tipo]||T.noche.auto;det.push('Estadía nocturna');}
 else{const bloque=m=>{if(m<=T.tol)return 0;if(m<=60+T.tol)return h;const fr=Math.ceil((m-60-T.tol)/30);return h+fr*f;};
  const d=Math.floor(min/1440),r=min%1440;const pr=Math.min(tp,bloque(r));tot=d*tp+pr;
  if(d)det.push(d+' día(s) al tope diario ('+money(tp)+')');if(r<=T.tol&&!d)det.push('Dentro de la tolerancia ('+T.tol+' min): sin cargo');else if(r){det.push(bloque(r)>tp?'Tope diario: '+money(tp):'Primera hora '+money(h)+(r>60+T.tol?' + '+Math.ceil((r-60-T.tol)/30)+' fracción(es) de 30 min × '+money(f):''));}}
 if(modo==='perdido'){tot+=T.perdido;det.push('Ticket perdido: + '+money(T.perdido));}
 return{tot,min,det};}
const durTxt=min=>{const d=Math.floor(min/1440),h=Math.floor((min%1440)/60),m=min%60;return (d?d+' d ':'')+(h?h+' h ':'')+m+' min';};
const patN=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const patOk=s=>/^([A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2}|\d{3}[A-Z]{3}|[A-Z]\d{3}[A-Z]{3})$/.test(patN(s));
const patFmt=s=>{const p=patN(s);return /^[A-Z]{2}\d{3}[A-Z]{2}$/.test(p)?p.slice(0,2)+' '+p.slice(2,5)+' '+p.slice(5):/^[A-Z]{3}\d{3}$/.test(p)?p.slice(0,3)+' '+p.slice(3):p;};
const morosoDe=m=>!!m&&m.hasta<dkey(now());
const mensDe=pat=>D().mens.find(m=>m.activo!==false&&patN(m.pat)===patN(pat))||null;
const adentro=()=>D().tk.filter(t=>t.st==='adentro');
const tkDe=coch=>adentro().find(t=>t.coch===coch)||null;
const cochDe=id=>D().coch.find(c=>c.id===id)||null;
window.EST={TIPOS,ZONAS,TAR0,D,tarifa,durTxt,patN,patOk,patFmt,morosoDe,mensDe,adentro,tkDe,cochDe};

/* ---------- catálogo ---------- */
const CATS=[['es-park','Estacionamiento','#0e7490'],['es-lav','Lavadero (por cuenta y orden)','#0891b2'],['es-tal','Taller (por cuenta y orden)','#64748b'],['es-acc','Accesorios','#7c3aed']];
function catalogo(){const L=[];const mk=(id,name,rubro,price,o)=>Object.assign({id,name,sub:'',rubro,price,cost:0,stock:o&&o.stock!=null?o.stock:0,unit:'u',barcode:'',active:true,menu:true,desc:'',img:''},o||{});
 L.push(mk('es-p-hora','Estacionamiento por hora','es-park',250000,{vbrSvc:1,menu:false,posHide:true}),mk('es-p-dia','Estadía por día (24 h)','es-park',2000000,{vbrSvc:1,menu:false,posHide:true}),mk('es-p-noche','Estadía nocturna','es-park',900000,{vbrSvc:1,menu:false,posHide:true}),
  mk('es-p-mens','Cuota mensual de cochera','es-park',9500000,{vbrSvc:1,menu:false,posHide:true}));
 [['es-l-simple','Lavado exterior',900000,'lav'],['es-l-comp','Lavado completo',1500000,'lav'],['es-l-tapi','Limpieza de tapizados',3500000,'lav'],['es-t-aceite','Cambio de aceite (mano de obra)',1200000,'tal'],['es-t-gomeria','Gomería (parche)',700000,'tal']].forEach(([id,n,p,l])=>L.push(mk(id,n,l==='lav'?'es-lav':'es-tal',p,{vbrSvc:1,estLoc:l})));
 [['es-a-arom','Aromatizante para auto',350000,40],['es-a-franela','Franela de microfibra',280000,25],['es-a-agua','Agua mineral 500 ml',150000,48]].forEach(([id,n,p,s])=>L.push(mk(id,n,'es-acc',p,{stock:s,cost:Math.round(p*.55)})));
 return L;}
function base(d){const DD=window.RAVE_DEMO||{};
 d.tenant=Object.assign({},d.tenant,{name:'Estacionamiento Demo',legal:'Estacionamiento Demo S.R.L. (ejemplo)',slogan:DD.slogan||d.tenant.slogan,address:'Caseros 262, Salta Capital (dirección de ejemplo)',phone:'(0387) 400-2620',wa:'5493870002620'});
 d.menu=Object.assign({},d.menu,{title:'ESTACIONAMIENTO DEMO',sub:{es:'Playa de estacionamiento · por hora, por día y mensual',en:''},clubOn:false,
  pitch:{es:'**Cocheras por hora, por día y mensuales**, lavadero y taller en el mismo lugar.',en:''},promo:{on:true,es:'**Primer mes de cochera fija con 10 % de descuento** (ejemplo).',en:''},footer:{es:'Estacionamiento Demo · demo de Vincular Business',en:''}});
 if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];
 const keep=d.rubros.filter(r=>r.kind==='cobr'||r.kind==='shared'||r.kind==='sysgen');
 d.rubros=CATS.map(([id,name,color])=>({id,name,color,mNom:name.split(' ')[0],mTitle:name,layout:'rows',owner:'',reparte:false,kind:'rubro',mHint:'',alcohol:false,active:true})).concat(keep);
 d.products=catalogo();d.cfg.comboSeeded=1;d.cfg.negStock=true;
 d.cfg.ticket=Object.assign({},d.cfg.ticket||{},{msg:'Gracias por estacionar con nosotros. Conservá el ticket: sin él se cobra la tarifa de ticket perdido.'});
 d.coupons=[];d.loyalty=Object.assign({},d.loyalty,{reward:'Un lavado exterior sin cargo (ejemplo)',ledger:[],usedOtp:{}});
 d.puestos=[{id:'pu_soc',name:'Dueño',parent:'',holders:''},{id:'pu_sup',name:'Encargado de turno',parent:'pu_soc',holders:''},{id:'pu_cab',name:'Cajero de cabina',parent:'pu_sup',holders:''},{id:'pu_pla',name:'Playero',parent:'pu_sup',holders:''}];
 d.employees=[['Ramiro Cruz','pu_sup','Encargado de turno'],['Sofía Villa','pu_cab','Cajera de cabina'],['Bruno Lamas','pu_pla','Playero'],['Ian Rojas','pu_pla','Playero (noche)']].map(([n,p,c],i)=>({id:'em'+(i+1),name:n+' (ejemplo)',puestoId:p,rate:300000+i*10000,pin:String(5100+i*13),active:true,dept:'Playa',cargo:c}));
 d.tasks=[{id:'t1',title:'Recorrer la playa y controlar cocheras contra el sistema',puestoId:'pu_pla',freq:'daily',active:true},{id:'t2',title:'Cierre de turno ciego y entrega de caja',puestoId:'pu_cab',freq:'daily',active:true},
  {id:'t3',title:'Avisar por WhatsApp a los mensuales con la cuota vencida',puestoId:'pu_sup',freq:'weekly',dow:1,active:true},{id:'t4',title:'Rendir cobranzas al lavadero y al taller',puestoId:'pu_soc',freq:'monthly',dom:5,active:true}];
 d.roles=d.roles||{};d.roles.mostrador=Array.from(new Set((d.roles.mostrador||[]).concat(['sell','cash_mov','customers','tasks'])));d.roles.playero=['tasks','portal'];
 d.users=(d.users||[]).filter(u=>u.role==='admin'||u.role==='empleado');
 d.users.push({id:'us-sup',name:'Encargado · Ramiro',role:'supervisor',pin:'2222',empId:'em1'},{id:'us-caj',name:'Cabina · Sofía',role:'mostrador',pin:'3333',empId:'em2'});
 d.est=null;return d;}
function extras(){const E=D();const t0=now(),H=3600000,DAY=86400000;
 E.coch=[];ZONAS.forEach(([z,zn,tipo,n])=>{for(let i=1;i<=n;i++)E.coch.push({id:z+i,zona:z,tipo,man:z==='B'&&i===10});});
 /* hoteles con convenio (cuenta corriente) */
 const H1=[['Hotel Plaza del Cerro (ejemplo)','30715551117',10],['Hotel Colonial Salta (ejemplo)','30712223338',15],['Turismo Andino Excursiones (ejemplo)','30719998880',0]];
 const hot=H1.map(([n,cuit,conv],i)=>{const c=custCreate({name:n,last:'',wa:'387 401'+String(1100+i*7),club:false,comm:false},'ejemplo');c.taxid=cuit;c.limit=150000000;c.estHotel={conv};c.example=true;c.prov='Salta';c.loc='Salta';return c;});
 /* mensuales: 6 al día, 2 morosos (uno con cochera fija) */
 const NM=[['Carlos','Ibáñez','AE 123 KT','A1'],['Marina','Soria','AF 456 LP','A2'],['Jorge','Paz','AD 789 QR',''],['Lucía','Ríos','AC 321 MN','C1'],['Pedro','Gil','AB 654 ZX',''],['Ana','Sosa','AE 987 PO','A3'],['Raúl','Vega','AD 655 HB','A4'],['Elena','Mena','AA 111 BC','']];
 E.mens=NM.map(([n,a,p,coch],i)=>{const c=custCreate({name:n,last:a+' (ejemplo)',wa:'387 402'+String(2000+i*11),birth:'1985-0'+(1+i%9)+'-1'+i,club:false,comm:true},'ejemplo');c.example=true;
  const hasta=i===6||i===7?addDays(dkey(t0),-12-i):addDays(dkey(t0),5+i*3);return{id:'ms'+(i+1),cust:c.id,pat:p,tipo:i===3?'cam':'auto',coch,cuota:coch?9500000:7500000,hasta,activo:true};});
 E.mens.forEach(m=>{if(m.coch){const k=cochDe(m.coch);if(k)k.fija=m.id;}});
 /* locatarios del lavadero y el taller */
 E.loc=[{id:'lav',nombre:'Lavadero El Brillo (ejemplo)',canon:18000000,expensas:3500000,com:10,cuit:'20301112224'},{id:'tal',nombre:'Taller Rápido Norte (ejemplo)',canon:22000000,expensas:3500000,com:8,cuit:'20334445553'}];
 /* 31 de 42 cocheras ocupadas */
 const PAT=['AB 101 CD','AC 202 DE','AD 303 EF','AE 404 FG','AF 505 GH','AA 606 HJ','AB 707 JK','AC 808 KL','AD 909 LM','AE 110 MN','AF 211 NP','AA 312 PQ','AB 413 QR','AC 514 RS','AD 615 ST','AE 716 TU','AF 817 UV','AA 918 VW','AB 019 WX','AC 120 XY','AD 221 YZ','AE 322 ZA','AF 423 AB','AA 524 BC','AB 625 CD','AC 726 DE','AD 827 EF'];
 const libres=E.coch.filter(c=>!c.man&&!c.fija);let k=0;
 const tk=(o)=>{const t=Object.assign({id:'tk'+(++E.n),n:E.n,st:'adentro',serv:[],modo:'hora'},o);E.tk.push(t);return t;};
 const CUP={auto:11,cam:5,moto:5,bus:2};libres.forEach((c,i)=>{if(c.id==='E1'||!(CUP[c.tipo]>0))return;CUP[c.tipo]--;tk({pat:c.tipo==='moto'?String(100+i)+' ABC':c.tipo==='bus'?'AG '+String(300+i)+' BU':PAT[k++%PAT.length],tipo:c.tipo,coch:c.id,in:t0-(20+i*17)*60000,modo:i%9===4?'dia':'hora'});});
 /* colectivos de excursión (hotel) y autos de huéspedes a cuenta */
 tk({pat:'AF 900 TT',tipo:'bus',coch:'E1',in:t0-5*H,hotel:hot[2].id});tk({pat:'AE 512 HL',tipo:'auto',coch:libres.find(c=>c.tipo==='auto'&&!adentro().some(t=>t.coch===c.id)).id,in:t0-9*H,hotel:hot[0].id,modo:'dia'});
 tk({pat:'AD 341 HC',tipo:'cam',coch:libres.find(c=>c.tipo==='cam'&&!adentro().some(t=>t.coch===c.id)).id,in:t0-26*H,hotel:hot[1].id,modo:'dia'});
 /* mensuales adentro */
 E.mens.slice(0,5).forEach(m=>{const c=m.coch||(libres.find(x=>x.tipo===m.tipo&&!adentro().some(t=>t.coch===x.id))||{}).id;if(c)tk({pat:m.pat,tipo:m.tipo,coch:c,in:t0-(2+E.mens.indexOf(m))*H,mens:m.id});});
 /* un lavado pendiente en un auto que está adentro */
 const t1=adentro().find(t=>!t.hotel&&!t.mens&&t.tipo==='auto');if(t1)t1.serv.push({pid:'es-l-comp',price:1500000});
 /* historia: salidas cobradas de los últimos días (para tableros) y cobros por cuenta del lavadero sin rendir */
 for(let i=0;i<14;i++){const inT=t0-(i+1)*DAY+((i*37)%9)*H,ms=(1+i%5)*H+((i*13)%50)*60000;const r=tarifa('auto',ms,'hora');E.tk.push({id:'tk'+(++E.n),n:E.n,pat:PAT[(i*5)%PAT.length],tipo:'auto',coch:'A'+(1+i%12),in:inT,out:inT+ms,st:'cobrado',modo:'hora',serv:i%4===0?[{pid:'es-l-simple',price:900000}]:[],total:r.tot+(i%4===0?900000:0),demo:true});
  if(i%4===0)E.cxo.push({id:'cx'+i,loc:'lav',tk:'tk'+E.n,pid:'es-l-simple',imp:900000,ts:inT+ms,rendido:false});}
 /* factura de período de ejemplo ya emitida */
 E.fact.push({id:'fx1',n:'A 0003-00000121',hotel:hot[0].id,ts:t0-20*DAY,desde:addDays(dkey(t0),-50),hasta:addDays(dkey(t0),-20),tks:[],total:42000000,demo:true});
 audit('DEMO_ESTACIONAMIENTO','cocheras, tickets, mensuales, hoteles y locatarios de ejemplo');}
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{base(d);}catch(e){console.warn('estBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{S.sales=S.sales.filter(s=>!(s.demo&&/^hs/.test(s.id)&&s.cust));if(!S.est||!S.est.coch||!S.est.coch.length){S.est=null;extras();}}catch(e){console.warn('estExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;const prev=user;user=user||{id:'u1',name:'ADMIN',role:'admin'};
  try{const ids=[];for(const [rs,cuit,tel] of [['Insumos Lavaderos NOA (ejemplo)','30712345671','(0387) 400-0301'],['Distribuidora Salta Bebidas (ejemplo)','30698765433','(0387) 400-0302']]){if(typeof arcaCuitOk==='function'&&!arcaCuitOk(cuit))continue;const r=await LOCAL.supSave({razon_social:rs,cuit,condicion_iva:'Responsable Inscripto',telefono:tel,direccion:'Salta (ejemplo)'});ids.push(r.id);}
   const items=['es-a-arom','es-a-franela','es-a-agua'].filter(id=>prod(id)).map(id=>({producto_id:id,cantidad:12,precio_costo:Math.max(100,Math.round((prod(id).cost||prod(id).price*.6)/100))}));
   if(ids[0]&&items.length)await LOCAL.recibir({idempotency_key:'est-ej-rem-1',proveedor_id:ids[0],tipo_comprobante:'Factura',nro_comprobante:'0001-00004521',condicion_pago:'credito',observaciones:'Compra de ejemplo',items});
  }catch(e){console.warn('estSeed',e&&e.message);}user=prev;audit('DEMO_EJEMPLOS','proveedores y compra de ejemplo');save();};}
})();
