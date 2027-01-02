/* ===== dis-a · Capa DISTCLI · sistemas de CLIENTES distribuidores armados desde la fuente única (V27.84) =====
   DEMO_CAPA=rubro,distcli · DEMO_CATALOGO=membranas (Membranas Salta) | motos (Repuestos T) · molde Distribuidora (preventa, pedidos,
   reparto, cuentas corrientes, listas de precios y filtro de clientes por provincia/localidad).
   Esta capa pone: nombre comercial y provincia por defecto, catálogo inicial del rubro, cartera de clientes del NOA, proveedores,
   usuarios Dueño / Administración / Preventista / Depósito / Reparto (un toque mientras no haya nube; con nube pasan a usuario y clave)
   y «Empezar con mis datos» (borra los ejemplos y deja la configuración). TODO lo cargado es de EJEMPLO y se borra desde Configuración. */
function isDisBuild(){const D=typeof window!=='undefined'&&window.RAVE_DEMO;return !!(D&&(D.catalogo==='membranas'||D.catalogo==='motos'));}
(function(){if(!isDisBuild())return;
const MOTO=window.RAVE_DEMO.catalogo==='motos';
const cat=(id,name,color)=>({id,name,color,mNom:name,mTitle:name,layout:'rows',alcohol:false});
/* ---------- Membranas Salta ---------- */
const M={
 nombre:'Membranas Salta',prov:'Salta',loc:'Salta',acc:'#FF6B00',
 tenant:{legal:'Membranas Salta (razón social a completar)',address:'Urquiza 1111, Salta Capital',phone:'(0387) 421-1169',wa:'5493875528110'},
 slogan:'Impermeabilización y construcción · Salta Capital',
 pitch:'Impermeabilización en **Urquiza 1111**; ferretería y construcción en **Parque La Vega**. Hacé tu pedido y te confirmamos stock y entrega por WhatsApp.',
 promo:'**Palet de membrana con precio especial** y cuenta corriente para clientes habituales (ejemplo).',
 levels:[{id:'c',name:'Caja'},{id:'p',name:'Palet'}],
 ben:[['📍','Dos sucursales','Urquiza 1111 y Parque La Vega'],['📦','Por unidad y por palet','Precio por cantidad'],['🚚','Atención y distribución','En Salta Capital'],['💳','Cuenta corriente','Para clientes habituales']],
 cats:[cat('m-asf','Membranas asfálticas','#334155'),cat('m-liq','Membranas líquidas','#FF6B00'),cat('m-pin','Pinturas e impermeabilizantes','#2563eb'),
  cat('m-sel','Selladores y masillas','#7c3aed'),cat('m-imp','Imprimación','#92400e'),cat('m-acc','Accesorios y herramientas','#64748b')],
 /* [id, nombre, presentación, categoría, $ por unidad, stock, [[nivel, unidades, $ por unidad]]] */
 p:[['ma-3','Membrana asfáltica 3 mm con aluminio','rollo 10 m²','m-asf',72000,140,[['p',25,66500]]],
  ['ma-4','Membrana asfáltica 4 mm con aluminio','rollo 10 m²','m-asf',89000,210,[['p',25,82500]]],
  ['ma-4g','Membrana asfáltica 4 mm geotextil 150 g','rollo 10 m²','m-asf',98000,90,[['p',25,91000]]],
  ['ma-4p','Membrana asfáltica 4 mm pizarra gris','rollo 10 m²','m-asf',112000,40,[['p',20,104000]]],
  ['ma-4l','Membrana asfáltica 4 mm lisa (bajo carpeta)','rollo 10 m²','m-asf',64000,120,[['p',25,59000]]],
  ['ma-auto','Membrana autoadhesiva con aluminio','rollo 10 m x 1 m','m-asf',118000,24,[]],
  ['ma-geo','Membrana geotextil para transitar','rollo 10 m²','m-asf',105000,30,[['p',20,97500]]],
  ['ml-blanca1','Membrana líquida blanca','balde 1 kg','m-liq',9800,180,[['c',12,8900]]],
  ['ml-blanca4','Membrana líquida blanca','balde 4 kg','m-liq',31500,160,[['c',4,29200]]],
  ['ml-blanca10','Membrana líquida blanca','balde 10 kg','m-liq',68000,120,[['p',36,62500]]],
  ['ml-blanca20','Membrana líquida blanca','balde 20 kg','m-liq',118000,95,[['p',24,108500]]],
  ['ml-roja20','Membrana líquida roja teja','balde 20 kg','m-liq',121000,40,[['p',24,111500]]],
  ['ml-fibra20','Membrana líquida con fibras','balde 20 kg','m-liq',138000,35,[['p',24,127000]]],
  ['ml-pu18','Membrana líquida poliuretánica transitable','balde 18 kg','m-liq',196000,18,[]],
  ['ml-trans5','Membrana líquida transparente','balde 5 kg','m-liq',54000,26,[['c',4,50000]]],
  ['pi-techo20','Pintura para techos impermeabilizante','balde 20 L','m-pin',99000,48,[['p',24,91500]]],
  ['pi-frente20','Látex exterior impermeable para frentes','balde 20 L','m-pin',112000,36,[]],
  ['pi-hidro10','Hidrófugo inorgánico para mezclas','bidón 10 L','m-pin',26500,80,[['c',2,24800]]],
  ['pi-hidro20','Hidrófugo inorgánico para mezclas','bidón 20 L','m-pin',47000,44,[]],
  ['pi-sil4','Impermeabilizante siliconado para ladrillo visto','bidón 4 L','m-pin',38500,30,[['c',4,35500]]],
  ['pi-cem25','Revestimiento cementicio impermeable','bolsa 25 kg','m-pin',33000,60,[['p',40,30500]]],
  ['se-pu','Sellador poliuretánico gris','cartucho 400 g','m-sel',9900,240,[['c',12,8900]]],
  ['se-sil','Silicona acética transparente','cartucho 280 ml','m-sel',6200,300,[['c',24,5500]]],
  ['se-acr','Sellador acrílico para grietas','pomo 500 g','m-sel',7400,150,[['c',12,6700]]],
  ['se-masa','Masilla asfáltica en frío','lata 1 kg','m-sel',8800,110,[['c',12,8000]]],
  ['se-cinta10','Cinta asfáltica autoadhesiva con aluminio','rollo 10 cm x 10 m','m-sel',15500,90,[['c',6,14200]]],
  ['se-cinta30','Cinta asfáltica autoadhesiva con aluminio','rollo 30 cm x 10 m','m-sel',38000,40,[['c',4,35000]]],
  ['im-as4','Imprimación asfáltica base solvente','lata 4 L','m-imp',21000,120,[['c',4,19300]]],
  ['im-as18','Imprimación asfáltica base solvente','tambor 18 L','m-imp',78000,60,[]],
  ['im-ag4','Imprimación asfáltica base agua','balde 4 L','m-imp',18500,70,[['c',4,17000]]],
  ['im-fij','Fijador sellador al agua para techos','balde 4 L','m-imp',16900,55,[['c',4,15500]]],
  ['ac-sop','Soplete a gas para membrana','unidad','m-acc',39000,22,[]],
  ['ac-garr','Garrafa 10 kg (recarga, sin envase)','unidad','m-acc',23000,15,[]],
  ['ac-mal','Malla de refuerzo poliéster','rollo 1 m x 50 m','m-acc',46000,28,[]],
  ['ac-rod','Rodillo de lana para membrana líquida 23 cm','unidad','m-acc',8900,60,[['c',10,8000]]],
  ['ac-pin','Pincel 3" para imprimación','unidad','m-acc',4200,90,[['c',12,3700]]],
  ['ac-esp','Espátula de acero 10 cm','unidad','m-acc',5600,40,[]],
  ['ac-emb','Embudo de desagüe pluvial 110 mm','unidad','m-acc',9500,45,[['c',10,8600]]],
  ['ac-bab','Babeta de chapa galvanizada 2 m','unidad','m-acc',12800,50,[]],
  ['ac-cut','Cuchilla trincheta reforzada','unidad','m-acc',3900,70,[]]],
 combo:null,
 sups:[['Asfálticos del Norte S.A. (ejemplo)','30301233163','(0387) 400-1001','Parque Industrial, Salta (ejemplo)'],['Pinturas y Recubrimientos NOA S.R.L. (ejemplo)','30636834730','(0381) 400-1002','Tucumán (ejemplo)'],['Química Andina S.A. (ejemplo)','30591102415','(0351) 400-1003','Córdoba (ejemplo)']],
 recibos:[['ma-4',100],['ml-blanca20',48],['im-as4',40]],
 /* clientes del mostrador de la casa (kiniCustomers): [nombre, CUIT, localidad, provincia, límite $, plazo, notas] */
 casa:[['Corralón San Lorenzo (ejemplo)','30246879180','San Lorenzo','Salta',3000000,30,'Compra membrana por palet'],['Pinturería Güemes (ejemplo)','27260876479','General Güemes','Salta',1500000,15,''],
  ['Constructora Lerma (ejemplo)','33484890000','Rosario de Lerma','Salta',5000000,30,'Obras de techos'],['Particular · Sr. Ibarra (ejemplo)','','Salta','Salta',0,0,'Compra en el mostrador']],
 /* cartera del preventista (capital) [nombre, CUIT, dirección, zona 0-2, límite $, plazo] */
 Z:['Centro','Zona Norte','Zona Sur'],LL:[[-24.7883,-65.4106],[-24.7701,-65.4093],[-24.8052,-65.4201]],
 N:[['Corralón El Tribuno (ejemplo)','20248611163','Av. Belgrano 1450',0,2500000,15],['Pinturería Centro (ejemplo)','33263169609','Caseros 820',0,1200000,15],['Ferretería Tres Cerritos (ejemplo)','20540534358','Los Ceibos 55',1,1800000,30],
  ['Techos y Aislaciones del Norte (ejemplo)','27225162919','Av. Reyes Católicos 1200',1,4000000,30],['Corralón Castañares (ejemplo)','20491014696','Av. Houssay 310',1,3000000,30],['Impermeabilizaciones Sur (ejemplo)','20579469553','Av. Tavella 3300',2,1500000,15],
  ['Pinturería Santa Ana (ejemplo)','20349813131','Av. Bolivia 5150',2,900000,7],['Corralón Limache (ejemplo)','33241514914','Av. Ex Combatientes 2900',2,2200000,15]],
 G:[['Corralón del Bermejo (ejemplo)','33592950192','Av. San Martín 450','Salta','San Ramón de la Nueva Orán'],['Pinturería Tartagal (ejemplo)','27231261104','Rivadavia 120','Salta','Tartagal'],
  ['Materiales Cafayate (ejemplo)','33289372100','Güemes 210','Salta','Cafayate'],['Corralón Andino (ejemplo)','27562848156','Belgrano 900','Jujuy','San Salvador de Jujuy'],
  ['Pinturería Perico (ejemplo)','20583133691','Av. Libertad 77','Jujuy','Perico'],['Techos Tucumán (ejemplo)','30575982294','Av. Mate de Luna 2100','Tucumán','San Miguel de Tucumán'],
  ['Corralón Santiago (ejemplo)','27269159516','Av. Belgrano Sur 600','Santiago del Estero','Santiago del Estero'],['Materiales del Valle (ejemplo)','33583328772','Sarmiento 300','Catamarca','San Fernando del Valle de Catamarca']],
 origen:{lat:-24.7859,lng:-65.4117,dir:'Urquiza 1111, Salta Capital'}};
/* ---------- Repuestos T (motos) ----------
   [id, artículo, presentación/marca, categoría, $, stock, código de fábrica, código alternativo, compatibles [[marca, modelo]…], presentaciones] */
const CUB=[['Honda','Wave 110 S'],['Motomel','Blitz 110'],['Gilera','Smash 110'],['Corven','Energy 110'],['Zanella','ZB 110'],['Keller','Crono 110'],['Yamaha','Crypton 110']];
const CG=[['Honda','CG 150 Titan'],['Motomel','CG 150 S2'],['Gilera','VC 150'],['Corven','Hunter 150'],['Zanella','RX 150'],['Keller','Stratus 150']];
const YBR=[['Yamaha','YBR 125'],['Yamaha','XTZ 125']],FZ=[['Yamaha','FZ 16'],['Yamaha','FZ-S 150']],XR=[['Honda','XR 150 L'],['Honda','CB 190 R']],TOR=[['Honda','Tornado XR 250']];
const BAJ=[['Bajaj','Rouser NS 200'],['Bajaj','Dominar 400']],BOX=[['Bajaj','Boxer 150']],SKUA=[['Motomel','Skua 150'],['Corven','Triax 150']];
const R={
 nombre:'Repuestos T',prov:'Tucumán',loc:'San Miguel de Tucumán',acc:'#dc2626',
 tenant:{legal:'Repuestos T (razón social de ejemplo)',address:'Dirección de ejemplo, San Miguel de Tucumán',phone:'(0381) 400-0000 (ejemplo)'},
 slogan:'Distribuidor de repuestos de motos · Tucumán y todo el NOA',
 pitch:'Buscá el repuesto **por modelo de moto, código de fábrica o código alternativo** y pedilo por WhatsApp: te confirmamos stock, precio por cantidad y **entrega en todo el NOA**.',
 promo:'**Precio por caja** en filtros, bujías y pastillas para talleres y casas de repuestos (ejemplo).',
 levels:[{id:'c',name:'Caja'},{id:'b',name:'Bulto'}],
 ben:[['🔎','Por modelo y código','Fábrica y alternativo'],['🧑‍💼','Preventista','Visitamos tu taller o local'],['🚚','Entrega en el NOA','Reparto propio por zona'],['💳','Cuenta corriente','Para casas de repuestos y talleres']],
 cats:[cat('r-tra','Transmisión','#b91c1c'),cat('r-fre','Frenos','#0f766e'),cat('r-fil','Filtros y service','#2563eb'),cat('r-ele','Eléctrico y encendido','#ca8a04'),
  cat('r-mot','Motor','#475569'),cat('r-cub','Cubiertas y cámaras','#111827'),cat('r-lub','Lubricantes','#9a3412'),cat('r-acc','Cables, comandos y accesorios','#6d28d9')],
 p:[['rt-kit-cg','Kit de transmisión 428H 118L 43/15','reforzado','r-tra',46500,40,'06401-KVK-900','KT-CG150-428','CG',[['c',5,43000]]],
  ['rt-kit-cub','Kit de transmisión 428 104L 35/14','estándar','r-tra',33900,55,'06401-KFV-B40','KT-110-428','CUB',[['c',5,31300]]],
  ['rt-kit-ybr','Kit de transmisión 428H 116L 45/14','reforzado','r-tra',49800,22,'5VL-W001A-00','KT-YBR-428','YBR',[]],
  ['rt-kit-fz','Kit de transmisión 428H 130L 41/14','reforzado','r-tra',57900,18,'21C-W001A-00','KT-FZ16-428','FZ',[]],
  ['rt-kit-ns','Kit de transmisión 520 108L 42/14','o-ring','r-tra',96000,8,'JF151010','KT-NS200-520','BAJ',[]],
  ['rt-cad-428','Cadena 428H x 120 eslabones','reforzada','r-tra',21500,60,'40530-KVK-901','CAD-428H-120','CG,CUB,YBR,FZ,XR,SKUA',[['c',10,19800]]],
  ['rt-pas-cg','Pastillas de freno delanteras','juego','r-fre',8900,120,'06455-KVK-901','PF-FA196','CG,XR',[['c',10,8100]]],
  ['rt-pas-ybr','Pastillas de freno delanteras','juego','r-fre',9400,80,'5VL-W0045-00','PF-FA252','YBR,FZ',[['c',10,8600]]],
  ['rt-pas-ns','Pastillas de freno delanteras','juego','r-fre',14900,30,'JF581101','PF-FA367','BAJ,BOX',[['c',10,13700]]],
  ['rt-zap-cub','Zapatas de freno traseras','juego','r-fre',6900,140,'06430-KFL-850','ZF-110-T','CUB,CG,BOX',[['c',10,6200]]],
  ['rt-dis-cg','Disco de freno delantero 240 mm','estándar','r-fre',38500,14,'45251-KVK-901','DF-CG150-240','CG',[]],
  ['rt-liq','Líquido de frenos DOT 4','frasco 200 ml','r-fre',5200,90,'08203-DOT4','LF-DOT4-200','CG,YBR,FZ,XR,TOR,BAJ,SKUA',[['c',12,4700]]],
  ['rt-fac-cg','Filtro de aceite','papel','r-fil',5400,200,'15412-KF0-000','HF113','CG,XR,TOR',[['c',20,4900]]],
  ['rt-fac-ybr','Filtro de aceite','papel','r-fil',5900,140,'5VL-E3440-00','HF143','YBR,FZ',[['c',20,5300]]],
  ['rt-fac-ns','Filtro de aceite','papel','r-fil',7800,60,'JF571000','HF-NS200','BAJ,BOX',[['c',20,7100]]],
  ['rt-fai-cg','Filtro de aire','espuma + papel','r-fil',8900,70,'17210-KVK-900','FA-CG150','CG',[['c',10,8100]]],
  ['rt-fai-cub','Filtro de aire','papel','r-fil',7200,90,'17210-KFL-850','FA-110','CUB',[['c',10,6500]]],
  ['rt-fnafta','Filtro de nafta universal','unidad','r-fil',2400,300,'16900-UNIV','FN-UNIV-6','CUB,CG,YBR,XR,SKUA,BOX',[['c',50,2100]]],
  ['rt-buj-c7','Bujía C7HSA','unidad','r-ele',4300,400,'31916-KRM-841','C7HSA','CUB',[['c',10,3900]]],
  ['rt-buj-d8','Bujía D8EA','unidad','r-ele',4800,350,'98069-58716','D8EA','CG,YBR,SKUA,BOX',[['c',10,4350]]],
  ['rt-buj-cr8','Bujía CR8E','unidad','r-ele',7900,90,'31917-KRM-841','CR8E','FZ,XR,TOR,BAJ',[['c',10,7200]]],
  ['rt-bat-5','Batería 12N5-3B','12 V 5 Ah','r-ele',43000,30,'31500-KFL-851','YB5L-B','CUB,YBR',[]],
  ['rt-bat-7','Batería YTX7L-BS (gel)','12 V 6 Ah','r-ele',59000,24,'31500-KVK-901','YTX7L-BS','CG,XR,FZ,SKUA',[]],
  ['rt-reg-cg','Regulador rectificador','5 cables','r-ele',16500,35,'31600-KVK-901','RR-CG150-5C','CG,SKUA',[]],
  ['rt-cdi-cub','CDI','6 pines','r-ele',18900,28,'30410-KFL-851','CDI-110-6P','CUB',[]],
  ['rt-lam-h4','Lámpara de faro H4 12 V 35/35 W','unidad','r-ele',3900,160,'34901-H4-35','H4-3535','CG,YBR,XR,FZ,SKUA',[['c',10,3500]]],
  ['rt-pis-cg','Kit de pistón y aros STD','completo','r-mot',39500,20,'13101-KVK-900','PK-CG150-STD','CG',[]],
  ['rt-pis-cub','Kit de pistón y aros STD','completo','r-mot',29900,26,'13101-KFL-850','PK-110-STD','CUB',[]],
  ['rt-emb-cg','Discos de embrague','juego 5','r-mot',21900,30,'22201-KVK-901','DE-CG150-5','CG,SKUA',[]],
  ['rt-jun-cg','Juego de juntas completo','motor','r-mot',12500,40,'06111-KVK-900','JJ-CG150','CG',[]],
  ['rt-cub-275','Cubierta 2.75-18 uso mixto','unidad','r-cub',52000,40,'2.75-18-MIX','CUB-27518','CG,YBR,SKUA,BOX',[['b',4,48500]]],
  ['rt-cub-250','Cubierta 2.50-17 calle','unidad','r-cub',43500,48,'2.50-17-CAL','CUB-25017','CUB',[['b',4,40500]]],
  ['rt-cam-18','Cámara 2.75/3.00-18','unidad','r-cub',11900,80,'CAM-300-18','CA-18','CG,YBR,SKUA,BOX,XR',[['b',10,10900]]],
  ['rt-cam-17','Cámara 2.50/2.75-17','unidad','r-cub',10900,90,'CAM-275-17','CA-17','CUB',[['b',10,9900]]],
  ['rt-ac-20w50','Aceite 4T 20W50 mineral','botella 1 L','r-lub',11500,240,'08232-20W50','4T-20W50-1','CUB,CG,YBR,XR,SKUA,BOX',[['c',12,10500]]],
  ['rt-ac-10w40','Aceite 4T 10W40 semisintético','botella 1 L','r-lub',16900,160,'08232-10W40','4T-10W40-1','FZ,XR,TOR,BAJ',[['c',12,15500]]],
  ['rt-lub-cad','Lubricante de cadena en aerosol','400 ml','r-lub',9800,90,'LUB-CAD-400','LC-400','CUB,CG,YBR,FZ,XR,TOR,BAJ,SKUA,BOX',[['c',12,8900]]],
  ['rt-cab-emb','Cable de embrague','unidad','r-acc',6400,70,'22870-KVK-900','CE-CG150','CG',[['c',10,5800]]],
  ['rt-cab-ace','Cable de acelerador','unidad','r-acc',5900,90,'17910-KFL-850','CA-110','CUB',[['c',10,5300]]],
  ['rt-pun','Juego de puños de goma','par','r-acc',5200,110,'PUN-UNIV-22','PU-22','CUB,CG,YBR,XR,SKUA,BOX',[['c',10,4700]]],
  ['rt-esp','Espejos retrovisores rosca 10 mm','par','r-acc',8900,80,'88110-M10','ES-M10','CUB,CG,YBR,XR,FZ,SKUA,BOX',[['c',10,8000]]],
  ['rt-pal','Palanca de freno delantero','unidad','r-acc',4600,60,'53175-KVK-900','PL-CG150-F','CG,SKUA',[]]],
 sups:[['Importadora de Repuestos del Plata S.A. (ejemplo)','30301233163','(011) 400-2001','Buenos Aires (ejemplo)'],['Lubricantes del Norte S.R.L. (ejemplo)','30636834730','(0381) 400-2002','Tucumán (ejemplo)'],['Neumáticos NOA S.A. (ejemplo)','30591102415','(0387) 400-2003','Salta (ejemplo)']],
 recibos:[['rt-kit-cg',30],['rt-ac-20w50',120],['rt-cub-275',20]],
 casa:[['Taller Moto Center (ejemplo)','30246879180','Yerba Buena','Tucumán',1500000,15,'Service de motos'],['Repuestos Banda (ejemplo)','27260876479','Banda del Río Salí','Tucumán',2500000,30,''],
  ['Moto Repuestos Concepción (ejemplo)','33484890000','Concepción','Tucumán',3000000,30,'Compra por caja'],['Particular · Sr. Juárez (ejemplo)','','San Miguel de Tucumán','Tucumán',0,0,'Compra en el mostrador']],
 Z:['Centro','Zona Norte','Zona Sur'],LL:[[-26.8241,-65.2226],[-26.8010,-65.2150],[-26.8470,-65.2050]],
 N:[['Repuestos San Martín (ejemplo)','20248611163','Av. Sarmiento 450',0,2000000,15],['Taller El Rayo (ejemplo)','33263169609','Crisóstomo Álvarez 820',0,800000,7],['Moto Parts Norte (ejemplo)','20540534358','Av. Juan B. Justo 1300',1,3000000,30],
  ['Repuestos Barrio Norte (ejemplo)','27225162919','Av. Mate de Luna 2500',1,1500000,15],['Lubricentro Las Talitas (ejemplo)','20491014696','Av. Aconquija 300',1,1200000,15],['Taller Ciudadela (ejemplo)','20579469553','Av. Roca 2100',2,900000,7],
  ['Motos del Sur (ejemplo)','20349813131','Av. Independencia 1800',2,2500000,30],['Repuestos Villa Luján (ejemplo)','33241514914','Av. Jujuy 1500',2,1000000,15]],
 G:[['Moto Repuestos Monteros (ejemplo)','33592950192','Av. Sarmiento 450','Tucumán','Monteros'],['Taller Aguilares (ejemplo)','27231261104','Rivadavia 120','Tucumán','Aguilares'],
  ['Repuestos Tafí Viejo (ejemplo)','33289372100','Av. Alem 210','Tucumán','Tafí Viejo'],['Motos Santiago (ejemplo)','27562848156','Av. Belgrano Sur 900','Santiago del Estero','Santiago del Estero'],
  ['Repuestos La Banda (ejemplo)','20583133691','Av. Besares 77','Santiago del Estero','La Banda'],['Moto Salta (ejemplo)','30575982294','Av. San Martín 2100','Salta','Salta'],
  ['Repuestos Catamarca (ejemplo)','27269159516','Sarmiento 600','Catamarca','San Fernando del Valle de Catamarca'],['Moto Jujuy (ejemplo)','33583328772','Belgrano 300','Jujuy','San Salvador de Jujuy']],
 origen:{lat:-26.8300,lng:-65.2040,dir:'Depósito · dirección de ejemplo, San Miguel de Tucumán'}};
const FAM_M={CUB,CG,YBR,FZ,XR,TOR,BAJ,BOX,SKUA};
const X=MOTO?R:M;
window.DISCLI={X,MOTO,FAM_M};
/* presupuesto de obra de Membranas Salta: lo que ya dice el suyo; el dueño lo cambia en Obras › Cambiar los textos */
/* arrancó con el WhatsApp de Vincular Business: se cambia una vez por el del negocio; si el dueño ya puso otro, no se toca */
if(!MOTO){const o=showPanel;showPanel=function(){try{if(user&&user.role==='admin'&&S.tenant&&S.tenant.wa==='5493874484132'){S.tenant.wa='5493875528110';audit('DATOS_NEGOCIO','WhatsApp del negocio corregido');save();}}catch(e){console.warn('wa',e&&e.message);}return o.apply(this,arguments);};}
if(!MOTO)window.OBRA_BASE={sub:'Venta e instalación de productos impermeables para obras',resp:'Luis Herrera',mail:'membranassalta@gmail.com',
 alc:'El presente presupuesto contempla la venta e instalación de productos impermeabilizantes según las tareas y los materiales detallados. Incluye mano de obra especializada, herramientas y supervisión técnica, salvo que se indique lo contrario.',
 gar:'Garantía de 12 meses sobre la correcta ejecución de los trabajos realizados, aplicable sólo a los sectores intervenidos. No incluye filtraciones originadas en zonas no tratadas.',
 herr:'Soplete\nGarrafa\nManguera y regulador\nMatafuego\nEscalera\nArnés y soga de seguridad\nGuantes y calzado de seguridad\nEspátula\nCuchilla\nRodillo y pincel\nBalde\nEscoba y cepillo\nCinta métrica\nBolsas de residuos',
 tar:'Limpieza y preparación de la superficie|m²\nImprimación sobre parapetos|m²\nImprimación de la superficie|m²\nColocación de membrana 100 % adherida|m²\nPintura aluminizada en costuras|m²\nAplicación de membrana líquida|m²\nSellado de grietas y babetas|ml\nRetiro de membrana existente|m²'};
window.VB_DISTRI_DEMO={Z:X.Z,LL:X.LL,N:X.N,G:X.G,loc:X.loc,prov:X.prov,origen:X.origen};
window.VBF_BEN=X.ben;
/* ---------- catálogo ---------- */
function catalogo(){const r10=x=>Math.round(x/10)*10;return X.p.map((a,i)=>{const [id,name,sub,cid,price,stock]=a;const pres=MOTO?a[9]:a[6];
 const p={id,name,sub,grupo:'',rubro:cid,price:price*100,cost:r10(price*0.7)*100,stock,unit:'u',barcode:kiniEan(800+i),plu:'',menu:true,active:true,desc:'',featured:i%5===0,demo:true,example:true,
  pres:(pres||[]).map(([lv,qty,u])=>({lv,qty,unit:u*100,barcode:''}))};
 if(MOTO){const L=[];String(a[8]).split(',').forEach(k=>(FAM_M[k]||[]).forEach(m=>{if(!L.some(x=>x[0]===m[0]&&x[1]===m[1]))L.push(m);}));
  p.cod=a[6];p.alt=a[7];p.motos=L;p.compat=L.map(m=>m[0]+' '+m[1]).join(' · ');
  p.desc='Cód. '+p.cod+' · Alt. '+p.alt+' · Para: '+p.compat;}
 return p;});}
/* clientes del mostrador de la casa (reemplaza la cartera de la demo Distribuidora) */
const _kc=kiniCustomers;kiniCustomers=function(){const t0=now()-30*86400000;return X.casa.map(([n,cuit,loc,prov,lim,term,notes],i)=>({id:'kc'+(i+1),num:i+1,name:n,last:'',birth:'',wa:'+549'+(MOTO?'381':'387')+'49'+String(10000+i*137).slice(-5),dni:'',cards:[],cardSecrets:{},origin:'ejemplo',
 consent:{club:false,comm:true,analytics:false,version:'v1-2026-demo',ts:t0},ts:t0,status:'activo',limit:lim*100,secret:'dis-ej-kc'+i+'-0000000000',notes,channel:'mayorista',taxid:cuit,term,zone:'Mostrador',seller:'',
 addr:'Dirección de ejemplo, '+loc,prov,loc,example:true}));};
function base(d){const DD=window.RAVE_DEMO||{};
 d.tenant=Object.assign({},d.tenant,{name:X.nombre,slogan:X.slogan,wa:'5493874484132'},X.tenant);
 d.menu=Object.assign({},d.menu,{title:X.nombre.toUpperCase(),sub:{es:X.slogan,en:X.slogan},pitch:{es:X.pitch,en:X.pitch},promo:{on:true,es:X.promo,en:X.promo},footer:{es:X.nombre+' · sistema de Vincular Business',en:X.nombre}},MOTO?{}:{mapQuery:'Membranas Salta, Urquiza 1111, Salta',mapUrl:'https://www.google.com/maps/search/?api=1&query=Membranas+Salta+Urquiza+1111+Salta'});
 d.cfg.wholesale=Object.assign({},d.cfg.wholesale||{},{on:true,example:false,allowClub:false,seeded:1,levels:X.levels});
 d.cfg.provDef=X.prov;d.cfg.demoRubro=MOTO?'Repuestos de motos':'Impermeabilización y construcción';d.cfg.disCli=DD.catalogo;
 const keep=d.rubros.filter(r=>r.kind!=='rubro');
 d.rubros=X.cats.map(c=>Object.assign({owner:'',reparte:false,kind:'rubro',mHint:'',active:true},c)).concat(keep);
 d.products=catalogo();
 d.agreements=[{id:'ag-dis-ej',cust:'kc3',pid:X.p[0][0],price:0,pct:5,from:'',to:'',active:true,by:'ejemplo',ts:now(),example:true}];
 d.coupons=[];d.plans=[];d.members=[];d.loyalty=Object.assign({},d.loyalty,{reward:'',ledger:[],usedOtp:{}});
 d.puestos=[{id:'pu_soc',name:'Dueño',parent:'',holders:''},{id:'pu_adm',name:'Administración',parent:'pu_soc',holders:''},{id:'pu_ven',name:'Preventa y ventas',parent:'pu_soc',holders:''},{id:'pu_dep',name:'Depósito y reparto',parent:'pu_soc',holders:''}];
 d.employees=[['Administración','pu_adm','Administración'],['Preventista','pu_ven','Ventas'],['Encargado de depósito','pu_dep','Depósito'],['Repartidor','pu_dep','Reparto']].map(([n,p,dep],i)=>({id:'e'+(i+1),name:n+' (ejemplo)',puestoId:p,rate:250000,pin:String(7100+i*13),active:true,dept:dep,cargo:n}));
 d.tasks=[{id:'t1',title:'Armar los pedidos de la preventa de ayer',puestoId:'pu_dep',freq:'daily',active:true},{id:'t2',title:'Controlar remitos firmados y rendición del reparto',puestoId:'pu_adm',freq:'daily',active:true},
  {id:'t3',title:'Revisar stock bajo y pedir a proveedores',puestoId:'pu_adm',freq:'weekly',dow:1,active:true},{id:'t4',title:'Cobranza de cuentas corrientes vencidas',puestoId:'pu_ven',freq:'weekly',dow:3,active:true}];
 d.roles=d.roles||{};
 d.roles.supervisor=Array.from(new Set((d.roles.supervisor||[]).concat(['orders','presale','depots','stockpile','price_lists','reparto','reparto_rend','customers','purchases'])));
 d.roles.preventista=['presale','orders','sell','customers'];d.roles.deposito=['orders','depots','count','stockpile','tasks','purchases'];d.roles.repartidor=['reparto_drive'];
 d.users=[{id:'u1',name:'Dueño',role:'admin',pin:'1234',active:true},{id:'u2',name:'Administración',role:'supervisor',pin:'1111',active:true,empId:'e1'},
  {id:'u-prev',name:'Preventista',role:'preventista',pin:'5555',active:true,empId:'e2'},{id:'u-dep',name:'Depósito',role:'deposito',pin:'4444',active:true,empId:'e3'},{id:'u5',name:'Reparto',role:'repartidor',pin:'3333',active:true,empId:'e4'}];
 /* Membranas Salta: Supervisor aparte de Administración (pedido del 30/12). Los dos usan el puesto «supervisor» del sistema: mismos permisos, también con la nube */
 if(!MOTO){d.puestos.splice(1,0,{id:'pu_sup',name:'Supervisión',parent:'pu_soc',holders:''});d.employees.push({id:'e5',name:'Supervisor (ejemplo)',puestoId:'pu_sup',rate:250000,pin:'7152',active:true,dept:'Supervisión',cargo:'Supervisor'});d.users.splice(1,0,{id:'u-sup',name:'Supervisor',role:'supervisor',pin:'2222',active:true,empId:'e5'});}
 return d;}
{const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{base(d);}catch(e){console.warn('disBase',e&&e.message);}return r;};}
/* proveedores con compras a cuenta corriente y después la cartera, pedidos, preventa y reparto de ejemplo (demoDistriSeed del núcleo) */
kiniSeedAsync=async function(){if(!S||!S.cfg||S.cfg.kiniSeeded)return;S.cfg.kiniSeeded=1;S.users=(S.users||[]).filter(u=>!['u-emp','u-cont'].includes(u.id)); /* sólo Dueño, Administración, Preventista, Depósito y Reparto */const prev=user;user=user||S.users[0];
 try{const ids=[];for(const [rs,cuit,tel,dir] of X.sups){if(typeof arcaCuitOk==='function'&&!arcaCuitOk(cuit))continue;const r=await LOCAL.supSave({razon_social:rs,cuit,condicion_iva:'Responsable Inscripto',telefono:tel,direccion:dir});if(r&&r.id)ids.push(r.id);}
  if(ids[0])await LOCAL.recibir({idempotency_key:'dis-ej-rem-1',proveedor_id:ids[0],tipo_comprobante:'Factura',nro_comprobante:'0001-00004512',condicion_pago:'credito',observaciones:'Compra de ejemplo a cuenta corriente',
   items:X.recibos.filter(([id])=>prod(id)).map(([id,q])=>({producto_id:id,cantidad:q,precio_costo:Math.round(prod(id).cost/100)}))});
 }catch(e){console.warn('disSeed',e&&e.message);}
 user=prev;audit('DEMO_EJEMPLOS',X.nombre+': proveedores y compra de ejemplo');save();try{demoDistriSeed();}catch(e){console.warn('distri',e&&e.message);}};
try{if(typeof ROLES_LBL==='object'){ROLES_LBL.deposito='Depósito';ROLES_LBL.preventista='Preventista';ROLES_LBL.supervisor=MOTO?'Administración':'Supervisor';ROLES_LBL.repartidor='Reparto';ROLES_LBL.admin='Dueño';}}catch(e){}
/* ---------- ingreso con un toque (sin nube): Dueño, Administración, Preventista, Depósito y Reparto ---------- */
const DESC={admin:'Dueño: administra y configura todo',supervisor:'Caja, cuentas corrientes, compras y precios',preventista:'Cartera, pedidos y cobranza en la calle',deposito:'Armado de pedidos, remitos y stock',repartidor:'Su hoja de ruta y las entregas'};
if(typeof showLogin==='function'){const sl=showLogin;showLogin=function(){const r=sl.apply(this,arguments);try{const L=document.getElementById('login');const qs=L&&L.querySelector('.lg-qs');if(!qs||qs.dataset.dis)return r;qs.dataset.dis='1';
  const t=L.querySelector('.lg-quick>b');if(t)t.textContent='Elegí tu usuario';const n=L.querySelector('.lg-qn');if(n)n.textContent='Entrás con un toque mientras no esté conectada la nube; después cada uno entra con su usuario y clave.';
  qs.innerHTML='';(S.users||[]).filter(u=>u.active!==false&&DESC[u.role]).forEach((u,i)=>{const b=document.createElement('button');b.type='button';if(!i)b.className='pri';b.dataset.lgu=u.id;b.dataset.pin=u.pin||'';
   b.innerHTML='<span>'+VBR.esc(u.name)+'</span><small>'+VBR.esc(u.id==='u-sup'?'Controla las dos sucursales: cajas, stock y autorizaciones':DESC[u.role])+'</small>';
   b.addEventListener('click',()=>{const lu=L.querySelector('#lu'),lp=L.querySelector('#lp');if(lu)lu.value=u.id;if(lp)lp.value=u.pin||'';qs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));A.login();});qs.appendChild(b);});
 }catch(e){console.warn('disLogin',e&&e.message);}return r;};}
/* ---------- Empezar con mis datos: borra TODOS los ejemplos y deja la configuración, los usuarios y las categorías ---------- */
/* 31/12/2026 · cada producto con su dibujo en Vender (antes salía un carrito en todos) */
{const E=MOTO?[[/pastilla|zapata|disco de freno|palanca/,'🛑'],[/transmisi|cadena|embrague/,'⚙️'],[/aceite|lubricante|l[ií]quido/,'🛢️'],[/filtro/,'🌀'],[/bater/,'🔋'],[/l[aá]mpara/,'💡'],[/buj|cdi|regulador/,'⚡'],[/cubierta|c[aá]mara/,'🛞'],[/espejo/,'🪞'],[/./,'🔧']]
 :[[/ladrillo|bloque/,'🧱'],[/cemento|cal |pegamento|yeso|revestimiento|arena/,'🏗️'],[/hierro|malla|chapa|babeta|alambre/,'⛓️'],[/candado|cerradura/,'🔒'],[/carretilla|pala\b/,'⛏️'],[/soplete|garrafa/,'🔥'],[/pincel|rodillo|l[aá]tex|pintura|enduido/,'🎨'],[/sellador|silicona|masilla|espuma/,'🧴'],[/membrana l|hidr[oó]fugo|impermeabiliz|imprimaci|fijador/,'🪣'],[/membrana/,'🏠'],[/cinta/,'🩹'],[/tornillo|tarugo|clavo|bul[oó]n|bisagra/,'🔩'],[/escoba|trapo|lavandina|detergente|bolsas?/,'🧹'],[/guante|casco|anteojo/,'🧤'],[/ca[nñ]o|canilla|embudo|flotante/,'🚰'],[/l[aá]mpara|cable|zapatilla/,'💡'],[/./,'🛠️']];window.vbSinVBX=1;window.vbEmo=p=>{const n=String(p&&p.name||'').toLowerCase()+' ',x=E.find(e=>e[0].test(n));return x?x[1]:'';};}
A.disEmpezar=()=>confirmBox('Empezar con mis datos','Se borran los productos, clientes, proveedores, ventas, pedidos, remitos, repartos, cajas y movimientos de ejemplo de este navegador. Quedan la configuración, los usuarios, las categorías y las listas de precios. No se puede deshacer (para volver a los ejemplos: «Reiniciar» en el ingreso).',
 ()=>{['products','customers','sales','sessions','movs','closures','suppliers','pOrders','receipts','supLedger','transfers','transferEvents','payDetails','coupons','plans','agreements','creditOv','creditUse','punches','members',
   'sordr','remitos','acopios','avisos','cambios','counts','dstk','evid','tdep','visits','envios','rutas'].forEach(k=>{if(Array.isArray(S[k]))S[k]=[];});
  S.ctasks=[];['sorteos','recetas'].forEach(k=>{S.cfg[k]=[];});if(S.cfg.usd)S.cfg.usd=null;S.cfg.listas=(S.cfg.listas||[]).filter(l=>!/\(ejemplo\)$/.test(l.name));S.cfg.ejIds=null;
  S.seq={};S.employees=[];S.users.forEach(u=>{delete u.empId;});try{const rc=typeof repCfg==='function'&&repCfg();if(rc){rc.reps=[];}}catch(e){}
  S.tenant.legal='';S.cfg.emptyStart=1;S.cfg.disVacio=now();if(S.loyalty)S.loyalty.ledger=[];
  audit('DATOS_PROPIOS','se borraron los datos de ejemplo para empezar con los datos del negocio');save();try{pos.lines=[];}catch(e){}try{if(typeof pubReload==='function')pubReload();}catch(e){}rerender();
  toast('Listo: el sistema quedó sin ejemplos. Cargá tus productos (o importalos desde Excel) y abrí una caja.');},'Borrar ejemplos');
{let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config){hecho=true;const rc=SCREENS.config.render;SCREENS.config.render=function(){const h=rc.apply(this,arguments);if(typeof h!=='string')return h;
  const ej=(S.products||[]).some(p=>p.example)||(S.customers||[]).some(c=>c.example);
  const k=h.indexOf('</h1>'),j=k>=0?Math.max(0,h.indexOf('<div class="card',k)):0;return (j?h.slice(0,j):'')+`<div class="card" id="dis-card"><h3>${ej?'Comercio: datos de ejemplo y datos propios':'Comercio: tus datos'}</h3><p class="sm mut">${ej?'El sistema trae un <b>catálogo, clientes, proveedores y movimientos de EJEMPLO</b> para probarlo. Cuando quieras cargar los tuyos, borrá los ejemplos:':'El sistema trabaja con tus datos.'} Provincia por defecto para las altas de clientes: <b>${VBR.esc(S.cfg.provDef||'')}</b>.</p>${ej?'<button class="btn gold" data-act="disEmpezar">Empezar con mis datos</button>':''}</div>`+(j?h.slice(j):h);};}return r;};}
})();
/* en el sistema del cliente la etiqueta de arriba no dice «demo»: avisa que hay datos de ejemplo y desaparece al empezar con los datos propios */
(function(){if(typeof isDisBuild!=='function'||!isDisBuild())return;
const st=document.createElement('style');st.textContent='#top .demo-b{font-size:0!important}#top .demo-b::after{content:"DATOS DE EJEMPLO";font-size:11px}html.dis-vacio #top .demo-b{display:none!important}'
 /* paleta del cliente: «Vender» del Resumen y el círculo del usuario van con su color, no en dorado */
 +'html:not([data-theme=dark]) .th-seg button[aria-pressed=true],html:not([data-theme=dark]) .th-seg button[aria-pressed=true] span{color:#fff!important}'
 +'html:not([data-theme=dark]) #qa-grid button.pri{background:color-mix(in srgb,var(--gold) 84%,#000)!important;border-color:transparent!important;color:#fff!important}html:not([data-theme=dark]) #qa-grid button.pri small,html:not([data-theme=dark]) #qa-grid button.pri b{color:#fff!important}#side .bp-av{background:var(--gold)!important;color:#fff!important}';(document.head||document.documentElement).appendChild(st);
setInterval(()=>{try{document.documentElement.classList.toggle('dis-vacio',!!(S&&S.cfg&&S.cfg.disVacio));}catch(e){}},800);})();
