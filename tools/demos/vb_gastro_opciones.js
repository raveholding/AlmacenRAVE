/* ===== V27.64 · Gastronomía: preguntas al pedir (punto de la carne y más) =====
   Al cargar un plato que lo necesita, el sistema pregunta y lo anota en la comanda que ve la cocina:
   · Carnes a la parrilla (bife, vacío, entraña, lomo…): Vuelta y vuelta · Jugoso · A punto · Bien cocido
   · Hamburguesas: Jugosa · A punto · Bien cocida
   · Pizzas: Normal · Bien cocida
   · Café con leche, cortado, latte, capuchino…: Leche entera · Descremada · Vegetal
   · Tragos y fernet: Con hielo · Poco hielo · Sin hielo
   Funciona en «Cargar pedido» (mozo, mostrador y delivery) y en la carta del cliente (QR y pedidos online).
   Se prende o apaga en Configuración → Funciones. No cambia precios ni stock: es una aclaración para la cocina. */
(function(){
const N=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const Q=[
 {k:'carne',t:'Punto de la carne',re:/\b(bife|vacio|asado|entrana|lomo|ojo de bife|matambre|colita|cuadril|churrasco|picana|tomahawk|t-bone|costilla|bondiola)\b/,op:['Vuelta y vuelta','Jugoso','A punto','Bien cocido']},
 {k:'burger',t:'Punto de la hamburguesa',re:/\b(hamburgues\w*|burger\w*)\b/,op:['Jugosa','A punto','Bien cocida']},
 {k:'pizza',t:'Cocción de la pizza',re:/\b(pizza|fugazzeta|muzzarella|napolitana|calabresa|margarita|fugazza)\b/,op:['Normal','Bien cocida']},
 {k:'leche',t:'Leche',re:/\b(cafe con leche|cortado|latte|capuchin\w*|cappuccino|lagrima|flat white|submarino|mocca|moka)\b/,op:['Entera','Descremada','Vegetal']},
 {k:'hielo',t:'Hielo',re:/\b(fernet|gin|trago|vermut|aperol|cuba libre|destornillador|mojito|campari|negroni|caipi\w*|whisky)\b/,op:['Con hielo','Poco hielo','Sin hielo']}];
const on=()=>{try{return !(S&&S.cfg&&S.cfg.fx&&S.cfg.fx.gpreg===false);}catch(e){return true;}};
const preg=name=>{if(!on())return null;const n=N(name);return Q.find(q=>q.re.test(n))||null;};
window.vbGastroPreg=preg;
/* Configuración → Funciones */
(window.VBF_FX=window.VBF_FX||[]).push(['gpreg','Preguntas al pedir (punto de la carne y más)','Al cargar un bife pregunta el punto (jugoso, a punto, bien cocido); también la cocción de la pizza, la leche del café y el hielo de los tragos. Queda anotado en la comanda de la cocina.',
 ()=>on(),v=>{S.cfg.fx=S.cfg.fx||{};S.cfg.fx.gpreg=!!v;}]);
/* ventana de elección */
function elegir(q,nombre,cb){const o=document.createElement('div');o.className='vbgo-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',q.t);
 o.innerHTML=`<div class="vbgo-box"><p class="vbgo-k">${esc(nombre)}</p><h3>${esc(q.t)}</h3><div class="vbgo-op">${q.op.map((x,i)=>`<button type="button" data-i="${i}">${esc(x)}</button>`).join('')}</div><button type="button" class="vbgo-no" data-no>Sin aclarar</button></div>`;
 const fin=v=>{o.remove();cb(v);};
 o.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)return fin(q.op[+b.dataset.i]);if(e.target.closest('[data-no]')||e.target===o)fin('');});
 o.addEventListener('keydown',e=>{if(e.key==='Escape')fin('');const n=+e.key;if(n>=1&&n<=q.op.length)fin(q.op[n-1]);});
 document.body.appendChild(o);setTimeout(()=>{const b=o.querySelector('[data-i="1"]')||o.querySelector('[data-i]');if(b)b.focus();},30);}
/* «Cargar pedido» del equipo (DPC): después de agregar el plato se pregunta y la línea queda con la aclaración */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cadd]');if(!b||typeof DPC==='undefined'||!DPC)return;
 const pid0=b.dataset.cadd;const p=(S.products||[]).find(x=>x.id===pid0);const q=p&&preg(p.name);if(!q)return;
 setTimeout(()=>{const L=DPC&&DPC.lines;if(!L)return;const i=L.map(l=>String(l.pid).replace(/_i$/,'')===pid0&&!l.note).lastIndexOf(true);if(i<0)return;
  elegir(q,p.name,v=>{if(!v||!DPC)return;const l=DPC.lines[i];if(!l)return;
   if(l.qty>1){l.qty--;DPC.lines.push(Object.assign({},l,{id:uid(),qty:1,note:v}));}else l.note=v;
   const t=document.querySelector(`[data-cc="${DPC.cat}"]`);if(t)t.click();});},0);});
/* carta del cliente: botones arriba de «Aclaración para la cocina» */
const CHIPCSS='.vbgo-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 8px;font-size:13px}.vbgo-chips span{font-weight:700}.vbgo-chips button{font:inherit;padding:7px 11px;border-radius:999px;border:1px solid #d8ccb5;background:#fff;color:#111;cursor:pointer}.vbgo-chips button.on{background:#FF841A;border-color:#FF841A;color:#111;font-weight:700}';
function enCarta(doc){const nt=doc.getElementById('nt');if(!nt||nt.dataset.vbgo)return;const sh=nt.closest('[role=dialog]');const nombre=sh&&sh.getAttribute('aria-label');const q=preg(nombre);
 nt.dataset.vbgo='1';if(!q)return;if(!doc.getElementById('vbgo-css')){const c=doc.createElement('style');c.id='vbgo-css';c.textContent=CHIPCSS;(doc.head||doc.documentElement).appendChild(c);}
 const d=doc.createElement('div');d.className='vbgo-chips';d.innerHTML=`<span>${esc(q.t)}:</span>`+q.op.map(x=>`<button type="button" data-v="${esc(x)}">${esc(x)}</button>`).join('');
 d.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;e.stopPropagation();const v=b.dataset.v;const resto=nt.value.split(' · ').filter(x=>!q.op.includes(x)).join(' · ');nt.value=resto?v+' · '+resto:v;
  nt.dispatchEvent(new (doc.defaultView||window).Event('input',{bubbles:true}));nt.dispatchEvent(new (doc.defaultView||window).Event('change',{bubbles:true}));
  d.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('on',x===b));});
 const lab=doc.querySelector('label[for=nt]');(lab||nt).insertAdjacentElement('beforebegin',d);}
/* la carta del cliente puede estar en esta página o en un marco de la misma página */
setInterval(()=>{try{enCarta(document);}catch(e){}document.querySelectorAll('iframe').forEach(f=>{try{const d=f.contentDocument;if(d)enCarta(d);}catch(e){}});},500);
const st=document.createElement('style');st.textContent=`.vbgo-ov{position:fixed;inset:0;z-index:300;background:rgba(5,5,7,.7);display:grid;place-items:center;padding:1rem}
.vbgo-box{width:min(420px,100%);background:#141417;color:#fff;border:1px solid #27272A;border-radius:22px;padding:1.3rem;font-family:"Plus Jakarta Sans",Inter,system-ui,sans-serif}
.vbgo-k{margin:0;color:#FF841A;font-weight:700;font-size:.85rem}.vbgo-box h3{margin:.2rem 0 .9rem;font-size:1.3rem}
.vbgo-op{display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem}.vbgo-op button{font:inherit;font-weight:700;font-size:1.02rem;padding:1rem .6rem;border-radius:14px;border:1px solid #27272A;background:#1B1B1F;color:#fff;cursor:pointer}
.vbgo-op button:hover,.vbgo-op button:focus-visible{border-color:#FF841A;background:#1F1A14;outline:none}
.vbgo-no{margin-top:.7rem;width:100%;font:inherit;padding:.6rem;border-radius:12px;border:1px dashed #3f3f46;background:transparent;color:#A1A1AA;cursor:pointer}`;
document.head.appendChild(st);
})();
