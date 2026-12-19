/* ===== V27.74 · Periféricos y pantallas con secciones =====
   1) «¿Qué querés configurar?»: al tocar una sección, la pantalla baja hasta esa sección (antes volvía arriba y parecía trabado,
      porque la sección elegida quedaba debajo del interruptor de la balanza y del aviso de hardware).
   2) Periféricos: el interruptor «Balanza y productos por peso» va dentro de «Balanza y etiquetas» y el aviso de hardware
      dentro de «Conectar».
   3) Interruptores: la regla general «input { min-height: 44px }» los estiraba y se veían como un círculo; ahora conservan su forma.
   4) La sección elegida se lee bien en tema oscuro (el texto chico ya no queda naranja sobre naranja). */
(function(){
const css=`input[type=checkbox].bb-sw,input[type=checkbox][role=switch]{min-height:0!important}
.bb-sw{height:26px!important;width:46px!important;min-height:0!important;max-height:26px}
.ux-chip.on .ux-mc-s,.ux-chip.on small{color:inherit!important;opacity:.85}
#view .card .pf-in{margin:.2rem 0 1rem}
#view .card .pf-in.card{box-shadow:none;border-style:dashed}`;
const st=document.createElement('style');st.id='pf-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
const head=c=>c&&c.querySelector('h2,h3');
const findCard=(v,re)=>[...v.querySelectorAll('.card')].find(c=>{const h=head(c);return h&&c.id!=='bb-balcard'&&re.test(h.textContent)&&!c.closest('#ux-secnav');});
const after=(c,el)=>{const h=head(c);let ref=h;while(ref&&ref.parentElement!==c)ref=ref.parentElement;if(!ref)return c.appendChild(el);ref.insertAdjacentElement('afterend',el);};
function perif(v){
 const bal=v.querySelector('#bb-balcard'),cb=findCard(v,/^\s*Balanza y etiquetas/i);
 if(bal&&cb&&!cb.contains(bal)){bal.classList.add('pf-in');after(cb,bal);}
 const w=[...v.querySelectorAll(':scope > .warnbox, :scope > div')].find(x=>/Hardware sin probar/i.test(x.textContent)&&!x.querySelector('.card'));
 const cc=findCard(v,/^\s*Conectar\s*$/i);
 if(w&&cc&&!cc.contains(w)){w.classList.add('pf-in');after(cc,w);}}
let q=0;const run=()=>{q=0;try{const v=document.getElementById('view');if(v&&typeof curScreen!=='undefined'&&curScreen==='dispositivos')perif(v);}catch(e){}};
const mo=new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run);});
/* al elegir una sección, mostrarla (no volver arriba) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ux-secnav [data-sec]');if(!b)return;const s=b.dataset.sec;if(s==='all'||/^g:/.test(s))return;
 setTimeout(()=>{const v=document.getElementById('view');if(!v||typeof uxSecCards!=='function')return;const c=uxSecCards(v)[+s];if(!c||c.classList.contains('ux-hid'))return;
  const top=document.getElementById('top');const off=(top&&/fixed|sticky/.test(getComputedStyle(top).position)?top.offsetHeight:0)+12;
  window.scrollTo({top:Math.max(0,c.getBoundingClientRect().top+window.scrollY-off),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},90);});
const start=()=>{const v=document.getElementById('view');v&&mo.observe(v,{childList:true,subtree:true});run();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
