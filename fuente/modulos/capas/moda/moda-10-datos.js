/* ===== Capa MODA · catálogo, clientes, promociones y base de la demo =====
   Portado de la demo «Ropa y Accesorios» (antes compilación aparte `newlook`) a la fuente única: corre sobre el núcleo de
   Almacén RAVE (perfil kini + RAVE_DEMO) y usa sus piezas (reg/SCREENS, S, A, go, modal, toast, audit, money, esc, Vender, caja,
   clientes, Club, menú público). Los datos de cada rubro vienen de moda-05-rubros.js (MR()). Todo dato es de EJEMPLO. */
function isNLBuild(){return typeof isModaDemo==='function'&&isModaDemo();}
const NL_ACC='var(--gold)';
/* ---- categorías (rubros del menú público: una sola dueña/o, sin rubros por persona) ---- */
function nlCats(){return MR().cats.map(([id,name,color,mNom])=>({id,name,color,mNom,mTitle:name,layout:'grid',alcohol:false}));}
/* ---- tablas de talles: medidas de CUERPO (cm) para las que está pensado cada talle ---- */
const NL_CHART={
 letra:{XS:{pecho:82,cintura:64,cadera:88},S:{pecho:86,cintura:68,cadera:92},M:{pecho:90,cintura:72,cadera:96},L:{pecho:95,cintura:77,cadera:101},XL:{pecho:100,cintura:82,cadera:106}},
 num:{36:{cintura:64,cadera:90},38:{cintura:68,cadera:94},40:{cintura:72,cadera:98},42:{cintura:76,cadera:102},44:{cintura:80,cadera:106},46:{cintura:85,cadera:110}},
 calz:{35:{pie:22.5},36:{pie:23},37:{pie:23.7},38:{pie:24.3},39:{pie:25},40:{pie:25.6}},
 letraH:{S:{pecho:92,cintura:78,cadera:96},M:{pecho:98,cintura:84,cadera:100},L:{pecho:104,cintura:90,cadera:106},XL:{pecho:110,cintura:96,cadera:112},XXL:{pecho:116,cintura:102,cadera:118}},
 numH:{38:{cintura:76,cadera:96},40:{cintura:80,cadera:100},42:{cintura:84,cadera:104},44:{cintura:88,cadera:108},46:{cintura:93,cadera:112},48:{cintura:98,cadera:116}},
 calzH:{40:{pie:25.6},41:{pie:26.3},42:{pie:27},43:{pie:27.6},44:{pie:28.3},45:{pie:29}},
 ani:{14:{},16:{},18:{},20:{},22:{}},
 cal:{50:{},52:{},54:{}},calk:{44:{},46:{},48:{}},cals:{55:{},58:{},61:{}},
 u:{U:{}}};
const NL_SIZES={letra:['XS','S','M','L','XL'],letraH:['S','M','L','XL','XXL'],num:['36','38','40','42','44','46'],numH:['38','40','42','44','46','48'],calz:['35','36','37','38','39','40'],calzH:['40','41','42','43','44','45'],ani:['14','16','18','20','22'],cal:['50','52','54'],calk:['44','46','48'],cals:['55','58','61'],u:['U']};
/* ---- modelos: [id, nombre, categoría, precio $, costo (fracción), tabla, dimensiones, comodidad de corte, comodidad ideal, elástico, colores, mayorista, género (m=mujer, h=hombre, u=unisex)] ---- */
const NL_COL={blanco:['Blanco','#f1efe9'],negro:['Negro','#1c1c1c'],rojo:['Rojo','#b5173f'],azul:['Azul','#2f5d8a'],crudo:['Crudo','#e3d6bd'],verde:['Verde','#4d6b3f'],rosa:['Rosa','#e4a3b4'],gris:['Gris','#8d8f94'],
 denim:['Denim claro','#7fa0c4'],denimo:['Denim oscuro','#26364f'],camel:['Camel','#b08a5b'],floral:['Floral','#c96a85'],dorado:['Dorado','#c9a24a'],plata:['Plata','#c4c6cc'],marron:['Marrón','#6b4a2f']};
Object.assign(NL_COL,typeof MODA_COL_EXTRA==='object'?MODA_COL_EXTRA:{},window.MODA_COL_EXTRA2||{});
function nlFams(){return MR().fams;}
const nlFamMap=()=>Object.fromEntries(nlFams().map(f=>[f[0],{id:f[0],name:f[1],cat:f[2],price:f[3],costF:f[4],chart:f[5],dims:f[6],allow:f[7],ideal:f[8],stretch:!!f[9],colors:f[10],ws:!!f[11],g:f[12]||'m'}]));
function nlEan(i){const b='7799992'+String(10000+i).slice(-5);let s=0;for(let k=0;k<12;k++)s+=(+b[k])*(k%2?3:1);return b+((10-s%10)%10);}
function nlTikTok(){return MR().tiktok.map(([code,title,fam,views])=>({code,title,fam,views}));}
function nlInfo(){const t=S.tenant||{},sh=(S.menu&&S.menu.ship)||{},pk=sh.pickup||{};const ship=[sh.local&&sh.local.on?'cadetería':'',sh.rest&&sh.rest.on?'Correo Argentino a todo el país':''].filter(Boolean);
 return{addr:t.address||'',city:'Salta · Argentina',hours:pk.hours||'',ship:ship.length?'Envíos a domicilio por '+ship.join(' y por '):'',ship2:pk.on?'Retiro sin cargo en el local':'',pay:'Todos los medios de pago',wa:t.wa||'',map:(S.menu&&S.menu.mapUrl)||''};}
function nlMay(){return NL().promos.filter(r=>r.on&&r.type==='amt').map(r=>({min:Math.round(r.min/100),pct:r.pct}));}
function nlWelcome(){const k=MR().cupon[0];const c=(S.coupons||[]).find(x=>x.active&&x.code===k);return c?{code:c.code,txt:'10 % en tu primer pedido. Ingresá el código en el carrito (ejemplo).'}:null;}
function nlCuit(pref){const w=[5,4,3,2,7,6,5,4,3,2];for(let n=0;n<10;n++){const b=pref.slice(0,9)+String((+pref[9]+n)%10);let s=0;for(let k=0;k<10;k++)s+=(+b[k])*w[k];let d=11-s%11;if(d===11)d=0;if(d===10)continue;return b+d;}return pref+'0';}
/* generador pseudoaleatorio determinista (la demo siempre arranca igual) */
function nlRnd(seed){let s=seed;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};}
function nlCatalog(){const fm=nlFamMap();const r=nlRnd(7);const L=[];let i=0;
 Object.values(fm).forEach(f=>{f.colors.forEach((ck,ci)=>{NL_SIZES[f.chart].forEach((sz,si)=>{
  const col=NL_COL[ck];const price=f.price*100;const cost=Math.round(f.price*f.costF/10)*1000;
  /* stock repartido: algunas combinaciones quedan en cero a propósito (para probar el buscador de talle y los traspasos) */
  const pop=(sz==='M'||sz==='38'||sz==='40'||sz==='L'||sz==='37'||sz==='U')?1.3:0.8;
  let loc=Math.floor(r()*6*pop),dep=Math.floor(r()*14*pop),onl=Math.floor(r()*7*pop);
  if(sz==='U'){loc=(i%7===3)?Math.floor(r()*4):6+Math.floor(r()*16);dep=4+Math.floor(r()*20);}else{loc=(i%9===4)?Math.floor(r()*3):5+Math.floor(r()*8);dep=3+Math.floor(r()*10);}
  (MR().casos||[]).forEach(([fa,co,ta,l,de,o])=>{if(f.id===fa&&ck===co&&sz===ta){loc=l;dep=de;onl=o;}});   /* casos de ejemplo: sin stock en el local pero sí en el depósito, o sólo online */
  const p={id:'nl-'+f.id+'-'+ci+'-'+sz,name:f.name,sub:(f.chart==='u'?col[0]:col[0]+' · '+sz),grupo:'',rubro:f.cat,price,cost,stock:loc,unit:'u',barcode:nlEan(i),plu:'',menu:true,active:true,desc:'',
   featured:false,demo:true,fam:f.id,color:ck,talle:sz,loc:{dep,onl}};
  if(f.ws&&(sz!=='U'||!MR().ropa)){const u=price;p.pres=[{lv:'d',qty:6,unit:Math.round(u*.90/100)*100,barcode:''},{lv:'f',qty:12,unit:Math.round(u*.82/100)*100,barcode:''},{lv:'p',qty:48,unit:Math.round(u*.72/100)*100,barcode:''}];}
  L.push(p);i++;});});});
 return L;}
/* ---- clientas/es de ejemplo con medidas corporales y preferencias (Cliente 360) ---- */
function nlCustomers(){const t0=now()-60*86400000;const R=MR();
 const mk=(id,num,name,last,o)=>Object.assign({id,num,name,last,birth:'',wa:'+54938700'+String(20000+num*137).slice(-5),dni:'',cards:[],cardSecrets:{},origin:'ejemplo',
  consent:{club:true,comm:true,analytics:false,version:'v1-2026-demo',ts:t0},ts:t0,status:'activo',limit:0,secret:'nl-ej-'+id+'-0000000000',notes:'',channel:'minorista',taxid:'',term:0,zone:'',seller:'',example:true},o);
 const m=a=>a?{pecho:a[0],cintura:a[1],cadera:a[2],altura:a[3],pie:a[4],pref:a[5]}:{};
 return R.clientes.map(([id,name,last,birth,seg,style,me],i)=>mk(id,i+1,name,last,{birth,nl:{m:m(me),seg,style}}))
  .concat([mk('nc9',9,R.mayorista[0],'',{channel:'mayorista',taxid:nlCuit('3071100001'),limit:90000000,term:15,zone:'Zona norte',seller:'Vendedora 1 (ejemplo)',notes:R.mayorista[1],nl:{m:{},seg:'mayorista',style:''}})]);}
/* ---- estado propio de la moda (S.nl) ---- */
function nlEmpty(d){d.nl={v:1,orders:[],returns:[],fitLog:[],points:{},moves:[],counts:[],prod:[],seqW:1000,seqP:0,seqR:0,promos:nlPromosDef(),talleres:[]};return d;}
function NL(){if(!S.nl)nlEmpty(S);const n=S.nl;n.orders=n.orders||[];n.returns=n.returns||[];n.fitLog=n.fitLog||[];n.points=n.points||{};n.moves=n.moves||[];n.counts=n.counts||[];n.prod=n.prod||[];n.promos=n.promos||nlPromosDef();n.talleres=n.talleres||[];n.notify=n.notify||[];return n;}
function nlPromosDef(){return JSON.parse(JSON.stringify(MR().promos));}
/* ---- base de datos de la demo ---- */
function nlBase(d){const R=MR(),DM=window.RAVE_DEMO||{},NM=DM.nombre||d.tenant.name,M=R.menu;
 d.tenant=Object.assign({},d.tenant,{name:NM,legal:NM+' (demo de ejemplo)',slogan:M.sub[0]+' · demo de Vincular Business',address:'Salta Capital (dirección de ejemplo)',phone:'(387) 448-4132',wa:'5493874484132',ig:'',fb:'',caja:1,regId:'r1'});
 d.cfg.biz='owner';d.cfg.bizLocked=1;d.cfg.cashProfile='main';d.cfg.xfer=Object.assign({},d.cfg.xfer||{},{strict:false,selfAuth:true,ownerV:1});
 d.menu=Object.assign({},d.menu,{title:NM.toUpperCase(),sub:{es:M.sub[0],en:M.sub[1]},pitch:{es:M.pitch[0],en:M.pitch[1]},promo:{on:true,es:M.promo[0],en:M.promo[1]},
  footer:{es:NM+' · Salta Capital · demo de evaluación',en:NM+' · Salta · evaluation demo'},
  mapQuery:'Salta Capital, Argentina',mapUrl:'https://www.google.com/maps/search/?api=1&query=Salta+Capital+Argentina',reviewUrl:'',wifi:{on:false,ssid:'',pass:'',example:false},social:[],clubOn:true,
  ship:{mode:'tienda',pickup:{on:true,place:'Salta Capital (dirección de ejemplo)',hours:M.horario},local:{on:true,fee:250000,free:0,zones:'Salta Capital (cadetería)'},zones:[],rest:{on:true,quote:true,fee:0,eta:'Correo Argentino a todo el país'},min:0,note:'Envíos a domicilio por cadetería y por Correo Argentino a todo el país.',alcohol:'no'}});
 d.cfg.tax={};d.cfg.ticket=Object.assign({},d.cfg.ticket,{msg:'¡Gracias por elegir '+NM+'! '+R.ticket});
 const keep=d.rubros.filter(r=>r.kind==='cobr'||r.kind==='shared');
 d.rubros=nlCats().map(c=>Object.assign({owner:'',reparte:false,kind:'rubro',mHint:''},c)).concat(keep);
 if(!d.rubros.some(r=>r.id==='sys-gen'))d.rubros.push({id:'sys-gen',name:'Caja del negocio',kind:'sysgen',color:'#6b7280',sys:true,reparte:false,owner:'',active:true});
 d.rubros.forEach(r=>{r.owner='';r.reparte=false;});
 d.products=nlCatalog();
 if(d.cfg.wholesale){const w=d.cfg.wholesale;w.on=DM.canal!=='min';w.only=false;w.example=true;w.seeded=1;w.allowClub=false;w.levels=[{id:'d',name:'Pack x6'},{id:'f',name:R.ropa?'Curva x12':'Caja x12'},{id:'p',name:'Bulto x48'}];}
 d.cfg.comboSeeded=1;
 d.customers=nlCustomers();
 d.agreements=[];
 d.loyalty=Object.assign({},d.loyalty,{reward:R.reward,ledger:[],usedOtp:{}});
 d.coupons=[{id:'cp1',code:R.cupon[0],type:'pct',value:10,min:0,from:'',to:'',maxUses:0,perCust:1,aud:'todos',active:true,note:R.cupon[1],uses:[]},
  {id:'cp2',code:'CUMPLE15',type:'pct',value:15,min:0,from:'',to:'',maxUses:0,perCust:1,aud:'cumpleaños',active:true,note:'15 % en la semana de tu cumpleaños (ejemplo)',uses:[]}];
 d.plans=[];d.members=[];
 d.employees=[{id:'e1',name:R.equipo.e1,puestoId:'pu_sal',rate:250000,pin:'1234',active:true},{id:'e2',name:'Encargada de depósito (ejemplo)',puestoId:'pu_dep',rate:260000,pin:'4321',active:true}];
 d.puestos=[{id:'pu_soc',name:'Dueña/o',parent:'',holders:''},{id:'pu_sal',name:R.equipo.sal,parent:'pu_soc',holders:''},{id:'pu_dep',name:'Depósito y online',parent:'pu_soc',holders:''}];
 d.tasks=[{id:'t1',title:'Reponer salón desde el depósito (traspaso)',puestoId:'pu_dep',freq:'daily',active:true},
  {id:'t2',title:'Preparar y despachar pedidos online (picking y packing)',puestoId:'pu_dep',freq:'daily',active:true},
  {id:'t3',title:R.equipo.t3,puestoId:'pu_sal',freq:'daily',active:true},
  {id:'t4',title:'Toma de inventario cíclica (una categoría por semana)',puestoId:'pu_dep',freq:'weekly',dow:1,active:true},
  {id:'t5',title:'Seguimiento de talleres y órdenes de producción',puestoId:'pu_soc',freq:'weekly',dow:3,active:true}].filter(t=>t.id!=='t5'||R.ropa);
 d.registers=[{id:'r1',code:'1',name:'Caja salón',type:'operational',branchId:'',parentId:'rp',active:true},
  {id:'r2',code:'2',name:'Caja 2',type:'operational',branchId:'',parentId:'rp',active:true},
  {id:'rp',code:'P',name:'Caja principal',type:'main',branchId:'',parentId:'',active:true}];
 const t=Math.max(Date.now()-2*3600000,new Date().setHours(0,5,0,0));
 d.sessions=[{id:'k-s1',caja:1,regId:'r1',regName:'Caja salón',branchId:'',openedBy:'ADMIN',openedAt:t,opening:12000000,closedAt:0},
  {id:'k-s2',caja:2,regId:'r2',regName:'Caja 2',branchId:'',openedBy:'Vendedora (ejemplo)',openedAt:t,opening:8000000,closedAt:0},
  {id:'k-sp',caja:3,regId:'rp',regName:'Caja principal',branchId:'',openedBy:'ADMIN',openedAt:t,opening:60000000,closedAt:0}];
 nlEmpty(d);
 return d;}

/* ---------- Motor de calce (Fit Finder) ----------
   Para cada talle de un modelo compara la medida del CUERPO de la persona con la del talle y con la comodidad (ease) del corte.
   · comodidad real  = (cuerpo del talle + holgura de corte) − medida de la persona
   · comodidad ideal = comodidad ideal del modelo + ajuste por preferencia (ajustado −3 cm · regular 0 · holgado +4 cm)
   · desvío = real − ideal. Si el desvío es NEGATIVO (el producto queda más chica que lo ideal) se penaliza ×4 (×2 si el tejido es elástico).
   El puntaje es 100 − 4 × (desvío promedio ponderado). Si faltan medidas se usan sólo las que hay y se avisa. */
