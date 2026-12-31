/* ===== V27.64 · Demos VB: al entrar se elige el rubro y la demo trabaja con sus productos =====
   Mostrador: almacén, kiosco, verdulería, ferretería, librería, autoservicio.
   Carnicería: carnicería, pollería, pescadería, granja, fiambrería.
   Mayorista: bebidas, almacén, golosinas, limpieza, fiambrería, textil, repuestos, parafernalia.   Distribuidora: bebidas, alimentos, limpieza, golosinas, representante de marcas, fiambrería, parafernalia.
   · La primera vez (y después de «Reiniciar demo») aparece «¿Qué tipo de negocio tenés?». Al elegir, la demo se arma de nuevo
     con las categorías, productos, precios y nombre del rubro; las funciones, la caja, los clientes y los ejemplos son los mismos.
   · «Cambiar rubro» en el ingreso y en Configuración → Negocio. Todo rotulado «ejemplo». Precios de ejemplo en pesos. */
(function(){
const D=(typeof window!=='undefined'&&window.RAVE_DEMO)||null;if(!D||typeof kiniBase!=='function')return;
/* V27.78 · un catálogo que no es de comercio (p. ej. gimnasio) viene de una capa de rubro con su propia elección de rubro y su propia web */
if(D.catalogo&&!['almacen','carniceria'].includes(D.catalogo))return;
const FAM=D.catalogo==='almacen'?'mostrador':D.catalogo==='carniceria'?'carniceria':D.canal==='may'?'distribuidora':'mayorista';
const LS='vbr.rubro';
/* ---------- catálogos ----------
   minorista: [id, nombre, presentación, categoría, precio $, stock, unidad (u|kg), PLU]
   mayorista: [id, nombre, presentación, categoría, precio por unidad $, stock, [[nivel d|f|p, unidades, $ por unidad]]] */
const cat=(id,name,color,mTitle,layout,alcohol)=>({id,name,color,mNom:name,mTitle:mTitle||name,layout:layout||'grid',alcohol:!!alcohol});
const R={
 repuestosm:{t:'Repuestos',ic:'🔩',d:'Repuestos de auto y moto, filtros, lubricantes y accesorios.',nombre:'Repuestos Demo',slogan:'Repuestos y accesorios · demo de Vincular Business',
  cats:[cat('s-fil','Filtros','#5a6e8c','Filtros','rows'),cat('s-lub','Lubricantes','#c9963e','Lubricantes','rows'),cat('s-ele','Eléctrico','#c0392b','Eléctrico','rows'),cat('s-fre','Frenos y suspensión','#2f6f8f','Frenos y suspensión','rows'),cat('s-acc','Accesorios','#3f8f3a','Accesorios','rows')],
  p:[['s-foil','Filtro de aceite','universal','s-fil',6900,30,'u'],['s-fair','Filtro de aire','según modelo','s-fil',8900,24,'u'],['s-fcom','Filtro de combustible','según modelo','s-fil',7900,20,'u'],
   ['s-ac10','Aceite 10W40','4 lt','s-lub',39900,16,'u'],['s-ac5','Aceite 5W30 sintético','4 lt','s-lub',58900,10,'u'],['s-ref','Refrigerante','5 lt','s-lub',15900,12,'u'],['s-liq','Líquido de frenos','500 ml','s-lub',7500,20,'u'],
   ['s-bat','Batería 12V 65 Ah','unidad','s-ele',139000,5,'u'],['s-buj','Bujías','juego x4','s-ele',23900,18,'u'],['s-lamp','Lámpara H4','par','s-ele',8900,30,'u'],
   ['s-pas','Pastillas de freno','juego delantero','s-fre',29900,14,'u'],['s-dis','Disco de freno','unidad','s-fre',45900,8,'u'],['s-amo','Amortiguador','unidad','s-fre',62900,6,'u'],
   ['s-esc','Escobillas limpiaparabrisas','par','s-acc',10900,20,'u'],['s-cub','Cubreasientos','juego','s-acc',34900,8,'u'],['s-cad','Cadena de moto','kit','s-acc',39900,6,'u']]},
 parafernaliam:{t:'Parafernalia y tabaquería',ic:'🚬',d:'Cigarrillos, tabaco de armar, papelillos, encendedores y accesorios (venta a mayores de 18).',nombre:'Tabaquería Demo',slogan:'Tabaquería y parafernalia · demo de Vincular Business',
  cats:[cat('u-cig','Cigarrillos','#7b2d3b','Cigarrillos','rows',1),cat('u-tab','Tabaco de armar','#c9963e','Tabaco de armar','rows',1),cat('u-pap','Papelillos y filtros','#5b7d3a','Papelillos y filtros','rows'),cat('u-enc','Encendedores','#c0392b','Encendedores','rows'),cat('u-acc','Accesorios','#5a6e8c','Accesorios','rows')],
  p:[['u-c1','Cigarrillos box 20','atado','u-cig',3600,60,'u'],['u-c2','Cigarrillos suaves 20','atado','u-cig',3500,50,'u'],['u-c3','Cigarrillos mentolados','atado','u-cig',3800,30,'u'],
   ['u-t1','Tabaco de armar','bolsa 30 g','u-tab',5500,24,'u'],['u-t2','Tabaco de armar saborizado','bolsa 30 g','u-tab',6000,18,'u'],
   ['u-pa1','Papelillos 1 1/4','libro x50','u-pap',1100,80,'u'],['u-pa2','Papelillos king size','libro x32','u-pap',1300,60,'u'],['u-fil','Filtros de cartón','pack x100','u-pap',900,40,'u'],['u-fil2','Filtros slim','bolsa x120','u-pap',1600,30,'u'],
   ['u-e1','Encendedor descartable','unidad','u-enc',900,90,'u'],['u-e2','Encendedor recargable','unidad','u-enc',3500,20,'u'],['u-e3','Fósforos','paquete x10','u-enc',1100,40,'u'],
   ['u-pic','Picador de metal','unidad','u-acc',8500,12,'u'],['u-cen','Cenicero','unidad','u-acc',4900,12,'u'],['u-est','Estuche para tabaco','unidad','u-acc',6900,10,'u']]},
 kiosco:{t:'Kiosco',ic:'🍬',d:'Golosinas, bebidas frías, snacks, cargas y varios.',nombre:'Kiosco Demo',slogan:'Kiosco y maxikiosco · demo de Vincular Business',
  cats:[cat('r-gol','Golosinas','#b4562f'),cat('r-beb','Bebidas','#2f6f8f'),cat('r-snk','Galletitas y snacks','#c9963e'),cat('r-hel','Helados','#3a8fb7'),cat('r-var','Varios','#5a6e8c','Pilas, cargadores y varios','rows')],
  p:[['r-alf','Alfajor triple','unidad','r-gol',1100,96,'u'],['r-alf2','Alfajor simple','unidad','r-gol',700,120,'u'],['r-choc','Chocolate con leche','100 g','r-gol',3200,24,'u'],['r-chic','Chicles de menta','paquete','r-gol',700,60,'u'],
   ['r-cara','Caramelos masticables','bolsita','r-gol',500,80,'u'],['r-turr','Turrón de maní','unidad','r-gol',600,70,'u'],['r-chupe','Chupetín','unidad','r-gol',300,150,'u'],['r-pasti','Pastillas de menta','rollo','r-gol',900,48,'u'],
   ['r-gcola','Gaseosa cola','500 ml','r-beb',1800,48,'u'],['r-glima','Gaseosa lima-limón','500 ml','r-beb',1700,36,'u'],['r-agua','Agua mineral','500 ml','r-beb',1000,60,'u'],['r-ener','Bebida energizante','lata 473 ml','r-beb',2600,24,'u'],
   ['r-isot','Bebida isotónica','500 ml','r-beb',1900,24,'u'],['r-jugo','Jugo de naranja','caja 200 ml','r-beb',800,40,'u'],
   ['r-papas','Papas fritas','80 g','r-snk',1500,30,'u'],['r-mani','Maní salado','100 g','r-snk',1200,30,'u'],['r-galle','Galletitas rellenas','118 g','r-snk',1100,40,'u'],['r-cere','Barrita de cereal','unidad','r-snk',800,40,'u'],['r-chizi','Chizitos','70 g','r-snk',1100,24,'u'],
   ['r-pal','Palito helado de agua','unidad','r-hel',700,40,'u'],['r-bomb','Bombón helado','unidad','r-hel',1500,24,'u'],['r-cono','Cono de helado','unidad','r-hel',1800,20,'u'],
   ['r-pila','Pilas AA','pack x2','r-var',2500,18,'u'],['r-encen','Encendedor','unidad','r-var',900,30,'u'],['r-pañu','Pañuelitos descartables','paquete','r-var',600,40,'u'],['r-cargad','Cable cargador USB-C','unidad','r-var',4500,6,'u'],['r-pres','Preservativos','caja x3','r-var',2900,12,'u']],
  pitch:'Pedí por WhatsApp y **retiralo al paso** (ejemplo).',promo:'**2x1 en alfajores simples** los martes (ejemplo).',reward:'Una gaseosa de regalo cada 10 compras (ejemplo)'},
 verduleria:{t:'Verdulería',ic:'🥬',d:'Frutas y verduras por kilo con balanza, y almacén.',nombre:'Verdulería Demo',slogan:'Verdulería y frutería · demo de Vincular Business',
  cats:[cat('r-fru','Frutas','#c0392b','Frutas','rows'),cat('r-ver','Verduras','#3f8f3a','Verduras','rows'),cat('r-hoj','De hoja y aromáticas','#5b9b3a','De hoja y aromáticas','rows'),cat('r-alv','Huevos y almacén','#c9963e','Huevos y almacén','rows')],
  p:[['r-man','Manzana roja','por kilo','r-fru',2900,60,'kg','101'],['r-ban','Banana','por kilo','r-fru',2400,80,'kg','102'],['r-nar','Naranja de jugo','por kilo','r-fru',1600,90,'kg','103'],['r-mand','Mandarina','por kilo','r-fru',1900,40,'kg','104'],
   ['r-pera','Pera','por kilo','r-fru',2800,30,'kg','105'],['r-lim','Limón','por kilo','r-fru',2200,25,'kg','106'],['r-frut','Frutilla','bandeja 500 g','r-fru',3500,12,'u'],['r-pal2','Palta','unidad','r-fru',1500,30,'u'],
   ['r-papa','Papa','por kilo','r-ver',900,150,'kg','201'],['r-ceb','Cebolla','por kilo','r-ver',1100,90,'kg','202'],['r-tom','Tomate redondo','por kilo','r-ver',2600,45,'kg','203'],['r-zan','Zanahoria','por kilo','r-ver',1200,40,'kg','204'],
   ['r-zap','Zapallo anco','por kilo','r-ver',1000,35,'kg','205'],['r-mor','Morrón rojo','por kilo','r-ver',5200,12,'kg','206'],['r-bat','Batata','por kilo','r-ver',1300,40,'kg','207'],['r-ajo','Ajo','cabeza','r-ver',500,60,'u'],
   ['r-lec','Lechuga','planta','r-hoj',1300,24,'u'],['r-acel','Acelga','atado','r-hoj',1200,20,'u'],['r-espi','Espinaca','atado','r-hoj',1500,15,'u'],['r-perej','Perejil','atado','r-hoj',600,25,'u'],['r-albah','Albahaca','atado','r-hoj',800,10,'u'],
   ['r-huev','Huevos colorados','docena','r-alv',4200,30,'u'],['r-maple','Huevos','maple x30','r-alv',9500,10,'u'],['r-acei','Aceite de girasol','900 ml','r-alv',2900,12,'u'],['r-sal2','Sal fina','500 g','r-alv',900,15,'u']],
  combo:['r-combo-sopa','Combo verdura para sopa','zapallo + zanahoria + papa + cebolla',[['r-zap',1],['r-zan',.5],['r-papa',1],['r-ceb',.5]],690000],
  pitch:'Pedí la verdura por WhatsApp: **la elegimos fresca** y te la llevamos (ejemplo).',promo:'**Miércoles verde**: 15 % en verduras de hoja (ejemplo).',reward:'Un kilo de banana de regalo cada 10 compras (ejemplo)'},
 panaderia:{t:'Panadería',ic:'🥖',d:'Pan y facturas por kilo con balanza, confitería y almacén.',nombre:'Panadería Demo',slogan:'Panadería y confitería · demo de Vincular Business',
  cats:[cat('r-pan','Pan del día','#b9772e','Pan del día','rows'),cat('r-fac','Facturas y medialunas','#d4883a','Facturas y medialunas','rows'),cat('r-sal','Salados y tortas','#a8553a','Salados y tortas','rows'),cat('r-alm','Almacén y bebidas','#c9963e','Almacén y bebidas','rows')],
  p:[['p-fra','Pan francés','por kilo','r-pan',2800,40,'kg','301'],['p-mig','Pan de miga','por kilo','r-pan',3600,15,'kg','302'],['p-sal','Pan de salvado','por kilo','r-pan',3400,12,'kg','303'],['p-fel','Felipe','por kilo','r-pan',3000,20,'kg','304'],['p-bag','Baguette','unidad','r-pan',1200,25,'u'],
   ['p-fac','Facturas surtidas','por kilo','r-fac',5200,30,'kg','401'],['p-med','Medialunas de manteca','por kilo','r-fac',5600,25,'kg','402'],['p-bud','Budines','unidad','r-fac',2400,14,'u'],['p-bol','Bolitas de fraile','por kilo','r-fac',4800,10,'kg','403'],['p-pas','Pastafrola','porción','r-fac',1800,16,'u'],
   ['p-emp','Empanadas de carne','docena','r-sal',11500,12,'u'],['p-pre','Prepizzas','unidad','r-sal',1800,20,'u'],['p-sdw','Sándwiches de miga','por kilo','r-sal',9800,8,'kg','404'],['p-tor','Torta de cumpleaños','por kilo','r-sal',9500,6,'kg','405'],['p-gal','Galletitas surtidas','por kilo','r-sal',4200,14,'kg','406'],
   ['p-har','Harina 000','1 kg','r-alm',1100,40,'u'],['p-lev','Levadura fresca','50 g','r-alm',900,30,'u'],['p-cafe','Café con leche','vaso','r-alm',1500,50,'u'],['p-jug','Jugo de naranja','500 ml','r-alm',2200,18,'u'],['p-huev','Huevos','docena','r-alm',4200,20,'u']],
  pitch:'Encargá tu pan y las facturas por WhatsApp: **salen calentitas** y las retirás sin hacer fila (ejemplo).',promo:'**Combo merienda**: 1/2 kg de facturas + 1 kg de pan con 10 % (ejemplo).',reward:'Una docena de medialunas cada 10 compras (ejemplo)'},
 ferreteria:{t:'Ferretería',ic:'🔧',d:'Herramientas, tornillería, electricidad, plomería y pintura.',nombre:'Ferretería Demo',slogan:'Ferretería y corralón · demo de Vincular Business',
  cats:[cat('r-her','Herramientas','#b4562f','Herramientas','rows'),cat('r-tor','Tornillería y fijaciones','#5a6e8c','Tornillería','rows'),cat('r-ele','Electricidad','#c9963e','Electricidad','rows'),cat('r-plo','Plomería','#2f6f8f','Plomería','rows'),cat('r-pin','Pinturería','#8a5aa8','Pinturería','rows')],
  p:[['r-mart','Martillo carpintero','27 mm','r-her',12900,8,'u'],['r-dest','Juego de destornilladores','x6','r-her',15900,6,'u'],['r-pinza','Pinza universal','8"','r-her',11500,7,'u'],['r-cint','Cinta métrica','5 m','r-her',6900,12,'u'],
   ['r-tala','Taladro percutor','650 W','r-her',89000,3,'u'],['r-mecha','Juego de mechas para metal','x13','r-her',14500,5,'u'],['r-llave','Llave ajustable','10"','r-her',13900,6,'u'],
   ['r-clavo','Clavos punta París','por kilo','r-tor',5800,25,'kg','301'],['r-torn','Tornillos para madera','caja x100','r-tor',4900,20,'u'],['r-taru','Tarugos de 8 mm','bolsa x50','r-tor',2600,30,'u'],['r-bul','Bulones 1/4 con tuerca','x10','r-tor',3100,25,'u'],['r-alam','Alambre galvanizado','por kilo','r-tor',6900,18,'kg','302'],
   ['r-cable','Cable unipolar 2,5 mm','por metro','r-ele',1400,300,'u'],['r-tomac','Tomacorriente doble','unidad','r-ele',4200,20,'u'],['r-led','Lámpara LED','12 W','r-ele',2900,40,'u'],['r-cinta','Cinta aisladora','20 m','r-ele',1500,40,'u'],['r-zapat','Zapatilla eléctrica','5 tomas','r-ele',12900,8,'u'],
   ['r-cano','Caño PVC 1/2"','barra 4 m','r-plo',7200,15,'u'],['r-codo','Codo PVC 1/2"','unidad','r-plo',600,60,'u'],['r-teflo','Cinta de teflón','unidad','r-plo',800,50,'u'],['r-canilla','Canilla de patio','1/2"','r-plo',9800,6,'u'],
   ['r-latex','Pintura látex interior','4 lt','r-pin',32000,8,'u'],['r-esmal','Esmalte sintético','1 lt','r-pin',18500,10,'u'],['r-rodi','Rodillo antigota','22 cm','r-pin',6500,12,'u'],['r-pincel','Pincel','2"','r-pin',2900,20,'u'],['r-lija','Lija al agua','pliego','r-pin',700,80,'u']],
  pitch:'Consultá stock y precio por WhatsApp y **retirá en el local** (ejemplo).',promo:'**10 % en pinturas** pagando en efectivo (ejemplo).',reward:'Un juego de puntas de regalo cada 10 compras (ejemplo)'},
 libreria:{t:'Librería',ic:'📚',d:'Útiles escolares, oficina, papelería, arte y fotocopias.',nombre:'Librería Demo',slogan:'Librería escolar y comercial · demo de Vincular Business',
  cats:[cat('r-esc','Escolar','#2f6f8f'),cat('r-ofi','Oficina','#5a6e8c','Oficina','rows'),cat('r-pap','Papelería','#c9963e'),cat('r-art','Arte y manualidades','#8a5aa8'),cat('r-imp','Fotocopias e impresiones','#3f8f3a','Fotocopias e impresiones','rows')],
  p:[['r-cuad','Cuaderno tapa dura','48 hojas','r-esc',3900,40,'u'],['r-carp','Carpeta N.º 3','unidad','r-esc',4500,20,'u'],['r-repu','Repuesto hojas rayadas','x96','r-esc',3800,30,'u'],['r-lapiz','Lápiz negro HB','unidad','r-esc',500,120,'u'],
   ['r-birome','Birome azul','unidad','r-esc',700,150,'u'],['r-goma','Goma de borrar','unidad','r-esc',400,80,'u'],['r-regla','Regla 30 cm','unidad','r-esc',900,40,'u'],['r-cartu','Cartuchera','unidad','r-esc',8900,8,'u'],['r-color','Lápices de colores','x12','r-esc',4900,20,'u'],
   ['r-resma','Resma A4','500 hojas','r-ofi',9900,25,'u'],['r-abroch','Abrochadora','unidad','r-ofi',8500,6,'u'],['r-bibli','Bibliorato A4','unidad','r-ofi',5600,12,'u'],['r-resal','Resaltadores','x4','r-ofi',3600,18,'u'],['r-post','Notas adhesivas','taco','r-ofi',1800,30,'u'],
   ['r-afiche','Afiche','unidad','r-pap',800,60,'u'],['r-glase','Papel glasé','sobre','r-pap',600,50,'u'],['r-sobre','Sobres manila','x10','r-pap',2200,15,'u'],['r-cartul','Cartulina','unidad','r-pap',700,60,'u'],
   ['r-temp','Témperas','x6','r-art',5200,12,'u'],['r-pince','Pinceles','x3','r-art',2600,15,'u'],['r-plast','Plastilina','x10','r-art',2400,15,'u'],['r-voli','Plasticola','90 g','r-art',1300,30,'u'],
   ['r-foto','Fotocopia blanco y negro','simple faz','r-imp',100,9999,'u'],['r-impc','Impresión color','A4','r-imp',600,9999,'u'],['r-anill','Anillado','hasta 100 hojas','r-imp',2500,9999,'u']],
  combo:['r-combo-escolar','Kit escolar primaria','cuaderno + 2 lápices + birome + goma + regla',[['r-cuad',1],['r-lapiz',2],['r-birome',1],['r-goma',1],['r-regla',1]],690000],
  pitch:'Mandá la **lista de útiles** por WhatsApp y te la armamos (ejemplo).',promo:'**Vuelta al cole**: 10 % en kits escolares (ejemplo).',reward:'Un cuaderno de regalo cada 10 compras (ejemplo)'},
 /* carnicería */
 polleria:{t:'Pollería',ic:'🍗',d:'Pollo entero y trozado por kilo, elaborados y huevos.',nombre:'Pollería Demo',slogan:'Pollería y granja · demo de Vincular Business',
  cats:[cat('p-pol','Pollo','#d39b28','Pollo','rows'),cat('p-tro','Trozados','#c47f1a','Trozados','rows'),cat('p-ela','Elaborados','#4f7a5a'),cat('p-hue','Huevos','#c9963e'),cat('p-alm','Almacén y congelados','#5a6e8c','Almacén y congelados','rows')],
  p:[['p-entero','Pollo entero','por kilo','p-pol',4900,60,'kg','00301','🐔'],['p-campo','Pollo de campo','por kilo','p-pol',6900,15,'kg','00307','🐔'],['p-pechuga','Pechuga','por kilo','p-tro',8900,25,'kg','00302','🍗'],
   ['p-pata','Pata y muslo','por kilo','p-tro',5600,34,'kg','00303','🍗'],['p-supre','Suprema','por kilo','p-tro',10900,16,'kg','00304','🍗'],['p-alas','Alitas','por kilo','p-tro',3900,22,'kg','00305','🍗'],
   ['p-menu','Menudos','por kilo','p-tro',2800,6,'kg','00306','🍗'],['p-carc','Carcasa para caldo','por kilo','p-tro',1200,12,'kg','00308','🍗'],
   ['p-mila','Milanesa de pollo','por kilo','p-ela',10900,14,'kg','00602','🍗'],['p-nugg','Patitas de pollo','caja x12','p-ela',4900,20,'u','','🍗'],['p-arro','Arrollado de pollo','por kilo','p-ela',13500,5,'kg','00603','🍗'],['p-hamb','Hamburguesa de pollo','caja x4','p-ela',4200,18,'u','','🍔'],
   ['p-brochet','Brochette de pollo','unidad','p-ela',2600,20,'u','','🍢'],['p-huevo12','Huevos blancos','docena','p-hue',3900,30,'u','','🥚'],['p-maple','Huevos de campo','maple x30','p-hue',8500,24,'u','','🥚'],
   ['p-papas','Papas bastón congeladas','1 kg','p-alm',4900,20,'u','','🍟'],['p-pan','Pan rallado','500 g','p-alm',1600,20,'u','','🍞'],['p-adobo','Adobo para pollo','sobre','p-alm',900,30,'u','','🧂'],['p-limon','Limón','unidad','p-alm',300,40,'u','','🍋']],
  combo:['p-combo','Combo familiar','pollo entero + 1 kg de papas + adobo',[['p-entero',2.2],['p-papas',1],['p-adobo',1]],1690000],
  pitch:'Pedí el pollo trozado como lo quieras: **lo cortamos y pesamos al momento** (ejemplo).',promo:'**Martes de pollo**: 10 % en trozados (ejemplo).',reward:'Una docena de huevos de regalo cada 10 compras (ejemplo)'},
 pescaderia:{t:'Pescadería',ic:'🐟',d:'Pescados frescos por kilo, mariscos y congelados.',nombre:'Pescadería Demo',slogan:'Pescadería y mariscos · demo de Vincular Business',
  cats:[cat('s-pes','Pescados frescos','#1f7fae','Pescados frescos','rows'),cat('s-mar','Mariscos','#d0697d','Mariscos','rows'),cat('s-con','Rebozados y congelados','#4f7a5a'),cat('s-alm','Almacén del mar','#5a6e8c','Salsas, conservas y limón','rows')],
  p:[['s-merl','Filet de merluza','por kilo','s-pes',9900,25,'kg','00401','🐟'],['s-salm','Salmón rosado','por kilo','s-pes',32900,6,'kg','00402','🍣'],['s-truc','Trucha entera','por kilo','s-pes',16800,8,'kg','00403','🐟'],
   ['s-peje','Pejerrey','por kilo','s-pes',11500,7,'kg','00404','🐟'],['s-abad','Abadejo','por kilo','s-pes',14900,8,'kg','00409','🐟'],['s-atun','Atún rojo','por kilo','s-pes',28900,3,'kg','00410','🐟'],['s-surub','Surubí en postas','por kilo','s-pes',17900,5,'kg','00411','🐟'],
   ['s-lang','Langostinos','por kilo','s-mar',26500,5,'kg','00405','🦐'],['s-rabas','Rabas','por kilo','s-mar',18900,6,'kg','00406','🦑'],['s-meji','Mejillones','por kilo','s-mar',8900,8,'kg','00407','🦪'],['s-calam','Calamar entero','por kilo','s-mar',13900,6,'kg','00408','🦑'],
   ['s-medal','Medallones de merluza','caja x4','s-con',4900,20,'u','','🐟'],['s-kani','Bastones de merluza rebozados','500 g','s-con',5600,15,'u','','🐟'],['s-paella','Mix para paella','500 g','s-con',9900,10,'u','','🥘'],
   ['s-atunl','Atún al natural','lata 170 g','s-alm',2900,30,'u','','🥫'],['s-limon','Limón','unidad','s-alm',300,40,'u','','🍋'],['s-salsa','Salsa golf','250 g','s-alm',1900,15,'u','','🥫'],['s-arroz','Arroz para paella','1 kg','s-alm',3900,10,'u','','🍚']],
  combo:['s-combo','Combo paella para 4','mix de mariscos + 500 g de langostinos + arroz',[['s-paella',1],['s-lang',.5],['s-arroz',1]],2690000],
  pitch:'Elegí tu pescado: **lo limpiamos y fileteamos sin cargo** (ejemplo).',promo:'**Viernes de pescado**: 10 % en pescados frescos (ejemplo).',reward:'Medio kilo de rabas de regalo cada 10 compras (ejemplo)'},
 granja:{t:'Granja',ic:'🐓',d:'Pollo, huevos, quesos, miel y productos de campo.',nombre:'Granja Demo',slogan:'Productos de granja · demo de Vincular Business',
  cats:[cat('g-pol','Pollo y aves','#d39b28','Pollo y aves','rows'),cat('g-hue','Huevos','#c9963e'),cat('g-que','Quesos y lácteos','#e0b84a','Quesos y lácteos','rows'),cat('g-cam','Productos de campo','#6b8e23'),cat('g-emb','Embutidos caseros','#6b3e2e','Embutidos caseros','rows')],
  p:[['g-polc','Pollo de campo','por kilo','g-pol',6900,20,'kg','00307','🐔'],['g-pato','Pato','por kilo','g-pol',12900,4,'kg','00309','🦆'],['g-pech','Pechuga','por kilo','g-pol',8900,15,'kg','00302','🍗'],['g-cone','Conejo','por kilo','g-pol',11900,4,'kg','00310','🐇'],
   ['g-hcampo','Huevos de campo','maple x30','g-hue',8500,24,'u','','🥚'],['g-hcod','Huevos de codorniz','x24','g-hue',4200,10,'u','','🥚'],['g-hdoc','Huevos colorados','docena','g-hue',4200,20,'u','','🥚'],
   ['g-qcrem','Queso cremoso','por kilo','g-que',11500,8,'kg','00701','🧀'],['g-qcabra','Queso de cabra','por kilo','g-que',21900,3,'kg','00702','🧀'],['g-ricot','Ricota','500 g','g-que',3600,12,'u','','🧀'],['g-leche','Leche de campo','1 lt','g-que',1700,20,'u','','🥛'],['g-dulce','Dulce de leche casero','500 g','g-que',4900,15,'u','','🍯'],
   ['g-miel','Miel pura','1 kg','g-cam',8900,12,'u','','🍯'],['g-dulcec','Dulce de cayote','500 g','g-cam',4500,8,'u','','🍯'],['g-nuez','Nueces','por kilo','g-cam',14900,6,'kg','00801','🌰'],['g-pasas','Pasas de uva','500 g','g-cam',3900,10,'u','','🍇'],
   ['g-salame','Salame casero','unidad','g-emb',8900,10,'u','','🥓'],['g-chori','Chorizo de campo','por kilo','g-emb',9900,8,'kg','00501','🌭'],['g-bondi','Bondiola curada','por kilo','g-emb',24900,3,'kg','00502','🥓']],
  pitch:'**Directo del campo**: pedí por WhatsApp y retirá o te lo llevamos (ejemplo).',promo:'**Sábado de granja**: 10 % en quesos (ejemplo).',reward:'Un maple de huevos de regalo cada 10 compras (ejemplo)'},
 fiambreria:{t:'Fiambrería',ic:'🧀',d:'Fiambres y quesos por kilo con balanza, picadas y panificados.',nombre:'Fiambrería Demo',slogan:'Fiambrería y quesería · demo de Vincular Business',
  cats:[cat('f-fia','Fiambres','#b4562f','Fiambres','rows'),cat('f-que','Quesos','#e0b84a','Quesos','rows'),cat('f-pic','Picadas armadas','#7b2d3b'),cat('f-alm','Almacén gourmet','#5a6e8c','Almacén gourmet','rows'),cat('f-pan','Panificados','#c9963e')],
  p:[['f-jamon','Jamón cocido','por kilo','f-fia',18000,8,'kg','00901','🥓'],['f-crudo','Jamón crudo','por kilo','f-fia',32900,4,'kg','00902','🥓'],['f-salame','Salame milán','por kilo','f-fia',22000,5,'kg','00903','🥓'],
   ['f-morta','Mortadela','por kilo','f-fia',9900,6,'kg','00904','🥓'],['f-paleta','Paleta cocida','por kilo','f-fia',12900,7,'kg','00905','🥓'],['f-bondi','Bondiola','por kilo','f-fia',29900,3,'kg','00906','🥓'],['f-lomito','Lomito ahumado','por kilo','f-fia',27900,3,'kg','00907','🥓'],
   ['f-tybo','Queso de máquina','por kilo','f-que',13900,8,'kg','00911','🧀'],['f-cremo','Queso cremoso','por kilo','f-que',12500,9,'kg','00912','🧀'],['f-sardo','Queso sardo','por kilo','f-que',19900,4,'kg','00913','🧀'],
   ['f-azul','Queso azul','por kilo','f-que',24900,2,'kg','00914','🧀'],['f-provo','Provoleta','unidad','f-que',3900,15,'u','','🧀'],['f-rall','Queso rallado','150 g','f-que',3400,20,'u','','🧀'],
   ['f-pic2','Picada para 2','tabla','f-pic',14900,6,'u','','🍱'],['f-pic4','Picada para 4','tabla','f-pic',26900,4,'u','','🍱'],
   ['f-aceit','Aceitunas verdes','por kilo','f-alm',9900,5,'kg','00921','🫒'],['f-pick','Pickles','frasco 330 g','f-alm',2900,12,'u','','🥒'],['f-gris','Grisines','paquete','f-alm',1900,20,'u','','🥖'],
   ['f-pan','Pan de campo','unidad','f-pan',3500,15,'u','','🍞'],['f-baguette','Baguette','unidad','f-pan',1900,20,'u','','🥖']],
  pitch:'Pedí tu picada armada: **la cortamos al momento** y la retirás o te la llevamos (ejemplo).',promo:'**Jueves de picada**: 10 % en picadas armadas (ejemplo).',reward:'Una provoleta de regalo cada 10 compras (ejemplo)'},
 /* mayorista y distribuidora (precio por unidad, presentaciones Display / Fardo / Pallet) */
 bebidas:{t:'Bebidas',ic:'🥤',d:'Gaseosas, aguas, jugos, cervezas, vinos y aperitivos.',nombre:'Bebidas',
  cats:[cat('k-beb','Gaseosas y aguas','#2f6f8f'),cat('k-jug','Jugos y energizantes','#c0392b'),cat('k-cer','Cervezas','#c9963e','Cervezas','grid',1),cat('k-vin','Vinos y aperitivos','#7b2d3b','Vinos y aperitivos','rows',1)],
  may:[['k-gas-cola','Gaseosa cola','2,25 lt','k-beb',2900,1100,[['f',6,2650],['p',504,2450]]],['k-gas-lima','Gaseosa lima-limón','2,25 lt','k-beb',2700,640,[['f',6,2450],['p',504,2280]]],
   ['k-gas-nar','Gaseosa naranja','2,25 lt','k-beb',2700,480,[['f',6,2450],['p',504,2280]]],['k-agua','Agua mineral sin gas','2 lt','k-beb',1200,720,[['f',6,1080],['p',600,980]]],['k-soda','Soda','2 lt','k-beb',1100,400,[['f',6,990]]],
   ['k-agua-sab','Agua saborizada','1,5 lt','k-beb',1600,300,[['f',6,1450],['p',540,1320]]],['k-jugo','Jugo en polvo naranja','sobre','k-jug',450,1800,[['d',18,400],['f',216,360]]],['k-jugoc','Jugo de naranja','1 lt','k-jug',1900,300,[['f',8,1720]]],
   ['k-ener','Bebida energizante','lata 473 ml','k-jug',2200,480,[['d',6,2050],['f',24,1900]]],['k-isot','Bebida isotónica','500 ml','k-jug',1500,360,[['f',6,1380]]],
   ['k-cer-lata','Cerveza rubia','lata 473 ml','k-cer',1500,2900,[['d',6,1400],['f',24,1300],['p',2400,1180]]],['k-cer-litro','Cerveza rubia retornable','botella 1 lt','k-cer',2600,480,[['f',12,2400],['p',840,2200]]],
   ['k-cer-negra','Cerveza negra','lata 473 ml','k-cer',1700,240,[['d',6,1580],['f',24,1480]]],['k-cer-ipa','Cerveza IPA','lata 473 ml','k-cer',2100,240,[['d',6,1950],['f',24,1850]]],
   ['k-vin-malbec','Vino tinto Malbec','750 ml','k-vin',4800,360,[['f',6,4400],['p',600,4000]]],['k-vin-torr','Vino blanco Torrontés','750 ml','k-vin',4500,180,[['f',6,4100]]],['k-vin-caja','Vino tinto en caja','1 lt','k-vin',1900,960,[['f',12,1720],['p',960,1560]]],
   ['k-fernet','Fernet','750 ml','k-vin',14500,96,[['f',6,13600]]],['k-aperitivo','Aperitivo amargo','750 ml','k-vin',7900,60,[['f',6,7300]]],['k-sidra','Sidra','720 ml','k-vin',2900,240,[['f',6,2650]]]],
  combo:['k-combo-fiesta','Pack fiesta','6 cervezas + 1 fernet + 2 gaseosas',[['k-cer-lata',6],['k-fernet',1],['k-gas-cola',2]],2650000]},
 almacenm:{t:'Almacén',ic:'🛒',d:'Yerba, azúcar, fideos, aceite, harina, conservas y lácteos.',nombre:'Almacén',
  cats:[cat('m-sec','Secos','#5b7d3a','Almacén secos','rows'),cat('m-inf','Infusiones','#c9963e'),cat('m-acc','Aceites y aderezos','#c47f1a','Aceites y aderezos','rows'),cat('m-con','Conservas','#b4562f','Conservas','rows'),cat('m-des','Desayuno','#8a5aa8')],
  may:[['k-yerba','Yerba mate','1 kg','m-inf',4200,900,[['f',10,3900],['p',600,3600]]],['m-yerba5','Yerba mate','500 g','m-inf',2300,600,[['f',20,2120]]],['m-te','Té en saquitos','caja x50','m-inf',1600,300,[['f',12,1450]]],['m-cafe','Café molido','500 g','m-inf',7900,120,[['f',12,7300]]],
   ['k-azucar','Azúcar','1 kg','m-sec',1300,1500,[['f',10,1180],['p',1000,1050]]],['k-fideos','Fideos secos','500 g','m-sec',1100,1400,[['f',20,980],['p',1200,880]]],['k-arroz','Arroz largo fino','1 kg','m-sec',1700,640,[['f',10,1550],['p',800,1400]]],
   ['k-harina','Harina 000','1 kg','m-sec',950,1200,[['f',10,860],['p',1000,780]]],['m-polenta','Polenta','500 g','m-sec',900,500,[['f',20,810]]],['m-lente','Lentejas','500 g','m-sec',1900,240,[['f',12,1720]]],
   ['k-aceite','Aceite de girasol','1,5 lt','m-acc',3600,288,[['f',12,3300],['p',720,3050]]],['m-mayo','Mayonesa','doypack 500 g','m-acc',2600,300,[['f',12,2380]]],['m-vinag','Vinagre de alcohol','1 lt','m-acc',1100,200,[['f',12,990]]],
   ['m-pure','Puré de tomate','520 g','m-con',1000,600,[['f',24,890]]],['m-arvej','Arvejas en lata','350 g','m-con',1100,360,[['f',24,990]]],['m-atun','Atún en aceite','170 g','m-con',2600,240,[['f',24,2380]]],['m-duraz','Duraznos en almíbar','820 g','m-con',3200,120,[['f',12,2950]]],
   ['m-galle','Galletitas de agua','pack x3','m-des',1500,480,[['f',16,1350]]],['m-dulce','Dulce de leche','400 g','m-des',2400,240,[['f',12,2200]]],['m-cacao','Cacao en polvo','360 g','m-des',3100,120,[['f',12,2850]]],['m-mermel','Mermelada de durazno','454 g','m-des',2300,120,[['f',12,2100]]]],
  combo:['m-combo','Combo mate mayorista','10 yerbas + 10 azúcar',[['k-yerba',10],['k-azucar',10]],5300000]},
 golosinas:{t:'Golosinas',ic:'🍭',d:'Alfajores, chocolates, caramelos, chicles, galletitas y snacks.',nombre:'Golosinas',
  cats:[cat('o-alf','Alfajores','#6b3e2e'),cat('o-cho','Chocolates','#7b4a2e'),cat('o-car','Caramelos y chicles','#d0697d'),cat('o-gal','Galletitas','#c9963e'),cat('o-snk','Snacks','#b4562f')],
  may:[['k-alfajor','Alfajor triple','unidad','o-alf',900,1440,[['d',24,800],['f',240,740]]],['o-alfs','Alfajor simple','unidad','o-alf',550,1800,[['d',36,490],['f',360,450]]],['o-alfm','Alfajor de maicena','unidad','o-alf',700,600,[['d',12,630]]],
   ['o-choc','Chocolate con leche','100 g','o-cho',2600,480,[['d',12,2400],['f',144,2250]]],['o-chocm','Chocolatín','unidad','o-cho',400,2400,[['d',40,350]]],['o-bomb','Bombones','caja x8','o-cho',4900,120,[['d',6,4500]]],
   ['k-caramelos','Caramelos surtidos','bolsa 800 g','o-car',3200,96,[['f',12,2950]]],['o-chicle','Chicles de menta','paquete','o-car',500,2000,[['d',20,440],['f',400,410]]],['o-chupe','Chupetines','bolsa x50','o-car',4500,80,[['f',12,4150]]],['o-pasti','Pastillas de menta','rollo','o-car',700,900,[['d',12,620]]],
   ['k-galletitas','Galletitas dulces','300 g','o-gal',1300,480,[['f',24,1180]]],['o-oblea','Obleas rellenas','unidad','o-gal',800,800,[['d',24,710]]],['o-galle','Galletitas rellenas','118 g','o-gal',900,960,[['d',36,800]]],
   ['k-papas','Papas fritas','150 g','o-snk',1900,240,[['d',12,1750],['f',48,1620]]],['o-mani','Maní salado','100 g','o-snk',900,600,[['d',20,800]]],['o-chizi','Chizitos','70 g','o-snk',900,600,[['d',20,800]]],['o-pal','Palitos salados','100 g','o-snk',800,480,[['d',20,710]]]]},
 limpieza:{t:'Limpieza',ic:'🧴',d:'Lavandina, detergente, jabón, papel, perfumería e insumos.',nombre:'Limpieza',
  cats:[cat('l-hog','Limpieza del hogar','#5a6e8c','Limpieza del hogar','rows'),cat('l-rop','Ropa','#2f6f8f','Lavado de ropa','rows'),cat('l-pap','Papel','#c9963e'),cat('l-per','Perfumería','#8a5aa8','Perfumería e higiene','rows'),cat('l-ins','Insumos','#3f8f3a','Insumos','rows')],
  may:[['k-lavandina','Lavandina','2 lt','l-hog',1100,320,[['f',8,990]]],['k-detergente','Detergente','750 ml','l-hog',1500,240,[['f',12,1350]]],['l-desodp','Desodorante de pisos','900 ml','l-hog',1300,240,[['f',12,1170]]],
   ['l-limpv','Limpiavidrios','500 ml','l-hog',1600,120,[['f',12,1450]]],['l-desin','Desinfectante en aerosol','360 ml','l-hog',3200,96,[['f',12,2950]]],['l-esp','Esponja','unidad','l-hog',500,600,[['d',12,440]]],
   ['k-jabon','Jabón en polvo','800 g','l-rop',2800,150,[['f',10,2550]]],['l-jliq','Jabón líquido para ropa','3 lt','l-rop',7900,80,[['f',4,7300]]],['l-suav','Suavizante','900 ml','l-rop',1900,120,[['f',12,1720]]],
   ['k-papel','Papel higiénico','pack x4','l-pap',2100,288,[['f',12,1900]]],['l-rollo','Rollo de cocina','pack x3','l-pap',2600,180,[['f',8,2380]]],['l-servi','Servilletas','x100','l-pap',1100,240,[['f',24,990]]],
   ['l-sham','Shampoo','400 ml','l-per',3900,120,[['f',12,3550]]],['l-jtoc','Jabón de tocador','pack x3','l-per',2400,200,[['f',12,2180]]],['l-pasta','Pasta dental','90 g','l-per',1900,240,[['f',12,1720]]],
   ['l-bolsa','Bolsas de residuo','rollo x10','l-ins',1000,600,[['f',20,900]]],['l-guante','Guantes de látex','par','l-ins',1500,240,[['d',12,1350]]],['l-trapo','Trapo de piso','unidad','l-ins',1200,240,[['d',12,1080]]]]},
 fiambrerm:{t:'Fiambrería',ic:'🧀',d:'Fiambres, quesos, lácteos, encurtidos y panificados para comercios.',nombre:'Fiambrería',
  cats:[cat('q-fia','Fiambres','#b4562f','Fiambres','rows'),cat('q-que','Quesos','#c9963e','Quesos','rows'),cat('q-lac','Lácteos','#2f6f8f'),cat('q-enc','Encurtidos y conservas','#5b7d3a','Encurtidos y conservas','rows')],
  may:[['q-jam','Jamón cocido','pieza 4 kg','q-fia',38900,60,[['f',4,36500]]],['q-sal','Salame tipo Milán','pieza 1 kg','q-fia',14500,90,[['f',6,13500]]],['q-mor','Mortadela','pieza 3 kg','q-fia',16900,50,[['f',4,15600]]],['q-pan','Panceta ahumada','pieza 2 kg','q-fia',21900,40,[['f',4,20300]]],
   ['q-cre','Queso cremoso','horma 4 kg','q-que',29900,70,[['f',4,28000]]],['q-par','Queso rallado','bolsa 1 kg','q-que',12900,120,[['f',10,11800]]],['q-sar','Queso sardo','horma 3 kg','q-que',33900,40,[['f',4,31900]]],['q-prov','Provoleta','unidad 250 g','q-que',3900,200,[['d',10,3600]]],
   ['q-man','Manteca','pan 200 g','q-lac',3200,300,[['d',20,2950]]],['q-cr','Crema de leche','bolsa 5 lt','q-lac',14900,40,[['f',4,13800]]],['q-yog','Yogur bebible','1 lt','q-lac',2400,360,[['f',12,2200]]],
   ['q-aci','Aceitunas verdes','balde 5 kg','q-enc',24900,30,[['f',2,23500]]],['q-pic','Pickles','frasco 3 kg','q-enc',14900,40,[['f',4,13800]]],['q-champ','Champiñones','lata 800 g','q-enc',5900,90,[['f',12,5400]]]]},
 textil:{t:'Textil',ic:'🧵',d:'Ropa de trabajo, básicos, blanquería y mercería por mayor.',nombre:'Textil',
  cats:[cat('t-bas','Remeras y básicos','#2f6f8f'),cat('t-tra','Ropa de trabajo','#c9963e','Ropa de trabajo','rows'),cat('t-bla','Blanquería','#8a5aa8','Blanquería','rows'),cat('t-mer','Mercería','#b4562f','Mercería','rows')],
  may:[['t-rem','Remera lisa algodón','talle S a XL','t-bas',5500,600,[['d',12,5000],['f',60,4600]]],['t-bus','Buzo friza canguro','talle S a XL','t-bas',16900,240,[['d',6,15400],['f',36,14200]]],['t-med','Medias deportivas','par','t-bas',1500,1200,[['d',12,1350],['f',120,1200]]],['t-cal','Calzoncillo algodón','talle M a XL','t-bas',3200,480,[['d',12,2900]]],
   ['t-pan','Pantalón cargo','talle 38 a 54','t-tra',21900,150,[['d',6,19900],['f',24,18400]]],['t-cam','Camisa de trabajo','talle S a XXL','t-tra',14900,120,[['d',6,13500]]],['t-gua','Guardapolvo','talle 2 a 16','t-tra',12900,200,[['d',6,11800]]],
   ['t-sab','Sábanas 2 plazas','juego','t-bla',16900,100,[['d',4,15500]]],['t-toa','Toallón','unidad','t-bla',7900,160,[['d',6,7200]]],['t-fra','Frazada','2 plazas','t-bla',24900,60,[['d',2,23000]]],
   ['t-hil','Hilo de coser','cono 1000 m','t-mer',1900,480,[['d',12,1700]]],['t-bot','Botones surtidos','bolsa x100','t-mer',2400,200,[['d',12,2150]]],['t-cie','Cierres','pack x10','t-mer',3200,160,[['d',12,2900]]]]},
 repuestos:{t:'Repuestos',ic:'🔩',d:'Repuestos de auto y moto, filtros, lubricantes y accesorios.',nombre:'Repuestos',
  cats:[cat('r-fil','Filtros','#5a6e8c','Filtros','rows'),cat('r-lub','Lubricantes','#c9963e','Lubricantes','rows'),cat('r-ele','Eléctrico','#c0392b','Eléctrico','rows'),cat('r-fre','Frenos y suspensión','#2f6f8f','Frenos y suspensión','rows'),cat('r-acc','Accesorios','#3f8f3a','Accesorios','rows')],
  may:[['r-faceite','Filtro de aceite','universal','r-fil',4900,300,[['d',10,4400],['f',50,4000]]],['r-faire','Filtro de aire','según modelo','r-fil',6900,240,[['d',10,6200]]],['r-fcomb','Filtro de combustible','según modelo','r-fil',5900,200,[['d',10,5300]]],
   ['r-ac10','Aceite 10W40','4 lt','r-lub',32900,120,[['d',4,30500],['f',24,28500]]],['r-ac5','Aceite 5W30 sintético','4 lt','r-lub',48900,80,[['d',4,45500]]],['r-ref','Refrigerante','5 lt','r-lub',12900,100,[['d',4,11800]]],['r-liq','Líquido de frenos','500 ml','r-lub',5900,150,[['d',12,5300]]],
   ['r-bat','Batería 12V 65 Ah','unidad','r-ele',119000,40,[['d',2,110000]]],['r-buj','Bujías','juego x4','r-ele',18900,160,[['d',6,17200]]],['r-lamp','Lámpara H4','par','r-ele',6900,300,[['d',10,6200]]],
   ['r-pas','Pastillas de freno','juego delantero','r-fre',24900,120,[['d',4,22800]]],['r-dis','Disco de freno','unidad','r-fre',39900,60,[['d',2,37000]]],['r-amo','Amortiguador','unidad','r-fre',54900,40,[['d',2,51000]]],
   ['r-esc','Escobillas limpiaparabrisas','par','r-acc',8900,200,[['d',10,8000]]],['r-cub','Cubreasientos','juego','r-acc',29900,60,[['d',3,27500]]],['r-cad','Cadena de moto','kit','r-acc',34900,50,[['d',2,32000]]]]},
 parafernalia:{t:'Parafernalia y tabaquería',ic:'🚬',d:'Cigarrillos, tabaco de armar, papelillos, encendedores y accesorios (venta a mayores de 18).',nombre:'Parafernalia',
  cats:[cat('p-cig','Cigarrillos','#7b2d3b','Cigarrillos','rows',1),cat('p-tab','Tabaco de armar','#c9963e','Tabaco de armar','rows',1),cat('p-pap','Papelillos y filtros','#5b7d3a','Papelillos y filtros','rows'),cat('p-enc','Encendedores','#c0392b','Encendedores','rows'),cat('p-acc','Accesorios','#5a6e8c','Accesorios','rows')],
  may:[['p-c1','Cigarrillos box 20','atado','p-cig',3200,2400,[['d',10,3050],['f',50,2950]]],['p-c2','Cigarrillos suaves 20','atado','p-cig',3100,2000,[['d',10,2950],['f',50,2850]]],['p-c3','Cigarrillos mentolados','atado','p-cig',3400,800,[['d',10,3250]]],
   ['p-t1','Tabaco de armar','bolsa 30 g','p-tab',4900,600,[['d',10,4600],['f',50,4400]]],['p-t2','Tabaco de armar saborizado','bolsa 30 g','p-tab',5400,300,[['d',10,5000]]],
   ['p-pa1','Papelillos 1 1/4','libro x50','p-pap',900,2000,[['d',25,800],['f',250,740]]],['p-pa2','Papelillos king size','libro x32','p-pap',1100,1600,[['d',25,980]]],['p-fil','Filtros de cartón','pack x100','p-pap',700,1200,[['d',20,620]]],['p-fil2','Filtros slim','bolsa x120','p-pap',1300,900,[['d',20,1150]]],
   ['p-enc1','Encendedor descartable','unidad','p-enc',700,3000,[['d',50,620],['f',500,560]]],['p-enc2','Encendedor recargable','unidad','p-enc',2900,400,[['d',20,2600]]],['p-enc3','Fósforos','paquete x10','p-enc',900,1200,[['d',20,800]]],
   ['p-pic','Picador de metal','unidad','p-acc',6900,200,[['d',6,6200]]],['p-cen','Cenicero','unidad','p-acc',3900,200,[['d',6,3500]]],['p-est','Estuche para tabaco','unidad','p-acc',5900,120,[['d',6,5300]]]]},
 representante:{t:'Representante de marcas',ic:'🤝',d:'Representás varias marcas y le vendés a comercios de tu zona, con catálogo por marca.',nombre:'Representaciones',
  cats:[cat('x-aur','Marca Aurora (almacén)','#c9963e','Marca Aurora','rows'),cat('x-del','Marca Delta (limpieza)','#2f6f8f','Marca Delta','rows'),cat('x-nor','Marca Nórdica (bebidas)','#7b2d3b','Marca Nórdica','rows'),cat('x-dul','Marca Dulcer (golosinas)','#d0697d','Marca Dulcer','rows')],
  may:[['x-a1','Aceite de girasol','1,5 lt','x-aur',3500,400,[['f',12,3200],['p',720,3000]]],['x-a2','Fideos tallarín','500 g','x-aur',1100,900,[['f',20,980]]],['x-a3','Arroz largo fino','1 kg','x-aur',1700,500,[['f',10,1550]]],['x-a4','Salsa de tomate','340 g','x-aur',1200,700,[['f',24,1070]]],
   ['x-d1','Lavandina','2 lt','x-del',1100,400,[['f',8,990]]],['x-d2','Detergente','750 ml','x-del',1500,300,[['f',12,1350]]],['x-d3','Jabón en polvo','800 g','x-del',2800,200,[['f',10,2550]]],['x-d4','Suavizante','900 ml','x-del',1900,200,[['f',12,1720]]],
   ['x-n1','Gaseosa cola','2,25 lt','x-nor',2900,800,[['f',6,2650],['p',504,2450]]],['x-n2','Agua mineral','2 lt','x-nor',1200,600,[['f',6,1080]]],['x-n3','Cerveza rubia','lata 473 ml','x-nor',1500,1800,[['d',6,1400],['f',24,1300]]],['x-n4','Jugo de naranja','1 lt','x-nor',1900,260,[['f',8,1720]]],
   ['x-u1','Alfajor triple','unidad','x-dul',900,1200,[['d',24,800],['f',240,740]]],['x-u2','Chocolatín','unidad','x-dul',400,2000,[['d',40,350]]],['x-u3','Caramelos surtidos','bolsa 800 g','x-dul',3200,90,[['f',12,2950]]],['x-u4','Galletitas rellenas','118 g','x-dul',900,900,[['d',36,800]]]]}};
const MENU={mostrador:[['almacen','Almacén','🛒','Yerba, fideos, lácteos, fiambres por kilo, bebidas y limpieza.',1],['kiosco'],['verduleria'],['panaderia'],['ferreteria'],['libreria'],['repuestosm'],['parafernaliam'],['autoservicio','Autoservicio','🏪','Almacén completo con más categorías: congelados, panadería y bazar.']],
 carniceria:[['carniceria','Carnicería','🥩','Carne vacuna, cerdo, achuras, elaborados y parrilla (con pollo y pescado).',1],['polleria'],['pescaderia'],['granja'],['fiambreria']],
 mayorista:[['bebidas'],['almacenm'],['golosinas'],['limpieza'],['fiambrerm'],['textil'],['repuestos'],['parafernalia']],
 distribuidora:[['bebidas'],['almacenm','Alimentos'],['limpieza'],['golosinas'],['representante'],['fiambrerm'],['parafernalia']]}[FAM];
const ITEMS=MENU.map(([k,t,ic,d,def])=>{const r=R[k]||{};return{k,t:t||r.t,ic:ic||r.ic,d:d||r.d,def:!!def};});
/* autoservicio: el almacén y además congelados, panadería y bazar */
R.autoservicio={t:'Autoservicio',extra:true,nombre:'Autoservicio Demo',slogan:'Autoservicio de barrio · demo de Vincular Business',
 cats:[cat('x-con','Congelados','#3a8fb7'),cat('x-pan','Panadería','#c9963e'),cat('x-baz','Bazar','#6b7280','Bazar','rows')],
 p:[['x-hamb','Hamburguesas congeladas','caja x4','x-con',4900,20,'u'],['x-papas','Papas bastón congeladas','1 kg','x-con',4900,15,'u'],['x-helado','Helado','1 kg','x-con',8900,10,'u'],['x-pizza','Prepizza','x2','x-con',2600,20,'u'],['x-verd','Mix de verduras congeladas','500 g','x-con',2900,12,'u'],
  ['x-medial','Medialunas','docena','x-pan',6000,8,'u'],['x-facturas','Facturas surtidas','docena','x-pan',7200,6,'u'],['x-pan2','Pan de molde','550 g','x-pan',3200,15,'u'],['x-budin','Budín de vainilla','unidad','x-pan',3900,10,'u'],
  ['x-vaso','Vasos descartables','x50','x-baz',1900,20,'u'],['x-servi','Servilletas','x100','x-baz',1200,25,'u'],['x-encen','Encendedor de cocina','unidad','x-baz',2900,10,'u'],['x-pila','Pilas AA','pack x2','x-baz',2500,15,'u']],
 pitch:'Hacé tu compra por WhatsApp y **retirala lista** o **te la llevamos** (ejemplo).',promo:'**Jueves de lácteos**: 10 % en lácteos y fiambres (ejemplo).'};
R.almacenm.nombre=FAM==='distribuidora'?'Alimentos':'Almacén';
const rub=()=>{let k='';try{k=localStorage.getItem(LS)||'';}catch(e){}return ITEMS.some(x=>x.k===k)?k:'';};
/* llegada con ?rubro= (después de elegir): se guarda y se limpia la dirección */
try{const q=new URLSearchParams(location.search).get('rubro');if(q&&ITEMS.some(x=>x.k===q)){localStorage.setItem(LS,q);history.replaceState(null,'',location.pathname+location.hash);}}catch(e){}

/* ---------- armar los productos del rubro ---------- */
/* foto de ejemplo liviana: fondo del color de la categoría con el ícono del producto (como la carnicería) */
function imgOf(color,ic){try{const W=240,H=160,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 g.fillStyle=color||'#9b1c2c';g.fillRect(0,0,W,H);const r=g.createRadialGradient(W*.3,H*.25,4,W*.3,H*.25,W*.8);r.addColorStop(0,'rgba(255,255,255,.36)');r.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(W/2,H/2,56,0,Math.PI*2);g.fill();
 g.font='72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(ic,W/2,H/2+4);
 let u=cv.toDataURL('image/webp',0.8);if(!/^data:image\/webp/.test(u))u=cv.toDataURL('image/jpeg',0.82);return u;}catch(e){return'';}}
function prodsMin(r,base){const C=r.cats;return r.p.map(([id,name,sub,cid,price,stock,unit,plu,ic],i)=>({id,name,sub:unit==='kg'?'':sub,grupo:'',rubro:cid,price:price*100,cost:Math.round(price*0.68/10)*10*100,stock,unit:unit||'u',
 barcode:unit==='kg'||stock>=9999?'':kiniEan(base+i),plu:plu||'',menu:true,active:true,desc:'',featured:i%6===0,demo:true,img:FAM==='carniceria'?imgOf((C.find(x=>x.id===cid)||{}).color,ic||'🥩'):'',
 pres:FAM==='carniceria'&&unit==='kg'?[[5,.93],[10,.88]].map(([q,f])=>({lv:'k'+q,qty:q,unit:Math.round(price*f/10)*10*100,barcode:''})):[]}));}
function prodsMay(r,base){const r10=x=>Math.round(x/10)*10;return r.may.map(([id,name,sub,cid,price,stock,pres],i)=>{const low=Math.min(price,...pres.map(x=>x[2]));
 return{id,name,sub,grupo:'',rubro:cid,price:price*100,cost:r10(low*0.86)*100,stock,unit:'u',barcode:kiniEan(base+i),plu:'',menu:true,active:true,desc:'',featured:i%5===0,demo:true,pres:pres.map(([lv,qty,u])=>({lv,qty,unit:u*100,barcode:''}))};});}
function combo(r,L){if(!r.combo)return;const[id,name,sub,kit,price]=r.combo;if(!kit.every(([p])=>L.some(x=>x.id===p)))return;
 L.push({id,name,sub,grupo:'',rubro:L.find(x=>x.id===kit[0][0]).rubro,price,cost:0,stock:0,unit:'u',barcode:'',plu:'',menu:true,active:true,featured:true,desc:'Se descuenta cada artículo del stock',demo:true,kit:kit.map(([pid,qty])=>({pid,qty}))});}
function aplicar(d,k){const r=R[k];if(!r)return;const it=ITEMS.find(x=>x.k===k)||{};
 const keep=d.rubros.filter(x=>x.kind!=='rubro');const add=c=>Object.assign({owner:'',reparte:false,kind:'rubro',mHint:''},c);
 if(k==='autoservicio'){d.rubros=d.rubros.filter(x=>x.kind==='rubro').concat(r.cats.map(add),keep);d.products=d.products.concat(prodsMin(r,700));}
 else if(r.may){d.rubros=r.cats.map(add).concat(keep);const L=prodsMay(r,500+ITEMS.findIndex(x=>x.k===k)*40);combo(r,L);d.products=L;
  /* en mayorista los clientes compran por presentación: el ejemplo de precio acordado sólo si existe el producto */
  d.agreements=(d.agreements||[]).filter(a=>L.some(p=>p.id===a.pid));}
 else{d.rubros=r.cats.map(add).concat(keep);const L=prodsMin(r,600+ITEMS.findIndex(x=>x.k===k)*40);combo(r,L);d.products=L;d.agreements=[];}
 const nom=FAM==='mayorista'?'Mayorista de '+r.nombre.toLowerCase()+' Demo':FAM==='distribuidora'?'Distribuidora de '+r.nombre.toLowerCase()+' Demo':r.nombre;
 const slo=r.slogan||(FAM==='mayorista'?'Mayorista de '+r.nombre.toLowerCase()+' · por mayor y al público · demo de Vincular Business':FAM==='distribuidora'?'Distribuidora de '+r.nombre.toLowerCase()+' con preventa y reparto · demo de Vincular Business':D.slogan);
 d.tenant=Object.assign({},d.tenant,{name:nom,legal:nom,slogan:slo});
 d.menu=Object.assign({},d.menu,{title:nom.toUpperCase(),sub:{es:slo,en:slo},footer:{es:nom+' · demo de Vincular Business',en:nom+' · Vincular Business demo'}});
 if(r.pitch)d.menu.pitch={es:r.pitch,en:r.pitch};if(r.promo)d.menu.promo={on:true,es:r.promo,en:r.promo};
 if(r.reward)d.loyalty=Object.assign({},d.loyalty,{reward:r.reward});
 d.cfg.demoRubro=it.t||r.t;}
{const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{const k=rub();if(k&&!(ITEMS.find(x=>x.k===k)||{}).def)aplicar(d,k);else if(k)d.cfg.demoRubro=(ITEMS.find(x=>x.k===k)||{}).t;}catch(e){console.warn('rubro',e&&e.message);}return r;};}
/* el nombre del proveedor de ejemplo acompaña al rubro */
{const PROV={kiosco:'Distribuidora de golosinas',verduleria:'Mercado Cooperativo de Abasto',panaderia:'Molinos y harinas del Norte',ferreteria:'Ferretera del Norte',libreria:'Papelera Escolar',polleria:'Avícola Valle de Lerma',pescaderia:'Pesquera del Sur',granja:'Cooperativa de granjeros',fiambreria:'Fiambres y quesos La Serena'};
 const fix=()=>{try{const k=rub(),n=PROV[k];if(!n||!S||!Array.isArray(S.suppliers)||S.cfg.vbrProv===k)return;const s=S.suppliers[0];if(s){s.razon_social=s.name=n+' S.A. (ejemplo)';S.cfg.vbrProv=k;save();}}catch(e){}};
 setTimeout(fix,4000);}

/* ---------- elegir el rubro ---------- */
function reiniciarCon(k){const B=window.RAVE_BUILD||{};const ns=(B.db||'')+'|';
 try{const ks=[];for(let i=0;i<localStorage.length;i++){const x=localStorage.key(i);if(x&&x.indexOf(ns)===0)ks.push(x);}ks.forEach(x=>localStorage.removeItem(x));}catch(e){}
 try{sessionStorage.clear();}catch(e){}
 let n=0;const fin=()=>{if(++n<2)return;location.replace(location.pathname+'?rubro='+encodeURIComponent(k));/* V27.74 · la demo arranca en la tienda */};
 [B.db,'rave-card'].forEach(db=>{try{const q=indexedDB.deleteDatabase(db);q.onsuccess=q.onerror=q.onblocked=fin;}catch(e){fin();}});setTimeout(()=>{n=1;fin();},1500);}
function elegir(k){const it=ITEMS.find(x=>x.k===k);if(!it)return;const cur=rub();
 if(!cur&&it.def){try{localStorage.setItem(LS,k);}catch(e){}cerrar();try{if(S&&S.cfg){S.cfg.demoRubro=it.t;save();}}catch(e){}if(typeof toast==='function')toast('Listo: demo de '+it.t.toLowerCase());return;}
 if(cur===k){cerrar();return;}
 const ov=document.getElementById('vbr-ov');if(ov)ov.querySelector('.vbr-box').innerHTML='<div class="vbr-cargando"><span class="vbr-spin" aria-hidden="true"></span><b>Armando la demo de '+it.t.toLowerCase()+'…</b><span>Productos, precios y ejemplos del rubro.</span></div>';
 reiniciarCon(k);}
function cerrar(){const o=document.getElementById('vbr-ov');if(o)o.remove();document.documentElement.classList.remove('vbr-open');}
function abrir(puedeCerrar){if(document.getElementById('vbr-ov'))return;const cur=rub();
 const titulo={mostrador:'¿Qué tipo de comercio tenés?',carniceria:'¿Qué vendés?',mayorista:'¿Qué vendés por mayor?',distribuidora:'¿Qué distribuís?'}[FAM];
 const o=document.createElement('div');o.id='vbr-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vbr-t');
 o.innerHTML=`<div class="vbr-box"><p class="vbr-k">Demo de Vincular Business · ${esc(D.nombre||'')}</p><h2 id="vbr-t">${titulo}</h2><p class="vbr-s">Elegí tu rubro y la demo se arma con sus productos, precios y ejemplos. Lo podés cambiar cuando quieras.</p>
  <div class="vbr-grid">${ITEMS.map(x=>`<button type="button" class="vbr-it${x.k===cur?' on':''}" data-k="${x.k}"><span class="vbr-ic" aria-hidden="true">${x.ic||'🏬'}</span><b>${esc(x.t)}</b><span>${esc(x.d||'')}</span>${x.k===cur?'<em>actual</em>':''}</button>`).join('')}</div>
  ${puedeCerrar?'<div class="vbr-pie"><button type="button" class="btn" data-x>Cancelar</button></div>':''}</div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('.vbr-it');if(b)return elegir(b.dataset.k);if(e.target.closest('[data-x]'))cerrar();});
 o.addEventListener('keydown',e=>{if(e.key==='Escape'&&puedeCerrar)cerrar();});
 document.body.appendChild(o);document.documentElement.classList.add('vbr-open');setTimeout(()=>{const f=o.querySelector('.vbr-it.on')||o.querySelector('.vbr-it');if(f)f.focus();},50);}
window.vbRubroElegir=()=>abrir(true);
if(typeof A==='object')A.vbRubro=()=>abrir(true);
/* tarjeta en Configuración → Negocio */
function rubroCard(){const it=ITEMS.find(x=>x.k===rub())||ITEMS.find(x=>x.def)||ITEMS[0];
 return`<div class="card" id="vbr-card"><h3>Rubro de la demo</h3><p class="sm mut">La demo está armada como <b>${esc(it.t)}</b>. Al cambiarlo se arma de nuevo con los productos y ejemplos del otro rubro (lo cargado en esta demo se borra).</p><button class="btn gold" data-act="vbRubro">Cambiar rubro</button></div>`;}
{let hecho=false;const _rt=route;route=function(){const r=_rt.apply(this,arguments);if(!hecho&&typeof SCREENS==='object'&&SCREENS.config){hecho=true;const o=SCREENS.config.render;SCREENS.config.render=function(){const h=o.apply(this,arguments);if(typeof h!=='string')return h;const i=h.indexOf('<div class="grid g2">');return i>0?h.slice(0,i)+rubroCard()+h.slice(i):h+rubroCard();};}return r;};}
/* ingreso: botón «Cambiar rubro»; primera vez: se pregunta antes de usar la demo */
function enIngreso(){const box=document.querySelector('.vb-rst-login');if(box&&!box.querySelector('.vbr-btn')){const b=document.createElement('button');b.type='button';b.className='vb-rst vbr-btn';b.textContent='🏬 Cambiar rubro';b.onclick=()=>abrir(true);box.appendChild(b);}}
setInterval(enIngreso,1200);
const CSS=`#vbr-ov{position:fixed;inset:0;z-index:200;background:rgba(5,5,7,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;overflow:auto;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbr-box{width:min(920px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:28px;padding:2rem 2rem 1.6rem;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.vbr-k{margin:0 0 .4rem;color:#FF841A;font-weight:700;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase}
#vbr-t{margin:0;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;font-family:inherit}.vbr-s{color:#A1A1AA;margin:.4rem 0 1.3rem}
.vbr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.7rem}
.vbr-it{position:relative;font:inherit;text-align:left;display:grid;gap:.25rem;padding:1.1rem 1.15rem;border-radius:18px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer;transition:border-color .15s,transform .15s}
.vbr-it:hover,.vbr-it:focus-visible{border-color:#FF841A;transform:translateY(-1px);outline:none}.vbr-it.on{border-color:#FF841A;background:#1F1A14}
.vbr-it b{font-size:1.08rem}.vbr-it span{color:#A1A1AA;font-size:.88rem;line-height:1.4}.vbr-it .vbr-ic{font-size:1.9rem;color:inherit;line-height:1;margin-bottom:.2rem}
.vbr-it em{position:absolute;top:.8rem;right:.9rem;font-style:normal;font-size:.72rem;font-weight:700;color:#0B0B0D;background:#FF841A;border-radius:999px;padding:.15rem .55rem}
.vbr-pie{display:flex;justify-content:flex-end;margin-top:1.1rem}
.vbr-cargando{display:grid;justify-items:center;gap:.5rem;padding:2.5rem 1rem;text-align:center}.vbr-cargando span:last-child{color:#A1A1AA}
.vbr-spin{width:38px;height:38px;border-radius:50%;border:4px solid #27272A;border-top-color:#FF841A;animation:vbrg 1s linear infinite}@keyframes vbrg{to{transform:rotate(360deg)}}
html.vbr-open #vbg-ov{display:none!important}
@media (max-width:600px){.vbr-box{padding:1.3rem 1.1rem;border-radius:22px}#vbr-t{font-size:1.45rem}.vbr-grid{grid-template-columns:1fr}.vbr-it{grid-template-columns:auto 1fr;column-gap:.8rem;padding:.9rem 1rem}.vbr-it .vbr-ic{grid-row:span 2;align-self:center;margin:0}}`;
const st=document.createElement('style');st.id='vbr-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
const primera=()=>{if(!rub()&&!document.getElementById('vbr-ov'))abrir(false);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(primera,300));else setTimeout(primera,300);
})();

/* V27.75 · íconos para todos los productos de cada rubro en la grilla de Vender (sin letras sueltas) */
(function(){const VBX_FIX=[[/aceite \d|5w30|10w40|filtro de aceite|pastillas de freno|cadena de moto/i,'🚗'],[/pastafrola/i,'🥧'],[/lenteja/i,'🫘'],[/champi/i,'🍄'],[/cacao|chocolat/i,'🍫'],[/guardapolvo/i,'🥼'],[/jab[oó]n en polvo/i,'🧺'],[/plasticola/i,'🧴'],[/sobres/i,'✉️'],[/turr[oó]n/i,'🍬'],[/galletitas de agua/i,'🍘'],[/\blija/i,'🪚'],[/medialuna/i,'🥐'],[/cebolla/i,'🧅'],[/arrollado/i,'🍗'],[/palito helado/i,'🍦'],[/\bpilas/i,'🔋'],[/t[eé]mpera/i,'🎨'],[/papel glas/i,'📄'],[/papelillo/i,'🚬'],[/man[ií] salado/i,'🥜']];
const VBX_IC=[[/abadejo|merluza|pejerrey|salm[oó]n|trucha|surub[ií]|at[uú]n/i,'🐟'],[/calamar|rabas/i,'🦑'],[/langostin/i,'🦐'],[/mejill/i,'🦪'],[/paella/i,'🥘'],
[/\bpato\b/i,'🦆'],[/conejo/i,'🐇'],[/pollo|pechuga|alitas|suprema|muslo|patitas|menudos|carcasa/i,'🍗'],[/hamburgues|medallon/i,'🍔'],[/picada/i,'🧀'],[/provoleta|ricota/i,'🧀'],[/bondiola|panceta|lomito|paleta|mortadela/i,'🥓'],[/chorizo/i,'🌭'],
[/baguette|felipe/i,'🥖'],[/medialuna|factura|bolitas de fraile/i,'🥐'],[/bud[ií]n|torta/i,'🍰'],[/empanada/i,'🥟'],[/prepizza/i,'🍕'],[/s[aá]ndwich/i,'🥪'],[/levadura/i,'🍞'],
[/banana/i,'🍌'],[/mandarina/i,'🍊'],[/lim[oó]n/i,'🍋'],[/manzana/i,'🍎'],[/\bpera\b/i,'🍐'],[/frutilla/i,'🍓'],[/palta/i,'🥑'],[/\bpapa\b/i,'🥔'],[/batata/i,'🍠'],[/zanahoria/i,'🥕'],[/zapallo/i,'🎃'],[/lechuga|acelga|espinaca|perejil|albahaca/i,'🥬'],[/morr[oó]n/i,'🫑'],[/\bajo\b/i,'🧄'],[/nuez|nueces|pasas/i,'🥜'],[/mix de verduras/i,'🥦'],
[/aceituna|pickles/i,'🫒'],[/arvejas|duraznos|en lata/i,'🥫'],[/mermelada|dulce de|miel/i,'🍯'],[/mayonesa|salsa|vinagre|adobo/i,'🥫'],[/sidra/i,'🍾'],[/chupet/i,'🍭'],
[/abrochadora/i,'📎'],[/afiche|cartulina/i,'🖼️'],[/anillado|fotocopia|impresi/i,'🖨️'],[/bibliorato|carpeta/i,'📁'],[/birome|l[aá]piz|l[aá]pices|resaltador/i,'🖊️'],[/cuaderno|hojas|notas adhesivas|resma/i,'📒'],[/cartuchera/i,'👝'],[/goma de borrar/i,'✏️'],[/regla/i,'📏'],[/plastilina|pincel/i,'🎨'],
[/alambre|clavo|tornillo|tarugo|bul[oó]n/i,'🔩'],[/martillo/i,'🔨'],[/destornill|pinza|llave|taladro|mecha/i,'🔧'],[/cinta/i,'🧰'],[/ca[nñ]o|codo pvc|canilla/i,'🚰'],[/l[aá]mpara/i,'💡'],[/tomacorriente|zapatilla el/i,'🔌'],[/pintura|esmalte|rodillo/i,'🖌️'],
[/bater[ií]a/i,'🔋'],[/amortiguador|freno|buj[ií]a|filtro de (aire|combustible)|refrigerante|escobilla|cubreasiento/i,'🚗'],
[/encendedor|f[oó]sforo/i,'🔥'],[/cenicero|filtros|picador/i,'🚬'],[/preservativo/i,'🛍️'],
[/bot[oó]n|cierre|hilo/i,'🧵'],[/buzo|camisa|remera|pantal|calzoncillo|medias/i,'👕'],[/frazada|s[aá]bana|toall/i,'🛏️'],
[/bolsas de residuo/i,'🗑️'],[/esponja|trapo|limpiavidrios|guantes/i,'🧽'],[/pa[nñ]uelitos/i,'🧻']];
function pase(){if(window.vbSinVBX)return;document.querySelectorAll('.pt-ni[data-vbi]:not([data-vbx])').forEach(function(el){var b=el.closest('button,.pt-b');var nm=((b&&b.querySelector('b'))||{}).textContent||'';var f=VBX_FIX.find(function(x){return x[0].test(nm);});var h=f||(el.classList.contains('vbi-l')?VBX_IC.find(function(x){return x[0].test(nm);}):null);if(h){el.textContent=h[1];el.classList.remove('vbi-l');el.classList.add('vbi-e');}el.setAttribute('data-vbx','1');});}
setInterval(function(){try{pase();}catch(e){}},700);})();
