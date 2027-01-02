'use strict';
/* ===== Sistema RAVE · Demo de evaluación · Vincular Business ===== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* V28.5 · último número usado por una caja: si un equipo toma un número que ya se usó, los tickets siguen y no arrancan otra vez en 1 */
/* V28.9 · arriba se ve de quién es la caja; el número es del equipo (sirve para que los tickets no se repitan) */
const cajaDe=s=>typeof cl!=='undefined'&&cl&&cl.ready&&!s.regName&&s.openedBy?'Caja de '+String(s.openedBy).trim().split(/\s+/)[0]:'Caja '+(s.regName?String(s.regName).replace(/^caja /i,''):S.tenant.caja);
const seqDe=(L,pre,loc)=>(L||[]).reduce((a,x)=>{const n=x&&typeof x.n==='string'&&x.n.startsWith(pre)?+x.n.slice(pre.length):0;return n>a?n:a;},+loc||0);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
/* 31/12/2026: si nadie lo eligió, en las demos y clientes nuevos sólo se activa cuando de verdad se vende alcohol o tabaco (no en un corralón o un taller). En Almacén RAVE, igual que siempre */
const RESTR_RX=/\b(?:cervezas?|vinos?|fernet|whisk\w+|vodkas?|gin|aperitivos?|licor\w*|ron|champ\w+|espumantes?|sidras?|malbec|tequila|cigarr\w+|tabacos?|vapes?|vapeador\w*)\b/i;let restrK='',restrV=true;
const restrOn=()=>{if(typeof S==='undefined'||!S||!S.cfg)return true;if(S.cfg.restricted===false)return false;if(S.cfg.restricted===true||IS_CLIENT||!Array.isArray(S.products)||!S.products.length)return true;const k=S.products.length+'|'+(S.rubros||[]).length;if(k!==restrK){restrK=k;restrV=(S.rubros||[]).some(r=>RESTR_RX.test(r.name||''))||S.products.some(p=>!p.archived&&RESTR_RX.test(p.name||''));}return restrV;}; /* V26.63: venta restringida por edad (alcohol/tabaco) */
const now=()=>window.__now?window.__now():Date.now();
const A={}; // acciones (data-act)

/* ---------- SHA-256 síncrono ---------- */
const sha256=(()=>{const K=[],H0=[];let n=2,c=0;
while(c<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break;}
 if(p){if(c<8)H0.push(Math.floor((Math.sqrt(n)%1)*4294967296));K.push(Math.floor((Math.cbrt(n)%1)*4294967296));c++;}n++;}
return s=>{const by=new TextEncoder().encode(s),l=by.length,tot=((l+9+63)>>6)<<6,m=new Uint8Array(tot);m.set(by);m[l]=0x80;
 const dv=new DataView(m.buffer);dv.setUint32(tot-8,Math.floor(l*8/4294967296));dv.setUint32(tot-4,(l*8)>>>0);
 let h=H0.slice();const w=new Uint32Array(64);
 for(let o=0;o<tot;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);
  for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];const s0=((x>>>7)|(x<<25))^((x>>>18)|(x<<14))^(x>>>3);const s1=((y>>>17)|(y<<15))^((y>>>19)|(y<<13))^(y>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0;}
  let [a,b,cc,d,e,f,g,hh]=h;
  for(let i=0;i<64;i++){const S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7));const ch=(e&f)^(~e&g);const t1=(hh+S1+ch+K[i]+w[i])>>>0;
   const S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));const mj=(a&b)^(a&cc)^(b&cc);const t2=(S0+mj)>>>0;
   hh=g;g=f;f=e;e=(d+t1)>>>0;d=cc;cc=b;b=a;a=(t1+t2)>>>0;}
  h=[h[0]+a,h[1]+b,h[2]+cc,h[3]+d,h[4]+e,h[5]+f,h[6]+g,h[7]+hh].map(x=>x>>>0);}
 return h.map(x=>x.toString(16).padStart(8,'0')).join('');};})();

/* ---------- Dinero (centavos enteros) y números ---------- */
const money=c=>{const neg=c<0;c=Math.abs(Math.round(c));const p=Math.floor(c/100),r=c%100;let s=String(p).replace(/\B(?=(\d{3})+(?!\d))/g,'.');if(r)s+=','+String(r).padStart(2,'0');return (neg?'- ':'')+'$ '+s;};
const numAR=(n,d=2)=>{let s=(+n).toFixed(d);if(s.includes('.'))s=s.replace(/\.?0+$/,'');/* V29.31: con 0 decimales 480 salía «48» */const [i,f]=s.split('.');return i.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(f?','+f:'');};
function parseNum(v){if(typeof v==='number')return v;let s=String(v??'').trim().replace(/[$\s]/g,'');if(!s)return NaN;
 if(s.includes(',')){s=s.replace(/\./g,'').replace(',','.');}
 else if((s.match(/\./g)||[]).length>1){s=s.replace(/\./g,'');}
 else if(/^\d{1,3}\.\d{3}$/.test(s)&&!/^0\./.test(s)){s=s.replace('.','');}
 if(!/^-?\d*\.?\d+$/.test(s))return NaN;return parseFloat(s);}
const cents=v=>{const n=parseNum(v);return isNaN(n)?NaN:Math.round(n*100);};
const pesosStr=c=>c?String(c/100).replace('.',','):'';
const split=(total,n)=>{if(n<=0)return[];const b=Math.trunc(total/n);const r=total-b*n;return Array.from({length:n},(_,i)=>b+(i===0?r:0));};
const numIn=(id,c,ph='0',extra='')=>`<input id="${id}" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${c?esc(pesosStr(c)):''}" ${extra}>`;
const val=id=>{const e=document.getElementById(id);return e?e.value:'';};

/* ---------- Fechas (zona del comercio) ---------- */
const TZ='America/Argentina/Salta';
const fDay=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
const fPar=new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false});
const fDT=new Intl.DateTimeFormat('es-AR',{timeZone:TZ,day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const fHM=new Intl.DateTimeFormat('es-AR',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false});
/* 2/1/2027 · el día de una fecha se recuerda por cuarto de hora (ninguna zona horaria cambia de día en el medio): los tableros lo piden cientos de miles de veces */
let DKC=new Map();const dkey=ts=>{if(typeof ts!=='number'||!isFinite(ts))return fDay.format(ts);const k=Math.floor(ts/9e5);let v=DKC.get(k);if(v===undefined){if(DKC.size>6e4)DKC=new Map();v=fDay.format(ts);DKC.set(k,v);}return v;};
const lparts=ts=>{const p={};fPar.formatToParts(ts).forEach(x=>p[x.type]=x.value);return{dow:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),h:(+p.hour)%24,m:+p.minute};};
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const dmy=k=>{const [y,m,d]=k.split('-');return (+d)+'/'+(+m)+'/'+y.slice(2);};
const fmtDT=ts=>fDT.format(ts).replace(',','');
const hm=ts=>fHM.format(ts);
const dowOfKey=k=>new Date(k+'T12:00:00Z').getUTCDay();
const addDays=(k,n)=>{const d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};

/* ---------- Estado + persistencia (IndexedDB; demo sin cifrado) ---------- */
const PERMS={push:'Notificaciones push: campañas a los clientes del Club',finance:'Finanzas: tablero, flujo de fondos, cobrar y pagar (lectura)',finance_edit:'Finanzas: compromisos, bancos, plazos y conciliación',accounting:'Contabilidad: libros, IVA y exportaciones (lectura)',accounting_admin:'Contabilidad: plan de cuentas, IVA de compras, percepciones y cierre de períodos',reparto:'Reparto: cargar envíos, bandeja de despacho y hojas de ruta',reparto_rend:'Reparto: recibir la rendición del repartidor en caja',reparto_drive:'Reparto: copiloto del repartidor (su hoja de ruta)',security:'Seguridad y portero: recibir y responder el timbre y las alarmas',security_alarm:'Alertas silenciosas de seguridad (pánico y coacción)',dashboard:'Ver el Resumen (dashboard del negocio) — sólo el administrador lo otorga',hr:'Recursos Humanos (legajos, turnos, licencias, reportes)',hr_dash:'Tablero de Recursos Humanos — sólo el administrador lo otorga',hr_approve:'Aprobar solicitudes del personal',portal:'Portal del empleado (autoservicio)',sell:'Vender',cash_mov:'Ingresos/egresos de caja',close_cash:'Arqueo y cierre de caja',view_cost:'Ver costos y ganancias',edit_products:'Editar inventario',void:'Anular ventas',impex:'Importar / exportar',staff:'Personal y fichaje (admin)',tasks:'Tareas del personal',integrations:'Integraciones',audit:'Ver auditoría',roles:'Usuarios y permisos',menu_admin:'Administrar menú público',config:'Configuración',customers:'Clientes, fidelización y cupones',devices:'Periféricos y ticket',purchases:'Proveedores y compras',price_lists:'Listas de precio, escalones y acuerdos',credit_ov:'Autorizar excepciones de crédito',transfer_funds:'Traspasar fondos entre cajas y sucursales',audit_read:'Expediente digital de la transacción',pay_detail_edit:'Corregir el detalle de cobros digitales',customers_admin:'Clientes: datos sensibles, baja y eliminación',crm:'Conversaciones con clientes (CRM)'};
const SEED_RUBROS=[
 {id:'promo',name:'Combos y promos',owner:'',reparte:false,alcohol:true,kind:'rubro',color:'#c9963e',mNom:'Promos',mTitle:'Menú de Promos de Bebidas',mHint:'',layout:'grid'},
 {id:'vino',name:'Vinos',owner:'',reparte:false,alcohol:true,kind:'rubro',color:'#7b2d3b',mNom:'Vinos',mTitle:'Vinos',mHint:'Por bodega y variedad',layout:'bodegas'},
 {id:'tabaco',name:'Tabaco y accesorios',owner:'',reparte:false,alcohol:false,kind:'rubro',color:'#6b6a5a',mNom:'Tabaco',mTitle:'Cigarrillos y Tabaco',mHint:'',layout:'rows',age:true},
 {id:'cobr',name:'Cobranza de cuenta corriente',owner:'',reparte:false,alcohol:false,kind:'cobr',color:'#2f6f8f'},
 {id:'gen',name:'Gastos generales',owner:'',reparte:false,alcohol:false,kind:'shared',color:'#777'}];
/* costos y stock de la demo: INVENTADOS (el cliente no los publicó). Costo ≈ 72 % del precio; se reemplazan al cargar el inventario real. */
function seedProducts(){return SEED_PRODS.map((p,i)=>({id:p.id,name:p.nom,sub:p.sub,grupo:p.grupo,rubro:p.cat,price:p.precio*100,cost:Math.round(p.precio*72)*1,stock:(i%7===0?3:10+((i*7)%26)),unit:'u',barcode:p.bc,plu:'',menu:true,active:true,desc:p.desc||'',featured:!!p.destacado,demo:true}))
 .concat([{id:'granel-1',name:'Maní con cáscara a granel',sub:'ejemplo para probar la balanza',grupo:'',rubro:'promo',price:850000,cost:610000,stock:12.5,unit:'kg',barcode:'',plu:'12',menu:false,active:true,desc:'',demo:true}]);}
const BUILD_VER=(typeof window!=='undefined'&&window.RAVE_BUILD&&window.RAVE_BUILD.ver)||'sin dato';
/* Versión que ve la gente: arranca en 1.0 (decisión del dueño, 29/12/2026). Mejora nueva: 1.1; corrección: 1.0.1. Las V26–V29 quedan como historia interna. */
const VB_VERSION='1.0',VB_NOMBRE='Vincular Business '+VB_VERSION;
const vbActualizado=()=>{const m=/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d) UTC/.exec(BUILD_VER);return m?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])).toLocaleString('es-AR',{timeZone:'America/Argentina/Salta',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',',''):BUILD_VER;};
const IS_CLIENT=!!(typeof window!=='undefined'&&window.RAVE_BUILD&&window.RAVE_BUILD.variant==='cliente');
/* sistema de un cliente armado con el molde de las demos y con nube (build.py, DEMO_NUBE=1): nace con su configuración y sin ejemplos */
const ES_NUBE_VB=()=>IS_CLIENT&&!!window.RAVE_BUILD.nube&&typeof kiniLimpio==='function';
/* 31/12/2026 · sistema ENTREGADO a un cliente que todavía no tiene la nube (DEMO_ENTREGA=1): nace vacío, igual que con nube */
const ES_ENTREGA=()=>!IS_CLIENT&&!!(window.RAVE_DEMO&&window.RAVE_DEMO.entrega)&&typeof kiniLimpio==='function';
const DEF=()=>{const d=DEF0();if(ES_NUBE_VB()||ES_ENTREGA()){wsDemoSeed(d);return kiniLimpio(kiniBase(d));}if(IS_CLIENT)return clientClean(d);const r=wsDemoSeed(d);if(typeof paDemoSeed==='function')paDemoSeed(r);if(typeof comboDemoSeed==='function')comboDemoSeed(r);if(typeof isKiniBuild==='function'&&isKiniBuild())kiniBase(r);if(typeof isSoloBuild==='function'&&isSoloBuild())soloBase(r);if(typeof hrDemoSeed==='function')hrDemoSeed(r);if(typeof repDemoSeed==='function')repDemoSeed(r);if(typeof finDemoSeed==='function')finDemoSeed(r);if(typeof pushDemoSeed==='function')pushDemoSeed(r);if(typeof omniDemoSeed==='function')omniDemoSeed(r);if(typeof f2DemoSeed==='function')f2DemoSeed(r);return r;};
/* DEMO: canal mayorista encendido con datos rotulados «ejemplo» (el sistema del cliente nace apagado y sin esto) */
function wsDemoSeed(d){d.cfg=d.cfg||{};if(!d.cfg.wholesale)d.cfg.wholesale={on:true,example:true,allowClub:false,grace:0,levels:[{id:'d',name:'Display'},{id:'f',name:'Fardo'},{id:'p',name:'Pallet'}]};
 wsDemoPres(d.products);d.cfg.wholesale.seeded=1;return wsDemoCust(d);}
/* presentaciones de ejemplo: Display ×6, Fardo ×24 y Pallet ×480 con precio por unidad decreciente (sólo productos por unidad, sin tabaco) */
function wsDemoPres(prods){const el=(prods||[]).filter(p=>p.unit==='u'&&p.rubro!=='tabaco'&&!p.archived&&p.price>0);const ok=el.filter(p=>p.rubro==='vino').concat(el.filter(p=>p.rubro!=='vino'&&p.rubro!=='promo'),el.filter(p=>p.rubro==='promo'));const r100=x=>Math.round(x/100)*100;
 ok.slice(0,4).forEach((p,i)=>{if(p.pres)return;
  p.pres=[{lv:'d',qty:6,unit:r100(p.price*0.92),barcode:''},{lv:'f',qty:24,unit:r100(p.price*0.85),barcode:''},{lv:'p',qty:480,unit:r100(p.price*0.78),barcode:''}];
  if(i===2)p.floor=r100(p.price*0.7);if(i===3)p.wsEx=1;});}
/* modelo anterior (listas L1–L5, escalones, bultos) → presentaciones */
function wsMigrate(st){if(!st.cfg||!st.cfg.wholesale)return;const w=st.cfg.wholesale;
 if(w.lists!==undefined)delete w.lists;if(!Array.isArray(w.levels))w.levels=[{id:'d',name:'Display'},{id:'f',name:'Fardo'},{id:'p',name:'Pallet'}];
 (st.products||[]).forEach(p=>{if(p.prices!==undefined)delete p.prices;if(p.tiers!==undefined)delete p.tiers;if(p.packs!==undefined)delete p.packs;});
 (st.customers||[]).forEach(c=>{if(c.list!==undefined)delete c.list;});
 if(w.example&&!IS_CLIENT&&!w.seeded){wsDemoPres(st.products);w.seeded=1;}}
/* cliente y acuerdo de ejemplo (la demo recrea sus clientes al sembrar, por eso va aparte) */
function wsDemoCust(d){const r100=x=>Math.round(x/100)*100;
 d.customers=d.customers||[];if(!d.customers.some(x=>x.example)){const t=now();d.customers.push({id:'cw-ejemplo-demo',num:d.customers.reduce((m,x)=>Math.max(m,x.num||0),0)+1,name:'Distribuidora',last:'Ejemplo (demo)',birth:'1980-01-01',wa:'+5493875550100',dni:'',cards:[],cardSecrets:{},origin:'ejemplo',consent:{club:true,comm:false,analytics:false,version:'v1-2026-demo',ts:t},ts:t,status:'activo',limit:50000000,secret:'demo-secret-ejemplo-0000',notes:'Cliente de ejemplo del canal mayorista',channel:'mayorista',taxid:'20123456786',term:15,zone:'Salta capital',seller:'',example:true});}
 d.agreements=d.agreements||[];const e=d.products.find(p=>p.wsEx===1);if(e&&!d.agreements.some(x=>x.example)){d.agreements.push({id:'ag-ejemplo-demo',cust:'cw-ejemplo-demo',pid:e.id,price:r100(e.price*0.8),pct:0,from:'',to:'',active:true,by:'ejemplo',ts:now(),example:true});}
 return d;}
/* La copia del CLIENTE nace limpia: sin costos ni stock inventados, sin usuarios/PIN de prueba, sin cupones, planes, Wi-Fi ni redes "de ejemplo". */
function clientClean(d){d.products=d.products.filter(p=>!/granel-1/.test(p.id)).map(p=>{const q=Object.assign({},p);q.cost=0;q.stock=0;delete q.demo;return q;});
 d.cfg.tax={};d.employees=[];d.users=[];d.tasks=d.tasks.slice();d.coupons=[];d.plans=[];d.customers=[];
 d.loyalty.reward='A definir por el comercio';d.menu.wifi={on:false,ssid:'',pass:'',example:false};d.menu.social=(d.menu.social||[]).filter(x=>!x.example);
 d.cfg.ticket.msg='¡Gracias por tu compra!';return d;}
const DEF0=()=>({v:3,
 tenant:{name:'RAVE',legal:'Almacén y Licorería RAVE',slogan:'Almacén y Licorería · Salta',wa:'5493874574892',address:'Urquiza 1052, Salta, Argentina',phone:'(387) 4 57 48 92',cuit:'',iva:'',caja:1,ig:'RAVE_LICORERIA',fb:'LICORERIA_RAVE'},
 rubros:SEED_RUBROS.map(r=>({...r})),branches:[],registers:[],transfers:[],transferEvents:[],payDetails:[],
 payadj:{on:false,stack:false,rules:{}},cortesX:[],
 cfg:{biz:'rubros',permNotice:{ack:true},xfer:{strict:true,closedMode:'transito',approvalOver:0,transitAlertH:0,selfAuth:true,ownerV:1},cashProfile:'simple',negStock:true,tax:{promo:3000000,vino:3000000},fee:{qr:0,modo:0,debito:0,credito:0,pedidosya:0},movAffectProfit:true,payFromCash:true,scaleMode:'peso',ticket:{w:80,msg:'¡Gracias por tu compra! Seguinos en Instagram @rave_licoreria',showLogo:true,legal:true}},
 products:seedProducts(),
 sales:[],sessions:[],movs:[],closures:[],seq:{},
 suppliers:[],pOrders:[],receipts:[],supLedger:[],
 employees:[{id:'e1',name:'Empleado 1',puestoId:'pu_most',rate:250000,pin:'1234',active:true},{id:'e2',name:'Empleado 2',puestoId:'pu_most',rate:250000,pin:'4321',active:true}],
 punches:[],
 puestos:[{id:'pu_soc',name:'Socios / dueños',parent:'',holders:''},{id:'pu_most',name:'Mostrador',parent:'pu_soc',holders:''},{id:'pu_dep',name:'Depósito y reposición',parent:'pu_soc',holders:''}],
 tasks:[
  {id:'t1',title:'Limpiar vitrinas y heladeras',puestoId:'pu_most',freq:'daily',active:true},
  {id:'t2',title:'Reponer bebidas frías',puestoId:'pu_most',freq:'daily',active:true},
  {id:'t3',title:'Control de fechas de vencimiento',puestoId:'pu_most',freq:'weekly',dow:1,active:true},
  {id:'t4',title:'Pedido a proveedores (vinos y promos)',puestoId:'pu_dep',freq:'weekly',dow:5,active:true},
  {id:'t5',title:'Limpieza profunda de freezer',puestoId:'pu_dep',freq:'monthly',dom:1,active:true}],
 taskLogs:[],
 users:[{id:'u1',name:'ADMIN',role:'admin',pin:'1234'},{id:'u2',name:'Supervisor',role:'supervisor',pin:'1111'},{id:'u3',name:'Mostrador',role:'mostrador',pin:'0000'}].concat(IS_CLIENT?[]:[{id:'u5',name:'Repartidor',role:'repartidor',pin:'3333'}]),envios:[],rutas:[],rendRep:[],finCmp:[],finRec:[],journal:[],acClose:[],finIva:[],pcta:[],pushCamps:[],kb:[],finMov:[],finRem:[],
 roles:{admin:Object.keys(PERMS),supervisor:['sell','cash_mov','close_cash','view_cost','edit_products','void','impex','tasks','audit','customers','devices','purchases','price_lists','credit_ov','audit_read','pay_detail_edit','crm','security','reparto','reparto_rend'].concat(IS_CLIENT?[]:['transfer_funds','hr_approve','finance','push']),mostrador:['sell','cash_mov','tasks','customers','crm','security','reparto','reparto_rend'],operador:['sell'],empleado:['portal'],repartidor:['reparto_drive'],contador:['accounting','finance']},
 audit:[],arqDraft:{},batches:[],
 pya:[],events:[],seenEvents:{},simOffline:false,
 arcaRcp:{},
 integ:{arca:{ambiente:'homologacion'},mp:{on:false,mode:'sandbox'},modo:{on:false},pya:{on:false},google:{on:false,account:'',scopes:[],folder:'RAVE Respaldos',gmail:false},wa:{business:false}},
 drive:[],
 customers:[],fiadoPays:[],orderReqs:[],arrep:[],
 loyalty:{goal:10,reward:'Un producto de regalo a elección (hasta $ 5.000) — ejemplo',ledger:[],usedOtp:{}},
 coupons:[
  {id:'cp1',code:'BIENVENIDA10',type:'pct',value:10,min:0,from:'',to:'',maxUses:0,perCust:1,aud:'club',active:true,note:'10 % en tu primera compra (ejemplo)',uses:[]},
  {id:'cp2',code:'CUMPLE15',type:'pct',value:15,min:0,from:'',to:'',maxUses:0,perCust:1,aud:'cumple',active:true,note:'15 % la semana de tu cumpleaños (ejemplo)',uses:[]},
  {id:'cp3',code:'MIL',type:'fixed',value:100000,min:1000000,from:'',to:'',maxUses:0,perCust:0,aud:'todos',active:false,note:'$ 1.000 de descuento en compras desde $ 10.000 (ejemplo, apagado)',uses:[]}],
 plans:[{id:'pl1',name:'Socio Plata',price:300000,period:'mes',pct:5,desc:'5 % de descuento en el mostrador (ejemplo)',active:true}],
 members:[],
 devices:{list:[],scale:{proto:'generico',baud:9600},printer:{kind:'ninguna',w:80},last:null},
 legal:{confirmedBy:'',confirmedAt:0},
 menu:{title:'RAVE DIGITAL',alcFrom:7,alcTo:24,hours:{open:'',close:''},
  sub:{es:'Almacén y Licorería · Salta',en:'Grocery & Liquor store · Salta'},
  promo:{on:true,es:'Comprando **2 combos** o **3 vinos**, el envío es **gratis** dentro del macrocentro y alrededores.',en:'Buy **2 combos** or **3 wines** and delivery is **free** in the downtown area and surroundings.'},
  mapQuery:'Licoreria RAVE, Urquiza 1052, Salta, Argentina',mapUrl:'https://www.google.com/maps/search/?api=1&query=Licoreria+RAVE+Urquiza+1052+Salta+Argentina',reviewUrl:'https://www.google.com/maps/search/?api=1&query=Licoreria+RAVE+Urquiza+1052+Salta+Argentina',
  wifi:{on:true,ssid:'RAVE-Clientes',pass:'rave-demo-2026',example:true},
  social:[{k:'instagram',label:'Instagram',handle:'@rave_licoreria',url:'https://www.instagram.com/rave_licoreria'},{k:'facebook',label:'Facebook',handle:'Licoreria_Rave',url:'https://www.facebook.com/Licoreria_Rave'},{k:'tiktok',label:'TikTok',handle:'@almacen.y.licorer',url:'https://www.tiktok.com/@almacen.y.licorer'},{k:'x',label:'X',handle:'@ejemplo',url:'https://x.com/ejemplo',on:false,example:true},{k:'youtube',label:'YouTube',handle:'@ejemplo',url:'https://www.youtube.com/@ejemplo',on:false,example:true}],
  clubOn:true,pitch:{es:'Comprá tus bebidas —y mucho más— **sin bajarte del auto**. Escaneá este QR y armá tu pedido: **te confirmamos el stock por WhatsApp**, coordinás el pago y te lo alcanzamos en el transcurso de la tarde.',en:'Buy your drinks —and much more— **without leaving your car**. Scan this QR and build your order: **we confirm stock by WhatsApp**, you arrange payment and we bring it to you during the afternoon.'},
  footer:{es:'Almacén y Licorería · Urquiza 1052 · Salta, Argentina',en:'Grocery & Liquor store · Urquiza 1052 · Salta, Argentina'},
  hideTeamBtn:false,version:0,published:null},
 agreements:[],creditOv:[],creditUse:[],
 lastSale:null});
let S=DEF(), user=null;

let CLOUD_HOOK=null;
const PUBLIC_URL=()=>(window.RAVE_BUILD&&window.RAVE_BUILD.publicUrl)||('https://raveholding.github.io/'+((window.RAVE_BUILD&&window.RAVE_BUILD.variant==='cliente')?'AlmacenRAVE/':'raveV2/'));
const DBNAME=(typeof window!=='undefined'&&window.RAVE_BUILD&&window.RAVE_BUILD.db)||'rave-cliente-v3';
function idb(){return new Promise((res,rej)=>{if(typeof indexedDB==='undefined')return rej();const r=indexedDB.open(DBNAME,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{try{d.close();}catch(e){}};res(d);};r.onerror=()=>rej(r.error);});}
/* V29.20 · si la base del navegador no contesta (la tiene tomada otra ventana o quedó a medio borrar), el arranque sigue con los datos de ejemplo en vez de quedar en blanco */
async function loadState(){return Promise.race([loadState0(),new Promise(r=>setTimeout(()=>r(null),4000))]);}
async function loadState0(){try{const db=await idb();return await new Promise(res=>{const q=db.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);});}catch(e){return null;}}
let saveT;function save(){if(CLOUD_HOOK){CLOUD_HOOK.persist();return;}clearTimeout(saveT);saveT=setTimeout(async()=>{try{const db=await idb();db.transaction('kv','readwrite').objectStore('kv').put(JSON.parse(JSON.stringify(S)),'state');}catch(e){}},300);}
/* "Proveedores y compras" es un permiso nuevo: si ningún rol lo tiene todavía (datos anteriores), lo reciben administrador y supervisor; si ya existe, se respeta lo que el dueño decidió */
function rolesMigrate(r){if(!r)return r;if(Array.isArray(r.admin))for(const p of['transfer_funds','customers_admin','dashboard','hr','hr_dash','hr_approve','portal','security','security_alarm','reparto','reparto_rend','reparto_drive','finance','finance_edit','accounting','accounting_admin','push'])if(!r.admin.includes(p))r.admin.push(p);if(!r.contador)r.contador=['accounting','finance']; /* V26.72: contador = sólo lectura */if(!r.empleado)r.empleado=['portal'];if(!r.repartidor)r.repartidor=['reparto_drive']; /* V26.69 */ /* V26.64: el rol «empleado» sólo ve su portal; Resumen y tablero de RR. HH. nunca se otorgan solos a otro rol */ /* transfer_funds y customers_admin NUNCA se otorgan en silencio a otros roles (4.23.1 / 4.24.3) */
 for(const perm of['purchases','price_lists','credit_ov','audit_read','pay_detail_edit']){const any=Object.values(r).some(a=>Array.isArray(a)&&a.includes(perm));if(!any){if(Array.isArray(r.supervisor))r.supervisor.push(perm);if(Array.isArray(r.admin))r.admin.push(perm);}}return r;}
function mergeDefaults(st){const d=DEF();for(const k of Object.keys(d)){if(st[k]===undefined)st[k]=d[k];}rolesMigrate(st.roles);if(st.cfg&&!st.cfg.rep69&&st.roles){['supervisor','mostrador'].forEach(k=>{const L=st.roles[k];if(Array.isArray(L))['reparto','reparto_rend'].forEach(p=>{if(!L.includes(p))L.push(p);});});st.cfg.rep69=1;} /* V26.69: una sola vez; después decide el dueño */if(st.cfg&&st.cfg.permNotice===undefined)st.cfg.permNotice={ack:false};if(!IS_CLIENT&&st.cfg&&st.cfg.wholesale===undefined)wsDemoSeed(st);wsMigrate(st);bizMigrate(st);if(!IS_CLIENT&&typeof comboDemoSeed==='function')comboDemoSeed(st);if(!IS_CLIENT&&typeof hrDemoSeed==='function')hrDemoSeed(st);if(!IS_CLIENT&&typeof repDemoSeed==='function')repDemoSeed(st);if(!IS_CLIENT&&typeof finDemoSeed==='function'&&st.cfg&&!st.cfg.fin)finDemoSeed(st);if(!IS_CLIENT&&typeof pushDemoSeed==='function'&&st.cfg&&!st.cfg.push)pushDemoSeed(st);return st;}
/* V26.14: el viejo «perfil sin rubros» de traspasos pasa a ser el tipo de negocio; el dueño (administrador) mueve fondos con su propia autorización */
function bizMigrate(st){if(!st.cfg)return;if(typeof isSoloBuild==='function'&&isSoloBuild()){st.cfg.biz='owner';st.cfg.bizLocked=1;}if(typeof isKiniBuild==='function'&&isKiniBuild()){st.cfg.biz='owner';st.cfg.bizLocked=1;if(!st.cfg.kiniOnlyV&&st.cfg.wholesale){st.cfg.wholesale.only=true;(st.customers||[]).forEach(c=>{c.channel='mayorista';});st.cfg.kiniOnlyV=1;}const D0=typeof window!=='undefined'&&window.RAVE_DEMO;if(D0&&D0.fijo&&D0.canal==='may'&&D0.cli&&st.cfg.wholesale&&!st.cfg.wholesale.cli){st.cfg.wholesale.on=true;st.cfg.wholesale.only=true;st.cfg.wholesale.cli=true;} /* V27.9: la demo Mayorista vende sólo a comercios, también con datos ya guardados */}if(!st.cfg.biz)st.cfg.biz=(st.cfg.xfer&&st.cfg.xfer.noRubro)?'owner':'rubros';
 st.cfg.xfer=st.cfg.xfer||{};if(!st.cfg.xfer.ownerV){st.cfg.xfer.selfAuth=true;st.cfg.xfer.ownerV=1;}}

/* ---------- Permisos, auditoría ---------- */
const can=p=>!!user&&(user.role==='admin'||(S.roles[user.role]||[]).includes(p));
/* V26.14: dar o quitar permisos y crear usuarios es SÓLO del administrador (no es un permiso delegable) */
const isAdm=()=>!!user&&user.role==='admin';
function audit(action,detail,meta){const prev=S.audit.length?S.audit[S.audit.length-1].hash:'GENESIS';const e={id:uid(),ts:now(),user:user?user.name:'sistema',action,detail:String(detail||'').slice(0,400),prev};
 /* V26.9 · 4.23.6/4.23.8: datos estructurados opcionales (entidad, id, valor anterior/nuevo, motivo) y rol; no entran al hash (el encadenado de siempre sigue verificando) */
 if(user&&user.role)e.role=user.role;if(meta){if(meta.ent)e.ent=String(meta.ent).slice(0,40);if(meta.eid)e.eid=String(meta.eid).slice(0,80);if(meta.old!=null)e.old=String(meta.old).slice(0,300);if(meta.nw!=null)e.nw=String(meta.nw).slice(0,300);if(meta.reason)e.reason=String(meta.reason).slice(0,300);}
 e.hash=sha256(prev+'|'+e.ts+'|'+e.user+'|'+action+'|'+e.detail);S.audit.push(e);save();}
const allAudit=()=>S.auditX&&S.auditX.length?S.audit.concat(S.auditX).sort((a,b)=>a.ts-b.ts):S.audit;
function verifyAudit(){let prev='GENESIS';for(let i=0;i<S.audit.length;i++){const e=S.audit[i];if(e.prev!==prev||e.hash!==sha256(prev+'|'+e.ts+'|'+e.user+'|'+e.action+'|'+e.detail))return i+1;prev=e.hash;}return 0;}

/* ---------- UI helpers ---------- */
function toast(msg,err){const t=document.createElement('div');t.textContent=msg;if(err)t.className='e';$('#toast').appendChild(t);setTimeout(()=>t.remove(),3200);}
function modal(title,body,opt={}){const root=$('#modal-root');const w=document.createElement('div');w.className='ov';
 w.innerHTML=`<div class="dlg ${opt.wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="mb">${body}</div><div class="merr" role="alert"></div><div class="mf">${opt.noCancel?'':`<button class="btn ghost" data-m="x">${esc(opt.cancelText||'Cancelar')}</button>`}${opt.ok===false?'':`<button class="btn gold" data-m="ok">${esc(opt.okText||'Aceptar')}</button>`}</div></div>`;
 root.appendChild(w);const close=()=>w.remove();
 w.addEventListener('click',async e=>{const b=e.target.closest('.mf [data-m]');if(!b)return;   /* sólo los botones del pie: un chip con data-m dentro del cuerpo (p. ej. el medio de pago) no confirma el modal */
  if(b.dataset.m==='x'){close();return;}
  const r=opt.onOk?await opt.onOk(w):true;if(r!==false)close();});
 w._err=m=>{w.querySelector('.merr').textContent=m||'';};
 setTimeout(()=>{const f=w.querySelector('input,select,textarea,button');f&&f.focus();},30);
 return w;}
function confirmBox(title,msg,onYes,okText='Confirmar'){return modal(title,`<p>${msg}</p>`,{okText,onOk:()=>{onYes();}});}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=$$('#modal-root .ov');if(o.length)o[o.length-1].remove();}});
/* V26.51 · con una ventana abierta, Tab y Mayús+Tab recorren SÓLO los campos y botones de esa ventana (la de más arriba)
   y vuelven al primero: el cursor nunca se va a la pantalla de atrás, donde se podría escribir sin querer */
const modalFocusables=w=>[...w.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(el=>!el.disabled&&el.tabIndex>=0&&el.type!=='hidden'&&!el.closest('[hidden],[inert]')&&(el.offsetWidth||el.offsetHeight||el.getClientRects().length));
document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const o=$$('#modal-root .ov');if(!o.length)return;const top=o[o.length-1];const f=modalFocusables(top);
 if(!f.length){e.preventDefault();return;}const first=f[0],last=f[f.length-1],a=document.activeElement;
 if(!top.contains(a)){e.preventDefault();(e.shiftKey?last:first).focus();return;}
 if(!e.shiftKey&&a===last){e.preventDefault();first.focus();}else if(e.shiftKey&&a===first){e.preventDefault();last.focus();}},true);
document.addEventListener('focusin',e=>{const o=$$('#modal-root .ov');if(!o.length)return;const top=o[o.length-1];if(!top.contains(e.target)&&e.target.closest&&e.target.closest('#app')){ /* sólo la pantalla de atrás; no el Asistente ni ayudas temporales */const f=modalFocusables(top);if(f.length)f[0].focus();}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const f=A[el.dataset.act];if(f){e.preventDefault();f(el,e);}});
/* campos numéricos: todo seleccionado al entrar (también con mouse) */
let _md=false;
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.matches&&t.matches('input[inputmode="decimal"],input[inputmode="numeric"]'))setTimeout(()=>{try{t.select();}catch(_){}},0);});
document.addEventListener('mousedown',e=>{_md=!!(e.target.matches&&e.target.matches('input[inputmode="decimal"],input[inputmode="numeric"]')&&document.activeElement!==e.target);});
document.addEventListener('mouseup',e=>{if(_md){e.preventDefault();_md=false;try{e.target.select();}catch(_){}}});

function download(name,content,type){const blob=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const cell=v=>{if(typeof v==='number')return String(v).replace('.',',');let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
function toCSV(h,rows){return '﻿'+[h,...rows].map(r=>r.map(cell).join(';')).join('\r\n');}
function toXLS(h,rows){const f=v=>{let s=typeof v==='number'?String(v):String(v??'');if(typeof v!=='number'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return esc(s);};
 return '﻿<html><head><meta charset="utf-8"></head><body><table border="1"><tr>'+h.map(x=>`<th>${esc(x)}</th>`).join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>`<td>${f(v)}</td>`).join('')+'</tr>').join('')+'</table></body></html>';}
/* ===== Datos oficiales del desarrollador (se mantienen en TODOS los productos) ===== */
const VB={name:'VINCULAR BUSINESS',phone:'(387) 4484132',wa:'5493874484132',mail:'vincularbusiness@gmail.com',lema:'Tu idea, en buenas manos.',web:'https://www.vincularbusiness.com.ar/'};
const vbWeb=()=>VB.web?`<a href="${VB.web}" target="_blank" rel="noopener noreferrer">${VB.web.replace(/^https?:\/\//,'').replace(/\/$/,'')}</a>`:'';
const vbWa=txt=>'https://wa.me/'+VB.wa+(txt?'?text='+encodeURIComponent(txt):'');
const vbBanner=(st)=>`<div class="vbb" style="position:relative;max-width:${st||'520px'};margin:0 auto"><img src="${VB_BANNER}" alt="Vincular Business · Digitalización, software de gestión y fidelización para comercios y servicios de Argentina · Celular ${VB.phone} · ${VB.mail}" loading="lazy" width="1200" height="669" style="display:block;width:100%;height:auto;border-radius:12px"><a class="vbb-a" href="${vbWa('Hola Vincular Business! Quiero consultar por el sistema de gestión.')}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${VB.phone}" style="position:absolute;left:5.2%;top:85%;width:24.9%;height:8.5%;border-radius:999px"></a><a class="vbb-a" href="mailto:${VB.mail}" aria-label="Correo ${VB.mail}" style="position:absolute;left:31.8%;top:85%;width:44%;height:8.5%;border-radius:999px"></a></div>`;
const vbButtons=()=>`<div class="vbbtns" style="display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.6rem"><a class="btn sm" style="background:#0f7a3f;color:#fff;min-height:48px;display:inline-flex;align-items:center;text-decoration:none" href="${vbWa('Hola Vincular Business! Quiero consultar por el sistema de gestión.')}" target="_blank" rel="noopener noreferrer">💬 WhatsApp ${VB.phone}</a><a class="btn sm" style="min-height:48px;display:inline-flex;align-items:center;text-decoration:none" href="tel:+${VB.wa}">📞 Llamar</a><a class="btn sm" style="min-height:48px;display:inline-flex;align-items:center;text-decoration:none" href="${VB.web}" target="_blank" rel="noopener noreferrer">🌐 Página web</a><a class="btn sm" style="min-height:48px;display:inline-flex;align-items:center;text-decoration:none" href="mailto:${VB.mail}">✉️ Correo</a></div>`;
const vbFooter=(withBanner)=>`<div class="vbcred" style="margin-top:1rem">${withBanner?vbBanner()+vbButtons():''}<p class="sm mut" style="margin:.5rem 0 0;text-align:center">Desarrollado por <b>${VB.name}</b> · Celular ${VB.phone}${VB.web?' · '+vbWeb():''} · ${VB.mail}<br><i>“${VB.lema}”</i></p></div>`;
const MET={efectivo:'Efectivo',fiado:'Cta. cte. / Fiado',mixto:'Pago mixto',debito:'Débito',credito:'Crédito',transferencia:'Transferencia',qr:'QR / Mercado Pago',modo:'MODO',pedidosya:'PedidosYa',monedero:'Monedero (saldo)',giftcard:'Gift card / voucher'};
const rubName=id=>(S.rubros.find(r=>r.id===id)||{name:'(sin rubro)'}).name;
const rub=id=>S.rubros.find(r=>r.id===id);
const UNITS={u:'Und.',kg:'Kg.',l:'Lt.'};const unitLbl=u=>UNITS[u]||u;
const negOK=()=>S.cfg.negStock!==false;
/* ===== V26.14 · Tipo de negocio =====
   · 'rubros' (por defecto, Almacén RAVE): cada rubro es una persona; reparto, sueldo, impuesto y caja por rubro.
   · 'owner'  (mayorista / un solo dueño): NO hay rubros por persona. Los productos se agrupan en «categorías» (sólo para ordenar
     inventario y menú); el dinero es todo del dueño: ningún movimiento pide rubro (se usa un concepto interno oculto, «Caja del negocio»,
     porque el servidor exige rubro en todo movimiento) y el arqueo es el de un solo dueño (sin sueldo, merienda, impuestos ni reparto). */
const BIZ_TYPES={rubros:'Por rubros, cada uno con su responsable',owner:'Un solo dueño'}; /* V26.66: el tipo de negocio dice de quién es el dinero; minorista/mayorista va aparte (canales de venta) */
const ownerMode=()=>!!(typeof S!=='undefined'&&S&&S.cfg&&S.cfg.biz==='owner');
const RW=cap=>ownerMode()?(cap?'Categoría':'categoría'):(cap?'Rubro':'rubro');
const RWs=cap=>ownerMode()?(cap?'Categorías':'categorías'):(cap?'Rubros':'rubros');
function ensureRubro(id,name,kind){let r=S.rubros.find(x=>x.id===id);if(!r){r={id,name,kind:kind||'sysgen',color:'#6b7280',sys:true,reparte:false,owner:'',active:true};S.rubros.push(r);}return r.id;}
/* concepto interno de todo el dinero del dueño (ingresos, egresos, pagos): sirve para ingreso y egreso */
const ownerRubro=()=>ensureRubro('sys-gen','Caja del negocio','sysgen');
const canOver=p=>negOK()&&!(p&&p.needStock)&&!(typeof isKit==='function'&&isKit(p)&&p.kit.some(k=>{const c=prod(k.pid);return c&&c.needStock;}));
const stockTxt=p=>{const v=(typeof isKit==='function'&&isKit(p))?kitStock(p):p.stock;return(v<0?'−'+Math.abs(v):String(v).replace('.',','))+' '+unitLbl(p.unit)+(typeof isKit==='function'&&isKit(p)?' (combo)':'');};
const empName=id=>(S.employees.find(e=>e.id===id)||{name:'—'}).name;
const openSess=()=>(typeof cajaJoin==='function'&&cajaJoin())||S.sessions.find(s=>!s.closedAt&&(s.caja===undefined||s.caja===S.tenant.caja)); /* la sesión abierta de ESTE equipo (otros equipos tienen la suya) */
const saleOk=s=>s.status==='ok';
const lineTotal=it=>(it.tr&&it.amt>0?it.amt:Math.round(it.qty*it.price))-(it.disc||0)+(it.pa||0); /* V26.49: pa = recargo(+)/descuento(−) por medio de pago repartido */
const lineCost=it=>Math.round(it.qty*it.cost);
const initial=n=>(String(n||'?').trim()[0]||'?').toUpperCase();

/* exportaciones disponibles en cualquier área */
const EXPORTS={
 productos:{t:'Inventario',perm:'impex',h:()=>['id','nombre','rubro','precio','costo','stock','unidad','codigo_barras','menu','activo'],rows:()=>S.products.map(p=>[p.id,p.name,rubName(p.rubro),p.price/100,can('view_cost')?p.cost/100:'',p.stock,unitLbl(p.unit),p.barcode,p.menu?'si':'no',p.active?'si':'no'])},
 ventas:{t:'Ventas (una fila por ítem)',perm:'impex',h:()=>['nro','fecha','usuario','canal','medio','estado','documento','rubro','producto','cantidad','precio','importe','comision_total_venta','pagos','a_cuenta_corriente','estado_pago'],rows:()=>S.sales.flatMap(s=>s.items.map(it=>[s.n,fmtDT(s.ts),s.user,s.channel||'local',salePayLabel(s),s.status,(s.arca&&s.arca.cae?'factura '+s.arca.letra+' '+String(s.arca.pto).padStart(4,'0')+'-'+String(s.arca.nro).padStart(8,'0')+' CAE '+s.arca.cae:s.doc),rubName(it.rubro),it.name,it.qty,it.price/100,lineTotal(it)/100,(s.fee||0)/100,salePays(s).map(pp=>(MET[pp.m]||pp.m)+' '+(pp.a/100)).join(' + '),saleFiadoAmt(s)/100,PSTATE_TXT[salePayState(s)]]))},
 movimientos:{t:'Ingresos y egresos de caja',perm:'impex',h:()=>['fecha','tipo','rubro','concepto','importe','usuario','caja_sesion'],rows:()=>S.movs.map(m=>[fmtDT(m.ts),m.type,m.rubroName||rubName(m.rubro),m.concept,m.amount/100,m.user,m.sessId])},
 cierres:{t:'Cajas cerradas',perm:'impex',h:()=>['fecha','caja','cerro','ventas','efectivo_esperado','declarado','diferencia','sello'],rows:()=>S.closures.map(c=>[fmtDT(c.ts),c.caja,c.user,c.data.total/100,c.data.expectedCash/100,c.data.declared/100,c.data.diff/100,c.hash])},
 fichadas:{t:'Fichadas del personal',perm:'impex',h:()=>['fecha','empleado','tipo','metodo','dispositivo'],rows:()=>S.punches.map(p=>[fmtDT(p.ts),empName(p.empId),p.kind==='in'?'Entrada':'Salida',p.method,p.device])},
 empleados:{t:'Empleados',perm:'impex',h:()=>['id','nombre','puesto','valor_hora','activo'],rows:()=>S.employees.map(e=>[e.id,e.name,(S.puestos.find(p=>p.id===e.puestoId)||{}).name||'',e.rate/100,e.active?'si':'no'])},
 tareas:{t:'Tareas del personal',perm:'impex',h:()=>['id','tarea','puesto','frecuencia','dia','activa'],rows:()=>S.tasks.map(t=>[t.id,t.title,(S.puestos.find(p=>p.id===t.puestoId)||{}).name||'',t.freq,t.freq==='weekly'?DIAS[t.dow]:t.freq==='monthly'?t.dom:'',t.active?'si':'no'])},
 pedidosya:{t:'Pedidos PedidosYa',perm:'impex',h:()=>['ref','fecha','cliente','estado','total'],rows:()=>S.pya.map(o=>[o.ref,fmtDT(o.ts),o.customer,o.status,o.total/100])},
 auditoria:{t:'Auditoría',perm:'audit',h:()=>['fecha','usuario','accion','detalle','hash'],rows:()=>allAudit().map(a=>[fmtDT(a.ts),a.user,a.action,a.detail,a.hash])},
 clientes:{t:'Clientes del Club (datos personales)',perm:'impex',h:()=>['nombre','apellido','nacimiento','whatsapp','origen','consent_club','consent_comercial','fecha'],rows:()=>S.customers.map(c=>[c.name,c.last,c.birth,c.wa,c.origin,c.consent.club?'si':'no',c.consent.comm?'si':'no',fmtDT(c.ts)])}
};
const expBar=ent=>`<span class="row noprint"><button class="btn sm" data-act="exp" data-ent="${ent}" data-fmt="csv">Exportar CSV</button><button class="btn sm" data-act="exp" data-ent="${ent}" data-fmt="xls">Exportar Excel</button></span>`;
A.exp=el=>{const E=EXPORTS[el.dataset.ent];if(!E)return;if(!can(E.perm)){toast('No tenés permiso para exportar esto',1);return;}
 const go=()=>{const rows=E.rows(),h=E.h();if(el.dataset.fmt==='xls')download((window.RAVE_DEMO?'':'rave-')+el.dataset.ent+'.xls',toXLS(h,rows),'application/vnd.ms-excel;charset=utf-8');else download((window.RAVE_DEMO?'':'rave-')+el.dataset.ent+'.csv',toCSV(h,rows),'text/csv;charset=utf-8');audit('EXPORTAR',el.dataset.ent+' ('+rows.length+' filas, '+el.dataset.fmt+')');toast('Exportado: '+rows.length+' filas');};
 if(el.dataset.ent==='clientes')confirmBox('Datos personales','Vas a exportar datos personales de clientes (Ley 25.326). ¿Confirmás?',go);else go();};

/* ---------- Íconos ---------- */
const IC={home:'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',cart:'M3 4h2l2.4 11h10.2L20 7H6M9 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',cash:'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',moto:'M5 17a2 2 0 1 0 0-.01M19 17a2 2 0 1 0 0-.01M7 17h8l3-6h-4l-2-4H7',users:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20c0-3.5 3-5 6-5s6 1.5 6 5M17 11a2.5 2.5 0 1 0 0-5M21 19c0-2.5-1.5-3.8-3.5-4.2',check:'M4 12l5 5L20 6',file:'M6 3h8l4 4v14H6zM14 3v4h4',plug:'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',gear:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M19 12l2-1-1-3-2 .5-1.5-1.5L17 5l-3-1-1 2h-2L10 4 7 5l.5 2.5L6 9l-2-.5-1 3 2 1v2l-2 1 1 3 2-.5 1.5 1.5L7 21l3 1 1-2h2l1 2 3-1-.5-2.5L18 17l2 .5 1-3-2-1z',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'};
const ico=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]||IC.file}"/></svg>`;

/* ---------- Router / pantallas ---------- */
const SCREENS={};
let curScreen='inicio';
function reg(id,t,icon,perm,render,after,sec){SCREENS[id]={t,icon,perm,render,after,sec};}
function go(id){location.hash='#panel/'+id;}
function route(){const h=location.hash||'#menu';
 if(h.startsWith('#tarjeta')&&typeof cardImportFromHash==='function'){const ok=cardImportFromHash();if(ok)toast('Tu tarjeta del Club quedó guardada en este celular.');route();return;}
 if(h.startsWith('#sello=')&&typeof selloRoute==='function'){selloRoute(h);return;} /* V26.67: chip NFC / QR del mostrador */
 if(h==='#mitarjeta'||h.startsWith('#mitarjeta/')){$('#panel').hidden=true;$('#login').hidden=true;showMenu();setTimeout(()=>{try{const fr=$('#pubframe');if(fr&&fr.contentWindow&&fr.contentWindow.RAVE_OPEN_MYCARD)fr.contentWindow.RAVE_OPEN_MYCARD();}catch(e){}},50);return;}
 if(h.startsWith('#expediente/')&&typeof expRoute==='function'){expRoute(h);return;}
 $('#pub').hidden=true;$('#login').hidden=true;$('#panel').hidden=true;
 if(h.startsWith('#panel')){if(!user){location.hash='#acceso';return;}showPanel(h.split('/')[1]||'inicio');}
 else if(h==='#acceso'){showLogin();}
 else{showMenu();}}
window.addEventListener('hashchange',route);

const NAV=[['inicio','Resumen'],['vender','Operación'],['pedidos','Operación'],['caja','Operación'],['cajasx','Operación'],['arqueo','Operación'],['cierres','Operación'],['inventario','Operación'],['presup','Operación'],['mermas','Operación'],['proveedores','Operación'],['reparto','Operación'],['copiloto','Operación'],['seguridad','Operación'],
 ['clientes','Clientes y fidelización'],['fidel','Clientes y fidelización'],['fidplus','Clientes y fidelización'],['crm','Clientes y fidelización'],['monedero','Clientes y fidelización'],['cupones','Clientes y fidelización'],
 ['personal','Equipo'],['rrhh','Equipo'],['portal','Equipo'],['tareas','Equipo'],['menuadmin','Menú y web'],['legal','Menú y web'],
 ['nube','Sistema'],['dispositivos','Sistema'],['impex','Sistema'],['integ','Sistema'],['roles','Sistema'],['auditoria','Sistema'],['config','Sistema']];
/* V26.64: el Resumen (dashboard) es del administrador/dueño; otro rol lo ve sólo si el administrador le da el permiso «dashboard». Sin él, la pantalla de inicio es Vender (o la primera permitida). */
const scrOk=k=>!!SCREENS[k]&&(!SCREENS[k].perm||can(SCREENS[k].perm))&&(!SCREENS[k].show||SCREENS[k].show());
function homeScreen(){if(scrOk('inicio')&&!(typeof uxCompact==='function'&&uxCompact()&&scrOk('vender')))return 'inicio';if(scrOk('vender'))return 'vender';const f=NAV.map(x=>x[0]).find(scrOk)||Object.keys(SCREENS).find(scrOk);return f||'inicio';}
function showPanel(id){const prevScr=curScreen,prevY=window.scrollY||document.documentElement.scrollTop||0;if(!scrOk(id))id=homeScreen();if(id==='inicio'&&!scrOk('inicio'))id=homeScreen();if(id==='inicio'&&typeof uxCompact==='function'&&uxCompact()&&scrOk('vender'))id='vender';if(!scrOk(id)){curScreen=id;$('#panel').hidden=false;$('#view').innerHTML='<div class="card"><h1>Sin pantallas habilitadas</h1><p>Tu usuario todavía no tiene permisos. Pedíselos al <b>administrador de tu comercio</b>.</p><button class="btn" data-act="logout">Salir</button></div>';return;}curScreen=id;$('#panel').hidden=false;
 const order=NAV.map(x=>x[0]);const secOf=Object.fromEntries(NAV);
 const nav=Object.entries(SCREENS).filter(([k,s])=>(!s.perm||can(s.perm))&&(!s.show||s.show())).sort((a,b)=>{const i=order.indexOf(a[0]),j=order.indexOf(b[0]);return (i<0?99:i)-(j<0?99:j);});let sec='';
 $('#side').innerHTML=`<a class="brand" href="#panel/inicio" title="Ir al Resumen" aria-label="Ir al Resumen" style="text-decoration:none"><img src="${window.LOGO_MARCA||LOGO_MENU}" alt="RAVE" style="width:48px;height:27px;object-fit:cover;border-radius:6px"><span>Sistema RAVE</span></a>`+(typeof uxSideHTML==='function'?uxSideHTML(nav,id,secOf):nav.map(([k,s])=>{const sc=secOf[k]||'Otros';const h=(sc!==sec)?(sec=sc,`<div class="sec">${esc(sc)}</div>`):'';return h+`<a data-act="nav" data-id="${k}" class="${k===id?'on':''}" tabindex="0" role="link">${ico(s.icon)}<span>${esc(s.t)}</span></a>`;}).join(''))+`<div class="sec">Desarrollado por</div><div class="sm" style="padding:0 .7rem;color:#a99f8f"><b style="color:#eee">${VB.name}</b><br><i>“${VB.lema}”</i><br><a style="color:#c9963e" href="${vbWa()}" target="_blank" rel="noopener noreferrer">Celular ${VB.phone}</a><br>${VB.web?`<a style="color:#c9963e" href="${VB.web}" target="_blank" rel="noopener noreferrer">${VB.web.replace(/^https?:\/\//,'').replace(/\/$/,'')}</a><br>`:''}<a style="color:#c9963e" href="mailto:${VB.mail}">${VB.mail}</a></div>`;
 const s=openSess();
 $('#top').innerHTML=`<button class="btn sm" id="burger" data-act="burger" aria-label="Abrir menú">☰</button><b style="font-family:Georgia,serif">${esc(S.tenant.name)}</b>${(window.RAVE_BUILD&&window.RAVE_BUILD.variant==='cliente')?'':'<span class="demo-b">DEMO DE EVALUACIÓN</span>'}<span id="cloudtag" class="tag"></span><span class="tag ${s?'ok':'warn'}"${s?` title="Equipo n.º ${esc(S.tenant.caja)}"`:''}>${s?esc(cajaDe(s))+' abierta':'Caja cerrada'}</span><span class="tag ${S.simOffline?'bad':'ok'}">${S.simOffline?'APIs externas caídas (simulado)':'Operativo'}</span><span id="devtag" class="tag"></span><span class="sp"></span><span class="ux-av" title="${esc(user.name)} · ${esc(user.role)}"><span class="ux-av-i" aria-hidden="true">${esc(String(user.name||'?').trim().charAt(0).toUpperCase())}</span><span class="sm">${esc(user.name)} · ${esc(user.role)}</span></span>${typeof uxSearchBtn==='function'?uxSearchBtn():''}${typeof asBtn==='function'?asBtn():''}${typeof appBtn==='function'?appBtn():''}${themeBtn()}<a class="btn sm" href="#menu">Ver menú público</a><button class="btn sm" data-act="logout">Salir</button>`;
 const sc=SCREENS[id];$('#view').innerHTML=sc.render();if(typeof uxAfter==='function')uxAfter(id);sc.after&&sc.after();$('#side').classList.remove('open');/* V27.5: al redibujar la MISMA pantalla (un clic en una función) se mantiene donde estabas; sólo al cambiar de pantalla se sube arriba */window.scrollTo(0,prevScr===id?prevY:0);try{document.documentElement.style.setProperty('--topH',($('#top').offsetHeight||56)+'px');}catch(e){}if(typeof devTag==='function')devTag();if(typeof cloudBadge==='function')cloudBadge();if(typeof asPaint==='function')asPaint();if(typeof xfPermNotice==='function')xfPermNotice();if(typeof expPending==='function')expPending();}
A.nav=el=>go(el.dataset.id);A.burger=()=>$('#side').classList.toggle('open');
A.logout=()=>{audit('LOGOUT','');if(typeof asReset==='function')asReset();user=null;location.hash='#menu';};
const rerender=()=>{if(!$('#panel').hidden)showPanel(curScreen);};
document.addEventListener('keydown',e=>{const a=e.target.closest&&e.target.closest('#side a');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();A.nav(a);}});

/* ---------- Login ---------- */
let loginFails=0,lockUntil=0;
function showLogin(){if(CLOUD_HOOK||(window.RAVE_BUILD&&window.RAVE_BUILD.variant==='cliente')){cloudLogin();return;}const L=$('#login');L.hidden=false;
 L.innerHTML=`<div class="lbox"><div class="th-row">${typeof appBtn==='function'?appBtn():''}${themeBtn()}</div><div style="text-align:center"><img src="${LOGO_MENU}" alt="RAVE" style="width:150px;border-radius:12px"><h1>Acceso del equipo</h1><p class="mut sm">Demo de evaluación. Usuarios de prueba: ADMIN · 1234 / Supervisor · 1111 / Mostrador · 0000 / Repartidor · 3333${S.users.some(u=>u.role==='empleado'&&u.pin==='2222')?' / Empleado (portal) · 2222':''}${S.users.some(u=>u.role==='contador'&&u.pin==='4444')?' / Contador · 4444':''}</p></div>
 <label for="lu">Usuario</label><select id="lu">${S.users.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('')}</select>
 <label for="lp">PIN</label><input id="lp" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN">
 <div class="merr" id="lerr" role="alert"></div>
 <div class="row" style="margin-top:.8rem"><button class="btn gold sp" data-act="login">Ingresar</button><a class="btn" href="#menu">Volver al menú</a></div>
 <p class="sm mut" style="margin-top:.6rem">¿Olvidaste tu PIN? Pedíselo al <b>administrador del comercio</b> (no al desarrollador): lo cambia en Usuarios y permisos.</p>
 ${vbFooter(true)}</div>`;
 $('#lp').addEventListener('keydown',e=>{if(e.key==='Enter')A.login();});}
A.login=()=>{const err=$('#lerr');if(now()<lockUntil){err.textContent='Demasiados intentos. Esperá '+Math.ceil((lockUntil-now())/1000)+' s.';return;}
 const u=S.users.find(x=>x.id===val('lu'));if(u&&u.pin===val('lp')){loginFails=0;user=u;audit('LOGIN','ingreso desde menú/acceso');location.hash='#panel/inicio';}
 else{loginFails++;audit('LOGIN_FALLIDO','intento '+loginFails);err.textContent='Usuario o PIN incorrecto.';if(loginFails>=5){lockUntil=now()+120000;loginFails=0;err.textContent='5 intentos fallidos: bloqueado 2 minutos.';}}};

/* ===== V26.29 · Panel claro / oscuro (preferencia de este equipo; «Automático» sigue al sistema) ===== */
const THEMES={auto:'Automático',light:'Claro',dark:'Oscuro'};
function themePref(){try{const v=localStorage.getItem('rave.theme');return THEMES[v]?v:'auto';}catch(e){return 'auto';}}
function themeEff(){const p=themePref();if(p!=='auto')return p;try{return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}catch(e){return 'light';}}
function themeApply(){const t=themeEff();document.documentElement.setAttribute('data-theme',t);const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',t==='dark'?'#0f0e0c':'#242220');}
/* V26.66: antes era un solo botón que rotaba Automático → Claro → Oscuro; con el equipo en claro, el primer toque (Automático → Claro)
   no cambiaba nada y parecía roto. Ahora es un selector de tres opciones a la vista (Claro · Oscuro · Sistema) que aplica al instante. */
const TH_ICO={light:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 dark:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
 auto:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>'};
const TH_LBL={light:'Claro',dark:'Oscuro',auto:'Sistema'};
function themeBtn(){const p=themePref();return `<div class="th-seg" role="group" aria-label="Tema del panel">${['light','dark','auto'].map(k=>`<button type="button" data-act="themeSet" data-t="${k}" aria-pressed="${p===k}" title="${k==='auto'?'Seguir el tema del equipo ('+(themeEff()==='dark'?'ahora oscuro':'ahora claro')+')':'Tema '+TH_LBL[k].toLowerCase()}">${TH_ICO[k]}<span>${TH_LBL[k]}</span></button>`).join('')}</div>`;}
function themePaint(){document.querySelectorAll('.th-seg [data-t]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.t===themePref()));if(b.dataset.t==='auto')b.title='Seguir el tema del equipo ('+(themeEff()==='dark'?'ahora oscuro':'ahora claro')+')';});}
A.themeSet=el=>{const n=el.dataset.t;if(!THEMES[n])return;try{localStorage.setItem('rave.theme',n);}catch(e){}themeApply();themePaint();
 if(typeof user!=='undefined'&&user&&!$('#panel').hidden&&['inicio','centro','arqueo','cierres'].includes(curScreen))rerender(); /* los gráficos toman los colores del tema al dibujarse */
 toast('Tema: '+TH_LBL[n]+(n==='auto'?' ('+(themeEff()==='dark'?'oscuro':'claro')+', como el equipo)':''));};
A.themeCycle=()=>{const o=['light','dark','auto'];A.themeSet({dataset:{t:o[(o.indexOf(themePref())+1)%3]}});};
function themeCardHtml(){return `<div class="card" id="theme-card" style="margin-top:1rem"><h3>Apariencia (tema del panel)</h3><p class="sm mut">Se guarda en <b>este equipo</b>: cada computadora o celular puede tener el suyo. «Sistema» sigue al modo claro u oscuro del equipo.</p>${themeBtn()}</div>`;}
themeApply();try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themePref()==='auto'){themeApply();themePaint();if(typeof rerender==='function'&&typeof user!=='undefined'&&user)rerender();}});}catch(e){}
