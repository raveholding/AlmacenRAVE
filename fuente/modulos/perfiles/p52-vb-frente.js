/* ===== V27.65 · Demos VB: frente de la tienda online según el rubro =====
   La tienda pública (menú en el marco #pubframe) suma arriba un frente moderno hecho para cada rubro: barra con la marca,
   portada con título y colores del rubro, beneficios, «Comprá por categoría», «Lo más pedido» con botón Agregar (usa el
   carrito de siempre), «Cómo comprar» y pie con contacto. Abajo sigue la tienda de siempre (buscador, categorías, productos,
   carrito y pedido por WhatsApp): no se cambia ninguna función. Sólo en las demos de Vincular Business. */
(function(){
const D=(typeof window!=='undefined'&&(window.RAVE_DEMO||window.VBF_DEMO))||null;if(!D||typeof buildPubDoc!=='function')return;
/* V27.78 · un catálogo que no es de comercio (p. ej. gimnasio) viene de una capa de rubro con su propia elección de rubro y su propia web */
/* V27.84 · los sistemas de clientes distribuidores (capa distcli: membranas, motos) usan este frente con su propio tema */
if(D.catalogo&&!['almacen','carniceria','membranas','motos'].includes(D.catalogo))return;
const FAM=D.catalogo==='almacen'?'mostrador':D.catalogo==='carniceria'?'carniceria':D.canal==='may'?'distribuidora':'mayorista';
/* [color principal, color oscuro, ícono, etiqueta, título, bajada] */
const T={
 almacen:['#2F8F4E','#0F3A22','🛒','Almacén de barrio','Todo lo de todos los días, <em>a la vuelta de tu casa</em>','Almacén, lácteos, fiambres por kilo, bebidas y limpieza. Pedí por WhatsApp y retiralo o te lo llevamos.'],
 kiosco:['#E0457B','#4A0F2A','🍬','Kiosco y maxikiosco','Lo que se te antoja, <em>al paso</em>','Golosinas, bebidas frías, snacks y helados. Armá tu pedido y pasá a retirarlo sin hacer fila.'],
 verduleria:['#3FA34D','#123D1A','🥬','Verdulería y frutería','Fresco del día, <em>elegido a mano</em>','Frutas y verduras de estación por kilo. Pedí online, la elegimos fresca y te la llevamos.'],
 panaderia:['#C9792B','#3A2410','🥖','Panadería y confitería','Pan caliente, <em>todo el día</em>','Pan, facturas, medialunas y tortas por kilo. Encargá por WhatsApp y retirá sin hacer fila.'],
 repuestosm:['#D6452B','#3A120B','🔩','Repuestos y accesorios','El repuesto justo, <em>sin dar vueltas</em>','Filtros, aceites, frenos, baterías y accesorios para tu auto o moto. Consultá stock y precio al instante.'],
 parafernaliam:['#7C5CD6','#1E1440','🌿','Parafernalia y tabaquería','Todo para tu momento, <em>en un solo lugar</em>','Tabacos, papelillos, encendedores, pipas y accesorios. Pedí online y retirá en el local.'],
 ferreteria:['#F2A30F','#2A2112','🔧','Ferretería','Todo para tu obra, <em>en un solo lugar</em>','Herramientas, tornillería, electricidad, plomería y pintura. Consultá stock y precio al instante.'],
 libreria:['#2F6FDE','#0E2250','📚','Librería escolar y comercial','La lista del cole, <em>lista para retirar</em>','Útiles escolares, oficina, arte y fotocopias. Mandanos la lista y te la armamos.'],
 autoservicio:['#E03C31','#4A100C','🏪','Autoservicio','Tu compra completa, <em>sin vueltas</em>','Almacén, congelados, panadería, bebidas y bazar. Comprá online y retirá lista o te la llevamos.'],
 carniceria:['#B3263A','#3D0A13','🥩','Carnicería','Cortes frescos, <em>cortados al momento</em>','Vacuno, cerdo, pollo, achuras y todo para el asado. Precio por kilo, por cantidad y por caja.'],
 polleria:['#E39B1B','#4A2E06','🍗','Pollería','Pollo fresco, <em>trozado como quieras</em>','Pollo entero, trozados, elaborados y huevos de campo. Lo cortamos y pesamos al momento.'],
 pescaderia:['#1F7FAE','#082A3D','🐟','Pescadería','Del mar a tu mesa, <em>fresco cada día</em>','Pescados, mariscos y rebozados. Lo limpiamos y fileteamos sin cargo.'],
 granja:['#7A9A3A','#26330F','🐓','Granja','Productos de campo, <em>directo a tu casa</em>','Pollo de campo, huevos, quesos, miel y embutidos caseros.'],
 fiambreria:['#9B3B2E','#3A120C','🧀','Fiambrería y quesería','Picadas y fiambres, <em>cortados al momento</em>','Fiambres y quesos por kilo, picadas armadas y panificados.'],
 bebidas:['#1F5FD6','#0A1E47','🥤','Bebidas por mayor','Bebidas por mayor, <em>al mejor precio</em>','Gaseosas, aguas, cervezas, vinos y aperitivos por unidad, display, fardo o pallet.'],
 almacenm:['#2F8F4E','#0F3A22','🛒','Almacén por mayor','Almacén por mayor, <em>para tu negocio</em>','Yerba, azúcar, fideos, aceite, conservas y desayuno por bulto, con precio por cantidad.'],
 golosinas:['#E0457B','#4A0F2A','🍭','Golosinas por mayor','Golosinas por mayor, <em>para tu kiosco</em>','Alfajores, chocolates, caramelos y snacks por display y por caja.'],
 corralon:['#F59E0B','#2A1F0E','🧱','Corralón y ferretería','Todo para tu obra, <em>en un solo lugar</em>','Cemento, áridos, hierros, ladrillos, sanitarios y pisos. Precio por cantidad y entrega en obra.'],
 limpieza:['#1A9BB0','#07323A','🧴','Limpieza por mayor','Limpieza e higiene, <em>por bulto</em>','Lavandina, detergente, papel, perfumería e insumos con precio por cantidad.']};
T.fiambrerm=T.fiambreria;T.repuestos=T.repuestosm;T.parafernalia=T.parafernaliam;
T.membranas=['#0d9488','#06302C','🏠','Impermeabilización y construcción','Dos sucursales. <em>Todo para construir y proteger tu techo.</em>','Especialistas en impermeabilización, membranas y materiales para la construcción. Atención y distribución en Salta Capital.'];
T.motos=['#dc2626','#3A0B0B','🏍️','Distribuidor de repuestos de motos','El repuesto justo <em>para cada moto</em>','Transmisión, frenos, filtros, eléctrico, cubiertas y lubricantes para Honda, Yamaha, Motomel, Gilera, Corven, Zanella, Keller y Bajaj. Buscá por modelo, código o código alternativo.'];
T.textil=['#2F6FA8','#0D2540','🧵','Textil por mayor','Ropa de trabajo y básicos, <em>por docena y por fardo</em>','Remeras, buzos, pantalones, blanquería y mercería con precio por cantidad.'];
T.representante=['#5B6B8C','#161C2E','🤝','Representante de marcas','Tus marcas de siempre, <em>en tu zona</em>','Pedidos para comercios con precio por cantidad, entrega y cuenta corriente.'];
const DEF={mostrador:'almacen',carniceria:'carniceria',mayorista:'bebidas',distribuidora:'bebidas'}[FAM];
const BEN={mostrador:[['🛍️','Retiro en el local','Sin cargo y sin fila'],['🛵','Envío a domicilio','Te lo llevamos en el día'],['💳','Todos los medios','Efectivo, débito, crédito, QR y transferencia'],['⭐','Club de clientes','Sumá puntos en cada compra']],
 carniceria:[['🔪','Cortado al momento','Como lo pidas, sin cargo'],['⚖️','Precio por kilo','Con balanza a la vista'],['🛵','Envío a domicilio','Te lo llevamos en el día'],['⭐','Club de clientes','Sumá puntos en cada compra']],
 mayorista:[['📦','Precio por cantidad','Display, fardo y pallet'],['🧾','Factura A y B','Para tu negocio'],['🚚','Entrega a comercios','Coordinamos por WhatsApp'],['💳','Cuenta corriente','Para clientes habituales']],
 distribuidora:[['📦','Precio por bulto','Display, fardo y pallet'],['🧑‍💼','Preventista','Te visitamos con el pedido'],['🚚','Reparto programado','Hoja de ruta por zona'],['💳','Cuenta corriente','Para comercios habituales']]}[FAM];
window.vbFrenteProds=function(){try{const R={};(S.rubros||[]).forEach(r=>{R[r.id]=r.name;});return S.products.map(p=>({id:p.id,name:p.name,price:p.price,unit:p.unit,cat:R[p.rubro]||''}));}catch(e){return[];}};
window.vbFrenteCfg=function(){let k=window.VBF_RUBRO||(T[D.catalogo]?D.catalogo:'');if(!k)try{k=localStorage.getItem('vbr.rubro')||'';}catch(e){}if(!T[k])k=DEF;const t=T[k];const tn=(typeof S==='object'&&S&&S.tenant)||{};
 return{k,acc:t[0],dark:t[1],ic:t[2],kick:t[3],h1:t[4],sub:t[5],ben:window.VBF_BEN||(k==='corralon'?[['🚚','Entrega en obra','Con camión propio'],['📦','Precio por cantidad','Por bolsa, pallet y metro'],['🧾','Factura A y B','Para empresas y constructores'],['💳','Cuenta corriente','Para clientes habituales']]:BEN),may:FAM==='mayorista'||FAM==='distribuidora',
  name:tn.name||D.nombre,slogan:tn.slogan||'',addr:tn.address||'',phone:tn.phone||'',wa:String(tn.wa||'').replace(/\D/g,''),suc:window.VBF_SUC?window.VBF_SUC():null,sinEdad:k==='membranas'||k==='motos'};};
/* lo que corre dentro de la tienda */
const FRONT=function(){
 var P=window.parent,C;try{C=P.vbFrenteCfg();}catch(e){return;}if(!C)return;
 var d=document;function q(s,r){return(r||d).querySelector(s);}function qa(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s));}
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function money(n){return '$ '+Math.round(n).toLocaleString('es-AR');}
 var PR=null;function prod(id){if(!PR){PR={};try{(P.vbFrenteProds()||[]).forEach(function(p){PR[p.id]=p;});}catch(e){}}return PR[id];}
 function pn(f){var p=prod(f.dataset.id);return p?p.name:(f.dataset.name||'');}
 function pp(f){var p=prod(f.dataset.id);return p?{v:p.price/100,kg:p.unit==='kg'}:{v:+f.dataset.price||0,kg:f.dataset.u==='kg'};}
 var EM=[[/yerba|mate/,'🧉'],[/az[uú]car/,'🍬'],[/fideo/,'🍝'],[/arroz/,'🍚'],[/harina/,'🌾'],[/aceite/,'🫒'],[/leche/,'🥛'],[/yogur/,'🥛'],[/manteca/,'🧈'],[/caf[eé]/,'☕'],[/t[eé] /,'🍵'],[/cola|lima|naranja|gaseosa/,'🥤'],[/agua|soda/,'💧'],[/cervez/,'🍺'],[/vino|fernet|sidra/,'🍷'],[/alfajor/,'🍫'],[/chicle|caramel|chupet|pastill/,'🍬'],[/papas/,'🍟'],[/man[ií]/,'🥜'],[/galletit|oblea/,'🍪'],[/helad|palito|cono|bomb[oó]n/,'🍦'],[/pila/,'🔋'],[/encendedor/,'🔥'],[/lavandina|detergente|desinfect/,'🧴'],[/jab[oó]n|shampoo/,'🧼'],[/papel|rollo|servillet/,'🧻'],[/pasta dental/,'🪥'],[/martillo/,'🔨'],[/destornill|llave/,'🔧'],[/taladro|mecha/,'🛠️'],[/clavo|tornill|tarugo|bul[oó]n/,'🔩'],[/cable|tomacorr|l[aá]mpara|zapatilla/,'💡'],[/ca[nñ]o|codo|canilla/,'🚰'],[/pintura|esmalte|rodillo|pincel/,'🎨'],[/cuaderno|repuesto|resma/,'📒'],[/l[aá]piz|birome|resaltad/,'✏️'],[/manzana/,'🍎'],[/banana/,'🍌'],[/naranja|mandarina/,'🍊'],[/pera/,'🍐'],[/lim[oó]n/,'🍋'],[/frutilla/,'🍓'],[/palta/,'🥑'],[/papa/,'🥔'],[/cebolla/,'🧅'],[/tomate/,'🍅'],[/zanahoria/,'🥕'],[/zapallo/,'🎃'],[/morr[oó]n/,'🫑'],[/ajo/,'🧄'],[/lechuga|acelga|espinaca|perejil|albahaca/,'🥬'],[/huevo/,'🥚'],[/queso|ricota/,'🧀'],[/jam[oó]n|salame|fiambre|mortadela|paleta|bondiola|lomito/,'🥓'],[/pan|baguette|medialuna|factura|bud[ií]n/,'🥐'],[/vacun|carne/,'🥩'],[/cerdo/,'🐖'],[/pollo|poller|ave/,'🍗'],[/pesc|marisc/,'🐟'],[/achura|embutid/,'🌭'],[/elaborad|hamburg/,'🍔'],[/parrill|carb/,'🔥'],[/cervez/,'🍺'],[/vino|aperit/,'🍷'],[/jugo|energ/,'🧃'],[/gaseos|bebida|agua/,'🥤'],[/l[aá]cte|queso/,'🧀'],[/fiambre/,'🥓'],[/picada/,'🍱'],[/panader|panific/,'🥖'],[/kiosco|golosin|caramel/,'🍬'],[/alfajor|chocolat/,'🍫'],[/galletit/,'🍪'],[/snack/,'🍿'],[/helad/,'🍦'],[/limpiez|hogar/,'🧴'],[/perfum|higien/,'🧼'],[/papel/,'🧻'],[/ropa/,'👕'],[/insumo/,'🧤'],[/fruta/,'🍎'],[/verdura/,'🥕'],[/hoja|arom/,'🥬'],[/huevo/,'🥚'],[/herramient/,'🔨'],[/tornill|fijac/,'🔩'],[/electric/,'💡'],[/plomer/,'🚰'],[/pintur/,'🎨'],[/escolar/,'✏️'],[/oficina/,'📎'],[/arte|manualid/,'🖍️'],[/fotocop|impresi/,'🖨️'],[/congelad/,'❄️'],[/bazar/,'🍽️'],[/infusi/,'🧉'],[/seco/,'🍝'],[/aceite|aderez/,'🫒'],[/conserva/,'🥫'],[/desayun/,'☕'],[/campo|granja/,'🌾'],[/rebozad/,'🍤'],[/varios/,'🔋'],[/cement|cal|adhesiv/,'🧱'],[/[aá]rido/,'⛏️'],[/hierro|malla/,'🏗️'],[/ladrillo|bloque/,'🧱'],[/piso|revestim/,'🔲'],[/sanitar|grifer/,'🚿'],[/madera/,'🪵'],[/techo|chapa/,'🏠'],[/almac/,'🛒']];
 var EMC=EM.slice(EM.map(function(x){return String(x[0]);}).indexOf('/vacun|carne/'));
 if(C.suc){EMC=[];EM=[[/mantenimiento/,'🧰'],[/ferreter/,'🔩'],[/herramienta/,'🛠️'],[/ladrillo|bloque|materiales/,'🧱'],[/cemento|cal |pegamento|yeso|revestimiento/,'🏗️'],[/hierro|malla|chapa|babeta/,'⛓️'],[/candado|cerradura/,'🔒'],[/carretilla|pala/,'🚧'],[/soplete|garrafa/,'🔥'],[/pincel|rodillo|l[aá]tex|pintura|enduido/,'🎨'],[/sellador|silicona|masilla|espuma/,'🧴'],[/membrana l|hidr[oó]fugo|impermeabilizante|imprimaci|fijador/,'🪣'],[/membrana|cinta asf/,'🏠'],[/cinta/,'🩹'],[/amoladora|esp[aá]tula|cuchilla|trincheta/,'🛠️'],[/embudo/,'🚰']].concat(EM);}
 function emo(t,L){t=String(t).toLowerCase();L=L||EM;for(var i=0;i<L.length;i++)if(L[i][0].test(t))return L[i][1];return C.ic;}
 function go(el){if(el)window.scrollTo({top:el.getBoundingClientRect().top+window.pageYOffset-70,behavior:'smooth'});}
 var root=d.documentElement;root.style.setProperty('--fx-acc',C.acc);root.style.setProperty('--fx-dark',C.dark);root.classList.add('vbfx');
 /* la tienda de las demos abre en CLARO (el iframe no tiene almacenamiento): se usa el mismo botón ☀️/🌙 de la tienda */
 var lt=0,ltT=setInterval(function(){var tb=q('#theme-btn');if(tb||++lt>30){clearInterval(ltT);if(tb&&root.getAttribute('data-theme')!=='light')tb.click();}},100);
 /* dos sucursales: catálogo propio y pedido con la sucursal */
 var SU='',elegir=function(){};
 function sucursales(box,chips){var cat=C.suc.cat,nom=function(t){return String(t||'').replace(/\s+/g,' ').trim();};
  var chipN=function(b){var c=b.cloneNode(true);qa('.chip-count,.v3-em',c).forEach(function(x){x.remove();});return nom(c.textContent);};
  var esta=function(n){return !SU||!cat[n]||cat[n].indexOf(SU)>=0;},propia=function(n){return !!SU&&!!cat[n]&&cat[n].length===1&&cat[n][0]===SU;};
  elegir=function(id){SU=id;var all=q('#cat-filter .cat-chip');if(all)all.click();
   qa('#cat-filter .cat-chip').slice(1).forEach(function(b){var n=chipN(b);b.classList.toggle('fx-off',!esta(n));b.style.order=propia(n)?'-1':'';});if(all)all.style.order='-2';
   qa('.section').forEach(function(x){var h=q('.section-head h2',x),n=nom(h&&h.textContent);x.classList.toggle('fx-off',!esta(n));x.style.order=propia(n)?'-1':'';});
   qa('[data-chip]',box).forEach(function(b){var c=chips[+b.dataset.chip],n=c?chipN(c):'';b.classList.toggle('fx-off',!esta(n));b.style.order=propia(n)?'-1':'';});
   var n=0;Object.keys(C.suc.prod).forEach(function(k){if((!SU||C.suc.prod[k].indexOf(SU)>=0)&&q('[data-id="'+k+'"]'))n++;});var cc=all&&q('.chip-count',all);if(cc)cc.textContent=n;
   qa('.fx-sel [data-suc]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.suc===SU?'true':'false');});
   var s=C.suc.L.filter(function(x){return x.id===SU;})[0],l=q('.fx-sl');if(l)l.textContent=s?'Estás comprando en '+s.lugar+': '+s.esp+'.':'';};
  /* el pedido sale con la sucursal; si es de las dos, dice qué va en cada una */
  var _o=window.open;window.open=function(u){var x=arguments;try{var m=/^https:\/\/wa\.me\/(\d+)\?text=([\s\S]*)$/.exec(String(u||''));var it=window.RAVE_CART&&window.RAVE_CART.items?window.RAVE_CART.items():{};var ids=Object.keys(it);
    if(m&&m[1]===C.wa&&ids.length&&/Quiero hacer este pedido/.test(decodeURIComponent(m[2]))){var G={};ids.forEach(function(k){var id=(it[k]&&it[k].id)||k,p=prod(id),L=C.suc.prod[id]||[];var s=SU&&(!L.length||L.indexOf(SU)>=0)?SU:(L[0]||C.suc.L[0].id);(G[s]=G[s]||[]).push(p?p.name:id);});
     var S1=C.suc.L.filter(function(s){return G[s.id];}),t='\n\n📍 '+(S1.length===1?'Sucursal: '+S1[0].lugar:'Pedido para las dos sucursales:\n'+S1.map(function(s){return s.lugar+': '+G[s.id].join(', ');}).join('\n'));
     x=[ 'https://wa.me/'+(S1.length===1&&S1[0].wa?S1[0].wa:m[1])+'?text='+encodeURIComponent(decodeURIComponent(m[2])+t) ].concat([].slice.call(arguments,1));}}catch(e){}return _o.apply(window,x);};}
 function build(){if(q('#vbfx'))return;var sheet=q('.sheet');var tb=q('#toolbar');if(!sheet||!tb)return;
  var wa=C.wa?'https://wa.me/'+C.wa+'?text='+encodeURIComponent('Hola '+C.name+', quiero hacer un pedido'):'';
  var chips=qa('#cat-filter .cat-chip').slice(1);
  var feats=qa('.featured[data-id], .card[data-id]').slice(0,8);
  var imgOf=function(el){var i=q('img',el);var s=i?i.getAttribute('src'):'';return /^data:image\/svg/.test(s)?'':s;};
  var tile=function(f){var p=prod(f.dataset.id)||{};var e=emo(p.name||f.dataset.name||'');if(e===C.ic)e=emo(p.cat||'');return '<span class="fx-tile">'+e+'</span>';};
  var h='<div id="vbfx">'
   +'<nav class="fx-bar"><div class="fx-in"><b class="fx-brand"><span>'+C.ic+'</span>'+esc(C.name)+'</b><span class="fx-links"><a href="#" data-go="cats">Categorías</a><a href="#" data-go="best">'+(C.may?'Más pedidos':'Lo más pedido')+'</a><a href="#" data-go="shop">'+(C.may?'Lista de precios':'Productos')+'</a><a href="#" data-go="how">Cómo comprar</a></span><span class="fx-tools"><button type="button" class="fx-ib" data-px="#share-menu" aria-label="Compartir">🔗</button><button type="button" class="fx-ib" data-px="#theme-btn" aria-label="Tema">🌓</button><button type="button" class="fx-cart" data-cart>🛒 <span>Pedido</span></button></span></div></nav>'
   +'<header class="fx-hero"><div class="fx-in fx-hg"><div><p class="fx-k">'+esc(C.kick)+(C.addr?' · '+esc(C.addr.split(',')[1]||C.addr):'')+'</p><h1>'+C.h1+'</h1><p class="fx-s">'+esc(C.sub)+'</p>'
   +'<div class="fx-cta">'+(C.suc?C.suc.L.map(function(s,i){return '<a href="#" class="'+(i?'fx-b2':'fx-b1')+'" data-suc="'+esc(s.id)+'">'+esc(s.btn)+' · '+esc(s.lugar)+'</a>';}).join('')+(wa?'<a class="fx-b2" target="_blank" rel="noopener" href="'+wa+'">WhatsApp</a>':'')+'</div></div>':'<a href="#" class="fx-b1" data-go="shop">'+(C.may?'Ver lista de precios':'Ver productos')+' →</a>'+(wa?'<a class="fx-b2" target="_blank" rel="noopener" href="'+wa+'">Pedir por WhatsApp</a>':'')+'</div></div>')
   +'<div class="fx-art" aria-hidden="true">'+feats.slice(0,3).map(function(f,i){var s=imgOf(f);return '<div class="fx-pic p'+i+'">'+(s?'<img src="'+s+'" alt="">':tile(f))+'<b>'+esc(pn(f))+'</b></div>';}).join('')+'</div></div></header>'
   +(C.suc?'<section class="fx-sec fx-sucs" id="fx-sucs"><div class="fx-in"><h2>Las dos sucursales</h2><div class="fx-sg">'+C.suc.L.map(function(s){return '<article><div class="fx-sh"><span aria-hidden="true">'+esc(s.ic)+'</span><div><small>'+esc(s.n)+'</small><h3>'+esc(s.lugar)+'</h3></div></div><p><b>'+esc(s.esp)+'</b></p><ul>'+s.items.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul><p class="fx-sd">'+(s.dir?'📍 '+esc(s.dir):'')+(s.tel?'<br>📞 '+esc(s.tel):'')+'</p><a href="#" class="fx-sb" data-suc="'+esc(s.id)+'">'+esc(s.btn)+' →</a></article>';}).join('')+'</div></div></section>':'')
   +'<section class="fx-ben"><div class="fx-in">'+C.ben.map(function(b){return '<div><span>'+b[0]+'</span><b>'+esc(b[1])+'</b><small>'+esc(b[2])+'</small></div>';}).join('')+'</div></section>'
   +(chips.length?'<section class="fx-sec" id="fx-cats"><div class="fx-in"><h2>Comprá por categoría</h2><div class="fx-cats">'+chips.map(function(b,i){var em=q('.v3-em',b);var n=q('.chip-count',b);var t=b.textContent.replace(n?n.textContent:'','').replace(em?em.textContent:'','').trim();return '<button type="button" data-chip="'+i+'"><span>'+emo(t,typeof EMC!=='undefined'?EMC.concat(EM):EM)+'</span><b>'+esc(t)+'</b><small>'+(n?n.textContent+' productos':'')+'</small></button>';}).join('')+'</div></div></section>':'')
   +(feats.length?'<section class="fx-sec" id="fx-best"><div class="fx-in"><h2>'+(C.may?'Lo más pedido por los comercios':'Lo más pedido')+'</h2><div class="fx-best">'+feats.map(function(f,i){var s=imgOf(f);var pr=pp(f);return '<article><div class="fx-im">'+(s?'<img src="'+s+'" alt="" loading="lazy">':tile(f))+'</div><b>'+esc(pn(f))+'</b><div class="fx-pr"><span>'+(pr.v?money(pr.v)+(pr.kg?' <small>/kg</small>':''):'')+'</span><button type="button" data-add="'+i+'">Agregar</button></div></article>';}).join('')+'</div></div></section>':'')
   +'<section class="fx-sec" id="fx-how"><div class="fx-in"><h2>Cómo comprar</h2><ol class="fx-how"><li><b>Elegí</b><span>Sumá productos al pedido desde la tienda.</span></li><li><b>Enviá</b><span>Te llega el pedido por WhatsApp y te confirmamos stock'+(C.may?', precio por cantidad':'')+' y entrega.</span></li><li><b>Retirá o recibí</b><span>Pasá a buscarlo o te lo llevamos. Pagás como prefieras.</span></li></ol></div></section>'
   +'<div class="fx-in fx-shop-h" id="fx-shop"><h2>'+(C.may?'Lista de precios':'Todos los productos')+'</h2>'+(C.suc?'<div class="fx-sel" role="group" aria-label="Sucursal">'+[{id:'',lugar:'Las dos'}].concat(C.suc.L).map(function(s){return '<button type="button" data-suc="'+esc(s.id)+'" aria-pressed="'+(s.id?'false':'true')+'">'+esc(s.lugar)+'</button>';}).join('')+'</div><p class="fx-sl" role="status"></p>':'')+'</div></div>';
  sheet.insertAdjacentHTML('afterbegin',h);var box=q('#vbfx');root.classList.add('fxr');var sh=q('#fx-shop');if(sh&&tb.parentNode)tb.parentNode.insertBefore(sh,tb);
  var foot='<footer class="fx-foot"><div class="fx-in"><div><b>'+C.ic+' '+esc(C.name)+'</b><p>'+esc(C.slogan)+'</p></div><div><b>Contacto</b><p>'+esc(C.addr)+(C.phone?'<br>'+esc(C.phone):'')+'</p>'+(wa?'<a target="_blank" rel="noopener" href="'+wa+'">WhatsApp</a>':'')+'</div><div><b>Medios de pago</b><p>Efectivo · Débito · Crédito · QR · Transferencia</p></div></div><p class="fx-vb">Tienda online hecha con el Sistema VB · Vincular Business</p></footer>';
  sheet.insertAdjacentHTML('beforeend',foot);
  if(C.suc){sucursales(box,chips);
   /* mientras un artículo no tiene foto: un dibujo de lo que es, en lugar de la canasta */
   var nd=0,td=setInterval(function(){qa('.section [data-id] img').forEach(function(i){if(i.dataset.fx||!/^data:image\/svg/.test(i.getAttribute('src')||''))return;var c=i.closest('[data-id]'),e=emo(pn(c));i.dataset.fx=1;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="47" font-size="42" text-anchor="middle">'+e+'</text></svg>');});if(++nd>20)clearInterval(td);},300);}
  root.addEventListener('click',function(e){var a=e.target.closest('[data-suc]');if(!a||!C.suc)return;e.preventDefault();elegir(a.dataset.suc);go(q('#fx-shop'));});
  box.addEventListener('click',function(e){var a=e.target.closest('[data-go],[data-chip],[data-add],[data-px],[data-cart]');if(!a)return;e.preventDefault();
   if(a.dataset.go)return go(a.dataset.go==='shop'?q('#fx-shop'):q('#fx-'+a.dataset.go));
   if(a.dataset.chip!==undefined){var b=chips[+a.dataset.chip];if(b)b.click();return go(q('#fx-shop'));}
   if(a.dataset.px){var t=q(a.dataset.px);if(t)t.click();return;}
   if(a.hasAttribute('data-cart')){var c=q('#cart-bar');if(c)c.click();return;}
   if(a.dataset.add!==undefined){var f=feats[+a.dataset.add];var plus=f&&qa('.qty-row button',f).pop();if(plus){plus.click();a.textContent='✓ Agregado';setTimeout(function(){a.textContent='Agregar';},1400);}else{go(f);}}});}
 if(C.sinEdad){var ne=0,te=setInterval(function(){qa('.v3-small,.foot-legal').forEach(function(p){if(/menores de 18|under 18/i.test(p.textContent))p.hidden=true;});if(++ne>20)clearInterval(te);},300);}
 var n2=0,t2=setInterval(function(){var b=q('.ib-t');if(b&&/RAVE/.test(b.textContent)){b.textContent=b.textContent.replace(/RAVE/g,C.name);clearInterval(t2);}else if(++n2>60)clearInterval(t2);},300);
 var n=0,t=setInterval(function(){build();if(q('#vbfx')||++n>40){root.classList.add('fxr');clearInterval(t);}},150);
};
const CSS=`html:not(.fxr) body{opacity:0;animation:fxshow 0s 1.6s forwards}@keyframes fxshow{to{opacity:1}}html.vbfx,html.vbfx body{overflow-x:clip}html.vbfx .sheet>header,html.vbfx .sheet>.pitch{display:none!important}
#vbfx h1,#vbfx h2,#vbfx p,.fx-foot p{text-align:left}
#vbfx,.fx-foot{text-align:left;width:100vw;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);overflow-x:clip;--fx-ink:#0F1115;font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.fx-in{max-width:1180px;margin:0 auto;padding:0 20px}
.fx-bar{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border-bottom:1px solid rgba(0,0,0,.08);color:#111}
.fx-bar .fx-in{display:flex;align-items:center;gap:18px;min-height:62px}.fx-brand{display:flex;gap:8px;align-items:center;font-size:18px;font-weight:800;letter-spacing:-.02em}
.fx-links{display:flex;gap:22px;margin-left:auto}.fx-links a{color:#333;text-decoration:none;font-weight:600;font-size:14.5px}.fx-links a:hover{color:var(--fx-acc)}
.fx-tools{display:flex;gap:8px;align-items:center}.fx-ib{width:38px;height:38px;border-radius:12px;border:1px solid #e3e3e3;background:#fff;cursor:pointer;font-size:16px;color:#111}
.fx-cart{height:38px;padding:0 14px;border-radius:12px;border:0;background:var(--fx-acc);color:#fff;font-weight:700;cursor:pointer;font:inherit;font-weight:700}
.fx-hero{background:radial-gradient(120% 140% at 90% 10%,var(--fx-acc) 0%,var(--fx-dark) 58%,#08090b 100%);color:#fff;padding:56px 0 64px}
.fx-hg{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}
.fx-k{margin:0 0 12px;font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.fx-hero h1{margin:0;font-size:clamp(34px,5vw,58px);line-height:1.03;font-weight:800;letter-spacing:-.035em;color:#fff}.fx-hero h1 em{font-style:normal;color:#fff;opacity:.78}
.fx-s{font-size:17px;line-height:1.55;max-width:46ch;opacity:.9;margin:18px 0 26px}
.fx-cta{display:flex;flex-wrap:wrap;gap:12px}.fx-cta a{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:14px;font-weight:700;text-decoration:none}
.fx-b1{background:#fff;color:#111}.fx-b2{border:1.5px solid rgba(255,255,255,.55);color:#fff}
.fx-art{position:relative;height:340px;overflow:hidden;border-radius:24px}.fx-pic{position:absolute;width:190px;border-radius:22px;background:#fff;color:#111;padding:10px 10px 12px;box-shadow:0 30px 60px rgba(0,0,0,.35);display:grid;gap:8px}
.fx-pic img,.fx-pic span{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;display:grid;place-items:center;font-size:64px;background:#f3f3f3}.fx-pic b{font-size:13.5px;padding:0 4px}
.fx-pic.p0{left:4%;top:20px;transform:rotate(-6deg)}.fx-pic.p1{left:38%;top:0;transform:rotate(4deg);z-index:2}.fx-pic.p2{left:22%;top:150px;transform:rotate(-1deg);z-index:3}
.fx-ben{background:#fff;color:#111;border-bottom:1px solid #eee}.fx-ben .fx-in{display:grid;grid-template-columns:repeat(4,1fr);gap:0}
.fx-ben div{display:grid;grid-template-columns:auto 1fr;column-gap:12px;padding:20px 12px;align-items:center}.fx-ben span{grid-row:span 2;font-size:26px}.fx-ben b{font-size:15px}.fx-ben small{color:#666;font-size:13px}
.fx-sec{background:#F7F6F3;color:#111;padding:44px 0 8px}.fx-sec h2{font-size:clamp(24px,3vw,32px);font-weight:800;letter-spacing:-.025em;margin:0 0 18px;color:#111}
.fx-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.fx-cats button{font:inherit;text-align:left;display:grid;gap:4px;padding:18px 16px;border-radius:18px;border:1px solid #e6e3dc;background:#fff;cursor:pointer;color:#111;transition:transform .15s,border-color .15s}
.fx-cats button:hover{transform:translateY(-2px);border-color:var(--fx-acc)}.fx-cats span{font-size:30px}.fx-cats b{font-size:15.5px}.fx-cats small{color:#777;font-size:12.5px}
.fx-best{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;padding-bottom:20px}
.fx-best article{background:#fff;border:1px solid #e6e3dc;border-radius:20px;padding:10px 10px 14px;display:grid;gap:10px}
.fx-tile{display:grid!important;place-items:center;width:100%;height:100%;font-size:64px;background:radial-gradient(circle at 30% 25%,#fff 0%,color-mix(in srgb,var(--fx-acc) 22%,#fff) 70%)}
.fx-im{aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#f1efe9;display:grid;place-items:center;font-size:56px}.fx-im img{width:100%;height:100%;object-fit:cover}
.fx-best b{font-size:14.5px;line-height:1.3;padding:0 4px;min-height:38px}.fx-pr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 4px}
.fx-pr span{font-weight:800;font-size:17px}.fx-pr button{font:inherit;font-weight:700;border:0;border-radius:12px;padding:9px 14px;background:var(--fx-acc);color:#fff;cursor:pointer}
.fx-how{list-style:none;padding:0 0 24px;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;counter-reset:n}
.fx-how li{background:#fff;border:1px solid #e6e3dc;border-radius:20px;padding:20px;display:grid;gap:6px;counter-increment:n}
.fx-how li::before{content:counter(n);width:34px;height:34px;border-radius:50%;background:var(--fx-acc);color:#fff;display:grid;place-items:center;font-weight:800}.fx-how span{color:#555;font-size:14px;line-height:1.45}
.fx-shop-h{padding:30px 16px 0;box-sizing:border-box}.fx-shop-h h2{font-size:clamp(22px,2.6vw,28px);font-weight:800;letter-spacing:-.02em;margin:0 0 6px}
.fx-foot{background:#0B0B0D;color:#d4d4d8;padding:40px 0 90px;margin-top:30px}.fx-foot .fx-in{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:24px}
.fx-foot b{color:#fff;font-size:15px}.fx-foot p{margin:6px 0;font-size:14px;line-height:1.5;color:#a1a1aa}.fx-foot a{color:#fff;font-weight:700}.fx-vb{text-align:center;font-size:12.5px!important;margin-top:26px!important}
html.vbfx .cat-chip.active{background:var(--fx-acc)!important;border-color:var(--fx-acc)!important;color:#fff!important}
@media (max-width:860px){.fx-links{display:none}.fx-hg{grid-template-columns:1fr}.fx-art{height:230px;margin-top:6px}.fx-pic{width:140px}.fx-pic span{font-size:44px}.fx-pic.p1{left:46%}.fx-pic.p2{top:96px;left:18%}
 .fx-ben .fx-in{grid-template-columns:repeat(2,1fr)}.fx-how{grid-template-columns:1fr}.fx-foot .fx-in{grid-template-columns:1fr}.fx-hero{padding:34px 0 40px}.fx-brand{font-size:16px}.fx-cart span{display:none}}html[data-theme=dark] .fx-bar{background:rgba(18,18,20,.92);border-bottom-color:rgba(255,255,255,.08);color:#f3f3f5}
html[data-theme=dark] .fx-links a{color:#d4d4d8}
html[data-theme=dark] .fx-ib{background:#1d1d21;border-color:#34343a;color:#f3f3f5}
html[data-theme=dark] .fx-ben{background:#141416;color:#f3f3f5;border-bottom-color:#26262b}html[data-theme=dark] .fx-ben small{color:#a1a1aa}
html[data-theme=dark] .fx-sec{background:#0f0f11;color:#f3f3f5}html[data-theme=dark] .fx-sec h2,html[data-theme=dark] .fx-shop-h h2{color:#f3f3f5}
html[data-theme=dark] .fx-cats button,html[data-theme=dark] .fx-best article,html[data-theme=dark] .fx-how li{background:#1a1a1e;border-color:#2e2e34;color:#f3f3f5}
html[data-theme=dark] .fx-cats small,html[data-theme=dark] .fx-how span{color:#a9a9b2}
html[data-theme=dark] .fx-best article b,html[data-theme=dark] .fx-pr span{color:#f3f3f5}
html[data-theme=dark] .fx-im{background:#232328}
.fx-sg{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding-bottom:30px}.fx-sg article{background:#fff;border:1px solid #e6e3dc;border-radius:22px;padding:24px;display:flex;flex-direction:column;gap:12px}.fx-sh{display:flex;gap:14px;align-items:center}.fx-sh>span{width:60px;height:60px;border-radius:16px;display:grid;place-items:center;font-size:32px;background:color-mix(in srgb,var(--fx-acc) 16%,#fff)}.fx-sh small{color:#5b5b5b;font-size:13px;font-weight:600}.fx-sh h3{margin:0;font-size:23px;font-weight:800;letter-spacing:-.02em;color:inherit}.fx-sg p{margin:0}.fx-sg ul{margin:0;padding-left:20px;display:grid;gap:6px;font-size:15px;line-height:1.4;text-align:left}.fx-sg li::marker{color:var(--fx-acc)}.fx-sd{color:#555;font-size:14px;line-height:1.6}.fx-sb{margin-top:auto;display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 16px;border-radius:14px;background:color-mix(in srgb,var(--fx-acc) 82%,#000);color:#fff!important;font-weight:700;text-decoration:none;text-align:center}.fx-sel{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}.fx-sel button{min-height:44px;padding:0 18px;border-radius:12px;border:1px solid #cfcabf;background:#fff;color:#111;font:inherit;font-weight:700;cursor:pointer}.fx-sel button[aria-pressed=true]{background:color-mix(in srgb,var(--fx-acc) 82%,#000);border-color:transparent;color:#fff}.fx-sl{margin:6px 0 0!important;font-size:14px;color:#555;min-height:1.3em}html.vbfx.vbfx .fx-off.fx-off{display:none!important}html[data-theme=dark] .fx-sg article,html[data-theme=dark] .fx-sel button[aria-pressed=false]{background:#1a1a1e;border-color:#2e2e34;color:#f3f3f5}html[data-theme=dark] :is(.fx-sh small,.fx-sd,.fx-sl){color:#a9a9b2}html[data-theme=dark] .fx-sh>span{background:color-mix(in srgb,var(--fx-acc) 28%,#1a1a1e)}@media (max-width:860px){.fx-sg{grid-template-columns:1fr}.fx-sg article{padding:18px}}
html[data-theme=dark] .fx-tile{background:radial-gradient(circle at 30% 25%,#2c2c32 0%,color-mix(in srgb,var(--fx-acc) 30%,#1a1a1e) 70%)}
@media (max-width:860px){.fx-how{gap:8px;padding-bottom:16px}.fx-how li{grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:12px;row-gap:0;align-items:center;padding:12px 14px;border-radius:14px}.fx-how li::before{grid-row:span 2;width:30px;height:30px}.fx-how li b{align-self:end}.fx-how li span{font-size:13px}.fx-sec{padding:28px 0 4px}.fx-ib{font-size:18px}}`;
const CSS2=`
html.vbfx{--gold:var(--fx-acc)!important;--gold-deep:var(--fx-acc)!important;--gold-hover:var(--fx-acc)!important;--gold-ink:var(--fx-acc)!important;--on-gold:#fff!important;--promo:var(--fx-acc)!important;--cream:#F7F6F3!important;--card-bg:#fff!important;--raise:#fff!important;--ink:#14151a!important;--muted:#62646c!important;--line:#e6e3dc!important;--glass:rgba(247,246,243,.92)!important}
html.vbfx[data-theme=dark]{--cream:#0f0f11!important;--card-bg:#1a1a1e!important;--raise:#1a1a1e!important;--ink:#f3f3f5!important;--muted:#a9a9b2!important;--line:#2e2e34!important;--glass:rgba(15,15,17,.92)!important;--charcoal-2:#1a1a1e!important}
html.vbfx body{background:var(--cream)!important;font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}
html.vbfx .sheet{max-width:1180px!important;width:100%;margin:0 auto!important;padding:0 20px!important;box-sizing:border-box;background:transparent!important;box-shadow:none!important;border:0!important}
html.vbfx .sheet :is(h1,h2,h3,h4,.row-name,.name,button,input,p,span,b,a,small,div){font-family:inherit}
html.vbfx .fx-shop-h{padding:44px 0 4px!important;max-width:none!important}
html.vbfx #toolbar{position:static!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:0!important;padding:6px 0 10px!important;margin:0!important;max-width:none!important}
html.vbfx #search-input{border-radius:14px!important;border:1px solid var(--line)!important;background:var(--card-bg)!important;color:var(--ink)!important;height:50px;font-size:15px!important}
html.vbfx .cat-chip{border-radius:999px!important;border:1px solid var(--line)!important;background:var(--card-bg)!important;color:var(--ink)!important;font-weight:700!important}
html.vbfx .promo-banner{margin:26px 0 0!important;border:1px solid color-mix(in srgb,var(--fx-acc) 45%,transparent)!important;background:color-mix(in srgb,var(--fx-acc) 10%,var(--card-bg))!important;border-radius:16px!important;color:var(--ink)!important;padding:14px 18px!important}
html.vbfx .promo-banner *{color:var(--ink)!important;text-decoration-color:var(--fx-acc)!important}
html.vbfx #catalogo-menu{display:grid;gap:34px;padding:10px 0 20px;margin:0!important}
html.vbfx .section{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px;align-items:start;background:transparent!important;border:0!important;box-shadow:none!important;margin:0!important;padding:0!important;overflow:visible!important;border-radius:0!important}
html.vbfx .section-bar,html.vbfx .section-head hr{display:none!important}
html.vbfx .section-head{grid-column:1/-1;padding:0!important;margin:0!important;border:0!important;background:none!important}
html.vbfx .section-head h2{font-size:clamp(21px,2.4vw,26px)!important;font-weight:800!important;letter-spacing:-.02em!important;color:var(--ink)!important;margin:0!important;text-align:left!important}
html.vbfx .rows{display:contents!important;columns:auto!important}
html.vbfx .section .grid{display:contents!important}
html.vbfx .section .row,html.vbfx .section .featured,html.vbfx .section .card{display:grid!important;grid-template-columns:64px minmax(0,1fr)!important;width:auto!important;min-width:0!important;height:auto!important;text-align:left!important;grid-template-areas:"th nm" "th sb" "th pr" "gr gr" "q q";column-gap:14px;row-gap:4px;align-content:start;align-items:center;background:var(--card-bg)!important;border:1px solid var(--line)!important;border-radius:18px!important;padding:14px!important;margin:0!important;box-shadow:none!important;position:relative;transition:border-color .15s,transform .15s}
html.vbfx .section .row:hover,html.vbfx .section .featured:hover,html.vbfx .section .card:hover{border-color:var(--fx-acc)!important}
html.vbfx .row-thumb,html.vbfx .featured .feat-img,html.vbfx .section .card>img{grid-area:th;width:64px!important;height:64px!important;border-radius:14px!important;border:0!important;background:color-mix(in srgb,var(--fx-acc) 16%,var(--card-bg))!important;padding:8px;object-fit:contain;box-sizing:border-box;margin:0!important;align-self:start}
html.vbfx .row-thumb img{object-fit:contain}
html.vbfx .rv-ilus-tag{display:none!important}
html.vbfx .section .card .c-sub{grid-area:sb;font-size:12.5px!important;color:var(--muted)!important;margin:0!important;text-align:left!important}
html.vbfx .row-name,html.vbfx .section .card .c-name,html.vbfx .featured .info{grid-area:nm;font-size:15px!important;font-weight:700!important;color:var(--ink)!important;min-width:0!important;margin:0!important;align-self:end;line-height:1.3}
html.vbfx .featured .info{grid-row:1/4;align-self:center;display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:2px}
html.vbfx .featured .info .name{font-size:15px!important;font-weight:700!important;color:var(--ink)!important}
html.vbfx .featured .info>*{grid-column:1!important;justify-self:start!important;text-align:left!important;margin:0!important}html.vbfx .featured .info .price{grid-area:auto!important;font-size:18px!important;font-weight:800!important;color:var(--ink)!important}
html.vbfx .featured .info .desc{font-size:12.5px!important;color:var(--muted)!important}
html.vbfx .row-price,html.vbfx .section .card .c-price,html.vbfx .featured .price{grid-area:pr;justify-self:start;align-self:start;font-size:18px!important;font-weight:800!important;color:var(--ink)!important;margin:0!important}
html.vbfx .gr-row{grid-area:gr;display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0!important}
html.vbfx .gr-chip{min-height:32px!important;padding:0 11px!important;font-size:12px!important;font-weight:700!important}
html.vbfx .gr-calc{color:var(--muted)!important;font-size:12px!important}
html.vbfx .section .card .qty-row{justify-content:flex-end!important}html.vbfx .section .card .qty-btn{width:auto!important;flex:none!important}html.vbfx .section .card .c-name,html.vbfx .section .card .c-price{font-family:inherit!important;margin:0!important;min-height:0!important}
html.vbfx .section .card .c-name{white-space:normal!important;overflow:visible!important;-webkit-line-clamp:unset!important;display:block!important;text-align:left!important}
html.vbfx .qty-row{grid-area:q;justify-self:stretch;align-self:end;display:flex!important;justify-content:flex-end!important;margin:10px 0 0!important;width:auto!important}
html.vbfx .qty-row button,html.vbfx .qty-btn{border-color:var(--fx-acc)!important}
html.vbfx .qty-row .qty-btn.plus:only-child,html.vbfx .qty-row button[class*=add]{background:var(--fx-acc)!important;color:#fff!important;border:0!important}
html.vbfx .qty-btn.plus,html.vbfx .qty-btn.plus::before,html.vbfx .qty-btn.plus::after{color:#fff!important}html.vbfx .qty-btn.plus::after,html.vbfx .qty-btn.plus::before{font-size:13.5px!important}
html.vbfx .qty-row button{font-size:13.5px!important;min-height:40px!important;padding:0 16px!important;border-radius:12px!important;color:#fff!important}html.vbfx .qty-row .qty-btn:not(.plus):not(:only-child),html.vbfx .qty-row .qty-val{color:var(--ink)!important}
html.vbfx .club-block,html.vbfx #v3-loc>*{background:var(--card-bg)!important;border:1px solid var(--line)!important;border-radius:22px!important;color:var(--ink)!important;box-shadow:none!important}
html.vbfx .club-block{margin:30px 0 0!important;max-width:none!important}
html.vbfx .club-block h2,html.vbfx .club-block h3{font-family:inherit!important;color:var(--ink)!important;letter-spacing:-.02em}
html.vbfx .cp-card{background:var(--cream)!important;border-left-color:var(--fx-acc)!important}
html.vbfx .cp-card b.cc-code{background:color-mix(in srgb,var(--fx-acc) 18%,var(--card-bg))!important;color:var(--ink)!important}
html.vbfx #v3-loc{margin:30px 0 0!important}
html.vbfx #v3-loc .vl-map iframe{background:var(--cream)}
html.vbfx #v3-loc [class*=wa],html.vbfx #v3-loc .vl-wa{background:var(--card-bg)!important;color:var(--ink)!important}html.vbfx #v3-loc .vl-wa b,html.vbfx #v3-loc .vl-wa small{color:inherit!important}
html.vbfx .sheet a[class*=btn],html.vbfx .sheet button[class*=btn]:not(.qty-btn):not(.cat-chip):not(.gr-chip){border-radius:14px!important}
html.vbfx footer.v3-foot{width:100vw;margin:40px calc(50% - 50vw) 0!important;background:#0B0B0D!important;color:#a1a1aa!important;padding:34px 20px 6px!important;font-family:inherit!important}
html.vbfx footer.v3-foot>.v3-fb,html.vbfx footer.v3-foot>div:nth-child(2),html.vbfx footer.v3-foot>.v3-arrep,html.vbfx footer.v3-foot>.v3-dev,html.vbfx footer.v3-foot>.v3-vb{display:none!important}
html.vbfx footer.v3-foot{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 18px}html.vbfx footer.v3-foot>p{flex-basis:100%;margin:0!important}html.vbfx footer.v3-foot>.lang-toggle,html.vbfx footer.v3-foot>.team-link{margin:6px 0 0!important}html.vbfx footer.v3-foot .v3-links button{color:#fff!important}
html.vbfx .fx-foot .fx-vb{text-align:center!important;max-width:1180px;margin:26px auto 0!important;padding:0 20px}
html.vbfx #club-mini{margin-left:0!important;margin-right:0!important}
html.vbfx footer.v3-foot a{color:#fff!important}
html.vbfx .fx-foot{margin-top:0!important;padding-top:20px!important}
html.vbfx .fx-foot .vbleg{max-width:1180px;margin:22px auto 0!important;padding:18px 20px 0!important;color:#a1a1aa}
html.vbfx .fx-foot .vbleg b{color:#fff}
html.vbfx #inst-bar{display:none!important}
@media (max-width:640px){.fx-best{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}.fx-best b{font-size:13px!important;min-height:34px!important}.fx-pr{flex-direction:column;align-items:stretch!important}.fx-pr span{font-size:15px!important}.fx-im{font-size:42px!important}html.vbfx .sheet{padding:0 14px!important}html.vbfx .section{grid-template-columns:1fr}html.vbfx .section .row,html.vbfx .section .featured{grid-template-columns:56px minmax(0,1fr)}html.vbfx .row-thumb,html.vbfx .featured .feat-img,html.vbfx .section .card>img{width:56px!important;height:56px!important}}
`;
const o=buildPubDoc;buildPubDoc=function(){const h=o.apply(this,arguments);const inj='<style id="vbfx-css">'+CSS+CSS2+'</style><script>('+FRONT.toString()+')();<\/script>';return h.includes('</body>')?h.replace(/<\/body>(?![\s\S]*<\/body>)/,inj+'</body>'):h+inj;};
})();
