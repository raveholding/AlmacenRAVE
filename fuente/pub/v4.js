/* ===== V27.70 · Tienda «Dark Luxury»: acomodos que el CSS solo no puede hacer =====
   Barra superior compacta (logo + estado + buscador + tema + carrito), nombres en Title Case, monograma RAVE en los productos sin foto,
   barra de progreso en la tarjeta del Club y pie en 3 columnas. No toca la lógica del pedido: sólo mueve y rotula elementos. */
(function(){
  var doc=document, root=doc.documentElement;
  if(!window.RAVE_V4||!root.classList.contains('v4')) return;
  function $(s,r){ return (r||doc).querySelector(s); }
  function $$(s,r){ return Array.prototype.slice.call((r||doc).querySelectorAll(s)); }
  function en(){ return window.RAVE_LANGV==='en'||root.lang==='en'; }
  function L(es,e){ return en()?e:es; }

  /* ---------- 1) orden de arriba: instalar → cintilla de envío → barra fija ---------- */
  var header=$('header'), promo=$('.promo-banner');
  var LOGO='__V4_LOGO__';
  var logoEl=header&&$('img.logo',header);
  if(logoEl&&LOGO.indexOf('data:')===0&&!logoEl.dataset.orig){ logoEl.dataset.orig=logoEl.src; logoEl.src=LOGO; }
  if(promo&&header&&promo.nextElementSibling!==header&&header.parentNode===promo.parentNode) header.parentNode.insertBefore(promo,header);

  /* ---------- 2) barra superior: compartir (ícono), tema y «Mi Carrito» ---------- */
  var tools=header&&$('.top-tools',header);
  var SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>';
  var share=$('#share-menu');
  if(share&&!share.dataset.v4){ share.dataset.v4='1'; var sp=share.firstElementChild; if(sp&&!sp.classList.contains('st-txt')) sp.outerHTML=SHARE; }
  var cartBtn=$('#v4-cart');
  if(tools&&!cartBtn){
    tools.insertAdjacentHTML('beforeend','<button type="button" class="v4-cart" id="v4-cart" aria-haspopup="dialog">'+BAG+'<span class="v4-cart-t"></span><b id="v4-cart-n" aria-hidden="true">0</b></button>');
    cartBtn=$('#v4-cart');
    cartBtn.addEventListener('click',function(){ var cb=$('#cart-bar'); if(cb) cb.click(); });
  }
  function cartLabels(){
    if(!cartBtn) return;
    var t=$('.v4-cart-t',cartBtn); if(t) t.textContent=L('Mi Carrito','My cart');
    var n=($('#cb-count')||{}).textContent||'0';
    cartBtn.setAttribute('aria-label',L('Ver mi pedido','View my order')+' ('+n+')');
  }
  function cartSync(){
    var n=($('#cb-count')||{}).textContent||'0', b=$('#v4-cart-n'); if(b) b.textContent=n;
    cartLabels();
  }
  var cc=$('#cb-count');
  if(cc){ new MutationObserver(cartSync).observe(cc,{childList:true,characterData:true,subtree:true}); }
  cartSync();
  $$('#lang-es,#lang-en').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(function(){ cartLabels(); v4Foot(true); },60); }); });

  /* ---------- 3) estado en vivo y buscador: dentro de la barra (escritorio) o debajo (celular) ---------- */
  var sub=$('#v4-sub'), toolbar=$('#toolbar');
  if(!sub&&toolbar){ toolbar.insertAdjacentHTML('beforebegin','<div id="v4-sub"></div>'); sub=$('#v4-sub'); }
  var mq=window.matchMedia?window.matchMedia('(max-width:899px)'):{matches:false};
  function place(){
    var pill=$('#alc-pill'), sw=$('#search-wrap'); if(!header||!tools) return;
    if(mq.matches){
      if(sub){ if(pill&&pill.parentNode!==sub) sub.appendChild(pill); if(sw&&sw.parentNode!==sub) sub.appendChild(sw); }
    }else{
      if(pill&&pill.parentNode!==header) header.insertBefore(pill,tools);
      if(sw&&sw.parentNode!==header) header.insertBefore(sw,tools);
    }
  }
  place();
  if(mq.addEventListener) mq.addEventListener('change',place); else if(mq.addListener) mq.addListener(place);

  /* ---------- 4) nombres en Title Case (sólo lo que se ve; el pedido conserva el nombre original) ---------- */
  var SMALL=/^(de|del|la|las|el|los|y|e|o|u|con|sin|para|por|en|a|al|lt|lts|ml|cc|kg|gr|g|x|c\/)$/i;
  function tc(s){
    var letters=s.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g,'');
    if(letters.length<4) return s;
    var up=letters.replace(/[^A-ZÁÉÍÓÚÜÑ]/g,'').length;
    if(up/letters.length<0.7) return s;
    var first=true;
    return s.toLowerCase().replace(/[a-záéíóúüñ][a-záéíóúüñ'’.]*/g,function(w){
      var out=(!first&&SMALL.test(w))?w:w.charAt(0).toUpperCase()+w.slice(1);
      first=false; return out; });
  }
  var NAMES='.c-name,.row-name,.featured .name,.cp-name,#pm-name,.xs-n';
  function titleCase(){
    $$(NAMES).forEach(function(el){
      if(el.children.length) return;
      var t=el.textContent, n=tc(t); if(n!==t) el.textContent=n; });
  }

  /* ---------- 5) productos sin foto: monograma de RAVE sobre fondo oscuro ---------- */
  var MONO='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="g" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#27272c"/><stop offset="1" stop-color="#0c0c0e"/></radialGradient></defs><rect width="120" height="120" fill="url(#g)"/><g fill="none" stroke="#C59B27" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="35" stroke-width="1.4" opacity=".5"/><circle cx="60" cy="60" r="31" stroke-width=".6" opacity=".35"/><path d="M49 82V38h16a12 12 0 0 1 0 24H49M64 62l14 20" stroke-width="4.2" opacity=".55"/></g></svg>');
  function placeholders(){
    $$('img[data-ilus]').forEach(function(im){ if(im.dataset.v4) return; im.dataset.v4='1'; im.src=MONO; if(im.parentNode&&im.parentNode.classList&&im.parentNode.classList.contains('row-thumb')) im.parentNode.classList.add('v4-ph'); im.alt=L('Foto próximamente','Photo coming soon'); });
  }

  /* ---------- 6) tarjeta del Club: barra de progreso de sellos ---------- */
  function clubProgress(){
    var h=$('#club-mini .ch-sth'); if(!h||h.nextElementSibling&&h.nextElementSibling.classList.contains('v4-prog')) return;
    var m=(h.textContent||'').match(/(\d+)\s*\/\s*(\d+)/); if(!m) return;
    var pct=Math.max(0,Math.min(100,Math.round(+m[1]*100/Math.max(1,+m[2]))));
    h.insertAdjacentHTML('afterend','<div class="v4-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+m[2]+'" aria-valuenow="'+m[1]+'"><i style="width:'+pct+'%"></i></div>');
  }

  /* ---------- 7) contacto: ícono de WhatsApp de verdad ---------- */
  var WA='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.3-.6-2.3-1.4-3-2.8-.1-.2 0-.4.1-.5l.4-.5.2-.4c.1-.1 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.3-.9 2.1.1 1 .5 1.9 1.1 2.7 1.1 1.5 2.5 2.7 4.3 3.3 1.5.5 2.2.4 2.7.3.6-.1 1.4-.7 1.6-1.4.2-.7.2-1.2.1-1.4l-.4-.3z"/></svg>';
  /* tarjeta de WhatsApp fuera (escriben por el chat de la web); en su lugar «Armá tu evento» si el calculador está publicado + botón flotante */
  function evOn(){ try{ var R=window.parent.RAVE_EV&&window.parent.RAVE_EV.rules(); return !!(R&&R.items&&R.items.length); }catch(e){ return false; } }
  function evOpen(e){ if(e) e.preventDefault(); try{ window.RAVE_EV_OPEN(); }catch(x){} }
  function contact(){
    var loc=$('#v3-loc'), on=evOn();
    if(loc){
      $$('.vl-wa',loc).forEach(function(c){ c.remove(); });
      var side=$('.vl-side',loc), has=$('.vl-ev',loc);
      if(on&&side&&!has){ var d=doc.createElement('div'); d.className='vl-card vl-ev';
        d.innerHTML='<div class="vl-ic vl-ic-ev" aria-hidden="true">🎉</div><b>'+L('Armá tu evento','Plan your event')+'</b><small>'+L('Cumpleaños, juntadas o fiestas: calculá cuánta comida y bebida necesitás y mirá el presupuesto al instante.','Birthdays or parties: work out how much food and drink you need, with an instant quote.')+'</small><a href="#" role="button">'+L('Calcular mi evento','Plan my event')+'</a>';
        d.querySelector('a').addEventListener('click',evOpen); side.appendChild(d); }
      if(!on&&has) has.remove();
      loc.classList.toggle('v4-two',!on);
    }
    $$('#v3-loc .vl-ic:not(.vl-ic-ev)').forEach(function(ic){ if(!ic.dataset.v4){ ic.dataset.v4='1'; ic.innerHTML=WA; } });
    var fab=$('#v4-ev-fab');
    if(on&&!fab){ fab=doc.createElement('button'); fab.id='v4-ev-fab'; fab.type='button'; fab.textContent='🎉'; fab.setAttribute('aria-label',L('Armá tu evento','Plan your event')); fab.title=L('Armá tu evento','Plan your event'); fab.addEventListener('click',evOpen); doc.body.appendChild(fab); }
    if(!on&&fab) fab.remove();
  }

  /* ---------- 8) pie en 3 columnas ---------- */
  var footBusy=false;
  function v4Foot(force){
    var ft=$('footer.v3-foot'); if(!ft||footBusy) return;
    if(ft.querySelector('.v4-fgrid')&&!force) return;
    if(ft.querySelector('.v4-fgrid')) return; /* ya armado: si v3 lo rehace, el observador vuelve a llamar */
    footBusy=true;
    try{
      var q=function(s){ return ft.querySelector(s); };
      var fb=q('.v3-fb'), addr=fb&&fb.nextElementSibling, acts=q('.v3-acts'), soc=q('.v3-soc'), links=q('.v3-links'), fis=q('.v3-fis'),
          arrep=q('.v3-arrep'), lang=q('.lang-toggle'), team=q('#team-access-btn'), dev=q('.v3-dev'), vb=q('.v3-vb'), smalls=$$('.v3-small',ft).filter(function(x){ return x!==vb; });
      if(!fb||!addr) return;
      var logo=header&&$('img.logo',header), L1=doc.createElement('div'), C=doc.createElement('div'), R=doc.createElement('div');
      L1.className='v4-fcol'; C.className='v4-fcol'; R.className='v4-fcol r';
      L1.appendChild(fb);
      addr.className='v4-faddr'; L1.appendChild(addr);
      if(soc) L1.appendChild(soc);
      if(acts) L1.appendChild(acts);
      smalls.forEach(function(sm){ if(/18/.test(sm.textContent)){ sm.classList.add('v4-legal18'); sm.innerHTML=sm.textContent.replace(/^\s*🔞\s*/,''); L1.appendChild(sm); } });
      if(!fis){ fis=doc.createElement('div'); fis.className='v3-fis'; fis.innerHTML='<div class="v3-fd"><b>Almacén RAVE</b><span>CUIT 20-36128276-4</span><span>IVA Responsable Inscripto</span></div>'; }
      C.appendChild(fis);
      if(arrep){ var ab=$('button',arrep); if(ab) ab.textContent=ab.textContent.replace(/^\s*↩️?\s*/,''); C.appendChild(arrep); }
      if(links) C.appendChild(links);
      smalls.forEach(function(sm){ if(!sm.classList.contains('v4-legal18')) C.appendChild(sm); });
      if(lang) R.appendChild(lang);
      if(team) R.appendChild(team);
      if(dev) R.appendChild(dev);
      if(vb) R.appendChild(vb);
      var g=doc.createElement('div'); g.className='v4-fgrid'; g.appendChild(L1); g.appendChild(C); g.appendChild(R);
      ft.insertBefore(g,ft.firstChild);
    } finally { footBusy=false; }
  }

  /* ---------- 9) pasada general y observadores (el catálogo y el pie se vuelven a dibujar al sincronizar) ---------- */
  function pass(){ place(); titleCase(); placeholders(); clubProgress(); contact(); v4Foot(); }
  var pending=0;
  function soon(){ if(pending) return; pending=setTimeout(function(){ pending=0; pass(); },80); }
  ['#catalogo-menu','#cart-items','#club-mini','#v3-loc','footer.v3-foot','#product-modal-overlay'].forEach(function(s){
    var el=$(s); if(el) new MutationObserver(soon).observe(el,{childList:true,subtree:true}); });
  pass();
  window.addEventListener('load',pass);
  setTimeout(pass,600); setTimeout(pass,2000);
})();
