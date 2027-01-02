/* ===== ctb-a · Capa CONTABLE (DEMO_CAPA=rubro,contable · DEMO_CATALOGO=contable) · base (02/01/2027) =====
   Estudio contable sobre el sistema de Vincular Business, pedido del dueño: misma barra, íconos, ingreso, caja, usuarios y Módulos. Arranca sólo
   con lo básico de un estudio; lo demás está y se prende en Sistema → Módulos.
   Archivos: a1 lector de QR · a2 estilos · b motor (cuentas y pantallas del estudio) · c marco (pantallas, módulos, caja, calendario y asistente) ·
   z demo (web pública e integración). Datos de ejemplo rotulados «ejemplo». */
function isCtbBuild(){const D=typeof window!=='undefined'&&window.RAVE_DEMO;return !!(D&&D.catalogo==='contable');}
(function(){if(!isCtbBuild())return;
/* lo que el motor necesita del sistema, con nombre propio */
window.CTBP={toast:m=>toast(String(m||''),/^(✘|No |Falta|Error)/.test(String(m||''))?1:0),go:id=>go(id),pantalla:()=>curScreen,user:()=>user};
/* ventana del motor y los lugares que usaba su barra (ocultos) */
if(document.body&&!document.getElementById('ctb-capa')){const d=document.createElement('div');d.id='ctb-capa';d.className='ctb';
 d.innerHTML='<div id="ctb-modal" role="dialog" aria-modal="true"><div class="mbox" id="ctb-mbox"></div></div><div hidden><div id="ctb-side"></div><div id="ctb-nav"></div><i id="ctb-chipAv"></i><i id="ctb-chipName"></i><i id="ctb-brandName"></i><i id="ctb-nCount"></i><input id="ctb-gs"><i id="ctb-gsr"></i><i id="ctb-modeChip"></i><i id="ctb-login"></i><i id="ctb-pub"></i><i id="ctb-toast"></i></div>';
 document.body.appendChild(d);}
/* módulos del estudio: [clave, pantalla, título, explicación, prendido de entrada] */
window.CTB_MODS=[
 ['ct_bandeja','ctbandeja','Bandeja de entrada','Notificaciones del Domicilio Fiscal, vencimientos y alertas de todos los clientes, en un solo lugar.',1],
 ['ct_agenda','ctagenda','Vencimientos y tareas','Vencimientos por terminación de CUIT y tareas del equipo, con responsable y estado.',1],
 ['ct_avance','ctavance','Avance del mes','Qué falta cargar, liquidar o presentar de cada cliente.',1],
 ['ct_docs','ctdocs','Documentos','Papeles de cada cliente: qué se recibió, qué falta y qué se revisó.',1],
 ['ct_iva','ctiva','IVA y Libro IVA','Posición de IVA de toda la cartera y el Libro IVA Digital.',1],
 ['ct_mono','ctmono','Monotributo','Tope, proyección y recategorización de cada monotributista.',1],
 ['ct_arca','ctarca','Datos de ARCA','Deudas, declaraciones pendientes, comprobantes y cuenta corriente de toda la cartera.',1],
 ['ct_cont','ctcont','Contabilidad del cliente','Libro diario, mayor, estados contables y papeles de trabajo.',1],
 ['ct_hon','cthon','Honorarios','Abonos, facturas del mes, vencidos y cobro en Vender con la caja.',1],
 ['ct_cons','ctcons','Consultas de la web','Lo que te escriben desde tu página, con seguimiento.',1],
 ['ct_resumen','inicio','Resumen de ventas','Ventas del día, tendencia y medios de pago.',0],
 ['ct_sue','ctsue','Sueldos','Liquidación de sueldos de los empleados de tus clientes, recibos y F.931.',0],
 ['ct_banco','ctbanco','Conciliación bancaria','Extracto del banco contra los comprobantes del cliente.',0],
 ['ct_ia','ctia','Cargar facturas con foto','Lee la factura, propone los datos y vos confirmás.',0],
 ['ct_ecom','ctecom','Tiendas online de los clientes','Ventas de Tiendanube, Mercado Libre y otras, para facturar y contabilizar.',0],
 ['ct_inv','ctinv','Inversiones en bolsa','Mercado, cartera, órdenes y perfil del inversor.',0],
 ['ct_rep','ctrep','Informes con tu marca','Informe mensual para cada cliente con el logo del estudio, y exportaciones.',0],
 ['ct_portal','ctportal','Portal del cliente','Lo que ve cada cliente: impuestos, documentos y honorarios.',0],
 ['ct_preg','ctpreg','Preguntas sobre la cartera','Preguntá en castellano por deudas, vencimientos o facturación de un cliente.',0],
 ['ct_api','ctapi','Conexión con otros sistemas','Claves y datos de la cartera para otros programas, sólo lectura.',0]];
/* lo del sistema que un estudio no usa de entrada: está en Módulos y se prende cuando haga falta */
window.CTB_APAGA=['mermas','proveedores','eventos','presup','fidel','cupones','menuadmin','legal','estudio','cartelera','push','crm','reparto','cambios','finanzas','contable','personal','rrhh','tareas','integ','impex','consumo','sorteos','pedidos'];
const SERVICIOS=[['ct-hon','Honorarios mensuales',4800000,'ct-abono',1],['ct-mono','Alta de Monotributo',3500000,'ct-tram'],['ct-recat','Recategorización de Monotributo',2500000,'ct-tram'],['ct-cert','Certificación de ingresos',6000000,'ct-tram'],['ct-manif','Manifestación de bienes',9500000,'ct-tram'],['ct-gan','Declaración de Ganancias y Bienes Personales',18000000,'ct-tram'],['ct-balance','Balance anual y estados contables',48000000,'ct-tram'],['ct-sueldo','Liquidación de sueldos por empleado',1800000,'ct-tram'],['ct-cons','Consulta profesional (1 hora)',4000000,'ct-tram']];
const CATS=[['ct-abono','Abonos','#2563eb'],['ct-tram','Trámites y consultas','#0d9488']];
/* una sola vez, con la demo recién armada: lo básico prendido y lo demás apagado */
window.CTB_BASICO=()=>{const m=S.cfg.mods||(S.cfg.mods={});window.CTB_MODS.forEach(x=>{m[x[0]]=x[4];});window.CTB_APAGA.forEach(k=>{m['s_'+k]=0;});
 ['labels','price_bulk','price_hist','kiosk','lista_prov','foto_auto','consumo','produccion','zebra','sucursales','informes','control','movpagos','hr_vales','count','club_plus','cheques','dolar'].forEach(k=>{m[k]=0;});if(typeof finCfg==='function')try{finCfg().on=false;}catch(e){}};
function base(d){const DD=window.RAVE_DEMO||{};
 d.tenant=Object.assign({},d.tenant,{name:'Estudio Contable Demo',legal:'Estudio Contable Demo (ejemplo)',slogan:DD.slogan||d.tenant.slogan,address:'Mitre 300, Salta (dirección de ejemplo)',phone:'(0387) 400-7300',wa:'5493870007300'});
 d.menu=Object.assign({},d.menu,{title:'ESTUDIO CONTABLE DEMO',sub:{es:'Impuestos, contabilidad y sueldos',en:''},clubOn:false,pitch:{es:'Tu contador, con aviso de vencimientos.',en:''},promo:{on:false,es:'',en:''},footer:{es:'Estudio Contable Demo · demo de Vincular Business',en:''}});
 if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];
 const keep=d.rubros.filter(r=>r.kind==='cobr'||r.kind==='shared'||r.kind==='sysgen');
 d.rubros=CATS.map(([id,name,color])=>({id,name,color,mNom:name.split(' ')[0],mTitle:name,layout:'rows',owner:'',reparte:false,kind:'rubro',mHint:'',active:true})).concat(keep);
 d.products=SERVICIOS.map(([id,name,price,rubro])=>({id,name,sub:'',rubro,price,cost:0,stock:0,unit:'u',barcode:'',active:true,menu:true,desc:'',img:'',vbrSvc:1,noStock:1}));
 d.cfg.comboSeeded=1;d.cfg.negStock=true;/* son servicios: no llevan stock */d.cfg.ticket=Object.assign({},d.cfg.ticket||{},{msg:'Gracias por confiar en el estudio.'});
 d.cfg.ctb=1;d.coupons=[];d.plans=[];d.members=[];d.loyalty=Object.assign({},d.loyalty,{ledger:[],usedOtp:{}});
 d.puestos=[{id:'pu_tit',name:'Contador titular',parent:'',holders:''},{id:'pu_imp',name:'Impuestos y contabilidad',parent:'pu_tit',holders:''},{id:'pu_adm',name:'Administración',parent:'pu_tit',holders:''}];
 d.employees=[['Andrés Villagra','pu_imp','Contador impositivo'],['Sofía Ramos','pu_imp','Liquidación de sueldos'],['Marta Gómez','pu_adm','Administración y atención']].map(([n,p,c],i)=>({id:'em'+(i+1),name:n+' (ejemplo)',puestoId:p,rate:350000+i*10000,pin:String(7300+i*17),active:true,dept:c,cargo:c}));
 d.tasks=[{id:'t1',title:'Revisar la bandeja del Domicilio Fiscal Electrónico',puestoId:'pu_imp',freq:'daily',active:true},{id:'t2',title:'Avisar los vencimientos de la semana',puestoId:'pu_adm',freq:'weekly',dow:1,active:true},{id:'t3',title:'Reclamar honorarios vencidos',puestoId:'pu_adm',freq:'weekly',dow:3,active:true}];
 d.roles=d.roles||{};d.roles.mostrador=Array.from(new Set((d.roles.mostrador||[]).concat(['sell','cash_mov','customers','tasks'])));
 d.users=(d.users||[]).filter(u=>u.role==='admin'||u.role==='empleado');
 d.users.push({id:'us-con',name:'Contador · Andrés',role:'supervisor',pin:'4444',empId:'em1'},{id:'us-sec',name:'Secretaría · Marta',role:'mostrador',pin:'3333',empId:'em3'});
 return d;}
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{base(d);}catch(e){console.warn('ctbBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{S.users=S.users.filter(u=>u.id!=='u-cont');S.customers=S.customers.filter(c=>!c.example);S.sales=S.sales.filter(s=>!(s.demo&&/^hs/.test(s.id)&&s.cust));if(window.CTB)window.CTB.nueva();}catch(e){console.warn('ctbExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function')kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;save();};
})();
