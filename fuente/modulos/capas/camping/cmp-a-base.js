/* ===== cmp-a · Capa CAMPING (DEMO_CAPA=rubro,camping · DEMO_CATALOGO=camping) · base (V27.83) =====
   Club de camping sobre el núcleo de Almacén RAVE (Vender, caja, clientes y cuenta corriente, compras, RR. HH., contabilidad, menú público,
   legales). Esta capa suma: predio (parcelas, cabañas y domos), estadías con UNA función de precio (base por noche, adicionales, temporada alta
   por noche sólo sobre la base, descuento de socio activo con cuotas al día, una sola vez), sin superposición ni check-in en mantenimiento;
   mapa gastronómico de 14 unidades con tickets que se cobran o se imputan a la parcela (el stock baja una sola vez al cerrar el ticket);
   pileta, canchas (fútbol 5, fútbol 11, pádel) y salón con turnos, seña, aforo, recargo nocturno y descuento de socio; socios con cuotas y
   solicitudes desde la web; subalquileres a propietarios con liquidación 70/30 configurable. Datos de ejemplo rotulados «ejemplo». */
function isCmpBuild(){const D=typeof window!=='undefined'&&window.RAVE_DEMO;return !!(D&&D.catalogo==='camping');}
(function(){if(!isCmpBuild())return;
try{Object.assign(IC,{carpa:'M3 20L12 4l9 16zM12 4v16M8 20l4-6 4 6',pileta:'M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M7 15V5a2 2 0 0 1 4 0M13 15V5a2 2 0 0 1 4 0M7 9h6',
 mesa:'M4 10h16M6 10v9M18 10v9M8 6h8',socio:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',llave:'M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 0-5-5l2 2-2 2-2-2z'});}catch(e){}
const TIPOS={parcela:'Parcela',cabana:'Cabaña',domo:'Domo'};
const TAR0={parcela:{base:1200000,inc:2,adulto:450000,menor:250000,veh:300000},cabana:{base:6500000,inc:4,adulto:900000,menor:500000,veh:0},domo:{base:4800000,inc:2,adulto:800000,menor:400000,veh:0},
 alta:[['12-15','03-05'],['07-05','07-31']],pctAlta:30,pctSocio:15,
 inst:{pileta:{t:'Pileta',entrada:350000,menor:200000,turno:4500000,aforo:120},f5:{t:'Fútbol 5',turno:2400000},f11:{t:'Fútbol 11',turno:5500000},padel:{t:'Pádel',turno:1800000},salon:{t:'Salón de eventos',turno:12000000}},
 nocturno:{desde:19,pct:20},sena:30,propPct:70};
const D=()=>S.cmp||(S.cmp={cfg:{tar:JSON.parse(JSON.stringify(TAR0))},uni:[],est:[],mesas:[],turnos:[],ent:[],sol:[],prop:[],liq:[],seq:{est:0,turno:0,mesa:0}});
const nights=(a,b)=>Math.max(0,Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5));
const esAlta=d=>{const md=d.slice(5);return D().cfg.tar.alta.some(([a,b])=>a<=b?md>=a&&md<=b:(md>=a||md<=b));};
const socioDe=c=>c&&c.cmpSocio&&c.cmpSocio.activo!==false?c.cmpSocio:null;
const socioAlDia=c=>{const s=socioDe(c);return !!(s&&s.hasta>=dkey(now()));};
/* ===== una única función de precio del alojamiento ===== */
function calcularAlojamiento(o){const T=D().cfg.tar;const u=(D().uni.find(x=>x.id===o.uni)||{tipo:'parcela'});const t=T[u.tipo]||T.parcela;const n=nights(o.desde,o.hasta);
 const det=[];let base=0,altaN=0;for(let i=0;i<n;i++){const d=addDays(o.desde,i);const al=esAlta(d);if(al)altaN++;base+=al?Math.round(t.base*(100+T.pctAlta)/100):t.base;}
 const ad=Math.max(0,(o.adultos||0)-t.inc),adic=n*(ad*t.adulto+(o.menores||0)*t.menor+(o.veh||0)*t.veh);
 det.push(n+' noche(s) × base '+money(t.base)+(altaN?' (temporada alta +'+T.pctAlta+' % en '+altaN+' noche(s))':''));if(ad)det.push(ad+' adulto(s) adicional(es) × '+money(t.adulto)+' × '+n);if(o.menores)det.push(o.menores+' menor(es) × '+money(t.menor)+' × '+n);if(o.veh&&t.veh)det.push(o.veh+' vehículo(s) × '+money(t.veh)+' × '+n);
 const sub=base+adic;const c=o.cust?custById(o.cust):null;const soc=socioAlDia(c);const desc=soc?Math.round(sub*T.pctSocio/100):0;if(soc)det.push('Descuento de socio −'+T.pctSocio+' %');else if(socioDe(c))det.push('Socio con cuota vencida: sin descuento');
 return{n,base,adic,sub,desc,tot:sub-desc,altaN,det};}
const estDe=id=>D().est.find(e=>e.id===id)||null;
const estEn=(uni,dia)=>D().est.find(e=>e.uni===uni&&['reserva','adentro'].includes(e.st)&&e.desde<=dia&&dia<e.hasta)||null;
const solapa=(uni,desde,hasta,exc)=>D().est.some(e=>e.id!==exc&&e.uni===uni&&['reserva','adentro'].includes(e.st)&&desde<e.hasta&&e.desde<hasta);
const cargosTot=e=>(e.cargos||[]).reduce((a,c)=>a+c.imp,0);const pagosTot=e=>(e.pagos||[]).reduce((a,p)=>a+p.imp,0);const saldo=e=>cargosTot(e)-pagosTot(e);
window.CAMP={TIPOS,TAR0,D,nights,esAlta,socioDe,socioAlDia,calcularAlojamiento,estDe,estEn,solapa,cargosTot,pagosTot,saldo};
/* ---------- catálogo ---------- */
const CATS=[['cm-aloj','Alojamiento','#16a34a'],['cm-ins','Pileta, canchas y salón','#0891b2'],['cm-soc','Cuotas sociales','#7c3aed'],['cm-gas','Bar y restaurante','#b45309'],['cm-prov','Proveeduría','#64748b']];
function catalogo(){const L=[];const mk=(id,name,rubro,price,o)=>Object.assign({id,name,sub:'',rubro,price,cost:0,stock:0,unit:'u',barcode:'',active:true,menu:true,desc:'',img:''},o||{});
 L.push(mk('cm-p-aloj','Alojamiento (estadía)','cm-aloj',1200000,{vbrSvc:1,posHide:true,menu:false}),mk('cm-p-sena','Seña de reserva','cm-aloj',1000000,{vbrSvc:1,posHide:true,menu:false}),
  mk('cm-p-ent','Entrada a la pileta','cm-ins',350000,{vbrSvc:1}),mk('cm-p-entm','Entrada a la pileta (menor)','cm-ins',200000,{vbrSvc:1}),mk('cm-p-turno','Turno de cancha, pileta o salón','cm-ins',2400000,{vbrSvc:1,posHide:true,menu:false}),
  mk('cm-p-cuota','Cuota social mensual','cm-soc',1800000,{vbrSvc:1,posHide:true,menu:false}));
 [['cm-g-cer','Cerveza tirada 500 ml',450000,120],['cm-g-gas','Gaseosa 500 ml',250000,96],['cm-g-agua','Agua mineral 500 ml',180000,96],['cm-g-ham','Hamburguesa completa con papas',950000,40],['cm-g-emp','Empanadas (docena)',1300000,30],
  ['cm-g-pizza','Pizza muzzarella',1100000,25],['cm-g-cafe','Café con medialunas',380000,60],['cm-g-asado','Parrillada para dos',2600000,15]].forEach(([id,n,p,s])=>L.push(mk(id,n,'cm-gas',p,{stock:s,cost:Math.round(p*.45)})));
 [['cm-v-hielo','Bolsa de hielo 3 kg',250000,80],['cm-v-carbon','Carbón 4 kg',550000,60],['cm-v-lena','Leña (bolsa)',480000,50],['cm-v-yerba','Yerba 1 kg',520000,30],['cm-v-repel','Repelente de insectos',420000,40]].forEach(([id,n,p,s])=>L.push(mk(id,n,'cm-prov',p,{stock:s,cost:Math.round(p*.6)})));
 return L;}
function base(d){const DD=window.RAVE_DEMO||{};
 d.tenant=Object.assign({},d.tenant,{name:'Club Camping Demo',legal:'Club Camping Demo Asociación Civil (ejemplo)',slogan:DD.slogan||d.tenant.slogan,address:'Ruta 68 km 12, La Caldera, Salta (dirección de ejemplo)',phone:'(0387) 400-6800',wa:'5493870006800'});
 d.menu=Object.assign({},d.menu,{title:'CLUB CAMPING DEMO',sub:{es:'Camping, cabañas, pileta y canchas',en:''},clubOn:false,
  pitch:{es:'**Parcelas, cabañas y domos** junto al río, con pileta, canchas y restaurante. Socios con descuento.',en:''},promo:{on:true,es:'**Socios: 15 % menos en el alojamiento** con las cuotas al día (ejemplo).',en:''},footer:{es:'Club Camping Demo · demo de Vincular Business',en:''}});
 if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];
 const keep=d.rubros.filter(r=>r.kind==='cobr'||r.kind==='shared'||r.kind==='sysgen');
 d.rubros=CATS.map(([id,name,color])=>({id,name,color,mNom:name.split(' ')[0].replace(',',''),mTitle:name,layout:'rows',owner:'',reparte:false,kind:'rubro',mHint:'',alcohol:id==='cm-gas',active:true})).concat(keep);
 d.products=catalogo();d.cfg.comboSeeded=1;d.cfg.negStock=false;
 d.cfg.ticket=Object.assign({},d.cfg.ticket||{},{msg:'¡Gracias por elegirnos! Respetá el horario de silencio de 23 a 8 h.'});
 d.coupons=[];d.plans=[];d.members=[];d.loyalty=Object.assign({},d.loyalty,{reward:'Una noche de parcela sin cargo (ejemplo)',ledger:[],usedOtp:{}});
 d.puestos=[{id:'pu_soc',name:'Comisión directiva',parent:'',holders:''},{id:'pu_adm',name:'Administración y recepción',parent:'pu_soc',holders:''},{id:'pu_bar',name:'Bar y restaurante',parent:'pu_adm',holders:''},{id:'pu_man',name:'Mantenimiento y guardavidas',parent:'pu_adm',holders:''}];
 d.employees=[['Valeria Cáceres','pu_adm','Recepción'],['Diego Arce','pu_bar','Encargado del bar'],['Nicolás Tapia','pu_man','Guardavidas'],['Rosa Funes','pu_man','Mantenimiento']].map(([n,p,c],i)=>({id:'em'+(i+1),name:n+' (ejemplo)',puestoId:p,rate:280000+i*10000,pin:String(7100+i*19),active:true,dept:c,cargo:c}));
 d.tasks=[{id:'t1',title:'Recorrer el predio y controlar parcelas contra el sistema',puestoId:'pu_man',freq:'daily',active:true},{id:'t2',title:'Control de cloro y pH de la pileta',puestoId:'pu_man',freq:'daily',active:true},
  {id:'t3',title:'Confirmar por WhatsApp las reservas del fin de semana',puestoId:'pu_adm',freq:'weekly',dow:4,active:true},{id:'t4',title:'Liquidar a los propietarios de los subalquileres',puestoId:'pu_soc',freq:'monthly',dom:5,active:true}];
 d.roles=d.roles||{};d.roles.mostrador=Array.from(new Set((d.roles.mostrador||[]).concat(['sell','cash_mov','customers','tasks'])));d.roles.mozo=['sell','tasks'];
 d.users=(d.users||[]).filter(u=>u.role==='admin'||u.role==='empleado');
 d.users.push({id:'us-rec',name:'Recepción · Valeria',role:'mostrador',pin:'2222',empId:'em1'},{id:'us-bar',name:'Bar · Diego',role:'mozo',pin:'3333',empId:'em2'});
 d.cmp=null;return d;}
function extras(){const E=D();const t0=now(),hoy=dkey(t0),DAY=864e5;
 E.uni=[];for(let i=1;i<=24;i++)E.uni.push({id:'P'+String(i).padStart(2,'0'),tipo:'parcela',sector:i<=12?'Sector río':'Sector arboleda',man:i===17});
 for(let i=1;i<=6;i++)E.uni.push({id:'C'+String(i).padStart(2,'0'),tipo:'cabana',sector:'Cabañas',man:false});for(let i=1;i<=3;i++)E.uni.push({id:'D'+i,tipo:'domo',sector:'Domos',man:false});
 /* mapa gastronómico: 14 unidades */
 E.mesas=[];for(let i=1;i<=8;i++)E.mesas.push({id:'BAR-M'+String(i).padStart(2,'0'),zona:'Salón'});for(let i=1;i<=4;i++)E.mesas.push({id:'DECK-'+i,zona:'Deck'});E.mesas.push({id:'BARRA-1',zona:'Barra'},{id:'BARRA-2',zona:'Barra'});E.mesas.forEach(m=>{m.t=null;});
 /* socios */
 const NOM=[['Laura','Paz'],['Martín','Gil'],['Sofía','Ruiz'],['Pablo','Vera'],['Ana','Lamas'],['Diego','Rojas'],['Carla','Benítez'],['Hugo','Funes'],['Julia','Ortiz'],['Tomás','Arias']];
 const soc=NOM.map(([n,a],i)=>{const c=custCreate({name:n,last:a+' (ejemplo)',wa:'387 404'+String(4000+i*17),birth:'198'+(i%9)+'-0'+(1+i%9)+'-1'+(i%9),club:true,comm:true},'ejemplo');c.example=true;
  if(i<7)c.cmpSocio={num:100+i,cat:i%2?'familiar':'individual',hasta:i===5||i===6?addDays(hoy,-20-i):addDays(hoy,10+i*3),activo:true,cuota:i%2?2600000:1800000};c.prov='Salta';c.loc=i%3?'Salta':'La Caldera';return c;});
 /* propietarios (subalquiler) */
 E.prop=[{id:'pr1',nombre:'Familia Paz (ejemplo)',cust:soc[0].id,uni:['C02','P10'],pct:70},{id:'pr2',nombre:'Inversora Sol del Valle (ejemplo)',cust:'',uni:['D1','PILETA'],pct:70}];
 /* estadías: 6 adentro, 2 reservas futuras y 6 cerradas */
 const mk=(uni,ci,desde,hasta,ad,me,veh,st)=>{const o={uni,cust:soc[ci].id,desde,hasta,adultos:ad,menores:me,veh};const r=calcularAlojamiento(o);
  const e=Object.assign({id:'es'+(++E.seq.est),n:E.seq.est,ts:t0-3*DAY,st,precio:r,cargos:[{t:'Alojamiento '+uni+' · '+r.n+' noche(s)',imp:r.tot,ts:t0-3*DAY,origen:'aloj'}],pagos:[]},o);if(st!=='reserva')e.ci=new Date(desde+'T14:00:00').getTime();E.est.push(e);return e;};
 const e1=mk('P01',0,addDays(hoy,-2),addDays(hoy,2),2,1,1,'adentro');e1.pagos.push({imp:Math.round(e1.cargos[0].imp/2),medio:'transferencia',ts:t0-2*DAY});
 const e2=mk('P02',1,addDays(hoy,-1),addDays(hoy,1),3,0,1,'adentro');e2.cargos.push({t:'Consumo BAR-M05 · 2 cervezas',imp:900000,ts:t0-5*3600000,origen:'gas'});
 const e3=mk('P05',2,addDays(hoy,-3),hoy,2,2,1,'adentro');e3.pagos.push({imp:e3.cargos[0].imp,medio:'efectivo',ts:t0-3*DAY});
 const e4=mk('C02',3,addDays(hoy,-1),addDays(hoy,3),4,2,0,'adentro');e4.pagos.push({imp:Math.round(e4.cargos[0].imp*.3),medio:'transferencia',ts:t0-6*DAY,sena:true});
 mk('C04',4,addDays(hoy,-2),addDays(hoy,1),2,0,0,'adentro');mk('D1',7,addDays(hoy,-1),addDays(hoy,2),2,0,0,'adentro');
 mk('C01',8,addDays(hoy,5),addDays(hoy,9),4,2,0,'reserva');mk('P10',9,addDays(hoy,2),addDays(hoy,4),2,0,1,'reserva');
 for(let i=0;i<6;i++){const e=mk(['P03','C02','P10','D1','C03','P07'][i],i,addDays(hoy,-20+i*2),addDays(hoy,-18+i*2),2,i%3,1,'cerrada');e.pagos.push({imp:cargosTot(e),medio:'efectivo',ts:t0-(18-i*2)*DAY});e.co=t0-(18-i*2)*DAY;}
 /* ticket abierto en BAR-M02 asociado a P02: su check-out queda bloqueado */
 const m2=E.mesas.find(m=>m.id==='BAR-M02');m2.t={id:'tk'+(++E.seq.mesa),abierto:t0-3600000,est:e2.id,lines:[{pid:'cm-g-ham',qty:2,price:950000},{pid:'cm-g-gas',qty:2,price:250000}]};
 const m7=E.mesas.find(m=>m.id==='DECK-2');m7.t={id:'tk'+(++E.seq.mesa),abierto:t0-1800000,est:'',lines:[{pid:'cm-g-cer',qty:3,price:450000}]};
 /* turnos de hoy: cancha con seña, salón, pileta */
 const tu=(inst,dia,h,ci,st,sena)=>{const T=D().cfg.tar;const r=precioTurno(inst,h,soc[ci].id);E.turnos.push({id:'tu'+(++E.seq.turno),inst,dia,h,cust:soc[ci].id,precio:r.tot,sena:sena?Math.round(r.tot*T.sena/100):0,st,ts:t0});};
 tu('f5',hoy,20,1,'reservado',true);tu('padel',hoy,18,2,'reservado',true);tu('f11',addDays(hoy,1),17,5,'reservado',false);tu('salon',addDays(hoy,6),21,3,'reservado',true);
 E.ent.push({id:'en1',ts:t0-2*3600000,qty:6,menores:2,imp:6*350000+2*200000,est:'',medio:'efectivo'});
 /* solicitud de socio desde la web */
 E.sol.push({id:'so1',ts:t0-86400000,nombre:'Gabriel Molina (ejemplo)',tel:'+5493875550123',cat:'familiar',nota:'Somos 4, queremos venir los fines de semana',st:'pend'});
 audit('DEMO_CAMPING','predio, estadías, mesas, turnos, socios y propietarios de ejemplo');}
/* precio de un turno: tarifa de la instalación + recargo nocturno − descuento de socio */
function precioTurno(inst,h,cust){const T=D().cfg.tar;const i=T.inst[inst];let tot=i.turno;const det=[i.t+' '+money(i.turno)];if(h>=T.nocturno.desde){const r=Math.round(i.turno*T.nocturno.pct/100);tot+=r;det.push('Recargo nocturno +'+T.nocturno.pct+' %');}
 const c=cust?custById(cust):null;if(socioAlDia(c)){const d=Math.round(tot*T.pctSocio/100);tot-=d;det.push('Socio −'+T.pctSocio+' %');}return{tot,det};}
window.CAMP.precioTurno=precioTurno;
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{base(d);}catch(e){console.warn('cmpBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{S.sales=S.sales.filter(s=>!(s.demo&&/^hs/.test(s.id)&&s.cust));if(!S.cmp||!S.cmp.uni||!S.cmp.uni.length){S.cmp=null;extras();}}catch(e){console.warn('cmpExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;const prev=user;user=user||{id:'u1',name:'ADMIN',role:'admin'};
  try{const ids=[];for(const [rs,cuit,tel] of [['Distribuidora Salta Bebidas (ejemplo)','30712345671','(0387) 400-0401'],['Carbón y Leña del Valle (ejemplo)','30698765433','(0387) 400-0402']]){if(typeof arcaCuitOk==='function'&&!arcaCuitOk(cuit))continue;const r=await LOCAL.supSave({razon_social:rs,cuit,condicion_iva:'Responsable Inscripto',telefono:tel,direccion:'Salta (ejemplo)'});ids.push(r.id);}
   const items=['cm-g-cer','cm-g-gas','cm-v-carbon'].filter(id=>prod(id)).map(id=>({producto_id:id,cantidad:12,precio_costo:Math.max(100,Math.round((prod(id).cost||prod(id).price*.6)/100))}));
   if(ids[0]&&items.length)await LOCAL.recibir({idempotency_key:'cmp-ej-rem-1',proveedor_id:ids[0],tipo_comprobante:'Factura',nro_comprobante:'0001-00004521',condicion_pago:'credito',observaciones:'Compra de ejemplo',items});
  }catch(e){console.warn('cmpSeed',e&&e.message);}user=prev;audit('DEMO_EJEMPLOS','proveedores y compra de ejemplo');save();};}
})();
