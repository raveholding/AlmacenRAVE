/* ===== V27.55 · Historial de precios por artículo y pantallas largas en secciones (sólo Almacén RAVE) =====
   1) Precios y etiquetas → Historial: por defecto, una tarjeta por artículo con el último cambio (antes → después y %),
      cuántos cambios tuvo y el detalle plegado. «Todos los cambios» sigue disponible.
   2) En celular, las pantallas largas (Fidelización, Configuración, Legal, Integraciones, Menú, Dispositivos…) muestran
      cada bloque como una sección plegable: se ve la lista de títulos y se abre la que se necesita. */
let giHistMode='art';
A.giHistMode=el=>{giHistMode=el.dataset.m;const b=$('#gi-hbox');if(b)b.innerHTML=giHistHTML();};
{const _gh=giHistHTML;giHistHTML=function(){if(giHistMode!=='art')return giHistSw()+_gh.apply(this,arguments);
 const q=giNorm(val('gi-hq')||'');const cv=can('view_cost');const L=giLog().slice(-1500).filter(e=>(cv||e.f!=='cost')&&(!q||giNorm(e.name).includes(q)));
 const by=new Map();for(let i=L.length-1;i>=0;i--){const e=L[i];const k=(e.pid||e.name)+'';if(!by.has(k))by.set(k,[]);by.get(k).push(e);}
 const pct=e=>e.from>0?((e.to>=e.from?'+':'')+(Math.round((e.to-e.from)/e.from*1000)/10).toString().replace('.',',')+' %'):'';
 const card=([k,es])=>{const last=es.find(e=>e.f!=='cost')||es[0];const up=last.to>=last.from;const p=pct(last);
  return `<div class="gh-it"><div class="gh-h"><b>${esc(last.name)}</b><span class="sm mut">${es.length} cambio${es.length===1?'':'s'}</span></div>
  <div class="gh-l"><span class="sm mut">${esc(GI_FLD(last.f))}</span> <span>${money(last.from)} → <b>${money(last.to)}</b></span>${p?` <span class="tag ${up?'warn':'ok'}">${p}</span>`:''}<span class="sm mut gh-d">${esc(fmtDT(last.ts))} · ${esc(last.origin||'')}${last.user?' · '+esc(last.user):''}</span></div>
  ${es.length>1?`<details class="gh-more"><summary class="sm">Ver los ${es.length} cambios</summary>${es.map(e=>`<div class="gh-r sm"><span>${esc(fmtDT(e.ts))}</span><span>${esc(GI_FLD(e.f))}</span><span>${money(e.from)} → <b>${money(e.to)}</b> ${pct(e)?'('+pct(e)+')':''}</span><span class="mut">${esc(e.origin||'')}</span></div>`).join('')}</details>`:''}</div>`;};
 const arr=[...by.entries()];const shown=arr.slice(0,120);
 return giHistSw()+`<p class="sm mut">${arr.length} artículo${arr.length===1?'':'s'} con cambios${q?' que coinciden':''}. Se muestra el último cambio de cada uno.</p>`
  +(shown.length?`<div class="gh-list">${shown.map(card).join('')}</div>`:'<p class="mut">Todavía no hay cambios registrados.</p>')+(arr.length>shown.length?`<p class="sm mut">Se muestran 120 de ${arr.length}: usá el filtro para encontrar un artículo.</p>`:'');};}
function giHistSw(){return `<div class="gh-sw" role="group" aria-label="Cómo ver el historial"><button class="btn sm ${giHistMode==='art'?'gold':''}" data-act="giHistMode" data-m="art" aria-pressed="${giHistMode==='art'}">Por artículo</button><button class="btn sm ${giHistMode!=='art'?'gold':''}" data-act="giHistMode" data-m="all" aria-pressed="${giHistMode!=='art'}">Todos los cambios</button></div>`;}
/* ---------- pantallas largas en secciones (celular) ---------- */
const VB_ACC=new Set(['fidel','fidplus','legal','config','integ','menuadmin','dispositivos','modulos','monedero','seguridad','canales','rrhh','push','portal','portalb2b','nube']);
function vbAcc(){if(!cjNarrow()||!VB_ACC.has(curScreen))return;const v=$('#view');if(!v)return;
 const hd=c=>{const f=c.firstElementChild;if(!f)return null;if(/^H[23]$/.test(f.tagName))return f;if(f.classList.contains('row')){const h=f.querySelector(':scope > h2, :scope > h3');if(h)return h;}return null;};
 const cards=[...v.querySelectorAll('.card')].filter(c=>!c.parentElement.closest('.card')&&!c.classList.contains('kpi')&&!c.closest('details,.ov')&&hd(c));
 if(cards.length<3)return;let n=0;
 cards.forEach((c,i)=>{const h=hd(c);const t=h.innerHTML;const first=c.firstElementChild;const body=document.createElement('div');
  if(first===h){while(h.nextSibling)body.appendChild(h.nextSibling);h.remove();}else{h.remove();while(c.firstChild)body.appendChild(c.firstChild);}c.appendChild(body);
  const d=vbFold(body,'acc:'+curScreen+':'+(h.textContent||'').trim().slice(0,40),'<span class="vb-acc-t">'+t+'</span>',i===0);if(d){d.classList.add('vb-acc');c.classList.add('vb-acc-c');n++;}});
 if(n)v.classList.add('vb-accv');}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{const v=$('#view');if(v)v.classList.remove('vb-accv');vbAcc();}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`
.gh-sw{display:flex;gap:.4rem;margin:.2rem 0 .6rem}
.gh-sw .btn{min-height:40px;margin:0}
.gh-list{display:flex;flex-direction:column;gap:.45rem}
.gh-it{border:1px solid var(--line);border-radius:12px;padding:.6rem .75rem}
.gh-h{display:flex;justify-content:space-between;gap:.6rem;align-items:baseline}
.gh-l{display:flex;flex-wrap:wrap;gap:.2rem .6rem;align-items:center;margin-top:.2rem;font-variant-numeric:tabular-nums}
.gh-d{flex:1 1 100%}
.gh-more{margin-top:.3rem}.gh-more>summary{cursor:pointer;min-height:36px;display:flex;align-items:center;color:var(--gold-ink,var(--gold));font-weight:600}
.gh-r{display:grid;grid-template-columns:auto auto 1fr auto;gap:.2rem .6rem;padding:.3rem 0;border-top:1px dashed var(--line);font-variant-numeric:tabular-nums}
@media (max-width:820px){.gh-r{grid-template-columns:1fr 1fr}
 .vb-accv .card.vb-acc-c{padding-top:.35rem;padding-bottom:.35rem;margin-bottom:.55rem}
 .vb-accv details.vb-acc>summary{font-size:1.02rem;min-height:50px}
 .vb-accv details.vb-acc[open]>summary{margin-bottom:.3rem}
 .vb-acc-t{flex:1}
}`;document.head.appendChild(st);})();
