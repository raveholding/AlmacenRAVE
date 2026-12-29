/* ===== corr-a · Capa CORRALÓN (DEMO_CAPA=rubro,corralon · DEMO_CATALOGO=corralon) · base (V27.83) =====
   Corralón de materiales sobre el núcleo de Almacén RAVE, que ya trae Presupuestos, Acopios (vendido a precio congelado y retirado en partes con
   remito), Stock por depósito con transferencias, precios por presentación (palet, atado, caja) y acuerdos por cliente, cuenta corriente con
   límite y plazo, compras y proveedores. Esta capa suma: unidades del rubro (m², m³, metro lineal, kg; bolsa, barra y chapa por unidad),
   catálogo con presentaciones y depósitos/patios de ejemplo, clientes particulares, empresas y CONSTRUCTORES (gremio y obra grande con acuerdo
   por rubro), zonas de entrega con flete, y sus pantallas (calculadora de materiales, entregas y fletes, precios por proveedor en %, stock por
   depósito y patio, cuentas de clientes y constructores). Datos de ejemplo rotulados «ejemplo». */
function isCorrBuild(){const D=typeof window!=='undefined'&&window.RAVE_DEMO;return !!(D&&D.catalogo==='corralon');}
(function(){if(!isCorrBuild())return;
try{Object.assign(UNITS,{m2:'m²',m3:'m³',ml:'m'});}catch(e){}
try{Object.assign(IC,{obra:'M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6',camion:'M2 6h11v10H2zM13 9h4l4 4v3h-8zM6 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
 calc:'M6 3h12v18H6zM9 7h6M9 11h1M12 11h1M15 11h0M9 14h1M12 14h1M9 17h1M12 17h1M15 14v3',pct:'M5 19L19 5M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4'});}catch(e){}
const CATS=[['c-cem','Cementos, cales y adhesivos','#7b7f86'],['c-ari','Áridos','#b08a4e'],['c-hie','Hierros y mallas','#3d4a5c'],['c-lad','Ladrillos y bloques','#b4562f'],['c-rev','Pisos y revestimientos','#2f6f8f'],
 ['c-san','Sanitarios y grifería','#5a6e8c'],['c-pin','Pinturas e impermeabilizantes','#a16207'],['c-ele','Electricidad y plomería','#8a6bb0'],['c-tec','Techos y maderas','#6b8e4e'],['c-her','Herramientas','#5b7d3a'],['c-fer','Ferretería y bulonería','#0f766e']];
/* proveedores (clave → razón social de ejemplo) */
const SUPS={cem:['Cementera del Norte S.A. (ejemplo)','30712345671'],ari:['Cantera Los Cardones S.R.L. (ejemplo)','30698765433'],ace:['Aceros del Valle S.A. (ejemplo)','30711000018'],lad:['Cerámica del Norte S.R.L. (ejemplo)','30711000026'],
 rev:['Revestimientos Andino S.A. (ejemplo)','30711000034'],var:['Distribuidora Obra Fina (ejemplo)','20301234563']};
/* depósitos y patios */
const DEPS=[['d-sal','Salón de venta'],['d-cub','Depósito cubierto'],['d-ari','Patio de áridos'],['d-abi','Patio de hierros y ladrillos'],['d-sec','Corralón secundario (Ruta 51)']];
/* [id, nombre, marca, rubro, unidad de venta, $ por unidad, costo (% del precio), stock, mínimo, depósito principal, extras]
   unidad de venta: m2 · m3 · ml · kg (se venden con decimales) · bolsa · barra · chapa · u (por unidad). pres = presentación [nombre, cuántas unidades, % menos] */
const PR=[
 ['cem-50','Cemento portland 50 kg','Cementera del Norte','c-cem','bolsa',14500,.84,480,150,'d-cub',{kg:50,m3:.04,pres:['palet',48,4],sup:'cem'}],
 ['cem-alb','Cemento de albañilería 40 kg','Cementera del Norte','c-cem','bolsa',11200,.84,260,100,'d-cub',{kg:40,m3:.032,pres:['palet',56,3],sup:'cem'}],
 ['cal-25','Cal hidratada 25 kg','Calera del Valle','c-cem','bolsa',6900,.8,70,80,'d-cub',{kg:25,m3:.02,pres:['palet',60,3],sup:'cem'}],
 ['peg-25','Pegamento cerámico 25 kg','Adhesivos Sur','c-cem','bolsa',7800,.75,150,40,'d-cub',{kg:25,m3:.02,pres:['palet',56,3],sup:'cem'}],
 ['ari-are','Arena fina','Cantera Los Cardones','c-ari','m3',38000,.7,62,20,'d-ari',{kg:1500,m3:1,veh:'volcador',sup:'ari'}],
 ['ari-gru','Piedra partida 6-20','Cantera Los Cardones','c-ari','m3',56000,.72,48,20,'d-ari',{kg:1600,m3:1,veh:'volcador',sup:'ari'}],
 ['ari-rip','Ripio de río','Cantera Los Cardones','c-ari','m3',47000,.72,35,15,'d-ari',{kg:1700,m3:1,veh:'volcador',sup:'ari'}],
 ['ari-tie','Tierra negra tamizada','Cantera Los Cardones','c-ari','m3',31000,.7,28,10,'d-ari',{kg:1100,m3:1,veh:'volcador',sup:'ari'}],
 ['hie-6','Hierro liso 6 mm x 12 m','Aceros del Valle','c-hie','barra',6400,.88,220,80,'d-abi',{kg:2.66,m3:.0009,veh:'pluma',pres:['atado',12,3],sup:'ace'}],
 ['hie-8','Hierro nervado 8 mm x 12 m','Aceros del Valle','c-hie','barra',9800,.88,340,120,'d-abi',{kg:4.74,m3:.001,veh:'pluma',pres:['atado',12,3],sup:'ace'}],
 ['hie-10','Hierro nervado 10 mm x 12 m','Aceros del Valle','c-hie','barra',15600,.88,260,100,'d-abi',{kg:7.4,m3:.0012,veh:'pluma',pres:['atado',12,3],sup:'ace'}],
 ['mal-188','Malla sima Q188 (2,40 x 6 m)','Aceros del Valle','c-hie','u',61000,.86,10,12,'d-abi',{kg:36,m3:.05,veh:'pluma',sup:'ace'}],
 ['ala-16','Alambre de atar nº 16','Aceros del Valle','c-hie','kg',4800,.8,140,40,'d-sal',{kg:1,m3:.0002,sup:'ace'}],
 ['lad-hue','Ladrillo hueco 12x18x33','Cerámica del Norte','c-lad','u',820,.76,6200,2000,'d-abi',{kg:3.6,m3:.0071,pres:['palet',224,3],sup:'lad'}],
 ['lad-com','Ladrillo común','Cerámica del Norte','c-lad','u',420,.74,9000,3000,'d-abi',{kg:2.4,m3:.0021,pres:['palet',500,3],sup:'lad'}],
 ['blo-cem','Bloque de cemento 19x19x39','Prefabricados NOA','c-lad','u',1750,.78,1400,400,'d-abi',{kg:15,m3:.0141,pres:['palet',90,2],sup:'lad'}],
 ['cer-45','Cerámico piso 45x45 1ª','Revestimientos Andino','c-rev','m2',11900,.72,420,100,'d-sal',{kg:18,m3:.02,caja:2.03,pres:['caja',2.03,0],sup:'rev'}],
 ['por-60','Porcelanato 60x60 pulido','Revestimientos Andino','c-rev','m2',26500,.72,85,80,'d-sal',{kg:22,m3:.02,caja:1.44,pres:['caja',1.44,0],sup:'rev'}],
 ['rev-par','Revestimiento de pared 30x60','Revestimientos Andino','c-rev','m2',14900,.72,180,60,'d-sal',{kg:16,m3:.018,caja:1.8,pres:['caja',1.8,0],sup:'rev'}],
 ['pas-1','Pastina 1 kg','Adhesivos Sur','c-rev','u',1900,.6,220,60,'d-sal',{kg:1,m3:.001,sup:'cem'}],
 ['inod','Inodoro corto blanco','Sanitarios Aconcagua','c-san','u',98500,.78,22,6,'d-sal',{kg:18,m3:.12,sup:'var'}],
 ['gri-lav','Grifería monocomando lavatorio','Grifería Cuyo','c-san','u',58900,.7,30,8,'d-sal',{kg:1.5,m3:.004,sup:'var'}],
 ['tan-1000','Tanque de agua 1000 L tricapa','Plásticos NOA','c-san','u',238000,.8,4,3,'d-sec',{kg:38,m3:1.3,veh:'pluma',sup:'var'}],
 ['pin-lat','Látex interior 20 L','Pinturas del Sol','c-pin','u',112000,.7,48,15,'d-sal',{kg:28,m3:.025,sup:'var'}],
 ['imp-hid','Hidrófugo para mezcla 10 L','Química Andina','c-pin','u',33800,.7,40,10,'d-cub',{kg:11,m3:.011,sup:'var'}],
 ['cab-25','Cable unipolar 2,5 mm (por metro)','Cables del Plata','c-ele','ml',1350,.74,2400,600,'d-sal',{kg:.03,m3:.00005,pres:['rollo',100,5],sup:'var'}],
 ['pvc-110','Caño PVC 110 mm x 4 m','Plásticos NOA','c-ele','barra',19500,.76,90,30,'d-abi',{kg:7,m3:.04,sup:'var'}],
 ['cha-c25','Chapa acanalada galvanizada C25 x 3,05 m','Aceros del Valle','c-tec','chapa',41500,.85,160,50,'d-abi',{kg:14,m3:.02,veh:'pluma',sup:'ace'}],
 ['tir-33','Tirante de pino 3x3 x 3,05 m','Maderera del Norte','c-tec','u',18500,.8,120,40,'d-abi',{kg:7,m3:.0028,sup:'var'}],
 ['pal-anc','Pala ancha','Herramientas Cuyo','c-her','u',23500,.68,40,10,'d-sal',{kg:2.4,m3:.01,sup:'var'}],
 ['car-ref','Carretilla reforzada 100 L','Herramientas Cuyo','c-her','u',104000,.7,12,4,'d-sal',{kg:14,m3:.2,sup:'var'}],
 ['cla-2','Clavos 2"','Herramientas Cuyo','c-fer','kg',5200,.72,120,40,'d-sal',{kg:1,m3:.0002,sup:'var'}],
 ['fer-tor','Tornillos autoperforantes 6x1" (caja x100)','Bulonera Salta','c-fer','u',6900,.62,85,20,'d-sal',{kg:.4,m3:.0004,sup:'var'}],
 ['fer-tar','Tarugos nº 8 con tornillo (x50)','Bulonera Salta','c-fer','u',5400,.6,60,15,'d-sal',{kg:.3,m3:.0004,sup:'var'}],
 ['fer-bis','Bisagra 3" (par)','Bulonera Salta','c-fer','u',4200,.62,48,12,'d-sal',{kg:.2,m3:.0002,sup:'var'}],
 ['fer-can','Candado de bronce 40 mm','Herrajes Andinos','c-fer','u',12800,.64,26,8,'d-sal',{kg:.25,m3:.0002,sup:'var'}],
 ['fer-cer','Cerradura de seguridad doble paleta','Herrajes Andinos','c-fer','u',46500,.68,14,4,'d-sal',{kg:1.1,m3:.002,sup:'var'}],
 ['fer-sil','Silicona transparente 280 ml','Química Andina','c-fer','u',7800,.62,54,15,'d-sal',{kg:.35,m3:.0005,sup:'var'}],
 ['fer-cin','Cinta aisladora 20 m','Cables del Plata','c-fer','u',2100,.58,130,30,'d-sal',{kg:.1,m3:.0001,sup:'var'}],
 ['fer-foc','Foco LED 12 W luz fría','Cables del Plata','c-fer','u',3400,.6,96,24,'d-sal',{kg:.08,m3:.0003,sup:'var'}],
 ['fer-lla','Canilla esférica 1/2"','Grifería Cuyo','c-fer','u',9600,.65,32,10,'d-sal',{kg:.3,m3:.0003,sup:'var'}],
 ['her-tal','Taladro percutor 13 mm 750 W','Herramientas Cuyo','c-her','u',118000,.74,9,3,'d-sal',{kg:2.6,m3:.01,sup:'var'}],
 ['her-amo','Amoladora angular 115 mm 850 W','Herramientas Cuyo','c-her','u',96500,.74,11,3,'d-sal',{kg:2.2,m3:.008,sup:'var'}],
 ['her-dis','Disco de corte 115 mm','Herramientas Cuyo','c-her','u',2600,.55,180,40,'d-sal',{kg:.05,m3:.0001,sup:'var'}],
 ['her-mar','Martillo carpintero 500 g','Herramientas Cuyo','c-her','u',17900,.66,22,6,'d-sal',{kg:.7,m3:.001,sup:'var'}],
 ['her-met','Cinta métrica 5 m','Herramientas Cuyo','c-her','u',8900,.6,40,10,'d-sal',{kg:.2,m3:.0002,sup:'var'}]];
const UM_T={m2:'m²',m3:'m³',ml:'metro',kg:'kg',bolsa:'bolsa',barra:'barra',chapa:'chapa',u:'unidad'};
const umOf=p=>(p&&p.corrUM)||(p&&p.unit!=='u'?p.unit:'u');
const umTxt=p=>UM_T[umOf(p)]||'unidad';
const FRAC=p=>['m2','m3','ml','kg'].includes(umOf(p));
/* zonas de entrega con flete */
const ZON0=[{id:'z-cen',nombre:'Centro y macrocentro',flete:1800000,min:0,dias:'en el día'},{id:'z-nor',nombre:'Zona norte',flete:2500000,min:0,dias:'24 h'},{id:'z-sur',nombre:'Zona sur',flete:2500000,min:0,dias:'24 h'},
 {id:'z-cer',nombre:'Cerrillos y La Merced',flete:4500000,min:0,dias:'48 h'},{id:'z-r9',nombre:'Ruta 9 y obradores',flete:6500000,min:0,dias:'a coordinar'}];
const VEH0=[{id:'v1',nombre:'Camión volcador 6 m³',tipo:'volcador',capKg:9000,capM3:6},{id:'v2',nombre:'Camión con pluma',tipo:'pluma',capKg:7000,capM3:12},{id:'v3',nombre:'Furgón',tipo:'furgon',capKg:1200,capM3:6}];
const D=()=>S.corr||(S.corr={zonas:JSON.parse(JSON.stringify(ZON0)),veh:JSON.parse(JSON.stringify(VEH0)),ent:[],ajustes:[],web:[],supMap:{},seq:{ent:0}});
window.CORR={CATS,SUPS,DEPS,PR,UM_T,umOf,umTxt,FRAC,D};
function catalogo(){return PR.map(([id,name,brand,rubro,um,price,cf,stock,min,dep,x],i)=>{const o=x||{};const unit=['m2','m3','ml','kg'].includes(um)?um:'u';
 const p={id,name,sub:brand,rubro,price:Math.round(price*100),cost:Math.round(price*cf)*100,stock,unit,barcode:'779'+String(9100000000+i*137).slice(0,10),active:true,menu:true,desc:'',img:'',
  corrUM:um,min,corrDep:dep,kg:o.kg||0,m3:o.m3||0,veh:o.veh||'',corrSupK:o.sup||'var',corrCaja:o.caja||0,featured:i%6===0};
 if(o.pres){const [nm,q,pct]=o.pres;p.corrPres={nombre:nm,qty:q};if(pct>0)p.pres=[{lv:nm==='palet'?'p':nm==='atado'?'a':'r',qty:q,unit:Math.round(p.price*(100-pct)/100)}];}
 return p;});}
function base(d){const DD=window.RAVE_DEMO||{};
 d.tenant=Object.assign({},d.tenant,{name:'Corralón y Ferretería Demo',legal:'Corralón y Ferretería Demo S.R.L. (ejemplo)',slogan:DD.slogan||d.tenant.slogan,address:'Av. Ejemplo 3500, Salta Capital (dirección de ejemplo)',phone:'(0387) 400-3500',wa:'5493870003500'});
 d.menu=Object.assign({},d.menu,{title:'CORRALÓN Y FERRETERÍA DEMO',sub:{es:'Materiales, herramientas y ferretería · entrega en obra',en:''},clubOn:false,
  pitch:{es:'Pedí tu presupuesto de materiales: **precio por m², m³ o bolsa**, entrega en obra con flete por zona y acopio a precio congelado.',en:''},
  promo:{on:true,es:'**Palet de cemento con 4 % menos por bolsa** y acopio a precio congelado (ejemplo).',en:''},footer:{es:'Corralón y Ferretería Demo · demo de Vincular Business',en:''}});
 d.cfg.wholesale=Object.assign({},d.cfg.wholesale||{},{on:true,only:false,example:false,allowClub:false,grace:0,seeded:1,levels:[{id:'p',name:'Palet'},{id:'a',name:'Atado'},{id:'r',name:'Rollo'}]});
 const keep=d.rubros.filter(r=>r.kind==='cobr'||r.kind==='shared'||r.kind==='sysgen');
 d.rubros=CATS.map(([id,name,color])=>({id,name,color,mNom:name.split(' ')[0].replace(',',''),mTitle:name,layout:'rows',owner:'',reparte:false,kind:'rubro',mHint:'',alcohol:false,active:true})).concat(keep);
 d.products=catalogo();d.products.push({id:'corr-flete',name:'Flete a obra',sub:'',rubro:'c-her',price:1800000,cost:0,stock:0,unit:'u',barcode:'',active:true,menu:false,desc:'',img:'',vbrSvc:1,posHide:true,corrUM:'u'});
 d.cfg.comboSeeded=1;d.cfg.negStock=false;
 d.cfg.ticket=Object.assign({},d.cfg.ticket||{},{msg:'¡Gracias por su compra! Controle el material al recibirlo: los reclamos por faltantes se hacen al descargar.'});
 d.cfg.depots=DEPS.map(([id,name])=>({id,name,suc:''}));
 d.coupons=[];d.plans=[];d.members=[];d.loyalty=Object.assign({},d.loyalty,{reward:'Un flete sin cargo (ejemplo)',ledger:[],usedOtp:{}});
 d.puestos=[{id:'pu_soc',name:'Dueño',parent:'',holders:''},{id:'pu_most',name:'Mostrador y ventas',parent:'pu_soc',holders:''},{id:'pu_dep',name:'Depósito y entregas',parent:'pu_soc',holders:''}];
 d.employees=[['Responsable de depósito','pu_dep'],['Vendedor de mostrador','pu_most'],['Chofer del camión volcador','pu_dep']].map(([n,p],i)=>({id:'e'+(i+1),name:n+' (ejemplo)',puestoId:p,rate:250000+i*10000,pin:String(6100+i*17),active:true,dept:p==='pu_dep'?'Depósito':'Ventas',cargo:n}));
 d.tasks=[{id:'t1',title:'Armar la hoja de ruta del día siguiente',puestoId:'pu_dep',freq:'daily',active:true},{id:'t2',title:'Controlar remitos firmados y devolver los palets',puestoId:'pu_dep',freq:'daily',active:true},
  {id:'t3',title:'Revisar stock bajo y pedir a proveedores',puestoId:'pu_most',freq:'weekly',dow:1,active:true},{id:'t4',title:'Cobranza a constructores con la cuenta vencida',puestoId:'pu_soc',freq:'weekly',dow:3,active:true}];
 d.roles=d.roles||{};d.roles.vendedor=['sell','tasks','customers','orders','stockpile'];d.roles.deposito=['tasks','depots','purchases','stockpile','orders'];
 d.users=(d.users||[]).filter(u=>u.role==='admin'||u.role==='empleado');
 d.users.push({id:'us-sup',name:'Supervisor · Laura',role:'supervisor',pin:'2222',empId:''},{id:'us-ven',name:'Vendedor · Matías',role:'vendedor',pin:'3333',empId:'e2'},{id:'us-dep',name:'Depósito · Hugo',role:'deposito',pin:'4444',empId:'e1'});
 d.agreements=[];d.corr=null;return d;}
function extras(){const E=D();const t0=now(),DAY=86400000;
 /* clientes: constructores (gremio −8 %, obra grande −14 % por rubro, cuenta corriente) y particulares */
 const CL=[['Constructora Del Valle S.R.L.','','30711000018','constructor',14,1200000000,30,'Zona sur','Av. Bolivia 4100 (obra Torres del Sur)','Salta','Salta'],
  ['Arq. Mariana Torres','','27290000012','constructor',8,250000000,15,'Centro','Mitre 520 (casa Lavalle)','Salta','Salta'],
  ['Maestro mayor de obras Ríos','','20250000015','constructor',8,150000000,15,'Zona norte','Los Álamos 88 (obra barrio Castañares)','Salta','Salta'],
  ['Vialsa Obras Viales S.A.','','30711000034','empresa',14,2000000000,45,'Ruta 9 y obradores','Obrador Ruta 9 km 1580','Salta','Cerrillos'],
  ['Familia Gómez','','','particular',0,0,0,'Centro','Pasaje Güemes 340','Salta','Salta'],
  ['Carlos','Ibáñez (obra Tres Cerritos)','','particular',0,30000000,15,'Zona norte','Calle 4 lote 12, Tres Cerritos','Salta','Salta']];
 const ZN=n=>(E.zonas.find(z=>z.nombre===n)||{}).id||'';
 CL.forEach(([n,l,cuit,tipo,pct,lim,term,zona,dir,prov,loc],i)=>{const c=custCreate({name:n,last:l,wa:'387 403'+String(3000+i*13),club:tipo!=='empresa',comm:true},'ejemplo');
  Object.assign(c,{taxid:cuit,corrTipo:tipo,limit:lim,term,zone:zona,addr:dir,prov,loc,channel:tipo==='particular'?'minorista':'mayorista',example:true,corrZona:ZN(zona)});
  if(pct)CATS.forEach(([rid])=>{if(rid==='c-her'||rid==='c-fer')return;S.agreements.push({id:'ag-'+c.id+'-'+rid,cust:c.id,rubro:rid,pid:'',price:0,pct,from:'',to:'',active:true,by:'ejemplo',ts:t0,example:true});});});
 /* stock repartido entre depósitos y patios */
 try{S.products.forEach(p=>{if(!p.corrDep||!(p.stock>0))return;const r=dpRec(p.id);const sec=p.id==='cem-50'?60:p.id==='lad-hue'?800:p.id==='ari-are'?10:p.id==='hie-8'?40:0;r.q={};r.q[p.corrDep]=p.stock-sec;if(sec)r.q['d-sec']=sec;});}catch(e){}
 /* entregas de ejemplo (programada, en viaje, entregada) */
 const cs=S.customers.filter(c=>c.corrTipo);const mk=(c,items,f,st,veh)=>{const z=E.zonas.find(x=>x.id===c.corrZona)||E.zonas[0];E.ent.push({id:'en'+(++E.seq.ent),n:E.seq.ent,ts:t0-DAY,cust:c.id,dir:c.addr,zona:z.id,items,flete:z.flete,fecha:dkey(t0+f*DAY),veh,st,fletePagado:st!=='prog',example:true});};
 if(cs[0])mk(cs[0],[{pid:'cem-50',qty:48},{pid:'hie-8',qty:24}],1,'prog','v2');
 if(cs[3])mk(cs[3],[{pid:'ari-are',qty:6}],0,'viaje','v1');
 if(cs[1])mk(cs[1],[{pid:'cer-45',qty:40.6},{pid:'peg-25',qty:8}],-2,'entregada','v3');
 /* pedido de presupuesto desde la web */
 E.web.push({id:'w1',ts:t0-3*3600000,nombre:'Roberto (ejemplo)',tel:'+5493875550101',zona:'z-nor',items:[{pid:'lad-hue',qty:1200},{pid:'cem-alb',qty:20},{pid:'ari-are',qty:3}],nota:'Para una pared de 40 m²',st:'nuevo'});
 audit('DEMO_CORRALON','constructores, acuerdos de gremio, stock por depósito, entregas y pedido web de ejemplo');}
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{base(d);}catch(e){console.warn('corrBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{S.sales=S.sales.filter(s=>!(s.demo&&/^hs/.test(s.id)&&s.cust));if(!S.corr||!S.corr.ent||!S.corr.ent.length){S.corr=null;extras();}}catch(e){console.warn('corrExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){const o0=kiniSeedAsync;kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;const prev=user;user=user||{id:'u1',name:'ADMIN',role:'admin'};
  try{for(const [k,[rs,cuit]] of Object.entries(SUPS)){if(typeof arcaCuitOk==='function'&&!arcaCuitOk(cuit))continue;const r=await LOCAL.supSave({razon_social:rs,cuit,condicion_iva:'Responsable Inscripto',telefono:'(0387) 400-0'+String(100+Object.keys(SUPS).indexOf(k)),direccion:'Salta (ejemplo)'});if(r&&r.id)D().supMap[k]=r.id;}}catch(e){console.warn('corrSeed',e&&e.message);}
  user=prev;audit('DEMO_EJEMPLOS','Corralón y ferretería: proveedores de ejemplo');save();};}
try{Object.assign(PERMS,{corr_precios:'Actualizar precios por proveedor (%)'});if(typeof ROLES_LBL==='object'){ROLES_LBL.vendedor='Vendedor';ROLES_LBL.deposito='Depósito';}}catch(e){}
})();
