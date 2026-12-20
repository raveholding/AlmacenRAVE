/* ===== Frente de tienda editorial (2026-11-29) · se ejecuta dentro de la tienda pública, después de nl_store.js =====
   Inspirado en las plantillas de moda: barra de anuncios, encabezado con menú, portada grande, beneficios,
   categorías en tarjetas, «Los infaltables», banners de promoción, tienda con buscador y filtros, pie completo.
   Sólo reordena y suma presentación: el carrito, los filtros, la ficha, el Club y el pedido por WhatsApp son los de siempre.
   Textos configurables con window.FX (los pone el armado de cada comercio). */
(function(){
'use strict';
var F=Object.assign({
  kicker:'Nueva temporada',
  title:'Tu estilo,<br>en cada detalle',
  sub:'Elegí, sumá al carrito y te confirmamos stock, envío y pago por WhatsApp.',
  cta:'Comprar ahora',cta2:'Lo más vendido',
  best:'Los infaltables',bestSub:'Lo que más se llevan nuestros clientes',
  shop:'Tienda',shopSub:'Buscá por nombre o por el código del video',
  tag:'',ann:null,about:'',pays:['Efectivo','Transferencia','Débito','Crédito','Mercado Pago','QR']
},window.FX||{});
var RM=false;try{RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function q1(s,r){return (r||document).querySelector(s);}
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];});}
function cat(){try{return window.parent.RAVE_API.catalog();}catch(e){return null;}}
function nl(){var c=cat();return (c&&c.nl)||{};}
function info(){return nl().info||{};}
function brand(){var t=q1('#ap-title');return t?t.textContent.trim():((q1('#brand-title')||{}).textContent||'').trim();}
function scrollTo(el){if(!el)return;var y=el.getBoundingClientRect().top+window.pageYOffset-70;window.scrollTo({top:y,behavior:RM?'auto':'smooth'});}
function waHref(txt){var w=String(info().wa||nl().wa||'').replace(/\D/g,'');if(!w)return '';return 'https://wa.me/'+w+(txt?'?text='+encodeURIComponent(txt):'');}
function money(n){return '$ '+Math.round(n).toLocaleString('es-AR');}
var IC={
  truck:'<svg viewBox="0 0 24 24"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/></svg>',
  card:'<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
  store:'<svg viewBox="0 0 24 24"><path d="M4 9l1.5-4h13L20 9M4 9h16v10H4zM9 19v-5h6v5"/></svg>',
  chat:'<svg viewBox="0 0 24 24"><path d="M4 18.5l1.2-3.6A7.5 7.5 0 1 1 8.6 18z"/><path d="M9 10.5h6M9 13.5h4"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  ig:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};

/* ---- 0) piezas del menú base que no aplican a este rubro (FX.hide: selectores) ---- */
if(F.hide&&F.hide.length){var hs=document.createElement('style');hs.textContent=F.hide.join(',')+'{display:none!important}';(document.head||document.documentElement).appendChild(hs);}
/* ---- 1) siempre en modo claro: la tienda está diseñada en claro (el menú base arranca en oscuro) ---- */
function light(){var h=document.documentElement;if(h.getAttribute('data-theme')!=='light')h.setAttribute('data-theme','light');}
light();try{new MutationObserver(light).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});}catch(e){}

/* ---- 2) barra de anuncios (rota cada 4,5 s) ---- */
function annMsgs(){if(F.ann&&F.ann.length)return F.ann;var I=info(),d=nl(),L=[];if(F.annExtra)L.push(F.annExtra);
  if(I.ship)L.push(I.ship);if(d.welcome&&d.welcome.code)L.push(d.welcome.txt.replace(/ Ingresá.*$/,'')+' · código '+d.welcome.code);
  if(d.may&&d.may.length)L.push('Compra por mayor: desde '+money(d.may[0].min)+' −'+d.may[0].pct+' %');
  if(I.ship2)L.push(I.ship2+(I.addr?' · '+I.addr:''));if(!L.length)L.push('Pedí por WhatsApp y te confirmamos stock y envío');return L;}
function ensureAnn(head){if(q1('.fx-ann'))return;var L=annMsgs();var a=document.createElement('div');a.className='fx-ann';a.setAttribute('role','region');a.setAttribute('aria-label','Anuncios');
  a.innerHTML='<div class="fx-ann-t" aria-live="polite">'+esc(L[0])+'</div>';head.parentNode.insertBefore(a,head);
  if(L.length>1&&!RM){var i=0,t=q1('.fx-ann-t',a);setInterval(function(){i=(i+1)%L.length;t.classList.add('out');setTimeout(function(){t.textContent=L[i];t.classList.remove('out');},280);},4500);}}

/* ---- 3) encabezado: menú de categorías (computadora) y accesos de favoritos / Club ---- */
function cats(){return qa('.ap-cat[data-c]').map(function(b){return{c:b.getAttribute('data-c'),n:(q1('.ap-cn',b)||b).textContent.trim()};});}
function goCat(c){var b=q1('.ap-cat[data-c="'+c+'"]')||q1('.ap-all');if(b)b.click();}
function ensureNav(head){if(q1('.fx-nav',head))return;var L=cats();if(!L.length)return;
  var n=document.createElement('nav');n.className='fx-nav';n.setAttribute('aria-label','Menú de la tienda');
  n.innerHTML='<button type="button" data-fx="shop">Tienda</button>'+L.slice(0,4).map(function(x){return '<button type="button" data-fxc="'+esc(x.c)+'">'+esc(x.n)+'</button>';}).join('')+(nl().may&&nl().may.length?'<button type="button" data-fx="may">Por mayor</button>':'<button type="button" data-fx="contact">Contacto</button>');
  var hi=q1('.ap-hi',head);head.insertBefore(n,hi);
  if(hi&&!q1('.fx-fav',hi)){var fv=document.createElement('button');fv.type='button';fv.className='ap-ib fx-fav';fv.setAttribute('aria-label','Mis favoritos');fv.title='Mis favoritos';fv.innerHTML=IC.heart;
    var cl=document.createElement('button');cl.type='button';cl.className='ap-ib fx-club';cl.setAttribute('aria-label','Club y mi tarjeta');cl.title='Club y mi tarjeta';cl.innerHTML=IC.user;
    var cb=q1('#ap-c',hi);hi.insertBefore(fv,cb);hi.insertBefore(cl,cb);
    fv.addEventListener('click',function(){var b=q1('.ap-nav [data-k="fav"]');if(b)b.click();});
    cl.addEventListener('click',function(){scrollTo(q1('#club-mini')||q1('.club-block'));});}
  n.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var c=b.getAttribute('data-fxc'),k=b.getAttribute('data-fx');
    if(c){goCat(c);return;}if(k==='shop'){goCat('all');scrollTo(q1('.fx-shop'));}else if(k==='may')scrollTo(q1('.ap-hero')||q1('.nl-may'));else if(k==='contact')scrollTo(q1('.fx-fcols')||q1('footer'));});}

/* ---- 4) portada ---- */
function artFrom(sel,n){var out=[],seen={};qa(sel).some(function(el){var s=q1('svg',el);if(!s)return false;var k=el.getAttribute('data-fam')||s.outerHTML.length;if(seen[k])return false;seen[k]=1;out.push(s.outerHTML);return out.length>=n;});return out;}
function ensureHero(){var h=q1('.fx-hero');if(h){if(!q1('.fx-hv svg',h))paintArt(h);return h;}
  h=document.createElement('section');h.className='fx-hero';h.setAttribute('aria-label','Portada');
  var tag=F.tag||(nl().welcome&&nl().welcome.code?'10 % OFF con '+nl().welcome.code:'');
  h.innerHTML='<div class="fx-hc"><span class="fx-k">'+esc(F.kicker)+'</span><h1>'+F.title+'</h1><p>'+esc(F.sub)+'</p><div class="fx-hb"><button type="button" class="fx-b1" data-go="shop">'+esc(F.cta)+IC.arrow+'</button><button type="button" class="fx-b2" data-go="best">'+esc(F.cta2)+'</button></div></div>'+
    '<div class="fx-hv" aria-hidden="true"><div class="fx-a a1"></div><div class="fx-a a2"></div><div class="fx-a a3"></div>'+(tag?'<span class="fx-tag">'+esc(tag)+'</span>':'')+'</div>';
  h.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;var g=b.getAttribute('data-go');if(g==='shop'){goCat('all');scrollTo(q1('.fx-shop'));}else scrollTo(q1('.ap-best'));});
  paintArt(h);return h;}
function paintArt(h){var A=artFrom('.ap-best .nl-tile, .ap-best [data-fam]',3);if(A.length<3)A=A.concat(artFrom('.ap-cat',3-A.length));
  qa('.fx-a',h).forEach(function(d,i){if(A[i]&&!d.firstChild)d.innerHTML=A[i];});}

/* ---- 5) beneficios (datos reales del comercio cuando están cargados) ---- */
function ensureTrust(){var t=q1('.fx-trust');if(t)return t;var I=info();
  var L=[[IC.truck,I.ship?'Envíos':'Envíos a coordinar',I.ship?I.ship.replace(/^Envíos a domicilio por /,'Por '):'Te avisamos costo y demora'],
    [IC.card,'Medios de pago',I.pay||'Todos los medios de pago'],
    [IC.store,I.ship2?'Retiro en el local':'Compra protegida',I.ship2?(I.addr||'Sin cargo'):'Botón de arrepentimiento'],
    [IC.chat,'Atención por WhatsApp',I.hours?I.hours:'Te respondemos rápido']];
  t=document.createElement('section');t.className='fx-trust';t.setAttribute('aria-label','Beneficios');
  t.innerHTML=L.map(function(x){return '<div class="fx-ti"><span class="fx-tic">'+x[0]+'</span><span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span></div>';}).join('');return t;}

/* ---- 6) títulos de sección ---- */
function ensureShopHead(){var s=q1('.fx-shop');if(s)return s;s=document.createElement('div');s.className='fx-shop';s.id='tienda';
  s.innerHTML='<h2>'+esc(F.shop)+'</h2><p>'+esc(F.shopSub)+'</p>';return s;}
function retitle(){var b=q1('.ap-best .ap-sh h3');if(b&&!b.parentNode.classList.contains('fx-sht')){b.textContent=F.best;var w=document.createElement('div');w.className='fx-sht';b.parentNode.insertBefore(w,b);w.appendChild(b);var p=document.createElement('small');p.className='fx-sub';p.textContent=F.bestSub;w.appendChild(p);}
  var c=q1('.ap-cats .ap-sh h3');if(c&&c.textContent!=='Comprá por categoría')c.textContent='Comprá por categoría';}

/* ---- 7) pie completo ---- */
function ensureFoot(){var ft=q1('footer.v3-foot');if(!ft||q1('.fx-fcols',ft))return;var I=info(),L=cats(),b=brand();
  var soc=qa('.v3-soc a',ft).map(function(a){return '<a href="'+esc(a.href)+'" target="_blank" rel="noopener noreferrer">'+esc(a.getAttribute('aria-label')||a.title||a.textContent.trim()||'Red social')+'</a>';}).join('');
  var wa=waHref('¡Hola! Tengo una consulta desde la tienda online.');
  var d=document.createElement('div');d.className='fx-fcols';
  d.innerHTML='<div class="fx-fc fx-fb"><b class="fx-fbn">'+esc(b)+'</b><p>'+esc(F.about||((q1('.brand-sub')||{}).textContent||''))+'</p>'+(I.addr?'<p class="fx-fl">'+IC.pin+'<span>'+esc(I.addr)+(I.city?' · '+esc(I.city):'')+'</span></p>':'')+(I.hours?'<p class="fx-fl">'+IC.clock+'<span>'+esc(I.hours)+'</span></p>':'')+'</div>'+
   '<div class="fx-fc"><h4>Tienda</h4>'+L.map(function(x){return '<button type="button" data-fxc="'+esc(x.c)+'">'+esc(x.n)+'</button>';}).join('')+'<button type="button" data-fx="fav">Mis favoritos</button></div>'+
   '<div class="fx-fc"><h4>Ayuda</h4><button type="button" data-fx="how">Cómo comprar</button><button type="button" data-fx="ship">Envíos y retiro</button><button type="button" data-fx="pay">Medios de pago</button><button type="button" data-fx="legal">Términos, cambios y arrepentimiento</button></div>'+
   '<div class="fx-fc"><h4>Contacto</h4>'+(wa?'<a href="'+esc(wa)+'" target="_blank" rel="noopener noreferrer">WhatsApp</a>':'')+soc+(I.map?'<a href="'+esc(I.map)+'" target="_blank" rel="noopener noreferrer">Cómo llegar</a>':'')+'<button type="button" data-fx="club">Club y mi tarjeta</button></div>'+
   '';
  ft.insertBefore(d,ft.firstChild);fbot(ft,b);
  d.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var c=x.getAttribute('data-fxc'),k=x.getAttribute('data-fx');
    if(c){goCat(c);scrollTo(q1('.fx-shop'));return;}
    if(k==='fav'){var f=q1('.ap-nav [data-k="fav"]');f&&f.click();}else if(k==='club')scrollTo(q1('#club-mini')||q1('.club-block'));
    else if(k==='legal'){var l=qa('.v3-links a, .v3-links button',ft)[0];if(l)l.click();}
    else help(k);});}
/* cierre del pie: © + legales a la izquierda, idioma y acceso del equipo a la derecha, firma del desarrollador aparte (se mueven los mismos botones: no se pierde ninguna función) */
function fbot(ft,b){if(q1('.fx-fbot',ft))return;var bar=document.createElement('div');bar.className='fx-fbot';
  var l=document.createElement('div');l.className='fx-fb1';l.innerHTML='<span>© '+new Date().getFullYear()+' '+esc(b)+'</span>';var lk=q1('.v3-links',ft);if(lk)l.appendChild(lk);
  var r=document.createElement('div');r.className='fx-fb2';var lt=q1('.lang-toggle',ft),tm=q1('#team-access-btn',ft);if(lt)r.appendChild(lt);if(tm){tm.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>Acceso del equipo';r.appendChild(tm);}
  bar.appendChild(l);bar.appendChild(r);
  var note=qa('p.v3-small',ft).filter(function(p){return !p.hidden&&/impuestos/.test(p.textContent);})[0];if(note){note.classList.add('fx-note');note.textContent='Los precios publicados incluyen impuestos. El envío y el medio de pago se eligen al finalizar la compra.';}
  var dev=document.createElement('div');dev.className='fx-dev';var db=q1('.v3-dev',ft),vb=q1('.v3-vb',ft);
  if(db){db.innerHTML='<span class="fx-dm" aria-hidden="true">VB</span><span>Sitio y sistema por <b>Vincular Business</b></span>';db.setAttribute('aria-label','Desarrollado por Vincular Business · ver más');dev.appendChild(db);}
  if(vb){var as=qa('a',vb);vb.innerHTML='';as.forEach(function(a){vb.appendChild(a);});dev.appendChild(vb);}
  var fc=q1('.fx-fcols',ft);ft.insertBefore(bar,fc?fc.nextSibling:ft.firstChild);if(note)ft.insertBefore(note,bar);ft.appendChild(dev);}
function help(k){var I=info(),may=nl().may||[];var T={how:['Cómo comprar','<ol class="fx-steps"><li><b>Elegí</b> el producto, el color y la cantidad, y tocá «Agregar al carrito».</li><li><b>Tocá «Finalizar compra»</b> en el carrito y completá tus datos.</li><li><b>Elegí la entrega</b>: retiro sin cargo en el local o envío a domicilio o sucursal (lo calculamos con tu código postal).</li><li><b>Pagá</b> con Mercado Pago (tarjetas y cuotas), transferencia con descuento o en efectivo al retirar. Te llega el número de pedido para seguirlo.</li></ol><p>¿Preferís hablar con nosotros? También podés enviar el pedido por WhatsApp desde el carrito.</p>'+(may.length?'<p>¿Comprás para revender? Desde '+money(may[0].min)+' tenés precio por mayor (−'+may[0].pct+' %).</p>':'')],
    ship:['Envíos y retiro','<p>'+esc(I.ship||'Coordinamos el envío por WhatsApp.')+'</p>'+(I.ship2?'<p>'+esc(I.ship2)+(I.addr?': '+esc(I.addr):'')+(I.hours?' · '+esc(I.hours):'')+'.</p>':'')+'<p>El costo de envío se calcula con tu código postal al finalizar la compra.</p>'],
    pay:['Medios de pago','<p>'+esc(I.pay||'Todos los medios de pago')+':</p><p class="fx-fpay in">'+F.pays.map(function(p){return '<i>'+esc(p)+'</i>';}).join('')+'</p><p>Las promociones y el precio por mayor se aplican solos en el carrito.</p>']}[k];
  if(!T)return;var o=document.createElement('div');o.className='fx-ov';o.innerHTML='<div class="fx-md" role="dialog" aria-modal="true" aria-label="'+esc(T[0])+'"><button type="button" class="fx-x" aria-label="Cerrar">'+IC.x+'</button><h3>'+esc(T[0])+'</h3>'+T[1]+'</div>';
  var close=function(){o.remove();document.removeEventListener('keydown',kd);};var kd=function(e){if(e.key==='Escape')close();};
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.fx-x'))close();});document.addEventListener('keydown',kd);document.body.appendChild(o);setTimeout(function(){var x=q1('.fx-x',o);x&&x.focus();},30);}

/* ---- 7b) carrito: mismo diseño que el frente, sin miniaturas rotas ni repetidas ----
   · sugerencias «¿Le sumás algo más?»: una por producto (no una por color), sin lo que ya está en el carrito, con su ilustración
   · «Envío a domicilio con seguimiento en vivo» aparece sólo si se elige «Envío local» (era un segundo bloque de envío) */
function tileArt(name){var t=qa('#catalogo-menu .nl-tile, .ap-best .nl-tile').filter(function(x){return x.textContent.indexOf(name)>=0&&q1('svg',x);})[0];return t?q1('svg',t).outerHTML:'';}
var cbusy=false;
function cartPolish(){var cp=q1('#cart-panel');if(!cp||cbusy)return;cbusy=true;
  try{var inCart={};qa('#cart-items .cp-name',cp).forEach(function(n){inCart[n.textContent.replace(/\s*\(.*$/,'').trim()]=1;});
    var seen={};qa('#xsell .xs-it',cp).forEach(function(it){var n=((q1('.xs-n',it)||{}).textContent||'').trim();
      if(!n||seen[n]||inCart[n]){it.hidden=true;return;}seen[n]=1;it.hidden=false;
      var im=q1('img',it);if(im&&!q1('.fx-xa',it)){var a=tileArt(n);if(a){var d=document.createElement('span');d.className='fx-xa';d.innerHTML=a;it.insertBefore(d,im);}}});
    var xs=q1('#xsell',cp);if(xs)xs.hidden=!qa('#xsell .xs-it',cp).some(function(x){return !x.hidden;});
    var m=q1('input[name=sh-m]:checked',cp);cp.classList.toggle('fx-local',!!m&&m.value==='local');
    var rh=q1('#rep-box .sh-h',cp);if(rh&&rh.textContent.indexOf('Seguimiento')<0)rh.textContent='📍 Seguimiento en vivo (opcional)';
    var s3=q1('.nl-steps span:nth-child(3)',cp);if(s3&&/WhatsApp/.test(s3.textContent)&&window.parent&&window.parent.nlChkCreate)s3.textContent='3 · Pago';
    /* resumen del carrito con el MISMO cálculo que el checkout (promos, por mayor y cupón): no hay dos totales distintos */
    var pv=null,PV=window.parent&&window.parent.nlChkPreview;if(PV){var L=qa('#cart-items .cp-item[data-pid]',cp).map(function(it){return{pid:it.getAttribute('data-pid'),qty:parseInt((q1('.cp-qty',it)||{}).textContent,10)||0};}).filter(function(l){return l.qty>0;});
      if(L.length){pv=PV({lines:L,coupon:((q1('#cp-coupon-in',cp)||{}).value||'').trim(),cp:'',ship:'',pay:''});if(pv&&pv.err)pv=null;}
      var cs=q1('.fx-csum',cp);if(!cs){cs=document.createElement('div');cs.className='fx-csum';var bb=q1('.cp-buttons',cp);if(bb)bb.parentNode.insertBefore(cs,bb);}
      cp.classList.toggle('fx-pv',!!pv);var mr=q1('#cp-may-row',cp);if(mr)mr.hidden=!!(pv&&/Precio mayorista/.test(mr.textContent));
      cs.innerHTML=pv?'<div class="fx-sr"><span>Subtotal</span><span>'+money(pv.sub)+'</span></div>'+(pv.promo?'<div class="fx-sr d"><span>'+esc(pv.promoTxt)+'</span><span>−'+money(pv.promo)+'</span></div>':'')+(pv.coupon&&!pv.coupon.err?'<div class="fx-sr d"><span>'+esc(pv.coupon.txt)+'</span><span>−'+money(pv.coupon.v)+'</span></div>':'')+'<div class="fx-sr fx-sm"><span>Envío y medio de pago</span><span>se eligen al finalizar</span></div>':'';}
    /* barra fija del carrito compacta: total + «Finalizar compra»; WhatsApp y vaciar como enlaces */
    var bs=q1('.cp-buttons',cp),tv=q1('#cp-total-val',cp);if(bs){var mt=q1('.fx-btot',bs);if(!mt){mt=document.createElement('div');mt.className='fx-btot';bs.insertBefore(mt,bs.firstChild);}
      mt.innerHTML='<span>Total</span><b>'+(pv?money(pv.total):esc(tv?tv.textContent:''))+'</b>';var lk=q1('.fx-blk',bs);if(!lk){lk=document.createElement('div');lk.className='fx-blk';bs.appendChild(lk);}
      ['#btn-send','#btn-clear'].forEach(function(id){var x=q1(id,bs);if(x&&x.parentNode!==lk)lk.appendChild(x);});var sd=q1('#btn-send',bs);if(sd&&sd.textContent!=='Pedir por WhatsApp')sd.textContent='Pedir por WhatsApp';}
    var cl=q1('#btn-close',cp);if(cl&&cl.textContent!=='Seguir comprando')cl.textContent='Seguir comprando';
    var cnt=q1('#cp-count',cp);if(cnt)cp.classList.toggle('fx-empty',/^0\b/.test(cnt.textContent.trim())||!qa('#cart-items .cp-item',cp).length);
  }catch(e){}
  cbusy=false;}
var ctm=0;function csoon(){clearTimeout(ctm);ctm=setTimeout(cartPolish,30);}
function cartWatch(){var cp=q1('#cart-panel');if(!cp||cp.__fx)return;cp.__fx=1;new MutationObserver(csoon).observe(cp,{childList:true,subtree:true});cp.addEventListener('change',csoon);cartPolish();}

/* ---- 8) orden de la página (idempotente: se vuelve a aplicar si la tienda se redibuja) ---- */
var busy=false;
function after(prev,el){if(prev&&el&&prev.nextElementSibling!==el)prev.parentNode.insertBefore(el,prev.nextSibling);}
function arrange(){if(busy)return;var sh=q1('.sheet'),head=q1('.ap-head'),tb=q1('#toolbar');if(!sh||!head||!tb||!q1('.ap-cats'))return;busy=true;
  try{ensureAnn(head);ensureNav(head);retitle();var wide=window.innerWidth>=900;
    var seq=[head,wide?null:tb,ensureHero(),ensureTrust(),q1('.ap-cats'),q1('.ap-best'),q1('.ap-hero'),q1('.ap-appc'),q1('.nl-tk'),ensureShopHead(),wide?tb:null,q1('.nl-me'),q1('.nl-tools')].filter(Boolean);
    for(var i=1;i<seq.length;i++)after(seq[i-1],seq[i]);
    var cm=q1('#catalogo-menu'),se=q1('#search-empty'),last=seq[seq.length-1];if(se)after(last,se);if(cm)after(se||last,cm);
    var hero=q1('.fx-hero');if(hero&&!q1('.fx-a svg',hero))paintArt(hero);
    ensureFoot();noAge();cartWatch();document.documentElement.classList.add('fx-on');}catch(e){try{console.warn('frente',e);}catch(x){}}
  busy=false;}
var tmr=0;function soon(){clearTimeout(tmr);tmr=setTimeout(arrange,40);}
/* sin venta restringida por edad: no se muestran los avisos de alcohol del menú base */
function footDup(){var fb=q1('footer.v3-foot .v3-fb');var d=fb&&fb.nextElementSibling;if(d&&d.tagName==='DIV'&&!d.className)d.hidden=true;}
function noAge(){footDup();if(!F.noAge)return;qa('footer .v3-small, .foot-legal').forEach(function(p){if(/menores de 18|under 18/i.test(p.textContent))p.hidden=true;});}
try{var mq=window.matchMedia('(min-width:900px)');(mq.addEventListener?mq.addEventListener('change',soon):mq.addListener(soon));}catch(e){}
function start(){arrange();var sh=q1('.sheet');if(sh)new MutationObserver(soon).observe(sh,{childList:true});setTimeout(arrange,600);setTimeout(arrange,1800);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,0);});else setTimeout(start,0);
})();

/* ===== Checkout online de la tienda (2026-11-29) =====
   «Finalizar compra» en el carrito → 1 Tus datos · 2 Entrega (retiro o envío cotizado por código postal) · 3 Pago
   (Mercado Pago, transferencia con descuento o efectivo al retirar) → pedido confirmado con número y seguimiento.
   Los precios, promociones, cupones, envíos y el stock los calcula el sistema (window.parent.nlChk*): la página sólo muestra.
   En la demo el pago con Mercado Pago se simula; en producción el botón abre el checkout oficial de Mercado Pago. */
(function(){
'use strict';
var P=window.parent;
function api(n){return P&&typeof P[n]==='function'?P[n]:null;}
if(!api('nlChkCreate'))return;
function q1(s,r){return (r||document).querySelector(s);}
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];});}
function money(n){return '$ '+Math.round(n||0).toLocaleString('es-AR');}
var PROV=['Salta','Jujuy','Tucumán','Catamarca','Santiago del Estero','La Rioja','Córdoba','Buenos Aires','CABA','Santa Fe','Entre Ríos','Corrientes','Misiones','Chaco','Formosa','Mendoza','San Juan','San Luis','La Pampa','Neuquén','Río Negro','Chubut','Santa Cruz','Tierra del Fuego'];
var IC={lock:'<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
 x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
 ok:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
 card:'<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',bank:'<svg viewBox="0 0 24 24"><path d="M3 10l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
 cash:'<svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
 store:'<svg viewBox="0 0 24 24"><path d="M4 9l1.5-4h13L20 9M4 9h16v10H4zM9 19v-5h6v5"/></svg>',truck:'<svg viewBox="0 0 24 24"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/></svg>',
 box:'<svg viewBox="0 0 24 24"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>'};
var st=null,box=null,last=null;
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('fx-co-'+k)||'null');localStorage.setItem('fx-co-'+k,JSON.stringify(v));}catch(e){return null;}}
function cartLines(){return qa('#cart-items .cp-item[data-pid]').map(function(it){return{pid:it.getAttribute('data-pid'),qty:parseInt((q1('.cp-qty',it)||{}).textContent,10)||0};}).filter(function(l){return l.qty>0;});}
function thumb(pid){if(st&&st.th&&st.th[pid])return st.th[pid];var it=q1('#cart-items .cp-item[data-pid="'+pid+'"] .ap-th svg');var h=it?it.outerHTML:'';if(st&&h){st.th=st.th||{};st.th[pid]=h;}return h;}
function cfg(){return api('nlChkCfg')()||{};}
function preview(){return api('nlChkPreview')({lines:st.lines,coupon:st.coupon,cp:st.cp,ship:st.ship,pay:st.pay});}
function waStore(){var I=(st&&st.cfg.info)||{};return String(I.wa||'').replace(/\D/g,'');}

/* ---- botón en el carrito ---- */
function ensureBtn(){var bs=q1('#cart-panel .cp-buttons');if(!bs||q1('#fx-pay',bs))return;var b=document.createElement('button');b.type='button';b.id='fx-pay';b.className='cp-btn fx-paybtn';
  b.innerHTML=IC.lock+'<span>Finalizar compra</span>';bs.insertBefore(b,bs.firstChild);var w=q1('#btn-send',bs);if(w){w.classList.add('fx-wa2');w.textContent='Pedir por WhatsApp';}
  b.addEventListener('click',open);}
function watch(){var cp=q1('#cart-panel');if(!cp){setTimeout(watch,500);return;}ensureBtn();new MutationObserver(function(){ensureBtn();}).observe(cp,{childList:true,subtree:true});}

/* ---- ventana ---- */
function open(){var L=cartLines();if(!L.length)return;var c=cfg();var b=ls('buyer')||{};
  st={step:1,lines:L,coupon:((q1('#cp-coupon-in')||{}).value||'').trim(),cp:ls('cp')||'',ship:'',pay:'',addr:ls('addr')||{},buyer:{name:b.name||'',email:b.email||'',phone:b.phone||'',dni:''},note:'',cfg:c,order:null,err:''};
  st.th={};L.forEach(function(l){thumb(l.pid);});var p=preview();if(p.coupon&&p.coupon.err){st.couponErr=p.coupon.err;st.coupon='';}
  if(!box){box=document.createElement('div');box.className='fx-co';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','fx-co-t');document.body.appendChild(box);
   box.addEventListener('click',onClick);box.addEventListener('input',onInput);box.addEventListener('change',onInput);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('on')&&!st.order)close();});}
  last=document.activeElement;box.classList.add('on');document.documentElement.classList.add('fx-co-open');var co=q1('#cart-overlay');if(co)co.style.display='none';render();}
function close(){box.classList.remove('on');document.documentElement.classList.remove('fx-co-open');if(st&&st.order){st=null;}else{var co=q1('#cart-overlay');if(co&&last&&last.id==='fx-pay')co.style.display='';}}
function stepsHTML(){var S=['Tus datos','Entrega','Pago'];var cur=st.order&&st.order.done?4:(typeof st.step==='number'?st.step:3);return '<ol class="fx-cos" aria-label="Pasos de la compra">'+S.map(function(t,i){var n=i+1;return '<li class="'+(n<cur?'done':n===cur?'on':'')+'"'+(n===cur?' aria-current="step"':'')+'><span>'+(n<cur?'✓':n)+'</span>'+t+'</li>';}).join('')+'</ol>';}
function sumHTML(p){if(!p||p.err)return '';var rows='';
  rows+=p.lines.map(function(l){return '<div class="fx-sl"><span class="fx-st">'+thumb(l.pid)+'<i>'+l.qty+'</i></span><span class="fx-sn">'+esc(l.name)+'</span><b>'+money(l.total)+'</b></div>';}).join('');
  var t='<div class="fx-sr"><span>Subtotal</span><span>'+money(p.sub)+'</span></div>';
  if(p.promo)t+='<div class="fx-sr d"><span>'+esc(p.promoTxt||'Promoción')+'</span><span>−'+money(p.promo)+'</span></div>';
  if(p.coupon&&!p.coupon.err)t+='<div class="fx-sr d"><span>'+esc(p.coupon.txt)+'</span><span>−'+money(p.coupon.v)+'</span></div>';
  if(p.tr)t+='<div class="fx-sr d"><span>Pagando con transferencia (−'+p.trPct+' %)</span><span>−'+money(p.tr)+'</span></div>';
  t+='<div class="fx-sr"><span>Envío</span><span>'+(p.shipOpt?(p.ship?money(p.ship):'Gratis'):'A calcular')+'</span></div>';
  return '<h2 class="fx-sh">Resumen del pedido</h2><div class="fx-sls">'+rows+'</div>'+(st.couponErr?'<p class="fx-cerr">'+esc(st.couponErr)+'</p>':'')+t+'<div class="fx-sr tot"><span>Total</span><span>'+money(p.total)+'</span></div>'+
   (st.cfg.mp&&st.cfg.mp.on&&st.cfg.mp.cuotas&&st.cfg.mp.cuotas.on?'<p class="fx-cuo">Hasta '+st.cfg.mp.cuotas.si+' cuotas sin interés de '+money(p.total/st.cfg.mp.cuotas.si)+' con Mercado Pago</p>':'');}
function fld(id,lab,v,extra,full){return '<label class="fx-f'+(full?' full':'')+'" for="fx-'+id+'"><span>'+lab+'</span><input id="fx-'+id+'" data-k="'+id+'" value="'+esc(v||'')+'" '+(extra||'')+'></label>';}
function render(){var p=preview();var brand=st.cfg.brand||((q1('#ap-title')||{}).textContent||'');var body='';
  var done=st.order&&st.order.done;
  if(done)body=doneHTML(p);
  else if(st.step===1)body='<h1 id="fx-co-t">Tus datos</h1><p class="fx-lead">Te avisamos por email y WhatsApp el estado de tu compra.</p><div class="fx-fg">'+
    fld('email','Email',st.buyer.email,'type="email" autocomplete="email" inputmode="email" required',true)+fld('name','Nombre y apellido',st.buyer.name,'autocomplete="name" required',true)+
    fld('phone','Celular (con código de área)',st.buyer.phone,'type="tel" autocomplete="tel" inputmode="tel" placeholder="387 4123456" required')+fld('dni','DNI (opcional)',st.buyer.dni,'inputmode="numeric" autocomplete="off"')+'</div>'+
    '<div class="fx-act"><button type="button" class="fx-b1" data-co="next">Continuar a la entrega</button></div>';
  else if(st.step===2){var o=p.opts||[];var ship=o.filter(function(x){return x.type!=='retiro';});var ret=o.filter(function(x){return x.type==='retiro';});
    body='<h1 id="fx-co-t">Entrega</h1>'+
     (ret.length?'<div class="fx-ops">'+ret.map(optHTML).join('')+'</div>':'')+
     '<div class="fx-cpbox"><label class="fx-f" for="fx-cp"><span>Envío a domicilio o a sucursal · código postal</span><input id="fx-cp" data-k="cp" value="'+esc(st.cp)+'" inputmode="numeric" maxlength="4" placeholder="4400" autocomplete="postal-code"></label><button type="button" class="fx-b2" data-co="quote">Calcular</button></div>'+
     (p.shipErr&&st.cp?'<p class="fx-err" role="alert">'+esc(p.shipErr)+'</p>':'')+(p.freeShip?'<p class="fx-ok">¡Tu compra tiene envío bonificado!</p>':'')+
     (ship.length?'<div class="fx-ops">'+ship.map(optHTML).join('')+'</div>':'');
    var so=p.shipOpt;if(so&&so.type!=='retiro'&&so.id.indexOf('-suc')<0){var a=st.addr;body+='<h3 class="fx-h3">Dirección de entrega</h3><div class="fx-fg">'+fld('street','Calle',a.street,'autocomplete="address-line1"',true)+fld('num','Número',a.num,'inputmode="numeric"')+fld('floor','Piso / depto (opcional)',a.floor,'')+fld('city','Localidad',a.city,'autocomplete="address-level2"')+
      '<label class="fx-f" for="fx-prov"><span>Provincia</span><select id="fx-prov" data-k="prov">'+PROV.map(function(x){return '<option'+((a.prov||'Salta')===x?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label></div>';}
    if(so&&so.id.indexOf('-suc')>=0)body+='<p class="fx-note2">Te avisamos por WhatsApp la sucursal más cercana a tu código postal y el número de seguimiento.</p>';
    body+='<label class="fx-f full" for="fx-note"><span>Notas para el pedido (opcional)</span><input id="fx-note" data-k="note" value="'+esc(st.note)+'" placeholder="Ej.: timbre B, horario de entrega, es para regalo"></label>'+
     '<div class="fx-act"><button type="button" class="fx-bl" data-co="back">Volver</button><button type="button" class="fx-b1" data-co="next"'+(so?'':' disabled')+'>Continuar al pago</button></div>';}
  else if(st.step===3){var c=st.cfg,retiro=p.shipOpt&&p.shipOpt.type==='retiro';var tot=function(m){var s=st.pay;st.pay=m;var x=preview();st.pay=s;return x.total;};var P2=[];
    if(c.mp&&c.mp.on)P2.push(['mp',IC.card,'Mercado Pago','Tarjetas de crédito y débito, dinero en cuenta'+(c.mp.cuotas&&c.mp.cuotas.on?' · hasta '+c.mp.cuotas.max+' cuotas, '+c.mp.cuotas.si+' sin interés':''),money(tot('mp'))]);
    if(c.tr&&c.tr.on)P2.push(['tr',IC.bank,'Transferencia bancaria','−'+c.tr.pct+' % de descuento · te mostramos el alias al confirmar',money(tot('tr'))]);
    if(c.ef&&c.ef.on&&retiro)P2.push(['ef',IC.cash,'Efectivo al retirar','Pagás cuando pasás a buscar tu pedido',money(tot('ef'))]);
    body='<h1 id="fx-co-t">Pago</h1><div class="fx-ops" role="radiogroup" aria-label="Medio de pago">'+P2.map(function(x){return '<label class="fx-op'+(st.pay===x[0]?' on':'')+'"><input type="radio" name="fx-pay" value="'+x[0]+'" data-k="pay"'+(st.pay===x[0]?' checked':'')+'><span class="fx-oi">'+x[1]+'</span><span class="fx-ot"><b>'+esc(x[2])+'</b><small>'+esc(x[3])+'</small></span><span class="fx-op-p">'+x[4]+'</span></label>';}).join('')+'</div>'+
     (st.err?'<p class="fx-err" role="alert">'+esc(st.err)+'</p>':'')+
     '<p class="fx-terms">Al confirmar aceptás los <button type="button" class="fx-lk" data-co="legal">términos y condiciones</button>. Podés arrepentirte de la compra dentro de los 10 días.</p>'+
     '<div class="fx-act"><button type="button" class="fx-bl" data-co="back">Volver</button><button type="button" class="fx-b1" data-co="pay"'+(st.pay?'':' disabled')+'>'+(st.pay==='mp'?'Pagar '+money(p.total):'Confirmar pedido · '+money(p.total))+'</button></div>';}
  else if(st.step==='mp')body=mpHTML();
  else if(st.step==='tr')body=trHTML();
  box.innerHTML='<div class="fx-cow"><div class="fx-coh" role="banner">'+(st.order||st.step===1||typeof st.step!=='number'?'<span></span>':'<button type="button" class="fx-ib" data-co="back" aria-label="Volver">'+IC.back+'</button>')+'<b>'+esc(brand)+'</b><span class="fx-sec">'+IC.lock+'Compra segura</span><button type="button" class="fx-ib" data-co="close" aria-label="Cerrar">'+IC.x+'</button></div>'+
   '<div class="fx-cob"><main class="fx-com">'+stepsHTML()+body+'</main><aside class="fx-coa"><details class="fx-sum"'+(window.innerWidth>=900?' open':'')+'><summary><span>Resumen del pedido</span><b>'+money(st.order?st.order.total:p.total)+'</b></summary>'+sumHTML(p)+'</details></aside></div></div>';
  var f=q1('.fx-com input:not([type=radio]),.fx-com .fx-b1',box);setTimeout(function(){if(f&&st.step===1&&!st.order&&f.tagName==='INPUT')f.focus();else{var h=q1('h1',box);if(h){h.setAttribute('tabindex','-1');h.focus();}}},30);}
function optHTML(x){return '<label class="fx-op'+(st.ship===x.id?' on':'')+'"><input type="radio" name="fx-ship" value="'+esc(x.id)+'" data-k="ship"'+(st.ship===x.id?' checked':'')+'><span class="fx-oi">'+(x.type==='retiro'?IC.store:x.id.indexOf('-suc')>=0?IC.box:IC.truck)+'</span><span class="fx-ot"><b>'+esc(x.n)+'</b><small>'+esc(x.d)+' · '+esc(x.days)+'</small></span><span class="fx-op-p">'+(x.price?money(x.price):'Gratis')+'</span></label>';}
function mpHTML(){var o=st.order,c=st.cfg.mp||{},cu=c.cuotas||{max:1,si:1};var opts=[1,3,6,12].filter(function(n){return n<=cu.max;});
  return '<h1 id="fx-co-t">Pagá con Mercado Pago</h1><p class="fx-lead">Pedido <b>'+esc(o.n)+'</b> · '+money(o.total)+'</p>'+
   (o.rej?'<div class="fx-err" role="alert"><b>El pago fue rechazado.</b> Probá con otra tarjeta, otro medio de Mercado Pago o pagá por transferencia. Tu pedido y el stock siguen reservados.</div>':'')+
   '<div class="fx-mp"><label class="fx-f" for="fx-cuo"><span>Cuotas</span><select id="fx-cuo" data-k="cuo">'+opts.map(function(n){var si=n<=cu.si;return '<option value="'+n+'"'+(st.cuo==n?' selected':'')+'>'+(n===1?'1 pago de '+money(o.total):n+' cuotas de '+money(o.total/n)+(si?' sin interés':' (con interés de la tarjeta)'))+'</option>';}).join('')+'</select></label>'+
   (c.demo!==false?'<p class="fx-demo"><b>Demostración.</b> En la tienda real este botón abre el checkout oficial de Mercado Pago (tarjeta, débito o dinero en cuenta) y el pedido se marca pagado sólo cuando Mercado Pago lo aprueba. Acá podés simular el resultado:</p>':'')+
   '<div class="fx-act col"><button type="button" class="fx-b1" data-co="mp-ok">Simular pago aprobado</button><button type="button" class="fx-b2" data-co="mp-no">Simular pago rechazado</button>'+(st.cfg.tr&&st.cfg.tr.on?'<button type="button" class="fx-bl" data-co="to-tr">Prefiero pagar por transferencia (−'+st.cfg.tr.pct+' %)</button>':'')+'</div></div>';}
function trHTML(){var o=st.order,t=st.cfg.tr||{};var row=function(l,v,k){return '<div class="fx-trr"><span>'+l+'</span><b>'+esc(v)+'</b>'+(k?'<button type="button" class="fx-cp" data-copy="'+esc(v)+'" aria-label="Copiar '+l+'">'+IC.copy+'Copiar</button>':'')+'</div>';};
  return '<h1 id="fx-co-t">Transferí para confirmar</h1><p class="fx-lead">Pedido <b>'+esc(o.n)+'</b>. Tenés '+(t.hs||48)+' h para transferir; reservamos tu stock mientras tanto.</p>'+
   '<div class="fx-tr">'+row('Monto exacto',money(o.total),true)+row('Alias',t.alias,true)+row('CBU / CVU',t.cbu,true)+row('Titular',t.tit)+row('Banco',t.banco)+'</div>'+
   '<label class="fx-f full" for="fx-comp"><span>Comprobante (opcional)</span><input id="fx-comp" type="file" accept="image/*,.pdf" data-k="comp"></label>'+
   '<div class="fx-act col"><button type="button" class="fx-b1" data-co="tr-ok">Ya transferí</button><button type="button" class="fx-bl" data-co="tr-later">Transfiero más tarde</button></div>';}
function doneHTML(p){var o=st.order,b=st.buyer;var msg={pagado:'Tu pago fue aprobado. Ya estamos preparando tu pedido.',a_verificar:'Apenas veamos la transferencia confirmamos tu pedido y te avisamos.',al_retirar:'Te avisamos por WhatsApp cuando esté listo para retirar. Pagás en el local.'}[o.state]||'Recibimos tu pedido.';
  var wa=waStore();var txt='¡Hola! Hice el pedido '+o.n+' en la tienda online por '+money(o.total)+'. Mi nombre es '+b.name+'.';
  return '<div class="fx-done"><span class="fx-dok">'+IC.ok+'</span><h1 id="fx-co-t">¡Gracias, '+esc(b.name.split(' ')[0])+'!</h1><p class="fx-lead">Tu pedido <b>'+esc(o.n)+'</b> quedó registrado.</p><p>'+esc(msg)+'</p>'+
   '<div class="fx-dbox"><div><span>Número de pedido</span><b>'+esc(o.n)+'</b></div><div><span>Total</span><b>'+money(o.total)+'</b></div><div><span>Te escribimos a</span><b>'+esc(b.email)+'</b></div></div>'+
   '<p class="fx-note2">Podés ver el estado cuando quieras en <b>Ayuda → Seguí tu pedido</b> con el número y tu email.</p>'+
   '<div class="fx-act col">'+(wa?'<a class="fx-b2" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(txt)+'">Avisar por WhatsApp</a>':'')+'<button type="button" class="fx-b1" data-co="close">Seguir comprando</button></div></div>';}
function sync(){qa('[data-k]',box).forEach(function(el){var k=el.getAttribute('data-k');if(el.type==='radio'){if(el.checked)st[k]=el.value;return;}if(el.type==='file')return;var v=el.value;
  if(['email','name','phone','dni'].indexOf(k)>=0)st.buyer[k]=v.trim();else if(['street','num','floor','city','prov'].indexOf(k)>=0)st.addr[k]=v.trim();else if(k==='cp')st.cp=v.replace(/\D/g,'').slice(0,4);else if(k==='note')st.note=v;else if(k==='cuo')st.cuo=+v;});}
function onInput(e){var el=e.target;var k=el.getAttribute&&el.getAttribute('data-k');if(!k)return;sync();
  if(el.type==='radio'){if(k==='ship'){var p=preview();var so=p.shipOpt;if(so&&so.type!=='retiro'&&st.pay==='ef')st.pay='';}render();}
  else if(k==='cp'&&e.type==='input'&&st.cp.length===4){st.ship='';render();var c=q1('#fx-cp',box);if(c){c.focus();c.setSelectionRange(4,4);}}}
function err(m){var e=q1('.fx-com .fx-err.v',box);if(!e){e=document.createElement('p');e.className='fx-err v';e.setAttribute('role','alert');var a=q1('.fx-com .fx-act',box);a.parentNode.insertBefore(e,a);}e.textContent=m;}
function onClick(e){var c=e.target.closest('[data-co],[data-copy]');if(!c)return;sync();var a=c.getAttribute('data-co');
  if(c.hasAttribute('data-copy')){var v=c.getAttribute('data-copy');try{navigator.clipboard.writeText(v);}catch(x){}c.lastChild.textContent='Copiado';setTimeout(function(){if(c.lastChild)c.lastChild.textContent='Copiar';},1600);return;}
  if(a==='close'){close();return;}
  if(a==='legal'){var l=qa('footer .v3-links button')[0];if(l)l.click();return;}
  if(a==='back'){if(st.step==='mp'||st.step==='tr')return;if(st.step>1){st.step--;render();}else close();return;}
  if(a==='quote'){st.ship='';render();return;}
  if(a==='next'){if(st.step===1){var b=st.buyer;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email))return err('Revisá el email.');if(b.name.length<3||b.name.indexOf(' ')<0)return err('Escribí tu nombre y apellido.');if(b.phone.replace(/\D/g,'').length<8)return err('Revisá el celular (con código de área).');
      ls('buyer',{name:b.name,email:b.email,phone:b.phone});st.step=2;render();}
    else if(st.step===2){var p=preview();if(!p.shipOpt)return err('Elegí cómo recibir el pedido.');var so=p.shipOpt;if(so.type!=='retiro'&&so.id.indexOf('-suc')<0&&!(st.addr.street&&st.addr.num&&st.addr.city))return err('Completá calle, número y localidad.');
      ls('cp',st.cp);ls('addr',st.addr);st.step=3;render();}
    return;}
  if(a==='pay'){if(!st.pay)return;var r=api('nlChkCreate')({lines:st.lines,coupon:st.coupon,cp:st.cp,ship:st.ship,pay:st.pay,buyer:st.buyer,addr:st.addr,note:st.note});
    if(r.err){st.err=r.err;render();return;}st.err='';st.order={id:r.id,n:r.n,total:r.total,state:r.state};clearCart();
    if(r.pay==='mp'){st.step='mp';st.cuo=1;render();}else if(r.pay==='tr'){st.step='tr';render();}else{st.order.done=1;render();}return;}
  if(a==='mp-ok'||a==='mp-no'){var x=api('nlChkPay')(st.order.id,a==='mp-ok'?'approved':'rejected',st.cuo||1);if(x.err)return err(x.err);
    if(a==='mp-ok'){st.order.state='pagado';st.order.done=1;}else st.order.rej=1;render();return;}
  if(a==='to-tr'){var y=api('nlChkPay')(st.order.id,'to_tr');if(y.err)return err(y.err);st.order.total=y.total;st.order.state='a_verificar';st.pay='tr';st.step='tr';render();return;}
  if(a==='tr-ok'||a==='tr-later'){if(a==='tr-ok'){var fi=q1('#fx-comp',box);api('nlChkPay')(st.order.id,'informed',fi&&fi.files&&fi.files[0]?fi.files[0].name:'');}st.order.state='a_verificar';st.order.done=1;render();return;}}
/* vacía el carrito sin el aviso «Vaciaste el pedido · Deshacer» (el pedido ya está registrado) */
function clearCart(){var c=q1('#btn-clear');if(c)c.click();var hide=function(){qa('body *').forEach(function(e){if(e.children.length<4&&/^Vaciaste el pedido/.test((e.textContent||'').trim())&&getComputedStyle(e).position==='fixed')e.style.display='none';});};hide();setTimeout(hide,60);setTimeout(hide,300);}

/* ---- seguimiento del pedido (Ayuda → Seguí tu pedido) ---- */
function trackOpen(){var o=document.createElement('div');o.className='fx-ov';o.innerHTML='<div class="fx-md" role="dialog" aria-modal="true" aria-labelledby="fx-tk-t"><button type="button" class="fx-x" aria-label="Cerrar">'+IC.x+'</button><h3 id="fx-tk-t">Seguí tu pedido</h3>'+
  '<div class="fx-fg"><label class="fx-f" for="fx-tn"><span>Número de pedido</span><input id="fx-tn" placeholder="W-12" autocomplete="off"></label><label class="fx-f" for="fx-tw"><span>Email o celular de la compra</span><input id="fx-tw" autocomplete="email"></label></div>'+
  '<div class="fx-act"><button type="button" class="fx-b1" id="fx-tgo">Ver estado</button></div><div id="fx-tres" aria-live="polite"></div></div>';
  var close2=function(){o.remove();document.removeEventListener('keydown',kd);};var kd=function(e){if(e.key==='Escape')close2();};document.addEventListener('keydown',kd);
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.fx-x'))return close2();if(e.target.closest('#fx-tgo')){var r=api('nlChkStatus')(q1('#fx-tn',o).value,q1('#fx-tw',o).value);var out=q1('#fx-tres',o);
    if(r.err){out.innerHTML='<p class="fx-err">'+esc(r.err)+'</p>';return;}
    out.innerHTML='<div class="fx-trk"><p><b>'+esc(r.n)+'</b> · '+esc(r.state)+' · '+esc(r.pay)+'</p><ol class="fx-tl">'+r.flow.map(function(s,i){return '<li class="'+(i<r.step?'done':i===r.step?'on':'')+'">'+esc(s)+'</li>';}).join('')+'</ol><p>'+esc(r.ship)+(r.track?' · guía '+esc(r.track):'')+' · '+r.items+' producto(s) · '+money(r.total)+'</p></div>';}});
  document.body.appendChild(o);setTimeout(function(){q1('#fx-tn',o).focus();},30);}
function trackLink(){var h=q1('.fx-fcols .fx-fc button[data-fx="how"]');if(!h||q1('[data-fx="track"]'))return;var b=document.createElement('button');b.type='button';b.setAttribute('data-fx','track');b.textContent='Seguí tu pedido';h.after(b);b.addEventListener('click',function(e){e.stopPropagation();trackOpen();});}
function start(){watch();trackLink();setTimeout(trackLink,1500);setTimeout(trackLink,4000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,50);});else setTimeout(start,50);
window.fxCheckout={open:open,track:trackOpen};
})();
