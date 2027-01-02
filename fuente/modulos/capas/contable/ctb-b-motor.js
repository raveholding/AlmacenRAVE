/* ===== ctb-b · Capa CONTABLE · motor del estudio (02/01/2027) =====
   Las cuentas y pantallas del estudio (cartera, comprobantes, IVA, Ingresos Brutos, monotributo, vencimientos, datos de ARCA, sueldos,
   inversiones…), traídas de la demo anterior. Corre aislado: sus nombres no se cruzan con los del sistema (data-cact, #ctb-view…).
   La barra, los íconos, la caja, los usuarios, el ingreso y los módulos son los de Vincular Business: los une ctb-c-marco.js.
   Dinero en pesos (el sistema trabaja en centavos). */
(function(){if(typeof isCtbBuild!=='function'||!isCtbBuild())return;
const location={hash:'',pathname:'',href:String(window.location.href).split('#')[0],reload(){}},history={replaceState(){},pushState(){}};
/* ============ Utilidades ============ */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const ars=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n||0);
const num=(n,d=0)=>new Intl.NumberFormat('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d}).format(n||0);
const pct=n=>(n>=0?'+':'')+num(n,2)+'%';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sum=a=>a.reduce((x,y)=>x+(+y||0),0);
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const TODAY=(()=>{const d=new Date();d.setHours(0,0,0,0);return d})();
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const iso=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const fd=s=>{const d=pd(s);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()};
/* Feriados nacionales y días no laborables (2026 y comienzo de 2027): los vencimientos pasan al día hábil siguiente */
const FERIADOS=new Set(['2026-01-01','2026-02-16','2026-02-17','2026-03-23','2026-03-24','2026-04-02','2026-04-03','2026-05-01','2026-05-25','2026-06-15','2026-06-20','2026-07-09','2026-07-10','2026-08-17','2026-10-12','2026-11-23','2026-12-07','2026-12-08','2026-12-25','2027-01-01','2027-02-08','2027-02-09','2027-03-24','2027-03-26','2027-04-02']);
const _isoL=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const bizDay=d=>{const x=new Date(d);while(x.getDay()===0||x.getDay()===6||FERIADOS.has(_isoL(x)))x.setDate(x.getDate()+1);return x};
function hash(str){let h=2166136261;str=String(str);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
const TODAYISO=iso(TODAY);
function toast(m){window.CTBP.toast(m)}
function modal(title,body){$('#ctb-mbox').innerHTML=`<div class="mh"><h2>${title}</h2><button class="btn sm" data-cact="close">✕ Cerrar</button></div>${body}`;$('#ctb-modal').classList.add('on');runCharts()}
function closeModal(){$('#ctb-modal').classList.remove('on')}
function waLink(tel,msg){return 'https://wa.me/'+tel+'?text='+encodeURIComponent(msg)}
function download(name,text,type='text/csv'){const b=new Blob(['\ufeff'+text],{type:type+';charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const csv=rows=>rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\n');

/* ============ Datos ficticios ============ */
const STAFF=[
 {n:'CPN Titular',r:'Contadora titular',m:'Mat. CPCE 1234',p:'Acceso total'},
 {n:'CPN Andrés Villagra',r:'Contador impositivo',m:'Mat. CPCE 2210',p:'Impuestos, contabilidad, clientes'},
 {n:'Sofía Ramos',r:'Liquidación de sueldos',m:'—',p:'Sueldos y RRHH, documentos'},
 {n:'Lic. Federico Paz',r:'Asesor de inversiones (idóneo CNV)',m:'Mat. CNV demo',p:'Inversiones, perfil del inversor, cartera'},
 {n:'Marta Gómez',r:'Administración y atención',m:'—',p:'Agenda, honorarios, documentos'}
];
const CL=[
 {id:1,n:'Panadería La Espiga S.R.L.',cuit:'30-71452318-4',tipo:'Sociedad',det:'Responsable Inscripto · Elaboración de pan y pastelería',resp:0,hon:210000,emp:6,serv:['Contabilidad','IVA','Sueldos','Balance'],tel:'5493870000001',mail:'admin@laespiga.demo'},
 {id:2,n:'Carlos Benítez',cuit:'20-27845612-3',tipo:'Monotributo',cat:'H',det:'Monotributo · Transporte de cargas',resp:1,hon:48000,emp:0,fac12:70000000,serv:['Monotributo','Facturación'],tel:'5493870000002',mail:'cbenitez@correo.demo'},
 {id:3,n:'Dra. Lucía Fernández',cuit:'27-30211458-6',tipo:'Responsable Inscripto',det:'Responsable Inscripto · Servicios odontológicos',resp:1,hon:95000,emp:1,serv:['IVA','Ganancias','Sueldos','Autónomos'],tel:'5493870000003',mail:'lfernandez@correo.demo'},
 {id:4,n:'Constructora Norte S.A.',cuit:'30-70988214-7',tipo:'Sociedad',det:'Responsable Inscripto · Obras civiles',resp:0,hon:480000,emp:8,serv:['Contabilidad','IVA','Sueldos','Balance','Inversiones'],inv:true,perfil:'Moderado',tel:'5493870000004',mail:'finanzas@norte.demo'},
 {id:5,n:'Martín Quiroga',cuit:'20-25633109-5',tipo:'Persona humana',det:'Persona humana · Ganancias, Bienes Personales e inversiones',resp:3,hon:75000,emp:0,serv:['Ganancias','Bienes Personales','Inversiones'],inv:true,perfil:'Agresivo',tel:'5493870000005',mail:'mquiroga@correo.demo'},
 {id:6,n:'Almacén Don Ramón',cuit:'20-18433920-8',tipo:'Monotributo',cat:'D',bienes:true,det:'Monotributo · Venta de comestibles',resp:4,hon:42000,emp:0,fac12:26450000,serv:['Monotributo','Facturación'],tel:'5493870000006',mail:'donramon@correo.demo'},
 {id:7,n:'Agro Salta S.A.',cuit:'30-71120456-2',tipo:'Sociedad',det:'Responsable Inscripto · Producción agropecuaria',resp:0,hon:390000,emp:8,serv:['Contabilidad','IVA','Sueldos','Balance','Inversiones'],inv:true,perfil:'Moderado',tel:'5493870000007',mail:'tesoreria@agrosalta.demo'},
 {id:8,n:'Familia Rojas',cuit:'27-14920877-1',tipo:'Persona humana',det:'Persona humana · Bienes Personales e inversiones',resp:3,hon:65000,emp:0,serv:['Bienes Personales','Inversiones'],inv:true,perfil:'Conservador',tel:'5493870000008',mail:'rojas.familia@correo.demo'},
 {id:9,n:'Estudio Jurídico Paz & Asoc.',cuit:'30-69874512-9',tipo:'Sociedad',det:'Responsable Inscripto · Servicios jurídicos',resp:1,hon:160000,emp:4,serv:['Contabilidad','IVA','Sueldos'],tel:'5493870000009',mail:'info@pazyasoc.demo'},
 {id:10,n:'Verónica Salinas',cuit:'27-33105987-0',tipo:'Monotributo',cat:'B',det:'Monotributo · Diseño gráfico',resp:4,hon:38000,emp:0,fac12:15900000,serv:['Monotributo','Facturación'],tel:'5493870000010',mail:'vsalinas@correo.demo'},
 {id:11,n:'Ferretería El Tornillo S.R.L.',cuit:'30-71667893-5',tipo:'Sociedad',det:'Responsable Inscripto · Comercio minorista',resp:1,hon:175000,emp:5,serv:['Contabilidad','IVA','Sueldos','Balance'],tel:'5493870000011',mail:'ventas@eltornillo.demo'},
 {id:12,n:'Dr. Gabriel Ortiz',cuit:'20-22874630-9',tipo:'Responsable Inscripto',det:'Responsable Inscripto · Médico cirujano + inversiones',resp:3,hon:110000,emp:2,serv:['IVA','Ganancias','Inversiones','Sueldos'],inv:true,perfil:'Moderado',tel:'5493870000012',mail:'gortiz@correo.demo'},
 {id:13,n:'Hotel Los Cardones S.A.',cuit:'30-70455218-3',tipo:'Sociedad',det:'Responsable Inscripto · Hotelería y turismo',resp:0,hon:420000,emp:8,serv:['Contabilidad','IVA','Sueldos','Balance'],tel:'5493870000013',mail:'gerencia@loscardones.demo'},
 {id:14,n:'Tecnosur S.A.S.',cuit:'30-71889004-6',tipo:'Sociedad',det:'Responsable Inscripto · Desarrollo de software',resp:1,hon:230000,emp:3,serv:['Contabilidad','IVA','Sueldos'],tel:'5493870000014',mail:'hola@tecnosur.demo'}
];
function cuitDV(b){const w=[5,4,3,2,7,6,5,4,3,2];let t=0;for(let i=0;i<10;i++)t+=(+b[i])*w[i];const m=t%11;return m===0?0:11-m}
function cuitOk(c){const d=String(c).replace(/\D/g,'');if(d.length!==11)return false;const v=cuitDV(d.slice(0,10));return v!==10&&v===+d[10]}
function mkCuit(c){let b=String(c).replace(/\D/g,'').slice(0,10);let v=cuitDV(b);while(v===10){b=b.slice(0,9)+((+b[9]+1)%10);v=cuitDV(b)}return b.slice(0,2)+'-'+b.slice(2)+'-'+v}
CL.forEach(c=>{c.cuit=mkCuit(c.cuit)});
const cl=id=>CL.find(c=>c.id===+id)||{n:'—',cuit:'',tipo:'',hon:0};
let NEXTCL=15;
const TERM_DAY={IVA:[18,19,20,21,22],F931:[9,10,11,12,13],IIBB:[15,15,16,16,17],AUT:[3,4,5,6,7]};
const termIdx=c=>Math.floor(+c.cuit.slice(-1)/2);
let VID=1;
function vencClient(c){
 const out=[],ti=termIdx(c);
 for(let k=-1;k<=3;k++){
  const base=new Date(TODAY.getFullYear(),TODAY.getMonth()+k,1);
  const add=(tipo,day)=>{const f=bizDay(new Date(base.getFullYear(),base.getMonth(),day));const past=f<TODAY;const h=hash(c.id+tipo+iso(f));out.push({id:VID++,cid:c.id,tipo,fecha:iso(f),estado:past?(h%9===0?'Vencido':'Presentado'):'Pendiente'})};
  if(c.tipo==='Monotributo')add('Cuota Monotributo',20);
  else if(c.tipo==='Persona humana')add('Aportes autónomos / anticipos',TERM_DAY.AUT[ti]);
  else{add('IVA – DDJJ y pago',TERM_DAY.IVA[ti]);add('IIBB – anticipo',TERM_DAY.IIBB[ti])}
  if(c.emp>0)add('F.931 – Cargas sociales',TERM_DAY.F931[ti]);
 }
 return out;
}
const VEN=CL.flatMap(vencClient).sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0);
let FID=1001;
function factClient(c){
 const out=[];
 for(let k=-3;k<=0;k++){
  const m=new Date(TODAY.getFullYear(),TODAY.getMonth()+k,1),em=new Date(m.getFullYear(),m.getMonth(),3),h=hash(c.id+'f'+k);
  const est=k<-1?'Cobrada':k===-1?(h%5===0?'Pendiente':'Cobrada'):(h%3===0?'Cobrada':'Pendiente');
  out.push({id:FID++,cid:c.id,con:'Honorarios '+MESES[m.getMonth()]+' '+m.getFullYear(),imp:c.hon,em:iso(em),ve:iso(addD(em,15)),est});
 }
 return out;
}
const FACT=CL.flatMap(factClient);
const estF=f=>f.est==='Cobrada'?'Cobrada':(pd(f.ve)<TODAY?'Vencida':'Pendiente');
const DOCS=[];let DID=1;
(function(){const tp=['Balance y estados contables','DDJJ IVA','Resumen bancario','Comprobantes de compras','Libro IVA Ventas','Contrato social / estatuto','Poder / autorización ARCA','Recibos de sueldo','Resumen de cartera'];
 CL.forEach(c=>{const r=rng(c.id*77);const n=3+Math.floor(r()*3);for(let i=0;i<n;i++){const t=tp[Math.floor(r()*tp.length)];DOCS.push({id:DID++,cid:c.id,tipo:t,fecha:iso(addD(TODAY,-Math.floor(r()*40))),estado:r()<.18?'Pendiente':r()<.5?'Recibido':'Revisado',arch:t.toLowerCase().replace(/[^a-z]+/g,'_')+'.pdf'})}})})();
const TASKS=[
 {id:1,t:'Presentar DDJJ IVA – Panadería La Espiga',cid:1,who:1,due:iso(addD(TODAY,2)),col:0,pr:'Alta'},
 {id:2,t:'Armar balance de sumas y saldos al cierre',cid:4,who:0,due:iso(addD(TODAY,6)),col:1,pr:'Media'},
 {id:3,t:'Liquidar sueldos del mes + F.931',cid:13,who:2,due:iso(addD(TODAY,3)),col:1,pr:'Alta'},
 {id:4,t:'Informe mensual de cartera – Martín Quiroga',cid:5,who:3,due:iso(addD(TODAY,4)),col:2,pr:'Media'},
 {id:5,t:'Recategorización Monotributo – Carlos Benítez',cid:2,who:1,due:iso(addD(TODAY,9)),col:0,pr:'Alta'},
 {id:6,t:'Revisar rendimiento ON y rebalanceo – Agro Salta',cid:7,who:3,due:iso(addD(TODAY,5)),col:0,pr:'Media'},
 {id:7,t:'Conciliación bancaria – Hotel Los Cardones',cid:13,who:4,due:iso(addD(TODAY,-1)),col:3,pr:'Baja'},
 {id:8,t:'Alta de cliente nuevo y poder ARCA – Tecnosur',cid:14,who:4,due:iso(addD(TODAY,1)),col:2,pr:'Media'}
];
const COLS=['Pendiente','En curso','En revisión','Hecho'];
const APPT=[
 {d:iso(addD(TODAY,0)),h:'10:00',cid:4,m:'Revisión de balance trimestral',tp:'Reunión'},
 {d:iso(addD(TODAY,0)),h:'16:30',cid:5,m:'Rebalanceo de cartera y perfil',tp:'Inversiones'},
 {d:iso(addD(TODAY,1)),h:'09:30',cid:2,m:'Recategorización Monotributo',tp:'Consulta'},
 {d:iso(addD(TODAY,2)),h:'11:00',cid:1,m:'Firma de balance',tp:'Firma'},
 {d:iso(addD(TODAY,3)),h:'15:00',cid:8,m:'Presentación de propuesta de inversión',tp:'Inversiones'},
 {d:iso(addD(TODAY,4)),h:'10:30',cid:14,m:'Alta de cliente y relevamiento',tp:'Reunión'}
];

/* ----- Mercado ----- */
const MKT=[
 ['GGAL','Grupo Financiero Galicia','Acción',7850,1],['YPFD','YPF S.A.','Acción',41200,1],['PAMP','Pampa Energía','Acción',4890,1],
 ['BMA','Banco Macro','Acción',9320,1],['CEPU','Central Puerto','Acción',2310,1],['TXAR','Ternium Argentina','Acción',1180,1],
 ['AAPL','Apple Inc.','CEDEAR',21450,1],['MSFT','Microsoft','CEDEAR',29800,1],['KO','Coca-Cola','CEDEAR',16700,1],['MELI','MercadoLibre','CEDEAR',27300,1],['SPY','ETF S&P 500','CEDEAR',48900,1],
 ['AL30','Bonar 2030','Bono',71500,100],['GD30','Global 2030','Bono',74200,100],['AL35','Bonar 2035','Bono',64800,100],['GD41','Global 2041','Bono',59900,100],
 ['ONYPF','ON YPF Clase USD','ON',1015,100],['FCIMM','FCI Money Market Premium','FCI',2845.6,1]
].map(a=>{const r=rng(hash(a[0]));let p=a[3];const hist=[];for(let i=0;i<30;i++){p*=1+(r()-.5)*.02;hist.push(p)}const open=hist[hist.length-2];return{t:a[0],n:a[1],c:a[2],f:a[4],p:hist[hist.length-1],o:open,h:hist}});
const mk=t=>MKT.find(m=>m.t===String(t).toUpperCase());
const IDX={merval:{n:'S&P Merval',v:2105430,d:0.0},mep:{n:'Dólar MEP',v:1385,d:0},ccl:{n:'Dólar CCL',v:1402,d:0},of:{n:'Dólar oficial',v:1340,d:0},rp:{n:'Riesgo país',v:612,d:0,s:'pb'},cau:{n:'Caución 1d (TNA)',v:31.5,d:0,s:'%'}};
Object.values(IDX).forEach(x=>x.o=x.v);
const PF={
 4:{ars:3200000,usd:15000,pos:[['AL30',4200000,68000],['ONYPF',2500000,990],['FCIMM',350000,2700],['GGAL',2500,7000]],real:0},
 5:{ars:1850000,usd:2200,pos:[['GGAL',400,7100],['YPFD',90,38000],['AAPL',120,19800],['MELI',40,24500],['AL30',150000,69000]],real:0},
 7:{ars:5400000,usd:42000,pos:[['AL35',6000000,61000],['GD41',3000000,57500],['ONYPF',4000000,1002],['FCIMM',800000,2650]],real:0},
 8:{ars:900000,usd:6000,pos:[['KO',150,15600],['SPY',60,45100],['AL30',500000,70100],['FCIMM',1200000,2610]],real:0},
 12:{ars:2100000,usd:4500,pos:[['PAMP',700,4500],['BMA',300,8800],['MSFT',50,27400],['GD30',900000,72500]],real:0}
};
const ORD=[];let OID=1;
(function(){const now=Date.now();[[5,'GGAL','C',100,7650],[7,'AL35','C',500000,64200],[12,'MSFT','C',10,29400],[8,'KO','V',20,16500],[4,'FCIMM','C',100000,2830]].forEach((o,i)=>{const gross=o[3]*o[4]/(mk(o[1]).f);const fee=gross*.006*1.21+gross*.0008;ORD.push({id:OID++,ts:now-(i+1)*3600e3*7,cid:o[0],t:o[1],side:o[2],q:o[3],px:o[4],fee,est:'Ejecutada'})})})();
function pfValue(cid){const p=PF[cid];if(!p)return{inv:0,ars:0,usd:0,total:0,pl:0,cost:0};let inv=0,cost=0;p.pos.forEach(x=>{const m=mk(x[0]);inv+=x[1]*m.p/m.f;cost+=x[1]*x[2]/m.f});const usd=p.usd*IDX.mep.v;return{inv,ars:p.ars,usd,total:inv+p.ars+usd,pl:inv-cost,cost}}
const AUM=()=>sum(Object.keys(PF).map(k=>pfValue(+k).total));
const PERFIL_ALLOC={Conservador:[['Renta fija / bonos',45],['FCI Money Market',30],['ON y letras',15],['CEDEARs',10]],Moderado:[['Renta fija / bonos',35],['Acciones locales',20],['CEDEARs',25],['FCI / ON',20]],Agresivo:[['Acciones locales',35],['CEDEARs',35],['Bonos',15],['Liquidez / FCI',15]]};

/* ----- Contabilidad ----- */
const PLAN=[
 ['1.1.01','Caja','A'],['1.1.02','Banco cuenta corriente','A'],['1.1.03','Deudores por ventas','A'],['1.1.04','Mercaderías','A'],['1.1.05','IVA Crédito Fiscal','A'],['1.1.06','Plataformas de cobro a liquidar','A'],['1.2.01','Bienes de uso','A'],
 ['2.1.01','Proveedores','P'],['2.1.02','Sueldos a pagar','P'],['2.1.03','Cargas sociales a pagar','P'],['2.1.04','IVA Débito Fiscal','P'],['2.1.05','Deudas fiscales','P'],
 ['3.1.01','Capital social','PN'],['3.1.02','Resultados no asignados','PN'],['3.1.03','Ajuste del capital','PN'],
 ['4.1.01','Ventas','RP'],['4.2.01','Otros ingresos','RP'],
 ['5.1.01','Costo de mercaderías vendidas','RN'],['5.2.01','Sueldos y jornales','RN'],['5.2.02','Cargas sociales','RN'],['5.2.03','Alquileres','RN'],['5.2.04','Servicios públicos','RN'],['5.2.05','Honorarios profesionales','RN'],['5.2.06','Impuestos y tasas','RN'],['5.2.07','Comisiones de plataformas de venta','RN'],['5.3.01','Resultado por exposición a la inflación (RECPAM)','RN']
];
const cta=c=>PLAN.find(p=>p[0]===c)||[c,c,'A'];
const AS={};
function asientos(cid){
 if(AS[cid])return AS[cid];
 const r=rng(cid*131),k=Math.round((.6+r()*1.8)*100)/100,R=x=>Math.round(x*k);
 const mk1=(i,d,desc,lines)=>({n:i,f:iso(addD(TODAY,-d)),desc,l:lines});
 const cap=R(4000000),cmp=R(2600000),vta=R(5200000),sue=R(1500000),alq=R(420000);
 AS[cid]=[
  mk1(1,75,'Aporte de capital inicial',[['1.1.02',cap,0],['3.1.01',0,cap]]),
  mk1(2,62,'Compra de mercaderías según FC A',[['1.1.04',cmp,0],['1.1.05',Math.round(cmp*.21),0],['2.1.01',0,Math.round(cmp*1.21)]]),
  mk1(3,50,'Ventas del período – facturas B/A',[['1.1.03',Math.round(vta*1.21),0],['4.1.01',0,vta],['2.1.04',0,Math.round(vta*.21)]]),
  mk1(4,41,'Cobranza a clientes – depósito bancario',[['1.1.02',Math.round(vta*.9),0],['1.1.03',0,Math.round(vta*.9)]]),
  mk1(5,33,'Pago a proveedores – transferencia',[['2.1.01',Math.round(cmp*.8),0],['1.1.02',0,Math.round(cmp*.8)]]),
  mk1(6,24,'Devengamiento de sueldos y jornales',[['5.2.01',sue,0],['2.1.02',0,sue]]),
  mk1(7,24,'Devengamiento de cargas sociales (F.931)',[['5.2.02',Math.round(sue*.24),0],['2.1.03',0,Math.round(sue*.24)]]),
  mk1(8,12,'Alquiler del local + IVA',[['5.2.03',alq,0],['1.1.05',Math.round(alq*.21),0],['1.1.02',0,Math.round(alq*1.21)]]),
  mk1(9,5,'Costo de mercaderías vendidas',[['5.1.01',Math.round(cmp*.7),0],['1.1.04',0,Math.round(cmp*.7)]])
 ];
 return AS[cid];
}
function balanceSyS(cid){const m={};asientos(cid).forEach(a=>a.l.forEach(l=>{m[l[0]]=m[l[0]]||{d:0,h:0};m[l[0]].d+=l[1];m[l[0]].h+=l[2]}));return PLAN.filter(p=>m[p[0]]).map(p=>({c:p[0],n:p[1],t:p[2],d:m[p[0]].d,h:m[p[0]].h,s:m[p[0]].d-m[p[0]].h}))}

/* ----- IVA ----- */
const COMP={};
function comprobantes(cid,ym){
 const key=cid+'|'+ym;if(COMP[key])return COMP[key];
 const r=rng(hash(key)),mkc=(tp,n)=>Array.from({length:n},(_,i)=>{const neto=Math.round((40000+r()*900000)/100)*100;const al=[21,21,21,10.5,27][Math.floor(r()*5)];return{tp,f:'0001-'+String(Math.floor(1000+r()*8000)).padStart(8,'0'),cp:tp==='V'?['Consumidor final','Cliente SA','Cliente SRL','Cliente '+(i+1)][Math.floor(r()*4)]:['Proveedor Norte','Distribuidora Sur','Mayorista NOA','Servicios SA'][Math.floor(r()*4)],neto,al}});
 COMP[key]={v:mkc('V',8),c:mkc('C',7)};return COMP[key];
}
/* ----- Sueldos ----- */
const NOMBRES=['Juan Pérez','María Gómez','Luis Rojas','Ana Torres','Pedro Díaz','Carla Molina','Diego Suárez','Paula Vega','Jorge Luna','Rocío Acosta','Hugo Ibarra','Lorena Paz'];
const CARGOS=['Administrativo/a','Vendedor/a','Operario/a','Encargado/a','Auxiliar contable','Recepcionista','Cocinero/a','Maestro mayor'];
const EMPL={};
function empleados(cid){
 if(EMPL[cid])return EMPL[cid];const c=cl(cid),r=rng(cid*911);
 EMPL[cid]=Array.from({length:Math.min(c.emp,8)},(_,i)=>({n:NOMBRES[(cid+i*3)%NOMBRES.length],cuil:'20-'+String(20000000+Math.floor(r()*9000000))+'-'+Math.floor(r()*9),cargo:CARGOS[Math.floor(r()*CARGOS.length)],bas:Math.round((650000+r()*700000)/1000)*1000,ant:Math.floor(r()*12)}));
 return EMPL[cid];
}
const LQ={jub:11,pami:3,os:3,sind:2,patr:23.5,pres:8.33,antp:1};

/* ============ Estado ============ */
const S={view:'dash',tab:{imp:'iva',cont:'diario',venc:'lista',cart:'pos'},vf:{cid:'',est:'',tipo:''},vday:'',vm:{y:TODAY.getFullYear(),m:TODAY.getMonth()},cf:'',ctf:'',
 cidCont:1,cidIva:1,ivaYM:TODAYISO.slice(0,7),cidSue:1,cidPf:5,cidPortal:1,cidDoc:'',honF:'',tick:0,perfSel:5,perfAns:{},monoSim:{fac:0}};
let CH=[];
const NAV=[
 ['General'],['dash','Panel general','🏠'],['avance','Avance mensual','🗂️'],['cli','Clientes','👥'],['tareas','Agenda y tareas','🗓️'],
 ['Estudio contable'],['venc','Vencimientos','⏰'],['ventas','Ventas y compras','🛒'],['imp','Impuestos','🧾'],['papeles','Papeles de trabajo','📑'],['cont','Contabilidad','📒'],['sue','Sueldos y RRHH','💼'],['docs','Documentos','📁'],
 ['Datos de ARCA'],['arca','Domicilio fiscal, cuentas y CCMA','🏛️'],
 ['Digitalización'],['ia','Carga de facturas con IA','🤖'],['ecom','E-commerce y facturación','🛍️'],
 ['Inversiones en bolsa'],['mkt','Mercado en vivo','📈'],['cart','Cartera y órdenes','💹'],['perf','Perfil del inversor','🎯'],
 ['Administración'],['hon','Honorarios y cobranzas','💳'],['portal','Portal del cliente','🔐'],['sitio','Consultas y servicios de la web','🌐'],['rep','Reportes con tu marca','🎨'],['api','API para empresas','🔌'],['usr','Usuarios y permisos','🔑'],['cfg','Configuración','⚙️']
];
const V={};
const badge=(t,k)=>`<span class="badge b-${k}">${t}</span>`;
const stBadge=e=>({Presentado:'ok',Pendiente:'warn',Vencido:'bad',Cobrada:'ok',Vencida:'bad',Recibido:'info',Revisado:'ok',Ejecutada:'ok'}[e]||'info');
const respN=c=>STAFF[c.resp].n;
const clOpts=(sel,filter)=>CL.filter(filter||(()=>true)).map(c=>`<option value="${c.id}" ${+sel===c.id?'selected':''}>${esc(c.n)}</option>`).join('');
const kpi=(l,v,s,c)=>`<div class="card kpi"><small>${l}</small><b>${v}</b><span class="${c||'mut'}">${s||''}</span></div>`;

/* ============ Gráficos (canvas) ============ */
function cv(id,fn){CH.push(()=>{const c=document.getElementById(id);if(!c||!c.getContext)return;const w=c.clientWidth||300,h=+c.dataset.h||190,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;c.style.height=h+'px';const x=c.getContext('2d');if(!x)return;x.scale(dpr,dpr);x.clearRect(0,0,w,h);fn(x,w,h)})}
function runCharts(){requestAnimationFrame(()=>CH.forEach(f=>{try{f()}catch(e){}}))}
const PAL=['#4C8DF6','#4f9dff','#2fbf8a','#ef5b6b','#a77bff','#f2b441','#35c6d6','#ff8a5b'];
const cssv=n=>getComputedStyle(document.querySelector('.ctb')||document.documentElement).getPropertyValue(n).trim();
function chartBar(id,labels,vals,fmt){cv(id,(x,w,h)=>{const mx=Math.max(...vals,1),pl=8,pb=22,bw=(w-pl*2)/vals.length;x.font='11px system-ui';x.textAlign='center';vals.forEach((v,i)=>{const bh=(h-pb-20)*v/mx,bx=pl+i*bw+bw*.15,by=h-pb-bh;const g=x.createLinearGradient(0,by,0,h-pb);g.addColorStop(0,cssv('--gold'));g.addColorStop(1,'rgba(76,141,246,.25)');x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(bx,by,bw*.7,bh,5):x.rect(bx,by,bw*.7,bh);x.fill();x.fillStyle=cssv('--mut');x.fillText(labels[i],bx+bw*.35,h-6);x.fillStyle=cssv('--txt');x.fillText(fmt?fmt(v):v,bx+bw*.35,by-5)})})}
function chartDonut(id,labels,vals){cv(id,(x,w,h)=>{const tot=sum(vals)||1,r=Math.min(h,w*.5)/2-6,cx=r+10,cy=h/2;let a=-Math.PI/2;vals.forEach((v,i)=>{const b=a+v/tot*Math.PI*2;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r,a,b);x.closePath();x.fillStyle=PAL[i%PAL.length];x.fill();a=b});x.beginPath();x.arc(cx,cy,r*.58,0,7);x.fillStyle=cssv('--panel');x.fill();x.font='11px system-ui';x.textAlign='left';x.textBaseline='middle';const lx=cx+r+18,gap=Math.min(22,(h-10)/labels.length);labels.forEach((l,i)=>{const y=h/2-(labels.length-1)*gap/2+i*gap;x.fillStyle=PAL[i%PAL.length];x.fillRect(lx,y-5,10,10);x.fillStyle=cssv('--txt');x.fillText(l+' · '+num(vals[i]/tot*100,0)+'%',lx+15,y)})})}
function chartLine(id,vals){cv(id,(x,w,h)=>{const mn=Math.min(...vals),mx=Math.max(...vals),pad=14;const X=i=>pad+i*(w-pad*2)/(vals.length-1),Y=v=>h-pad-(v-mn)/(mx-mn||1)*(h-pad*2);x.beginPath();vals.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=cssv('--gold');x.lineWidth=2;x.stroke();x.lineTo(X(vals.length-1),h);x.lineTo(X(0),h);x.closePath();const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(76,141,246,.35)');g.addColorStop(1,'rgba(76,141,246,0)');x.fillStyle=g;x.fill()})}
const spark=h=>{const mn=Math.min(...h),mx=Math.max(...h),pts=h.map((v,i)=>(i*60/(h.length-1)).toFixed(1)+','+(18-(v-mn)/(mx-mn||1)*16).toFixed(1)).join(' ');const up=h[h.length-1]>=h[0];return`<svg class="sp" width="60" height="20" viewBox="0 0 60 20"><polyline points="${pts}" stroke="${up?'#2fbf8a':'#ef5b6b'}"/></svg>`};

/* ============ Vistas ============ */
V.dash=()=>{
 const prox=VEN.filter(v=>v.estado==='Pendiente'&&pd(v.fecha)>=TODAY).slice(0,7);
 const prox7=VEN.filter(v=>v.estado==='Pendiente'&&pd(v.fecha)>=TODAY&&pd(v.fecha)<=addD(TODAY,7)).length;
 const venc=VEN.filter(v=>v.estado==='Vencido').length;
 const ym=TODAYISO.slice(0,7),mf=FACT.filter(f=>f.em.slice(0,7)===ym),fm=sum(mf.map(f=>f.imp)),cob=sum(mf.filter(f=>f.est==='Cobrada').map(f=>f.imp));
 const docP=DOCS.filter(d=>d.estado==='Pendiente').length,aum=AUM();
 const meses=[3,2,1,0].map(k=>{const m=new Date(TODAY.getFullYear(),TODAY.getMonth()-k,1);return{l:MESES[m.getMonth()].slice(0,3),v:sum(FACT.filter(f=>f.em.slice(0,7)===iso(m).slice(0,7)).map(f=>f.imp))}});
 const tipos={};CL.forEach(c=>tipos[c.tipo]=(tipos[c.tipo]||0)+1);
 chartBar('c1',meses.map(m=>m.l),meses.map(m=>m.v),v=>'$'+num(v/1000)+'k');
 chartDonut('c2',Object.keys(tipos),Object.values(tipos));
 const tk=TASKS.filter(t=>t.col<3).sort((a,b)=>a.due<b.due?-1:1).slice(0,5);
 return`<div class="hero"><h1>Buen día 👋</h1><p class="mut" style="margin:4px 0 0">${DIAS[TODAY.getDay()]} ${TODAY.getDate()} de ${MESES[TODAY.getMonth()]} de ${TODAY.getFullYear()} · Estudio con 15 años de trayectoria en contabilidad, impuestos e inversiones</p></div>
 <div class="grid g6" style="margin-bottom:14px">
  ${kpi('Clientes activos',CL.length,CL.filter(c=>c.inv).length+' con inversiones')}
  ${kpi('Vencen en 7 días',prox7,'obligaciones pendientes',prox7>6?'dn':'mut')}
  ${kpi('Vencidas sin presentar',venc,venc?'requieren acción':'todo al día',venc?'dn':'up')}
  ${kpi('Honorarios del mes',ars(fm),'cobrado '+num(fm?cob/fm*100:0,0)+'%','up')}
  ${can('cart')?kpi('Activos bajo asesoramiento',ars(aum),Object.keys(PF).length+' comitentes'):kpi('Facturas para revisar',IA.items.filter(x=>x.estado==='Revisar'||x.estado==='Admin').length,'carga con IA')}
  ${kpi('Documentos pendientes',docP,'por recibir de clientes',docP?'dn':'up')}
 </div>
 <div class="grid g21">
  <div class="card"><h3>Próximos vencimientos <button class="btn sm" data-cact="go" data-v="venc">Ver todos</button></h3><div class="list">${prox.map(v=>{const d=pd(v.fecha);return`<div><div class="dayc"><b>${d.getDate()}</b><small>${MESES[d.getMonth()].slice(0,3)}</small></div><div class="g"><b>${v.tipo}</b><span class="mut">${esc(cl(v.cid).n)}</span></div>${badge(Math.round((d-TODAY)/864e5)+' d','warn')}<button class="btn sm ok" data-cact="vpres" data-id="${v.id}">Presentado</button></div>`}).join('')}</div></div>
  <div class="card"><h3>Mis tareas</h3><div class="list">${tk.map(t=>`<div><div class="g"><b>${esc(t.t)}</b><span class="mut">${esc(cl(t.cid).n)} · vence ${fd(t.due)}</span></div>${badge(t.pr,t.pr==='Alta'?'bad':t.pr==='Media'?'warn':'info')}</div>`).join('')}</div></div>
 </div>
 <div class="grid g3" style="margin-top:14px">
  <div class="card"><h3>Facturación de honorarios</h3><canvas id="c1" data-h="190"></canvas></div>
  <div class="card"><h3>Cartera de clientes por tipo</h3><canvas id="c2" data-h="190"></canvas></div>
  <div class="card"><h3>Alertas inteligentes</h3><div class="list">${alerts().slice(0,5).map(a=>`<div><span>${a.i}</span><div class="g">${a.t}</div></div>`).join('')}</div></div>
 </div>`;
};
function alerts(){
 const a=[];
 VEN.filter(v=>v.estado==='Vencido').slice(0,2).forEach(v=>a.push({i:'🔴',t:`<b>${v.tipo}</b> vencido el ${fd(v.fecha)} – ${esc(cl(v.cid).n)}`}));
 CL.filter(c=>c.tipo==='Monotributo').forEach(c=>{const l=MONO.find(m=>m[0]===c.cat)[1];if(c.fac12/l>.85)a.push({i:'🟠',t:`<b>${esc(c.n)}</b> consumió el ${num(c.fac12/l*100,0)}% del tope de la categoría ${c.cat}`})});
 FACT.filter(f=>estF(f)==='Vencida').slice(0,2).forEach(f=>a.push({i:'💳',t:`Honorarios vencidos: <b>${esc(cl(f.cid).n)}</b> (${ars(f.imp)})`}));
 const dp=DOCS.filter(d=>d.estado==='Pendiente').slice(0,2);dp.forEach(d=>a.push({i:'📁',t:`Falta <b>${d.tipo}</b> de ${esc(cl(d.cid).n)}`}));
 const nl=(typeof LEADS!=='undefined'?LEADS:[]).filter(l=>l.est==='Nueva').length;if(nl&&can('sitio'))a.unshift({i:'🌐',t:`<b>${nl} consulta(s) nueva(s)</b> llegaron desde tu sitio público`});
 if(can('cart'))a.push({i:'📈',t:'Rebalanceo sugerido: cartera de <b>Martín Quiroga</b> supera el 40% en renta variable'});
 return a;
}
/* Escalas oficiales de ARCA vigentes desde el 1/8/2026 (hasta enero 2027) */
const MONO_VIG='agosto 2026';
const MONO=[['A',12009410.45],['B',17595182.74],['C',24670494.31],['D',30628651.43],['E',36028231.33],['F',45151659.41],['G',53995798.87],['H',81924660.37],['I',91699761.90],['J',105012519.20],['K',126610838.75]];

V.cli=()=>{
 const q=S.cf.toLowerCase(),list=CL.filter(c=>!q||(c.n+c.cuit+c.tipo).toLowerCase().includes(q));
 return`<div class="ph"><div><h1>Clientes</h1><p>Ficha única por cliente: datos fiscales, servicios, honorarios, vencimientos, documentos e inversiones.</p></div><div style="display:flex;gap:8px"><button class="btn" data-cact="csvcli">⬇ Exportar CSV</button><button class="btn gold pri" data-cact="newcli">+ Nuevo cliente</button></div></div>
 <div class="card"><div class="fr" style="margin-bottom:10px"><div><label>Filtrar</label><input data-cinp="cf" value="${esc(S.cf)}" placeholder="Nombre, CUIT o tipo…"></div></div>
 <div class="tw"><table><thead><tr><th>Cliente</th><th>CUIT</th><th>Condición</th><th>Servicios</th><th>Responsable</th><th class="r">Honorario</th><th></th></tr></thead><tbody>${list.map(c=>`<tr class="click" data-cact="ficha" data-id="${c.id}"><td><b>${esc(c.n)}</b></td><td>${c.cuit}</td><td>${badge(c.tipo+(c.cat?' '+c.cat:''),'info')}</td><td>${c.serv.slice(0,3).join(', ')}${c.inv?' '+badge('Inversiones','gold'):''}</td><td>${esc(respN(c))}</td><td class="r">${ars(c.hon)}</td><td><a class="btn sm wa" href="${waLink(c.tel,'Hola '+c.n+', le escribimos del Estudio contable VB')}" target="_blank" rel="noopener" onclick="event.stopPropagation()">WhatsApp</a></td></tr>`).join('')}</tbody></table></div></div>`;
};
function ficha(id){
 const c=cl(id),ven=VEN.filter(v=>v.cid===c.id&&v.estado!=='Presentado').slice(0,4),fs=FACT.filter(f=>f.cid===c.id).slice(-3).reverse(),ds=DOCS.filter(d=>d.cid===c.id);
 modal(esc(c.n),`<div class="grid g2"><div class="card"><h3>Datos</h3>
  <div class="stat"><span class="mut">CUIT</span><b>${c.cuit}</b></div><div class="stat"><span class="mut">Condición</span><b>${c.tipo}${c.cat?' – Cat. '+c.cat:''}</b></div>
  <div class="stat"><span class="mut">Actividad</span><b>${esc(c.det)}</b></div><div class="stat"><span class="mut">Responsable</span><b>${esc(respN(c))}</b></div>
  <div class="stat"><span class="mut">Honorario mensual</span><b>${ars(c.hon)}</b></div><div class="stat"><span class="mut">Empleados</span><b>${c.emp}</b></div>
  <div class="stat"><span class="mut">Contacto</span><b>${esc(c.mail)}</b></div>${c.perfil?`<div class="stat"><span class="mut">Perfil de inversor</span><b>${c.perfil}</b></div>`:''}
  <p style="margin-top:10px">${c.serv.map(s=>badge(s,'gold')).join(' ')}</p>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel,'Hola '+c.n+', ¿cómo está?')}">WhatsApp</a><button class="btn" data-cact="portalOf" data-id="${c.id}">Ver portal del cliente</button>${c.inv&&can('cart')?`<button class="btn" data-cact="cartOf" data-id="${c.id}">Ver cartera</button>`:''}</div></div>
 <div><div class="card"><h3>Obligaciones abiertas</h3><div class="list">${ven.map(v=>`<div><div class="g"><b>${v.tipo}</b><span class="mut">${fd(v.fecha)}</span></div>${badge(v.estado,stBadge(v.estado))}</div>`).join('')||'<span class="mut">Sin obligaciones abiertas</span>'}</div></div>
 <div class="card" style="margin-top:14px"><h3>Honorarios recientes</h3><div class="list">${fs.map(f=>`<div><div class="g"><b>${f.con}</b><span class="mut">${ars(f.imp)}</span></div>${badge(estF(f),stBadge(estF(f)))}</div>`).join('')}</div></div></div></div>
 ${fichaCbtes(c)}<div class="card" style="margin-top:14px"><h3>Documentos (${ds.length})</h3><div class="tw"><table><tbody>${ds.map(d=>`<tr><td>${d.tipo}</td><td>${fd(d.fecha)}</td><td>${badge(d.estado,stBadge(d.estado))}</td></tr>`).join('')}</tbody></table></div></div>`);
}
function newCli(){modal('Nuevo cliente',`<form data-cform="newcli"><div class="fr"><div><label>Nombre / Razón social</label><input name="n" required></div><div><label>CUIT</label><input name="cuit" placeholder="20-12345678-9" required pattern="\\d{2}-\\d{8}-\\d"></div><div><label>Condición</label><select name="tipo"><option>Monotributo</option><option>Responsable Inscripto</option><option>Sociedad</option><option>Persona humana</option></select></div></div>
 <div class="fr"><div><label>Honorario mensual</label><input type="number" name="hon" value="60000" min="0"></div><div><label>WhatsApp (con 549…)</label><input name="tel" value="549387"></div><div><label>Responsable</label><select name="resp">${STAFF.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('')}</select></div></div>
 <p><label><input type="checkbox" name="inv"> Cliente de inversiones (abrir cartera)</label></p><button class="btn gold pri">Crear cliente</button></form>`)}

V.tareas=()=>{
 const wk=APPT.slice().sort((a,b)=>(a.d+a.h)<(b.d+b.h)?-1:1);
 return`<div class="ph"><div><h1>Agenda y tareas</h1><p>Turnos con clientes y tablero de trabajo del equipo.</p></div><div style="display:flex;gap:8px"><button class="btn" data-cact="newappt">+ Turno</button><button class="btn gold pri" data-cact="newtask">+ Tarea</button></div></div>
 <div class="card" style="margin-bottom:14px"><h3>Agenda próxima</h3><div class="list">${wk.map(a=>{const d=pd(a.d);return`<div><div class="dayc"><b>${d.getDate()}</b><small>${DIAS[d.getDay()]}</small></div><div class="g"><b>${a.h} · ${esc(a.m)}</b><span class="mut">${esc(cl(a.cid).n)}</span></div>${badge(a.tp,'info')}<a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(cl(a.cid).tel,'Le recordamos su turno el '+fd(a.d)+' a las '+a.h+' en el Estudio contable VB ('+a.m+').')}">Recordar</a></div>`}).join('')}</div></div>
 <div class="kan">${COLS.map((c,ci)=>`<div class="kcol"><h4>${c}<span class="mut">${TASKS.filter(t=>t.col===ci).length}</span></h4>${TASKS.filter(t=>t.col===ci).map(t=>`<div class="tk"><b>${esc(t.t)}</b><div class="mut" style="font-size:12px">${esc(cl(t.cid).n)}<br>${esc(STAFF[t.who].n)} · ${fd(t.due)}</div><div class="a"><button class="btn sm" data-cact="tmove" data-id="${t.id}" data-d="-1" ${ci?'':'disabled'}>◀</button>${badge(t.pr,t.pr==='Alta'?'bad':t.pr==='Media'?'warn':'info')}<button class="btn sm" data-cact="tmove" data-id="${t.id}" data-d="1" ${ci<3?'':'disabled'}>▶</button></div></div>`).join('')}</div>`).join('')}</div>`;
};

V.venc=()=>{
 const {y,m}=S.vm,f=S.vf,first=new Date(y,m,1),ndays=new Date(y,m+1,0).getDate();
 const mon=VEN.filter(v=>pd(v.fecha).getMonth()===m&&pd(v.fecha).getFullYear()===y);
 let cells=DIAS.map(d=>`<div class="h">${d}</div>`).join('')+'<div></div>'.repeat(first.getDay());
 for(let d=1;d<=ndays;d++){const di=iso(new Date(y,m,d)),vs=mon.filter(v=>v.fecha===di);cells+=`<div class="d ${di===TODAYISO?'t':''} ${S.vday===di?'sel':''}" data-cact="vday" data-d="${di}"><b>${d}</b><br>${vs.slice(0,6).map(v=>`<i style="background:${v.estado==='Presentado'?'var(--ok)':v.estado==='Vencido'?'var(--bad)':'var(--warn)'}"></i>`).join('')}</div>`}
 let list=VEN.filter(v=>(!f.cid||v.cid===+f.cid)&&(!f.est||v.estado===f.est)&&(!f.tipo||v.tipo.startsWith(f.tipo)));
 list=S.vday?list.filter(v=>v.fecha===S.vday):list.filter(v=>pd(v.fecha).getMonth()===m&&pd(v.fecha).getFullYear()===y);
 return`<div class="ph"><div><h1>Vencimientos impositivos</h1><p>Calendario automático por terminación de CUIT con el cronograma de ARCA 2026 (IVA, autónomos, F.931, anticipos y monotributo) y los feriados nacionales. Si ARCA dispone una prórroga, prevalece la agenda oficial.</p></div><button class="btn" data-cact="csvven">⬇ Exportar</button></div>
 <div class="grid g12"><div class="card"><h3><button class="btn sm" data-cact="vmonth" data-d="-1">◀</button>${MESES[m]} ${y}<button class="btn sm" data-cact="vmonth" data-d="1">▶</button></h3><div class="cal">${cells}</div><p class="disc">● Presentado &nbsp; ● Pendiente &nbsp; ● Vencido. Tocá un día para filtrar${S.vday?' · <a href="#" data-cact="vday" data-d="">quitar filtro</a>':''}.</p></div>
 <div class="card"><div class="fr" style="margin-bottom:10px"><div><label>Cliente</label><select data-cchg="vfc"><option value="">Todos</option>${clOpts(f.cid)}</select></div><div><label>Estado</label><select data-cchg="vfe"><option value="">Todos</option>${['Pendiente','Presentado','Vencido'].map(e=>`<option ${f.est===e?'selected':''}>${e}</option>`).join('')}</select></div><div><label>Impuesto</label><select data-cchg="vft"><option value="">Todos</option>${['IVA','IIBB','F.931','Cuota Monotributo','Aportes'].map(e=>`<option ${f.tipo===e?'selected':''}>${e}</option>`).join('')}</select></div></div>
 <div class="tw" style="max-height:460px"><table><thead><tr><th>Fecha</th><th>Obligación</th><th>Cliente</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(v=>`<tr><td>${fd(v.fecha)}</td><td>${v.tipo}</td><td>${esc(cl(v.cid).n)}</td><td>${badge(v.estado,stBadge(v.estado))}</td><td>${v.estado!=='Presentado'?`<button class="btn sm ok" data-cact="vpres" data-id="${v.id}">Marcar presentado</button> <a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(cl(v.cid).tel,'Hola, le recordamos que el '+fd(v.fecha)+' vence: '+v.tipo+'. Si falta documentación por favor envíela a la brevedad. Estudio contable VB')}">Avisar</a>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="mut">Sin resultados</td></tr>'}</tbody></table></div></div></div>`;
};

V.imp=()=>{
 const t=S.tab.imp;
 const tabs=`<div class="tabs">${[['pos','Débito y crédito por cliente'],['ddjj','Declaraciones juradas'],['iva','IVA – Libros y liquidación'],['mono','Monotributo'],['gan','Ganancias sociedades'],['iibb','IIBB y CM05'],['muni','Tasas municipales'],['lid','Libro IVA Digital'],['rf','Rentas financieras']].map(x=>`<button class="${t===x[0]?'on':''}" data-cact="tab" data-v="imp" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 let body='';
 if(t==='iva'){
  const rs=CL.filter(c=>c.tipo!=='Monotributo'&&c.tipo!=='Persona humana'),cid=(S.ctx||(rs.find(c=>c.id===S.cidIva)?S.cidIva:rs[0].id)),cp=comprobantes(cid,S.ivaYM);
  const row=x=>{const iv=x.neto*x.al/100;return`<tr><td>${x.f}</td><td>${x.cp}</td><td class="r">${ars(x.neto)}</td><td class="r">${x.al}%</td><td class="r">${ars(iv)}</td><td class="r">${ars(x.neto+iv)}</td></tr>`};
  const K=ivaCalc(cid,S.ivaYM),deb=K.deb,cre=K.cre,sal=K.sal,slda=K.slda,rIva=K.ret,net=K.net;
  body=`<div class="card"><div class="fr"><div><label>Cliente</label><select data-cchg="ivacid">${clOpts(cid,c=>c.tipo!=='Monotributo'&&c.tipo!=='Persona humana')}</select></div><div><label>Período</label><input type="month" value="${S.ivaYM}" data-cchg="ivaym"></div><div><label>Saldo libre disponibilidad anterior</label><input type="number" value="${slda}" data-cchg="ivald"></div></div></div>
  <div class="grid g6" style="margin:14px 0">${kpi('Débito fiscal',ars(deb))}${kpi('Crédito fiscal',ars(cre))}${kpi('Saldo técnico',ars(sal),sal>=0?'a favor de ARCA':'a favor del contribuyente',sal>=0?'dn':'up')}${kpi('Retenciones y percepciones',ars(rIva),retCount(cid,S.ivaYM,'IVA')+' cargadas · ver módulo','up')}${kpi('Saldo libre disponibilidad',ars(slda))}${kpi(net>=0?'IVA a pagar':'Saldo a favor',ars(Math.abs(net)),'tras retenciones y saldo a favor',net>=0?'dn':'up')}</div>
  <div class="grid g2"><div class="card"><h3>Libro IVA Ventas</h3><div class="tw"><table><thead><tr><th>Comprobante</th><th>Cliente</th><th class="r">Neto</th><th class="r">Alíc.</th><th class="r">IVA</th><th class="r">Total</th></tr></thead><tbody>${cp.v.map(row).join('')}</tbody></table></div></div>
  <div class="card"><h3>Libro IVA Compras</h3><div class="tw"><table><thead><tr><th>Comprobante</th><th>Proveedor</th><th class="r">Neto</th><th class="r">Alíc.</th><th class="r">IVA</th><th class="r">Total</th></tr></thead><tbody>${cp.c.map(row).join('')}</tbody></table></div></div></div>
  <div class="card" style="margin-top:14px"><h3>Agregar comprobante</h3><form data-cform="comp"><div class="fr"><div><label>Libro</label><select name="tp"><option value="V">Ventas</option><option value="C">Compras</option></select></div><div><label>Contraparte</label><input name="cp" required></div><div><label>Neto gravado</label><input type="number" name="neto" required min="1"></div><div><label>Alícuota</label><select name="al"><option>21</option><option>10.5</option><option>27</option><option>0</option></select></div><div><button class="btn gold pri">Agregar</button></div></div></form>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn gold pri" data-cact="ddjjiva">🧾 Ver declaración jurada (F.2002)</button><button class="btn" data-cact="csviva">⬇ Exportar libros CSV</button></div><p class="disc">Demo: los comprobantes se importarían automáticamente desde “Mis Comprobantes” de ARCA y se contabilizan en el libro diario.</p></div>`;
 }
 if(t==='mono'){
  const ms=CL.filter(c=>c.tipo==='Monotributo'),sim=+S.monoSim.fac||0,catSim=sim?(MONO.find(m=>sim<=m[1])||['Excluido',0]):null;
  body=`<div class="card"><h3>Control de topes por cliente (escalas oficiales desde ${MONO_VIG})</h3><div class="tw"><table><thead><tr><th>Cliente</th><th>Cat.</th><th class="r">Facturación 12 meses</th><th class="r">Tope</th><th style="min-width:160px">Uso del tope</th><th>Sugerencia</th></tr></thead><tbody>${ms.map(c=>{const l=MONO.find(m=>m[0]===c.cat)[1],u=c.fac12/l*100,sg=MONO.find(m=>c.fac12<=m[1])[0];return`<tr><td>${esc(c.n)}</td><td>${c.cat}</td><td class="r">${ars(c.fac12)}</td><td class="r">${ars(l)}</td><td><div class="bar"><i style="width:${Math.min(u,100)}%"></i></div><small class="mut">${num(u,0)}%</small></td><td>${sg!==c.cat?badge('Pasar a '+sg,'warn'):badge('Sin cambios','ok')}</td></tr>`}).join('')}</tbody></table></div></div>
  <div class="card" style="margin-top:14px"><h3>Simulador de categoría</h3><div class="fr"><div><label>Ingresos brutos últimos 12 meses</label><input type="number" data-cinp="monosim" value="${sim||''}" placeholder="Ej: 30000000"></div><div><label>Categoría resultante</label><div style="font-size:22px;font-weight:700;color:var(--gold2)" id="monoRes">${catSim?(catSim[0]==='Excluido'?'Excede el tope → Régimen General':'Categoría '+catSim[0]):'—'}</div></div></div><p class="disc">Las escalas se actualizan en cada recategorización semestral (enero y julio). Valores de ejemplo.</p></div>`;
 }
 if(t==='gan'){
  const g=S.gan||{res:48000000,aj:3500000,quebr:0,al:35},base=Math.max(g.res+g.aj-g.quebr,0),imp=base*g.al/100;
  body=`<div class="card"><h3>Estimador de Impuesto a las Ganancias – sociedades</h3><div class="fr"><div><label>Resultado contable antes de impuestos</label><input type="number" data-cinp="gan" data-k="res" value="${g.res}"></div><div><label>Ajustes impositivos (+/−)</label><input type="number" data-cinp="gan" data-k="aj" value="${g.aj}"></div><div><label>Quebrantos a deducir</label><input type="number" data-cinp="gan" data-k="quebr" value="${g.quebr}"></div><div><label>Alícuota %</label><input type="number" data-cinp="gan" data-k="al" value="${g.al}"></div></div>
  <div class="grid g3" style="margin-top:14px" id="ganRes">${kpi('Resultado impositivo',ars(base))}${kpi('Impuesto determinado',ars(imp))}${kpi('1er anticipo (25%)',ars(imp*.25))}</div><p class="disc">Estimación orientativa; la alícuota es editable (las sociedades pueden tener escala progresiva según el ejercicio).</p></div>`;
 }
 if(t==='rf'){
  const cid=PF[S.cidPf]?S.cidPf:5,p=PF[cid],pv=pfValue(cid),al=+(S.rfAl||15),base=Math.max(p.real,0);
  body=`<div class="card"><div class="fr"><div><label>Comitente</label><select data-cchg="rfcid">${clOpts(cid,c=>PF[c.id])}</select></div><div><label>Alícuota estimada %</label><input type="number" value="${al}" data-cchg="rfal"></div></div>
  <div class="grid g3" style="margin-top:14px">${kpi('Resultado realizado (ventas)',ars(p.real),'acumulado en el año')}${kpi('Resultado no realizado',ars(pv.pl),'valuación a mercado',pv.pl>=0?'up':'dn')}${kpi('Impuesto estimado',ars(base*al/100),'sobre resultado realizado')}</div>
  <p class="disc">El sistema cruza las órdenes ejecutadas de la cartera con el módulo impositivo para preparar la DDJJ de personas humanas. Cálculo orientativo con alícuota editable: validar con el régimen vigente.</p></div>`;
 }
 if(t==='pos')body=impPos();if(t==='ddjj')body=impDDJJ();
 if(t==='iibb')body=impIIBB();if(t==='muni')body=impMuni();if(t==='lid')body=impLID();
 return`<div class="ph"><div><h1>Impuestos</h1><p>Débito y crédito fiscal de todos los clientes, declaraciones juradas, IVA, Monotributo, Ganancias, IIBB, tasas municipales y rentas financieras.</p></div></div>${tabs}${body}`;
};

V.cont=()=>{
 const t=S.tab.cont,socs=CL.filter(c=>c.tipo==='Sociedad'),cid=(S.ctx||(socs.find(c=>c.id===S.cidCont)?S.cidCont:socs[0].id)),as=asientos(cid);
 const tabs=`<div class="tabs">${[['diario','Libro diario'],['bal','Sumas y saldos'],['ee','Estados contables'],['inf','Ajuste por inflación en un clic'],['auto','Asientos automáticos'],['plan','Plan de cuentas'],['nuevo','Nuevo asiento']].map(x=>`<button class="${t===x[0]?'on':''}" data-cact="tab" data-v="cont" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 let b='';
 if(t==='diario')b=`<div class="card tw"><table><thead><tr><th>N°</th><th>Fecha</th><th>Cuenta / Detalle</th><th class="r">Debe</th><th class="r">Haber</th></tr></thead><tbody>${as.map(a=>`<tr><td><b>${a.n}</b></td><td>${fd(a.f)}</td><td><b>${esc(a.desc)}</b></td><td></td><td></td></tr>`+a.l.map(l=>`<tr><td></td><td></td><td style="padding-left:${l[2]?36:14}px" class="mut">${cta(l[0])[0]} ${cta(l[0])[1]}</td><td class="r">${l[1]?ars(l[1]):''}</td><td class="r">${l[2]?ars(l[2]):''}</td></tr>`).join('')).join('')}</tbody></table></div>`;
 if(t==='bal'){const bs=balanceSyS(cid),td=sum(bs.map(x=>x.d)),th=sum(bs.map(x=>x.h)),act=sum(bs.filter(x=>x.t==='A').map(x=>x.s)),pas=-sum(bs.filter(x=>x.t==='P').map(x=>x.s)),pn=-sum(bs.filter(x=>x.t==='PN').map(x=>x.s)),res=-sum(bs.filter(x=>x.t==='RP'||x.t==='RN').map(x=>x.s));
  b=`<div class="grid g4" style="margin-bottom:14px">${kpi('Activo',ars(act))}${kpi('Pasivo',ars(pas))}${kpi('Patrimonio neto',ars(pn+res),'incluye resultado '+ars(res),res>=0?'up':'dn')}${kpi('Control A = P + PN',Math.abs(act-pas-pn-res)<2?'✔ Cuadra':'✖ Diferencia',Math.abs(act-pas-pn-res)<2?'balance consistente':'revisar asientos',Math.abs(act-pas-pn-res)<2?'up':'dn')}</div>
  <div class="card tw"><table><thead><tr><th>Código</th><th>Cuenta</th><th class="r">Debe</th><th class="r">Haber</th><th class="r">Saldo</th></tr></thead><tbody>${bs.map(x=>`<tr><td>${x.c}</td><td>${x.n}</td><td class="r">${ars(x.d)}</td><td class="r">${ars(x.h)}</td><td class="r ${x.s<0?'dn':''}">${ars(x.s)}</td></tr>`).join('')}<tr><td></td><td><b>TOTALES</b></td><td class="r"><b>${ars(td)}</b></td><td class="r"><b>${ars(th)}</b></td><td class="r">${Math.abs(td-th)<0.01?badge('Cuadra','ok'):badge('No cuadra','bad')}</td></tr></tbody></table></div>`}
 if(t==='plan')b=`<div class="card tw"><table><thead><tr><th>Código</th><th>Cuenta</th><th>Rubro</th></tr></thead><tbody>${PLAN.map(p=>`<tr><td>${p[0]}</td><td>${p[1]}</td><td>${{A:'Activo',P:'Pasivo',PN:'Patrimonio neto',RP:'Resultado positivo',RN:'Resultado negativo'}[p[2]]}</td></tr>`).join('')}</tbody></table></div>`;
 if(t==='nuevo')b=`<div class="card"><form data-cform="asiento"><div class="fr"><div><label>Fecha</label><input type="date" name="f" value="${TODAYISO}" required></div><div style="grid-column:span 2"><label>Descripción</label><input name="desc" required placeholder="Ej: Pago de servicios de internet"></div></div>
  ${[0,1,2,3].map(i=>`<div class="fr"><div style="grid-column:span 2"><label>Cuenta ${i+1}</label><select name="c${i}"><option value="">—</option>${PLAN.map(p=>`<option value="${p[0]}">${p[0]} ${p[1]}</option>`).join('')}</select></div><div><label>Debe</label><input type="number" name="d${i}" min="0" step="any"></div><div><label>Haber</label><input type="number" name="h${i}" min="0" step="any"></div></div>`).join('')}
  <p><button class="btn gold pri">Registrar asiento</button></p><p class="disc">El sistema valida partida doble: el Debe debe ser igual al Haber.</p></form></div>`;
 if(t==='ee')b=contEE(cid);if(t==='inf')b=contInf(cid);if(t==='banco')b=contBanco(cid);if(t==='auto')b=contAuto(cid);
 return`<div class="ph"><div><h1>Contabilidad</h1><p>Libro diario, mayor, balance de sumas y saldos y estados contables por cliente.</p></div><div style="min-width:260px"><label>Empresa</label><select data-cchg="contcid">${clOpts(cid,c=>c.tipo==='Sociedad')}</select></div></div>${tabs}${b}`;
};

V.sueLiq=()=>{
 const emp=CL.filter(c=>c.emp>0),cid=(S.ctx||(emp.find(c=>c.id===S.cidSue)?S.cidSue:emp[0].id)),es=empleados(cid);
 const calc=e=>{const ant=e.bas*e.ant*LQ.antp/100,pres=(e.bas+ant)*LQ.pres/100,bruto=e.bas+ant+pres,d=bruto*(LQ.jub+LQ.pami+LQ.os+LQ.sind)/100,pa=bruto*LQ.patr/100;return{ant,pres,bruto,d,neto:bruto-d,pa}};
 const T=es.map(calc),tb=sum(T.map(x=>x.bruto)),tn=sum(T.map(x=>x.neto)),tp=sum(T.map(x=>x.pa)),td=sum(T.map(x=>x.d));
 return`<div class="ph"><div><h1>Sueldos y RRHH</h1><p>Liquidación de haberes, recibos, cargas sociales y F.931. Alícuotas de ejemplo, configurables por convenio.</p></div><div style="min-width:260px"><label>Empresa</label><select data-cchg="suecid">${clOpts(cid,c=>c.emp>0)}</select></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Empleados',es.length)}${kpi('Remuneración bruta',ars(tb))}${kpi('Neto a pagar',ars(tn))}${kpi('Cargas sociales + retenciones (F.931)',ars(tp+td),'contrib. patronal '+ars(tp))}</div>
 <div class="card"><div class="fr" style="margin-bottom:10px">${[['jub','Jubilación %'],['pami','INSSJP %'],['os','Obra social %'],['sind','Sindicato %'],['patr','Contrib. patronal %'],['pres','Presentismo %'],['antp','Antigüedad % por año']].map(k=>`<div><label>${k[1]}</label><input type="number" step="0.01" value="${LQ[k[0]]}" data-cchg="lq" data-k="${k[0]}"></div>`).join('')}</div>
 <div class="tw"><table><thead><tr><th>Empleado</th><th>CUIL</th><th>Cargo</th><th class="r">Básico</th><th class="r">Antig.</th><th class="r">Bruto</th><th class="r">Descuentos</th><th class="r">Neto</th><th></th></tr></thead><tbody>${es.map((e,i)=>`<tr><td><b>${e.n}</b></td><td>${e.cuil}</td><td>${e.cargo}</td><td class="r">${ars(e.bas)}</td><td class="r">${e.ant} a.</td><td class="r">${ars(T[i].bruto)}</td><td class="r dn">−${ars(T[i].d)}</td><td class="r"><b>${ars(T[i].neto)}</b></td><td><button class="btn sm" data-cact="recibo" data-i="${i}">Recibo</button></td></tr>`).join('')}</tbody></table></div>
 <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" data-cact="f931">Generar F.931 (simulado)</button><button class="btn" data-cact="csvsue">⬇ Exportar liquidación</button><button class="btn wa" data-cact="avisosue">Avisar recibos por WhatsApp</button></div><p class="disc">Incluye SAC (aguinaldo), vacaciones, licencias, altas/bajas ante ARCA y libro de sueldos digital en la versión completa.</p></div>`;
};

V.docs=()=>{
 const f=S.cidDoc,list=DOCS.filter(d=>!f||d.cid===+f).slice().sort((a,b)=>a.fecha<b.fecha?1:-1);
 return`<div class="ph"><div><h1>Gestor documental</h1><p>Todo el archivo digital del estudio, ordenado por cliente, con estado de recepción y pedido automático de faltantes.</p></div><div style="display:flex;gap:8px"><button class="btn" data-cact="reqdoc">Solicitar documentación</button><label class="btn gold pri" style="margin:0;cursor:pointer">⬆ Subir archivo<input type="file" id="upf" hidden data-cchg="upload"></label></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Documentos',DOCS.length)}${kpi('Pendientes de recibir',DOCS.filter(d=>d.estado==='Pendiente').length,'',DOCS.some(d=>d.estado==='Pendiente')?'dn':'up')}${kpi('Recibidos sin revisar',DOCS.filter(d=>d.estado==='Recibido').length)}${kpi('Revisados',DOCS.filter(d=>d.estado==='Revisado').length,'','up')}</div>
 <div class="card"><div class="fr" style="margin-bottom:10px"><div><label>Cliente</label><select data-cchg="docf"><option value="">Todos</option>${clOpts(f)}</select></div></div><div class="tw"><table><thead><tr><th>Fecha</th><th>Cliente</th><th>Documento</th><th>Archivo</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(d=>`<tr><td>${fd(d.fecha)}</td><td>${esc(cl(d.cid).n)}</td><td>${d.tipo}</td><td class="mut">${esc(d.arch)}</td><td>${badge(d.estado,stBadge(d.estado))}</td><td>${d.estado==='Pendiente'?`<a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(cl(d.cid).tel,'Hola, para avanzar necesitamos que nos envíe: '+d.tipo+'. ¡Gracias! Estudio contable VB')}">Reclamar</a>`:d.estado==='Recibido'?`<button class="btn sm ok" data-cact="drev" data-id="${d.id}">Marcar revisado</button>`:''}</td></tr>`).join('')}</tbody></table></div></div>`;
};

function marketTable(){return MKT.map(m=>{const v=(m.p/m.o-1)*100;return`<tr class="click" data-cact="mdetail" data-t="${m.t}"><td><b>${m.t}</b></td><td>${m.n}</td><td>${badge(m.c,'info')}</td><td class="r" data-p="${m.t}">${num(m.p,2)}</td><td class="r ${v>=0?'up':'dn'}">${pct(v)}</td><td>${spark(m.h)}</td></tr>`}).join('')}
function idxCards(){return Object.values(IDX).map(x=>{const v=(x.v/x.o-1)*100;return`<div class="card kpi"><small>${x.n}</small><b>${x.s==='%'?num(x.v,2)+'%':x.s==='pb'?num(x.v,0)+' pb':num(x.v,x.v>5000?0:2)}</b><span class="${v>=0?'up':'dn'}">${pct(v)}</span></div>`}).join('')}
V.mkt=()=>`<div class="ph"><div><h1>Mercado en vivo</h1><p>Panel de cotizaciones, dólares y tasas. <b>Datos simulados</b> que se actualizan cada pocos segundos; en producción se conecta a la API de la ALyC / BYMA.</p></div><span class="badge b-ok">● En vivo (simulado)</span></div>
 <div class="grid g6" id="idxc" style="margin-bottom:14px">${idxCards()}</div>
 <div class="card"><h3>Cotizaciones <button class="btn gold pri sm" data-cact="go" data-v="cart">Operar</button></h3><div class="tw"><table><thead><tr><th>Ticker</th><th>Nombre</th><th>Clase</th><th class="r">Último (ARS)</th><th class="r">Var. día</th><th>30 ruedas</th></tr></thead><tbody id="mktBody">${marketTable()}</tbody></table></div><p class="disc">Bonos cotizados cada 100 VN. Precios ilustrativos sin relación con el mercado real.</p></div>`;

function cartLive(cid){
 const p=PF[cid],pv=pfValue(cid);if(!p)return'<p class="mut">Este cliente no tiene cartera.</p>';
 const byC={};p.pos.forEach(x=>{const m=mk(x[0]);byC[m.c]=(byC[m.c]||0)+x[1]*m.p/m.f});byC['Liquidez ARS']=p.ars;byC['Liquidez USD']=pv.usd;
 chartDonut('cd',Object.keys(byC),Object.values(byC));
 return`<div class="grid g4" style="margin-bottom:14px">${kpi('Patrimonio total',ars(pv.total))}${kpi('Invertido',ars(pv.inv),'costo '+ars(pv.cost))}${kpi('Resultado no realizado',ars(pv.pl),pct(pv.cost?pv.pl/pv.cost*100:0),pv.pl>=0?'up':'dn')}${kpi('Liquidez',ars(pv.ars+pv.usd),'ARS '+ars(p.ars)+' · USD '+num(p.usd))}</div>
 <div class="grid g21"><div class="card"><h3>Posiciones</h3><div class="tw"><table><thead><tr><th>Ticker</th><th class="r">Cantidad</th><th class="r">PPP</th><th class="r">Precio</th><th class="r">Valuación</th><th class="r">Result.</th></tr></thead><tbody>${p.pos.map(x=>{const m=mk(x[0]),val=x[1]*m.p/m.f,cost=x[1]*x[2]/m.f,r=(val/cost-1)*100;return`<tr><td><b>${x[0]}</b></td><td class="r">${num(x[1])}</td><td class="r">${num(x[2],2)}</td><td class="r">${num(m.p,2)}</td><td class="r">${ars(val)}</td><td class="r ${r>=0?'up':'dn'}">${pct(r)}</td></tr>`}).join('')||'<tr><td colspan="6" class="mut">Sin posiciones</td></tr>'}</tbody></table></div></div>
 <div class="card"><h3>Composición</h3><canvas id="cd" data-h="200"></canvas></div></div>`;
}
V.cart=()=>{
 const inv=CL.filter(c=>PF[c.id]),cid=(S.ctx&&PF[S.ctx]?S.ctx:(PF[S.cidPf]?S.cidPf:inv[0].id)),t=S.tab.cart;
 const tabs=`<div class="tabs">${[['pos','Cartera'],['ord','Operar'],['hist','Historial de órdenes'],['inf','Informe al cliente']].map(x=>`<button class="${t===x[0]?'on':''}" data-cact="tab" data-v="cart" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 let b='';
 if(t==='pos')b=`<div id="cartLive">${cartLive(cid)}</div>`;
 if(t==='ord')b=`<div class="grid g2"><div class="card"><h3>Ticket de orden</h3><form data-cform="orden" id="ordf"><input type="hidden" name="cid" value="${cid}"><div class="fr"><div><label>Instrumento</label><select name="t" data-cinp="ordp">${MKT.map(m=>`<option value="${m.t}">${m.t} · ${m.n}</option>`).join('')}</select></div><div><label>Operación</label><select name="side" data-cinp="ordp"><option value="C">Compra</option><option value="V">Venta</option></select></div></div><div class="fr"><div><label>Cantidad (VN en bonos)</label><input type="number" name="q" min="1" value="100" data-cinp="ordp" required></div><div><label>Precio límite (vacío = mercado)</label><input type="number" name="px" step="any" data-cinp="ordp"></div></div><div id="ordPrev" style="margin-top:12px"></div><p><button class="btn gold pri">Enviar orden</button></p></form><p class="disc">Simulación: la orden se ejecuta al precio mostrado. Comisión de ejemplo 0,60% + IVA y derechos de mercado 0,08%.</p></div>
 <div id="cartLive" class="card"><h3>Disponible</h3>${(()=>{const p=PF[cid];return`<div class="stat"><span>Pesos</span><b>${ars(p.ars)}</b></div><div class="stat"><span>Dólares MEP</span><b>USD ${num(p.usd)}</b></div><div class="stat"><span>Posiciones</span><b>${p.pos.length}</b></div><div class="stat"><span>Perfil</span><b>${cl(cid).perfil||'Sin evaluar'}</b></div>`})()}</div></div>`;
 if(t==='hist')b=`<div class="card tw"><table><thead><tr><th>Fecha y hora</th><th>Comitente</th><th>Op.</th><th>Ticker</th><th class="r">Cantidad</th><th class="r">Precio</th><th class="r">Comisión</th><th>Estado</th></tr></thead><tbody>${ORD.filter(o=>o.cid===cid).map(o=>`<tr><td>${new Date(o.ts).toLocaleString('es-AR')}</td><td>${esc(cl(o.cid).n)}</td><td>${badge(o.side==='C'?'Compra':'Venta',o.side==='C'?'ok':'bad')}</td><td><b>${o.t}</b></td><td class="r">${num(o.q)}</td><td class="r">${num(o.px,2)}</td><td class="r">${ars(o.fee)}</td><td>${badge(o.est,'ok')}</td></tr>`).join('')||'<tr><td colspan="8" class="mut">Sin órdenes</td></tr>'}</tbody></table></div>`;
 if(t==='inf'){const pv=pfValue(cid),c=cl(cid);b=`<div class="card"><h3>Informe mensual de cartera</h3><p>Resumen listo para enviar a <b>${esc(c.n)}</b> por email o WhatsApp.</p><div class="stat"><span>Patrimonio</span><b>${ars(pv.total)}</b></div><div class="stat"><span>Resultado no realizado</span><b class="${pv.pl>=0?'up':'dn'}">${ars(pv.pl)}</b></div><div class="stat"><span>Perfil de riesgo</span><b>${c.perfil||'Sin evaluar'}</b></div><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" data-cact="printinf">🖨 Ver / imprimir informe</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel,'Hola '+c.n+', su cartera al '+fd(TODAYISO)+': patrimonio '+ars(pv.total)+', resultado no realizado '+ars(pv.pl)+'. Le enviamos el informe completo por mail. Estudio contable VB')}">Enviar por WhatsApp</a></div></div>`}
 return`<div class="ph"><div><h1>Cartera y órdenes</h1><p>Asesoramiento y operatoria de comitentes: posiciones, órdenes, informes y resultados.</p></div><div style="min-width:260px"><label>Comitente</label><select data-cchg="pfcid">${clOpts(cid,c=>PF[c.id])}</select></div></div>${tabs}${b}`;
};
function ordPreview(){
 const f=$('#ordf');if(!f)return;const E=f.elements,t=E.t.value,m=mk(t),q=+E.q.value||0,px=+E.px.value||m.p,gross=q*px/m.f,fee=gross*.006*1.21+gross*.0008,side=E.side.value;
 const p=PF[+E.cid.value],pos=p.pos.find(x=>x[0]===t);
 $('#ordPrev').innerHTML=`<div class="rec"><div class="stat"><span>Precio</span><b>${num(px,2)}</b></div><div class="stat"><span>Monto bruto</span><b>${ars(gross)}</b></div><div class="stat"><span>Comisión + derechos</span><b>${ars(fee)}</b></div><div class="stat"><span>${side==='C'?'Total a debitar':'Total a acreditar'}</span><b>${ars(side==='C'?gross+fee:gross-fee)}</b></div><div class="stat"><span>Disponible / tenencia</span><b>${side==='C'?ars(p.ars):num(pos?pos[1]:0)+' '+t}</b></div></div>`;
}

const PQ=[
 ['¿Cuál es tu horizonte de inversión?',['Menos de 1 año','1 a 3 años','Más de 3 años']],
 ['Si tu cartera cae 15% en un mes, ¿qué hacés?',['Vendo todo','Espero y mantengo','Compro más']],
 ['¿Qué objetivo priorizás?',['Preservar capital','Crecimiento equilibrado','Máximo rendimiento']],
 ['¿Qué experiencia tenés en bolsa?',['Ninguna','Algo (bonos, FCI)','Amplia (acciones, CEDEARs, opciones)']],
 ['¿Qué parte de tu patrimonio destinarías a inversiones?',['Menos del 20%','Entre 20% y 50%','Más del 50%']],
 ['¿Necesitás los fondos para gastos en el corto plazo?',['Sí, probablemente','Tal vez una parte','No']]
];
V.perf=()=>{
 const inv=CL.filter(c=>c.inv),sel=S.perfSel,a=S.perfAns,done=Object.keys(a).length===PQ.length,score=sum(Object.values(a)),res=done?(score<=7?'Conservador':score<=12?'Moderado':'Agresivo'):null;
 if(res){const al=PERFIL_ALLOC[res];chartDonut('pd',al.map(x=>x[0]),al.map(x=>x[1]))}
 return`<div class="ph"><div><h1>Perfil del inversor</h1><p>Test de idoneidad y propuesta de asignación de activos. Queda registrado en la ficha del cliente.</p></div><div style="min-width:260px"><label>Cliente</label><select data-cchg="perfsel">${clOpts(sel,c=>c.inv)}</select></div></div>
 <div class="grid g2"><div class="card"><h3>Cuestionario</h3>${PQ.map((q,i)=>`<div class="q"><b>${i+1}. ${q[0]}</b>${q[1].map((o,j)=>`<label><input type="radio" name="q${i}" ${a[i]===j*3+1-(j?0:0)?'':''} data-cchg="pans" data-i="${i}" data-v="${[1,3,5][j]}" ${a[i]===[1,3,5][j]?'checked':''}> ${o}</label>`).join('')}</div>`).join('')}</div>
 <div class="card"><h3>Resultado</h3>${res?`<div class="rec"><div style="font-size:26px;font-weight:800;color:var(--gold2)">Perfil ${res}</div><p class="mut">Puntaje ${score} de 30</p><canvas id="pd" data-h="200"></canvas><button class="btn gold pri" data-cact="saveperf" data-p="${res}">Guardar en la ficha de ${esc(cl(sel).n)}</button></div><p class="disc">Distribución orientativa. El asesor valida la propuesta con el cliente y deja constancia del test de idoneidad.</p>`:'<p class="mut">Completá las 6 preguntas para ver el perfil y la asignación sugerida.</p>'}</div></div>`;
};

V.hon=()=>{
 const ym=TODAYISO.slice(0,7),list=FACT.filter(f=>!S.honF||estF(f)===S.honF).slice().sort((a,b)=>a.em<b.em?1:-1).slice(0,60);
 const pend=sum(FACT.filter(f=>estF(f)!=='Cobrada').map(f=>f.imp)),venc=sum(FACT.filter(f=>estF(f)==='Vencida').map(f=>f.imp)),mes=FACT.filter(f=>f.em.slice(0,7)===ym);
 chartBar('hc',[3,2,1,0].map(k=>MESES[new Date(TODAY.getFullYear(),TODAY.getMonth()-k,1).getMonth()].slice(0,3)),[3,2,1,0].map(k=>sum(FACT.filter(f=>f.est==='Cobrada'&&f.em.slice(0,7)===iso(new Date(TODAY.getFullYear(),TODAY.getMonth()-k,1)).slice(0,7)).map(f=>f.imp))),v=>'$'+num(v/1000)+'k');
 return`<div class="ph"><div><h1>Honorarios y cobranzas</h1><p>Abonos mensuales, facturas de honorarios, cuenta corriente y recordatorios de cobro.</p></div><div style="display:flex;gap:8px"><button class="btn" data-cact="genhon">Generar honorarios del mes</button><button class="btn gold pri" data-cact="newfact">+ Factura</button></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Facturado este mes',ars(sum(mes.map(f=>f.imp))))}${kpi('Cobrado este mes',ars(sum(mes.filter(f=>f.est==='Cobrada').map(f=>f.imp))),'','up')}${kpi('Por cobrar',ars(pend))}${kpi('Vencido',ars(venc),venc?'reclamar':'sin mora',venc?'dn':'up')}</div>
 <div class="grid g21"><div class="card"><div class="fr" style="margin-bottom:10px"><div><label>Estado</label><select data-cchg="honf"><option value="">Todos</option>${['Pendiente','Vencida','Cobrada'].map(e=>`<option ${S.honF===e?'selected':''}>${e}</option>`).join('')}</select></div></div><div class="tw" style="max-height:480px"><table><thead><tr><th>N°</th><th>Cliente</th><th>Concepto</th><th>Vence</th><th class="r">Importe</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(f=>`<tr class="click" data-cact="honver" data-id="${f.id}"><td>C ${String(f.id).padStart(8,'0')}</td><td>${esc(cl(f.cid).n)}</td><td>${f.con}</td><td>${fd(f.ve)}</td><td class="r">${ars(f.imp)}</td><td>${badge(estF(f),stBadge(estF(f)))}</td><td>${f.est!=='Cobrada'?`<button class="btn sm ok" data-cact="cobrar" data-id="${f.id}">Cobrar</button> <a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(cl(f.cid).tel,'Hola, le recordamos que está pendiente de pago '+f.con+' por '+ars(f.imp)+' (vence '+fd(f.ve)+'). Muchas gracias. Estudio contable VB')}">Recordar</a>`:''}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><h3>Cobrado por mes</h3><canvas id="hc" data-h="230"></canvas></div></div>`;
};

V.portal=()=>{
 const c=cl(S.cidPortal),ven=VEN.filter(v=>v.cid===c.id&&v.estado!=='Presentado').slice(0,4),fs=FACT.filter(f=>f.cid===c.id&&f.est!=='Cobrada'),ds=DOCS.filter(d=>d.cid===c.id),pv=PF[c.id]?pfValue(c.id):null;
 return`<div class="ph"><div><h1>Portal del cliente</h1><p>Lo que ve cada cliente al ingresar con su usuario: vencimientos, documentos, honorarios y cartera, sin llamar al estudio.</p></div><div style="min-width:260px"><label>Ver como cliente</label><select data-cchg="portalcid">${clOpts(c.id)}</select></div></div>
 <div class="hero"><h1>Hola, ${esc(c.n)}</h1><p class="mut" style="margin:4px 0 0">${c.cuit} · Tu contador a cargo: ${esc(respN(c))}</p></div>
 <div class="grid g3"><div class="card"><h3>Próximos vencimientos</h3><div class="list">${ven.map(v=>`<div><div class="g"><b>${v.tipo}</b><span class="mut">${fd(v.fecha)}</span></div>${badge(v.estado,stBadge(v.estado))}</div>`).join('')||'<span class="mut">Todo al día ✔</span>'}</div></div>
 <div class="card"><h3>Mis honorarios</h3><div class="list">${fs.map(f=>`<div><div class="g"><b>${f.con}</b><span class="mut">${ars(f.imp)} · vence ${fd(f.ve)}</span></div>${badge(estF(f),stBadge(estF(f)))}</div>`).join('')||'<span class="mut">Sin deuda ✔</span>'}</div></div>
 <div class="card"><h3>Mis documentos</h3><div class="list">${ds.slice(0,4).map(d=>`<div><div class="g"><b>${d.tipo}</b><span class="mut">${fd(d.fecha)}</span></div>${badge(d.estado,stBadge(d.estado))}</div>`).join('')}</div><label class="btn gold pri" style="margin:10px 0 0;cursor:pointer">⬆ Enviar documentos<input type="file" hidden data-cchg="portalup" multiple></label></div></div>
 <div class="card" style="margin-top:14px"><h3>Mis facturas del período</h3>${(()=>{const cp=comprobantes(c.id,S.ivaYM),r=retList(c.id,S.ivaYM);return`<div class="grid g3">${kpi('Ventas',ars(sum(cp.v.map(x=>x.neto*(1+x.al/100)))),cp.v.length+' comprobantes')}${kpi('Compras',ars(sum(cp.c.map(x=>x.neto*(1+x.al/100)))),cp.c.length+' comprobantes')}${kpi('Retenciones sufridas',ars(sum(r.map(x=>x.monto))),r.length+' certificados')}</div><div class="tw" style="margin-top:10px"><table><thead><tr><th>Tipo</th><th>Comprobante</th><th>Fecha</th><th>Contraparte</th><th class="r">Total</th></tr></thead><tbody>${cp.v.slice(0,3).map((x,i)=>`<tr class="click" data-cact="cbte" data-cid="${c.id}" data-tp="v" data-i="${i}"><td>${badge('Venta','ok')}</td><td>${x.f}</td><td>${fd(x.fe)}</td><td>${esc(x.cp)}</td><td class="r">${ars(x.neto*(1+x.al/100))}</td></tr>`).join('')}${cp.c.slice(0,3).map((x,i)=>`<tr class="click" data-cact="cbte" data-cid="${c.id}" data-tp="c" data-i="${i}"><td>${badge('Compra','info')}</td><td>${x.f}</td><td>${fd(x.fe)}</td><td>${esc(x.cp)}</td><td class="r">${ars(x.neto*(1+x.al/100))}</td></tr>`).join('')}</tbody></table></div>`})()}</div>
 ${pv?`<div class="card" style="margin-top:14px"><h3>Mi cartera de inversiones</h3><div class="grid g3">${kpi('Patrimonio',ars(pv.total))}${kpi('Resultado',ars(pv.pl),'no realizado',pv.pl>=0?'up':'dn')}${kpi('Perfil',c.perfil||'Sin evaluar')}</div></div>`:''}
 <div style="margin-top:14px"><a class="btn wa" target="_blank" rel="noopener" href="${waLink('5493874484132','Hola, consulta desde el portal del cliente de '+c.n)}">💬 Hablar con mi contador</a></div>`;
};

V.rep=()=>`<div class="ph"><div><h1>Reportes y exportación</h1><p>Descargá la información del estudio en CSV (compatible con Excel) o imprimí el resumen ejecutivo.</p></div></div>
 <div class="grid g3">${[['Cartera de clientes','csvcli'],['Vencimientos','csvven'],['Honorarios y cobranzas','csvhon'],['Órdenes de bolsa','csvord'],['Posiciones de comitentes','csvpos'],['Libro diario (empresa seleccionada)','csvdia']].map(r=>`<div class="card"><h3>${r[0]}</h3><button class="btn" data-cact="${r[1]}">⬇ Descargar CSV</button></div>`).join('')}
 <div class="card"><h3>Resumen ejecutivo del estudio</h3><button class="btn gold pri" data-cact="resumen">🖨 Ver / imprimir</button></div></div>`;

V.cfg=()=>`<div class="ph"><div><h1>Ajustes del estudio</h1><p>Datos del estudio, equipo, permisos e integraciones.</p></div></div>
 <div class="grid g2"><div class="card"><h3>Datos del estudio</h3><form data-cform="cfg"><div class="fr"><div><label>Nombre del estudio</label><input name="n" value="${esc($('#ctb-brandName').textContent)}"></div><div><label>CUIT</label><input value="30-70123456-8"></div></div><div class="fr"><div><label>Domicilio</label><input value="Av. Belgrano 1200, Salta Capital"></div><div><label>Matrícula CPCE</label><input value="T° 1 F° 234"></div></div><p><button class="btn gold pri">Guardar</button></p></form></div>
 <div class="card"><h3>Alertas automáticas</h3>${['Aviso de vencimientos a clientes por WhatsApp (3 días antes)','Reclamo automático de documentación faltante','Recordatorio de honorarios vencidos','Alerta de tope de Monotributo (85%)','Aviso de rebalanceo de cartera por desvío de perfil'].map(a=>`<p style="margin:6px 0"><label style="color:var(--txt);font-size:13px"><input type="checkbox" checked> ${a}</label></p>`).join('')}</div></div>
 <div class="card" style="margin-top:14px"><h3>Equipo y permisos</h3><div class="tw"><table><thead><tr><th>Nombre</th><th>Rol</th><th>Matrícula</th><th>Acceso</th></tr></thead><tbody>${STAFF.map(s=>`<tr><td><b>${s.n}</b></td><td>${s.r}</td><td>${s.m}</td><td>${s.p}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card" style="margin-top:14px"><h3>Integraciones previstas</h3><div class="grid g4">${['ARCA (ex AFIP) · Mis Comprobantes','Bancos · conciliación','BYMA / ALyC · cotizaciones y órdenes','WhatsApp Business API','Firma digital','Mercado Pago / transferencias','Email y calendario','Respaldo en la nube'].map(i=>`<div class="rec">${i}<br>${badge('Versión completa','gold')}</div>`).join('')}</div></div>
 <div class="card" style="margin-top:14px"><h3>Desarrollador</h3><p><b>Vincular Business</b> — sistemas de gestión, digitalización y fidelización para comercios y servicios.<br>WhatsApp <a href="https://wa.me/5493874484132" target="_blank" rel="noopener">(387) 4484132</a> · <a href="mailto:vincularbusiness@gmail.com">vincularbusiness@gmail.com</a></p></div>`;

/* ============ Acciones ============ */
const ACT={
 menu(){$('#ctb-side').classList.toggle('open')},
 theme(){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='light'?'':'light';render();if(document.body.classList.contains('pub'))renderPublic()},
 notif(){modal('Alertas',`<div class="list">${alerts().map(a=>`<div><span>${a.i}</span><div class="g">${a.t}</div></div>`).join('')}</div>`)},
 close:closeModal,
 go(d){go(d.v)},
 tab(d){S.tab[d.v][0];S.tab[d.v]=d.t;render()},
 ficha(d){ficha(d.id)},newcli:newCli,
 portalOf(d){closeModal();S.cidPortal=+d.id;go('portal')},
 cartOf(d){closeModal();S.cidPf=+d.id;go('cart')},
 vpres(d){const v=VEN.find(x=>x.id===+d.id);v.estado='Presentado';toast('Obligación marcada como presentada ✔');render()},
 vday(d,t,e){e.preventDefault();S.vday=S.vday===d.d?'':d.d;render()},
 vmonth(d){let m=S.vm.m+ +d.d,y=S.vm.y;if(m<0){m=11;y--}if(m>11){m=0;y++}S.vm={y,m};S.vday='';render()},
 tmove(d){const t=TASKS.find(x=>x.id===+d.id);t.col=Math.max(0,Math.min(3,t.col+ +d.d));render()},
 newtask(){modal('Nueva tarea',`<form data-cform="task"><div class="fr"><div style="grid-column:span 2"><label>Tarea</label><input name="t" required></div><div><label>Cliente</label><select name="cid">${clOpts()}</select></div></div><div class="fr"><div><label>Responsable</label><select name="who">${STAFF.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('')}</select></div><div><label>Vence</label><input type="date" name="due" value="${iso(addD(TODAY,3))}"></div><div><label>Prioridad</label><select name="pr"><option>Alta</option><option selected>Media</option><option>Baja</option></select></div></div><p><button class="btn gold pri">Crear</button></p></form>`)},
 newappt(){modal('Nuevo turno',`<form data-cform="appt"><div class="fr"><div><label>Cliente</label><select name="cid">${clOpts()}</select></div><div><label>Fecha</label><input type="date" name="d" value="${iso(addD(TODAY,1))}"></div><div><label>Hora</label><input type="time" name="h" value="10:00"></div></div><div class="fr"><div style="grid-column:span 2"><label>Motivo</label><input name="m" required></div><div><label>Tipo</label><select name="tp"><option>Reunión</option><option>Consulta</option><option>Firma</option><option>Inversiones</option></select></div></div><p><button class="btn gold pri">Agendar</button></p></form>`)},
 ddjjiva(){toast('DDJJ de IVA generada (F.2002 simulado) ✔')},
 csviva(){const cp=comprobantes(S.cidIva,S.ivaYM);download('libro_iva.csv',csv([['Libro','Comprobante','Contraparte','Neto','Alícuota','IVA'],...cp.v.map(x=>['Ventas',x.f,x.cp,x.neto,x.al,x.neto*x.al/100]),...cp.c.map(x=>['Compras',x.f,x.cp,x.neto,x.al,x.neto*x.al/100])]))},
 recibo(d){const cid=S.cidSue,e=empleados(cid)[+d.i],ant=e.bas*e.ant*LQ.antp/100,pres=(e.bas+ant)*LQ.pres/100,br=e.bas+ant+pres,dd=x=>br*x/100;
  modal('Recibo de sueldo',`<div class="rec"><div class="stat"><span>Empleador</span><b>${esc(cl(cid).n)} · ${cl(cid).cuit}</b></div><div class="stat"><span>Empleado</span><b>${e.n} · CUIL ${e.cuil}</b></div><div class="stat"><span>Período</span><b>${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()}</b></div>
  <table><tbody><tr><td>Sueldo básico</td><td class="r">${ars(e.bas)}</td><td></td></tr><tr><td>Antigüedad (${e.ant} años)</td><td class="r">${ars(ant)}</td><td></td></tr><tr><td>Presentismo</td><td class="r">${ars(pres)}</td><td></td></tr>
  <tr><td>Jubilación ${LQ.jub}%</td><td></td><td class="r">${ars(dd(LQ.jub))}</td></tr><tr><td>INSSJP ${LQ.pami}%</td><td></td><td class="r">${ars(dd(LQ.pami))}</td></tr><tr><td>Obra social ${LQ.os}%</td><td></td><td class="r">${ars(dd(LQ.os))}</td></tr><tr><td>Sindicato ${LQ.sind}%</td><td></td><td class="r">${ars(dd(LQ.sind))}</td></tr>
  <tr><td><b>Neto a cobrar</b></td><td></td><td class="r"><b>${ars(br-dd(LQ.jub+LQ.pami+LQ.os+LQ.sind))}</b></td></tr></tbody></table></div><p class="noprint"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir recibo</button></p>`)},
 f931(){toast('F.931 generado para '+cl(S.cidSue).n+' ✔')},
 csvsue(){download('liquidacion.csv',csv([['Empleado','CUIL','Cargo','Básico','Antigüedad años'],...empleados(S.cidSue).map(e=>[e.n,e.cuil,e.cargo,e.bas,e.ant])]))},
 avisosue(){const c=cl(S.cidSue);window.open(waLink(c.tel,'Hola, ya están disponibles los recibos de sueldo de '+MESES[TODAY.getMonth()]+'. Estudio contable VB'),'_blank','noopener')},
 reqdoc(){modal('Solicitar documentación',`<form data-cform="reqdoc"><div class="fr"><div><label>Cliente</label><select name="cid">${clOpts()}</select></div><div><label>Documento</label><select name="tp">${['Resumen bancario','Comprobantes de compras','Libro IVA Ventas','Recibos de sueldo','Balance y estados contables','Resumen de cartera'].map(x=>`<option>${x}</option>`).join('')}</select></div></div><p><button class="btn gold pri">Crear pedido</button></p></form>`)},
 drev(d){DOCS.find(x=>x.id===+d.id).estado='Revisado';toast('Documento revisado ✔');render()},
 mdetail(d){const m=mk(d.t),v=(m.p/m.o-1)*100;CH=[];chartLine('ml',m.h);modal(m.t+' · '+m.n,`<div class="grid g3">${kpi('Último',num(m.p,2),pct(v),v>=0?'up':'dn')}${kpi('Clase',m.c)}${kpi('Factor',m.f===100?'cada 100 VN':'por unidad')}</div><div class="card" style="margin-top:14px"><h3>Últimas 30 ruedas</h3><canvas id="ml" data-h="200"></canvas></div><p style="margin-top:12px"><button class="btn gold pri" data-cact="go" data-v="cart" onclick="CTBM.cierra()">Operar</button></p>`)},
 printinf(){const cid=S.cidPf,c=cl(cid),pv=pfValue(cid),p=PF[cid];modal('Informe de cartera',`<h3>${esc(c.n)} · ${c.cuit}</h3><p class="mut">Al ${fd(TODAYISO)} · Asesor: Lic. Federico Paz</p><div class="grid g3">${kpi('Patrimonio',ars(pv.total))}${kpi('Resultado',ars(pv.pl))}${kpi('Perfil',c.perfil||'Sin evaluar')}</div><table style="margin-top:12px"><thead><tr><th>Ticker</th><th class="r">Cant.</th><th class="r">Precio</th><th class="r">Valuación</th></tr></thead><tbody>${p.pos.map(x=>{const m=mk(x[0]);return`<tr><td>${x[0]}</td><td class="r">${num(x[1])}</td><td class="r">${num(m.p,2)}</td><td class="r">${ars(x[1]*m.p/m.f)}</td></tr>`}).join('')}</tbody></table><p class="disc">Documento ilustrativo generado con datos ficticios. No constituye asesoramiento financiero real.</p><p class="noprint"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`)},
 saveperf(d){cl(S.perfSel).perfil=d.p;toast('Perfil '+d.p+' guardado en la ficha ✔')},
 genhon(){const ym=TODAYISO.slice(0,7);let n=0;CL.forEach(c=>{if(!FACT.some(f=>f.cid===c.id&&f.em.slice(0,7)===ym)){const em=new Date(TODAY.getFullYear(),TODAY.getMonth(),Math.min(TODAY.getDate(),28));FACT.push({id:FID++,cid:c.id,con:'Honorarios '+MESES[TODAY.getMonth()]+' '+TODAY.getFullYear(),imp:c.hon,em:iso(em),ve:iso(addD(em,15)),est:'Pendiente'});n++}});toast(n?n+' facturas de honorarios generadas ✔':'Los honorarios del mes ya estaban generados')||0;render()},
 newfact(){modal('Nueva factura de honorarios',`<form data-cform="fact"><div class="fr"><div><label>Cliente</label><select name="cid">${clOpts()}</select></div><div style="grid-column:span 2"><label>Concepto</label><input name="con" value="Honorarios por servicios profesionales" required></div><div><label>Importe</label><input type="number" name="imp" min="1" required></div></div><p><button class="btn gold pri">Emitir</button></p></form>`)},
 cobrar(d){FACT.find(f=>f.id===+d.id).est='Cobrada';toast('Cobranza registrada ✔');render()},
 csvcli(){download('clientes.csv',csv([['Cliente','CUIT','Condición','Responsable','Honorario'],...CL.map(c=>[c.n,c.cuit,c.tipo,respN(c),c.hon])]))},
 csvven(){download('vencimientos.csv',csv([['Fecha','Obligación','Cliente','Estado'],...VEN.map(v=>[fd(v.fecha),v.tipo,cl(v.cid).n,v.estado])]))},
 csvhon(){download('honorarios.csv',csv([['N°','Cliente','Concepto','Vence','Importe','Estado'],...FACT.map(f=>[f.id,cl(f.cid).n,f.con,fd(f.ve),f.imp,estF(f)])]))},
 csvord(){download('ordenes.csv',csv([['Fecha','Comitente','Operación','Ticker','Cantidad','Precio','Comisión'],...ORD.map(o=>[new Date(o.ts).toLocaleString('es-AR'),cl(o.cid).n,o.side==='C'?'Compra':'Venta',o.t,o.q,o.px,Math.round(o.fee)])]))},
 csvpos(){download('posiciones.csv',csv([['Comitente','Ticker','Cantidad','PPP','Precio actual'],...Object.keys(PF).flatMap(k=>PF[k].pos.map(x=>[cl(k).n,x[0],x[1],x[2],mk(x[0]).p.toFixed(2)]))]))},
 csvdia(){const cid=S.cidCont;download('libro_diario.csv',csv([['N°','Fecha','Descripción','Cuenta','Debe','Haber'],...asientos(cid).flatMap(a=>a.l.map(l=>[a.n,fd(a.f),a.desc,cta(l[0])[1],l[1],l[2]]))]))},
 resumen(){const ym=TODAYISO.slice(0,7);modal('Resumen ejecutivo',`<p class="mut">Estudio contable VB · ${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()}</p><div class="grid g3">${kpi('Clientes',CL.length)}${kpi('Honorarios del mes',ars(sum(FACT.filter(f=>f.em.slice(0,7)===ym).map(f=>f.imp))))}${kpi('Activos asesorados',ars(AUM()))}${kpi('Obligaciones pendientes',VEN.filter(v=>v.estado==='Pendiente').length)}${kpi('Vencidas',VEN.filter(v=>v.estado==='Vencido').length)}${kpi('Tareas abiertas',TASKS.filter(t=>t.col<3).length)}</div><p class="noprint" style="margin-top:12px"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`)}
};
const CHG={
 vfc(v){S.vf.cid=v;render()},vfe(v){S.vf.est=v;render()},vft(v){S.vf.tipo=v;render()},
 ivacid(v){S.cidIva=+v;render()},ivaym(v){if(v){S.ivaYM=v;render()}},ivald(v){S.saldoLD=+v||0;render()},
 rfcid(v){S.cidPf=+v;render()},rfal(v){S.rfAl=+v||0;render()},
 contcid(v){S.cidCont=+v;render()},suecid(v){S.cidSue=+v;render()},
 lq(v,t){LQ[t.dataset.k]=+v||0;render()},
 docf(v){S.cidDoc=v;render()},
 upload(v,t){const f=t.files[0];if(!f)return;DOCS.unshift({id:DID++,cid:S.cidDoc?+S.cidDoc:1,tipo:'Documento cargado',fecha:TODAYISO,estado:'Recibido',arch:f.name});toast('Archivo "'+f.name+'" cargado ✔');render()},
 portalup(v,t){toast(t.files.length+' archivo(s) enviados al estudio ✔')},
 pfcid(v){S.cidPf=+v;render()},perfsel(v){S.perfSel=+v;S.perfAns={};render()},
 pans(v,t){S.perfAns[+t.dataset.i]=+t.dataset.v;render()},
 honf(v){S.honF=v;render()},portalcid(v){S.cidPortal=+v;render()}
};
const INP={
 gs(v){const b=$('#ctb-gsr'),q=v.toLowerCase().trim();if(!q){b.hidden=true;return}const r=CL.filter(c=>(c.n+c.cuit).toLowerCase().includes(q)).slice(0,5).map(c=>`<div data-cact="gsel" data-id="${c.id}">👤 ${esc(c.n)} <span class="mut">${c.cuit}</span></div>`),m=(can('mkt')?MKT:[]).filter(x=>(x.t+x.n).toLowerCase().includes(q)).slice(0,4).map(x=>`<div data-cact="mdetail" data-t="${x.t}">📈 ${x.t} <span class="mut">${x.n}</span></div>`);b.innerHTML=r.concat(m).join('')||'<div class="mut">Sin resultados</div>';b.hidden=false},
 cf(v,t){S.cf=v;render();const i=$('[data-cinp=cf]');i.focus();i.setSelectionRange(v.length,v.length)},
 monosim(v){S.monoSim.fac=+v;const c=MONO.find(m=>+v<=m[1]);$('#monoRes').textContent=+v?(c?'Categoría '+c[0]:'Excede el tope → Régimen General'):'—'},
 gan(v,t){S.gan=S.gan||{res:48000000,aj:3500000,quebr:0,al:35};S.gan[t.dataset.k]=+v||0;const g=S.gan,base=Math.max(g.res+g.aj-g.quebr,0),imp=base*g.al/100;$('#ganRes').innerHTML=kpi('Resultado impositivo',ars(base))+kpi('Impuesto determinado',ars(imp))+kpi('1er anticipo (25%)',ars(imp*.25))},
 ordp(){ordPreview()}
};
const FRM={
 newcli(f){const c={id:NEXTCL++,n:f.get('n'),cuit:f.get('cuit'),tipo:f.get('tipo'),det:f.get('tipo')+' · Alta reciente',resp:+f.get('resp'),hon:+f.get('hon')||0,emp:0,serv:['Alta de cliente'],tel:f.get('tel'),mail:'—'};if(c.tipo==='Monotributo'){c.cat='A';c.fac12=0}if(f.get('inv')){c.inv=true;PF[c.id]={ars:0,usd:0,pos:[],real:0}}CL.push(c);vencClient(c).forEach(v=>VEN.push(v));factClient(c).forEach(x=>FACT.push(x));VEN.sort((a,b)=>a.fecha<b.fecha?-1:1);closeModal();toast('Cliente creado y obligaciones calendarizadas ✔');render()},
 task(f){TASKS.push({id:Date.now(),t:f.get('t'),cid:+f.get('cid'),who:+f.get('who'),due:f.get('due'),col:0,pr:f.get('pr')});closeModal();toast('Tarea creada ✔');render()},
 appt(f){APPT.push({d:f.get('d'),h:f.get('h'),cid:+f.get('cid'),m:f.get('m'),tp:f.get('tp')});closeModal();toast('Turno agendado ✔');render()},
 comp(f){const k=S.cidIva+'|'+S.ivaYM,cp=comprobantes(S.cidIva,S.ivaYM),tp=f.get('tp');cp[tp==='V'?'v':'c'].push({tp,f:'0001-'+String(Math.floor(Math.random()*90000000)).padStart(8,'0'),cp:f.get('cp'),neto:+f.get('neto'),al:+f.get('al')});toast('Comprobante agregado ✔');render()},
 asiento(f){const l=[0,1,2,3].map(i=>[f.get('c'+i),+f.get('d'+i)||0,+f.get('h'+i)||0]).filter(x=>x[0]&&(x[1]||x[2])),d=sum(l.map(x=>x[1])),h=sum(l.map(x=>x[2]));if(l.length<2)return toast('Cargá al menos dos cuentas');if(Math.abs(d-h)>0.5)return toast('El asiento no cuadra: Debe '+ars(d)+' ≠ Haber '+ars(h));const as=asientos(S.cidCont);as.push({n:as.length+1,f:f.get('f'),desc:f.get('desc'),l});S.tab.cont='diario';toast('Asiento N° '+as.length+' registrado ✔');render()},
 reqdoc(f){const cid=+f.get('cid'),tp=f.get('tp');DOCS.unshift({id:DID++,cid,tipo:tp,fecha:TODAYISO,estado:'Pendiente',arch:'(pendiente)'});closeModal();toast('Pedido creado. Podés reclamarlo por WhatsApp ✔');render()},
 orden(f){const cid=+f.get('cid'),t=f.get('t'),side=f.get('side'),q=+f.get('q'),m=mk(t),px=+f.get('px')||m.p,p=PF[cid],gross=q*px/m.f,fee=gross*.006*1.21+gross*.0008,pos=p.pos.find(x=>x[0]===t);
  if(q<=0)return toast('Cantidad inválida');
  if(side==='C'){if(gross+fee>p.ars)return toast('Fondos insuficientes en pesos');p.ars-=gross+fee;if(pos){pos[2]=(pos[1]*pos[2]+q*px)/(pos[1]+q);pos[1]+=q}else p.pos.push([t,q,px])}
  else{if(!pos||pos[1]<q)return toast('Tenencia insuficiente para vender');p.real+=(px-pos[2])*q/m.f-fee;pos[1]-=q;if(!pos[1])p.pos.splice(p.pos.indexOf(pos),1);p.ars+=gross-fee}
  ORD.unshift({id:OID++,ts:Date.now(),cid,t,side,q,px,fee,est:'Ejecutada'});S.tab.cart='pos';toast('Orden ejecutada: '+(side==='C'?'compra':'venta')+' de '+num(q)+' '+t+' ✔');render()},
 fact(f){const c=cl(f.get('cid'));FACT.push({id:FID++,cid:c.id,con:f.get('con'),imp:+f.get('imp'),em:TODAYISO,ve:iso(addD(TODAY,15)),est:'Pendiente'});closeModal();toast('Factura emitida ✔');render()},
 cfg(f){$('#ctb-brandName').textContent=f.get('n')||'Estudio';toast('Datos guardados ✔')}
};
ACT.gsel=(d)=>{$('#ctb-gsr').hidden=true;$('#ctb-gs').value='';ficha(d.id)};
const _mdetail=ACT.mdetail;ACT.mdetail=(d)=>{$('#ctb-gsr').hidden=true;_mdetail(d)};


/* ============ Consultas y servicios de la web ============ */
const STEL='5493874484132';
const SERV=[
 {id:1,cat:'Contabilidad',n:'Contabilidad mensual completa',d:'Registración, libros, conciliaciones y reportes mensuales para tu empresa.',p:210000,u:'por mes',on:1,hot:1},
 {id:2,cat:'Contabilidad',n:'Balance anual y estados contables',d:'Armado, firma y legalización ante el Consejo Profesional.',p:480000,u:'por ejercicio',on:1},
 {id:3,cat:'Contabilidad',n:'Informe para bancos y créditos',d:'Manifestación de bienes, certificación de ingresos y flujo de fondos.',p:95000,u:'por trámite',on:1},
 {id:4,cat:'Impuestos',n:'Liquidación de IVA e Ingresos Brutos',d:'Presentación mensual, control de crédito fiscal y planes de pago.',p:85000,u:'por mes',on:1},
 {id:5,cat:'Impuestos',n:'Ganancias y Bienes Personales',d:'Declaración jurada anual para personas humanas y sociedades.',p:140000,u:'por presentación',on:1},
 {id:6,cat:'Monotributo',n:'Alta y gestión de Monotributo',d:'Inscripción, facturación, recategorización y control de topes.',p:48000,u:'por mes',on:1,hot:1},
 {id:7,cat:'Monotributo',n:'Inscripción en ARCA y rentas',d:'Alta de CUIT, clave fiscal, domicilio fiscal y actividades.',p:60000,u:'por trámite',on:1},
 {id:8,cat:'Sueldos',n:'Liquidación de sueldos',d:'Recibos, F.931, altas y bajas. Precio por empleado.',p:14000,u:'por empleado/mes',on:1},
 {id:9,cat:'Sociedades',n:'Constitución de SAS / SRL',d:'Contrato, inscripción, libros y asesoramiento societario.',p:520000,u:'por trámite',on:1},
 {id:10,cat:'Inversiones',n:'Apertura de cuenta comitente',d:'Te acompañamos en el alta y en el test de perfil de inversor.',p:0,u:'sin costo',on:1,hot:1},
 {id:11,cat:'Inversiones',n:'Asesoramiento y armado de cartera',d:'Bonos, acciones, CEDEARs y FCI según tu perfil. Informe mensual.',p:95000,u:'por mes',on:1},
 {id:12,cat:'Inversiones',n:'Planificación financiera y protección de ahorros',d:'Estrategia de ahorro, jubilación y diversificación de patrimonio.',p:120000,u:'por plan',on:1},
 {id:14,cat:'Digitalización',n:'Facturación electrónica para tu tienda online',d:'Conectamos Tiendanube, Mercado Libre, Mercado Pago o WooCommerce y facturamos tus ventas automáticamente.',p:70000,u:'por mes',on:1,hot:1},
 {id:15,cat:'Digitalización',n:'Digitalización de comprobantes con IA',d:'Subís tus facturas y la IA las lee, las clasifica y las contabiliza sin cargar nada a mano.',p:55000,u:'por mes',on:1},
 {id:13,cat:'Consultoría',n:'Consulta profesional (60 min)',d:'Reunión presencial o virtual para resolver tu situación puntual.',p:35000,u:'por consulta',on:1}
];
const PACKS=[
 {n:'Pack Monotributista',p:48000,u:'/mes',ids:[6],items:['Gestión de Monotributo','Recategorización semestral','Control de topes de facturación','Avisos de vencimientos por WhatsApp']},
 {n:'Pack Pyme',p:309000,u:'/mes',ids:[1,4,8],hot:1,items:['Contabilidad mensual completa','IVA e Ingresos Brutos','Sueldos de hasta 1 empleado','Portal del cliente con todo tu estudio online']},
 {n:'Pack Inversor',p:95000,u:'/mes',ids:[10,11],items:['Apertura de cuenta sin costo','Armado de cartera según tu perfil','Informe mensual de resultados','Declaración de rentas financieras']}
];
let LID=1;
const LEADS=[
 {id:LID++,ts:Date.now()-3*3600e3,n:'Marcelo Aguirre',tel:'5493870001111',mail:'maguirre@correo.demo',serv:[6],msg:'Soy transportista y quiero ordenar mi monotributo.',est:'Nueva'},
 {id:LID++,ts:Date.now()-9*3600e3,n:'Boutique Mía S.R.L.',tel:'5493870002222',mail:'hola@boutiquemia.demo',serv:[1,4,8],msg:'Necesitamos contador para el local, tenemos 3 empleados.',est:'Nueva'},
 {id:LID++,ts:Date.now()-26*3600e3,n:'Ing. Paula Vidal',tel:'5493870003333',mail:'pvidal@correo.demo',serv:[10,11],msg:'Quiero empezar a invertir mis ahorros.',est:'Contactada'},
 {id:LID++,ts:Date.now()-50*3600e3,n:'Joaquín Méndez',tel:'5493870004444',mail:'jmendez@correo.demo',serv:[9],msg:'Quiero armar una SAS con mi socio.',est:'Nueva'}
];
S.tab.sitio='serv';
const P={cat:'Todos',cart:[]};
const sv=id=>SERV.find(x=>x.id===+id);
const pubUrl=()=>location.href.split('#')[0]+'#publico';
const pm=n=>n?ars(n):'Sin costo';
const normTel=t=>{let d=String(t).replace(/\D/g,'');if(!d.startsWith('54'))d='549'+d.replace(/^0+/,'').replace(/^15/,'');return d};

V.sitio=()=>{
 const t=S.tab.sitio,url=pubUrl(),nue=LEADS.filter(l=>l.est==='Nueva').length;
 const tabs=`<div class="tabs">${[['serv','Servicios publicados'],['leads','Consultas recibidas'+(nue?' ('+nue+')':'')],['stats','Rendimiento'],['share','Compartir y vender más']].map(x=>`<button class="${t===x[0]?'on':''}" data-cact="tab" data-v="sitio" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 let b='';
 if(t==='serv')b=`<div class="card"><div class="tw"><table><thead><tr><th>Publicar</th><th>Categoría</th><th>Servicio</th><th>Precio</th><th>Unidad</th><th>Destacado</th><th></th></tr></thead><tbody>${SERV.map(x=>`<tr><td><input type="checkbox" ${x.on?'checked':''} data-cchg="svon" data-id="${x.id}"></td><td>${badge(x.cat,'info')}</td><td style="white-space:normal;min-width:260px"><b>${esc(x.n)}</b><br><small class="mut">${esc(x.d)}</small></td><td><input type="number" min="0" style="width:120px" value="${x.p}" data-cchg="svprice" data-id="${x.id}"></td><td>${esc(x.u)}</td><td><input type="checkbox" ${x.hot?'checked':''} data-cchg="svhot" data-id="${x.id}"></td><td><button class="btn sm bad" data-cact="svdel" data-id="${x.id}">✕</button></td></tr>`).join('')}</tbody></table></div></div>
 <div class="card" style="margin-top:14px"><h3>Agregar servicio al menú público</h3><form data-cform="newserv"><div class="fr"><div><label>Categoría</label><input name="cat" list="cats" value="Consultoría" required><datalist id="cats">${[...new Set(SERV.map(x=>x.cat))].map(c=>`<option>${c}</option>`).join('')}</datalist></div><div style="grid-column:span 2"><label>Nombre</label><input name="n" required></div><div><label>Precio</label><input type="number" name="p" min="0" value="0"></div></div><div class="fr"><div style="grid-column:span 3"><label>Descripción</label><input name="d" required></div><div><label>Unidad</label><input name="u" value="por trámite"></div><div><button class="btn gold pri">Agregar</button></div></div></form><p class="disc">Los cambios se ven al instante en el sitio público. Los precios son de ejemplo.</p></div>`;
 if(t==='leads')b=`<div class="card"><div class="tw"><table><thead><tr><th>Recibida</th><th>Contacto</th><th>Servicios consultados</th><th>Mensaje</th><th>Estado</th><th></th></tr></thead><tbody>${LEADS.map(l=>{const tot=sum(l.serv.map(i=>sv(i)?sv(i).p:0));return`<tr><td>${new Date(l.ts).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td><td><b>${esc(l.n)}</b><br><small class="mut">${esc(l.mail||'')}</small></td><td style="white-space:normal;min-width:200px">${l.serv.map(i=>sv(i)?badge(esc(sv(i).n),'gold'):'').join(' ')||'<span class="mut">Consulta general</span>'}<br><small class="mut">Total estimado ${ars(tot)}</small></td><td style="white-space:normal;min-width:180px">${esc(l.msg)}</td><td>${badge(l.est,l.est==='Nueva'?'warn':l.est==='Cliente'?'ok':l.est==='Descartada'?'bad':'info')}</td><td><a class="btn sm wa" target="_blank" rel="noopener" data-cact="leadst" data-id="${l.id}" data-e="Contactada" href="${waLink(l.tel,'Hola '+l.n+', te escribimos del Estudio contable VB por tu consulta. ¿Coordinamos una llamada?')}">WhatsApp</a> ${l.est!=='Cliente'?`<button class="btn sm ok" data-cact="leadcli" data-id="${l.id}">Hacer cliente</button>`:''} ${l.est!=='Descartada'&&l.est!=='Cliente'?`<button class="btn sm" data-cact="leadst" data-id="${l.id}" data-e="Descartada">Descartar</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="6" class="mut">Todavía no llegaron consultas</td></tr>'}</tbody></table></div></div>`;
 if(t==='stats'){
  const w=[212,248,301,356],vis=sum(w),con=LEADS.length+11,cli=LEADS.filter(l=>l.est==='Cliente').length+4,pot=sum(LEADS.filter(l=>l.est==='Nueva'||l.est==='Contactada').flatMap(l=>l.serv).map(i=>sv(i)&&/mes/.test(sv(i).u)?sv(i).p:0)),cnt={};
  LEADS.forEach(l=>l.serv.forEach(i=>cnt[i]=(cnt[i]||0)+1));
  chartBar('sv1',['Sem 1','Sem 2','Sem 3','Sem 4'],w);
  b=`<div class="grid g4" style="margin-bottom:14px">${kpi('Visitas del mes (demo)',num(vis),'+68% vs. primer semana','up')}${kpi('Consultas enviadas',con,num(con/vis*100,1)+'% de conversión')}${kpi('Nuevos clientes por la web',cli,'')}${kpi('Ingreso mensual en juego',ars(pot),'de consultas abiertas','up')}</div>
  <div class="grid g2"><div class="card"><h3>Visitas por semana (datos de ejemplo)</h3><canvas id="sv1" data-h="200"></canvas></div><div class="card"><h3>Servicios más consultados</h3><div class="list">${Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).map(i=>`<div><div class="g"><b>${esc(sv(i).n)}</b></div>${badge(cnt[i]+' consulta(s)','gold')}</div>`).join('')||'<span class="mut">Sin datos</span>'}</div></div></div>`;
 }
 if(t==='share'){
  const opp=CL.filter(c=>!c.inv&&c.tipo!=='Sociedad').slice(0,6),potInv=CL.filter(c=>!c.inv).length*95000;
  b=`<div class="grid g2"><div class="card"><h3>Tu sitio público</h3><p class="mut">Es la vitrina del estudio: servicios con precios, packs, preguntas frecuentes y consulta directa por WhatsApp. Se puede usar como link en Instagram, Google y firma de mails, o como QR en recepción.</p><label>Enlace</label><input readonly value="${esc(url)}" onclick="this.select()"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn gold pri" data-cact="openpub">🌐 Abrir sitio público</button><button class="btn" data-cact="copylink">Copiar enlace</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink('','Conocé los servicios del Estudio contable VB: contabilidad, impuestos e inversiones. Consultá sin cargo: '+url)}">Compartir por WhatsApp</a></div></div>
  <div class="card"><h3>Cómo aumentar ingresos con el menú</h3><div class="list"><div><span>💳</span><div class="g"><b>Packs mensuales</b><span class="mut">Convierten consultas en abonos recurrentes.</span></div></div><div><span>📈</span><div class="g"><b>Inversiones para clientes actuales</b><span class="mut">Potencial de ${ars(potInv)}/mes ofreciendo asesoramiento a quienes todavía no invierten.</span></div></div><div><span>🔔</span><div class="g"><b>Respuesta en el día</b><span class="mut">Cada consulta nueva dispara una alerta en el panel.</span></div></div><div><span>⭐</span><div class="g"><b>Servicios destacados</b><span class="mut">Marcá los que más querés vender para que salgan primero.</span></div></div></div></div></div>
  <div class="card" style="margin-top:14px"><h3>Venta cruzada: ofrecer inversiones a clientes actuales</h3><div class="tw"><table><thead><tr><th>Cliente</th><th>Servicios actuales</th><th></th></tr></thead><tbody>${opp.map(c=>`<tr><td><b>${esc(c.n)}</b></td><td>${c.serv.slice(0,3).join(', ')}</td><td><a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(c.tel,'Hola '+c.n+', desde el Estudio contable VB ahora también te asesoramos en inversiones (bonos, acciones, CEDEARs y FCI) según tu perfil. Mirá el detalle: '+url)}">Ofrecer por WhatsApp</a></td></tr>`).join('')}</tbody></table></div></div>`;
 }
 return`<div class="ph"><div><h1>Consultas y servicios de la web</h1><p>Menú de servicios del estudio visible para cualquier persona: recibe consultas, genera clientes nuevos y suma ingresos.</p></div><button class="btn gold pri" data-cact="openpub">🌐 Ver sitio público</button></div>${tabs}${b}`;
};

function renderPublic(){
 const nm=$('#ctb-brandName').textContent,act=SERV.filter(x=>x.on),cats=['Todos',...new Set(act.map(x=>x.cat))];
 if(!cats.includes(P.cat))P.cat='Todos';
 const list=act.filter(x=>P.cat==='Todos'||x.cat===P.cat).slice().sort((a,b)=>(b.hot||0)-(a.hot||0));
 P.cart=P.cart.filter(id=>sv(id)&&sv(id).on);
 const tot=sum(P.cart.map(id=>sv(id).p));
 const packs=PACKS.map(k=>`<div class="pc ${k.hot?'hot':''}">${k.hot?badge('Más elegido','gold'):''}<h3>${k.n}</h3><div class="pr">${ars(k.p)}<small> ${k.u}</small></div><ul>${k.items.map(i=>`<li>${i}</li>`).join('')}</ul><div class="fl"></div><button class="btn gold pri" data-cact="pubpack" data-i="${PACKS.indexOf(k)}">Quiero este pack</button></div>`).join('');
 const cards=list.map(x=>{const inn=P.cart.includes(x.id);return`<div class="pc ${x.hot?'hot':''}"><div style="display:flex;justify-content:space-between;gap:6px">${badge(esc(x.cat),'info')}${x.hot?badge('Destacado','gold'):''}</div><h3>${esc(x.n)}</h3><small>${esc(x.d)}</small><div class="fl"></div><div><span class="pr">${pm(x.p)}</span> <small>${x.p?esc(x.u):''}</small></div><button class="btn ${inn?'ok':''}" data-cact="pubadd" data-id="${x.id}">${inn?'✔ Agregado a mi consulta':'+ Agregar a mi consulta'}</button></div>`}).join('');
 $('#ctb-pub').innerHTML=`<div class="ptop"><div class="pw"><div class="logo">${esc(S.brand?S.brand.ini:'VB')}</div><div style="flex:1;min-width:160px"><b>${esc(nm)}</b><br><small class="mut">Contadores públicos · Inversiones en bolsa</small></div><button class="btn sm" data-cact="theme" aria-label="Tema claro u oscuro"><img alt=🌓 width=22 height=22 style=display:block;margin:auto src=data:image/webp;base64,UklGRj4LAABXRUJQVlA4WAoAAAAQAAAAXwAAXwAAQUxQSK0DAAABoGxtmyHZ+jMjt70vwLZtW3dgc2ofG1Pbtmfbtm0bgW+tjGTE32tPI8KB27aR5DRwOvXsfcZ9AT3tIhDCok63KS99s+XE1XtK3b92evsPr8/sVc9CiMAvwijW1ey/8rezBvlx/q91g2vbA6HHKtZXG/feWdjQSmmTONUYextg4+LHk2rawl/VaO1RAEaqIgyjpJWefLapnyKIiDq8cwfQUqNEGHs19z/oQuT86mJF8/eeAPGR0qEloD5uTSTcvlip+rq7QPbTUU4eC56r6fJgSDR8b6JyF3FxcDRR6ExW+SVAGjgNI4HXqlLkBBE13wit4Ty0xtZWFDnJMdcg4SUkbkygyEHONlDwFApYQFHpXJop86JaSVFQLtcUuDbnV/YMReXqRPodtiyRsxLpfcwvPASNTbyXGYyJBT+jQmp+22gwCG3utqKw0GddlR1QYBEKe6qKoIjoNUgwCYm3C2gEDbXJZ4zM1QRhtSNpEQ/N8RphkMfrLHOi53MOhUHjB9pwgtEPmwVhNn9smRd9nrksgrYyxYw0qkMgsvgjy3wppAYPDDeGMY+aUGo5og2W+dELqQsJqOopaH7QOFedgiSP5piAwoQkCfrASI6Q5tOUuMZFGI4wuFKLEuifnHNcHpLEGsRzntNnkvgLiicU/k+gTmKF58Ll+hY9EhXToq/FVKvkOp1l8RIUX7xh8Q1n/GSxle9EY5fFSbAVGpy1uMYZtyzugnE8sZCcYdgD7CeSuQS4zf+C+L+v+X8u8f9cZf+9MLtifK/VucD3e/lKffa/KyrK76IBnH/XMf9derUWMf9d/RmJVCeOp1BhIkX8/9ew/19WAf5XUkr8ISQ/jtVZ/+vbcPxf3zEQvPsSX5Dg3Vd51Dy7r0LCXgi3SxF5fa3qR3n1tU7UDAOiHBrGqy83igT7vmKhvuh2Pn3R3YX6ohRSMy59XX23ZUGHRtA4SB596ckkCvfVF3Doqz/BklKN+5UcfIE1JY2Hdf59jecoKulGLmPiy5Qq58Krr7TQiXE19ro/X+zWREfGW4stvny97a0dGYeCqrzix5d8o5qjTNijI/c5vkgFHBxDFLo0tauvv+fYF3420xd2pKKWHyp3vrb+NOVrO7a2qfMHsUCXkxulgAcfdyMSgZ99BU3WHwegy+0rOPFsc787F6pP+OB8mX0Rlz6ZXMPzzoso1tUatPbPc0Xowt8bhtYhoihksS+lbvcpL3237dS1h1o/un5mxw+vTe9VP70v5SkXBABWUDggagcAABAkAJ0BKmAAYAA+MRaIQyIhIRR7NnQgAwSxAF8fsedr4TzaK2/pfCA7nY39gD1hbbHzJftJ+x3uxf6j1p+gf0mv7YewB+xXpn/tv8GX7mfuX7Tv/2zmH+ydamSEbjgsh4/0xj+7+j9of+sfYC/WDrJeiP+ux/rhDWyDyFOy4G92Zn0UOGqbon8m+cE/2RJM02IC/fg9E14OQFxk4umE/WS212doa3jF/dhZudS6b0uf945X2qUagGsJDsebFxeFQ/OlAPvRJM6AAFU3TIHJmTPQ0w7NHQU2lnYZwP9WkzXsihDjUyb7QV6MNFEj1olc3bD0geKXcyNxhLj4YWYkTkfAhxCuB7z9q1LJfN9ZPi+w8HIapUcN6R6FaHDTxGtDTJcJaoGH63DWwAD+/9Buy8jMoz2lTKtWFt/XOOkyzzW3NMxJSInqpFE1oUXFCaXDgPh+FpVD+KQB676tJHJV77dKtUmsk10CUTI0IHGEcHtFPtGvsusShSceyszsrv0s7TastFYnoaSVUdte1x39zchmiHwtMZuPylcvATxjwn3bVAchHzTwc0nlQfs1QrzSgyfuOQGVii4Cr1DQg4+S7XCmqs/1VkO8pkUkOhst0WubtfFEm933smomxn+4V8cuECQev51CJ+Q8J4yZ93GyLULErIOXOAROZ69B1WRzlDjoNgMc8KVpAhz3EUo4esElIdRWle6XMts1vj87gHpFrQqL2p7a10wwccNKEqwcGbinRvahQISs24yXR4ALWB+4JOWJaBmqwK0NOm+sIEH/KkVK5Fot3W+KXkRYDndLWZBpAPn5WNKcf+FmJjkig7aoTUYy8kdiFi9rzFAbUN0mk30z+xqMRpf/7EXw/g3MrYZD7p/md/D/zf/Beflu+PnPUuia3hHgd9IZikNGySNfYRRR9Oq0IwsUCrgt/PW8PwOF+/cGT+9CtOOFAuyXnu/WStzmPGeYLMcmLWA4gv4q48e7y1Is4Q4OdDBs96f96Ahdjto473Oceu18b++a/AcQbzyT8Q8uz7dtQMbBjV/Q1cHkfvX7F7Tivzgn3mw7mcSKBlVFtCKA9YA57pVBS5B1fMJR8blR+yV+WPrbLq4CZ7VlD4xTBq7hOHQA6JG1C+rjL1LBsJ8ER2L/8HA5eZFx29xPlOKX0Cr8VvCp46sgbKMiY/X/M+hNWfTQcJWd/zNpUal4wvi0NiB3qJxAYkA//7bez18Q+ofnqcSCqSZp4FBrL/4S8NSxws2hMdXN2Z1EaY9B4ylPIPiSdKh9+6VrI5GPqIbEov0XgHHOvXzPtHlURFyG5Mv2Bsp+WeAtsc1IQ0w4IvaQfik50ea+KMdOPGwUYhYHHkrMIt33qF/sYADedgHlBQUqcVfs6XIvchmXBt43l6FMTAPtA8+WdBhgez3L9x2Z7upqkxQvYxTiPbwd+HlcnAgHOXWZp8h+EqWe9+P0V4pwzH3QcL2WM+7iXtARPb64ibHiz/BPN7WAAhNztw+eOjyz943HrJkMHKSLwiCDit7jQl149+vHDOokp0G9NH7M58jOkuE4H0N4/EO0c90rNsaOVR4VF/9kDJxd211wX/wRZyYciXz3eujexYpDfw3sWM5F3a4zmvNJlB5sAHjrPTQO4uJBl9MVaiJ/Cc1e7N0r9OsAfj+6MXGlY1WhwNqbSufDhJOaL+3ONmm+fNra0kNt+z0J7wMQOAJcInrUSoTbYjpURGxSaW0fHj40yySisAMdoOPIH6rJi/rxCSrEmcPrraeuZFrmFreupUWxAcsqWfEU5te4hyYpkTYPGiS3boj8pj5QwR/7HVNLuLz5EBoqdiSDMD2dOR4ZzDKq/R5Aou6t7C5cTRdDQ+5fr9Mf/kcDrY/S9SXXs3sy1YLHFB3SJ5Dh2GWmIu6FsBvZaHXSungQBchb2l0isMoErlGP2rZ/PTTMOTcSv9gO+NEAEPo3gH0pW3tpT0Pf7EsO2dc8GcDkZR+m0uvAMk9sVRNMFWNWww7uSfHZrm04bW+jS7OS7Vbv1Fv1/3X6/eQlq35/ukeZjiZnZ5Dqeh9hE4QprHaQDxzzdgnfn0LgDJ118WRYm+hGYQGmj0enHNuR1zw63SVDAvBSloECnUukhIq/2LodocDzdt2VuD4q8vTRKVYYtWgO47m6IZWxbs8EqYsDf6UnsZrDwHb8iUF9CZUKIVs1DxXRilC1ELKNn1PNXYebzeYos81bwZs+/Dl7cS4nbHZ1FsQcuz5iGpImFo7fO1SS3ip1TNXVk9Cq3pw99FwYFF3DMQe305JzkUdyOLpjQVLiUO62jacNLZ2PEOJgNv22ZDWVnyzqDEa3Yryd5pH/LnicqcFtfNX++CFbRbzy29uZeGIzWdyk2lQ2wyCYQWxkf4IhkSOJpvM4L+SCzRI+mcqb6EcrBH08scurbONZ9GapCB/c+YIOUFGFKZz4nXMMwXRMztUT27jcZ2HVa3ZPr4zfTOFH2ifOa1WL7sH+z8s1l2rA98Rj/8aDBvr/Ocbkvb4wRDAMCG+bXoH5uhGkXwAA></button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(STEL,'Hola, quiero hacer una consulta con el Estudio contable VB.')}">💬 WhatsApp</a></div></div>
 <section class="phero"><div class="pw"><span class="badge b-gold">15 años de experiencia</span><h1 style="margin-top:12px">Tu contador de confianza y tu asesor de <em>inversiones</em>, en un solo estudio.</h1><p>Ordenamos tus impuestos, llevamos la contabilidad de tu negocio y te ayudamos a invertir tus ahorros en la bolsa según tu perfil. Todo online, con aviso de vencimientos por WhatsApp.</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><a class="btn gold pri" href="#servicios" onclick="document.getElementById('servicios').scrollIntoView({behavior:'smooth'});return false">Ver servicios y precios</a><button class="btn" data-cact="pubform">Consultar sin cargo</button></div><div class="pstats"><div><b>15 años</b><span>de trayectoria</span></div><div><b>+600</b><span>clientes asesorados</span></div><div><b>100%</b><span>gestión digital</span></div><div><b>24 h</b><span>respuesta a consultas</span></div></div></div></section>
 <section class="psec"><div class="pw"><h2>Packs mensuales</h2><p class="sub">Resolvé todo por un abono fijo y olvidate de los vencimientos.</p><div class="pgrid">${packs}</div></div></section>
 <section class="psec" id="servicios"><div class="pw"><h2>Servicios</h2><p class="sub">Elegí lo que necesitás y armá tu consulta. Sin compromiso.</p><div class="tabs pcats">${cats.map(c=>`<button class="${P.cat===c?'on':''}" data-cact="pubcat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="pgrid">${cards}</div></div></section>
 <section class="psec"><div class="pw"><h2>Cómo trabajamos</h2><div class="pgrid"><div class="pc"><h3>1 · Consulta inicial</h3><small>Nos contás tu situación por WhatsApp o en una reunión de 30 minutos, sin cargo.</small></div><div class="pc"><h3>2 · Propuesta clara</h3><small>Te enviamos el detalle de servicios y honorarios mensuales, sin letra chica.</small></div><div class="pc"><h3>3 · Todo en un portal</h3><small>Vencimientos, documentos, honorarios y tu cartera de inversiones online, las 24 hs.</small></div></div></div></section>
 <section class="psec"><div class="pw"><h2>Lo que dicen nuestros clientes</h2><p class="sub">Testimonios de ejemplo para la demo.</p><div class="pgrid"><div class="pc"><small>“Desde que me avisan los vencimientos por WhatsApp no pagué más multas.”</small><b>Comerciante · Salta</b></div><div class="pc"><small>“Me armaron una cartera acorde a mi perfil y cada mes recibo un informe claro.”</small><b>Profesional independiente</b></div><div class="pc"><small>“Pasé del papel a tener mi balance y mis sueldos online. Un alivio.”</small><b>Dueño de pyme</b></div></div></div></section>
 <section class="psec"><div class="pw"><h2>Preguntas frecuentes</h2>${[['¿Atienden a monotributistas?','Sí. Tenemos un pack específico que incluye facturación asistida, recategorizaciones y control de topes.'],['¿Puedo empezar a invertir con poco dinero?','Sí. Te ayudamos a abrir tu cuenta comitente sin costo y armamos una propuesta acorde a tu perfil de riesgo.'],['¿Trabajan de forma virtual?','Sí, atendemos todo online. También podés coordinar reuniones presenciales en el estudio.'],['¿Cómo se pagan los honorarios?','Con un abono mensual fijo por transferencia. Los trámites puntuales se abonan al presupuestar.']].map(q=>`<details class="fq"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div></section>
 <section class="psec"><div class="pw"><div class="hero" style="text-align:center"><h2>¿Hablamos?</h2><p class="mut">Escribinos y respondemos en el día. Lunes a viernes de 9 a 18 h.</p><button class="btn gold pri" data-cact="pubform">Enviar consulta</button> <a class="btn wa" target="_blank" rel="noopener" href="${waLink(STEL,'Hola, quiero hacer una consulta con el Estudio contable VB.')}">WhatsApp</a></div></div></section>
 <footer class="pfoot"><div class="pw"><b>${esc(nm)}</b> · Mat. CPCE T° 1 F° 234 (ejemplo) · Salta, Argentina<br>Demo con datos y precios ficticios. La información no constituye asesoramiento financiero; los valores de los activos pueden variar.<br>Sitio desarrollado por <b>Vincular Business</b> · WhatsApp <a href="https://wa.me/5493874484132" target="_blank" rel="noopener">(387) 4484132</a> · <a href="mailto:vincularbusiness@gmail.com">vincularbusiness@gmail.com</a></div></footer>
 ${P.cart.length?`<div class="pbar"><b>Tu consulta: ${P.cart.length} servicio(s)</b><span class="mut">Total estimado ${ars(tot)}</span><button class="btn gold pri" data-cact="pubform">Enviar consulta</button><button class="btn sm" data-cact="pubclear">Vaciar</button></div>`:''}`;
}
function syncHash(){const h=location.hash.replace('#','');if(h==='acceso'){document.body.classList.remove('pub');showLogin();if(!S.view||!V[S.view])S.view='dash';try{render()}catch(e){}return}if(h==='publico'){$('#ctb-login').classList.remove('on');document.body.classList.add('pub');renderPublic();window.scrollTo(0,0)}else{document.body.classList.remove('pub');if(V[h]&&h!==S.view){S.view=h;render()}}}


Object.assign(ACT,{
 openpub(){location.hash='publico';syncHash()},
 closepub(){document.body.classList.remove('pub');go(S.view==='sitio'?'sitio':S.view)},
 copylink(){const u=pubUrl();try{navigator.clipboard.writeText(u).then(()=>toast('Enlace copiado ✔'),()=>toast(u))}catch(e){toast(u)}},
 pubcat(d){P.cat=d.c;renderPublic()},
 pubadd(d){const id=+d.id,i=P.cart.indexOf(id);i<0?P.cart.push(id):P.cart.splice(i,1);renderPublic()},
 pubclear(){P.cart=[];renderPublic()},
 pubpack(d){PACKS[+d.i].ids.forEach(id=>{if(!P.cart.includes(id))P.cart.push(id)});renderPublic();ACT.pubform()},
 pubform(){
  const items=P.cart.map(sv).filter(Boolean),tot=sum(items.map(x=>x.p));
  modal('Enviar consulta',`<form data-cform="pubconsulta"><div class="rec" style="margin-bottom:12px">${items.length?items.map(x=>`<div class="stat"><span>${esc(x.n)}</span><b>${pm(x.p)}</b></div>`).join('')+`<div class="stat"><b>Total estimado</b><b>${ars(tot)}</b></div>`:'<span class="mut">Consulta general: contanos tu caso y te orientamos sin cargo.</span>'}</div><div class="fr"><div><label>Nombre y apellido</label><input name="n" required></div><div><label>WhatsApp</label><input name="tel" required placeholder="387 123 4567"></div><div><label>Email (opcional)</label><input type="email" name="mail"></div></div><div style="margin-top:10px"><label>Contanos tu caso</label><textarea name="msg" rows="3" placeholder="Ej: soy monotributista y quiero empezar a invertir"></textarea></div><p><button class="btn gold pri">Enviar por WhatsApp</button></p><p class="disc">Se abre WhatsApp con tu consulta lista para enviar. En la versión real también llega al panel del estudio como consulta nueva.</p></form>`);
 },
 svdel(d){const i=SERV.findIndex(x=>x.id===+d.id);if(i>=0)SERV.splice(i,1);toast('Servicio eliminado del menú');render()},
 leadst(d){const l=LEADS.find(x=>x.id===+d.id);if(l&&(l.est==='Nueva'||d.e==='Descartada'))l.est=d.e;setTimeout(render,0)},
 leadcli(d){
  const l=LEADS.find(x=>x.id===+d.id);if(!l||l.est==='Cliente')return;
  const mono=l.serv.includes(6),soc=l.serv.includes(9),inv=l.serv.some(i=>i===10||i===11||i===12);
  const c={id:NEXTCL++,n:l.n,cuit:mkCuit('20-'+(30000000+l.id*137)+'-0'),tipo:mono?'Monotributo':soc?'Sociedad':inv&&!l.serv.some(i=>i<10)?'Persona humana':'Responsable Inscripto',resp:inv?3:1,hon:sum(l.serv.map(i=>sv(i)&&/mes/.test(sv(i).u)?sv(i).p:0))||60000,emp:0,serv:l.serv.map(i=>sv(i)?sv(i).n:'').filter(Boolean).slice(0,3),tel:l.tel,mail:l.mail||'—'};
  c.det=c.tipo+' · Alta desde el sitio web';if(mono){c.cat='A';c.fac12=0}if(inv){c.inv=true;PF[c.id]={ars:0,usd:0,pos:[],real:0}}
  CL.push(c);vencClient(c).forEach(v=>VEN.push(v));factClient(c).forEach(x=>FACT.push(x));VEN.sort((a,b)=>a.fecha<b.fecha?-1:1);
  l.est='Cliente';toast('Cliente creado con vencimientos y honorarios ✔');render();
 }
});
Object.assign(CHG,{
 svon(v,t){sv(t.dataset.id).on=t.checked?1:0;render()},
 svhot(v,t){sv(t.dataset.id).hot=t.checked?1:0;render()},
 svprice(v,t){sv(t.dataset.id).p=Math.max(0,+v||0);toast('Precio actualizado en el sitio ✔');render()}
});
Object.assign(FRM,{
 newserv(f){SERV.push({id:Date.now(),cat:f.get('cat'),n:f.get('n'),d:f.get('d'),p:+f.get('p')||0,u:f.get('u')||'por trámite',on:1});toast('Servicio publicado ✔');render()},
 pubconsulta(f){
  const n=f.get('n'),tel=normTel(f.get('tel')),items=P.cart.map(sv).filter(Boolean),tot=sum(items.map(x=>x.p)),msg=f.get('msg')||'';
  LEADS.unshift({id:LID++,ts:Date.now(),n,tel,mail:f.get('mail'),serv:items.map(x=>x.id),msg:msg||'(sin mensaje)',est:'Nueva'});
  const txt='Hola, soy '+n+'. '+(items.length?'Quiero consultar por: '+items.map(x=>x.n).join(', ')+' (total estimado '+ars(tot)+'). ':'Quiero hacer una consulta. ')+msg;
  closeModal();P.cart=[];renderPublic();toast('¡Consulta registrada! Abriendo WhatsApp…');
  window.open(waLink(STEL,txt),'_blank','noopener');
 }
});


/* ============ Carga de facturas con IA + E-commerce ============ */
const IA={cid:11,items:[],nid:1,auto:true};
const IAPROV=[
 ['Distribuidora Sur S.A.','30-70811234-0','1.1.04','Compra de mercaderías'],
 ['Papelera del Norte S.R.L.','30-69887711-0','1.1.04','Compra de mercaderías'],
 ['Telecomunicaciones del NOA S.A.','30-63945373-0','5.2.04','Servicio de internet y telefonía'],
 ['Distribuidora de energía (demo)','30-50001234-0','5.2.04','Energía eléctrica'],
 ['Inmobiliaria Centro S.R.L.','30-71234098-0','5.2.03','Alquiler de local'],
 ['Estudio Gómez y Asoc.','30-68123450-0','5.2.05','Honorarios profesionales']
];IAPROV.forEach(p=>p[1]=mkCuit(p[1]));
const iaCuentas=()=>PLAN.filter(p=>p[2]==='RN'||p[0]==='1.1.04'||p[0]==='1.2.01');
const iaClients=()=>CL.filter(c=>c.tipo==='Sociedad');
const iaMin=it=>Math.min(...Object.values(it.conf));
const iaWho=()=>S.role==='sec'?'Marta Gómez':'Administrador';
function iaRead(f,cid){
 const h=hash(f.name+(f.size||0)),r=rng(h),p=IAPROV[h%IAPROV.length],qr=!f.low&&!f.badcuit&&h%3===0,cf=()=>Math.round((.93+r()*.06)*100);
 const neto=Math.round((60000+r()*900000)/100)*100,iva=Math.round(neto*.21),c=cl(cid);
 return{prov:p[0],cuit:f.badcuit?p[1].slice(0,-1)+((+p[1].slice(-1)+3)%10):p[1],cuenta:p[2],concepto:p[3],tipo:'Factura A',nro:'0001-'+String(Math.floor(1000+r()*90000)).padStart(8,'0'),fecha:iso(addD(TODAY,-Math.floor(r()*TODAY.getDate()))),neto,al:21,total:neto+iva+(f.low?900:0),recCuit:f.low?mkCuit('30-70000000-0'):c.cuit,metodo:qr?'QR ARCA':'Lectura IA',conf:qr?{prov:100,nro:100,fecha:100,neto:100,iva:100}:{prov:cf(),nro:cf(),fecha:cf(),neto:f.low?68:cf(),iva:cf()}};
}
function iaChecks(it){
 const iva=Math.round(it.neto*it.al/100),tot=it.neto+iva,days=(TODAY-pd(it.fecha))/864e5,c=cl(it.cid);
 const dup=IA.items.some(o=>o!==it&&o.estado!=='Leyendo'&&o.id<it.id&&o.nro===it.nro&&(it.cuit?o.cuit===it.cuit:o.prov===it.prov));
 return[
  {t:'CUIT del proveedor válido (dígito verificador)',ok:cuitOk(it.cuit),m:'CUIT inválido: '+it.cuit},
  {t:'Proveedor activo en el padrón de ARCA',ok:cuitOk(it.cuit),m:'No figura en el padrón de ARCA'},
  {t:'El receptor es '+c.n,ok:it.recCuit===c.cuit,m:'El CUIT receptor ('+it.recCuit+') no es el de la empresa'},
  {t:'Total = neto + IVA',ok:Math.abs(it.total-tot)<1,m:'Total leído '+ars(it.total)+' ≠ neto + IVA '+ars(tot)},
  {t:'Fecha dentro del período',ok:days>=0&&days<=62,m:'Fecha fuera de período'},
  {t:'No está duplicada',ok:!dup,m:'Ya existe una factura con el mismo proveedor y número'}
 ];
}
function addIA(f,via){
 const it={id:IA.nid++,cid:IA.cid,file:f.name,isImg:/^image\//.test(f.type||''),url:null,estado:'Leyendo',by:iaWho(),via:via||'Subida'};
 try{if(it.isImg&&typeof Blob!=='undefined'&&f instanceof Blob)it.url=URL.createObjectURL(f)}catch(e){}
 IA.items.unshift(it);
 setTimeout(()=>{
  Object.assign(it,iaRead(f,it.cid));it.checks=iaChecks(it);
  const ok=it.checks.every(c=>c.ok)&&iaMin(it)>=90;
  if(ok){it.estado='Lista';if(IA.auto){postIA(it);it.auto=true}}else it.estado='Revisar';
  if((S.view==='ia'||(S.view==='cliente'&&S.cv==='ia'))&&!$('#ctb-modal.on'))render();
 },700+Math.random()*600);
}
function postIA(it){
 const cid=it.cid,as=asientos(cid),iva=Math.round(it.neto*it.al/100),tot=it.neto+iva,l=[[it.cuenta,it.neto,0]];
 if(iva)l.push(['1.1.05',iva,0]);l.push(['2.1.01',0,tot]);
 as.push({org:'IA',n:as.length+1,f:it.fecha,desc:(it.concepto||'Compra')+' – '+it.prov+' '+it.nro,l});
 comprobantes(cid,it.fecha.slice(0,7)).c.push(Object.assign({tp:'C',f:it.nro,cp:it.prov,neto:it.neto,al:it.al,src:it.metodo==='QR ARCA'?'QR ARCA':'IA'},it.cuit?{cuitCp:it.cuit}:{},it.tc?{tc:it.tc}:{},it.cae?{cae:it.cae,aut:'CAE'}:{},{fe:it.fecha}));
 it.estado='Contabilizada';it.asiento=as.length;logA((it.auto?'Contabilización automática (IA): ':'Comprobante contabilizado: ')+it.prov+' '+it.nro+' '+ars(tot));
}
function iaApply(it,f,force){
 const neto=+f.get('neto');if(!(neto>0)){toast('Ingresá un neto válido');return false}
 Object.assign(it,{tipo:f.get('tipo'),nro:f.get('nro'),fecha:f.get('fecha'),cuit:f.get('cuit'),prov:f.get('prov'),neto,al:+f.get('al'),total:+f.get('total'),recCuit:f.get('rec'),cuenta:f.get('cuenta')});
 it.concepto=cta(it.cuenta)[1]||'Compra';it.conf={prov:100,nro:100,fecha:100,neto:100,iva:100};it.metodo='Validada por '+iaWho();it.checks=iaChecks(it);
 const bad=it.checks.filter(c=>!c.ok);
 if(!bad.length||(force&&S.role==='admin')){if(bad.length)logA('Aprobación forzada por el administrador: '+bad.map(c=>c.m).join('; '));postIA(it);closeModal();toast('Contabilizada: asiento N° '+it.asiento+' e IVA Compras ✔');render();return true}
 if(S.role==='sec'){it.estado='Admin';closeModal();toast('Hay controles sin cumplir: quedó enviada al administrador para aprobar');logA('Enviada al administrador: '+it.prov+' '+it.nro);render();return true}
 it.estado='Revisar';closeModal();toast('Controles sin cumplir: '+bad[0].m+'. Podés aprobar igual como administrador.');render();return true;
}
V.ia=()=>{
 const it=IA.items,adm=S.role==='admin',rev=it.filter(x=>x.estado==='Revisar').length,adr=it.filter(x=>x.estado==='Admin').length,auto=it.filter(x=>x.auto).length,done=it.filter(x=>x.estado==='Contabilizada'),lis=it.filter(x=>x.estado==='Lista').length;
 return`<div class="ph"><div><h1>Carga de facturas con IA</h1><p>La secretaria saca una foto o reenvía el comprobante: la IA lo lee, lo controla contra ARCA y lo contabiliza sin tipear nada.</p></div><div style="min-width:260px"><label>Contabilizar en</label><select data-cchg="iacid">${clOpts(IA.cid,c=>c.tipo==='Sociedad')}</select></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Comprobantes cargados',it.length)}${kpi('Contabilizados solos',auto,'sin intervención humana','up')}${kpi('Para revisar',rev,'algún control falló',rev?'dn':'up')}${kpi('Esperan al administrador',adr,'',adr?'dn':'up')}</div>
 <div class="grid g21"><div class="card" id="iadrop" style="text-align:center;padding:22px;border:2px dashed var(--gold)"><div style="font-size:36px">📷</div><h3 style="justify-content:center">Sacá una foto o subí los comprobantes</h3><p class="mut" style="margin:4px 0 14px">Desde el celular abre la cámara. También acepta PDF y arrastrar archivos acá. Lee el QR de ARCA cuando lo tiene.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><label class="btn gold pri" style="margin:0;cursor:pointer">📷 Sacar foto<input type="file" accept="image/*" capture="environment" hidden data-cchg="iaphoto"></label><label class="btn" style="margin:0;cursor:pointer">⬆ Subir archivos<input type="file" multiple accept="image/*,.pdf" hidden data-cchg="iaup"></label><button class="btn" data-cact="iasample">Facturas de ejemplo</button></div></div>
 <div class="card"><h3>Bandeja automática</h3><div class="list"><div><span>📱</span><div class="g"><b>WhatsApp del estudio</b><span class="mut">Los clientes reenvían la foto y entra sola</span></div></div><div><span>✉️</span><div class="g"><b>facturas@estudiovb.demo</b><span class="mut">Cada adjunto se procesa automáticamente</span></div></div></div><button class="btn sm" style="margin-top:8px" data-cact="iachan">Simular recepción de 3 comprobantes</button><p style="margin:10px 0 0"><label style="color:var(--txt);font-size:13px;display:flex;gap:6px;align-items:center"><input type="checkbox" ${IA.auto?'checked':''} ${adm?'':'disabled'} data-cchg="iaauto"> Contabilizar solas las que pasan todos los controles</label></p>${adm?'':'<p class="disc">Solo el administrador cambia esta opción.</p>'}</div></div>
 <div class="card" style="margin-top:14px"><h3>Controles automáticos que evitan errores ${lis?`<button class="btn ok sm" data-cact="iaall">Contabilizar las ${lis} listas</button>`:''}</h3><p class="mut" style="margin:0 0 10px">${['CUIT con dígito verificador válido','Proveedor en el padrón de ARCA','Receptor = la empresa','Total = neto + IVA','Fecha en el período','Sin duplicados'].map(x=>badge('✔ '+x,'info')).join(' ')}</p>
 <div class="tw"><table><thead><tr><th>Archivo</th><th>Proveedor</th><th>Comprobante</th><th>Fecha</th><th class="r">Total</th><th>Método</th><th>Controles</th><th>Estado</th><th></th></tr></thead><tbody>${it.map(x=>{
  if(x.estado==='Leyendo')return`<tr><td>${esc(x.file)}<br><small class="mut">${x.via}</small></td><td colspan="7"><div class="bar" style="max-width:280px"><i style="width:70%;animation:pulse 1s infinite alternate"></i></div><small class="mut">Leyendo con IA…</small></td><td></td></tr>`;
  const bad=x.checks.filter(c=>!c.ok),ok=x.estado==='Contabilizada',iva=Math.round(x.neto*x.al/100);
  return`<tr><td>${esc(x.file)}<br><small class="mut">${x.via} · ${esc(x.by)}</small></td><td><b>${esc(x.prov)}</b><br><small class="mut">${x.cuit}</small></td><td>${x.tipo}<br><small class="mut">${x.nro}</small></td><td>${fd(x.fecha)}</td><td class="r"><b>${ars(x.total)}</b></td><td>${badge(x.metodo,x.metodo==='QR ARCA'?'ok':'info')}</td><td>${bad.length?badge((6-bad.length)+'/6','bad')+'<br><small class="dn">'+esc(bad[0].m)+'</small>':badge('6/6 ✔','ok')}</td><td>${ok?badge(x.auto?'Contabilizada sola':'Contabilizada','ok'):x.estado==='Admin'?badge('Requiere administrador','bad'):x.estado==='Revisar'?badge('Revisar','warn'):badge('Lista','info')}</td><td>${ok?`<button class="btn sm" data-cact="iadiario" data-id="${x.id}">Asiento N° ${x.asiento}</button>`:`<button class="btn sm" data-cact="iarev" data-id="${x.id}">Revisar</button> ${x.estado==='Lista'?`<button class="btn sm ok" data-cact="iaquick" data-id="${x.id}">Contabilizar</button>`:''} <button class="btn sm bad" data-cact="iadel" data-id="${x.id}">✕</button>`}</td></tr>`}).join('')||'<tr><td colspan="9" class="mut">Todavía no cargaste comprobantes. Probá sacar una foto o las facturas de ejemplo.</td></tr>'}</tbody></table></div>
 <p class="disc">Las fotos y archivos subidos se leen de verdad con el QR oficial de ARCA del comprobante (CUIT del emisor, tipo, número, fecha, importe y CAE). Si el QR no se puede leer, queda para revisar con los datos vacíos: nunca se inventan. En las facturas A el neto se calcula al 21 % y hay que confirmarlo. Los comprobantes de “Simular recepción” son de ejemplo.</p></div>`;
};
const ECB=[['Camila Torres',''],['Federico Luna',''],['Lucía Benítez',''],['Mariano Díaz',''],['Distribuidora Andina S.R.L.','30-71102234-8'],['Rosa Paz (Kiosco El Sol)','27-24558811-4'],['Natalia Vega',''],['Gimnasio Fuerza S.A.','30-70998877-4']];
const ECP=['Auriculares inalámbricos','Zapatillas urbanas','Mochila antirrobo','Termo de acero 1 L','Set de cocina x6','Remera de algodón','Cargador rápido USB-C','Lámpara LED de escritorio'];
const PLAT=[
 {k:'tn',n:'Tiendanube',ic:'🛒',fee:2.5,px:'#',d:'Pedidos de tu tienda propia'},
 {k:'ml',n:'Mercado Libre',ic:'🤝',fee:13,px:'ML-',d:'Ventas del marketplace'},
 {k:'mp',n:'Mercado Pago',ic:'💙',fee:4.2,px:'MP-',d:'Cobros por link, QR y punto de venta'},
 {k:'woo',n:'WooCommerce',ic:'🧩',fee:0,px:'WC-',d:'Pedidos de tu sitio en WordPress'}
];
const plat=k=>PLAT.find(p=>p.k===k);
const ECS={};S.cidEc=11;S.ecf={pl:'',est:''};
const ec=cid=>ECS[cid]||(ECS[cid]={conn:{},auto:false,orders:[],seq:100,oid:1,pv:2});
function genOrders(cid,k,n,seed){
 const e=ec(cid),r=rng(hash(cid+k+(seed||''))),p=plat(k);
 for(let i=0;i<n;i++){const b=ECB[Math.floor(r()*ECB.length)],q=1+Math.floor(r()*3);
  e.orders.push({id:e.oid++,pl:k,num:p.px+String(100000+Math.floor(r()*899999)),cli:b[0],doc:b[1],det:q+' × '+ECP[Math.floor(r()*ECP.length)],total:Math.round((18000+r()*190000)/100)*100,fecha:seed?TODAYISO:iso(addD(TODAY,-Math.floor(r()*7))),est:'Pendiente'})}
}
function facturar(cid,o,real){
 if(o.est==='Facturada')return null;
 if(real)o.total=real.total;
 const e=ec(cid),tipo=o.doc?'Factura A':'Factura B',neto=real?real.neto:Math.round(o.total/1.21),iva=real?real.iva:r2(o.total-neto),fee=Math.round(o.total*plat(o.pl).fee/100);
 if(!real)e.seq++;const nro=real?real.nro:String(e.pv).padStart(4,'0')+'-'+String(e.seq).padStart(8,'0'),cae=real?real.cae:('7'+String(hash(cid+o.num)).padStart(13,'0')).slice(0,14),as=asientos(cid),l=[['1.1.06',o.total-fee,0]];
 if(fee)l.push(['5.2.07',fee,0]);l.push(['4.1.01',0,neto],['2.1.04',0,iva]);
 as.push({org:'E-commerce',n:as.length+1,f:TODAYISO,desc:'Venta online '+plat(o.pl).n+' '+o.num+' – '+tipo+' '+nro,l});
 comprobantes(cid,TODAYISO.slice(0,7)).v.push({tp:'V',tc:o.doc?'001':'006',f:nro,cp:o.cli,cuitCp:o.doc||'',ciCp:o.doc?'RI':'CF',fe:TODAYISO,neto,al:21,src:'E-commerce',cae});
 Object.assign(o,{est:'Facturada',tipo,nro,cae,caeVto:real?real.caeVto:iso(addD(TODAY,10)),neto,iva,fee,asiento:as.length},real?{real:1,amb:real.amb,qr:real.qr||''}:{});return o;
}
V.ecom=()=>{
 const cs=iaClients(),cid=(S.ctx||(cs.find(c=>c.id===S.cidEc)?S.cidEc:cs[0].id)),e=ec(cid),conn=PLAT.filter(p=>e.conn[p.k]),f=S.ecf;
 const all=e.orders.filter(o=>e.conn[o.pl]),list=all.filter(o=>(!f.pl||o.pl===f.pl)&&(!f.est||o.est===f.est)).sort((a,b)=>a.fecha<b.fecha?1:a.fecha>b.fecha?-1:b.id-a.id);
 const pend=all.filter(o=>o.est==='Pendiente'),fact=all.filter(o=>o.est==='Facturada'),last=fact.slice().sort((a,b)=>b.asiento-a.asiento)[0],asl=last?asientos(cid)[last.asiento-1]:null;
 return`<div class="ph"><div><h1>E-commerce y facturación</h1><p>Conectá tus tiendas y plataformas de cobro. Cada venta se factura desde el sistema y se contabiliza sola: asiento en el libro diario, IVA Ventas y comisiones.</p></div><div style="min-width:260px"><label>Empresa</label><select data-cchg="eccid">${clOpts(cid,c=>c.tipo==='Sociedad')}</select></div></div>
 <div class="grid g4" style="margin-bottom:14px">${PLAT.map(p=>{const on=!!e.conn[p.k];return`<div class="card"><h3><span>${p.ic} ${p.n}</span>${badge(on?'Conectada':'No conectada',on?'ok':'info')}</h3><p class="mut" style="margin:0 0 8px">${p.d}</p><small class="mut">Comisión estimada: ${p.fee?num(p.fee,1)+'%':'sin comisión'}${on?' · '+e.orders.filter(o=>o.pl===p.k).length+' pedidos':''}</small><div style="margin-top:10px">${on?`<button class="btn sm" data-cact="ecdis" data-k="${p.k}">Desconectar</button>`:`<button class="btn gold pri sm" data-cact="eccon" data-k="${p.k}">Conectar</button>`}</div></div>`}).join('')}</div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Pendientes de facturar',pend.length,ars(sum(pend.map(o=>o.total))),pend.length?'dn':'up')}${kpi('Facturadas',fact.length,ars(sum(fact.map(o=>o.total))),'up')}${kpi('Comisiones de plataformas',ars(sum(fact.map(o=>o.fee))),'registradas como gasto')}${kpi('Neto a liquidar',ars(sum(fact.map(o=>o.total-o.fee))),'cuenta Plataformas de cobro')}</div>
 <div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px"><label style="color:var(--txt);font-size:13px;display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" ${e.auto?'checked':''} data-cchg="ecauto"> Facturar automáticamente cada venta nueva</label><div style="flex:1"></div><div><label>Plataforma</label><select data-cchg="ecpl"><option value="">Todas</option>${PLAT.map(p=>`<option value="${p.k}" ${f.pl===p.k?'selected':''}>${p.n}</option>`).join('')}</select></div><div><label>Estado</label><select data-cchg="ecest"><option value="">Todos</option>${['Pendiente','Facturada'].map(x=>`<option ${f.est===x?'selected':''}>${x}</option>`).join('')}</select></div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn" data-cact="ecnew" ${conn.length?'':'disabled'}>＋ Simular nueva venta</button>${pend.length?`<button class="btn ok" data-cact="ecfall">Facturar las ${pend.length} pendientes</button>`:''}<button class="btn" data-cact="ecdiario">📒 Ver libro diario</button><button class="btn" data-cact="ecivaf">🧾 Ver libro IVA Ventas</button></div>
 <div class="tw"><table><thead><tr><th>Fecha</th><th>Plataforma</th><th>Pedido</th><th>Cliente</th><th>Detalle</th><th class="r">Total</th><th class="r">Comisión</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(o=>`<tr><td>${fd(o.fecha)}</td><td>${plat(o.pl).ic} ${plat(o.pl).n}</td><td>${o.num}</td><td>${esc(o.cli)}<br><small class="mut">${o.doc||'Consumidor final'}</small></td><td>${esc(o.det)}</td><td class="r">${ars(o.total)}</td><td class="r">${ars(Math.round(o.total*plat(o.pl).fee/100))}</td><td>${o.est==='Facturada'?badge(o.tipo+' '+o.nro,'ok'):badge('Pendiente','warn')}</td><td>${o.est==='Facturada'?`<button class="btn sm" data-cact="ecver" data-id="${o.id}">Ver comprobante</button>`:`<button class="btn sm ok" data-cact="ecfac" data-id="${o.id}">Facturar</button>`}</td></tr>`).join('')||`<tr><td colspan="9" class="mut">${conn.length?'Sin pedidos para este filtro':'Conectá una plataforma para traer tus ventas'}</td></tr>`}</tbody></table></div></div>
 ${asl?`<div class="card" style="margin-top:14px"><h3>Último impacto contable · Asiento N° ${asl.n}</h3><p class="mut" style="margin:0 0 8px">${esc(asl.desc)}</p><div class="tw"><table><thead><tr><th>Cuenta</th><th class="r">Debe</th><th class="r">Haber</th></tr></thead><tbody>${asl.l.map(l=>`<tr><td>${cta(l[0])[0]} ${cta(l[0])[1]}</td><td class="r">${l[1]?ars(l[1]):''}</td><td class="r">${l[2]?ars(l[2]):''}</td></tr>`).join('')}</tbody></table></div></div>`:''}
 <p class="disc">Demo: la conexión, los pedidos, la numeración y el CAE son simulados. En la versión real se autoriza cada plataforma por API y los comprobantes se emiten con el web service de facturación electrónica de ARCA. Operatoria solo para ver el funcionamiento.</p>`;
};
Object.assign(ACT,{
 iasample(){[{name:'FC-A_distribuidora_sur_0001.pdf',size:84211,type:'application/pdf'},{name:'factura_telecom_octubre.jpg',size:231904,type:'image/jpeg'},{name:'alquiler_local_octubre.pdf',size:50234,type:'application/pdf'},{name:'ticket_escaneado_borroso.jpg',size:90111,type:'image/jpeg',low:true}].forEach(addIA);render()},
 iadel(d){IA.items=IA.items.filter(x=>x.id!==+d.id);render()},
 iaquick(d){const it=IA.items.find(x=>x.id===+d.id);if(!it||it.estado!=='Lista')return;postIA(it);toast('Contabilizada: asiento N° '+it.asiento+' e IVA Compras ✔');render()},
 iaall(){const l=IA.items.filter(x=>x.estado==='Lista'&&!x.dup);l.forEach(postIA);toast(l.length+' comprobantes contabilizados ✔');render()},
 iadiario(d){const it=IA.items.find(x=>x.id===+d.id);S.cidCont=it.cid;S.tab.cont='diario';go('cont')},
 iarev(d){
  const it=IA.items.find(x=>x.id===+d.id);if(!it||it.estado==='Leyendo')return;
  const cf=k=>`<small class="${it.conf[k]<90?'dn':'up'}"> · IA ${it.conf[k]}%</small>`;
  modal('Revisar factura leída',`<div class="grid g2"><div class="card"><h3>Documento</h3>${it.url?`<img src="${it.url}" alt="" style="max-width:100%;max-height:320px;border-radius:8px">`:`<div class="rec" style="min-height:220px;display:grid;place-items:center;text-align:center"><div><div style="font-size:42px">📄</div><b>${esc(it.file)}</b><br><small class="mut">Vista previa disponible para imágenes</small></div></div>`}${it.dup?`<p>${badge('Posible duplicado: ya hay una factura de este proveedor con el mismo número','bad')}</p>`:''}</div>
  <form class="card" data-cform="iaconf"><input type="hidden" name="id" value="${it.id}"><h3>Datos extraídos por la IA</h3>
  <div class="fr"><div><label>Tipo</label><select name="tipo">${['Factura A','Factura B','Factura C','Ticket'].map(x=>`<option ${it.tipo===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label>Número${cf('nro')}</label><input name="nro" value="${esc(it.nro)}" required></div></div>
  <div class="fr"><div><label>Fecha${cf('fecha')}</label><input type="date" name="fecha" value="${it.fecha}" required></div><div><label>CUIT proveedor</label><input name="cuit" value="${esc(it.cuit)}"></div></div>
  <div class="fr"><div style="grid-column:1/-1"><label>Proveedor${cf('prov')}</label><input name="prov" value="${esc(it.prov)}" required></div></div>
  <div class="fr"><div><label>Neto gravado${cf('neto')}</label><input type="number" name="neto" min="1" value="${it.neto}" required></div><div><label>Alícuota IVA${cf('iva')}</label><select name="al">${[21,10.5,27,0].map(x=>`<option ${it.al===x?'selected':''}>${x}</option>`).join('')}</select></div></div>
  <div class="fr"><div style="grid-column:1/-1"><label>Cuenta contable sugerida</label><select name="cuenta">${iaCuentas().map(c=>`<option value="${c[0]}" ${it.cuenta===c[0]?'selected':''}>${c[0]} ${c[1]}</option>`).join('')}</select></div></div>
  <p style="margin-top:12px"><button class="btn gold pri">Confirmar y contabilizar</button></p><p class="disc">Genera el asiento en el libro diario de ${esc(cl(it.cid).n)} y suma el comprobante al libro IVA Compras.</p></form></div>`);
 },
 eccon(d){
  const p=plat(d.k),woo=d.k==='woo';
  modal('Conectar '+p.n,`<form data-cform="eccon"><input type="hidden" name="k" value="${p.k}"><p>${woo?'Ingresá la dirección de tu tienda y las claves de la API REST de WooCommerce (WooCommerce → Ajustes → Avanzado → API REST).':'Se abre la pantalla oficial de '+p.n+' para que autorices a <b>Vincular Business</b> a leer tus ventas. No guardamos tu contraseña.'}</p>${woo?`<div class="fr"><div style="grid-column:1/-1"><label>URL de la tienda</label><input name="url" value="https://mitienda.com.ar"></div><div><label>Consumer key</label><input name="ck" value="ck_demo_xxxxxxxx"></div><div><label>Consumer secret</label><input type="password" name="cs" value="cs_demo_xxxxxxxx"></div></div>`:''}<div class="rec" style="margin:12px 0"><b>Qué se sincroniza</b><ul style="margin:6px 0 0;padding-left:18px"><li>Ventas y cobros con fecha, monto y comprador</li><li>Datos fiscales del comprador (CUIT/DNI) para elegir Factura A o B</li><li>Comisiones y cargos de la plataforma</li></ul></div><button class="btn gold pri">Autorizar y conectar (simulado)</button></form>`);
 },
 ecdis(d){ec(S.cidEc).conn[d.k]=false;toast(plat(d.k).n+' desconectada');render()},
 ecfac(d){const o=ec(S.cidEc).orders.find(x=>x.id===+d.id);if(!o)return;facturar(S.cidEc,o);toast(o.tipo+' '+o.nro+' emitida y contabilizada ✔');render()},
 ecfall(){const e=ec(S.cidEc),l=e.orders.filter(o=>e.conn[o.pl]&&o.est==='Pendiente');l.forEach(o=>facturar(S.cidEc,o));toast(l.length+' ventas facturadas y contabilizadas ✔');render()},
 ecnew(){const e=ec(S.cidEc),c=PLAT.filter(p=>e.conn[p.k]);if(!c.length)return toast('Conectá una plataforma primero');const k=c[Math.floor(Math.random()*c.length)].k;genOrders(S.cidEc,k,1,String(Date.now()));const o=e.orders[e.orders.length-1];if(e.auto){facturar(S.cidEc,o);toast('Nueva venta en '+plat(k).n+': facturada automáticamente ('+o.tipo+' '+o.nro+') ✔')}else toast('Nueva venta en '+plat(k).n+' · pendiente de facturar');render()},
 ecver(d){
  const cid=S.cidEc,c=cl(cid),o=ec(cid).orders.find(x=>x.id===+d.id);if(!o||o.est!=='Facturada')return;
  modal('Comprobante '+o.tipo+' '+o.nro,`<div class="rec"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b>${esc(c.n)}</b><br>CUIT ${c.cuit}<br>${esc(c.det)}</div><div style="text-align:right"><b>${o.tipo.replace('Factura ','FACTURA ')}</b><br>N° ${o.nro}<br>Fecha ${fd(TODAYISO)}</div></div><hr style="border:0;border-top:1px dashed var(--line);margin:12px 0"><div class="stat"><span>Cliente</span><b>${esc(o.cli)} · ${o.doc||'Consumidor final'}</b></div><div class="stat"><span>Origen</span><b>${plat(o.pl).n} · ${o.num}</b></div><div class="stat"><span>Detalle</span><b>${esc(o.det)}</b></div><div class="stat"><span>Neto gravado</span><b>${ars(o.neto)}</b></div><div class="stat"><span>IVA 21%</span><b>${ars(o.iva)}</b></div><div class="stat"><span>Total</span><b>${ars(o.total)}</b></div><div class="stat"><span>CAE ${o.real?'(ARCA '+(o.amb==='produccion'?'producción':'homologación')+')':'(demo)'}</span><b>${o.cae}</b></div><div class="stat"><span>Vto. CAE</span><b>${fd(o.caeVto)}</b></div>${o.qr?`<div class="stat"><span>QR fiscal</span><b><a href="${esc(o.qr)}" target="_blank" rel="noopener">Abrir en ARCA</a></b></div>`:''}</div><p class="disc">${o.real?(o.amb==='produccion'?'Comprobante autorizado por ARCA (producción).':'Comprobante autorizado en el ambiente de pruebas (homologación) de ARCA: sin validez fiscal.'):'Comprobante ilustrativo sin validez fiscal.'}</p><p class="noprint"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button> <button class="btn" data-cact="ecdiario" onclick="CTBM.cierra()">Ver asiento N° ${o.asiento}</button></p>`);
 },
 ecdiario(){S.cidCont=S.cidEc;S.tab.cont='diario';go('cont')},
 ecivaf(){S.cidIva=S.cidEc;S.ivaYM=TODAYISO.slice(0,7);S.tab.imp='iva';go('imp')}
});
Object.assign(CHG,{
 iacid(v){IA.cid=+v;render()},
 iaup(v,t){const fs=Array.from(t.files||[]);fs.forEach(addIA);try{t.value=''}catch(e){}if(fs.length){toast(fs.length+' archivo(s) enviados a la IA');render()}},
 eccid(v){S.cidEc=+v;render()},
 ecauto(v,t){ec(S.cidEc).auto=t.checked;toast(t.checked?'Facturación automática activada':'Facturación automática desactivada')},
 ecpl(v){S.ecf.pl=v;render()},ecest(v){S.ecf.est=v;render()}
});
Object.assign(FRM,{
 iaconf(f){
  const it=IA.items.find(x=>x.id===+f.get('id'));if(!it)return;const neto=+f.get('neto');if(!(neto>0))return toast('Ingresá un neto válido');
  Object.assign(it,{tipo:f.get('tipo'),nro:f.get('nro'),fecha:f.get('fecha'),cuit:f.get('cuit'),prov:f.get('prov'),neto,al:+f.get('al'),cuenta:f.get('cuenta')});
  it.concepto=(cta(it.cuenta)[1]||'Compra');it.conf={prov:100,nro:100,fecha:100,neto:100,iva:100};
  postIA(it);closeModal();toast('Contabilizada: asiento N° '+it.asiento+' e IVA Compras ✔');render();
 },
 eccon(f){const k=f.get('k'),e=ec(S.cidEc);e.conn[k]=true;if(!e.orders.some(o=>o.pl===k))genOrders(S.cidEc,k,6);closeModal();toast(plat(k).n+' conectada: se importaron las ventas ✔');render()}
});
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('#iadrop'))e.preventDefault()});
document.addEventListener('drop',e=>{if(e.target.closest&&e.target.closest('#iadrop')){e.preventDefault();const fs=Array.from((e.dataTransfer||{}).files||[]);fs.forEach(addIA);if(fs.length){toast(fs.length+' archivo(s) enviados a la IA');render()}}});


/* ============ Roles, permisos y auditoría ============ */
const LOGA=[];
const USERS=[{n:'Administrador',mail:'admin@estudiovb.demo',r:'admin',ini:'AD'},{n:'Marta Gómez',mail:'secretaria@estudiovb.demo',r:'sec',ini:'MG'}];
function userN(){return S.role==='admin'?'Administrador':S.role==='sec'?'Marta Gómez (Secretaria)':'—'}
function logA(m){let cid=0;try{if(S.view==='cliente'&&S.ctx)cid=S.ctx;else{const c=(typeof CL!=='undefined'?CL:[]).slice().sort((a,b)=>b.n.length-a.n.length).find(c=>String(m).includes(c.n));if(c)cid=c.id}}catch(e){}LOGA.unshift({ts:Date.now(),u:userN(),r:S.role||'',cid,m});if(LOGA.length>5000)LOGA.length=5000}
const MODS=[['dash','Panel general'],['avance','Avance mensual'],['cli','Clientes'],['tareas','Agenda y tareas'],['venc','Vencimientos'],['ventas','Ventas y compras'],['imp','Impuestos'],['papeles','Papeles de trabajo'],['cont','Contabilidad'],['sue','Sueldos y RRHH'],['docs','Documentos'],['arca','Datos de ARCA'],['ia','Carga de facturas con IA'],['ecom','E-commerce y facturación'],['mkt','Mercado en vivo'],['cart','Cartera y órdenes'],['perf','Perfil del inversor'],['hon','Honorarios y cobranzas'],['portal','Portal del cliente'],['sitio','Consultas y servicios de la web'],['rep','Reportes con tu marca']];
const SECDEF=['dash','avance','cli','tareas','venc','ventas','docs','ia','hon','sue'];
const PERM={sec:{}};MODS.forEach(m=>PERM.sec[m[0]]=SECDEF.includes(m[0]));
function can(v){if(S.role==='admin')return true;if(S.role!=='sec')return false;if(['usr','cfg','api'].includes(v))return false;return !!PERM.sec[v]}
function denied(){return`<div class="card" style="max-width:560px;margin:40px auto;text-align:center"><div style="font-size:40px">🔒</div><h2>Sin permiso</h2><p class="mut">Tu usuario (${esc(userN())}) no tiene acceso a este módulo. Pedile al administrador que lo habilite en <b>Usuarios y permisos</b>.</p><button class="btn gold pri" data-cact="go" data-v="dash">Volver al panel</button></div>`}
function showLogin(){$('#ctb-login').classList.add('on')}
S.tab.sue='liq';S.tab.papeles='iva';S.tab.arca='dfe';S.eeSub='esp';S.avResp='';S.role=null;
S.brand={n:'Estudio contable VB',ini:'VB',color:'#4C8DF6'};
function applyBrand(){const b=S.brand;$('#ctb-brandName').textContent=b.n;$$('.logo').forEach(e=>e.textContent=b.ini);}
const cpId=()=>{const rs=CL.filter(c=>c.tipo!=='Monotributo'&&c.tipo!=='Persona humana');return (S.ctx||(rs.find(c=>c.id===S.cidIva)?S.cidIva:rs[0].id))};
const cpHead=extra=>`<div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Cliente</label><select data-cchg="ivacid">${clOpts(cpId(),c=>c.tipo!=='Monotributo'&&c.tipo!=='Persona humana')}</select></div><div><label>Período</label><input type="month" value="${S.ivaYM}" data-cchg="ivaym"></div>${extra||''}</div></div>`;
const subTabs=(view,list)=>`<div class="tabs">${list.map(x=>`<button class="${S.tab[view]===x[0]?'on':''}" data-cact="tab" data-v="${view}" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;

/* ============ CSV ============ */
function parseCSV(t){const L=String(t).replace(/^﻿/,'').split(/\r?\n/).filter(x=>x.trim());if(!L.length)return[];const sep=L[0].split(';').length>=L[0].split(',').length?';':',';return L.map(l=>{const out=[];let cur='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===sep&&!q){out.push(cur.trim());cur=''}else cur+=ch}out.push(cur.trim());return out})}
const toNum=v=>{v=String(v==null?'':v).replace(/[$\s]/g,'');if(/,\d{1,2}$/.test(v))v=v.replace(/\./g,'').replace(',','.');else v=v.replace(/,/g,'');const n=parseFloat(v);return isNaN(n)?0:n};
const normFecha=v=>{v=String(v).trim();let m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return v;m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):null};
function readFile(file,cb){const r=new FileReader();r.onload=()=>cb(String(r.result));r.readAsText(file,'utf-8')}

/* ============ Ventas y compras (Mis Comprobantes) ============ */
const ARCAX={},ARCAIMP={};
function arcaExtras(cid,ym){const k=cid+'|'+ym;if(ARCAX[k])return ARCAX[k];const r=rng(hash('arca'+k)),mk1=(tp,n)=>Array.from({length:n},()=>({tp,f:'0001-'+String(Math.floor(90000+r()*9000)).padStart(8,'0'),cp:tp==='V'?'Cliente '+(10+Math.floor(r()*80)):['Proveedor Norte','Mayorista NOA','Servicios SA'][Math.floor(r()*3)],neto:Math.round((30000+r()*500000)/100)*100,al:21,src:'ARCA'}));return ARCAX[k]={v:mk1('V',2),c:mk1('C',3)}}
function importCbtes(text,cid,ym){
 const rows=parseCSV(text),res={n:0,err:[]};if(rows.length<2){res.err.push('El archivo no tiene filas de datos');return res}
 rows.slice(1).forEach((r,i)=>{const [fe,tp,nro,cp,neto,al]=r,f=normFecha(fe),t=/^v/i.test(tp)?'V':/^c/i.test(tp)?'C':null,n=toNum(neto);
  if(!f||!t||!(n>0)||!nro||!cp){res.err.push('Fila '+(i+2)+': datos incompletos o inválidos');return}
  comprobantes(cid,f.slice(0,7))[t==='V'?'v':'c'].push({tp:t,f:nro,cp,neto:n,al:al===''||al==null?21:toNum(al),src:'CSV'});res.n++});
 return res;
}
V.ventas=()=>{
 const cid=cpId(),ym=S.ivaYM,cp=comprobantes(cid,ym),ex=arcaExtras(cid,ym),imp=!!ARCAIMP[cid+'|'+ym],falt=imp?0:ex.v.length+ex.c.length;
 const bdg=x=>badge(x.src||'Sistema',x.src==='ARCA'?'info':x.src==='IA'?'gold':x.src==='E-commerce'?'ok':'info');
 const row=(x,pend,tp,i)=>{const iv=x.neto*x.al/100;return`<tr ${pend?'':`class="click" data-cact="cbte" data-tp="${tp}" data-i="${i}"`}><td>${x.f}</td><td>${esc(x.cp)}</td><td class="r">${ars(x.neto)}</td><td class="r">${ars(iv)}</td><td class="r">${ars(x.neto+iv)}</td><td>${pend?badge('En ARCA · falta cargar','warn'):bdg(x)+' <span class="mut">· ver detalle</span>'}</td></tr>`};
 const head='<thead><tr><th>Comprobante</th><th>Contraparte</th><th class="r">Neto</th><th class="r">IVA</th><th class="r">Total</th><th>Origen</th></tr></thead>';
 return`<div class="ph"><div><h1>Ventas y compras</h1><p>Importación y exportación de comprobantes con “Mis Comprobantes” de ARCA, carga por foto con IA y facturación de e-commerce. Tocá cualquier comprobante para ver el detalle completo.</p></div></div>${cpHead()}
 <div class="grid g4" style="margin-bottom:14px">${kpi('Ventas del período',ars(sum(cp.v.map(x=>x.neto))),cp.v.length+' comprobantes')}${kpi('Compras del período',ars(sum(cp.c.map(x=>x.neto))),cp.c.length+' comprobantes')}${kpi('En ARCA sin cargar',falt,falt?'importalos con un clic':'conciliado ✔',falt?'dn':'up')}${kpi('Cargados con IA / e-commerce',cp.c.concat(cp.v).filter(x=>x.src==='IA'||x.src==='E-commerce').length,'sin tipeo manual','up')}</div>
 <div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold pri" data-cact="arcaimp" ${imp?'disabled':''}>⬇ Importar de ARCA (simulado)</button><label class="btn" style="margin:0;cursor:pointer">📄 Importar CSV<input type="file" accept=".csv,.txt" hidden data-cchg="vtcsv"></label><button class="btn" data-cact="vtplant">Plantilla CSV</button><button class="btn" data-cact="vtexp">⬆ Exportar comprobantes</button><button class="btn" data-cact="go" data-v="ia">🤖 Cargar con IA</button></div><p class="disc">Formato CSV: fecha;tipo (V/C);número;contraparte;neto;alícuota. En la versión real la importación se conecta a “Mis Comprobantes” con tu clave fiscal.</p></div>
 <div class="grid g2"><div class="card"><h3>Ventas</h3><div class="tw"><table>${head}<tbody>${cp.v.map((x,i)=>row(x,0,'v',i)).join('')}${imp?'':ex.v.map(x=>row(x,1)).join('')}</tbody></table></div></div><div class="card"><h3>Compras</h3><div class="tw"><table>${head}<tbody>${cp.c.map((x,i)=>row(x,0,'c',i)).join('')}${imp?'':ex.c.map(x=>row(x,1)).join('')}</tbody></table></div></div></div>`;
};

/* ============ Impuestos: IIBB, municipal, Libro IVA Digital ============ */
const JURIS=[['Salta',3.6],['Tucumán',3.5],['Jujuy',3.0],['Córdoba',4.0],['CABA',3.0],['Buenos Aires',3.5]];
const IIBBD={};
function iibbData(cid){if(!IIBBD[cid]){const r=rng(cid*53);IIBBD[cid]={ret:Math.round(r()*80000/100)*100,rows:JURIS.slice(0,3+(cid%3)).map(j=>({j:j[0],al:j[1],ing:Math.round((2000000+r()*9000000)/1000)*1000,gas:Math.round((1000000+r()*5000000)/1000)*1000}))}}return IIBBD[cid]}
function iibbCalc(cid){const d=iibbData(cid),base=sum(comprobantes(cid,S.ivaYM).v.map(x=>x.neto)),ti=sum(d.rows.map(x=>x.ing))||1,tg=sum(d.rows.map(x=>x.gas))||1;const rows=d.rows.map(x=>{const coef=.5*x.ing/ti+.5*x.gas/tg;return Object.assign({},x,{coef,baseJ:base*coef,imp:base*coef*x.al/100})});const tot=sum(rows.map(x=>x.imp));return{d,base,rows,tot,saldo:tot-d.ret}}
function impIIBB(){
 const cid=cpId(),k=iibbCalc(cid);
 return cpHead()+`<div class="grid g4" style="margin-bottom:14px">${kpi('Base imponible (ventas netas)',ars(k.base))}${kpi('IIBB determinado',ars(k.tot))}${kpi('Retenciones y percepciones',ars(k.d.ret))}${kpi('Saldo a pagar',ars(Math.max(k.saldo,0)),k.saldo<0?'saldo a favor '+ars(-k.saldo):'anticipo del período',k.saldo>0?'dn':'up')}</div>
 <div class="card"><h3>Convenio Multilateral · coeficientes (CM05) y anticipo (CM03)</h3><div class="tw"><table><thead><tr><th>Jurisdicción</th><th class="r">Ingresos del año</th><th class="r">Gastos del año</th><th class="r">Coeficiente</th><th class="r">Alícuota %</th><th class="r">Base del período</th><th class="r">Impuesto</th></tr></thead><tbody>${k.rows.map(x=>`<tr><td><b>${x.j}</b></td><td class="r"><input type="number" style="width:130px" value="${x.ing}" data-cchg="iibbf" data-j="${x.j}" data-k="ing"></td><td class="r"><input type="number" style="width:130px" value="${x.gas}" data-cchg="iibbf" data-j="${x.j}" data-k="gas"></td><td class="r">${num(x.coef*100,2)}%</td><td class="r"><input type="number" step="0.1" style="width:80px" value="${x.al}" data-cchg="iibbf" data-j="${x.j}" data-k="al"></td><td class="r">${ars(x.baseJ)}</td><td class="r"><b>${ars(x.imp)}</b></td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td></td><td class="r"><b>100%</b></td><td></td><td class="r"><b>${ars(k.base)}</b></td><td class="r"><b>${ars(k.tot)}</b></td></tr></tbody></table></div>
 <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" data-cact="cm03">Generar DDJJ CM03 (simulado)</button><button class="btn" data-cact="go" data-v="papeles" onclick="S.tab.papeles='iibb'">Ver papel de trabajo</button></div><p class="disc">Coeficiente = 50% ingresos + 50% gastos de cada jurisdicción. Alícuotas y distribución de ejemplo; se parametrizan por actividad y jurisdicción.</p></div>`;
}
S.muni={mun:'Salta Capital',ali:6,min:15000,pub:8000,insp:12000};
function impMuni(){
 const cid=cpId(),m=S.muni,base=sum(comprobantes(cid,S.ivaYM).v.map(x=>x.neto)),tce=Math.max(base*m.ali/1000,m.min),tot=tce+m.pub+m.insp;
 const inp=(k,l,st)=>`<div><label>${l}</label><input type="${k==='mun'?'text':'number'}" step="any" value="${esc(m[k])}" data-cchg="munif" data-k="${k}"></div>`;
 return cpHead()+`<div class="card"><h3>Impuestos y tasas municipales</h3><div class="fr">${inp('mun','Municipio')}${inp('ali','Alícuota Comercio e Industria (‰)')}${inp('min','Mínimo mensual')}${inp('pub','Publicidad y propaganda')}${inp('insp','Inspección e higiene')}</div>
 <div class="grid g4" style="margin-top:14px">${kpi('Base imponible',ars(base),'ventas netas del período')}${kpi('Tasa Comercio e Industria',ars(tce))}${kpi('Otras tasas',ars(m.pub+m.insp))}${kpi('Total a pagar',ars(tot),m.mun,'dn')}</div><p class="disc">Cada municipio define alícuotas, mínimos y vencimientos propios. Valores de ejemplo editables.</p></div>`;
}
/* Libro IVA Digital: diseño de registro oficial de ARCA (RG 4597), archivos de ancho fijo */
const LID_AL={0:'0003',10.5:'0004',21:'0005',27:'0006',5:'0008',2.5:'0009'};
const lidN=(v,w)=>String(Math.round(Math.abs(+v||0)*100)).padStart(w,'0').slice(-w);
const lidT=(t,w)=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\x20-\x7E]/g,' ').toUpperCase().padEnd(w,' ').slice(0,w);
const lidD=(t,w)=>String(t||'').replace(/\D/g,'').padStart(w,'0').slice(-w);
function lidDoc(x){const d=String(x.cuitCp||'').replace(/\D/g,'');return d.length===11?['80',d]:d.length>=7?['96',d]:['99','0']}
function lidFiles(cid,ym){
 const cp=comprobantes(cid,ym),c=cl(cid),V=[],VA=[],C=[],CA=[];
 const ord=a=>a.slice().sort((p,q)=>(p.fe||'')<(q.fe||'')?-1:(p.fe||'')>(q.fe||'')?1:(p.pv+p.nro)<(q.pv+q.nro)?-1:1);
 ord(cp.v).forEach(x=>{const tc=String(x.tc||'001').padStart(3,'0'),L=tcLetra(tc),[cd,nd]=lidDoc(x),gr=L!=='C'&&(+x.neto||0)!==0,iva=Math.abs(cbIva(x)),tot=Math.abs(cbTot(x));
  V.push([lidD((x.fe||ym+'-01').replace(/-/g,''),8),tc,lidD(x.pv,5),lidD(x.nro,20),lidD(x.nro,20),cd,lidD(nd,20),lidT(x.cp,30),lidN(tot,15),lidN(x.nng,15),lidN(0,15),lidN(x.ex,15),lidN(+x.pGan||0,15),lidN(x.pIibb,15),lidN(x.pAV,15),lidN(x.iInt,15),'PES','0001000000',gr?'1':'0',gr?' ':(+x.ex?'E':'N'),lidN(x.otros,15),'00000000'].join(''));
  if(gr)VA.push([tc,lidD(x.pv,5),lidD(x.nro,20),lidN(x.neto,15),LID_AL[+x.al]||'0005',lidN(iva,15)].join(''))});
 ord(cp.c).forEach(x=>{const tc=String(x.tc||'001').padStart(3,'0'),L=tcLetra(tc),[cd,nd]=lidDoc(x),gr=L!=='C'&&L!=='B'&&(+x.neto||0)!==0,iva=Math.abs(cbIva(x)),tot=Math.abs(cbTot(x));
  C.push([lidD((x.fe||ym+'-01').replace(/-/g,''),8),tc,lidD(x.pv,5),lidD(x.nro,20),''.padEnd(16,' '),cd,lidD(nd,20),lidT(x.cp,30),lidN(tot,15),lidN((+x.nng||0)+(L==='C'||L==='B'?Math.abs(+x.neto||0)+(L==='B'?iva:0):0),15),lidN(x.ex,15),lidN(x.pIva,15),lidN(x.pGan,15),lidN(x.pIibb,15),lidN(x.pAV,15),lidN(x.iInt,15),'PES','0001000000',gr?'1':'0',gr?' ':'0',lidN(gr&&cbComputa(x)?iva:0,15),lidN((+x.otros||0)+(+x.iComb||0),15),'00000000000',''.padEnd(30,' '),lidN(0,15)].join(''));
  if(gr)CA.push([tc,lidD(x.pv,5),lidD(x.nro,20),cd,lidD(nd,20),lidN(x.neto,15),LID_AL[+x.al]||'0005',lidN(iva,15)].join(''))});
 return{'LIBRO_IVA_DIGITAL_VENTAS_CBTE.txt':V,'LIBRO_IVA_DIGITAL_VENTAS_ALICUOTAS.txt':VA,'LIBRO_IVA_DIGITAL_COMPRAS_CBTE.txt':C,'LIBRO_IVA_DIGITAL_COMPRAS_ALICUOTAS.txt':CA};
}
function impLID(){
 const cid=cpId(),f=lidFiles(cid,S.ivaYM);
 return cpHead()+`<div class="card"><h3>Libro IVA Digital · archivos de importación</h3><p class="mut">Se generan a partir de los libros de IVA Ventas y Compras del período, listos para presentar. Incluye comprobantes importados de ARCA, cargados con IA y facturados desde e-commerce.</p>
 <div class="grid g2">${Object.keys(f).map(n=>`<div><b>${n}</b> <span class="mut">· ${f[n].length} registros</span><div class="pre">${esc(f[n].slice(0,4).join('\n')||'(sin registros)')}</div><button class="btn sm" data-cact="lidget" data-n="${n}">⬇ Descargar</button></div>`).join('')}</div>
 <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn gold pri" data-cact="lidpres">Presentar Libro IVA Digital (simulado)</button><button class="btn" data-cact="go" data-v="ventas">Importar de ARCA</button></div><p class="disc">Archivos con el diseño de registro oficial del Libro IVA Digital (ventas 266, alícuotas de ventas 62, compras 325 y alícuotas de compras 84 caracteres por renglón), listos para importar en el Portal IVA de ARCA. Revisá el período antes de presentarlo.</p></div>`;
}

/* ============ Papeles de trabajo ============ */
const papHead=(t,cid)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px"><div style="display:flex;gap:10px;align-items:center"><div class="logo">${esc(S.brand.ini)}</div><div><b>${esc(S.brand.n)}</b><br><small class="mut">Papel de trabajo · ${t}</small></div></div><div style="text-align:right"><b>${esc(cl(cid).n)}</b><br><small class="mut">CUIT ${cl(cid).cuit} · Período ${S.ivaYM}</small></div></div>`;
function ivaPorAl(list){const m={};list.forEach(x=>{m[x.al]=m[x.al]||{neto:0,iva:0};m[x.al].neto+=x.neto;m[x.al].iva+=x.neto*x.al/100});return Object.keys(m).sort((a,b)=>a-b).map(k=>({al:+k,neto:m[k].neto,iva:m[k].iva}))}
S.pgAj=3500000;
V.papeles=()=>{
 const t=S.tab.papeles,cid=cpId(),cp=comprobantes(cid,S.ivaYM);
 const tabs=subTabs('papeles',[['iva','IVA'],['ret','Retenciones y percepciones'],['iibb','IIBB'],['gan','Ganancias'],['cargas','Cargas sociales']]);
 let b='';
 if(t==='iva'){const v=ivaPorAl(cp.v),c=ivaPorAl(cp.c),deb=sum(v.map(x=>x.iva)),cre=sum(c.map(x=>x.iva)),tb=a=>`<table><thead><tr><th>Alícuota</th><th class="r">Neto</th><th class="r">IVA</th></tr></thead><tbody>${a.map(x=>`<tr><td>${x.al}%</td><td class="r">${ars(x.neto)}</td><td class="r">${ars(x.iva)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="r"><b>${ars(sum(a.map(x=>x.neto)))}</b></td><td class="r"><b>${ars(sum(a.map(x=>x.iva)))}</b></td></tr></tbody></table>`;
  b=`<div class="card">${papHead('IVA · determinación',cid)}<div class="grid g2"><div><h3>Débito fiscal (ventas)</h3>${tb(v)}</div><div><h3>Crédito fiscal (compras)</h3>${tb(c)}</div></div><div class="stat" style="margin-top:12px"><span>Saldo técnico</span><b>${ars(deb-cre)}</b></div><div class="stat"><span>${deb-cre>=0?'IVA a pagar':'Saldo a favor'}</span><b>${ars(Math.abs(deb-cre))}</b></div></div>`}
 if(t==='ret')b=retPapel(cid,S.ivaYM);
 if(t==='iibb'){const k=iibbCalc(cid);b=`<div class="card">${papHead('IIBB · Convenio Multilateral',cid)}<table><thead><tr><th>Jurisdicción</th><th class="r">Coeficiente</th><th class="r">Base</th><th class="r">Alícuota</th><th class="r">Impuesto</th></tr></thead><tbody>${k.rows.map(x=>`<tr><td>${x.j}</td><td class="r">${num(x.coef*100,2)}%</td><td class="r">${ars(x.baseJ)}</td><td class="r">${x.al}%</td><td class="r">${ars(x.imp)}</td></tr>`).join('')}</tbody></table><div class="stat"><span>Impuesto determinado</span><b>${ars(k.tot)}</b></div><div class="stat"><span>Retenciones y percepciones</span><b>${ars(k.d.ret)}</b></div><div class="stat"><span>Saldo</span><b>${ars(k.saldo)}</b></div></div>`}
 if(t==='gan'){const bs=balanceSyS(cid),ing=bs.filter(x=>x.t==='RP'),egr=bs.filter(x=>x.t==='RN'),ti=-sum(ing.map(x=>x.s)),te=sum(egr.map(x=>x.s)),rc=ti-te,base=Math.max(rc+S.pgAj,0);
  b=`<div class="card">${papHead('Ganancias · conciliación contable-impositiva',cid)}<table><tbody>${ing.map(x=>`<tr><td>${x.n}</td><td class="r">${ars(-x.s)}</td></tr>`).join('')}${egr.map(x=>`<tr><td>(−) ${x.n}</td><td class="r">${ars(x.s)}</td></tr>`).join('')}<tr><td><b>Resultado contable</b></td><td class="r"><b>${ars(rc)}</b></td></tr><tr><td>Ajustes impositivos (+/−)</td><td class="r"><input type="number" style="width:140px" value="${S.pgAj}" data-cchg="pgaj"></td></tr><tr><td><b>Resultado impositivo</b></td><td class="r"><b>${ars(base)}</b></td></tr><tr><td>Impuesto determinado (35%)</td><td class="r"><b>${ars(base*.35)}</b></td></tr></tbody></table><p class="disc">Parte del balance contable del ejercicio. Alícuota de ejemplo.</p></div>`}
 if(t==='cargas'){const es=empleados(cid),calc=e=>{const ant=e.bas*e.ant*LQ.antp/100,pres=(e.bas+ant)*LQ.pres/100;return e.bas+ant+pres},br=sum(es.map(calc)),r=[['Jubilación',LQ.jub],['INSSJP',LQ.pami],['Obra social',LQ.os],['Sindicato',LQ.sind]];
  b=`<div class="card">${papHead('Sueldos · cargas sociales (F.931)',cid)}<table><tbody><tr><td>Remuneraciones brutas (${es.length} empleados)</td><td class="r">${ars(br)}</td></tr>${r.map(x=>`<tr><td>Aporte ${x[0]} ${x[1]}%</td><td class="r">${ars(br*x[1]/100)}</td></tr>`).join('')}<tr><td>Contribuciones patronales ${LQ.patr}%</td><td class="r">${ars(br*LQ.patr/100)}</td></tr><tr><td><b>Total a ingresar F.931</b></td><td class="r"><b>${ars(br*(LQ.jub+LQ.pami+LQ.os+LQ.sind+LQ.patr)/100)}</b></td></tr></tbody></table></div>`}
 return`<div class="ph"><div><h1>Papeles de trabajo</h1><p>Reportes listos para la liquidación de impuestos, con la marca del estudio, para imprimir o exportar.</p></div><div style="display:flex;gap:8px" class="noprint"><button class="btn" data-cact="pcsv">⬇ CSV</button><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></div></div>${cpHead()}${tabs}${b}`;
};

/* ============ Contabilidad: estados, ajuste, bancos, automáticos ============ */
const sv1=(bs,c)=>{const x=bs.find(y=>y.c===c);return x?x.s:0};
function efeCalc(cid){
 const lines={op:[],inv:[],fin:[]};
 asientos(cid).forEach(a=>{const net=sum(a.l.filter(l=>l[0]==='1.1.01'||l[0]==='1.1.02').map(l=>l[1]-l[2]));if(!net)return;const k=a.l.some(l=>l[0]==='3.1.01')?'fin':a.l.some(l=>l[0]==='1.2.01')?'inv':'op';lines[k].push({d:a.desc,v:net})});
 return lines;
}
function contEE(cid){
 const sub=S.eeSub,bs=balanceSyS(cid),g=t=>bs.filter(x=>t.includes(x.t)),rp=g(['RP']),rn=g(['RN']),res=-sum(rp.map(x=>x.s))-sum(rn.map(x=>x.s));
 const tabs=`<div class="tabs">${[['esp','ESP · Situación patrimonial'],['er','ER · Resultados'],['eepn','EEPN · Evolución del PN'],['efe','EFE · Flujo de efectivo']].map(x=>`<button class="${sub===x[0]?'on':''}" data-cact="eesub" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 const hd=t=>papHead(t,cid).replace('Período '+S.ivaYM,'Ejercicio en curso');
 let b='';
 if(sub==='esp'){const act=g(['A']),pas=g(['P']),pn=g(['PN']),ta=sum(act.map(x=>x.s)),tp=-sum(pas.map(x=>x.s)),tpn=-sum(pn.map(x=>x.s))+res;
  b=`<div class="card">${hd('Estado de situación patrimonial')}<div class="grid g2"><div><h3>Activo</h3><table><tbody>${act.map(x=>`<tr><td>${x.n}</td><td class="r">${ars(x.s)}</td></tr>`).join('')}<tr><td><b>Total activo</b></td><td class="r"><b>${ars(ta)}</b></td></tr></tbody></table></div><div><h3>Pasivo y patrimonio neto</h3><table><tbody>${pas.map(x=>`<tr><td>${x.n}</td><td class="r">${ars(-x.s)}</td></tr>`).join('')}<tr><td><b>Total pasivo</b></td><td class="r"><b>${ars(tp)}</b></td></tr>${pn.map(x=>`<tr><td>${x.n}</td><td class="r">${ars(-x.s)}</td></tr>`).join('')}<tr><td>Resultado del ejercicio</td><td class="r">${ars(res)}</td></tr><tr><td><b>Total patrimonio neto</b></td><td class="r"><b>${ars(tpn)}</b></td></tr></tbody></table></div></div><p style="margin-top:10px">${Math.abs(ta-tp-tpn)<2?badge('✔ Activo = Pasivo + Patrimonio neto','ok'):badge('Diferencia '+ars(ta-tp-tpn),'bad')}</p></div>`}
 if(sub==='er'){const vt=-sv1(bs,'4.1.01'),cmv=sv1(bs,'5.1.01'),oi=-sv1(bs,'4.2.01'),gas=rn.filter(x=>x.c!=='5.1.01');
  b=`<div class="card">${hd('Estado de resultados')}<table><tbody><tr><td>Ventas netas</td><td class="r">${ars(vt)}</td></tr><tr><td>(−) Costo de mercaderías vendidas</td><td class="r">${ars(cmv)}</td></tr><tr><td><b>Resultado bruto</b></td><td class="r"><b>${ars(vt-cmv)}</b></td></tr>${gas.map(x=>`<tr><td>(−) ${x.n}</td><td class="r">${ars(x.s)}</td></tr>`).join('')}<tr><td>(+) Otros ingresos</td><td class="r">${ars(oi)}</td></tr><tr><td><b>Resultado del ejercicio</b></td><td class="r"><b class="${res>=0?'up':'dn'}">${ars(res)}</b></td></tr></tbody></table></div>`}
 if(sub==='eepn'){const cap=-sv1(bs,'3.1.01'),aj=-sv1(bs,'3.1.03'),rna=-sv1(bs,'3.1.02');
  b=`<div class="card">${hd('Estado de evolución del patrimonio neto')}<div class="tw"><table><thead><tr><th>Concepto</th><th class="r">Capital</th><th class="r">Ajuste de capital</th><th class="r">Resultados</th><th class="r">Total</th></tr></thead><tbody><tr><td>Saldos al inicio</td><td class="r">${ars(0)}</td><td class="r">${ars(0)}</td><td class="r">${ars(rna)}</td><td class="r">${ars(rna)}</td></tr><tr><td>Aportes de capital</td><td class="r">${ars(cap)}</td><td class="r"></td><td class="r"></td><td class="r">${ars(cap)}</td></tr><tr><td>Ajuste por inflación</td><td class="r"></td><td class="r">${ars(aj)}</td><td class="r"></td><td class="r">${ars(aj)}</td></tr><tr><td>Resultado del ejercicio</td><td class="r"></td><td class="r"></td><td class="r">${ars(res)}</td><td class="r">${ars(res)}</td></tr><tr><td><b>Saldos al cierre</b></td><td class="r"><b>${ars(cap)}</b></td><td class="r"><b>${ars(aj)}</b></td><td class="r"><b>${ars(rna+res)}</b></td><td class="r"><b>${ars(cap+aj+rna+res)}</b></td></tr></tbody></table></div></div>`}
 if(sub==='efe'){const e=efeCalc(cid),tot=k=>sum(e[k].map(x=>x.v)),cash=sv1(bs,'1.1.01')+sv1(bs,'1.1.02'),sec=(l,k)=>`<tr><td colspan="2"><b>${l}</b></td></tr>${e[k].map(x=>`<tr><td style="padding-left:22px">${esc(x.d)}</td><td class="r ${x.v<0?'dn':''}">${ars(x.v)}</td></tr>`).join('')||'<tr><td style="padding-left:22px" class="mut">Sin movimientos</td><td></td></tr>'}<tr><td>Flujo neto de ${l.toLowerCase()}</td><td class="r"><b>${ars(tot(k))}</b></td></tr>`;
  b=`<div class="card">${hd('Estado de flujo de efectivo (método directo)')}<table><tbody>${sec('Actividades operativas','op')}${sec('Actividades de inversión','inv')}${sec('Actividades de financiación','fin')}<tr><td><b>Variación del efectivo</b></td><td class="r"><b>${ars(tot('op')+tot('inv')+tot('fin'))}</b></td></tr></tbody></table><p style="margin-top:10px">${Math.abs(tot('op')+tot('inv')+tot('fin')-cash)<2?badge('✔ Concilia con Caja y Bancos del ESP ('+ars(cash)+')','ok'):badge('No concilia con el ESP','bad')}</p></div>`}
 return`${tabs}${b}<div class="noprint" style="margin-top:10px"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir estado</button></div>`;
}
S.ipc=22.5;const INFPOST={};
function infCalc(cid){const bs=balanceSyS(cid),k=S.ipc/100,m1=sv1(bs,'1.1.04'),m2=sv1(bs,'1.2.01'),cap=-sv1(bs,'3.1.01'),a1=m1*k,a2=m2*k,ac=cap*k,diff=a1+a2-ac;return{m1,m2,cap,a1,a2,ac,diff}}
function contInf(cid){
 const c=infCalc(cid),done=INFPOST[cid];
 return`<div class="card"><h3>Ajuste por inflación contable (simplificado)</h3><div class="fr"><div><label>Inflación acumulada del período (%)</label><input type="number" step="0.1" value="${S.ipc}" data-cchg="ipc"></div></div>
 <div class="tw" style="margin-top:12px"><table><thead><tr><th>Rubro no monetario</th><th class="r">Saldo histórico</th><th class="r">Ajuste</th><th class="r">Saldo ajustado</th></tr></thead><tbody><tr><td>Mercaderías</td><td class="r">${ars(c.m1)}</td><td class="r">${ars(c.a1)}</td><td class="r">${ars(c.m1+c.a1)}</td></tr><tr><td>Bienes de uso</td><td class="r">${ars(c.m2)}</td><td class="r">${ars(c.a2)}</td><td class="r">${ars(c.m2+c.a2)}</td></tr><tr><td>Capital social</td><td class="r">${ars(c.cap)}</td><td class="r">${ars(c.ac)}</td><td class="r">${ars(c.cap+c.ac)}</td></tr></tbody></table></div>
 <div class="rec" style="margin-top:12px"><b>Asiento propuesto</b><div class="stat"><span>Debe Mercaderías / Bienes de uso</span><b>${ars(c.a1+c.a2)}</b></div><div class="stat"><span>Haber Ajuste del capital</span><b>${ars(c.ac)}</b></div><div class="stat"><span>${c.diff>=0?'Haber':'Debe'} RECPAM (resultado por exposición a la inflación)</span><b>${ars(Math.abs(c.diff))}</b></div></div>
 <p style="margin-top:12px">${done?badge('Asiento de ajuste ya contabilizado','ok'):`<button class="btn gold pri" data-cact="infpost">Contabilizar ajuste</button>`}</p><p class="disc">Método simplificado con un índice único editable. La versión real aplica el índice mensual oficial por fecha de origen de cada partida.</p></div>`;
}
const BANK={};
const BKRULES=[[/IMP(UESTO)?\.?\s*(DB|CR)|LEY 25413|COMISION|MANTENIMIENTO/i,'5.2.06'],[/ALQUILER/i,'5.2.03'],[/SUELDO|HABERES/i,'2.1.02'],[/PROVEEDOR|PAGO A /i,'2.1.01'],[/AFIP|ARCA|F\.?931|IVA/i,'2.1.05'],[/LUZ|AGUA|INTERNET|TELEFON|ENERGIA/i,'5.2.04'],[/MERCADO PAGO|TIENDANUBE|MERCADO LIBRE/i,'1.1.06'],[/TRANSFERENCIA RECIBIDA|DEPOSITO|COBRO|CLIENTE/i,'1.1.03'],[/INTERES/i,'4.2.01']];
const bkClass=d=>{const r=BKRULES.find(x=>x[0].test(d));return r?r[1]:''};
function bkSample(){return[['TRANSFERENCIA RECIBIDA CLIENTE SRL',0,350000],['PAGO PROVEEDOR DISTRIBUIDORA SUR',210000,0],['IMPUESTO DB/CR LEY 25413',8400,0],['COMISION MANTENIMIENTO CUENTA',12500,0],['DEBITO ALQUILER LOCAL',420000,0],['CREDITO MERCADO PAGO LIQUIDACION',180000,0],['PAGO SUELDOS HABERES',650000,0],['DEPOSITO EFECTIVO',90000,0],['DEBITO AFIP F931',152000,0],['MOVIMIENTO SIN IDENTIFICAR 4421',33000,0]].map((r,i)=>({id:i+1,f:iso(addD(TODAY,-(18-i*2))),d:r[0],deb:r[1],cre:r[0]==='TRANSFERENCIA RECIBIDA CLIENTE SRL'||r[0]==='CREDITO MERCADO PAGO LIQUIDACION'||r[0]==='DEPOSITO EFECTIVO'?r[2]:0,_c:r[2]})).map(x=>{if(x.cre===0&&/TRANSFERENCIA RECIBIDA|CREDITO MERCADO|DEPOSITO/.test(x.d))x.cre=x._c;delete x._c;return x})}
function bkLoad(cid,rows){const b=BANK[cid]||(BANK[cid]={rows:[],nid:1});rows.forEach(r=>b.rows.push({id:b.nid++,f:r.f,d:r.d,deb:r.deb||0,cre:r.cre||0,cta:bkClass(r.d),est:'Pendiente'}))}
function contBanco(cid){
 const b=BANK[cid]||{rows:[]},pend=b.rows.filter(x=>x.est==='Pendiente'),clas=pend.filter(x=>x.cta).length;
 return`<div class="card"><h3>Resúmenes bancarios · clasificación automática</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn gold pri" data-cact="bksample">Cargar resumen de ejemplo</button><label class="btn" style="margin:0;cursor:pointer">📄 Importar CSV<input type="file" accept=".csv,.txt" hidden data-cchg="bkcsv"></label><button class="btn" data-cact="bkplant">Plantilla CSV</button>${clas?`<button class="btn ok" data-cact="bkpost">Contabilizar ${clas} clasificados</button>`:''}</div>
 <div class="tw"><table><thead><tr><th>Fecha</th><th>Descripción</th><th class="r">Débito</th><th class="r">Crédito</th><th>Cuenta contable</th><th>Estado</th></tr></thead><tbody>${b.rows.map(x=>`<tr><td>${fd(x.f)}</td><td>${esc(x.d)}</td><td class="r">${x.deb?ars(x.deb):''}</td><td class="r">${x.cre?ars(x.cre):''}</td><td>${x.est==='Pendiente'?`<select data-cchg="bkcta" data-id="${x.id}" style="min-width:230px"><option value="">— Sin clasificar —</option>${PLAN.map(p=>`<option value="${p[0]}" ${x.cta===p[0]?'selected':''}>${p[0]} ${p[1]}</option>`).join('')}</select>`:cta(x.cta)[0]+' '+cta(x.cta)[1]}</td><td>${x.est==='Contabilizado'?badge('Contabilizado','ok'):x.cta?badge('Clasificado','info'):badge('Revisar','warn')}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">Cargá un resumen para clasificar los movimientos</td></tr>'}</tbody></table></div><p class="disc">CSV: fecha;descripción;débito;crédito. La clasificación por reglas se complementa con IA en la versión real; lo que no reconoce queda para revisar.</p></div>`;
}
function contAuto(cid){
 const as=asientos(cid),cnt=o=>as.filter(a=>a.org===o).length;
 const rules=[['Facturas de compra (IA)','IA','Debe gasto o mercadería + IVA crédito fiscal / Haber Proveedores'],['Ventas de e-commerce','E-commerce','Debe Plataformas de cobro y comisión / Haber Ventas e IVA débito fiscal'],['Resúmenes bancarios','Banco','Debe/Haber Banco contra la cuenta clasificada'],['Liquidación de sueldos','Sueldos','Debe Sueldos y cargas / Haber Sueldos a pagar y cargas sociales'],['Ajuste por inflación','Ajuste','Debe bienes no monetarios / Haber Ajuste de capital y RECPAM']];
 return`<div class="card"><h3>Reglas de asientos automáticos</h3><div class="tw"><table><thead><tr><th>Origen</th><th>Asiento que genera</th><th class="r">Generados</th></tr></thead><tbody>${rules.map(r=>`<tr><td><b>${r[0]}</b></td><td style="white-space:normal">${r[2]}</td><td class="r">${badge(cnt(r[1])+'',cnt(r[1])?'ok':'info')}</td></tr>`).join('')}</tbody></table></div>
 <div style="margin-top:12px"><button class="btn gold pri" data-cact="sueasiento">Generar asiento de sueldos del mes</button></div><p class="disc">El asiento de sueldos se arma con la liquidación de ${esc(cl(cid).n)} y respeta la partida doble.</p></div>`;
}

/* ============ Sueldos: convenios, Libro de Sueldos Digital, legajos ============ */
const CONVS=[['130/75','Empleados de Comercio',1,8.33,2],['76/75','Construcción (UOCRA)',1,0,2],['389/04','Hoteleros y gastronómicos',1,8.33,2.5],['122/75','Sanidad',1,8.33,2],['40/89','Transporte de cargas (camioneros)',1,8.33,2.5],['18/75','Bancarios',1,8.33,2],['27/88','Mecánicos (SMATA)',1,8.33,2],['260/75','Metalúrgicos (UOM)',1,8.33,2.5],['108/75','Gráficos',1,8.33,2],['Admin','Servicios profesionales y administrativos',1,8.33,0]];
const CONVSEL={};
function sueTabs(){return subTabs('sue',[['liq','Liquidación'],['conv','Convenios colectivos'],['lsd','Libro de Sueldos Digital'],['leg','Legajos']])}
V.sue=()=>{
 const t=S.tab.sue;
 if(t==='liq'){const h=V.sueLiq(),i=h.indexOf('<div class="grid g4"');return h.slice(0,i)+sueTabs()+h.slice(i)}
 const emp=CL.filter(c=>c.emp>0),cid=(S.ctx||(emp.find(c=>c.id===S.cidSue)?S.cidSue:emp[0].id)),es=empleados(cid);
 const head=`<div class="ph"><div><h1>Sueldos y RRHH</h1><p>Convenios con fórmulas precargadas, Libro de Sueldos Digital, F.931 e importación de legajos.</p></div><div style="min-width:260px"><label>Empresa</label><select data-cchg="suecid">${clOpts(cid,c=>c.emp>0)}</select></div></div>`;
 let b='';
 if(t==='conv'){const sel=CONVSEL[cid];b=`<div class="card"><h3>Convenios colectivos precargados</h3><p class="mut">Cada convenio carga antigüedad, presentismo y aporte sindical. Parámetros de ejemplo: se actualizan con cada paritaria. En la versión completa hay más de 45 convenios.</p><div class="tw"><table><thead><tr><th>CCT</th><th>Actividad</th><th class="r">Antig. %/año</th><th class="r">Presentismo %</th><th class="r">Sindicato %</th><th></th></tr></thead><tbody>${CONVS.map(c=>`<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td class="r">${c[2]}</td><td class="r">${c[3]}</td><td class="r">${c[4]}</td><td>${sel===c[0]?badge('Aplicado','ok'):`<button class="btn sm" data-cact="convapply" data-id="${c[0]}">Aplicar a ${esc(cl(cid).n)}</button>`}</td></tr>`).join('')}</tbody></table></div></div>`}
 if(t==='lsd'){const f=lsdLines(cid);b=`<div class="card"><h3>Libro de Sueldos Digital · ${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()}</h3><div class="grid g3" style="margin-bottom:12px">${kpi('Empleados',es.length)}${kpi('Registros generados',f.length)}${kpi('F.931 a ingresar',ars(f931Total(cid)))}</div><div class="pre">${esc(f.slice(0,6).join('\n')||'(sin empleados)')}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-cact="lsdget">⬇ Descargar archivo</button><button class="btn gold pri" data-cact="lsdpres">Presentar LSD y F.931 (simulado)</button></div><p class="disc">Estructura simplificada de demostración. En la versión real el archivo respeta el diseño oficial del LSD.</p></div>`}
 if(t==='leg')b=`<div class="card"><h3>Legajos (${es.length})</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><label class="btn gold pri" style="margin:0;cursor:pointer">📄 Importar legajos CSV<input type="file" accept=".csv,.txt" hidden data-cchg="legcsv"></label><button class="btn" data-cact="legplant">Plantilla CSV</button></div><div class="tw"><table><thead><tr><th>Empleado</th><th>CUIL</th><th>Cargo</th><th class="r">Básico</th><th class="r">Antigüedad</th></tr></thead><tbody>${es.map(e=>`<tr><td><b>${esc(e.n)}</b></td><td>${e.cuil}</td><td>${esc(e.cargo)}</td><td class="r">${ars(e.bas)}</td><td class="r">${e.ant} años</td></tr>`).join('')}</tbody></table></div><p class="disc">CSV: nombre;cuil;cargo;básico;antigüedad. Valida el dígito verificador del CUIL y rechaza las filas con errores.</p></div>`;
 return head+sueTabs()+b;
};
function f931Total(cid){const es=empleados(cid);const br=sum(es.map(e=>{const ant=e.bas*e.ant*LQ.antp/100;return e.bas+ant+(e.bas+ant)*LQ.pres/100}));return br*(LQ.jub+LQ.pami+LQ.os+LQ.sind+LQ.patr)/100}
function lsdLines(cid){const ym=TODAYISO.slice(0,7).replace('-','');return empleados(cid).flatMap(e=>{const ant=e.bas*e.ant*LQ.antp/100,pres=(e.bas+ant)*LQ.pres/100;return[[ym,e.cuil,'SUELDO BASICO',Math.round(e.bas*100)],[ym,e.cuil,'ANTIGUEDAD',Math.round(ant*100)],[ym,e.cuil,'PRESENTISMO',Math.round(pres*100)]].map(r=>r.join(';'))})}
function importLegajos(text,cid){
 const rows=parseCSV(text),res={n:0,err:[]};if(rows.length<2){res.err.push('El archivo no tiene filas de datos');return res}
 const es=empleados(cid);
 rows.slice(1).forEach((r,i)=>{const [n,cuil,cargo,bas,ant]=r,b=toNum(bas);
  if(!n||!cuitOk(cuil)){res.err.push('Fila '+(i+2)+': '+(!n?'falta el nombre':'CUIL inválido ('+cuil+')'));return}
  if(!(b>0)){res.err.push('Fila '+(i+2)+': sueldo básico inválido');return}
  if(es.some(e=>e.cuil===cuil)){res.err.push('Fila '+(i+2)+': el CUIL ya existe');return}
  es.push({n,cuil,cargo:cargo||'Sin cargo',bas:b,ant:Math.max(0,Math.floor(toNum(ant)))});res.n++});
 cl(cid).emp=Math.max(cl(cid).emp,es.length);return res;
}

/* ============ Gestión del estudio: avance mensual ============ */
V.avance=()=>{
 const ym=TODAYISO.slice(0,7),f=S.avResp,list=CL.filter(c=>f===''||c.resp===+f);
 const find=(c,pref)=>VEN.find(x=>x.cid===c.id&&x.fecha.slice(0,7)===ym&&x.tipo.startsWith(pref));
 const cellV=v=>v?`<span ${v.estado==='Presentado'?'':`data-cact="avtoggle" data-id="${v.id}" style="cursor:pointer" title="Marcar presentado"`}>${badge(v.estado,stBadge(v.estado))}</span>`:'<span class="mut">—</span>';
 let T=0,D=0;
 const rows=list.map(c=>{
  const vs=[find(c,'IVA'),find(c,'IIBB'),find(c,'F.931'),find(c,'Cuota')||find(c,'Aportes')],ap=vs.filter(Boolean);
  const hon=FACT.find(x=>x.cid===c.id&&x.em.slice(0,7)===ym),docp=DOCS.filter(d=>d.cid===c.id&&d.estado==='Pendiente').length;
  let t=ap.length+1+1,d=ap.filter(x=>x.estado==='Presentado').length+(hon&&hon.est==='Cobrada'?1:0)+(docp?0:1);T+=t;D+=d;
  const pc=Math.round(d/t*100);
  return`<tr><td><b>${esc(c.n)}</b><br><small class="mut">CUIT terminado en ${c.cuit.slice(-1)} · ${esc(STAFF[c.resp].n)}</small></td><td>${cellV(vs[0])}</td><td>${cellV(vs[1])}</td><td>${cellV(vs[2])}</td><td>${cellV(vs[3])}</td><td>${docp?badge(docp+' faltan','warn'):badge('Completa','ok')}</td><td>${hon?badge(hon.est==='Cobrada'?'Cobrado':'Pendiente',hon.est==='Cobrada'?'ok':'warn'):'—'}</td><td style="min-width:120px"><div class="bar"><i style="width:${pc}%;background:var(--ok)"></i></div><small class="mut">${pc}%</small></td></tr>`}).join('');
 const mv=VEN.filter(x=>x.fecha.slice(0,7)===ym),pres=mv.filter(x=>x.estado==='Presentado').length,vencd=mv.filter(x=>x.estado==='Vencido').length;
 return`<div class="ph"><div><h1>Avance mensual del estudio</h1><p>Cómo viene el mes de cada cliente: impuestos liquidados, documentación, cobranza y vencimientos precargados por terminación de CUIT.</p></div><div style="min-width:240px"><label>Responsable</label><select data-cchg="avresp"><option value="">Todo el equipo</option>${STAFF.map((x,i)=>`<option value="${i}" ${f!==''&&+f===i?'selected':''}>${x.n}</option>`).join('')}</select></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Avance del mes',T?Math.round(D/T*100)+'%':'—',D+' de '+T+' tareas')}${kpi('Impuestos presentados',pres+' / '+mv.length,'del mes en curso','up')}${kpi('Vencidos',vencd,vencd?'requieren acción':'todo al día',vencd?'dn':'up')}${kpi('Clientes',list.length,MESES[TODAY.getMonth()]+' '+TODAY.getFullYear())}</div>
 <div class="card"><div class="tw"><table><thead><tr><th>Cliente</th><th>IVA</th><th>IIBB</th><th>F.931</th><th>Monotributo / aportes</th><th>Documentación</th><th>Honorarios</th><th>Avance</th></tr></thead><tbody>${rows}</tbody></table></div><p class="disc">Tocá un estado pendiente para marcarlo como presentado.</p></div>`;
};

/* ============ Datos de ARCA: DFE, SCT, CCMA ============ */
const DFE=[];(function(){const tit=['Aviso: presentación de DDJJ próxima a vencer','Requerimiento de información','Intimación por falta de presentación','Comunicación: actualización de datos del domicilio fiscal'];CL.forEach(c=>{const r=rng(c.id*401),n=Math.floor(r()*3);for(let i=0;i<n;i++)DFE.push({id:DFE.length+1,cid:c.id,t:tit[Math.floor(r()*tit.length)],f:iso(addD(TODAY,-Math.floor(r()*12))),plazo:5+Math.floor(r()*10),leida:r()<.35})})})();
function sctData(cid){const c=cl(cid),r=rng(cid*77+5),out=[],add=(imp,conc)=>out.push({imp,conc,per:MESES[(TODAY.getMonth()+11)%12].slice(0,3)+'/'+TODAY.getFullYear(),saldo:Math.round((r()-.3)*400000/100)*100,ven:iso(addD(TODAY,Math.floor(r()*20)-6))});
 if(c.tipo==='Monotributo')add('Monotributo','Cuota mensual');else{add('IVA','DDJJ mensual');if(c.tipo==='Persona humana'){add('Ganancias','Anticipo');add('Autónomos','Aporte mensual')}else{add('Ganancias','Anticipo sociedades')}if(c.emp)add('Seguridad social','F.931')}
 return out}
const CCMA_CUOTA={A:49527.18,B:56379.08,C:66020.12,D:84612.93,E:119811.45,F:150784.21,G:230312.94,H:522706.68,I:963747.86,J:1167299.76,K:1614446.04};
const CCMA_CUOTA_B={A:49527.18,B:56379.08,C:64530.58,D:82564.81,E:108267.51,F:129930.65,G:158815.05,H:317895.01,I:474992.78,J:580793.69,K:702103.24};
const cuotaMono=(c,cat)=>((c&&c.bienes)?CCMA_CUOTA_B:CCMA_CUOTA)[cat||(c&&c.cat)]||0;
function ccmaData(cid){const c=cl(cid),r=rng(cid*91),imp=c.tipo==='Monotributo'?(cuotaMono(c)||50000):62000;return Array.from({length:6},(_,i)=>{const k=5-i,m=new Date(TODAY.getFullYear(),TODAY.getMonth()-k,1),paga=k>1?r()>.12:r()>.55;return{per:MESES[m.getMonth()]+' '+m.getFullYear(),imp,paga,meses:paga?0:k+1}})}
V.arca=()=>{
 const t=S.tab.arca,tabs=subTabs('arca',[['dfe','Domicilio Fiscal Electrónico'],['sct','Cuentas Tributarias'],['ccma','CCMA']]);
 const cards=`<div class="grid g4" style="margin-bottom:14px">${[['📥','Mis Comprobantes','Importar y exportar','ventas'],['📗','Libro IVA Digital','Generar archivos','lid'],['✉️','Domicilio Fiscal Electrónico','Notificaciones',''],['🏦','Cuentas Tributarias y CCMA','Saldos y deuda','']].map(x=>`<div class="card" style="${x[3]?'cursor:pointer':''}" ${x[3]?`data-cact="arcago" data-v="${x[3]}"`:''}><div style="font-size:24px">${x[0]}</div><b>${x[1]}</b><br><small class="mut">${x[2]}</small></div>`).join('')}</div>`;
 let b='';
 if(t==='dfe'){const sin=DFE.filter(x=>!x.leida).length,urg=DFE.filter(x=>!x.leida&&(pd(x.f)-TODAY)/864e5+x.plazo<=5).length;
  b=`<div class="grid g3" style="margin-bottom:14px">${kpi('Comunicaciones',DFE.length)}${kpi('Sin leer',sin,'',sin?'dn':'up')}${kpi('Plazo por vencer (≤5 días)',urg,'',urg?'dn':'up')}</div><div class="card"><div class="tw"><table><thead><tr><th>Cliente</th><th>Comunicación</th><th>Recibida</th><th>Vence plazo</th><th>Estado</th><th></th></tr></thead><tbody>${DFE.map(x=>{const lim=addD(pd(x.f),x.plazo),dias=Math.round((lim-TODAY)/864e5);return`<tr><td>${esc(cl(x.cid).n)}</td><td style="white-space:normal;min-width:220px">${x.t}</td><td>${fd(x.f)}</td><td>${fd(iso(lim))}<br>${badge(dias+' días',dias<=3?'bad':dias<=7?'warn':'info')}</td><td>${badge(x.leida?'Leída':'Sin leer',x.leida?'ok':'warn')}</td><td>${x.leida?'':`<button class="btn sm ok" data-cact="dferead" data-id="${x.id}">Marcar leída</button> `}<a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(cl(x.cid).tel,'Hola, recibimos en su Domicilio Fiscal Electrónico: '+x.t+'. Vence el '+fd(iso(lim))+'. Lo estamos gestionando. Estudio contable VB.')}">Avisar</a></td></tr>`}).join('')||'<tr><td colspan="6" class="mut">Sin comunicaciones</td></tr>'}</tbody></table></div><p class="disc">Demo con comunicaciones de ejemplo. La versión real consulta el Domicilio Fiscal Electrónico con la clave fiscal de cada cliente.</p></div>`}
 if(t==='sct'){const cid=S.cidArca||CL[0].id,d=sctData(cid),deuda=sum(d.filter(x=>x.saldo>0).map(x=>x.saldo)),fav=-sum(d.filter(x=>x.saldo<0).map(x=>x.saldo));
  b=`<div class="card"><div class="fr" style="margin-bottom:12px"><div><label>Cliente</label><select data-cchg="arcacid">${clOpts(cid)}</select></div></div><div class="grid g3" style="margin-bottom:12px">${kpi('Deuda total',ars(deuda),'',deuda?'dn':'up')}${kpi('Saldos a favor',ars(fav),'','up')}${kpi('Posición neta',ars(deuda-fav))}</div><div class="tw"><table><thead><tr><th>Impuesto</th><th>Concepto</th><th>Período</th><th>Vencimiento</th><th class="r">Saldo</th><th>Estado</th></tr></thead><tbody>${d.map(x=>`<tr><td><b>${x.imp}</b></td><td>${x.conc}</td><td>${x.per}</td><td>${fd(x.ven)}</td><td class="r ${x.saldo>0?'dn':'up'}">${ars(x.saldo)}</td><td>${x.saldo<=0?badge('A favor','ok'):pd(x.ven)<TODAY?badge('Vencido','bad'):badge('A vencer','warn')}</td></tr>`).join('')}</tbody></table></div><p class="disc">Saldos de ejemplo. En la versión real se lee el Sistema de Cuentas Tributarias de ARCA.</p></div>`}
 if(t==='ccma'){const ms=CL.filter(c=>c.tipo==='Monotributo'||c.tipo==='Persona humana'),cid=(S.ctx||(ms.find(c=>c.id===S.cidArca)?S.cidArca:ms[0].id)),d=ccmaData(cid),deuda=sum(d.filter(x=>!x.paga).map(x=>x.imp*(1+.035*x.meses)));
  b=`<div class="card"><div class="fr" style="margin-bottom:12px"><div><label>Contribuyente</label><select data-cchg="arcacid">${clOpts(cid,c=>c.tipo==='Monotributo'||c.tipo==='Persona humana')}</select></div></div><div class="grid g3" style="margin-bottom:12px">${kpi('Cuotas impagas',d.filter(x=>!x.paga).length,'',d.some(x=>!x.paga)?'dn':'up')}${kpi('Deuda con intereses (est.)',ars(deuda),'',deuda?'dn':'up')}${kpi('Cuota mensual',ars(d[0].imp),cl(cid).cat?'Categoría '+cl(cid).cat:'Autónomos')}</div><div class="tw"><table><thead><tr><th>Período</th><th class="r">Cuota</th><th>Estado</th><th class="r">Interés estimado</th></tr></thead><tbody>${d.map(x=>`<tr><td>${x.per}</td><td class="r">${ars(x.imp)}</td><td>${badge(x.paga?'Pagada':'Impaga',x.paga?'ok':'bad')}</td><td class="r">${x.paga?'—':ars(x.imp*.035*x.meses)}</td></tr>`).join('')}</tbody></table></div><p class="disc">Cuenta Corriente de Monotributistas y Autónomos. Importes e intereses de ejemplo.</p></div>`}
 return`<div class="ph"><div><h1>Datos de ARCA</h1><p>Domicilio Fiscal Electrónico, Mis Comprobantes, Libro IVA Digital, Cuentas Tributarias y CCMA, conectados a cada cliente.</p></div></div>${cards}${tabs}${b}`;
};

/* ============ API para empresas ============ */
const API={key:'',ep:'GET /clientes',p:'11',body:'{\n  "cliente_id": 11,\n  "tipo": "C",\n  "fecha": "'+TODAYISO+'",\n  "contraparte": "Proveedor Demo SA",\n  "numero": "0001-00001234",\n  "neto": 100000,\n  "alicuota": 21\n}',out:''};
const APIEP=['GET /clientes','GET /clientes/{id}','GET /vencimientos','GET /honorarios','GET /iva/{id}','POST /comprobantes'];
function apiRun(ep,p,body){
 try{
  if(ep==='GET /clientes')return{status:200,json:CL.map(c=>({id:c.id,razon_social:c.n,cuit:c.cuit,condicion:c.tipo,honorario:c.hon}))};
  if(ep==='GET /clientes/{id}'){const c=CL.find(x=>x.id===+p);return c?{status:200,json:{id:c.id,razon_social:c.n,cuit:c.cuit,condicion:c.tipo,servicios:c.serv,email:c.mail}}:{status:404,json:{error:'Cliente inexistente'}}}
  if(ep==='GET /vencimientos')return{status:200,json:VEN.filter(v=>v.estado==='Pendiente').slice(0,8).map(v=>({cliente:cl(v.cid).n,obligacion:v.tipo,vence:v.fecha}))};
  if(ep==='GET /honorarios')return{status:200,json:FACT.filter(f=>f.est!=='Cobrada').slice(0,8).map(f=>({cliente:cl(f.cid).n,concepto:f.con,importe:f.imp,vence:f.ve}))};
  if(ep==='GET /iva/{id}'){const c=CL.find(x=>x.id===+p);if(!c)return{status:404,json:{error:'Cliente inexistente'}};const cp=comprobantes(c.id,S.ivaYM),d=sum(cp.v.map(x=>x.neto*x.al/100)),cr=sum(cp.c.map(x=>x.neto*x.al/100));return{status:200,json:{cliente:c.n,periodo:S.ivaYM,debito_fiscal:Math.round(d),credito_fiscal:Math.round(cr),saldo:Math.round(d-cr)}}}
  if(ep==='POST /comprobantes'){const b=JSON.parse(body),c=CL.find(x=>x.id===+b.cliente_id),f=normFecha(b.fecha),t=/^v/i.test(b.tipo)?'V':/^c/i.test(b.tipo)?'C':null;
   if(!c)return{status:404,json:{error:'cliente_id inexistente'}};if(!f||!t||!(+b.neto>0)||!b.numero||!b.contraparte)return{status:422,json:{error:'Campos inválidos: fecha, tipo (V/C), numero, contraparte y neto son obligatorios'}};
   comprobantes(c.id,f.slice(0,7))[t==='V'?'v':'c'].push({tp:t,f:b.numero,cp:b.contraparte,neto:+b.neto,al:b.alicuota==null?21:+b.alicuota,src:'API'});logA('API: comprobante '+b.numero+' cargado en '+c.n);return{status:201,json:{ok:true,cliente:c.n,periodo:f.slice(0,7)}}}
 }catch(e){return{status:400,json:{error:'JSON inválido: '+e.message}}}
 return{status:404,json:{error:'Endpoint inexistente'}};
}
V.api=()=>{
 const key=API.key||'(generá una clave)',base='https://api.sistemavb.demo/v1';
 return`<div class="ph"><div><h1>API para empresas</h1><p>Conectá el sistema con la facturación, el ERP o la tienda del cliente: leé clientes, vencimientos e IVA y cargá comprobantes por API.</p></div></div>
 <div class="grid g2"><div class="card"><h3>Credenciales</h3><label>API key</label><input readonly value="${esc(API.key?API.key.slice(0,12)+'••••••••••••':'')}" placeholder="Sin clave generada"><div style="margin-top:10px;display:flex;gap:8px"><button class="btn gold pri" data-cact="apikey">Generar clave</button></div><div class="pre">curl -H "Authorization: Bearer ${esc(key)}" \\\n  ${base}/clientes</div><p class="disc">Dominio de ejemplo (demo). En producción cada estudio tiene su propia URL y claves por usuario, con registro de actividad.</p></div>
 <div class="card"><h3>Probar un endpoint</h3><div class="fr"><div><label>Endpoint</label><select data-cchg="apiep">${APIEP.map(x=>`<option ${API.ep===x?'selected':''}>${x}</option>`).join('')}</select></div>${/\{id\}/.test(API.ep)?`<div><label>ID de cliente</label><input type="number" value="${API.p}" data-cchg="apip"></div>`:''}</div>${API.ep==='POST /comprobantes'?`<label style="margin-top:8px">Cuerpo JSON</label><textarea rows="8" data-cchg="apibody" style="font-family:monospace">${esc(API.body)}</textarea>`:''}<p><button class="btn gold pri" data-cact="apirun">▶ Ejecutar</button></p><div class="pre" id="apiout">${esc(API.out||'// la respuesta aparece acá')}</div></div></div>`;
};

/* ============ Usuarios y permisos ============ */
V.usr=()=>`<div class="ph"><div><h1>Usuarios y permisos</h1><p>El administrador ve todo. A la secretaria se le habilitan, módulo por módulo, solo las tareas que necesita.</p></div><button class="btn" data-cact="switchuser">Cambiar de usuario</button></div>
 <div class="grid g2"><div class="card"><h3>Usuarios</h3><div class="tw"><table><thead><tr><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead><tbody>${USERS.map(u=>`<tr><td><b>${esc(u.n)}</b></td><td>${esc(u.mail)}</td><td>${badge(u.r==='admin'?'Administrador':'Secretaria',u.r==='admin'?'gold':'info')}</td></tr>`).join('')}</tbody></table></div>
 <form data-cform="newuser" style="margin-top:12px"><div class="fr"><div><label>Nombre</label><input name="n" required></div><div><label>Email</label><input type="email" name="m" required></div><div><label>Rol</label><select name="r"><option value="sec">Secretaria</option><option value="admin">Administrador</option></select></div><div><button class="btn gold pri">Agregar</button></div></div></form></div>
 <div class="card"><h3>Permisos de la secretaria <button class="btn sm" data-cact="permreset">Restablecer</button></h3><div class="tw" style="max-height:420px"><table><thead><tr><th>Módulo</th><th>Administrador</th><th>Secretaria</th></tr></thead><tbody>${MODS.map(m=>`<tr><td>${m[1]}</td><td>✔</td><td><input type="checkbox" ${PERM.sec[m[0]]?'checked':''} data-cchg="perm" data-m="${m[0]}"></td></tr>`).join('')}<tr><td>Usuarios, configuración y API</td><td>✔</td><td class="mut">Solo administrador</td></tr></tbody></table></div></div></div>
 <div class="card" style="margin-top:14px"><h3>Registro de actividad</h3><div class="tw" style="max-height:300px"><table><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Acción</th></tr></thead><tbody>${LOGA.map(x=>`<tr><td>${new Date(x.ts).toLocaleString('es-AR')}</td><td>${esc(x.u)}</td><td style="white-space:normal">${esc(x.m)}</td></tr>`).join('')||'<tr><td colspan="3" class="mut">Sin actividad</td></tr>'}</tbody></table></div></div>`;

/* ============ Reportes con tu marca ============ */
(function(){const _rep=V.rep;V.rep=()=>{let h=_rep().replace('<h1>Reportes y exportación</h1>','<h1>Reportes con tu marca</h1>');const b=S.brand,card=`<div class="card" style="margin-bottom:14px"><h3>Marca del estudio en tus reportes</h3><form data-cform="brand"><div class="fr"><div><label>Nombre del estudio</label><input name="n" value="${esc(b.n)}" required></div><div><label>Iniciales del logo</label><input name="ini" maxlength="3" value="${esc(b.ini)}" required></div><div><label>Color de marca</label><input type="color" name="color" value="${b.color}" style="height:38px;padding:2px"></div><div><button class="btn gold pri">Aplicar marca</button></div></div></form><p class="disc">El nombre, el logo y el color se usan en el panel, los papeles de trabajo, los estados contables y el sitio público.</p></div>`;return h.replace('<div class="grid g3">',card+'<div class="grid g3">')}})();

/* ============ Acciones de los módulos nuevos ============ */
Object.assign(ACT,{
 loginas(d){S.role=d.r;S.view='dash';$('#ctb-login').classList.remove('on');logA('Inicio de sesión');applyBrand();render();toast('Sesión iniciada como '+(d.r==='admin'?'Administrador':'Secretaria'))},
 switchuser(){logA('Cierre de sesión');S.role=null;closeModal();render()},
 arcaimp(){const cid=cpId(),ym=S.ivaYM,k=cid+'|'+ym;if(ARCAIMP[k])return;const ex=arcaExtras(cid,ym),cp=comprobantes(cid,ym);ex.v.forEach(x=>cp.v.push(Object.assign({},x)));ex.c.forEach(x=>cp.c.push(Object.assign({},x)));ARCAIMP[k]=true;logA('Importación desde ARCA: '+(ex.v.length+ex.c.length)+' comprobantes en '+cl(cid).n);toast((ex.v.length+ex.c.length)+' comprobantes importados de ARCA ✔');render()},
 vtplant(){download('plantilla_comprobantes.csv',csv([['fecha','tipo','numero','contraparte','neto','alicuota'],[TODAYISO,'V','0001-00000123','Cliente Ejemplo SA',150000,21],[TODAYISO,'C','0002-00004567','Proveedor Ejemplo SRL',80000,21]]))},
 vtexp(){const cid=cpId(),cp=comprobantes(cid,S.ivaYM);download('comprobantes_'+S.ivaYM+'.csv',csv([['fecha','tipo','numero','contraparte','neto','alicuota','iva','total','origen'],...cp.v.concat(cp.c).map(x=>[S.ivaYM+'-01',x.tp,x.f,x.cp,x.neto,x.al,Math.round(x.neto*x.al/100),Math.round(x.neto*(1+x.al/100)),x.src||'Sistema'])]))},
 cm03(){toast('DDJJ CM03 generada para '+cl(cpId()).n+' ✔')},
 lidget(d){const cid=cpId(),f=lidFiles(cid,S.ivaYM);download(d.n,(f[d.n]||[]).join('\r\n'),'text/plain')},
 lidpres(){logA('Libro IVA Digital presentado (simulado): '+cl(cpId()).n+' '+S.ivaYM);toast('Libro IVA Digital presentado (simulado) ✔')},
 pcsv(){const t=S.tab.papeles,cid=cpId(),cp=comprobantes(cid,S.ivaYM);let rows=[];
  if(t==='iva')rows=[['Libro','Alícuota','Neto','IVA'],...ivaPorAl(cp.v).map(x=>['Ventas',x.al,Math.round(x.neto),Math.round(x.iva)]),...ivaPorAl(cp.c).map(x=>['Compras',x.al,Math.round(x.neto),Math.round(x.iva)])];
  if(t==='iibb')rows=[['Jurisdicción','Coeficiente','Base','Alícuota','Impuesto'],...iibbCalc(cid).rows.map(x=>[x.j,x.coef.toFixed(4),Math.round(x.baseJ),x.al,Math.round(x.imp)])];
  if(t==='gan')rows=[['Cuenta','Importe'],...balanceSyS(cid).filter(x=>x.t==='RP'||x.t==='RN').map(x=>[x.n,Math.round(x.t==='RP'?-x.s:x.s)])];
  if(t==='cargas')rows=[['Empleado','CUIL','Básico'],...empleados(cid).map(e=>[e.n,e.cuil,e.bas])];
  download('papel_'+t+'_'+S.ivaYM+'.csv',csv(rows))},
 eesub(d){S.eeSub=d.t;render()},
 infpost(){const cid=S.cidCont,c=infCalc(cid);if(INFPOST[cid])return;const l=[];if(c.a1)l.push(['1.1.04',c.a1,0]);if(c.a2)l.push(['1.2.01',c.a2,0]);if(c.ac)l.push(['3.1.03',0,c.ac]);if(Math.abs(c.diff)>.5)l.push(c.diff>=0?['5.3.01',0,c.diff]:['5.3.01',-c.diff,0]);
  const as=asientos(cid);as.push({org:'Ajuste',n:as.length+1,f:TODAYISO,desc:'Ajuste por inflación contable ('+S.ipc+'%)',l});INFPOST[cid]=true;logA('Ajuste por inflación contabilizado en '+cl(cid).n);toast('Asiento de ajuste N° '+as.length+' registrado ✔');render()},
 bksample(){bkLoad(S.cidCont,bkSample());toast('Resumen cargado: movimientos clasificados por reglas');render()},
 bkplant(){download('plantilla_resumen_bancario.csv',csv([['fecha','descripcion','debito','credito'],[TODAYISO,'PAGO PROVEEDOR EJEMPLO',100000,''],[TODAYISO,'TRANSFERENCIA RECIBIDA CLIENTE',0,250000]]))},
 bkpost(){const cid=S.cidCont,b=BANK[cid],l=b.rows.filter(x=>x.est==='Pendiente'&&x.cta);const as=asientos(cid);
  l.forEach(x=>{const m=x.deb||x.cre,lines=x.deb?[[x.cta,m,0],['1.1.02',0,m]]:[['1.1.02',m,0],[x.cta,0,m]];as.push({org:'Banco',n:as.length+1,f:x.f,desc:'Resumen bancario: '+x.d,l:lines});x.est='Contabilizado'});
  logA('Resumen bancario contabilizado: '+l.length+' movimientos en '+cl(cid).n);toast(l.length+' movimientos contabilizados ✔');render()},
 sueasiento(){const cid=S.cidCont,es=empleados(cid);if(!es.length)return toast('La empresa no tiene empleados');
  const br=sum(es.map(e=>{const ant=e.bas*e.ant*LQ.antp/100;return Math.round(e.bas+ant+(e.bas+ant)*LQ.pres/100)})),d=Math.round(br*(LQ.jub+LQ.pami+LQ.os+LQ.sind)/100),pa=Math.round(br*LQ.patr/100),as=asientos(cid);
  as.push({org:'Sueldos',n:as.length+1,f:TODAYISO,desc:'Devengamiento de sueldos y cargas – '+MESES[TODAY.getMonth()],l:[['5.2.01',br,0],['5.2.02',pa,0],['2.1.02',0,br-d],['2.1.03',0,d+pa]]});
  logA('Asiento de sueldos generado en '+cl(cid).n);toast('Asiento de sueldos N° '+as.length+' generado ✔');render()},
 convapply(d){const cid=S.cidSue,c=CONVS.find(x=>x[0]===d.id);LQ.antp=c[2];LQ.pres=c[3];LQ.sind=c[4];CONVSEL[cid]=c[0];logA('Convenio '+c[0]+' aplicado a '+cl(cid).n);toast('Convenio '+c[0]+' aplicado: antigüedad, presentismo y sindicato actualizados ✔');render()},
 lsdget(){const cid=S.cidSue;download('lsd_'+TODAYISO.slice(0,7)+'.txt',lsdLines(cid).join('\r\n'),'text/plain')},
 lsdpres(){logA('LSD y F.931 presentados (simulado): '+cl(S.cidSue).n);toast('Libro de Sueldos Digital y F.931 presentados (simulado) ✔')},
 legplant(){download('plantilla_legajos.csv',csv([['nombre','cuil','cargo','basico','antiguedad'],['Juan Ejemplo',mkCuit('20-30111222-0'),'Vendedor',900000,3],['Ana Demo',mkCuit('27-28999111-0'),'Administrativa',950000,5]]))},
 avtoggle(d){const v=VEN.find(x=>x.id===+d.id);if(v){v.estado='Presentado';logA('Presentado: '+v.tipo+' · '+cl(v.cid).n)}render()},
 dferead(d){const x=DFE.find(y=>y.id===+d.id);if(x){x.leida=true;logA('DFE leída: '+cl(x.cid).n)}render()},
 arcago(d){if(d.v==='lid'){S.tab.imp='lid'}go(d.v==='lid'?'imp':d.v)},
 apikey(){API.key='vb_live_'+Array.from({length:24},()=>'abcdef0123456789'[Math.floor(Math.random()*16)]).join('');logA('API key generada');render()},
 apirun(){const r=apiRun(API.ep,API.p,API.body);API.out='HTTP '+r.status+'\n'+JSON.stringify(r.json,null,2);render()},
 permreset(){MODS.forEach(m=>PERM.sec[m[0]]=SECDEF.includes(m[0]));logA('Permisos de la secretaria restablecidos');render()},
 iasample(){[{name:'FC-A_distribuidora_sur_0001.pdf',size:84211,type:'application/pdf'},{name:'factura_telecom_octubre.jpg',size:231904,type:'image/jpeg'},{name:'alquiler_local_octubre.pdf',size:50234,type:'application/pdf'},{name:'ticket_escaneado_borroso.jpg',size:90111,type:'image/jpeg',low:true},{name:'factura_proveedor_cuit_erroneo.jpg',size:70777,type:'image/jpeg',badcuit:true}].forEach(f=>addIA(f,'Ejemplo'));render()},
 iachan(){[[{name:'whatsapp_foto_factura_1.jpg',size:310020,type:'image/jpeg'},'WhatsApp'],[{name:'mail_factura_energia.pdf',size:120443,type:'application/pdf'},'Email'],[{name:'whatsapp_foto_factura_2.jpg',size:287001,type:'image/jpeg'},'WhatsApp']].forEach(x=>addIA(x[0],x[1]));toast('3 comprobantes recibidos por WhatsApp y email: la IA los está leyendo');render()},
 iaquick(d){const it=IA.items.find(x=>x.id===+d.id);if(!it||it.estado!=='Lista')return;postIA(it);toast('Contabilizada: asiento N° '+it.asiento+' e IVA Compras ✔');render()},
 iaall(){const l=IA.items.filter(x=>x.estado==='Lista');l.forEach(postIA);toast(l.length+' comprobantes contabilizados ✔');render()},
 iaforce(d){const it=IA.items.find(x=>x.id===+d.id),f=$('[data-cform=iaconf]');if(it&&f)iaApply(it,new FormData(f),true)},
 iarev(d){
  const it=IA.items.find(x=>x.id===+d.id);if(!it||it.estado==='Leyendo'||it.estado==='Contabilizada')return;
  const cf=k=>`<small class="${it.conf[k]<90?'dn':'up'}"> · ${it.metodo==='QR ARCA'?'QR':'IA'} ${it.conf[k]}%</small>`,adm=S.role==='admin',bad=iaChecks(it).filter(c=>!c.ok);
  modal('Revisar factura leída',`<div class="grid g2"><div class="card"><h3>Documento</h3>${it.url?`<img src="${it.url}" alt="" style="max-width:100%;max-height:320px;border-radius:8px">`:`<div class="rec" style="min-height:200px;display:grid;place-items:center;text-align:center"><div><div style="font-size:42px">📄</div><b>${esc(it.file)}</b><br><small class="mut">Vista previa disponible para imágenes</small></div></div>`}<h3 style="margin-top:12px">Controles</h3><div class="list">${iaChecks(it).map(c=>`<div><span>${c.ok?'✅':'❌'}</span><div class="g">${c.ok?esc(c.t):'<b class="dn">'+esc(c.m)+'</b>'}</div></div>`).join('')}</div></div>
  <form class="card" data-cform="iaconf"><input type="hidden" name="id" value="${it.id}"><h3>Datos extraídos</h3>
  <div class="fr"><div><label>Tipo</label><select name="tipo">${['Factura A','Factura B','Factura C','Ticket'].map(x=>`<option ${it.tipo===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label>Número${cf('nro')}</label><input name="nro" value="${esc(it.nro)}" required></div></div>
  <div class="fr"><div><label>Fecha${cf('fecha')}</label><input type="date" name="fecha" value="${it.fecha}" required></div><div><label>CUIT proveedor</label><input name="cuit" value="${esc(it.cuit)}"></div></div>
  <div class="fr"><div style="grid-column:1/-1"><label>Proveedor${cf('prov')}</label><input name="prov" value="${esc(it.prov)}" required></div></div>
  <div class="fr"><div><label>Neto gravado${cf('neto')}</label><input type="number" name="neto" min="1" value="${it.neto}" required></div><div><label>Alícuota IVA${cf('iva')}</label><select name="al">${[21,10.5,27,0].map(x=>`<option ${it.al===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label>Total</label><input type="number" name="total" value="${it.total}" required></div></div>
  <div class="fr"><div><label>CUIT receptor</label><input name="rec" value="${esc(it.recCuit)}"></div><div><label>Cuenta contable</label><select name="cuenta">${iaCuentas().map(c=>`<option value="${c[0]}" ${it.cuenta===c[0]?'selected':''}>${c[0]} ${c[1]}</option>`).join('')}</select></div></div>
  <p style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold pri">${adm?'Confirmar y contabilizar':'Confirmar'}</button>${adm&&bad.length?`<button type="button" class="btn bad" data-cact="iaforce" data-id="${it.id}">Aprobar igual (administrador)</button>`:''}</p><p class="disc">${adm?'Si algún control falla, solo vos podés aprobarla igual.':'Si algún control falla, queda enviada al administrador para aprobar.'}</p></form></div>`);
 }
});
Object.assign(CHG,{
 vtcsv(v,t){const f=t.files[0];if(!f)return;const cid=cpId(),ym=S.ivaYM;readFile(f,tx=>{const r=importCbtes(tx,cid,ym);logA('Importación CSV de comprobantes: '+r.n+' cargados, '+r.err.length+' rechazados');if(r.err.length)modal('Importación de comprobantes',`<p>${badge(r.n+' importados','ok')} ${badge(r.err.length+' rechazados','bad')}</p><div class="list">${r.err.slice(0,15).map(e=>`<div><span>❌</span><div class="g">${esc(e)}</div></div>`).join('')}</div>`);else toast(r.n+' comprobantes importados ✔');render()});try{t.value=''}catch(e){}},
 iibbf(v,t){const row=iibbData(cpId()).rows.find(x=>x.j===t.dataset.j);if(row){row[t.dataset.k]=+v||0;render()}},
 munif(v,t){S.muni[t.dataset.k]=t.dataset.k==='mun'?v:(+v||0);render()},
 pgaj(v){S.pgAj=+v||0;render()},
 ipc(v){S.ipc=+v||0;render()},
 bkcsv(v,t){const f=t.files[0];if(!f)return;const cid=S.cidCont;readFile(f,tx=>{const rows=parseCSV(tx),data=rows.filter((r,i)=>!(i===0&&/fecha/i.test(r[0]))),out=[],err=[];data.forEach((r,i)=>{const fe=normFecha(r[0]),deb=toNum(r[2]),cre=toNum(r[3]);if(!fe||!r[1]||(!deb&&!cre)){err.push('Fila '+(i+1)+': datos inválidos');return}out.push({f:fe,d:r[1],deb,cre})});bkLoad(cid,out);toast(out.length+' movimientos cargados'+(err.length?' · '+err.length+' filas rechazadas':'')+' ✔');render()});try{t.value=''}catch(e){}},
 bkcta(v,t){const r=(BANK[S.cidCont]||{rows:[]}).rows.find(x=>x.id===+t.dataset.id);if(r){r.cta=v;render()}},
 legcsv(v,t){const f=t.files[0];if(!f)return;const cid=S.cidSue;readFile(f,tx=>{const r=importLegajos(tx,cid);logA('Importación de legajos en '+cl(cid).n+': '+r.n+' cargados, '+r.err.length+' rechazados');if(r.err.length)modal('Importación de legajos',`<p>${badge(r.n+' importados','ok')} ${badge(r.err.length+' rechazados','bad')}</p><div class="list">${r.err.slice(0,15).map(e=>`<div><span>❌</span><div class="g">${esc(e)}</div></div>`).join('')}</div>`);else toast(r.n+' legajos importados ✔');render()});try{t.value=''}catch(e){}},
 avresp(v){S.avResp=v;render()},
 arcacid(v){S.cidArca=+v;render()},
 apiep(v){API.ep=v;API.out='';render()},apip(v){API.p=v},apibody(v){API.body=v},
 perm(v,t){PERM.sec[t.dataset.m]=t.checked;logA('Permiso '+(t.checked?'otorgado':'quitado')+' a la secretaria: '+(MODS.find(m=>m[0]===t.dataset.m)||[0,''])[1]);toast(t.checked?'Permiso otorgado':'Permiso quitado')},
 iaauto(v,t){if(S.role!=='admin')return;IA.auto=t.checked;logA('Contabilización automática de comprobantes '+(t.checked?'activada':'desactivada'));toast(t.checked?'Se contabilizan solas las que pasan todos los controles':'Todas quedan para confirmar')},
 iaup(v,t){const fs=Array.from(t.files||[]);fs.forEach(f=>addIA(f,'Subida'));try{t.value=''}catch(e){}if(fs.length){toast(fs.length+' archivo(s) enviados a la IA');render()}},
 iaphoto(v,t){const fs=Array.from(t.files||[]);fs.forEach(f=>addIA(f,'Foto'));try{t.value=''}catch(e){}if(fs.length){toast('Foto enviada a la IA');render()}}
});
Object.assign(FRM,{
 iaconf(f){const it=IA.items.find(x=>x.id===+f.get('id'));if(it)iaApply(it,f,false)},
 newuser(f){USERS.push({n:f.get('n'),mail:f.get('m'),r:f.get('r'),ini:f.get('n').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()});logA('Usuario creado: '+f.get('n'));toast('Usuario agregado ✔');render()},
 brand(f){S.brand={n:f.get('n'),ini:(f.get('ini')||'VB').toUpperCase().slice(0,3),color:f.get('color')||'#4C8DF6'};applyBrand();logA('Marca del estudio actualizada');toast('Marca aplicada ✔');render()}
});


/* ============ Lectura de archivos: CSV, Excel (.xlsx) y PDF con IA ============ */
const colNum=r=>{let n=0;for(const ch of String(r).replace(/[^A-Z]/g,''))n=n*26+(ch.charCodeAt(0)-64);return n-1};
const unXml=t=>String(t).replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
const serialDate=n=>{const d=new Date(Date.UTC(1899,11,30)+Math.round(n)*864e5);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')};
function zipEntries(buf){
 const dv=new DataView(buf),u8=new Uint8Array(buf);let eo=-1;
 for(let i=u8.length-22;i>=0&&i>u8.length-66000;i--){if(dv.getUint32(i,true)===0x06054b50){eo=i;break}}
 if(eo<0)throw new Error('El archivo no es un .xlsx válido');
 const n=dv.getUint16(eo+10,true);let off=dv.getUint32(eo+16,true);const out={};
 for(let k=0;k<n;k++){
  if(dv.getUint32(off,true)!==0x02014b50)throw new Error('El archivo .xlsx está dañado');
  const method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true),nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true),lho=dv.getUint32(off+42,true);
  const name=new TextDecoder().decode(u8.subarray(off+46,off+46+nlen));
  const lnlen=dv.getUint16(lho+26,true),lelen=dv.getUint16(lho+28,true),ds=lho+30+lnlen+lelen;
  out[name]={method,data:u8.subarray(ds,ds+csize)};off+=46+nlen+elen+clen;
 }
 return out;
}
async function entryText(e){
 if(!e)throw new Error('El .xlsx no tiene hojas legibles');
 if(e.method===0)return new TextDecoder().decode(e.data);
 if(typeof DecompressionStream==='undefined')throw new Error('Este navegador no puede abrir .xlsx: guardá el archivo como CSV');
 const st=new Blob([e.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 return await new Response(st).text();
}
async function readXlsx(file){
 const buf=await file.arrayBuffer(),z=zipEntries(buf);
 const shKey=Object.keys(z).find(k=>/^xl\/worksheets\/sheet1\.xml$/i.test(k))||Object.keys(z).find(k=>/^xl\/worksheets\/.*\.xml$/i.test(k));
 const xml=await entryText(z[shKey]);
 let shared=[];
 if(z['xl/sharedStrings.xml']){const sx=await entryText(z['xl/sharedStrings.xml']);shared=(sx.match(/<si>[\s\S]*?<\/si>/g)||[]).map(si=>(si.match(/<t[^>]*>([\s\S]*?)<\/t>/g)||[]).map(t=>unXml(t.replace(/<[^>]+>/g,''))).join(''))}
 const rows=[],rx=/<row[^>]*>([\s\S]*?)<\/row>/g;let m;
 while((m=rx.exec(xml))){
  const arr=[],cx=/<c([^>]*?)\/>|<c([^>]*?)>([\s\S]*?)<\/c>/g;let c;
  while((c=cx.exec(m[1]))){
   const at=c[1]||c[2]||'',inner=c[3]||'',ref=(at.match(/r="([A-Z]+)\d+"/)||[])[1]||'',t=(at.match(/t="([^"]+)"/)||[])[1];
   let v='';
   if(t==='inlineStr')v=unXml((inner.match(/<t[^>]*>([\s\S]*?)<\/t>/)||['',''])[1].replace(/<[^>]+>/g,''));
   else{const vm=inner.match(/<v>([\s\S]*?)<\/v>/);v=vm?unXml(vm[1]):'';if(t==='s')v=shared[+v]||''}
   arr[ref?colNum(ref):arr.length]=v;
  }
  for(let i=0;i<arr.length;i++)if(arr[i]==null)arr[i]='';
  if(arr.length)rows.push(arr);
 }
 if(!rows.length)throw new Error('La hoja de Excel está vacía');
 const hd=rows[0].map(x=>String(x).toLowerCase()),fi=hd.findIndex(h=>/fecha/.test(h));
 if(fi>=0)rows.slice(1).forEach(r=>{const v=String(r[fi]||'');if(/^\d{4,5}(\.\d+)?$/.test(v)&&+v>20000&&+v<80000)r[fi]=serialDate(+v)});
 return rows;
}
function pdfSim(kind){
 const r=rng(hash(kind+TODAYISO));
 if(kind==='tarjeta')return[['fecha','descripcion','importe'],
  [iso(addD(TODAY,-22)),'YPF SERVICIOS COMBUSTIBLE',Math.round(85000+r()*40000)],
  [iso(addD(TODAY,-19)),'LIBRERIA INSUMOS OFICINA',Math.round(30000+r()*20000)],
  [iso(addD(TODAY,-15)),'SUSCRIPCION SOFTWARE CONTABLE',48000],
  [iso(addD(TODAY,-12)),'ALMUERZO CLIENTES RESTAURANT',Math.round(40000+r()*25000)],
  [iso(addD(TODAY,-9)),'SEGURO INTEGRAL COMERCIO',96000],
  [iso(addD(TODAY,-7)),'IMPUESTO DE SELLOS TARJETA',12400],
  [iso(addD(TODAY,-6)),'INTERESES FINANCIACION',23800]];
 return[['fecha','descripcion','debito','credito'],
  [iso(addD(TODAY,-11)),'TRANSFERENCIA RECIBIDA 30-71102234-8',0,Math.round(180000+r()*200000)],
  [iso(addD(TODAY,-10)),'IMPUESTO DB/CR LEY 25413',6240,0],
  [iso(addD(TODAY,-8)),'DEBITO AUTOMATICO SERVICIO INTERNET',45900,0],
  [iso(addD(TODAY,-5)),'COMISION MANTENIMIENTO CUENTA',12500,0],
  [iso(addD(TODAY,-3)),'ACREDITACION MERCADO PAGO LIQUIDACION',0,Math.round(120000+r()*120000)]];
}
function fileRows(file,kind,cb){
 const n=(file.name||'').toLowerCase();
 if(/\.pdf$/.test(n)){toast('Leyendo el PDF con IA…');setTimeout(()=>cb({rows:pdfSim(kind),src:'PDF leído con IA (simulado)'}),1100);return}
 if(/\.xlsx$/.test(n)){toast('Leyendo el Excel…');readXlsx(file).then(rows=>cb({rows,src:'Excel'})).catch(e=>cb({err:e.message}));return}
 if(/\.(csv|txt)$/.test(n)){readFile(file,t=>cb({rows:parseCSV(t),src:'CSV'}));return}
 cb({err:'Formato no soportado. Usá PDF, Excel (.xlsx) o CSV.'});
}

/* ============ Conciliación bancaria ============ */
BKRULES.unshift([/COMISION|MANTENIMIENTO|INTERES(ES)? FINANCIA|GASTOS BANCARIOS/i,'5.2.09'],[/SELLOS|IMPUESTO DE SELLOS/i,'5.2.06'],[/SEGURO/i,'5.2.08'],[/COMBUSTIBLE|LIBRERIA|INSUMOS|ALMUERZO|RESTAURANT|SUPERMERCADO/i,'5.2.08'],[/SOFTWARE|SUSCRIPCION|HOSTING/i,'5.2.04']);
const clasif=d=>{const r=BKRULES.find(x=>x[0].test(d));return r?r[1]:''};
const CUENTAS=[{k:'cc',b:'Banco Nación',n:'Cuenta corriente 0290-4412/7',cta:'1.1.02'},{k:'ca',b:'Banco Galicia',n:'Caja de ahorro 4410-9983/1',cta:'1.1.02'}];
const BKMETA={},CARD={},INTERB={};
function sysMovs(cid){const out=[];asientos(cid).forEach(a=>a.l.forEach((l,i)=>{if(l[0]!=='1.1.02')return;out.push({k:a.n+'-'+i,n:a.n,f:a.f,desc:a.desc,imp:l[1]-l[2]})}));return out}
function bankDesc(d){
 const u=String(d).toUpperCase();
 if(/APORTE|CAPITAL/.test(u))return'DEPOSITO APORTE DE SOCIOS';
 if(/COBRANZA|CLIENTE/.test(u))return'DEPOSITO COBRANZA CLIENTES';
 if(/PROVEEDOR/.test(u))return'TRANSFERENCIA A PROVEEDOR';
 if(/ALQUILER/.test(u))return'DEBITO ALQUILER LOCAL';
 if(/SUELDO|HABERES/.test(u))return'PAGO DE HABERES ACREDITACION';
 if(/RESUMEN BANCARIO: /.test(u))return u.replace('RESUMEN BANCARIO: ','');
 return u.slice(0,42);
}
function bkSample(cid){
 const movs=sysMovs(cid),out=[];
 movs.forEach((m,i)=>{if(movs.length>3&&i===2)return;const v=Math.abs(m.imp);out.push({f:m.f,d:bankDesc(m.desc),deb:m.imp<0?v:0,cre:m.imp>0?v:0})});
 pdfSim('banco').slice(1).forEach(r=>out.push({f:r[0],d:r[1],deb:r[2],cre:r[3]}));
 return out.sort((a,b)=>a.f<b.f?-1:1);
}
function bkLoad(cid,rows,src,ctaK){
 const b=BANK[cid]||(BANK[cid]={rows:[],nid:1});let n=0;const err=[];
 rows.forEach((r,i)=>{
  const f=normFecha(r.f!==undefined?r.f:r[0]),d=String(r.d!==undefined?r.d:r[1]||'').trim(),deb=toNum(r.deb!==undefined?r.deb:r[2]),cre=toNum(r.cre!==undefined?r.cre:r[3]);
  if(!f||!d||(!deb&&!cre)){err.push('Fila '+(i+1)+': fecha, descripción o importe inválidos');return}
  if(b.rows.some(x=>x.f===f&&x.d===d&&x.deb===deb&&x.cre===cre)){err.push('Fila '+(i+1)+': movimiento duplicado, se omitió');return}
  b.rows.push({id:b.nid++,f,d,deb,cre,cta:clasif(d),est:'Pendiente',src:src||'Carga',ctaK:ctaK||'cc'});n++;
 });
 b.rows.sort((a,b2)=>a.f<b2.f?-1:1);return{n,err};
}
function concilia(cid){
 const bank=(BANK[cid]||{rows:[]}).rows,sys=sysMovs(cid),used={},pairs=[];
 const tryMatch=(r,tol)=>{const v=r.cre-r.deb;return sys.find(m=>!used[m.k]&&Math.abs(m.imp-v)<1&&Math.abs((pd(m.f)-pd(r.f))/864e5)<=tol)};
 bank.forEach(r=>{let m=tryMatch(r,0);if(!m)m=tryMatch(r,7);if(m){used[m.k]=1;pairs.push({r,m});r.est='Conciliado'}else if(r.est!=='Contabilizado')r.est='Pendiente'});
 const bankOnly=bank.filter(r=>!pairs.some(p=>p.r===r)),sysOnly=sys.filter(m=>!used[m.k]);
 const sE=sum(bank.map(r=>r.cre-r.deb)),sC=sum(sys.map(m=>m.imp));
 return{pairs,bankOnly,sysOnly,sE,sC,bank,sys};
}
V.banco=()=>{
 const socs=CL.filter(c=>c.tipo==='Sociedad'),cid=(S.ctx||(socs.find(c=>c.id===S.cidBanco)?S.cidBanco:socs[0].id)),t=S.tab.banco;
 const tabs=subTabs('banco',[['conc','Conciliación'],['tarj','Tarjetas de crédito'],['conn','Cuentas y conexiones']]);
 let b='';
 if(t==='conc'){
  const k=concilia(cid),clas=k.bankOnly.filter(r=>r.cta&&r.est!=='Contabilizado').length,dif=k.sE-k.sC;
  const up=`<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="btn gold pri" style="margin:0;cursor:pointer">📄 Subir extracto PDF (IA)<input type="file" accept=".pdf" hidden data-cchg="bkfile"></label><label class="btn" style="margin:0;cursor:pointer">📊 Subir Excel o CSV<input type="file" accept=".xlsx,.csv,.txt" hidden data-cchg="bkfile"></label><button class="btn" data-cact="bksample">Extracto de ejemplo</button>${INTERB[cid]?`<button class="btn ok" data-cact="bksync">🔄 Sincronizar Interbanking</button>`:`<button class="btn" data-cact="go" data-v="banco" onclick="S.tab.banco='conn'">🔗 Conectar Interbanking</button>`}<div style="flex:1"></div><button class="btn" data-cact="bkplant">Plantilla</button>${k.bank.length?`<button class="btn bad" data-cact="bkclear">Vaciar extracto</button>`:''}</div><p class="disc">El PDF se lee con IA y el Excel se abre directo en el navegador. Las columnas esperadas son fecha, descripción, débito y crédito.</p></div>`;
  const eq=`<div class="card" style="margin-bottom:14px"><h3>Cuadro de conciliación</h3><div class="stat"><span>Saldo según extracto bancario</span><b>${ars(k.sE)}</b></div><div class="stat"><span>(−) Movimientos del banco todavía no contabilizados (${k.bankOnly.length})</span><b class="dn">${ars(-sum(k.bankOnly.map(r=>r.cre-r.deb)))}</b></div><div class="stat"><span>(+) Partidas del sistema que no figuran en el extracto (${k.sysOnly.length})</span><b>${ars(sum(k.sysOnly.map(m=>m.imp)))}</b></div><div class="stat"><span><b>Saldo según contabilidad</b></span><b>${ars(k.sC)}</b></div><p style="margin:10px 0 0">${Math.abs(k.sE-sum(k.bankOnly.map(r=>r.cre-r.deb))+sum(k.sysOnly.map(m=>m.imp))-k.sC)<1?badge('✔ La conciliación cierra','ok'):badge('No cierra','bad')} ${k.bankOnly.length||k.sysOnly.length?badge(k.bankOnly.length+k.sysOnly.length+' partidas pendientes','warn'):badge('Sin partidas pendientes','ok')}</p></div>`;
  b=up+`<div class="grid g4" style="margin-bottom:14px">${kpi('Saldo según extracto',ars(k.sE),k.bank.length+' movimientos')}${kpi('Saldo según contabilidad',ars(k.sC),k.sys.length+' movimientos')}${kpi('Conciliados automáticamente',k.pairs.length+' / '+k.bank.length,k.bank.length?num(k.pairs.length/k.bank.length*100,0)+'% sin tocar nada':'cargá un extracto','up')}${kpi('Diferencia',ars(dif),dif?'explicada por las partidas pendientes':'conciliado ✔',dif?'dn':'up')}</div>`+eq+
  `<div class="card"><h3>Movimientos del extracto ${clas?`<button class="btn ok sm" data-cact="bkpost">Contabilizar los ${clas} clasificados</button>`:''}</h3><div class="tw"><table><thead><tr><th>Fecha</th><th>Descripción</th><th class="r">Débito</th><th class="r">Crédito</th><th>Estado</th><th>Cuenta contable</th></tr></thead><tbody>${k.bank.map(x=>{const conc=k.pairs.find(p=>p.r===x);return`<tr><td>${fd(x.f)}</td><td style="white-space:normal;min-width:220px">${esc(x.d)}<br><small class="mut">${esc(x.src||'')}</small></td><td class="r">${x.deb?ars(x.deb):''}</td><td class="r">${x.cre?ars(x.cre):''}</td><td>${conc?badge('Conciliado · asiento '+conc.m.n,'ok'):x.cta?badge('Listo para contabilizar','info'):badge('Sin identificar','warn')}</td><td>${conc?'<span class="mut">—</span>':`<select data-cchg="bkcta" data-id="${x.id}" style="min-width:230px"><option value="">— Elegí una cuenta —</option>${PLAN.map(pl=>`<option value="${pl[0]}" ${x.cta===pl[0]?'selected':''}>${pl[0]} ${pl[1]}</option>`).join('')}</select>`}</td></tr>`}).join('')||'<tr><td colspan="6" class="mut">Subí un extracto en PDF, Excel o CSV, o probá con el de ejemplo.</td></tr>'}</tbody></table></div></div>
  ${k.sysOnly.length?`<div class="card" style="margin-top:14px"><h3>Partidas del sistema que no figuran en el extracto</h3><div class="tw"><table><thead><tr><th>Asiento</th><th>Fecha</th><th>Concepto</th><th class="r">Importe</th><th>Situación</th></tr></thead><tbody>${k.sysOnly.map(m=>`<tr><td>N° ${m.n}</td><td>${fd(m.f)}</td><td style="white-space:normal">${esc(m.desc)}</td><td class="r">${ars(m.imp)}</td><td>${badge(m.imp<0?'Cheque o pago no debitado':'Depósito en tránsito','warn')}</td></tr>`).join('')}</tbody></table></div><p class="disc">Son partidas normales de conciliación: quedan pendientes hasta que el banco las registre.</p></div>`:''}`;
 }
 if(t==='tarj'){
  const c=CARD[cid];
  b=`<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn gold pri" style="margin:0;cursor:pointer">📄 Subir resumen PDF (IA)<input type="file" accept=".pdf" hidden data-cchg="cardfile"></label><label class="btn" style="margin:0;cursor:pointer">📊 Subir Excel o CSV<input type="file" accept=".xlsx,.csv,.txt" hidden data-cchg="cardfile"></label><button class="btn" data-cact="cardsample">Resumen de ejemplo</button></div><p class="disc">Columnas esperadas: fecha, descripción e importe.</p></div>`;
  if(!c)b+='<div class="card"><p class="mut">Todavía no cargaste un resumen de tarjeta.</p></div>';
  else{const tot=sum(c.rows.map(x=>x.imp)),sinc=c.rows.filter(x=>!x.cta).length;
   b+=`<div class="grid g4" style="margin-bottom:14px">${kpi('Total del resumen',ars(tot),c.rows.length+' consumos')}${kpi('Cierre',fd(c.cierre))}${kpi('Vencimiento',fd(c.vto),Math.round((pd(c.vto)-TODAY)/864e5)+' días')}${kpi('Sin clasificar',sinc,'',sinc?'dn':'up')}</div>
   <div class="card"><h3>Tarjeta ${esc(c.banco)} ····${c.ult} ${c.est==='Contabilizado'?badge('Resumen contabilizado · asiento '+c.asiento,'ok'):`<button class="btn ok sm" data-cact="cardpost">Contabilizar resumen</button>`}${c.est==='Contabilizado'&&!c.pago?` <button class="btn sm" data-cact="cardpay">Registrar pago de la tarjeta</button>`:''}${c.pago?badge('Pago registrado · asiento '+c.pago,'ok'):''}</h3><div class="tw"><table><thead><tr><th>Fecha</th><th>Consumo</th><th class="r">Importe</th><th>Cuenta contable</th></tr></thead><tbody>${c.rows.map(x=>`<tr><td>${fd(x.f)}</td><td style="white-space:normal;min-width:220px">${esc(x.d)}</td><td class="r">${ars(x.imp)}</td><td>${c.est==='Contabilizado'?cta(x.cta)[0]+' '+cta(x.cta)[1]:`<select data-cchg="cardcta" data-id="${x.id}" style="min-width:230px"><option value="">— Elegí una cuenta —</option>${PLAN.filter(pl=>pl[2]==='RN'||pl[0]==='1.1.04').map(pl=>`<option value="${pl[0]}" ${x.cta===pl[0]?'selected':''}>${pl[0]} ${pl[1]}</option>`).join('')}</select>`}</td></tr>`).join('')}<tr><td></td><td><b>Total</b></td><td class="r"><b>${ars(tot)}</b></td><td></td></tr></tbody></table></div><p class="disc">Al contabilizar se registra cada consumo contra <b>Tarjetas de crédito a pagar</b>; el pago cancela esa deuda desde el banco y queda listo para conciliar.</p></div>`}
 }
 if(t==='conn'){
  const on=INTERB[cid];
  b=`<div class="grid g2"><div class="card"><h3>Interbanking ${on?badge('Conectado','ok'):badge('No conectado','info')}</h3><p class="mut">Trae los movimientos de todas las cuentas del cliente sin entrar al homebanking. ${on?'Sincroniza todos los días a las 8:00.':''}</p>${on?`<div class="stat"><span>Última sincronización</span><b>${esc(on.last)}</b></div><div class="stat"><span>Cuentas</span><b>${CUENTAS.length}</b></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn gold pri" data-cact="bksync">🔄 Sincronizar ahora</button><button class="btn" data-cact="interbdis">Desconectar</button></div>`:`<button class="btn gold pri" data-cact="interb">Conectar Interbanking</button>`}<p class="disc">Demo: la conexión y los movimientos son simulados. En la versión real se usan las credenciales de Interbanking del cliente y los movimientos llegan solos.</p></div>
  <div class="card"><h3>Cuentas bancarias</h3><div class="tw"><table><thead><tr><th>Banco</th><th>Cuenta</th><th>Cuenta contable</th><th>Estado</th></tr></thead><tbody>${CUENTAS.map(x=>`<tr><td><b>${x.b}</b></td><td>${x.n}</td><td>${cta(x.cta)[0]} ${cta(x.cta)[1]}</td><td>${on?badge('Sincroniza sola','ok'):badge('Carga manual','info')}</td></tr>`).join('')}</tbody></table></div></div></div>`;
 }
 return`<div class="ph"><div><h1>Conciliación bancaria</h1><p>Extractos y resúmenes de tarjeta en PDF con IA, Excel o Interbanking. El sistema concilia solo contra la contabilidad: no hace falta abrir el homebanking.</p></div><div style="min-width:260px"><label>Empresa</label><select data-cchg="bkcid">${clOpts(cid,c=>c.tipo==='Sociedad')}</select></div></div>${tabs}${b}`;
};

/* ============ Liquidación de sueldos automática ============ */
const _empleados=empleados;
empleados=function(cid){const es=_empleados(cid);es.forEach(e=>{e.cuil=mkCuit(e.cuil);if(!e.mail){e.mail=e.n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z]+/g,'.')+'@correo.demo';e.tel='549387'+String(1000000+hash(e.cuil)%8999999)}});return es};
const LIQ={};
function calcEmp(e){const ant=e.bas*e.ant*LQ.antp/100,pres=(e.bas+ant)*LQ.pres/100,bruto=e.bas+ant+pres,d=bruto*(LQ.jub+LQ.pami+LQ.os+LQ.sind)/100,pa=bruto*LQ.patr/100;return{ant,pres,bruto,desc:d,neto:bruto-d,patr:pa}}
function sueChecks(cid){
 const es=empleados(cid),cuils=es.map(e=>e.cuil);
 return[
  {t:'Todos los legajos tienen CUIL válido',ok:es.every(e=>cuitOk(e.cuil)),m:'Hay CUIL con dígito verificador incorrecto'},
  {t:'Sin CUIL repetidos',ok:new Set(cuils).size===cuils.length,m:'Hay empleados cargados dos veces'},
  {t:'Todos tienen sueldo básico cargado',ok:es.every(e=>e.bas>0),m:'Falta el básico de algún empleado'},
  {t:'Convenio colectivo aplicado',ok:!!CONVSEL[cid],m:'Elegí el convenio en la pestaña Convenios colectivos'},
  {t:'Alícuotas de aportes y contribuciones cargadas',ok:LQ.jub>0&&LQ.patr>0,m:'Faltan alícuotas'},
  {t:'Todos tienen email y WhatsApp para recibir el recibo',ok:es.every(e=>e.mail&&e.tel),m:'Falta el contacto de algún empleado'},
  {t:'Ningún neto queda en cero o negativo',ok:es.every(e=>calcEmp(e).neto>0),m:'Un neto da cero o negativo: revisá descuentos'}
 ];
}
function liquidar(cid){
 const ym=TODAYISO.slice(0,7),es=empleados(cid),det=es.map(e=>Object.assign({e},calcEmp(e),{env:null}));
 const br=sum(det.map(x=>x.bruto)),de=sum(det.map(x=>x.desc)),pa=sum(det.map(x=>x.patr)),as=asientos(cid);
 const Br=Math.round(br),De=Math.round(de),Pa=Math.round(pa);
 as.push({org:'Sueldos',n:as.length+1,f:TODAYISO,desc:'Devengamiento de sueldos y cargas – '+MESES[TODAY.getMonth()]+' '+TODAY.getFullYear(),l:[['5.2.01',Br,0],['5.2.02',Pa,0],['2.1.02',0,Br-De],['2.1.03',0,De+Pa]]});
 LIQ[cid+'|'+ym]={det,br,de,pa,neto:br-de,f931:de+pa,asiento:as.length,ts:Date.now(),f931pres:false};
 logA('Liquidación de sueldos de '+cl(cid).n+': '+det.length+' empleados, asiento N° '+as.length);
 return LIQ[cid+'|'+ym];
}
const reciboTxt=(cid,x)=>'Recibo de sueldo '+MESES[TODAY.getMonth()]+' '+TODAY.getFullYear()+' – '+cl(cid).n+'. '+x.e.n+', CUIL '+x.e.cuil+'. Bruto '+ars(x.bruto)+', descuentos '+ars(x.desc)+', neto a cobrar '+ars(x.neto)+'.';
function sueProc(cid){
 const ym=TODAYISO.slice(0,7),L=LIQ[cid+'|'+ym],ch=sueChecks(cid),bad=ch.filter(c=>!c.ok),es=empleados(cid);
 const head=`<div class="card" style="margin-bottom:14px"><h3>Controles previos a liquidar</h3><div class="list">${ch.map(c=>`<div><span>${c.ok?'✅':'❌'}</span><div class="g">${c.ok?esc(c.t):'<b class="dn">'+esc(c.m)+'</b>'}</div></div>`).join('')}</div></div>`;
 if(!L)return head+`<div class="card" style="text-align:center;padding:26px"><div style="font-size:38px">💼</div><h3 style="justify-content:center">Liquidar ${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()}</h3><p class="mut">${es.length} empleados de ${esc(cl(cid).n)}. El sistema calcula, arma los recibos, genera el asiento contable y los envía a cada empleado.</p><button class="btn gold pri" style="padding:12px 20px" data-cact="sueliq" ${bad.length?'disabled':''}>⚡ Liquidar el mes</button>${bad.length?`<p class="disc">Resolvé los ${bad.length} control(es) en rojo para poder liquidar.</p>`:''}</div>`;
 const env=L.det.filter(x=>x.env).length;
 return head+`<div class="grid g4" style="margin-bottom:14px">${kpi('Remuneración bruta',ars(L.br),L.det.length+' empleados')}${kpi('Neto a pagar',ars(L.neto),'transferencia a empleados')}${kpi('F.931 a ingresar',ars(L.f931),'aportes + contribuciones')}${kpi('Recibos enviados',env+' / '+L.det.length,env===L.det.length?'todos notificados':'pendientes de envío',env===L.det.length?'up':'dn')}</div>
 <div class="card"><h3>Liquidación de ${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()} ${badge('Asiento N° '+L.asiento+' generado','ok')}</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn gold pri" data-cact="sueenvall">📤 Enviar todos los recibos</button><button class="btn" data-cact="suecsv2">⬇ Descargar liquidación</button>${L.f931pres?badge('F.931 presentado','ok'):`<button class="btn" data-cact="suef931">Presentar F.931 del mes</button>`}<button class="btn bad" data-cact="suereliq">Rehacer liquidación</button></div>
 <div class="tw"><table><thead><tr><th>Empleado</th><th>CUIL</th><th class="r">Bruto</th><th class="r">Descuentos</th><th class="r">Neto</th><th>Recibo</th><th></th></tr></thead><tbody>${L.det.map((x,i)=>`<tr><td><b>${esc(x.e.n)}</b><br><small class="mut">${esc(x.e.mail)}</small></td><td>${x.e.cuil}</td><td class="r">${ars(x.bruto)}</td><td class="r dn">−${ars(x.desc)}</td><td class="r"><b>${ars(x.neto)}</b></td><td>${x.env?badge('Enviado por '+x.env,'ok'):badge('Pendiente','warn')}</td><td><button class="btn sm" data-cact="suerec" data-i="${i}">Ver recibo</button> <a class="btn sm wa" target="_blank" rel="noopener" data-cact="sueenv" data-i="${i}" data-via="WhatsApp" href="${waLink(x.e.tel,reciboTxt(cid,x))}">WhatsApp</a> <a class="btn sm" data-cact="sueenv" data-i="${i}" data-via="email" href="mailto:${esc(x.e.mail)}?subject=${encodeURIComponent('Recibo de sueldo '+MESES[TODAY.getMonth()]+' '+TODAY.getFullYear())}&body=${encodeURIComponent(reciboTxt(cid,x))}">Email</a></td></tr>`).join('')}</tbody></table></div>
 <p class="disc">Demo: el envío se simula y los botones abren WhatsApp o tu correo con el mensaje armado. En la versión real los recibos salen solos en PDF, con firma digital y acuse de recibo.</p></div>`;
}
sueTabs=function(){return subTabs('sue',[['proc','Liquidar el mes'],['liq','Cálculo y recibos'],['conv','Convenios colectivos'],['lsd','Libro de Sueldos Digital'],['leg','Legajos']])};
const _vsue=V.sue;
V.sue=()=>{
 if(S.tab.sue!=='proc')return _vsue();
 const emp=CL.filter(c=>c.emp>0),cid=(S.ctx||(emp.find(c=>c.id===S.cidSue)?S.cidSue:emp[0].id));
 return`<div class="ph"><div><h1>Sueldos y RRHH</h1><p>El sistema calcula, arma los recibos, genera el asiento y los envía a cada empleado. Sin planillas y con controles antes de liquidar.</p></div><div style="min-width:260px"><label>Empresa</label><select data-cchg="suecid">${clOpts(cid,c=>c.emp>0)}</select></div></div>`+sueTabs()+sueProc(cid);
};
S.tab.sue='proc';

/* ============ Ajuste por inflación en un clic ============ */
const IPC=(()=>{const out=[];let v=100;for(let k=25;k>=0;k--){const d=new Date(TODAY.getFullYear(),TODAY.getMonth()-k,1);out.push({ym:iso(d).slice(0,7),idx:Math.round(v*100)/100});v*=1+(2.2+(k%4)*.35)/100}return out})();
const ipcOf=ym=>{const f=IPC.find(x=>x.ym===ym);return f?f.idx:IPC[IPC.length-1].idx};
const ipcCierre=()=>IPC[IPC.length-1].idx;
const AJ={};
function ajusteCalc(cid){
 const bs=balanceSyS(cid),as=asientos(cid),cierre=ipcCierre(),mes=k=>iso(new Date(TODAY.getFullYear(),TODAY.getMonth()-k,1)).slice(0,7);
 const capA=as.find(a=>a.l.some(l=>l[0]==='3.1.01')),capYM=capA?capA.f.slice(0,7):mes(3);
 const part=[
  {n:'Mercaderías',c:'1.1.04',saldo:sv1(bs,'1.1.04'),org:mes(1)},
  {n:'Bienes de uso',c:'1.2.01',saldo:sv1(bs,'1.2.01'),org:mes(10)},
  {n:'Capital social',c:'3.1.01',saldo:-sv1(bs,'3.1.01'),org:capYM}
 ].filter(x=>Math.abs(x.saldo)>0).map(x=>{const io=ipcOf(x.org),coef=cierre/io;return Object.assign(x,{io,coef,ajuste:x.saldo*(coef-1),ajustado:x.saldo*coef})});
 const act=part.filter(x=>x.c!=='3.1.01'),pn=part.filter(x=>x.c==='3.1.01');
 const aAct=sum(act.map(x=>x.ajuste)),aPn=sum(pn.map(x=>x.ajuste)),recpam=aAct-aPn;
 return{part,act,pn,aAct,aPn,recpam,cierre,infl:(cierre/ipcOf(mes(12))-1)*100};
}
function ajustePost(cid){
 const c=ajusteCalc(cid),l=[];
 c.act.forEach(x=>{if(Math.round(x.ajuste))l.push([x.c,Math.round(x.ajuste),0])});
 if(Math.round(c.aPn))l.push(['3.1.03',0,Math.round(c.aPn)]);
 const d=sum(l.map(x=>x[1])),h=sum(l.map(x=>x[2])),dif=d-h;
 if(Math.round(dif))l.push(dif>0?['5.3.01',0,Math.round(dif)]:['5.3.01',Math.round(-dif),0]);
 const as=asientos(cid);as.push({org:'Ajuste',n:as.length+1,f:TODAYISO,desc:'Ajuste por inflación contable al '+fd(TODAYISO)+' (RT 6)',l});
 AJ[cid]=Object.assign(c,{asiento:as.length,ts:Date.now()});INFPOST[cid]=true;
 logA('Ajuste por inflación calculado y contabilizado en '+cl(cid).n+' (asiento N° '+as.length+')');
 return AJ[cid];
}
infCalc=function(cid){return ajusteCalc(cid)};
contInf=function(cid){
 const done=AJ[cid],c=done||ajusteCalc(cid);
 const idxTab=`<div class="card" style="margin-top:14px"><h3>Índices de precios precargados ${badge('Actualizados al '+MESES[TODAY.getMonth()]+' '+TODAY.getFullYear(),'ok')}</h3><div class="tw"><table><thead><tr>${IPC.slice(-13).map(x=>`<th class="r">${x.ym}</th>`).join('')}</tr></thead><tbody><tr>${IPC.slice(-13).map(x=>`<td class="r">${num(x.idx,2)}</td>`).join('')}</tr></tbody></table></div><p class="disc">No hay que cargar nada: los índices vienen con el sistema. Son valores de ejemplo; en la versión real se actualizan solos con el índice oficial publicado por el INDEC.</p></div>`;
 if(!done)return`<div class="card" style="text-align:center;padding:26px"><div style="font-size:38px">📈</div><h3 style="justify-content:center">Ajuste por inflación de ${esc(cl(cid).n)}</h3><p class="mut">Inflación del período según los índices cargados: <b>${num(c.infl,1)}%</b>. El sistema anticua cada partida, calcula el RECPAM, arma el asiento y genera los papeles de trabajo.</p><button class="btn gold pri" style="padding:12px 20px" data-cact="ajusteir">⚡ Calcular ajuste y generar papeles</button></div>`+idxTab;
 return`<div class="grid g4" style="margin-bottom:14px">${kpi('Inflación del período',num(c.infl,1)+'%','índices precargados')}${kpi('Ajuste de partidas no monetarias',ars(c.aAct))}${kpi('Ajuste del capital',ars(c.aPn))}${kpi('RECPAM',ars(c.recpam),c.recpam>=0?'ganancia por exposición':'pérdida por exposición',c.recpam>=0?'up':'dn')}</div>
 <div class="card"><h3>Papeles de trabajo del ajuste ${badge('Asiento N° '+c.asiento+' contabilizado','ok')}<span class="noprint"><button class="btn sm" data-cact="ajustecsv">⬇ CSV</button> <button class="btn sm" onclick="CTBM.imprime()">🖨 Imprimir</button></span></h3>
 ${papHead('Ajuste por inflación · anticuación de partidas',cid)}
 <div class="tw"><table><thead><tr><th>Partida</th><th>Mes de origen</th><th class="r">Índice origen</th><th class="r">Índice cierre</th><th class="r">Coeficiente</th><th class="r">Saldo histórico</th><th class="r">Ajuste</th><th class="r">Saldo ajustado</th></tr></thead><tbody>${c.part.map(x=>`<tr><td><b>${x.n}</b></td><td>${x.org}</td><td class="r">${num(x.io,2)}</td><td class="r">${num(c.cierre,2)}</td><td class="r">${num(x.coef,4)}</td><td class="r">${ars(x.saldo)}</td><td class="r">${ars(x.ajuste)}</td><td class="r"><b>${ars(x.ajustado)}</b></td></tr>`).join('')}</tbody></table></div>
 <h3 style="margin-top:16px">Determinación del RECPAM</h3><div class="stat"><span>Ajuste de activos no monetarios</span><b>${ars(c.aAct)}</b></div><div class="stat"><span>(−) Ajuste del capital</span><b>${ars(c.aPn)}</b></div><div class="stat"><span><b>RECPAM del período</b></span><b class="${c.recpam>=0?'up':'dn'}">${ars(c.recpam)}</b></div>
 <h3 style="margin-top:16px">Asiento contabilizado</h3><div class="tw"><table><thead><tr><th>Cuenta</th><th class="r">Debe</th><th class="r">Haber</th></tr></thead><tbody>${asientos(cid)[c.asiento-1].l.map(l=>`<tr><td>${cta(l[0])[0]} ${cta(l[0])[1]}</td><td class="r">${l[1]?ars(l[1]):''}</td><td class="r">${l[2]?ars(l[2]):''}</td></tr>`).join('')}</tbody></table></div>
 <p class="disc">Método simplificado de demostración: anticuación por mes de origen de cada partida. La versión real desagrega cada partida por fecha de incorporación y contempla resultados, bienes de cambio y previsiones.</p></div>`+idxTab;
};

/* ============ Acciones ============ */
Object.assign(ACT,{
 bksample(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,r=bkLoad(cid,bkSample(cid),'Ejemplo');toast(r.n+' movimientos cargados · conciliación automática aplicada');render()},
 bkplant(){download('plantilla_extracto.csv',csv([['fecha','descripcion','debito','credito'],[TODAYISO,'PAGO PROVEEDOR EJEMPLO',100000,''],[TODAYISO,'TRANSFERENCIA RECIBIDA CLIENTE','',250000]]))},
 bkclear(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id;delete BANK[cid];toast('Extracto vaciado');render()},
 bkpost(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,k=concilia(cid),l=k.bankOnly.filter(x=>x.cta&&x.est!=='Contabilizado'),as=asientos(cid);
  l.forEach(x=>{const m=x.deb||x.cre,lines=x.deb?[[x.cta,m,0],['1.1.02',0,m]]:[['1.1.02',m,0],[x.cta,0,m]];as.push({org:'Banco',n:as.length+1,f:x.f,desc:'Resumen bancario: '+x.d,l:lines});x.est='Contabilizado'});
  logA('Conciliación: '+l.length+' movimientos contabilizados en '+cl(cid).n);toast(l.length+' movimientos contabilizados y conciliados ✔');render()},
 bksync(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id;if(!INTERB[cid])return;const rows=pdfSim('banco').slice(1).map(r=>({f:r[0],d:r[1],deb:r[2],cre:r[3]}));const r=bkLoad(cid,rows,'Interbanking');INTERB[cid].last=new Date().toLocaleString('es-AR');toast(r.n?r.n+' movimientos nuevos importados de Interbanking ✔':'No hay movimientos nuevos');render()},
 interb(){modal('Conectar Interbanking',`<form data-cform="interb"><p>Se abre la pantalla oficial de Interbanking para que el cliente autorice a <b>Vincular Business</b> a leer los movimientos de sus cuentas. No se guardan contraseñas ni se puede operar: es solo lectura.</p><div class="fr"><div><label>Usuario de Interbanking</label><input name="u" value="estudiovb.demo"></div><div><label>Empresa / CUIT</label><input name="c" value="${esc(cl(S.cidBanco||CL.find(x=>x.tipo==='Sociedad').id).cuit)}"></div></div><div class="rec" style="margin:12px 0"><b>Qué se sincroniza</b><ul style="margin:6px 0 0;padding-left:18px"><li>Movimientos de cuentas corrientes y cajas de ahorro</li><li>Saldos al cierre de cada día</li><li>Resúmenes de tarjetas asociadas</li></ul></div><button class="btn gold pri">Autorizar y conectar (simulado)</button></form>`)},
 interbdis(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id;delete INTERB[cid];toast('Interbanking desconectado');render()},
 cardsample(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,rows=pdfSim('tarjeta').slice(1);cardLoad(cid,rows,'Ejemplo');toast('Resumen de tarjeta cargado y clasificado');render()},
 cardpost(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,c=CARD[cid];if(!c||c.est==='Contabilizado')return;
  if(c.rows.some(x=>!x.cta))return toast('Hay consumos sin cuenta contable');
  const l=c.rows.map(x=>[x.cta,Math.round(x.imp),0]);l.push(['2.1.06',0,Math.round(sum(c.rows.map(x=>x.imp)))]);
  const as=asientos(cid);as.push({org:'Tarjeta',n:as.length+1,f:c.cierre,desc:'Resumen tarjeta '+c.banco+' ····'+c.ult,l});c.est='Contabilizado';c.asiento=as.length;
  logA('Resumen de tarjeta contabilizado en '+cl(cid).n);toast('Resumen contabilizado: asiento N° '+as.length+' ✔');render()},
 cardpay(){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,c=CARD[cid];if(!c||c.est!=='Contabilizado'||c.pago)return;
  const t=Math.round(sum(c.rows.map(x=>x.imp))),as=asientos(cid);as.push({org:'Tarjeta',n:as.length+1,f:c.vto,desc:'Pago tarjeta '+c.banco+' ····'+c.ult,l:[['2.1.06',t,0],['1.1.02',0,t]]});c.pago=as.length;
  bkLoad(cid,[{f:c.vto,d:'PAGO TARJETA '+c.banco.toUpperCase()+' '+c.ult,deb:t,cre:0}],'Tarjeta');
  toast('Pago registrado y enviado al extracto para conciliar ✔');render()},
 sueliq(){const emp=CL.filter(c=>c.emp>0),cid=(S.ctx||(emp.find(c=>c.id===S.cidSue)?S.cidSue:emp[0].id));const L=liquidar(cid);toast('Liquidación lista: '+L.det.length+' recibos y asiento N° '+L.asiento+' ✔');render()},
 suereliq(){const cid=S.cidSue;delete LIQ[cid+'|'+TODAYISO.slice(0,7)];toast('Liquidación anulada: podés volver a liquidar');render()},
 sueenv(d,t,e){const cid=S.cidSue,L=LIQ[cid+'|'+TODAYISO.slice(0,7)];if(L&&L.det[+d.i]){L.det[+d.i].env=d.via;setTimeout(render,0)}},
 sueenvall(){const cid=S.cidSue,L=LIQ[cid+'|'+TODAYISO.slice(0,7)];if(!L)return;L.det.forEach(x=>{if(!x.env)x.env='email'});logA('Recibos enviados a '+L.det.length+' empleados de '+cl(cid).n);toast(L.det.length+' recibos enviados por email ✔');render()},
 suef931(){const cid=S.cidSue,ym=TODAYISO.slice(0,7),L=LIQ[cid+'|'+ym];if(!L)return;const v=VEN.find(x=>x.cid===cid&&x.fecha.slice(0,7)===ym&&x.tipo.startsWith('F.931'));if(v)v.estado='Presentado';L.f931pres=true;logA('F.931 presentado (simulado) de '+cl(cid).n);toast('F.931 presentado por '+ars(L.f931)+' ✔');render()},
 suecsv2(){const cid=S.cidSue,L=LIQ[cid+'|'+TODAYISO.slice(0,7)];if(!L)return;download('liquidacion_'+TODAYISO.slice(0,7)+'.csv',csv([['Empleado','CUIL','Bruto','Descuentos','Neto','Contribuciones','Recibo'],...L.det.map(x=>[x.e.n,x.e.cuil,Math.round(x.bruto),Math.round(x.desc),Math.round(x.neto),Math.round(x.patr),x.env?'Enviado por '+x.env:'Pendiente'])]))},
 suerec(d){
  const cid=S.cidSue,L=LIQ[cid+'|'+TODAYISO.slice(0,7)],x=L&&L.det[+d.i];if(!x)return;const e=x.e,dd=k=>x.bruto*k/100;
  modal('Recibo de sueldo',`<div class="rec"><div class="stat"><span>Empleador</span><b>${esc(cl(cid).n)} · ${cl(cid).cuit}</b></div><div class="stat"><span>Empleado</span><b>${esc(e.n)} · CUIL ${e.cuil}</b></div><div class="stat"><span>Cargo</span><b>${esc(e.cargo)}</b></div><div class="stat"><span>Período</span><b>${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()}</b></div>
  <table style="margin-top:10px"><thead><tr><th>Concepto</th><th class="r">Remunerativo</th><th class="r">Descuentos</th></tr></thead><tbody><tr><td>Sueldo básico</td><td class="r">${ars(e.bas)}</td><td></td></tr><tr><td>Antigüedad (${e.ant} años)</td><td class="r">${ars(x.ant)}</td><td></td></tr><tr><td>Presentismo</td><td class="r">${ars(x.pres)}</td><td></td></tr><tr><td>Jubilación ${LQ.jub}%</td><td></td><td class="r">${ars(dd(LQ.jub))}</td></tr><tr><td>INSSJP ${LQ.pami}%</td><td></td><td class="r">${ars(dd(LQ.pami))}</td></tr><tr><td>Obra social ${LQ.os}%</td><td></td><td class="r">${ars(dd(LQ.os))}</td></tr><tr><td>Sindicato ${LQ.sind}%</td><td></td><td class="r">${ars(dd(LQ.sind))}</td></tr><tr><td><b>Totales</b></td><td class="r"><b>${ars(x.bruto)}</b></td><td class="r"><b>${ars(x.desc)}</b></td></tr><tr><td><b>Neto a cobrar</b></td><td></td><td class="r"><b>${ars(x.neto)}</b></td></tr></tbody></table>
  <p class="mut" style="margin-top:10px">Convenio ${CONVSEL[cid]||'—'} · Recibo ${x.env?'enviado por '+x.env:'pendiente de envío'}</p></div>
  <p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button><a class="btn wa" target="_blank" rel="noopener" data-cact="sueenv" data-i="${d.i}" data-via="WhatsApp" href="${waLink(e.tel,reciboTxt(cid,x))}">Enviar por WhatsApp</a><a class="btn" data-cact="sueenv" data-i="${d.i}" data-via="email" href="mailto:${esc(e.mail)}?subject=${encodeURIComponent('Recibo de sueldo')}&body=${encodeURIComponent(reciboTxt(cid,x))}">Enviar por email</a></p>`)},
 ajusteir(){const cid=S.cidCont;if(AJ[cid])return;const c=ajustePost(cid);toast('Ajuste calculado, contabilizado (asiento N° '+c.asiento+') y papeles generados ✔');render()},
 ajustecsv(){const cid=S.cidCont,c=AJ[cid];if(!c)return;download('ajuste_inflacion.csv',csv([['Partida','Mes de origen','Índice origen','Índice cierre','Coeficiente','Saldo histórico','Ajuste','Saldo ajustado'],...c.part.map(x=>[x.n,x.org,x.io,c.cierre,x.coef.toFixed(4),Math.round(x.saldo),Math.round(x.ajuste),Math.round(x.ajustado)]),['RECPAM','','','','','',Math.round(c.recpam),'']]))}
});
function cardLoad(cid,rows,src){
 const out=[];let i=1;
 rows.forEach(r=>{const f=normFecha(r[0]),d=String(r[1]||'').trim(),imp=toNum(r[2]);if(!f||!d||!imp)return;out.push({id:i++,f,d,imp,cta:clasif(d)||'5.2.08'})});
 if(!out.length)return 0;
 CARD[cid]={banco:'Visa Empresas',ult:'4412',cierre:out[out.length-1].f,vto:iso(addD(TODAY,5)),rows:out,est:'Pendiente',src};
 return out.length;
}
Object.assign(CHG,{
 bkcid(v){S.cidBanco=+v;render()},
 bkcta(v,t){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,r=(BANK[cid]||{rows:[]}).rows.find(x=>x.id===+t.dataset.id);if(r){r.cta=v;render()}},
 cardcta(v,t){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id,c=CARD[cid];if(c){const r=c.rows.find(x=>x.id===+t.dataset.id);if(r){r.cta=v;render()}}},
 bkfile(v,t){const f=t.files[0];if(!f)return;const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id;
  fileRows(f,'banco',res=>{if(res.err)return toast('No se pudo leer: '+res.err);
   const rows=res.rows.filter((r,i)=>!(i===0&&/fecha/i.test(String(r[0]))));const r=bkLoad(cid,rows,res.src);
   logA('Extracto cargado ('+res.src+') en '+cl(cid).n+': '+r.n+' movimientos');
   if(r.err.length)modal('Lectura del extracto',`<p>${badge(r.n+' movimientos cargados','ok')} ${badge(r.err.length+' filas omitidas','warn')} ${badge(res.src,'info')}</p><div class="list">${r.err.slice(0,15).map(e=>`<div><span>⚠️</span><div class="g">${esc(e)}</div></div>`).join('')}</div>`);
   else toast(r.n+' movimientos leídos de '+res.src+' ✔');render()});
  try{t.value=''}catch(e){}},
 cardfile(v,t){const f=t.files[0];if(!f)return;const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id;
  fileRows(f,'tarjeta',res=>{if(res.err)return toast('No se pudo leer: '+res.err);
   const rows=res.rows.filter((r,i)=>!(i===0&&/fecha/i.test(String(r[0]))));const n=cardLoad(cid,rows,res.src);
   if(!n)return toast('No se encontraron consumos en el archivo');
   logA('Resumen de tarjeta cargado ('+res.src+') en '+cl(cid).n);toast(n+' consumos leídos de '+res.src+' ✔');render()});
  try{t.value=''}catch(e){}}
});
Object.assign(FRM,{interb(f){const cid=S.cidBanco||CL.find(c=>c.tipo==='Sociedad').id;INTERB[cid]={u:f.get('u'),last:new Date().toLocaleString('es-AR')};const rows=bkSample(cid);bkLoad(cid,rows,'Interbanking');closeModal();logA('Interbanking conectado para '+cl(cid).n);toast('Interbanking conectado: movimientos importados y conciliados ✔');render()}});
S.tab.banco='conc';S.cidBanco=11;
CL.filter(c=>c.emp>0).forEach((c,i)=>{if(!CONVSEL[c.id])CONVSEL[c.id]=CONVS[i%CONVS.length][0]});
NAV.splice(NAV.findIndex(n=>n[0]==='cont')+1,0,['banco','Conciliación bancaria','🏦']);
MODS.splice(MODS.findIndex(m=>m[0]==='cont')+1,0,['banco','Conciliación bancaria']);
SECDEF.push('banco');PERM.sec.banco=true;
PLAN.splice(PLAN.findIndex(x=>x[0]==='2.1.05')+1,0,['2.1.06','Tarjetas de crédito a pagar','P']);
PLAN.splice(PLAN.findIndex(x=>x[0]==='5.2.07')+1,0,['5.2.08','Gastos generales','RN'],['5.2.09','Intereses y gastos bancarios','RN']);


/* ============ Retenciones y percepciones ============ */
const IMPS=[['IVA','RG 2854 · Retención de IVA'],['Ganancias','RG 830 · Retención de Ganancias'],['IIBB','Régimen provincial de IIBB'],['SUSS','RG 1784 · Seguridad social'],['Cheque','Ley 25.413 · Impuesto al cheque']];
const AGENTES=[['Supermercados del Norte S.A.','30-61234567-0'],['Distribuidora Andina S.R.L.','30-71102233-0'],['YPF S.A.','30-54668997-0'],['Banco Nación Argentina','30-50001091-0'],['Telecom Argentina S.A.','30-63945373-0'],['Constructora del Valle S.A.','30-70811111-0']].map(a=>[a[0],mkCuit(a[1])]);
const RET=[];let RTID=1;
const retPer=x=>String(x.fecha).slice(0,7);
const retList=(cid,ym,imp)=>RET.filter(x=>x.cid===+cid&&(!ym||retPer(x)===ym)&&(!imp||x.imp===imp)).concat(typeof COMP!=='undefined'?retDerived(cid,ym,imp):[]);
const retSum=(cid,ym,imp)=>sum(retList(cid,ym,imp).map(x=>x.monto));
const retCount=(cid,ym,imp)=>retList(cid,ym,imp).length;
function retAdd(o){const e=[];
 if(!o.ag)e.push('Falta el agente de retención');
 if(!cuitOk(o.cuit))e.push('CUIT del agente inválido ('+o.cuit+')');
 if(!(o.monto>0))e.push('El importe debe ser mayor a cero');
 if(!o.fecha||!normFecha(o.fecha))e.push('Fecha inválida');
 if(o.cert&&RET.some(x=>x.cid===o.cid&&x.cert===o.cert&&x.cuit===o.cuit))e.push('Ya existe un certificado '+o.cert+' de ese agente');
 if(e.length)return{err:e};
 RET.push(Object.assign({id:RTID++,est:'Computada'},o));return{ok:1};
}
(function seed(){
 CL.forEach(c=>{const r=rng(c.id*373),ym=TODAYISO.slice(0,7),n=2+Math.floor(r()*4);
  for(let i=0;i<n;i++){const ag=AGENTES[Math.floor(r()*AGENTES.length)],im=IMPS[Math.floor(r()*(c.tipo==='Monotributo'?3:5))][0];
   RET.push({id:RTID++,cid:c.id,tipo:r()<.6?'Retención':'Percepción',imp:im,jur:im==='IIBB'?['Salta','Tucumán','Jujuy'][Math.floor(r()*3)]:'',ag:ag[0],cuit:ag[1],cbte:'0001-'+String(Math.floor(1000+r()*90000)).padStart(8,'0'),cert:String(100000+Math.floor(r()*899999)),fecha:iso(new Date(TODAY.getFullYear(),TODAY.getMonth(),1+Math.floor(r()*Math.max(TODAY.getDate()-1,1)))),monto:Math.round((8000+r()*180000)/100)*100,est:'Computada',src:'Ejemplo'})}});
})();
const _iibbCalc=iibbCalc;
iibbCalc=function(cid){const k=_iibbCalc(cid),r=retSum(cid,S.ivaYM,'IIBB');k.d=Object.assign({},k.d,{ret:r});k.saldo=k.tot-r;return k};
V.ret=()=>{
 const cid=CL.find(c=>c.id===S.cidRet)?S.cidRet:CL[0].id,ym=S.ivaYM,list=retList(cid,ym).filter(x=>!S.retF||x.imp===S.retF).sort((a,b)=>a.fecha<b.fecha?1:-1);
 const tot=i=>retSum(cid,ym,i),sinC=retList(cid,ym).filter(x=>x.est!=='Contabilizada').length;
 return`<div class="ph"><div><h1>Retenciones y percepciones</h1><p>Cargá las retenciones y percepciones sufridas de cada impuesto. Se descuentan solas del IVA y de Ingresos Brutos, y se contabilizan como saldo a favor.</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><div><label>Cliente</label><select data-cchg="retcid">${clOpts(cid)}</select></div><div><label>Período</label><input type="month" value="${ym}" data-cchg="ivaym"></div></div></div>
 <div class="grid g6" style="margin-bottom:14px">${IMPS.map(i=>kpi(i[0],ars(tot(i[0])),retCount(cid,ym,i[0])+' comprobantes')).join('')}${kpi('Total del período',ars(retSum(cid,ym)),'a cuenta de impuestos','up')}</div>
 <div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn gold pri" data-cact="retarca">⬇ Traer de ARCA (Mis Retenciones)</button><label class="btn" style="margin:0;cursor:pointer">📄 Subir certificados PDF (IA)<input type="file" accept=".pdf" hidden data-cchg="retfile"></label><label class="btn" style="margin:0;cursor:pointer">📊 Subir Excel o CSV<input type="file" accept=".xlsx,.csv,.txt" hidden data-cchg="retfile"></label><button class="btn" data-cact="retplant">Plantilla</button><div style="flex:1"></div>${sinC?`<button class="btn ok" data-cact="retpost">Contabilizar ${sinC} sin registrar</button>`:badge('Todas contabilizadas','ok')}<button class="btn" data-cact="retcsv">⬆ Exportar Excel</button></div><p class="disc">Acepta el archivo exportado de <b>Mis Retenciones</b> de ARCA (Excel o CSV) o la plantilla del sistema (fecha, tipo, impuesto, agente, CUIT, comprobante, certificado, importe). Valida el CUIT del agente y saltea los certificados repetidos.</p></div>
 <div class="card" style="margin-bottom:14px"><h3>Carga manual</h3><form data-cform="retnew"><div class="fr"><div><label>Tipo</label><select name="tipo"><option>Retención</option><option>Percepción</option></select></div><div><label>Impuesto</label><select name="imp">${IMPS.map(i=>`<option value="${i[0]}">${i[0]} — ${i[1]}</option>`).join('')}</select></div><div><label>Jurisdicción (solo IIBB)</label><input name="jur" list="jur" placeholder="Salta"><datalist id="jur">${JURIS.map(j=>`<option>${j[0]}</option>`).join('')}</datalist></div><div><label>Fecha</label><input type="date" name="fecha" value="${TODAYISO}" required></div></div>
 <div class="fr"><div><label>Agente de retención</label><input name="ag" list="ags" required><datalist id="ags">${AGENTES.map(a=>`<option>${a[0]}</option>`).join('')}</datalist></div><div><label>CUIT del agente</label><input name="cuit" placeholder="30-12345678-9" required></div><div><label>Comprobante origen</label><input name="cbte" placeholder="0001-00001234"></div><div><label>N° de certificado</label><input name="cert"></div><div><label>Importe</label><input type="number" name="monto" min="1" step="any" required></div><div><button class="btn gold pri">Agregar</button></div></div></form><p class="disc">Valida el CUIT del agente con su dígito verificador y avisa si el certificado ya fue cargado.</p></div>
 <div class="card"><h3>Detalle del período <span><select data-cchg="retf" style="max-width:220px"><option value="">Todos los impuestos</option>${IMPS.map(i=>`<option ${S.retF===i[0]?'selected':''}>${i[0]}</option>`).join('')}</select></span></h3><div class="tw"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Impuesto</th><th>Agente</th><th>Comprobante</th><th>Certificado</th><th class="r">Importe</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(x=>`<tr><td>${fd(x.fecha)}</td><td>${badge(x.tipo,x.tipo==='Retención'?'info':'gold')}</td><td><b>${x.imp}</b>${x.jur?'<br><small class="mut">'+esc(x.jur)+'</small>':''}</td><td>${esc(x.ag)}<br><small class="mut">${x.cuit}</small></td><td>${esc(x.cbte||'—')}</td><td>${esc(x.cert||'—')}</td><td class="r"><b>${ars(x.monto)}</b></td><td>${badge(x.est,x.est==='Contabilizada'?'ok':'warn')}${x.src?' '+badge(x.src,'info'):''}</td><td>${x.der?`<button class="btn sm" data-cact="cbshow" data-cid="${x.cid}" data-id="${x.cbid}">Ver factura</button>`:`<button class="btn sm bad" data-cact="retdel" data-id="${x.id}">✕</button>`}</td></tr>`).join('')||'<tr><td colspan="9" class="mut">No hay retenciones cargadas en este período</td></tr>'}</tbody></table></div>
 <div class="stat" style="margin-top:10px"><span><b>Total</b></span><b>${ars(sum(list.map(x=>x.monto)))}</b></div></div>
 <div class="grid g3" style="margin-top:14px"><div class="card"><h3>Impacto en IVA</h3><p class="mut">Las de IVA se restan del saldo a pagar del período en <b>Impuestos → IVA</b>.</p><button class="btn" data-cact="retgo" data-v="iva">Ver liquidación de IVA</button></div><div class="card"><h3>Impacto en IIBB</h3><p class="mut">Las de Ingresos Brutos se descuentan del anticipo en <b>Impuestos → IIBB</b>.</p><button class="btn" data-cact="retgo" data-v="iibb">Ver IIBB</button></div><div class="card"><h3>Papel de trabajo</h3><p class="mut">Resumen por impuesto con el detalle de cada certificado.</p><button class="btn" data-cact="retpap">Ver papel de trabajo</button></div></div>`;
};
function retPapel(cid,ym){
 const l=retList(cid,ym);
 return`<div class="card">${papHead('Retenciones y percepciones sufridas',cid)}<div class="tw"><table><thead><tr><th>Impuesto</th><th class="r">Retenciones</th><th class="r">Percepciones</th><th class="r">Total</th></tr></thead><tbody>${IMPS.map(i=>{const r=sum(l.filter(x=>x.imp===i[0]&&x.tipo==='Retención').map(x=>x.monto)),p=sum(l.filter(x=>x.imp===i[0]&&x.tipo==='Percepción').map(x=>x.monto));return r||p?`<tr><td><b>${i[0]}</b><br><small class="mut">${i[1]}</small></td><td class="r">${ars(r)}</td><td class="r">${ars(p)}</td><td class="r"><b>${ars(r+p)}</b></td></tr>`:''}).join('')}<tr><td><b>Total</b></td><td class="r"><b>${ars(sum(l.filter(x=>x.tipo==='Retención').map(x=>x.monto)))}</b></td><td class="r"><b>${ars(sum(l.filter(x=>x.tipo==='Percepción').map(x=>x.monto)))}</b></td><td class="r"><b>${ars(sum(l.map(x=>x.monto)))}</b></td></tr></tbody></table></div>
 <h3 style="margin-top:14px">Detalle</h3><div class="tw"><table><thead><tr><th>Fecha</th><th>Impuesto</th><th>Agente</th><th>CUIT</th><th>Certificado</th><th class="r">Importe</th></tr></thead><tbody>${l.map(x=>`<tr><td>${fd(x.fecha)}</td><td>${x.imp} ${x.tipo==='Percepción'?'(perc.)':''}</td><td>${esc(x.ag)}</td><td>${x.cuit}</td><td>${esc(x.cert||'—')}</td><td class="r">${ars(x.monto)}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">Sin movimientos</td></tr>'}</tbody></table></div></div>`;
}

/* ============ Detalle de comprobantes ============ */
const _comprobantes=comprobantes;
comprobantes=function(cid,ym){
 const o=_comprobantes(cid,ym);
 ['v','c'].forEach(k=>o[k].forEach(x=>{
  if(!x.fe){const d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1,1+hash(x.f+cid)%27);x.fe=iso(d)}
  if(!x.cuitCp)x.cuitCp=mkCuit('30-'+(60000000+hash(x.cp)%39000000)+'-0');
 }));
 return o;
};
const PRODS=['Mercadería general','Servicio profesional','Insumos y materiales','Flete y logística','Mantenimiento y reparaciones','Producto terminado','Repuestos','Servicio de asesoramiento'];
function cbteItems(x){
 const r=rng(hash(x.f+x.cp)),n=1+Math.floor(r()*3),out=[];let rest=x.neto;
 for(let i=0;i<n;i++){
  const part=i===n-1?rest:Math.max(100,Math.round(rest*(.3+r()*.35)/100)*100);rest-=part;
  const q=1+Math.floor(r()*8);out.push({d:PRODS[Math.floor(r()*PRODS.length)],q,pu:part/q,imp:part});
 }
 return out;
}
function cbteDetalle(cid,tp,i,back){
 const cp=comprobantes(cid,S.ivaYM),x=(tp==='v'?cp.v:cp.c)[i];if(!x)return;
 const c=cl(cid),it=cbteItems(x),iva=x.neto*x.al/100,venta=tp==='v';
 const emisor=venta?{n:c.n,cuit:c.cuit}:{n:x.cp,cuit:x.cuitCp},recep=venta?{n:x.cp,cuit:x.cuitCp}:{n:c.n,cuit:c.cuit};
 const rets=RET.filter(r=>r.cid===cid&&r.cbte===x.f),tot=x.neto+iva+sum(rets.map(r=>r.monto));
 const as=asientos(cid).find(a=>a.desc.includes(x.f));
 modal('Comprobante '+x.f,`<div class="rec">
 <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><small class="mut">Emisor</small><br><b>${esc(emisor.n)}</b><br>CUIT ${emisor.cuit}</div><div style="text-align:center"><div style="font-size:26px;font-weight:800;border:1px solid var(--line);border-radius:8px;padding:2px 14px">${venta?'A':'A'}</div><small class="mut">${venta?'Factura de venta':'Factura de compra'}</small></div><div style="text-align:right"><b>N° ${x.f}</b><br>Fecha ${fd(x.fe)}<br><small class="mut">Período ${S.ivaYM}</small></div></div>
 <hr style="border:0;border-top:1px dashed var(--line);margin:12px 0">
 <div class="stat"><span>Receptor</span><b>${esc(recep.n)} · CUIT ${recep.cuit}</b></div>
 <div class="tw" style="margin-top:10px"><table><thead><tr><th>Detalle</th><th class="r">Cantidad</th><th class="r">Precio unitario</th><th class="r">Importe</th></tr></thead><tbody>${it.map(l=>`<tr><td>${esc(l.d)}</td><td class="r">${num(l.q)}</td><td class="r">${ars(l.pu)}</td><td class="r">${ars(l.imp)}</td></tr>`).join('')}</tbody></table></div>
 <div class="stat" style="margin-top:10px"><span>Subtotal neto gravado</span><b>${ars(x.neto)}</b></div>
 <div class="stat"><span>IVA ${x.al}%</span><b>${ars(iva)}</b></div>
 ${rets.map(r=>`<div class="stat"><span>${r.tipo} de ${r.imp}${r.jur?' · '+esc(r.jur):''}</span><b>${ars(r.monto)}</b></div>`).join('')}
 <div class="stat"><span><b>Total del comprobante</b></span><b>${ars(tot)}</b></div>
 <div class="stat"><span>Origen</span><b>${esc(x.src||'Carga del sistema')}</b></div>
 ${venta?`<div class="stat"><span>CAE (demo)</span><b>${('7'+String(hash(x.f+cid)).padStart(13,'0')).slice(0,14)}</b></div>`:''}
 </div>
 <p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${back==='ficha'?`<button class="btn" data-cact="ficha" data-id="${cid}">← Volver a la ficha</button>`:''}${as?`<button class="btn" data-cact="cbteas" data-cid="${cid}">Ver asiento N° ${as.n}</button>`:''}<button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>
 <p class="disc">Comprobante ilustrativo: el detalle de artículos es de ejemplo. En la versión real se toma el detalle que trae “Mis Comprobantes” o el que leyó la IA del archivo.</p>`);
}
function fichaCbtes(c){
 const ym=S.ivaYM,cp=comprobantes(c.id,ym),rets=retList(c.id,ym);
 const row=(x,tp,i)=>`<tr class="click" data-cact="cbte" data-cid="${c.id}" data-tp="${tp}" data-i="${i}" data-back="ficha"><td>${badge(tp==='v'?'Venta':'Compra',tp==='v'?'ok':'info')}</td><td>${x.f}</td><td>${fd(x.fe)}</td><td style="white-space:normal">${esc(x.cp)}</td><td class="r">${ars(x.neto*(1+x.al/100))}</td><td class="mut">ver detalle</td></tr>`;
 return`<div class="card" style="margin-top:14px"><h3>Facturas del cliente · ${ym} <button class="btn sm" data-cact="cbtesgo" data-id="${c.id}">Ver todas</button></h3><div class="tw" style="max-height:260px"><table><thead><tr><th>Tipo</th><th>Comprobante</th><th>Fecha</th><th>Contraparte</th><th class="r">Total</th><th></th></tr></thead><tbody>${cp.v.slice(0,4).map((x,i)=>row(x,'v',i)).join('')}${cp.c.slice(0,4).map((x,i)=>row(x,'c',i)).join('')}</tbody></table></div>
 <div class="stat" style="margin-top:8px"><span>Ventas del período</span><b>${ars(sum(cp.v.map(x=>x.neto*(1+x.al/100))))}</b></div><div class="stat"><span>Compras del período</span><b>${ars(sum(cp.c.map(x=>x.neto*(1+x.al/100))))}</b></div><div class="stat"><span>Retenciones y percepciones sufridas</span><b>${ars(sum(rets.map(x=>x.monto)))} <small class="mut">(${rets.length})</small></b></div></div>`;
}

/* ============ Acciones ============ */
Object.assign(ACT,{
 cbte(d){const cid=d.cid?+d.cid:cpId();cbteDetalle(cid,d.tp,+d.i,d.back)},
 cbteas(d){closeModal();S.cidCont=+d.cid;S.tab.cont='diario';go('cont')},
 cbtesgo(d){closeModal();S.cidIva=+d.id;go('ventas')},
 honver(d){
  const f=FACT.find(x=>x.id===+d.id);if(!f)return;const c=cl(f.cid),neto=Math.round(f.imp/1.21),iva=f.imp-neto;
  modal('Factura de honorarios',`<div class="rec"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><small class="mut">Emisor</small><br><b>${esc(S.brand.n)}</b><br>CUIT 30-70123456-8</div><div style="text-align:right"><b>FACTURA C N° ${String(f.id).padStart(8,'0')}</b><br>Emitida ${fd(f.em)}<br>Vence ${fd(f.ve)}</div></div><hr style="border:0;border-top:1px dashed var(--line);margin:12px 0">
  <div class="stat"><span>Cliente</span><b>${esc(c.n)} · CUIT ${c.cuit}</b></div><div class="stat"><span>Concepto</span><b>${esc(f.con)}</b></div><div class="stat"><span>Servicios incluidos</span><b>${esc(c.serv.join(', '))}</b></div>
  <div class="stat" style="margin-top:8px"><span>Neto</span><b>${ars(neto)}</b></div><div class="stat"><span>IVA 21%</span><b>${ars(iva)}</b></div><div class="stat"><span><b>Total</b></span><b>${ars(f.imp)}</b></div><div class="stat"><span>Estado</span><b>${estF(f)}</b></div></div>
  <p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${f.est!=='Cobrada'?`<button class="btn ok" data-cact="cobrar" data-id="${f.id}" onclick="CTBM.cierra()">Registrar cobro</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel,'Hola, le enviamos la factura de honorarios '+f.con+' por '+ars(f.imp)+', con vencimiento el '+fd(f.ve)+'. Gracias. '+S.brand.n)}">Enviar por WhatsApp</a>`:''}<button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`);
 },
 retarca(){const cid=S.cidRet||CL[0].id,r=rng(hash('arcaret'+cid+S.ivaYM));let n=0;
  for(let i=0;i<3;i++){const ag=AGENTES[Math.floor(r()*AGENTES.length)],im=IMPS[Math.floor(r()*3)][0],cert=String(700000+Math.floor(r()*99999));
   if(RET.some(x=>x.cid===cid&&x.cert===cert))continue;
   RET.push({id:RTID++,cid,tipo:r()<.5?'Retención':'Percepción',imp:im,jur:im==='IIBB'?'Salta':'',ag:ag[0],cuit:ag[1],cbte:'0001-'+String(Math.floor(1000+r()*90000)).padStart(8,'0'),cert,fecha:iso(new Date(TODAY.getFullYear(),TODAY.getMonth(),1+Math.floor(r()*Math.max(TODAY.getDate()-1,1)))),monto:Math.round((10000+r()*150000)/100)*100,est:'Computada',src:'ARCA'});n++}
  logA('Retenciones importadas de ARCA para '+cl(cid).n+': '+n);toast(n+' certificados importados de ARCA ✔');render()},
 retplant(){download('plantilla_retenciones.csv',csv([['fecha','tipo','impuesto','agente','cuit','comprobante','certificado','importe'],[TODAYISO,'Retención','IVA','Supermercados del Norte S.A.',mkCuit('30-61234567-0'),'0001-00001234','123456',45000],[TODAYISO,'Percepción','IIBB','YPF S.A.',mkCuit('30-54668997-0'),'0001-00009876','987654',12800]]))},
 retcsv(){const cid=S.cidRet||CL[0].id;download('retenciones_'+S.ivaYM+'.csv',csv([['fecha','tipo','impuesto','jurisdiccion','agente','cuit','comprobante','certificado','importe'],...retList(cid,S.ivaYM).map(x=>[x.fecha,x.tipo,x.imp,x.jur||'',x.ag,x.cuit,x.cbte||'',x.cert||'',x.monto])]))},
 retdel(d){const i=RET.findIndex(x=>x.id===+d.id);if(i>=0){const x=RET[i],c=cl(x.cid);if(c){c.retBaja=c.retBaja||[];c.retBaja.push(x.ext||(x.imp+'|'+x.cuit+'|'+x.cert+'|'+x.monto))}RET.splice(i,1);logA('Retención eliminada: '+x.imp+' '+x.ag+' cert. '+(x.cert||'—')+' '+ars(x.monto)+(c?' · '+c.n:''));toast('Certificado eliminado')}render()},
 retpost(){const cid=S.cidRet||CL[0].id,l=retList(cid,S.ivaYM).filter(x=>x.est!=='Contabilizada');if(!l.length)return;
  const tot=Math.round(sum(l.map(x=>x.monto))),ret=Math.round(sum(l.filter(x=>x.tipo==='Retención').map(x=>x.monto))),per=tot-ret,li=[['1.1.07',tot,0]];
  if(ret)li.push(['1.1.03',0,ret]);if(per)li.push(['2.1.01',0,per]);
  const as=asientos(cid);as.push({org:'Retenciones',n:as.length+1,f:TODAYISO,desc:'Retenciones y percepciones sufridas – '+S.ivaYM,l:li});
  l.forEach(x=>x.est='Contabilizada');logA('Retenciones contabilizadas en '+cl(cid).n+': '+l.length);toast(l.length+' certificados contabilizados · asiento N° '+as.length+' ✔');render()},
 retgo(d){S.cidIva=S.cidRet||CL[0].id;S.tab.imp=d.v;go('imp')},
 retpap(){const cid=S.cidRet||CL[0].id;modal('Papel de trabajo · retenciones',retPapel(cid,S.ivaYM)+'<p class="noprint"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>')}
});
Object.assign(CHG,{
 retcid(v){S.cidRet=+v;render()},
 retf(v){S.retF=v;render()},
 retfile(v,t){const f=t.files[0];if(!f)return;const cid=S.cidRet||CL[0].id;
  fileRows(f,'ret',res=>{if(res.err)return toast('No se pudo leer: '+res.err);
   const rows=res.rows.filter((r,i)=>!(i===0&&/fecha/i.test(String(r[0]))));let n=0;const err=[];
   rows.forEach((r,i)=>{const o={cid,fecha:normFecha(r[0]),tipo:/perc/i.test(r[1]||'')?'Percepción':'Retención',imp:(IMPS.find(x=>new RegExp(x[0],'i').test(r[2]||''))||['IVA'])[0],ag:String(r[3]||'').trim(),cuit:String(r[4]||'').trim(),cbte:String(r[5]||'').trim(),cert:String(r[6]||'').trim(),monto:toNum(r[7]),src:res.src};
    const rr=retAdd(o);if(rr.err)err.push('Fila '+(i+1)+': '+rr.err[0]);else n++});
   logA('Retenciones importadas ('+res.src+') en '+cl(cid).n+': '+n);
   if(err.length)modal('Importación de retenciones',`<p>${badge(n+' cargadas','ok')} ${badge(err.length+' rechazadas','bad')} ${badge(res.src,'info')}</p><div class="list">${err.slice(0,15).map(e=>`<div><span>❌</span><div class="g">${esc(e)}</div></div>`).join('')}</div>`);
   else toast(n+' certificados leídos de '+res.src+' ✔');render()});
  try{t.value=''}catch(e){}}
});
Object.assign(FRM,{
 retnew(f){
  const cid=S.cidRet||CL[0].id,o={cid,tipo:f.get('tipo'),imp:f.get('imp'),jur:f.get('imp')==='IIBB'?(f.get('jur')||'Salta'):'',ag:f.get('ag'),cuit:f.get('cuit'),cbte:f.get('cbte'),cert:f.get('cert'),fecha:f.get('fecha'),monto:toNum(f.get('monto')),src:'Manual'};
  const r=retAdd(o);if(r.err)return toast(r.err[0]);
  logA('Retención cargada en '+cl(cid).n+': '+o.imp+' '+ars(o.monto));toast('Certificado cargado ✔');render();
 }
});
const _pdfSim=pdfSim;
pdfSim=function(kind){
 if(kind!=='ret')return _pdfSim(kind);
 const r=rng(hash('retpdf'+TODAYISO));
 return[['fecha','tipo','impuesto','agente','cuit','comprobante','certificado','importe'],
  ...Array.from({length:4},()=>{const ag=AGENTES[Math.floor(r()*AGENTES.length)],im=IMPS[Math.floor(r()*3)][0];
   return[iso(addD(TODAY,-Math.floor(r()*TODAY.getDate()))),r()<.5?'Retención':'Percepción',im,ag[0],ag[1],'0001-'+String(Math.floor(1000+r()*90000)).padStart(8,'0'),String(500000+Math.floor(r()*99999)),Math.round((9000+r()*140000)/100)*100]})];
};
S.cidRet=1;S.retF='';
NAV.splice(NAV.findIndex(n=>n[0]==='imp')+1,0,['ret','Retenciones y percepciones','🧮']);
MODS.splice(MODS.findIndex(m=>m[0]==='imp')+1,0,['ret','Retenciones y percepciones']);
SECDEF.push('ret');PERM.sec.ret=true;
PLAN.splice(PLAN.findIndex(x=>x[0]==='1.1.06')+1,0,['1.1.07','Retenciones y percepciones a cuenta','A']);


/* ============ Posición de IVA por cliente ============ */
const SLD={};
function ivaCalc(cid,ym){
 const cp=comprobantes(cid,ym);
 const vNet=sum(cp.v.map(x=>x.neto)),cNet=sum(cp.c.map(x=>x.neto));
 const deb=sum(cp.v.map(x=>x.neto*x.al/100)),cre=sum(cp.c.map(x=>x.neto*x.al/100));
 const sal=deb-cre,ret=retSum(cid,ym,'IVA'),slda=+(SLD[cid]||0),net=sal-slda-ret;
 return{cp,vNet,cNet,deb,cre,sal,ret,slda,net,alV:ivaPorAl(cp.v),alC:ivaPorAl(cp.c)};
}
CHG.ivald=v=>{SLD[cpId()]=+v||0;render()};
const ivaClientes=()=>CL.filter(c=>c.tipo==='Responsable Inscripto'||c.tipo==='Sociedad');
function impPos(){
 const ym=S.ivaYM,f=S.posF||'',rows=ivaClientes().map(c=>Object.assign({c},ivaCalc(c.id,ym)))
  .filter(x=>f==='pagar'?x.net>0:f==='favor'?x.net<0:f==='pend'?!ddjjGet(x.c.id,'IVA',ym):true)
  .sort((a,b)=>b.net-a.net);
 const all=ivaClientes().map(c=>Object.assign({c},ivaCalc(c.id,ym)));
 const tD=sum(all.map(x=>x.deb)),tC=sum(all.map(x=>x.cre)),tR=sum(all.map(x=>x.ret)),tP=sum(all.filter(x=>x.net>0).map(x=>x.net)),tF=-sum(all.filter(x=>x.net<0).map(x=>x.net));
 const pres=all.filter(x=>ddjjGet(x.c.id,'IVA',ym)).length;
 const top=all.filter(x=>x.net>0).sort((a,b)=>b.net-a.net).slice(0,6);
 if(top.length)chartBar('posc',top.map(x=>x.c.n.split(' ')[0].slice(0,9)),top.map(x=>Math.round(x.net)),v=>'$'+num(v/1000)+'k');
 return`<div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Período</label><input type="month" value="${ym}" data-cchg="ivaym"></div><div><label>Ver</label><select data-cchg="posf"><option value="">Todos los clientes</option><option value="pagar" ${f==='pagar'?'selected':''}>Solo con saldo a pagar</option><option value="favor" ${f==='favor'?'selected':''}>Solo con saldo a favor</option><option value="pend" ${f==='pend'?'selected':''}>Solo sin DDJJ presentada</option></select></div><div style="display:flex;align-items:flex-end"><button class="btn" data-cact="poscsv">⬆ Exportar</button></div></div></div>
 <div class="grid g6" style="margin-bottom:14px">${kpi('Débito fiscal total',ars(tD),all.length+' clientes')}${kpi('Crédito fiscal total',ars(tC))}${kpi('Retenciones y percepciones',ars(tR),'','up')}${kpi('A pagar en total',ars(tP),'suma de los saldos deudores','dn')}${kpi('Saldos a favor',ars(tF),'quedan para el próximo período','up')}${kpi('DDJJ presentadas',pres+' / '+all.length,pres===all.length?'mes cerrado':'faltan '+(all.length-pres),pres===all.length?'up':'dn')}</div>
 <div class="card"><h3>Débito y crédito fiscal de cada cliente · ${ym}</h3><div class="tw"><table><thead><tr><th>Cliente</th><th class="r">Ventas netas</th><th class="r">Débito fiscal</th><th class="r">Compras netas</th><th class="r">Crédito fiscal</th><th class="r">Saldo técnico</th><th class="r">Ret. y perc.</th><th class="r">A pagar / a favor</th><th>DDJJ</th></tr></thead><tbody>${rows.map(x=>{const dj=ddjjGet(x.c.id,'IVA',ym);return`<tr class="click" data-cact="posver" data-id="${x.c.id}"><td><b>${esc(x.c.n)}</b><br><small class="mut">${x.c.cuit}</small></td><td class="r">${ars(x.vNet)}</td><td class="r">${ars(x.deb)}</td><td class="r">${ars(x.cNet)}</td><td class="r">${ars(x.cre)}</td><td class="r">${ars(x.sal)}</td><td class="r">${x.ret?ars(x.ret):'—'}</td><td class="r"><b class="${x.net>0?'dn':'up'}">${ars(Math.abs(x.net))}</b><br><small class="mut">${x.net>0?'a pagar':'a favor'}</small></td><td>${dj?badge('Presentada','ok'):badge('Pendiente','warn')}</td></tr>`}).join('')||'<tr><td colspan="9" class="mut">Sin clientes para este filtro</td></tr>'}<tr><td><b>Totales (${rows.length})</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.vNet)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.deb)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.cNet)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.cre)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.sal)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.ret)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.net)))}</b></td><td></td></tr></tbody></table></div><p class="disc">Tocá un cliente para abrir su liquidación con los libros de IVA.</p></div>
 <div class="card" style="margin-top:14px"><h3>Mayores saldos a pagar del período</h3>${top.length?'<canvas id="posc" data-h="220"></canvas>':'<p class="mut">Ningún cliente tiene saldo a pagar este período.</p>'}</div>`;
}

/* ============ Declaraciones juradas simuladas ============ */
const DDJJ=[];let DJID=1;
const FORMS={IVA:['F.2002','IVA por actividad'],Ganancias:['F.713','Impuesto a las Ganancias – Sociedades'],IIBB:['CM03','Convenio Multilateral – Anticipo'],SUSS:['F.931','Aportes y contribuciones a la seguridad social'],Monotributo:['F.184','Recategorización de Monotributo']};
const ddjjGet=(cid,imp,ym)=>DDJJ.find(d=>d.cid===+cid&&d.imp===imp&&d.ym===ym);
function ddjjApply(c){
 if(c.tipo==='Monotributo')return['Monotributo'];
 if(c.tipo==='Persona humana')return['Ganancias'];
 const o=['IVA','IIBB','Ganancias'];if(c.emp>0)o.push('SUSS');return o;
}
function ddjjCalc(cid,imp,ym){
 const c=cl(cid);
 if(imp==='IVA'){const K=ivaCalc(cid,ym);
  return{importe:Math.max(K.net,0),favor:Math.max(-K.net,0),rub:[
   ['Rubro 1 · Débito fiscal',K.alV.map(a=>['Neto gravado '+a.al+'%',a.neto]).concat(K.alV.map(a=>['Débito fiscal '+a.al+'%',a.iva])),K.deb],
   ['Rubro 2 · Crédito fiscal',K.alC.map(a=>['Neto de compras '+a.al+'%',a.neto]).concat(K.alC.map(a=>['Crédito fiscal '+a.al+'%',a.iva])),K.cre],
   ['Rubro 3 · Saldo técnico',[['Débito fiscal del período',K.deb],['Crédito fiscal del período',-K.cre]],K.sal],
   ['Rubro 4 · Ingresos directos',[['Retenciones y percepciones sufridas',K.ret],['Saldo de libre disponibilidad anterior',K.slda]],K.ret+K.slda],
   ['Rubro 5 · Resultado',[['Saldo técnico',K.sal],['Ingresos directos',-(K.ret+K.slda)]],K.net]]};
 }
 if(imp==='IIBB'){const k=iibbCalc(cid);
  return{importe:Math.max(k.saldo,0),favor:Math.max(-k.saldo,0),rub:[
   ['Rubro 1 · Base imponible',[['Ingresos gravados del período',k.base]],k.base],
   ['Rubro 2 · Distribución por jurisdicción',k.rows.map(x=>[x.j+' · coef. '+num(x.coef*100,2)+'% · alíc. '+x.al+'%',x.imp]),k.tot],
   ['Rubro 3 · Deducciones',[['Retenciones y percepciones de IIBB',k.d.ret]],k.d.ret],
   ['Rubro 4 · Resultado',[['Impuesto determinado',k.tot],['Retenciones y percepciones',-k.d.ret]],k.saldo]]};
 }
 if(imp==='Ganancias'){const bs=balanceSyS(cid),ti=-sum(bs.filter(x=>x.t==='RP').map(x=>x.s)),te=sum(bs.filter(x=>x.t==='RN').map(x=>x.s)),rc=ti-te,base=Math.max(rc+S.pgAj,0),det=base*.35,ret=retSum(cid,ym,'Ganancias'),ant=det*.25,sal=det-ret-ant;
  return{importe:Math.max(sal,0),favor:Math.max(-sal,0),rub:[
   ['Rubro 1 · Resultado contable',[['Ingresos del ejercicio',ti],['Gastos del ejercicio',-te]],rc],
   ['Rubro 2 · Ajustes impositivos',[['Ajustes que aumentan o disminuyen la base',S.pgAj]],S.pgAj],
   ['Rubro 3 · Impuesto determinado',[['Resultado impositivo',base],['Alícuota 35%',det]],det],
   ['Rubro 4 · Pagos a cuenta',[['Anticipos ingresados',ant],['Retenciones de Ganancias',ret]],ant+ret],
   ['Rubro 5 · Resultado',[['Impuesto determinado',det],['Pagos a cuenta',-(ant+ret)]],sal]]};
 }
 if(imp==='SUSS'){const es=empleados(cid),br=sum(es.map(e=>{const a=e.bas*e.ant*LQ.antp/100;return e.bas+a+(e.bas+a)*LQ.pres/100})),ap=[['Jubilación',LQ.jub],['INSSJP',LQ.pami],['Obra social',LQ.os]],ta=sum(ap.map(x=>br*x[1]/100)),tc=br*LQ.patr/100;
  return{importe:ta+tc,favor:0,rub:[
   ['Rubro 1 · Nómina',[['Empleados declarados',es.length],['Remuneración bruta total',br]],br],
   ['Rubro 2 · Aportes del trabajador',ap.map(x=>[x[0]+' '+x[1]+'%',br*x[1]/100]),ta],
   ['Rubro 3 · Contribuciones patronales',[['Contribuciones '+LQ.patr+'%',tc]],tc],
   ['Rubro 4 · Total a ingresar',[['Aportes',ta],['Contribuciones',tc]],ta+tc]]};
 }
 const l=MONO.find(m=>m[0]===c.cat)||MONO[0],sug=MONO.find(m=>c.fac12<=m[1])||MONO[MONO.length-1],cuo=CCMA_CUOTA[sug[0]]||50000;
 return{importe:cuo,favor:0,rub:[
  ['Rubro 1 · Situación actual',[['Categoría declarada '+c.cat,l[1]],['Ingresos brutos de los últimos 12 meses',c.fac12]],c.fac12],
  ['Rubro 2 · Categoría que corresponde',[['Tope de la categoría '+sug[0],sug[1]]],sug[1]],
  ['Rubro 3 · Cuota mensual',[['Categoría '+sug[0],cuo]],cuo]]};
}
function ddjjPresentar(cid,imp,ym){
 if(ddjjGet(cid,imp,ym))return null;
 const k=ddjjCalc(cid,imp,ym),h=hash(cid+imp+ym);
 const d={id:DJID++,cid,imp,ym,form:FORMS[imp][0],importe:k.importe,favor:k.favor,rub:k.rub,ts:Date.now(),
  trans:String(100000000+h%899999999),vep:'',est:'Presentada',por:userN()};
 DDJJ.unshift(d);
 const pref={IVA:'IVA',IIBB:'IIBB',SUSS:'F.931',Monotributo:'Cuota Monotributo'}[imp];
 if(pref){const v=VEN.find(x=>x.cid===cid&&x.fecha.slice(0,7)===ym&&x.tipo.startsWith(pref));if(v)v.estado='Presentado'}
 logA('DDJJ presentada (simulada): '+FORMS[imp][0]+' · '+cl(cid).n+' · '+ym+' · '+ars(k.importe));
 return d;
}
function impDDJJ(){
 const cid=CL.find(c=>c.id===S.cidDJ)?S.cidDJ:CL[0].id,c=cl(cid),ym=S.ivaYM,aps=ddjjApply(c);
 const hist=DDJJ.filter(d=>!S.djF||d.cid===+S.djF).slice(0,30);
 const cards=aps.map(imp=>{const dj=ddjjGet(cid,imp,ym),k=dj||ddjjCalc(cid,imp,ym);
  return`<div class="card"><h3>${FORMS[imp][0]} ${dj?badge('Presentada','ok'):badge('Pendiente','warn')}</h3><p class="mut" style="margin:0 0 8px">${FORMS[imp][1]}</p><div class="stat"><span>${k.favor>0?'Saldo a favor':'Importe a ingresar'}</span><b class="${k.favor>0?'up':'dn'}">${ars(k.favor>0?k.favor:k.importe)}</b></div>${dj?`<div class="stat"><span>N° de transacción</span><b>${dj.trans}</b></div><div class="stat"><span>Presentada</span><b>${new Date(dj.ts).toLocaleString('es-AR')}</b></div>`:''}
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${dj?`<button class="btn" data-cact="djform" data-id="${dj.id}">Ver formulario</button><button class="btn" data-cact="djacuse" data-id="${dj.id}">Acuse de recibo</button>${dj.importe>0?`<button class="btn ok" data-cact="djvep" data-id="${dj.id}">${dj.vep?'Ver VEP':'Generar VEP'}</button>`:''}`:`<button class="btn gold pri" data-cact="djpres" data-imp="${imp}">Generar y presentar</button><button class="btn" data-cact="djprev" data-imp="${imp}">Previsualizar</button>`}</div></div>`}).join('');
 return`<div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Cliente</label><select data-cchg="djcid">${clOpts(cid)}</select></div><div><label>Período</label><input type="month" value="${ym}" data-cchg="ivaym"></div><div style="display:flex;align-items:flex-end;gap:8px"><button class="btn gold pri" data-cact="djall">Presentar todas las de este cliente</button><button class="btn" data-cact="djmes">Presentar el mes de todo el estudio</button></div></div><p class="disc">Demo: las presentaciones son simuladas y no se envían a ARCA. En la versión real se usan los servicios web con la clave fiscal del contribuyente.</p></div>
 <div class="grid g3" style="margin-bottom:14px">${cards||'<div class="card"><p class="mut">Este cliente no tiene declaraciones juradas configuradas.</p></div>'}</div>
 <div class="card"><h3>Declaraciones presentadas <span><select data-cchg="djf" style="max-width:240px"><option value="">Todos los clientes</option>${clOpts(S.djF)}</select></span></h3><div class="tw"><table><thead><tr><th>Presentada</th><th>Formulario</th><th>Cliente</th><th>Período</th><th class="r">Importe</th><th>N° transacción</th><th>VEP</th><th></th></tr></thead><tbody>${hist.map(d=>`<tr><td>${new Date(d.ts).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td><td><b>${d.form}</b><br><small class="mut">${d.imp}</small></td><td>${esc(cl(d.cid).n)}</td><td>${d.ym}</td><td class="r">${d.favor>0?'<span class="up">'+ars(d.favor)+' a favor</span>':ars(d.importe)}</td><td>${d.trans}</td><td>${d.vep?badge(d.vep,'ok'):'—'}</td><td><button class="btn sm" data-cact="djform" data-id="${d.id}">Formulario</button> <button class="btn sm" data-cact="djacuse" data-id="${d.id}">Acuse</button></td></tr>`).join('')||'<tr><td colspan="8" class="mut">Todavía no presentaste declaraciones juradas</td></tr>'}</tbody></table></div></div>`;
}
function djFormHTML(cid,imp,ym,d){
 const c=cl(cid),k=d||ddjjCalc(cid,imp,ym),F=FORMS[imp];
 return`<div class="rec" id="djdoc"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-bottom:2px solid var(--gold);padding-bottom:10px">
 <div><b style="font-size:17px">${F[0]}</b><br><small class="mut">${F[1]}</small></div>
 <div style="text-align:right"><b>${esc(c.n)}</b><br>CUIT ${c.cuit}<br><small class="mut">Período ${ym} · ${c.tipo}</small></div></div>
 ${k.rub.map(r=>`<h3 style="margin:14px 0 6px;font-size:13px">${r[0]}</h3><table><tbody>${r[1].map(l=>`<tr><td>${esc(l[0])}</td><td class="r">${typeof l[1]==='number'&&Math.abs(l[1])<1000&&Number.isInteger(l[1])?num(l[1]):ars(l[1])}</td></tr>`).join('')}<tr><td><b>Total ${esc(r[0].split('· ')[1]||'')}</b></td><td class="r"><b>${ars(r[2])}</b></td></tr></tbody></table>`).join('')}
 <div class="stat" style="margin-top:14px;border-top:2px solid var(--gold);padding-top:10px"><span style="font-size:15px"><b>${k.favor>0?'SALDO A FAVOR DEL CONTRIBUYENTE':'SALDO A INGRESAR'}</b></span><b style="font-size:17px" class="${k.favor>0?'up':'dn'}">${ars(k.favor>0?k.favor:k.importe)}</b></div>
 ${d?`<p class="mut" style="margin-top:10px">Presentada el ${new Date(d.ts).toLocaleString('es-AR')} · N° de transacción ${d.trans} · Usuario ${esc(d.por)}</p>`:'<p class="mut" style="margin-top:10px">Vista previa: todavía no fue presentada.</p>'}
 </div><p class="disc">Formulario ilustrativo de demostración: la estructura es simplificada y no reemplaza al aplicativo oficial de ARCA.</p>`;
}
Object.assign(ACT,{
 posver(d){S.cidIva=+d.id;S.tab.imp='iva';render()},
 posf(){},
 poscsv(){download('iva_por_cliente_'+S.ivaYM+'.csv',csv([['Cliente','CUIT','Ventas netas','Débito fiscal','Compras netas','Crédito fiscal','Saldo técnico','Retenciones','Saldo'],...ivaClientes().map(c=>{const k=ivaCalc(c.id,S.ivaYM);return[c.n,c.cuit,Math.round(k.vNet),Math.round(k.deb),Math.round(k.cNet),Math.round(k.cre),Math.round(k.sal),Math.round(k.ret),Math.round(k.net)]})]))},
 djpres(d){const cid=S.cidDJ||CL[0].id,dj=ddjjPresentar(cid,d.imp,S.ivaYM);if(!dj)return;render();modal('Declaración jurada presentada',djFormHTML(cid,d.imp,S.ivaYM,dj)+`<p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-cact="djacuse" data-id="${dj.id}">Ver acuse de recibo</button>${dj.importe>0?`<button class="btn ok" data-cact="djvep" data-id="${dj.id}">Generar VEP</button>`:''}<button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`)},
 djprev(d){const cid=S.cidDJ||CL[0].id;modal('Vista previa · '+FORMS[d.imp][0],djFormHTML(cid,d.imp,S.ivaYM,null)+`<p class="noprint"><button class="btn gold pri" data-cact="djpres" data-imp="${d.imp}">Presentar esta declaración</button> <button class="btn" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`)},
 djform(d){const dj=DDJJ.find(x=>x.id===+d.id);if(!dj)return;modal(dj.form+' · '+cl(dj.cid).n,djFormHTML(dj.cid,dj.imp,dj.ym,dj)+`<p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-cact="djacuse" data-id="${dj.id}">Acuse de recibo</button>${dj.importe>0?`<button class="btn ok" data-cact="djvep" data-id="${dj.id}">${dj.vep?'Ver VEP':'Generar VEP'}</button>`:''}<button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`)},
 djacuse(d){const dj=DDJJ.find(x=>x.id===+d.id);if(!dj)return;const c=cl(dj.cid);
  modal('Acuse de recibo',`<div class="rec" style="text-align:center"><div style="font-size:34px">✅</div><h2 style="margin:6px 0">Presentación aceptada</h2><p class="mut" style="margin:0 0 12px">Constancia de presentación de declaración jurada</p>
  <div style="text-align:left"><div class="stat"><span>Contribuyente</span><b>${esc(c.n)}</b></div><div class="stat"><span>CUIT</span><b>${c.cuit}</b></div><div class="stat"><span>Formulario</span><b>${dj.form} — ${FORMS[dj.imp][1]}</b></div><div class="stat"><span>Período fiscal</span><b>${dj.ym}</b></div><div class="stat"><span>Importe declarado</span><b>${dj.favor>0?ars(dj.favor)+' a favor':ars(dj.importe)}</b></div><div class="stat"><span>Fecha y hora</span><b>${new Date(dj.ts).toLocaleString('es-AR')}</b></div><div class="stat"><span>N° de transacción</span><b>${dj.trans}</b></div><div class="stat"><span>Presentada por</span><b>${esc(dj.por)}</b></div></div>
  <div class="pre" style="text-align:center;margin-top:12px">${String(dj.trans+hash(dj.trans)).padEnd(28,'0').slice(0,28).replace(/(.{4})/g,'$1 ')}</div></div>
  <p class="disc">Acuse simulado, sin validez fiscal.</p><p class="noprint"><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir acuse</button></p>`)},
 djvep(d){const dj=DDJJ.find(x=>x.id===+d.id);if(!dj)return;if(!dj.vep){dj.vep=String(7000000000+hash('vep'+dj.id+dj.trans)%999999999);logA('VEP generado: '+dj.vep+' · '+ars(dj.importe))}
  const c=cl(dj.cid),ven=iso(bizDay(addD(TODAY,3)));
  modal('Volante Electrónico de Pago (VEP)',`<div class="rec"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><div><b style="font-size:16px">VEP N° ${dj.vep}</b><br><small class="mut">${dj.form} · ${FORMS[dj.imp][1]}</small></div><div style="text-align:right"><b>${esc(c.n)}</b><br>CUIT ${c.cuit}</div></div><hr style="border:0;border-top:1px dashed var(--line);margin:12px 0">
  <div class="stat"><span>Período</span><b>${dj.ym}</b></div><div class="stat"><span>Importe a pagar</span><b style="font-size:18px">${ars(dj.importe)}</b></div><div class="stat"><span>Vence</span><b>${fd(ven)}</b></div><div class="stat"><span>Red de pago</span><b>Homebanking · Interbanking · Link · Pago Mis Cuentas</b></div>
  <div class="pre" style="text-align:center;margin-top:12px;letter-spacing:2px">|| ${dj.vep} || ${String(Math.round(dj.importe)).padStart(12,'0')} ||</div></div>
  <p class="disc">VEP simulado, sin validez para el pago.</p><p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel,'Hola, le enviamos el VEP N° '+dj.vep+' de '+dj.form+' período '+dj.ym+' por '+ars(dj.importe)+', vence el '+fd(ven)+'. '+S.brand.n)}">Enviar al cliente</a><button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>`);render()},
 djall(){const cid=S.cidDJ||CL[0].id;let n=0;ddjjApply(cl(cid)).forEach(i=>{if(ddjjPresentar(cid,i,S.ivaYM))n++});toast(n?n+' declaraciones juradas presentadas ✔':'Ya estaban todas presentadas');render()},
 djmes(){let n=0;CL.forEach(c=>ddjjApply(c).forEach(i=>{if(ddjjPresentar(c.id,i,S.ivaYM))n++}));toast(n?n+' declaraciones juradas presentadas en todo el estudio ✔':'El mes ya estaba cerrado');render()},
 ddjjiva(){const cid=cpId();S.cidDJ=cid;const dj=ddjjGet(cid,'IVA',S.ivaYM);if(dj)ACT.djform({id:dj.id});else ACT.djprev({imp:'IVA'})}
});
Object.assign(CHG,{
 posf(v){S.posF=v;render()},
 djcid(v){S.cidDJ=+v;render()},
 djf(v){S.djF=v;render()}
});
S.cidDJ=1;S.djF='';S.posF='';S.tab.imp='pos';


/* =====================================================================
   SISTEMA VB · ESTUDIO CONTABLE — núcleo v2
   Cartera de clientes + ficha por cliente, datos guardados en el navegador
   ===================================================================== */

/* ---------- Tipos de cliente (diferenciados por color) ---------- */
const TIPOS={
 'Monotributo':{k:'mono',l:'Monotributista',pl:'Monotributistas',c:'#a77bff'},
 'Responsable Inscripto':{k:'ri',l:'Responsable inscripto',pl:'Responsables inscriptos',c:'#4f9dff'},
 'Sociedad':{k:'soc',l:'Sociedad',pl:'Sociedades',c:'#4C8DF6'},
 'Persona humana':{k:'ph',l:'Persona humana (Ganancias y BP)',pl:'Personas humanas',c:'#2fbf8a'}
};
const tipoOf=c=>TIPOS[(c||{}).tipo]||TIPOS['Responsable Inscripto'];
const tBadge=c=>`<span class="badge tb-${tipoOf(c).k}">${tipoOf(c).l}${c.tipo==='Monotributo'&&c.cat?' · Cat. '+esc(c.cat):''}</span>`;
function iniciales(n){return String(n||'?').replace(/^(Dr\.|Dra\.|Lic\.|CPN|Ing\.)\s+/i,'').split(/\s+/).filter(w=>/^[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(w)&&!/^(S\.?A\.?|S\.?R\.?L\.?|S\.?A\.?S\.?|y|de|del|la|el|&)$/i.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?'}
const avatar=(c,sz)=>`<span class="cav" style="--tc:${tipoOf(c).c};${sz?`width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.36)}px`:''}">${esc(iniciales(c.n))}</span>`;
const PROVS=['Salta','Jujuy','Tucumán','Catamarca','Santiago del Estero','Córdoba','Buenos Aires','CABA','Santa Fe','Mendoza','San Juan','San Luis','La Rioja','Chaco','Formosa','Misiones','Corrientes','Entre Ríos','La Pampa','Neuquén','Río Negro','Chubut','Santa Cruz','Tierra del Fuego'];
const isReal=cid=>!!(CL.find(c=>c.id===+cid)||{}).real;
const fmtCuit=v=>{const d=String(v||'').replace(/\D/g,'');return d.length===11?d.slice(0,2)+'-'+d.slice(2,10)+'-'+d.slice(10):String(v||'').trim()};
const r2=n=>Math.round((+n||0)*100)/100;
const ars2=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n||0);
function pnum(v){v=String(v==null?'':v).trim().replace(/[$\s]/g,'');if(!v)return 0;if(/,/.test(v))v=v.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'');const n=parseFloat(v);return isNaN(n)?0:n}
function ymAdd(ym,n){let [y,m]=ym.split('-').map(Number);m+=n;while(m<1){m+=12;y--}while(m>12){m-=12;y++}return y+'-'+String(m).padStart(2,'0')}
const ymLbl=ym=>MESES[+ym.slice(5,7)-1].slice(0,3)+' '+ym.slice(0,4);
const ymLbl2=ym=>ym.slice(5,7)+'/'+ym.slice(0,4);
function lastMonths(n,end){end=end||S.ivaYM;const out=[];for(let i=n-1;i>=0;i--)out.push(ymAdd(end,-i));return out}
function ymRange(d,h){const out=[];if(d>h){const t=d;d=h;h=t}let m=d,i=0;while(m<=h&&i<36){out.push(m);m=ymAdd(m,1);i++}return out}
const hace=iso2=>{const d=Math.round((TODAY-pd(iso2))/864e5);return d<=0?'Hoy':d===1?'Ayer':'Hace '+d+' días'};

/* ---------- Tipos de comprobante (códigos de ARCA) ---------- */
const TCB={'001':['FC A','Factura A',1,'A'],'002':['ND A','Nota de débito A',1,'A'],'003':['NC A','Nota de crédito A',-1,'A'],
 '006':['FC B','Factura B',1,'B'],'007':['ND B','Nota de débito B',1,'B'],'008':['NC B','Nota de crédito B',-1,'B'],
 '011':['FC C','Factura C',1,'C'],'012':['ND C','Nota de débito C',1,'C'],'013':['NC C','Nota de crédito C',-1,'C'],
 '051':['FC M','Factura M',1,'M'],'081':['TF A','Tique factura A',1,'A'],'082':['TF B','Tique factura B',1,'B'],'083':['TQ','Tique',1,'B'],
 '201':['FCE A','Factura de crédito electrónica MiPyME A',1,'A'],'206':['FCE B','Factura de crédito electrónica MiPyME B',1,'B'],'211':['FCE C','Factura de crédito electrónica MiPyME C',1,'C']};
const tcInfo=tc=>TCB[tc]||TCB['001'];
const tcLetra=tc=>tcInfo(tc)[3];
const tcSg=tc=>tcInfo(tc)[2];
const CONDIVA={RI:'Responsable inscripto',MT:'Monotributista',EX:'Exento',CF:'Consumidor final',NR:'No responsable',NC:'No categorizado'};
const cbIva=x=>x.iva!=null?+x.iva:r2((+x.neto||0)*(+x.al||0)/100);
const cbPerc=x=>(+x.pIva||0)+(+x.pIibb||0)+(+x.pGan||0)+(+x.pAV||0);
const cbOtros=x=>(+x.iInt||0)+(+x.iComb||0)+(+x.otros||0);
const cbTot=x=>r2((+x.neto||0)+cbIva(x)+(+x.nng||0)+(+x.ex||0)+cbPerc(x)+cbOtros(x));
const cbNum=x=>(x.pv||'00001')+'-'+(x.nro||'00000000');
const cbComputa=x=>{const L=tcLetra(x.tc);return(L==='A'||L==='M')&&x.tiva!=='No computable'};
const tcBadge=x=>{const i=tcInfo(x.tc);return`<span class="tcb l${i[3]}${i[2]<0?' nc':''}" title="${x.tc} · ${i[1]}">${i[0]}</span>`};
const srcBadge=s=>badge(esc(s||'Sistema'),s==='Manual'?'gold':/ARCA/.test(s||'')?'info':s==='IA'?'gold':s==='E-commerce'?'ok':'info');
let CBID=1;
function cbNorm(x,c,k,i){
 if(x._n)return x;x._n=1;
 const venta=x.tp==='V',h=hash((x.f||'')+(x.cp||'')+c.id+k+i);
 if(!x.src){x.gen=true;x.src='ARCA'}
 if(!x.id)x.id=CBID++;else if(x.id>=CBID)CBID=x.id+1;
 const p=String(x.f||'').split('-');
 x.pv=x.pv||String(p[0]||'1').replace(/\D/g,'').padStart(5,'0').slice(-5);
 x.nro=x.nro||String(p[1]||'0').replace(/\D/g,'').padStart(8,'0').slice(-8);
 if(!x.tc){
  if(venta)x.tc=c.tipo==='Monotributo'?'011':(/consumidor/i.test(x.cp||'')||x.ciCp==='CF'?'006':'001');
  else if(c.tipo==='Monotributo')x.tc=h%3===0?'011':'006';
  else x.tc=x.gen&&h%7===0?'011':'001';
 }
 if(tcLetra(x.tc)==='C'||(!venta&&x.gen&&c.tipo==='Monotributo'))x.al=0;
 if(x.ciCp==null)x.ciCp=venta?(/consumidor/i.test(x.cp||'')?'CF':'RI'):(tcLetra(x.tc)==='C'?'MT':'RI');
 if(x.iva==null)x.iva=r2((+x.neto||0)*(+x.al||0)/100);
 ['nng','ex','pIva','pIibb','pGan','pAV','iInt','iComb','otros'].forEach(f=>{if(x[f]==null)x[f]=0});
 if(x.gen&&!venta&&c.tipo!=='Monotributo'){
  if(h%4===0){x.pIibb=Math.round(x.neto*.025);x.pIibbJur=c.prov||'Salta'}
  if(h%5===0&&tcLetra(x.tc)==='A')x.pIva=Math.round(x.neto*.03);
  if(/Servicios/i.test(x.cp||'')&&h%3===0)x.nng=Math.round(x.neto*.06);
 }
 if(!x.aut){x.aut='CAE';x.cae=x.cae||('7'+String(hash('cae'+x.pv+x.nro+c.id)).padStart(13,'0')).slice(0,14)}
 x.act=x.act||c.act||'';
 if(!venta){x.tiva=x.tiva||'Directo';x.imput=x.imput||(/Servicios/i.test(x.cp||'')?'Prestaciones de servicios':'Bienes en general');x.cta=x.cta||(/Servicios/i.test(x.cp||'')?'5.2.04':'1.1.04')}
 else x.cta=x.cta||'4.1.01';
 return x;
}

/* ---------- Generadores: los clientes reales nunca reciben datos inventados ---------- */
const _cbV2=comprobantes;
comprobantes=function(cid,ym){
 const key=cid+'|'+ym;
 if(!COMP[key]&&isReal(cid))COMP[key]={v:[],c:[],_sc:1};
 const o=_cbV2(cid,ym),c=CL.find(x=>x.id===+cid)||{id:cid};
 o.v.forEach((x,i)=>cbNorm(x,c,'v',i));o.c.forEach((x,i)=>cbNorm(x,c,'c',i));
 if(!o._sc){o._sc=1;
  if(c.tipo==='Monotributo'&&!c.real&&c.fac12){[['v',.8+(hash(cid+ym)%40)/100],['c',.35+(hash('c'+cid+ym)%25)/100]].forEach(([t,f])=>{const gen=o[t].filter(x=>x.gen),s=sum(gen.map(x=>x.neto));
   if(s>0){const target=c.fac12/12*f,k=target/s;gen.forEach(x=>{x.neto=Math.round(x.neto*k/100)*100;x.iva=0;if(t==='c'){x.pIva=0;x.pIibb=0;x.nng=0}})}})}
 }
 return o;
};
const _asV2=asientos;asientos=function(cid){if(!AS[cid]&&isReal(cid))AS[cid]=[];return _asV2(cid)};
const _empV2=empleados;empleados=function(cid){if(!EMPL[cid]&&isReal(cid))EMPL[cid]=[];return _empV2(cid)};
const _ibV2=iibbData;iibbData=function(cid){if(!IIBBD[cid]&&isReal(cid)){const c=cl(cid),j=JURIS.find(x=>x[0]===c.prov);IIBBD[cid]={ret:0,rows:[{j:c.prov||'Salta',al:j?j[1]:3.5,ing:1,gas:1}]}}return _ibV2(cid)};
const _axV2=arcaExtras;arcaExtras=function(cid,ym){const k=cid+'|'+ym;if(!ARCAX[k]&&isReal(cid))ARCAX[k]={v:[],c:[]};return _axV2(cid,ym)};
ivaPorAl=function(list){const m={};list.forEach(x=>{const k=+x.al||0;m[k]=m[k]||{neto:0,iva:0,n:0,items:[]};m[k].neto+=+x.neto||0;m[k].iva+=cbIva(x);m[k].n++;m[k].items.push(x)});return Object.keys(m).map(Number).sort((a,b)=>a-b).map(k=>({al:k,neto:r2(m[k].neto),iva:r2(m[k].iva),n:m[k].n,items:m[k].items}))};

/* ---------- Percepciones de las facturas de compra = retenciones/percepciones sufridas ---------- */
IMPS.push(['Act. varias','Percepción de actividades varias (municipal)']);
function retDerived(cid,ym,imp){
 const out=[],keys=ym?[cid+'|'+ym]:Object.keys(COMP).filter(k=>k.split('|')[0]===String(cid));
 keys.forEach(k=>{const m=k.split('|')[1];const o=ym?comprobantes(cid,m):COMP[k];if(!o)return;
  o.c.forEach(x=>[['pIva','IVA'],['pIibb','IIBB'],['pGan','Ganancias'],['pAV','Act. varias']].forEach(([f,n])=>{const v=+x[f]||0;if(!v||(imp&&imp!==n))return;
   out.push({id:'d'+x.id+f,cid:+cid,tipo:'Percepción',imp:n,jur:f==='pIibb'?(x.pIibbJur||''):'',ag:x.cp,cuit:x.cuitCp||'',cbte:cbNum(x),cert:'—',fecha:x.fe||(m+'-01'),monto:v,est:'Contabilizada',src:'Factura de compra',der:true,cbid:x.id})}))});
 return out;
}

/* ---------- Configuración y datos nuevos ---------- */
const CFG={v3:1,mode:'ejemplo',mods:{banco:true,sue:true,ecom:true,inv:true,sitio:true},tasaRes:4,hora:'06:00',lastSync:Date.now()-5*3600e3};
const PAGOS=[];const HAC=[];let NOTIFREAD={};
S.view='inicio';S.ctx=null;S.cv='resumen';S.rg={d:null,h:null};S.cbF={q:'',tc:'',src:''};S.lq={};S.cart2={q:'',f:{}};S.bdj={t:'',q:''};S.ag={mode:'mes',y:TODAY.getFullYear(),m:TODAY.getMonth(),d:TODAYISO,who:'',tag:'',show:''};S.rpt={tipo:'mensual',sel:{},gen:[]};S.cfgTab='estudio';S.sctTab='venc';S.dfeTema='';

/* ---------- Guardado en el navegador ---------- */
const LSKEY='vb_ctb_v1';
function snapshot(){
 const comp={};Object.keys(COMP).forEach(k=>{const o=COMP[k],cid=+k.split('|')[0];if(isReal(cid)||o._dirty||o.v.some(x=>!x.gen)||o.c.some(x=>!x.gen))comp[k]=o});
 return{ver:2,X:{CJ,RH,CB,XI:XINIT},day:TODAYISO,ts:Date.now(),
  A:{CL,VEN,FACT,DOCS,TASKS,APPT,DFE,RET,DDJJ,ORD,LEADS,LOGA,USERS,SERV,PAGOS,HAC,STAFF,IAI:IA.items.map(x=>Object.assign({},x,{url:null}))},
  O:{AS,COMP:comp,EMPL,IIBBD,ARCAX,ARCAIMP,PF,ECS,BANK,CARD,LIQ,AJ,INFPOST,SLD,CONVSEL,INTERB,LQ,CFG,PERMS:PERM.sec,BRAND:S.brand,MUNI:S.muni,NOTIFREAD},
  N:{NEXTCL,VID,FID,DID,OID,LID,RTID,DJID,CBID,IANID:IA.nid,IAAUTO:IA.auto,PGAJ:S.pgAj,IPC:S.ipc,APIKEY:API.key}};
}
function restore(sn){
 if(sn.X)modRestore(sn.X);
 const A=sn.A||{},O=sn.O||{},N=sn.N||{};
 const sa=(a,v)=>{if(Array.isArray(v)){a.length=0;v.forEach(x=>a.push(x))}};
 sa(CL,A.CL);sa(VEN,A.VEN);sa(FACT,A.FACT);sa(DOCS,A.DOCS);sa(TASKS,A.TASKS);sa(APPT,A.APPT);sa(DFE,A.DFE);sa(RET,A.RET);sa(DDJJ,A.DDJJ);sa(ORD,A.ORD);sa(LEADS,A.LEADS);sa(LOGA,A.LOGA);sa(USERS,A.USERS);sa(SERV,A.SERV);sa(PAGOS,A.PAGOS);sa(HAC,A.HAC);sa(STAFF,A.STAFF);
 if(Array.isArray(A.IAI))IA.items=A.IAI;
 const so=(o,v)=>{if(v&&typeof v==='object'){Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,v)}};
 so(AS,O.AS);so(COMP,O.COMP);so(EMPL,O.EMPL);so(IIBBD,O.IIBBD);so(ARCAX,O.ARCAX);so(ARCAIMP,O.ARCAIMP);so(PF,O.PF);so(ECS,O.ECS);so(BANK,O.BANK);so(CARD,O.CARD);so(LIQ,O.LIQ);so(AJ,O.AJ);so(INFPOST,O.INFPOST);so(SLD,O.SLD);so(CONVSEL,O.CONVSEL);so(INTERB,O.INTERB);so(LQ,O.LQ);
 if(O.CFG){Object.assign(CFG,O.CFG);CFG.mods=O.CFG.v3?Object.assign({banco:true,sue:true,ecom:true,inv:true,sitio:true},O.CFG.mods||{}):{banco:true,sue:true,ecom:true,inv:true,sitio:true};CFG.v3=1}
 if(O.PERMS)so(PERM.sec,O.PERMS);if(O.BRAND)S.brand=O.BRAND;if(O.MUNI)S.muni=O.MUNI;NOTIFREAD=O.NOTIFREAD||{};
 if(N.NEXTCL)NEXTCL=N.NEXTCL;if(N.VID)VID=N.VID;if(N.FID)FID=N.FID;if(N.DID)DID=N.DID;if(N.OID)OID=N.OID;if(N.LID)LID=N.LID;if(N.RTID)RTID=N.RTID;if(N.DJID)DJID=N.DJID;if(N.CBID)CBID=N.CBID;
 if(N.IANID)IA.nid=N.IANID;if(N.IAAUTO!=null)IA.auto=N.IAAUTO;if(N.PGAJ!=null)S.pgAj=N.PGAJ;if(N.IPC!=null)S.ipc=N.IPC;if(N.APIKEY)API.key=N.APIKEY;
}
let _svT=null,_svErr=false;
function save(now){
 clearTimeout(_svT);
 const f=()=>{try{localStorage.setItem(LSKEY,JSON.stringify(snapshot()));_svErr=false}catch(e){if(!_svErr){_svErr=true;toast('No se pudo guardar en este navegador ('+(e&&/quota/i.test(e.name+e.message)?'espacio lleno':'almacenamiento bloqueado')+'). Descargá una copia de seguridad.')}}};
 if(now)f();else _svT=setTimeout(f,350);
}
function loadSaved(){try{const t=localStorage.getItem(LSKEY);if(!t)return false;const sn=JSON.parse(t);if(!sn||sn.ver!==2)return false;restore(sn);return true}catch(e){return false}}
window.addEventListener('beforeunload',()=>{try{save(true)}catch(e){}});
function wipeAll(){
 [CL,VEN,FACT,DOCS,TASKS,APPT,DFE,RET,DDJJ,ORD,LEADS,PAGOS,HAC].forEach(a=>a.length=0);
 IA.items=[];modReset();
 [AS,COMP,EMPL,IIBBD,ARCAX,ARCAIMP,PF,ECS,BANK,CARD,LIQ,AJ,INFPOST,SLD,CONVSEL,INTERB].forEach(o=>Object.keys(o).forEach(k=>delete o[k]));
 NOTIFREAD={};CFG.mode='limpio';CFG.lastSync=0;NEXTCL=1;
 S.ctx=null;S.view='inicio';S.lq={};S.rpt.gen=[];S.rpt.sel={};
 logA('Inicio en limpio: se borraron los datos de ejemplo');
 save(true);
}

/* ---------- Vencimientos por terminación de CUIT ---------- */
function vencRules(c,y,m){
 const ti=termIdx(c),dg=+String(c.cuit).slice(-1),g3=dg<=3?0:dg<=6?1:2,L=[];
 if(c.tipo==='Monotributo'){L.push(['Cuota Monotributo',20]);if(m===1||m===7)L.push(['Recategorización Monotributo',5])}
 else{
  if(c.tipo!=='Persona humana'){L.push(['IVA – DDJJ y pago',TERM_DAY.IVA[ti]]);L.push(['IIBB – anticipo',TERM_DAY.IIBB[ti]])}
  if(c.tipo==='Persona humana'||c.tipo==='Responsable Inscripto')L.push(['Aportes autónomos / anticipos',[5,6,7][g3]]);
  if((c.tipo==='Persona humana'||c.tipo==='Responsable Inscripto')&&[1,3,7,9,11].includes(m))L.push(['Anticipo Ganancias / BP personas humanas',[13,14,15][g3]]);
  if((c.tipo==='Persona humana'||c.tipo==='Responsable Inscripto')&&m===5)L.push(['DDJJ Ganancias y Bienes Personales',11+ti]);
  if(c.tipo==='Sociedad'){const cm=(+(c.cierre||12)-1+5)%12;if(m===cm)L.push(['DDJJ Ganancias sociedades',13+ti])}
 }
 if(c.emp>0)L.push(['F.931 – Cargas sociales',[9,10,11][g3]]);
 return L.map(([tipo,day])=>({tipo,fecha:iso(bizDay(new Date(y,m,day)))}));
}
function ensureVen(c,from,to){
 for(let k=from;k<=to;k++){const b=new Date(TODAY.getFullYear(),TODAY.getMonth()+k,1);
  vencRules(c,b.getFullYear(),b.getMonth()).forEach(r=>{if(!VEN.some(v=>v.cid===c.id&&v.tipo===r.tipo&&v.fecha.slice(0,7)===r.fecha.slice(0,7)))VEN.push({id:VID++,cid:c.id,tipo:r.tipo,fecha:r.fecha,estado:!c.real&&r.fecha<TODAYISO?'Presentado':'Pendiente'})})}
 VEN.sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0);
}
function regenVen(c){for(let i=VEN.length-1;i>=0;i--){const v=VEN[i];if(v.cid===c.id&&v.fecha>=TODAYISO&&v.estado==='Pendiente')VEN.splice(i,1)}ensureVen(c,0,3)}
const venEst=v=>v.estado==='Pendiente'&&v.fecha<TODAYISO?'Vencido':v.estado;

/* ---------- Ajustes de datos de ejemplo y normalización ---------- */
const TEMAS=['Intimaciones','Requerimientos','Notificaciones','Fiscalizaciones','Fiscalización Virtual','Sumarios','Recursos','Inducción','Avisos','Otros organismos','Factura de Crédito Electrónica','Libro de sueldos digital'];
const TEMA_URG={Intimaciones:'bad',Requerimientos:'bad',Sumarios:'bad',Fiscalizaciones:'bad','Fiscalización Virtual':'warn',Recursos:'warn',Inducción:'warn',Notificaciones:'info',Avisos:'info','Otros organismos':'info','Factura de Crédito Electrónica':'warn','Libro de sueldos digital':'info'};
function normalizeAll(){
 CL.forEach(c=>{const r=rng(c.id*59);
  if(!c.real){c.prov=c.prov||'Salta';c.loc=c.loc||'Salta Capital';
   c.dom=c.dom||['Av. Belgrano','Caseros','España','Alvarado','Mitre','Av. San Martín','Zuviría','Balcarce'][c.id%8]+' '+(100+Math.floor(r()*1800));
   c.act=c.act||String(c.det||'').split('·').slice(1).join('·').trim()||'Actividad principal';
   c.alta=c.alta||iso(new Date(TODAY.getFullYear()-2-Math.floor(r()*12),Math.floor(r()*12),1+Math.floor(r()*27)));
   if(c.tipo==='Sociedad'&&!c.cierre)c.cierre=['12','06','03','09'][c.id%4];
   if(c.clave==null)c.clave=c.id!==9;
   if(!c.sync)c.sync=CFG.lastSync;}
  if(c.tipo==='Monotributo'&&!c.cat)c.cat='A';
  if(c.serv==null)c.serv=[];
 });
 DFE.forEach(x=>{if(!x.tema)x.tema=/Requerimiento/.test(x.t)?'Requerimientos':/Intimaci/.test(x.t)?'Intimaciones':/Aviso/.test(x.t)?'Avisos':'Notificaciones'});
 CL.forEach(c=>ensureVen(c,c.real?0:-1,3));
}
function djVenTipo(imp){return{IVA:'IVA',IIBB:'IIBB',SUSS:'F.931',Monotributo:'Cuota Monotributo'}[imp]}
function djVen(cid,imp,ym){const pref=djVenTipo(imp);if(!pref)return null;const m=imp==='Monotributo'?ym:ymAdd(ym,1);return VEN.find(v=>v.cid===+cid&&v.fecha.slice(0,7)===m&&v.tipo.startsWith(pref))||null}
function djPresentada(cid,imp,ym){if(ddjjGet(cid,imp,ym))return true;const v=djVen(cid,imp,ym);return!!(v&&v.estado==='Presentado')}
ddjjPresentar=function(cid,imp,ym){
 if(ddjjGet(cid,imp,ym))return null;
 const k=ddjjCalc(cid,imp,ym),h=hash(cid+imp+ym);
 const d={id:DJID++,cid:+cid,imp,ym,form:FORMS[imp][0],importe:k.importe,favor:k.favor,rub:k.rub,ts:Date.now(),trans:String(100000000+h%899999999),vep:'',est:'Presentada',por:userN()};
 DDJJ.unshift(d);
 const v=djVen(cid,imp,ym);if(v)v.estado='Presentado';
 logA('DDJJ presentada (simulada): '+FORMS[imp][0]+' · '+cl(cid).n+' · '+ym+' · '+ars(k.importe));
 return d;
};
function seedExtras(){
 // historial de DDJJ ya presentadas y pagos (solo clientes de ejemplo)
 CL.filter(c=>!c.real).forEach(c=>{
  VEN.filter(v=>v.cid===c.id&&v.fecha<TODAYISO&&v.estado==='Presentado').forEach(v=>{
   const imp=/^IVA/.test(v.tipo)?'IVA':/^IIBB/.test(v.tipo)?'IIBB':/^F\.931/.test(v.tipo)?'SUSS':null;if(!imp)return;
   const ym=ymAdd(v.fecha.slice(0,7),-1);if(ddjjGet(c.id,imp,ym))return;
   const k=ddjjCalc(c.id,imp,ym),h=hash('h'+c.id+imp+ym);
   const d={id:DJID++,cid:c.id,imp,ym,form:FORMS[imp][0],importe:k.importe,favor:k.favor,rub:k.rub,ts:pd(v.fecha).getTime()-864e5*(1+h%3),trans:String(100000000+h%899999999),vep:'',est:'Presentada',por:'Histórico'};
   DDJJ.push(d);
   if(d.importe>0&&h%6!==0)PAGOS.push({id:'p'+d.id,cid:c.id,kind:'ddjj',djid:d.id,monto:d.importe,fecha:v.fecha});
  });
 });
 // más temas en el Domicilio Fiscal Electrónico
 const extra=[[13,'Inducción','Inconsistencias detectadas entre ventas declaradas y facturación emitida',3,10],[4,'Fiscalización Virtual','Requerimiento de documentación respaldatoria de compras',2,7],[11,'Factura de Crédito Electrónica','Aceptación tácita de facturas de crédito electrónicas MiPyME',1,15],[1,'Libro de sueldos digital','Recordatorio: presentación del Libro de Sueldos Digital',5,10],[2,'Avisos','Recategorización de enero: revisá tus parámetros',6,20],[7,'Notificaciones','Constancia de inscripción actualizada',8,30]];
 extra.forEach(([cid,tema,t,d,pl])=>{if(CL.some(c=>c.id===cid))DFE.push({id:DFE.length+1,cid,t,f:iso(addD(TODAY,-d)),plazo:pl,leida:false,tema})});
 // liquidaciones de hacienda de ejemplo (productor agropecuario)
 if(CL.some(c=>c.id===7)){const cons=[['Consignataria del Norte S.A.','30-70110220-0'],['Frigorífico Güemes S.A.','30-62233445-0']].map(a=>[a[0],mkCuit(a[1])]);
  [[-48,'Novillos',42,19320,2650],[-33,'Vacas',35,15400,1980],[-19,'Terneros',60,10800,3120],[-6,'Novillitos',38,14440,2890]].forEach(([d,cat,cab,kg,pkg],i)=>{const br=kg*pkg,com=Math.round(br*.04),iva=Math.round(br*.105),per=Math.round(br*.01);HAC.push({id:i+1,cid:7,fecha:iso(addD(TODAY,d)),nro:'LH-0003-'+String(1201+i).padStart(8,'0'),tipo:i%2?'Liquidación de compra directa':'Liquidación de consignación',cp:cons[i%2][0],cuit:cons[i%2][1],cat,cab,kg,pkg,bruto:br,gastos:com,iva,perc:per,neto:br-com+iva-per})})}
}

/* ---------- Permisos por área y módulos activables ---------- */
const AREAS=[['inicio','Inicio y bandeja de entrada'],['cartera','Ver la cartera y la ficha de cada cliente'],['clientes_edit','Agregar y editar clientes'],['comprobantes','Ventas y compras (cargar comprobantes)'],['ia','Carga de facturas con foto (IA)'],['impuestos','Liquidaciones de impuestos'],['ddjj','Declaraciones juradas'],['ret','Retenciones y percepciones'],['arca','Datos de ARCA (SCT, CCMA, DFE, Registral, Portal IVA)'],['cont','Contabilidad y papeles de trabajo'],['docs','Documentos'],['agenda','Agenda de vencimientos y tareas'],['hon','Honorarios y cobranzas'],['reportes','Reportes con tu marca'],['posiva','IVA de la cartera'],['avance','Avance del mes'],['portal','Vista del cliente'],['banco','Conciliación bancaria'],['sue','Sueldos'],['ecom','E-commerce'],['inv','Inversiones en bolsa'],['sitio','Sitio público']];
const SECDEF2=['inicio','cartera','clientes_edit','comprobantes','ia','ret','arca','docs','agenda','hon','reportes','avance','banco','sue'];
const MODAREA={banco:'Conciliación bancaria',sue:'Sueldos',ecom:'E-commerce',inv:'Inversiones en bolsa',sitio:'Sitio público'};
function permDefaults(){Object.keys(PERM.sec).forEach(k=>delete PERM.sec[k]);AREAS.forEach(a=>PERM.sec[a[0]]=SECDEF2.includes(a[0]))}
permDefaults();
const VAREA={inicio:'inicio',bandeja:'inicio',mono:'cartera',ri:'cartera',soc:'cartera',ph:'cartera',todos:'cartera',cliente:'cartera',agenda:'agenda',posiva:'posiva',avance:'avance',hon:'hon',reportes:'reportes',api:'admin',config:'admin',mkt:'inv',sitio:'sitio',
 cart:'inv',perf:'inv',ia:'ia',ecom:'ecom',banco:'banco',sue:'sue',imp:'impuestos',cont:'cont',ret:'ret',ventas:'comprobantes',docs:'docs',arca:'arca',papeles:'cont',portal:'portal',venc:'agenda',tareas:'agenda',cli:'cartera',dash:'inicio',usr:'admin',cfg:'admin',rep:'reportes'};
const CVAREA={resumen:'cartera',ventas:'comprobantes',compras:'comprobantes',ia:'ia',mono:'impuestos',iva:'impuestos',iibb:'impuestos',gan:'impuestos',ret:'ret',ddjj:'ddjj',ccma:'arca',dfe:'arca',hac:'arca',portaliva:'arca',sct:'arca',registral:'arca',cont:'cont',papeles:'cont',docs:'docs',reporte:'reportes',portal:'portal',banco:'banco',sue:'sue',ecom:'ecom',inv:'inv',perf:'inv'};
let areaOnF=a=>!MODAREA[a]||!!CFG.mods[a];const areaOn=a=>areaOnF(a);
function canA(a){if(!areaOn(a))return false;if(S.role==='admin')return true;if(S.role!=='sec')return false;if(a==='admin')return false;return!!PERM.sec[a]}
can=function(v){if(v==='cliente')return canA('cartera');return canA(VAREA[v]||'admin')};
let modOffF=null;const modOff=a=>modOffF?modOffF(a):`<div class="card" style="max-width:600px;margin:30px auto;text-align:center"><div style="font-size:38px">🧩</div><h2>Módulo desactivado</h2><p class="mut">${esc(MODAREA[a]||'Este módulo')} no está activo en este estudio.${S.role==='admin'?' Lo podés activar en Configuración → Módulos.':' Pedile al administrador que lo active.'}</p>${S.role==='admin'?'<button class="btn gold pri" data-cact="cfgmods">Ir a Módulos</button>':''}</div>`;

/* ---------- Navegación: cartera y ficha del cliente ---------- */
const NAVC=[['General'],['inicio','Inicio','🏠'],['bandeja','Bandeja de entrada','📥'],['agenda','Agenda de vencimientos','🗓️'],
 ['Cartera'],['mono','Monotributistas','dot:#a77bff'],['ri','Responsables inscriptos','dot:#4f9dff'],['soc','Sociedades','dot:#4C8DF6'],['ph','Personas humanas','dot:#2fbf8a'],['todos','Todos los clientes','👥'],
 ['Para tu estudio'],['posiva','IVA de la cartera','🧾'],['avance','Avance del mes','🗂️'],['hon','Honorarios y cobranzas','💳'],['reportes','Reportes con tu marca','🎨'],['api','API para empresas','🔌'],
 ['Extras'],['mkt','Mercado en vivo','📈'],['sitio','Sitio público','🌐'],
 ['Sistema'],['auditoria','Auditoría','🛡️'],['config','Configuración','⚙️']];
function navCliente(c){
 const t=c.tipo,mono=t==='Monotributo',soc=t==='Sociedad',ri=t==='Responsable Inscripto',iva=ri||soc;
 return[['General'],['resumen','Resumen','📋'],
  ['Comprobantes'],['ventas','Ventas (emitidos)','📤'],['compras','Compras (recibidos)','📥'],['ia','Carga con foto (IA)','🤖'],
  ['Impuestos'],...(mono?[['mono','Monotributo','dot:#a77bff']]:[]),...(iva?[['iva','Liquidación de IVA','🧾'],['iibb','Ingresos Brutos','🏷️']]:[]),...(!mono?[['gan','Ganancias','📊']]:[]),['ret','Retenciones y percepciones','🧮'],['ddjj','Declaraciones juradas','📝'],
  ['Datos de ARCA'],...(!soc?[['ccma','CCMA','💳']]:[]),['dfe','Domicilio Fiscal Electrónico','✉️'],['hac','Liquidaciones de hacienda','🐄'],['ventas','Mis Comprobantes','🗃️','alias'],...(iva?[['portaliva','Portal IVA','📗']]:[]),['sct','Sistema de Cuentas Tributarias','🏛️'],['registral','Sistema Registral','🗂️'],
  ['Herramientas'],...(iva?[['cont','Contabilidad','📒'],['papeles','Papeles de trabajo','📑']]:[]),['docs','Documentos','📁'],['reporte','Reporte mensual','🎨'],['portal','Vista del cliente','🔐'],
  ['Extras'],...(iva?[['banco','Conciliación bancaria','🏦']]:[]),...(c.emp>0?[['sue','Sueldos','💼']]:[]),...(iva?[['ecom','E-commerce','🛍️']]:[]),...(c.inv?[['inv','Inversiones','💹']]:[])];
}
const navIco=i=>String(i).startsWith('dot:')?`<i class="ndot" style="background:${i.slice(4)}"></i>`:i;
buildNav=function(){
 const out=[];let hdr=null;
 if(S.view==='cliente'&&S.ctx){
  const c=cl(S.ctx),cnt=cliCounts(c);
  out.push(`<a class="back" data-cact="go" data-v="${tipoOf(c).k}"><span>‹</span>${esc(tipoOf(c).pl)}</a><div class="cli-h">${avatar(c,36)}<div><b>${esc(c.n)}</b><small>${c.cuit}</small>${tBadge(c)}</div></div>`);
  navCliente(c).forEach(n=>{if(n.length===1){hdr=n[0];return}if(!canA(CVAREA[n[0]]))return;if(hdr){out.push(`<div class="grp">${hdr}</div>`);hdr=null}
   const b=n[3]?'':(cnt[n[0]]?`<span class="badge b-${cnt[n[0]][1]}">${cnt[n[0]][0]}</span>`:'');
   out.push(`<a data-cact="cgo" data-v="${n[0]}" class="${S.cv===n[0]&&!n[3]?'on':''}"><span>${navIco(n[2])}</span>${n[1]}${b}</a>`)});
 }else{
  const bc=bandejaItems().filter(x=>!x.read).length;
  NAVC.forEach(n=>{if(n.length===1){hdr=n[0];return}if(!can(n[0]))return;if(hdr){out.push(`<div class="grp">${hdr}</div>`);hdr=null}
   const cnt=n[0]==='bandeja'&&bc?`<span class="badge b-bad">${bc}</span>`:['mono','ri','soc','ph'].includes(n[0])?`<span class="nc">${CL.filter(c=>tipoOf(c).k===n[0]).length}</span>`:n[0]==='todos'?`<span class="nc">${CL.length}</span>`:'';
   out.push(`<a data-cact="go" data-v="${n[0]}" class="${S.view===n[0]?'on':''}"><span>${navIco(n[2])}</span>${n[1]}${cnt}</a>`)});
 }
 $('#ctb-nav').innerHTML=out.join('');
 $('#ctb-nCount').textContent=bandejaItems().filter(x=>!x.read).length;
 const u=USERS.find(x=>x.r===S.role);if(u){$('#ctb-chipAv').textContent=u.ini;$('#ctb-chipName').textContent=u.n+(u.r==='sec'?' · Secretaria':' · Admin')}
 const md=$('#ctb-modeChip');if(md){md.textContent=CFG.mode==='limpio'?'Mis datos':'Datos de ejemplo';md.className='modechip '+(CFG.mode==='limpio'?'real':'demo')}
};
function cliCounts(c){
 const o={},dfe=DFE.filter(x=>x.cid===c.id&&!x.leida).length,ia=IA.items.filter(x=>x.cid===c.id&&(x.estado==='Revisar'||x.estado==='Admin')).length,sc=sctCalc(c);
 if(dfe)o.dfe=[dfe,'bad'];if(ia)o.ia=[ia,'warn'];if(sc.ddjj.length)o.ddjj=[sc.ddjj.length,'warn'];if(sc.vencida>0)o.sct=['$','bad'];
 if(c.tipo==='Monotributo'){const m=monoCalc(c);if(m.pct>=75)o.mono=[Math.round(m.pct)+'%',m.pct>=100?'bad':'warn']}
 return o;
}
render=function(){
 CH=[];
 if(!S.role){if(!document.body.classList.contains('pub'))showLogin();return}
 if(S.view==='cliente'&&(!S.ctx||!CL.some(c=>c.id===S.ctx))){S.view='inicio';S.ctx=null}
 document.body.classList.toggle('inctx',S.view==='cliente');
 let html;
 try{html=can(S.view)&&V[S.view]?V[S.view]():denied()}
 catch(e){console.error(e);html=`<div class="card" style="max-width:640px;margin:30px auto;text-align:center"><div style="font-size:36px">⚠️</div><h2>No se pudo mostrar esta pantalla</h2><p class="mut">${esc(e&&e.message||e)}</p><button class="btn gold pri" data-cact="go" data-v="inicio">Volver al inicio</button></div>`}
 $('#ctb-view').innerHTML=html;buildNav();
 if(S.view==='cliente'&&S.cv==='inv'&&S.tab.cart==='ord')ordPreview();
 runCharts();save();
};
function goView(v){$('#ctb-side').classList.remove('open');closeModal();S.view=V[v]?v:'inicio';S.ctx=null;if(location.hash!=='#'+S.view)history.replaceState(null,'','#'+S.view);render();window.scrollTo(0,0)}
function setCtxAll(cid){S.cidIva=S.cidCont=S.cidSue=S.cidBanco=S.cidRet=S.cidDJ=S.cidEc=S.cidPf=S.cidPortal=S.cidArca=S.perfSel=cid;S.cidDoc=String(cid);IA.cid=cid}
function goC(cid,cv){cid=+cid;$('#ctb-side').classList.remove('open');closeModal();if(!cid||!CL.some(c=>c.id===cid))return goView('todos');
 if(S.ctx!==cid){S.rg={d:null,h:null};S.cbF={q:'',tc:'',src:''}}
 S.ctx=cid;S.view='cliente';S.cv=cv||'resumen';setCtxAll(cid);const h='#c/'+cid+'/'+S.cv;if(location.hash!==h)history.replaceState(null,'',h);render();window.scrollTo(0,0)}
const OLD2C={ventas:'ventas',cont:'cont',ia:'ia',banco:'banco',sue:'sue',papeles:'papeles',docs:'docs',ret:'ret',ecom:'ecom',cart:'inv',portal:'portal',perf:'perf'};
go=function(v){
 if(v==='imp'){const t=S.tab.imp;if(t==='pos')return goView('posiva');const m={iva:'iva',iibb:'iibb',gan:'gan',ddjj:'ddjj',mono:'mono',lid:'portaliva',muni:'iibb',rf:'gan'};return goC(S.ctx||S.cidIva||S.cidDJ,m[t]||'iva')}
 if(v==='arca'){const m={dfe:'dfe',sct:'sct',ccma:'ccma'};return goC(S.ctx||S.cidArca,m[S.tab.arca]||'sct')}
 if(OLD2C[v]){const g={ventas:S.cidIva,cont:S.cidCont,ia:IA.cid,banco:S.cidBanco,sue:S.cidSue,papeles:S.cidIva,docs:+S.cidDoc,ret:S.cidRet,ecom:S.cidEc,cart:S.cidPf,portal:S.cidPortal,perf:S.perfSel};return goC(S.ctx||g[v],OLD2C[v])}
 const legacy={dash:'inicio',cli:'todos',venc:'agenda',tareas:'agenda',rep:'reportes',cfg:'config',usr:'config'};
 if(v==='usr')S.cfgTab='usuarios';
 goView(legacy[v]||v);
};
const _syncOld=syncHash;window.removeEventListener('hashchange',_syncOld);
syncHash=function(){
 const h=decodeURIComponent(location.hash.replace('#',''));
 if(h==='publico'){if(CFG.mods.sitio)return _syncOld();history.replaceState(null,'','#inicio')}
 document.body.classList.remove('pub');
 if(!S.role)return;
 const m=h.match(/^c\/(\d+)\/?([a-z]*)/);
 if(m){const cid=+m[1],cv=m[2]||'resumen';if(!(S.view==='cliente'&&S.ctx===cid&&S.cv===cv)&&CL.some(c=>c.id===cid)){S.ctx=cid;S.view='cliente';S.cv=cv;setCtxAll(cid);render()}return}
 if(V[h]&&(h!==S.view||S.ctx)){S.view=h;S.ctx=null;render()}
};

alerts=function(){return bandejaItems().filter(x=>!x.read).slice(0,8).map(x=>({i:x.ic,t:`<b>${esc(x.t)}</b> · ${esc(cl(x.cid).n||'')}`}))};

/* ---------- Bandeja de entrada ---------- */
function bandejaItems(){
 const out=[];
 DFE.forEach(x=>{if(!CL.some(c=>c.id===x.cid))return;out.push({k:'dfe'+x.id,tipo:'dfe',ic:'✉️',t:'Nueva notificación en DFE · '+x.tema,sub:x.t,cid:x.cid,f:x.f,read:!!x.leida,urg:TEMA_URG[x.tema]||'info',ref:x.id})});
 CL.forEach(c=>{
  if(!c.clave&&!c.real)out.push({k:'cred'+c.id,tipo:'alerta',ic:'🔑',t:'Credenciales inválidas',sub:'No se pudo sincronizar con ARCA: falta o venció la clave fiscal',cid:c.id,f:TODAYISO,urg:'bad'});
  if(c.tipo==='Monotributo'){const m=monoCalc(c);if(m.pct>=85)out.push({k:'tope'+c.id+m.pct.toFixed(0),tipo:'alerta',ic:'📈',t:m.excl?'Supera la última categoría: posible exclusión':'Cerca del tope de la categoría '+c.cat,sub:'Facturó '+ars(m.fac)+' en 12 meses ('+num(m.pct,0)+'% del tope)',cid:c.id,f:TODAYISO,urg:m.pct>=100?'bad':'warn'})}
  const sc=sctCalc(c);if(sc.vencida>0)out.push({k:'deuda'+c.id+Math.round(sc.vencida),tipo:'alerta',ic:'🏛️',t:'Deuda vencida en el SCT',sub:ars(sc.vencida)+' entre capital e intereses',cid:c.id,f:TODAYISO,urg:'bad'});
 });
 VEN.filter(v=>v.estado==='Pendiente'&&v.fecha>=TODAYISO&&v.fecha<=iso(addD(TODAY,3))).forEach(v=>{if(!CL.some(c=>c.id===v.cid))return;out.push({k:'ven'+v.id,tipo:'venc',ic:'⏰',t:'Vencimiento de '+v.tipo.split(' –')[0],sub:'Vence el '+fd(v.fecha),cid:v.cid,f:v.fecha,urg:'warn'})});
 const iaR=IA.items.filter(x=>x.estado==='Revisar'||x.estado==='Admin');if(iaR.length)out.push({k:'ia'+iaR.length,tipo:'alerta',ic:'🤖',t:iaR.length+' comprobante(s) leídos con IA para revisar',sub:'Algún control automático no pasó',cid:iaR[0].cid,f:TODAYISO,urg:'warn'});
 out.forEach(x=>{if(x.tipo!=='dfe')x.read=!!NOTIFREAD[x.k]});
 return out.sort((a,b)=>(a.read-b.read)||(a.f<b.f?1:a.f>b.f?-1:0));
}

/* ---------- Monotributo, CCMA y Sistema de Cuentas Tributarias ---------- */
function monoCalc(c){
 const rows=lastMonths(12,TODAYISO.slice(0,7)).map(ym=>({ym,v:r2(sum(comprobantes(c.id,ym).v.map(cbTot)))}));
 const fac=r2(sum(rows.map(r=>r.v))+(+c.fac0||0)),cur=MONO.find(x=>x[0]===c.cat)||MONO[0],sug=MONO.find(x=>fac<=x[1]);
 return{rows,fac,cur,tope:cur[1],pct:cur[1]?fac/cur[1]*100:0,sug:sug?sug[0]:'—',excl:!sug};
}
function ccmaCalc(c){
 if(c.tipo==='Sociedad')return null;
 const mono=c.tipo==='Monotributo',cuota=mono?(cuotaMono(c)||50000):62000;
 const comp=mono?[['Impositivo',.3],['Previsional (SIPA)',.4],['Obra social',.3]]:[['Aportes autónomos',1]];
 const ms=lastMonths(7,TODAYISO.slice(0,7));
 const rows=ms.map((ym,i)=>{const venc=iso(bizDay(new Date(+ym.slice(0,4),+ym.slice(5,7)-1,20)));
  const pg=PAGOS.filter(p=>p.cid===c.id&&p.kind==='ccma'&&p.ym===ym);let pag;
  if(pg.length)pag=sum(pg.map(p=>p.monto));
  else if(c.real)pag=null;
  else{const r=rng(hash('ccma'+c.id+ym)),k=ms.length-1-i;pag=k>1?(r()>.15?cuota:0):k===1?(r()>.5?cuota:0):0;if(pag&&hash(c.id+ym)%9===0)pag+=Math.round(cuota*.1)}
  const sal=pag==null?null:r2(cuota-pag);
  return{ym,venc,cuota,pag,sal,vencido:venc<TODAYISO}});
 const deudor=r2(sum(rows.filter(r=>r.sal>0&&r.vencido).map(r=>r.sal))),favor=r2(-sum(rows.filter(r=>r.sal!=null&&r.sal<0).map(r=>r.sal)));
 return{rows,comp,cuota,deudor,favor,neto:r2(deudor-favor),sinDato:rows.some(r=>r.sal==null&&r.vencido),mono};
}
const IMPCOD={IVA:'30 - IVA',GANS:'10 - GANANCIAS SOCIEDADES',GANPF:'11 - GANANCIAS PERSONAS FISICAS',BP:'180 - BIENES PERSONALES',AUT:'308 - APORTES SEG.SOCIAL AUTONOMOS',EMPA:'301 - EMPLEADOR-APORTES SEG. SOCIAL',EMPC:'351 - CONTRIBUCIONES SEG. SOCIAL'};
const perSCT=ym=>ym.replace('-','')+'00';
function sctCalc(c){
 const venc=[],ddjj=[],deudas=[];
 VEN.filter(v=>v.cid===c.id&&v.estado!=='No corresponde').forEach(v=>{
  const ymV=v.fecha.slice(0,7),ymP=ymAdd(ymV,-1);let imp=null,det='Presentación y pago',per=perSCT(ymP),dj=null;
  if(/^IVA/.test(v.tipo)){imp=IMPCOD.IVA;dj='IVA'}
  else if(/^F\.931/.test(v.tipo)){imp=IMPCOD.EMPA;dj='SUSS'}
  else if(/autónomos/i.test(v.tipo)){imp=IMPCOD.AUT;det='Pago';per=perSCT(ymV)}
  else if(/Ganancias y Bienes/i.test(v.tipo)){imp=IMPCOD.GANPF;det='Presentación';per=(+ymV.slice(0,4)-1)+'0000'}
  else if(/Ganancias sociedades/i.test(v.tipo)){imp=IMPCOD.GANS;per=(+ymV.slice(0,4)-1)+'0000'}
  if(!imp)return;
  const row={imp,conc:'19 - DECLARACIÓN JURADA',sub:'19 - DECLARACIÓN JURADA',per,ant:0,venc:v.fecha,det,v,dj,ymP};
  if(v.fecha>=TODAYISO)venc.push(row);
  if(det!=='Pago'&&v.estado!=='Presentado'&&v.fecha<=iso(addD(TODAY,31))&&!(dj&&ddjjGet(c.id,dj,ymP)))ddjj.push(row);
 });
 DDJJ.filter(d=>d.cid===c.id&&d.importe>0&&d.imp!=='IIBB'&&d.imp!=='Monotributo').forEach(d=>{
  const paid=sum(PAGOS.filter(p=>p.djid===d.id).map(p=>p.monto)),cap=r2(d.importe-paid);if(cap<=.5)return;
  const v=djVen(c.id,d.imp,d.ym),vence=v?v.fecha:iso(addD(new Date(d.ts),10)),dias=Math.max(0,Math.round((TODAY-pd(vence))/864e5)),vencida=vence<TODAYISO;
  const imp=d.imp==='IVA'?IMPCOD.IVA:d.imp==='SUSS'?IMPCOD.EMPA:c.tipo==='Sociedad'?IMPCOD.GANS:IMPCOD.GANPF;
  deudas.push({imp,conc:'19 - DECLARACIÓN JURADA',per:perSCT(d.ym),venc:vence,cap,res:vencida?r2(cap*CFG.tasaRes/100/30*dias):0,pun:0,vencida,d,dias});
 });
 const cv=r2(sum(deudas.filter(x=>x.vencida).map(x=>x.cap))),cnv=r2(sum(deudas.filter(x=>!x.vencida).map(x=>x.cap))),res=r2(sum(deudas.map(x=>x.res))),pun=0;
 venc.sort((a,b)=>a.venc<b.venc?-1:1);ddjj.sort((a,b)=>a.venc<b.venc?-1:1);deudas.sort((a,b)=>a.venc<b.venc?-1:1);
 return{venc,ddjj,deudas,cv,cnv,res,pun,vencida:r2(cv+res+pun)};
}
function impuestosDe(c){
 const L=[];
 if(c.tipo==='Monotributo')L.push(['20','MONOTRIBUTO','Categoría '+(c.cat||'—')]);
 else{
  if(c.tipo!=='Persona humana')L.push(['30','IVA','Responsable inscripto · mensual']);
  if(c.tipo==='Sociedad')L.push(['10','GANANCIAS SOCIEDADES','Cierre de ejercicio: '+MESES[(+(c.cierre||12))-1]]);else L.push(['11','GANANCIAS PERSONAS FISICAS','Anual']);
  if(c.tipo!=='Sociedad')L.push(['308','APORTES SEG.SOCIAL AUTONOMOS','Mensual']);
  if(c.tipo==='Persona humana')L.push(['180','BIENES PERSONALES','Anual']);
 }
 if(c.emp>0){L.push(['301','EMPLEADOR-APORTES SEG. SOCIAL','Mensual']);L.push(['351','CONTRIBUCIONES SEG. SOCIAL','Mensual'])}
 return L.map(x=>({cod:x[0],n:x[1],obs:x[2],desde:c.alta||'',est:'ACTIVO'}));
}

/* ---------- IVA: liquidación encadenada (saldo técnico y de libre disponibilidad) ---------- */
function ivaChainStart(cid){
 if(isReal(cid)){let min=null;Object.keys(COMP).forEach(k=>{const [id,ym]=k.split('|');if(+id===+cid&&(COMP[k].v.length||COMP[k].c.length)&&(!min||ym<min))min=ym});return min||S.ivaYM}
 return ymAdd(TODAYISO.slice(0,7),-6);
}
function ivaOne(cid,ym,stAnt,sldAnt){
 const cp=comprobantes(cid,ym),cc=cp.c.filter(cbComputa),nc=cp.c.filter(x=>!cbComputa(x));
 const deb=r2(sum(cp.v.map(cbIva))),cre=r2(sum(cc.map(cbIva))),noComp=r2(sum(nc.map(cbIva)));
 const salP=r2(deb-cre),sal=r2(salP-stAnt),det=Math.max(sal,0),stProx=r2(Math.max(-sal,0));
 const retL=RET.filter(r=>r.cid===+cid&&retPer(r)===ym&&r.imp==='IVA'),retC=r2(sum(retL.map(r=>r.monto)));
 const percL=cp.c.filter(x=>+x.pIva),percC=r2(sum(percL.map(x=>+x.pIva)));
 const ing=r2(retC+percC+sldAnt),net=r2(det-ing),sldProx=r2(Math.max(-net,0));
 return{cp,ym,vNet:r2(sum(cp.v.map(x=>+x.neto||0))),cNet:r2(sum(cp.c.map(x=>+x.neto||0))),deb,cre,noComp,salP,stAnt,sal,det,stProx,retC,retL,percC,percL,ret:r2(retC+percC),sldAnt,slda:sldAnt,ing,net,sldProx,favor:r2(stProx+sldProx),alV:ivaPorAl(cp.v),alC:ivaPorAl(cc),cc,nc};
}
ivaCalc=function(cid,ym){
 const start=ivaChainStart(cid);let stA=0,sldA=r2(+(SLD[cid]||0)),K=null,m=ym<start?ym:start,i=0;
 while(m<=ym&&i<40){K=ivaOne(cid,m,stA,sldA);stA=K.stProx;sldA=K.sldProx;m=ymAdd(m,1);i++}
 return K;
};
iibbCalc=function(cid,ym){
 ym=ym||S.ivaYM;const d=iibbData(cid),cp=comprobantes(cid,ym);
 const base=r2(sum(cp.v.map(x=>(+x.neto||0)+(+x.nng||0)+(+x.ex||0))));
 const ti=sum(d.rows.map(x=>x.ing))||1,tg=sum(d.rows.map(x=>x.gas))||1;
 const rows=d.rows.map(x=>{const coef=d.rows.length===1?1:(.5*x.ing/ti+.5*x.gas/tg);return Object.assign({},x,{coef,baseJ:r2(base*coef),imp:r2(base*coef*x.al/100)})});
 const tot=r2(sum(rows.map(x=>x.imp))),retL=retList(cid,ym,'IIBB'),ret=r2(sum(retL.map(x=>x.monto)));
 return{d:Object.assign({},d,{ret}),base,rows,tot,ret,retL,saldo:r2(tot-ret),cm:rows.length>1};
};
const _djcV2=ddjjCalc;
ddjjCalc=function(cid,imp,ym){
 if(imp==='Monotributo'){const c=cl(cid);c.fac12=monoCalc(c).fac}
 if(imp==='IIBB'){const k=iibbCalc(cid,ym);return{importe:Math.max(k.saldo,0),favor:Math.max(-k.saldo,0),rub:[['Rubro 1 · Base imponible',[['Ingresos gravados, no gravados y exentos',k.base]],k.base],['Rubro 2 · '+(k.cm?'Distribución por jurisdicción':'Impuesto determinado'),k.rows.map(x=>[x.j+(k.cm?' · coef. '+num(x.coef*100,2)+'%':'')+' · alícuota '+num(x.al,2)+'%',x.imp]),k.tot],['Rubro 3 · Deducciones',[['Retenciones y percepciones de IIBB',k.ret]],k.ret],['Rubro 4 · Resultado',[['Impuesto determinado',k.tot],['Retenciones y percepciones',-k.ret]],k.saldo]]}}
 if(imp!=='IVA')return _djcV2(cid,imp,ym);
 const K=ivaCalc(cid,ym);
 return{importe:Math.max(K.net,0),favor:K.favor,rub:[
  ['Rubro 1 · Débito fiscal',K.alV.map(a=>['Neto gravado '+num(a.al,1)+'%',a.neto]).concat(K.alV.map(a=>['Débito fiscal '+num(a.al,1)+'%',a.iva])),K.deb],
  ['Rubro 2 · Crédito fiscal',K.alC.map(a=>['Neto de compras '+num(a.al,1)+'%',a.neto]).concat(K.alC.map(a=>['Crédito fiscal '+num(a.al,1)+'%',a.iva])),K.cre],
  ['Rubro 3 · Saldo técnico',[['Débito fiscal',K.deb],['Crédito fiscal',-K.cre],['Saldo técnico a favor del período anterior',-K.stAnt]],K.sal],
  ['Rubro 4 · Impuesto determinado',[['Saldo técnico a favor que pasa al período siguiente',K.stProx]],K.det],
  ['Rubro 5 · Ingresos directos',[['Retenciones de IVA sufridas',K.retC],['Percepciones de IVA sufridas',K.percC],['Saldo de libre disponibilidad anterior',K.sldAnt]],K.ing],
  ['Rubro 6 · Resultado',[['Impuesto determinado',K.det],['Ingresos directos',-K.ing]],K.net]]};
};

/* ---------- Asientos de cada comprobante ---------- */
function cbLines(x){
 const A=v=>Math.abs(+v||0),L=[],iva=A(cbIva(x)),perc=A(cbPerc(x)),otros=A(cbOtros(x)),base=r2(A(x.neto)+A(x.nng)+A(x.ex)),tot=A(cbTot(x));
 if(x.tp==='V'){L.push(['1.1.03',tot,0]);L.push([x.cta||'4.1.01',0,base]);if(iva)L.push(['2.1.04',0,iva]);if(perc+otros)L.push(['2.1.05',0,r2(perc+otros)])}
 else{const comp=cbComputa(x);L.push([x.cta||'1.1.04',r2(base+otros+(comp?0:iva)),0]);if(comp&&iva)L.push(['1.1.05',iva,0]);if(perc)L.push(['1.1.07',perc,0]);L.push(['2.1.01',0,tot])}
 const df=r2(sum(L.map(l=>l[1]))-sum(L.map(l=>l[2])));if(df){const l=L[L.length-1];if(l[2])l[2]=r2(l[2]+df);else l[1]=r2(l[1]-df)}
 return tcSg(x.tc)<0?L.map(l=>[l[0],l[2],l[1]]):L;
}
function cbAsiento(cid,x,org){const as=asientos(cid),i=tcInfo(x.tc);as.push({org:org||'Comprobantes',n:as.length+1,f:x.fe,desc:(x.tp==='V'?'Venta':'Compra')+' '+i[0]+' '+cbNum(x)+' – '+x.cp,l:cbLines(x)});return as.length}
function cbReverse(cid,x){const as=asientos(cid),a=as.find(z=>z.n===x.asId);if(!a)return;as.push({org:'Comprobantes',n:as.length+1,f:TODAYISO,desc:'Anulación: '+a.desc,l:a.l.map(l=>[l[0],l[2],l[1]])})}
function cbFind(cid,id){for(const k of Object.keys(COMP)){if(k.split('|')[0]!==String(cid))continue;const o=COMP[k];for(const t of ['v','c']){const i=o[t].findIndex(x=>x.id===+id);if(i>=0)return{x:o[t][i],key:k,list:o[t],i,ym:k.split('|')[1]}}}return null}

/* ---------- Excel (.xlsx) real, sin librerías ---------- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipStore(files){
 const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 files.forEach(f=>{const nm=enc.encode(f.name),d=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(d);
  const lh=new Uint8Array(30+nm.length),v=new DataView(lh.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(8,0,true);v.setUint16(10,0,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,nm.length,true);v.setUint16(28,0,true);lh.set(nm,30);
  parts.push(lh,d);
  const ch=new Uint8Array(46+nm.length),w=new DataView(ch.buffer);
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x0800,true);w.setUint16(10,0,true);w.setUint16(12,0,true);w.setUint16(14,0x21,true);w.setUint32(16,crc,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);w.setUint16(28,nm.length,true);w.setUint16(30,0,true);w.setUint16(32,0,true);w.setUint16(34,0,true);w.setUint16(36,0,true);w.setUint32(38,0,true);w.setUint32(42,off,true);ch.set(nm,46);
  cd.push(ch);off+=lh.length+d.length});
 const cdl=cd.reduce((a,b)=>a+b.length,0),end=new Uint8Array(22),e=new DataView(end.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const xEsc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
function colL(i){let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
function xlsxBlob(sheets){
 const sx=sh=>{const rows=sh.rows.map((r,ri)=>`<row r="${ri+1}">`+r.map((v,ci)=>{const ref=colL(ci)+(ri+1),st=ri===0?' s="1"':'';return typeof v==='number'&&isFinite(v)?`<c r="${ref}"${st}><v>${v}</v></c>`:`<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xEsc(v)}</t></is></c>`}).join('')+'</row>').join('');
  const w=(sh.rows[0]||[]).map((h,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.min(40,Math.max(11,String(h).length+4))}" customWidth="1"/>`).join('');
  return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${w?'<cols>'+w+'</cols>':''}<sheetData>${rows}</sheetData></worksheet>`};
 const files=[
  {name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
  {name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
  {name:'xl/workbook.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xEsc(String(s.name).slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`},
  {name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
  {name:'xl/styles.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`},
  ...sheets.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:sx(s)}))];
 return zipStore(files);
}
function xlsxDownload(name,sheets){const b=xlsxBlob(sheets),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}

/* ---------- Gráfico de dos series e impresión ---------- */
function chartBars2(id,labels,a,b,names){cv(id,(x,w,h)=>{
 const mx=Math.max(1,...a.map(Math.abs),...b.map(Math.abs)),pl=8,pb=34,gw=(w-pl*2)/labels.length,bw=Math.max(4,gw*.34);
 x.font='11px system-ui';x.textAlign='center';
 labels.forEach((l,i)=>{[[a[i],cssv('--gold')],[b[i],'#4f9dff']].forEach(([v,col],j)=>{const bh=(h-pb-14)*Math.abs(v)/mx,bx=pl+i*gw+gw*.14+j*bw,by=h-pb-bh;x.fillStyle=col;x.globalAlpha=v<0?.45:1;x.fillRect(bx,by,bw-2,bh);x.globalAlpha=1});x.fillStyle=cssv('--mut');x.fillText(l,pl+i*gw+gw/2,h-pb+14)});
 x.textAlign='left';[[names[0],cssv('--gold')],[names[1],'#4f9dff']].forEach(([n,col],j)=>{x.fillStyle=col;x.fillRect(pl+j*110,h-12,10,10);x.fillStyle=cssv('--txt');x.fillText(n,pl+14+j*110,h-3)});
})}
function printHTML(html){let pa=$('#printArea');if(!pa){pa=document.createElement('div');pa.id='printArea';document.body.appendChild(pa)}pa.innerHTML=html;document.body.classList.add('printing');const off=()=>{document.body.classList.remove('printing');window.removeEventListener('afterprint',off)};window.addEventListener('afterprint',off);setTimeout(()=>{window.print();setTimeout(off,1500)},60)}

/* =====================================================================
   CARTERA: inicio, bandeja, listas por tipo, agenda, reportes, configuración
   ===================================================================== */
function setHash(h){try{if(location.hash!==h)history.pushState(null,'',h)}catch(e){try{location.hash=h}catch(_){}}}
goView=function(v){$('#ctb-side').classList.remove('open');closeModal();S.view=V[v]?v:'inicio';S.ctx=null;setHash('#'+S.view);render();window.scrollTo(0,0)};
goC=function(cid,cv){cid=+cid;$('#ctb-side').classList.remove('open');closeModal();if(!cid||!CL.some(c=>c.id===cid))return goView('todos');
 if(S.ctx!==cid){S.rg={d:null,h:null};S.cbF={q:'',tc:'',src:''};S.lq={}}
 S.ctx=cid;S.view='cliente';S.cv=cv||'resumen';setCtxAll(cid);setHash('#c/'+cid+'/'+S.cv);render();window.scrollTo(0,0)};
let modeBar=()=>CFG.mode==='limpio'
 ?`<div class="modebar"><span>💾</span><div style="flex:1">Estás trabajando con <b>tus datos</b>. Se guardan solos en este navegador; descargá una copia de seguridad de vez en cuando.</div>${!CL.length&&S.role==='admin'?'<button class="btn gold pri sm" data-cact="ejemplo">🧪 Cargar datos de ejemplo</button>':''}<button class="btn sm" data-cact="bkup">⬇ Copia de seguridad</button></div>`
 :`<div class="modebar"><span>🧪</span><div style="flex:1">Estás viendo <b>datos de ejemplo</b>. Cuando quieras, empezá en limpio y cargá tus clientes reales: todo queda guardado en este navegador.</div>${S.role==='admin'?'<button class="btn gold pri sm" data-cact="limpio">Empezar en limpio</button>':''}</div>`;
const emptyCartera=()=>`<div class="card" style="text-align:center;padding:34px"><div style="font-size:44px">👋</div><h2>Empecemos con tu cartera</h2><p class="mut" style="max-width:520px;margin:6px auto 16px">Agregá tus clientes con su CUIT. El sistema arma solo el calendario de vencimientos por terminación de CUIT y su ficha con todos los datos.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${canA('clientes_edit')?`<button class="btn gold pri" data-cact="clinew">+ Agregar mi primer cliente</button><button class="btn" data-cact="cliimp">📄 Importar clientes (Excel o CSV)</button>${S.role==='admin'?'<button class="btn" data-cact="ejemplo">🧪 Ver con datos de ejemplo (6 clientes)</button>':''}`:'<span class="mut">Pedile al administrador que cargue los clientes.</span>'}</div></div>`;

/* ---------- Inicio ---------- */
V.inicio=()=>{
 const n=k=>CL.filter(c=>tipoOf(c).k===k).length,bd=bandejaItems(),un=bd.filter(x=>!x.read);
 if(!CL.length)return`<div class="ph"><div><h1>Hola 👋</h1><p>${esc(S.brand.n)} · ${DIAS[TODAY.getDay()]} ${TODAY.getDate()} de ${MESES[TODAY.getMonth()]} de ${TODAY.getFullYear()}</p></div></div>${modeBar()}${emptyCartera()}`;
 const v7=VEN.filter(v=>v.estado==='Pendiente'&&v.fecha>=TODAYISO&&v.fecha<=iso(addD(TODAY,15))&&CL.some(c=>c.id===v.cid)),vf=VEN.filter(v=>v.estado==='Pendiente'&&v.fecha>=TODAYISO&&CL.some(c=>c.id===v.cid));
 const monos=CL.filter(c=>c.tipo==='Monotributo').map(c=>Object.assign({c},monoCalc(c))).filter(x=>x.pct>=75).sort((a,b)=>b.pct-a.pct);
 const deud=CL.map(c=>({c,s:sctCalc(c)})).filter(x=>x.s.vencida>0).sort((a,b)=>b.s.vencida-a.s.vencida);
 const djp=CL.map(c=>({c,s:sctCalc(c)})).filter(x=>x.s.ddjj.length);
 const hon=sum(FACT.filter(f=>estF(f)!=='Cobrada').map(f=>f.imp));
 const byDay={};vf.forEach(v=>{(byDay[v.fecha]=byDay[v.fecha]||[]).push(v)});
 return`<div class="ph"><div><h1>Buen día 👋</h1><p>${esc(S.brand.n)} · ${DIAS[TODAY.getDay()]} ${TODAY.getDate()} de ${MESES[TODAY.getMonth()]} de ${TODAY.getFullYear()} · Datos de ARCA sincronizados ${CFG.lastSync?'hoy a las '+new Date(CFG.lastSync).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'}):'—'}</p></div>${canA('clientes_edit')?'<button class="btn gold pri" data-cact="clinew">+ Agregar cliente</button>':''}</div>${modeBar()}
 <div class="grid g4" style="margin-bottom:14px">${[['mono','Monotributistas'],['ri','Responsables inscriptos'],['soc','Sociedades'],['ph','Personas humanas']].map(([k,l])=>`<div class="card kpi click" data-cact="go" data-v="${k}" style="cursor:pointer;border-left:4px solid ${Object.values(TIPOS).find(t=>t.k===k).c}"><small>${l}</small><b>${n(k)}</b><span class="mut">ver cartera ›</span></div>`).join('')}</div>
 <div class="grid g6" style="margin-bottom:14px">${kpi('Bandeja sin leer',un.length,un.filter(x=>x.tipo==='dfe').length+' del DFE',un.length?'dn':'up')}${kpi('Vencen en 15 días',v7.length,'obligaciones pendientes',v7.length?'dn':'up')}${kpi('DDJJ pendientes',sum(djp.map(x=>x.s.ddjj.length)),djp.length+' clientes',djp.length?'dn':'up')}${kpi('Cerca del tope',monos.length,'monotributistas ≥ 75%',monos.length?'dn':'up')}${kpi('Con deuda en ARCA',deud.length,deud.length?ars(sum(deud.map(x=>x.s.vencida)))+' vencido':'sin deuda vencida',deud.length?'dn':'up')}${canA('hon')?kpi('Honorarios por cobrar',ars(hon)):kpi('Clientes',CL.length)}</div>
 <div class="grid g3">
  <div class="card"><h3>Bandeja de entrada <button class="btn sm" data-cact="go" data-v="bandeja">Ver todo</button></h3>${un.slice(0,6).map(bxRow).join('')||'<p class="mut">No hay novedades. ✔</p>'}</div>
  <div class="card"><h3>Próximos vencimientos <button class="btn sm" data-cact="go" data-v="agenda">Agenda</button></h3><div class="list">${Object.keys(byDay).sort().slice(0,6).map(d=>{const L=byDay[d],g={};L.forEach(v=>{const k=v.tipo.split(' –')[0];g[k]=(g[k]||0)+1});return`<div><div class="dayc"><b>${pd(d).getDate()}</b><small>${MESES[pd(d).getMonth()].slice(0,3)}</small></div><div class="g">${Object.keys(g).map(k=>`<b style="display:block">${esc(k)} <span class="mut">· ${g[k]} cliente${g[k]>1?'s':''}</span></b>`).join('')}</div></div>`}).join('')||'<p class="mut">No hay vencimientos pendientes.</p>'}</div></div>
  <div class="card"><h3>Para mirar hoy</h3><div class="list">${monos.slice(0,3).map(x=>`<div class="click" data-cact="cgo2" data-id="${x.c.id}" data-v="mono" style="cursor:pointer">${avatar(x.c)}<div class="g"><b>${esc(x.c.n)}</b><span class="mut">Cat. ${x.c.cat} · ${num(x.pct,0)}% del tope</span></div>${badge(x.excl?'Exclusión':'Tope',x.pct>=100?'bad':'warn')}</div>`).join('')}${deud.slice(0,3).map(x=>`<div class="click" data-cact="cgo2" data-id="${x.c.id}" data-v="sct" style="cursor:pointer">${avatar(x.c)}<div class="g"><b>${esc(x.c.n)}</b><span class="mut">Deuda vencida ${ars(x.s.vencida)}</span></div>${badge('SCT','bad')}</div>`).join('')}${djp.slice(0,3).map(x=>`<div class="click" data-cact="cgo2" data-id="${x.c.id}" data-v="sct" style="cursor:pointer">${avatar(x.c)}<div class="g"><b>${esc(x.c.n)}</b><span class="mut">${x.s.ddjj.length} DDJJ sin presentar</span></div>${badge('DDJJ','warn')}</div>`).join('')||(!monos.length&&!deud.length?'<p class="mut">Todo en orden. ✔</p>':'')}</div></div>
 </div>`;
};
function bxRow(x){const c=cl(x.cid);return`<div class="bx ${x.read?'':'unread'}" data-cact="bxopen" data-k="${x.k}">${avatar(c,30)}<div class="g" style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.t)}</b><span class="mut" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.n||'')} · ${esc(x.sub)}</span></div><small class="mut" style="white-space:nowrap">${x.tipo==='venc'?fd(x.f):hace(x.f)}</small>${x.read?'':'<i class="udot"></i>'}</div>`}

/* ---------- Bandeja de entrada ---------- */
V.bandeja=()=>{
 const all=bandejaItems(),F=S.bdj,q=F.q.toLowerCase();
 const L=all.filter(x=>(!F.t||(F.t==='nol'?!x.read:x.tipo===F.t))&&(!q||(x.t+' '+x.sub+' '+cl(x.cid).n+' '+cl(x.cid).cuit).toLowerCase().includes(q)));
 const temas={};L.filter(x=>x.tipo==='dfe').forEach(x=>{const t=x.t.split(' · ')[1]||'Otros';temas[t]=(temas[t]||0)+1});
 return`<div class="ph"><div><h1>Bandeja de entrada</h1><p>Todas las novedades de la cartera en un solo lugar: notificaciones del Domicilio Fiscal Electrónico, vencimientos, credenciales y alertas.</p></div><button class="btn" data-cact="bxall">✔ Marcar todo como leído</button></div>
 <div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Buscar</label><input data-cinp="bdjq" value="${esc(F.q)}" placeholder="Cliente, asunto o CUIT…"></div></div><div class="chips" style="margin-top:10px">${[['','Todas ('+all.length+')'],['nol','Sin leer ('+all.filter(x=>!x.read).length+')'],['dfe','Domicilio Fiscal ('+all.filter(x=>x.tipo==='dfe').length+')'],['venc','Vencimientos ('+all.filter(x=>x.tipo==='venc').length+')'],['alerta','Alertas ('+all.filter(x=>x.tipo==='alerta').length+')']].map(([k,l])=>`<button class="${F.t===k?'on':''}" data-cact="bdjt" data-t="${k}">${l}</button>`).join('')}</div>${Object.keys(temas).length?`<p class="mut" style="margin:10px 0 0;font-size:12px">Temas del DFE: ${Object.keys(temas).map(t=>badge(esc(t)+' · '+temas[t],TEMA_URG[t]||'info')).join(' ')}</p>`:''}</div>
 <div class="card" style="padding:0">${L.map(bxRow).join('')||'<p class="mut" style="padding:16px">No hay novedades para este filtro.</p>'}</div>
 <p class="disc">En la versión real ARCA se sincroniza todas las madrugadas y llega un resumen por email de lunes a viernes a las 9:00. Responder requerimientos o presentar descargos se sigue haciendo en ARCA.</p>`;
};

/* ---------- Listas de la cartera por tipo ---------- */
function carteraRows(k){
 const ym=S.ivaYM;
 return CL.filter(c=>k==='todos'||tipoOf(c).k===k).map(c=>{
  const o={c,dfe:DFE.filter(x=>x.cid===c.id&&!x.leida).length},cp=comprobantes(c.id,ym);
  o.vtas=r2(sum(cp.v.map(cbTot)));o.cmps=r2(sum(cp.c.map(cbTot)));
  const sc=sctCalc(c);o.deuda=sc.vencida;o.djp=sc.ddjj.length;o.prox=sc.venc[0]||null;
  if(c.tipo==='Monotributo')o.m=monoCalc(c);
  if(c.tipo!=='Sociedad'){const cc=ccmaCalc(c);o.ccma=cc?cc.neto:null;o.ccmaSD=cc&&cc.sinDato}
  if(c.tipo==='Responsable Inscripto'||c.tipo==='Sociedad'){o.iva=ivaCalc(c.id,ym);o.djIva=djPresentada(c.id,'IVA',ym)}
  return o});
}
const CHIPS={mono:[['tope','Tope ≥ 75%'],['dh','Cat. D–H'],['deuda','Con deuda CCMA'],['dfe','DFE sin leer']],ri:[['pagar','IVA a pagar'],['djp','DDJJ pendientes'],['deuda','Con deuda'],['dfe','DFE sin leer']],soc:[['pagar','IVA a pagar'],['djp','DDJJ pendientes'],['deuda','Con deuda'],['dfe','DFE sin leer']],ph:[['deuda','Con deuda'],['dfe','DFE sin leer']],todos:[['deuda','Con deuda'],['djp','DDJJ pendientes'],['dfe','DFE sin leer'],['sincl','Sin clave fiscal']]};
function carteraView(k){
 const T=k==='todos'?{pl:'Todos los clientes'}:Object.values(TIPOS).find(t=>t.k===k),F=S.cart2,q=F.q.toLowerCase(),f=F.f[k]||{};
 let R=carteraRows(k);const tot=R.length;
 R=R.filter(o=>(!q||(o.c.n+' '+o.c.cuit+' '+(o.c.act||'')).toLowerCase().includes(q))
  &&(!f.tope||(o.m&&o.m.pct>=75))&&(!f.dh||'DEFGH'.includes(o.c.cat||'-'))&&(!f.deuda||(o.deuda>0||(o.ccma||0)>0))&&(!f.dfe||o.dfe)&&(!f.pagar||(o.iva&&o.iva.net>0))&&(!f.djp||o.djp)&&(!f.sincl||!o.c.clave));
 R.sort((a,b)=>k==='mono'?(b.m?b.m.pct:0)-(a.m?a.m.pct:0):a.c.n.localeCompare(b.c.n));
 let head,row;
 if(k==='mono'){head='<th>Cliente</th><th>Cat.</th><th style="min-width:180px">Facturación 12 meses / tope</th><th class="r">Ventas '+ymLbl(S.ivaYM)+'</th><th class="r">Compras</th><th class="r">Saldo CCMA</th><th>Alertas</th>';
  row=o=>`<td>${cliCell(o.c)}</td><td><b style="font-size:16px">${o.c.cat}</b></td><td><div class="bar"><i style="width:${Math.min(100,o.m.pct)}%"></i></div><small class="${o.m.pct>=75?'dn':'mut'}">${num(o.m.pct,0)}% · ${ars(o.m.fac)} de ${ars(o.m.tope)}${o.m.sug!==o.c.cat?' · corresponde '+o.m.sug:''}</small></td><td class="r">${ars(o.vtas)}</td><td class="r">${ars(o.cmps)}</td><td class="r">${o.ccmaSD?'<span class="mut">Sin dato</span>':`<span class="${o.ccma>0?'dn':'up'}">${ars(o.ccma)}</span>`}</td><td>${alertCells(o)}</td>`}
 else if(k==='ri'||k==='soc'){head='<th>Cliente</th><th>Actividad</th><th class="r">Ventas '+ymLbl(S.ivaYM)+'</th><th class="r">Compras</th><th class="r">IVA del período</th><th>DDJJ IVA</th><th class="r">Deuda SCT</th><th>Próximo vencimiento</th><th>Alertas</th>';
  row=o=>`<td>${cliCell(o.c)}</td><td style="white-space:normal;max-width:220px"><small>${esc(o.c.act||'')}</small></td><td class="r">${ars(o.vtas)}</td><td class="r">${ars(o.cmps)}</td><td class="r"><b class="${o.iva.net>0?'dn':'up'}">${ars(o.iva.net>0?o.iva.net:o.iva.favor)}</b><br><small class="mut">${o.iva.net>0?'a pagar':'a favor'}</small></td><td>${o.djIva?badge('Presentada','ok'):badge('Pendiente','warn')}</td><td class="r">${o.deuda?`<b class="dn">${ars(o.deuda)}</b>`:'<span class="mut">—</span>'}</td><td>${o.prox?`<small>${esc(o.prox.imp.split(' - ')[1])}<br>${fd(o.prox.venc)}</small>`:'—'}</td><td>${alertCells(o)}</td>`}
 else if(k==='ph'){head='<th>Cliente</th><th>Impuestos</th><th class="r">Deuda SCT</th><th class="r">CCMA autónomos</th><th>Próximo vencimiento</th><th>Alertas</th>';
  row=o=>`<td>${cliCell(o.c)}</td><td><small>${impuestosDe(o.c).map(i=>i.n).join(' · ')}</small></td><td class="r">${o.deuda?`<b class="dn">${ars(o.deuda)}</b>`:'—'}</td><td class="r">${o.ccmaSD?'<span class="mut">Sin dato</span>':ars(o.ccma||0)}</td><td>${o.prox?`<small>${esc(o.prox.imp.split(' - ')[1])}<br>${fd(o.prox.venc)}</small>`:'—'}</td><td>${alertCells(o)}</td>`}
 else{head='<th>Cliente</th><th>Condición</th><th>Responsable</th><th class="r">Honorario</th><th class="r">Deuda SCT</th><th>Alertas</th>';
  row=o=>`<td>${cliCell(o.c)}</td><td>${tBadge(o.c)}</td><td><small>${esc((STAFF[o.c.resp]||{}).n||'—')}</small></td><td class="r">${ars(o.c.hon)}</td><td class="r">${o.deuda?`<b class="dn">${ars(o.deuda)}</b>`:'—'}</td><td>${alertCells(o)}</td>`}
 return`<div class="ph"><div><h1>${T.pl} <span class="mut" style="font-weight:400">${tot}</span></h1><p>Tocá un cliente para entrar a su ficha con todos sus datos.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${canA('clientes_edit')?`<button class="btn" data-cact="cliimp">📄 Importar clientes</button><button class="btn gold pri" data-cact="clinew" data-t="${k}">+ Agregar cliente</button>`:''}</div></div>
 ${!CL.length?emptyCartera():`<div class="card" style="margin-bottom:14px"><div class="fr"><div style="grid-column:span 2"><label>Buscar</label><input data-cinp="cartq" value="${esc(F.q)}" placeholder="Buscar cliente, CUIT o actividad…"></div><div><label>Período</label><input type="month" value="${S.ivaYM}" data-cchg="ivaym"></div><div style="display:flex;align-items:flex-end"><button class="btn" data-cact="cartxls" data-k="${k}">⬇ Descargar Excel</button></div></div><div class="chips" style="margin-top:10px">${(CHIPS[k]||[]).map(([fk,l])=>`<button class="${f[fk]?'on':''}" data-cact="cartchip" data-k="${k}" data-f="${fk}">${l}</button>`).join('')}</div></div>
 <div class="card"><div class="tw"><table><thead><tr>${head}</tr></thead><tbody>${R.map(o=>`<tr class="click" data-cact="cgo2" data-id="${o.c.id}" data-v="resumen">${row(o)}</tr>`).join('')||'<tr><td colspan="9" class="mut">No hay clientes con este filtro.</td></tr>'}</tbody></table></div></div>`}`;
}
const cliCell=c=>`<div style="display:flex;gap:10px;align-items:center">${avatar(c)}<div><b>${esc(c.n)}</b><br><small class="mut">${c.cuit}</small></div></div>`;
function alertCells(o){const a=[];if(o.dfe)a.push(badge('✉️ '+o.dfe,'bad'));if(!o.c.clave)a.push(badge('🔑 Clave','bad'));if(o.djp)a.push(badge(o.djp+' DDJJ','warn'));if(o.deuda>0)a.push(badge('Deuda','bad'));if(o.m&&o.m.pct>=75)a.push(badge('Tope','warn'));return a.join(' ')||'<span class="mut">—</span>'}
['mono','ri','soc','ph','todos'].forEach(k=>{V[k]=()=>carteraView(k)});

/* ---------- Agenda de vencimientos y tareas ---------- */
const TAGS=['Impuestos','Sueldos','Clientes','Interno'];
const venBase=t=>t.split(' –')[0];
function agItems(d1,d2){
 const A=S.ag,out=[];
 if(A.show!=='tareas'){const g={};VEN.filter(v=>v.fecha>=d1&&v.fecha<=d2&&v.estado!=='No corresponde'&&CL.some(c=>c.id===v.cid)&&(!A.who||String((cl(v.cid).resp))===A.who)&&(!A.tag||A.tag==='Impuestos')).forEach(v=>{const k=v.fecha+'|'+venBase(v.tipo);(g[k]=g[k]||[]).push(v)});
  Object.keys(g).forEach(k=>{const L=g[k],[f,t]=k.split('|'),pend=L.filter(v=>v.estado!=='Presentado').length;out.push({kind:'v',f,t,L,pend,n:L.length})})}
 if(A.show!=='venc')TASKS.filter(t=>t.due>=d1&&t.due<=d2&&(!A.who||String(t.who)===A.who)&&(!A.tag||(t.tags||[]).includes(A.tag))).forEach(t=>out.push({kind:'t',f:t.due,t:t.t,task:t}));
 return out.sort((a,b)=>a.f<b.f?-1:a.f>b.f?1:a.kind<b.kind?1:-1);
}
const agChip=x=>x.kind==='v'?`<div class="agv ${x.pend?'':'ok'}" data-cact="agven" data-f="${x.f}" data-t="${esc(x.t)}" title="${esc(x.t)}">${esc(x.t)} <b>${x.pend?x.pend+'/'+x.n:'✔'}</b></div>`:`<div class="agt ${x.task.col===3?'ok':''}" data-cact="agtask" data-id="${x.task.id}" title="${esc(x.t)}"><i>${esc(iniciales((STAFF[x.task.who]||{}).n))}</i>${esc(x.t)}</div>`;
V.agenda=()=>{
 const A=S.ag,y=A.y,m=A.m;let body='',title='';
 if(A.mode==='mes'){
  const first=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),d1=iso(first),d2=iso(new Date(y,m,nd)),items=agItems(d1,d2);title=MESES[m]+' '+y;
  let cells=DIAS.map(d=>`<div class="h">${d.toLowerCase()}</div>`).join('')+'<div class="d o"></div>'.repeat(first.getDay());
  for(let d=1;d<=nd;d++){const di=iso(new Date(y,m,d)),its=items.filter(x=>x.f===di);cells+=`<div class="d ${di===TODAYISO?'t':''}" data-cact="agday" data-d="${di}"><b>${d}</b>${its.slice(0,4).map(agChip).join('')}${its.length>4?`<small class="mut">+${its.length-4} más</small>`:''}</div>`}
  body=`<div class="cal agcal">${cells}</div>`;
 }else{
  const base=pd(A.d),start=A.mode==='semana'?addD(base,-base.getDay()):base,days=A.mode==='semana'?7:1;
  title=A.mode==='semana'?'Semana del '+fd(iso(start)):DIAS[base.getDay()]+' '+fd(A.d);
  body=Array.from({length:days},(_,i)=>{const di=iso(addD(start,i)),its=agItems(di,di);return`<div class="card" style="margin-bottom:10px"><h3>${DIAS[pd(di).getDay()]} ${fd(di)} ${di===TODAYISO?badge('Hoy','gold'):''}</h3>${its.map(x=>x.kind==='v'?`<div class="agrow" data-cact="agven" data-f="${x.f}" data-t="${esc(x.t)}"><span class="badge b-info">Vencimiento</span><b>${esc(x.t)}</b><span class="mut">${x.n} cliente(s) · ${x.pend?x.pend+' pendiente(s)':'todos presentados ✔'}</span></div>`:`<div class="agrow" data-cact="agtask" data-id="${x.task.id}"><span class="badge b-gold">Tarea</span><b>${esc(x.t)}</b><span class="mut">${esc((STAFF[x.task.who]||{}).n||'')} · ${COLS[x.task.col]}</span></div>`).join('')||'<p class="mut">Sin vencimientos ni tareas.</p>'}</div>`}).join('');
 }
 return`<div class="ph"><div><h1>Agenda de vencimientos</h1><p>Los vencimientos de ARCA de cada cliente según la terminación de su CUIT y sus impuestos, junto con las tareas del estudio.</p></div><button class="btn gold pri" data-cact="agnew">+ Nueva tarea</button></div>
 <div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><div class="chips">${[['mes','Mes'],['semana','Semana'],['dia','Día']].map(([k,l])=>`<button class="${A.mode===k?'on':''}" data-cact="agmode" data-m="${k}">${l}</button>`).join('')}</div><button class="btn sm" data-cact="agnav" data-d="-1">◀</button><b style="min-width:160px;text-align:center">${title}</b><button class="btn sm" data-cact="agnav" data-d="1">▶</button><button class="btn sm" data-cact="aghoy">Hoy</button><div style="flex:1"></div>
 <div><label>Colaborador</label><select data-cchg="agwho"><option value="">Todos</option>${STAFF.map((s,i)=>`<option value="${i}" ${A.who===String(i)?'selected':''}>${esc(s.n)}</option>`).join('')}</select></div><div><label>Tag</label><select data-cchg="agtag"><option value="">Todos</option>${TAGS.map(t=>`<option ${A.tag===t?'selected':''}>${t}</option>`).join('')}</select></div><div><label>Mostrar</label><select data-cchg="agshow"><option value="">Vencimientos y tareas</option><option value="venc" ${A.show==='venc'?'selected':''}>Solo vencimientos</option><option value="tareas" ${A.show==='tareas'?'selected':''}>Solo tareas</option></select></div></div></div>
 ${body}<p class="disc"><span class="agv" style="display:inline-block">Vencimiento</span> <span class="agt" style="display:inline-block"><i>JR</i>Tarea</span> · El número indica clientes pendientes sobre el total. Tocá un vencimiento para tildar los clientes presentados o marcar "No corresponde".</p>`;
};
function taskForm(t){t=t||{};return`<form data-cform="task2"><input type="hidden" name="id" value="${t.id||''}"><div class="fr"><div style="grid-column:span 2"><label>Título</label><input name="t" value="${esc(t.t||'')}" required></div><div><label>Fecha</label><input type="date" name="due" value="${t.due||S.ag.d||TODAYISO}" required></div></div>
 <div style="margin-top:8px"><label>Descripción</label><textarea name="desc" rows="2">${esc(t.desc||'')}</textarea></div>
 <div class="fr" style="margin-top:8px"><div><label>Colaborador</label><select name="who">${STAFF.map((s,i)=>`<option value="${i}" ${+t.who===i?'selected':''}>${esc(s.n)}</option>`).join('')}</select></div><div><label>Cliente</label><select name="cid"><option value="">— Ninguno —</option>${CL.map(c=>`<option value="${c.id}" ${+t.cid===c.id?'selected':''}>${esc(c.n)}</option>`).join('')}</select></div><div><label>Estado</label><select name="col">${['Pendiente','En curso','En revisión','Completada'].map((l,i)=>`<option value="${i}" ${+(t.col||0)===i?'selected':''}>${l}</option>`).join('')}</select></div><div><label>Prioridad</label><select name="pr">${['Alta','Media','Baja'].map(p=>`<option ${(t.pr||'Media')===p?'selected':''}>${p}</option>`).join('')}</select></div></div>
 <div style="margin-top:8px"><label>Tags</label><div class="chips">${TAGS.map(g=>`<label style="display:flex;gap:4px;align-items:center;color:var(--txt);margin:0"><input type="checkbox" name="tag_${g}" ${(t.tags||[]).includes(g)?'checked':''}> ${g}</label>`).join('')}</div></div>
 <p style="display:flex;gap:8px;margin-top:12px"><button class="btn gold pri">${t.id?'Guardar':'Crear tarea'}</button>${t.id?`<button type="button" class="btn bad" data-cact="agtdel" data-id="${t.id}">Eliminar</button>`:''}</p></form>`}

/* ---------- IVA de la cartera ---------- */
impPos=function(){
 const ym=S.ivaYM,f=S.posF||'',all=ivaClientes().map(c=>Object.assign({c},ivaCalc(c.id,ym),{pres:djPresentada(c.id,'IVA',ym)}));
 const rows=all.filter(x=>f==='pagar'?x.net>0:f==='favor'?x.net<=0:f==='pend'?!x.pres:true).sort((a,b)=>b.net-a.net);
 const tD=sum(all.map(x=>x.deb)),tC=sum(all.map(x=>x.cre)),tR=sum(all.map(x=>x.ret)),tP=sum(all.filter(x=>x.net>0).map(x=>x.net)),tF=sum(all.map(x=>x.net>0?0:x.favor)),pres=all.filter(x=>x.pres).length;
 const top=all.filter(x=>x.net>0).sort((a,b)=>b.net-a.net).slice(0,8);
 if(top.length)chartBar('posc',top.map(x=>iniciales(x.c.n)),top.map(x=>Math.round(x.net)),v=>'$'+num(v/1000)+'k');
 return`<div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Período</label><input type="month" value="${ym}" data-cchg="ivaym"></div><div><label>Ver</label><select data-cchg="posf"><option value="">Todos los clientes</option><option value="pagar" ${f==='pagar'?'selected':''}>Solo con saldo a pagar</option><option value="favor" ${f==='favor'?'selected':''}>Solo con saldo a favor</option><option value="pend" ${f==='pend'?'selected':''}>Solo sin DDJJ presentada</option></select></div><div style="display:flex;align-items:flex-end;gap:8px"><button class="btn" data-cact="poscsv">⬇ Excel</button>${canA('ddjj')?'<button class="btn gold pri" data-cact="djmes">Presentar el mes de toda la cartera</button>':''}</div></div></div>
 <div class="grid g6" style="margin-bottom:14px">${kpi('Débito fiscal total',ars(tD),all.length+' clientes')}${kpi('Crédito fiscal total',ars(tC))}${kpi('Retenciones y percepciones',ars(tR),'','up')}${kpi('A pagar en total',ars(tP),'saldos deudores','dn')}${kpi('Saldos a favor',ars(tF),'técnicos y de libre disponibilidad','up')}${kpi('DDJJ presentadas',pres+' / '+all.length,pres===all.length?'mes cerrado':'faltan '+(all.length-pres),pres===all.length?'up':'dn')}</div>
 <div class="card"><h3>Débito y crédito fiscal de cada cliente · ${ymLbl(ym)}</h3><div class="tw"><table><thead><tr><th>Cliente</th><th class="r">Ventas netas</th><th class="r">Débito fiscal</th><th class="r">Compras netas</th><th class="r">Crédito fiscal</th><th class="r">Saldo técnico</th><th class="r">Ret. y perc.</th><th class="r">Resultado</th><th>DDJJ</th></tr></thead><tbody>${rows.map(x=>`<tr class="click" data-cact="cgo2" data-id="${x.c.id}" data-v="iva"><td>${cliCell(x.c)}</td><td class="r">${ars(x.vNet)}</td><td class="r">${ars(x.deb)}</td><td class="r">${ars(x.cNet)}</td><td class="r">${ars(x.cre)}</td><td class="r">${ars(x.sal)}</td><td class="r">${x.ret?ars(x.ret):'—'}</td><td class="r"><b class="${x.net>0?'dn':'up'}">${ars(x.net>0?x.net:x.favor)}</b><br><small class="mut">${x.net>0?'a pagar':'a favor'}</small></td><td>${x.pres?badge('Presentada','ok'):badge('Pendiente','warn')}</td></tr>`).join('')||'<tr><td colspan="9" class="mut">Sin clientes para este filtro</td></tr>'}<tr><td><b>Totales (${rows.length})</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.vNet)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.deb)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.cNet)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.cre)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.sal)))}</b></td><td class="r"><b>${ars(sum(rows.map(x=>x.ret)))}</b></td><td></td><td></td></tr></tbody></table></div><p class="disc">Tocá un cliente para abrir su liquidación con el detalle de cada renglón.</p></div>
 ${top.length?'<div class="card" style="margin-top:14px"><h3>Mayores saldos a pagar</h3><canvas id="posc" data-h="220"></canvas></div>':''}`;
};
V.posiva=()=>`<div class="ph"><div><h1>IVA de la cartera</h1><p>Débito y crédito fiscal de todos los responsables inscriptos y sociedades del período, con el resultado de cada uno y el estado de su declaración jurada.</p></div></div>${impPos()}`;

/* ---------- Reportes con tu marca ---------- */
function rptMensual(c){
 const sc=sctCalc(c),ms=lastMonths(12,TODAYISO.slice(0,7)),b=S.brand;
 const rows=ms.map(ym=>{const cp=comprobantes(c.id,ym),v=r2(sum(cp.v.map(x=>(+x.neto||0)+(+x.nng||0)+(+x.ex||0)))),k=sum(cp.c.map(x=>(+x.neto||0)+(+x.nng||0)+(+x.ex||0)));const K=(c.tipo==='Responsable Inscripto'||c.tipo==='Sociedad')?ivaOne(c.id,ym,0,0):null;return{ym,v,k:r2(k),res:r2(v-k),st:K?K.salP:null}});
 const mx=Math.max(1,...rows.map(r=>Math.max(r.v,r.k))),cc=ccmaCalc(c),mono=c.tipo==='Monotributo',m=mono?monoCalc(c):null;
 return`<div class="rpt"><div class="rh">${rlogo(b)}<div><b style="font-size:18px">${esc(b.n)}</b><br><span>Reporte mensual · ${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()}</span></div></div>
 <h2>${esc(c.n)}</h2><p class="rs">CUIT ${c.cuit} · ${esc(tipoOf(c).l)}${mono?' · Categoría '+esc(c.cat):''} · Actividad principal: ${esc(c.act||'—')}${c.tipo==='Sociedad'?' · Cierre de ejercicio: '+MESES[(+(c.cierre||12))-1]:''}</p>
 <p class="rs">Impuestos inscriptos: ${impuestosDe(c).map(i=>i.cod+' '+i.n).join(' · ')}</p>
 <h3>Situación de deuda en ARCA</h3><table><tr><td>Capital vencido</td><td class="r">${ars(sc.cv)}</td></tr><tr><td>Capital no vencido</td><td class="r">${ars(sc.cnv)}</td></tr><tr><td>Intereses</td><td class="r">${ars(sc.res+sc.pun)}</td></tr><tr class="t"><td>Total adeudado</td><td class="r">${ars(sc.cv+sc.cnv+sc.res+sc.pun)}</td></tr></table>
 ${sc.deudas.length?`<table><tr class="h"><td>Impuesto</td><td>Período</td><td>Vencimiento</td><td class="r">Capital</td><td class="r">Intereses</td></tr>${sc.deudas.map(d=>`<tr><td>${esc(d.imp)}</td><td>${d.per}</td><td>${fd(d.venc)}</td><td class="r">${ars(d.cap)}</td><td class="r">${ars(d.res)}</td></tr>`).join('')}</table>`:'<p class="rs">Sin deudas registradas. ✔</p>'}
 ${cc?`<p class="rs">Saldo CCMA (${cc.mono?'monotributo':'autónomos'}): <b>${cc.sinDato?'sin dato':ars(cc.neto)}</b></p>`:''}
 <h3>Próximos vencimientos</h3><table>${sc.venc.slice(0,5).map(v=>`<tr><td>${esc(v.imp)}</td><td>${esc(v.det)}</td><td class="r">${fd(v.venc)}</td></tr>`).join('')||'<tr><td>Sin vencimientos próximos</td></tr>'}</table>
 ${mono?`<h3>Monotributo</h3><p class="rs">Facturación de los últimos 12 meses: <b>${ars(m.fac)}</b> · ${num(m.pct,0)}% del tope de la categoría ${esc(c.cat)} (${ars(m.tope)})${m.sug!==c.cat?' · Categoría que corresponde: <b>'+m.sug+'</b>':''}</p>`:''}
 <h3>${mono?'Facturación de los últimos 12 meses':'Ventas, compras y saldo técnico de IVA'}</h3>
 <table><tr class="h"><td>Mes</td><td class="r">Ventas</td><td class="r">Compras</td><td class="r">Resultado</td>${mono?'':'<td class="r">Saldo técnico IVA</td>'}</tr>${rows.map(r=>`<tr><td>${ymLbl(r.ym)}</td><td class="r">${ars(r.v)}</td><td class="r">${ars(r.k)}</td><td class="r">${ars(r.res)}</td>${mono?'':`<td class="r">${ars(r.st)}</td>`}</tr>`).join('')}<tr class="t"><td>Total</td><td class="r">${ars(sum(rows.map(r=>r.v)))}</td><td class="r">${ars(sum(rows.map(r=>r.k)))}</td><td class="r">${ars(sum(rows.map(r=>r.res)))}</td>${mono?'':'<td></td>'}</tr></table>
 <div class="rbars">${rows.map(r=>`<div><span style="height:${Math.round(r.v/mx*100)}%;background:${b.color}"></span><span style="height:${Math.round(r.k/mx*100)}%;background:#4f9dff"></span><small>${ymLbl(r.ym).slice(0,3)}</small></div>`).join('')}</div><p class="rs"><span style="color:${b.color}">■</span> Ventas · <span style="color:#4f9dff">■</span> Compras</p>
 <p class="rf">Informe elaborado por ${esc(b.n)} con datos de ARCA y de la contabilidad del cliente. ${CFG.mode==='ejemplo'?'Datos de ejemplo.':''}</p></div>`;
}
V.reportes=()=>{
 const R=S.rpt,b=S.brand,tipos=R.tipo==='mono'?['Monotributo']:['Responsable Inscripto','Sociedad','Persona humana'],cands=CL.filter(c=>tipos.includes(c.tipo));
 return`<div class="ph"><div><h1>Reportes con tu marca</h1><p>Reportes mensuales de cada cliente con el logo y los datos del estudio, listos para imprimir en PDF y mandar por email o WhatsApp.</p></div></div>
 <div class="grid g12"><div class="card"><h3>Tu marca</h3><form data-cform="brand"><label>Nombre del estudio</label><input name="n" value="${esc(b.n)}" required><div class="fr" style="margin-top:8px"><div><label>Iniciales del logo</label><input name="ini" maxlength="3" value="${esc(b.ini)}" required></div><div><label>Color</label><input type="color" name="color" value="${b.color}" style="height:38px;padding:2px"></div></div><p><button class="btn gold pri">Guardar marca</button></p></form>
  <h3 style="margin-top:14px">Tipo de reporte</h3><div class="chips"><button class="${R.tipo==='mensual'?'on':''}" data-cact="rpttipo" data-t="mensual">Mensual (RI, sociedades y personas)</button><button class="${R.tipo==='mono'?'on':''}" data-cact="rpttipo" data-t="mono">Monotributistas</button></div></div>
 <div class="card"><h3>Clientes <span><button class="btn sm" data-cact="rptall">Todos</button> <button class="btn sm" data-cact="rptnone">Ninguno</button></span></h3><div class="tw" style="max-height:300px"><table><tbody>${cands.map(c=>`<tr><td style="width:30px"><input type="checkbox" ${R.sel[c.id]?'checked':''} data-cchg="rptsel" data-id="${c.id}"></td><td>${cliCell(c)}</td><td>${tBadge(c)}</td></tr>`).join('')||'<tr><td class="mut">No hay clientes de este tipo.</td></tr>'}</tbody></table></div>
  <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold pri" data-cact="rptgen">Generar ${cands.filter(c=>R.sel[c.id]).length} reporte(s)</button>${R.gen.length?`<button class="btn" data-cact="rptprintall">🖨 Imprimir / guardar todos en PDF</button>`:''}</p>
  ${R.gen.length?`<div class="list">${R.gen.map(id=>{const c=cl(id);return`<div>${avatar(c)}<div class="g"><b>${esc(c.n)}</b><span class="mut">Reporte de ${MESES[TODAY.getMonth()]} listo</span></div><button class="btn sm" data-cact="rptver" data-id="${id}">Ver</button><a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(c.tel,'Hola '+c.n+', te enviamos el reporte mensual de '+MESES[TODAY.getMonth()]+' de '+b.n+'. Cualquier consulta, escribinos.')}">WhatsApp</a></div>`}).join('')}</div><p class="disc">El sistema arma los reportes y los deja listos. El envío lo hacés vos, con tus palabras, adjuntando el PDF.</p>`:''}</div></div>
 <div class="card" style="margin-top:14px"><h3>Exportaciones</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${[['Clientes','csvcli2'],['Vencimientos','csvven2'],['Honorarios','csvhon'],['Declaraciones juradas','csvdj']].map(r=>`<button class="btn" data-cact="${r[1]}">⬇ ${r[0]} (Excel)</button>`).join('')}</div></div>`;
};

/* ---------- Configuración ---------- */
V.config=()=>{
 const t=S.cfgTab,tabs=`<div class="tabs">${[['estudio','Estudio'],['mods','Módulos'],['datos','Datos y copias'],['usuarios','Usuarios y permisos'],['sync','Sincronización y parámetros'],['alertas','Alertas automáticas']].map(([k,l])=>`<button class="${t===k?'on':''}" data-cact="cfgtab" data-t="${k}">${l}</button>`).join('')}</div>`;
 let b='';
 if(t==='estudio')b=`<div class="grid g2"><div class="card"><h3>Datos del estudio</h3><form data-cform="brand"><label>Nombre del estudio</label><input name="n" value="${esc(S.brand.n)}" required><div class="fr" style="margin-top:8px"><div><label>Iniciales del logo</label><input name="ini" maxlength="3" value="${esc(S.brand.ini)}" required></div><div><label>Color de marca</label><input type="color" name="color" value="${S.brand.color}" style="height:38px;padding:2px"></div></div><p><button class="btn gold pri">Guardar</button></p></form></div>
  <div class="card"><h3>Equipo del estudio</h3><form data-cform="staff"><div class="tw"><table><thead><tr><th>Nombre</th><th>Rol</th></tr></thead><tbody>${STAFF.map((s,i)=>`<tr><td><input name="n${i}" value="${esc(s.n)}"></td><td><input name="r${i}" value="${esc(s.r)}"></td></tr>`).join('')}</tbody></table></div><p><button class="btn gold pri">Guardar equipo</button></p></form><p class="disc">Son los colaboradores que aparecen como responsables de cada cliente y en las tareas de la agenda.</p></div></div>
  <div class="card" style="margin-top:14px"><h3>Desarrollador</h3><p><b>Vincular Business</b> — sistemas de gestión, digitalización y fidelización para comercios y servicios.<br>WhatsApp <a href="https://wa.me/5493874484132" target="_blank" rel="noopener">(387) 4484132</a> · <a href="mailto:vincularbusiness@gmail.com">vincularbusiness@gmail.com</a></p></div>`;
 if(t==='mods')b=`<div class="card"><h3>Módulos adicionales</h3><p class="mut">El sistema trabaja como la cartera de un estudio contable. Estos módulos se pueden sumar cuando el estudio los necesite.</p><div class="list">${Object.keys(MODAREA).map(k=>`<div><div class="g"><b>${MODAREA[k]}</b><span class="mut">${{banco:'Extractos en PDF, Excel o Interbanking conciliados contra la contabilidad.',sue:'Liquidación con controles, recibos por WhatsApp o email, F.931 y Libro de Sueldos Digital.',ecom:'Tiendanube, Mercado Libre, Mercado Pago y WooCommerce facturando con impacto contable.',inv:'Mercado en vivo, carteras de comitentes, órdenes y perfil del inversor.',sitio:'Menú público de servicios del estudio con consultas por WhatsApp.'}[k]}</span></div><label class="sw"><input type="checkbox" ${CFG.mods[k]?'checked':''} data-cchg="modtog" data-k="${k}"><span></span></label></div>`).join('')}</div></div>`;
 if(t==='datos')b=`<div class="grid g2"><div class="card"><h3>Datos del sistema</h3><div class="stat"><span>Modo actual</span><b>${CFG.mode==='limpio'?'Mis datos':'Datos de ejemplo'}</b></div><div class="stat"><span>Clientes cargados</span><b>${CL.length}</b></div><div class="stat"><span>Comprobantes guardados</span><b>${sum(Object.keys(COMP).map(k=>COMP[k].v.length+COMP[k].c.length))}</b></div><div class="stat"><span>Dónde se guarda</span><b>En este navegador</b></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${CFG.mode==='ejemplo'?'<button class="btn gold pri" data-cact="limpio">Empezar en limpio</button>':''}<button class="btn" data-cact="ejemplo">🧪 Cargar datos de ejemplo</button></div><p class="disc">"Empezar en limpio" borra los datos de ejemplo y deja el sistema listo para cargar tus clientes reales. Lo que cargues queda guardado en este navegador aunque lo cierres.</p></div>
  <div class="card"><h3>Copias de seguridad</h3><p class="mut">Descargá un archivo con todos tus datos para guardarlo o pasarlo a otra computadora.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold pri" data-cact="bkup">⬇ Descargar copia</button><label class="btn" style="margin:0;cursor:pointer">⬆ Restaurar copia<input type="file" accept=".json" hidden data-cchg="bkrest"></label></div><h3 style="margin-top:14px">Importar clientes</h3><p class="mut">Desde un Excel o CSV con CUIT, nombre y condición.</p><button class="btn" data-cact="cliimp">📄 Importar clientes</button></div></div>`;
 if(t==='usuarios')b=`<div class="grid g2"><div class="card"><h3>Usuarios</h3><div class="tw"><table><thead><tr><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead><tbody>${USERS.map(u=>`<tr><td><b>${esc(u.n)}</b></td><td>${esc(u.mail)}</td><td>${badge(u.r==='admin'?'Administrador':'Secretaria',u.r==='admin'?'gold':'info')}</td></tr>`).join('')}</tbody></table></div>
  <form data-cform="newuser" style="margin-top:12px"><div class="fr"><div><label>Nombre</label><input name="n" required></div><div><label>Email</label><input type="email" name="m" required></div><div><label>Rol</label><select name="r"><option value="sec">Secretaria</option><option value="admin">Administrador</option></select></div><div><button class="btn gold pri">Agregar</button></div></div></form></div>
  <div class="card"><h3>Permisos de la secretaria <button class="btn sm" data-cact="permreset2">Restablecer</button></h3><div class="tw" style="max-height:440px"><table><thead><tr><th>Área</th><th>Admin</th><th>Secretaria</th></tr></thead><tbody>${AREAS.map(a=>`<tr><td>${a[1]}${MODAREA[a[0]]&&!CFG.mods[a[0]]?' <small class="mut">(módulo desactivado)</small>':''}</td><td>✔</td><td><input type="checkbox" ${PERM.sec[a[0]]?'checked':''} data-cchg="perm2" data-m="${a[0]}"></td></tr>`).join('')}<tr><td>Configuración, usuarios y API</td><td>✔</td><td class="mut">Solo administrador</td></tr></tbody></table></div></div></div>
  <div class="card" style="margin-top:14px"><h3>Registro de actividad</h3><div class="tw" style="max-height:300px"><table><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Acción</th></tr></thead><tbody>${LOGA.map(x=>`<tr><td>${new Date(x.ts).toLocaleString('es-AR')}</td><td>${esc(x.u)}</td><td style="white-space:normal">${esc(x.m)}</td></tr>`).join('')||'<tr><td colspan="3" class="mut">Sin actividad</td></tr>'}</tbody></table></div></div>`;
 if(t==='sync')b=`<div class="grid g2"><div class="card"><h3>Sincronización con ARCA</h3><div class="stat"><span>Frecuencia</span><b>Todos los días a las ${CFG.hora}</b></div><div class="stat"><span>Última sincronización</span><b>${CFG.lastSync?new Date(CFG.lastSync).toLocaleString('es-AR'):'Nunca'}</b></div><div class="stat"><span>Clientes con clave fiscal</span><b>${CL.filter(c=>c.clave).length} de ${CL.length}</b></div><div class="stat"><span>Acceso</span><b>Solo lectura</b></div><p><button class="btn gold pri" data-cact="syncnow">🔄 Sincronizar ahora (simulado)</button></p><p class="disc">En la versión real se leen Mis Comprobantes, el Sistema de Cuentas Tributarias, la CCMA, el Domicilio Fiscal Electrónico, el Portal IVA y el Sistema Registral de cada CUIT, en modo lectura y con la clave fiscal cifrada. En esta demo la sincronización es simulada.</p></div>
  <div class="card"><h3>Parámetros</h3><form data-cform="params"><label>Tasa de interés resarcitorio mensual (%)</label><input type="number" step="0.01" name="tasa" value="${CFG.tasaRes}"><p class="disc">Valor de ejemplo, se usa para estimar intereses de deudas vencidas. Verificá la tasa vigente.</p><label style="margin-top:8px">Hora de sincronización diaria</label><input type="time" name="hora" value="${CFG.hora}"><p><button class="btn gold pri">Guardar</button></p></form>
  <h3 style="margin-top:12px">Escala de Monotributo · oficial ARCA desde ${MONO_VIG}</h3><div class="tw" style="max-height:220px"><table><thead><tr><th>Cat.</th><th class="r">Ingresos anuales hasta</th><th class="r">Cuota servicios</th><th class="r">Cuota bienes</th></tr></thead><tbody>${MONO.map(m=>`<tr><td><b>${m[0]}</b></td><td class="r">${ars(m[1])}</td><td class="r">${ars(CCMA_CUOTA[m[0]])}</td><td class="r">${ars(CCMA_CUOTA_B[m[0]])}</td></tr>`).join('')}</tbody></table></div><p class="disc">Valores oficiales de ARCA. Se actualizan dos veces por año (febrero y agosto) según el IPC.</p></div></div>`;
 if(t==='alertas')b=`<div class="card" style="max-width:720px"><h3>Alertas automáticas</h3>${['Aviso de vencimientos a clientes por WhatsApp (3 días antes)','Reclamo automático de documentación faltante','Recordatorio de honorarios vencidos','Alerta de tope de Monotributo (85%)','Aviso de nueva notificación en el Domicilio Fiscal Electrónico','Aviso de deuda vencida en el Sistema de Cuentas Tributarias','Aviso de rebalanceo de cartera por desvío de perfil'].map(a=>`<p style="margin:6px 0"><label style="color:var(--txt);font-size:13px"><input type="checkbox" checked> ${a}</label></p>`).join('')}<p class="disc">En la demo los avisos se muestran en la bandeja de entrada; el envío por WhatsApp o email se activa en la versión real.</p></div>`;
 return`<div class="ph"><div><h1>Ajustes del estudio</h1><p>Datos del estudio, módulos, copias de seguridad, usuarios y parámetros.</p></div></div>${tabs}${b}`;
};

/* ---------- Alta, edición e importación de clientes ---------- */
function cliForm(c){c=c||{};const nuevo=!c.id,t=c.tipo||(S.view==='soc'?'Sociedad':S.view==='ri'?'Responsable Inscripto':S.view==='ph'?'Persona humana':'Monotributo');
 return`<form data-cform="cliente" id="cliF" data-t="${TIPOS[t].k}"><input type="hidden" name="id" value="${c.id||''}">
 <div class="fr"><div><label>CUIT *</label><input name="cuit" value="${esc(c.cuit||'')}" placeholder="20-12345678-9" required data-cinp="cuitchk" inputmode="numeric"><small id="cuitMsg" class="mut"></small></div><div style="grid-column:span 2"><label>Apellido y nombre / Razón social *</label><input name="n" value="${esc(c.n||'')}" required></div></div>
 <div class="fr"><div><label>Condición fiscal *</label><select name="tipo" data-cchg="clitipo">${Object.keys(TIPOS).map(k=>`<option value="${k}" ${t===k?'selected':''}>${TIPOS[k].l}</option>`).join('')}</select></div><div class="f-mono"><label>Categoría</label><select name="cat">${MONO.map(m=>`<option ${(c.cat||'A')===m[0]?'selected':''}>${m[0]}</option>`).join('')}</select></div><div class="f-mono"><label>Tipo de actividad (monotributo)</label><select name="bienes"><option value="">Locaciones y prestaciones de servicios</option><option value="1" ${c.bienes?'selected':''}>Venta de cosas muebles</option></select></div><div class="f-soc"><label>Cierre de ejercicio</label><select name="cierre">${MESES.map((m,i)=>{const v=String(i+1).padStart(2,'0');return`<option value="${v}" ${(c.cierre||'12')===v?'selected':''}>${m}</option>`}).join('')}</select></div><div><label>Inicio de actividades</label><input type="date" name="alta" value="${c.alta||''}"></div></div>
 <div class="fr"><div style="grid-column:span 2"><label>Actividad principal</label><input name="act" value="${esc(c.act||'')}" placeholder="Ej: Venta al por menor de artículos de ferretería"></div><div><label>Código de actividad (opcional)</label><input name="clae" value="${esc(c.clae||'')}"></div></div>
 <div class="fr"><div style="grid-column:span 2"><label>Domicilio fiscal</label><input name="dom" value="${esc(c.dom||'')}"></div><div><label>Localidad</label><input name="loc" value="${esc(c.loc||'')}"></div><div><label>Provincia</label><select name="prov">${PROVS.map(p=>`<option ${(c.prov||'Salta')===p?'selected':''}>${p}</option>`).join('')}</select></div></div>
 <div class="fr"><div><label>Email</label><input type="email" name="mail" value="${esc(c.mail&&c.mail!=='—'?c.mail:'')}"></div><div><label>WhatsApp (con 549…)</label><input name="tel" value="${esc(c.tel||'549387')}" inputmode="numeric"></div><div><label>Responsable en el estudio</label><select name="resp">${STAFF.map((s,i)=>`<option value="${i}" ${+(c.resp||0)===i?'selected':''}>${esc(s.n)}</option>`).join('')}</select></div><div><label>Honorario mensual</label><input type="number" name="hon" min="0" value="${c.hon||0}"></div></div>
 <div class="fr"><div><label>Empleados en relación de dependencia</label><input type="number" name="emp" min="0" value="${c.emp||0}"></div><div><label style="display:flex;gap:6px;align-items:center;color:var(--txt);margin-top:22px"><input type="checkbox" name="inv" ${c.inv?'checked':''}> Asesoramiento de inversiones</label></div><div style="grid-column:span 2"><label>Clave fiscal de ARCA ${c.clave?badge('cargada','ok'):''}</label><input type="password" name="clave" autocomplete="new-password" placeholder="${c.clave?'••••••• (no se muestra)':'Se usa solo para sincronizar, en modo lectura'}"><small class="mut">En la demo no se guarda ni se envía a ningún lado; solo se marca como cargada.</small></div></div>
 <div id="cliErr" class="dn" style="margin-top:8px"></div>
 <p style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn gold pri">${nuevo?'Agregar cliente':'Guardar cambios'}</button>${!nuevo&&S.role==='admin'?`<button type="button" class="btn bad" data-cact="clidel" data-id="${c.id}">Dar de baja</button>`:''}</p></form>`}
function cliImport(rows,src){
 const hd=(rows[0]||[]).map(x=>String(x).toLowerCase()),col=re=>hd.findIndex(h=>re.test(h));
 const ix={cuit:col(/cuit/),n:col(/nombre|raz[oó]n|denomin/),tipo:col(/condici|tipo/),cat:col(/categ/),act:col(/actividad/),prov:col(/provincia/),mail:col(/mail/),tel:col(/whats|tel/),hon:col(/honor/),emp:col(/emplead/)};
 const res={n:0,err:[]};if(ix.cuit<0||ix.n<0){res.err.push('El archivo tiene que tener columnas "cuit" y "nombre"');return res}
 rows.slice(1).forEach((r,i)=>{const cuit=fmtCuit(r[ix.cuit]),n=String(r[ix.n]||'').trim();if(!cuit&&!n)return;
  if(!cuitOk(cuit)){res.err.push('Fila '+(i+2)+': CUIT inválido ('+(r[ix.cuit]||'vacío')+')');return}
  if(!n){res.err.push('Fila '+(i+2)+': falta el nombre');return}
  if(CL.some(c=>c.cuit===cuit)){res.err.push('Fila '+(i+2)+': el CUIT '+cuit+' ya está en la cartera');return}
  const tt=String(ix.tipo>=0?r[ix.tipo]:'').toLowerCase(),tipo=/mono/.test(tt)?'Monotributo':/soc|s\.?a|srl/.test(tt)?'Sociedad':/humana|ganancias|bienes/.test(tt)?'Persona humana':/inscript|ri\b/.test(tt)?'Responsable Inscripto':(/^3/.test(cuit)?'Sociedad':'Monotributo');
  const c={id:NEXTCL++,real:true,n,cuit,tipo,cat:tipo==='Monotributo'?String(ix.cat>=0?r[ix.cat]:'A').toUpperCase().slice(0,1)||'A':undefined,act:ix.act>=0?String(r[ix.act]||''):'',prov:ix.prov>=0&&PROVS.includes(r[ix.prov])?r[ix.prov]:'Salta',loc:'',dom:'',mail:ix.mail>=0?String(r[ix.mail]||''):'',tel:ix.tel>=0?String(r[ix.tel]||'').replace(/\D/g,''):'',resp:0,hon:ix.hon>=0?pnum(r[ix.hon]):0,emp:ix.emp>=0?Math.max(0,Math.round(pnum(r[ix.emp]))):0,serv:[],clave:false,sync:0,alta:''};
  if(tipo==='Monotributo'&&!MONO.some(m=>m[0]===c.cat))c.cat='A';if(tipo==='Sociedad')c.cierre='12';
  c.det=TIPOS[tipo].l+(c.act?' · '+c.act:'');CL.push(c);ensureVen(c,0,3);res.n++});
 logA('Importación de clientes ('+src+'): '+res.n+' cargados, '+res.err.length+' rechazados');return res;
}

/* ---------- Acciones de la cartera ---------- */
Object.assign(ACT,{
 loginas(d){S.role=d.r;$('#ctb-login').classList.remove('on');logA('Inicio de sesión');applyBrand();const h=location.hash.replace('#','');S.view='inicio';S.ctx=null;if(h&&h!=='publico'&&(V[h]||/^c\//.test(h))){syncHash();if(S.view==='inicio')render()}else goView('inicio');toast('Sesión iniciada como '+(d.r==='admin'?'Administrador':'Secretaria'))},
 notif(){goView('bandeja')},
 gsel(d){$('#ctb-gsr').hidden=true;$('#ctb-gs').value='';goC(d.id,'resumen')},
 ficha(d){goC(d.id,'resumen')},
 cgo(d){goC(S.ctx,d.v)},
 cgo2(d){goC(d.id,d.v)},
 posver(d){goC(d.id,'iva')},
 cfgmods(){S.cfgTab='mods';goView('config')},
 cfgtab(d){S.cfgTab=d.t;render()},
 bxopen(d){const x=bandejaItems().find(y=>y.k===d.k);if(!x)return;if(x.tipo==='dfe'){const f=DFE.find(y=>y.id===x.ref);if(f)f.leida=true}else NOTIFREAD[x.k]=1;
  const to={dfe:'dfe',venc:'resumen'};const cv=x.tipo==='dfe'?'dfe':/Credenciales/.test(x.t)?'registral':/tope|exclusión/i.test(x.t)?'mono':/SCT/.test(x.t)?'sct':/IA/.test(x.t)?'ia':to[x.tipo]||'resumen';goC(x.cid,cv)},
 bxall(){bandejaItems().forEach(x=>{if(x.tipo==='dfe'){const f=DFE.find(y=>y.id===x.ref);if(f)f.leida=true}else NOTIFREAD[x.k]=1});toast('Bandeja al día ✔');render()},
 bdjt(d){S.bdj.t=d.t;render()},
 cartchip(d){const f=S.cart2.f[d.k]=S.cart2.f[d.k]||{};f[d.f]=!f[d.f];render()},
 cartxls(d){const R=carteraRows(d.k),k=d.k;const head=k==='mono'?['Cliente','CUIT','Categoría','Facturación 12 meses','Tope','% del tope','Categoría que corresponde','Ventas del período','Compras del período','Saldo CCMA']:['Cliente','CUIT','Condición','Actividad','Ventas del período','Compras del período','IVA a pagar','Saldo a favor','DDJJ IVA','Deuda SCT vencida','DFE sin leer'];
  const rows=R.map(o=>k==='mono'?[o.c.n,o.c.cuit,o.c.cat,o.m.fac,o.m.tope,Math.round(o.m.pct),o.m.sug,o.vtas,o.cmps,o.ccma==null?'':o.ccma]:[o.c.n,o.c.cuit,tipoOf(o.c).l,o.c.act||'',o.vtas,o.cmps,o.iva?Math.max(o.iva.net,0):'',o.iva?(o.iva.net>0?0:o.iva.favor):'',o.iva?(o.djIva?'Presentada':'Pendiente'):'',o.deuda,o.dfe]);
  xlsxDownload('cartera_'+k+'_'+S.ivaYM+'.xlsx',[{name:'Cartera',rows:[head,...rows]}])},
 clinew(d){modal('Agregar cliente',cliForm(d&&d.t&&d.t!=='todos'?{tipo:Object.keys(TIPOS).find(k=>TIPOS[k].k===d.t)}:null))},
 cliedit(d){const c=cl(d.id);modal('Editar cliente · '+esc(c.n),cliForm(c))},
 clidel(d){const c=cl(d.id);modal('Dar de baja a '+esc(c.n),`<p>Se va a quitar a <b>${esc(c.n)}</b> de la cartera con sus vencimientos, comprobantes, notificaciones y declaraciones juradas. No se puede deshacer.</p><p style="display:flex;gap:8px"><button class="btn bad" data-cact="clidel2" data-id="${c.id}">Sí, dar de baja</button><button class="btn" data-cact="close">Cancelar</button></p>`)},
 clidel2(d){const id=+d.id,n=cl(id).n;const rm=a=>{for(let i=a.length-1;i>=0;i--)if(a[i].cid===id)a.splice(i,1)};[VEN,FACT,DOCS,RET,DDJJ,DFE,TASKS,PAGOS,HAC].forEach(rm);Object.keys(COMP).forEach(k=>{if(k.split('|')[0]===String(id))delete COMP[k]});delete AS[id];delete EMPL[id];delete PF[id];const i=CL.findIndex(c=>c.id===id);if(i>=0)CL.splice(i,1);logA('Cliente dado de baja: '+n);closeModal();toast('Cliente dado de baja');goView('todos')},
 cliimp(){modal('Importar clientes',`<p class="mut">Subí un Excel (.xlsx) o CSV con una fila por cliente. Columnas: <b>cuit</b>, <b>nombre</b>, condición (monotributo / responsable inscripto / sociedad / persona humana), categoría, actividad, provincia, email, whatsapp, honorario, empleados.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn gold pri" style="margin:0;cursor:pointer">📄 Elegir archivo<input type="file" accept=".xlsx,.csv,.txt" hidden data-cchg="cliimpf"></label><button class="btn" data-cact="cliplant">Descargar plantilla</button></div><p class="disc">Se valida el CUIT de cada fila con su dígito verificador y se rechazan los repetidos.</p>`)},
 cliplant(){xlsxDownload('plantilla_clientes.xlsx',[{name:'Clientes',rows:[['cuit','nombre','condicion','categoria','actividad','provincia','email','whatsapp','honorario','empleados'],[mkCuit('20-30111222-0'),'Pérez, Juan','Monotributo','C','Servicios de reparación','Salta','jperez@correo.com','5493871234567',45000,0],[mkCuit('30-71555666-0'),'Ejemplo S.R.L.','Sociedad','','Comercio mayorista','Salta','admin@ejemplo.com','5493877654321',180000,4]]}])},
 limpio(){modal('Empezar en limpio',`<p>Se van a borrar <b>todos los datos de ejemplo</b> (clientes, comprobantes, vencimientos, declaraciones, notificaciones) y el sistema queda listo para cargar tu cartera real.</p><p class="mut">Lo que cargues se guarda en este navegador. Se mantienen tu marca, el equipo, los usuarios y los permisos. Podés volver a los datos de ejemplo cuando quieras desde Configuración.</p><p style="display:flex;gap:8px"><button class="btn gold pri" data-cact="limpio2">Sí, empezar en limpio</button><button class="btn" data-cact="close">Cancelar</button></p>`)},
 limpio2(){wipeAll();closeModal();toast('Listo: el sistema está vacío y listo para tus clientes');goView('inicio')},
 ejemplo(){if(!CL.length)return ACT.ejemplo2();modal('Cargar datos de ejemplo',`<p>Se reemplaza todo lo cargado por 6 clientes de ejemplo completos (monotributistas, responsable inscripto, sociedades y persona humana). ${CFG.mode==='limpio'?'<b>Si tenés datos propios, descargá antes una copia de seguridad.</b>':''}</p><p style="display:flex;gap:8px;flex-wrap:wrap">${CFG.mode==='limpio'?'<button class="btn" data-cact="bkup">⬇ Descargar copia primero</button>':''}<button class="btn bad" data-cact="ejemplo2">Sí, cargar los ejemplos</button><button class="btn" data-cact="close">Cancelar</button></p>`)},
 ejemplo2(){try{localStorage.removeItem(LSKEY);localStorage.setItem('vb_ctb_boot','ejemplo')}catch(e){}window.removeEventListener('beforeunload',()=>{});_noSave=true;window.location.reload()},
 bkup(){const b=new Blob([JSON.stringify(snapshot())],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sistema-vb-copia-'+TODAYISO+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600);logA('Copia de seguridad descargada');toast('Copia de seguridad descargada ✔')},
 syncnow(){CFG.lastSync=Date.now();CL.forEach(c=>{if(c.clave)c.sync=CFG.lastSync});logA('Sincronización con ARCA (simulada)');toast('Sincronización simulada: '+CL.filter(c=>c.clave).length+' clientes al día'+(CL.some(c=>!c.clave)?' · '+CL.filter(c=>!c.clave).length+' sin clave fiscal':''));render()},
 permreset2(){permDefaults();logA('Permisos de la secretaria restablecidos');render()},
 rpttipo(d){S.rpt.tipo=d.t;S.rpt.sel={};S.rpt.gen=[];render()},
 rptall(){const tipos=S.rpt.tipo==='mono'?['Monotributo']:['Responsable Inscripto','Sociedad','Persona humana'];CL.filter(c=>tipos.includes(c.tipo)).forEach(c=>S.rpt.sel[c.id]=1);render()},
 rptnone(){S.rpt.sel={};render()},
 rptgen(){const tipos=S.rpt.tipo==='mono'?['Monotributo']:['Responsable Inscripto','Sociedad','Persona humana'];S.rpt.gen=CL.filter(c=>tipos.includes(c.tipo)&&S.rpt.sel[c.id]).map(c=>c.id);if(!S.rpt.gen.length)return toast('Elegí al menos un cliente');logA(S.rpt.gen.length+' reportes generados');toast(S.rpt.gen.length+' reportes listos ✔');render()},
 rptver(d){modal('Reporte mensual',`<div class="rptwrap">${rptMensual(cl(d.id))}</div><p class="noprint"><button class="btn gold pri" data-cact="rptprint1" data-id="${d.id}">🖨 Imprimir / guardar PDF</button></p>`)},
 rptprint1(d){printHTML(rptMensual(cl(d.id)))},
 rptprintall(){printHTML(S.rpt.gen.map(id=>rptMensual(cl(id))).join(''))},
 csvcli2(){xlsxDownload('clientes.xlsx',[{name:'Clientes',rows:[['Cliente','CUIT','Condición','Categoría','Actividad','Provincia','Email','WhatsApp','Responsable','Honorario','Empleados'],...CL.map(c=>[c.n,c.cuit,tipoOf(c).l,c.cat||'',c.act||'',c.prov||'',c.mail||'',c.tel||'',(STAFF[c.resp]||{}).n||'',+c.hon||0,+c.emp||0])]}])},
 csvven2(){xlsxDownload('vencimientos.xlsx',[{name:'Vencimientos',rows:[['Fecha','Obligación','Cliente','CUIT','Estado'],...VEN.filter(v=>CL.some(c=>c.id===v.cid)).map(v=>[fd(v.fecha),v.tipo,cl(v.cid).n,cl(v.cid).cuit,venEst(v)])]}])},
 csvdj(){xlsxDownload('declaraciones_juradas.xlsx',[{name:'DDJJ',rows:[['Presentada','Formulario','Impuesto','Cliente','CUIT','Período','Importe','Saldo a favor','Transacción','VEP'],...DDJJ.filter(d=>CL.some(c=>c.id===d.cid)).map(d=>[new Date(d.ts).toLocaleString('es-AR'),d.form,d.imp,cl(d.cid).n,cl(d.cid).cuit,d.ym,d.importe,d.favor,d.trans,d.vep||''])]}])},
 agmode(d){S.ag.mode=d.m;render()},
 agnav(d){const A=S.ag,k=+d.d;if(A.mode==='mes'){let m=A.m+k,y=A.y;if(m<0){m=11;y--}if(m>11){m=0;y++}A.m=m;A.y=y}else{A.d=iso(addD(pd(A.d),k*(A.mode==='semana'?7:1)))}render()},
 aghoy(){const A=S.ag;A.y=TODAY.getFullYear();A.m=TODAY.getMonth();A.d=TODAYISO;render()},
 agday(d,t,e){if(e.target.closest('.agv,.agt'))return;S.ag.d=d.d;S.ag.mode='dia';render()},
 agven(d){const L=VEN.filter(v=>v.fecha===d.f&&venBase(v.tipo)===d.t&&CL.some(c=>c.id===v.cid));
  modal(esc(d.t)+' · '+fd(d.f),`<p class="mut">Tildá los clientes a medida que se presentan o pagan. "No corresponde" lo saca de la lista para este período.</p><div class="tw"><table><tbody>${L.map(v=>{const c=cl(v.cid),e=venEst(v);return`<tr><td style="width:30px">${v.estado==='No corresponde'?'':`<input type="checkbox" ${v.estado==='Presentado'?'checked':''} data-cchg="agchk" data-id="${v.id}">`}</td><td>${cliCell(c)}</td><td>CUIT terminado en ${c.cuit.slice(-1)}</td><td>${badge(e,stBadge(e))}</td><td>${v.estado==='No corresponde'?`<button class="btn sm" data-cact="agnc" data-id="${v.id}" data-u="1">Restaurar</button>`:`<button class="btn sm" data-cact="agnc" data-id="${v.id}">No corresponde</button>`} <button class="btn sm" data-cact="cgo2" data-id="${c.id}" data-v="sct">Ficha</button></td></tr>`}).join('')}</tbody></table></div>`)},
 agnc(d){const v=VEN.find(x=>x.id===+d.id);if(!v)return;v.estado=d.u?'Pendiente':'No corresponde';logA((d.u?'Restaurado: ':'No corresponde: ')+v.tipo+' · '+cl(v.cid).n);const f=v.fecha,t=venBase(v.tipo);ACT.agven({f,t});render()},
 agnew(){modal('Nueva tarea',taskForm(null))},
 agtask(d){const t=TASKS.find(x=>x.id===+d.id);if(t)modal('Tarea',taskForm(t))},
 agtdel(d){const i=TASKS.findIndex(x=>x.id===+d.id);if(i>=0)TASKS.splice(i,1);closeModal();toast('Tarea eliminada');render()}
});
Object.assign(CHG,{
 agwho(v){S.ag.who=v;render()},agtag(v){S.ag.tag=v;render()},agshow(v){S.ag.show=v;render()},
 agchk(v,t){const x=VEN.find(y=>y.id===+t.dataset.id);if(x){x.estado=t.checked?'Presentado':'Pendiente';logA((t.checked?'Presentado: ':'Pendiente: ')+x.tipo+' · '+cl(x.cid).n);render()}},
 rptsel(v,t){S.rpt.sel[+t.dataset.id]=t.checked?1:0},
 modtog(v,t){CFG.mods[t.dataset.k]=t.checked;logA('Módulo '+MODAREA[t.dataset.k]+(t.checked?' activado':' desactivado'));toast(MODAREA[t.dataset.k]+(t.checked?' activado':' desactivado'));render()},
 perm2(v,t){PERM.sec[t.dataset.m]=t.checked;logA('Permiso '+(t.checked?'otorgado':'quitado')+' a la secretaria: '+(AREAS.find(a=>a[0]===t.dataset.m)||[0,''])[1]);toast(t.checked?'Permiso otorgado':'Permiso quitado')},
 clitipo(v,t){const f=t.form;if(f)f.dataset.t=TIPOS[v].k},
 bkrest(v,t){const f=t.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const sn=JSON.parse(String(r.result));if(!sn||sn.ver!==2)throw new Error('formato');restore(sn);normalizeAll();save(true);logA('Copia de seguridad restaurada');toast('Copia restaurada ✔ ('+CL.length+' clientes)');goView('inicio')}catch(e){toast('El archivo no es una copia válida de Vincular Business')}};r.readAsText(f);try{t.value=''}catch(e){}},
 cliimpf(v,t){const f=t.files[0];if(!f)return;fileRows(f,'clientes',res=>{if(res.err)return toast('No se pudo leer: '+res.err);const r=cliImport(res.rows,res.src);modal('Importación de clientes',`<p>${badge(r.n+' clientes cargados','ok')} ${r.err.length?badge(r.err.length+' filas rechazadas','bad'):''}</p><div class="list">${r.err.slice(0,20).map(e=>`<div><span>❌</span><div class="g">${esc(e)}</div></div>`).join('')}</div><p><button class="btn gold pri" data-cact="go" data-v="todos">Ver la cartera</button></p>`);render()});try{t.value=''}catch(e){}}
});
Object.assign(INP,{
 gs(v){const b=$('#ctb-gsr'),q=v.toLowerCase().trim();if(!q){b.hidden=true;return}const r=CL.filter(c=>(c.n+' '+c.cuit+' '+c.cuit.replace(/\D/g,'')).toLowerCase().includes(q)).slice(0,8).map(c=>`<div data-cact="gsel" data-id="${c.id}" style="display:flex;gap:8px;align-items:center">${avatar(c,24)}<span>${esc(c.n)} <span class="mut">${c.cuit}</span></span></div>`);b.innerHTML=r.join('')||'<div class="mut">Sin resultados</div>';b.hidden=false},
 bdjq(v,t){S.bdj.q=v;render();const i=$('[data-cinp=bdjq]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},
 cartq(v,t){S.cart2.q=v;render();const i=$('[data-cinp=cartq]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},
 cuitchk(v,t){const m=$('#cuitMsg'),f=t.form,id=+(f.elements.id.value||0),cu=fmtCuit(v),d=cu.replace(/\D/g,'');if(!m)return;
  if(d.length<11){m.textContent=d.length?'Faltan dígitos ('+d.length+'/11)':'';m.className='mut';return}
  if(!cuitOk(cu)){m.textContent='✘ El dígito verificador no coincide';m.className='dn';return}
  if(CL.some(c=>c.cuit===cu&&c.id!==id)){m.textContent='✘ Ya hay un cliente con este CUIT';m.className='dn';return}
  m.textContent='✔ CUIT válido';m.className='up';if(!id&&/^3/.test(d)&&f.elements.tipo.value==='Monotributo'){f.elements.tipo.value='Sociedad';f.dataset.t='soc'}}
});
Object.assign(FRM,{
 cliente(f,form){
  const id=+(f.get('id')||0),cuit=fmtCuit(f.get('cuit')),n=String(f.get('n')||'').trim(),tipo=f.get('tipo'),err=[];
  if(!cuitOk(cuit))err.push('El CUIT no es válido: revisá el dígito verificador.');
  if(CL.some(c=>c.cuit===cuit&&c.id!==id))err.push('Ya hay un cliente con ese CUIT.');
  if(!n)err.push('Falta el nombre o la razón social.');
  if(err.length){$('#cliErr').innerHTML=err.map(e=>'• '+esc(e)).join('<br>');return}
  const data={n,cuit,tipo,alta:f.get('alta')||'',act:String(f.get('act')||'').trim(),clae:String(f.get('clae')||'').trim(),dom:String(f.get('dom')||'').trim(),loc:String(f.get('loc')||'').trim(),prov:f.get('prov'),mail:String(f.get('mail')||'').trim(),tel:String(f.get('tel')||'').replace(/\D/g,''),resp:+f.get('resp')||0,hon:+f.get('hon')||0,emp:Math.max(0,+f.get('emp')||0),inv:!!f.get('inv')};
  if(tipo==='Monotributo'){data.cat=f.get('cat');data.bienes=!!f.get('bienes')}if(tipo==='Sociedad')data.cierre=f.get('cierre');
  if(f.get('clave'))data.clave=true;
  data.det=TIPOS[tipo].l+(data.act?' · '+data.act:'');
  if(id){const c=cl(id),prev=c.tipo,prevEmp=c.emp;Object.assign(c,data);if(tipo!=='Monotributo')delete c.cat;if(prev!==tipo||(prevEmp>0)!==(c.emp>0))regenVen(c);if(c.inv&&!PF[c.id])PF[c.id]={ars:0,usd:0,pos:[],real:0};logA('Cliente editado: '+c.n);closeModal();toast('Cambios guardados ✔');render()}
  else{const c=Object.assign({id:NEXTCL++,real:true,serv:[],sync:0,clave:!!data.clave},data);if(c.inv)PF[c.id]={ars:0,usd:0,pos:[],real:0};CL.push(c);ensureVen(c,0,3);logA('Cliente agregado: '+c.n+' ('+c.cuit+')');closeModal();toast('Cliente agregado: ya tiene su calendario de vencimientos ✔');goC(c.id,'resumen')}
 },
 task2(f){const id=+(f.get('id')||0),o={t:f.get('t'),desc:f.get('desc'),due:f.get('due'),who:+f.get('who'),cid:+f.get('cid')||0,col:+f.get('col'),pr:f.get('pr'),tags:TAGS.filter(g=>f.get('tag_'+g))};
  if(id){Object.assign(TASKS.find(x=>x.id===id)||{},o)}else TASKS.push(Object.assign({id:Date.now()},o));logA((id?'Tarea editada: ':'Tarea creada: ')+o.t);closeModal();toast(id?'Tarea guardada ✔':'Tarea creada ✔');render()},
 staff(f){STAFF.forEach((s,i)=>{s.n=f.get('n'+i)||s.n;s.r=f.get('r'+i)||s.r});logA('Equipo actualizado');toast('Equipo guardado ✔');render()},
 params(f){CFG.tasaRes=Math.max(0,+f.get('tasa')||0);CFG.hora=f.get('hora')||CFG.hora;logA('Parámetros actualizados');toast('Parámetros guardados ✔');render()}
});
let _noSave=false;const _saveV2=save;save=function(now){if(_noSave)return;_saveV2(now)};

/* =====================================================================
   FICHA DEL CLIENTE: menú propio, comprobantes, liquidaciones, datos de ARCA
   ===================================================================== */
const CV={};
V.cliente=()=>{
 const c=cl(S.ctx),cv=S.cv||'resumen',item=navCliente(c).find(n=>n[0]===cv&&!n[3]),sec=item?item[1]:({perf:'Perfil del inversor'}[cv]||'Resumen');
 const head=`<div class="crumb"><a data-cact="go" data-v="${tipoOf(c).k}">Clientes</a><span>›</span><a data-cact="cgo" data-v="resumen">${esc(c.n)}</a><span>›</span><b>${esc(sec)}</b><div style="flex:1"></div><label class="per">Período <input type="month" value="${S.ivaYM}" data-cchg="ivaym"></label>${canA('clientes_edit')?`<button class="btn gold pri sm" data-cact="cliedit" data-id="${c.id}">✏️ Editar cliente</button>`:''}</div>`;
 const area=CVAREA[cv]||'cartera';
 if(!areaOn(area))return head+modOff(area);
 if(!CV[cv]||!canA(area))return head+denied();
 return head+CV[cv](c);
};
CHG.ivaym=v=>{if(v){S.ivaYM=v;S.rg={d:null,h:null};render()}};

/* ---------- Resumen del cliente ---------- */
CV.resumen=c=>{
 const ym=S.ivaYM,cp=comprobantes(c.id,ym),sc=sctCalc(c),cc=ccmaCalc(c),dfe=DFE.filter(x=>x.cid===c.id).sort((a,b)=>a.leida-b.leida||(a.f<b.f?1:-1)),imps=impuestosDe(c);
 const vt=r2(sum(cp.v.map(cbTot))),ct=r2(sum(cp.c.map(cbTot))),mono=c.tipo==='Monotributo',m=mono?monoCalc(c):null,iva=(c.tipo==='Responsable Inscripto'||c.tipo==='Sociedad')?ivaCalc(c.id,ym):null;
 const ms=lastMonths(12);chartBars2('rch',ms.map(x=>MESES[+x.slice(5)-1].slice(0,3)),ms.map(x=>r2(sum(comprobantes(c.id,x).v.map(cbTot)))),ms.map(x=>r2(sum(comprobantes(c.id,x).c.map(cbTot)))),['Ventas','Compras']);
 const hon=FACT.filter(f=>f.cid===c.id&&estF(f)!=='Cobrada'),docP=DOCS.filter(d=>d.cid===c.id&&d.estado==='Pendiente'),vp=VEN.filter(v=>v.cid===c.id&&v.estado==='Pendiente'&&v.fecha>=TODAYISO);
 const vacio=c.real&&!Object.keys(COMP).some(k=>k.split('|')[0]===String(c.id)&&(COMP[k].v.length||COMP[k].c.length));
 return`<div class="clihead">${avatar(c,56)}<div style="flex:1;min-width:0"><h1 style="margin:0">${esc(c.n)}</h1><p class="mut" style="margin:2px 0 6px">CUIT ${c.cuit} · ${esc(c.act||'Sin actividad cargada')} · ${esc(c.loc?c.loc+', ':'')}${esc(c.prov||'')}</p>${tBadge(c)} ${c.clave?badge('Clave fiscal cargada','ok'):badge('Falta clave fiscal','bad')} ${badge('Sincronizado '+(c.sync?new Date(c.sync).toLocaleDateString('es-AR'):'nunca'),'info')}</div>
 <div class="qa">${canA('comprobantes')?`<button class="btn" data-cact="cbnew" data-tp="V">+ Venta</button><button class="btn" data-cact="cbnew" data-tp="C">+ Compra</button>`:''}${canA('ia')?'<button class="btn" data-cact="cgo" data-v="ia">📷 Foto</button>':''}<a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel||'','Hola '+c.n+', te escribimos de '+S.brand.n+'.')}">WhatsApp</a></div></div>
 ${vacio?`<div class="modebar"><span>📝</span><div style="flex:1">Este cliente todavía no tiene comprobantes. Cargalos a mano, importá el archivo de "Mis Comprobantes" de ARCA o sacale una foto a cada factura.</div>${canA('comprobantes')?'<button class="btn gold pri sm" data-cact="cgo" data-v="ventas">Cargar comprobantes</button>':''}</div>`:''}
 <div class="grid g6" style="margin:14px 0">
  <div class="card kpi"><small>Condición fiscal</small><b style="font-size:16px">${esc(tipoOf(c).l)}</b><span class="mut">${imps.length} impuesto(s) inscripto(s)</span></div>
  <div class="card kpi click" data-cact="cgo" data-v="sct" style="cursor:pointer"><small>Deuda vencida (SCT)</small><b class="${sc.vencida?'dn':''}">${ars(sc.vencida)}</b><span class="mut">${sc.deudas.length} deuda(s) · ver ›</span></div>
  ${cc?`<div class="card kpi click" data-cact="cgo" data-v="ccma" style="cursor:pointer"><small>Saldo CCMA</small><b class="${cc.neto>0?'dn':'up'}">${cc.sinDato&&c.real?'Sin dato':ars(cc.neto)}</b><span class="mut">${cc.mono?'Monotributo':'Autónomos'} · ver ›</span></div>`:`<div class="card kpi"><small>Empleados</small><b>${c.emp||0}</b><span class="mut">${c.emp?'empleador':'sin personal'}</span></div>`}
  <div class="card kpi click" data-cact="cgo" data-v="${mono?'ccma':'sct'}" style="cursor:pointer"><small>Vencimientos próximos</small><b>${vp.length}</b><span class="mut">${vp[0]?'próximo '+fd(vp[0].fecha):'—'}</span></div>
  <div class="card kpi click" data-cact="cgo" data-v="${canA('ddjj')?'ddjj':'sct'}" style="cursor:pointer"><small>DDJJ pendientes</small><b class="${sc.ddjj.length?'dn':''}">${sc.ddjj.length}</b><span class="mut">de presentación</span></div>
  <div class="card kpi click" data-cact="cgo" data-v="dfe" style="cursor:pointer"><small>Domicilio Fiscal</small><b class="${dfe.filter(x=>!x.leida).length?'dn':''}">${dfe.filter(x=>!x.leida).length}</b><span class="mut">sin leer de ${dfe.length}</span></div>
 </div>
 <div class="grid g21"><div class="card"><h3>Ventas y compras · últimos 12 meses <span class="mut" style="font-weight:400">${ymLbl(ym)}: ventas ${ars(vt)} · compras ${ars(ct)}${vt?' · relación '+num(ct/vt*100,0)+'%':''}</span></h3><canvas id="rch" data-h="220"></canvas></div>
 <div class="card">${mono?`<h3>Monotributo <button class="btn sm" data-cact="cgo" data-v="mono">Ver</button></h3><div class="stat"><span>Categoría</span><b>${esc(c.cat)}</b></div><div class="stat"><span>Facturado 12 meses</span><b>${ars(m.fac)}</b></div><div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,m.pct)}%"></i></div><div class="stat"><span>Uso del tope</span><b class="${m.pct>=75?'dn':'up'}">${num(m.pct,0)}%</b></div><div class="stat"><span>Corresponde</span><b>${m.excl?'Excluido':'Categoría '+m.sug}</b></div>`:iva?`<h3>IVA ${ymLbl(ym)} <button class="btn sm" data-cact="cgo" data-v="iva">Liquidar</button></h3><div class="stat"><span>Débito fiscal</span><b>${ars(iva.deb)}</b></div><div class="stat"><span>Crédito fiscal</span><b>${ars(iva.cre)}</b></div><div class="stat"><span>Retenciones y percepciones</span><b>${ars(iva.ret)}</b></div><div class="stat"><span><b>${iva.net>0?'A pagar':'Saldo a favor'}</b></span><b class="${iva.net>0?'dn':'up'}">${ars(iva.net>0?iva.net:iva.favor)}</b></div><div class="stat"><span>DDJJ F.2002</span><b>${djPresentada(c.id,'IVA',ym)?badge('Presentada','ok'):badge('Pendiente','warn')}</b></div>`:`<h3>Impuestos</h3>${imps.map(i=>`<div class="stat"><span>${i.cod} · ${esc(i.n)}</span><b>${badge(i.est,'ok')}</b></div>`).join('')}`}</div></div>
 <div class="grid g3" style="margin-top:14px">
  <div class="card"><h3>Próximos vencimientos</h3><div class="list">${vp.slice(0,5).map(v=>`<div><div class="dayc"><b>${pd(v.fecha).getDate()}</b><small>${MESES[pd(v.fecha).getMonth()].slice(0,3)}</small></div><div class="g"><b>${esc(v.tipo)}</b><span class="mut">${Math.round((pd(v.fecha)-TODAY)/864e5)} días · CUIT terminado en ${c.cuit.slice(-1)}</span></div></div>`).join('')||'<p class="mut">Sin vencimientos pendientes.</p>'}</div></div>
  <div class="card"><h3>Domicilio Fiscal Electrónico <button class="btn sm" data-cact="cgo" data-v="dfe">Ver</button></h3><div class="list">${dfe.slice(0,3).map(x=>`<div><span>${x.leida?'📭':'📬'}</span><div class="g"><b>${esc(x.t)}</b><span class="mut">${badge(esc(x.tema),TEMA_URG[x.tema]||'info')} ${hace(x.f)}</span></div></div>`).join('')||'<p class="mut">Sin comunicaciones.</p>'}</div></div>
  <div class="card"><h3>El estudio</h3><div class="stat"><span>Responsable</span><b>${esc((STAFF[c.resp]||{}).n||'—')}</b></div><div class="stat"><span>Honorario mensual</span><b>${ars(c.hon)}</b></div><div class="stat"><span>Honorarios pendientes</span><b class="${hon.length?'dn':''}">${hon.length?ars(sum(hon.map(f=>f.imp))):'Al día'}</b></div><div class="stat"><span>Documentación pendiente</span><b>${docP.length||'Completa'}</b></div><div class="stat"><span>Contacto</span><b>${esc(c.mail||'—')}</b></div></div>
 </div>`;
};

/* ---------- Ventas y compras (Mis Comprobantes) ---------- */
function cbOtrosTxt(x){const L=[['No grav.',x.nng],['Exento',x.ex],['Perc. IVA',x.pIva],['Perc. IIBB',x.pIibb],['Perc. AV',x.pAV],['Perc. Gan.',x.pGan],['Imp. int.',x.iInt],['Comb.',x.iComb],['Otros',x.otros]].filter(a=>+a[1]);if(!L.length)return'<span class="mut">—</span>';return ars2(sum(L.map(a=>+a[1])))+'<br><small class="mut">'+L.map(a=>a[0]).join(' · ')+'</small>'}
function cbRange(cid,tp,d,h){return ymRange(d,h).flatMap(ym=>{const o=comprobantes(cid,ym);return(tp==='V'?o.v:o.c).map(x=>({x,ym}))})}
const cbEditable=x=>true;
function cbView(c,tp){
 const venta=tp==='V',d=S.rg.d||S.ivaYM,h=S.rg.h||S.ivaYM,F=S.cbF,q=F.q.toLowerCase(),edit=canA('comprobantes');
 let L=cbRange(c.id,tp,d,h).filter(({x})=>(!q||(x.cp+' '+(x.cuitCp||'')+' '+cbNum(x)).toLowerCase().includes(q))&&(!F.tc||(F.tc==='NC'?tcSg(x.tc)<0:tcLetra(x.tc)===F.tc&&tcSg(x.tc)>0))&&(!F.src||x.src===F.src));
 L.sort((a,b)=>a.x.fe<b.x.fe?1:a.x.fe>b.x.fe?-1:b.x.id-a.x.id);
 const T=f=>r2(sum(L.map(({x})=>f(x)))),tNeto=T(x=>+x.neto||0),tIva=T(cbIva),tNg=T(x=>(+x.nng||0)+(+x.ex||0)),tPerc=T(cbPerc),tOtr=T(cbOtros),tTot=T(cbTot);
 const other=r2(sum(cbRange(c.id,venta?'C':'V',d,h).map(({x})=>cbTot(x)))),rel=venta?(tTot?other/tTot*100:0):(other?tTot/other*100:0);
 const srcs=[...new Set(cbRange(c.id,tp,d,h).map(({x})=>x.src))];
 const ms=lastMonths(12,h);chartBars2('cbch',ms.map(x=>MESES[+x.slice(5)-1].slice(0,3)),ms.map(x=>r2(sum(comprobantes(c.id,x).v.map(cbTot)))),ms.map(x=>r2(sum(comprobantes(c.id,x).c.map(cbTot)))),['Ventas','Compras']);
 return`<div class="ph"><div><h1>${venta?'Ventas · comprobantes emitidos':'Compras · comprobantes recibidos'}</h1><p>${venta?'Las facturas que '+esc(c.n)+' emitió a sus clientes.':'Las facturas que los proveedores le emitieron a '+esc(c.n).replace(/\.$/,'')+'.'} El tipo, el número, la contraparte y los importes se ven sin abrir cada comprobante.</p></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap">${edit?`<button class="btn gold pri" data-cact="cbnew" data-tp="${tp}">+ Agregar ${venta?'venta':'compra'}</button><button class="btn" data-cact="cbimp" data-tp="${tp}">⬇ Importar de ARCA</button>`:''}${!venta&&canA('ia')?'<button class="btn" data-cact="cgo" data-v="ia">📷 Cargar con foto</button>':''}<button class="btn" data-cact="cbxls">⬇ Excel</button></div></div>
 <div class="tabs"><button class="${venta?'on':''}" data-cact="cgo" data-v="ventas">Emitidos (ventas)</button><button class="${!venta?'on':''}" data-cact="cgo" data-v="compras">Recibidos (compras)</button></div>
 <div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Desde</label><input type="month" value="${d}" data-cchg="rgd"></div><div><label>Hasta</label><input type="month" value="${h}" data-cchg="rgh"></div><div style="grid-column:span 2"><label>Buscar</label><input data-cinp="cbq" value="${esc(F.q)}" placeholder="${venta?'Cliente':'Proveedor'}, CUIT o número…"></div><div><label>Tipo</label><select data-cchg="cbtc"><option value="">Todos</option>${[['A','Facturas A'],['B','Facturas B'],['C','Facturas C'],['M','Facturas M'],['NC','Notas de crédito']].map(([k,l])=>`<option value="${k}" ${F.tc===k?'selected':''}>${l}</option>`).join('')}</select></div><div><label>Origen</label><select data-cchg="cbsrc"><option value="">Todos</option>${srcs.map(s=>`<option ${F.src===s?'selected':''}>${esc(s)}</option>`).join('')}</select></div></div></div>
 <div class="grid g6" style="margin-bottom:14px">${kpi('Comprobantes',L.length,L.filter(({x})=>tcSg(x.tc)<0).length+' notas de crédito')}${kpi('Neto gravado',ars(tNeto))}${kpi('IVA',ars(tIva),venta?'débito fiscal':'crédito fiscal')}${kpi('No gravado y exento',ars(tNg))}${kpi('Percepciones y otros',ars(tPerc+tOtr))}${kpi('Total del período',ars(tTot),(venta?'compras / ventas ':'compras / ventas ')+num(rel,0)+'%')}</div>
 <div class="card"><div class="tw"><table class="cbt"><thead><tr><th>Fecha</th><th>Comprobante</th><th>${venta?'Cliente':'Proveedor'}</th><th class="r">Neto gravado</th><th class="r">IVA</th><th class="r">Otros conceptos</th><th class="r">Total</th><th>Origen</th><th></th></tr></thead><tbody>${L.map(({x})=>`<tr class="click" data-cact="cbshow" data-cid="${c.id}" data-id="${x.id}"><td>${fd(x.fe)}</td><td>${tcBadge(x)}<br><span class="mono">${cbNum(x)}</span></td><td style="white-space:normal;min-width:180px"><b>${esc(x.cp)}</b><br><small class="mut">${esc(x.cuitCp||'Sin CUIT')} · ${esc(CONDIVA[x.ciCp]||'—')}</small></td><td class="r">${ars2(x.neto)}</td><td class="r">${ars2(cbIva(x))}<br><small class="mut">${tcLetra(x.tc)==='C'?'sin IVA':num(x.al,1)+'%'}</small></td><td class="r">${cbOtrosTxt(x)}</td><td class="r"><b>${ars2(cbTot(x))}</b></td><td>${srcBadge(x.src)}${x.editado?' '+badge('editado','warn'):''}<br><small class="mut">${esc(x.aut||'—')}${x.cae?' ✔':''}</small></td><td class="noprint" style="white-space:nowrap">${edit&&cbEditable(x)?`<button class="btn sm" data-cact="cbedit" data-cid="${c.id}" data-id="${x.id}" title="Editar">✏️</button> <button class="btn sm" data-cact="cbmove" data-cid="${c.id}" data-id="${x.id}" title="Trasladar a otro período">⇄</button> <button class="btn sm bad" data-cact="cbdel" data-cid="${c.id}" data-id="${x.id}" title="Eliminar">✕</button>`:''}</td></tr>`).join('')||`<tr><td colspan="9" class="mut" style="padding:20px;text-align:center">No hay comprobantes en el período.${edit?' Agregalos a mano o importá el archivo de "Mis Comprobantes" de ARCA.':''}</td></tr>`}
 ${L.length?`<tr class="tot"><td colspan="3"><b>Totales del período</b></td><td class="r"><b>${ars2(tNeto)}</b></td><td class="r"><b>${ars2(tIva)}</b></td><td class="r"><b>${ars2(tNg+tPerc+tOtr)}</b></td><td class="r"><b>${ars2(tTot)}</b></td><td colspan="2"></td></tr>`:''}</tbody></table></div>
 <p class="disc">Las notas de crédito restan. Los comprobantes sincronizados con ARCA no se editan: se corrigen en el origen. Los cargados a mano o con foto generan su asiento contable automáticamente.</p></div>
 <div class="card" style="margin-top:14px"><h3>Ventas y compras por mes</h3><canvas id="cbch" data-h="210"></canvas></div>`;
}
CV.ventas=c=>cbView(c,'V');CV.compras=c=>cbView(c,'C');

/* ---------- Formulario de carga manual (como el de la planilla del estudio) ---------- */
const TC_OPTS=['001','002','003','006','007','008','011','012','013','051','081','082','083','201','206','211'];
const IMPUT=['Bienes en general','Bienes de uso','Locaciones','Prestaciones de servicios','Importaciones de bienes','Importaciones de servicios'];
const TIVA=['Directo','Prorrateo','No computable'];
function cbCuentas(tp){return tp==='V'?PLAN.filter(p=>p[2]==='RP'):PLAN.filter(p=>p[2]==='RN'||['1.1.04','1.2.01'].includes(p[0]))}
function cbContrapartes(cid,tp){const m={};Object.keys(COMP).forEach(k=>{if(k.split('|')[0]!==String(cid))return;(tp==='V'?COMP[k].v:COMP[k].c).forEach(x=>{if(x.cp&&!m[x.cp])m[x.cp]={cuit:x.cuitCp||'',ci:x.ciCp||'',tc:x.tc,cta:x.cta,imput:x.imput}})});return m}
function cbSugTc(c,tp,ci){if(tp==='V')return c.tipo==='Monotributo'?'011':(ci==='RI'?'001':'006');return ci==='MT'||ci==='EX'?'011':'001'}
function cbForm(c,tp,x){
 const venta=tp==='V',e=x||{},cps=cbContrapartes(c.id,tp),ci=e.ciCp||(venta?'CF':'RI'),tc=e.tc||cbSugTc(c,tp,ci);
 const ab=v=>v?num(Math.abs(+v),2):'',pv=e.pv||String(venta?2:1).padStart(5,'0');
 const amt=(n,l,v,extra)=>`<label for="cb_${n}">${l}</label><input id="cb_${n}" name="${n}" value="${ab(v)}" inputmode="decimal" data-cinp="cbcalc" placeholder="0,00" ${extra||''}>`;
 return`<form data-cform="cb" id="cbF" data-tp="${tp}" data-cid="${c.id}"><input type="hidden" name="id" value="${e.id||''}"><input type="hidden" name="again" value="">
 <div class="cbgrid"><div>
  <fieldset class="fs"><legend>Datos del comprobante</legend><div class="fr"><div style="grid-column:span 2"><label>Comprobante</label><select name="tc" data-cchg="cbtcsel">${TC_OPTS.map(k=>`<option value="${k}" ${tc===k?'selected':''}>${k} - ${tcInfo(k)[1].toUpperCase()}</option>`).join('')}</select></div><div><label>Punto de venta</label><input name="pv" value="${esc(pv)}" inputmode="numeric" maxlength="5" required></div><div><label>Número</label><input name="nro" value="${esc(e.nro||'')}" inputmode="numeric" maxlength="8" required placeholder="00000000"></div><div><label>Fecha</label><input type="date" name="fe" value="${e.fe||TODAYISO}" required></div><div><label>Período de imputación</label><input type="month" name="per" value="${e.per||(e.fe||TODAYISO).slice(0,7)}" title="Mes en el que se computa (IVA, libros). Por defecto, el de la fecha."></div></div></fieldset>
  <fieldset class="fs"><legend>Datos del ${venta?'cliente':'proveedor'}</legend><div class="fr"><div style="grid-column:span 2"><label>${venta?'Cliente':'Proveedor'} (buscá o escribí uno nuevo)</label><input name="cp" list="cpList" value="${esc(e.cp||'')}" required data-cinp="cbcp" autocomplete="off"><datalist id="cpList">${Object.keys(cps).map(n=>`<option value="${esc(n)}">${esc(cps[n].cuit)}</option>`).join('')}</datalist></div><div><label>CUIT${venta?' / DNI':''}</label><input name="cuitCp" value="${esc(e.cuitCp||'')}" data-cinp="cbcuit" inputmode="numeric" placeholder="${venta?'Opcional para consumidor final':'30-12345678-9'}"><small id="cbCuitMsg" class="mut"></small></div><div><label>Cond. IVA</label><select name="ciCp" data-cchg="cbcisel">${Object.keys(CONDIVA).map(k=>`<option value="${k}" ${ci===k?'selected':''}>${CONDIVA[k]}</option>`).join('')}</select></div></div></fieldset>
  <fieldset class="fs"><legend>Datos IVA</legend><div class="fr"><div style="grid-column:span 2"><label>Actividad</label><input name="act" value="${esc(e.act||c.act||'')}"></div>${venta?'':`<div><label>Tipo (IVA)</label><select name="tiva">${TIVA.map(k=>`<option ${(e.tiva||'Directo')===k?'selected':''}>${k}</option>`).join('')}</select></div><div><label>Imputación</label><select name="imput">${IMPUT.map(k=>`<option ${(e.imput||'Bienes en general')===k?'selected':''}>${k}</option>`).join('')}</select></div>`}</div></fieldset>
  <fieldset class="fs"><legend>Datos contables</legend><div class="fr"><div style="grid-column:span 2"><label>${venta?'Tipo de ingreso':'Tipo de gasto'}</label><select name="cta">${cbCuentas(tp).map(p=>`<option value="${p[0]}" ${(e.cta||(venta?'4.1.01':'1.1.04'))===p[0]?'selected':''}>${p[0]} · ${p[1]}</option>`).join('')}</select></div><div style="grid-column:span 2"><label>Concepto / detalle (opcional)</label><input name="det" value="${esc(e.det||'')}" placeholder="Ej: Mercadería según remito 0001-0456"></div></div></fieldset>
  <div class="fr"><div><label>Tipo autorización</label><select name="aut" data-cchg="cbautsel">${['CAE','CAEA','CAI','Controlador fiscal','Sin autorización'].map(k=>`<option ${(e.aut||'CAE')===k?'selected':''}>${k}</option>`).join('')}</select></div><div style="grid-column:span 2"><label>Autorización (N°)</label><input name="cae" value="${esc(e.cae||'')}" inputmode="numeric" maxlength="14" placeholder="Opcional · 14 dígitos"></div></div>
 </div>
 <div><fieldset class="fs"><legend>Importes</legend><div class="amt">
  ${amt('neto','Neto gravado',e.neto)}
  <label for="cb_al">Alícuota</label><select id="cb_al" name="al" data-cchg="cbcalcs">${[0,2.5,5,10.5,21,27].map(a=>`<option value="${a}" ${(e.al!=null?+e.al:21)===a?'selected':''}>${num(a,a%1?1:0)}%</option>`).join('')}</select>
  <label>IVA</label><input id="cb_iva" class="ro" readonly value="0,00">
  ${amt('nng','No gravados',e.nng)}${amt('ex','Exento',e.ex)}${amt('pIva','IVA percepción',e.pIva)}${amt('pIibb','IIBB percepción',e.pIibb)}
  <label for="cb_pj" class="sm2">Jurisdicción IIBB</label><select id="cb_pj" name="pIibbJur">${PROVS.map(p=>`<option ${(e.pIibbJur||c.prov||'Salta')===p?'selected':''}>${p}</option>`).join('')}</select>
  ${amt('pAV','Act. varias percepción',e.pAV)}${amt('pGan','Ganancias percepción',e.pGan)}${amt('iInt','Imp. internos',e.iInt)}${amt('iComb','Imp. combustibles',e.iComb)}${amt('otros','Otros impuestos',e.otros)}
  <label class="tot">TOTAL</label><input id="cb_tot" class="ro tot" readonly value="0,00">
 </div><p id="cbNote" class="disc"></p></fieldset></div></div>
 <div id="cbErr" class="dn" style="margin:6px 0"></div>
 <p style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="btn" data-cact="close">Cerrar</button>${e.id?'':'<button type="button" class="btn" data-cact="cbagain">Guardar y cargar otro</button>'}<button class="btn gold pri">Guardar</button></p></form>`;
}
function cbRecalc(){
 const f=$('#cbF');if(!f)return;const E=f.elements,tc=E.tc.value,L=tcLetra(tc),tp=f.dataset.tp,c=cl(+f.dataset.cid);
 if(L==='C'){E.al.value='0';E.al.disabled=true}else{E.al.disabled=false}
 const neto=pnum(E.neto.value),al=+E.al.value||0,iva=r2(neto*al/100);
 const tot=r2(neto+iva+['nng','ex','pIva','pIibb','pAV','pGan','iInt','iComb','otros'].reduce((s,k)=>s+pnum(E[k].value),0));
 $('#cb_iva').value=num(iva,2);$('#cb_tot').value=num(tot,2);
 const notes=[];
 if(tcSg(tc)<0)notes.push('Nota de crédito: los importes se cargan en positivo y el sistema los resta.');
 if(L==='C')notes.push(tp==='V'?'Factura C: el monotributista no discrimina IVA.':'Factura C de un monotributista: no genera crédito fiscal.');
 if(L==='B'&&tp==='C')notes.push('Factura B recibida: el IVA no se discrimina y no se computa como crédito fiscal.');
 if(tp==='C'&&L!=='C'&&E.tiva&&E.tiva.value==='No computable')notes.push('IVA no computable: se suma al costo.');
 if(tp==='V'&&c.tipo==='Monotributo'&&L!=='C')notes.push('⚠ Un monotributista solo emite comprobantes C.');
 $('#cbNote').textContent=notes.join(' ');
}
function cbValidate(f,c,tp,id){
 const E=f.elements,err=[],tc=E.tc.value,L=tcLetra(tc),pv=String(E.pv.value).replace(/\D/g,''),nro=String(E.nro.value).replace(/\D/g,''),cuit=fmtCuit(E.cuitCp.value),dig=cuit.replace(/\D/g,''),ci=E.ciCp.value,neto=pnum(E.neto.value);
 if(!pv||+pv<1||pv.length>5)err.push('El punto de venta tiene que tener entre 1 y 5 dígitos.');
 if(!nro||+nro<1||nro.length>8)err.push('El número de comprobante tiene que tener entre 1 y 8 dígitos.');
 if(!E.fe.value)err.push('Falta la fecha.');
 if(E.per&&E.per.value&&E.fe.value&&E.per.value<E.fe.value.slice(0,7))err.push('El período de imputación no puede ser anterior al mes de la fecha del comprobante.');
 if(!String(E.cp.value).trim())err.push('Falta el '+(tp==='V'?'cliente':'proveedor')+'.');
 if(dig.length===11&&!cuitOk(cuit))err.push('El CUIT '+cuit+' no es válido (dígito verificador).');
 if(dig&&dig.length!==11&&!(tp==='V'&&ci==='CF'&&dig.length>=7&&dig.length<=8))err.push('El CUIT tiene que tener 11 dígitos'+(tp==='V'?' (o un DNI de 7 u 8 para consumidor final)':'')+'.');
 if(!dig&&!(tp==='V'&&ci==='CF'))err.push('Falta el CUIT del '+(tp==='V'?'cliente':'proveedor')+'.');
 if(tp==='V'&&c.tipo==='Monotributo'&&L!=='C')err.push('Un monotributista solo puede emitir comprobantes C.');
 if(tp==='V'&&c.tipo!=='Monotributo'&&L==='C')err.push('Un responsable inscripto no emite comprobantes C: usá A o B.');
 if(tp==='V'&&(L==='A'||L==='M')&&ci==='CF')err.push('A un consumidor final se le emite factura B, no A.');
 if(tp==='C'&&L==='A'&&ci==='MT')err.push('Un monotributista no emite facturas A: corresponde C.');
 const amts=['neto','nng','ex','pIva','pIibb','pAV','pGan','iInt','iComb','otros'].map(k=>pnum(E[k].value));
 if(amts.some(v=>v<0))err.push('Cargá los importes en positivo (las notas de crédito se restan solas).');
 if(!amts.some(v=>v>0))err.push('Cargá al menos un importe.');
 if(L!=='C'&&neto>0&&!(+E.al.value>0)&&!pnum(E.ex.value)&&!pnum(E.nng.value))err.push('Elegí la alícuota de IVA del neto gravado.');
 const aut=E.aut.value,cae=String(E.cae.value).replace(/\D/g,'');
 if((aut==='CAE'||aut==='CAEA')&&cae.length&&cae.length!==14)err.push('El '+aut+' tiene que tener 14 dígitos (o dejalo vacío).');
 if(aut==='CAI'&&cae.length&&cae.length<8)err.push('El número de CAI es muy corto (o dejalo vacío).');
 const pv5=pv.padStart(5,'0'),nr8=nro.padStart(8,'0');
 Object.keys(COMP).forEach(k=>{if(k.split('|')[0]!==String(c.id))return;(tp==='V'?COMP[k].v:COMP[k].c).forEach(x=>{if(x.id!==id&&x.tc===tc&&x.pv===pv5&&x.nro===nr8&&(tp==='V'||(x.cuitCp||'')===cuit))err.push('Ese comprobante ya está cargado ('+tcInfo(tc)[0]+' '+pv5+'-'+nr8+' del '+fd(x.fe)+').')})});
 return err;
}
function cbSave(f){
 const c=cl(+f.dataset.cid),tp=f.dataset.tp,E=f.elements,id=+(E.id.value||0),err=cbValidate(f,c,tp,id);
 if(err.length){$('#cbErr').innerHTML=err.map(e=>'• '+esc(e)).join('<br>');$('#cbErr').scrollIntoView({block:'nearest'});return}
 const tc=E.tc.value,sg=tcSg(tc),L=tcLetra(tc),P=k=>r2(sg*pnum(E[k].value)),al=L==='C'?0:(+E.al.value||0),neto=P('neto');
 const x={tp,tc,pv:String(E.pv.value).replace(/\D/g,'').padStart(5,'0'),nro:String(E.nro.value).replace(/\D/g,'').padStart(8,'0'),fe:E.fe.value,cp:String(E.cp.value).trim(),cuitCp:fmtCuit(E.cuitCp.value),ciCp:E.ciCp.value,neto,al,iva:r2(neto*al/100),nng:P('nng'),ex:P('ex'),pIva:P('pIva'),pIibb:P('pIibb'),pIibbJur:E.pIibbJur.value,pAV:P('pAV'),pGan:P('pGan'),iInt:P('iInt'),iComb:P('iComb'),otros:P('otros'),aut:E.aut.value,cae:String(E.cae.value).replace(/\D/g,''),act:E.act.value,cta:E.cta.value,det:E.det.value,src:'Manual',_n:1};
 if(tp==='C'){x.tiva=E.tiva.value;x.imput=E.imput.value}
 x.f=x.pv+'-'+x.nro;
 if(id){const F=cbFind(c.id,id);if(F){x.arcaKey=F.x.arcaKey||cbKeyOf(F.x);if(F.x.per&&!E.per)x.per=F.x.per;if(F.x.asId)cbReverse(c.id,F.x);F.list.splice(F.i,1);COMP[F.key]._dirty=1;x.id=id;x.src=F.x.src==='Manual'?'Manual':F.x.src;if(x.src!=='Manual'){x.editado=1;logA('Comprobante de '+x.src+' editado a mano: '+cbNum(x)+' · '+c.n)}}}
 else x.id=CBID++;
 x.per=(E.per&&E.per.value)||x.fe.slice(0,7);const ym=x.per,o=comprobantes(c.id,ym);(tp==='V'?o.v:o.c).push(x);o._dirty=1;
 x.asId=cbAsiento(c.id,x);
 logA((id?'Comprobante editado: ':'Comprobante cargado: ')+tcInfo(tc)[0]+' '+cbNum(x)+' · '+c.n+' · '+ars2(cbTot(x)));
 const d=S.rg.d||S.ivaYM,h=S.rg.h||S.ivaYM;if(ym<d||ym>h){S.rg={d:ym<d?ym:d,h:ym>h?ym:h}}
 toast(tcInfo(tc)[0]+' '+cbNum(x)+' guardada · asiento N° '+x.asId+' ✔');
 if(E.again.value&&!id){const nx=String(+x.nro+1).padStart(8,'0');modal('Agregar '+(tp==='V'?'venta':'compra'),cbForm(c,tp,{tc,pv:x.pv,nro:nx,fe:x.fe,per:x.per,ciCp:x.ciCp,act:x.act,cta:x.cta,tiva:x.tiva,imput:x.imput,al:x.al}));cbRecalc();render();return}
 closeModal();render();
}
function cbShow(cid,id){
 const F=cbFind(cid,id);if(!F)return toast('No se encontró el comprobante');
 const x=F.x,c=cl(cid),i=tcInfo(x.tc),venta=x.tp==='V',em=venta?{n:c.n,cuit:c.cuit,ci:tipoOf(c).l}:{n:x.cp,cuit:x.cuitCp||'—',ci:CONDIVA[x.ciCp]||'—'},re=venta?{n:x.cp,cuit:x.cuitCp||'—',ci:CONDIVA[x.ciCp]||'—'}:{n:c.n,cuit:c.cuit,ci:tipoOf(c).l};
 const as=x.asId?asientos(cid).find(a=>a.n===x.asId):asientos(cid).find(a=>a.desc.includes(x.f||cbNum(x)));
 const ln=(l,v,b)=>+v?`<div class="stat"><span>${l}</span><b>${b?'<b>':''}${ars2(v)}${b?'</b>':''}</b></div>`:'';
 modal(esc(i[1])+' '+cbNum(x),`<div class="rec">
 <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start"><div><small class="mut">Emisor</small><br><b>${esc(em.n)}</b><br>CUIT ${esc(em.cuit)}<br><small class="mut">${esc(em.ci)}</small></div>
 <div style="text-align:center"><div class="bigl ${i[2]<0?'nc':''}">${i[3]}</div><small class="mut">Cód. ${x.tc}</small></div>
 <div style="text-align:right"><b>${esc(i[1].toUpperCase())}</b><br>N° ${cbNum(x)}<br>Fecha ${fd(x.fe)}</div></div>
 <hr style="border:0;border-top:1px dashed var(--line);margin:12px 0">
 <div class="grid g2"><div><small class="mut">Receptor</small><br><b>${esc(re.n)}</b><br>CUIT ${esc(re.cuit)} · ${esc(re.ci)}</div><div>${x.det?`<small class="mut">Concepto</small><br>${esc(x.det)}`:''}</div></div>
 ${(()=>{const N=Math.abs(+x.neto||0)+Math.abs(+x.nng||0)+Math.abs(+x.ex||0),it=x.items||(x.gen?cbteItems(Object.assign({},x,{neto:N})):[{d:x.det||(venta?'Venta según comprobante':'Compra según comprobante'),q:1,pu:N,imp:N}]);return`<div class="tw" style="margin-top:10px"><table class="mini"><thead><tr><th>Detalle</th><th class="r">Cantidad</th><th class="r">Precio unitario</th><th class="r">Importe</th></tr></thead><tbody>${it.map(l=>`<tr><td style="white-space:normal">${esc(l.d)}</td><td class="r">${num(l.q)}</td><td class="r">${ars2(l.pu)}</td><td class="r">${ars2(l.imp)}</td></tr>`).join('')}</tbody></table></div>`})()}
 <div class="grid g2" style="margin-top:12px"><div>${ln('Neto gravado'+(tcLetra(x.tc)==='C'?'':' ('+num(x.al,1)+'%)'),x.neto)}${ln('IVA '+num(x.al,1)+'%',cbIva(x))}${ln('No gravado',x.nng)}${ln('Exento',x.ex)}${ln('Percepción de IVA',x.pIva)}${ln('Percepción de IIBB'+(x.pIibbJur?' · '+esc(x.pIibbJur):''),x.pIibb)}${ln('Percepción actividades varias',x.pAV)}${ln('Percepción de Ganancias',x.pGan)}${ln('Impuestos internos',x.iInt)}${ln('Impuesto a los combustibles',x.iComb)}${ln('Otros impuestos',x.otros)}<div class="stat" style="font-size:16px"><span><b>TOTAL</b></span><b>${ars2(cbTot(x))}</b></div></div>
 <div><div class="stat"><span>Autorización</span><b>${esc(x.aut||'—')} ${esc(x.cae||'')}</b></div>${venta?'':`<div class="stat"><span>Tipo de IVA</span><b>${esc(x.tiva||'Directo')}${cbComputa(x)?' · computa crédito':' · no computa crédito'}</b></div><div class="stat"><span>Imputación</span><b>${esc(x.imput||'—')}</b></div>`}<div class="stat"><span>Actividad</span><b>${esc(x.act||'—')}</b></div><div class="stat"><span>${venta?'Tipo de ingreso':'Tipo de gasto'}</span><b>${esc(cta(x.cta)[1])}</b></div><div class="stat"><span>Origen</span><b>${srcBadge(x.src)}</b></div><div class="stat"><span>Período fiscal</span><b>${ymLbl(F.ym)}</b></div></div></div>
 </div>${as?`<h3 style="margin-top:14px">Asiento N° ${as.n}</h3><table><tbody>${as.l.map(l=>`<tr><td>${cta(l[0])[0]} ${esc(cta(l[0])[1])}</td><td class="r">${l[1]?ars2(l[1]):''}</td><td class="r">${l[2]?ars2(l[2]):''}</td></tr>`).join('')}</tbody></table>`:''}
 <p class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${canA('comprobantes')&&cbEditable(x)?`<button class="btn" data-cact="cbedit" data-cid="${cid}" data-id="${x.id}">✏️ Editar</button>`:''}${as&&canA('cont')&&(c.tipo==='Sociedad'||c.tipo==='Responsable Inscripto')?`<button class="btn" data-cact="cgo" data-v="cont" onclick="closeModal();S.tab.cont='diario'">Ver libro diario</button>`:''}<button class="btn gold pri" onclick="CTBM.imprime()">🖨 Imprimir</button></p>
 ${x.gen?'<p class="disc">Comprobante de ejemplo, como llegaría sincronizado desde "Mis Comprobantes" de ARCA.</p>':''}`);
}
cbteDetalle=function(cid,tp,i){const o=comprobantes(cid,S.ivaYM),x=(tp==='v'?o.v:o.c)[i];if(x)cbShow(cid,x.id)};

/* importación del archivo de "Mis Comprobantes" (CSV o Excel) */
/* Identidad de cada comprobante de ARCA: sobrevive a ediciones, traslados y bajas, así una nueva sincronización no pisa ni duplica el trabajo del estudio */
const cbKeyOf=x=>{const tp=x.tp||'C';return tp+'|'+String(x.tc||'')+'|'+String(x.pv||'')+'|'+String(x.nro||'')+'|'+(tp==='V'?'':String(x.cuitCp||''))};
function cbKnown(cid,ak){for(const k of Object.keys(COMP)){if(k.split('|')[0]!==String(cid))continue;const o=COMP[k];for(const t of ['v','c'])if((o[t]||[]).some(x=>x.arcaKey===ak||cbKeyOf(x)===ak))return true}return false}
function cbBajaHas(cid,ak){const c=cl(cid);return!!(c&&c.cbBaja&&c.cbBaja.includes(ak))}
function cbBajaAdd(cid,ak){const c=cl(cid);if(!c||!ak)return;c.cbBaja=c.cbBaja||[];if(!c.cbBaja.includes(ak))c.cbBaja.push(ak)}
function cbImportRows(cid,tp,rows,src){
 const c=cl(cid),res={n:0,dup:0,err:[]};
 let hi=rows.findIndex(r=>r.some(v=>/fecha/i.test(String(v)))&&r.some(v=>/tipo|comprobante/i.test(String(v))));if(hi<0){res.err.push('No se encontró la fila de encabezados (Fecha, Tipo, …).');return res}
 const hd=rows[hi].map(h=>String(h).toLowerCase().trim()),find=(...res2)=>{for(const re of res2){const i=hd.findIndex(h=>re.test(h));if(i>=0)return i}return-1};
 const ix={fe:find(/^fecha/),tc:find(/^tipo( de comprobante)?$/,/tipo de comp/,/^tipo$/),pv:find(/punto de venta/,/pto/),nro:find(/n[uú]mero desde/,/^n[uú]mero/,/^numero/),cae:find(/autoriz/,/c[oó]d\.? ?aut/,/cae/),doc:find(/nro\.? doc/,/n[uú]mero de doc/,/^cuit/,/doc\. (emisor|receptor)/),den:find(/denominaci/,/raz[oó]n/,/contraparte/,/proveedor|cliente/),mon:find(/^moneda/),tcam:find(/tipo (de )?cambio/),ng:find(/total neto gravado/,/neto gravado total/,/^imp\.? ?neto gravado$/,/neto gravado$/,/neto gravado/,/^neto$/,/^neto/),nng:find(/no gravado/),ex:find(/exent/),iva:find(/^iva$/,/total iva/,/imp\.? ?iva/,/^iva /),otr:find(/otros tributos/,/otros/),tot:find(/imp\.? ?total/,/^total/),al:find(/al[ií]cuota/)};
 if(ix.fe<0||(ix.tot<0&&ix.ng<0)){res.err.push('El archivo no tiene las columnas de fecha e importes.');return res}
 const ALS=[0,2.5,5,10.5,21,27],o0={};
 rows.slice(hi+1).forEach((r,ri)=>{if(!r||!r.some(v=>String(v).trim()))return;
  const fe=normFecha(String(r[ix.fe]||'').trim())||(/^\d{5}$/.test(String(r[ix.fe]))?serialDate(+r[ix.fe]):null);if(!fe){res.err.push('Fila '+(hi+ri+2)+': fecha inválida');return}
  const ts=String(ix.tc>=0?r[ix.tc]:'1'),m=ts.match(/^\s*(\d{1,3})/);let tc=m?String(+m[1]).padStart(3,'0'):null;
  if(!tc||!TCB[tc]){const t=ts.toLowerCase(),L=(t.match(/\b([abcm])\s*$/)||[])[1];tc=/cr[eé]dito/.test(t)?{a:'003',b:'008',c:'013'}[L||'a']:/d[eé]bito/.test(t)?{a:'002',b:'007',c:'012'}[L||'a']:{a:'001',b:'006',c:'011',m:'051'}[L||(c.tipo==='Monotributo'&&tp==='V'?'c':'a')]}
  if(!TCB[tc]){res.err.push('Fila '+(hi+ri+2)+': tipo de comprobante no reconocido ('+ts+')');return}
  const sg=tcSg(tc),cam=ix.tcam>=0&&pnum(r[ix.tcam])>0&&ix.mon>=0&&!/pes|\$|ars/i.test(String(r[ix.mon]))?pnum(r[ix.tcam]):1,P=i=>i>=0?r2(Math.abs(pnum(r[i]))*cam):0;
  let ng=P(ix.ng),iva=P(ix.iva),nng=P(ix.nng),ex=P(ix.ex),otr=P(ix.otr),tot=P(ix.tot);
  if(tcLetra(tc)==='C')iva=0;
  if(tot&&(ix.ng<0||((tcLetra(tc)==='C'||ng===0)&&Math.abs(ng+iva+nng+ex+otr-tot)>0.5)))ng=r2(tot-iva-nng-ex-otr);
  let al=ix.al>=0?pnum(r[ix.al]):(ng?ALS.reduce((b,a)=>Math.abs(iva/ng*100-a)<Math.abs(iva/ng*100-b)?a:b,0):0);if(tcLetra(tc)==='C'){al=0;iva=0}
  const pv=String(ix.pv>=0?r[ix.pv]:'1').replace(/\D/g,'').padStart(5,'0').slice(-5),nro=String(ix.nro>=0?r[ix.nro]:'0').replace(/\D/g,'').padStart(8,'0').slice(-8),doc=String(ix.doc>=0?r[ix.doc]:'').replace(/\D/g,''),cuit=doc.length===11?fmtCuit(doc):doc;
  const ym=fe.slice(0,7),o=o0[ym]||(o0[ym]=comprobantes(cid,ym)),list=tp==='V'?o.v:o.c;
  const ak=tp+'|'+tc+'|'+pv+'|'+nro+'|'+(tp==='V'?'':cuit);if(cbKnown(cid,ak)||list.some(x=>x.tc===tc&&x.pv===pv&&x.nro===nro&&(tp==='V'||(x.cuitCp||'')===cuit))){res.dup++;return}if(cbBajaHas(cid,ak)){res.baja=(res.baja||0)+1;return}
  const x={id:CBID++,arcaKey:ak,tp,tc,pv,nro,f:pv+'-'+nro,fe,cp:String(ix.den>=0?r[ix.den]:'')||'Sin denominación',cuitCp:cuit,ciCp:tp==='V'?(doc.length===11?'RI':'CF'):(tcLetra(tc)==='C'?'MT':'RI'),neto:r2(sg*ng),al,iva:r2(sg*iva),nng:r2(sg*nng),ex:r2(sg*ex),pIva:0,pIibb:0,pGan:0,pAV:0,iInt:0,iComb:0,otros:r2(sg*otr),aut:'CAE',cae:String(ix.cae>=0?r[ix.cae]:'').replace(/\D/g,''),act:c.act||'',cta:tp==='V'?'4.1.01':'1.1.04',tiva:'Directo',imput:'Bienes en general',src:'ARCA (archivo)',_n:1};
  list.push(x);o._dirty=1;res.n++;res.items=(res.items||[]).concat([x]);
 });
 if(res.n){const L={};res.items.forEach(x=>cbLines(x).forEach(l=>{L[l[0]]=L[l[0]]||[0,0];L[l[0]][0]+=l[1];L[l[0]][1]+=l[2]}));const lines=Object.keys(L).map(k=>{const v=r2(L[k][0]-L[k][1]);return v>0?[k,v,0]:[k,0,-v]}).filter(l=>l[1]||l[2]);const df=r2(sum(lines.map(l=>l[1]))-sum(lines.map(l=>l[2])));if(df&&lines.length){const l=lines[lines.length-1];if(l[2])l[2]=r2(l[2]+df);else l[1]=r2(l[1]-df)}
  const as=asientos(cid);as.push({org:'Comprobantes',n:as.length+1,f:TODAYISO,desc:'Importación de Mis Comprobantes · '+(tp==='V'?'emitidos':'recibidos')+' ('+res.n+' comprobantes)',l:lines});res.items.forEach(x=>x.asId=as.length);delete res.items}
 logA('Importación de comprobantes ('+src+') en '+c.n+': '+res.n+' nuevos, '+res.dup+' repetidos, '+res.err.length+' con error');
 return res;
}

/* ---------- Liquidación de IVA con el detalle de cada renglón ---------- */
const lqOpen=k=>S.lq[k]?'open':'';
function lqList(items,tp){return`<div class="tw"><table class="mini"><thead><tr><th>Fecha</th><th>Tipo</th><th>Número</th><th>${tp==='V'?'Cliente':'Proveedor'}</th><th class="r">Neto</th><th class="r">IVA</th></tr></thead><tbody>${items.slice().sort((a,b)=>a.fe<b.fe?-1:1).map(x=>`<tr class="click" data-cact="cbshow" data-cid="${S.ctx}" data-id="${x.id}"><td>${fd(x.fe)}</td><td>${tcBadge(x)}</td><td class="mono">${cbNum(x)}</td><td>${esc(x.cp)}</td><td class="r">${ars2(x.neto)}</td><td class="r">${ars2(cbIva(x))}</td></tr>`).join('')}</tbody></table></div>`}
const lqd=(k,title,amount,inner,cls)=>`<details class="lq" data-k="${k}" ${lqOpen(k)}><summary><span>${title}</span><b class="${cls||''}">${amount}</b></summary><div class="inner">${inner}</div></details>`;
CV.iva=c=>{
 const ym=S.ivaYM,K=ivaCalc(c.id,ym),pres=djPresentada(c.id,'IVA',ym),dj=ddjjGet(c.id,'IVA',ym),v=djVen(c.id,'IVA',ym),start=ivaChainStart(c.id);
 const alRows=(al,tp)=>al.map(a=>lqd('iva'+tp+a.al,`${tp==='V'?'Débito':'Crédito'} fiscal ${num(a.al,1)}% <small class="mut">· neto ${ars2(a.neto)} · ${a.n} comprobante(s)</small>`,ars2(a.iva),lqList(a.items,tp))).join('')||'<p class="mut">Sin comprobantes con IVA en el período.</p>';
 return`<div class="ph"><div><h1>Liquidación de IVA · ${ymLbl(ym)}</h1><p>Cada renglón se abre para ver los comprobantes que lo forman. Los saldos a favor del período anterior se trasladan solos.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${canA('ddjj')?`<button class="btn gold pri" data-cact="ddjjiva">🧾 ${dj?'Ver':'Presentar'} F.2002</button>`:''}<button class="btn" data-cact="ivaxls">⬇ Excel</button><button class="btn" data-cact="ivaprint">🖨 Papel de trabajo</button></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Débito fiscal',ars(K.deb),K.cp.v.length+' comprobantes de venta')}${kpi('Crédito fiscal',ars(K.cre),K.cc.length+' computables'+(K.nc.length?' · '+K.nc.length+' no':''))}${kpi(K.net>0?'Saldo a pagar':'Saldo a favor',ars(K.net>0?K.net:K.favor),K.net>0?(v?'vence el '+fd(v.fecha):''):'técnico '+ars(K.stProx)+' · libre disp. '+ars(K.sldProx),K.net>0?'dn':'up')}${kpi('DDJJ F.2002',pres?'Presentada':'Pendiente',dj?'transacción '+dj.trans:pres?'según ARCA':(v?'vence '+fd(v.fecha):''),pres?'up':'dn')}</div>
 <div class="card"><h3>Débito fiscal (ventas)</h3>${alRows(K.alV,'V')}<div class="lqrow sub"><span>Total débito fiscal</span><b>${ars2(K.deb)}</b></div>
 <h3 style="margin-top:16px">Crédito fiscal (compras)</h3>${alRows(K.alC,'C')}${K.nc.length?lqd('ivanc',`IVA no computable <small class="mut">· facturas B/C o marcadas como no computables</small>`,ars2(K.noComp),lqList(K.nc,'C'),'mut'):''}<div class="lqrow sub"><span>Total crédito fiscal computable</span><b>${ars2(K.cre)}</b></div>
 <h3 style="margin-top:16px">Determinación</h3>
 <div class="lqrow"><span>Saldo técnico del período (débito − crédito)</span><b>${ars2(K.salP)}</b></div>
 ${lqd('ivast','(−) Saldo técnico a favor del período anterior',ars2(K.stAnt),`<p class="mut" style="margin:0">Sale de la liquidación de ${ymLbl(ymAdd(ym,-1))}, cuando el crédito fiscal superó al débito. ${ym<=start?'Es el primer período que liquida el sistema para este cliente.':''}</p>`)}
 <div class="lqrow"><span>Saldo técnico</span><b class="${K.sal<0?'up':''}">${ars2(K.sal)}</b></div>
 ${K.stProx?`<div class="lqrow sub"><span>Saldo técnico a favor que pasa a ${ymLbl(ymAdd(ym,1))}</span><b class="up">${ars2(K.stProx)}</b></div>`:''}
 <div class="lqrow"><span><b>Impuesto determinado</b></span><b>${ars2(K.det)}</b></div>
 ${lqd('ivaret','(−) Retenciones de IVA sufridas',ars2(K.retC),K.retL.length?`<table class="mini"><tbody>${K.retL.map(r=>`<tr><td>${fd(r.fecha)}</td><td>${esc(r.ag)}<br><small class="mut">${r.cuit}</small></td><td>Certificado ${esc(r.cert||'—')}</td><td class="r">${ars2(r.monto)}</td></tr>`).join('')}</tbody></table>`:'<p class="mut" style="margin:0">Sin certificados de retención en el período. Se cargan en Retenciones y percepciones.</p>')}
 ${lqd('ivaperc','(−) Percepciones de IVA sufridas',ars2(K.percC),K.percL.length?`<table class="mini"><tbody>${K.percL.map(x=>`<tr class="click" data-cact="cbshow" data-cid="${c.id}" data-id="${x.id}"><td>${fd(x.fe)}</td><td>${tcBadge(x)} ${cbNum(x)}</td><td>${esc(x.cp)}</td><td class="r">${ars2(x.pIva)}</td></tr>`).join('')}</tbody></table>`:'<p class="mut" style="margin:0">Ninguna factura de compra del período tiene percepción de IVA.</p>')}
 ${lqd('ivasld','(−) Saldo de libre disponibilidad del período anterior',ars2(K.sldAnt),ym<=start?`<label>Saldo de libre disponibilidad inicial (antes de ${ymLbl(start)})</label><input type="number" step="0.01" value="${+(SLD[c.id]||0)}" data-cchg="ivald" style="max-width:220px"><p class="disc">Solo hace falta cargarlo una vez; después se arrastra solo de un mes al otro.</p>`:`<p class="mut" style="margin:0">Excedente de retenciones y percepciones de ${ymLbl(ymAdd(ym,-1))}.</p>`)}
 <div class="lqrow tot"><span>${K.net>0?'SALDO A PAGAR':'SALDO DE LIBRE DISPONIBILIDAD A FAVOR'}</span><b>${ars2(K.net>0?K.net:K.sldProx)}</b></div>
 ${K.net<=0&&K.stProx?`<div class="lqrow sub"><span>Además queda saldo técnico a favor</span><b class="up">${ars2(K.stProx)}</b></div>`:''}
 <p class="disc">Liquidación simplificada de demostración (sin prorrateo de crédito fiscal ni regímenes especiales). Verificá los importes antes de presentar.</p></div>`;
};

/* ---------- Ingresos Brutos ---------- */
CV.iibb=c=>{
 const ym=S.ivaYM,k=iibbCalc(c.id,ym),cp=comprobantes(c.id,ym),dj=ddjjGet(c.id,'IIBB',ym);
 return`<div class="ph"><div><h1>Ingresos Brutos · ${ymLbl(ym)}</h1><p>${k.cm?'Convenio Multilateral: la base se distribuye entre jurisdicciones con los coeficientes del CM05.':'Contribuyente local de '+esc(k.rows[0].j)+'.'} Las retenciones y percepciones se descuentan solas.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${canA('ddjj')?`<button class="btn gold pri" data-cact="djdo" data-imp="IIBB">📝 ${dj?'Ver':'Presentar'} ${k.cm?'CM03':'DDJJ'}</button>`:''}</div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Base imponible',ars(k.base),cp.v.length+' comprobantes')}${kpi('Impuesto determinado',ars(k.tot))}${kpi('Retenciones y percepciones',ars(k.ret),k.retL.length+' comprobantes','up')}${kpi(k.saldo>0?'A pagar':'Saldo a favor',ars(Math.abs(k.saldo)),dj?'DDJJ presentada':'DDJJ pendiente',k.saldo>0?'dn':'up')}</div>
 <div class="card">${lqd('ib_base','Base imponible <small class="mut">· neto gravado + no gravado + exento de las ventas</small>',ars2(k.base),lqList(cp.v,'V'))}
 <h3 style="margin-top:14px">${k.cm?'Distribución por jurisdicción':'Impuesto'}</h3><div class="tw"><table><thead><tr><th>Jurisdicción</th>${k.cm?'<th class="r">Ingresos del año</th><th class="r">Gastos del año</th><th class="r">Coeficiente</th>':''}<th class="r">Alícuota %</th><th class="r">Base</th><th class="r">Impuesto</th><th></th></tr></thead><tbody>${k.rows.map(x=>`<tr><td><b>${esc(x.j)}</b></td>${k.cm?`<td class="r"><input type="number" style="width:130px" value="${x.ing}" data-cchg="iibbf" data-j="${esc(x.j)}" data-k="ing"></td><td class="r"><input type="number" style="width:130px" value="${x.gas}" data-cchg="iibbf" data-j="${esc(x.j)}" data-k="gas"></td><td class="r">${num(x.coef*100,2)}%</td>`:''}<td class="r"><input type="number" step="0.01" style="width:80px" value="${x.al}" data-cchg="iibbf" data-j="${esc(x.j)}" data-k="al"></td><td class="r">${ars2(x.baseJ)}</td><td class="r"><b>${ars2(x.imp)}</b></td><td>${k.rows.length>1?`<button class="btn sm" data-cact="ibdel" data-j="${esc(x.j)}">✕</button>`:''}</td></tr>`).join('')}</tbody></table></div>
 <div style="display:flex;gap:8px;align-items:flex-end;margin-top:8px"><div><label>Agregar jurisdicción</label><select id="ibNew">${PROVS.filter(p=>!k.rows.some(x=>x.j===p)).map(p=>`<option>${p}</option>`).join('')}</select></div><button class="btn" data-cact="ibadd">+ Agregar</button></div>
 <div class="lqrow sub" style="margin-top:12px"><span>Impuesto determinado</span><b>${ars2(k.tot)}</b></div>
 ${lqd('ib_ret','(−) Retenciones y percepciones de IIBB',ars2(k.ret),k.retL.length?`<table class="mini"><tbody>${k.retL.map(r=>`<tr ${r.der?`class="click" data-cact="cbshow" data-cid="${c.id}" data-id="${r.cbid}"`:''}><td>${fd(r.fecha)}</td><td>${r.tipo}${r.jur?' · '+esc(r.jur):''}</td><td>${esc(r.ag)}</td><td>${r.der?'Factura '+r.cbte:'Certificado '+esc(r.cert||'—')}</td><td class="r">${ars2(r.monto)}</td></tr>`).join('')}</tbody></table>`:'<p class="mut" style="margin:0">Sin retenciones ni percepciones de IIBB en el período.</p>')}
 <div class="lqrow tot"><span>${k.saldo>0?'SALDO A PAGAR':'SALDO A FAVOR'}</span><b>${ars2(Math.abs(k.saldo))}</b></div>
 <p class="disc">Alícuotas y coeficientes de ejemplo y editables: dependen de la actividad y de cada jurisdicción.</p></div>`;
};

/* ---------- Ganancias ---------- */
CV.gan=c=>{
 const ym=S.ivaYM,k=ddjjCalc(c.id,'Ganancias',ym),dj=ddjjGet(c.id,'Ganancias',ym),retL=retList(c.id,null,'Ganancias'),soc=c.tipo==='Sociedad';
 return`<div class="ph"><div><h1>Ganancias · ${soc?'sociedades':'personas humanas'}</h1><p>${soc?'Estimación del impuesto del ejercicio a partir de la contabilidad, con anticipos y retenciones.':'Estimación del impuesto del período fiscal con anticipos, retenciones y percepciones.'}</p></div>${canA('ddjj')?`<button class="btn gold pri" data-cact="djdo" data-imp="Ganancias">📝 ${dj?'Ver':'Presentar'} DDJJ</button>`:''}</div>
 <div class="card">${k.rub.map((r,i)=>lqd('gan'+i,r[0],ars2(r[2]),`<table class="mini"><tbody>${r[1].map(l=>`<tr><td>${esc(l[0])}</td><td class="r">${ars2(l[1])}</td></tr>`).join('')}</tbody></table>`,i===k.rub.length-1?(r[2]>0?'dn':'up'):'')).join('')}
 <div class="lqrow tot"><span>${k.importe>0?'SALDO A PAGAR':'SALDO A FAVOR'}</span><b>${ars2(k.importe>0?k.importe:k.favor)}</b></div>
 <h3 style="margin-top:14px">Retenciones y percepciones de Ganancias del año</h3><div class="tw"><table class="mini"><tbody>${retL.map(r=>`<tr><td>${fd(r.fecha)}</td><td>${r.tipo}</td><td>${esc(r.ag)}</td><td class="r">${ars2(r.monto)}</td></tr>`).join('')||'<tr><td class="mut">Sin retenciones ni percepciones cargadas.</td></tr>'}</tbody></table></div>
 <p class="disc">Estimación de demostración con alícuota y ajustes de ejemplo (editables en Papeles de trabajo). No reemplaza al aplicativo oficial.</p></div>`;
};

/* ---------- Monotributo ---------- */
CV.mono=c=>{
 const m=monoCalc(c),mx=Math.max(1,...m.rows.map(r=>r.v)),cuota=cuotaMono(c),nm=(TODAY.getMonth()>=1&&TODAY.getMonth()<=6?'agosto ':'febrero ')+(TODAY.getMonth()>6?TODAY.getFullYear()+1:TODAY.getFullYear()),cc=ccmaCalc(c);
 let ac=0;
 return`<div class="ph"><div><h1>Monotributo</h1><p>Facturación de los últimos 12 meses contra el tope de la categoría, con la categoría que corresponde para la próxima recategorización.</p></div>${canA('ddjj')?'<button class="btn gold pri" data-cact="djdo" data-imp="Monotributo">📝 Recategorización</button>':''}</div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Categoría actual',c.cat,'cuota mensual '+ars(cuota))}${kpi('Facturado en 12 meses',ars(m.fac),'tope '+ars(m.tope))}<div class="card kpi"><small>Uso del tope</small><b class="${m.pct>=100?'dn':m.pct>=75?'dn':'up'}">${num(m.pct,0)}%</b><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100,m.pct)}%"></i></div></div>${kpi('Categoría que corresponde',m.excl?'Excluido':m.sug,m.excl?'supera la última categoría':'próxima recategorización: '+nm,m.excl||m.sug>c.cat?'dn':'up')}</div>
 <div class="grid g21"><div class="card"><h3>Facturación mes a mes</h3><div class="tw"><table><thead><tr><th>Mes</th><th class="r">Facturado</th><th class="r">Acumulado</th><th style="min-width:140px"></th></tr></thead><tbody>${m.rows.map(r=>{ac+=r.v;return`<tr><td>${ymLbl(r.ym)}</td><td class="r">${ars(r.v)}</td><td class="r">${ars(ac)}</td><td><div class="bar"><i style="width:${Math.round(r.v/mx*100)}%;background:var(--gold)"></i></div></td></tr>`}).join('')}${+c.fac0?`<tr><td>Facturación previa (no cargada)</td><td class="r">${ars(c.fac0)}</td><td class="r">${ars(m.fac)}</td><td></td></tr>`:''}</tbody></table></div>
  ${c.real?`<div class="fr" style="margin-top:10px"><div><label>Facturación de meses no cargados en el sistema</label><input type="number" value="${+c.fac0||0}" data-cchg="fac0"></div></div><p class="disc">Para completar los 12 meses mientras cargás el historial.</p>`:''}</div>
 <div class="card"><h3>Escala oficial ARCA · desde ${MONO_VIG}</h3><div class="tw" style="max-height:360px"><table class="mini"><thead><tr><th>Cat.</th><th class="r">Tope anual</th><th class="r">Cuota</th></tr></thead><tbody>${MONO.map(x=>`<tr style="${x[0]===c.cat?'background:rgba(167,123,255,.15)':x[0]===m.sug?'background:rgba(76,141,246,.15)':''}"><td><b>${x[0]}</b>${x[0]===c.cat?' · actual':x[0]===m.sug?' · corresponde':''}</td><td class="r">${ars(x[1])}</td><td class="r">${ars(cuotaMono(c,x[0]))}</td></tr>`).join('')}</tbody></table></div>
 ${cc?`<div class="stat" style="margin-top:10px"><span>Saldo CCMA</span><b class="${cc.neto>0?'dn':'up'}">${cc.sinDato?'Sin dato':ars(cc.neto)}</b></div>`:''}<p class="disc">Escalas y cuotas oficiales de ARCA vigentes desde ${MONO_VIG}. La recategorización también considera superficie afectada, energía eléctrica y alquileres.</p></div></div>`;
};

/* ---------- CCMA ---------- */
CV.ccma=c=>{
 const k=ccmaCalc(c);if(!k)return'<div class="card"><p class="mut">Las sociedades no tienen CCMA: su deuda se ve en el Sistema de Cuentas Tributarias.</p></div>';
 return`<div class="ph"><div><h1>CCMA · ${k.mono?'monotributo':'autónomos'}</h1><p>Cuenta corriente de monotributistas y autónomos: saldo deudor, saldo a favor y el neto entre los dos.</p></div></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Saldo del período',k.sinDato&&c.real?'Sin dato':ars(k.neto),k.neto>0?'deudor':'a favor o al día',k.neto>0?'dn':'up')}${kpi('Saldo deudor',ars(k.deudor),'','dn')}${kpi('Saldo a favor',ars(k.favor),'','up')}${kpi('Última sincronización',c.sync?new Date(c.sync).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Nunca',c.clave?'':'falta la clave fiscal',c.clave?'mut':'dn')}</div>
 <div class="card"><div class="tw"><table><thead><tr><th>Período</th><th>Vencimiento</th><th>Componentes</th><th class="r">Obligación</th><th class="r">Pagado</th><th class="r">Saldo</th><th>Estado</th><th></th></tr></thead><tbody>${k.rows.slice().reverse().map(r=>`<tr><td>${ymLbl(r.ym)}</td><td>${fd(r.venc)}</td><td><small class="mut">${k.comp.map(x=>x[0]+' '+ars(r.cuota*x[1])).join(' · ')}</small></td><td class="r">${ars(r.cuota)}</td><td class="r">${r.pag==null?'<span class="mut">Sin dato</span>':ars(r.pag)}</td><td class="r">${r.sal==null?'—':`<b class="${r.sal>0?'dn':r.sal<0?'up':''}">${ars(r.sal)}</b>`}</td><td>${r.sal==null?badge('Sin dato','info'):r.sal>0?badge(r.vencido?'Impaga':'A vencer',r.vencido?'bad':'warn'):r.sal<0?badge('A favor','ok'):badge('Pagada','ok')}</td><td>${(r.sal==null||r.sal>0)&&canA('arca')?`<button class="btn sm" data-cact="ccmapay" data-ym="${r.ym}" data-m="${r.sal==null?r.cuota:r.sal}">Registrar pago</button>`:''}</td></tr>`).join('')}</tbody></table></div>
 <p class="disc">Un saldo "sin dato" no es lo mismo que cero: ARCA todavía no lo informó. Los pagos y compensaciones se hacen en ARCA. Cuotas de ejemplo.</p></div>`;
};

/* ---------- Domicilio Fiscal Electrónico ---------- */
CV.dfe=c=>{
 const all=DFE.filter(x=>x.cid===c.id),L=all.filter(x=>!S.dfeTema||x.tema===S.dfeTema).sort((a,b)=>a.leida-b.leida||(a.f<b.f?1:-1)),temas=[...new Set(all.map(x=>x.tema))];
 return`<div class="ph"><div><h1>Domicilio Fiscal Electrónico</h1><p>Las comunicaciones de ARCA de ${esc(c.n)}, con su tema y el plazo para responder.</p></div></div>
 <div class="grid g3" style="margin-bottom:14px">${kpi('Comunicaciones',all.length)}${kpi('Sin leer',all.filter(x=>!x.leida).length,'',all.some(x=>!x.leida)?'dn':'up')}${kpi('Con plazo por vencer',all.filter(x=>!x.leida&&(pd(x.f)-TODAY)/864e5+x.plazo<=5).length,'5 días o menos','dn')}</div>
 <div class="chips" style="margin-bottom:12px"><button class="${!S.dfeTema?'on':''}" data-cact="dfetema" data-t="">Todos</button>${temas.map(t=>`<button class="${S.dfeTema===t?'on':''}" data-cact="dfetema" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
 ${L.map(x=>{const lim=addD(pd(x.f),x.plazo),dias=Math.round((lim-TODAY)/864e5);return`<div class="card dfec ${x.leida?'':'unread'}" style="margin-bottom:10px"><div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap"><div style="flex:1;min-width:220px">${badge(esc(x.tema),TEMA_URG[x.tema]||'info')} ${x.leida?badge('Leída','ok'):badge('Sin leer','warn')}<h3 style="margin:8px 0 4px">${esc(x.t)}</h3><small class="mut">Recibida ${fd(x.f)} · ${hace(x.f)} · Organismo: ARCA</small></div><div style="text-align:right"><small class="mut">Plazo</small><br><b class="${dias<=3?'dn':''}">${dias>=0?dias+' días':'Vencido'}</b><br><small class="mut">hasta ${fd(iso(lim))}</small></div></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${x.leida?'':`<button class="btn sm ok" data-cact="dferead" data-id="${x.id}">Marcar leída</button>`}<button class="btn sm" data-cact="dfetask" data-id="${x.id}">+ Crear tarea</button><a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(c.tel||'','Hola '+c.n+', recibimos en tu Domicilio Fiscal Electrónico: "'+x.t+'". El plazo vence el '+fd(iso(lim))+'. Ya lo estamos gestionando. '+S.brand.n)}">Avisar al cliente</a></div></div>`}).join('')||'<div class="card"><p class="mut">Sin comunicaciones en el Domicilio Fiscal Electrónico.</p></div>'}
 <p class="disc">Responder requerimientos o presentar descargos se hace en ARCA. "Marcar leída" es el control interno del estudio.</p>`;
};

/* ---------- Liquidaciones de hacienda ---------- */
CV.hac=c=>{const L=HAC.filter(x=>x.cid===c.id).sort((a,b)=>a.fecha<b.fecha?1:-1);
 return`<div class="ph"><div><h1>Liquidaciones de hacienda</h1><p>Liquidaciones de compra directa y de consignación de ganado (productores agropecuarios).</p></div></div>
 ${L.length?`<div class="grid g4" style="margin-bottom:14px">${kpi('Liquidaciones',L.length)}${kpi('Cabezas',num(sum(L.map(x=>x.cab))))}${kpi('Kilos',num(sum(L.map(x=>x.kg))))}${kpi('Importe neto',ars(sum(L.map(x=>x.neto))))}</div>
 <div class="card"><div class="tw"><table><thead><tr><th>Fecha</th><th>Número</th><th>Tipo</th><th>Contraparte</th><th>Categoría</th><th class="r">Cabezas</th><th class="r">Kilos</th><th class="r">$/kg</th><th class="r">Bruto</th><th class="r">Gastos</th><th class="r">IVA 10,5%</th><th class="r">Percep.</th><th class="r">Neto</th></tr></thead><tbody>${L.map(x=>`<tr><td>${fd(x.fecha)}</td><td class="mono">${x.nro}</td><td><small>${x.tipo}</small></td><td>${esc(x.cp)}<br><small class="mut">${x.cuit}</small></td><td>${x.cat}</td><td class="r">${num(x.cab)}</td><td class="r">${num(x.kg)}</td><td class="r">${ars(x.pkg)}</td><td class="r">${ars(x.bruto)}</td><td class="r">${ars(x.gastos)}</td><td class="r">${ars(x.iva)}</td><td class="r">${ars(x.perc)}</td><td class="r"><b>${ars(x.neto)}</b></td></tr>`).join('')}</tbody></table></div><p class="disc">Datos de ejemplo.</p></div>`:'<div class="card" style="text-align:center;padding:26px"><div style="font-size:36px">🐄</div><p class="mut">Este cliente no tiene liquidaciones de hacienda. Aplica a productores agropecuarios.</p></div>'}`};

/* ---------- Portal IVA (Libro IVA Digital) ---------- */
CV.portaliva=c=>{
 const ms=lastMonths(7,TODAYISO.slice(0,7)).reverse();
 const rows=ms.map(ym=>{const K=ivaOne(c.id,ym,0,0),dj=ddjjGet(c.id,'IVA',ym),pres=djPresentada(c.id,'IVA',ym),v=djVen(c.id,'IVA',ym);const nc=sum(K.cp.v.concat(K.cp.c).filter(x=>tcSg(x.tc)<0).map(x=>x.neto));
  return{ym,K,pres,fecha:dj?iso(new Date(dj.ts)):(pres&&v?iso(addD(pd(v.fecha),-1-(hash(c.id+ym)%3))):null),seq:dj?'0':(pres?'0':''),nc,v}});
 const ult=rows.find(r=>r.pres);
 return`<div class="ph"><div><h1>Portal IVA · Libro IVA Digital</h1><p>Presentaciones del Libro IVA Digital (F.2083) de cada período con sus totales.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${canA('impuestos')?'<button class="btn" data-cact="lidmodal">📄 Archivos del Libro IVA</button>':''}<label style="display:flex;gap:6px;align-items:center;color:var(--txt);margin:0"><input type="checkbox" ${c.lidNo?'checked':''} data-cchg="lidno"> No adherido al Portal IVA</label></div></div>
 ${c.lidNo?'<div class="modebar"><span>ℹ️</span><div>El cliente figura como <b>no adherido</b> al Portal IVA: no es lo mismo que no haber presentado.</div></div>':''}
 <div class="grid g3" style="margin-bottom:14px">${kpi('Último período presentado',ult?ymLbl2(ult.ym):'—',ult&&ult.fecha?'el '+fd(ult.fecha):'')}${kpi('Crédito fiscal '+(ult?ymLbl2(ult.ym):''),ult?ars(ult.K.cre):'—')}${kpi('Períodos pendientes',rows.filter(r=>!r.pres&&r.ym<TODAYISO.slice(0,7)).length,'de los últimos 6 meses',rows.some(r=>!r.pres&&r.ym<TODAYISO.slice(0,7))?'dn':'up')}</div>
 <div class="card"><div class="tw"><table><thead><tr><th>Período</th><th>Estado</th><th>Presentado el</th><th>Formulario</th><th class="r">Ventas</th><th class="r">Débito fiscal</th><th class="r">Compras</th><th class="r">Crédito fiscal</th><th class="r">Notas de crédito</th><th class="r">Saldo técnico</th></tr></thead><tbody>${rows.map(r=>`<tr class="click" data-cact="cgo" data-v="iva" onclick="S.ivaYM='${r.ym}'"><td><b>${ymLbl2(r.ym)}</b></td><td>${c.lidNo?badge('No adherido','info'):r.pres?badge('Presentado','ok'):r.ym>=TODAYISO.slice(0,7)?badge('En curso','info'):badge('Pendiente','warn')}</td><td>${r.fecha?fd(r.fecha):'—'}</td><td>${r.pres?'F.2083 · sec. '+r.seq:'—'}</td><td class="r">${ars(r.K.vNet+sum(r.K.cp.v.map(x=>+x.ex||0)))}</td><td class="r">${ars(r.K.deb)}</td><td class="r">${ars(r.K.cNet)}</td><td class="r">${ars(r.K.cre)}</td><td class="r">${r.nc?ars(r.nc):'—'}</td><td class="r">${ars(r.K.salP)}</td></tr>`).join('')}</tbody></table></div><p class="disc">Tocá un período para abrir su liquidación. Los monotributistas no están alcanzados por el Libro IVA Digital.</p></div>`;
};

/* ---------- Sistema de Cuentas Tributarias ---------- */
CV.sct=c=>{
 const k=sctCalc(c),t=S.sctTab;
 const tbl=(rows,ddjj)=>`<div class="tw"><table><thead><tr><th>Impuesto</th><th>Concepto</th><th>Subconcepto</th><th>Período</th><th>Ant/Cuota</th><th>Vencimiento</th><th>Detalle</th>${ddjj&&canA('ddjj')?'<th></th>':''}</tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.imp)}</b></td><td>${r.conc}</td><td>${r.sub}</td><td class="mono">${r.per}</td><td>${r.ant}</td><td>${fd(r.venc)}${r.venc<TODAYISO?' '+badge('Vencida','bad'):''}</td><td>${esc(r.det.toUpperCase())}</td>${ddjj&&canA('ddjj')?`<td>${r.dj?`<button class="btn sm pri" data-cact="djdo" data-imp="${r.dj}" data-ym="${r.ymP}">Presentar</button>`:''}</td>`:''}</tr>`).join('')||`<tr><td colspan="8" class="mut">Sin registros.</td></tr>`}</tbody></table></div>`;
 return`<div class="ph"><div><h1>Sistema de Cuentas Tributarias</h1><p>Vencimientos, declaraciones juradas pendientes y deudas de ${esc(c.n)} en ARCA. IIBB es provincial y el monotributo está en la CCMA.</p></div></div>
 <div class="grid g12" style="margin-bottom:14px"><div><div class="card" style="margin-bottom:14px"><h3>🗓️ Vencimientos próximos</h3><b style="font-size:26px;color:var(--info)">${k.venc.length}</b><p class="mut" style="margin:0">Obligaciones por vencer</p></div><div class="card"><h3>📝 DDJJ pendientes de presentación</h3><b style="font-size:26px;color:var(--warn)">${k.ddjj.length}</b><p class="mut" style="margin:0">Declaraciones pendientes</p></div></div>
 <div class="card"><h3>💲 Resumen de deuda</h3><div class="stat" style="font-size:15px"><span>Deuda vencida</span><b class="${k.vencida?'dn':''}" style="font-size:20px">${ars2(k.vencida)}</b></div><div class="stat"><span>Capital vencido</span><b>${ars2(k.cv)}</b></div><div class="stat"><span>Capital no vencido</span><b>${ars2(k.cnv)}</b></div><div class="stat"><span>Intereses punitorios</span><b>${ars2(k.pun)}</b></div><div class="stat"><span>Intereses resarcitorios</span><b>${ars2(k.res)}</b></div><p class="disc">Intereses estimados con una tasa resarcitoria de ${num(CFG.tasaRes,2)}% mensual (parámetro de ejemplo).</p></div></div>
 <div class="tabs"><button class="${t==='venc'?'on':''}" data-cact="scttab" data-t="venc">🗓️ Vencimientos <span class="badge b-info">${k.venc.length}</span></button><button class="${t==='ddjj'?'on':''}" data-cact="scttab" data-t="ddjj">📝 DDJJ pendientes de presentación <span class="badge b-warn">${k.ddjj.length}</span></button><button class="${t==='deu'?'on':''}" data-cact="scttab" data-t="deu">💲 Deudas <span class="badge b-bad">${k.deudas.length}</span></button></div>
 <div class="card">${t==='venc'?tbl(k.venc):t==='ddjj'?tbl(k.ddjj,1):`<div class="tw"><table><thead><tr><th>Impuesto</th><th>Concepto</th><th>Período</th><th>Vencimiento</th><th class="r">Capital</th><th class="r">Int. resarcitorios</th><th class="r">Int. punitorios</th><th class="r">Total</th><th></th></tr></thead><tbody>${k.deudas.map(d=>`<tr><td><b>${esc(d.imp)}</b></td><td>${d.conc}</td><td class="mono">${d.per}</td><td>${fd(d.venc)} ${d.vencida?badge(d.dias+' días','bad'):badge('A vencer','warn')}</td><td class="r">${ars2(d.cap)}</td><td class="r">${ars2(d.res)}</td><td class="r">${ars2(d.pun)}</td><td class="r"><b>${ars2(d.cap+d.res+d.pun)}</b></td><td style="white-space:nowrap">${canA('ddjj')?`<button class="btn sm" data-cact="djvep" data-id="${d.d.id}">VEP</button> `:''}${canA('arca')?`<button class="btn sm ok" data-cact="sctpay" data-id="${d.d.id}" data-m="${r2(d.cap+d.res)}">Registrar pago</button>`:''}</td></tr>`).join('')||'<tr><td colspan="9" class="mut">Sin deudas. ✔</td></tr>'}</tbody></table></div>`}
 <p class="disc">Acceso de solo lectura: los pagos, planes y compensaciones se hacen en ARCA. "Registrar pago" anota en el estudio el pago hecho por el cliente.</p></div>`;
};

/* ---------- Sistema Registral ---------- */
CV.registral=c=>{
 const imps=impuestosDe(c),fis=/^2[0347]/.test(c.cuit),fj=fis?'—':/S\.?A\.?S\.?/i.test(c.n)?'Sociedad por acciones simplificada':/S\.?R\.?L\.?/i.test(c.n)?'Sociedad de responsabilidad limitada':/S\.?A\.?/i.test(c.n)?'Sociedad anónima':'—';
 return`<div class="ph"><div><h1>Sistema Registral</h1><p>Datos de inscripción de ${esc(c.n)}: impuestos, actividad y domicilio fiscal.</p></div><div style="display:flex;gap:8px">${canA('clientes_edit')?`<button class="btn" data-cact="cliedit" data-id="${c.id}">✏️ Editar datos</button>`:''}<button class="btn" data-cact="regsync">🔄 Sincronizar (simulado)</button></div></div>
 ${!c.clave&&!c.real?`<div class="modebar" style="border-color:var(--bad);background:rgba(239,91,107,.08)"><span>🔑</span><div style="flex:1"><b>Credenciales inválidas:</b> falta la clave fiscal o venció. Sin ella no se sincronizan los datos de ARCA.</div>${canA('clientes_edit')?`<button class="btn sm" data-cact="cliedit" data-id="${c.id}">Cargar clave</button>`:''}</div>`:''}
 <div class="grid g2"><div class="card"><h3>Datos del contribuyente</h3><div class="stat"><span>CUIT</span><b>${c.cuit}</b></div><div class="stat"><span>Denominación</span><b>${esc(c.n)}</b></div><div class="stat"><span>Tipo de persona</span><b>${fis?'Persona humana':'Persona jurídica'}</b></div><div class="stat"><span>Forma jurídica</span><b>${fj}</b></div><div class="stat"><span>Condición</span><b>${tBadge(c)}</b></div><div class="stat"><span>Inicio de actividades</span><b>${c.alta?fd(c.alta):'—'}</b></div>${c.tipo==='Sociedad'?`<div class="stat"><span>Cierre de ejercicio</span><b>${MESES[(+(c.cierre||12))-1]}</b></div>`:''}<div class="stat"><span>Empleador</span><b>${c.emp>0?'Sí · '+c.emp+' empleado(s)':'No'}</b></div></div>
 <div class="card"><h3>Domicilio fiscal y actividad</h3><div class="stat"><span>Domicilio</span><b>${esc(c.dom||'—')}</b></div><div class="stat"><span>Localidad</span><b>${esc(c.loc||'—')}</b></div><div class="stat"><span>Provincia</span><b>${esc(c.prov||'—')}</b></div><div class="stat"><span>Actividad principal</span><b>${esc(c.act||'—')}</b></div><div class="stat"><span>Código de actividad</span><b>${esc(c.clae||'—')}</b></div><div class="stat"><span>Última sincronización</span><b>${c.sync?new Date(c.sync).toLocaleString('es-AR'):'Nunca'}</b></div></div></div>
 <div class="card" style="margin-top:14px"><h3>Impuestos y regímenes</h3><div class="tw"><table><thead><tr><th>Código</th><th>Impuesto</th><th>Detalle</th><th>Desde</th><th>Estado</th></tr></thead><tbody>${imps.map(i=>`<tr><td class="mono"><b>${i.cod}</b></td><td>${i.n}</td><td>${esc(i.obs)}</td><td>${i.desde?fd(i.desde):'—'}</td><td>${badge(i.est,'ok')}</td></tr>`).join('')}</tbody></table></div><p class="disc">Los vencimientos de la agenda se calculan con estos impuestos y la terminación del CUIT.</p></div>`;
};

/* ---------- Reporte mensual del cliente ---------- */
CV.reporte=c=>`<div class="ph"><div><h1>Reporte mensual</h1><p>Con el logo y los datos del estudio. Imprimilo en PDF y mandalo por email o WhatsApp.</p></div><div style="display:flex;gap:8px"><button class="btn gold pri" data-cact="rptprint1" data-id="${c.id}">🖨 Imprimir / guardar PDF</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel||'','Hola '+c.n+', te enviamos el reporte mensual de '+MESES[TODAY.getMonth()]+'. '+S.brand.n)}">WhatsApp</a></div></div><div class="rptwrap">${rptMensual(c)}</div>`;

/* ---------- Módulos existentes dentro de la ficha ---------- */
CV.ia=c=>V.ia();CV.ret=c=>V.ret();CV.cont=c=>V.cont();CV.papeles=c=>V.papeles();CV.docs=c=>V.docs();CV.portal=c=>V.portal();
CV.ddjj=c=>`<div class="ph"><div><h1>Declaraciones juradas</h1><p>Formularios con sus rubros, vista previa, acuse de recibo y VEP. Las presentaciones de la demo son simuladas.</p></div></div>`+impDDJJ();
CV.banco=c=>V.banco();CV.sue=c=>V.sue();CV.ecom=c=>V.ecom();
CV.inv=c=>PF[c.id]?V.cart()+`<p><button class="btn" data-cact="cgo" data-v="perf">🎯 Perfil del inversor</button></p>`:`<div class="card"><p class="mut">Este cliente todavía no tiene cartera de inversiones.</p></div>`;
CV.perf=c=>V.perf();

/* ---------- Acciones de la ficha ---------- */
Object.assign(ACT,{
 cbnew(d){const c=cl(S.ctx);modal('Agregar '+(d.tp==='V'?'venta':'compra')+' · '+esc(c.n),cbForm(c,d.tp,null));cbRecalc()},
 cbedit(d){const F=cbFind(+d.cid,+d.id);if(!F)return;if(!cbEditable(F.x))return toast('Los comprobantes sincronizados con ARCA no se editan');modal('Editar '+tcInfo(F.x.tc)[1]+' '+cbNum(F.x),cbForm(cl(+d.cid),F.x.tp,F.x));cbRecalc()},
 cbdel(d){const F=cbFind(+d.cid,+d.id);if(!F)return;modal('Eliminar comprobante',`<p>¿Eliminar ${tcBadge(F.x)} <b>${cbNum(F.x)}</b> de ${esc(F.x.cp)} por ${ars2(cbTot(F.x))}?</p><p class="mut">Se genera un asiento de anulación para que la contabilidad quede en orden.</p><p style="display:flex;gap:8px"><button class="btn bad" data-cact="cbdel2" data-cid="${d.cid}" data-id="${d.id}">Eliminar</button><button class="btn" data-cact="close">Cancelar</button></p>`)},
 cbdel2(d){const F=cbFind(+d.cid,+d.id);if(!F)return;cbBajaAdd(+d.cid,F.x.arcaKey||cbKeyOf(F.x));if(F.x.asId)cbReverse(+d.cid,F.x);F.list.splice(F.i,1);COMP[F.key]._dirty=1;logA('Comprobante eliminado: '+tcInfo(F.x.tc)[0]+' '+cbNum(F.x)+' · '+cl(+d.cid).n);closeModal();toast('Comprobante eliminado y anulado en la contabilidad');render()},
 cbshow(d){cbShow(+d.cid||S.ctx,+d.id)},
 cbagain(){const f=$('#cbF');if(!f)return;f.elements.again.value='1';f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))},
 cbimp(d){const c=cl(S.ctx),tp=d.tp,sim=!c.real;
  modal('Importar '+(tp==='V'?'comprobantes emitidos':'comprobantes recibidos'),`<p>Descargá desde ARCA el archivo de <b>Mis Comprobantes</b> (${tp==='V'?'emitidos':'recibidos'}) en Excel o CSV y subilo acá. El sistema reconoce las columnas, valida los datos, saltea los repetidos y genera el asiento.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn gold pri" style="margin:0;cursor:pointer">📄 Subir archivo de Mis Comprobantes<input type="file" accept=".xlsx,.csv,.txt" hidden data-cchg="cbimpf" data-tp="${tp}"></label><button class="btn" data-cact="cbplant" data-tp="${tp}">Plantilla de ejemplo</button>${sim?`<button class="btn" data-cact="cbsync" data-tp="${tp}">🔄 Sincronizar con ARCA (simulado)</button>`:''}</div><p class="disc">En la versión real la sincronización con ARCA es automática todas las madrugadas, con la clave fiscal del cliente en modo lectura.${sim?'':' Para clientes reales, en esta demo se usa el archivo.'}</p>`)},
 cbplant(d){const tp=d.tp,c=cl(S.ctx),h=['Fecha','Tipo','Punto de Venta','Número Desde','Número Hasta','Cód. Autorización','Tipo Doc. '+(tp==='V'?'Receptor':'Emisor'),'Nro. Doc. '+(tp==='V'?'Receptor':'Emisor'),'Denominación '+(tp==='V'?'Receptor':'Emisor'),'Tipo Cambio','Moneda','Imp. Neto Gravado','Imp. Neto No Gravado','Imp. Op. Exentas','Otros Tributos','IVA','Imp. Total'];
  const r1=c.tipo==='Monotributo'&&tp==='V'?[fd(TODAYISO),'11 - Factura C',2,123,123,'71234567890123','80',mkCuit('30-71555666-0').replace(/-/g,''),'Cliente Ejemplo SRL',1,'$',0,0,0,0,0,150000]:[fd(TODAYISO),'1 - Factura A',2,123,123,'71234567890123','80',mkCuit('30-71555666-0').replace(/-/g,''),'Empresa Ejemplo SRL',1,'$',100000,0,0,0,21000,121000];
  xlsxDownload('mis_comprobantes_'+(tp==='V'?'emitidos':'recibidos')+'_ejemplo.xlsx',[{name:tp==='V'?'Emitidos':'Recibidos',rows:[h,r1]}])},
 cbsync(d){const c=cl(S.ctx),ym=S.rg.h||S.ivaYM,ex=arcaExtras(c.id,ym),o=comprobantes(c.id,ym),k=c.id+'|'+ym;if(ARCAIMP[k]){closeModal();return toast('Ya está sincronizado: no hay comprobantes nuevos en ARCA')}
  ex.v.forEach(x=>o.v.push(Object.assign({},x,{src:'ARCA'})));ex.c.forEach(x=>o.c.push(Object.assign({},x,{src:'ARCA'})));o._dirty=1;ARCAIMP[k]=true;c.sync=Date.now();logA('Sincronización de Mis Comprobantes (simulada) · '+c.n);closeModal();toast((ex.v.length+ex.c.length)+' comprobantes nuevos traídos de ARCA ✔');render()},
 cbxls(){const c=cl(S.ctx),d=S.rg.d||S.ivaYM,h=S.rg.h||S.ivaYM,hd=['Fecha','Tipo','Código','Punto de venta','Número','CUIT','Denominación','Cond. IVA','Neto gravado','Alícuota','IVA','No gravado','Exento','Perc. IVA','Perc. IIBB','Jurisdicción IIBB','Perc. act. varias','Perc. Ganancias','Imp. internos','Imp. combustibles','Otros','Total','Autorización','N° autorización','Origen'];
  const rows=tp=>cbRange(c.id,tp,d,h).map(({x})=>[fd(x.fe),tcInfo(x.tc)[1],x.tc,x.pv,x.nro,x.cuitCp||'',x.cp,CONDIVA[x.ciCp]||'',+x.neto||0,+x.al||0,cbIva(x),+x.nng||0,+x.ex||0,+x.pIva||0,+x.pIibb||0,x.pIibbJur||'',+x.pAV||0,+x.pGan||0,+x.iInt||0,+x.iComb||0,+x.otros||0,cbTot(x),x.aut||'',x.cae||'',x.src||'']);
  xlsxDownload('comprobantes_'+c.cuit.replace(/\D/g,'')+'_'+d+(d!==h?'_'+h:'')+'.xlsx',[{name:'Emitidos',rows:[hd,...rows('V')]},{name:'Recibidos',rows:[hd,...rows('C')]}]);toast('Excel con Emitidos y Recibidos descargado ✔')},
 ivaxls(){const c=cl(S.ctx),ym=S.ivaYM,K=ivaCalc(c.id,ym),li=(L)=>L.map(x=>[fd(x.fe),tcInfo(x.tc)[0],cbNum(x),x.cp,x.cuitCp||'',+x.neto||0,+x.al||0,cbIva(x)]),hd=['Fecha','Tipo','Número','Contraparte','CUIT','Neto','Alícuota','IVA'];
  xlsxDownload('liquidacion_iva_'+c.cuit.replace(/\D/g,'')+'_'+ym+'.xlsx',[{name:'Resumen',rows:[['Concepto','Importe'],['Débito fiscal',K.deb],['Crédito fiscal computable',K.cre],['Saldo técnico del período',K.salP],['Saldo técnico a favor anterior',K.stAnt],['Saldo técnico',K.sal],['Impuesto determinado',K.det],['Retenciones de IVA',K.retC],['Percepciones de IVA',K.percC],['Saldo de libre disponibilidad anterior',K.sldAnt],[K.net>0?'Saldo a pagar':'Saldo a favor',K.net>0?K.net:K.favor]]},{name:'Débito fiscal',rows:[hd,...li(K.cp.v)]},{name:'Crédito fiscal',rows:[hd.concat(['Computa']),...K.cp.c.map(x=>li([x])[0].concat([cbComputa(x)?'Sí':'No'])) ]}])},
 ivaprint(){const c=cl(S.ctx),ym=S.ivaYM,K=ivaCalc(c.id,ym),b=S.brand,al=(A,t)=>A.map(a=>`<tr><td>${t} ${num(a.al,1)}%</td><td class="r">${ars2(a.neto)}</td><td class="r">${ars2(a.iva)}</td></tr>`).join('');
  printHTML(`<div class="rpt"><div class="rh">${rlogo(b)}<div><b style="font-size:18px">${esc(b.n)}</b><br><span>Papel de trabajo · Liquidación de IVA ${ymLbl(ym)}</span></div></div><h2>${esc(c.n)}</h2><p class="rs">CUIT ${c.cuit} · ${esc(tipoOf(c).l)}</p>
  <h3>Débito fiscal</h3><table><tr class="h"><td>Alícuota</td><td class="r">Neto</td><td class="r">IVA</td></tr>${al(K.alV,'Ventas')}<tr class="t"><td>Total</td><td></td><td class="r">${ars2(K.deb)}</td></tr></table>
  <h3>Crédito fiscal</h3><table><tr class="h"><td>Alícuota</td><td class="r">Neto</td><td class="r">IVA</td></tr>${al(K.alC,'Compras')}<tr class="t"><td>Total computable</td><td></td><td class="r">${ars2(K.cre)}</td></tr></table>
  <h3>Determinación</h3><table><tr><td>Saldo técnico del período</td><td class="r">${ars2(K.salP)}</td></tr><tr><td>Saldo técnico a favor anterior</td><td class="r">${ars2(-K.stAnt)}</td></tr><tr><td>Impuesto determinado</td><td class="r">${ars2(K.det)}</td></tr><tr><td>Retenciones</td><td class="r">${ars2(-K.retC)}</td></tr><tr><td>Percepciones</td><td class="r">${ars2(-K.percC)}</td></tr><tr><td>Saldo de libre disponibilidad anterior</td><td class="r">${ars2(-K.sldAnt)}</td></tr><tr class="t"><td>${K.net>0?'Saldo a pagar':'Saldo a favor'}</td><td class="r">${ars2(K.net>0?K.net:K.favor)}</td></tr></table><p class="rf">${esc(b.n)} · ${fd(TODAYISO)}</p></div>`)},
 djdo(d){const imp=d.imp,ym=d.ym||S.ivaYM;S.cidDJ=S.ctx;if(ym!==S.ivaYM){S.ivaYM=ym;S.rg={d:null,h:null};render();toast('Período cambiado a '+ymLbl(ym))}const dj=ddjjGet(S.ctx,imp,ym);if(dj)ACT.djform({id:dj.id});else ACT.djprev({imp})},
 ddjjiva(){const cid=S.ctx||cpId();S.cidDJ=cid;const dj=ddjjGet(cid,'IVA',S.ivaYM);if(dj)ACT.djform({id:dj.id});else ACT.djprev({imp:'IVA'})},
 lidmodal(){modal('Libro IVA Digital · archivos',impLID())},
 ibadd(){const j=$('#ibNew')&&$('#ibNew').value;if(!j)return;const d=iibbData(S.ctx),J=JURIS.find(x=>x[0]===j);d.rows.push({j,al:J?J[1]:3.5,ing:1,gas:1});toast(j+' agregada: completá ingresos y gastos para el coeficiente');render()},
 ibdel(d){const D=iibbData(S.ctx);if(D.rows.length<2)return;D.rows=D.rows.filter(x=>x.j!==d.j);render()},
 ccmapay(d){const c=cl(S.ctx);PAGOS.push({id:'c'+Date.now(),cid:c.id,kind:'ccma',ym:d.ym,monto:+d.m,fecha:TODAYISO});logA('Pago CCMA registrado: '+c.n+' · '+d.ym+' · '+ars(+d.m));toast('Pago registrado ✔');render()},
 sctpay(d){const dj=DDJJ.find(x=>x.id===+d.id);if(!dj)return;PAGOS.push({id:'p'+Date.now(),cid:dj.cid,kind:'ddjj',djid:dj.id,monto:+d.m,fecha:TODAYISO});logA('Pago registrado: '+dj.form+' '+dj.ym+' · '+cl(dj.cid).n+' · '+ars(+d.m));toast('Pago registrado: la deuda queda cancelada ✔');render()},
 scttab(d){S.sctTab=d.t;render()},
 dfetema(d){S.dfeTema=d.t;render()},
 dferead(d){const x=DFE.find(y=>y.id===+d.id);if(x){x.leida=true;logA('DFE leída: '+cl(x.cid).n+' · '+x.t)}render()},
 dfetask(d){const x=DFE.find(y=>y.id===+d.id);if(!x)return;TASKS.push({id:Date.now(),t:'Responder DFE: '+x.t,desc:'Comunicación del '+fd(x.f)+' · '+x.tema,cid:x.cid,who:+(cl(x.cid).resp||0),due:iso(addD(pd(x.f),Math.max(1,x.plazo-2))),col:0,pr:TEMA_URG[x.tema]==='bad'?'Alta':'Media',tags:['Impuestos','Clientes']});logA('Tarea creada desde el DFE: '+cl(x.cid).n);toast('Tarea creada en la agenda ✔');render()},
 regsync(){const c=cl(S.ctx);if(!c.clave)return toast('Falta la clave fiscal: no se puede sincronizar');c.sync=Date.now();logA('Sistema Registral sincronizado (simulado): '+c.n);toast('Datos registrales al día ✔');render()}
});
Object.assign(CHG,{
 rgd(v){S.rg.d=v;if(!S.rg.h)S.rg.h=S.ivaYM;render()},rgh(v){S.rg.h=v;if(!S.rg.d)S.rg.d=S.ivaYM;render()},
 cbtc(v){S.cbF.tc=v;render()},cbsrc(v){S.cbF.src=v;render()},
 cbtcsel(v,t){if(t&&t.form)t.form.dataset.tcTouched='1';cbRecalc()},cbcalcs(){cbRecalc()},cbautsel(){},
 cbcisel(v,t){const f=t.form,c=cl(+f.dataset.cid);if(!f.elements.id.value&&!f.dataset.tcTouched){f.elements.tc.value=cbSugTc(c,f.dataset.tp,v)}cbRecalc()},
 lidno(v,t){const c=cl(S.ctx);c.lidNo=t.checked;render()},
 fac0(v){const c=cl(S.ctx);c.fac0=Math.max(0,+v||0);render()},
 cbimpf(v,t){const f=t.files[0],tp=t.dataset.tp;if(!f)return;const cid=S.ctx;fileRows(f,'cbtes',res=>{if(res.err)return toast('No se pudo leer: '+res.err);const r=cbImportRows(cid,tp,res.rows,res.src);
  modal('Importación de Mis Comprobantes',`<p>${badge(r.n+' comprobantes nuevos','ok')} ${r.dup?badge(r.dup+' ya estaban cargados (se respetan las correcciones del estudio)','info'):''} ${r.baja?badge(r.baja+' eliminadas por el estudio: no se vuelven a cargar','warn'):''} ${r.err.length?badge(r.err.length+' con error','bad'):''} ${badge(res.src,'info')}</p>${r.err.length?`<div class="list">${r.err.slice(0,15).map(e=>`<div><span>❌</span><div class="g">${esc(e)}</div></div>`).join('')}</div>`:''}<p class="mut">${r.n?'Se generó el asiento de la importación en el libro diario.':''}</p><p><button class="btn gold pri" data-cact="close">Listo</button></p>`);
  const ms=[];Object.keys(COMP).forEach(k=>{const [id,ym]=k.split('|');if(+id===cid&&COMP[k][tp==='V'?'v':'c'].some(x=>x.src==='ARCA (archivo)'))ms.push(ym)});if(ms.length){ms.sort();S.rg={d:ms[0],h:ms[ms.length-1]}}render()});try{t.value=''}catch(e){}},
 iibbf(v,t){const row=iibbData(S.ctx||cpId()).rows.find(x=>x.j===t.dataset.j);if(row){row[t.dataset.k]=+v||0;render()}}
});
Object.assign(INP,{
 cbcalc(){cbRecalc()},
 cbq(v){S.cbF.q=v;render();const i=$('[data-cinp=cbq]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},
 cbcp(v,t){const f=t.form,m=cbContrapartes(+f.dataset.cid,f.dataset.tp)[v];if(m){if(!f.elements.cuitCp.value)f.elements.cuitCp.value=m.cuit;if(m.ci)f.elements.ciCp.value=m.ci;if(!f.elements.id.value&&m.tc&&!f.dataset.tcTouched)f.elements.tc.value=m.tc;if(m.cta&&f.elements.cta)f.elements.cta.value=m.cta;if(m.imput&&f.elements.imput)f.elements.imput.value=m.imput;cbRecalc()}},
 cbcuit(v){const m=$('#cbCuitMsg'),d=String(v).replace(/\D/g,'');if(!m)return;if(!d){m.textContent='';return}if(d.length===11){m.textContent=cuitOk(d)?'✔ CUIT válido':'✘ Dígito verificador incorrecto';m.className=cuitOk(d)?'up':'dn'}else{m.textContent=d.length<11?d.length+'/11 dígitos':'Demasiados dígitos';m.className='mut'}}
});
FRM.cb=(f,form)=>cbSave(form);
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('details.lq')&&d.dataset.k)S.lq[d.dataset.k]=d.open},true);
/* =====================================================================
   SISTEMA VB · API REST + MCP — núcleo compartido (navegador y servidor)
   Funciones puras sobre una "foto" de datos del estudio. Solo lectura.
   ===================================================================== */
const API_VER='1.0.0';
const API_EPS=[
 ['GET','/v1/clientes','Lista de clientes de la cartera','tipo (mono|ri|soc|ph), q (nombre o CUIT)'],
 ['GET','/v1/clientes/{cuit}','Ficha del cliente: datos de inscripción, impuestos y última sincronización',''],
 ['GET','/v1/clientes/{cuit}/sct','Sistema de Cuentas Tributarias: deudas con intereses, vencimientos y DDJJ pendientes',''],
 ['GET','/v1/clientes/{cuit}/ccma','Cuenta Corriente de Monotributistas y Autónomos: saldo deudor o a favor',''],
 ['GET','/v1/clientes/{cuit}/comprobantes','Mis Comprobantes: emitidos y recibidos','tipo (emitidos|recibidos), desde, hasta (AAAA-MM), letra, limit, offset'],
 ['GET','/v1/clientes/{cuit}/libro-iva','Portal IVA: presentaciones del Libro IVA Digital con débito y crédito fiscal',''],
 ['GET','/v1/clientes/{cuit}/dfe','Domicilio Fiscal Electrónico: notificaciones','no_leidas (1)'],
 ['GET','/v1/clientes/{cuit}/monotributo','Categoría, facturación de 12 meses y tope',''],
 ['GET','/v1/notificaciones','Novedades del DFE de toda la cartera','no_leidas (1), desde (AAAA-MM-DD)'],
 ['GET','/v1/deudas','Deuda vencida de toda la cartera, de mayor a menor',''],
 ['GET','/v1/vencimientos','Vencimientos de la cartera','desde, hasta (AAAA-MM-DD), cuit'],
 ['GET','/v1/recategorizacion','Monotributistas cerca del tope de su categoría','min_pct (por defecto 0)'],
 ['GET','/v1/estado','Estado de la sincronización y versión de la API','']
];
const MCP_TOOLS=[
 {name:'listar_clientes',description:'Lista los clientes de la cartera del estudio. Filtra por condición (mono, ri, soc, ph) o por texto (nombre o CUIT).',inputSchema:{type:'object',properties:{tipo:{type:'string',enum:['mono','ri','soc','ph']},q:{type:'string',description:'Nombre o CUIT'}}},path:a=>'/v1/clientes',q:a=>({tipo:a.tipo,q:a.q})},
 {name:'ficha_cliente',description:'Datos de inscripción de un cliente: condición, categoría, actividad, impuestos y fecha de la última sincronización con ARCA.',inputSchema:{type:'object',properties:{cliente:{type:'string',description:'CUIT o nombre del cliente'}},required:['cliente']},path:a=>'/v1/clientes/{c}'},
 {name:'deuda_y_vencimientos',description:'Sistema de Cuentas Tributarias de un cliente: deudas con intereses, próximos vencimientos y declaraciones juradas pendientes.',inputSchema:{type:'object',properties:{cliente:{type:'string'}},required:['cliente']},path:a=>'/v1/clientes/{c}/sct'},
 {name:'cuenta_ccma',description:'Cuenta Corriente de Monotributistas y Autónomos de un cliente: saldo deudor o a favor y cuotas.',inputSchema:{type:'object',properties:{cliente:{type:'string'}},required:['cliente']},path:a=>'/v1/clientes/{c}/ccma'},
 {name:'comprobantes',description:'Comprobantes emitidos o recibidos de un cliente (Mis Comprobantes) con totales, entre dos meses.',inputSchema:{type:'object',properties:{cliente:{type:'string'},tipo:{type:'string',enum:['emitidos','recibidos']},desde:{type:'string',description:'AAAA-MM'},hasta:{type:'string',description:'AAAA-MM'},limit:{type:'number'}},required:['cliente']},path:a=>'/v1/clientes/{c}/comprobantes',q:a=>({tipo:a.tipo,desde:a.desde,hasta:a.hasta,limit:a.limit||50})},
 {name:'libro_iva',description:'Presentaciones del Libro IVA Digital de un cliente: período, fecha y totales de débito y crédito fiscal.',inputSchema:{type:'object',properties:{cliente:{type:'string'}},required:['cliente']},path:a=>'/v1/clientes/{c}/libro-iva'},
 {name:'notificaciones_dfe',description:'Notificaciones del Domicilio Fiscal Electrónico. Con cliente devuelve las de ese cliente; sin cliente, las de toda la cartera.',inputSchema:{type:'object',properties:{cliente:{type:'string'},no_leidas:{type:'boolean'}}},path:a=>a.cliente?'/v1/clientes/{c}/dfe':'/v1/notificaciones',q:a=>({no_leidas:a.no_leidas?'1':''})},
 {name:'deudas_cartera',description:'Clientes con deuda vencida en el Sistema de Cuentas Tributarias, de mayor a menor.',inputSchema:{type:'object',properties:{}},path:a=>'/v1/deudas'},
 {name:'vencimientos',description:'Vencimientos de la cartera entre dos fechas (AAAA-MM-DD), opcionalmente de un cliente.',inputSchema:{type:'object',properties:{desde:{type:'string'},hasta:{type:'string'},cliente:{type:'string'}}},path:a=>'/v1/vencimientos',q:a=>({desde:a.desde,hasta:a.hasta,cuit:a.cliente})},
 {name:'recategorizacion',description:'Monotributistas con su facturación de 12 meses frente al tope de la categoría, del más cercano al más lejano.',inputSchema:{type:'object',properties:{min_pct:{type:'number'}}},path:a=>'/v1/recategorizacion',q:a=>({min_pct:a.min_pct})}
];
function apiNorm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
function apiFindCli(db,ref){
 if(ref==null)return null;const d=String(ref).replace(/\D/g,'');
 if(d.length===11){const c=db.clientes.find(x=>x.cuit.replace(/\D/g,'')===d);if(c)return c}
 if(/^\d+$/.test(String(ref).trim())){const c=db.clientes.find(x=>String(x.id)===String(ref).trim());if(c)return c}
 const q=apiNorm(ref);if(!q)return null;
 return db.clientes.find(x=>apiNorm(x.nombre)===q)||db.clientes.find(x=>apiNorm(x.nombre).includes(q))||null;
}
function apiRoute(db,method,path,query){
 query=query||{};method=String(method||'GET').toUpperCase();
 const ok=b=>({status:200,body:b}),err=(s,m)=>({status:s,body:{error:m}});
 if(method!=='GET')return err(405,'La API es de solo lectura: no permite cargar, modificar ni borrar datos, ni operar ante ARCA.');
 const p=String(path||'').split('?')[0].replace(/\/+$/,'');
 if(p==='/v1/estado')return ok({api:API_VER,estudio:db.estudio.nombre,generado:db.generado,sincronizacion:db.sync,clientes:db.clientes.length,solo_lectura:true});
 if(p==='/v1/clientes'){let L=db.clientes;if(query.tipo)L=L.filter(c=>c.tipo===query.tipo);if(query.q){const q=apiNorm(query.q),d=String(query.q).replace(/\D/g,'');L=L.filter(c=>apiNorm(c.nombre).includes(q)||(d.length>3&&c.cuit.replace(/\D/g,'').includes(d)))}
  return ok({total:L.length,clientes:L.map(c=>({cuit:c.cuit,nombre:c.nombre,condicion:c.condicion,categoria:c.categoria||null,sincronizado:c.sincronizado}))})}
 if(p==='/v1/deudas'){const L=db.clientes.map(c=>({c,s:db.sct[c.cuit]})).filter(x=>x.s&&x.s.deuda_vencida>0).sort((a,b)=>b.s.deuda_vencida-a.s.deuda_vencida);
  return ok({total:Math.round(L.reduce((a,x)=>a+x.s.deuda_vencida,0)*100)/100,clientes:L.map(x=>({cuit:x.c.cuit,nombre:x.c.nombre,capital_vencido:x.s.capital_vencido,intereses:x.s.intereses,deuda_vencida:x.s.deuda_vencida,sincronizado:x.c.sincronizado}))})}
 if(p==='/v1/notificaciones'){let L=[];db.clientes.forEach(c=>(db.dfe[c.cuit]||[]).forEach(n=>L.push(Object.assign({cuit:c.cuit,cliente:c.nombre},n))));
  if(query.no_leidas==='1'||query.no_leidas===true)L=L.filter(n=>!n.leida);if(query.desde)L=L.filter(n=>n.fecha>=query.desde);L.sort((a,b)=>a.fecha<b.fecha?1:-1);return ok({total:L.length,notificaciones:L})}
 if(p==='/v1/vencimientos'){let L=db.vencimientos;if(query.desde)L=L.filter(v=>v.fecha>=query.desde);if(query.hasta)L=L.filter(v=>v.fecha<=query.hasta);
  if(query.cuit){const c=apiFindCli(db,query.cuit);if(!c)return err(404,'No encontré ese cliente en la cartera.');L=L.filter(v=>v.cuit===c.cuit)}
  return ok({total:L.length,vencimientos:L})}
 if(p==='/v1/recategorizacion'){const mn=+query.min_pct||0;const L=db.clientes.filter(c=>db.mono[c.cuit]).map(c=>Object.assign({cuit:c.cuit,nombre:c.nombre},db.mono[c.cuit])).filter(x=>x.porcentaje>=mn).sort((a,b)=>b.porcentaje-a.porcentaje);return ok({total:L.length,monotributistas:L})}
 const m=p.match(/^\/v1\/clientes\/([^/]+)(?:\/([a-z-]+))?$/);
 if(m){const c=apiFindCli(db,decodeURIComponent(m[1]));if(!c)return err(404,'No encontré ese cliente en la cartera.');const s=m[2]||'';
  const base={cuit:c.cuit,nombre:c.nombre,sincronizado:c.sincronizado};
  if(!s)return ok(c);
  if(s==='sct')return ok(Object.assign(base,db.sct[c.cuit]||{}));
  if(s==='ccma'){const k=db.ccma[c.cuit];if(!k)return err(404,'Las sociedades no tienen Cuenta Corriente de Monotributistas y Autónomos.');return ok(Object.assign(base,k))}
  if(s==='libro-iva'){const k=db.libro_iva[c.cuit];if(!k)return err(404,'El cliente no es responsable inscripto: no presenta Libro IVA Digital.');return ok(Object.assign(base,{presentaciones:k}))}
  if(s==='dfe'){let L=db.dfe[c.cuit]||[];if(query.no_leidas==='1'||query.no_leidas===true)L=L.filter(n=>!n.leida);return ok(Object.assign(base,{total:L.length,notificaciones:L}))}
  if(s==='monotributo'){const k=db.mono[c.cuit];if(!k)return err(404,'El cliente no es monotributista.');return ok(Object.assign(base,k))}
  if(s==='comprobantes'){const cp=db.comprobantes[c.cuit]||{emitidos:[],recibidos:[]};let L=[];
   if(query.tipo!=='recibidos')L=L.concat(cp.emitidos.map(x=>Object.assign({tipo:'emitido'},x)));
   if(query.tipo!=='emitidos')L=L.concat(cp.recibidos.map(x=>Object.assign({tipo:'recibido'},x)));
   if(query.desde)L=L.filter(x=>x.fecha.slice(0,7)>=query.desde);if(query.hasta)L=L.filter(x=>x.fecha.slice(0,7)<=query.hasta);
   if(query.letra)L=L.filter(x=>x.letra===String(query.letra).toUpperCase());
   L.sort((a,b)=>a.fecha<b.fecha?1:-1);
   const tot=k=>Math.round(L.filter(x=>x.tipo===k).reduce((a,x)=>a+x.total,0)*100)/100;
   const lim=Math.min(500,+query.limit||100),off=+query.offset||0;
   return ok(Object.assign(base,{total_registros:L.length,total_emitido:tot('emitido'),total_recibido:tot('recibido'),limit:lim,offset:off,comprobantes:L.slice(off,off+lim)}))}
  return err(404,'Recurso inexistente.')}
 return err(404,'Endpoint inexistente. Consultá GET /v1/estado y la documentación.');
}
function mcpCall(db,name,args){
 const t=MCP_TOOLS.find(x=>x.name===name);if(!t)return{isError:true,content:[{type:'text',text:'Herramienta desconocida: '+name}]};
 args=args||{};let path=t.path(args);
 if(path.includes('{c}')){const c=apiFindCli(db,args.cliente);if(!c)return{isError:true,content:[{type:'text',text:'No encontré el cliente "'+(args.cliente||'')+'" en la cartera. Usá listar_clientes para ver los nombres y CUIT.'}]};path=path.replace('{c}',c.cuit.replace(/\D/g,''))}
 const q=t.q?t.q(args):{};Object.keys(q).forEach(k=>{if(q[k]==null||q[k]==='')delete q[k]});
 const r=apiRoute(db,'GET',path,q);
 return{isError:r.status!==200,content:[{type:'text',text:JSON.stringify(r.body,null,1)}]};
}
function mcpHandle(db,msg){
 const id=msg.id,res=r=>({jsonrpc:'2.0',id,result:r}),er=(c,m)=>({jsonrpc:'2.0',id,error:{code:c,message:m}});
 if(msg.method==='initialize')return res({protocolVersion:(msg.params&&msg.params.protocolVersion)||'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'sistema-vb-estudio',version:API_VER},instructions:'Datos de la cartera del estudio contable (Vincular Business): comprobantes, deuda, saldos, vencimientos y notificaciones del Domicilio Fiscal Electrónico. Solo lectura: no modifica nada ni opera ante ARCA.'});
 if(msg.method==='notifications/initialized'||(msg.method||'').startsWith('notifications/'))return null;
 if(msg.method==='ping')return res({});
 if(msg.method==='tools/list')return res({tools:MCP_TOOLS.map(t=>({name:t.name,description:t.description,inputSchema:t.inputSchema,annotations:{readOnlyHint:true}}))});
 if(msg.method==='tools/call')return res(mcpCall(db,msg.params&&msg.params.name,msg.params&&msg.params.arguments));
 if(id==null)return null;
 return er(-32601,'Método no soportado: '+msg.method);
}
/* =====================================================================
   SISTEMA VB · v3 — todo el pedido original + trabajo estilo Afippi
   Menú completo, sincronización diaria a la vista, vistas de cartera,
   API REST + MCP (solo lectura) y asistente de IA
   ===================================================================== */

/* ---------- Logo del estudio en los reportes ---------- */
function rlogo(b){b=b||S.brand;return b.logo?`<div class="rl" style="background:#fff;padding:3px"><img src="${b.logo}" alt="" style="max-width:100%;max-height:100%;object-fit:contain"></div>`:`<div class="rl" style="background:${b.color}">${esc(b.ini)}</div>`}
{const _fb=FRM.brand;FRM.brand=function(f,t){const lg=S.brand.logo;_fb(f,t);if(lg&&!S.brand.logo)S.brand.logo=lg;render()}}
{const _vr=V.reportes;V.reportes=()=>_vr().replace('<p><button class="btn gold pri">Guardar marca</button></p></form>',`<p><button class="btn gold pri">Guardar marca</button></p></form><label style="margin-top:6px">Logo (PNG o JPG, opcional)</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="rpt" style="padding:0;margin:0;background:none">${rlogo()}</div><input type="file" accept="image/*" data-cchg="logoup" style="max-width:240px">${S.brand.logo?'<button class="btn sm" data-cact="logodel">Quitar logo</button>':''}</div>`)}
CHG.logoup=(v,t)=>{const f=t.files&&t.files[0];if(!f)return;if(f.size>600e3)return toast('El logo debe pesar menos de 600 KB');const r=new FileReader();r.onload=()=>{S.brand.logo=r.result;logA('Logo del estudio actualizado');toast('Logo cargado ✔');render()};r.readAsDataURL(f)};
ACT.logodel=()=>{delete S.brand.logo;render()};

/* ---------- Menú completo: lo nuevo + todas las funciones del pedido original ---------- */
Object.assign(VAREA,{sctc:'arca',miscomp:'comprobantes',libroiva:'arca',ccmac:'arca',recat:'cartera',asistente:'inicio'});
NAVC.length=0;
[['General'],['inicio','Inicio','🏠'],['dash','Panel general','📊'],['bandeja','Bandeja de entrada','📥'],['agenda','Agenda de vencimientos','🗓️'],['tareas','Turnos y tablero de tareas','📌'],['asistente','Asistente de IA','✨'],
 ['Cartera'],['mono','Monotributistas','dot:#a77bff'],['ri','Responsables inscriptos','dot:#4f9dff'],['soc','Sociedades','dot:#4C8DF6'],['ph','Personas humanas','dot:#2fbf8a'],['todos','Todos los clientes','👥'],['cli','Fichas de clientes','🗂️'],
 ['Datos de ARCA (sincronizados)'],['sctc','Deudas y vencimientos','🏛️'],['miscomp','Mis Comprobantes','🗃️'],['libroiva','Libro IVA Digital','📗'],['ccmac','CCMA monotributo y autónomos','💳'],['recat','Recategorización','📈'],['arca','Domicilio fiscal, cuentas y CCMA','✉️'],
 ['Estudio contable'],['venc','Calendario de vencimientos','⏰'],['ventas','Ventas y compras','🛒'],['imp','Impuestos y DDJJ','🧾'],['ret','Retenciones y percepciones','🧮'],['posiva','IVA de la cartera','📋'],['papeles','Papeles de trabajo','📑'],['cont','Contabilidad','📒'],['sue','Sueldos y RRHH','💼'],['banco','Conciliación bancaria','🏦'],['docs','Documentos','📁'],['avance','Avance del mes','✅'],
 ['Digitalización'],['ia','Carga de facturas con IA','🤖'],['ecom','E-commerce y facturación','🛍️'],
 ['Inversiones en bolsa'],['mkt','Mercado en vivo','📈'],['cart','Cartera y órdenes','💹'],['perf','Perfil del inversor','🎯'],
 ['Administración'],['hon','Honorarios y cobranzas','💳'],['portal','Portal del cliente','🔐'],['sitio','Consultas y servicios de la web','🌐'],['reportes','Reportes con tu marca','🎨'],['rep','Exportaciones (CSV)','⬇️'],['api','API REST y MCP','🔌'],['auditoria','Auditoría','🛡️'],['config','Configuración y usuarios','⚙️']
].forEach(x=>NAVC.push(x));
{const _go2=go;
 go=function(v){
  if(S.view==='cliente'&&S.ctx&&(OLD2C[v]||v==='imp'||v==='arca'))return _go2(v);
  if(v==='usr'){S.cfgTab='usuarios';return goView('config')}
  if(v==='cfg')return goView('config');
  if(V[v])return goView(v);
  return _go2(v);
 }}
{const _bn=buildNav;buildNav=function(){_bn();if(S.view!=='cliente'){const a=$('#ctb-nav a[data-v="venc"]');const vp=VEN.filter(v=>venEst(v)==='Vencido'&&CL.some(c=>c.id===v.cid)).length;if(a&&vp)a.insertAdjacentHTML('beforeend',`<span class="badge b-bad">${vp}</span>`);const ia=$('#ctb-nav a[data-v="ia"]');const n=IA.items.filter(x=>x.estado==='Revisar'||x.estado==='Admin').length;if(ia&&n)ia.insertAdjacentHTML('beforeend',`<span class="badge b-warn">${n}</span>`);const st=$('#ctb-nav a[data-v="sitio"]');const nl=LEADS.filter(l=>l.est==='Nueva').length;if(st&&nl)st.insertAdjacentHTML('beforeend',`<span class="badge b-gold">${nl}</span>`)}}}

/* ---------- Sincronización diaria con ARCA, a la vista ---------- */
function syncDaily(){
 if(CFG.mode==='limpio'||!CL.length)return;
 const hh=(CFG.hora||'06:00').split(':'),t=new Date(TODAY);t.setHours(+hh[0]||6,+hh[1]||0,0,0);
 const due=Date.now()>=t.getTime()?t.getTime():t.getTime()-864e5;
 if(!CFG.lastSync||CFG.lastSync<due){CFG.lastSync=due+((CL.length*37)%9)*60e3;CL.forEach(c=>{if(c.clave)c.sync=CFG.lastSync})}
}
const fsync=ts=>{if(!ts)return'nunca';const d=new Date(ts),h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),dd=Math.round((new Date(TODAY)-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return(dd<=0?'hoy':dd===1?'ayer':fd(iso(d)))+' a las '+h};
function syncBar(c,fuente){
 if(c.real)return`<div class="syncb"><span class="sdot"></span><div style="flex:1;min-width:0"><b>${esc(fuente)}</b>: datos cargados por el estudio (archivo de Mis Comprobantes de ARCA, carga manual o foto) · todos los cálculos se hacen con esos datos.${c.clave?'':' La sincronización automática se activa al cargar la clave fiscal.'}</div>${canA('comprobantes')?'<button class="btn sm" data-cact="cgo" data-v="ventas">📄 Importar de ARCA</button>':''}</div>`;
 const ok=!!c.clave;
 return`<div class="syncb ${ok?'':'bad'}"><span class="sdot"></span><div style="flex:1;min-width:0">${ok?`<b>${esc(fuente)}</b> sincronizado con ARCA ${fsync(c.sync||CFG.lastSync)} · se actualiza todos los días a las ${esc(CFG.hora)}`:`<b>${esc(fuente)}</b>: no se pudo sincronizar — falta o venció la clave fiscal delegada. Se muestran los últimos datos guardados.`}</div><button class="btn sm" data-cact="sync1" data-id="${c.id}">⟳ Sincronizar ahora</button></div>`;
}
function syncBarAll(fuente){
 const al=CL.filter(c=>c.clave).length;
 return`<div class="syncb"><span class="sdot"></span><div style="flex:1;min-width:0"><b>${esc(fuente)}</b> de toda la cartera · última sincronización con ARCA ${fsync(CFG.lastSync)} · ${al} de ${CL.length} clientes al día${CL.length>al?` · <a data-cact="go" data-v="bandeja">${CL.length-al} con clave inválida</a>`:''}</div>${S.role==='admin'?'<button class="btn sm" data-cact="syncnow">⟳ Sincronizar ahora</button>':''}</div>`;
}
ACT.sync1=d=>{const c=cl(+d.id);if(!c.clave)return toast('Este cliente no tiene la clave fiscal delegada: cargala en su ficha para poder sincronizar');c.sync=Date.now();logA('Sincronización con ARCA (simulada) · '+c.n);toast('Datos de '+c.n+' sincronizados (simulado)');render()};
[['sct','Sistema de Cuentas Tributarias'],['dfe','Domicilio Fiscal Electrónico'],['ccma','Cuenta Corriente de Monotributistas y Autónomos'],['portaliva','Portal IVA · Libro IVA Digital'],['mono','Facturación para recategorización'],['ventas','Mis Comprobantes (emitidos)'],['compras','Mis Comprobantes (recibidos)'],['registral','Sistema Registral'],['hac','Liquidaciones de hacienda']].forEach(([k,f])=>{const o=CV[k];if(o)CV[k]=c=>syncBar(c,f)+o(c)});
{const _vb=V.bandeja;V.bandeja=()=>syncBarAll('Domicilio Fiscal Electrónico y alertas')+_vb()}

/* ---------- Utilidades de las vistas de cartera ---------- */
const cliLink=c=>`<a class="clk" data-cact="cgo2" data-id="${c.id}" data-v="resumen">${avatar(c,26)} <b>${esc(c.n)}</b></a><br><small class="mut">${c.cuit}</small>`;
const syncCell=c=>c.clave?`<small class="mut">${fsync(c.sync||CFG.lastSync)}</small>`:'<span class="badge b-bad">🔑 Clave</span>';
const pageHead=(t,p,btn)=>`<div class="ph"><div><h1>${t}</h1><p>${p}</p></div>${btn?`<div style="display:flex;gap:8px;flex-wrap:wrap">${btn}</div>`:''}</div>`;
const noCli=()=>`<div class="card" style="text-align:center;padding:30px"><p class="mut">Todavía no hay clientes en la cartera.</p><button class="btn gold pri" data-cact="go" data-v="todos">Ir a la cartera</button></div>`;
S.v3=S.v3||{mc:{d:ymAdd(TODAYISO.slice(0,7),-1),h:TODAYISO.slice(0,7),t:'',tipo:'',cid:'',l:'',q:''},li:{ym:ymAdd(TODAYISO.slice(0,7),-1)},rc:{f:''},sc:{f:''}};

/* ---------- 1 · Deudas y vencimientos (SCT de toda la cartera) ---------- */
V.sctc=()=>{
 if(!CL.length)return pageHead('Deudas y vencimientos','Sistema de Cuentas Tributarias de cada cliente.')+noCli();
 const R=CL.map(c=>({c,s:sctCalc(c)})),F=S.v3.sc.f;
 let L=R.filter(o=>!F||(F==='deuda'&&o.s.vencida>0)||(F==='ddjj'&&o.s.ddjj.length)||(F==='clave'&&!o.c.clave));
 L.sort((a,b)=>b.s.vencida-a.s.vencida||(a.s.venc[0]?a.s.venc[0].venc:'9')<(b.s.venc[0]?b.s.venc[0].venc:'9')?-1:1);
 const tv=sum(R.map(o=>o.s.vencida)),ti=sum(R.map(o=>o.s.res)),tn=sum(R.map(o=>o.s.cnv)),dj=sum(R.map(o=>o.s.ddjj.length)),pv=R.map(o=>o.s.venc[0]).filter(Boolean).sort((a,b)=>a.venc<b.venc?-1:1)[0];
 const chip=(k,l)=>`<button class="${F===k?'on':''}" data-cact="v3f" data-g="sc" data-k="${k}">${l}</button>`;
 return pageHead('Deudas y vencimientos','Sistema de Cuentas Tributarias de cada cliente, a la vista: deudas con sus intereses, vencimientos que vienen y declaraciones juradas pendientes.',`<button class="btn" data-cact="x3sct">⬇ Excel</button>`)+syncBarAll('Sistema de Cuentas Tributarias')+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Deuda vencida de la cartera',ars(tv),R.filter(o=>o.s.vencida>0).length+' clientes',tv>0?'dn':'up')}${kpi('Intereses resarcitorios',ars(ti),'incluidos en la deuda vencida')}${kpi('Deuda no vencida',ars(tn),'DDJJ presentadas sin pagar')}${kpi('DDJJ pendientes',dj,pv?'próximo vencimiento '+fd(pv.venc):'',dj?'dn':'up')}</div>
 <div class="card" style="margin-bottom:10px"><div class="chips">${chip('','Todos')}${chip('deuda','Con deuda vencida')}${chip('ddjj','Con DDJJ pendientes')}${chip('clave','Sin sincronizar')}</div></div>
 <div class="card"><div class="tw"><table><thead><tr><th>Cliente</th><th class="r">Deuda vencida</th><th class="r">No vencido</th><th>DDJJ pendientes</th><th>Próximo vencimiento</th><th>Sincronizado</th></tr></thead><tbody>${L.map(o=>{const s=o.s,v=s.venc[0];return`<tr class="click" data-cact="cgo2" data-id="${o.c.id}" data-v="sct"><td>${cliCell(o.c)}</td><td class="r">${s.vencida?`<b class="dn">${ars(s.vencida)}</b><br><small class="mut">${ars(s.cv)} + ${ars(s.res)} int.</small>`:'<span class="up">Sin deuda</span>'}</td><td class="r">${s.cnv?ars(s.cnv):'—'}</td><td style="white-space:normal;min-width:150px">${s.ddjj.length?s.ddjj.slice(0,2).map(d=>badge(esc(d.imp.split(' - ')[1]||d.imp)+' '+d.per.slice(4,6)+'/'+d.per.slice(0,4),'warn'))+(s.ddjj.length>2?' <small class="mut">+'+(s.ddjj.length-2)+'</small>':'')+'':'<span class="mut">—</span>'}</td><td style="white-space:normal">${v?`<small>${esc(v.imp.split(' - ')[1]||v.imp)}</small><br><b>${fd(v.venc)}</b>`:'—'}</td><td>${syncCell(o.c)}</td></tr>`}).join('')||'<tr><td colspan="6" class="mut">No hay clientes con este filtro.</td></tr>'}</tbody></table></div></div>`;
};
ACT.v3f=d=>{S.v3[d.g].f=S.v3[d.g].f===d.k?'':d.k;render()};
ACT.x3sct=()=>xlsxDownload('deudas-y-vencimientos.xlsx',[{name:'Deudas',rows:[['Cliente','CUIT','Impuesto','Período','Vencimiento','Capital','Intereses','Vencida'],...CL.flatMap(c=>sctCalc(c).deudas.map(d=>[c.n,c.cuit,d.imp,d.per,d.venc,d.cap,d.res,d.vencida?'Sí':'No']))]},{name:'Vencimientos',rows:[['Cliente','CUIT','Impuesto','Período','Vencimiento','Detalle'],...CL.flatMap(c=>sctCalc(c).venc.map(v=>[c.n,c.cuit,v.imp,v.per,v.venc,v.det]))]},{name:'DDJJ pendientes',rows:[['Cliente','CUIT','Impuesto','Período','Vencimiento'],...CL.flatMap(c=>sctCalc(c).ddjj.map(v=>[c.n,c.cuit,v.imp,v.per,v.venc]))]}]);

/* ---------- 3 · Mis Comprobantes de toda la cartera ---------- */
function mcRows(){
 const F=S.v3.mc,ms=ymRange(F.d,F.h),q=(F.q||'').toLowerCase(),out=[];
 CL.filter(c=>(!F.tipo||tipoOf(c).k===F.tipo)&&(!F.cid||c.id===+F.cid)).forEach(c=>ms.forEach(ym=>{const o=comprobantes(c.id,ym);
  [['v','Emitido'],['c','Recibido']].forEach(([k,l])=>{if(F.t&&F.t!==k)return;o[k].forEach(x=>{if(F.l&&tcLetra(x.tc)!==F.l)return;if(q&&!((x.cp||'')+' '+(x.cuitCp||'')+' '+cbNum(x)).toLowerCase().includes(q))return;out.push({c,x,k,l,ym})})})}));
 return out.sort((a,b)=>(a.x.fe||a.ym)<(b.x.fe||b.ym)?1:-1);
}
V.miscomp=()=>{
 if(!CL.length)return pageHead('Mis Comprobantes','Comprobantes emitidos y recibidos de toda la cartera.')+noCli();
 const F=S.v3.mc,R=mcRows(),em=R.filter(o=>o.k==='v'),re=R.filter(o=>o.k==='c'),sel=(k,opts)=>`<select data-cchg="mcf" data-k="${k}">${opts.map(([v,l])=>`<option value="${v}" ${String(F[k])===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 return pageHead('Mis Comprobantes','La facturación de toda tu cartera sin entrar a ARCA: comprobantes emitidos y recibidos de cada cliente, listos para mirar, filtrar y exportar.',`<button class="btn gold pri" data-cact="x3mc">⬇ Exportar a Excel</button>`)+syncBarAll('Mis Comprobantes')+
 `<div class="card" style="margin-bottom:12px"><div class="fr"><div><label>Desde</label><input type="month" data-cchg="mcf" data-k="d" value="${F.d}"></div><div><label>Hasta</label><input type="month" data-cchg="mcf" data-k="h" value="${F.h}"></div><div><label>Emitidos / recibidos</label>${sel('t',[['','Todos'],['v','Emitidos (ventas)'],['c','Recibidos (compras)']])}</div><div><label>Condición del cliente</label>${sel('tipo',[['','Todas'],...Object.values(TIPOS).map(t=>[t.k,t.pl])])}</div></div>
 <div class="fr" style="margin-top:8px"><div><label>Cliente</label>${sel('cid',[['','Toda la cartera'],...CL.map(c=>[c.id,c.n])])}</div><div><label>Letra</label>${sel('l',[['','Todas'],['A','A'],['B','B'],['C','C'],['M','M']])}</div><div style="grid-column:span 2"><label>Buscar contraparte, CUIT o número</label><input data-cchg="mcf" data-k="q" value="${esc(F.q)}" placeholder="Ej.: Distribuidora, 30-7…, 00003-"></div></div></div>
 <div class="grid g4" style="margin-bottom:12px">${kpi('Comprobantes',num(R.length),ymLbl(F.d)+' a '+ymLbl(F.h))}${kpi('Total emitido',ars(sum(em.map(o=>cbTot(o.x)))),em.length+' comprobantes')}${kpi('Total recibido',ars(sum(re.map(o=>cbTot(o.x)))),re.length+' comprobantes')}${kpi('IVA débito − crédito',ars(sum(em.map(o=>cbIva(o.x)))-sum(re.map(o=>cbIva(o.x)))),'sobre los comprobantes filtrados')}</div>
 <div class="card"><div class="tw"><table class="cbt"><thead><tr><th>Cliente</th><th>Fecha</th><th></th><th>Comprobante</th><th>Contraparte</th><th class="r">Neto</th><th class="r">IVA</th><th class="r">Total</th><th>Origen</th></tr></thead><tbody>${R.slice(0,300).map(o=>`<tr class="click" data-cact="cbshow" data-cid="${o.c.id}" data-id="${o.x.id}"><td>${avatar(o.c,22)} <small><b>${esc(o.c.n)}</b></small></td><td>${fd(o.x.fe||o.ym+'-01')}</td><td>${badge(o.l,o.k==='v'?'ok':'info')}</td><td>${tcBadge(o.x)} <span class="mono">${cbNum(o.x)}</span></td><td><small>${esc(o.x.cp||'')}</small><br><small class="mut">${esc(o.x.cuitCp||'')}</small></td><td class="r">${ars2(o.x.neto)}</td><td class="r">${ars2(cbIva(o.x))}</td><td class="r"><b>${ars2(cbTot(o.x))}</b></td><td>${srcBadge(o.x.src)}</td></tr>`).join('')||'<tr><td colspan="9" class="mut">No hay comprobantes con estos filtros.</td></tr>'}</tbody></table></div>${R.length>300?`<p class="disc">Se muestran los primeros 300 de ${num(R.length)}. La exportación a Excel incluye todos.</p>`:''}</div>`;
};
CHG.mcf=(v,t)=>{S.v3.mc[t.dataset.k]=v;render()};
ACT.x3mc=()=>{const R=mcRows(),row=o=>{const i=tcInfo(o.x.tc);return[o.c.n,o.c.cuit,o.x.fe||o.ym+'-01',o.x.tc+' - '+i[1],o.x.pv,o.x.nro,o.x.cp||'',o.x.cuitCp||'',r2(o.x.neto),+o.x.al||0,r2(cbIva(o.x)),r2(cbTot(o.x)),o.x.cae||'',o.x.src||'']},h=['Cliente','CUIT cliente','Fecha','Tipo','Punto de venta','Número','Contraparte','CUIT contraparte','Neto','Alícuota','IVA','Total','CAE','Origen'];
 xlsxDownload('mis-comprobantes-cartera.xlsx',[{name:'Emitidos',rows:[h,...R.filter(o=>o.k==='v').map(row)]},{name:'Recibidos',rows:[h,...R.filter(o=>o.k==='c').map(row)]}]);logA('Exportación de Mis Comprobantes de la cartera');toast('Excel generado ✔')};

/* ---------- 4 · Libro IVA Digital de la cartera ---------- */
function libroRows(c,n){
 const cur=TODAYISO.slice(0,7);
 return lastMonths(n,ymAdd(cur,-1)).reverse().map(ym=>{const K=ivaOne(c.id,ym,0,0),dj=ddjjGet(c.id,'IVA',ym),pres=djPresentada(c.id,'IVA',ym),v=djVen(c.id,'IVA',ym);
  return{ym,K,pres,fecha:dj?iso(new Date(dj.ts)):(pres&&v?iso(addD(pd(v.fecha),-1-(hash(c.id+ym)%3))):null),venc:v?v.fecha:null}});
}
const ivaCli=()=>CL.filter(c=>c.tipo==='Responsable Inscripto'||c.tipo==='Sociedad');
V.libroiva=()=>{
 const L=ivaCli(),ym=S.v3.li.ym,ms=lastMonths(6,ymAdd(TODAYISO.slice(0,7),-1));
 if(!L.length)return pageHead('Libro IVA Digital','Presentaciones del Libro IVA Digital de los responsables inscriptos.')+noCli();
 const R=L.map(c=>{const rows=libroRows(c,6);return{c,rows,r:rows.find(x=>x.ym===ym)||libroRows(c,12).find(x=>x.ym===ym)}});
 const pres=R.filter(o=>o.r&&o.r.pres).length;
 return pageHead('Libro IVA Digital','Cada presentación del Libro IVA Digital de tus clientes leída del Portal IVA: qué período se presentó, cuándo y con qué totales de débito y crédito fiscal.',`<button class="btn" data-cact="x3li">⬇ Excel</button>`)+syncBarAll('Portal IVA')+
 `<div class="card" style="margin-bottom:12px"><div class="fr"><div><label>Período</label><input type="month" max="${ymAdd(TODAYISO.slice(0,7),-1)}" value="${ym}" data-cchg="lim"></div></div></div>
 <div class="grid g4" style="margin-bottom:12px">${kpi('Presentados '+ymLbl(ym),pres+' de '+R.length,'',pres===R.length?'up':'dn')}${kpi('Débito fiscal declarado',ars(sum(R.filter(o=>o.r&&o.r.pres).map(o=>o.r.K.deb))),'clientes presentados')}${kpi('Crédito fiscal declarado',ars(sum(R.filter(o=>o.r&&o.r.pres).map(o=>o.r.K.cre))),'clientes presentados')}${kpi('Pendientes',R.length-pres,'para presentar',R.length-pres?'dn':'up')}</div>
 <div class="card" style="margin-bottom:12px"><h3>${ymLbl(ym)}</h3><div class="tw"><table><thead><tr><th>Cliente</th><th>Estado</th><th>Presentado el</th><th>Formulario</th><th class="r">Débito fiscal</th><th class="r">Crédito fiscal</th><th class="r">Saldo técnico</th><th>Sincronizado</th></tr></thead><tbody>${R.map(o=>{const r=o.r;return`<tr class="click" data-cact="cgo2" data-id="${o.c.id}" data-v="portaliva"><td>${cliCell(o.c)}</td><td>${r&&r.pres?badge('Presentado','ok'):badge(r&&r.venc&&r.venc<TODAYISO?'Vencido sin presentar':'Pendiente',r&&r.venc&&r.venc<TODAYISO?'bad':'warn')}</td><td>${r&&r.fecha?fd(r.fecha):'—'}</td><td>F.2083</td><td class="r">${r?ars(r.K.deb):'—'}</td><td class="r">${r?ars(r.K.cre):'—'}</td><td class="r"><b class="${r&&r.K.salP>0?'dn':'up'}">${r?ars(r.K.salP):'—'}</b></td><td>${syncCell(o.c)}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="card"><h3>Últimos 6 períodos</h3><div class="tw"><table><thead><tr><th>Cliente</th>${ms.map(m=>`<th style="text-align:center">${ymLbl2(m)}</th>`).join('')}</tr></thead><tbody>${R.map(o=>`<tr><td><b>${esc(o.c.n)}</b></td>${ms.map(m=>{const r=o.rows.find(x=>x.ym===m);return`<td style="text-align:center" title="${r&&r.fecha?'Presentado el '+fd(r.fecha):'Sin presentar'}">${r&&r.pres?'<span class="up">✔</span>':'<span class="dn">✕</span>'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>`;
};
CHG.lim=v=>{if(v){S.v3.li.ym=v;render()}};
ACT.x3li=()=>xlsxDownload('libro-iva-digital-cartera.xlsx',[{name:'Presentaciones',rows:[['Cliente','CUIT','Período','Presentado','Fecha de presentación','Débito fiscal','Crédito fiscal','Saldo técnico'],...ivaCli().flatMap(c=>libroRows(c,12).map(r=>[c.n,c.cuit,r.ym,r.pres?'Sí':'No',r.fecha||'',r.K.deb,r.K.cre,r.K.salP]))]}]);

/* ---------- 5 · CCMA de la cartera ---------- */
V.ccmac=()=>{
 const R=CL.filter(c=>c.tipo!=='Sociedad').map(c=>({c,k:ccmaCalc(c)})).filter(o=>o.k).sort((a,b)=>b.k.neto-a.k.neto);
 if(!R.length)return pageHead('CCMA','Cuenta Corriente de Monotributistas y Autónomos.')+noCli();
 return pageHead('CCMA · Monotributo y autónomos','La Cuenta Corriente de Monotributistas y Autónomos de cada cliente, sin entrar al portal: el saldo deudor o a favor de cada CUIT.',`<button class="btn" data-cact="x3cc">⬇ Excel</button>`)+syncBarAll('CCMA')+
 `<div class="grid g4" style="margin-bottom:12px">${kpi('Saldo deudor total',ars(sum(R.map(o=>o.k.deudor))),R.filter(o=>o.k.deudor>0).length+' clientes',sum(R.map(o=>o.k.deudor))>0?'dn':'up')}${kpi('Saldo a favor total',ars(sum(R.map(o=>o.k.favor))),R.filter(o=>o.k.favor>0).length+' clientes')}${kpi('Monotributistas',R.filter(o=>o.k.mono).length)}${kpi('Autónomos',R.filter(o=>!o.k.mono).length)}</div>
 <div class="card"><div class="tw"><table><thead><tr><th>Cliente</th><th>Régimen</th><th class="r">Cuota mensual</th><th class="r">Saldo deudor</th><th class="r">Saldo a favor</th><th>Cuotas impagas</th><th>Sincronizado</th></tr></thead><tbody>${R.map(o=>{const imp=o.k.rows.filter(r=>r.sal>0&&r.vencido);return`<tr class="click" data-cact="cgo2" data-id="${o.c.id}" data-v="ccma"><td>${cliCell(o.c)}</td><td>${o.k.mono?badge('Monotributo · Cat. '+esc(o.c.cat),'info'):badge('Autónomos','gold')}</td><td class="r">${ars(o.k.cuota)}</td><td class="r">${o.k.deudor?`<b class="dn">${ars(o.k.deudor)}</b>`:'—'}</td><td class="r">${o.k.favor?`<b class="up">${ars(o.k.favor)}</b>`:'—'}</td><td style="white-space:normal">${o.k.sinDato?'<span class="mut">Sin dato (sincronizar)</span>':imp.length?imp.map(r=>badge(ymLbl2(r.ym),'bad')).join(' '):'<span class="up">Al día</span>'}</td><td>${syncCell(o.c)}</td></tr>`}).join('')}</tbody></table></div></div>`;
};
ACT.x3cc=()=>xlsxDownload('ccma-cartera.xlsx',[{name:'CCMA',rows:[['Cliente','CUIT','Régimen','Período','Vencimiento','Cuota','Pagado','Saldo'],...CL.flatMap(c=>{const k=ccmaCalc(c);return k?k.rows.map(r=>[c.n,c.cuit,k.mono?'Monotributo':'Autónomos',r.ym,r.venc,r.cuota,r.pag==null?'':r.pag,r.sal==null?'':r.sal]):[]})]}]);

/* ---------- 6 · Recategorización ---------- */
function nextRecat(){const y=TODAY.getFullYear(),c=[new Date(y,0,20),new Date(y,6,20),new Date(y+1,0,20)].find(d=>d>=TODAY);return c}
function recatRows(){
 return CL.filter(c=>c.tipo==='Monotributo').map(c=>{const m=monoCalc(c),last3=m.rows.slice(-3),avg=sum(last3.map(r=>r.v))/3,nr=nextRecat(),mesesH=Math.max(0,(nr.getFullYear()-TODAY.getFullYear())*12+nr.getMonth()-TODAY.getMonth());
  const proy=r2(sum(m.rows.slice(mesesH).map(r=>r.v))+avg*mesesH+(+c.fac0||0)),ps=MONO.find(x=>proy<=x[1]),idx=MONO.findIndex(x=>x[0]===c.cat),si=MONO.findIndex(x=>x[0]===m.sug);
  const est=m.excl?['Exclusión','bad']:si>idx?['Debe subir a '+m.sug,'bad']:m.pct>=85?['Muy cerca del tope','bad']:m.pct>=75?['Cerca del tope','warn']:si>=0&&si<idx?['Puede bajar a '+m.sug,'info']:['En su categoría','ok'];
  return{c,m,avg,proy,ps:ps?ps[0]:'Excluido',est,margen:r2(m.tope-m.fac)}}).sort((a,b)=>b.m.pct-a.m.pct);
}
V.recat=()=>{
 const R0=recatRows(),F=S.v3.rc.f,R=R0.filter(o=>!F||(F==='cerca'&&o.m.pct>=75)||(F==='sube'&&/subir|Exclus/.test(o.est[0]))||(F==='baja'&&/bajar/.test(o.est[0])));
 if(!R0.length)return pageHead('Recategorización','Monotributistas de la cartera.')+noCli();
 const nr=nextRecat(),chip=(k,l)=>`<button class="${F===k?'on':''}" data-cact="v3f" data-g="rc" data-k="${k}">${l}</button>`;
 return pageHead('Recategorización','La facturación sincronizada de cada monotributista cruzada con su categoría: quién se está acercando al tope antes de que sea un problema.',`<button class="btn" data-cact="x3rc">⬇ Excel</button>`)+syncBarAll('Facturación de Mis Comprobantes')+
 `<div class="grid g4" style="margin-bottom:12px">${kpi('Próxima recategorización',fd(iso(nr)),'semestral: enero y julio')}${kpi('Cerca del tope (≥75%)',R0.filter(o=>o.m.pct>=75).length,'de '+R0.length+' monotributistas',R0.some(o=>o.m.pct>=75)?'dn':'up')}${kpi('Deben subir de categoría',R0.filter(o=>/subir|Exclus/.test(o.est[0])).length,'',R0.some(o=>/subir|Exclus/.test(o.est[0]))?'dn':'up')}${kpi('Pueden bajar',R0.filter(o=>/bajar/.test(o.est[0])).length,'ahorro en la cuota')}</div>
 <div class="card" style="margin-bottom:10px"><div class="chips">${chip('','Todos')}${chip('cerca','Cerca del tope')}${chip('sube','Deben subir')}${chip('baja','Pueden bajar')}</div></div>
 <div class="card"><div class="tw"><table><thead><tr><th>Cliente</th><th>Cat.</th><th style="min-width:200px">Facturación 12 meses / tope</th><th class="r">Margen al tope</th><th>Proyección</th><th>Situación</th></tr></thead><tbody>${R.map(o=>`<tr class="click" data-cact="cgo2" data-id="${o.c.id}" data-v="mono"><td>${cliCell(o.c)}</td><td><b style="font-size:16px">${esc(o.c.cat)}</b></td><td><div class="bar"><i style="width:${Math.min(100,o.m.pct)}%;${o.m.pct>=85?'background:var(--bad)':o.m.pct>=75?'background:var(--warn)':''}"></i></div><small class="${o.m.pct>=75?'dn':'mut'}">${num(o.m.pct,0)}% · ${ars(o.m.fac)} de ${ars(o.m.tope)}</small></td><td class="r">${o.margen>0?ars(o.margen):'<b class="dn">Superado</b>'}</td><td><b>Cat. ${esc(o.ps)}</b><br><small class="mut">${ars(o.proy)} · prom. ${ars(o.avg)}/mes</small></td><td>${badge(o.est[0],o.est[1])}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">No hay monotributistas con este filtro.</td></tr>'}</tbody></table></div><p class="disc">Escala de categorías de ejemplo (Configuración → Sincronización y parámetros). La proyección suma lo facturado en los meses que siguen dentro del período más el promedio de los últimos 3 meses.</p></div>`;
};
ACT.x3rc=()=>xlsxDownload('recategorizacion.xlsx',[{name:'Recategorización',rows:[['Cliente','CUIT','Categoría','Facturación 12 meses','Tope','% del tope','Categoría que corresponde','Proyección','Categoría proyectada','Situación'],...recatRows().map(o=>[o.c.n,o.c.cuit,o.c.cat,o.m.fac,o.m.tope,r2(o.m.pct),o.m.sug,o.proy,o.ps,o.est[0]])]}]);

/* =====================================================================
   9 · API REST + MCP
   ===================================================================== */
let _dbC=null,_dbT=0;
function apiDb(fresh){
 if(!fresh&&_dbC&&Date.now()-_dbT<1500)return _dbC;
 const syncIso=c=>c.clave&&(c.sync||CFG.lastSync)?new Date(c.sync||CFG.lastSync).toISOString():null;
 const db={version:1,generado:new Date().toISOString(),estudio:{nombre:S.brand.n},sync:{frecuencia:'diaria a las '+CFG.hora,ultima:CFG.lastSync?new Date(CFG.lastSync).toISOString():null,origen:'ARCA (simulado en la demo)'},clientes:[],sct:{},ccma:{},mono:{},comprobantes:{},libro_iva:{},dfe:{},vencimientos:[],claves:APIK.keys.filter(k=>!k.rev&&k.h).map(k=>k.h)};
 const ms=lastMonths(12,TODAYISO.slice(0,7));
 CL.forEach(c=>{const cu=c.cuit;
  db.clientes.push({id:c.id,cuit:cu,nombre:c.n,tipo:tipoOf(c).k,condicion:tipoOf(c).l,categoria:c.tipo==='Monotributo'?c.cat:null,actividad:c.act||'',domicilio:[c.dom,c.loc,c.prov].filter(Boolean).join(', '),alta:c.alta||null,impuestos:impuestosDe(c).map(i=>({codigo:i.cod,impuesto:i.n,detalle:i.obs,estado:i.est})),responsable:(STAFF[c.resp]||{}).n||null,credenciales_ok:!!c.clave,sincronizado:syncIso(c)});
  const s=sctCalc(c);
  db.sct[cu]={deuda_vencida:s.vencida,capital_vencido:s.cv,intereses:s.res,capital_no_vencido:s.cnv,deudas:s.deudas.map(d=>({impuesto:d.imp,concepto:d.conc,periodo:d.per,vencimiento:d.venc,capital:d.cap,intereses:d.res,vencida:d.vencida})),vencimientos:s.venc.map(v=>({impuesto:v.imp,periodo:v.per,vencimiento:v.venc,detalle:v.det})),ddjj_pendientes:s.ddjj.map(v=>({impuesto:v.imp,periodo:v.per,vencimiento:v.venc}))};
  const k=ccmaCalc(c);if(k)db.ccma[cu]={regimen:k.mono?'Monotributo':'Autónomos',cuota_mensual:k.cuota,saldo_deudor:k.deudor,saldo_a_favor:k.favor,saldo_neto:k.neto,sin_dato:k.sinDato,movimientos:k.rows.map(r=>({periodo:r.ym,vencimiento:r.venc,cuota:r.cuota,pagado:r.pag,saldo:r.sal}))};
  if(c.tipo==='Monotributo'){const m=monoCalc(c);db.mono[cu]={categoria:c.cat,facturacion_12m:m.fac,tope:m.tope,porcentaje:Math.round(m.pct*10)/10,categoria_que_corresponde:m.sug,exclusion:m.excl,meses:m.rows.map(r=>({periodo:r.ym,facturado:r.v}))}}
  const em=[],re=[];ms.forEach(ym=>{const o=comprobantes(c.id,ym),f=x=>{const i=tcInfo(x.tc);return{id:x.id,fecha:x.fe||ym+'-01',codigo:x.tc,comprobante:i[1],letra:i[3],punto_venta:x.pv,numero:x.nro,contraparte:x.cp||'',cuit_contraparte:x.cuitCp||'',neto:r2(x.neto),alicuota:+x.al||0,iva:r2(cbIva(x)),total:r2(cbTot(x)),cae:x.cae||null,origen:x.src||'Sistema'}};o.v.forEach(x=>em.push(f(x)));o.c.forEach(x=>re.push(f(x)))});
  db.comprobantes[cu]={emitidos:em,recibidos:re};
  if(c.tipo==='Responsable Inscripto'||c.tipo==='Sociedad')db.libro_iva[cu]=libroRows(c,12).map(r=>({periodo:r.ym,presentado:r.pres,fecha_presentacion:r.fecha,formulario:'F.2083',ventas_neto:r.K.vNet,debito_fiscal:r.K.deb,compras_neto:r.K.cNet,credito_fiscal:r.K.cre,saldo_tecnico:r.K.salP}));
  db.dfe[cu]=DFE.filter(x=>x.cid===c.id).map(x=>({id:x.id,fecha:x.f,tema:x.tema,asunto:x.t,leida:!!x.leida,plazo:x.plazo||null})).sort((a,b)=>a.fecha<b.fecha?1:-1);
 });
 const d1=iso(addD(TODAY,-30)),d2=iso(addD(TODAY,120));
 VEN.filter(v=>v.fecha>=d1&&v.fecha<=d2&&v.estado!=='No corresponde'&&CL.some(c=>c.id===v.cid)).forEach(v=>{const c=cl(v.cid);db.vencimientos.push({cuit:c.cuit,cliente:c.n,obligacion:v.tipo,fecha:v.fecha,estado:venEst(v)})});
 _dbC=db;_dbT=Date.now();return db;
}
/* claves de API (en este navegador) */
const APIK={keys:[],hooks:[],tab:'inicio',ep:0,cuit:'',qs:'',out:null,tool:'deuda_y_vencimientos',targs:'',tout:null,newKey:null};
try{const t=localStorage.getItem('svb_api_v1');if(t){const o=JSON.parse(t);APIK.keys=o.keys||[];APIK.hooks=o.hooks||[]}}catch(e){}
function apiSave(){try{localStorage.setItem('svb_api_v1',JSON.stringify({keys:APIK.keys,hooks:APIK.hooks}))}catch(e){}}
async function sha256(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return null}}
const rhex=n=>{const a=new Uint8Array(n);(crypto.getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*256|0));return[...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
const USOS=[['🧮','Software fiscal y liquidación de impuestos','Liquidás sobre comprobantes y deuda que ya están sincronizados, en vez de esperar a que el contador los baje del portal.'],
 ['🔁','Auditoría y conciliación','Cruzás lo que tu usuario declaró contra lo que figura en ARCA, con la fecha de sincronización a la vista para saber contra qué estás comparando.'],
 ['🏢','ERP y gestión comercial','Sumás el módulo impositivo sin construir la integración con ARCA desde cero ni sostenerla después.'],
 ['✨','Agentes de IA','El agente que ya corre en tu producto consulta los datos por MCP, con permiso del estudio y sin que le pases una clave fiscal.'],
 ['⚡','Automatización que hoy corre RPA','Cambiás el robot que navega el portal por un endpoint con contrato, versión y límites publicados.']];
const WHEV=[['dfe.nueva','Nueva notificación en el Domicilio Fiscal Electrónico'],['sct.deuda','Aparece deuda vencida en el Sistema de Cuentas Tributarias'],['mono.tope','Un monotributista supera el 85% del tope'],['comprobantes.nuevos','Llegan comprobantes nuevos de Mis Comprobantes'],['libroiva.presentado','Se registra una presentación del Libro IVA Digital'],['sync.error','Falla la sincronización de un cliente (clave inválida)']];
const _apiOld=V.api;
const apiBase=()=>'https://api.'+(apiNorm(S.brand.n).replace(/ /g,'')||'estudio')+'.sistemavb.com.ar';
function epPath(i){const e=API_EPS[i];return e[1].replace('{cuit}',(APIK.cuit||(CL[0]||{}).cuit||'20-00000000-0').replace(/\D/g,''))}
V.api=()=>{
 const t=APIK.tab,tabs=`<div class="tabs">${[['inicio','Resumen'],['claves','Claves de acceso'],['ref','Endpoints y consola'],['mcp','Servidor MCP'],['srv','Instalar el servidor'],['hooks','Webhooks'],['carga','Carga de comprobantes (anterior)']].map(([k,l])=>`<button class="${t===k?'on':''}" data-cact="apitab" data-t="${k}">${l}</button>`).join('')}</div>`;
 const db=apiDb(),act=APIK.keys.filter(k=>!k.rev);let b='';
 if(t==='inicio')b=`<div class="grid g2"><div class="card"><h3>La API de ARCA que tu software necesita</h3><p>Los datos que el estudio sincroniza todos los días desde ARCA —comprobantes, deudas, saldos, vencimientos, Libro IVA Digital y notificaciones del Domicilio Fiscal Electrónico— disponibles para otros sistemas por <b>API REST</b> y para asistentes de IA por <b>MCP</b>.</p>
  <div class="stat"><span>Versión</span><b>v${API_VER}</b></div><div class="stat"><span>Acceso</span><b>Solo lectura · clave por sistema</b></div><div class="stat"><span>Clientes expuestos</span><b>${db.clientes.length}</b></div><div class="stat"><span>Última sincronización</span><b>${fsync(CFG.lastSync)}</b></div><div class="stat"><span>Claves activas</span><b>${act.length}</b></div><div class="stat"><span>Endpoints</span><b>${API_EPS.length} REST · ${MCP_TOOLS.length} herramientas MCP</b></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn gold pri" data-cact="apitab" data-t="claves">🔑 Crear una clave</button><button class="btn" data-cact="apitab" data-t="ref">▶ Probar la API</button><button class="btn" data-cact="apidl">⬇ Datos para el servidor</button></div>
  <p class="disc">Nada se escribe ni se presenta ante ARCA por esta vía: la API y el MCP solo leen. La conexión con ARCA es simulada en la demo.</p></div>
  <div class="card"><h3>Para qué productos</h3><p class="mut" style="margin-top:-4px">Si tu producto trabaja con la información fiscal de un contribuyente argentino, la parte de ARCA la podés dejar de mantener.</p><div class="list">${USOS.map(u=>`<div style="align-items:flex-start"><span style="font-size:20px">${u[0]}</span><div class="g"><b>${u[1]}</b><span class="mut" style="white-space:normal">${u[2]}</span></div></div>`).join('')}</div></div></div>`;
 if(t==='claves')b=`${APIK.newKey?`<div class="modebar" style="border-style:solid"><span>🔑</span><div style="flex:1;min-width:0"><b>Copiá la clave ahora: no se vuelve a mostrar completa.</b><div class="pre" style="margin:6px 0 0;user-select:all">${esc(APIK.newKey)}</div></div><button class="btn sm" data-cact="apicopy">Copiar</button><button class="btn sm" data-cact="apinkok">Listo</button></div>`:''}
  <div class="grid g2"><div class="card"><h3>Nueva clave</h3><form data-cform="apinew"><label>Nombre (qué sistema la usa)</label><input name="n" required placeholder="Ej.: ERP del cliente, Agente de IA, Power BI"><label style="margin-top:8px">Alcance</label><select name="sc"><option value="all">Toda la cartera</option>${CL.map(c=>`<option value="${c.id}">Solo ${esc(c.n)}</option>`).join('')}</select><p class="disc">Todas las claves son de solo lectura.</p><button class="btn gold pri">Crear clave</button></form></div>
  <div class="card"><h3>Claves del estudio</h3><div class="tw"><table><thead><tr><th>Nombre</th><th>Clave</th><th>Alcance</th><th>Creada</th><th>Último uso</th><th></th></tr></thead><tbody>${APIK.keys.map(k=>`<tr><td><b>${esc(k.n)}</b></td><td class="mono">${esc(k.pre)}••••</td><td><small>${k.sc==='all'?'Toda la cartera':esc(cl(+k.sc).n||'Cliente')}</small></td><td><small>${fd(k.f)}</small></td><td><small>${k.u?new Date(k.u).toLocaleString('es-AR'):'—'}</small></td><td>${k.rev?badge('Revocada','bad'):`<button class="btn sm bad" data-cact="apirev" data-id="${k.id}">Revocar</button>`}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">Todavía no hay claves.</td></tr>'}</tbody></table></div></div></div>`;
 if(t==='ref'){const e=API_EPS[APIK.ep]||API_EPS[0],needC=e[1].includes('{cuit}'),p=epPath(APIK.ep),full=p+(APIK.qs?'?'+APIK.qs.replace(/^\?/,''):''),ex=act[0];
  b=`<div class="grid g2"><div class="card"><h3>Consola</h3><label>Endpoint</label><select data-cchg="apiep2">${API_EPS.map((x,i)=>`<option value="${i}" ${i===APIK.ep?'selected':''}>${x[0]} ${x[1]}</option>`).join('')}</select>
   ${needC?`<label style="margin-top:8px">Cliente</label><select data-cchg="apicuit">${CL.map(c=>`<option value="${c.cuit}" ${c.cuit===(APIK.cuit||(CL[0]||{}).cuit)?'selected':''}>${esc(c.n)} · ${c.cuit}</option>`).join('')}</select>`:''}
   <label style="margin-top:8px">Parámetros (opcional)</label><input data-cchg="apiqs" value="${esc(APIK.qs)}" placeholder="${esc(e[3]?e[3].split(',')[0].split(' (')[0]+'=…':'sin parámetros')}"><p class="disc">${esc(e[2])}${e[3]?' · Parámetros: '+esc(e[3]):''}</p>
   <button class="btn gold pri" data-cact="apirun2">▶ Ejecutar</button>
   <div class="pre" style="margin-top:10px">curl -H "Authorization: Bearer ${ex?esc(ex.pre)+'…':'TU_CLAVE'}" \\\n  "${apiBase()}${esc(full)}"</div></div>
   <div class="card"><h3>Respuesta ${APIK.out?`<span class="badge b-${APIK.out.status===200?'ok':'bad'}">${APIK.out.status}</span> <small class="mut">${APIK.out.ms} ms · ${num(APIK.out.size/1024,1)} KB</small>`:''}</h3><pre class="pre" style="max-height:470px;overflow:auto;white-space:pre">${APIK.out?esc(APIK.out.txt):'Elegí un endpoint y tocá Ejecutar. La consola responde con los datos reales de esta cartera.'}</pre></div></div>
   <div class="card" style="margin-top:14px"><h3>Referencia</h3><div class="tw"><table><thead><tr><th>Método</th><th>Ruta</th><th>Devuelve</th><th>Parámetros</th></tr></thead><tbody>${API_EPS.map((x,i)=>`<tr class="click" data-cact="apisel" data-i="${i}"><td>${badge(x[0],'ok')}</td><td class="mono">${x[1]}</td><td style="white-space:normal">${esc(x[2])}</td><td style="white-space:normal"><small>${esc(x[3]||'—')}</small></td></tr>`).join('')}</tbody></table></div><p class="disc">Autenticación con <span class="mono">Authorization: Bearer &lt;clave&gt;</span>. Todas las respuestas son JSON en UTF-8, con montos en pesos y fechas AAAA-MM-DD. Cualquier método distinto de GET devuelve 405: la API es de solo lectura. Especificación OpenAPI en <span class="mono">/v1/openapi.json</span>.</p></div>`}
 if(t==='mcp'){const tool=MCP_TOOLS.find(x=>x.name===APIK.tool)||MCP_TOOLS[0];
  b=`<div class="grid g2"><div class="card"><h3>Servidor MCP del estudio</h3><p>Conectá Claude u otro asistente compatible con MCP y preguntale por tus clientes en castellano. El asistente consulta la misma información que ves en el sistema y <b>no puede modificar nada ni operar ante ARCA</b>.</p>
   <div class="list">${MCP_TOOLS.map(x=>`<div><span class="mono" style="min-width:170px">${x.name}</span><div class="g"><span class="mut" style="white-space:normal">${esc(x.description)}</span></div></div>`).join('')}</div></div>
   <div class="card"><h3>Probar una herramienta</h3><label>Herramienta</label><select data-cchg="mcptool">${MCP_TOOLS.map(x=>`<option ${x.name===tool.name?'selected':''}>${x.name}</option>`).join('')}</select><label style="margin-top:8px">Argumentos (JSON)</label><textarea rows="3" data-cchg="mcpargs" class="mono">${esc(APIK.targs||JSON.stringify(tool.inputSchema.required?{cliente:(CL[0]||{}).n||''}:{}))}</textarea><p><button class="btn gold pri" data-cact="mcprun">▶ tools/call</button></p><pre class="pre" style="max-height:300px;overflow:auto;white-space:pre">${APIK.tout?esc(APIK.tout):'El resultado aparece acá, igual que lo recibe el asistente.'}</pre></div></div>
   <div class="card" style="margin-top:14px"><h3>Conectar Claude Desktop</h3><p class="mut">En Claude Desktop: Configuración → Desarrollador → Editar configuración, y agregá:</p><div class="pre">${esc(JSON.stringify({mcpServers:{'estudio-vb':{command:'node',args:['C:/SistemaVB/vb-api.mjs','--mcp','--datos','C:/SistemaVB/datos-estudio.json']}}},null,2))}</div><p class="mut">Para un servidor publicado en internet (conector remoto): URL <span class="mono">${esc(apiBase())}/mcp</span> con la clave como <span class="mono">Authorization: Bearer</span>.</p></div>`}
 if(t==='srv')b=`<div class="grid g2"><div class="card"><h3>1 · Descargar los datos</h3><p>Archivo con la foto de la cartera (clientes, comprobantes de 12 meses, SCT, CCMA, Libro IVA, DFE y vencimientos) y las claves de API activas (solo su huella, nunca la clave).</p><button class="btn gold pri" data-cact="apidl">⬇ datos-estudio.json</button><p class="disc">En la versión con nube el servidor lee la base directamente y se actualiza solo después de cada sincronización.</p></div>
  <div class="card"><h3>2 · Iniciar el servidor</h3><p>Necesita Node.js 18 o superior. Sin dependencias.</p><div class="pre">node vb-api.mjs --datos datos-estudio.json --puerto 8787</div><p>API REST en <span class="mono">http://localhost:8787/v1/…</span> y MCP remoto en <span class="mono">http://localhost:8787/mcp</span>.</p><div class="pre">node vb-api.mjs --mcp --datos datos-estudio.json</div><p>Modo MCP por consola (stdio) para Claude Desktop.</p><p class="disc">El archivo <span class="mono">vb-api.mjs</span> está en la carpeta <span class="mono">servidor/</span> del repositorio, con su guía de uso.</p></div></div>`;
 if(t==='hooks')b=`<div class="grid g2"><div class="card"><h3>Nuevo webhook</h3><form data-cform="hooknew"><label>URL que recibe el aviso</label><input name="u" type="url" required placeholder="https://tu-sistema.com/avisos-vb"><label style="margin-top:8px">Eventos</label>${WHEV.map(e=>`<p style="margin:4px 0"><label style="color:var(--txt);font-size:13px;margin:0"><input type="checkbox" name="e_${e[0]}" checked> <span class="mono">${e[0]}</span> · ${e[1]}</label></p>`).join('')}<button class="btn gold pri">Agregar</button></form></div>
  <div class="card"><h3>Webhooks configurados</h3><div class="tw"><table><thead><tr><th>URL</th><th>Eventos</th><th></th></tr></thead><tbody>${APIK.hooks.map(h=>`<tr><td class="mono" style="white-space:normal">${esc(h.u)}</td><td><small>${h.e.join(', ')}</small></td><td style="white-space:nowrap"><button class="btn sm" data-cact="hooktest" data-id="${h.id}">Probar</button> <button class="btn sm bad" data-cact="hookdel" data-id="${h.id}">✕</button></td></tr>`).join('')||'<tr><td colspan="3" class="mut">Sin webhooks.</td></tr>'}</tbody></table></div><p class="disc">En la demo la prueba muestra el aviso que se enviaría (firmado con HMAC-SHA256) sin mandarlo.</p></div></div>`;
 if(t==='carga')b=_apiOld().replace(/^<div class="ph">[\s\S]*?<\/div><\/div>/,'');
 return pageHead('API REST y servidor MCP','Integrá los datos fiscales de tu cartera a cualquier sistema o asistente de IA. Solo lectura, con clave por sistema.')+tabs+b;
};
Object.assign(ACT,{
 apitab(d){APIK.tab=d.t;render()},
 apisel(d){APIK.ep=+d.i;APIK.qs='';APIK.out=null;render();window.scrollTo(0,0)},
 apirun2(){const t0=performance.now(),p=epPath(APIK.ep),q=Object.fromEntries(new URLSearchParams(APIK.qs.replace(/^\?/,'')));const r=apiRoute(apiDb(true),'GET',p,q),txt=JSON.stringify(r.body,null,2);APIK.out={status:r.status,txt:txt.length>60000?txt.slice(0,60000)+'\n… (respuesta recortada en pantalla)':txt,ms:Math.max(1,Math.round(performance.now()-t0)),size:txt.length};const k=APIK.keys.find(k=>!k.rev);if(k){k.u=Date.now();apiSave()}logA('Consulta de API: GET '+p);render()},
 apirev(d){const k=APIK.keys.find(x=>x.id===+d.id);if(k){k.rev=true;apiSave();logA('Clave de API revocada: '+k.n);toast('Clave revocada')}render()},
 apicopy(){try{navigator.clipboard.writeText(APIK.newKey);toast('Clave copiada')}catch(e){toast('Seleccioná la clave y copiala')}},
 apinkok(){APIK.newKey=null;render()},
 apidl(){const db=apiDb(true),b=new Blob([JSON.stringify(db)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='datos-estudio.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);logA('Descarga de datos para la API');toast('datos-estudio.json descargado ('+db.clientes.length+' clientes)')},
 mcprun(){let a={};try{a=APIK.targs?JSON.parse(APIK.targs):{}}catch(e){APIK.tout='Los argumentos no son un JSON válido.';return render()}const r=mcpHandle(apiDb(true),{jsonrpc:'2.0',id:1,method:'tools/call',params:{name:APIK.tool,arguments:a}});APIK.tout=JSON.stringify(r,null,2);render()},
 hooktest(d){const h=APIK.hooks.find(x=>x.id===+d.id);if(!h)return;const c=CL[0]||{n:'Cliente',cuit:''},ev=h.e[0]||'dfe.nueva';modal('Aviso de prueba',`<p>POST <span class="mono">${esc(h.u)}</span></p><div class="pre">X-VB-Evento: ${ev}\nX-VB-Firma: sha256=${rhex(32)}\n\n${esc(JSON.stringify({evento:ev,fecha:new Date().toISOString(),estudio:S.brand.n,cliente:{cuit:c.cuit,nombre:c.n},datos:{detalle:(WHEV.find(e=>e[0]===ev)||[])[1]}},null,2))}</div><p class="disc">Demo: el aviso no se envía.</p>`)},
 hookdel(d){APIK.hooks=APIK.hooks.filter(x=>x.id!==+d.id);apiSave();render()}
});
Object.assign(CHG,{apiep2(v){APIK.ep=+v;APIK.qs='';APIK.out=null;render()},apicuit(v){APIK.cuit=v;APIK.out=null;render()},apiqs(v){APIK.qs=v},mcptool(v){APIK.tool=v;const t=MCP_TOOLS.find(x=>x.name===v);APIK.targs=JSON.stringify(t&&t.inputSchema.required?{cliente:(CL[0]||{}).n||''}:{});APIK.tout=null;render()},mcpargs(v){APIK.targs=v}});
Object.assign(FRM,{
 async apinew(f){const k='vb_live_'+rhex(20),h=await sha256(k);APIK.keys.unshift({id:Date.now(),n:String(f.get('n')).trim(),sc:f.get('sc'),pre:k.slice(0,12),h,f:TODAYISO,u:null});APIK.newKey=k;apiSave();logA('Clave de API creada: '+f.get('n'));render()},
 hooknew(f){const e=WHEV.map(x=>x[0]).filter(x=>f.get('e_'+x));if(!e.length)return toast('Elegí al menos un evento');APIK.hooks.push({id:Date.now(),u:String(f.get('u')),e});apiSave();logA('Webhook agregado: '+f.get('u'));toast('Webhook agregado ✔');render()}
});

/* =====================================================================
   10 · Asistente de IA (solo lectura)
   ===================================================================== */
const AI={msgs:[],open:false};
const AISUG0=()=>['¿Quién tiene deuda vencida?','¿Qué vence esta semana?','¿Quién está cerca del tope del monotributo?','Notificaciones sin leer del DFE','¿Cuánto facturó el mes pasado '+((CL.find(c=>c.tipo==='Monotributo')||CL[0]||{n:'un cliente'}).n.split(' ').slice(0,2).join(' '))+'?','¿Presentaron todos el Libro IVA?'];
const AISTOP=new Set(['sa','srl','sas','de','del','la','las','los','el','y','e','dr','dra','lic','cpn','ing','sh','s','a','l','r','cia','hnos','hermanos','grupo','servicios','comercial','estudio','asociados']);
function aiFindCli(db,t,raw){
 const d=(raw.match(/\d{2}-?\d{8}-?\d/)||[''])[0].replace(/\D/g,'');if(d.length===11){const c=db.clientes.find(x=>x.cuit.replace(/\D/g,'')===d);if(c)return c}
 const words=new Set(t.split(' '));let best=null,bs=0;
 db.clientes.forEach(c=>{const tk=apiNorm(c.nombre).split(' ').filter(w=>w.length>=3&&!AISTOP.has(w));if(!tk.length)return;const hit=tk.filter(w=>words.has(w)||(w.length>=5&&t.includes(w))).length;const sc=hit+hit/tk.length;if(hit&&sc>bs){bs=sc;best=c}});
 return best;
}
function aiPeriod(t){
 const cur=TODAYISO.slice(0,7),M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 let m=t.match(/ultimos? (\d+) meses/);if(m)return{d:ymAdd(cur,-(+m[1]-1)),h:cur,l:'los últimos '+m[1]+' meses'};
 if(/(12 meses|ultimo ano|anual|en el ano)/.test(t))return{d:ymAdd(cur,-11),h:cur,l:'los últimos 12 meses'};
 if(/(mes pasado|mes anterior|ultimo mes)/.test(t)){const y=ymAdd(cur,-1);return{d:y,h:y,l:ymLbl(y)}}
 for(let i=0;i<12;i++)if(new RegExp('\\b'+M[i]+'\\b').test(t)){let y=TODAY.getFullYear();if(i+1>TODAY.getMonth()+1)y--;const ym=y+'-'+String(i+1).padStart(2,'0');return{d:ym,h:ym,l:ymLbl(ym)}}
 return{d:cur,h:cur,l:ymLbl(cur)+' (mes en curso)'};
}
function aiRange(t){
 if(/\bhoy\b/.test(t))return[TODAYISO,TODAYISO,'hoy'];if(/\bmanana\b/.test(t)){const d=iso(addD(TODAY,1));return[d,d,'mañana']}
 let m=t.match(/proximos? (\d+) dias/);if(m)return[TODAYISO,iso(addD(TODAY,+m[1])),'en los próximos '+m[1]+' días'];
 if(/este mes|del mes/.test(t)){const e=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0);return[TODAYISO,iso(e),'lo que queda del mes']}
 if(/proximo mes|mes que viene/.test(t)){const a=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,1),e=new Date(TODAY.getFullYear(),TODAY.getMonth()+2,0);return[iso(a),iso(e),'el mes que viene']}
 if(/vencid|atrasad/.test(t))return[iso(addD(TODAY,-30)),iso(addD(TODAY,-1)),'en los últimos 30 días (vencidos)'];
 return[TODAYISO,iso(addD(TODAY,7)),'en los próximos 7 días'];
}
function aiAnswer(q){
 const db=apiDb(),t=apiNorm(q),calls=[],G=(p,qq)=>{qq=qq||{};Object.keys(qq).forEach(k=>{if(qq[k]==null||qq[k]==='')delete qq[k]});calls.push('GET '+p+(Object.keys(qq).length?'?'+new URLSearchParams(qq):''));return apiRoute(db,'GET',p,qq).body};
 const out=h=>({h,calls}),A=x=>ars(x),cu=c=>c.cuit.replace(/\D/g,''),c=aiFindCli(db,t,q),tbl=(hd,rows)=>`<table class="mini"><thead><tr>${hd.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
 if(!t)return out('Escribí una pregunta.');
 if(/^(carga|cargame|cargar|presenta|presentame|presentar|paga|pagame|pagar|borra|borrar|elimina|eliminar|modifica|modificar|cambia|cambiar|emiti|emitir|genera|generar|anula|anular|manda|envia|enviar|crea|crear)\b/.test(t))
  return out('🔒 Soy un asistente de <b>solo lectura</b>: puedo consultar los datos de tus clientes, pero no puedo cargar, modificar ni borrar nada, ni operar ante ARCA. Para eso usá las pantallas del sistema.');
 if(/^(hola|buenas|buen dia|ayuda|que (podes|sabes|puedo)|como funciona)/.test(t)&&!c)
  return out(`Hola 👋 Puedo responder sobre los datos sincronizados de tu cartera (${db.clientes.length} clientes): deudas e intereses del SCT, vencimientos, comprobantes emitidos y recibidos, Libro IVA Digital, saldos de la CCMA, recategorización del monotributo y notificaciones del Domicilio Fiscal Electrónico. Probá con alguna de las sugerencias.`);
 if(/(cuantos clientes|lista(do)? de clientes|que clientes|mis clientes|cartera)/.test(t)&&!c){const tp=/monotribut/.test(t)?'mono':/inscript/.test(t)?'ri':/sociedad/.test(t)?'soc':/persona/.test(t)?'ph':'';const r=G('/v1/clientes',{tipo:tp});return out(`Tenés <b>${r.total}</b> ${tp?Object.values(TIPOS).find(x=>x.k===tp).pl.toLowerCase():'clientes en la cartera'}:<br>`+r.clientes.slice(0,25).map(x=>`• ${esc(x.nombre)} <small class="mut">${x.cuit} · ${esc(x.condicion)}${x.categoria?' '+x.categoria:''}</small>`).join('<br>'))}
 if(/(notific|dfe|domicilio fiscal|intimac|requerimient|buzon)/.test(t)){
  const nl=/(sin leer|no leid|nueva|pendiente)/.test(t)?'1':'';
  if(c){const r=G('/v1/clientes/'+cu(c)+'/dfe',{no_leidas:nl});return out(r.total?`<b>${esc(c.nombre)}</b> tiene ${r.total} notificación(es)${nl?' sin leer':''} en el DFE:<br>`+r.notificaciones.slice(0,10).map(n=>`• ${fd(n.fecha)} · <b>${esc(n.tema)}</b>: ${esc(n.asunto)}${n.leida?'':' <span class="badge b-bad">sin leer</span>'}`).join('<br>'):`<b>${esc(c.nombre)}</b> no tiene notificaciones${nl?' sin leer':''} en el Domicilio Fiscal Electrónico. Sincronizado ${c.sincronizado?fsync(Date.parse(c.sincronizado)):'—'}.`)}
  const r=G('/v1/notificaciones',{no_leidas:'1'});return out(r.total?`Hay <b>${r.total}</b> notificaciones sin leer en el DFE de la cartera:<br>`+r.notificaciones.slice(0,12).map(n=>`• ${fd(n.fecha)} · <b>${esc(n.cliente)}</b> · ${esc(n.tema)}: ${esc(n.asunto)}`).join('<br>'):'No hay notificaciones sin leer en el Domicilio Fiscal Electrónico de tu cartera. ✔')}
 if(/(tope|recateg|categoria|exclusi|excluid)/.test(t)){
  if(c){const r=G('/v1/clientes/'+cu(c)+'/monotributo');if(r.error)return out(esc(c.nombre)+': '+esc(r.error));return out(`<b>${esc(c.nombre)}</b> está en la categoría <b>${r.categoria}</b>. Facturó ${A(r.facturacion_12m)} en los últimos 12 meses, el <b>${num(r.porcentaje,1)}%</b> del tope de ${A(r.tope)}. ${r.exclusion?'⚠️ Supera la última categoría: posible exclusión.':r.categoria_que_corresponde!==r.categoria?'Según lo facturado le corresponde la categoría <b>'+r.categoria_que_corresponde+'</b>.':'Está bien categorizado.'}`)}
  const r=G('/v1/recategorizacion',{min_pct:'75'});return out(r.total?`<b>${r.total}</b> monotributista(s) están al 75% del tope o más:<br>`+tbl(['Cliente','Cat.','% del tope','Corresponde'],r.monotributistas.map(x=>`<tr><td>${esc(x.nombre)}</td><td>${x.categoria}</td><td class="r"><b class="${x.porcentaje>=85?'dn':''}">${num(x.porcentaje,1)}%</b></td><td>${x.exclusion?'Exclusión':x.categoria_que_corresponde}</td></tr>`))+`<br><small class="mut">Próxima recategorización: ${fd(iso(nextRecat()))}.</small>`:'Ningún monotributista está cerca del tope de su categoría. ✔')}
 if(/(ccma|cuenta corriente|autonomo|cuota)/.test(t)||(/saldo/.test(t)&&c&&db.ccma[c.cuit]&&!/(iva|libro)/.test(t))){
  if(c){const r=G('/v1/clientes/'+cu(c)+'/ccma');if(r.error)return out(esc(c.nombre)+': '+esc(r.error));const imp=r.movimientos.filter(m=>m.saldo>0&&m.vencimiento<TODAYISO);return out(`CCMA de <b>${esc(c.nombre)}</b> (${r.regimen}): cuota mensual ${A(r.cuota_mensual)}. ${r.saldo_deudor>0?`Saldo deudor <b class="dn">${A(r.saldo_deudor)}</b> (${imp.map(m=>ymLbl2(m.periodo)).join(', ')}).`:'Sin saldo deudor.'}${r.saldo_a_favor>0?` Saldo a favor ${A(r.saldo_a_favor)}.`:''}${r.sin_dato?' Hay períodos sin dato: conviene sincronizar.':''}`)}
  const L=db.clientes.filter(x=>db.ccma[x.cuit]&&db.ccma[x.cuit].saldo_deudor>0);calls.push('GET /v1/clientes/{cuit}/ccma (por cliente)');return out(L.length?`${L.length} cliente(s) con saldo deudor en la CCMA:<br>`+L.sort((a,b)=>db.ccma[b.cuit].saldo_deudor-db.ccma[a.cuit].saldo_deudor).map(x=>`• ${esc(x.nombre)}: <b class="dn">${A(db.ccma[x.cuit].saldo_deudor)}</b>`).join('<br>'):'Nadie tiene saldo deudor en la CCMA. ✔')}
 if(/(libro iva|portal iva|2083|presento|presentaron|presentado|presentacion)/.test(t)){
  if(c){const r=G('/v1/clientes/'+cu(c)+'/libro-iva');if(r.error)return out(esc(c.nombre)+': '+esc(r.error));return out(`Libro IVA Digital de <b>${esc(c.nombre)}</b>:<br>`+tbl(['Período','Estado','Fecha','Débito','Crédito'],r.presentaciones.slice(0,6).map(p=>`<tr><td>${ymLbl2(p.periodo)}</td><td>${p.presentado?'✔ Presentado':'✕ Pendiente'}</td><td>${p.fecha_presentacion?fd(p.fecha_presentacion):'—'}</td><td class="r">${A(p.debito_fiscal)}</td><td class="r">${A(p.credito_fiscal)}</td></tr>`)))}
  const ym=aiPeriod(t).d<TODAYISO.slice(0,7)?aiPeriod(t).d:ymAdd(TODAYISO.slice(0,7),-1),L=db.clientes.filter(x=>db.libro_iva[x.cuit]);calls.push('GET /v1/clientes/{cuit}/libro-iva (por cliente)');
  const no=L.filter(x=>{const p=db.libro_iva[x.cuit].find(y=>y.periodo===ym);return!p||!p.presentado});
  return out(`Libro IVA Digital de ${ymLbl(ym)}: presentaron <b>${L.length-no.length} de ${L.length}</b> responsables inscriptos.${no.length?'<br>Faltan: '+no.map(x=>esc(x.nombre)).join(', ')+'.':' ✔'}`)}
 if(/(deud|debe|deben|interes|sct|cuentas tributarias|saldo)/.test(t)){
  if(c){const r=G('/v1/clientes/'+cu(c)+'/sct');return out(r.deuda_vencida>0?`<b>${esc(c.nombre)}</b> tiene deuda vencida por <b class="dn">${A(r.deuda_vencida)}</b> (capital ${A(r.capital_vencido)} + intereses ${A(r.intereses)}):<br>`+r.deudas.filter(d=>d.vencida).map(d=>`• ${esc(d.impuesto)} · período ${d.periodo.slice(4,6)}/${d.periodo.slice(0,4)} · venció ${fd(d.vencimiento)} · ${A(d.capital+d.intereses)}`).join('<br>')+(r.ddjj_pendientes.length?`<br>Además tiene ${r.ddjj_pendientes.length} DDJJ pendiente(s).`:''):`<b>${esc(c.nombre)}</b> no tiene deuda vencida en el Sistema de Cuentas Tributarias.${r.capital_no_vencido?` Tiene ${A(r.capital_no_vencido)} no vencido.`:''}${r.vencimientos[0]?` Próximo vencimiento: ${esc(r.vencimientos[0].impuesto)} el ${fd(r.vencimientos[0].vencimiento)}.`:''}`)}
  const r=G('/v1/deudas');return out(r.clientes.length?`La cartera tiene <b class="dn">${A(r.total)}</b> de deuda vencida en ${r.clientes.length} cliente(s):<br>`+tbl(['Cliente','Capital','Intereses','Total'],r.clientes.map(x=>`<tr><td>${esc(x.nombre)}</td><td class="r">${A(x.capital_vencido)}</td><td class="r">${A(x.intereses)}</td><td class="r"><b>${A(x.deuda_vencida)}</b></td></tr>`)):'Ningún cliente tiene deuda vencida en el Sistema de Cuentas Tributarias. ✔')}
 if(/(venc|vence|vencen|agenda|calendario)/.test(t)){
  const [d1,d2,l]=aiRange(t),r=G('/v1/vencimientos',{desde:d1,hasta:d2,cuit:c?cu(c):''}),L=r.vencimientos.filter(v=>/vencid/.test(t)?v.estado==='Vencido':v.estado!=='Presentado');
  return out(L.length?`${c?'<b>'+esc(c.nombre)+'</b> tiene':'Hay'} <b>${L.length}</b> vencimiento(s) ${/vencid/.test(t)?'sin presentar ':'pendientes '}${l}:<br>`+L.slice(0,20).map(v=>`• ${fd(v.fecha)} · ${esc(v.obligacion)}${c?'':' · '+esc(v.cliente)}${v.estado==='Vencido'?' <span class="badge b-bad">vencido</span>':''}`).join('<br>')+(L.length>20?'<br>…':''):`No hay vencimientos pendientes ${l}${c?' para '+esc(c.nombre):''}. ✔`)}
 if(/(factur|vend|venta|emiti|ingres|compr|recib|gast|comprobante|iva)/.test(t)){
  const P=aiPeriod(t),tp=/(compr|recib|gast|proveedor)/.test(t)&&!/(factur|vend|venta|emiti)/.test(t)?'recibidos':/(factur|vend|venta|emiti|ingres)/.test(t)?'emitidos':'';
  if(c){const r=G('/v1/clientes/'+cu(c)+'/comprobantes',{desde:P.d,hasta:P.h,tipo:tp,limit:'500'});const iv=k=>sum(r.comprobantes.filter(x=>x.tipo===k).map(x=>x.iva));
   return out(`<b>${esc(c.nombre)}</b> · ${P.l}:<br>${tp!=='recibidos'?`• Emitido: <b>${A(r.total_emitido)}</b> en ${r.comprobantes.filter(x=>x.tipo==='emitido').length} comprobantes (IVA débito ${A(iv('emitido'))})<br>`:''}${tp!=='emitidos'?`• Recibido: <b>${A(r.total_recibido)}</b> en ${r.comprobantes.filter(x=>x.tipo==='recibido').length} comprobantes (IVA crédito ${A(iv('recibido'))})`:''}`)}
  calls.push('GET /v1/clientes/{cuit}/comprobantes?desde='+P.d+'&hasta='+P.h+' (por cliente)');
  const L=db.clientes.map(x=>{const cp=db.comprobantes[x.cuit],f=y=>y.fecha.slice(0,7)>=P.d&&y.fecha.slice(0,7)<=P.h;return{x,e:sum(cp.emitidos.filter(f).map(y=>y.total)),r:sum(cp.recibidos.filter(f).map(y=>y.total))}}).sort((a,b)=>tp==='recibidos'?b.r-a.r:b.e-a.e);
  return out(`${tp==='recibidos'?'Compras':'Facturación'} de la cartera · ${P.l}: <b>${A(sum(L.map(o=>tp==='recibidos'?o.r:o.e)))}</b>.<br>`+tbl(['Cliente','Emitido','Recibido'],L.slice(0,10).map(o=>`<tr><td>${esc(o.x.nombre)}</td><td class="r">${A(o.e)}</td><td class="r">${A(o.r)}</td></tr>`)))}
 if(c){const f=G('/v1/clientes/'+cu(c)),s=G('/v1/clientes/'+cu(c)+'/sct'),dn=G('/v1/clientes/'+cu(c)+'/dfe',{no_leidas:'1'}),m=db.mono[c.cuit]?G('/v1/clientes/'+cu(c)+'/monotributo'):null;
  return out(`<b>${esc(f.nombre)}</b> · CUIT ${f.cuit} · ${esc(f.condicion)}${f.categoria?' categoría '+f.categoria:''}<br>${esc(f.actividad||'')}<br>• Impuestos: ${f.impuestos.map(i=>esc(i.impuesto)).join(', ')}<br>• Deuda vencida: ${s.deuda_vencida>0?'<b class="dn">'+A(s.deuda_vencida)+'</b>':'no tiene'}${s.vencimientos[0]?'<br>• Próximo vencimiento: '+esc(s.vencimientos[0].impuesto)+' el '+fd(s.vencimientos[0].vencimiento):''}<br>• DFE: ${dn.total?dn.total+' notificación(es) sin leer':'sin novedades'}${m?`<br>• Monotributo: ${num(m.porcentaje,1)}% del tope de la categoría ${m.categoria}`:''}<br><small class="mut">Sincronizado ${f.sincronizado?fsync(Date.parse(f.sincronizado)):'— (clave inválida)'}</small>`)}
 return out('No llegué a entender la pregunta. Puedo responder sobre <b>deudas</b>, <b>vencimientos</b>, <b>facturación y compras</b>, <b>Libro IVA</b>, <b>CCMA</b>, <b>recategorización</b> y <b>notificaciones del DFE</b>, de un cliente (nombralo) o de toda la cartera.');
}
function aiChat(full){
 return`<div class="aichat ${full?'full':''}"><div class="aimsgs" id="aiMsgs">${AI.msgs.length?AI.msgs.map(m=>m.r==='u'?`<div class="aim u">${esc(m.t)}</div>`:`<div class="aim a">${m.h}${m.calls&&m.calls.length?`<details class="aical"><summary>Consultas a la API (${m.calls.length})</summary>${m.calls.map(x=>`<div class="mono">${esc(x)}</div>`).join('')}</details>`:''}</div>`).join(''):`<div class="aim a">Hola 👋 Preguntame en castellano por tus clientes: deudas, vencimientos, comprobantes, saldos y notificaciones. <b>Solo leo</b>: no modifico nada ni opero ante ARCA.</div>`}</div>
 <div class="aisug">${AISUG0().map(s=>`<button data-cact="aisug" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
 <form class="aiin" data-cform="aiask"><input name="q" placeholder="Ej.: ¿Cuánto debe ${esc(((CL[0]||{}).n||'el cliente').split(' ').slice(0,2).join(' '))}?" autocomplete="off"><button class="btn gold pri">Enviar</button></form></div>`;
}
function aiAsk(q){q=String(q||'').trim();if(!q)return;AI.msgs.push({r:'u',t:q});let a;try{a=aiAnswer(q)}catch(e){console.error(e);a={h:'No pude consultar los datos: '+esc(e.message),calls:[]}}AI.msgs.push({r:'a',h:a.h,calls:a.calls});if(AI.msgs.length>60)AI.msgs.splice(0,2);aiRefresh()}
function aiRefresh(){if(S.view==='asistente')render();const d=$('#aiDrw');if(d&&AI.open){d.querySelector('.aibody').innerHTML=aiChat(false)}document.querySelectorAll('#aiMsgs').forEach(m=>m.scrollTop=m.scrollHeight);const i=document.querySelector((S.view==='asistente'?'#ctb-view':'#aiDrw')+' .aiin input');if(i)i.focus()}
FRM.aiask=f=>aiAsk(f.get('q'));
ACT.aisug=d=>aiAsk(d.q);
ACT.aiopen=()=>{if(S.view==='asistente')return;AI.open=!AI.open;aiDrawer()};
ACT.aiclose=()=>{AI.open=false;aiDrawer()};
ACT.aiclear=()=>{AI.msgs=[];aiRefresh()};
function aiDrawer(){
 let d=$('#aiDrw');if(!d){d=document.createElement('div');d.id='aiDrw';document.body.appendChild(d)}
 d.className=AI.open?'on':'';d.innerHTML=AI.open?`<div class="aihd"><b>✨ Asistente del estudio</b><span class="badge b-ok">Solo lectura</span><span style="flex:1"></span><button class="btn sm" data-cact="aiclear" title="Borrar conversación">Limpiar</button><button class="btn sm" data-cact="aiclose">✕</button></div><div class="aibody">${aiChat(false)}</div>`:'';
 if(AI.open){const m=d.querySelector('#aiMsgs');if(m)m.scrollTop=m.scrollHeight;const i=d.querySelector('input');if(i)i.focus()}
}
V.asistente=()=>pageHead('Preguntas sobre la cartera','Preguntale por los datos de tus clientes en castellano, sin recorrer el panel. Consulta la misma información que ves en el sistema: comprobantes, deuda, saldos y notificaciones del Domicilio Fiscal Electrónico.','<button class="btn" data-cact="aiclear">Limpiar conversación</button>')+
 `<div class="grid g21"><div class="card">${aiChat(true)}</div><div><div class="card"><h3>🔒 Solo lectura</h3><p class="mut">El asistente puede leer, no puede modificar nada ni operar ante ARCA. Cada respuesta muestra qué consultas hizo a la API, para que sepas de dónde sale el dato.</p></div>
 <div class="card" style="margin-top:14px"><h3>Conectar tu propio asistente</h3><p class="mut">Claude, ChatGPT u otro asistente compatible con MCP pueden conectarse al servidor MCP del estudio y responder preguntas libres con los mismos datos.</p><button class="btn" data-cact="apimcp">Ver cómo conectarlo</button></div></div></div>`;
ACT.apimcp=()=>{APIK.tab='mcp';go('api')};
function aiFab(){let b=$('#aiFab');if(!b){b=document.createElement('button');b.id='aiFab';b.dataset.cact='aiopen';b.title='Asistente de IA';b.innerHTML='✨<span>Asistente</span>';document.body.appendChild(b)}b.hidden=!S.role||S.view==='asistente'||document.body.classList.contains('pub');if(b.hidden&&AI.open){AI.open=false;aiDrawer()}}
{const _r3=render;render=function(){_r3();if(S.view==='asistente'){const m=$('#aiMsgs');if(m)m.scrollTop=m.scrollHeight}}}

/* ---------- Inicio: accesos a las funciones de ARCA ---------- */
{const _vi=V.inicio;V.inicio=()=>{const h=_vi();if(!CL.length)return h;const R=CL.map(c=>sctCalc(c)),un=DFE.filter(x=>!x.leida&&CL.some(c=>c.id===x.cid)).length,tp=CL.filter(c=>c.tipo==='Monotributo'&&monoCalc(c).pct>=75).length,lp=ivaCli().filter(c=>{const r=libroRows(c,1)[0];return r&&!r.pres}).length;
 const tiles=[['sctc','🏛️','Deudas y vencimientos',ars(sum(R.map(s=>s.vencida)))+' vencido'],['bandeja','✉️','Notificaciones DFE',un+' sin leer'],['miscomp','🗃️','Mis Comprobantes','emitidos y recibidos'],['libroiva','📗','Libro IVA Digital',lp?lp+' sin presentar':'al día'],['ccmac','💳','CCMA','saldos por CUIT'],['recat','📈','Recategorización',tp+' cerca del tope'],['agenda','🗓️','Agenda','vencimientos y tareas'],['reportes','🎨','Reportes','con tu marca'],['api','🔌','API y MCP','integraciones'],['asistente','✨','Asistente IA','preguntá en castellano']];
 return h+`<div class="card" style="margin-top:14px"><h3>Datos de ARCA de tu cartera</h3>${syncBarAll('Sincronización diaria')}<div class="tiles">${tiles.map(x=>`<a class="tile" data-cact="go" data-v="${x[0]}"><span>${x[1]}</span><b>${x[2]}</b><small>${esc(x[3])}</small></a>`).join('')}</div></div>`}}


Object.assign(ACT,{cfgdatos(){if(S.role!=='admin')return toast(CFG.mode==='limpio'?'Trabajando con datos propios guardados en este navegador':'Estás viendo datos de ejemplo');S.cfgTab='datos';goView('config')}});
/* ---------- Arranque ---------- */
/*V28-JS-START*/
/* ===== V28 · A · Núcleo de los módulos nuevos + CAJA DEL ESTUDIO =====
   Caja con turnos, cobro de honorarios (pagos mixtos, vuelto, recargo, un solo beneficio: gana el mayor),
   arqueo con Corte X / Corte Z sellados con SHA-256 encadenado e historial verificable. */
const CJ={cfg:{recCred:8,fondo:20000,medios:['Efectivo','Transferencia','Mercado Pago','Débito','Crédito']},turnos:[],nid:1};
const RH={leg:[],fich:[],lic:[],docs:[],cfg:{jornada:8,tol:10,metodo:'PIN',vacBase:14},nid:1};
const CB={cfg:{ptsPor:1000,niveles:[
 {n:'Bronce',min:0,d:0,ic:'🥉',b:'Atención por orden de llegada y aviso de vencimientos por WhatsApp.'},
 {n:'Plata',min:500,d:3,ic:'🥈',b:'3% de descuento en honorarios y respuesta prioritaria.'},
 {n:'Oro',min:1500,d:5,ic:'🥇',b:'5% de descuento, una consulta de inversiones por trimestre sin cargo.'},
 {n:'Platino',min:3500,d:8,ic:'💎',b:'8% de descuento, reunión anual de planificación impositiva y línea directa.'}]},
 mov:[],cup:[],pre:[],ref:[],nid:1};
let XINIT=false;
S.tab.caja='turno';S.tab.equipo='legajos';S.tab.club='resumen';S.cb={cid:'',sel:[],cup:'',medio:'Efectivo',mixto:false,ef:'',rec:''};

/* ---- utilidades ---- */
function sha256s(str){
 const b=new TextEncoder().encode(str),l=b.length,w=new Uint32Array(((l+9+63)>>6)<<4);
 for(let i=0;i<l;i++)w[i>>2]|=b[i]<<(24-(i&3)*8);
 w[l>>2]|=0x80<<(24-(l&3)*8);w[w.length-1]=l*8;
 const K=new Uint32Array(64),H=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
 let n=2,c=0;while(c<64){let p=1;for(let d=2;d*d<=n;d++)if(n%d===0){p=0;break}if(p)K[c++]=Math.floor((Math.cbrt(n)%1)*4294967296);n++}
 const W=new Uint32Array(64);
 for(let o=0;o<w.length;o+=16){
  for(let t=0;t<16;t++)W[t]=w[o+t];
  for(let t=16;t<64;t++){const a=W[t-15],e=W[t-2];W[t]=(W[t-16]+(((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3))+W[t-7]+(((e>>>17)|(e<<15))^((e>>>19)|(e<<13))^(e>>>10)))|0}
  let a=H[0],b2=H[1],c2=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
  for(let t=0;t<64;t++){
   const t1=(h+(((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)))+((e&f)^(~e&g))+K[t]+W[t])|0;
   const t2=((((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)))+((a&b2)^(a&c2)^(b2&c2)))|0;
   h=g;g=f;f=e;e=(d+t1)|0;d=c2;c2=b2;b2=a;a=(t1+t2)|0}
  H[0]+=a;H[1]+=b2;H[2]+=c2;H[3]+=d;H[4]+=e;H[5]+=f;H[6]+=g;H[7]+=h}
 return[...H].map(x=>x.toString(16).padStart(8,'0')).join('');
}
const tabsH=(v,defs)=>`<div class="tabs">${defs.map(([k,l,n])=>`<button class="${S.tab[v]===k?'on':''}" data-cact="tab" data-v="${v}" data-t="${k}">${l}${n?` <span class="badge b-warn">${n}</span>`:''}</button>`).join('')}</div>`;
const hm=ts=>new Date(ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'});
const fdh=ts=>new Date(ts).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const tsAt=(dOff,h,m)=>{const d=addD(TODAY,dOff);d.setHours(h,m||0,0,0);return d.getTime()};
const pct1=v=>num(v,1)+'%';
const stepper=(steps)=>`<div class="stepper">${steps.map((s,i)=>`<div class="st ${s[2]||''}"><i>${s[2]==='done'?'✔':i+1}</i><div><b>${s[0]}</b><small>${s[1]}</small></div></div>`).join('')}</div>`;

/* ---- datos de ejemplo (sólo en modo «datos de ejemplo») ---- */
function modEnsure(){
 if(XINIT)return;XINIT=true;
 if(!RH.leg.length)STAFF.forEach((s,i)=>RH.leg.push({id:RH.nid++,n:s.n,rol:s.r,mat:s.m,ingreso:iso(addD(TODAY,-365*(i===0?15:i===1?9:i===2?5:i===3?4:2)-i*37)),basico:[1650000,1380000,980000,1250000,820000][i]||800000,pin:String(1111*(i+1)).slice(0,4),jornada:8,vac:CCvac(i),est:'Activo',sid:i}));
 if(CFG.mode!=='ejemplo')return;
 /* caja */
 const mv=(h,t,m,x,c)=>[h,t,m,x,c];
 const seedT=(off,fondo,movs,dif)=>{const abre=tsAt(off,9,0);const t={id:CJ.nid++,abre,user:'Marta Gómez',fondo,mov:movs.map(([h,tipo,medio,monto,con])=>({ts:abre+h*3600e3,tipo,medio,monto,con})),estado:'cerrado',cortes:[]};cjSealZ(t,cjEsp(t)+dif,abre+9.4*3600e3);CJ.turnos.push(t)};
 seedT(-3,15000,[mv(1,'ing','Efectivo',48000,'Honorarios · Carlos Benítez'),mv(2,'ing','Transferencia',210000,'Honorarios · Panadería La Espiga'),mv(3,'egr','Efectivo',6500,'Librería y fotocopias'),mv(5,'ing','Mercado Pago',95000,'Alta de monotributo + consulta')],0);
 seedT(-2,15000,[mv(1,'ing','Efectivo',72000,'Honorarios · Sueldos del mes'),mv(2,'ing','Débito',120000,'Honorarios · Balance'),mv(4,'egr','Efectivo',12000,'Cadetería de documentación'),mv(6,'ing','Efectivo',35000,'Asesoramiento puntual')],-500);
 seedT(-1,15000,[mv(1,'ing','Transferencia',185000,'Honorarios · abono mensual'),mv(3,'ing','Efectivo',54000,'Honorarios · Carlos Benítez'),mv(5,'egr','Efectivo',9800,'Insumos de oficina'),mv(6,'ing','Crédito',64800,'Honorarios · liquidación IVA (con recargo)')],0);
 const ab=Math.min(tsAt(0,9,0),Date.now()-4*3600e3);
 CJ.turnos.push({id:CJ.nid++,abre:ab,user:'Marta Gómez',fondo:20000,estado:'abierto',cortes:[],mov:[
  {ts:ab+1*3600e3,tipo:'ing',medio:'Efectivo',monto:48000,con:'Honorarios · Carlos Benítez'},
  {ts:ab+2*3600e3,tipo:'ing',medio:'Transferencia',monto:210000,con:'Honorarios · Panadería La Espiga'},
  {ts:ab+2.5*3600e3,tipo:'egr',medio:'Efectivo',monto:4500,con:'Café y agua de la oficina'}].filter(m=>m.ts<=Date.now())});
 /* equipo */
 const wk=[];for(let k=1;k<=6&&wk.length<4;k++){const d=addD(TODAY,-k);if(d.getDay()>0&&d.getDay()<6)wk.push(-k)}
 RH.leg.forEach((l,i)=>wk.forEach((off,j)=>{const ent=tsAt(off,8,[0,3,12,55,2][(i+j)%5]),sal=tsAt(off,17,[5,0,30,10,15][(i*2+j)%5]);RH.fich.push({lid:l.id,ts:ent,tipo:'in',via:'PIN'});RH.fich.push({lid:l.id,ts:sal,tipo:'out',via:'PIN'})}));
 const hoy=RH.leg.filter((l,i)=>i!==3);hoy.forEach((l,i)=>{const ts=tsAt(0,8,[1,4,0,6][i%4]);if(ts<=Date.now())RH.fich.push({lid:l.id,ts,tipo:'in',via:i%2?'QR':'PIN'})});
 RH.lic.push({id:RH.nid++,lid:RH.leg[2].id,tipo:'Vacaciones',desde:iso(addD(TODAY,20)),hasta:iso(addD(TODAY,31)),dias:10,est:'Pendiente',nota:'Receso de verano'});
 RH.lic.push({id:RH.nid++,lid:RH.leg[4].id,tipo:'Estudio',desde:iso(addD(TODAY,6)),hasta:iso(addD(TODAY,6)),dias:1,est:'Pendiente',nota:'Examen final'});
 RH.lic.push({id:RH.nid++,lid:RH.leg[1].id,tipo:'Vacaciones',desde:iso(addD(TODAY,-60)),hasta:iso(addD(TODAY,-49)),dias:8,est:'Aprobada',nota:''});
 [[0,'Matrícula CPCE','mat',200],[0,'Seguro de responsabilidad profesional','seg',45],[1,'Matrícula CPCE','mat',120],[2,'Contrato de trabajo firmado','doc',9999],[3,'Matrícula CNV (idóneo)','mat',24],[3,'Curso de actualización PLA/FT','cur',-5],[4,'Apto de salud laboral','sal',60]].forEach(([i,n,k,d])=>RH.docs.push({id:RH.nid++,lid:RH.leg[i].id,n,k,ve:d>=9999?'':iso(addD(TODAY,d))}));
 /* club */
 FACT.filter(f=>f.est==='Cobrada').forEach(f=>CB.mov.push({id:CB.nid++,cid:f.cid,ts:pd(f.em).getTime()+3600e3,pts:Math.floor(f.imp/CB.cfg.ptsPor),con:'Honorarios cobrados',tipo:'cobro'}));
 CL.forEach(c=>{const b=((c.id*37)%5)*120;if(b)CB.mov.push({id:CB.nid++,cid:c.id,ts:tsAt(-200,10),pts:b+80,con:'Puntos de bienvenida y antigüedad',tipo:'bono'})});
 CB.cup.push({id:CB.nid++,cod:'BIENVENIDA10',d:10,ve:iso(addD(TODAY,90)),max:50,usados:3,uno:true,por:[],on:true,nota:'Primer honorario de un cliente nuevo'},{id:CB.nid++,cod:'REFERIDO5',d:5,ve:iso(addD(TODAY,180)),max:0,usados:1,uno:false,por:[],on:true,nota:'Para quien llega recomendado'},{id:CB.nid++,cod:'PAGOANUAL12',d:12,ve:iso(addD(TODAY,45)),max:20,usados:0,uno:true,por:[],on:true,nota:'Abono anual por adelantado'});
 CB.pre.push({id:CB.nid++,n:'Consulta de inversiones sin cargo',pts:400,on:true},{id:CB.nid++,n:'Informe patrimonial personal',pts:900,on:true},{id:CB.nid++,n:'Un mes de abono bonificado (hasta $50.000)',pts:2000,on:true},{id:CB.nid++,n:'Reunión de planificación impositiva',pts:1200,on:true});
 const c1=CL[0],c2=CL[1];if(c1&&c2)CB.ref.push({id:CB.nid++,de:c1.id,nombre:'Ferretería El Tornillo S.A.',tel:'5493870001122',est:'Pendiente',ts:tsAt(-9,12)},{id:CB.nid++,de:c2.id,nombre:'Lucía Fernández',tel:'5493870003344',est:'Acreditado',ts:tsAt(-40,11)});
 if(c2)CB.mov.push({id:CB.nid++,cid:c2.id,ts:tsAt(-38,11),pts:300,con:'Referido acreditado: Lucía Fernández',tipo:'ref'});
}
function CCvac(i){return[14,14,14,14,10][i]||10}
function modReset(){CJ.turnos.length=0;CJ.nid=1;RH.leg.length=0;RH.fich.length=0;RH.lic.length=0;RH.docs.length=0;RH.nid=1;CB.mov.length=0;CB.cup.length=0;CB.pre.length=0;CB.ref.length=0;CB.nid=1;XINIT=false}

/* ---- caja: cálculos ---- */
const cjOpen=()=>CJ.turnos.find(t=>t.estado==='abierto');
const cjSgn=m=>m.tipo==='ing'?m.monto:-m.monto;
const cjEsp=t=>t.fondo+sum(t.mov.filter(m=>m.medio==='Efectivo').map(cjSgn));
const cjPorMedio=t=>{const o={};CJ.cfg.medios.forEach(m=>o[m]=0);t.mov.forEach(m=>{o[m.medio]=(o[m.medio]||0)+cjSgn(m)});return o};
const cjIng=t=>sum(t.mov.filter(m=>m.tipo==='ing').map(m=>m.monto)),cjEgr=t=>sum(t.mov.filter(m=>m.tipo==='egr').map(m=>m.monto));
const cjPayload=t=>JSON.stringify({id:t.id,abre:t.abre,fondo:t.fondo,mov:t.mov,c:[t.cierre.ts,t.cierre.contado,t.cierre.esperado]});
function cjPrevHash(t){const i=CJ.turnos.indexOf(t),j=i<0?CJ.turnos.length-1:i-1;for(let k=j;k>=0;k--)if(CJ.turnos[k].cierre)return CJ.turnos[k].cierre.hash;return'GENESIS'}
function cjSealZ(t,contado,ts){const prev=cjPrevHash(t),esp=cjEsp(t);t.cierre={ts,contado,esperado:esp,dif:contado-esp,prev};t.cierre.hash=sha256s(prev+'|'+cjPayload(t));t.estado='cerrado'}
function cjVerify(){let prev='GENESIS',bad=[];CJ.turnos.filter(t=>t.cierre).forEach(t=>{const ok=t.cierre.prev===prev&&t.cierre.hash===sha256s(prev+'|'+cjPayload(t));if(!ok)bad.push(t.id);prev=t.cierre.hash});return bad}

/* ---- club: cálculos compartidos con la caja ---- */
const cbPts=cid=>sum(CB.mov.filter(m=>m.cid===+cid).map(m=>m.pts));
const cbNivel=cid=>{const p=cbPts(cid);let n=CB.cfg.niveles[0];CB.cfg.niveles.forEach(x=>{if(p>=x.min)n=x});return n};
const cbSig=cid=>{const p=cbPts(cid);return CB.cfg.niveles.find(x=>x.min>p)||null};
const cbCup=code=>CB.cup.find(c=>c.cod===String(code||'').trim().toUpperCase());
function cupErr(c,cid){if(!c)return'Ese cupón no existe';if(!c.on)return'El cupón está desactivado';if(c.ve&&c.ve<TODAYISO)return'El cupón venció el '+fd(c.ve);if(c.max&&c.usados>=c.max)return'El cupón ya alcanzó su cantidad máxima de usos';if(c.uno&&(c.por||[]).includes(+cid))return'Este cliente ya usó el cupón';return''}

/* ---- cobro: simulación (un solo beneficio por cobro: gana el mayor) ---- */
function cbCalc(){
 const s=S.cb,fs=FACT.filter(f=>s.sel.includes(f.id)&&f.est!=='Cobrada'),base=sum(fs.map(f=>f.imp));
 const niv=s.cid?cbNivel(s.cid):null,dN=niv?niv.d:0,cu=cbCup(s.cup),err=s.cup?cupErr(cu,s.cid):'',dC=cu&&!err?cu.d:0;
 const d=Math.max(dN,dC),win=!d?'':(dC>dN?'cupón '+cu.cod:'nivel '+niv.n),desc=Math.round(base*d/100),sub=base-desc;
 const ef=s.medio==='Efectivo'&&!s.mixto?sub:(s.mixto?Math.min(Math.max(+s.ef||0,0),sub):0),resto=sub-ef,recargo=s.medio==='Crédito'?Math.round(resto*CJ.cfg.recCred/100):0;
 const total=sub+recargo,recibido=+s.rec||0,vuelto=ef>0&&recibido>0?recibido-ef:0;
 return{fs,base,niv,dN,cu,err,dC,d,win,desc,sub,ef,resto,recargo,total,recibido,vuelto};
}

/* ---- pantallas ---- */
V.caja=()=>{
 modEnsure();const t=S.tab.caja,ab=cjOpen(),pend=FACT.filter(f=>f.est!=='Cobrada').length;
 const tabs=tabsH('caja',[['turno','Turno de hoy'],['cobrar','Cobrar honorarios',pend||''],['arqueo','Arqueo y cortes'],['hist','Historial y sellos']]);
 let b='';
 if(t==='turno')b=cjTurno(ab);
 if(t==='cobrar')b=cjCobrar(ab);
 if(t==='arqueo')b=cjArqueo(ab);
 if(t==='hist')b=cjHist();
 return`<div class="ph"><div><h1>Caja y cobros</h1><p>Turno del día, cobro de honorarios con todos los medios de pago, arqueo y cierre con sello verificable.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${ab?`<button class="btn gold pri" data-cact="cajacobrar">Cobrar <kbd>F1</kbd></button>`:`<button class="btn gold pri" data-cact="cjabrirm">Abrir la caja</button>`}</div></div>${tabs}${b}`;
};
function cjTurno(ab){
 if(!ab){const u=CJ.turnos.filter(t=>t.cierre).slice(-1)[0];
  return stepper([['Abrir la caja','Fondo inicial en efectivo',''],['Cobrar','Honorarios y otros ingresos','wait'],['Arqueo','Corte X cuando quieras','wait'],['Cerrar','Corte Z sellado','wait']])+
  `<div class="card" style="max-width:640px"><h3>La caja está cerrada</h3><p class="mut">Abrí el turno para empezar a cobrar. ${u?`El último turno cerró el ${fdh(u.cierre.ts)} con ${u.cierre.dif===0?'caja exacta':'una diferencia de '+ars(u.cierre.dif)}.`:'Todavía no hay turnos cerrados.'}</p>
  <form data-cform="cjabrir"><div class="fr"><div><label>Responsable</label><select name="u">${USERS.map(x=>`<option>${esc(x.n)}</option>`).join('')}</select></div><div><label>Fondo inicial en efectivo</label><input type="number" name="f" min="0" value="${CJ.cfg.fondo}" required></div></div><p><button class="btn gold pri">Abrir turno</button></p></form></div>`;}
 const p=cjPorMedio(ab),meds=Object.keys(p).filter(k=>p[k]>0);
 const hecho=ab.cortes.length;
 if(meds.length)chartDonut('cjd',meds,meds.map(k=>p[k]));
 return stepper([['Caja abierta','desde '+hm(ab.abre)+' · '+esc(ab.user),'done'],['Cobrar',ab.mov.length+' movimientos',ab.mov.length?'done':'now'],['Arqueo',hecho?hecho+' corte(s) X':'Sin cortes todavía',hecho?'done':'now'],['Cerrar','Corte Z al terminar',''] ])+
 `<div class="grid g4" style="margin:14px 0">${kpi('Ingresos del turno',ars(cjIng(ab)),'','up')}${kpi('Egresos',ars(cjEgr(ab)),cjEgr(ab)?'retiros y gastos':'sin egresos')}${kpi('Efectivo esperado',ars(cjEsp(ab)),'fondo '+ars(ab.fondo))}${kpi('Movimientos',ab.mov.length,'en este turno')}</div>
 <div class="grid g21"><div class="card"><h3>Movimientos <span style="display:flex;gap:6px"><button class="btn sm" data-cact="cjing">+ Ingreso</button><button class="btn sm" data-cact="cjegr">− Retiro o gasto</button></span></h3>
 ${ab.mov.length?`<div class="tw" style="max-height:420px"><table><thead><tr><th>Hora</th><th>Concepto</th><th>Medio</th><th class="r">Importe</th></tr></thead><tbody>${ab.mov.slice().reverse().map(m=>`<tr><td>${hm(m.ts)}</td><td>${esc(m.con)}</td><td>${badge(esc(m.medio),m.medio==='Efectivo'?'warn':'info')}</td><td class="r ${m.tipo==='egr'?'dn':'up'}"><b>${m.tipo==='egr'?'− ':''}${ars(m.monto)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="mut">Todavía no hay movimientos. Tocá <b>Cobrar</b> para registrar el primero.</p>`}</div>
 <div class="card"><h3>Por medio de pago</h3>${meds.length?`<canvas id="cjd" data-h="190"></canvas>`:''}<div class="list">${Object.keys(p).map(k=>`<div><div class="g"><span>${esc(k)}</span><b>${ars(p[k])}</b></div></div>`).join('')}</div></div></div>`;
}
function cjCobrar(ab){
 if(!ab)return`<div class="card" style="max-width:640px"><h3>Primero abrí la caja</h3><p class="mut">Los cobros quedan registrados en el turno, así el arqueo cierra exacto.</p><button class="btn gold pri" data-cact="cjabrirm">Abrir la caja</button></div>`;
 const s=S.cb,ids=[...new Set(FACT.filter(f=>f.est!=='Cobrada').map(f=>f.cid))],fs=s.cid?FACT.filter(f=>f.cid===+s.cid&&f.est!=='Cobrada').sort((a,b)=>a.ve<b.ve?-1:1):[];
 const k=cbCalc(),niv=s.cid?cbNivel(s.cid):null;
 return`<div class="grid g21"><div>
 <div class="card"><h3>1 · Cliente y comprobantes</h3><div class="fr"><div style="grid-column:span 2"><label>Cliente con honorarios pendientes</label><select data-cchg="cbcli"><option value="">Elegí un cliente…</option>${ids.map(id=>`<option value="${id}" ${+s.cid===id?'selected':''}>${esc(cl(id).n)}</option>`).join('')}</select></div></div>
 ${s.cid?`<div class="tw" style="margin-top:8px"><table><thead><tr><th></th><th>Concepto</th><th>Vence</th><th>Estado</th><th class="r">Importe</th></tr></thead><tbody>${fs.map(f=>`<tr><td><input type="checkbox" data-cchg="cbsel" data-id="${f.id}" ${s.sel.includes(f.id)?'checked':''}></td><td>${esc(f.con)}</td><td>${fd(f.ve)}</td><td>${badge(estF(f),stBadge(estF(f)))}</td><td class="r">${ars(f.imp)}</td></tr>`).join('')}</tbody></table></div>`:`<p class="mut">${ids.length?'Elegí un cliente para ver sus comprobantes.':'No hay honorarios pendientes de cobro.'}</p>`}</div>
 ${s.cid?`<div class="card" style="margin-top:14px"><h3>2 · Beneficios <small class="mut">se aplica uno solo: el mayor</small></h3>
 <div class="benef"><div><small>Nivel del Club</small><b>${niv.ic} ${niv.n}</b><span class="mut">${niv.d?niv.d+'% de descuento':'sin descuento'}</span></div>
 <div><label>Cupón</label><input data-cchg="cbcup" placeholder="Ej.: BIENVENIDA10" value="${esc(s.cup)}" style="text-transform:uppercase"></div></div>
 ${s.cup&&k.err?`<p class="dn" style="margin:8px 0 0">${esc(k.err)}</p>`:''}${k.d?`<p class="up" style="margin:8px 0 0">✔ Se aplica <b>${k.d}%</b> por ${esc(k.win)}${k.dN&&k.dC?' (compiten: gana el mayor)':''}.</p>`:''}</div>`:''}
 ${s.cid?`<div class="card" style="margin-top:14px"><h3>3 · Medio de pago</h3><div class="chips">${CJ.cfg.medios.map(m=>`<button type="button" class="chip2 ${s.medio===m?'on':''}" data-cact="cbmedio" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>
 <label class="chk" style="margin-top:10px"><input type="checkbox" data-cchg="cbmix" ${s.mixto?'checked':''}> Pago mixto: una parte en efectivo y el resto con ${esc(s.medio==='Efectivo'?'otro medio':s.medio)}</label>
 ${s.mixto||s.medio==='Efectivo'?`<div class="fr" style="margin-top:8px">${s.mixto?`<div><label>Parte en efectivo</label><input type="number" min="0" value="${esc(s.ef)}" data-cchg="cbef"></div>`:''}<div><label>Efectivo recibido</label><input type="number" min="0" id="cbRec" data-cinp="cbrec" value="${esc(s.rec)}" placeholder="Para calcular el vuelto"></div><div><label>Vuelto</label><div class="vuelto" id="cbVuelto">${k.vuelto>0?ars(k.vuelto):k.vuelto<0&&k.recibido?'<span class="dn">falta '+ars(-k.vuelto)+'</span>':'—'}</div></div></div>`:''}
 ${s.medio==='Crédito'?`<p class="mut" style="margin:8px 0 0">El crédito suma un recargo del ${CJ.cfg.recCred}% (se cambia en Configuración → Caja).</p>`:''}</div>`:''}
 </div>
 <div><div class="card cbres"><h3>Resumen del cobro</h3>
 <div class="stat"><span>Subtotal (${k.fs.length} comprobante${k.fs.length===1?'':'s'})</span><b>${ars(k.base)}</b></div>
 <div class="stat"><span>Descuento ${k.d?'('+k.d+'% · '+esc(k.win)+')':''}</span><b class="${k.desc?'up':''}">${k.desc?'− '+ars(k.desc):ars(0)}</b></div>
 ${k.recargo?`<div class="stat"><span>Recargo crédito (${CJ.cfg.recCred}%)</span><b>${ars(k.recargo)}</b></div>`:''}
 <div class="tot"><span>Total a cobrar</span><b>${ars(k.total)}</b></div>
 ${k.fs.length?`<p class="mut" style="margin:6px 0 0">Suma ${Math.floor(k.sub/CB.cfg.ptsPor)} punto${Math.floor(k.sub/CB.cfg.ptsPor)===1?'':'s'} al Club.</p>`:''}
 <button class="btn gold pri big" data-cact="cbcobrar" ${k.fs.length?'':'disabled'}>Cobrar ${k.fs.length?ars(k.total):''} <kbd>F12</kbd></button></div></div></div>`;
}
function cjArqueo(ab){
 if(!ab)return`<div class="card" style="max-width:640px"><h3>No hay un turno abierto</h3><p class="mut">El arqueo se hace sobre el turno en curso. Los turnos anteriores están en <b>Historial y sellos</b>.</p><button class="btn gold pri" data-cact="cjabrirm">Abrir la caja</button></div>`;
 const p=cjPorMedio(ab);
 return`<div class="grid g2"><div class="card"><h3>Lo que debería haber</h3><div class="stat"><span>Fondo inicial (efectivo)</span><b>${ars(ab.fondo)}</b></div>${Object.keys(p).map(k=>`<div class="stat"><span>${esc(k)}</span><b>${ars(p[k])}</b></div>`).join('')}<div class="tot"><span>Efectivo esperado en caja</span><b>${ars(cjEsp(ab))}</b></div><p class="disc">El Corte X es un parcial: no cierra el turno. El Corte Z cierra el turno, lo sella y ya no se puede modificar.</p></div>
 <div class="card"><h3>Contá el efectivo</h3><form data-cform="cjcorte"><label>Efectivo contado en caja</label><input type="number" name="c" min="0" required placeholder="${cjEsp(ab)}" id="cjContado" data-cinp="cjdif"><div class="vuelto" id="cjDif" style="margin:8px 0">Ingresá lo contado para ver la diferencia</div><label>Observaciones</label><input name="o" placeholder="Opcional"><p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" name="k" value="X">Corte X · parcial</button><button class="btn gold pri" name="k" value="Z">Corte Z · cerrar el turno</button></p></form></div></div>
 ${ab.cortes.length?`<div class="card" style="margin-top:14px"><h3>Cortes X de este turno</h3><div class="tw"><table><thead><tr><th>Hora</th><th class="r">Esperado</th><th class="r">Contado</th><th class="r">Diferencia</th><th>Observación</th></tr></thead><tbody>${ab.cortes.map(c=>`<tr><td>${hm(c.ts)}</td><td class="r">${ars(c.esp)}</td><td class="r">${ars(c.cont)}</td><td class="r ${c.cont-c.esp?'dn':'up'}">${ars(c.cont-c.esp)}</td><td>${esc(c.o||'')}</td></tr>`).join('')}</tbody></table></div></div>`:''}`;
}
function cjHist(){
 const ts=CJ.turnos.filter(t=>t.cierre).slice().reverse();
 return`<div class="card"><h3>Turnos cerrados <span><button class="btn sm" data-cact="cjverif">🔐 Verificar todos los sellos</button></span></h3>${ts.length?`<div class="tw"><table><thead><tr><th>N°</th><th>Apertura</th><th>Cierre</th><th class="r">Ingresos</th><th class="r">Esperado</th><th class="r">Contado</th><th class="r">Dif.</th><th>Sello SHA-256</th></tr></thead><tbody>${ts.map(t=>`<tr><td>#${t.id}</td><td>${fdh(t.abre)}</td><td>${fdh(t.cierre.ts)}</td><td class="r">${ars(cjIng(t))}</td><td class="r">${ars(t.cierre.esperado)}</td><td class="r">${ars(t.cierre.contado)}</td><td class="r ${t.cierre.dif?'dn':'up'}">${ars(t.cierre.dif)}</td><td><code title="${t.cierre.hash}">${t.cierre.hash.slice(0,14)}…</code> <button class="btn sm" data-cact="cjdet" data-id="${t.id}">Ver</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Todavía no hay turnos cerrados.</p>'}<p class="disc">Cada sello se calcula con el contenido del turno y el sello del turno anterior: si alguien cambia un movimiento viejo, la verificación lo detecta.</p></div>`;
}

/* ---- acciones de la caja ---- */
Object.assign(ACT,{
 cajacobrar(){if(!cjOpen()){S.tab.caja='turno';go('caja');return toast('Primero abrí la caja')}S.tab.caja='cobrar';go('caja')},
 cjabrirm(){S.tab.caja='turno';go('caja')},
 cbmedio(d){S.cb.medio=d.m;if(d.m!=='Efectivo')S.cb.rec='';render()},
 cbcobrar(){
  const ab=cjOpen();if(!ab)return toast('Primero abrí la caja');const k=cbCalc();if(!k.fs.length)return toast('Elegí al menos un comprobante');
  if(k.ef>0&&k.recibido&&k.recibido<k.ef)return toast('El efectivo recibido no alcanza');
  const c=cl(S.cb.cid),ts=Date.now(),con='Honorarios · '+c.n+(k.fs.length>1?' ('+k.fs.length+' comp.)':'');
  k.fs.forEach(f=>{const sh=k.base?Math.round(k.desc*f.imp/k.base):0;f.est='Cobrada';f.cobro={ts,medio:S.cb.medio+(S.cb.mixto?' + Efectivo':''),desc:sh,cobrado:f.imp-sh,cup:k.dC>k.dN&&k.cu?k.cu.cod:''}});
  if(k.ef>0)ab.mov.push({ts,tipo:'ing',medio:'Efectivo',monto:k.ef,con,cid:c.id});
  if(k.resto>0)ab.mov.push({ts,tipo:'ing',medio:S.cb.medio,monto:k.resto+k.recargo,con:con+(k.recargo?' (con recargo)':''),cid:c.id});
  const pts=Math.floor(k.sub/CB.cfg.ptsPor);if(pts>0)CB.mov.push({id:CB.nid++,cid:c.id,ts,pts,con:'Cobro de honorarios',tipo:'cobro'});
  if(k.cu&&k.dC>k.dN){k.cu.usados++;k.cu.por=(k.cu.por||[]).concat(c.id)}
  logA('Cobro registrado: '+c.n+' · '+ars(k.total)+' · '+S.cb.medio);
  const vuelto=k.vuelto>0?k.vuelto:0,txt='Hola '+c.n+', registramos tu pago de '+ars(k.total)+' al Estudio contable VB. ¡Gracias!';
  S.cb={cid:'',sel:[],cup:'',medio:'Efectivo',mixto:false,ef:'',rec:''};save();render();
  modal('Cobro registrado ✔',`<div class="card" style="box-shadow:none"><div class="stat"><span>Cliente</span><b>${esc(c.n)}</b></div><div class="stat"><span>Subtotal</span><b>${ars(k.base)}</b></div>${k.desc?`<div class="stat"><span>Descuento (${esc(k.win)})</span><b class="up">− ${ars(k.desc)}</b></div>`:''}${k.recargo?`<div class="stat"><span>Recargo crédito</span><b>${ars(k.recargo)}</b></div>`:''}<div class="tot"><span>Total cobrado</span><b>${ars(k.total)}</b></div>${vuelto?`<div class="stat"><span>Vuelto a entregar</span><b>${ars(vuelto)}</b></div>`:''}${pts?`<p class="up" style="margin:8px 0 0">+${pts} puntos en el Club</p>`:''}</div><p style="display:flex;gap:8px;margin-top:12px"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel||STEL,txt)}">💬 Enviar comprobante por WhatsApp</a><button class="btn" data-cact="close">Cerrar</button></p><p class="disc">Comprobante interno de demostración, sin validez fiscal.</p>`);
 },
 cjing(){modal('Otro ingreso',`<form data-cform="cjmov" data-t="ing"><div class="fr"><div style="grid-column:span 2"><label>Concepto</label><input name="c" required placeholder="Ej.: consulta puntual"></div><div><label>Importe</label><input type="number" name="m" min="1" required></div><div><label>Medio</label><select name="md">${CJ.cfg.medios.map(m=>`<option>${esc(m)}</option>`).join('')}</select></div></div><p><button class="btn gold pri">Registrar ingreso</button></p></form>`)},
 cjegr(){modal('Retiro o gasto de caja',`<form data-cform="cjmov" data-t="egr"><div class="fr"><div style="grid-column:span 2"><label>Concepto</label><input name="c" required placeholder="Ej.: librería, cadetería, café"></div><div><label>Importe</label><input type="number" name="m" min="1" required></div></div><p class="disc">Sale del efectivo de la caja.</p><p><button class="btn gold pri">Registrar egreso</button></p></form>`)},
 cjverif(){const bad=cjVerify();toast(bad.length?'⚠ Se detectaron cambios en el turno #'+bad.join(', #'):'✔ Todos los sellos son válidos ('+CJ.turnos.filter(t=>t.cierre).length+' turnos)')},
 cjdet(d){const t=CJ.turnos.find(x=>x.id===+d.id);if(!t)return;const ok=!cjVerify().includes(t.id);
  modal('Turno #'+t.id+' · '+fdh(t.abre),`<div class="grid g3">${kpi('Ingresos',ars(cjIng(t)),'','up')}${kpi('Egresos',ars(cjEgr(t)))}${kpi('Diferencia',ars(t.cierre.dif),t.cierre.dif?'revisar':'caja exacta',t.cierre.dif?'dn':'up')}</div><div class="tw" style="margin-top:12px;max-height:260px"><table><thead><tr><th>Hora</th><th>Concepto</th><th>Medio</th><th class="r">Importe</th></tr></thead><tbody>${t.mov.map(m=>`<tr><td>${hm(m.ts)}</td><td>${esc(m.con)}</td><td>${esc(m.medio)}</td><td class="r">${m.tipo==='egr'?'− ':''}${ars(m.monto)}</td></tr>`).join('')}</tbody></table></div><p class="disc"><b>Sello:</b> <code>${t.cierre.hash}</code><br><b>Sello anterior:</b> <code>${t.cierre.prev}</code><br>${ok?'<span class="up">✔ Verificado: el contenido no cambió.</span>':'<span class="dn">⚠ El contenido no coincide con el sello.</span>'}</p>`)}
});
Object.assign(CHG,{
 cbcli(v){S.cb={cid:v,sel:v?FACT.filter(f=>f.cid===+v&&f.est!=='Cobrada').sort((a,b)=>a.ve<b.ve?-1:1).slice(0,1).map(f=>f.id):[],cup:'',medio:'Efectivo',mixto:false,ef:'',rec:''};render()},
 cbsel(v,el){const id=+el.dataset.id,i=S.cb.sel.indexOf(id);if(el.checked&&i<0)S.cb.sel.push(id);if(!el.checked&&i>=0)S.cb.sel.splice(i,1);render()},
 cbcup(v){S.cb.cup=String(v||'').trim().toUpperCase();render()},
 cbmix(v,el){S.cb.mixto=el.checked;if(el.checked&&S.cb.medio==='Efectivo')S.cb.medio='Transferencia';render()},
 cbef(v){S.cb.ef=v;render()}
});
Object.assign(INP,{
 cbrec(v){S.cb.rec=v;const k=cbCalc(),e=$('#cbVuelto');if(e)e.innerHTML=k.vuelto>0?ars(k.vuelto):k.vuelto<0&&k.recibido?'<span class="dn">falta '+ars(-k.vuelto)+'</span>':'—'},
 cjdif(v){const ab=cjOpen(),e=$('#cjDif');if(!ab||!e)return;if(v===''){e.textContent='Ingresá lo contado para ver la diferencia';e.className='vuelto';return}const dif=+v-cjEsp(ab);e.innerHTML=dif===0?'<span class="up">✔ Caja exacta</span>':dif>0?'<span class="warn-t">Sobran '+ars(dif)+'</span>':'<span class="dn">Faltan '+ars(-dif)+'</span>'}
});
Object.assign(FRM,{
 cjabrir(f){if(cjOpen())return toast('Ya hay un turno abierto');CJ.turnos.push({id:CJ.nid++,abre:Date.now(),user:f.get('u'),fondo:Math.max(0,+f.get('f')||0),mov:[],estado:'abierto',cortes:[]});logA('Caja abierta · fondo '+ars(+f.get('f')));toast('Caja abierta ✔');save();render()},
 cjmov(f,form){const ab=cjOpen();if(!ab)return;const t=form.dataset.t,m=+f.get('m');if(!(m>0))return;const md=t==='egr'?'Efectivo':f.get('md');if(t==='egr'&&m>cjEsp(ab)){return toast('No hay tanto efectivo en la caja ('+ars(cjEsp(ab))+')')}ab.mov.push({ts:Date.now(),tipo:t,medio:md,monto:m,con:f.get('c')});logA((t==='egr'?'Egreso':'Ingreso')+' de caja: '+f.get('c')+' · '+ars(m));closeModal();toast('Registrado ✔');save();render()},
 cjcorte(f,form){const ab=cjOpen();if(!ab)return;const c=+f.get('c');if(isNaN(c)||f.get('c')==='')return toast('Ingresá el efectivo contado');
  const esp=cjEsp(ab);
  if(window._cjk==='Z'){cjSealZ(ab,c,Date.now());logA('Corte Z · turno #'+ab.id+' · diferencia '+ars(c-esp));window._cjk='';S.tab.caja='hist';save(true);toast('Turno cerrado y sellado ✔');render();return}
  ab.cortes.push({ts:Date.now(),esp,cont:c,o:f.get('o')});logA('Corte X · diferencia '+ars(c-esp));window._cjk='';save();toast('Corte X registrado');render()}
});
document.addEventListener('click',e=>{const b=e.target.closest('form[data-cform="cjcorte"] button[name=k]');if(b)window._cjk=b.value},true);

/* ===== V28 · B · EQUIPO Y RR HH + CLUB DE CLIENTES (fidelización) ===== */
RH.cfg.inicio=RH.cfg.inicio||'08:00';
const rhLeg=id=>RH.leg.find(l=>l.id===+id)||{n:'—'};
const rhAnios=l=>Math.max(0,Math.floor((TODAY-pd(l.ingreso))/(365.25*864e5)));
const rhDay=(lid,off)=>{const a=tsAt(off,0),b=a+864e5;return RH.fich.filter(f=>f.lid===lid&&f.ts>=a&&f.ts<b).sort((x,y)=>x.ts-y.ts)};
function rhHoras(lid,off){const fs=rhDay(lid,off);let ms=0,ent=null;fs.forEach(f=>{if(f.tipo==='in')ent=f.ts;else if(ent!=null){ms+=f.ts-ent;ent=null}});if(ent!=null&&off===0)ms+=Date.now()-ent;return ms/36e5}
function rhEstado(lid){const fs=rhDay(lid,0);if(!fs.length)return{k:'ausente',t:'Sin fichar',b:'warn'};const u=fs[fs.length-1];return u.tipo==='in'?{k:'presente',t:'En el estudio',b:'ok'}:{k:'salio',t:'Ya salió',b:'info'}}
function rhTarde(lid,off){const fs=rhDay(lid,off).filter(f=>f.tipo==='in');if(!fs.length)return 0;const[h,m]=RH.cfg.inicio.split(':').map(Number),lim=tsAt(off,h,m)+RH.cfg.tol*6e4;return Math.max(0,Math.round((fs[0].ts-lim)/6e4))}
const rhHs=h=>{const t=Math.round(h*60);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' h'};
const rhVence=d=>{if(!d)return{t:'Sin vencimiento',b:'info',n:99999};const n=Math.round((pd(d)-TODAY)/864e5);return n<0?{t:'Vencido hace '+(-n)+' d',b:'bad',n}:n<=30?{t:'Vence en '+n+' d',b:'warn',n}:{t:'Vigente',b:'ok',n}};
const rhDiasHab=(a,b)=>{let n=0;for(let d=pd(a);d<=pd(b);d=addD(d,1))if(d.getDay()>0&&d.getDay()<6)n++;return n};
const rhPorVencer=()=>RH.docs.filter(d=>{const v=rhVence(d.ve);return v.b==='warn'||v.b==='bad'});
const rhNomina=l=>{const ant=Math.round(l.basico*0.01*rhAnios(l)),pres=Math.round(l.basico*0.0833),bruto=l.basico+ant+pres,desc=Math.round(bruto*.17),neto=bruto-desc,contrib=Math.round(bruto*.24);return{ant,pres,bruto,desc,neto,contrib,costo:bruto+contrib}};

V.equipo=()=>{
 modEnsure();const t=S.tab.equipo,act=RH.leg.filter(l=>l.est==='Activo'),pres=act.filter(l=>rhEstado(l.id).k==='presente').length,lp=RH.lic.filter(x=>x.est==='Pendiente').length,dv=rhPorVencer().length;
 const tabs=tabsH('equipo',[['legajos','Legajos'],['fichaje','Fichaje'],['lic','Licencias y vacaciones',lp||''],['docs','Documentos y vencimientos',dv||''],['nomina','Nómina interna']]);
 let b='';
 if(t==='legajos')b=`<div class="grid g4" style="margin-bottom:14px">${kpi('Personas activas',act.length,'en el equipo')}${kpi('En el estudio ahora',pres,'de '+act.length,'up')}${kpi('Licencias por aprobar',lp,lp?'esperan respuesta':'al día',lp?'dn':'up')}${kpi('Documentos a revisar',dv,dv?'vencen o vencieron':'todo vigente',dv?'dn':'up')}</div>
 <div class="card"><h3>Legajos <button class="btn gold pri sm" data-cact="legnew">+ Nuevo legajo</button></h3><div class="tw"><table><thead><tr><th>Persona</th><th>Cargo</th><th>Ingreso</th><th>Jornada</th><th class="r">Vacaciones</th><th>Estado</th><th></th></tr></thead><tbody>${RH.leg.map(l=>`<tr><td><b>${esc(l.n)}</b><br><small class="mut">${esc(l.mat&&l.mat!=='—'?l.mat:'')}</small></td><td>${esc(l.rol)}</td><td>${fd(l.ingreso)}<br><small class="mut">${rhAnios(l)} año${rhAnios(l)===1?'':'s'}</small></td><td>${l.jornada} h</td><td class="r">${l.vac} días</td><td>${badge(esc(l.est),l.est==='Activo'?'ok':'warn')}</td><td><button class="btn sm" data-cact="legver" data-id="${l.id}">Abrir legajo</button></td></tr>`).join('')}</tbody></table></div></div>`;
 if(t==='fichaje')b=rhFichaje();
 if(t==='lic')b=`<div class="card"><h3>Licencias y vacaciones <button class="btn gold pri sm" data-cact="licnew">+ Nueva solicitud</button></h3><p class="disc" style="margin-top:0">Hasta 2 días las aprueba el responsable; de 3 a 5, administración; más de 5, la titular. Al aprobar vacaciones se descuentan del saldo.</p>${RH.lic.length?`<div class="tw"><table><thead><tr><th>Persona</th><th>Tipo</th><th>Desde</th><th>Hasta</th><th class="r">Días</th><th>Aprueba</th><th>Estado</th><th></th></tr></thead><tbody>${RH.lic.slice().sort((a,b)=>a.est==='Pendiente'?-1:b.est==='Pendiente'?1:a.desde<b.desde?1:-1).map(x=>`<tr><td><b>${esc(rhLeg(x.lid).n)}</b>${x.nota?`<br><small class="mut">${esc(x.nota)}</small>`:''}</td><td>${esc(x.tipo)}</td><td>${fd(x.desde)}</td><td>${fd(x.hasta)}</td><td class="r">${x.dias}</td><td>${x.dias<=2?'Responsable':x.dias<=5?'Administración':'Titular'}</td><td>${badge(x.est,x.est==='Aprobada'?'ok':x.est==='Rechazada'?'bad':'warn')}</td><td>${x.est==='Pendiente'&&S.role==='admin'?`<button class="btn sm ok" data-cact="licok" data-id="${x.id}">Aprobar</button> <button class="btn sm bad" data-cact="licno" data-id="${x.id}">Rechazar</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Sin solicitudes.</p>'}</div>
 <div class="card" style="margin-top:14px"><h3>Saldo de vacaciones</h3><div class="grid g3">${RH.leg.filter(l=>l.est==='Activo').map(l=>`<div class="mini"><b>${esc(l.n)}</b><div class="pbar"><i style="width:${Math.min(100,l.vac/RH.cfg.vacBase*100)}%"></i></div><small class="mut">${l.vac} días disponibles</small></div>`).join('')}</div></div>`;
 if(t==='docs')b=`<div class="card"><h3>Documentos y vencimientos <button class="btn gold pri sm" data-cact="docnew">+ Documento</button></h3><div class="tw"><table><thead><tr><th>Persona</th><th>Documento</th><th>Vencimiento</th><th>Estado</th><th></th></tr></thead><tbody>${RH.docs.slice().sort((a,b)=>rhVence(a.ve).n-rhVence(b.ve).n).map(d=>{const v=rhVence(d.ve);return`<tr><td><b>${esc(rhLeg(d.lid).n)}</b></td><td>${esc(d.n)}</td><td>${d.ve?fd(d.ve):'—'}</td><td>${badge(v.t,v.b)}</td><td><button class="btn sm" data-cact="docdel" data-id="${d.id}">Quitar</button></td></tr>`}).join('')||'<tr><td colspan="5" class="mut">Sin documentos cargados.</td></tr>'}</tbody></table></div></div>`;
 if(t==='nomina'){const L=RH.leg.filter(l=>l.est==='Activo'),T=L.map(rhNomina);
  b=`<div class="grid g4" style="margin-bottom:14px">${kpi('Sueldos brutos',ars(sum(T.map(x=>x.bruto))),MESES[TODAY.getMonth()])}${kpi('Descuentos del empleado',ars(sum(T.map(x=>x.desc))),'17%')}${kpi('Neto a pagar',ars(sum(T.map(x=>x.neto))),'','up')}${kpi('Costo laboral total',ars(sum(T.map(x=>x.costo))),'con contribuciones 24%')}</div>
  <div class="card"><h3>Nómina interna · ${MESES[TODAY.getMonth()]} ${TODAY.getFullYear()} <button class="btn sm" data-cact="nomcsv">⬇ Descargar CSV</button></h3><div class="tw"><table><thead><tr><th>Persona</th><th class="r">Básico</th><th class="r">Antigüedad</th><th class="r">Presentismo</th><th class="r">Bruto</th><th class="r">Descuentos</th><th class="r">Neto</th></tr></thead><tbody>${L.map((l,i)=>`<tr><td><b>${esc(l.n)}</b></td><td class="r">${ars(l.basico)}</td><td class="r">${ars(T[i].ant)}</td><td class="r">${ars(T[i].pres)}</td><td class="r">${ars(T[i].bruto)}</td><td class="r dn">− ${ars(T[i].desc)}</td><td class="r"><b>${ars(T[i].neto)}</b></td></tr>`).join('')}</tbody></table></div><p class="disc">Estimación de demostración: antigüedad 1% por año, presentismo 8,33% y descuentos del 17% (jubilación, Ley 19.032 y obra social). No reemplaza la liquidación según el convenio colectivo.</p></div>`}
 return`<div class="ph"><div><h1>Equipo y RR HH</h1><p>Legajos, fichaje, licencias con aprobación, documentos con vencimiento y nómina del propio estudio.</p></div></div>${tabs}${b}`;
};
function rhFichaje(){
 const L=RH.leg.filter(l=>l.est==='Activo'),dias=[-4,-3,-2,-1,0].map(o=>({o,d:addD(TODAY,o)})).filter(x=>x.d.getDay()>0&&x.d.getDay()<6);
 return`<div class="grid g21"><div class="card"><h3>Estado de hoy · ${fd(TODAYISO)}</h3><div class="tw"><table><thead><tr><th>Persona</th><th>Estado</th><th>Entrada</th><th>Salida</th><th class="r">Horas</th></tr></thead><tbody>${L.map(l=>{const e=rhEstado(l.id),fs=rhDay(l.id,0),i=fs.find(f=>f.tipo==='in'),o=fs.slice().reverse().find(f=>f.tipo==='out'),tarde=rhTarde(l.id,0);return`<tr><td><b>${esc(l.n)}</b></td><td>${badge(e.t,e.b)}${tarde?` <span class="badge b-warn">${tarde} min tarde</span>`:''}</td><td>${i?hm(i.ts):'—'}</td><td>${o?hm(o.ts):'—'}</td><td class="r">${fs.length?rhHs(rhHoras(l.id,0)):'—'}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="card"><h3>Fichar</h3><form data-cform="fichar"><label>Persona</label><select name="l">${L.map(l=>`<option value="${l.id}">${esc(l.n)}</option>`).join('')}</select><label style="margin-top:8px">PIN personal</label><input name="p" type="password" inputmode="numeric" maxlength="6" placeholder="4 dígitos" required autocomplete="off"><p class="disc">Demo: el PIN de cada persona es su número de legajo repetido (1111, 2222…). Métodos previstos: PIN, QR del celular y geocerca.</p><p><button class="btn gold pri" style="width:100%">Fichar ingreso / egreso</button></p></form></div></div>
 <div class="card" style="margin-top:14px"><h3>Horas de la semana</h3><div class="tw"><table><thead><tr><th>Persona</th>${dias.map(x=>`<th class="r">${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][x.d.getDay()]} ${x.d.getDate()}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>${L.map(l=>{const hs=dias.map(x=>rhHoras(l.id,x.o));return`<tr><td><b>${esc(l.n)}</b></td>${hs.map((h,i)=>`<td class="r ${rhTarde(l.id,dias[i].o)?'warn-t':''}">${h?rhHs(h):'—'}</td>`).join('')}<td class="r"><b>${rhHs(sum(hs))}</b></td></tr>`}).join('')}</tbody></table></div><p class="disc">Entrada esperada ${RH.cfg.inicio} con tolerancia de ${RH.cfg.tol} min (se cambia en Configuración → RR HH). Los días con tardanza se marcan en ámbar.</p></div>`;
}
Object.assign(ACT,{
 legnew(){modal('Nuevo legajo',legForm({}))},
 legver(d){modal('Legajo · '+rhLeg(d.id).n,legForm(rhLeg(d.id)))},
 licnew(){modal('Nueva solicitud',`<form data-cform="licnew"><div class="fr"><div><label>Persona</label><select name="l">${RH.leg.filter(l=>l.est==='Activo').map(l=>`<option value="${l.id}">${esc(l.n)}</option>`).join('')}</select></div><div><label>Tipo</label><select name="t">${['Vacaciones','Enfermedad','Estudio','Trámite personal','Otra'].map(x=>`<option>${x}</option>`).join('')}</select></div></div><div class="fr"><div><label>Desde</label><input type="date" name="d" value="${TODAYISO}" required></div><div><label>Hasta</label><input type="date" name="h" value="${TODAYISO}" required></div></div><label>Nota</label><input name="n"><p><button class="btn gold pri">Enviar solicitud</button></p></form>`)},
 licok(d){const x=RH.lic.find(l=>l.id===+d.id),p=rhLeg(x.lid);if(x.tipo==='Vacaciones'){if(p.vac<x.dias)return toast(p.n+' sólo tiene '+p.vac+' días de saldo');p.vac-=x.dias}x.est='Aprobada';logA('Licencia aprobada: '+p.n+' · '+x.tipo+' · '+x.dias+' días');save();toast('Licencia aprobada ✔');render()},
 licno(d){const x=RH.lic.find(l=>l.id===+d.id);x.est='Rechazada';logA('Licencia rechazada: '+rhLeg(x.lid).n);save();render()},
 docnew(){modal('Nuevo documento',`<form data-cform="docnew"><div class="fr"><div><label>Persona</label><select name="l">${RH.leg.map(l=>`<option value="${l.id}">${esc(l.n)}</option>`).join('')}</select></div><div style="grid-column:span 2"><label>Documento</label><input name="n" required placeholder="Ej.: Matrícula, seguro, curso"></div></div><label>Vencimiento (opcional)</label><input type="date" name="v"><p><button class="btn gold pri">Guardar</button></p></form>`)},
 docdel(d){const i=RH.docs.findIndex(x=>x.id===+d.id);if(i>=0)RH.docs.splice(i,1);save();render()},
 nomcsv(){const L=RH.leg.filter(l=>l.est==='Activo'),rows=[['Persona','Básico','Antigüedad','Presentismo','Bruto','Descuentos','Neto','Contribuciones','Costo total']].concat(L.map(l=>{const n=rhNomina(l);return[l.n,l.basico,n.ant,n.pres,n.bruto,n.desc,n.neto,n.contrib,n.costo]}));const b=new Blob(['﻿'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='nomina-interna-'+TODAYISO.slice(0,7)+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)}
});
function legForm(l){const n=!l.id;return`<form data-cform="legsave"><input type="hidden" name="id" value="${l.id||''}"><div class="fr"><div style="grid-column:span 2"><label>Nombre y apellido</label><input name="n" value="${esc(l.n||'')}" required></div><div><label>Estado</label><select name="e">${['Activo','Licencia','Baja'].map(x=>`<option ${l.est===x?'selected':''}>${x}</option>`).join('')}</select></div></div><div class="fr"><div style="grid-column:span 2"><label>Cargo</label><input name="r" value="${esc(l.rol||'')}" required></div><div><label>Matrícula</label><input name="m" value="${esc(l.mat&&l.mat!=='—'?l.mat:'')}"></div></div><div class="fr"><div><label>Ingreso</label><input type="date" name="i" value="${l.ingreso||TODAYISO}" required></div><div><label>Sueldo básico</label><input type="number" name="b" min="0" value="${l.basico||0}"></div><div><label>Jornada (h)</label><input type="number" name="j" min="1" max="12" value="${l.jornada||8}"></div></div><div class="fr"><div><label>PIN de fichaje</label><input name="p" maxlength="6" value="${esc(l.pin||'')}" placeholder="4 dígitos"></div><div><label>Vacaciones (días de saldo)</label><input type="number" name="v" min="0" value="${l.vac!=null?l.vac:RH.cfg.vacBase}"></div></div><p><button class="btn gold pri">${n?'Crear legajo':'Guardar cambios'}</button></p></form>`}
Object.assign(FRM,{
 legsave(f){const id=+f.get('id'),o={n:f.get('n').trim(),rol:f.get('r').trim(),mat:f.get('m').trim()||'—',ingreso:f.get('i'),basico:+f.get('b')||0,jornada:+f.get('j')||8,pin:f.get('p')||'0000',vac:+f.get('v')||0,est:f.get('e')||'Activo'};if(id){Object.assign(rhLeg(id),o)}else RH.leg.push(Object.assign({id:RH.nid++},o));logA('Legajo '+(id?'actualizado':'creado')+': '+o.n);closeModal();save();toast('Legajo guardado ✔');render()},
 licnew(f){const d=f.get('d'),h=f.get('h');if(h<d)return toast('La fecha final es anterior a la inicial');const dias=Math.max(1,rhDiasHab(d,h));RH.lic.push({id:RH.nid++,lid:+f.get('l'),tipo:f.get('t'),desde:d,hasta:h,dias,est:'Pendiente',nota:f.get('n')});logA('Solicitud de licencia: '+rhLeg(f.get('l')).n);closeModal();save();toast('Solicitud enviada ✔');render()},
 docnew(f){RH.docs.push({id:RH.nid++,lid:+f.get('l'),n:f.get('n'),k:'doc',ve:f.get('v')||''});closeModal();save();toast('Documento guardado ✔');render()},
 fichar(f){const l=rhLeg(f.get('l'));if(String(f.get('p')).trim()!==String(l.pin))return toast('PIN incorrecto');const e=rhEstado(l.id),tipo=e.k==='presente'?'out':'in';RH.fich.push({lid:l.id,ts:Date.now(),tipo,via:'PIN'});logA('Fichaje '+(tipo==='in'?'de ingreso':'de egreso')+': '+l.n);save();toast((tipo==='in'?'Ingreso':'Egreso')+' registrado: '+l.n+' · '+hm(Date.now()));render()}
});

/* ===================== CLUB DE CLIENTES ===================== */
const cbAniv=c=>{const m=(c.id*5)%12,d=((c.id*7)%27)+1,y=TODAY.getFullYear();let x=new Date(y,m,d);if(x<TODAY)x=new Date(y+1,m,d);return{f:x,n:Math.round((x-TODAY)/864e5),a:Math.max(1,x.getFullYear()-(y-1-(c.id%9)))}};
const bar=(v,mx)=>`<div class="pbar"><i style="width:${Math.min(100,mx?v/mx*100:0)}%"></i></div>`;
V.club=()=>{
 modEnsure();const t=S.tab.club,mes=TODAYISO.slice(0,7);
 const tabs=tabsH('club',[['resumen','Resumen'],['socios','Socios'],['niveles','Niveles y puntos'],['cup','Cupones y premios'],['ref','Referidos y aniversarios',CB.ref.filter(r=>r.est==='Pendiente').length||'']]);
 let b='';
 if(t==='resumen'){const cnt={};CB.cfg.niveles.forEach(n=>cnt[n.n]=0);CL.forEach(c=>cnt[cbNivel(c.id).n]++);
  const circ=sum(CL.map(c=>cbPts(c.id))),canj=CB.mov.filter(m=>m.tipo==='canje'&&new Date(m.ts).toISOString().slice(0,7)===mes).length,aho=sum(FACT.filter(f=>f.cobro&&new Date(f.cobro.ts).toISOString().slice(0,7)===mes).map(f=>f.cobro.desc||0));
  const top=CL.map(c=>({c,p:cbPts(c.id)})).sort((a,b)=>b.p-a.p).slice(0,5);chartDonut('cbd',Object.keys(cnt),Object.values(cnt));
  b=`<div class="grid g4" style="margin-bottom:14px">${kpi('Socios',CL.length,'clientes del Club')}${kpi('Puntos en circulación',num(circ),'1 punto cada '+ars(CB.cfg.ptsPor))}${kpi('Canjes del mes',canj,'premios entregados')}${kpi('Descuentos otorgados',ars(aho),'este mes')}</div>
  <div class="grid g2"><div class="card"><h3>Socios por nivel</h3>${CL.length?`<canvas id="cbd" data-h="200"></canvas>`:'<p class="mut">Cuando cargues clientes aparecen acá.</p>'}<div class="list">${CB.cfg.niveles.map(n=>`<div><div class="g"><span>${n.ic} ${n.n} <small class="mut">desde ${num(n.min)} pts · ${n.d}% desc.</small></span><b>${cnt[n.n]}</b></div></div>`).join('')}</div></div>
  <div class="card"><h3>Mejores socios</h3>${top.map(x=>{const n=cbNivel(x.c.id);return`<div class="mini"><div class="g"><b>${esc(x.c.n)}</b><span>${n.ic} ${n.n} · ${num(x.p)} pts</span></div>${bar(x.p,top[0].p)}</div>`}).join('')||'<p class="mut">Sin socios todavía.</p>'}<p class="disc">Un solo beneficio por cobro: si el cliente tiene descuento de nivel y además un cupón, se aplica el mayor.</p></div></div>`}
 if(t==='socios')b=`<div class="card"><h3>Socios del Club</h3><div class="tw"><table><thead><tr><th>Cliente</th><th>Nivel</th><th class="r">Puntos</th><th>Próximo nivel</th><th></th></tr></thead><tbody>${CL.map(c=>{const n=cbNivel(c.id),s=cbSig(c.id),p=cbPts(c.id);return`<tr><td><b>${esc(c.n)}</b><br><small class="mut">${esc(c.tipo)}</small></td><td>${badge(n.ic+' '+n.n,'gold')}</td><td class="r"><b>${num(p)}</b></td><td style="min-width:150px">${s?`${bar(p-n.min,s.min-n.min)}<small class="mut">${num(s.min-p)} pts para ${s.n}</small>`:'<small class="up">Nivel máximo</small>'}</td><td><button class="btn sm" data-cact="cbver" data-id="${c.id}">Ver ficha</button></td></tr>`}).join('')||'<tr><td colspan="5" class="mut">Todavía no hay clientes en la cartera.</td></tr>'}</tbody></table></div></div>`;
 if(t==='niveles')b=`<div class="card" style="max-width:860px"><h3>Niveles del Club</h3><form data-cform="cbniv"><div class="fr"><div><label>Un punto cada (pesos de honorarios cobrados)</label><input type="number" name="pp" min="1" value="${CB.cfg.ptsPor}"></div></div><div class="tw" style="margin-top:10px"><table><thead><tr><th>Nivel</th><th>Desde (puntos)</th><th>Descuento %</th><th>Beneficios</th></tr></thead><tbody>${CB.cfg.niveles.map((n,i)=>`<tr><td><b>${n.ic} ${esc(n.n)}</b></td><td><input type="number" name="m${i}" min="0" value="${n.min}" ${i===0?'readonly':''} style="width:110px"></td><td><input type="number" name="d${i}" min="0" max="50" step="0.5" value="${n.d}" style="width:80px"></td><td><input name="b${i}" value="${esc(n.b)}"></td></tr>`).join('')}</tbody></table></div><p><button class="btn gold pri">Guardar niveles</button></p></form><p class="disc">El nivel de cada cliente sube solo con sus puntos y el descuento se aplica al cobrar honorarios desde Caja y cobros.</p></div>`;
 if(t==='cup')b=`<div class="grid g2"><div class="card"><h3>Cupones</h3>${CB.cup.length?`<div class="tw"><table><thead><tr><th>Código</th><th class="r">Desc.</th><th>Vence</th><th class="r">Usos</th><th></th></tr></thead><tbody>${CB.cup.map(c=>`<tr><td><b>${esc(c.cod)}</b><br><small class="mut">${esc(c.nota||'')}</small></td><td class="r">${c.d}%</td><td>${c.ve?fd(c.ve):'—'}</td><td class="r">${c.usados}${c.max?' / '+c.max:''}</td><td><button class="btn sm ${c.on?'ok':''}" data-cact="cuptog" data-id="${c.id}">${c.on?'Activo':'Pausado'}</button> <button class="btn sm" data-cact="cupdel" data-id="${c.id}">✕</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Sin cupones.</p>'}
  <form data-cform="cupnew" style="margin-top:12px"><div class="fr"><div><label>Código</label><input name="c" required style="text-transform:uppercase" placeholder="VERANO10"></div><div><label>Descuento %</label><input type="number" name="d" min="1" max="50" required></div><div><label>Vence</label><input type="date" name="v"></div></div><div class="fr"><div><label>Usos máximos (0 = sin límite)</label><input type="number" name="x" min="0" value="0"></div><div style="grid-column:span 2"><label>Nota</label><input name="n"></div></div><label class="chk"><input type="checkbox" name="u" checked> Un uso por cliente</label><p><button class="btn gold pri">Crear cupón</button></p></form></div>
  <div class="card"><h3>Premios para canjear</h3>${CB.pre.length?`<div class="list">${CB.pre.map(p=>`<div><div class="g"><span><b>${esc(p.n)}</b><br><small class="mut">${num(p.pts)} puntos</small></span><span><button class="btn sm ${p.on?'ok':''}" data-cact="pretog" data-id="${p.id}">${p.on?'Activo':'Pausado'}</button> <button class="btn sm" data-cact="predel" data-id="${p.id}">✕</button></span></div></div>`).join('')}</div>`:'<p class="mut">Sin premios.</p>'}
  <form data-cform="prenew" style="margin-top:12px"><div class="fr"><div style="grid-column:span 2"><label>Premio</label><input name="n" required placeholder="Ej.: Revisión de balance sin cargo"></div><div><label>Puntos</label><input type="number" name="p" min="1" required></div></div><p><button class="btn gold pri">Agregar premio</button></p></form></div></div>`;
 if(t==='ref'){const an=CL.map(c=>Object.assign({c},cbAniv(c))).filter(x=>x.n<=45).sort((a,b)=>a.n-b.n);
  b=`<div class="grid g2"><div class="card"><h3>Referidos</h3>${CB.ref.length?`<div class="tw"><table><thead><tr><th>Quién recomendó</th><th>Recomendado</th><th>Estado</th><th></th></tr></thead><tbody>${CB.ref.map(r=>`<tr><td>${esc(cl(r.de).n)}</td><td><b>${esc(r.nombre)}</b></td><td>${badge(r.est,r.est==='Acreditado'?'ok':'warn')}</td><td>${r.est==='Pendiente'?`<button class="btn sm ok" data-cact="refok" data-id="${r.id}">Acreditar +300</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Sin referidos.</p>'}
  <form data-cform="refnew" style="margin-top:12px"><div class="fr"><div><label>Lo recomendó</label><select name="c">${CL.map(c=>`<option value="${c.id}">${esc(c.n)}</option>`).join('')}</select></div><div><label>Nombre del recomendado</label><input name="n" required></div><div><label>WhatsApp</label><input name="t" inputmode="numeric" placeholder="549387…"></div></div><p><button class="btn gold pri">Registrar referido</button></p></form><p class="disc">Cuando el recomendado se convierte en cliente, acreditás 300 puntos a quien lo recomendó.</p></div>
  <div class="card"><h3>Aniversarios como cliente <small class="mut">próximos 45 días</small></h3>${an.length?`<div class="list">${an.map(x=>`<div><div class="g"><span><b>${esc(x.c.n)}</b><br><small class="mut">${x.a} año${x.a===1?'':'s'} con el estudio · ${x.n===0?'hoy':'en '+x.n+' d'}</small></span><a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(x.c.tel||STEL,'¡Hola! Hoy cumplimos '+x.a+' año'+(x.a===1?'':'s')+' trabajando juntos. Gracias por confiar en el Estudio contable VB.')}">💬 Saludar</a></div></div>`).join('')}</div>`:'<p class="mut">No hay aniversarios próximos.</p>'}</div></div>`}
 return`<div class="ph"><div><h1>Club de clientes</h1><p>Puntos por honorarios cobrados, niveles con descuento, cupones, premios, referidos y aniversarios.</p></div></div>${tabs}${b}`;
};
Object.assign(ACT,{
 cbver(d){const c=cl(d.id),n=cbNivel(c.id),s=cbSig(c.id),p=cbPts(c.id),hist=CB.mov.filter(m=>m.cid===c.id).sort((a,b)=>b.ts-a.ts);
  modal('Socio · '+esc(c.n),`<div class="grid g3">${kpi('Nivel',n.ic+' '+n.n,n.d+'% de descuento')}${kpi('Puntos',num(p),s?num(s.min-p)+' para '+s.n:'nivel máximo')}${kpi('Aniversario',fd(iso(cbAniv(c).f)),'como cliente')}</div><p class="mut" style="margin:10px 0">${esc(n.b)}</p>
  <form data-cform="cbajuste" class="card" style="box-shadow:none;margin:10px 0"><input type="hidden" name="c" value="${c.id}"><div class="fr"><div><label>Acción</label><select name="a"><option value="suma">Sumar puntos</option><option value="resta">Restar puntos</option>${CB.pre.filter(x=>x.on).map(x=>`<option value="pre:${x.id}">Canjear: ${esc(x.n)} (${num(x.pts)} pts)</option>`).join('')}</select></div><div><label>Puntos (si suma o resta)</label><input type="number" name="p" min="1" value="100"></div><div><label>Motivo</label><input name="m" placeholder="Opcional"></div></div><p style="margin:0"><button class="btn gold pri sm">Aplicar</button> <a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(c.tel||STEL,'Hola '+c.n+', tenés '+num(p)+' puntos en el Club del Estudio contable VB ('+n.n+').')}">💬 Avisar por WhatsApp</a></p></form>
  <h3 style="margin:10px 0 6px">Movimientos</h3><div class="tw" style="max-height:240px"><table><thead><tr><th>Fecha</th><th>Concepto</th><th class="r">Puntos</th></tr></thead><tbody>${hist.map(m=>`<tr><td>${fdh(m.ts)}</td><td>${esc(m.con)}</td><td class="r ${m.pts<0?'dn':'up'}">${m.pts>0?'+':''}${num(m.pts)}</td></tr>`).join('')||'<tr><td colspan="3" class="mut">Sin movimientos.</td></tr>'}</tbody></table></div>`)},
 cuptog(d){const c=CB.cup.find(x=>x.id===+d.id);c.on=!c.on;save();render()},
 cupdel(d){const i=CB.cup.findIndex(x=>x.id===+d.id);if(i>=0)CB.cup.splice(i,1);save();render()},
 pretog(d){const c=CB.pre.find(x=>x.id===+d.id);c.on=!c.on;save();render()},
 predel(d){const i=CB.pre.findIndex(x=>x.id===+d.id);if(i>=0)CB.pre.splice(i,1);save();render()},
 refok(d){const r=CB.ref.find(x=>x.id===+d.id);r.est='Acreditado';CB.mov.push({id:CB.nid++,cid:r.de,ts:Date.now(),pts:300,con:'Referido acreditado: '+r.nombre,tipo:'ref'});logA('Referido acreditado: '+r.nombre);save();toast('+300 puntos para '+cl(r.de).n);render()}
});
Object.assign(FRM,{
 cbniv(f){CB.cfg.ptsPor=Math.max(1,+f.get('pp')||1000);let prev=-1;CB.cfg.niveles.forEach((n,i)=>{n.min=i===0?0:Math.max(prev+1,+f.get('m'+i)||0);n.d=Math.max(0,+f.get('d'+i)||0);n.b=f.get('b'+i)||n.b;prev=n.min});logA('Niveles del Club actualizados');save();toast('Niveles guardados ✔');render()},
 cupnew(f){const cod=String(f.get('c')).trim().toUpperCase();if(!cod)return;if(CB.cup.some(c=>c.cod===cod))return toast('Ya existe ese código');CB.cup.push({id:CB.nid++,cod,d:+f.get('d'),ve:f.get('v')||'',max:+f.get('x')||0,usados:0,uno:!!f.get('u'),por:[],on:true,nota:f.get('n')||''});save();toast('Cupón creado ✔');render()},
 prenew(f){CB.pre.push({id:CB.nid++,n:f.get('n'),pts:+f.get('p'),on:true});save();toast('Premio agregado ✔');render()},
 refnew(f){CB.ref.push({id:CB.nid++,de:+f.get('c'),nombre:f.get('n'),tel:f.get('t')||'',est:'Pendiente',ts:Date.now()});save();toast('Referido registrado ✔');render()},
 cbajuste(f){const cid=+f.get('c'),a=f.get('a'),p=Math.abs(+f.get('p')||0),m=f.get('m')||'';let pts=0,con='';
  if(a==='suma'){pts=p;con='Ajuste a favor'+(m?': '+m:'')}else if(a==='resta'){pts=-p;con='Ajuste en contra'+(m?': '+m:'')}else{const pr=CB.pre.find(x=>x.id===+a.split(':')[1]);if(!pr)return;if(cbPts(cid)<pr.pts)return toast('No alcanzan los puntos ('+num(cbPts(cid))+' de '+num(pr.pts)+')');pts=-pr.pts;con='Canje: '+pr.n}
  if(!pts)return;CB.mov.push({id:CB.nid++,cid,ts:Date.now(),pts,con,tipo:a.startsWith('pre')?'canje':'ajuste'});logA('Club: '+cl(cid).n+' · '+con);closeModal();save();toast('Listo ✔');render()}
});

/* ===== V28 · C · NAVEGACIÓN, CONFIGURACIÓN DINÁMICA, PALETA Ctrl+K, ACCESO OCULTO ===== */
AREAS.push(['caja','Caja y cobros'],['equipo','Equipo y RR HH'],['club','Club de clientes']);
SECDEF2.push('caja','club');VAREA.caja='caja';VAREA.equipo='equipo';VAREA.club='club';permDefaults();
function modPermFix(){AREAS.forEach(a=>{if(!(a[0] in PERM.sec))PERM.sec[a[0]]=SECDEF2.includes(a[0])})}
function modRestore(x){if(x.CJ)Object.assign(CJ,x.CJ);if(x.RH)Object.assign(RH,x.RH);if(x.CB)Object.assign(CB,x.CB);XINIT=!!x.XI}
{const i=NAVC.findIndex(n=>n[0]==='hon');NAVC.splice(i<0?NAVC.length:i+1,0,['caja','Caja y cobros','🧰'],['equipo','Equipo y RR HH','🧑‍💼'],['club','Club de clientes','🎁'])}
const cfgNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

/* ---------- barra lateral: grupos plegables ---------- */
function navGroups(){
 const nav=$('#ctb-nav');if(!nav)return;let col={};try{col=JSON.parse(localStorage.getItem('svb.ng')||'{}')}catch(e){}
 const kids=[...nav.children],frag=document.createDocumentFragment();let cur=null;
 kids.forEach(k=>{if(k.classList.contains('grp')){cur=document.createElement('div');cur.className='ng';cur.dataset.g=k.textContent.trim();k.setAttribute('role','button');k.tabIndex=0;k.insertAdjacentHTML('beforeend','<i class="ng-chev">›</i>');cur.appendChild(k);frag.appendChild(cur)}else if(cur)cur.appendChild(k);else frag.appendChild(k)});
 nav.innerHTML='';nav.appendChild(frag);
 $$('#ctb-nav .ng').forEach(g=>{g.classList.toggle('col',!!col[g.dataset.g]&&!g.querySelector('a.on'))});
 const b=$('#ctb-btnCobrar');if(b)b.hidden=!(S.role&&can('caja'));
}
{const _bn=buildNav;buildNav=function(){_bn();try{navGroups()}catch(e){console.warn('nav',e)}}}




/* ---------- paleta de búsqueda Ctrl + K (tolera errores de tipeo) ---------- */
const lev1=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
function palScore(q,t){const nq=cfgNorm(q).trim(),nt=cfgNorm(t);if(!nq)return 1;const ws=nq.split(/\s+/);if(ws.every(w=>nt.includes(w)))return nt.startsWith(nq)?4:3;const tw=nt.split(/[^a-z0-9]+/);if(ws.every(w=>nt.includes(w)||(w.length>=4&&tw.some(x=>lev1(w,x)))))return 2;let i=0;for(const ch of nq.replace(/\s/g,'')){i=nt.indexOf(ch,i);if(i<0)return 0;i++}return 1}
const PLT={q:'',i:0,items:[]};
function palList(q){
 const all=[];const add=(t,s,ic,fn)=>all.push({t,s,ic,fn});
 add('Cobrar honorarios','Acción · F1','💵',()=>ACT.cajacobrar());add('Abrir o ver la caja','Acción','🧰',()=>{S.tab.caja='turno';go('caja')});add('Fichar ingreso o egreso','Acción','🕘',()=>{S.tab.equipo='fichaje';go('equipo')});add('Cambiar tema claro u oscuro','Acción','🌓',()=>ACT.theme());add('Ver el sitio público','Acción','🌐',()=>ACT.openpub());
 if(can('hon'))add('Nueva factura de honorarios','Acción','🧾',()=>{go('hon');setTimeout(()=>ACT.newfact&&ACT.newfact({}),50)});
 NAVC.forEach(n=>{if(n.length>1&&can(n[0]))add(n[1],'Pantalla',String(n[2]).startsWith('dot:')?'•':n[2],()=>go(n[0]))});
 if(can('cartera'))CL.forEach(c=>add(c.n,'Cliente · '+c.cuit,'👤',()=>goC(c.id,'resumen')));
 const r=all.map(x=>({x,s:palScore(q,x.t+' '+x.s)})).filter(r=>r.s>0);r.sort((a,b)=>b.s-a.s);return r.slice(0,9).map(r=>r.x);
}
function palDraw(){PLT.items=palList(PLT.q);if(PLT.i>=PLT.items.length)PLT.i=0;const e=$('#palr');if(e)e.innerHTML=PLT.items.map((x,i)=>`<button type="button" class="pit ${i===PLT.i?'on':''}" data-cact="palgo" data-i="${i}"><span class="pic">${x.ic}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span></button>`).join('')||'<p class="mut" style="padding:14px">Sin resultados. Probá con otra palabra.</p>'}
Object.assign(ACT,{
 paleta(){if(!S.role)return;if(!$('#pal'))document.body.insertAdjacentHTML('beforeend','<div id="pal" class="pal" hidden><div class="pbox"><input id="palq" data-cinp="palq" placeholder="Buscar pantallas, clientes y acciones…" autocomplete="off"><div id="palr"></div><div class="phint">↑ ↓ moverse · Enter abrir · Esc cerrar</div></div></div>');PLT.q='';PLT.i=0;$('#pal').hidden=false;$('#palq').value='';palDraw();setTimeout(()=>$('#palq').focus(),0)},
 palgo(d){const x=PLT.items[+d.i];palClose();if(x)x.fn()}
});
function palClose(){const p=$('#pal');if(p)p.hidden=true}
Object.assign(INP,{palq(v){PLT.q=v;PLT.i=0;palDraw()}});
/* ---------- acceso oculto al panel desde el sitio público ---------- */
let _tp=[];

Object.assign(ACT,{secret(){if(S.role){ACT.closepub();return}history.replaceState(null,'',location.pathname+'#acceso');document.body.classList.remove('pub');showLogin()}});

/* ---------- configuración dinámica ---------- */
const CFGS=[
 {k:'estudio',t:'Estudio',d:'Nombre, logo, color, equipo y sitio público',ic:'🏢',tab:'estudio'},
 {k:'caja',t:'Caja y cobros',d:'Fondo inicial, medios de pago y recargos',ic:'💵'},
 {k:'rrhh',t:'Equipo y RR HH',d:'Jornada, tolerancia y fichaje',ic:'🧑‍💼'},
 {k:'club',t:'Club de clientes',d:'Puntos, niveles, cupones y premios',ic:'🎁'},
 {k:'mods',t:'Módulos',d:'Qué funciones usa el estudio',ic:'🧩',tab:'mods'},
 {k:'usuarios',t:'Usuarios y permisos',d:'Quién entra y qué puede hacer',ic:'🔑',tab:'usuarios'},
 {k:'arca',t:'ARCA y sincronización',d:'Conexión con ARCA, frecuencia y parámetros',ic:'🏛️',tab:'sync'},
 {k:'alertas',t:'Alertas',d:'Avisos automáticos a clientes',ic:'🔔',tab:'alertas'},
 {k:'datos',t:'Datos y copias',d:'Modo de datos, copias de seguridad y restauración',ic:'💾',tab:'datos'}];
const CFGMAP={estudio:'estudio',mods:'mods',datos:'datos',usuarios:'usuarios',sync:'arca',alertas:'alertas'};
let CFGU={sec:'estudio',q:'',open:{},dirty:{}};
const _cfg0=V.config;
function cfgSlug(s){return cfgNorm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)}
function cfgCards(tab,sec){
 const keep=S.cfgTab;S.cfgTab=tab;let h;try{h=_cfg0()}finally{S.cfgTab=keep}
 const doc=new DOMParser().parseFromString('<body>'+h+'</body>','text/html');doc.querySelectorAll('.ph,.tabs').forEach(n=>n.remove());
 return[...doc.body.querySelectorAll('.card')].filter(c=>!c.parentElement.closest('.card')).map(c=>{
  const hd=c.querySelector('h2,h3');let t='Ajustes';
  if(hd){const k=hd.cloneNode(true);k.querySelectorAll('button,a,small,span').forEach(x=>x.remove());t=k.textContent.trim()||hd.textContent.trim();
   if(hd.querySelector('button,a')){[...hd.childNodes].forEach(n=>{if(n.nodeType===3)n.remove()});hd.className='cfg-actions'}else hd.remove()}
  return cfgCard(sec,t,c.innerHTML,c)})}
function cfgCard(sec,t,html,node){
 const id=sec+'-'+cfgSlug(t),box=document.createElement('div');box.innerHTML=html;
 const p=box.querySelector('p.mut,p.disc,.mut'),help=p?p.textContent.trim().replace(/\s+/g,' '):'';
 const ins=[...box.querySelectorAll('input,select,textarea')].filter(i=>i.type!=='hidden'),chk=ins.filter(i=>i.type==='checkbox'),bits=[];
 if(ins.length)bits.push(ins.length+' campo'+(ins.length>1?'s':''));if(chk.length)bits.push(chk.filter(i=>i.checked).length+' de '+chk.length+' activas');
 const sum=(help?help.slice(0,100)+(help.length>100?'…':''):'')+(bits.length?(help?' · ':'')+bits.join(' · '):'');
 return{id,sec,t,sum,html:node?node.innerHTML:html,ins:ins.length}}
function cfgExtra(sec){
 const med=['Efectivo','Transferencia','Mercado Pago','Débito','Crédito'];
 if(sec==='caja')return[cfgCard('caja','Caja y medios de pago',`<p class="mut">Cómo se abre la caja y qué recargos se aplican al cobrar honorarios.</p><form data-cform="cfgcaja"><div class="fr"><div><label>Fondo inicial sugerido</label><input type="number" name="f" min="0" value="${CJ.cfg.fondo}"></div><div><label>Recargo por crédito (%)</label><input type="number" name="r" min="0" max="30" step="0.5" value="${CJ.cfg.recCred}"></div></div><label style="margin-top:8px">Medios de pago habilitados</label><div class="chips">${med.map(m=>`<label class="chk"><input type="checkbox" name="m_${m}" ${CJ.cfg.medios.includes(m)?'checked':''} ${m==='Efectivo'?'disabled':''}> ${m}</label>`).join('')}</div><p><button class="btn gold pri">Guardar caja</button> <button type="button" class="btn" data-cact="cajacobrar">Ir a cobrar</button></p></form>`)];
 if(sec==='rrhh')return[cfgCard('rrhh','Jornada y fichaje',`<p class="mut">Horario del equipo del estudio, tolerancia de ingreso y vacaciones.</p><form data-cform="cfgrrhh"><div class="fr"><div><label>Entrada esperada</label><input type="time" name="i" value="${RH.cfg.inicio}"></div><div><label>Tolerancia (minutos)</label><input type="number" name="t" min="0" max="60" value="${RH.cfg.tol}"></div><div><label>Vacaciones base (días)</label><input type="number" name="v" min="0" max="40" value="${RH.cfg.vacBase}"></div></div><div class="fr"><div><label>Método de fichaje</label><select name="m">${['PIN','QR del celular','Geocerca'].map(x=>`<option ${RH.cfg.metodo===x?'selected':''}>${x}</option>`).join('')}</select></div></div><p><button class="btn gold pri">Guardar</button> <button type="button" class="btn" data-cact="go" data-v="equipo">Abrir Equipo y RR HH</button></p></form>`)];
 if(sec==='club')return[cfgCard('club','Reglas del Club',`<p class="mut">Cuántos puntos se suman y dónde se editan niveles, cupones y premios.</p><form data-cform="cfgclub"><div class="fr"><div><label>Un punto cada (pesos cobrados)</label><input type="number" name="p" min="1" value="${CB.cfg.ptsPor}"></div></div><p><button class="btn gold pri">Guardar</button> <button type="button" class="btn" data-cact="clubtab" data-t="niveles">Editar niveles</button> <button type="button" class="btn" data-cact="clubtab" data-t="cup">Cupones y premios</button></p></form>`)];
 if(sec==='estudio')return[cfgCard('estudio','Sitio público y acceso al panel',`<p class="mut">El sitio público es lo que ven tus clientes. Para entrar al panel desde ahí, hacé <b>doble clic (doble toque en el celular) sobre el logo</b>; no hay botón a la vista.</p><p><button type="button" class="btn" data-cact="openpub">Ver el sitio público</button> <button type="button" class="btn" data-cact="go" data-v="sitio">Editar servicios publicados</button></p>`)];
 if(sec==='arca')return[cfgCard('arca','Conexión con ARCA',`<p class="mut">Facturación y datos de ARCA con la llave propia del estudio (sv.arca.sdk). La conexión transitoria con Afip SDK se retira cuando la llave propia esté completa.</p><p><button type="button" class="btn gold pri" data-cact="arccfg">Conectar ARCA propio</button> <button type="button" class="btn" data-cact="afsCfg">Conexión transitoria (Afip SDK)</button></p>`)];
 return[];
}
V.config=()=>{
 modEnsure();
 if(S.cfgTab){CFGU.sec=CFGMAP[S.cfgTab]||CFGU.sec;S.cfgTab=''}
 CFGU.dirty={};
 const secs=CFGS.map(s=>Object.assign({},s,{cards:(s.tab?cfgCards(s.tab,s.k):[]).concat(cfgExtra(s.k))})).filter(s=>s.cards.length);
 if(!secs.some(s=>s.k===CFGU.sec))CFGU.sec=secs[0].k;
 secs.forEach(s=>{const f=s.cards.find(c=>c.ins)||s.cards[0];if(f&&CFGU.open[f.id]===undefined)CFGU.open[f.id]=true});
 return`<div class="ph"><div><h1>Ajustes del estudio</h1><p>Todo lo que se puede cambiar, ordenado por tema. Buscá por palabra o elegí una sección.</p></div></div>
 <div class="cfg-top"><div class="cfg-search"><span aria-hidden="true">🔍</span><input id="cfg-q" data-cinp="cfgq" type="search" placeholder="¿Qué querés cambiar? Ej.: logo, recargo, tolerancia, usuarios…" autocomplete="off" value="${esc(CFGU.q)}"><kbd>/</kbd></div></div>
 <div class="cfg-grid"><nav class="cfg-nav" aria-label="Secciones">${secs.map(s=>`<button type="button" class="cfg-sec" data-cact="cfgsec" data-k="${s.k}"><span class="cfg-sic">${s.ic}</span><span><b>${esc(s.t)}</b><small>${esc(s.d)}</small></span><span class="cfg-n" data-n="${s.k}">${s.cards.length}</span></button>`).join('')}</nav>
 <section class="cfg-main"><div class="cfg-mhead"><div><h2 id="cfg-st"></h2><p class="mut" id="cfg-sd"></p></div><div class="row"><button type="button" class="btn sm" data-cact="cfgall" data-v="1">Abrir todo</button> <button type="button" class="btn sm" data-cact="cfgall" data-v="0">Cerrar todo</button></div></div>
 ${secs.map(s=>s.cards.map(c=>`<div class="cfg-card" data-cfgsec="${s.k}" data-cfgid="${c.id}" data-cfgt="${esc(c.t)}"><button type="button" class="cfg-head" data-cact="cfgtog" data-id="${c.id}" aria-expanded="false"><span class="cfg-ht"><b>${esc(c.t)}</b><small>${esc(c.sum)}</small></span><span class="cfg-dirty" hidden>Sin guardar</span><span class="cfg-chev" aria-hidden="true">›</span></button><div class="cfg-body">${c.html}</div></div>`).join('')).join('')}
 <p class="cfg-empty mut" hidden>No hay ajustes con ese texto. Probá con otra palabra.</p></section></div>`;
};
function cfgPaint(){
 const v=$('#ctb-view');if(!v||!v.querySelector('.cfg-main'))return;const q=cfgNorm(CFGU.q).trim();let shown=0;
 $$('.cfg-card',v).forEach(c=>{const id=c.dataset.cfgid;let vis;
  if(q){const txt=cfgNorm(c.dataset.cfgt+' '+c.textContent+' '+[...c.querySelectorAll('input,textarea')].map(x=>x.placeholder||'').join(' '));vis=q.split(/\s+/).every(w=>txt.includes(w))}else vis=c.dataset.cfgsec===CFGU.sec;
  c.hidden=!vis;if(vis)shown++;const open=q?vis:!!CFGU.open[id];c.classList.toggle('open',open);const hd=c.querySelector('.cfg-head');if(hd)hd.setAttribute('aria-expanded',String(open));
  const dirty=!!CFGU.dirty[id];c.classList.toggle('dirty',dirty);const dd=c.querySelector('.cfg-dirty');if(dd)dd.hidden=!dirty;
  c.querySelectorAll('.cfg-hit').forEach(x=>x.classList.remove('cfg-hit'));if(q&&vis)c.querySelectorAll('label').forEach(l=>{if(q.split(/\s+/).every(w=>cfgNorm(l.textContent).includes(w)))l.classList.add('cfg-hit')})});
 $$('.cfg-sec',v).forEach(b=>{const k=b.dataset.k,on=!q&&k===CFGU.sec;b.classList.toggle('on',on);const dn=$$('.cfg-card',v).filter(c=>c.dataset.cfgsec===k&&CFGU.dirty[c.dataset.cfgid]).length,n=b.querySelector('.cfg-n');n.textContent=dn?dn+' sin guardar':$$('.cfg-card',v).filter(c=>c.dataset.cfgsec===k).length;n.classList.toggle('warn',!!dn)});
 const s=CFGS.find(x=>x.k===CFGU.sec),st=$('#cfg-st'),sd=$('#cfg-sd');if(st)st.textContent=q?'Resultados para «'+CFGU.q.trim()+'»':s.t;if(sd)sd.textContent=q?shown+' ajuste'+(shown===1?'':'s')+' encontrado'+(shown===1?'':'s'):s.d;
 const em=$('.cfg-empty',v);if(em)em.hidden=!!shown}
Object.assign(ACT,{
 cfgsec(d){CFGU.sec=d.k;CFGU.q='';const q=$('#cfg-q');if(q)q.value='';cfgPaint()},
 cfgtog(d){CFGU.open[d.id]=!CFGU.open[d.id];cfgPaint()},
 cfgall(d){$$('.cfg-card').forEach(c=>{if(!c.hidden)CFGU.open[c.dataset.cfgid]=d.v==='1'});cfgPaint()},
 clubtab(d){S.tab.club=d.t;go('club')}
});
Object.assign(INP,{cfgq(v){CFGU.q=v;cfgPaint()}});
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{const c=e.target.closest&&e.target.closest('.cfg-card');if(c&&e.target.id!=='cfg-q'){CFGU.dirty[c.dataset.cfgid]=1;cfgPaint()}}));

{const _r=render;render=function(){_r.apply(this,arguments);if(S.view==='config')cfgPaint()}}
Object.assign(FRM,{
 cfgcaja(f){CJ.cfg.fondo=Math.max(0,+f.get('f')||0);CJ.cfg.recCred=Math.max(0,+f.get('r')||0);CJ.cfg.medios=['Efectivo','Transferencia','Mercado Pago','Débito','Crédito'].filter(m=>m==='Efectivo'||f.get('m_'+m));logA('Configuración de caja actualizada');save();toast('Caja guardada ✔');render()},
 cfgrrhh(f){RH.cfg.inicio=f.get('i')||'08:00';RH.cfg.tol=Math.max(0,+f.get('t')||0);RH.cfg.vacBase=Math.max(0,+f.get('v')||0);RH.cfg.metodo=f.get('m');logA('Configuración de RR HH actualizada');save();toast('Guardado ✔');render()},
 cfgclub(f){CB.cfg.ptsPor=Math.max(1,+f.get('p')||1000);logA('Reglas del Club actualizadas');save();toast('Guardado ✔');render()}
});

/*V28-JS-END*/
const _RESTORED=loadSaved();
normalizeAll();
if(!_RESTORED)seedExtras();
/* Arranque: vacío por defecto; con "Cargar datos de ejemplo" quedan 6 clientes completos de distintos tipos */
const EJ_KEEP=[1,2,3,5,7,10];
function trimEjemplo(){
 const ok=cid=>!cid||EJ_KEEP.includes(+cid);
 for(let i=CL.length-1;i>=0;i--)if(!EJ_KEEP.includes(CL[i].id))CL.splice(i,1);
 [VEN,FACT,DOCS,TASKS,APPT,DFE,RET,DDJJ,ORD,PAGOS,HAC].forEach(a=>{for(let i=a.length-1;i>=0;i--)if(!ok(a[i].cid))a.splice(i,1)});
 IA.items=IA.items.filter(x=>ok(x.cid));
 [AS,COMP,EMPL,IIBBD,ARCAX,ARCAIMP,PF,ECS,BANK,CARD,LIQ,AJ,INFPOST,SLD,CONVSEL,INTERB].forEach(o=>Object.keys(o).forEach(k=>{const n=+String(k).split(/[|_]/)[0];if(n&&!EJ_KEEP.includes(n))delete o[k]}));
 Object.keys(S).forEach(k=>{if(/^cid|^perfSel$/.test(k)&&S[k]&&!EJ_KEEP.includes(+S[k]))S[k]=k==='cidPf'||k==='perfSel'?5:1});
 if(!DFE.some(x=>x.cid===5))DFE.push({cid:5,tema:'Avisos',t:'Aviso: vencimiento de Ganancias y Bienes Personales personas humanas',f:iso(addD(TODAY,-2)),plazo:12,leida:false});
 DFE.forEach((x,i)=>x.id=i+1);
 modReset();CFG.mode='ejemplo';
}
if(!_RESTORED){let boot=null;try{boot=localStorage.getItem('vb_ctb_boot');localStorage.removeItem('vb_ctb_boot')}catch(e){}
 if(boot==='limpio'){wipeAll();LOGA.length=0}else{trimEjemplo();save(true)}}
syncDaily();

/* ============ Core ============ */
function buildNav(){
 const venPend=VEN.filter(v=>v.estado==='Vencido').length,out=[];let hdr=null;
 NAV.forEach(n=>{if(n.length===1){hdr=n[0];return}if(!can(n[0]))return;if(hdr){out.push(`<div class="grp">${hdr}</div>`);hdr=null}
  const bg=n[0]==='venc'&&venPend?`<span class="badge b-bad">${venPend}</span>`:n[0]==='sitio'&&LEADS.filter(l=>l.est==='Nueva').length?`<span class="badge b-gold">${LEADS.filter(l=>l.est==='Nueva').length}</span>`:n[0]==='ia'&&IA.items.filter(x=>x.estado==='Revisar'||x.estado==='Admin').length?`<span class="badge b-warn">${IA.items.filter(x=>x.estado==='Revisar'||x.estado==='Admin').length}</span>`:'';
  out.push(`<a data-cact="go" data-v="${n[0]}" class="${S.view===n[0]?'on':''}"><span>${n[2]}</span>${n[1]}${bg}</a>`)});
 $('#ctb-nav').innerHTML=out.join('');
 $('#ctb-nCount').textContent=alerts().length;
 const u=USERS.find(x=>x.r===S.role);if(u){$('#ctb-chipAv').textContent=u.ini;$('#ctb-chipName').textContent=u.n+(u.r==='sec'?' · Secretaria':' · Admin')}
}
function render(){
 CH=[];const sc=window.scrollY;
 if(!S.role){if(!document.body.classList.contains('pub'))showLogin();return}
 $('#ctb-view').innerHTML=can(S.view)&&V[S.view]?V[S.view]():denied();buildNav();
 if(S.view==='cart'&&S.tab.cart==='ord')ordPreview();
 runCharts();
}
function go(v){S.view=v;$('#ctb-side').classList.remove('open');closeModal();location.hash=v;render();window.scrollTo(0,0)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-cact]');if(t&&ACT[t.dataset.cact]){ACT[t.dataset.cact](t.dataset,t,e)}else if(!e.target.closest('.search'))$('#ctb-gsr').hidden=true;if(e.target.id==='ctb-modal'){if($('#ctb-mbox form[data-cform]')){toast('Guardá o cerrá la ventana con ✕ para no perder lo que cargaste');return}closeModal()}});
document.addEventListener('change',e=>{const t=e.target.closest('[data-cchg]');if(t&&CHG[t.dataset.cchg])CHG[t.dataset.cchg](t.value,t,e)});
document.addEventListener('input',e=>{const t=e.target.closest('[data-cinp]');if(t&&INP[t.dataset.cinp])INP[t.dataset.cinp](t.value,t,e)});
document.addEventListener('submit',e=>{const t=e.target.closest('[data-cform]');if(t&&FRM[t.dataset.cform]){e.preventDefault();FRM[t.dataset.cform](new FormData(t),t)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#ctb-modal.on')&&$('#ctb-mbox form[data-cform]'))return;closeModal()}});
window.addEventListener('resize',()=>{clearTimeout(window._rz);window._rz=setTimeout(runCharts,150)});

/* Mercado: ticks simulados */
setInterval(()=>{
 MKT.forEach(m=>{const k=m.c==='FCI'?.0004:m.c==='Bono'||m.c==='ON'?.003:.007;m.p*=1+(Math.random()-.5)*k;m.h.push(m.p);m.h.shift()});
 IDX.merval.v*=1+(Math.random()-.5)*.003;IDX.mep.v*=1+(Math.random()-.5)*.001;IDX.ccl.v*=1+(Math.random()-.5)*.001;IDX.of.v*=1+(Math.random()-.5)*.0004;IDX.rp.v+=(Math.random()-.5)*4;IDX.cau.v+=(Math.random()-.5)*.1;
 if(S.view==='mkt'&&!$('#ctb-modal.on')){const b=$('#mktBody');if(b){b.innerHTML=marketTable();$('#idxc').innerHTML=idxCards()}}
 if((S.view==='cart'||(S.view==='cliente'&&S.cv==='inv'))&&S.tab.cart==='pos'&&!$('#ctb-modal.on')){const c=$('#cartLive');if(c){CH=[];c.innerHTML=cartLive(S.cidPf);runCharts()}}
},3000);

/* ---------- Primera sincronización con ARCA de un cliente nuevo (simulada) ---------- */
const SYNC_PASOS=['Validando la clave fiscal delegada','Constancia de inscripción y Sistema Registral','Mis Comprobantes: emitidos y recibidos de 12 meses','Domicilio Fiscal Electrónico','Sistema de Cuentas Tributarias','CCMA y Libro IVA Digital'];
function syncPrimera(c){
 const r=rng(c.id*131+7);
 c.real=false;c.sync=Date.now();
 if(!c.act)c.act={Monotributo:'Servicios profesionales','Responsable Inscripto':'Comercio minorista',Sociedad:'Servicios empresariales','Persona humana':'Alquiler de inmuebles'}[c.tipo]||'Actividad principal';
 if(!c.dom)c.dom=['Av. Belgrano','Caseros','España','Alvarado','Mitre','Zuviría'][c.id%6]+' '+(100+Math.floor(r()*1800));
 if(!c.loc)c.loc='Salta Capital';
 if(!c.alta)c.alta=iso(new Date(TODAY.getFullYear()-2-Math.floor(r()*8),Math.floor(r()*12),1+Math.floor(r()*27)));
 if(c.tipo==='Sociedad'&&!c.cierre)c.cierre='12';
 c.det=TIPOS[c.tipo].l+' · '+c.act;
 if(c.tipo==='Monotributo'){const t=(MONO.find(m=>m[0]===c.cat)||MONO[0])[1];c.fac12=Math.round(t*(.62+r()*.3)/1000)*1000;c.fac0=0}
 Object.keys(COMP).forEach(k=>{if(k.split('|')[0]===String(c.id))delete COMP[k]});
 Object.keys(ARCAX).forEach(k=>{if(k.split('|')[0]===String(c.id))delete ARCAX[k]});
 delete AS[c.id];delete EMPL[c.id];delete IIBBD[c.id];
 for(let i=VEN.length-1;i>=0;i--)if(VEN[i].cid===c.id&&VEN[i].estado==='Pendiente'&&VEN[i].fecha>=TODAYISO)VEN.splice(i,1);
 ensureVen(c,-2,3);
 const tit=[['Avisos','Aviso: presentación de DDJJ próxima a vencer'],['Notificaciones','Comunicación: actualización de datos del domicilio fiscal'],['Requerimientos','Requerimiento de información']];
 const nd=1+Math.floor(r()*2);for(let i=0;i<nd;i++){const t=tit[(c.id+i)%tit.length];DFE.push({id:DFE.length+1,cid:c.id,t:t[1],f:iso(addD(TODAY,-1-Math.floor(r()*6))),plazo:5+Math.floor(r()*10),leida:false,tema:t[0]})}
 logA('Primera sincronización con ARCA (simulada) · '+c.n);
}
function syncModal(c,done){
 modal('Sincronizando con ARCA',`<p class="mut" style="margin-top:0"><b>${esc(c.n)}</b> · CUIT ${c.cuit}</p><div id="syncSteps">${SYNC_PASOS.map((p,i)=>`<div class="stat" data-i="${i}" style="opacity:.45"><span>${p}</span><b class="mut">…</b></div>`).join('')}</div><p class="disc" style="margin-top:12px">Acceso de solo lectura: el sistema lee los datos de ARCA y no modifica nada. En la demo los datos son de ejemplo.</p>`);
 let i=0;const tick=()=>{const rows=$$('#syncSteps [data-i]');if(!$('#ctb-modal.on')||!rows.length){done();return}
  if(i>0){const p=rows[i-1];p.style.opacity=1;p.querySelector('b').textContent='✔';p.querySelector('b').className='up'}
  if(i<rows.length){rows[i].style.opacity=1;rows[i].querySelector('b').textContent='leyendo…';i++;setTimeout(tick,420)}else setTimeout(()=>{closeModal();done()},450)};
 tick();
}
ACT.sync1=d=>{const c=cl(+d.id);if(!c)return;
 if(!c.clave)return toast('Este cliente no tiene la clave fiscal delegada: cargala en su ficha para poder sincronizar');
 if(c.real&&CFG.mode!=='limpio'){syncModal(c,()=>{if(c.real)syncPrimera(c);render();toast('✔ '+c.n+' sincronizado con ARCA: comprobantes, notificaciones y cuentas al día (simulado)')});return}
 c.sync=Date.now();logA('Sincronización con ARCA (simulada) · '+c.n);
 toast(c.real?'Sincronización registrada. En el modo con tus datos, los comprobantes se cargan a mano, por foto o importando Mis Comprobantes; la conexión directa con ARCA llega en la versión final.':'Datos de '+c.n+' sincronizados (simulado)');render()};
{const _fc=FRM.cliente;FRM.cliente=function(f,form){const n0=CL.length;_fc(f,form);if(CL.length>n0){const c=CL[CL.length-1];if(c.clave&&CFG.mode!=='limpio')setTimeout(()=>ACT.sync1({id:c.id}),350)}}}
/* Botón de sincronizar en la ficha y barras de tope con color según el uso */
{const _res=CV.resumen;CV.resumen=c=>{let h=_res(c);const btn=c.clave?`<button class="btn sm" data-cact="sync1" data-id="${c.id}" style="margin-left:6px">⟳ Sincronizar con ARCA</button>`:(canA('clientes_edit')?`<button class="btn sm" data-cact="cliedit" data-id="${c.id}" style="margin-left:6px">🔑 Cargar clave fiscal</button>`:'');return h.replace(/(Sincronizado [^<]*<\/span>)/,'$1'+btn)}}
function tintBars(){$$('.bar i').forEach(i=>{if(i.style.background)return;const w=parseFloat(i.style.width)||0;i.style.background=w>=100?'var(--bad)':w>=75?'var(--warn)':'var(--ok)'})}
{const _rb=render;render=function(){_rb.apply(this,arguments);tintBars()}}
/* Cartera vacía: las pantallas que trabajan sobre un cliente muestran cómo empezar en lugar de fallar */
Object.keys(V).forEach(k=>{const f=V[k];V[k]=function(){if(CL.length)return f.apply(this,arguments);try{return f.apply(this,arguments)}catch(e){return`<h1>${esc((NAVC.find(n=>n[0]===k)||MODS.find(n=>n[0]===k)||[k,'Sin clientes'])[1])}</h1><p class="mut" style="margin-top:2px">Esta sección trabaja sobre la ficha de cada cliente. Cargá tu primer cliente para usarla.</p>`+emptyCartera()}}});

/* =====================================================================
   CONEXIÓN REAL CON ARCA vía Afip SDK (automatizaciones con clave fiscal)
   El token y las claves fiscales quedan solo en este navegador: no van a
   las copias de seguridad, ni a la API, ni al repositorio.
   ===================================================================== */
const LSG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},LSS=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
const AFS={get tok(){return LSG('svb_afipsdk_tok','')},set tok(v){LSS('svb_afipsdk_tok',v)},get url(){return LSG('svb_afipsdk_url','')||'https://app.afipsdk.com/api/v1'},set url(v){LSS('svb_afipsdk_url',v)}};
const afsOn=()=>!!AFS.tok;
function clavesF(){try{return JSON.parse(LSG('svb_claves','{}'))||{}}catch(e){return{}}}
function setClaveF(cid,u,pw){const k=clavesF();if(pw)k[cid]={u:String(u||'').replace(/\D/g,''),p:pw};else delete k[cid];LSS('svb_claves',JSON.stringify(k))}
const afsErr=(j,st)=>{const fl=o=>!o||typeof o!=='object'?(o?[String(o)]:[]):Object.values(o).flatMap(fl);const det=fl(j&&j.data_errors).filter(Boolean);const m=(j&&j.data&&(j.data.message||j.data.error))||(j&&(j.message||j.error))||'';return (m?String(m):'Error '+st+' de Afip SDK')+(det.length?' '+det.join(' · '):'')};
const sleep=ms=>new Promise(z=>setTimeout(z,ms));
async function afsFetch(path,opt){
 let r;try{r=await fetch(AFS.url.replace(/\/$/,'')+path,Object.assign({headers:{'Content-Type':'application/json','Authorization':'Bearer '+AFS.tok}},opt||{}))}
 catch(e){throw new Error('No se pudo llegar a Afip SDK desde el navegador ('+(e&&e.message||e)+'). Revisá la conexión a internet. Si sigue, el servicio no acepta llamadas directas desde una página: usá el servidor del sistema (Configuración → Conexión con ARCA → URL del servidor).')}
 const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){j={status:'error',data:{message:t.slice(0,300)}}}
 if(r.status===401||r.status===403)throw new Error('Afip SDK rechazó la clave de acceso (access token). Revisala en Configuración → Conexión con ARCA.');
 return{st:r.status,j};
}
async function afsRun(automation,params,onTick){
 let {st,j}=await afsFetch('/automations',{method:'POST',body:JSON.stringify({automation,params,wait:false})});
 if(j&&j.status==='error')throw new Error(afsErr(j,st));
 if(st>=400&&!(j&&j.id))throw new Error(afsErr(j,st));
 let t=0;
 while(j&&j.id&&(j.status==='in_process'||j.status==='pending'||j.status==='queued'||!j.status)){
  if(++t>48)throw new Error('ARCA tardó más de 4 minutos en responder. Probá de nuevo en un rato.');
  onTick&&onTick(t);await sleep(5000);
  const id=j.id;({st,j}=await afsFetch('/automations/'+encodeURIComponent(id)));if(j&&!j.id)j.id=id;
 }
 if(!j||j.status==='error')throw new Error(afsErr(j,st));
 return j.data!==undefined?j.data:j;
}
/* Convierte la respuesta de Mis Comprobantes en filas con los encabezados de ARCA */
function afsHdr(k){const n=String(k).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 if(n.includes('fecha')&&(n.includes('emision')||n==='fecha'))return'Fecha de Emisión';
 if(n.includes('tipo')&&(n.includes('comprobante')||n.includes('cbte')))return'Tipo de Comprobante';
 if(n.includes('puntodeventa')||n.includes('puntoventa')||n==='ptovta'||n==='pv')return'Punto de Venta';
 if(n.includes('desde'))return'Número Desde';if(n.includes('hasta'))return'Número Hasta';
 if(n.includes('autoriz')||n==='cae')return'Cód. Autorización';
 if(n.includes('tipo')&&n.includes('doc'))return'Tipo Doc.';
 if((n.includes('nro')||n.includes('numero')||n.includes('num'))&&n.includes('doc'))return'Nro. Doc.';
 if(n.includes('denominacion')||n.includes('razonsocial'))return'Denominación';
 if(n.includes('tipocambio')||n.includes('tipodecambio'))return'Tipo Cambio';
 if(n.includes('moneda'))return'Moneda';
 if(n.includes('nogravado'))return'Imp. Neto No Gravado';
 if(n.includes('netogravado'))return /iva\d/.test(n)?k:(n.includes('total')?'Imp. Neto Gravado Total':'Imp. Neto Gravado');
 if(n.includes('exent'))return'Imp. Op. Exentas';
 if(n.includes('otrostributos'))return'Otros Tributos';
 if(['iva','totaliva','impiva','importeiva','imptotaliva'].includes(n))return'Total IVA';
 if(['imptotal','importetotal','total'].includes(n))return'Imp. Total';
 return k}
function afsRows(data){
 let arr=Array.isArray(data)?data:data&&(data.comprobantes||data.items||data.results||data.data||data.rows)||[];
 if(!Array.isArray(arr)||!arr.length)return[];
 const fx=v=>{if(v==null)return'';if(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v))return v.slice(0,10);return typeof v==='object'?JSON.stringify(v):v};
 if(Array.isArray(arr[0]))return arr.map(r=>r.map(fx));
 const keys=[];arr.forEach(o=>Object.keys(o||{}).forEach(k=>{if(!keys.includes(k))keys.push(k)}));
 return[keys.map(afsHdr),...arr.map(o=>keys.map(k=>fx(o[k])))];
}
const dmy=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
/* Notificaciones del Domicilio Fiscal Electrónico */
function afsDfe(c,data){
 const arr=Array.isArray(data)?data:data&&(data.comunicaciones||data.items||data.data||data.results)||[];let n=0;
 arr.forEach(o=>{const g=(...ks)=>{for(const k of Object.keys(o||{})){const nk=k.toLowerCase();if(ks.some(x=>nk.includes(x)))return o[k]}return''};
  const t=String(g('asunto','titulo','subject','descripcion','detalle')||'Comunicación de ARCA'),fr=String(g('fechapublicacion','fecha','date','publicacion')||''),f=normFecha(fr.slice(0,10))||(/^\d{4}-\d{2}-\d{2}/.test(fr)?fr.slice(0,10):TODAYISO);
  const idx=String(g('id','idcomunicacion','numero')||t+f),leida=/le[ií]d|read|true/i.test(String(g('estado','leida','read')))&&!/no/i.test(String(g('estado')));
  if(DFE.some(x=>x.cid===c.id&&x.ext===idx))return;
  const tema=/intimac/i.test(t)?'Intimaciones':/requerim/i.test(t)?'Requerimientos':/fiscaliz/i.test(t)?'Fiscalizaciones':/embargo|ejecuci/i.test(t)?'Intimaciones':'Notificaciones';
  DFE.push({id:DFE.length+1,cid:c.id,t,f,plazo:10,leida,tema,ext:idx,src:'ARCA'});n++});
 return{n,total:arr.length};
}
function afsCredModal(c,then){
 const k=clavesF()[c.id]||{};S._afsThen=then;
 modal('Clave fiscal de '+esc(c.n),`<form data-cform="afscred"><input type="hidden" name="cid" value="${c.id}"><p class="mut" style="margin-top:0">Se usa para entrar a ARCA en modo solo lectura. Queda guardada únicamente en este navegador; no va a las copias de seguridad ni a ningún otro lado.</p>
 <label>Usuario de ARCA (CUIT o CUIL con el que se ingresa)</label><input name="u" value="${esc(k.u||c.cuit.replace(/\D/g,''))}" inputmode="numeric" required>
 <p class="disc" style="margin:2px 0 8px">En una sociedad es el CUIT de quien administra la clave fiscal.</p>
 <label>Clave fiscal</label><input name="p" type="password" autocomplete="off" required>
 <p style="display:flex;gap:8px;margin-top:12px"><button class="btn gold pri">Guardar y sincronizar</button>${k.p?`<button class="btn" type="button" data-cact="afscreddel" data-id="${c.id}">Borrar la clave guardada</button>`:''}</p></form>`)}
FRM.afscred=f=>{const cid=+f.get('cid'),c=cl(cid);setClaveF(cid,f.get('u'),f.get('p'));c.clave=true;closeModal();save();const t=S._afsThen;S._afsThen=null;t?t():render()};
ACT.afscreddel=d=>{setClaveF(+d.id,'','');closeModal();toast('Clave fiscal borrada de este navegador');render()};
async function afsSync(c,only){
 if(!afsOn())return afsCfg();
 const k=clavesF()[c.id];if(!k||!k.p)return afsCredModal(c,()=>afsSync(c,only));
 const P={cuit:c.cuit.replace(/\D/g,''),username:k.u||c.cuit.replace(/\D/g,''),password:k.p};
 const hoy=new Date(TODAY),desde=new Date(hoy.getFullYear(),hoy.getMonth()-11,1),fe=dmy(desde)+' - '+dmy(hoy);
 const steps=[['E','Mis Comprobantes · emitidos (12 meses)'],['R','Mis Comprobantes · recibidos (12 meses)'],['DFE','Domicilio Fiscal Electrónico']];
 steps.push(['RET','Mis Retenciones · IVA y Ganancias (12 meses)']);
 if(c.tipo==='Monotributo')steps.push(['MONO','Información de Monotributo']);
 if(only)for(let q=steps.length-1;q>=0;q--)if(!only.includes(steps[q][0]))steps.splice(q,1);
 modal('Sincronizando con ARCA',`<p class="mut" style="margin-top:0"><b>${esc(c.n)}</b> · CUIT ${c.cuit} · conexión real con ARCA vía Afip SDK</p><div id="afsSteps">${steps.map((x,i)=>`<div class="stat" data-i="${i}" style="opacity:.5"><span>${x[1]}</span><b class="mut">en espera</b></div>`).join('')}</div><p class="disc" id="afsMsg" style="margin-top:10px">ARCA puede tardar entre 10 segundos y un par de minutos por consulta. No cierres esta ventana.</p>`);
 const row=i=>$('#afsSteps [data-i="'+i+'"]'),setS=(i,txt,cls)=>{const r=row(i);if(!r)return;r.style.opacity=1;const b=r.querySelector('b');b.textContent=txt;b.className=cls||''};
 const res={imp:0,dup:0,err:[],dfe:null,mono:null};let okAny=false;
 for(let i=0;i<steps.length;i++){const [kd]=steps[i];setS(i,'consultando…','');
  try{
   if(kd==='E'||kd==='R'){const data=await afsRun('mis-comprobantes',Object.assign({},P,{filters:{t:kd,fechaEmision:fe}}),t=>setS(i,'esperando a ARCA… '+t*5+' s',''));
    const rows=afsRows(data);if(!rows.length){setS(i,'sin comprobantes en el período','mut');okAny=true;continue}
    const r=cbImportRows(c.id,kd==='E'?'V':'C',rows,'ARCA (Afip SDK)');res.imp+=r.n;res.dup+=r.dup;res.err.push(...r.err);setS(i,r.n+' nuevos'+(r.dup?' · '+r.dup+' ya estaban (se respetan las correcciones)':'')+(r.baja?' · '+r.baja+' borradas por el estudio':'')+(r.err.length?' · '+r.err.length+' con error':''),'up');okAny=true}
   else if(kd==='DFE'){const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const tk=t=>setS(i,'esperando a ARCA… '+t*5+' s','');let data;
    try{data=await afsRun('domicilio-fiscal-electronico',Object.assign({},P,{filters:{fechaPublicacionSince:dmy(desde),fechaPublicacionTo:dmy(hoy)}}),tk)}
    catch(e){if(!/fecha/i.test(String(e&&e.message)))throw e;data=await afsRun('domicilio-fiscal-electronico',Object.assign({},P,{filters:{fechaPublicacionSince:iso(desde),fechaPublicacionTo:iso(hoy)}}),tk)}res.dfe=afsDfe(c,data);setS(i,res.dfe.total+' comunicaciones'+(res.dfe.n?' · '+res.dfe.n+' nuevas':''),'up');okAny=true}
   else if(kd==='RET'){const r=await afsRet(c,P,(t,imp)=>setS(i,imp+': esperando a ARCA… '+t*5+' s',''));res.ret=r;setS(i,r.tot+' registros'+(r.n?' · '+r.n+' nuevos':'')+(r.sum?' · '+ars(r.sum):''),'up');okAny=true}
   else if(kd==='MONO'){const data=await afsRun('monotributo-info',P,t=>setS(i,'esperando a ARCA… '+t*5+' s',''));c.arcaMono={ts:Date.now(),data};const cat=JSON.stringify(data||{}).match(/"categor[ií]a"\s*:\s*"?([A-K])\b/i);if(cat)c.cat=cat[1].toUpperCase();setS(i,cat?'categoría '+cat[1].toUpperCase()+' según ARCA':'datos recibidos','up');okAny=true}
  }catch(e){setS(i,'error','dn');res.err.push(steps[i][1]+': '+(e&&e.message||e));if(/access token|no se pudo llegar/i.test(String(e&&e.message)))break}
 }
 if(okAny){c.sync=Date.now();c.syncReal=true;c.clave=true;logA('Sincronización real con ARCA (Afip SDK) · '+c.n+' · '+res.imp+' comprobantes nuevos')}
 const m=$('#afsMsg');if(m)m.innerHTML=(okAny?'<b class="up">Sincronización terminada.</b> ':'<b class="dn">No se pudo sincronizar.</b> ')+(res.err.length?'<br>'+res.err.slice(0,6).map(x=>'• '+esc(x)).join('<br>'):'')+'<br><button class="btn gold pri sm" style="margin-top:8px" data-cact="close">Ver la ficha</button>';
 save();render();
}
function afsCfg(){
 modal('Conexión con ARCA (Afip SDK)',`<form data-cform="afscfg"><p class="mut" style="margin-top:0">Con una cuenta de <b>Afip SDK</b> el sistema entra a ARCA con la clave fiscal de cada cliente (solo lectura) y trae Mis Comprobantes, el Domicilio Fiscal Electrónico y la información de monotributo.</p>
 <label>Clave de acceso de Afip SDK (access token)</label><input name="tok" type="password" autocomplete="off" value="${esc(AFS.tok)}" placeholder="Pegala desde app.afipsdk.com">
 <p class="disc" style="margin:2px 0 8px">Se guarda solo en este navegador.</p>
 <details style="margin:6px 0"><summary class="mut" style="cursor:pointer">Avanzado: usar el servidor del sistema</summary><label style="margin-top:6px">URL de la API</label><input name="url" value="${esc(LSG('svb_afipsdk_url',''))}" placeholder="https://app.afipsdk.com/api/v1  ·  o  http://localhost:8787/afipsdk"><p class="disc">Dejalo vacío para conectar directo. Si el navegador no puede llegar a Afip SDK, iniciá el servidor de la carpeta <code>servidor/</code> y poné acá <code>http://localhost:8787/afipsdk</code>.</p></details>
 <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn gold pri">Guardar</button><button class="btn" type="button" data-cact="afstest">Probar conexión</button><button class="btn" type="button" data-cact="arccfg">Facturación con ARCA propio…</button>${AFS.tok?'<button class="btn" type="button" data-cact="afsoff">Desconectar</button>':''}</p><div id="afsTest" class="disc"></div></form>`)}
FRM.afscfg=f=>{AFS.tok=String(f.get('tok')||'').trim();AFS.url=String(f.get('url')||'').trim();closeModal();toast(AFS.tok?'Conexión con ARCA guardada ✔ Ahora podés sincronizar cada cliente con su clave fiscal':'Conexión con ARCA desactivada');logA('Conexión con Afip SDK '+(AFS.tok?'configurada':'desactivada'));render()};
ACT.afscfg=()=>afsCfg();
ACT.afsoff=()=>{AFS.tok='';closeModal();toast('Conexión con ARCA desactivada');render()};
ACT.afstest=async()=>{const f=$('#ctb-mbox form'),el=$('#afsTest');const tok=String(f.elements.tok.value||'').trim(),url=String(f.elements.url.value||'').trim();if(!tok){el.innerHTML='<span class="dn">Pegá primero la clave de acceso.</span>';return}
 const t0=AFS.tok,u0=LSG('svb_afipsdk_url','');AFS.tok=tok;AFS.url=url;el.textContent='Probando…';
 try{const {st}=await afsFetch('/automations/prueba-de-conexion');el.innerHTML=st===404||st===400||st<300?'<span class="up">✔ Afip SDK respondió y aceptó la clave de acceso.</span>':'<span class="dn">Afip SDK respondió con el código '+st+'.</span>'}
 catch(e){el.innerHTML='<span class="dn">✘ '+esc(e.message)+'</span>'}finally{AFS.tok=t0;AFS.url=u0}};
/* =====================================================================
   FACTURACIÓN ELECTRÓNICA PROPIA (sv.arca.sdk): emite con CAE real sin Afip SDK.
   Corre en el servidor de la carpeta servidor/ (rutas /arca/*). El certificado
   y la clave privada viven solo allá; acá se guardan la URL y la clave del
   servidor, solo en este navegador. No trae Mis Comprobantes (eso sigue en Afip SDK).
   ===================================================================== */
const ARC={get url(){return LSG('svb_arca_url','')},set url(v){LSS('svb_arca_url',v)},get key(){return LSG('svb_arca_key','')},set key(v){LSS('svb_arca_key',v)}};
const arcOn=()=>!!(ARC.url&&ARC.key);
async function arcFetch(path,opt,cfg){
 const u=((cfg&&cfg.url)||ARC.url).replace(/\/$/,''),k=(cfg&&cfg.key)||ARC.key;let r;
 try{r=await fetch(u+path,Object.assign({headers:{'Content-Type':'application/json','Authorization':'Bearer '+k}},opt||{}))}
 catch(e){throw new Error('No se pudo llegar al servidor de facturación ('+u+'). ¿Está corriendo "node --env-file=… vb-api.mjs"?')}
 const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){j={error:t.slice(0,300)}}
 return{st:r.status,j};
}
const arcIso=v=>/^\d{8}$/.test(v||'')?v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6):(v||iso(addD(TODAY,10)));
const arcMsg=(j,st)=>{if(!j)return 'Error '+st;const er=(j.errores||[]).map(x=>(x.code||'')+' '+(x.msg||'')).join(' · '),hl=(j.hallazgos||[]).filter(h=>h.severidad==='error').map(h=>(h.campo?h.campo+': ':'')+h.mensaje+(h.sugerencia?' → '+h.sugerencia:'')).join(' · ');return (hl?hl:(j.error||er||j.mensaje))||('Respuesta '+st)};
async function arcFacturar(cid,o){
 if(o.est==='Facturada'||o.busy)return false;
 o.busy=1;
 try{
  const {st,j}=await arcFetch('/arca/emitir',{method:'POST',body:JSON.stringify({idempotency_key:'ecom-'+cid+'-'+o.pl+'-'+o.num,tipo:o.doc?'A':'B',total:o.total,docNro:o.doc||''})});
  if(st===401)throw new Error('El servidor rechazó la clave. Revisala en "Facturación con ARCA propio".');
  if(!j||!j.valido)throw new Error((j&&j.estado&&/^PENDIENTE/.test(j.estado)?'ARCA todavía no devolvió el CAE (estado '+j.estado+'). Volvé a tocar Facturar: no se duplica. ':'')+arcMsg(j,st));
  facturar(cid,o,{nro:String(j.ptoVta).padStart(4,'0')+'-'+String(j.cbteNro).padStart(8,'0'),cae:j.cae||j.caea,caeVto:arcIso(j.caeFchVto),neto:r2(j.impNeto),iva:r2(j.impIva),total:r2(j.impTotal),amb:j.ambiente,qr:j.qrUrl});
  logA('Factura '+o.tipo+' '+o.nro+' autorizada por ARCA ('+j.ambiente+') · CAE '+o.cae);
  return true;
 }finally{o.busy=0}
}
const _ecnew0=ACT.ecnew;
Object.assign(ACT,{
 async ecfac(d){const o=ec(S.cidEc).orders.find(x=>x.id===+d.id);if(!o)return;
  if(!arcOn()){facturar(S.cidEc,o);toast(o.tipo+' '+o.nro+' emitida y contabilizada ✔');render();return}
  toast('Pidiendo el CAE a ARCA…');
  try{await arcFacturar(S.cidEc,o);toast(o.tipo+' '+o.nro+' autorizada por ARCA · CAE '+o.cae+' ✔')}catch(e){toast('✘ '+e.message);modal('No se pudo facturar con ARCA',`<p class="dn">${esc(e.message)}</p><p class="disc">Si el CAE quedó pendiente, volvé a tocar Facturar: el mismo pedido no se duplica.</p>`)}
  render()},
 async ecfall(){const e=ec(S.cidEc),l=e.orders.filter(o=>e.conn[o.pl]&&o.est==='Pendiente');
  if(!arcOn()){l.forEach(o=>facturar(S.cidEc,o));toast(l.length+' ventas facturadas y contabilizadas ✔');render();return}
  let n=0;for(const o of l){try{if(await arcFacturar(S.cidEc,o))n++;toast('ARCA: '+n+' de '+l.length+' autorizadas…')}catch(er){toast('✘ '+er.message);modal('Se frenó en el pedido '+esc(o.num),`<p class="dn">${esc(er.message)}</p><p class="disc">Las anteriores ya quedaron autorizadas.</p>`);break}}
  toast(n+' ventas autorizadas por ARCA y contabilizadas ✔');render()},
 arccfg(){
  modal('Facturación con ARCA propio (sv.arca.sdk)',`<form data-cform="arccfg"><p class="mut" style="margin-top:0">Emite las facturas con <b>CAE real</b> a través del servidor de la carpeta <code>servidor/</code>, usando tu propio certificado de ARCA (sin Afip SDK). El certificado y la clave privada quedan <b>solo en ese servidor</b>.</p>
  <label>URL del servidor</label><input name="url" value="${esc(ARC.url)}" placeholder="http://localhost:8787">
  <label style="margin-top:8px">Clave del servidor (Bearer)</label><input name="key" type="password" autocomplete="off" value="${esc(ARC.key)}" placeholder="La misma que VB_API_KEY o una clave de API y MCP">
  <p class="disc" style="margin:2px 0 8px">Se guardan solo en este navegador. Mientras estén vacías, el módulo sigue facturando en modo simulado.</p>
  <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn gold pri">Guardar</button><button class="btn" type="button" data-cact="arctest">Probar conexión</button>${arcOn()?'<button class="btn" type="button" data-cact="arcoff">Desactivar</button>':''}</p><div id="arcTest" class="disc"></div></form>`)},
 async arctest(){const f=$('#ctb-mbox form'),el=$('#arcTest'),url=String(f.elements.url.value||'').trim(),key=String(f.elements.key.value||'').trim();
  if(!url||!key){el.innerHTML='<span class="dn">Completá la URL y la clave.</span>';return}
  el.textContent='Probando…';
  try{const {st,j}=await arcFetch('/arca/estado',{},{url,key});
   if(st===401)el.innerHTML='<span class="dn">✘ El servidor rechazó la clave.</span>';
   else if(st!==200)el.innerHTML='<span class="dn">✘ '+esc(arcMsg(j,st))+'</span>';
   else{const a=j.arca;el.innerHTML='<span class="'+(a&&a.ok?'up':'dn')+'">'+(a&&a.ok?'✔':'⚠')+' Ambiente <b>'+esc(j.ambiente)+'</b> · CUIT '+esc(j.cuit)+' · punto de venta '+esc(j.ptoVta)+'</span><br><span class="mut">Certificado: '+esc((j.certificado&&j.certificado.subject)||'-')+' · vence '+esc((j.certificado&&j.certificado.vence)||'-')+'</span><br><span class="mut">Servidores de ARCA: '+(a?'app '+esc(a.appServer)+' · db '+esc(a.dbServer)+' · auth '+esc(a.authServer):'sin respuesta'+(j.error?' ('+esc(j.error)+')':''))+'</span>'}
  }catch(e){el.innerHTML='<span class="dn">✘ '+esc(e.message)+'</span>'}},
 async ecnew(){const e=ec(S.cidEc),antes=e.orders.length,auto=e.auto;
  if(!arcOn())return _ecnew0.apply(this,arguments);
  e.auto=false;_ecnew0.apply(this,arguments);e.auto=auto;
  const o=e.orders.length>antes?e.orders[e.orders.length-1]:null;
  if(auto&&o&&o.est==='Pendiente'){try{await arcFacturar(S.cidEc,o);toast('Nueva venta facturada con ARCA ('+o.tipo+' '+o.nro+') ✔')}catch(er){toast('✘ '+er.message)}render()}},
 arcoff(){ARC.url='';ARC.key='';closeModal();toast('Facturación con ARCA propio desactivada: vuelve el modo simulado');render()}
});
FRM.arccfg=f=>{ARC.url=String(f.get('url')||'').trim();ARC.key=String(f.get('key')||'').trim();closeModal();toast(arcOn()?'Facturación con ARCA propio guardada ✔ Las facturas del módulo salen con CAE real':'Facturación con ARCA propio desactivada');logA('Facturación con sv.arca.sdk '+(arcOn()?'configurada':'desactivada'));render()};
{const _ec=V.ecom;V.ecom=function(){let h=String(_ec.apply(this,arguments));
 if(!CL.length)return h;
 const bn=arcOn()?`<div class="modebar" style="border-color:var(--ok)"><span>🧾</span><div style="flex:1"><b>Facturación con ARCA propio activa</b> · cada "Facturar" pide un CAE real al servidor (${esc(ARC.url)}). En homologación los comprobantes no tienen validez fiscal.</div><button class="btn sm" data-cact="arccfg">Configurar</button></div>`
  :`<div class="modebar"><span>🧾</span><div style="flex:1"><b>Facturación simulada.</b> Conectá el servidor con tu certificado de ARCA (sv.arca.sdk) para emitir con CAE real.</div><button class="btn sm pri" data-cact="arccfg">Conectar ARCA propio</button></div>`;
 const i=h.indexOf('<div class="grid g4" style="margin-bottom:14px">');return i<0?bn+h:h.slice(0,i)+bn+h.slice(i)}}
/* Mis Retenciones de ARCA: retenciones y percepciones sufridas de IVA (767) y Ganancias (217) */
const RET_IMPS=[[767,'IVA','SICORE - IMPTO. AL VALOR AGREGADO'],[217,'Ganancias','SICORE - IMPTO. A LAS GANANCIAS']];
async function afsRet(c,P,tick){
 const hoy=new Date(TODAY),desde=new Date(hoy.getFullYear(),hoy.getMonth()-11,1),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const own=c.cuit.replace(/\D/g,'');let n=0,tot=0,sm=0;
 for(const [cod,imp,desc] of RET_IMPS){
  for(let page=1;page<=5;page++){
   const data=await afsRun('mis-retenciones',Object.assign({},P,{mode:'filter',page,size:100,filters:{descripcionImpuesto:desc,fechaRetencionDesde:iso(desde),fechaRetencionHasta:iso(hoy),impuestoRetenido:cod,tipoImpuesto:'IMP',percepciones:true,retenciones:true}}),t=>tick(t,imp));
   const arr=Array.isArray(data)?data:data&&(data.items||data.data||data.results||data.retenciones||data.rows||data.content)||[];
   arr.forEach(o=>{
    const K={};Object.keys(o||{}).forEach(k=>K[k.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')]=o[k]);
    const g=(...ks)=>{for(const x of ks){if(K[x]!=null&&K[x]!=='')return K[x]}for(const x of ks){const k=Object.keys(K).find(k=>k.includes(x));if(k&&K[k]!=null&&K[k]!=='')return K[k]}return''};
    let cu=String(g('cuitagente','cuitretenedor','cuitagenteretencion')).replace(/\D/g,'');if(!cu){const x=String(g('cuit')).replace(/\D/g,'');if(x&&x!==own)cu=x}
    const fr=String(g('fecharetencion','fechaoperacion','fecha')),fe=normFecha(fr.slice(0,10))||(/^\d{4}-\d{2}-\d{2}/.test(fr)?fr.slice(0,10):null)||TODAYISO;
    const monto=Math.abs(pnum(g('importeretenido','importeretencion','importe','monto')));if(!monto)return;
    const tx=(String(g('descripcionoperacion','tipooperacion','operacion','tipo'))+' '+String(g('descripcionregimen','regimen'))).toLowerCase();
    const cbte=String(g('numerocomprobante','nrocomprobante','comprobante')),cert=String(g('numerocertificado','certificado'));
    const ext=imp+'|'+cu+'|'+fe+'|'+monto+'|'+cbte+'|'+cert;tot++;sm+=monto;
    if(RET.some(x=>x.cid===c.id&&x.ext===ext)||(c.retBaja||[]).includes(ext))return;
    RET.push({id:RTID++,cid:c.id,tipo:/percep/.test(tx)?'Percepción':'Retención',imp,jur:'',ag:String(g('denominacionagente','razonsocial','denominacion','agente','nombre'))||(cu?'CUIT '+fmtCuit(cu):'Agente'),cuit:cu.length===11?fmtCuit(cu):cu,cbte:cbte||'—',cert:cert||'—',fecha:fe,monto:r2(monto),est:'Computada',src:'ARCA (Mis Retenciones)',reg:String(g('descripcionregimen','regimen')||''),ext});n++});
   if(arr.length<100)break;
  }
 }
 if(n)logA('Mis Retenciones de ARCA · '+c.n+': '+n+' nuevas');
 return{n,tot,sum:r2(sm)};
}
ACT.afsret=d=>{const c=cl(+d.id);if(!c)return;if(!afsOn())return afsCfg();afsSync(c,['RET'])};

/* Engancha la sincronización real en los botones existentes */
{const _s1=ACT.sync1;ACT.sync1=d=>{const c=cl(+d.id);if(c&&c.real&&afsOn())return afsSync(c);return _s1(d)}}
{const _fc2=FRM.cliente;FRM.cliente=function(f,form){const pw=String(f.get('clave')||''),n0=CL.length,id0=+(f.get('id')||0);_fc2(f,form);const c=id0?cl(id0):(CL.length>n0?CL[CL.length-1]:null);if(c&&pw){setClaveF(c.id,c.cuit,pw);if(c.real&&afsOn()&&CFG.mode==='limpio'&&!id0)setTimeout(()=>afsSync(c),350)}}}
/* Barra de estado de los clientes reales */
{const _sb=syncBar;syncBar=function(c,fuente){if(c.real&&c.syncReal)return`<div class="syncb"><span class="sdot"></span><div style="flex:1;min-width:0"><b>${esc(fuente)}</b> sincronizado con ARCA ${fsync(c.sync)} · conexión real vía Afip SDK</div><button class="btn sm" data-cact="sync1" data-id="${c.id}">⟳ Sincronizar ahora</button></div>`;
 if(c.real&&afsOn())return`<div class="syncb"><span class="sdot"></span><div style="flex:1;min-width:0"><b>${esc(fuente)}</b>: todavía no se sincronizó con ARCA. ${clavesF()[c.id]?'':'Cargá la clave fiscal para traer los datos.'}</div><button class="btn sm pri" data-cact="sync1" data-id="${c.id}">⟳ Sincronizar con ARCA</button></div>`;return _sb(c,fuente)}}
/* Botón de conexión visible en Inicio (modo con tus datos) y en Configuración */
{const _mb=modeBar;modeBar=function(){const h=_mb();if(CFG.mode!=='limpio'||S.role!=='admin')return h;return h+`<div class="modebar" style="${afsOn()?'border-color:var(--ok)':''}"><span>🔌</span><div style="flex:1">${afsOn()?'<b>Conectado a ARCA</b> vía Afip SDK. En la ficha de cada cliente tocá <b>Sincronizar con ARCA</b> para traer sus comprobantes y notificaciones.':'<b>Conectá ARCA</b> para traer automáticamente los comprobantes y notificaciones de cada cliente con su clave fiscal.'}</div><button class="btn ${afsOn()?'':'pri '}sm" data-cact="afscfg">${afsOn()?'Configurar':'Conectar con ARCA'}</button></div>`}}
{const _vc=V.config;V.config=function(){return String(_vc.apply(this,arguments)).replace('<h3>Sincronización con ARCA</h3>',`<h3>Sincronización con ARCA</h3><div class="stat"><span>Conexión real (Afip SDK)</span><b class="${afsOn()?'up':'mut'}">${afsOn()?'Conectada':'Sin configurar'}</b></div><p><button class="btn gold pri sm" data-cact="afscfg">🔌 Conexión con ARCA</button></p>`)}}

/* ---------- Carga con foto: lectura real del QR de ARCA (sin datos inventados) ---------- */
function parseQrArca(s){try{s=String(s||'').trim();let p=null;try{p=new URL(s).searchParams.get('p')}catch(e){}if(!p){const m=s.match(/[?&]p=([^&\s]+)/);p=m?decodeURIComponent(m[1]):null}
 if(!p)return null;p=p.replace(/-/g,'+').replace(/_/g,'/');while(p.length%4)p+='=';const j=JSON.parse(decodeURIComponent(escape(atob(p))));return j&&j.cuit&&j.tipoCmp?j:null}catch(e){return null}}
function iaFromQr(d,cid){
 const tc=String(d.tipoCmp).padStart(3,'0'),L=tcLetra(tc)||'A',cu=fmtCuit(String(d.cuit)),total=r2((+d.importe||0)*((d.moneda&&d.moneda!=='PES'&&+d.ctz)?+d.ctz:1));
 const known=CL.find(c=>c.cuit===cu)||null;let prov=known?known.n:'';
 if(!prov){for(const k of Object.keys(COMP)){const x=(COMP[k].c||[]).concat(COMP[k].v||[]).find(x=>x.cuitCp===cu&&x.cp);if(x){prov=x.cp;break}}}
 if(!prov){const o=IA.items.find(o=>o.cuit===cu&&o.prov&&!/^CUIT /.test(o.prov));if(o)prov=o.prov}
 const disc=L==='A'||L==='M',neto=disc?r2(total/1.21):total,rd=String(d.nroDocRec||''),rec=+d.tipoDocRec===80&&rd.length===11?fmtCuit(rd):(+d.tipoDocRec===99||!+rd||/^8{11}$/.test(rd)?'Consumidor final':'Doc. '+rd);
 return{prov:prov||'CUIT '+cu,cuit:cu,cuenta:'1.1.04',concepto:'Compra',tipo:(TCB[tc]?TCB[tc][1]:'Comprobante '+tc),tc,nro:String(d.ptoVta).padStart(5,'0')+'-'+String(d.nroCmp).padStart(8,'0'),fecha:String(d.fecha||TODAYISO).slice(0,10),neto,al:disc?21:0,total,recCuit:rec,cae:String(d.codAut||''),metodo:'QR ARCA',
  conf:{prov:prov?100:60,nro:100,fecha:100,neto:disc?70:100,iva:disc?70:100}};
}
{const _ck=iaChecks;iaChecks=function(it){if(it.noread)return[{t:'Lectura',ok:false,m:'No se pudo leer el QR de ARCA: tocá Revisar y completá los datos'}];const r=_ck(it);if(it.recCuit==='Consumidor final'){const x=r.find(c=>/receptor/i.test(c.t));if(x)x.m='La factura está a nombre de consumidor final, no de '+cl(it.cid).n+': no da crédito fiscal'}return r}}
{const _ap=iaApply;iaApply=function(it,f,force){delete it.noread;return _ap(it,f,force)}}
{const _add=addIA;addIA=function(f,via){
 if(!(typeof Blob!=='undefined'&&f instanceof Blob))return _add(f,via);
 const it={id:IA.nid++,cid:IA.cid,file:f.name,isImg:/^image\//.test(f.type||''),url:null,estado:'Leyendo',by:iaWho(),via:via||'Subida'};
 try{if(it.isImg)it.url=URL.createObjectURL(f)}catch(e){}
 IA.items.unshift(it);
 const rr=()=>{if((S.view==='ia'||(S.view==='cliente'&&S.cv==='ia'))&&!$('#ctb-modal.on'))render()};
 (async()=>{let raw=null;if(it.isImg&&it.url&&window.qrScan){try{raw=await qrScan(it.url)}catch(e){}}
  const d=parseQrArca(raw);
  if(d)Object.assign(it,iaFromQr(d,it.cid));
  else Object.assign(it,{noread:true,prov:'',cuit:'',cuenta:'1.1.04',concepto:'Compra',tipo:'Factura A',nro:'',fecha:TODAYISO,neto:0,al:21,total:0,recCuit:cl(it.cid).cuit,metodo:it.isImg?'QR no legible':'Archivo sin QR',conf:{prov:0,nro:0,fecha:0,neto:0,iva:0}});
  it.checks=iaChecks(it);
  if(d&&it.checks.every(c=>c.ok)&&iaMin(it)>=90){it.estado='Lista';if(IA.auto){postIA(it);it.auto=true}}else it.estado='Revisar';
  logA('Comprobante subido ('+(d?'QR de ARCA leído':'sin lectura')+'): '+it.file);rr();save()})();
 setTimeout(rr,0);
}}

/* ---------- Retenciones y percepciones: ARCA real, importación de archivos y exportación por cliente ---------- */
const retImpOf=v=>{const t=String(v||'').toLowerCase();if(/767|valor agregado|\biva\b/.test(t))return'IVA';if(/217|ganancia/.test(t))return'Ganancias';if(/ingresos brutos|iibb|\b9\d{2}\b/.test(t))return'IIBB';if(/353|301|351|seguridad social|suss/.test(t))return'SUSS';if(/cheque|25\.?413|debitos y creditos/.test(t))return'Cheque';return null};
function retRowsImport(cid,rows,src){
 const nk=k=>String(k).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 let hi=rows.findIndex(r=>r&&r.some(v=>/fecha/i.test(String(v)))&&r.some(v=>/importe|monto/i.test(String(v))));
 const res={n:0,err:[],dup:0};
 if(hi<0)return null;
 const H=rows[hi].map(nk),f=(...ts)=>{for(const t of ts){const i=H.findIndex(h=>t(h));if(i>=0)return i}return-1};
 const ix={cuit:f(h=>h.includes('cuit')&&(h.includes('agente')||h.includes('ret')||h.includes('perc')),h=>h.includes('cuit')),
  den:f(h=>h.includes('denominacion')||h.includes('razonsocial'),h=>h.includes('agente')&&!h.includes('cuit')),
  imp:f(h=>h==='impuesto'||h==='codigoimpuesto'||h==='impuestoretenido',h=>h.includes('descripcionimpuesto'),h=>h.includes('impuesto')),
  reg:f(h=>h.includes('descripcionregimen'),h=>h.includes('regimen')),
  op:f(h=>h.includes('descripcionoperacion'),h=>h.includes('operacion'),h=>h==='tipo'),
  fe:f(h=>h.includes('fecha')&&(h.includes('ret')||h.includes('perc')),h=>h==='fecha',h=>h.includes('fecha')&&!h.includes('comprobante')&&!h.includes('registr')),
  cert:f(h=>h.includes('certificado')),cbte:f(h=>(h.includes('numero')||h.includes('nro'))&&h.includes('comprobante'),h=>h==='comprobante'),
  monto:f(h=>h.includes('importe')&&(h.includes('ret')||h.includes('perc')),h=>h.includes('importe'),h=>h.includes('monto')),
  jur:f(h=>h.includes('jurisdiccion')||h.includes('provincia'))};
 if(ix.fe<0||ix.monto<0)return null;
 const own=cl(cid).cuit.replace(/\D/g,'');
 rows.slice(hi+1).forEach((r,i)=>{if(!r||!r.some(v=>String(v).trim()))return;const g=k=>ix[k]>=0?String(r[ix[k]]==null?'':r[ix[k]]).trim():'';
  let fe=normFecha(g('fe').slice(0,10))||(/^\d{4}-\d{2}-\d{2}/.test(g('fe'))?g('fe').slice(0,10):(/^\d{5}$/.test(g('fe'))?serialDate(+g('fe')):null));
  const monto=Math.abs(pnum(g('monto')));if(!monto)return;
  const imp=retImpOf(g('imp'))||retImpOf(g('reg'))||'IVA',tx=(g('op')+' '+g('reg')).toLowerCase();
  let cu=g('cuit').replace(/\D/g,'');if(cu===own)cu='';
  const o={cid,fecha:fe,tipo:/percep/.test(tx)?'Percepción':'Retención',imp,jur:imp==='IIBB'?(g('jur')||cl(cid).prov||'Salta'):'',ag:g('den')||(cu?'CUIT '+fmtCuit(cu):''),cuit:cu.length===11?fmtCuit(cu):cu,cbte:g('cbte')||'—',cert:g('cert'),monto:r2(monto),src:src,reg:g('reg')};
  if(o.cert&&RET.some(x=>x.cid===cid&&x.cert===o.cert&&x.cuit===o.cuit&&Math.abs(x.monto-o.monto)<.01)){res.dup++;return}
  if((cl(cid).retBaja||[]).includes(o.imp+'|'+o.cuit+'|'+o.cert+'|'+o.monto)){res.dup++;return}
  const rr=retAdd(o);if(rr.err)res.err.push('Fila '+(hi+i+2)+': '+rr.err[0]);else res.n++});
 return res;
}
{const _rf=CHG.retfile;CHG.retfile=function(v,t){const f=t.files&&t.files[0];if(!f)return;const cid=S.cidRet||CL[0].id,c=cl(cid);
 if(/\.pdf$/i.test(f.name)&&c.real){toast('Los certificados en PDF todavía no se leen solos: subí el Excel o CSV de Mis Retenciones de ARCA, o cargalos a mano');try{t.value=''}catch(e){}return}
 if(/\.pdf$/i.test(f.name))return _rf(v,t);
 fileRows(f,'ret',res=>{if(res.err)return toast('No se pudo leer: '+res.err);
  const r=retRowsImport(cid,res.rows,'ARCA (archivo)');
  if(!r){try{t.value=''}catch(e){}return _rf(v,{files:[f],value:''})}
  logA('Retenciones importadas ('+res.src+') en '+c.n+': '+r.n+' nuevas, '+r.dup+' repetidas, '+r.err.length+' con error');
  modal('Importación de retenciones',`<p>${badge(r.n+' cargadas','ok')} ${r.dup?badge(r.dup+' ya estaban','info'):''} ${r.err.length?badge(r.err.length+' rechazadas','bad'):''} ${badge(res.src,'info')}</p>${r.err.length?`<div class="list">${r.err.slice(0,15).map(e=>`<div><span>❌</span><div class="g">${esc(e)}</div></div>`).join('')}</div>`:''}<p class="mut">Se descuentan solas del IVA, de Ganancias y de Ingresos Brutos del período que corresponde.</p><p><button class="btn gold pri" data-cact="close">Listo</button></p>`);render()});
 try{t.value=''}catch(e){}}}
{const _ra=ACT.retarca;ACT.retarca=function(){const cid=S.cidRet||CL[0].id,c=cl(cid);if(!c)return;if(!c.real)return _ra();
 if(afsOn())return afsSync(c,['RET']);
 modal('Traer retenciones de ARCA',`<p>Para traerlas solas, conectá ARCA con Afip SDK. También podés descargar el archivo desde ARCA y subirlo:</p><ol class="mut" style="margin:0 0 12px 18px;padding:0"><li>Entrá a ARCA con la clave fiscal de <b>${esc(c.n)}</b> → <b>Mis Retenciones</b>.</li><li>Elegí impuesto y fechas, consultá y exportá a Excel o CSV.</li><li>Subilo con <b>📊 Subir Excel o CSV</b>.</li></ol><p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold pri" data-cact="afscfg">🔌 Conectar con ARCA</button><button class="btn" data-cact="close">Cerrar</button></p>`)}}
ACT.retcsv=function(){const cid=S.cidRet||CL[0].id,c=cl(cid),hd=['Fecha','Tipo','Impuesto','Jurisdicción','Agente','CUIT agente','Comprobante','Certificado','Importe','Estado','Origen'];
 const row=x=>[x.fecha,x.tipo,x.imp,x.jur||'',x.ag,x.cuit,x.cbte||'',x.cert||'',+x.monto,x.est||'',x.src||''];
 const per=retList(cid,S.ivaYM).slice().sort((a,b)=>a.fecha<b.fecha?-1:1),ms=lastMonths(12),all=[];ms.forEach(m=>retList(cid,m).forEach(x=>all.push(x)));all.sort((a,b)=>a.fecha<b.fecha?-1:1);
 const res=IMPS.map(i=>[i[0],r2(sum(all.filter(x=>x.imp===i[0]).map(x=>+x.monto)))]);
 xlsxDownload('retenciones_'+c.cuit.replace(/\D/g,'')+'_'+S.ivaYM+'.xlsx',[{name:'Período '+S.ivaYM,rows:[hd,...per.map(row)]},{name:'Últimos 12 meses',rows:[hd,...all.map(row)]},{name:'Resumen por impuesto',rows:[['Impuesto','Total 12 meses'],...res]}]);
 logA('Retenciones exportadas a Excel · '+c.n);toast('Excel de retenciones descargado ✔')};

/* ---------- Auditoría: registro de todo lo que hace cada usuario ---------- */
S.aud=S.aud||{q:'',u:'',cid:'',d:'',h:''};
function audRows(cidFix){const A=S.aud,q=A.q.toLowerCase();return LOGA.filter(x=>{const d=new Date(x.ts),di=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 if(cidFix&&x.cid!==cidFix)return false;if(!cidFix&&A.cid&&String(x.cid||'')!==String(A.cid))return false;if(A.u&&x.u!==A.u)return false;if(A.d&&di<A.d)return false;if(A.h&&di>A.h)return false;if(q&&!(String(x.m)+' '+x.u).toLowerCase().includes(q))return false;return true})}
const audCat=m=>{m=String(m);return /elimin|borr|anul/i.test(m)?['Eliminación','bad']:/edit|cambi|modific|actualiz/i.test(m)?['Modificación','warn']:/sesi[oó]n|usuario|permis/i.test(m)?['Acceso','info']:/sincroniz|arca|afip/i.test(m)?['ARCA','info']:/import|export|descarg|copia/i.test(m)?['Archivos','gold']:['Alta / operación','ok']};
function audTable(rows){return`<div class="tw" style="max-height:620px"><table><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Cliente</th><th>Tipo</th><th>Acción</th></tr></thead><tbody>${rows.slice(0,800).map(x=>{const c=x.cid?CL.find(k=>k.id===x.cid):null,k=audCat(x.m);return`<tr><td style="white-space:nowrap">${new Date(x.ts).toLocaleString('es-AR')}</td><td>${esc(x.u||'—')}</td><td>${c?`<a data-cact="cgo2" data-id="${c.id}" data-v="resumen">${esc(c.n)}</a>`:'<span class="mut">—</span>'}</td><td>${badge(k[0],k[1])}</td><td style="white-space:normal">${esc(x.m)}</td></tr>`}).join('')||'<tr><td colspan="5" class="mut" style="padding:20px;text-align:center">No hay movimientos con esos filtros</td></tr>'}</tbody></table></div>${rows.length>800?'<p class="disc">Se muestran los 800 más recientes. Descargá el Excel para ver todos.</p>':''}`}
V.auditoria=()=>{const A=S.aud,rows=audRows(),us=[...new Set(LOGA.map(x=>x.u).filter(Boolean))],hoy=LOGA.filter(x=>new Date(x.ts).toDateString()===new Date().toDateString()).length;
 return`<div class="ph"><div><h1>Auditoría</h1><p>Registro de todo lo que se hace en el sistema: quién, cuándo y sobre qué cliente. No se puede editar ni borrar desde el sistema, y se mantiene aunque se empiece en limpio.</p></div><button class="btn" data-cact="audxls">⬇ Descargar Excel</button></div>
 <div class="grid g4" style="margin-bottom:14px">${kpi('Movimientos registrados',LOGA.length)}${kpi('Hoy',hoy)}${kpi('Usuarios',us.length,us.join(' · '))}${kpi('Último movimiento',LOGA[0]?new Date(LOGA[0].ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'}):'—',LOGA[0]?esc(LOGA[0].u):'')}</div>
 <div class="card" style="margin-bottom:14px"><div class="fr"><div><label>Buscar</label><input value="${esc(A.q)}" placeholder="Texto, comprobante, CUIT…" data-cchg="audq"></div><div><label>Usuario</label><select data-cchg="audu"><option value="">Todos</option>${us.map(u=>`<option ${A.u===u?'selected':''}>${esc(u)}</option>`).join('')}</select></div><div><label>Cliente</label><select data-cchg="audc"><option value="">Todos</option>${CL.map(c=>`<option value="${c.id}" ${String(A.cid)===String(c.id)?'selected':''}>${esc(c.n)}</option>`).join('')}</select></div><div><label>Desde</label><input type="date" value="${A.d}" data-cchg="audd"></div><div><label>Hasta</label><input type="date" value="${A.h}" data-cchg="audh"></div></div><p class="disc">${rows.length} movimientos con los filtros elegidos.</p></div>
 <div class="card">${audTable(rows)}</div>`};
CV.auditoria=c=>{const rows=audRows(c.id);return`<div class="ph"><div><h1>Auditoría del cliente</h1><p>Todo lo que se hizo sobre ${esc(c.n)}: cargas, ediciones, eliminaciones, importaciones y sincronizaciones con ARCA.</p></div><button class="btn" data-cact="audxls" data-cid="${c.id}">⬇ Descargar Excel</button></div><div class="card">${audTable(rows)}</div>`};
CVAREA.auditoria='cartera';
{const _nc=navCliente;navCliente=function(c){const L=_nc(c),i=L.findIndex(n=>n[0]==='portal');L.splice(i>=0?i+1:L.length,0,['auditoria','Auditoría','🛡️']);return L}}
Object.assign(CHG,{audq(v){S.aud.q=v;render()},audu(v){S.aud.u=v;render()},audc(v){S.aud.cid=v;render()},audd(v){S.aud.d=v;render()},audh(v){S.aud.h=v;render()}});
ACT.audxls=d=>{const cid=+d.cid||0,rows=cid?audRows(cid):audRows(),c=cid?cl(cid):null;
 xlsxDownload('auditoria_'+(c?c.cuit.replace(/\D/g,'')+'_':'')+TODAYISO+'.xlsx',[{name:'Auditoría',rows:[['Fecha y hora','Usuario','Cliente','CUIT','Tipo','Acción'],...rows.map(x=>{const k=x.cid?CL.find(q=>q.id===x.cid):null;return[new Date(x.ts).toLocaleString('es-AR'),x.u||'',k?k.n:'',k?k.cuit:'',audCat(x.m)[0],String(x.m)]})]}]);toast('Auditoría descargada ✔')};

/* ---------- Trasladar un comprobante a otro período de imputación ---------- */
ACT.cbmove=d=>{const F=cbFind(+d.cid,+d.id);if(!F)return;const x=F.x;
 modal('Trasladar comprobante',`<form data-cform="cbmove"><input type="hidden" name="cid" value="${d.cid}"><input type="hidden" name="id" value="${d.id}"><p>${tcBadge(x)} <b>${cbNum(x)}</b> · ${esc(x.cp)} · ${ars2(cbTot(x))}<br><span class="mut">Fecha ${fd(x.fe)} · hoy imputado en ${ymLbl(F.ym)}</span></p><label>Nuevo período de imputación</label><input type="month" name="per" value="${F.ym}" min="${(x.fe||'').slice(0,7)}" required><p class="disc">Se mueve a ese mes en el IVA, los libros y los reportes. La fecha del comprobante no cambia. Queda registrado en la auditoría.</p><p style="display:flex;gap:8px"><button class="btn gold pri">Trasladar</button><button class="btn" type="button" data-cact="close">Cancelar</button></p></form>`)};
FRM.cbmove=f=>{const cid=+f.get('cid'),id=+f.get('id'),per=String(f.get('per')||''),F=cbFind(cid,id);if(!F||!/^\d{4}-\d{2}$/.test(per))return;const x=F.x;
 if(x.fe&&per<x.fe.slice(0,7))return toast('El período no puede ser anterior al mes de la fecha del comprobante');
 if(per===F.ym){closeModal();return}
 const isV=F.list===COMP[F.key].v;F.list.splice(F.i,1);COMP[F.key]._dirty=1;x.per=per;const o=comprobantes(cid,per);(isV?o.v:o.c).push(x);o._dirty=1;
 logA('Comprobante trasladado: '+tcInfo(x.tc)[0]+' '+cbNum(x)+' · '+cl(cid).n+' · de '+F.ym+' a '+per);
 const d=S.rg.d||S.ivaYM,h=S.rg.h||S.ivaYM;S.rg={d:per<d?per:d,h:per>h?per:h};closeModal();toast('Trasladado a '+ymLbl(per)+' ✔');render()};

/*V28-TAIL-START*/
modPermFix();if(!S.role&&(!location.hash||location.hash==='#'))history.replaceState(null,'','#publico');
/*V28-TAIL-END*/
/* ---------- puerta para el marco de Vincular Business ---------- */
window.CTBM={RESTAURADO:_RESTORED,CFGS,LSKEY,otra:()=>ACT.ejemplo2({}),cierra:()=>closeModal(),imprime:()=>{const h=$('#ctb-mbox');if(h)printHTML('<div class="ctb">'+h.innerHTML+'</div>')},
 S,V,CV,ACT,CHG,INP,FRM,CFG,CL,FACT,VEN,DFE,TASKS,LEADS,SERV,PACKS,DOCS,TIPOS,PERM,AREAS,CVAREA,VAREA,USERS,ars,esc,fd,iso,pd,num,
 cl,estF,venEst,tipoOf,navCliente,cliCounts,sctCalc,monoCalc,bandejaItems,aiAnswer,save,logA,modal,waLink,cuitOk,fmtCuit,toast,
 pinta:()=>render(),ir:v=>go(v),cliente:(c,v)=>goC(c,v),sumaLead:l=>{LEADS.unshift(Object.assign({id:LID++,ts:Date.now(),est:'Nueva'},l));save(true)},
 pon:(k,f)=>{const m={go:x=>go=x,goView:x=>goView=x,goC:x=>goC=x,buildNav:x=>buildNav=x,render:x=>render=x,canA:x=>canA=x,areaOn:x=>areaOnF=x,modeBar:x=>modeBar=x,modOff:x=>modOffF=x};m[k](f({go,goView,goC,buildNav,render,canA,modeBar}[k]))}};
})();
