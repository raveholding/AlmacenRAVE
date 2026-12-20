/* ===== Capa ÓPTICA · datos del rubro (todo es de EJEMPLO) =====
   Se arma con DEMO_CAPA=optica,moda: esta capa va ANTES de «moda» y registra su rubro en window.MODA_RUBROS; la capa moda
   pone las variantes, la tienda con checkout, TikTok, promociones y canales, y esta suma armazones con calibres, el probador
   virtual de la tienda, el laboratorio y taller de lentes y los pacientes con sus recetas.
   En la óptica los «talles» de los armazones son CALIBRES (ancho de cada cristal, en mm). */
(window.MODA_RUBROS=window.MODA_RUBROS||{}).optica={key:'optica',ropa:false,talle:'Calibre',talles:'Calibres',tienda:'Tienda online',icono:'👓',
 cats:[['nl-rec','Armazones recetados','#10284A','Armazones'],['nl-sol','Anteojos de sol','#1C3F6E','Anteojos de sol'],['nl-cri','Cristales y tratamientos','#2A4A75','Cristales'],
  ['nl-con','Lentes de contacto','#3D6497','Contacto'],['nl-acc','Estuches y accesorios','#5B7FAE','Accesorios']],
 fams:[['rec-rec','Armazón rectangular de acetato','nl-rec',89900,.40,'cal',[],0,0,0,['negro','carey','azul'],0,'u'],['rec-red','Armazón redondo de metal','nl-rec',94900,.40,'cal',[],0,0,0,['dorado','plata','negro'],0,'u'],
  ['rec-way','Armazón clásico de acetato','nl-rec',84900,.40,'cal',[],0,0,0,['negro','carey','bordo'],0,'u'],['rec-cat','Armazón ojo de gato','nl-rec',99900,.40,'cal',[],0,0,0,['carey','negro','rosa'],0,'m'],
  ['rec-hex','Armazón hexagonal de metal','nl-rec',104900,.42,'cal',[],0,0,0,['dorado','plata'],0,'u'],['rec-air','Armazón al aire de titanio','nl-rec',139900,.45,'cal',[],0,0,0,['plata','plomo'],0,'u'],
  ['rec-kid','Armazón infantil flexible','nl-rec',64900,.38,'calk',[],0,0,0,['azul','rosa','verde'],0,'u'],['sol-avi','Anteojos de sol aviador polarizados','nl-sol',119900,.42,'cals',[],0,0,0,['dorado','plata','negro'],0,'u'],
  ['sol-way','Anteojos de sol clásicos polarizados','nl-sol',109900,.42,'cals',[],0,0,0,['negro','carey'],0,'u'],['sol-ova','Anteojos de sol oversize','nl-sol',99900,.40,'cals',[],0,0,0,['negro','carey','rosa'],0,'m'],
  ['sol-dep','Anteojos de sol deportivos','nl-sol',89900,.40,'u',[],0,0,0,['negro','azul'],0,'u'],['cri-mon','Cristales monofocales orgánicos 1.50 (par)','nl-cri',38000,.35,'u',[],0,0,0,['incoloro'],0,'u'],
  ['cri-pol','Cristales monofocales policarbonato 1.59 (par)','nl-cri',58000,.35,'u',[],0,0,0,['incoloro'],0,'u'],['cri-hi','Cristales monofocales alto índice 1.67 (par)','nl-cri',96000,.38,'u',[],0,0,0,['incoloro'],0,'u'],
  ['cri-pro','Cristales multifocales progresivos (par)','nl-cri',189000,.40,'u',[],0,0,0,['incoloro'],0,'u'],['cri-bif','Cristales bifocales (par)','nl-cri',72000,.36,'u',[],0,0,0,['incoloro'],0,'u'],
  ['cri-ocu','Cristales ocupacionales para computadora (par)','nl-cri',112000,.38,'u',[],0,0,0,['incoloro'],0,'u'],['cri-sol','Cristales de sol graduados (par)','nl-cri',85000,.38,'u',[],0,0,0,['gris','marron','verde'],0,'u'],
  ['cri-neu','Cristales sin aumento (par)','nl-cri',18000,.30,'u',[],0,0,0,['incoloro'],0,'u'],['tra-ar','Tratamiento antirreflejo premium','nl-cri',32000,.30,'u',[],0,0,0,['incoloro'],0,'u'],
  ['tra-blu','Filtro de luz azul','nl-cri',28000,.30,'u',[],0,0,0,['incoloro'],0,'u'],['tra-fot','Fotocromático (se oscurece al sol)','nl-cri',65000,.35,'u',[],0,0,0,['fotogris','marron'],0,'u'],
  ['con-men','Lentes de contacto mensuales (caja x6)','nl-con',42000,.45,'u',[],0,0,0,['incoloro'],1,'u'],['con-dia','Lentes de contacto diarias (caja x30)','nl-con',36000,.45,'u',[],0,0,0,['incoloro'],1,'u'],
  ['con-tor','Lentes de contacto tóricas para astigmatismo (x6)','nl-con',69000,.46,'u',[],0,0,0,['incoloro'],1,'u'],['con-col','Lentes de contacto de color (par)','nl-con',29000,.40,'u',[],0,0,0,['azul','verde','miel'],1,'u'],
  ['con-liq','Solución multipropósito 360 ml','nl-con',14500,.40,'u',[],0,0,0,['incoloro'],1,'u'],['acc-est','Estuche rígido para anteojos','nl-acc',9500,.30,'u',[],0,0,0,['negro','azul','carey'],1,'u'],
  ['acc-kit','Kit de limpieza (spray + paño)','nl-acc',7900,.30,'u',[],0,0,0,['azul'],1,'u'],['acc-cor','Cordón sujetador','nl-acc',5500,.30,'u',[],0,0,0,['negro','dorado'],1,'u']],
 casos:[],
 tiktok:[['OP-101','¿Qué armazón va con tu cara? Probalo en 10 segundos','rec-rec',512000],['OP-102','Calibre 50, 52 o 54: cómo elegir el ancho del cristal','rec-red',388000],
  ['OP-103','Aviador polarizado: la diferencia al manejar','sol-avi',701000],['OP-104','Progresivos: ver de lejos y de cerca con un solo anteojo','cri-pro',244000],
  ['OP-105','Filtro de luz azul: ¿sirve para la compu?','tra-blu',633000],['OP-106','Ojo de gato: el armazón que más nos piden','rec-cat',295000],
  ['OP-107','Cómo medir tu distancia pupilar con una tarjeta','rec-way',458000],['OP-108','Fotocromáticos: claros adentro, oscuros al sol','tra-fot',187000]],
 cupon:['VISION10','Bienvenida: 10 % en tu primer pedido online (ejemplo)'],
 promos:[{id:'pr-2x1',name:'2x1 en solución para lentes de contacto',type:'2x1',fam:['con-liq'],on:true,note:'Llevás 2 soluciones y la de menor precio va sin cargo (ejemplo).'},
  {id:'pr-vol',name:'Lentes de contacto: 3 cajas o más −15 %',type:'vol',min:3,pct:15,cats:['nl-con'],on:true,note:'Desde 3 cajas de lentes de contacto, 15 % de descuento (ejemplo).'},
  {id:'pr-combo',name:'Armazón + cristales −15 %',type:'combo',catsA:['nl-rec','nl-sol'],catsB:['nl-cri'],famB:'cri-',pct:15,why:'armazón + cristales',on:true,note:'Llevando un armazón y sus cristales, 15 % de descuento sobre los dos (ejemplo).'},
  {id:'pr-may1',name:'Compra por mayor desde $ 150.000 −15 %',type:'amt',min:15000000,pct:15,on:false,note:'Precio mayorista: desde $ 150.000 en productos, 15 % de descuento (ejemplo).'},
  {id:'pr-may2',name:'Compra por mayor desde $ 300.000 −25 %',type:'amt',min:30000000,pct:25,on:false,note:'Precio mayorista: desde $ 300.000 en productos, 25 % de descuento (ejemplo).'},
  {id:'pr-vip',name:'Pacientes VIP −8 % (segmento)',type:'seg',seg:'vip',pct:8,on:true,note:'Descuento por segmento para pacientes VIP (ejemplo).'}],
 menu:{sub:['Óptica · anteojos, cristales y contacto','Optician · glasses & contact lenses'],
  pitch:['Probate los anteojos con la cámara en el **probador virtual**, elegí el calibre y los cristales de tu receta y **te confirmamos por WhatsApp**. Si viste un video, buscalo por su **código**.','Try frames on with your camera, pick the size and lenses and **we confirm on WhatsApp**.'],
  promo:['**Armazón + cristales −15 %** y **3 cajas de lentes de contacto −15 %** (ejemplo).','**Frame + lenses 15 % off** and **15 % off when you take 3 boxes** (example).'],
  horario:'Lunes a viernes de 9 a 13 y de 17 a 21 · sábados de 9 a 13 (ejemplo)'},
 ticket:'Garantía de adaptación de 30 días con ticket (ejemplo).',reward:'Un estuche rígido de regalo (hasta $ 12.000) — ejemplo',
 equipo:{e1:'Óptico de mostrador (ejemplo)',sal:'Mostrador y probadores',t3:'Ordenar exhibidores de armazones y limpiar los probadores'},
 clientes:[['nc1','Matías','Álvarez (ejemplo)','1994-03-12','vip','clásico'],['nc2','Camila','Torres (ejemplo)','1999-11-02','nueva','moderno'],['nc3','Facundo','Gómez (ejemplo)','1988-07-25','recurrente','práctico'],
  ['nc4','Valentina','Ruiz (ejemplo)','2001-01-30','recurrente','tendencia'],['nc5','Joaquín','Paz (ejemplo)','1996-09-09','inactiva','clásico'],['nc6','Julieta','Navarro (ejemplo)','1992-05-21','vip','elegante'],
  ['nc7','Nicolás','Medina (ejemplo)','2003-12-14','nueva','deportivo'],['nc8','Florencia','Cruz (ejemplo)','1985-02-18','recurrente','casual']],
 mayorista:['Óptica del Valle, cliente con cuenta (ejemplo)','Compra cristales y contacto a cuenta corriente'],
 famW:{'rec-rec':6,'rec-red':5,'rec-way':5,'rec-cat':4,'rec-hex':2,'rec-air':2,'rec-kid':2,'sol-avi':5,'sol-way':4,'sol-ova':3,'sol-dep':2,'cri-mon':6,'cri-pol':3,'cri-hi':2,'cri-pro':3,'cri-bif':1,'cri-ocu':1,'cri-sol':2,'cri-neu':1,'tra-ar':5,'tra-blu':4,'tra-fot':2,'con-men':4,'con-dia':3,'con-tor':1,'con-col':2,'con-liq':5,'acc-est':4,'acc-kit':4,'acc-cor':2},
 pedidos:[['web','nc2','',[['sol-avi','dorado','58',1],['acc-est','negro','U',1]],'envio','nuevo'],['instagram','nc6','',[['con-men','incoloro','U',2]],'envio','pagado'],
  ['whatsapp','nc4','',[['rec-red','dorado','52',1],['cri-pol','incoloro','U',1],['tra-ar','incoloro','U',1]],'retiro','picking'],['web','nc1','',[['sol-way','negro','55',1],['acc-kit','azul','U',1]],'envio','packing'],
  ['web','','Cliente web (ejemplo)',[['con-liq','incoloro','U',1]],'envio','despachado'],['instagram','nc3','',[['rec-rec','carey','52',1],['cri-mon','incoloro','U',1]],'envio','entregado']],
 prov:[['Distribuidora de Armazones del Norte S.A. (ejemplo)','3071200001','Responsable Inscripto','ventas@ejemplo.com','(0387) 400-1001','Salta (ejemplo)','rel'],
  ['Laboratorio Óptico Central S.R.L. (ejemplo)','3069800002','Responsable Inscripto','pedidos@ejemplo.com','(011) 4000-1002','Buenos Aires (ejemplo)','acc'],
  ['Contactología Mayorista Salta (ejemplo)','2030123403','Monotributista','','(0387) 400-1003','Salta (ejemplo)','bij']],
 compras:[['acc',['acc-est','acc-kit','acc-cor'],24,'Factura 0001-00004321','credito','Compra de accesorios (ejemplo) · a cuenta corriente'],
  ['rel',['rec-rec','rec-red'],6,'Factura 0002-00001877','credito','Compra de armazones (ejemplo)'],
  ['bij',['con-men','con-liq'],12,'Factura 0001-00000315','credito','Compra de lentes de contacto y soluciones (ejemplo) · a cuenta corriente']],
 produccion:[],
 chat:['¡Hola! ¿El armazón redondo dorado lo tienen en calibre 52?','¿Cuánto tardan los cristales progresivos?','Entraron armazones nuevos. ¿Te mando el catálogo?'],
 store:{bajada:'Óptica · anteojos, cristales y contacto',sub:'Anteojos, cristales y contacto',fichaDef:'Producto de óptica. Consultá por WhatsApp con un óptico.',
  feat:[['truck','Envío a todo el país'],['swap','Garantía de adaptación'],['card','Cuotas sin interés']],cambios:'Garantía de adaptación de 30 días según la política de la óptica (ejemplo).',
  desc:{'nl-rec':'Armazón para anteojos recetados. Probátelo con la cámara en el probador virtual, elegí el calibre (ancho del cristal) y sumale los cristales de tu receta.','nl-sol':'Anteojos de sol con protección UV400. También se pueden hacer con tu graduación.','nl-cri':'Cristales tallados en nuestro laboratorio a la medida de tu receta y de tu armazón (ejemplo).','nl-con':'Lentes de contacto originales con vencimiento a la vista. Necesitás tu receta de contactología (ejemplo).','nl-acc':'Para cuidar y llevar tus anteojos todos los días.'},
  acc:['nl-rec','nl-sol','nl-cri','nl-con','nl-acc'],best:['rec-rec','sol-avi','rec-cat','rec-red','sol-way','rec-way'],
  heroT:'Probate los anteojos online',heroS:'Con la cámara o una foto, a escala real.',heroB:'Ver armazones',hero:[['rec-rec','#E3ECF5','sol-avi','#5BB8E8'],['rec-cat','#5BB8E8','tra-blu','#E3ECF5'],['con-men','#E3ECF5','rec-red','#5BB8E8']],
  gen:false,unico:'Medida única'},
 /* paleta de la tienda: azul noche, celeste y gris perla, y los textos de talle → calibre */
 hex:{'#14302C':'#10284A','#1F4A42':'#1C3F6E','#25403B':'#1A3560','#2F4D47':'#2A4A75','#0E1A18':'#0A1628','#15262A':'#0F1E35','#17211F':'#121E30','#44504B':'#475569','#66706B':'#64748B','#8A938E':'#8C99AB',
  '#B8924A':'#5BB8E8','#8F6F34':'#1F7FBF','#8A6D1F':'#1F7FBF','#D9BC82':'#A9DBF5','#E9D3A2':'#CBEAFB','#F6F4EF':'#F4F7FA','#E8E3D8':'#E2E8F0','#E6E1D6':'#E1E7EF','#ECE7DC':'#E8EDF3','#F0EDE6':'#EEF2F7',
  '#EFECE4':'#ECF0F5','#D9D3C5':'#CDD6E1','#CFC8B9':'#C3CDDA','#F3F0E8':'#F1F5F9','#F1EEE6':'#F1F5F9','#F3EFE6':'#F1F5F9','#F5F2EB':'#F1F5F9','#F3F0E9':'#F1F5F9','#DDD7CA':'#D3DBE5','rgba(20,48,44,':'rgba(16,40,74,',
  "'Talle único'":"'Medida única'","\">Talle '+esc(s)":"\">Calibre '+esc(s)",'<div class="nl-lbl">Talle</div>':'<div class="nl-lbl">Calibre</div>',
  '<div class="nl-lbl">Talle <button type="button" class="nl-link" id="nl-gol">Ver tabla de medidas</button>':'<div class="nl-lbl">Calibre · ancho del cristal (mm) <button type="button" class="nl-link" id="nl-gol">¿Cómo elijo?</button>',
  "esc('Talle '+s+":"esc('Calibre '+s+",'<th scope="col">Talle</th>':'<th scope="col">Calibre</th>',"'Elegí tu talle'":"'Elegí el calibre'","'Elegí un talle para continuar'":"'Elegí el calibre para continuar'",
  "'Llegaste al stock disponible de este talle'":"'Llegaste al stock disponible de este calibre'","', talle '+ST.size":"', calibre '+ST.size","l:'Espalda'":"l:'Otra vista'"}};
Object.assign(window.MODA_COL_EXTRA2=window.MODA_COL_EXTRA2||{},{carey:['Carey','#7a4a26'],bordo:['Bordó','#6d1f2f'],plomo:['Gris plomo','#4b4f56'],incoloro:['Incoloro','#e4eef5'],fotogris:['Gris (se oscurece)','#5d646c'],miel:['Miel','#b07a2a']});

/* V27.80 · En el panel de la óptica se habla de «Calibre», no de «Talle» (encabezados, filtros y textos que vienen de la capa moda). */
(function(){if(window.__optCal)return;window.__optCal=1;
 const D=window.RAVE_DEMO||{};if(D.catalogo!=='optica'&&!/optic/i.test(D.id||''))return;
 const RX=/\b(T|t)alle(s?)\b/g,rep=t=>t.replace(RX,(m,T,s)=>(T==='T'?'Calibre':'calibre')+s);
 const fix=root=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>RX.test(n.nodeValue)?(RX.lastIndex=0,1):(RX.lastIndex=0,2)});const L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(n=>{n.nodeValue=rep(n.nodeValue);});
  root.querySelectorAll&&root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e=>['placeholder','title','aria-label'].forEach(a=>{const v=e.getAttribute(a);if(v&&/\b[Tt]alles?\b/.test(v))e.setAttribute(a,rep(v));}));};
 let q=0;const run=()=>{q=0;fix(document.getElementById('view'));fix(document.getElementById('side'));};
 const go=()=>{const mo=new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run);});['view','side'].forEach(i=>{const e=document.getElementById(i);e&&mo.observe(e,{childList:true,subtree:true,characterData:true});});run();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();
