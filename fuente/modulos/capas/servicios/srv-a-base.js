/* ===== srv-a · Capa SERVICIOS (DEMO_CAPA=servicios) · base común de Taller + Lubricentro y Servicio técnico (V27.82) =====
   Una sola capa para los negocios que trabajan con ÓRDENES DE TRABAJO sobre un bien del cliente:
   · Taller (DEMO_RUBRO=taller): vehículos por patente con historial, turnos, mecánica, electricidad, gomería y LUBRICENTRO
     (cambio de aceite y filtros con kilometraje, próximo service por km y fecha, venta de lubricantes por litro o envase, combos de service).
   · Servicio técnico (DEMO_RUBRO=servtec): equipos con número de serie, recepción con comprobante, checklist de accesorios y seguimiento web.
   Todo lo general (Vender con teclas F, caja, clientes y Club, compras y proveedores, RR. HH., tareas, menú público, legales, respaldo)
   es el del núcleo de Almacén RAVE. Esta capa suma: datos de ejemplo del rubro, la orden de trabajo y sus pantallas. Datos rotulados «ejemplo». */
function isSrvBuild(){const D=typeof window!=='undefined'&&window.RAVE_DEMO;return !!(D&&(D.catalogo==='taller'||D.catalogo==='servtec'));}
const SRV_TALLER=()=>!!(window.RAVE_DEMO&&RAVE_DEMO.catalogo==='taller');
(function(){if(!isSrvBuild())return;
const T=SRV_TALLER();
try{Object.assign(IC,{agenda:'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 13h3M8 16h6',mega:'M3 10v4h3l7 4V6L6 10zM16 9a3 3 0 0 1 0 6M18.5 6.5a7 7 0 0 1 0 11',
 trofeo:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 21h6M10 17h4v4h-4z',llave:'M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 0-5-5l2 2-2 2-2-2z',
 auto:'M5 16h14M3 16v-4l2-5h14l2 5v4M7 19a1.5 1.5 0 1 0 0-.01M17 19a1.5 1.5 0 1 0 0-.01',gota:'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z'});}catch(e){}
/* ---------- palabras del rubro ---------- */
const W=T?{bien:'vehículo',bienes:'vehículos',Bien:'Vehículo',Bienes:'Vehículos',id:'patente',tec:'mecánico',tecs:'mecánicos',Tec:'Mecánico',loc:'taller',neg:'Mi Taller'}
 :{bien:'equipo',bienes:'equipos',Bien:'Equipo',Bienes:'Equipos',id:'N.º de serie',tec:'técnico',tecs:'técnicos',Tec:'Técnico',loc:'servicio técnico',neg:'Mi Servicio Técnico'};
/* estados de la orden (el mismo circuito para los dos rubros) */
const EST=[['recibido','Recibido','#64748b'],['diag','En diagnóstico','#0891b2'],['presu','Presupuesto enviado','#d97706'],['aprob','Aprobado','#2563eb'],['proceso',T?'En reparación':'En reparación','#7c3aed'],
 ['control',T?'Control de calidad':'En prueba','#0d9488'],['listo','Listo para retirar','#16a34a'],['entregado','Entregado','#334155'],['rechazado','Presupuesto rechazado','#b91c1c']];
const estOf=k=>EST.find(e=>e[0]===k)||EST[0];
/* sub-rubros (se eligen al abrir la demo) */
const SUB=T?{mec:{t:'Taller mecánico',areas:['mec','elec','inst']},lub:{t:'Lubricentro',areas:['lub']},mix:{t:'Taller + lubricentro',areas:['mec','elec','inst','lub','gom']},gom:{t:'Gomería',areas:['gom','lub']}}
 :{cel:{t:'Celulares y tablets',areas:['cel']},pc:{t:'Computación',areas:['pc']},audio:{t:'Audio, TV y consolas',areas:['audio']},hog:{t:'Electrodomésticos',areas:['hog']},todo:{t:'Multiservicio',areas:['cel','pc','audio','hog']}};
const subK=()=>{const k=(typeof S==='object'&&S&&S.cfg&&S.cfg.srvSub)||(T?'mix':'todo');return SUB[k]?k:(T?'mix':'todo');};
const AREA_T={inst:'Car audio, alarmas y accesorios',mec:'Mecánica',elec:'Electricidad',lub:'Lubricentro',gom:'Gomería',cel:'Celulares y tablets',pc:'Computación',audio:'Audio, TV y consolas',hog:'Electrodomésticos'};
/* checklist de recepción: estado previo del vehículo / accesorios del equipo */
const CHK=T?['Batería y arranque','Tablero y luces de testigo','Levantavidrios y cierre','Audio original','Llaves y controles','Rueda de auxilio y crique','Rayones o golpes (marcados en la foto)','Objetos de valor retirados']
 :{cel:['Cargador','Cable','Funda','Chip','Tarjeta de memoria','Bloqueo / patrón informado'],pc:['Cargador','Batería','Mouse','Bolso o funda','Contraseña informada'],audio:['Control remoto','Cable de alimentación','Base o soporte','Joystick'],hog:['Manguera','Control remoto','Bandejas o estantes','Golpes o rayones (marcados en la foto)']};
const QA=T?['Prueba de ruta','Niveles y pérdidas','Ajuste de ruedas','Luces y tablero','Limpieza del vehículo']:{cel:['Táctil y pantalla','Cámaras','Audio y micrófono','Carga','Wi-Fi y señal'],pc:['Arranque y sistema','Teclado y touchpad','Temperatura en carga','Wi-Fi y puertos'],audio:['Sonido en ambos canales','Imagen','Conexiones (HDMI, Bluetooth)','Control y botones'],hog:['Prueba de un ciclo completo','Pérdidas de agua','Temperatura','Ruidos','Seguridad eléctrica']};
const TIPOS={cel:['Celular','Tablet','Smartwatch','Auriculares'],pc:['Notebook','PC de escritorio','Impresora','Monitor'],audio:['Parlante','Smart TV','Consola','Joystick','Equipo de audio'],hog:['Lavarropas','Heladera','Microondas','Aire acondicionado','Pequeño electrodoméstico']};

/* ---------- catálogo: repuestos, lubricantes, filtros, mano de obra y combos ---------- */
/* [id, nombre, sub, rubro, precio $, stock, unidad, área (mano de obra), minutos, garantía meses] */
const CATS=T?[['tl-mo','Mano de obra','#2563eb'],['tl-lub','Lubricantes','#ca8a04'],['tl-fil','Filtros','#0d9488'],['tl-rep','Repuestos','#64748b'],['tl-neu','Neumáticos y gomería','#334155'],['tl-acc','Accesorios y cuidado','#7c3aed'],['tl-combo','Combos de service','#16a34a']]
 :[['st-mo','Mano de obra','#7c3aed'],['st-cel','Repuestos de celular','#2563eb'],['st-pc','Repuestos de computación','#0d9488'],['st-aud','Repuestos de audio y TV','#ca8a04'],['st-hog','Repuestos de electrodomésticos','#0891b2'],['st-acc','Accesorios','#64748b']];
const MO=T?[['mo-diag','Diagnóstico con escáner','', 'mec',18000,40,1],['mo-aceite','Cambio de aceite y filtro','', 'lub',9000,30,3],['mo-filtros','Cambio de filtros de aire y habitáculo','', 'lub',5000,15,3],
  ['mo-frenos','Cambio de pastillas de freno (eje)','', 'mec',28000,90,6],['mo-distr','Cambio de kit de distribución','', 'mec',120000,300,12],['mo-tren','Alineación y balanceo','', 'gom',22000,45,1],
  ['mo-susp','Cambio de amortiguadores (par)','', 'mec',45000,120,6],['mo-bat','Prueba y cambio de batería','', 'elec',6000,20,12],['mo-elec','Diagnóstico eléctrico','', 'elec',20000,60,1],
  ['mo-parche','Reparación de neumático (parche)','', 'gom',6000,20,1],['mo-cubierta','Montaje de cubierta','', 'gom',5000,15,1],['mo-caja','Cambio de aceite de caja','', 'lub',12000,40,3],['mo-multi','Instalación de estéreo multimedia','', 'inst',25000,90,6],['mo-alarma','Instalación de alarma con cierre centralizado','', 'inst',40000,150,12],['mo-camara','Instalación de cámara de retroceso','', 'inst',18000,60,6],['mo-refr','Cambio de líquido refrigerante','', 'lub',10000,30,3],['mo-service','Service completo (mano de obra)','', 'mec',35000,120,3]]
 :[['mo-diag','Diagnóstico','', 'cel',8000,30,0],['mo-pant','Cambio de pantalla','', 'cel',25000,60,3],['mo-bat','Cambio de batería','', 'cel',12000,40,3],['mo-pin','Cambio de pin de carga','', 'cel',15000,50,3],
  ['mo-soft','Reinstalación de software / sistema','', 'pc',18000,90,1],['mo-limp','Limpieza interna y pasta térmica','', 'pc',22000,60,1],['mo-ssd','Cambio a disco SSD con clonado','', 'pc',25000,90,6],['mo-bis','Cambio de bisagras','', 'pc',30000,90,3],
  ['mo-parl','Reparación de parlante (driver / placa)','', 'audio',20000,90,3],['mo-tv','Reparación de tira LED de TV','', 'audio',45000,120,3],['mo-joy','Reparación de joystick (drift)','', 'audio',15000,45,3],['mo-hdmi','Cambio de puerto HDMI de consola','', 'audio',38000,90,3],
  ['mo-impr','Limpieza y cambio de rodillos de impresora','', 'pc',16000,60,3],['mo-lava','Reparación de lavarropas','', 'hog',38000,120,3],['mo-frio','Carga de gas y control de pérdidas','', 'hog',45000,120,3],['mo-micro','Reparación de microondas','', 'hog',20000,60,3]];
const PR=T?[['lu-5w30-l','Aceite sintético 5W30 suelto','por litro','tl-lub',14500,60,'l'],['lu-10w40-l','Aceite semisintético 10W40 suelto','por litro','tl-lub',9800,80,'l'],['lu-15w40-l','Aceite mineral 15W40 suelto','por litro (diésel y nafta)','tl-lub',7200,90,'l'],
  ['lu-5w30-4','Aceite sintético 5W30','envase 4 L','tl-lub',52000,14,'u'],['lu-10w40-4','Aceite semisintético 10W40','envase 4 L','tl-lub',36000,18,'u'],['lu-caja','Aceite de caja 75W90','envase 1 L','tl-lub',16000,12,'u'],['lu-refr','Refrigerante orgánico','envase 1 L','tl-lub',7500,20,'u'],['lu-freno','Líquido de frenos DOT 4','500 ml','tl-lub',6500,15,'u'],
  ['fi-aceite','Filtro de aceite (ejemplo universal)','','tl-fil',9500,30,'u'],['fi-aire','Filtro de aire','','tl-fil',12500,22,'u'],['fi-comb','Filtro de combustible','','tl-fil',14000,14,'u'],['fi-hab','Filtro de habitáculo','','tl-fil',11000,16,'u'],
  ['re-past','Pastillas de freno delanteras','juego','tl-rep',38000,8,'u'],['re-amort','Amortiguador delantero','unidad','tl-rep',62000,6,'u'],['re-distr','Kit de distribución con bomba','','tl-rep',185000,3,'u'],['re-bat','Batería 12 V 65 Ah','','tl-rep',125000,5,'u'],['re-lamp','Lámpara H4','','tl-rep',6500,25,'u'],['re-escob','Escobillas limpiaparabrisas (par)','','tl-rep',14000,12,'u'],
  ['ne-175','Cubierta 175/70 R14','','tl-neu',98000,8,'u'],['ne-185','Cubierta 185/65 R15','','tl-neu',115000,6,'u'],['ne-parche','Parche para neumático','','tl-neu',1500,60,'u'],['ne-valv','Válvula','','tl-neu',800,80,'u'],
  ['ac-aromat','Aromatizante','','tl-acc',2500,40,'u'],['ca-multi','Estéreo multimedia 7" con CarPlay (ejemplo)','','tl-acc',185000,4,'u'],['ca-alarma','Alarma con cierre centralizado','','tl-acc',95000,5,'u'],['ca-parl','Parlantes 6" (par)','','tl-acc',48000,8,'u'],['ca-cam','Cámara de retroceso','','tl-acc',32000,6,'u'],['ac-shampoo','Shampoo para auto','1 L','tl-acc',6000,20,'u'],['ac-aditivo','Aditivo limpia inyectores','','tl-acc',9000,15,'u']]
 :[['rc-pant-a','Pantalla para celular gama media (ejemplo)','con marco','st-cel',45000,6,'u'],['rc-pant-b','Pantalla para celular gama alta (ejemplo)','OLED','st-cel',120000,3,'u'],['rc-bat','Batería para celular (ejemplo)','','st-cel',22000,10,'u'],['rc-pin','Pin de carga USB-C','','st-cel',6000,20,'u'],['rc-tapa','Tapa trasera','','st-cel',12000,8,'u'],
  ['rp-ssd','Disco SSD 480 GB','','st-pc',42000,7,'u'],['rp-ram','Memoria RAM 8 GB DDR4','','st-pc',28000,9,'u'],['rp-pasta','Pasta térmica','jeringa','st-pc',4500,20,'u'],['rp-bis','Bisagras de notebook (par)','','st-pc',18000,4,'u'],['rp-carg','Cargador de notebook universal','','st-pc',26000,6,'u'],
  ['ra-driver','Driver de parlante 6"','','st-aud',16000,8,'u'],['ra-led','Tira LED para TV 43"','juego','st-aud',38000,4,'u'],['ra-joy','Módulo analógico de joystick','','st-aud',7000,15,'u'],['ra-hdmi','Puerto HDMI para consola','','st-aud',12000,6,'u'],
  ['rh-bomba','Bomba de desagote (ejemplo)','','st-hog',28000,6,'u'],['rh-rule','Kit de rulemanes de lavarropas (ejemplo)','','st-hog',32000,4,'u'],['rh-gas','Gas refrigerante','por carga','st-hog',22000,10,'u'],['rh-magn','Magnetrón de microondas (ejemplo)','','st-hog',35000,3,'u'],['rp-rod','Rodillos de impresora (juego)','','st-pc',9000,8,'u'],
  ['sa-vidrio','Vidrio templado','','st-acc',5000,40,'u'],['sa-funda','Funda antigolpes','','st-acc',7000,30,'u'],['sa-cable','Cable USB-C 1 m','','st-acc',4500,35,'u'],['sa-carg','Cargador rápido 20 W','','st-acc',15000,18,'u']];
/* combos de service (lubricentro): se venden como un artículo y descuentan cada componente del stock */
const COMBOS=T?[['cb-basico','Combo service básico','4 L 15W40 suelto + filtro de aceite + mano de obra',[['lu-15w40-l',4],['fi-aceite',1],['mo-aceite',1]],42000],
  ['cb-semi','Combo service semisintético','4 L 10W40 suelto + filtros de aceite y aire + mano de obra',[['lu-10w40-l',4],['fi-aceite',1],['fi-aire',1],['mo-aceite',1]],65000],
  ['cb-full','Combo service full sintético','4 L 5W30 suelto + 4 filtros + mano de obra',[['lu-5w30-l',4],['fi-aceite',1],['fi-aire',1],['fi-comb',1],['fi-hab',1],['mo-aceite',1],['mo-filtros',1]],118000]]:[];
function catalogo(){const L=[];const r10=x=>Math.round(x/10)*10;
 MO.forEach(([id,name,sub,area,price,min,gar])=>L.push({id,name,sub:AREA_T[area],grupo:'',rubro:CATS[0][0],price:price*100,cost:0,stock:0,unit:'u',barcode:'',plu:'',menu:true,active:true,desc:'Mano de obra · '+min+' min aprox.'+(gar?' · garantía '+gar+' mes(es)':''),demo:true,srvMO:{area,min,gar}}));
 PR.forEach(([id,name,sub,cat,price,stock,unit],i)=>L.push({id,name,sub,grupo:'',rubro:cat,price:price*100,cost:r10(price*.62)*100,stock,unit,barcode:'779'+String(4000000000+i*7919).slice(0,10),plu:'',menu:true,active:true,desc:unit==='l'?'Venta por litro: cargá la cantidad con decimales (ej.: 3,5).':'',featured:i%4===0,demo:true,
  srvGar:/^(re-bat|re-distr|ne-|rp-ssd|rc-pant|rc-bat|ca-)/.test(id)?(/bat|alarma/.test(id)?12:6):0}));
 COMBOS.forEach(([id,name,sub,kit,price])=>L.push({id,name,sub,grupo:'',rubro:'tl-combo',price:price*100,cost:0,stock:0,unit:'u',barcode:'',plu:'',menu:true,active:true,desc:'Se descuenta cada artículo del stock.',featured:true,demo:true,kit:kit.map(([pid,qty])=>({pid,qty})),srvCombo:1}));
 return L;}
window.SRV={QA,T,W,EST,estOf,SUB,subK,AREA_T,CHK,TIPOS,CATS,MO,COMBOS};

/* ---------- datos de ejemplo ---------- */
const NOM=['Martín','Lucía','Diego','Florencia','Pablo','Carolina','Sergio','Valeria','Gustavo','Romina','Hernán','Paula','Ricardo','Natalia','Facundo','Silvina','Ezequiel','Daniela','Marcelo','Gabriela'];
const APE=['Gómez','Fernández','López','Díaz','Martínez','Pérez','Romero','Sosa','Álvarez','Torres','Ruiz','Ramírez','Flores','Acosta','Benítez','Medina','Herrera','Aguirre','Pereyra','Gutiérrez'];
const AUTOS=[['Volkswagen','Gol Trend',2016],['Toyota','Hilux',2019],['Fiat','Cronos',2021],['Chevrolet','Onix',2020],['Ford','Ranger',2018],['Renault','Kangoo',2015],['Peugeot','208',2022],['Toyota','Etios',2017],['Volkswagen','Amarok',2020],['Fiat','Palio',2012],['Renault','Sandero',2019],['Chevrolet','Cruze',2018]];
const EQS={cel:[['Celular','Samsung','Galaxy A54'],['Celular','Motorola','Moto G84'],['Celular','Apple','iPhone 12'],['Tablet','Samsung','Galaxy Tab A8'],['Celular','Xiaomi','Redmi Note 12']],
 pc:[['Notebook','Lenovo','IdeaPad 3'],['Notebook','HP','Pavilion 15'],['PC de escritorio','Armada','Ryzen 5'],['Impresora','Epson','L3250'],['Notebook','Dell','Inspiron 15']],
 audio:[['Parlante','JBL','Charge 5'],['Smart TV','Samsung','43" UHD'],['Consola','Sony','PlayStation 5'],['Joystick','Sony','DualSense'],['Equipo de audio','LG','XBoom']],
 hog:[['Lavarropas','Samsung','EcoBubble 8 kg'],['Heladera','Whirlpool','No Frost'],['Microondas','BGH','Quick Chef'],['Aire acondicionado','LG','Dual Inverter'],['Lavarropas','Drean','Next 8.12']]};
const FALLAS=T?{inst:['Instalar estéreo multimedia','Instalar alarma'],mec:['Ruido al frenar','Service de los 60.000 km','Pierde aceite','Vibra a más de 100 km/h','Tironea al acelerar','Luz de check encendida'],elec:['No arranca a la mañana','Luces del tablero intermitentes'],lub:['Cambio de aceite y filtros'],gom:['Pinchadura','Alineación y balanceo']}
 :{cel:['Pantalla rota','No carga','La batería dura poco','Se mojó','No da imagen'],pc:['Muy lenta','No enciende','Se calienta y se apaga','Bisagra rota'],audio:['No suena un lado','Pantalla con franjas','Drift en el analógico','No da imagen por HDMI'],hog:['No centrifuga','No enfría','No calienta']};
/* cada tipo de equipo con sus fallas, y cada falla con su mano de obra y su repuesto: los ejemplos tienen sentido */
const FTIPO={Celular:['Pantalla rota','No carga','La batería dura poco','Se mojó'],Tablet:['No carga','Pantalla rota'],Notebook:['Muy lenta','No enciende','Se calienta y se apaga','Bisagra rota'],'PC de escritorio':['Se calienta y se apaga','Muy lenta'],Impresora:['No toma el papel'],Parlante:['No suena'],'Smart TV':['Pantalla con franjas','Se ve oscura'],Consola:['No da imagen por HDMI'],Joystick:['Drift en el analógico'],'Equipo de audio':['No suena un lado'],Lavarropas:['No centrifuga','Pierde agua'],Heladera:['No enfría'],Microondas:['No calienta'],'Aire acondicionado':['No enfría']};
const CASO=T?{'Ruido al frenar':['mo-frenos','re-past'],'Service de los 60.000 km':['mo-service','lu-10w40-l','fi-aceite','fi-aire'],'Pierde aceite':['mo-diag','lu-15w40-l'],'Vibra a más de 100 km/h':['mo-tren'],'Tironea al acelerar':['mo-diag','ac-aditivo'],'Luz de check encendida':['mo-diag'],'Instalar estéreo multimedia':['mo-multi','ca-multi'],'Instalar alarma':['mo-alarma','ca-alarma'],'No arranca a la mañana':['mo-bat','re-bat'],'Luces del tablero intermitentes':['mo-elec'],'Cambio de aceite y filtros':['mo-aceite','lu-10w40-l','fi-aceite'],'Pinchadura':['mo-parche','ne-parche'],'Alineación y balanceo':['mo-tren']}
 :{'Pantalla rota':['mo-pant','rc-pant-a'],'No carga':['mo-pin','rc-pin'],'La batería dura poco':['mo-bat','rc-bat'],'Se mojó':['mo-diag'],'Muy lenta':['mo-ssd','rp-ssd'],'No enciende':['mo-soft'],'Se calienta y se apaga':['mo-limp','rp-pasta'],'Bisagra rota':['mo-bis','rp-bis'],'No toma el papel':['mo-impr','rp-rod'],'No suena':['mo-parl','ra-driver'],'No suena un lado':['mo-parl','ra-driver'],'Pantalla con franjas':['mo-tv','ra-led'],'Se ve oscura':['mo-tv','ra-led'],'No da imagen por HDMI':['mo-hdmi','ra-hdmi'],'Drift en el analógico':['mo-joy','ra-joy'],'No centrifuga':['mo-lava','rh-rule'],'Pierde agua':['mo-lava','rh-bomba'],'No enfría':['mo-frio','rh-gas'],'No calienta':['mo-micro','rh-magn']};
function pat(i){const L='ABCDEFGHJKLMNPRSTUVWXZ';const a=L[(i*7)%L.length]+L[(i*3+5)%L.length],b=L[(i*11+2)%L.length]+L[(i*5+9)%L.length];return i%3?a+' '+String(100+(i*37)%900)+' '+b:'A'+L[(i*7)%L.length]+L[(i*3+1)%L.length]+' '+String(100+(i*53)%900);}
function base(d){
 const DD=window.RAVE_DEMO||{};
 d.tenant=Object.assign({},d.tenant,{name:W.neg,legal:W.neg+' (ejemplo)',slogan:DD.slogan||d.tenant.slogan,address:'Av. Ejemplo 1500, Salta Capital (datos de ejemplo)',phone:'(0387) 400-1500',wa:'5493870001500'});
 d.menu=Object.assign({},d.menu,{title:W.neg.toUpperCase(),sub:{es:T?'Taller mecánico y lubricentro':'Reparación de celulares, computadoras, audio, TV y electrodomésticos',en:''},clubOn:true,
  pitch:{es:T?'**Pedí tu turno online** y seguí el estado de tu vehículo con el número de orden.':'**Seguí tu reparación online** con el número de orden y aprobá el presupuesto desde el celular.',en:''},
  promo:{on:true,es:T?'**Cada 5 services, el próximo cambio de aceite sin mano de obra** con el Club (ejemplo).':'**10 % en accesorios** para socios del Club (ejemplo).',en:''},footer:{es:W.neg+' · demo de Vincular Business',en:''}});
 if(d.cfg.wholesale){d.cfg.wholesale.on=false;d.cfg.wholesale.only=false;d.cfg.wholesale.example=false;}d.agreements=[];
 const keep=d.rubros.filter(r=>r.kind==='cobr'||r.kind==='shared'||r.kind==='sysgen');
 d.rubros=CATS.map(([id,name,color])=>({id,name,color,mNom:name.split(' ')[0],mTitle:name,layout:'rows',owner:'',reparte:false,kind:'rubro',mHint:'',alcohol:false,active:true})).concat(keep);
 d.products=catalogo();d.cfg.comboSeeded=1;d.cfg.negStock=true;
 d.cfg.ticket=Object.assign({},d.cfg.ticket||{},{msg:T?'¡Gracias! Te avisamos por WhatsApp cuando te toque el próximo service.':'¡Gracias! Conservá este comprobante: tiene tu número de orden y la garantía.'});
 d.loyalty=Object.assign({},d.loyalty,{reward:T?'Un cambio de aceite sin mano de obra (ejemplo)':'Un vidrio templado de regalo (ejemplo)',ledger:[],usedOtp:{}});
 d.coupons=[{id:'cp1',code:'BIENVENIDA10',type:'pct',value:10,min:0,from:'',to:'',maxUses:0,perCust:1,aud:'todos',active:true,public:true,note:'10 % en la primera visita (ejemplo)',uses:[]}];
 d.puestos=[{id:'pu_soc',name:'Dueño',parent:'',holders:''},{id:'pu_jefe',name:T?'Jefe de taller':'Jefe técnico',parent:'pu_soc',holders:''},{id:'pu_tec',name:W.Tec,parent:'pu_jefe',holders:''},{id:'pu_rec',name:'Recepción y caja',parent:'pu_soc',holders:''}];
 const ST=T?[['Julián Ferreyra','Motor y distribución'],['Tomás Gutiérrez','Frenos y suspensión'],['Lucas Medina','Electricidad'],['Kevin Ortiz','Lubricentro y gomería']]:[['Julián Ferreyra','Celulares'],['Tomás Gutiérrez','Computación'],['Lucas Medina','Audio y TV'],['Kevin Ortiz','Microsoldadura']];
 d.employees=ST.map(([n,esp],i)=>({id:'tec'+(i+1),name:n+' (ejemplo)',puestoId:i===0?'pu_jefe':'pu_tec',rate:0,pin:String(4400+i*17),active:true,dept:T?'Taller':'Laboratorio',cargo:(i===0?(T?'Jefe de taller':'Jefe técnico')+' · ':'')+esp,srvEsp:esp,srvCom:i===0?10:20}));
 d.employees.push({id:'rec1',name:'Micaela Arias (ejemplo)',puestoId:'pu_rec',rate:330000,pin:'4600',active:true,dept:'Recepción',cargo:'Recepción y caja'});
 d.tasks=[{id:'t1',title:'Abrir caja y controlar el cambio',puestoId:'pu_rec',freq:'daily',active:true},{id:'t2',title:T?'Confirmar por WhatsApp los turnos de mañana':'Avisar por WhatsApp los equipos listos',puestoId:'pu_rec',freq:'daily',active:true},
  {id:'t3',title:T?'Orden y limpieza de boxes y herramientas':'Orden del laboratorio y ESD',puestoId:'pu_tec',freq:'daily',active:true},{id:'t4',title:'Revisar stock bajo de repuestos y pedir reposición',puestoId:'pu_jefe',freq:'weekly',dow:1,active:true},
  {id:'t5',title:'Liquidar comisiones de mano de obra',puestoId:'pu_soc',freq:'monthly',dom:1,active:true}];
 d.roles=d.roles||{};const add=(r,L)=>{d.roles[r]=Array.from(new Set((d.roles[r]||[]).concat(L)));};
 add('admin',['srv_ot','srv_precios','srv_cfg']);add('supervisor',['srv_ot','srv_precios','dashboard']);add('mostrador',['srv_ot','srv_precios']);
 d.roles.tecnico=['srv_ot','tasks','portal'];
 d.users=(d.users||[]).filter(u=>u.role==='admin'||u.role==='empleado');
 d.users.push({id:'us-jefe',name:(T?'Jefe de taller':'Jefe técnico')+' · Julián',role:'supervisor',pin:'2222',empId:'tec1'},{id:'us-rec',name:'Recepción · Micaela',role:'mostrador',pin:'3333',empId:'rec1'},{id:'us-tec',name:W.Tec+' · Tomás',role:'tecnico',pin:'4444',empId:'tec2'});
 d.srv=null;return d;}
function extras(){
 /* clientes de ejemplo */
 const t0=now();let seed=7;const R=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};const pick=L=>L[Math.floor(R()*L.length)];
 S.customers=NOM.map((n,i)=>({id:'sc'+i,num:i+1,name:n,last:APE[i]+' (ejemplo)',birth:'19'+(60+i*2%39)+'-0'+(1+i%9)+'-1'+(i%9),wa:'+549387'+String(5200000+i*6113).slice(0,7),dni:String(25000000+i*731733).slice(0,8),cards:[],cardSecrets:{},origin:pick(['Recomendación','Google','Instagram','Pasó por el local']),
  consent:{club:i%3!==0,comm:true,analytics:false,version:'v1-2026-demo',ts:t0-200*864e5},ts:t0-(30+i*11)*864e5,status:'activo',limit:0,secret:'srv-'+i+'-tarjeta-ejemplo',notes:'',channel:'minorista',example:true}));
 const D={seq:{ot:1040,turno:0},bienes:[],ot:[],turnos:[],gar:[],web:[],lub:[],avisos:[]};S.srv=D;
 const td=dkey(t0);
 /* vehículos o equipos */
 S.customers.forEach((c,i)=>{const n=T?(i%4===0?2:1):(i%3===0?2:1);for(let j=0;j<n;j++){const k=D.bienes.length;
  if(T){const a=AUTOS[k%AUTOS.length];const km=Math.round((15000+R()*140000)/100)*100;D.bienes.push({id:'bv'+k,cust:c.id,pat:pat(k+3),marca:a[0],modelo:a[1],anio:a[2]+(k%3),km,aceite:pick(['15W40','10W40','5W30']),combustible:pick(['Nafta','Nafta','Diésel','GNC']),prox:{km:km+pick([5000,7500,10000])-Math.round(R()*9000),f:addDays(td,Math.round(R()*200)-80)},ts:t0-k*864e5});}
  else{const ar=['cel','pc','audio','hog'][k%4];const e=EQS[ar][k%5];D.bienes.push({id:'be'+k,cust:c.id,area:ar,tipo:e[0],marca:e[1],modelo:e[2],serie:'SN'+String(10000000+k*7919).slice(0,8),ts:t0-k*864e5});}}});
 /* órdenes de trabajo en todos los estados + historial entregado */
 const tecs=['tec1','tec2','tec3','tec4'];const ESTS=['recibido','diag','presu','presu','aprob','proceso','proceso','control','listo','listo','rechazado'];
 D.bienes.forEach((b,i)=>{const hist=1+(i%3);for(let j=0;j<hist;j++){const rec=j===1&&i%2===1&&i<ESTS.length*2;const dias=j===0&&i<ESTS.length*2?Math.floor(i/2):j===0||rec?4+(i*3)%21:15+j*70+Math.floor(R()*40);const st=j===0&&i<ESTS.length*2?ESTS[i%ESTS.length]:'entregado';
  const area=T?(st==='entregado'&&j%2&&!rec?'lub':pick(rec?['mec','mec','elec','gom']:['mec','mec','elec','lub','gom'])):b.area;const falla=pick(T?FALLAS[area]||FALLAS.mec:FTIPO[b.tipo]||FALLAS[area]);
  const items=(CASO[falla]||['mo-diag']).map(pid=>({pid,qty:/^lu-1.w40-l$/.test(pid)?(falla==='Pierde aceite'?1:4):1}));
  const ot=nuevaOT({bien:b.id,cust:b.cust,falla,area,tec:st==='entregado'?tecs[(i>>1)%4]:pick(tecs),st,ts:t0-dias*864e5-Math.floor(R()*8)*36e5,items:st==='recibido'||st==='diag'?[]:items,km:T?Math.max(1000,b.km-(rec?200:j*9000)):0,demo:true,
   chk:(T?CHK:(CHK[b.area]||[])).filter(()=>R()<.5),diag:st==='recibido'?'':T?'Revisado en el taller: '+falla.toLowerCase()+'. Se pasa el presupuesto.':'Revisado en el laboratorio: '+falla.toLowerCase()+'.',pass:T?'':(R()<.5?'Patrón informado':'')});
  if(st==='entregado'){ot.entregado=ot.ts+2*864e5;ot.pagado=true;ot.aprob={ts:ot.ts+864e5,por:'WhatsApp'};crearGar(ot);}
  if(['aprob','proceso','control','listo'].includes(st))ot.aprob={ts:ot.ts+36e5*3,por:pick(['WhatsApp','Web (seguimiento)','En el local'])};
  if(T&&area==='lub'&&st==='entregado')D.lub.push({id:uid(),bien:b.id,ot:ot.id,d:dkey(ot.ts),km:ot.km,aceite:b.aceite,litros:4,filtros:['Aceite'],proxKm:ot.km+(b.aceite==='5W30'?10000:b.aceite==='10W40'?7500:5000),proxF:addDays(dkey(ot.ts),180)});}});
 /* turnos de la semana (taller) */
 if(T)for(let dd=0;dd<6;dd++){const day=addDays(td,dd);if(new Date(day+'T12:00:00').getDay()===0)continue;for(let h=0;h<4;h++){if(R()<.45)continue;const b=pick(D.bienes);const c=S.customers.find(x=>x.id===b.cust);
  D.turnos.push({id:'tt'+(++D.seq.turno),n:D.seq.turno,day,h:9+h*2,box:1+(h%3),bien:b.id,cust:b.cust,svc:pick(['mo-aceite','mo-diag','mo-frenos','mo-tren','mo-service']),st:dd===0&&h<2?'conf':'pend',origin:pick(['web','whatsapp','teléfono']),name:custFull(c).replace(' (ejemplo)','')});}}
 /* pedido de turno desde la web, para confirmar */
 if(T)D.web.push({id:'tw1',ts:t0-3*36e5,name:'Roberto Ejemplo',tel:'+5493875550101',pat:'AB 123 CD',auto:'Fiat Cronos 2022',svc:'mo-aceite',day:addDays(td,1),h:11,st:'pend'});
 save();}
function crearGar(ot){const D=S.srv;(ot.items||[]).forEach(it=>{const p=prod(it.pid);if(!p)return;const m=p.srvMO?p.srvMO.gar:p.srvGar;if(!m)return;const d0=dkey(ot.entregado||now());
 if(D.gar.some(g=>g.ot===ot.id&&g.pid===it.pid))return;D.gar.push({id:uid(),ot:ot.id,cust:ot.cust,bien:ot.bien,pid:it.pid,name:p.name,meses:m,desde:d0,hasta:addDays(d0,m*30),reclamos:[]});});}
window.srvCrearGar=crearGar;
function nuevaOT(o){const D=S.srv;D.seq.ot++;const ot={id:'ot'+D.seq.ot+'-'+uid().slice(-4),n:D.seq.ot,bien:o.bien,cust:o.cust,falla:o.falla||'',area:o.area||'',tec:o.tec||'',st:o.st||'recibido',ts:o.ts||now(),items:(o.items||[]).map(x=>Object.assign({},x)),
 km:o.km||0,chk:o.chk||[],diag:o.diag||'',notas:o.notas||'',fotos:[],pass:o.pass||'',log:[{s:o.st||'recibido',t:o.ts||now(),by:user?user.name:'Sistema'}],aprob:null,entregado:0,pagado:false,demo:!!o.demo,origin:o.origin||'local'};D.ot.push(ot);return ot;}
window.srvNuevaOT=nuevaOT;
if(typeof kiniBase==='function'){const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{base(d);}catch(e){console.warn('srvBase',e&&e.message);}return r;};}
if(typeof kiniExtras==='function'){const o=kiniExtras;kiniExtras=function(){o.apply(this,arguments);try{S.sales=S.sales.filter(s=>!(s.demo&&/^hs/.test(s.id)&&s.cust));extras();}catch(e){console.warn('srvExtras',e&&e.message);}};}
if(typeof kiniSeedAsync==='function'){kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;const prev=user;user=user||{id:'u1',name:'ADMIN',role:'admin'};
  try{const P=T?[['Lubricantes del Norte S.R.L. (ejemplo)','30712345671','Responsable Inscripto','(0387) 400-0101'],['Repuestos Salta S.A. (ejemplo)','30698765433','Responsable Inscripto','(0387) 400-0102'],['Neumáticos NOA (ejemplo)','20301234563','Monotributista','(0387) 400-0103']]
    :[['Repuestos Celulares Mayorista (ejemplo)','30712345671','Responsable Inscripto','(011) 4000-0201'],['Distribuidora Informática (ejemplo)','30698765433','Responsable Inscripto','(0387) 400-0202'],['Electrónica del Norte (ejemplo)','20301234563','Monotributista','(0387) 400-0203']];
   const ids=[];for(const [rs,cuit,iva,tel] of P){if(typeof arcaCuitOk==='function'&&!arcaCuitOk(cuit))continue;const r=await LOCAL.supSave({razon_social:rs,cuit,condicion_iva:iva,telefono:tel,direccion:'Salta (ejemplo)'});ids.push(r.id);}
   const c=id=>{const p=prod(id);return p?Math.max(100,Math.round((p.cost||p.price*.6)/100)):0;};
   const first=PR.slice(0,3).map(x=>[x[0],x[6]==='l'?40:6]);
   if(ids[0])await LOCAL.recibir({idempotency_key:'srv-ej-rem-1',proveedor_id:ids[0],tipo_comprobante:'Factura',nro_comprobante:'0001-00007421',condicion_pago:'credito',observaciones:'Compra de ejemplo',items:first.filter(([id])=>prod(id)).map(([id,q])=>({producto_id:id,cantidad:q,precio_costo:c(id)}))});
  }catch(e){console.warn('srvSeed',e&&e.message);}user=prev;audit('DEMO_EJEMPLOS','Servicios: proveedores y compra de ejemplo');save();};}
/* permisos propios */
try{Object.assign(PERMS,{srv_ot:'Órdenes de trabajo: recepción, diagnóstico, estados y entrega',srv_precios:'Ver y cargar precios en las órdenes (el '+W.tec+' trabaja sin precios)',srv_cfg:'Configurar el circuito de órdenes'});}catch(e){}
try{if(typeof ROLES_LBL==='object')ROLES_LBL.tecnico=W.Tec;}catch(e){}
})();
