/* ===== V27.59 · Fotos en el ticket de Vender + Apariencia nueva (tema con interruptores y tamaño de letra) =====
   Capa: no cambia cómo se cobra, se descuenta stock ni se guarda nada del negocio.
   · Ticket/carrito de Vender: cada línea muestra la foto del producto (o su inicial si no tiene foto).
   · Configuración → Apariencia: Claro / Oscuro / Sistema como interruptores y «Tamaño de letra» Pequeña / Mediana / Grande.
     Las dos cosas se guardan en este equipo (cada computadora o celular tiene la suya). */
(function(){
const CSS=`
#pcart .cline>.row:first-child{align-items:center;gap:.55rem}
#pcart .cl-img{flex:none;width:46px;height:46px;border-radius:10px;object-fit:cover;background:var(--bg2,rgba(127,127,127,.12));border:1px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:1.05rem;color:var(--mut,#888)}
@media(max-width:560px){#pcart .cl-img{width:40px;height:40px}}
.vb-apar .vb-ap-row{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding:.7rem 0}
.vb-apar .vb-ap-row+.vb-ap-row{border-top:1px solid var(--line)}
.vb-apar .vb-ap-k{font-weight:600;font-size:1rem;color:inherit;margin:0;text-transform:none;letter-spacing:0}
.vb-sw-g{display:flex;gap:1.1rem;flex-wrap:wrap}
.vb-sw{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.35rem;font-size:.92rem;min-width:3.6rem}
.vb-sw i{position:relative;display:block;width:3.4rem;height:1.85rem;border-radius:999px;background:rgba(127,127,127,.28);transition:background .2s}
.vb-sw i::after{content:'';position:absolute;top:.2rem;left:.2rem;width:1.45rem;height:1.45rem;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.vb-sw[aria-pressed="true"] i{background:var(--red,#c0392b)}
.vb-sw[aria-pressed="true"] i::after{transform:translateX(1.55rem)}
.vb-sw-dark i{background:#2b2b2b}
.vb-sw:focus-visible i{outline:3px solid var(--red,#c0392b);outline-offset:2px}
.vb-fz{flex:1;min-width:210px;max-width:320px}
.vb-fz input[type=range]{width:100%;accent-color:var(--red,#c0392b);margin:0}
.vb-fz-l{display:flex;justify-content:space-between;font-size:.85rem;margin-top:.2rem}
.vb-fz-l span[aria-current]{font-weight:700}
@media(prefers-reduced-motion:reduce){.vb-sw i,.vb-sw i::after{transition:none}}`;
if(!document.getElementById('vb-fa-css')){const st=document.createElement('style');st.id='vb-fa-css';st.textContent=CSS;document.head.appendChild(st);}

/* ---- fotos en el ticket ---- */
function cartImgs(){if(typeof pos==='undefined'||!pos.lines)return;const L=document.querySelectorAll('#pcart .cline');
 L.forEach((el,k)=>{const ix=+((el.querySelector('[data-line]')||{}).dataset||{}).line;const l=pos.lines[isNaN(ix)?k:ix];const row=el.querySelector('.row');if(!l||!row||row.querySelector('.cl-img'))return;
  const p=typeof prod==='function'?prod(l.pid):null;let n;
  if(p&&p.img){n=document.createElement('img');n.src=p.img;n.alt='';n.loading='lazy';n.decoding='async';}
  else{n=document.createElement('span');n.setAttribute('aria-hidden','true');const nm=String(l.name||'');
   /* sin foto: el mismo ícono y color suave que usa la grilla de Vender (si el sistema lo trae), si no la inicial */
   const hit=typeof PV_IC!=='undefined'?PV_IC.find(x=>x[0].test(nm)):null;n.textContent=hit?hit[1]:(nm.trim().charAt(0).toUpperCase()||'?');
   if(typeof PV_COL!=='undefined'){let h=0;for(const ch of nm)h=(h*31+ch.charCodeAt(0))>>>0;n.style.background=PV_COL[h%PV_COL.length];n.style.color='#5a4a3a';}}
  n.className='cl-img';row.insertBefore(n,row.firstChild);});}
if(typeof posCart==='function'){const _pc=posCart;posCart=function(){const r=_pc.apply(this,arguments);try{cartImgs();}catch(e){}return r;};}

/* ---- tamaño de letra (se guarda en este equipo) ---- */
const FZ=[.9,1,1.12],FZL=['Pequeña','Mediana','Grande'];let B0=null;
function fzGet(){try{const v=localStorage.getItem('vb.fz');return v==='0'?0:v==='2'?2:1;}catch(e){return 1;}}
function fzApply(){const de=document.documentElement,bd=document.body;if(!bd)return;
 if(!B0){de.style.fontSize='';bd.style.fontSize='';B0=[parseFloat(getComputedStyle(de).fontSize)||16,parseFloat(getComputedStyle(bd).fontSize)||15];}
 const k=FZ[fzGet()];de.style.fontSize=k===1?'':(B0[0]*k)+'px';bd.style.fontSize=k===1?'':(B0[1]*k)+'px';}
window.vbFzApply=fzApply;
if(document.body)fzApply();else document.addEventListener('DOMContentLoaded',fzApply);
document.addEventListener('input',e=>{const t=e.target;if(!t||t.id!=='vb-fz')return;const v=+t.value;try{localStorage.setItem('vb.fz',String(v));}catch(x){}fzApply();
 document.querySelectorAll('.vb-fz-l span').forEach((s,i)=>{if(i===v)s.setAttribute('aria-current','true');else s.removeAttribute('aria-current');});t.setAttribute('aria-valuetext',FZL[v]);});

/* ---- Apariencia con interruptores ---- */
if(typeof themeCardHtml==='function'&&typeof themePref==='function'){
 const LBL=typeof TH_LBL!=='undefined'?TH_LBL:{light:'Claro',dark:'Oscuro',auto:'Sistema'};
 themeCardHtml=function(){const p=themePref(),f=fzGet();
  return `<div class="card vb-apar" id="theme-card" style="margin-top:1rem"><h3>Apariencia (tema del panel)</h3>
  <div class="vb-ap-row"><span class="vb-ap-k">Tema</span><div class="vb-sw-g" role="group" aria-label="Tema del panel">${['light','dark','auto'].map(k=>`<button type="button" class="vb-sw vb-sw-${k}" data-act="themeSet" data-t="${k}" aria-pressed="${p===k}"><i aria-hidden="true"></i><span>${LBL[k]}</span></button>`).join('')}</div></div>
  <div class="vb-ap-row"><label class="vb-ap-k" for="vb-fz">Tamaño de letra</label><div class="vb-fz"><input type="range" id="vb-fz" min="0" max="2" step="1" value="${f}" aria-valuetext="${FZL[f]}"><div class="vb-fz-l">${FZL.map((t,i)=>`<span${i===f?' aria-current="true"':''}>${t}</span>`).join('')}</div></div></div>
  <p class="sm mut" style="margin:.3rem 0 0">Se guarda en <b>este equipo</b>: cada computadora o celular puede tener el suyo. «Sistema» sigue al modo claro u oscuro del equipo.</p></div>`;};
 if(typeof A!=='undefined'&&A.themeSet){const _ts=A.themeSet;A.themeSet=function(){const r=_ts.apply(this,arguments);try{const p=themePref();document.querySelectorAll('.vb-sw[data-t]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===p)));}catch(e){}return r;};}
}
})();
