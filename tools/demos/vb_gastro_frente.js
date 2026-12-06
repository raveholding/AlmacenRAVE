/* ===== V27.67 · Gastronomía: frente de la carta online según el tipo de negocio (computadora) =====
   En la computadora, arriba de la carta aparece una portada hecha para cada tipo (restaurante, parrilla, pizzería, bar, café,
   cadena, dark kitchen y food truck): título, horario, botones «Ver la carta» y WhatsApp, y los platos destacados (al tocarlos se
   abre el plato en la carta). En el celular queda la carta de siempre. No cambia pedidos, mesa, delivery ni Club. */
(function(){
if(typeof buildPubDoc!=='function')return;
const T={restaurante:['#C2410C','#3B1405','🍽️','Restaurante','Cocina casera, <em>como en casa</em>','Platos del día, pastas y minutas. Pedí desde la mesa con el QR, retirá o te lo llevamos.'],
 parrilla:['#B91C1C','#3A0909','🔥','Parrilla','Carnes a la leña, <em>en su punto</em>','Bife, vacío, entraña y achuras al punto que elijas. Mesa, retiro y delivery.'],
 pizzeria:['#E4572E','#3D120A','🍕','Pizzería','Masa madre, <em>horno de barro</em>','Pizzas grandes, individuales y media y media, calzones y empanadas. Retirá o te la llevamos.'],
 bar:['#7C3AED','#1E0B45','🍸','Bar','Tragos de autor <em>y buena música</em>','Tragos, cervezas, burgers y para picar. Pedí desde la mesa y seguí tu pedido en vivo.'],
 cafe:['#B45309','#2E1604','☕','Café de especialidad','Café de especialidad <em>y pastelería del día</em>','Brunch, panadería y café tostado en Salta. Pedí desde la mesa o para llevar.'],
 cadena:['#F59E0B','#3A2302','🍔','Cadena de comidas','Tu combo favorito, <em>rápido y rico</em>','Burgers, papas y combos con el mismo sabor en todas las sucursales.'],
 dark:['#10B981','#062B20','🛵','Dark kitchen','Tres marcas, <em>una sola cocina</em>','Burger Lab, Wok Express y Green Bowl: pedí de las tres en un solo pedido, sólo delivery y retiro.'],
 truck:['#F97316','#3A1606','🚚','Food truck','Comida callejera <em>de autor</em>','Seguinos en cada feria: pedí online y retiralo sin hacer fila.']};
const tipo=n=>{n=String(n||'').toLowerCase();return /parrilla/.test(n)?'parrilla':/pizz/.test(n)?'pizzeria':/\bbar\b/.test(n)?'bar':/caf/.test(n)?'cafe':/cadena/.test(n)?'cadena':/dark/.test(n)?'dark':/truck/.test(n)?'truck':'restaurante';};
window.vbGastroFrente=function(){const tn=(typeof S==='object'&&S&&S.tenant)||{};return{t:T,wa:String(tn.wa||tn.phone||'').replace(/\D/g,''),addr:tn.address||''};};
const FRONT=function(){
 var P=window.parent,G;try{G=P.vbGastroFrente();}catch(e){return;}var d=document;
 function q(s,r){return(r||d).querySelector(s);}function qa(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s));}
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function build(){var root=q('#root');if(!root||q('#gfx'))return;var h1=q('h1.sr');if(!h1)return;var nm=h1.textContent.replace(/\s*·\s*Carta\s*$/i,'').trim();
  var n=nm.toLowerCase(),k=/parrilla/.test(n)?'parrilla':/pizz/.test(n)?'pizzeria':/\bbar\b/.test(n)?'bar':/caf/.test(n)?'cafe':/cadena/.test(n)?'cadena':/dark/.test(n)?'dark':/truck/.test(n)?'truck':'restaurante';
  var t=G.t[k];var hp=q('.hero p');var hor=hp?hp.textContent.trim():'';var logo=q('.hero img');
  var items=qa('.body .item').slice(0,4);
  var wa=G.wa?'https://wa.me/'+G.wa+'?text='+encodeURIComponent('Hola '+nm+', quiero hacer un pedido'):'';
  var h='<section id="gfx" style="--g1:'+t[0]+';--g2:'+t[1]+'"><nav class="gfx-bar"><div class="gfx-in"><b>'+(logo?'<img src="'+logo.getAttribute('src')+'" alt="">':'')+esc(nm)+'</b><span><a href="#" data-g="carta">Carta</a><a href="#" data-g="dest">Destacados</a>'+(wa?'<a href="'+wa+'" target="_blank" rel="noopener">WhatsApp</a>':'')+'</span><button type="button" data-g="carta">Pedir ahora</button></div></nav>'
   +'<header class="gfx-hero"><div class="gfx-in gfx-hg"><div><p class="gfx-k">'+t[2]+' '+esc(t[3])+(hor?' · '+esc(hor):'')+'</p><h1>'+t[4]+'</h1><p class="gfx-s">'+esc(t[5])+'</p><div class="gfx-cta"><a href="#" data-g="carta" class="g1">Ver la carta →</a>'+(wa?'<a href="'+wa+'" target="_blank" rel="noopener" class="g2">Pedir por WhatsApp</a>':'')+'</div>'
   +'<ul class="gfx-chips"><li>📱 Pedí desde la mesa con QR</li><li>🛍️ Retiro sin fila</li><li>🛵 Delivery propio</li><li>⭐ Club de clientes</li></ul></div>'
   +'<div class="gfx-plate" aria-hidden="true">'+(items[0]?'<div class="gfx-pi">'+(q('.pi',items[0])||{innerHTML:''}).innerHTML+'</div>':'')+'</div></div></header>'
   +(items.length?'<div class="gfx-in" id="gfx-dest"><h2>Los más pedidos</h2><div class="gfx-grid">'+items.map(function(it,i){var b=q('b',it),pr=q('.pr',it),ds=q('p',it);return '<button type="button" data-it="'+i+'"><span class="gfx-art">'+(q('.pi',it)||{innerHTML:''}).innerHTML+'</span><b>'+esc(b?b.childNodes[0].textContent:'')+'</b><small>'+esc(ds?ds.textContent:'')+'</small><span class="gfx-pr">'+esc(pr?pr.textContent.split('·')[0]:'')+'</span></button>';}).join('')+'</div><h2 id="gfx-carta">La carta</h2></div>':'')+'</section>';
  root.insertAdjacentHTML('beforebegin',h);
  q('#gfx').addEventListener('click',function(e){var a=e.target.closest('[data-g],[data-it]');if(!a)return;e.preventDefault();
   if(a.dataset.g==='dest')return(q('#gfx-dest')||root).scrollIntoView({behavior:'smooth'});
   if(a.dataset.g==='carta')return root.scrollIntoView({behavior:'smooth'});
   var it=qa('.body .item')[+a.dataset.it];root.scrollIntoView({behavior:'smooth'});if(it)setTimeout(function(){it.click();},350);});}
 var c=0,iv=setInterval(function(){build();if(q('#gfx')||++c>40)clearInterval(iv);},150);
};
const CSS=`#gfx{display:none;font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;text-align:left}
@media (min-width:900px){#gfx{display:block}}
.gfx-in{max-width:1160px;margin:0 auto;padding:0 24px}
.gfx-bar{position:sticky;top:0;z-index:40;background:rgba(11,10,10,.9);backdrop-filter:blur(10px);border-bottom:1px solid rgba(255,255,255,.08)}
.gfx-bar .gfx-in{display:flex;align-items:center;gap:20px;min-height:64px}.gfx-bar b{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:800}.gfx-bar img{height:36px;width:36px;border-radius:50%;object-fit:cover}
.gfx-bar span{margin-left:auto;display:flex;gap:22px}.gfx-bar a{color:#d4d4d8;text-decoration:none;font-weight:600;font-size:14.5px}.gfx-bar a:hover{color:#fff}
.gfx-bar button,.gfx-cta .g1{font:inherit;font-weight:700;border:0;border-radius:12px;padding:11px 18px;background:var(--g1);color:#fff;cursor:pointer;text-decoration:none}
.gfx-hero{background:radial-gradient(110% 130% at 85% 20%,var(--g1) 0%,var(--g2) 55%,#0b0a0a 100%);padding:64px 0 72px}
.gfx-hg{display:grid;grid-template-columns:1.15fr .85fr;gap:40px;align-items:center}
.gfx-k{margin:0 0 14px;font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.85}
.gfx-hero h1{margin:0;font-size:clamp(40px,5vw,62px);line-height:1.02;font-weight:800;letter-spacing:-.035em}.gfx-hero h1 em{font-style:normal;opacity:.75}
.gfx-s{font-size:17px;line-height:1.55;max-width:46ch;opacity:.92;margin:18px 0 26px}
.gfx-cta{display:flex;gap:12px;flex-wrap:wrap}.gfx-cta a{display:inline-flex;align-items:center;min-height:50px;padding:0 22px;border-radius:14px;font-weight:700;text-decoration:none}
.gfx-cta .g1{background:#fff;color:#111}.gfx-cta .g2{border:1.5px solid rgba(255,255,255,.55);color:#fff}
.gfx-chips{list-style:none;padding:0;margin:26px 0 0;display:flex;flex-wrap:wrap;gap:8px}.gfx-chips li{font-size:13.5px;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16)}
.gfx-plate{display:grid;place-items:center}.gfx-pi{width:min(380px,100%);aspect-ratio:1;border-radius:32px;background:#141010;transform:rotate(-3deg);box-shadow:0 40px 80px rgba(0,0,0,.45);display:grid;place-items:center;overflow:hidden}
.gfx-pi svg{width:100%;height:100%;display:block}
#gfx-dest h2,#gfx-carta{font-size:30px;font-weight:800;letter-spacing:-.02em;margin:44px 0 16px;color:#fff}
.gfx-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.gfx-grid button{font:inherit;text-align:left;display:grid;gap:6px;padding:12px 12px 16px;border-radius:20px;border:1px solid rgba(255,255,255,.1);background:#151313;color:#fff;cursor:pointer;transition:transform .15s,border-color .15s}
.gfx-grid button:hover{transform:translateY(-3px);border-color:var(--g1)}
.gfx-art{aspect-ratio:4/3;border-radius:14px;background:#141010;display:grid;place-items:center;overflow:hidden}.gfx-art svg{width:100%;height:100%}
.gfx-grid b{font-size:16px}.gfx-grid small{color:#a8a29e;font-size:13px;line-height:1.4;min-height:36px}.gfx-pr{font-weight:800;font-size:17px;color:#fff}`;
const o=buildPubDoc;buildPubDoc=function(){const h=o.apply(this,arguments);const inj='<style id="gfx-css">'+CSS+'</style><script>('+FRONT.toString()+')();<\/script>';return h.includes('</body>')?h.replace(/<\/body>(?![\s\S]*<\/body>)/,inj+'</body>'):h+inj;};
})();
