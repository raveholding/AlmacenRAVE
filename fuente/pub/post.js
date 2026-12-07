/* ===== Sistema RAVE · fidelización, cupones, legal, acceso del equipo ===== */
(function(){
  var API=null; try{ API=window.parent.RAVE_API; }catch(e){}
  if(!API) return;
  var $=function(s,r){return (r||document).querySelector(s);};
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function L(es,en){return (window.RAVE_LANG&&window.RAVE_LANG()==='en')?en:es;}
  function money(p){return '$ '+Math.round(p).toLocaleString('es-AR');}
  function toast(t){var el=$('#rv-toast'); if(!el) return; el.textContent=t; el.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(function(){el.classList.remove('show');},2400);}
  function copy(t){ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(t); var ta=document.createElement('textarea'); ta.value=t; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');}catch(e){} ta.remove(); return Promise.resolve(); }

  /* --- acceso del equipo: botón, doble clic en el título y 5 toques al logo --- */
  function openPanel(){ try{ API.openPanel(); }catch(e){} }
  var tb=$('#team-access-btn'); if(tb) tb.addEventListener('click',openPanel);
  var bt=$('#brand-title'); if(bt) bt.addEventListener('dblclick',openPanel);
  var lg=$('header .logo'), taps=[];
  if(lg) lg.addEventListener('click',function(){var t=Date.now(); taps=taps.filter(function(x){return t-x<3000;}); taps.push(t); if(taps.length>=5){taps=[]; openPanel();}});
  if(API.site().hideTeamBtn&&tb) tb.style.display='none';

  /* --- cupones públicos --- */
  function renderCoupons(){
    var box=$('#coupons-block'), list=$('#coupons-list'); if(!box||!list) return;
    var id=null; try{id=localStorage.getItem('rave.card');}catch(e){}
    var cs=API.coupons(id);
    box.hidden=!cs.length;
    list.innerHTML=cs.map(function(c){
      return '<div class="cp-card"><div class="cc-txt"><b class="cc-code">'+esc(c.code)+'</b><div class="cc-d">'+esc(c.desc)+'</div><div class="cc-s">'+esc(c.cond)+'</div></div><button type="button" data-copy="'+esc(c.code)+'">'+L('Copiar','Copy')+'</button></div>';}).join('');
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-copy]'); if(!b) return;
    var code=b.getAttribute('data-copy'); copy(code).then(function(){toast(L('Código copiado','Code copied')+': '+code);});
    var inp=$('#cp-coupon-in'); if(inp) inp.value=code;
  });

  /* --- cupón dentro del pedido (se valida de nuevo en el mostrador) --- */
  var applied=null;
  function msg(t,cls){var m=$('#cp-coupon-msg'); if(!m) return; m.textContent=t||''; m.className=cls||'';}
  function drawDisc(total){
    var old=$('#cp-disc-row'); if(old) old.remove();
    if(!applied) return;
    var r=API.couponInfo(applied,total); 
    if(!r.ok){ msg(L(r.msg,r.msgEn||r.msg),'bad'); applied=null; return; }
    msg(L('Cupón '+r.code+' aplicado: '+r.desc,'Coupon '+r.code+' applied: '+(r.descEn||r.desc)),'ok');
    var row=document.createElement('div'); row.id='cp-disc-row'; row.className='cp-total-row disc';
    row.innerHTML='<span>'+L('Total con cupón (estimado)','Total with coupon (estimate)')+'</span><span>'+money(r.total)+'</span>';
    var tr=$('.cp-total-row'); tr.parentNode.insertBefore(row,tr.nextSibling);
  }
  window.RAVE_COUPON_RENDER=function(total){drawDisc(total);};
  window.RAVE_COUPON_LINES=function(lines,total){
    if(!applied) return; var r=API.couponInfo(applied,total); if(!r.ok) return;
    lines.push('Cupón: '+r.code+' (se valida en el local) — total estimado con cupón: '+money(r.total));
  };
  window.RAVE_ORDER_LOG=function(items,total){ try{ API.orderRequest({items:items,total:total,coupon:applied||''}); }catch(e){} };
  var ok=$('#cp-coupon-ok'), inp=$('#cp-coupon-in');
  if(ok) ok.addEventListener('click',function(){
    var code=(inp.value||'').trim().toUpperCase(); if(!code){msg('');applied=null;drawDisc(0);return;}
    var tot=window.RAVE_CART_TOTAL||0; var r=API.couponInfo(code,tot);
    if(!r.ok){applied=null;msg(L(r.msg,r.msgEn||r.msg),'bad');var o=$('#cp-disc-row');if(o)o.remove();return;}
    applied=r.code; drawDisc(tot);
  });

  /* --- tarjeta de fidelización --- */
  /* V26.19: tarjeta de EJEMPLO (como en todos los menús de Sistema VB): muestra cómo se ve la tarjeta, la meta y el premio antes de sumarse */
  function renderSample(){
    var box=$('#loy-sample'); if(!box) return; var s={}; try{s=API.site()||{};}catch(e){}
    var cl=s.club||{}, g=Math.max(2,Math.min(30,+cl.goal||10)), n=Math.min(g-1,Math.max(1,Math.round(g*0.6))), rw=String(cl.reward||'');
    var dots=''; for(var i=0;i<g;i++){ var on=i<n, pz=(i===g-1); dots+='<i class="'+(on?'on':'')+(pz&&!on?' loy-pz':'')+'">'+(on?'★':(pz?'🎁':(i+1)))+'</i>'; }
    box.innerHTML='<div class="loy-card loy-sample"><span class="loy-ej">'+L('EJEMPLO','SAMPLE')+'</span><h3>'+L('Así se ve tu tarjeta','This is how your card looks')+'</h3>'
     +'<div class="loy-sub">'+L('Un sello por cada compra','One stamp per purchase')+'</div>'
     +'<div class="loy-stamps" style="grid-template-columns:repeat('+Math.min(g,5)+',1fr)">'+dots+'</div>'
     +'<div class="loy-meta"><span>'+n+' / '+g+' '+L('sellos','stamps')+'</span><span>'+L('Te faltan '+(g-n),(g-n)+' to go')+'</span></div>'
     +(rw&&!/a definir/i.test(rw)?'<div class="loy-reward">🎁 '+L('Con ','With ')+g+L(' sellos: ',' stamps: ')+esc(rw)+'</div>':'')
     +'</div>';
  }
  var tick=null;
  function cardId(){try{return localStorage.getItem('rave.card')||'';}catch(e){return '';}}
  function stopTick(){clearInterval(tick);tick=null;}
  function renderCard(){
    var id=cardId(), c=id?API.card(id):null;
    var no=$('#loy-nocard'), cd=$('#loy-card'); if(!no||!cd) return;
    stopTick();
    var rec=document.querySelector('.loy-rec'), canRec=!(API.canRecover&&!API.canRecover());
    if(rec) rec.style.display=canRec?'':'none';
    var nt=$('#loy-nocard-txt'); if(nt&&!canRec) nt.textContent=L('Tu tarjeta se crea al sumarte al Club (formulario de arriba) y queda guardada en este celular. Si ya eras socio y no la ves (cambiaste de celular o borraste los datos del navegador), pedila por WhatsApp: el negocio te manda el enlace de tu tarjeta y al abrirlo vuelve a quedar guardada.','Your card is created when you join the Club (form above) and is kept on this phone. If you were already a member and cannot see it (new phone or cleared browser data), ask for it on WhatsApp: the shop sends you your card link and opening it saves it again.');
    var ask=$('#loy-ask'); if(ask){ ask.hidden=canRec; if(!canRec){ var sw=''; try{sw=API.site().wa||'';}catch(e){} sw=String(sw).replace(/\D/g,'')||String(window.RAVE_WA||'').replace(/\D/g,''); ask.onclick=function(){ window.open('https://wa.me/'+sw+'?text='+encodeURIComponent(L('Hola! Ya soy socio del Club pero no veo mi tarjeta en este celular. ¿Me mandan el enlace de mi tarjeta? Mi nombre es: ','Hi! I am already a Club member but I cannot see my card on this phone. Could you send me my card link? My name is: ')),'_blank','noopener'); }; } }
    if(!c){ renderSample(); no.hidden=false; cd.hidden=true; if(id&&canRec){try{localStorage.removeItem('rave.card');}catch(e){}} renderPlans(null); return; }
    no.hidden=true; cd.hidden=false;
    var dots=''; for(var i=0;i<c.goal;i++) dots+='<i class="'+(i<c.stamps?'on':'')+'">'+(i<c.stamps?'★':'')+'</i>';
    var left=Math.max(0,c.goal-c.stamps);
    cd.innerHTML='<div class="loy-card"><h3>'+esc(c.name)+'</h3><div class="loy-sub">'+(c.pending?L('Socio N° en trámite · el negocio la activa en unos segundos','Member # pending · the shop activates it in a few seconds'):L('Socio N° ','Member # ')+esc(c.num))+'</div>'
     +'<div class="loy-stamps" style="grid-template-columns:repeat('+Math.min(c.goal,5)+',1fr)">'+dots+'</div>'
     +'<div class="loy-meta"><span>'+c.stamps+' / '+c.goal+' '+L('sellos','stamps')+'</span><span>'+(left?L('Te faltan '+left,left+' to go'):L('¡Tenés un premio!','You have a reward!'))+'</span></div>'
     +(c.rewards?'<div class="loy-reward">🎁 '+L('Premio disponible: ','Reward available: ')+esc(c.rewardText)+(c.rewards>1?' (x'+c.rewards+')':'')+'</div>':'')
     +(c.member?'<div class="loy-member">⭐ '+esc(c.member.name)+' · '+L('hasta ','until ')+esc(c.member.until)+(c.member.pct?' · '+c.member.pct+'% '+L('de descuento en el mostrador','off at the counter'):'')+'</div>':'')
     +'<button type="button" class="loy-btn" id="loy-full">'+L('Abrir mi tarjeta digital','Open my digital card')+'</button>'
     +'<div id="loy-codebox"></div>'
     +'<button type="button" class="loy-btn" id="loy-show">'+L('Mostrar mi código para sumar sello','Show my code to get a stamp')+'</button>'
     +'<p class="loy-tip">'+L('Tip: agregá esta página a la pantalla de inicio de tu celular para tener tu tarjeta siempre a mano. Si la perdés, en el mostrador te pueden sumar los sellos con tu DNI.','Tip: add this page to your phone home screen to keep your card at hand. If you lose it, the counter can add your stamps with your ID number.')+'</p>'
     +'<div class="loy-wallet"><button type="button" class="wal-btn wal-apple" id="loy-apple">'+L('Agregar a Apple Wallet','Add to Apple Wallet')+'</button><button type="button" class="wal-btn wal-google" id="loy-google">'+L('Guardar en Google Wallet','Save to Google Wallet')+'</button></div><div id="loy-walbox" role="status" hidden></div>'
     +'<button type="button" class="loy-btn loy-alt" id="loy-save">'+L('Guardar mi tarjeta (por si cambio de celular)','Save my card (in case I change phones)')+'</button><div id="loy-savebox" hidden></div>'
     +'<button type="button" class="loy-link" id="loy-out">'+L('No soy yo / quitar tarjeta de este dispositivo','Not me / remove card from this device')+'</button></div>';
    $('#loy-show').addEventListener('click',showCode);
    $('#loy-full').addEventListener('click',function(){ try{ var pw=window.parent; pw.history.replaceState(null,'',pw.location.href.split('#')[0]+'#mitarjeta'); }catch(e){} mtOpen(); });
    $('#loy-save').addEventListener('click',toggleSave);
    $('#loy-apple').addEventListener('click',function(){walletGo('apple');});
    $('#loy-google').addEventListener('click',function(){walletGo('google');});
    $('#loy-out').addEventListener('click',function(){try{localStorage.removeItem('rave.card');}catch(e){} renderCard(); renderCoupons();});
    renderPlans(c);
  }
  /* --- Apple Wallet / Google Wallet: en la demo es una simulación rotulada; sin cuenta del comercio, se explica qué falta --- */
  function walletGo(kind){
    var box=$('#loy-walbox'); if(!box) return; var r=null; try{ r=API.wallet?API.wallet(cardId(),kind):null; }catch(e){}
    var nm=kind==='apple'?'Apple Wallet':'Google Wallet';
    if(r&&r.mode==='demo'&&r.html){ box.innerHTML=r.html+'<button type="button" class="loy-link" id="wal-close">'+L('Cerrar','Close')+'</button>'; box.hidden=false; var x=$('#wal-close'); if(x) x.addEventListener('click',function(){box.hidden=true;}); return; }
    if(r&&r.mode==='live'&&r.url&&/^https:\/\//.test(r.url)){ window.open(r.url,'_blank','noopener'); return; }
    box.innerHTML='<p class="loy-tip">'+L(nm+' todavía no está activado en este comercio. Mientras tanto guardá tu tarjeta con «Guardar mi tarjeta» (enlace e imagen con QR) o agregá esta página a la pantalla de inicio.',nm+' is not enabled by this shop yet. Meanwhile save your card with “Save my card” (link and QR image) or add this page to your home screen.')+'</p>'; box.hidden=false;
  }
  /* --- guardar la tarjeta fuera del navegador: enlace, compartir e imagen con QR --- */
  function toggleSave(){
    var box=$('#loy-savebox'); if(!box) return; if(!box.hidden){box.hidden=true;return;}
    var id=cardId(), p=null; try{p=API.cardPortable?API.cardPortable(id):null;}catch(e){}
    if(!p){ box.innerHTML='<p class="loy-tip">'+L('No pudimos preparar tu tarjeta para guardarla. Probá de nuevo en unos segundos.','We could not prepare your card to be saved. Please try again in a few seconds.')+'</p>'; box.hidden=false; return; }
    box.innerHTML='<p class="loy-tip">'+L('Este enlace es tu tarjeta personal: si cambiás de celular o se borran los datos del navegador, abrilo (o escaneá el QR de la imagen) y tu tarjeta vuelve. No lo compartas con nadie.','This link is your personal card: if you change phones or the browser data is cleared, open it (or scan the QR in the image) and your card comes back. Do not share it.')+'</p>'
      +'<button type="button" class="loy-btn" id="sv-img">'+L('Descargar imagen con QR','Download image with QR')+'</button>'
      +'<button type="button" class="loy-btn loy-alt" id="sv-copy">'+L('Copiar enlace de mi tarjeta','Copy my card link')+'</button>'
      +(navigator.share?'<button type="button" class="loy-btn loy-alt" id="sv-share">'+L('Compartir conmigo (WhatsApp, correo, notas)','Send to myself (WhatsApp, email, notes)')+'</button>':'')
      +'<div class="loy-tip" id="sv-msg" role="status"></div>';
    box.hidden=false;
    function say(t){var m=$('#sv-msg'); if(m) m.textContent=t;}
    $('#sv-copy').addEventListener('click',function(){
      var done=function(){say(L('Enlace copiado. Pegalo en tus notas o mandátelo por WhatsApp.','Link copied. Paste it in your notes or send it to yourself on WhatsApp.'));};
      try{ navigator.clipboard.writeText(p.link).then(done,function(){prompt(L('Copiá el enlace:','Copy the link:'),p.link);}); }catch(e){ prompt(L('Copiá el enlace:','Copy the link:'),p.link); }
    });
    var sh=$('#sv-share'); if(sh) sh.addEventListener('click',function(){ navigator.share({title:L('Mi tarjeta del Club','My Club card'),text:L('Mi tarjeta del Club (personal, no la compartas):','My Club card (personal, do not share):'),url:p.link}).catch(function(){}); });
    $('#sv-img').addEventListener('click',function(){ drawCardPng(p,id,function(ok){ say(ok?L('Listo: la imagen se descargó. Guardala en tu galería.','Done: the image was downloaded. Keep it in your gallery.'):L('No se pudo generar la imagen en este navegador. Usá «Copiar enlace».','The image could not be created in this browser. Use “Copy link”.')); }); });
  }
  function drawCardPng(p,id,cb){
    try{
      var c=document.createElement('canvas'); c.width=720; c.height=460; var g=c.getContext('2d');
      g.fillStyle='#242220'; g.fillRect(0,0,720,460); g.strokeStyle='#c9963e'; g.lineWidth=6; g.strokeRect(12,12,696,436);
      g.fillStyle='#c9963e'; g.font='700 30px Poppins,Arial,sans-serif'; var t=''; try{t=API.site().title||'';}catch(e){} g.fillText(String(t||'Club').slice(0,28),40,70);
      g.fillStyle='#fff'; g.font='600 26px Poppins,Arial,sans-serif'; g.fillText(L('Tarjeta del Club','Club card'),40,112);
      g.font='700 34px Poppins,Arial,sans-serif'; g.fillText(String(p.name||'').slice(0,18),40,190);
      g.fillStyle='#d9cbb0'; g.font='500 18px Poppins,Arial,sans-serif';
      L('Escaneá el QR con la cámara','Scan the QR with your camera').split('\n').forEach(function(l,i){g.fillText(l,40,250+i*26);});
      g.fillText(L('para recuperar tu tarjeta en un celular nuevo.','to get your card back on a new phone.'),40,276);
      g.fillStyle='#e8c98d'; g.font='500 15px Poppins,Arial,sans-serif'; g.fillText(L('Personal: no la compartas con nadie.','Personal: do not share it.'),40,420);
      var img=new Image(); var url=URL.createObjectURL(new Blob([p.qr],{type:'image/svg+xml'}));
      img.onload=function(){ g.fillStyle='#fff'; g.fillRect(400,60,290,290); g.drawImage(img,405,65,280,280); URL.revokeObjectURL(url);
        c.toBlob(function(b){ if(!b) return cb(false); var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='mi-tarjeta-del-club.png'; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href); a.remove();},1500); cb(true); },'image/png'); };
      img.onerror=function(){ cb(false); }; img.src=url;
    }catch(e){ cb(false); }
  }
  function showCode(){
    var id=cardId(), box=$('#loy-codebox'); if(!id||!box) return;
    function draw(){
      var k=API.cardCode(id); if(!k){box.innerHTML=''; stopTick(); return;}
      box.innerHTML='<div class="loy-code">'+k.qr+'<div class="lc-n">'+(k.pending?esc(k.otp):esc(k.socio)+' · '+esc(k.otp))+'</div>'+(k.pending?'<div class="lc-s">'+L('Tarjeta todavía no activada: mostrá igual este QR en el mostrador.','Card not activated yet: show this QR at the counter anyway.')+'</div>':'')+'<div class="lc-s">'+L('Mostralo en el mostrador · vence en ','Show it at the counter · expires in ')+'<b id="lc-t">'+k.secs+'</b> s · '+L('un sello por día','one stamp per day')+'</div></div>';
    }
    draw(); stopTick();
    tick=setInterval(function(){
      var t=$('#lc-t'); if(!t){stopTick();return;}
      var s=+t.textContent-1; if(s<=0){draw();} else t.textContent=s;
      if(!$('#loy-card')||$('#loy-card').hidden) stopTick();
    },1000);
  }
  function renderPlans(c){
    var box=$('#plans-box'), list=$('#plans-list'); if(!box) return;
    var ps=API.plans(); box.hidden=!ps.length;
    list.innerHTML=ps.map(function(p){return '<div class="pl"><b>'+esc(p.name)+'</b> · '+money(p.price)+' / '+esc(p.period)+'<br>'+esc(p.desc)+'</div>';}).join('');
  }

  /* --- TIENDA CON ENVÍOS: entrega, costo por provincia y datos de envío en el carrito (sólo si el comercio la activó) --- */
  (function(){
    var panel=$('#cart-panel'), totalRow=panel&&panel.querySelector('.cp-total-row'); if(!panel||!totalRow) return;
    var box=document.createElement('div'); box.id='ship-box'; box.hidden=true; panel.insertBefore(box,totalRow);
    var S0={method:'',prov:'',f:{}};
    function cfg(){ try{ var s=API.site(); return (s&&s.ship&&s.ship.mode==='tienda')?s.ship:null; }catch(e){ return null; } }
    function sub(){ var t=$('#cp-total-val'); if(!t) return 0; return parseInt(String(t.textContent).replace(/[^\d,]/g,'').split(',')[0]||'0',10)||0; }
    function hasAlc(){ var alc=window.RAVE_CATS_ALC||[], pr=[]; try{pr=API.catalog().productos||[];}catch(e){}
      var rows=panel.querySelectorAll('.cp-item[data-pid]'); for(var i=0;i<rows.length;i++){ var id=rows[i].getAttribute('data-pid'); for(var j=0;j<pr.length;j++){ if(String(pr[j].id)===id && alc.indexOf(pr[j].cat)>=0) return true; } } return false; }
    function options(c){ var o=[]; if(c.pickup) o.push(['pickup',L('Retiro en el local','Pick up at the shop')]); if(c.local) o.push(['local',L('Envío local','Local delivery')]); if(c.zones.length||c.rest) o.push(['nacional',L('Envío a otra provincia','Shipping to another province')]); return o; }
    /* devuelve {fee:Number|null, eta, label, free} (null = a cotizar) */
    function quote(c,m,prov,s){
      if(m==='pickup') return {fee:0,eta:'',label:L('Retiro sin costo','Free pick up')};
      if(m==='local'){ var f=c.local.fee, fr=c.local.free>0&&s>=c.local.free; return {fee:fr?0:f,eta:'',label:fr?L('Envío gratis','Free delivery'):''}; }
      var z=null; for(var i=0;i<c.zones.length;i++){ if(c.zones[i].prov===prov) z=c.zones[i]; }
      if(z){ var free=z.free>0&&s>=z.free; return {fee:free?0:z.fee,eta:z.eta,label:free?L('Envío gratis','Free shipping'):'',carrier:z.carrier}; }
      if(c.rest&&prov==='__rest') return c.rest.quote?{fee:null,eta:c.rest.eta,label:L('A cotizar por WhatsApp','Quoted on WhatsApp')}:{fee:c.rest.fee,eta:c.rest.eta,label:''};
      return null;
    }
    function esc2(t){ return String(t==null?'':t).replace(/[&<>"']/g,function(ch){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];}); }
    function fld(id,lbl,ph,mx){ return '<label for="'+id+'">'+lbl+'</label><input id="'+id+'" maxlength="'+mx+'" placeholder="'+esc2(ph||'')+'" autocomplete="off" value="'+esc2(S0.f[id]||'')+'">'; }
    function render(){
      var c=cfg(); if(!c){ box.hidden=true; box.innerHTML=''; return; }
      var op=options(c); if(!op.length){ box.hidden=true; return; }
      if(!S0.method||!op.some(function(x){return x[0]===S0.method;})) S0.method=op[0][0];
      var h='<h4 class="sh-h">'+L('Entrega','Delivery')+'</h4><div class="sh-opts" role="radiogroup" aria-label="'+L('Forma de entrega','Delivery method')+'">';
      op.forEach(function(x){ h+='<label class="sh-opt"><input type="radio" name="sh-m" value="'+x[0]+'" '+(S0.method===x[0]?'checked':'')+'> '+x[1]+'</label>'; });
      h+='</div>';
      if(S0.method==='pickup'){ h+='<p class="sh-n">'+esc2(c.pickup.place)+(c.pickup.hours?' · '+esc2(c.pickup.hours):'')+'</p>'; }
      else {
        if(S0.method==='nacional'){
          h+='<label for="sh-prov">'+L('Provincia','Province')+'</label><select id="sh-prov"><option value="">'+L('Elegí tu provincia','Choose your province')+'</option>';
          c.zones.forEach(function(z){ h+='<option value="'+esc2(z.prov)+'" '+(S0.prov===z.prov?'selected':'')+'>'+esc2(z.prov)+'</option>'; });
          if(c.rest) h+='<option value="__rest" '+(S0.prov==='__rest'?'selected':'')+'>'+L('Otra provincia (a cotizar)','Another province (quote)')+'</option>';
          h+='</select>';
        } else if(c.local.zones){ h+='<p class="sh-n">'+L('Zonas: ','Areas: ')+esc2(c.local.zones)+'</p>'; }
        h+=fld('sh-name',L('Nombre de quien recibe','Recipient name'),'',60)+fld('sh-tel',L('Teléfono de contacto','Contact phone'),'',20)+fld('sh-street',L('Calle y número','Street and number'),'',80)+fld('sh-city',L('Localidad','City'),'',60)+fld('sh-cp',L('Código postal','Postal code'),'',10)+fld('sh-obs',L('Indicaciones (piso, horario, referencias)','Notes (floor, time, landmarks)'),'',120);
      }
      h+='<div class="sh-sum" id="sh-sum" role="status" aria-live="polite"></div><div class="sh-err" id="sh-err" role="alert" hidden></div>';
      if(c.note) h+='<p class="sh-n">'+esc2(c.note)+'</p>';
      h+='<p class="sh-n">'+L('Es una solicitud: el comercio te confirma disponibilidad, costo y plazo por WhatsApp. Tus datos de entrega sólo van en ese mensaje; este menú no los guarda.','This is a request: the shop confirms stock, cost and time on WhatsApp. Your delivery details only go in that message; this menu does not store them.')+'</p>';
      box.innerHTML=h; box.hidden=false; bind(); summary();
    }
    function bind(){
      box.querySelectorAll('input[name=sh-m]').forEach(function(r){ r.addEventListener('change',function(){ keep(); S0.method=r.value; render(); }); });
      var p=$('#sh-prov'); if(p) p.addEventListener('change',function(){ keep(); S0.prov=p.value; summary(); });
      box.querySelectorAll('input[type=text],input:not([type])').forEach(function(i){ i.addEventListener('input',function(){S0.f[i.id]=i.value;}); });
    }
    function keep(){ box.querySelectorAll('input[id^=sh-]').forEach(function(i){S0.f[i.id]=i.value;}); }
    function fee(c){ return quote(c,S0.method,S0.prov,sub()); }
    function summary(){
      var c=cfg(), el=$('#sh-sum'); if(!c||!el) return; var s=sub(), q=fee(c), t='';
      if(S0.method==='nacional'&&!S0.prov) t=L('Elegí la provincia para ver el costo de envío.','Choose the province to see the shipping cost.');
      else if(!q) t='';
      else { t='<b>'+L('Envío','Shipping')+':</b> '+(q.fee===null?q.label:(q.fee===0?(q.label||L('sin costo','free')):money(q.fee)))+(q.eta?' · '+esc2(q.eta):'')+(q.carrier?' · '+esc2(q.carrier):'');
        if(q.fee!==null) t+='<br><b>'+L('Total con envío (estimado)','Total with shipping (estimate)')+':</b> '+money(s+q.fee); else t+='<br>'+L('El costo se suma al total cuando el comercio lo cotice.','The cost is added to the total once the shop quotes it.'); }
      el.innerHTML=t;
    }
    function validate(){
      var c=cfg(); if(!c) return ''; var s=sub();
      if(S0.method!=='pickup'){
        if(c.min>0&&s<c.min) return L('La compra mínima para envíos es ','The minimum purchase for delivery is ')+money(c.min)+'.';
        if(S0.method==='nacional'&&!S0.prov) return L('Elegí la provincia de entrega.','Choose the delivery province.');
        if(!c.alcohol&&hasAlc()) return L('Las bebidas alcohólicas se retiran en el local: sacalas del pedido o elegí «Retiro en el local».','Alcoholic drinks are pick-up only: remove them or choose “Pick up at the shop”.');
        keep(); var f=S0.f, need=[['sh-name',L('el nombre de quien recibe','the recipient name')],['sh-tel',L('un teléfono de contacto','a contact phone')],['sh-street',L('calle y número','street and number')],['sh-city',L('la localidad','the city')]];
        for(var i=0;i<need.length;i++){ if(String(f[need[i][0]]||'').trim().length<2) return L('Falta ','Missing ')+need[i][1]+'.'; }
        if(S0.method==='nacional'&&!/^[A-Za-z]?\d{4}[A-Za-z]{0,3}$/.test(String(f['sh-cp']||'').trim())) return L('Ingresá un código postal válido (4 números).','Enter a valid postal code (4 digits).');
        if(!/^[\d\s+()-]{6,20}$/.test(String(f['sh-tel']||'').trim())) return L('Ingresá un teléfono válido.','Enter a valid phone number.');
      }
      return '';
    }
    var send=$('#btn-send');
    if(send) send.addEventListener('click',function(ev){ var c=cfg(); if(!c||box.hidden) return; var m=validate(), er=$('#sh-err'); if(m){ ev.stopImmediatePropagation(); ev.preventDefault(); if(er){er.textContent=m;er.hidden=false;er.scrollIntoView&&er.scrollIntoView({block:'nearest'});} } else if(er){ er.hidden=true; } },true);
    window.RAVE_SHIP_LINES=function(lines,total){
      var c=cfg(); if(!c||box.hidden) return; keep(); var f=S0.f, q=fee(c); lines.push('');
      lines.push('ENTREGA: '+({pickup:'Retiro en el local',local:'Envío local',nacional:'Envío a otra provincia'})[S0.method]);
      if(S0.method!=='pickup'){
        lines.push('Recibe: '+String(f['sh-name']||'').trim()+' · Tel: '+String(f['sh-tel']||'').trim());
        lines.push('Dirección: '+String(f['sh-street']||'').trim()+', '+String(f['sh-city']||'').trim()+(S0.method==='nacional'?', '+(S0.prov==='__rest'?'(otra provincia)':S0.prov)+(String(f['sh-cp']||'').trim()?' (CP '+String(f['sh-cp']).trim()+')':''):''));
        if(String(f['sh-obs']||'').trim()) lines.push('Indicaciones: '+String(f['sh-obs']).trim());
        if(q){ lines.push('Envío: '+(q.fee===null?'a cotizar':(q.fee===0?'sin costo':money(q.fee)))+(q.eta?' ('+q.eta+')':'')); if(q.fee!==null) lines.push('Total con envío estimado: '+money(total+q.fee)); }
      }
    };
    var tv=$('#cp-total-val'); if(tv&&window.MutationObserver) new MutationObserver(function(){ summary(); }).observe(tv,{childList:true,characterData:true,subtree:true});
    var cb=$('#cart-bar'); if(cb) cb.addEventListener('click',function(){ setTimeout(render,0); });
    window.RAVE_SHIP_REFRESH=render; render();
  })();
  /* ===== V26.57 · TARJETA DIGITAL a pantalla completa (#mitarjeta) =====
     Mientras Apple/Google Wallet no estén contratados: la tarjeta se abre como una «app» propia, con los datos del socio,
     sellos, saldo del monedero, código para sumar sellos, y accesos para escribir al local, hacer un pedido e invitar amigos.
     «Invitar amigos» comparte el MENÚ, nunca el enlace personal (que es la tarjeta). */
  var mtTick=null;
  function mtStyle(){ if($('#mt-style')) return; var st=document.createElement('style'); st.id='mt-style';
    st.textContent='#mt-full{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:radial-gradient(circle at 20% 0,#3a3020,#121110 70%);color:#fff;font-family:Poppins,Arial,sans-serif;-webkit-overflow-scrolling:touch}'
     +'#mt-full .mt-w{max-width:440px;margin:0 auto;padding:16px 16px 40px}'
     +'#mt-full .mt-top{display:flex;align-items:center;gap:10px;margin-bottom:14px}#mt-full .mt-top img{width:52px;height:30px;object-fit:cover;border-radius:6px}#mt-full .mt-top b{flex:1;font:700 1.05rem Georgia,serif;color:#e8c98d}'
     +'#mt-full .mt-x{background:rgba(255,255,255,.1);border:0;color:#fff;border-radius:999px;min-width:44px;min-height:44px;font-size:1.1rem;cursor:pointer}'
     +'#mt-full .mt-card{position:relative;border-radius:20px;padding:20px;background:linear-gradient(135deg,#c9963e,#7a5a22 55%,#2d2418);box-shadow:0 12px 40px rgba(0,0,0,.5);overflow:hidden}'
     +'#mt-full .mt-card:after{content:"";position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.08)}'
     +'#mt-full .mt-k{font-size:.75rem;letter-spacing:.12em;text-transform:uppercase;opacity:.85}#mt-full .mt-n{font:700 1.6rem Georgia,serif;margin:.2rem 0}#mt-full .mt-s{opacity:.9;font-size:.9rem}'
     +'#mt-full .mt-st{display:grid;gap:8px;margin:16px 0 8px}#mt-full .mt-st i{aspect-ratio:1;border-radius:50%;border:2px dashed rgba(255,255,255,.55);display:grid;place-items:center;font-style:normal;font-size:1.1rem}#mt-full .mt-st i.on{background:#fff;color:#7a5a22;border-style:solid}'
     +'#mt-full .mt-row{display:flex;justify-content:space-between;gap:8px;font-size:.9rem}#mt-full .mt-chip{display:inline-block;background:rgba(0,0,0,.28);border-radius:999px;padding:4px 10px;font-size:.82rem;margin:8px 6px 0 0}'
     +'#mt-full .mt-bal{margin-top:14px;background:rgba(0,0,0,.3);border-radius:14px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center}#mt-full .mt-bal b{font-size:1.35rem}'
     +'#mt-full .mt-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}#mt-full .mt-b{min-height:56px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font:600 .92rem Poppins,Arial,sans-serif;cursor:pointer;padding:8px;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:6px}'
     +'#mt-full .mt-b.big{grid-column:1/-1;background:#e8c98d;color:#1b1100;border:0;font-size:1rem}#mt-full .mt-b.wa{background:#1f8f4e;border:0}'
     +'#mt-full .mt-code{background:#fff;color:#111;border-radius:16px;padding:14px;text-align:center;margin-top:14px}#mt-full .mt-code svg{width:210px;height:210px;max-width:100%}#mt-full .mt-code .n{font:700 1.4rem monospace;letter-spacing:.1em}'
     +'#mt-full .mt-tip{font-size:.82rem;opacity:.8;margin-top:14px;line-height:1.4}#mt-full .mt-rw{margin-top:10px;background:rgba(255,255,255,.95);color:#5a3d0c;border-radius:12px;padding:8px 12px;font-weight:600;font-size:.9rem}';
    document.head.appendChild(st); }
  function mtSite(){ try{return API.site()||{};}catch(e){return {};} }
  function mtBrand(){ try{return (API.brand&&API.brand())||{};}catch(e){return {};} }
  function mtWa(){ var s=mtSite(); return String(s.wa||window.RAVE_WA||'').replace(/\D/g,''); }
  function mtClose(){ clearInterval(mtTick); mtTick=null; var o=$('#mt-full'); if(o) o.remove(); try{ var pw=window.parent; if(pw.location.hash==='#mitarjeta') pw.history.replaceState(null,'',pw.location.href.split('#')[0]+'#menu'); }catch(e){} }
  function mtMenuUrl(){ var b=mtBrand(); return String(b.url||'').split('#')[0]; }
  var mtCodeOn=false;
  function mtOpen(keep){
    mtStyle(); var old=$('#mt-full'), sc=old&&keep?old.scrollTop:0; if(old) old.remove(); clearInterval(mtTick); mtTick=null; if(!keep) mtCodeOn=false;
    /* V26.58: al abrir, pedir YA los sellos y el saldo al servidor (antes se mostraba la tarjeta vacía hasta el próximo sondeo) */
    if(!keep){ try{ if(window.parent.cardPoll) window.parent.cardPoll(); }catch(e){} }
    var id=cardId(), c=id?API.card(id):null, s=mtSite(), b=mtBrand(), title=s.title||b.name||'', wa=mtWa();
    var o=document.createElement('div'); o.id='mt-full'; o.setAttribute('role','dialog'); o.setAttribute('aria-label',L('Mi tarjeta del Club','My Club card'));
    var top='<div class="mt-top">'+(b.logo?'<img src="'+esc(b.logo)+'" alt="">':'')+'<b>'+esc(title)+'</b><button type="button" class="mt-x" id="mt-x" aria-label="'+L('Cerrar y ver el menú','Close and see the menu')+'">✕</button></div>';
    if(!c){
      o.innerHTML='<div class="mt-w">'+top+'<div class="mt-card"><div class="mt-k">'+L('Club','Club')+'</div><div class="mt-n">'+L('No hay una tarjeta en este celular','No card on this phone')+'</div><div class="mt-s">'+L('Sumate al Club desde el menú o pedile al local el enlace de tu tarjeta.','Join the Club from the menu or ask the shop for your card link.')+'</div></div>'
        +'<div class="mt-btns"><button type="button" class="mt-b big" id="mt-menu">'+L('Ir al menú y sumarme','Go to the menu and join')+'</button>'+(wa?'<a class="mt-b wa" style="grid-column:1/-1" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(L('Hola! Ya soy socio del Club pero no veo mi tarjeta en este celular. ¿Me mandan el enlace de mi tarjeta? Mi nombre es: ','Hi! I am a Club member but I cannot see my card on this phone. Could you send me my card link? My name is: '))+'">💬 '+L('Pedir mi tarjeta por WhatsApp','Ask for my card on WhatsApp')+'</a>':'')+'</div></div>';
      document.body.appendChild(o); $('#mt-x').addEventListener('click',mtClose); $('#mt-menu').addEventListener('click',function(){mtClose(); var j=document.querySelector('#club,#loy,.loy-join'); if(j) j.scrollIntoView({behavior:'smooth'});}); mtAppify(o,'',null); return;
    }
    var g=c.goal||8, n=Math.min(c.stamps||0,g), dots=''; for(var i=0;i<g;i++) dots+='<i class="'+(i<n?'on':'')+'">'+(i<n?'★':'')+'</i>';
    var left=Math.max(0,g-n), hello=L('Hola, soy ','Hi, I am ')+(c.name||'')+(c.pending?'':L(', socio N.º ',', member #')+c.num)+L(' del Club. ',' from the Club. ');
    var bal=(c.saldo!==null&&c.saldo!==undefined)?'<div class="mt-bal"><span>👛 '+L('Tu crédito en el local','Your credit at the shop')+'</span><b>'+money(c.saldo/100)+'</b></div>':'';
    o.innerHTML='<div class="mt-w">'+top
      +'<div class="mt-card"><div class="mt-k">'+L('Tarjeta del Club','Club card')+'</div><div class="mt-n">'+esc(c.name||'')+'</div>'
      +'<div class="mt-s">'+(c.pending?L('Buscando tus sellos… (si recién te sumaste, el local la activa en unos segundos)','Loading your stamps… (if you just joined, the shop activates it shortly)'):L('Socio N.º ','Member # ')+esc(c.num))+'</div>'
      +(c.tier?'<span class="mt-chip">'+({bronce:'🥉',plata:'🥈',oro:'🥇'}[c.tier.k]||'⭐')+' '+L('Nivel ','Level ')+esc(c.tier.name)+(c.tier.pct?' · '+c.tier.pct+' %':'')+'</span>':'')
      +(c.member?'<span class="mt-chip">⭐ '+esc(c.member.name)+'</span>':'')
      +'<div class="mt-st" style="grid-template-columns:repeat('+Math.min(g,5)+',1fr)">'+dots+'</div>'
      +'<div class="mt-row"><span>'+n+' / '+g+' '+L('sellos','stamps')+'</span><span>'+(left?L('Te faltan '+left,left+' to go'):L('¡Tenés un premio!','You have a reward!'))+'</span></div>'
      +(c.rewardText&&!/a definir/i.test(c.rewardText)?'<div class="mt-rw">🎁 '+(c.rewards?L('Premio disponible: ','Reward available: '):L('Con '+g+' sellos: ','With '+g+' stamps: '))+esc(c.rewardText)+'</div>':'')
      +(c.tier&&c.tier.next?'<div class="mt-s" style="margin-top:8px">'+L('Te faltan ','')+money((c.tier.missing||0)/100)+L(' de compras para '+esc(c.tier.next),' in purchases to reach '+esc(c.tier.next))+'</div>':'')
      +bal+'</div>'
      +'<div id="mt-codebox"></div>'
      +'<div class="mt-btns"><button type="button" class="mt-b big" id="mt-code">📲 '+L('Mostrar mi código para sumar sellos','Show my code to get a stamp')+'</button>'
      +(wa?'<a class="mt-b wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(hello)+'">💬 '+L('Escribir al local','Message the shop')+'</a>':'')
      +(wa?'<a class="mt-b" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(hello+L('Quería consultar / reservar: ','I would like to ask / book: '))+'">📅 '+L('Consultar o reservar','Ask or book')+'</a>':'')
      +'<button type="button" class="mt-b" id="mt-menu">🛒 '+L('Ver el menú y pedir','See the menu and order')+'</button>'
      +'<button type="button" class="mt-b" id="mt-inv">🎉 '+L('Invitar amigos al Club','Invite friends to the Club')+'</button>'
      +'<button type="button" class="mt-b" id="mt-img">🖼️ '+L('Imagen para mostrar','Image to show')+'</button>'
      +'<button type="button" class="mt-b" id="mt-home">📌 '+L('Tenerla en mi inicio','Keep it on my home screen')+'</button></div>'
      +'<div class="mt-tip" id="mt-msg" role="status"></div>'
      +'<p class="mt-tip">'+L('Esta tarjeta es personal y queda guardada en este celular. Si cambiás de celular, pedile al local el enlace de tu tarjeta. En el mostrador también te suman sellos con tu DNI.','This card is personal and is kept on this phone. If you change phones, ask the shop for your card link. At the counter they can also add stamps with your ID number.')+'</p></div>';
    document.body.appendChild(o); mtAppify(o,id,c); o.scrollTop=sc;
    function say(t){ var m=$('#mt-msg'); if(m) m.textContent=t; }
    $('#mt-x').addEventListener('click',mtClose);
    $('#mt-menu').addEventListener('click',mtClose);
    function mtShowCode(){
      var box=$('#mt-codebox'); mtCodeOn=true; function draw(){ var k=API.cardCode(id); if(!k){box.innerHTML='';clearInterval(mtTick);return;}
        box.innerHTML='<div class="mt-code">'+k.qr+'<div class="n">'+(k.pending?esc(k.otp):esc(k.socio)+' · '+esc(k.otp))+'</div><div style="font-size:.85rem;color:#444">'+L('Mostralo en el mostrador · cambia en ','Show it at the counter · changes in ')+'<b id="mt-t">'+k.secs+'</b> s</div></div>'; }
      draw(); clearInterval(mtTick); mtTick=setInterval(function(){ var t=$('#mt-t'); if(!t){clearInterval(mtTick);return;} var x=+t.textContent-1; if(x<=0) draw(); else t.textContent=x; },1000);
    }
    $('#mt-code').addEventListener('click',function(){ mtShowCode(); $('#mt-codebox').scrollIntoView({behavior:'smooth',block:'center'}); });
    if(mtCodeOn) mtShowCode();
    $('#mt-inv').addEventListener('click',function(){
      var url=mtMenuUrl()+'#menu', txt=L('¡Sumate al Club de '+title+'! Juntás sellos y tenés premios. Mirá el menú acá:','Join the '+title+' Club! Collect stamps and get rewards. See the menu here:');
      if(navigator.share){ navigator.share({title:title,text:txt,url:url}).catch(function(){}); }
      else { window.open('https://wa.me/?text='+encodeURIComponent(txt+' '+url),'_blank','noopener'); }
    });
    $('#mt-home').addEventListener('click',function(){
      var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
      say(ios?L('En iPhone: tocá el botón Compartir (el cuadrado con la flecha) y elegí «Agregar a pantalla de inicio». Así abrís tu tarjeta como una app.','On iPhone: tap Share (square with arrow) and choose “Add to Home Screen”. Your card opens like an app.')
             :L('En Android: tocá el menú ⋮ del navegador y elegí «Agregar a la pantalla principal» (o «Instalar»). Así abrís tu tarjeta como una app.','On Android: tap the browser menu ⋮ and choose “Add to Home screen” (or “Install”). Your card opens like an app.'));
    });
    $('#mt-img').addEventListener('click',function(){ mtPng(c,title,function(ok){ say(ok?L('Listo: se descargó la imagen de tu tarjeta para mostrarla (no sirve para sumar sellos).','Done: your card image was downloaded to show it (it cannot be used to get stamps).'):L('No se pudo generar la imagen en este navegador.','The image could not be created in this browser.')); }); });
  }
  /* imagen «para mostrar»: sellos y nivel, con un QR al MENÚ (no al enlace personal) */
  function mtPng(c,title,cb){
    try{
      var W=720,H=440,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var g=cv.getContext('2d');
      var gr=g.createLinearGradient(0,0,W,H); gr.addColorStop(0,'#c9963e'); gr.addColorStop(.55,'#7a5a22'); gr.addColorStop(1,'#2d2418'); g.fillStyle=gr; g.fillRect(0,0,W,H);
      g.fillStyle='#fff'; g.font='600 20px Poppins,Arial,sans-serif'; g.fillText(String(title||'').slice(0,34),36,52);
      g.font='700 40px Georgia,serif'; g.fillText(String(c.name||'').slice(0,18),36,112);
      g.font='500 18px Poppins,Arial,sans-serif'; g.fillText((c.pending?L('Socio del Club','Club member'):L('Socio N.º ','Member # ')+c.num)+(c.tier?'  ·  '+L('Nivel ','Level ')+c.tier.name:''),36,144);
      var gl=c.goal||8, n=Math.min(c.stamps||0,gl), per=Math.min(gl,5), r=24;
      for(var i=0;i<gl;i++){ var x=60+(i%per)*62, y=200+Math.floor(i/per)*62; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); if(i<n){g.fillStyle='#fff';g.fill();g.fillStyle='#7a5a22';g.font='700 22px Arial';g.textAlign='center';g.fillText('★',x,y+8);g.textAlign='left';} else {g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;g.setLineDash([5,5]);g.stroke();g.setLineDash([]);} }
      g.fillStyle='#fff'; g.font='600 18px Poppins,Arial,sans-serif'; g.fillText(n+' / '+gl+' '+L('sellos','stamps'),36,H-60);
      g.font='500 15px Poppins,Arial,sans-serif'; g.fillText(L('¡Sumate vos también! Escaneá el QR','Join too! Scan the QR'),36,H-32);
      var qs=''; try{ qs=API.qr?API.qr(mtMenuUrl()+'#menu'):''; }catch(e){}
      var fin=function(){ cv.toBlob(function(bl){ if(!bl) return cb(false); var a=document.createElement('a'); a.href=URL.createObjectURL(bl); a.download='mi-tarjeta-club.png'; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500); cb(true); },'image/png'); };
      if(!qs) return fin();
      var img=new Image(), u=URL.createObjectURL(new Blob([qs],{type:'image/svg+xml'}));
      img.onload=function(){ g.fillStyle='#fff'; g.fillRect(W-230,H-250,200,200); g.drawImage(img,W-222,H-242,184,184); URL.revokeObjectURL(u); fin(); };
      img.onerror=function(){ fin(); }; img.src=u;
    }catch(e){ cb(false); }
  }
  /* ===== V26.69 · APP DEL CLIENTE: pestañas Tarjeta · Beneficios · Pedidos · Contacto (+ instalar la app) ===== */
  var mtTab='card', mtPedT=null;
  function RA(){ try{ return window.parent.RAVE_APP||null; }catch(e){ return null; } }
  function pedsGet(){ try{ var a=JSON.parse(localStorage.getItem('rave.peds')||'[]'); return Array.isArray(a)?a.filter(function(x){return x&&/^[A-Za-z0-9_-]{16,40}$/.test(x.tok||'');}):[]; }catch(e){ return []; } }
  function pedsSet(a){ try{ localStorage.setItem('rave.peds',JSON.stringify(a.slice(0,10))); }catch(e){} }
  window.RAVE_PED_ADD=function(p){ var a=pedsGet().filter(function(x){return x.tok!==p.tok;}); a.unshift(p); pedsSet(a); };
  function appStyle(){ if($('#mta-style')) return; var st=document.createElement('style'); st.id='mta-style';
    st.textContent='#mt-full .mt-w{padding-bottom:96px}#mt-full .mta-nav{position:fixed;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(4,1fr);background:#16130f;border-top:1px solid #3a3020;padding:6px 6px calc(6px + env(safe-area-inset-bottom));z-index:2}'
     +'#mt-full .mta-nav button{background:none;border:0;color:#bfb29a;font:600 .72rem Poppins,Arial,sans-serif;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:12px;cursor:pointer;min-height:52px}'
     +'#mt-full .mta-nav button span{font-size:1.35rem;line-height:1}#mt-full .mta-nav button[aria-selected=true]{color:#16130f;background:#e8c98d}'
     +'#mt-full .mta-inst{display:flex;align-items:center;gap:10px;background:#2a2318;border:1px solid #5a4724;border-radius:14px;padding:10px 12px;margin-bottom:12px}#mt-full .mta-inst b{flex:1;font-size:.9rem}'
     +'#mt-full .mta-inst button{background:#e8c98d;color:#16130f;border:0;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer}#mt-full .mta-inst .x{background:none;color:#bfb29a;padding:4px 8px}'
     +'#mt-full .mta-h{font:700 1.15rem Georgia,serif;color:#e8c98d;margin:4px 0 10px}#mt-full .mta-c{background:#1f1b15;border:1px solid #3a3020;border-radius:14px;padding:12px;margin-bottom:10px}'
     +'#mt-full .mta-c small{color:#bfb29a}#mt-full .mta-cp{display:flex;align-items:center;gap:8px}#mt-full .mta-cp code{font-size:1.05rem;color:#e8c98d;font-weight:700}#mt-full .mta-cp button{margin-left:auto}'
     +'#mt-full .mta-btn{display:flex;align-items:center;gap:10px;width:100%;background:#2a2318;color:#fff;border:1px solid #4a3b20;border-radius:14px;padding:12px 14px;margin-bottom:8px;font:600 1rem Poppins,Arial,sans-serif;text-decoration:none;cursor:pointer;text-align:left}'
     +'#mt-full .mta-btn span{font-size:1.35rem}#mt-full .mta-btn.wa{background:#128c4a;border-color:#128c4a}#mt-full .mta-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
     +'#mt-full .mta-steps{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:10px 0 6px}#mt-full .mta-steps i{height:6px;border-radius:3px;background:#3a3020}#mt-full .mta-steps i.on{background:#e8c98d}#mt-full .mta-steps i.bad{background:#c0392b}'
     +'#mt-full .mta-pin{font:800 1.8rem Poppins,Arial,sans-serif;letter-spacing:.3em;color:#fff;text-align:center;background:#16130f;border:1px dashed #e8c98d;border-radius:12px;padding:6px;margin:8px 0}'
     +'#mt-full .mta-est{font-weight:700;font-size:1.05rem}#mt-full .mta-mut{color:#bfb29a;font-size:.85rem}#mt-full .mta-sm{background:none;border:1px solid #5a4724;color:#e8c98d;border-radius:10px;padding:6px 10px;cursor:pointer;font-weight:600}';
    document.head.appendChild(st); }
  var EST={recibido:['📨',L('Recibido','Received'),1],confirmado:['✅',L('Confirmado','Confirmed'),1],preparando:['👨‍🍳',L('Preparando tu pedido','Preparing your order'),2],listo:['📦',L('Listo para salir','Ready to go'),3],en_camino:['🛵',L('En camino','On the way'),4],entregado:['🎉',L('Entregado','Delivered'),5],ausente:['🚪',L('No te encontramos','We could not find you'),-1],cancelado:['✖️',L('Cancelado','Cancelled'),-1]};
  function paneBen(id,c){var h='<div class="mta-h">'+L('Tus beneficios','Your benefits')+'</div>';
    if(c){ if(c.rewards) h+='<div class="mta-c">🎁 <b>'+L('Tenés un premio para canjear','You have a reward')+'</b><br><small>'+esc(c.rewardText||'')+' · '+L('mostrá tu código en el mostrador','show your code at the counter')+'</small></div>';
      else h+='<div class="mta-c">⭐ '+L('Te faltan ','')+Math.max(0,(c.goal||8)-(c.stamps||0))+L(' sellos para tu premio',' stamps to your reward')+(c.rewardText&&!/a definir/i.test(c.rewardText)?'<br><small>'+esc(c.rewardText)+'</small>':'')+'</div>';
      if(c.tier) h+='<div class="mta-c">'+({bronce:'🥉',plata:'🥈',oro:'🥇'}[c.tier.k]||'⭐')+' '+L('Nivel ','Level ')+'<b>'+esc(c.tier.name)+'</b>'+(c.tier.pct?' · '+c.tier.pct+' % '+L('de descuento','off'):'')+(c.tier.next?'<br><small>'+L('Te faltan ','')+money((c.tier.missing||0)/100)+L(' de compras para '+esc(c.tier.next),' to reach '+esc(c.tier.next))+'</small>':'')+'</div>';
      if(c.saldo!==null&&c.saldo!==undefined) h+='<div class="mta-c">👛 '+L('Crédito en el local','Credit at the shop')+': <b>'+money(c.saldo/100)+'</b></div>';
      if(c.member) h+='<div class="mta-c">⭐ '+L('Membresía','Membership')+': <b>'+esc(c.member.name)+'</b></div>'; }
    var cs=[]; try{ cs=API.coupons(id)||[]; }catch(e){}
    h+='<div class="mta-h" style="font-size:1rem">'+L('Cupones','Coupons')+'</div>'+(cs.length?cs.map(function(x){return '<div class="mta-c"><div class="mta-cp"><code>'+esc(x.code)+'</code><button type="button" class="mta-sm" data-copy="'+esc(x.code)+'">'+L('Copiar','Copy')+'</button></div><div>'+esc(x.desc)+'</div><small>'+esc(x.cond||'')+'</small></div>';}).join(''):'<p class="mta-mut">'+L('No hay cupones activos ahora.','No active coupons now.')+'</p>');
    var ps=[]; try{ ps=API.plans()||[]; }catch(e){}
    if(ps.length) h+='<div class="mta-h" style="font-size:1rem">'+L('Membresías','Memberships')+'</div>'+ps.map(function(p){return '<div class="mta-c"><b>'+esc(p.name)+'</b> · '+money(p.price)+' / '+esc(p.period)+'<br><small>'+esc(p.desc||'')+'</small></div>';}).join('');
    return h; }
  function panePed(){var P=pedsGet(), wa=mtWa();
    if(!P.length) return '<div class="mta-h">'+L('Tus pedidos','Your orders')+'</div><div class="mta-c">'+L('Todavía no hiciste pedidos con envío desde este celular.','You have not placed delivery orders from this phone yet.')+'</div><button type="button" class="mta-btn" data-mta="menu"><span>🛒</span>'+L('Hacer un pedido','Place an order')+'</button>';
    return '<div class="row" style="display:flex;align-items:center"><div class="mta-h" style="flex:1">'+L('Tus pedidos','Your orders')+'</div><button type="button" class="mta-sm" data-mta="refresh">↻ '+L('Actualizar','Refresh')+'</button></div><div id="mta-peds">'+P.map(function(p){return pedHtml(p,null);}).join('')+'</div>'; }
  function pedHtml(p,st){var e=st&&EST[st.estado]?EST[st.estado]:(p.st&&EST[p.st]?EST[p.st]:EST.recibido), k=e[2], wa=mtWa(), steps='';
    for(var i=1;i<=5;i++) steps+='<i class="'+(k<0?(i===1?'bad':''):(i<=k?'on':''))+'"></i>';
    var fin=st&&(st.estado==='entregado'||st.estado==='cancelado');
    return '<div class="mta-c" data-tok="'+esc(p.tok)+'"><div style="display:flex;gap:8px;align-items:center"><span style="font-size:1.5rem">'+e[0]+'</span><div style="flex:1"><div class="mta-est">'+esc(e[1])+'</div><small>'+(p.n?'#'+esc(p.n)+' · ':'')+new Date(p.ts||Date.now()).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+(p.total?' · '+money(p.total):'')+'</small></div></div>'
      +'<div class="mta-steps">'+steps+'</div>'+(st&&st.eta&&!fin?'<small>⏱️ '+L('Llega en ','Arrives in ')+esc(st.eta)+'</small><br>':'')+(st&&st.rep&&!fin?'<small>🛵 '+L('Te lo lleva ','Delivered by ')+esc(st.rep)+'</small>':'')
      +(st&&st.estado==='ausente'?'<p class="mta-mut">'+L('Escribinos para coordinar otra entrega.','Message us to arrange another delivery.')+'</p>':'')
      +(p.pin&&!fin?'<div class="mta-mut">'+L('Decile este código al repartidor:','Tell this code to the courier:')+'</div><div class="mta-pin">'+esc(p.pin)+'</div>':'')
      +(wa?'<a class="mta-sm" style="display:inline-block;margin-top:6px;text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(L('Hola! Consulto por mi pedido '+(p.n?'#'+p.n:'')+' (seguimiento '+p.tok.slice(0,6)+').','Hi! About my order '+(p.n?'#'+p.n:'')+' (tracking '+p.tok.slice(0,6)+').'))+'">💬 '+L('Consultar por este pedido','Ask about this order')+'</a>':'')+'</div>'; }
  function pedRefresh(){var P=pedsGet(); if(!P.length||!API.track) return; var r; try{ r=API.track(P.map(function(p){return p.tok;})); }catch(e){ return; }
    Promise.resolve(r).then(function(L2){ if(!L2) return; var box=$('#mta-peds'); var map={}; L2.forEach(function(x){ if(x&&x.ref) map[x.ref]=x; });
      var A=pedsGet(); A.forEach(function(p){ if(map[p.tok]) p.st=map[p.tok].estado; }); pedsSet(A);
      if(box) box.innerHTML=A.map(function(p){return pedHtml(p,map[p.tok]||null);}).join(''); }).catch(function(){}); }
  function paneCon(){var s=mtSite(), a=s.app||{}, wa=mtWa(), title=s.title||mtBrand().name||'', h='<div class="mta-h">'+L('Hablá con ','Talk to ')+esc(title)+'</div>';
    var hi=L('Hola! ','Hi! ');
    (a.btns||[{k:'pedir',ic:'🛒',t:L('Hacer un pedido','Place an order'),msg:''}]).forEach(function(b){
      if(b.k==='pedir') h+='<button type="button" class="mta-btn" data-mta="menu"><span>'+esc(b.ic)+'</span>'+esc(b.t)+'</button>';
      else if(wa) h+='<a class="mta-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(b.msg||hi)+'"><span>'+esc(b.ic)+'</span>'+esc(b.t)+'</a>'; });
    try{ var Rv=evRules(); if(Rv&&Rv.items&&Rv.items.length) h+='<button type="button" class="mta-btn" data-mta="ev"><span>🎉</span>'+L('Armá tu evento','Plan your event')+'</button>'; }catch(e){}
    if(wa) h+='<a class="mta-btn wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(hi)+'"><span>💬</span>'+L('Escribir por WhatsApp','Message on WhatsApp')+'</a>';
    if(window.RAVE_CHAT_OPEN&&s.chat) h+='<button type="button" class="mta-btn" data-mta="chat"><span>🗨️</span>'+L('Chatear con el local','Chat with the shop')+'</button>';
    var CN=(s.canales||[]).filter(function(x){return x.k!=='wa'&&/^(https:|mailto:)/.test(x.url);}); CN.forEach(function(x){ h+='<a class="mta-btn" target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'"><span>'+esc(x.ic)+'</span>'+L('Escribir por ','Message on ')+esc(x.t)+'</a>'; });
    var cub={instagram:'ig',facebook:'fb',tiktok:'tt',telegram:'tg'};
    var g='';var tel=a.tel||(wa?'+'+wa:'');
    if(a.llamar!==false&&tel) g+='<a class="mta-btn" href="tel:'+esc(tel)+'"><span>📞</span>'+L('Llamar','Call')+'</a>';
    var mp=s.mapUrl||(s.address?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.address):'');
    if(a.mapa!==false&&mp) g+='<a class="mta-btn" target="_blank" rel="noopener noreferrer" href="'+esc(mp)+'"><span>📍</span>'+L('Cómo llegar','Directions')+'</a>';
    if(a.resena!==false&&s.reviewUrl) g+='<a class="mta-btn" target="_blank" rel="noopener noreferrer" href="'+esc(s.reviewUrl)+'"><span>⭐</span>'+L('Dejar reseña','Leave a review')+'</a>';
    if(a.redes!==false) (s.social||[]).filter(function(x){ return !CN.some(function(c){ return c.k===cub[x.k]; }); }).slice(0,4).forEach(function(x){ g+='<a class="mta-btn" target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'"><span>🔗</span>'+esc(x.label||x.k)+'</a>'; });
    if(g) h+='<div class="mta-g2">'+g+'</div>';
    try{ var pz2=RA()&&RA().push?RA().push.estado():null; if(pz2&&pz2.activo) h+='<button type="button" class="mta-btn" data-mta="pushoff"><span>🔕</span>'+L('Desactivar avisos','Turn off notifications')+'</button>'; }catch(e){}
    if(a.horario||s.address) h+='<div class="mta-c">'+(a.horario?'🕒 '+esc(a.horario)+'<br>':'')+(s.address?'📍 '+esc(s.address):'')+'</div>';
    return h; }
  /* V27.32 · «Mi cuenta»: el portal del cliente mayorista guardado en la app (el último enlace que abrió este celular) */
  function b2bSaved(){ try{ var st=window.parent.localStorage||localStorage; var x=JSON.parse(st.getItem('rave.b2b.portal')||'null'); return x&&x.tok&&/^[zj][A-Za-z0-9_-]{20,}$/.test(x.tok)?x:null; }catch(e){ return null; } }
  function ctaOn(){ var a=mtSite().app||{}; return !!b2bSaved()||a.rubro==='mayorista'; }
  function paneCta(){ var x=b2bSaved(), wa=mtWa(), h='<div class="mta-h">'+L('Mi cuenta','My account')+'</div>';
    if(x){ h+='<div class="mta-c">🧾 '+L('Portal de cliente de ','Customer portal for ')+'<b>'+esc(x.n||'')+'</b><br><small>'+L('Saldo, comprobantes, acopios y tu lista de precios. Datos al ','Balance, invoices and your price list. Data as of ')+esc(new Date(x.t||Date.now()).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}))+'</small></div>'
      +'<button type="button" class="mta-btn" data-mta="b2b"><span>📦</span>'+L('Abrir mi cuenta y hacer un pedido','Open my account and order')+'</button>'
      +(wa?'<a class="mta-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(L('Hola! ¿Me mandan mi portal de cliente actualizado (saldo y lista de precios)?','Hi! Could you send me my updated customer portal?'))+'"><span>↻</span>'+L('Pedir los datos actualizados','Ask for updated data')+'</a>':'')
      +'<p class="mta-mut">'+L('Cuando el comercio te manda un enlace nuevo, abrilo una vez y queda guardado acá.','When the shop sends you a new link, open it once and it is saved here.')+'</p>'; }
    else h+='<div class="mta-c">'+L('Todavía no tenés tu portal de cliente en este celular. Pedíselo al comercio: cuando abras el enlace, queda guardado acá con tu saldo y tu lista de precios.','You do not have your customer portal on this phone yet. Ask the shop for it.')+'</div>'
      +(wa?'<a class="mta-btn wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(L('Hola! ¿Me mandan mi portal de cliente (saldo y lista de precios)?','Hi! Could you send me my customer portal?'))+'"><span>💬</span>'+L('Pedir mi portal por WhatsApp','Ask for my portal on WhatsApp')+'</a>':'');
    return h; }
  /* V27.32 · «Armá tu evento»: calcula comida y bebida con las reglas y los precios PUBLICADOS (motor del sistema, window.parent.RAVE_EV) */
  var EVP=null; try{ EVP=window.parent.RAVE_EV; }catch(e){}
  function evRules(){ try{ return EVP&&EVP.rules(); }catch(e){ return null; } }
  var EVGR={com:L('Comidas para compartir','Food to share'),sin:L('Bebidas sin alcohol','Soft drinks'),alc:L('Bebidas con alcohol','Alcoholic drinks'),ext:L('Hielo y descartables','Ice and disposables')};
  /* V27.66 · Asistente «Armá tu evento» paso a paso: 1 invitados · 2 tipo y duración · 3 qué incluir · 4 presupuesto (ajustable y en vivo) */
  var EV={st:0,ad:20,ni:0,veg:0,tacc:0,tipo:'picada',dur:'5',grp:null,off:{},adj:{},mg:'',more:false}, EVR=null, EVD=null;
  var EVN=4;
  function evMoney(v){ return '$ '+Number(v||0).toLocaleString('es-AR',{maximumFractionDigits:2}); }
  function evCss(){ if($('#ev-css')) return; var st=document.createElement('style'); st.id='ev-css';
    st.textContent='#ev-full{position:fixed;inset:0;z-index:9998;background:#0F0F11;color:#F4F4F5;font-family:Poppins,Inter,Arial,sans-serif;display:flex;flex-direction:column}'
     +'#ev-full .ev-hd{flex:none;padding:12px 16px 10px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(15,15,17,.92)}'
     +'#ev-full .ev-hd-r{display:flex;align-items:center;gap:10px;max-width:640px;margin:0 auto}#ev-full .ev-hd-r b{font-size:1rem;color:#D4AA35}#ev-full .ev-x{margin-left:auto;width:40px;height:40px;border-radius:50%;background:transparent;border:1px solid rgba(255,255,255,.14);color:#F4F4F5;font-size:1.05rem;cursor:pointer}'
     +'#ev-full .ev-prog{display:flex;gap:6px;max-width:640px;margin:10px auto 0}#ev-full .ev-prog i{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.12)}#ev-full .ev-prog i.on{background:#C59B27}'
     +'#ev-full .ev-bd{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}#ev-full .ev-w{max-width:640px;margin:0 auto;padding:18px 16px 24px}'
     +'#ev-full h2{font:700 1.5rem/1.2 Poppins,Arial,sans-serif;margin:0 0 6px;color:#F4F4F5}#ev-full .ev-sub{color:#A1A1AA;font-size:.95rem;margin:0 0 18px;line-height:1.45}'
     +'#ev-full .ev-lab{display:block;font-size:.8rem;font-weight:600;letter-spacing:.4px;text-transform:uppercase;color:#A1A1AA;margin:16px 0 8px}'
     +'#ev-full .ev-step{display:flex;align-items:center;justify-content:center;gap:14px}#ev-full .ev-step button{width:56px;height:56px;border-radius:50%;border:1px solid rgba(197,155,39,.6);background:#18181B;color:#D4AA35;font-size:1.6rem;line-height:1;cursor:pointer}#ev-full .ev-step button:active{transform:scale(.94)}'
     +'#ev-full .ev-step input{width:130px;height:72px;box-sizing:border-box;text-align:center;font:700 2.6rem Poppins,Arial,sans-serif;color:#F4F4F5;background:#18181B;border:1px solid rgba(255,255,255,.1);border-radius:18px;-moz-appearance:textfield}#ev-full .ev-step input::-webkit-outer-spin-button,#ev-full .ev-step input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}'
     +'#ev-full .ev-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}#ev-full .ev-chip{min-height:40px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:#18181B;color:#F4F4F5;font:600 .9rem Poppins,Arial,sans-serif;cursor:pointer}#ev-full .ev-chip.on{background:#C59B27;border-color:#C59B27;color:#121214}'
     +'#ev-full .ev-small{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:#18181B;margin-top:10px}#ev-full .ev-small span{font-size:.95rem}#ev-full .ev-small .ev-step{gap:8px}#ev-full .ev-small .ev-step button{width:40px;height:40px;font-size:1.2rem}#ev-full .ev-small .ev-step input{width:64px;height:40px;font-size:1.2rem;border-radius:12px}'
     +'#ev-full .ev-cards{display:grid;gap:10px}#ev-full .ev-card{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#18181B;color:#F4F4F5;cursor:pointer;font-family:inherit}#ev-full .ev-card.on{border-color:#C59B27;background:rgba(197,155,39,.1);box-shadow:0 0 0 1px #C59B27 inset}#ev-full .ev-card .ic{font-size:1.8rem;flex:none}#ev-full .ev-card b{display:block;font-size:1rem}#ev-full .ev-card small{display:block;color:#A1A1AA;font-size:.82rem;margin-top:2px;line-height:1.35}#ev-full .ev-card .ck{margin-left:auto;flex:none;width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.25);display:grid;place-items:center;color:transparent;font-size:.9rem}#ev-full .ev-card.on .ck{background:#C59B27;border-color:#C59B27;color:#121214}'
     +'#ev-full .ev-more{background:none;border:0;color:#D4AA35;font:600 .9rem Poppins,Arial,sans-serif;cursor:pointer;padding:12px 0;text-decoration:underline}#ev-full .ev-ck{display:flex;gap:10px;align-items:center;min-height:38px;font-size:.92rem;color:#F4F4F5}#ev-full .ev-ck input{width:20px;height:20px;accent-color:#C59B27}#ev-full select{width:100%;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:#18181B;color:#fff;padding:6px 10px;font-size:1rem}'
     +'#ev-full .ev-gt{font-size:.8rem;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:#D4AA35;margin:18px 0 4px}#ev-full .ev-ln{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}#ev-full .ev-ln.z{opacity:.45}#ev-full .ev-ln .n{flex:1;min-width:0;font-size:.92rem;line-height:1.3}#ev-full .ev-ln .n small{display:block;color:#A1A1AA;font-size:.76rem}#ev-full .ev-ln .q{display:flex;align-items:center;gap:6px;flex:none}#ev-full .ev-ln .q button{width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:#18181B;color:#F4F4F5;font-size:1rem;cursor:pointer}#ev-full .ev-ln .q b{min-width:34px;text-align:center;font-size:.95rem}#ev-full .ev-ln .p{flex:none;min-width:72px;text-align:right;font-weight:600;font-size:.9rem}'
     +'#ev-full .ev-av{color:#F0B46A;font-size:.88rem;margin:8px 0}#ev-full .ev-mut{color:#A1A1AA;font-size:.8rem;line-height:1.4;margin:10px 0}'
     +'#ev-full .ev-btn{display:flex;gap:8px;align-items:center;justify-content:center;width:100%;min-height:50px;margin:8px 0 0;border-radius:14px;border:1px solid rgba(197,155,39,.6);background:transparent;color:#D4AA35;font:700 1rem Poppins,Arial,sans-serif;cursor:pointer}#ev-full .ev-btn.gold{background:#C59B27;border-color:#C59B27;color:#121214}#ev-full .ev-btn.wa{border-color:#25D366;color:#25D366}'
     +'#ev-full .ev-ft{flex:none;padding:10px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(255,255,255,.08);background:rgba(15,15,17,.96)}#ev-full .ev-ft-r{max-width:640px;margin:0 auto}#ev-full .ev-live{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px;font-size:.85rem;color:#A1A1AA}#ev-full .ev-live span{min-width:0;padding-right:10px}#ev-full .ev-live b{flex:none;white-space:nowrap;font-size:1.25rem;color:#D4AA35;font-family:Poppins,Arial,sans-serif}#ev-full .ev-nav{display:flex;gap:10px}#ev-full .ev-nav .ev-btn{margin:0;flex:1;width:auto}#ev-full .ev-nav .ev-btn.back{flex:0 0 auto;padding:0 20px}#ev-block .ev-open{min-height:48px}';
    document.head.appendChild(st); }
  function evSel(R){ var by={}; R.items.forEach(function(x){ (by[x.g]=by[x.g]||[]).push(x); });
    if(!EV.grp){ EV.grp={}; for(var g in by) EV.grp[g]=true; }
    return R.items.filter(function(x){ return EV.grp[x.g]&&!EV.off[x.k]; }).map(function(x){ return x.k; }); }
  function evInput(R){ return {ad:EV.ad,ni:EV.ni,veg:EV.veg,tacc:EV.tacc,dur:EV.dur,tipo:EV.tipo,margen:EV.mg,sel:evSel(R)}; }
  function evCompute(){ var R=evRules(); if(!R) return; try{ EVR=EVP.calc(evInput(R)); }catch(e){ EVR={lines:[],total:0,avisos:[L('No se pudo calcular.','Could not calculate.')]}; }
    var mu={}; R.items.forEach(function(x){ mu[x.k]=+x.mult>0?+x.mult:1; });
    var lines=(EVR.lines||[]).map(function(l){ var q=Math.max(0,Math.round((l.qty+(EV.adj[l.k]||0)*(mu[l.k]||1))*1000)/1000), o={}; for(var k in l) o[k]=l[k]; o.q0=l.qty; o.mu=mu[l.k]||1; o.qty=q; o.sub=Math.round(q*l.precio*100)/100; return o; });
    var tot=0; lines.forEach(function(l){ if(!l.agot) tot+=l.sub; }); EVD={lines:lines,total:Math.round(tot*100)/100,avisos:EVR.avisos||[],personas:EVR.personas}; }
  function evRes(){ var p=(EVD&&EVD.personas)||{}; return (p.ad||0)+L(' adultos',' adults')+(p.ni?L(' y ',' and ')+p.ni+L(' niños',' kids'):'')+(p.veg?' · '+p.veg+L(' vegetarianos',' vegetarian'):'')+(p.tacc?' · '+p.tacc+L(' sin TACC',' gluten-free'):''); }
  function evStepper(id,val){ return '<div class="ev-step"><button type="button" data-ev="m" data-f="'+id+'" aria-label="'+L('Menos','Less')+'">−</button><input id="evp-'+id+'" data-f="'+id+'" type="number" min="0" max="1999" inputmode="numeric" value="'+val+'" aria-label="'+id+'"><button type="button" data-ev="p" data-f="'+id+'" aria-label="'+L('Más','More')+'">+</button></div>'; }
  function evSmall(id,lab,val){ return '<div class="ev-small"><span>'+lab+'</span>'+evStepper(id,val)+'</div>'; }
  var EVG_IC={com:'🍕',sin:'🥤',alc:'🍷',ext:'🧊'}, EVG_SUB={com:L('Pizzas, empanadas, picadas, mesa dulce','Food to share'),sin:L('Gaseosas, aguas y jugos','Soft drinks'),alc:L('Cerveza, vino y tragos','Beer, wine and cocktails'),ext:L('Hielo y vasos descartables','Ice and disposables')};
  function evBody(){ var R=evRules(), s=EV.st, h='';
    if(s===0){ h='<h2>'+L('¿Cuántos van a ser?','How many guests?')+'</h2><p class="ev-sub">'+L('Contanos la cantidad de invitados y calculamos todo por vos.','Tell us the guest count and we do the maths.')+'</p>'
      +'<span class="ev-lab">'+L('Adultos','Adults')+'</span>'+evStepper('ad',EV.ad)+'<div class="ev-chips">'+[10,20,30,50,80].map(function(n){ return '<button type="button" class="ev-chip'+(EV.ad===n?' on':'')+'" data-ev="set" data-f="ad" data-v="'+n+'">'+n+'</button>'; }).join('')+'</div>'
      +'<span class="ev-lab">'+L('Niños','Kids')+'</span>'+evStepper('ni',EV.ni); }
    else if(s===1){ h='<h2>'+L('¿Qué tipo de evento es?','What kind of event?')+'</h2><p class="ev-sub">'+L('Así ajustamos cuánto se come y se toma.','So we adjust how much food and drink.')+'</p><div class="ev-cards">'
      +[['picada','🥂',L('Picada o lunch','Snacks'),L('Tablas, bocaditos y algo de tomar','Light food and drinks')],['comida','🍽️',L('Reunión con comida','Main meal'),L('Cumpleaños, asado, almuerzo o cena','Birthday, BBQ, lunch or dinner')],['fiesta','🎉',L('Fiesta o nocturno','Party'),L('Más bebida, comida liviana','More drinks, lighter food')]].map(function(t){ return '<button type="button" class="ev-card'+(EV.tipo===t[0]?' on':'')+'" data-ev="tipo" data-v="'+t[0]+'"><span class="ic">'+t[1]+'</span><span><b>'+t[2]+'</b><small>'+t[3]+'</small></span><span class="ck">✓</span></button>'; }).join('')+'</div>'
      +'<span class="ev-lab">'+L('¿Cuánto dura?','How long?')+'</span><div class="ev-chips" style="justify-content:flex-start">'+[['3',L('Hasta 3 h','Up to 3 h')],['5',L('De 3 a 5 h','3 to 5 h')],['6',L('6 h o más','6 h or more')]].map(function(d){ return '<button type="button" class="ev-chip'+(EV.dur===d[0]?' on':'')+'" data-ev="dur" data-v="'+d[0]+'">'+d[1]+'</button>'; }).join('')+'</div>'; }
    else if(s===2){ var by={}; R.items.forEach(function(x){ (by[x.g]=by[x.g]||[]).push(x); }); evSel(R);
      h='<h2>'+L('¿Qué querés incluir?','What to include?')+'</h2><p class="ev-sub">'+L('Tocá para sumar o quitar. Después ajustás cada cantidad.','Tap to add or remove. You can fine-tune quantities next.')+'</p><div class="ev-cards">'
      +['com','sin','alc','ext'].filter(function(g){ return by[g]; }).map(function(g){ var nm={com:L('Comida para compartir','Food to share'),sin:L('Bebidas sin alcohol','Soft drinks'),alc:L('Bebidas con alcohol','Alcoholic drinks'),ext:L('Hielo y descartables','Ice and disposables')}[g];
        return '<button type="button" class="ev-card'+(EV.grp[g]?' on':'')+'" data-ev="grp" data-v="'+g+'"><span class="ic">'+EVG_IC[g]+'</span><span><b>'+nm+'</b><small>'+EVG_SUB[g]+'</small></span><span class="ck">✓</span></button>'; }).join('')+'</div>'
      +'<button type="button" class="ev-more" data-ev="more">'+(EV.more?L('Ocultar opciones','Hide options'):L('+ Más opciones (vegetarianos, sin TACC, productos)','+ More options'))+'</button>';
      if(EV.more){ h+=evSmall('veg',L('Vegetarianos','Vegetarian'),EV.veg)+evSmall('tacc',L('Sin TACC','Gluten-free'),EV.tacc)
        +'<span class="ev-lab">'+L('Productos','Products')+'</span>'+['com','sin','alc','ext'].filter(function(g){ return by[g]&&EV.grp[g]; }).map(function(g){ var seen={}; return by[g].filter(function(x){ if(seen[x.cat]) return false; seen[x.cat]=1; return true; }).map(function(x){ return '<label class="ev-ck"><input type="checkbox" data-ev="cat" data-v="'+esc(x.cat)+'" data-g="'+g+'"'+(EV.off[x.k]?'':' checked')+'> '+esc(x.cat)+'</label>'; }).join(''); }).join('')
        +'<span class="ev-lab">'+L('Margen de seguridad','Safety margin')+'</span><select data-ev="mg"><option value=""'+(EV.mg===''?' selected':'')+'>'+L('Recomendado','Recommended')+' ('+(+R.margen||0)+' %)</option>'+[0,10,15].map(function(v){ return '<option value="'+v+'"'+(String(EV.mg)===String(v)?' selected':'')+'>'+v+' %</option>'; }).join('')+'</select>'; } }
    else { var d=EVD||{lines:[],total:0,avisos:[]}; h='<h2>'+L('Tu presupuesto','Your quote')+'</h2><p class="ev-sub">'+esc(evRes())+' · '+L('podés sumar o quitar cada producto.','tap + or − on any product.')+'</p>'
      +(d.avisos||[]).map(function(a){ return '<p class="ev-av">⚠️ '+esc(a)+'</p>'; }).join('');
      if(!d.lines.length) h+='<p class="ev-mut">'+L('No hay productos para esos datos. Volvé y elegí qué incluir.','Nothing to quote. Go back and pick what to include.')+'</p>';
      else { var gn={com:L('Comida','Food'),sin:L('Bebidas sin alcohol','Soft drinks'),alc:L('Bebidas con alcohol','Alcohol'),ext:L('Hielo y descartables','Ice and disposables')};
        ['com','sin','alc','ext'].forEach(function(g){ var ls=d.lines.filter(function(l){ return l.g===g; }); if(!ls.length) return; h+='<div class="ev-gt">'+gn[g]+'</div>'+ls.map(function(l){ return '<div class="ev-ln'+(l.qty<=0?' z':'')+'"><div class="n">'+esc(l.nom)+'<small>'+esc(l.cat)+(l.agot?' · '+L('sin stock por ahora','out of stock'):'')+'</small></div><div class="q"><button type="button" data-ev="adj" data-k="'+esc(l.k)+'" data-v="-1" aria-label="'+L('Quitar uno','Less')+'">−</button><b>'+esc(String(l.qty).replace('.',','))+(l.unidad?'<small> '+esc(l.unidad)+'</small>':'')+'</b><button type="button" data-ev="adj" data-k="'+esc(l.k)+'" data-v="1" aria-label="'+L('Sumar uno','More')+'">+</button></div><div class="p">'+(l.agot?'—':evMoney(l.sub))+'</div></div>'; }).join(''); });
        h+=(mtWa()?'<button type="button" class="ev-btn wa" data-ev="wa" style="margin-top:18px">💬 '+L('Enviar por WhatsApp','Send on WhatsApp')+'</button>':'')
          +'<button type="button" class="ev-btn" data-ev="pdf">🖨️ '+L('Imprimir o guardar PDF','Print or save PDF')+'</button>'
          +'<p class="ev-mut">'+L('Cantidades y precios estimados, redondeados a unidades de venta. El comercio confirma el pedido.','Estimated quantities and prices. The shop confirms the order.')+'</p>'; } }
    return h; }
  function evLive(){ var f=$('#ev-live'); if(!f) return; if(EV.st<1||!EVD||!EVD.lines.length){ f.style.visibility='hidden'; return; } f.style.visibility='visible'; var n=(EVD.personas&&EVD.personas.tot)||1;
    f.innerHTML='<span>'+L('Total estimado','Estimated total')+' · '+evMoney(Math.round(EVD.total/n))+' '+L('por persona','per person')+'</span><b>'+evMoney(EVD.total)+'</b>'; }
  function evRender(){ var o=$('#ev-full'); if(!o) return; evCompute(); var bd=$('.ev-bd',o); var top=bd?bd.scrollTop:0;
    $('.ev-prog',o).innerHTML=Array.apply(null,Array(EVN)).map(function(_,i){ return '<i'+(i<=EV.st?' class="on"':'')+'></i>'; }).join('');
    $('.ev-w',o).innerHTML=evBody(); evLive();
    var last=EV.st===EVN-1; $('.ev-nav',o).innerHTML=(EV.st>0?'<button type="button" class="ev-btn back" data-ev="back">← '+L('Atrás','Back')+'</button>':'')+(last?(EVD&&EVD.lines.some(function(l){return l.qty>0;})?'<button type="button" class="ev-btn gold" data-ev="cart">🛒 '+L('Agregar al pedido','Add to my order')+'</button>':''):'<button type="button" class="ev-btn gold" data-ev="next">'+(EV.st===EVN-2?L('Ver presupuesto','See quote'):L('Siguiente','Next'))+' →</button>');
    if(bd) bd.scrollTop=top; }
  function evOpen(){ var R=evRules(); if(!R||!R.items||!R.items.length) return; evCss(); var o=$('#ev-full'); if(o) o.remove(); EV.st=0; EV.adj={}; EV.grp=null;
    o=document.createElement('div'); o.id='ev-full'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label',L('Armá tu evento','Plan your event'));
    o.innerHTML='<div class="ev-hd"><div class="ev-hd-r"><span aria-hidden="true">🎉</span><b>'+L('Armá tu evento','Plan your event')+'</b><button type="button" class="ev-x" data-ev="x" aria-label="'+L('Cerrar','Close')+'">✕</button></div><div class="ev-prog"></div></div>'
      +'<div class="ev-bd"><div class="ev-w"></div></div><div class="ev-ft"><div class="ev-ft-r"><div class="ev-live" id="ev-live" style="visibility:hidden" aria-live="polite"></div><div class="ev-nav"></div></div></div>';
    document.body.appendChild(o); document.documentElement.style.overflow='hidden';
    function num(f,v){ v=Math.floor(+v||0); EV[f]=Math.max(0,Math.min(1999,v)); }
    o.addEventListener('input',function(e){ var f=e.target.getAttribute&&e.target.getAttribute('data-f'); if(f&&e.target.type==='number'){ num(f,e.target.value); evCompute(); evLive(); } });
    o.addEventListener('change',function(e){ var t=e.target; if(t.getAttribute('data-ev')==='mg'){ EV.mg=t.value; evRender(); } else if(t.getAttribute('data-ev')==='cat'){ var cat=t.getAttribute('data-v'), g=t.getAttribute('data-g'); R.items.forEach(function(x){ if(x.g===g&&x.cat===cat){ if(t.checked) delete EV.off[x.k]; else EV.off[x.k]=1; } }); evRender(); } });
    o.addEventListener('click',function(e){ var b=e.target.closest('[data-ev]'); if(!b||b.tagName==='SELECT'||b.type==='checkbox') return; var k=b.getAttribute('data-ev'), f=b.getAttribute('data-f'), v=b.getAttribute('data-v');
      if(k==='x'){ evClose(); return; }
      if(k==='m'||k==='p'){ num(f,(EV[f]||0)+(k==='p'?1:-1)); evRender(); return; }
      if(k==='set'){ num(f,v); evRender(); return; }
      if(k==='tipo'){ EV.tipo=v; evRender(); return; } if(k==='dur'){ EV.dur=v; evRender(); return; }
      if(k==='grp'){ EV.grp[v]=!EV.grp[v]; evRender(); return; } if(k==='more'){ EV.more=!EV.more; evRender(); return; }
      if(k==='next'){ if(EV.st===0&&(EV.ad+EV.ni)<1){ EV.ad=1; } EV.st=Math.min(EVN-1,EV.st+1); evRender(); var bd=$('.ev-bd',o); if(bd) bd.scrollTop=0; return; }
      if(k==='back'){ EV.st=Math.max(0,EV.st-1); evRender(); return; }
      if(k==='adj'){ var kk=b.getAttribute('data-k'), l=(EVD.lines||[]).filter(function(x){ return x.k===kk; })[0]; if(!l) return; var d=+v; if(d<0&&l.qty<=0) return; EV.adj[kk]=(EV.adj[kk]||0)+d; evRender(); return; }
      var ls=(EVD&&EVD.lines||[]).filter(function(l){ return l.qty>0; }); if(!ls.length) return;
      if(k==='cart'){ var L2=ls.filter(function(l){ return !l.agot&&!l.unidad; }).map(function(l){ return {id:l.pid,name:l.nom,price:l.precio,qty:Math.ceil(l.qty)}; });
        var n=window.RAVE_CART&&window.RAVE_CART.addMany?window.RAVE_CART.addMany(L2):0; var sk=ls.filter(function(l){ return !l.agot&&l.unidad; }).length;
        evClose(); try{ if(typeof toast==='function') toast(n+L(' productos agregados al pedido',' items added')+(sk?L(' (los que van por kilo o litro coordinalos por WhatsApp)',''):'')); }catch(x){} return; }
      if(k==='wa'){ var msg=L('Hola! Quiero cotizar un evento: ','Hi! I want a quote for an event: ')+evRes()+'.\n'+ls.map(function(l){ return '• '+String(l.qty).replace('.',',')+(l.unidad?' '+l.unidad:'')+' × '+l.nom+(l.agot?' ('+L('sin stock','out of stock')+')':''); }).join('\n')+'\n'+L('Total estimado: ','Estimated total: ')+evMoney(EVD.total);
        window.open('https://wa.me/'+mtWa()+'?text='+encodeURIComponent(msg),'_blank','noopener'); return; }
      if(k==='pdf'){ try{ EVP.print({lines:ls,total:EVD.total,res:evRes()},document); }catch(x){} } });
    document.addEventListener('keydown',evEsc); evRender(); }
  function evEsc(e){ if(e.key==='Escape') evClose(); }
  function evClose(){ var o=$('#ev-full'); if(o) o.remove(); document.documentElement.style.overflow=''; document.removeEventListener('keydown',evEsc); }
  window.RAVE_EV_OPEN=evOpen;
  (function(){ var R=evRules(); if(!R||!R.items||!R.items.length) return; var ref=$('#coupons-block'); if(!ref||$('#ev-block')) return;
    var d=document.createElement('div'); d.className='club-block'; d.id='ev-block';
    d.innerHTML='<h2>🎉 '+L('Armá tu evento','Plan your event')+'</h2><p class="club-sub">'+L('Cumpleaños, juntadas o fiestas: calculá cuánta comida y bebida necesitás y mirá el presupuesto al instante.','Birthdays or parties: calculate how much food and drinks you need, with an instant quote.')+'</p><button type="button" class="club-btn ev-open">'+L('Calcular mi evento','Plan my event')+'</button>';
    ref.parentNode.insertBefore(d,ref); d.querySelector('.ev-open').addEventListener('click',evOpen); })();
  function mtAppify(o,id,c){ appStyle(); var w=o.querySelector('.mt-w'); if(!w) return; var top=w.querySelector('.mt-top');
    var p0=document.createElement('div'); p0.className='mt-pane'; p0.setAttribute('data-p','card');
    Array.prototype.slice.call(w.children).forEach(function(ch){ if(ch!==top) p0.appendChild(ch); }); w.appendChild(p0);
    var ra=RA(), inst='';
    try{ if(ra&&ra.can()&&!ra.installed()&&localStorage.getItem('rave.mta.noinst')!=='1') inst='<div class="mta-inst"><span style="font-size:1.4rem">📲</span><b>'+L('Instalá la app del Club en tu celular','Install the Club app on your phone')+'</b><button type="button" data-mta="inst">'+L('Instalar','Install')+'</button><button type="button" class="x" data-mta="noinst" aria-label="'+L('Ahora no','Not now')+'">✕</button></div>'; }catch(e){}
    if(inst) top.insertAdjacentHTML('afterend',inst);
    /* V26.73 · aviso amable ANTES del permiso del navegador (notificaciones push) */
    var pz=null; try{ pz=ra&&ra.push?ra.push.estado():null; }catch(e){}
    try{ if(pz&&pz.on&&!pz.activo&&pz.perm!=='denied'&&(pz.sup||pz.iosNeedsInstall)&&localStorage.getItem('rave.mta.nopush')!=='1'){
      var pc='<div class="mta-inst mta-push" role="region" aria-label="'+L('Avisos','Notifications')+'"><span style="font-size:1.4rem" aria-hidden="true">🔔</span><b>'+esc(pz.t||L('¿Te avisamos de las promos?','Get our deals?'))+'<br><small style="font-weight:400;color:#bfb29a">'+esc(pz.iosNeedsInstall?L('En iPhone, primero instalá la app (Compartir → Agregar a inicio) y abrila desde el ícono.','On iPhone, install the app first (Share → Add to Home Screen).'):(pz.b||''))+'</small></b>'
        +(pz.iosNeedsInstall?'':'<button type="button" data-mta="push">'+L('Activar','Turn on')+'</button>')+'<button type="button" class="x" data-mta="nopush" aria-label="'+L('Ahora no','Not now')+'">✕</button></div>';
      (o.querySelector('.mta-inst')||top).insertAdjacentHTML('afterend',pc); } }catch(e){}
    [['ben',paneBen(id,c)],['ped',panePed()]].concat(ctaOn()?[['cta',paneCta()]]:[]).concat([['con',paneCon()]]).forEach(function(x){ var d=document.createElement('div'); d.className='mt-pane'; d.setAttribute('data-p',x[0]); d.innerHTML=x[1]; w.appendChild(d); });
    var nav=document.createElement('nav'); nav.className='mta-nav'; nav.setAttribute('role','tablist'); nav.setAttribute('aria-label',L('Secciones de la app','App sections'));
    nav.innerHTML=[['card','⭐',L('Tarjeta','Card')],['ben','🎁',L('Beneficios','Benefits')],['ped','📦',L('Pedidos','Orders')]].concat(ctaOn()?[['cta','🧾',L('Mi cuenta','Account')]]:[]).concat([['con','💬',L('Contacto','Contact')]]).map(function(t){return '<button type="button" role="tab" data-mtab="'+t[0]+'" aria-selected="false"><span aria-hidden="true">'+t[1]+'</span>'+t[2]+'</button>';}).join('');
    o.appendChild(nav); mtShow(o);
    o.addEventListener('click',function(ev){ var t=ev.target.closest('[data-mtab]'); if(t){ mtTab=t.getAttribute('data-mtab'); mtShow(o); o.scrollTop=0; return; }
      var b=ev.target.closest('[data-mta]'); if(!b) return; var k=b.getAttribute('data-mta');
      if(k==='menu'){ mtClose(); } else if(k==='ev'){ mtClose(); setTimeout(evOpen,50); } else if(k==='b2b'){ var bx=b2bSaved(); if(bx){ try{ window.parent.location.hash='#b2b='+bx.tok; }catch(e){} } } else if(k==='refresh'){ pedRefresh(); } else if(k==='chat'){ mtClose(); try{window.RAVE_CHAT_OPEN();}catch(e){} }
      else if(k==='inst'){ try{ Promise.resolve(RA().install()).then(function(){ var x=o.querySelector('.mta-inst'); if(x&&RA().installed()) x.remove(); }); }catch(e){} }
      else if(k==='push'){ if(b.disabled) return; var pb=o.querySelector('.mta-push'); b.disabled=true; Promise.resolve(RA().push.activar()).then(function(){ if(pb) pb.innerHTML='<span style="font-size:1.4rem">✅</span><b>'+L('Avisos activados. Los podés desactivar en Contacto.','Notifications on. You can turn them off in Contact.')+'</b>'; }).catch(function(er){ b.disabled=false; if(pb){ var sm=pb.querySelector('small'); if(sm) sm.textContent=String(er&&er.message||er).slice(0,160); } }); }
      else if(k==='nopush'){ try{localStorage.setItem('rave.mta.nopush','1');}catch(e){} var x2=o.querySelector('.mta-push'); if(x2) x2.remove(); }
      else if(k==='pushoff'){ Promise.resolve(RA().push.desactivar()).then(function(){ b.outerHTML='<p class="mta-mut">'+L('Avisos desactivados: se borró tu suscripción.','Notifications off: your subscription was deleted.')+'</p>'; }); }
      else if(k==='noinst'){ try{localStorage.setItem('rave.mta.noinst','1');}catch(e){} var x=o.querySelector('.mta-inst'); if(x) x.remove(); } });
    var hb=$('#mt-home'); if(hb&&ra&&ra.can()) hb.addEventListener('click',function(e){ e.stopImmediatePropagation(); try{RA().install();}catch(x){} },true); }
  function mtShow(o){ o.querySelectorAll('.mt-pane').forEach(function(p){ p.hidden=p.getAttribute('data-p')!==mtTab; }); o.querySelectorAll('[data-mtab]').forEach(function(b){ b.setAttribute('aria-selected',String(b.getAttribute('data-mtab')===mtTab)); });
    clearInterval(mtPedT); if(mtTab==='ped'){ pedRefresh(); mtPedT=setInterval(function(){ if(!$('#mt-full')||mtTab!=='ped'){clearInterval(mtPedT);return;} pedRefresh(); },20000); } }
  window.RAVE_OPEN_APP=function(tab){ mtTab=tab||'card'; mtOpen(); };
  try{ var hq=window.parent.location.hash; if(/^#mitarjeta\/(ben|ped|con|cta)$/.test(hq)){ mtTab=hq.split('/')[1]; } }catch(e){}
  window.RAVE_OPEN_MYCARD=mtOpen;
  /* V27.15 · enlace de seguimiento (WhatsApp o QR del pedido): #seg/<referencia>/<número> agrega el pedido a «Mis pedidos» y lo abre */
  try{ var mS=/^#seg\/([A-Za-z0-9_-]{16,40})(?:\/([A-Za-z0-9-]{1,20}))?$/.exec(window.parent.location.hash||''); if(mS){ var A0=pedsGet().filter(function(x){return x.tok!==mS[1];}); A0.unshift({tok:mS[1],n:mS[2]||'',ts:Date.now(),st:'confirmado'}); pedsSet(A0); mtTab='ped'; setTimeout(mtOpen,120); } }catch(e){}
  try{ if(/^#mitarjeta(\/|$)/.test(window.parent.location.hash)) setTimeout(mtOpen,60); }catch(e){}
  window.RAVE_CARD_REFRESH=function(){renderCard();renderCoupons();if($('#mt-full'))mtOpen(true);};
  var rb=$('#loy-recover');
  if(rb) rb.addEventListener('click',function(){
    var id=API.cardLogin($('#loy-wa').value,$('#loy-bd').value), er=$('#loy-err');
    if(!id){er.style.display='block';return;} er.style.display='none';
    try{localStorage.setItem('rave.card',id);}catch(e){}
    $('#loy-wa').value='';$('#loy-bd').value=''; renderCard(); renderCoupons();
  });

  /* --- información legal (los textos se editan en Administración → Legal y cumplimiento) --- */
  function renderLegal(){
    var list=$('#legal-list'); if(!list) return;
    var items=API.legal(); var note='<p class="legal-lang-note">'+L('Texto vigente en español.','The text below is the legally binding Spanish version.')+'</p>';
    items.forEach(function(x){ if(x.id==='privacidad'){ var b=$('#legal-rave .legal-body'); if(b) b.innerHTML=note+x.html; } });
    list.innerHTML=items.filter(function(x){return x.id!=='privacidad';}).map(function(x){return '<details class="legal-details"><summary>'+esc(L(x.title,x.titleEn||x.title))+'</summary><div class="legal-body">'+note+x.html+'</div></details>';}).join('');
  }
  var ab=$('#arrep-btn');
  if(ab) ab.addEventListener('click',function(){
    var t='Botón de arrepentimiento: quiero revocar mi compra. Pedido/fecha: ____ Nombre: ____ (dentro de los 10 días corridos).';
    window.open('https://wa.me/'+(window.RAVE_WA||'')+'?text='+encodeURIComponent(t),'_blank');
    try{API.logArrep();}catch(e){}
  });

  /* al cambiar de idioma se vuelven a dibujar las partes dinámicas */
  var lastLang=L('es','en');
  setInterval(function(){var l=L('es','en'); if(l!==lastLang){lastLang=l; renderCard(); renderCoupons(); renderLegal();}},500);
  renderCoupons(); renderCard(); renderLegal();
  /* si el panel cambia datos (cupones, sellos) el menú se redibuja */
  window.RAVE_PUB_REFRESH=function(){renderCoupons();renderCard();renderLegal();try{if(window.RAVE_SHIP_REFRESH)window.RAVE_SHIP_REFRESH();}catch(e){}};

  /* V26.79 · el chat no deja enviar datos de tarjeta (Luhn), CVV ni PIN */
  function rvCardIn(t){t=String(t||'');var m=t.match(/(?:\d[ \-.]?){12,18}\d/g)||[];for(var i=0;i<m.length;i++){var d=m[i].replace(/\D/g,'');if(d.length<13||d.length>19||/^(\d)\1+$/.test(d))continue;var s=0,alt=false;for(var j=d.length-1;j>=0;j--){var n=+d[j];if(alt){n*=2;if(n>9)n-=9;}s+=n;alt=!alt;}if(s%10===0)return true;}
   return /\b(cvv2?|cvc2?|c[oó]digo de seguridad)\b\s*(es|:|=|-)?\s*\d{3,4}\b/i.test(t)||/\b(pin)\b\s*(es|:|=|-)?\s*\d{4,6}\b/i.test(t);}
  /* --- V26.60 · chat «Escribinos» (CRM): el celular guarda su chat; en la nube viaja cifrado de punta a punta --- */
  (function(){
    if(typeof API.chatOn!=='function') return;
    var st=document.createElement('style');
    st.textContent='#rv-chat-fab{position:fixed;right:16px;bottom:76px;z-index:56;min-width:52px;height:52px;border-radius:26px;padding:0 16px;border:1px solid var(--gold,#c9963e);background:var(--charcoal,#222);color:var(--gold-deep,#e6c27a);font:700 14px Poppins,sans-serif;display:none;align-items:center;gap:6px;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer}'+
     '#rv-chat-fab .d{width:9px;height:9px;border-radius:50%;background:#e74c3c;display:none}#rv-chat-fab.new .d{display:inline-block}'+
     '#rv-chat{position:fixed;right:12px;bottom:12px;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 24px));z-index:12000;background:#fffaf2;color:#2b2216;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;font-family:Poppins,sans-serif}'+
     '#rv-chat header{display:flex;align-items:center;gap:8px;padding:12px 14px;background:var(--charcoal,#222);color:#fff}#rv-chat header b{flex:1}#rv-chat header button{background:none;border:0;color:#fff;font-size:22px;min-width:44px;min-height:44px;cursor:pointer}'+
     '#rv-chat .th{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}#rv-chat .m{max-width:85%;padding:8px 11px;border-radius:12px;white-space:pre-wrap;word-break:break-word;font-size:14px}'+
     '#rv-chat .m.in{align-self:flex-end;background:#e7d5b0}#rv-chat .m.out{align-self:flex-start;background:#fff;border:1px solid #e6dccb}#rv-chat .m.sys{align-self:center;font-size:12px;opacity:.75;background:none}'+
     '#rv-chat .m small{display:block;opacity:.6;font-size:11px;margin-top:3px}#rv-chat form{padding:10px;border-top:1px solid #e6dccb;display:flex;flex-direction:column;gap:6px}'+
     '#rv-chat input,#rv-chat textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d8ccb5;border-radius:10px;font:14px Poppins,sans-serif;background:#fff;color:#2b2216}'+
     '#rv-chat .snd{min-height:46px;border:0;border-radius:10px;background:linear-gradient(135deg,#b8862f,#e6c27a);color:#2b2216;font-weight:700;cursor:pointer}#rv-chat .err{color:#b0302a;font-size:12.5px;min-height:1em}'+
     '#rv-chat .cs{display:flex;gap:6px;justify-content:center}#rv-chat .cs button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid #d8ccb5;background:#fff;font-size:16px;cursor:pointer}#rv-chat .note{font-size:11.5px;opacity:.7}';
    document.head.appendChild(st);
    var fab=document.createElement('button');fab.id='rv-chat-fab';fab.type='button';fab.setAttribute('aria-label',L('Escribinos por chat','Chat with us'));
    fab.innerHTML='<span aria-hidden="true">💬</span><span class="t"></span><span class="d" aria-hidden="true"></span>';document.body.appendChild(fab);
    var box=document.createElement('div');box.id='rv-chat';box.setAttribute('role','dialog');box.setAttribute('aria-modal','false');box.setAttribute('aria-label',L('Chat con el comercio','Chat with the shop'));
    document.body.appendChild(box);var open=false,timer=null,seen=0;
    function paint(keep){var s=API.chatState();var greet=API.chatGreet()||L('¡Hola! Escribinos y te respondemos por acá.','Hi! Write to us and we will answer here.');
      var msgs=s?s.msgs:[];var th='<div class="m out">'+esc(greet)+'</div>'+msgs.map(function(m){return '<div class="m '+(m.d==='in'?'in':m.d==='sys'?'sys':'out')+'">'+esc(m.x)+(m.d!=='sys'?'<small>'+(m.d==='out'&&m.u?esc(m.u)+' · ':'')+new Date(m.ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</small>':'')+'</div>';}).join('');
      if(s&&s.csat) th+='<div class="m sys">'+L('¿Cómo te atendimos?','How did we do?')+'</div><div class="cs">'+[1,2,3,4,5].map(function(v){return '<button type="button" data-cs="'+v+'" aria-label="'+v+' de 5">'+v+'★</button>';}).join('')+'</div>';
      if(s&&s.nps) th+='<div class="m sys">'+L('Del 0 al 10, ¿nos recomendarías?','From 0 to 10, would you recommend us?')+'</div><div class="cs" style="flex-wrap:wrap">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(v){return '<button type="button" data-np="'+v+'" aria-label="'+v+' de 10">'+v+'</button>';}).join('')+'</div>';
      var draft=keep&&box.querySelector('#rv-ct')?box.querySelector('#rv-ct').value:'';
      box.innerHTML='<header><span aria-hidden="true">💬</span><b>'+L('Escribinos','Chat with us')+'</b><button type="button" data-x aria-label="'+L('Cerrar','Close')+'">×</button></header><div class="th" aria-live="polite">'+th+'</div>'+
       '<form novalidate>'+(s?'':'<input id="rv-cn" maxlength="60" autocomplete="name" placeholder="'+L('Tu nombre','Your name')+'" aria-label="'+L('Tu nombre','Your name')+'"><input id="rv-cw" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="'+L('WhatsApp (opcional)','WhatsApp (optional)')+'" aria-label="WhatsApp">')+
       '<textarea id="rv-ct" rows="2" maxlength="1500" placeholder="'+L('Escribí tu mensaje…','Type your message…')+'" aria-label="'+L('Mensaje','Message')+'"></textarea><div class="err" role="alert"></div><button class="snd" type="submit">'+L('Enviar','Send')+'</button>'+
       (s?'':'<div class="note">'+L('Usamos tus datos sólo para responderte. La conversación queda guardada en este celular.','We only use your details to reply. The chat is saved on this phone.')+'</div>')+'</form>';
      var ta=box.querySelector('#rv-ct');if(draft)ta.value=draft;var t=box.querySelector('.th');t.scrollTop=t.scrollHeight;seen=msgs.length;fab.classList.remove('new');}
    function poll(){return API.chatPoll().then(function(n){if(n>0){if(open)paint(true);else fab.classList.add('new');}}).catch(function(){});}
    function show(v){open=v;box.style.display=v?'flex':'none';fab.style.display=v?'none':(API.chatOn()?'flex':'none');clearInterval(timer);
      if(v){paint();poll();timer=setInterval(poll,8000);var f=box.querySelector(API.chatState()?'#rv-ct':'#rv-cn');if(f)f.focus();}else{timer=setInterval(poll,60000);}}
    box.addEventListener('click',function(e){if(e.target.closest('[data-x]')){show(false);fab.focus();return;}
      var c=e.target.closest('[data-cs]');if(c){API.chatCsat(+c.dataset.cs).then(function(r){if(r&&r.ok)paint(true);else toast((r&&r.msg)||L('No se pudo enviar.','Could not send.'));});}
      var n=e.target.closest('[data-np]');if(n&&API.chatNps){API.chatNps(+n.dataset.np).then(function(r){if(r&&r.ok)paint(true);else toast((r&&r.msg)||L('No se pudo enviar.','Could not send.'));});}});
    box.addEventListener('keydown',function(e){if(e.key==='Escape'){show(false);fab.focus();}});
    box.addEventListener('submit',function(e){e.preventDefault();var ta=box.querySelector('#rv-ct'),er=box.querySelector('.err'),b=box.querySelector('.snd');var n=box.querySelector('#rv-cn'),w=box.querySelector('#rv-cw');
      if(rvCardIn(ta.value)){er.textContent=L('Por tu seguridad no envíes números de tarjeta, códigos de seguridad ni claves por chat. Para pagar usá el link oficial o pagá en el local.','For your safety, do not send card numbers, security codes or PINs by chat.');return;}
      b.disabled=true;er.textContent='';API.chatSend(ta.value,n?n.value:'',w?w.value:'').then(function(r){b.disabled=false;if(!r||!r.ok){er.textContent=(r&&r.msg)||L('No se pudo enviar.','Could not send.');return;}ta.value='';paint();}).catch(function(){b.disabled=false;er.textContent=L('No se pudo enviar.','Could not send.');});});
    fab.addEventListener('click',function(){show(true);});
    function tick(){var on=API.chatOn();fab.querySelector('.t').textContent=L('Escribinos','Chat');if(!open)fab.style.display=on?'flex':'none';if(!on&&open)show(false);
      var cb=document.getElementById('cart-bar');var lift=cb&&getComputedStyle(cb).display!=='none';fab.style.bottom=lift?'150px':'76px';}
    tick();setInterval(tick,1500);if(API.chatState()){poll();timer=setInterval(poll,60000);}
    window.RAVE_CHAT_OPEN=function(){show(true);};
  })();
  /* ===== V26.69 · ENVÍO A DOMICILIO CON SEGUIMIENTO (canal digital del reparto) =====
     Si el comercio activó el reparto para el menú: el cliente elige «Envío a domicilio», su zona, deja sus datos y la forma de pago.
     El pedido va CIFRADO al sistema del local (no por WhatsApp), recibe su código de entrega y lo sigue en la app (pestaña Pedidos).
     Los precios los pone el sistema del local al recibirlo. */
  (function(){
    var panel=$('#cart-panel'), totalRow=panel&&panel.querySelector('.cp-total-row'); if(!panel||!totalRow) return;
    var box=document.createElement('div'); box.id='rep-box'; box.hidden=true; panel.insertBefore(box,totalRow);
    var R={on:false,f:{},z:'',pago:'efectivo',ll:null,busy:false};
    function rc(){ try{ var s=API.site(); return s&&s.rep&&s.rep.on?s.rep:null; }catch(e){ return null; } }
    function sub(){ var t=$('#cp-total-val'); if(!t) return 0; return parseInt(String(t.textContent).replace(/[^\d,]/g,'').split(',')[0]||'0',10)||0; }
    function e2(t){ return String(t==null?'':t).replace(/[&<>"']/g,function(ch){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];}); }
    function fi(id,lb,mx,tp){ return '<label for="'+id+'">'+lb+'</label><input id="'+id+'" maxlength="'+mx+'" '+(tp?'inputmode="'+tp+'"':'')+' autocomplete="off" value="'+e2(R.f[id]||'')+'">'; }
    function keep(){ box.querySelectorAll('input[id^=rp-]').forEach(function(i){ if(i.type!=='radio'&&i.type!=='checkbox') R.f[i.id]=i.value; }); var z=$('#rp-z'); if(z) R.z=z.value; }
    function zona(c){ for(var i=0;i<c.zonas.length;i++) if(c.zonas[i].id===R.z) return c.zonas[i]; return null; }
    function render(){ var c=rc(); var sb=$('#ship-box'); if(!c){ box.hidden=true; box.innerHTML=''; if(sb) sb.style.display=''; return; }
      if(!R.z&&c.zonas.length===1) R.z=c.zonas[0].id;
      var h='<h4 class="sh-h">🛵 '+L('Envío a domicilio','Home delivery')+'</h4><label class="sh-opt"><input type="checkbox" id="rp-on" '+(R.on?'checked':'')+'> '+L('Quiero que me lo lleven (con seguimiento en vivo)','Deliver it to me (live tracking)')+'</label>';
      if(R.on){ var z=zona(c), s=sub();
        h+='<label for="rp-z">'+L('Zona','Area')+'</label><select id="rp-z"><option value="">'+L('Elegí tu zona','Choose your area')+'</option>'+c.zonas.map(function(x){return '<option value="'+e2(x.id)+'" '+(R.z===x.id?'selected':'')+'>'+e2(x.nombre)+' · '+(x.tarifa?money(x.tarifa):L('sin costo','free'))+(x.eta?' · '+e2(x.eta):'')+'</option>';}).join('')+'</select>'
          +fi('rp-nm',L('Nombre de quien recibe','Recipient name'),60)+fi('rp-tl',L('Teléfono / WhatsApp','Phone / WhatsApp'),24,'tel')+fi('rp-dr',L('Calle y número','Street and number'),90)+fi('rp-lc',L('Barrio','Neighbourhood'),60)+fi('rp-rf',L('Referencias (piso, timbre, entre calles)','Notes (floor, bell, cross streets)'),120)
          +'<button type="button" class="sh-loc" id="rp-gps">📍 '+(R.ll?L('Ubicación compartida ✓','Location shared ✓'):L('Compartir mi ubicación (ayuda al repartidor)','Share my location (helps the courier)'))+'</button>'
          +'<div class="sh-opts" role="radiogroup" aria-label="'+L('Forma de pago','Payment')+'"><label class="sh-opt"><input type="radio" name="rp-pg" value="efectivo" '+(R.pago==='efectivo'?'checked':'')+'> 💵 '+L('Efectivo al recibir','Cash on delivery')+'</label><label class="sh-opt"><input type="radio" name="rp-pg" value="digital" '+(R.pago==='digital'?'checked':'')+'> 📱 '+L('QR o transferencia al recibir','QR or transfer on delivery')+'</label></div>'
          +(R.pago==='efectivo'?fi('rp-ab',L('¿Con cuánto pagás? (para llevarte el vuelto)','How much will you pay with? (for change)'),10,'numeric'):(c.alias?'<p class="sh-n">'+L('Alias: ','Alias: ')+'<b>'+e2(c.alias)+'</b></p>':''))
          +'<div class="sh-sum" id="rp-sum" role="status" aria-live="polite">'+(z?'<b>'+L('Envío','Delivery')+':</b> '+(z.tarifa?money(z.tarifa):L('sin costo','free'))+(z.eta?' · '+e2(z.eta):'')+'<br><b>'+L('Total estimado','Estimated total')+':</b> '+money(s+(z.tarifa||0))+(z.minimo&&s<z.minimo?'<br><span class="sh-err">'+L('Compra mínima para esta zona: ','Minimum purchase for this area: ')+money(z.minimo)+'</span>':''):'')+'</div>'
          +'<div class="sh-err" id="rp-err" role="alert" hidden></div><p class="sh-n">'+L('Tu pedido y tus datos viajan cifrados al local. Te damos un código para el repartidor y lo seguís en «Mi tarjeta» → Pedidos.','Your order and details are sent encrypted to the shop. You get a code for the courier and can track it in “My card” → Orders.')+'</p>'; }
      box.innerHTML=h; box.hidden=false; if(sb) sb.style.display=R.on?'none':''; bind(); var bt=$('#btn-send'); if(bt){ if(!bt.dataset.t0) bt.dataset.t0=bt.textContent; bt.textContent=R.on?L('Enviar pedido con envío','Send delivery order'):bt.dataset.t0; } }
    function bind(){ var o=$('#rp-on'); if(o) o.addEventListener('change',function(){ keep(); R.on=o.checked; render(); });
      var z=$('#rp-z'); if(z) z.addEventListener('change',function(){ keep(); render(); });
      box.querySelectorAll('input[name=rp-pg]').forEach(function(r){ r.addEventListener('change',function(){ keep(); R.pago=r.value; render(); }); });
      box.querySelectorAll('input[id^=rp-]').forEach(function(i){ if(i.type!=='radio'&&i.type!=='checkbox') i.addEventListener('input',function(){ R.f[i.id]=i.value; }); });
      var g=$('#rp-gps'); if(g) g.addEventListener('click',function(){ if(!navigator.geolocation){ toast(L('Tu celular no comparte la ubicación.','Location is not available.')); return; } g.textContent=L('Buscando tu ubicación…','Finding your location…');
        navigator.geolocation.getCurrentPosition(function(p){ keep(); R.ll={lat:Math.round(p.coords.latitude*1e6)/1e6,lng:Math.round(p.coords.longitude*1e6)/1e6}; render(); },function(){ keep(); toast(L('No se pudo tomar la ubicación: escribí bien la dirección.','Could not get your location.')); render(); },{enableHighAccuracy:true,timeout:10000}); }); }
    function err(m){ var e=$('#rp-err'); if(e){ e.textContent=m; e.hidden=false; e.scrollIntoView&&e.scrollIntoView({block:'nearest'}); } return true; }
    window.RAVE_SEND_HOOK=function(msg,total,items){ var c=rc(); if(!c||!R.on) return false; if(R.busy) return true; keep();
      var z=zona(c); if(!z) return err(L('Elegí tu zona.','Choose your area.'));
      if(z.minimo&&total<z.minimo) return err(L('La compra mínima para tu zona es ','Minimum purchase for your area is ')+money(z.minimo)+'.');
      var f=R.f; if(String(f['rp-nm']||'').trim().length<2) return err(L('Escribí el nombre de quien recibe.','Enter the recipient name.'));
      if(!/^[\d\s+()-]{6,24}$/.test(String(f['rp-tl']||'').trim())) return err(L('Escribí un teléfono válido.','Enter a valid phone.'));
      if(String(f['rp-dr']||'').trim().length<4&&!R.ll) return err(L('Escribí la calle y el número (o compartí tu ubicación).','Enter street and number (or share your location).'));
      var it=items.filter(function(x){return x.price!==null&&x.qty>0;}).map(function(x){return {id:x.id,q:x.qty};}); if(!it.length) return err(L('Tu pedido está vacío.','Your order is empty.'));
      var ab=String(f['rp-ab']||'').replace(/[^\d]/g,''); var ped={nombre:String(f['rp-nm']).trim(),tel:String(f['rp-tl']).trim(),dir:String(f['rp-dr']||'').trim(),loc:String(f['rp-lc']||'').trim(),ref:String(f['rp-rf']||'').trim(),lat:R.ll?R.ll.lat:null,lng:R.ll?R.ll.lng:null,zona:z.id,items:it,pago:R.pago,abona:ab?+ab:0,cupon:''};
      if(R.pago==='efectivo'&&ped.abona&&ped.abona<total+(z.tarifa||0)) return err(L('El importe con el que pagás es menor al total.','The amount is lower than the total.'));
      R.busy=true; var bt=$('#btn-send'); if(bt) bt.disabled=true; var e=$('#rp-err'); if(e) e.hidden=true;
      Promise.resolve(API.repOrder?API.repOrder(ped):{ok:false}).then(function(r){ R.busy=false; if(bt) bt.disabled=false;
        if(!r||!r.ok){ err((r&&r.msg)||L('No pudimos enviar el pedido. Probá de nuevo o pedí por WhatsApp.','We could not send the order.')); return; }
        window.RAVE_PED_ADD({tok:r.tok,pin:r.pin,n:r.n||'',ts:Date.now(),total:total+(z.tarifa||0),st:'recibido'});
        var cl=$('#btn-clear'); if(cl) cl.click(); R.on=false; R.ll=null; render();
        var cp=$('#cart-overlay'); if(cp) cp.style.display='none';
        try{ window.RAVE_OPEN_APP('ped'); }catch(x){}
        toast(L('¡Pedido enviado! Tu código de entrega es ','Order sent! Your delivery code is ')+r.pin); }).catch(function(){ R.busy=false; if(bt) bt.disabled=false; err(L('No pudimos enviar el pedido (¿hay internet?).','Could not send the order.')); });
      return true; };
    var tv=$('#cp-total-val'); if(tv&&window.MutationObserver) new MutationObserver(function(){ if(R.on){ keep(); var s=$('#rp-sum'); if(s) render(); } }).observe(tv,{childList:true,characterData:true,subtree:true});
    var cb=$('#cart-bar'); if(cb) cb.addEventListener('click',function(){ setTimeout(render,0); });
    window.RAVE_REP_REFRESH=render; render();
  })();
})();
