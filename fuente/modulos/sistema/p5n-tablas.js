/* ===== V27.74 · Listas con el diseño nuevo (modelo: Clientes del Club RAVE) =====
   Se aplica sola a TODAS las tablas de datos del sistema (pantallas, no ventanas):
   · barra con «Filtrar», «Columnas» y «Fecha» al lado del buscador de la pantalla (o arriba de la tabla si no tiene buscador);
   · paginado abajo: «Mostrando 1–10 de 24», páginas y «Filas por página» (10 · 25 · 50 · 100 · Todas);
   · columnas que se pueden ocultar (se recuerdan en el equipo). Si la tabla no entra en el ancho, se ocultan primero las
     columnas secundarias (alta, cumpleaños, origen, sellos, margen…) y el botón avisa cuántas quedaron ocultas;
   · nombre con iniciales en un círculo y botón verde de WhatsApp al lado del número.
   No cambia datos, orden (lo hace p2b-sort) ni la búsqueda propia de cada pantalla: sólo muestra u oculta filas y columnas.
   Excepciones: table[data-vbt-off], tablas con campos para completar (formularios), tablas de menos de 3 columnas. */
(function(){
const ST={};                                   /* estado en memoria por tabla: página, filtros, fechas */
const LS=k=>{try{return JSON.parse(localStorage.getItem('vbt.'+k)||'null');}catch(e){return null;}};
const LSs=(k,v)=>{try{localStorage.setItem('vbt.'+k,JSON.stringify(v));}catch(e){}};
const PS=[10,25,50,100,0];
const SEC=/membres|sellos|origen|consent|alta|registro|cumple|present|margen|^men[uú]$|costo|[uú]ltima|email|correo|dni|cuit|direcci|observ|nota|creado|actualiz/i;
const NAME=/^(cliente|nombre( y apellido)?|apellido y nombre|proveedor|empleado|socio|paciente|alumno|atleta|contacto|persona|usuario)$/i;
const PHONE=/whatsapp|celular|tel[eé]fono/i;
const txt=e=>(e&&e.textContent||'').replace(/\s+/g,' ').trim();
const ico={
 f:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>',
 c:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/></svg>',
 d:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 w:'<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>'};
const css=`.vbt-tools{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-left:auto}
.vbt-bar{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;margin:.2rem 0 .8rem}
.vbt-bar.vbt-own .vbt-tools{margin-left:0}
.vbt-b{display:inline-flex;align-items:center;gap:.4rem;font:inherit;font-size:.88rem;font-weight:600;min-height:44px!important;padding:.45rem .85rem;border-radius:10px;border:1px solid var(--line,#e6e0d6);background:var(--card,#fff);color:inherit;cursor:pointer;white-space:nowrap}
.vbt-b:hover{border-color:var(--gold,#c9963e)}
.vbt-b.on{border-color:var(--gold,#c9963e);color:var(--gold2,var(--gold,#a87a28));background:color-mix(in srgb,var(--gold,#c9963e) 10%,var(--card,#fff))}
.vbt-b i{font-style:normal;font-size:.72rem;font-weight:800;padding:.05rem .4rem;border-radius:99px;background:var(--gold,#c9963e);color:#fff}
.vbt-pop{position:absolute;z-index:60;min-width:240px;max-width:min(340px,92vw);max-height:60vh;overflow:auto;padding:.8rem;border-radius:14px;border:1px solid var(--line,#e6e0d6);background:var(--card,#fff);box-shadow:0 14px 40px rgba(0,0,0,.18)}
.vbt-pop h4{margin:0 0 .5rem;font-size:.95rem}
.vbt-pop label{display:flex!important;flex-direction:row!important;justify-content:flex-start!important;text-align:left!important;align-items:center;gap:.6rem;font-size:.9rem;font-weight:500;padding:.35rem 0;margin:0;cursor:pointer;width:100%}
.vbt-pop label[style*=block]{display:block!important}
.vbt-pop input[type=checkbox]{appearance:auto!important;-webkit-appearance:checkbox!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:0!important;background:none!important;border:0!important;accent-color:var(--gold,#c9963e);margin:0}
.vbt-pop input[type=checkbox]::after,.vbt-pop input[type=checkbox]::before{display:none!important}
.vbt-pop select,.vbt-pop input[type=date]{width:100%;margin:.15rem 0 .55rem}
.vbt-pop .vbt-pa{display:flex;gap:.4rem;justify-content:flex-end;margin-top:.4rem}
.vbt-h,.vbt-c{display:none!important}
@media print{tr.vbt-h{display:table-row!important}.vbt-pg,.vbt-tools,.vbt-bar.vbt-own{display:none!important}}
.vbt-pg{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;justify-content:space-between;margin:.8rem 0 .2rem;font-size:.88rem;color:var(--mut,#6d675f)}
.vbt-pg nav{display:flex;gap:.3rem;align-items:center}
.vbt-pg nav button{min-width:44px;min-height:44px!important;padding:0 .55rem;border-radius:9px;border:1px solid var(--line,#e6e0d6);background:var(--card,#fff);color:inherit;font:inherit;font-weight:600;cursor:pointer}
.vbt-pg nav button.on{background:var(--gold,#c9963e);border-color:var(--gold,#c9963e);color:#fff}
.vbt-pg nav button:disabled{opacity:.4;cursor:default}
.vbt-pg select{min-height:44px!important;padding:.2rem .5rem;border-radius:9px;width:auto}
.vbt-av{display:inline-grid;place-items:center;width:34px;height:34px;min-width:34px;border-radius:50%;font-size:.78rem;font-weight:800;margin-right:.55rem;vertical-align:middle;letter-spacing:.02em}
.vbt-av::before{content:attr(data-i)}
.vbt-nm{display:inline-flex;align-items:center}
.vbt-wa{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:#25d366;color:#fff!important;margin-left:.45rem;vertical-align:middle;text-decoration:none}
.vbt-wa:hover{filter:brightness(.95)}
.inv-pager{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;justify-content:flex-end;margin:.8rem 0 .2rem}.inv-pager>span{margin-right:auto}
.vbt-empty td{text-align:center;color:var(--mut,#6d675f);padding:1.2rem!important}
@media (max-width:700px){.vbt-bar{gap:.4rem}.vbt-b span{display:none}.vbt-pg{justify-content:center}.vbt-pg nav{flex-wrap:wrap;justify-content:center;max-width:100%}.vbt-pg>span{flex:1 1 100%;text-align:center}}`;
if(!document.getElementById('vbt-css')){const s=document.createElement('style');s.id='vbt-css';s.textContent=css;(document.head||document.documentElement).appendChild(s);}
const AVC=['#e8f0fe|#1a56c4','#fde8e8|#b4232a','#e6f4ea|#1e7a46','#fff4dc|#8a5a00','#f3e8fd|#6b2fb3','#e0f7f7|#0e7c7b','#fde8f3|#a3246b','#eef0f3|#3d4654'];
const avC=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return AVC[Math.abs(h)%AVC.length].split('|');};
const ini=s=>{const w=s.replace(/\(.*?\)/g,'').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/).filter(Boolean);return ((w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase();};
const DT=/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/;
const pDate=t=>{const m=DT.exec(t);if(!m)return null;let y=+m[3];if(y<100)y+=2000;return new Date(y,+m[2]-1,+m[1]).getTime();};

/* ---- qué tablas ---- */
function ok(tb){if(tb.dataset.vbtOff!=null||tb.closest('[data-vbt-off],#modal-root,.ov,#ux-secnav,.vbt-pop'))return false;
 const th=tb.querySelectorAll(':scope>thead>tr:last-child>th');if(th.length<3)return false;
 const rows=[...tb.querySelectorAll(':scope>tbody>tr')];if(!rows.length)return false;if(tb.querySelector('td[rowspan],th[rowspan]'))return false;
 const form=rows.filter(r=>r.querySelector('input:not([type=checkbox]),select,textarea')||[...r.children].slice(1).some(td=>td.querySelector('input[type=checkbox],input[type=radio]'))).length;if(form>rows.length/2)return false;
 return true;}
const heads=tb=>[...tb.querySelectorAll(':scope>thead>tr:last-child>th')];
function cellsByCol(tr){const out=[];let i=0;[...tr.children].forEach(td=>{const n=+td.getAttribute('colspan')||1;if(n===1)out[i]=td;i+=n;});return out;}
const isGroup=(tr,n)=>tr.children.length===1&&(+tr.children[0].getAttribute('colspan')||1)>1||(tr.children.length<n/2&&[...tr.children].some(td=>(+td.getAttribute('colspan')||1)>2));
function keyOf(tb){const v=document.getElementById('view');const all=[...v.querySelectorAll('table')];return (typeof curScreen!=='undefined'?curScreen:'x')+'|'+all.indexOf(tb)+'|'+heads(tb).map(h=>txt(h).replace(/[↕↑↓▲▼⇅]/g,'').trim()).join(',').slice(0,120);}
function wrapOf(tb){let w=tb;while(w.parentElement&&!w.parentElement.classList.contains('card')&&w.parentElement.id!=='view'&&w.parentElement.children.length===1)w=w.parentElement;return w;}
function searchRow(w){let p=w.previousElementSibling;for(let k=0;p&&k<3;k++,p=p.previousElementSibling){if(p.classList.contains('vbt-bar'))return p;
  if(p.matches('input[type=search],input[placeholder^="Buscar"],input[placeholder^="buscar"]')){const b=document.createElement('div');b.className='vbt-bar';const fo=document.activeElement===p,s0=p.selectionStart,s1=p.selectionEnd;p.insertAdjacentElement('beforebegin',b);b.appendChild(p);if(fo)try{p.focus({preventScroll:true});p.setSelectionRange(s0,s1);}catch(e){}p.style.flex='1 1 260px';p.style.maxWidth='460px';p.style.margin='0';return b;}
  const s=p.querySelector('input[type=search],input[placeholder^="Buscar"],input[placeholder^="buscar"]');if(s&&!p.querySelector('table'))return p;}return null;}

/* ---- columnas ---- */
function colInfo(tb){const H=heads(tb);return H.map((h,i)=>({i,t:txt(h).replace(/[↕↑↓▲▼⇅]/g,'').trim(),fixed:!txt(h)||/^acci/i.test(txt(h))||i===0&&!!h.querySelector('input[type=checkbox]'),cat:h.dataset.vbtCat!=null,dep:h.dataset.vbtDep||''}));}
function applyCols(tb,hid){const H=heads(tb);H.forEach((h,i)=>h.classList.toggle('vbt-c',hid.includes(i)));
 tb.querySelectorAll(':scope>tbody>tr').forEach(tr=>{const c=cellsByCol(tr);c.forEach((td,i)=>td&&td.classList.toggle('vbt-c',hid.includes(i)));});}
function autoHide(tb,st){applyCols(tb,[]);const w=wrapOf(tb);const room=(w.clientWidth||tb.parentElement.clientWidth)+4;if(!room||tb.scrollWidth<=room)return [];
 const C=colInfo(tb);const cand=C.filter(c=>!c.fixed&&c.i>1&&SEC.test(c.t)).reverse();const hid=[];
 for(const c of cand){hid.push(c.i);applyCols(tb,hid);if(tb.scrollWidth<=room)return hid;}
 /* si todavía no entra: de derecha a izquierda, dejando al menos 4 columnas con datos (el botón «Columnas» avisa cuántas) */
 const rest=C.filter(c=>!c.fixed&&c.i>1&&!NAME.test(c.t)&&!hid.includes(c.i)).reverse();
 const minC=innerWidth<=480?2:4; /* V27.83: en el celular puede quedar con 2 columnas de datos (el botón «Columnas» avisa) */
 for(const c of rest){if(C.filter(x=>!x.fixed&&!hid.includes(x.i)).length<=minC)break;hid.push(c.i);applyCols(tb,hid);if(tb.scrollWidth<=room)break;}
 return hid;}

/* ---- filas ---- */
function rowsOf(tb){const n=heads(tb).length;const out=[];let g=null;
 tb.querySelectorAll(':scope>tbody>tr').forEach(tr=>{if(tr.classList.contains('vbt-empty'))return;if(isGroup(tr,n)){g={tr,kids:[]};out.push({g});return;}
  const own=tr.style.display==='none'||tr.hidden||tr.classList.contains('hid')||tr.classList.contains('ux-hid');const r={tr,own,grp:g};if(g)g.kids.push(r);out.push(r);});return out;}
function catCols(tb,R){const C=colInfo(tb);const res=[];C.forEach(c=>{if(c.fixed||NAME.test(c.t))return;const vals=new Map();let n=0;
  for(const r of R){if(r.g||r.own)continue;const td=cellsByCol(r.tr)[c.i];if(!td)continue;let v=txt(td);if(!v||v==='—'||v==='-')continue;if(!c.cat&&pDate(v)!=null)return;n++;v=v.slice(0,40);vals.set(v,(vals.get(v)||0)+1);if(!c.cat&&vals.size>12)return;}
  if(c.cat?vals.size>=1:(vals.size>=2&&n>=3&&[...vals.values()].some(x=>x>1))){const p=c.dep?C.find(x=>x.t===c.dep):null;res.push({i:c.i,t:c.t,cat:c.cat,dep:p?p.i:null,vals:[...vals.keys()].sort((a,b)=>a.localeCompare(b,'es'))});}});return res;}
/* V27.83 · valores de una columna dependiente (p. ej. Localidad según la Provincia elegida) */
function depVals(tb,c,st){if(c.dep==null||!st.f[c.dep])return c.vals;const R=rowsOf(tb);const out=new Set();
 for(const r of R){if(r.g||r.own)continue;const cc=cellsByCol(r.tr);const pv=cc[c.dep]?txt(cc[c.dep]).slice(0,40):'';if(pv!==st.f[c.dep])continue;const v=cc[c.i]?txt(cc[c.i]).slice(0,40):'';if(v&&v!=='—'&&v!=='-')out.add(v);}
 return [...out].sort((a,b)=>a.localeCompare(b,'es'));}
function dateCols(tb,R){const C=colInfo(tb);return C.filter(c=>{if(c.fixed)return false;let n=0,d=0;for(const r of R){if(r.g||r.own)continue;const td=cellsByCol(r.tr)[c.i];const v=td?txt(td):'';if(!v||v==='—')continue;n++;if(pDate(v)!=null)d++;}return n>=2&&d/n>=.6;});}

/* ---- dibujar ---- */
function setup(tb){const key=keyOf(tb);tb.dataset.vbk=key;const st=ST[key]||(ST[key]={pg:0,f:{},d:null});
 const saved=LS(key)||{};st.ps=saved.ps!=null?saved.ps:10;st.cols=saved.cols||null;
 const w=wrapOf(tb);let bar=searchRow(w);let tools;
 if(bar&&!bar.classList.contains('vbt-bar')){tools=bar.querySelector(':scope>.vbt-tools');if(!tools){tools=document.createElement('div');tools.className='vbt-tools';bar.appendChild(tools);bar.style.display=bar.style.display||'flex';bar.style.flexWrap='wrap';bar.style.alignItems='center';bar.style.gap=bar.style.gap||'.6rem';}}
 else if(bar){tools=bar.querySelector('.vbt-tools');if(!tools){tools=document.createElement('div');tools.className='vbt-tools';bar.appendChild(tools);}}
 else{bar=document.createElement('div');bar.className='vbt-bar vbt-own';tools=document.createElement('div');tools.className='vbt-tools';bar.appendChild(tools);w.insertAdjacentElement('beforebegin',bar);}
 tools.dataset.k=key;
 let pg=w.nextElementSibling&&w.nextElementSibling.classList.contains('vbt-pg')?w.nextElementSibling:null;
 if(!pg){pg=document.createElement('div');pg.className='vbt-pg';w.insertAdjacentElement('afterend',pg);}pg.dataset.k=key;
 return {key,st,tools,pg,w};}
function apply(tb){if(!ok(tb))return;const o=setup(tb);const {key,st,tools,pg}=o;
 const R=rowsOf(tb);const C=colInfo(tb);const big=R.length>300;
 /* nombre con iniciales y WhatsApp (V27.83: antes de ocultar columnas, así el ancho ya los cuenta) */
 const ni=C.findIndex(c=>NAME.test(c.t)),pi=C.findIndex(c=>PHONE.test(c.t));
 if(ni>=0||pi>=0)R.filter(r=>!r.g).forEach(r=>{const c=cellsByCol(r.tr);
  const a=ni>=0&&c[ni];if(a&&!a.querySelector('.vbt-av,img')&&!a.dataset.vbtA){a.dataset.vbtA='1';const name=txt(a.querySelector('b,strong,a')||a);if(name&&/\p{L}/u.test(name)){const [bg,fg]=avC(name);const s=document.createElement('span');s.className='vbt-av';s.style.background=bg;s.style.color=fg;s.dataset.i=ini(name);s.setAttribute('aria-hidden','true');
   const box=document.createElement('span');box.className='vbt-nm';const inner=document.createElement('span');while(a.firstChild)inner.appendChild(a.firstChild);box.appendChild(s);box.appendChild(inner);a.appendChild(box);}}
  const p=pi>=0&&c[pi];if(p&&!p.querySelector('a[href*="wa.me"],.vbt-wa')){let dg=txt(p).replace(/\D/g,'').replace(/^0+/,'');if(dg.length===10)dg='549'+dg;if(dg.length>=10){const l=document.createElement('a');l.className='vbt-wa';l.href='https://wa.me/'+dg;l.target='_blank';l.rel='noopener noreferrer';l.title='Escribir por WhatsApp';l.setAttribute('aria-label','Escribir por WhatsApp a '+txt(p));l.innerHTML=ico.w;p.appendChild(l);p.style.whiteSpace='nowrap';}}});
 /* columnas */
 const auto=st.cols?[]:(big&&st.ah&&st.ahW===innerWidth?st.ah:(st.ah=autoHide(tb,st),st.ahW=innerWidth,st.ah));
 const hid=(st.cols||auto).filter(i=>C[i]&&!C[i].fixed);applyCols(tb,hid);
 /* filtros y fechas */
 const cats=big?[]:catCols(tb,R),dts=big?[]:dateCols(tb,R);
 const pass=r=>{if(r.own)return false;const c=cellsByCol(r.tr);
  for(const [i,v] of Object.entries(st.f)){if(v==null||v==='')continue;const td=c[+i];if(!td||txt(td).slice(0,40)!==v)return false;}
  if(st.d&&st.d.c!=null){const td=c[st.d.c];const t=td?pDate(txt(td)):null;if(st.d.a&&(t==null||t<st.d.a))return false;if(st.d.b&&(t==null||t>st.d.b))return false;}
  return true;};
 const data=R.filter(r=>!r.g);const vis=data.filter(pass);const n=vis.length;const nopg=tb.classList.contains('inv')||tb.dataset.vbtNopg!=null||!!tb.querySelector('[data-vball],[data-bulk]')||!!tb.closest('[data-bulk]');/* Inventario ya trae su propio «Ver más» (miles de artículos) */
 const ps=nopg?(n||1):(st.ps||n||1);const pages=Math.max(1,Math.ceil(n/ps));if(st.pg>=pages)st.pg=pages-1;if(st.pg<0)st.pg=0;
 const from=st.pg*ps,to=Math.min(n,from+ps);const on=new Set(vis.slice(from,to));
 data.forEach(r=>r.tr.classList.toggle('vbt-h',!r.own&&!on.has(r)));
 R.filter(r=>r.g).forEach(({g})=>g.tr.classList.toggle('vbt-h',g.kids.length>0&&!g.kids.some(k=>on.has(k))));
 let em=tb.querySelector(':scope>tbody>tr.vbt-empty');const fil=Object.values(st.f).some(x=>x)||(st.d&&(st.d.a||st.d.b));
 if(!n&&fil&&data.length){if(!em){em=document.createElement('tr');em.className='vbt-empty';em.innerHTML=`<td colspan="${C.length}">No hay filas con esos filtros. <button type="button" class="vbt-b" data-vbt="clr" style="margin-left:.5rem">Quitar filtros</button></td>`;tb.tBodies[0].appendChild(em);}}else if(em)em.remove();
 /* barra */
 const nf=Object.values(st.f).filter(x=>x).length,nh=hid.length;
 const html=(cats.length?`<button type="button" class="vbt-b${nf?' on':''}" data-vbt="f" aria-haspopup="true">${ico.f}<span> Filtrar </span>${nf?`<i>${nf}</i>`:''}</button>`:'')
  +`<button type="button" class="vbt-b${nh?' on':''}" data-vbt="c" aria-haspopup="true" title="${nh?nh+' columna(s) oculta(s)':'Elegir columnas'}">${ico.c}<span> Columnas </span>${nh?`<i>${nh}</i>`:''}</button>`
  +(dts.length?`<button type="button" class="vbt-b${st.d&&(st.d.a||st.d.b)?' on':''}" data-vbt="d" aria-haspopup="true">${ico.d}<span> Fecha </span></button>`:'');
 if(tools.dataset.h!==html){tools.innerHTML=html;tools.dataset.h=html;}
 tb._vbt={key,cats,dts,C,hid};
 /* paginado */
 const what=(()=>{const t=typeof curScreen!=='undefined'?curScreen:'';return {clientes:'clientes',inventario:'productos',proveedores:'proveedores',personal:'personas'}[t]||'filas';})();
 if(nopg||data.length<=10&&!fil){pg.innerHTML='';pg.dataset.h='';pg.hidden=true;}else{pg.hidden=false;
  const nb=[];const add=i=>nb.push(`<button type="button" data-vbt="p" data-p="${i}" class="${i===st.pg?'on':''}" aria-label="Página ${i+1}"${i===st.pg?' aria-current="page"':''}>${i+1}</button>`);
  if(pages<=7)for(let i=0;i<pages;i++)add(i);else{add(0);if(st.pg>2)nb.push('<span>…</span>');for(let i=Math.max(1,st.pg-1);i<=Math.min(pages-2,st.pg+1);i++)add(i);if(st.pg<pages-3)nb.push('<span>…</span>');add(pages-1);}
  const ph=`<span>${n?`Mostrando ${from+1}–${to} de ${n} ${what}`:'Sin resultados'}</span><nav aria-label="Páginas"><button type="button" data-vbt="p" data-p="${st.pg-1}" ${st.pg<=0?'disabled':''} aria-label="Anterior">‹</button>${nb.join('')}<button type="button" data-vbt="p" data-p="${st.pg+1}" ${st.pg>=pages-1?'disabled':''} aria-label="Siguiente">›</button></nav><label style="display:flex;align-items:center;gap:.4rem">Filas por página <select data-vbt="ps">${PS.map(x=>`<option value="${x}" ${x===st.ps?'selected':''}>${x||'Todas'}</option>`).join('')}</select></label>`;
  if(pg.dataset.h!==ph){pg.innerHTML=ph;pg.dataset.h=ph;}}}
function tableOf(el){const k=(el.closest('[data-k]')||{}).dataset;const key=k&&k.k;if(!key)return null;return [...document.querySelectorAll('#view table')].find(t=>t.dataset.vbk===key)||null;}
function saveLS(st,key){LSs(key,{ps:st.ps,cols:st.cols});}

/* ---- ventanitas ---- */
let pop=null;const close=()=>{if(pop){pop.remove();pop=null;}};
function openPop(btn,tb,kind){close();const {key,cats,dts,C,hid}=tb._vbt;const st=ST[key];pop=document.createElement('div');pop.className='vbt-pop';pop.setAttribute('role','dialog');
 if(kind==='c'){pop.setAttribute('aria-label','Columnas');pop.innerHTML=`<h4>Columnas visibles</h4>${C.filter(c=>!c.fixed).map(c=>`<label><input type="checkbox" data-ci="${c.i}" ${hid.includes(c.i)?'':'checked'}> ${esc(c.t||'(sin título)')}</label>`).join('')}<div class="vbt-pa"><button type="button" class="vbt-b" data-vbt="cr">Mostrar todas</button></div>`;}
 if(kind==='f'){pop.setAttribute('aria-label','Filtrar');pop.innerHTML=`<h4>Filtrar</h4>${cats.map(c=>`<label style="display:block">${esc(c.t)}${c.dep!=null&&st.f[c.dep]?` <span class="sm mut">(${esc(st.f[c.dep])})</span>`:''}<select data-fi="${c.i}"><option value="">${c.cat?'Todas':'Todos'}</option>${depVals(tb,c,st).map(v=>`<option ${st.f[c.i]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`).join('')}<div class="vbt-pa"><button type="button" class="vbt-b" data-vbt="clr">Quitar filtros</button></div>`;}
 if(kind==='d'){pop.setAttribute('aria-label','Fecha');const d=st.d||{c:dts[0].i};const iso=t=>t?new Date(t).toISOString().slice(0,10):'';
  pop.innerHTML=`<h4>Fecha</h4>${dts.length>1?`<label style="display:block">Columna<select data-dc>${dts.map(c=>`<option value="${c.i}" ${c.i===d.c?'selected':''}>${esc(c.t)}</option>`).join('')}</select></label>`:`<p class="sm mut" style="margin:0 0 .4rem">${esc(dts[0].t)}</p>`}
   <label style="display:block">Desde<input type="date" data-da value="${iso(d.a)}"></label><label style="display:block">Hasta<input type="date" data-db value="${iso(d.b?d.b-86399999:0)}"></label>
   <div class="vbt-pa"><button type="button" class="vbt-b" data-vbt="dq">Hoy</button><button type="button" class="vbt-b" data-vbt="d7">7 días</button><button type="button" class="vbt-b" data-vbt="d30">30 días</button><button type="button" class="vbt-b" data-vbt="dclr">Quitar</button></div>`;}
 document.body.appendChild(pop);const r=btn.getBoundingClientRect();const pw=pop.offsetWidth;pop.style.top=(r.bottom+window.scrollY+6)+'px';pop.style.left=Math.max(8,Math.min(r.right+window.scrollX-pw,window.scrollX+innerWidth-pw-8))+'px';
 pop._tb=tb;pop._key=key;const f=pop.querySelector('input,select,button');f&&f.focus();}
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function again(tb){try{apply(tb);}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vbt]');
 if(!b){if(pop&&!e.target.closest('.vbt-pop'))close();return;}
 const k=b.dataset.vbt;const tb=pop&&pop.contains(b)?pop._tb:tableOf(b);if(!tb)return;const st=ST[tb.dataset.vbk];if(!st)return;e.preventDefault();
 if(k==='c'||k==='f'||k==='d'){if(pop&&pop._kind===k&&pop._tb===tb){close();return;}openPop(b,tb,k);pop._kind=k;return;}
 if(k==='p'){st.pg=+b.dataset.p;again(tb);const w=wrapOf(tb);const top=document.getElementById('top');const off=(top?top.offsetHeight:0)+70;if(w.getBoundingClientRect().top<off)window.scrollTo({top:w.getBoundingClientRect().top+scrollY-off});return;}
 if(k==='cr'){st.cols=[];saveLS(st,tb.dataset.vbk);again(tb);pop&&pop.querySelectorAll('[data-ci]').forEach(x=>x.checked=true);return;}
 if(k==='clr'){st.f={};st.d=null;st.pg=0;again(tb);close();return;}
 const day=864e5,t0=new Date();t0.setHours(0,0,0,0);const T=t0.getTime();const dc=st.d&&st.d.c!=null?st.d.c:(tb._vbt.dts[0]||{}).i;
 if(k==='dq'){st.d={c:dc,a:T,b:T+day-1};}else if(k==='d7'){st.d={c:dc,a:T-6*day,b:T+day-1};}else if(k==='d30'){st.d={c:dc,a:T-29*day,b:T+day-1};}else if(k==='dclr'){st.d=null;}else return;
 st.pg=0;again(tb);close();});
document.addEventListener('change',e=>{const t=e.target;
 if(t.matches&&t.matches('.vbt-pg select[data-vbt=ps]')){const tb=tableOf(t);if(!tb)return;const st=ST[tb.dataset.vbk];st.ps=+t.value;st.pg=0;saveLS(st,tb.dataset.vbk);again(tb);return;}
 if(!pop||!pop.contains(t))return;const tb=[...document.querySelectorAll('#view table')].find(x=>x.dataset.vbk===pop._key)||pop._tb;pop._tb=tb;const st=ST[tb.dataset.vbk];
 if(t.dataset.ci!=null){const C=tb._vbt.C;st.cols=[...pop.querySelectorAll('[data-ci]')].filter(x=>!x.checked).map(x=>+x.dataset.ci).filter(i=>C[i]);saveLS(st,tb.dataset.vbk);again(tb);return;}
 if(t.dataset.fi!=null){st.f[t.dataset.fi]=t.value;st.pg=0;
  /* V27.83 · si cambia la provincia, la localidad elegida se borra y la lista se rearma con las de esa provincia */
  const kids=(tb._vbt.cats||[]).filter(c=>c.dep===+t.dataset.fi);kids.forEach(c=>{delete st.f[c.i];});again(tb);
  if(kids.length&&pop){const btn=document.querySelector(`.vbt-tools[data-k="${CSS.escape(tb.dataset.vbk)}"] [data-vbt="f"]`);if(btn){openPop(btn,tb,'f');pop._kind='f';const s2=pop.querySelector(`[data-fi="${t.dataset.fi}"]`);s2&&s2.focus();}}
  return;}
 if(t.matches('[data-dc],[data-da],[data-db]')){const c=+(pop.querySelector('[data-dc]')||{value:(st.d&&st.d.c!=null?st.d.c:tb._vbt.dts[0].i)}).value;const pa=pop.querySelector('[data-da]').value,pb=pop.querySelector('[data-db]').value;
  const P=s=>{if(!s)return null;const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).getTime();};st.d={c,a:P(pa),b:pb?P(pb)+864e5-1:null};st.pg=0;again(tb);}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop){const k=pop._kind,tb=pop._tb;close();const b=tb&&document.querySelector(`.vbt-tools[data-k="${CSS.escape(tb.dataset.vbk)}"] [data-vbt="${k}"]`);b&&b.focus();}});
addEventListener('resize',()=>{close();});
/* la búsqueda propia de cada pantalla vuelve a la página 1 */
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#view')||t.closest('.vbt-pop'))return;if(t.matches('input[type=search],input[placeholder^="Buscar"],input[placeholder^="buscar"]'))Object.values(ST).forEach(s=>s.pg=0);setTimeout(()=>{if(!q)q=requestAnimationFrame(run);},0);},true);

/* ---- enganche: cada vez que una pantalla se redibuja ---- */
let q=0,busy=false;
function run(){q=0;const v=document.getElementById('view');if(!v)return;busy=true;try{v.querySelectorAll('table').forEach(tb=>{try{apply(tb);}catch(e){}});
 v.querySelectorAll('.vbt-pg,.vbt-bar.vbt-own').forEach(x=>{const k=x.dataset.k||(x.querySelector('.vbt-tools')||{}).dataset&&x.querySelector('.vbt-tools').dataset.k;if(k&&![...v.querySelectorAll('table')].some(t=>t.dataset.vbk===k&&ok(t)))x.remove();});
 v.querySelectorAll('tr.vbt-h').forEach(tr=>{const t=tr.closest('table');if(!t||!t.dataset.vbk||!ok(t))tr.classList.remove('vbt-h');});}
 finally{mo.takeRecords();busy=false;}}
const mo=new MutationObserver(recs=>{if(busy)return;if(recs.every(r=>(r.type==='attributes'&&r.target.tagName!=='TR')||(r.target.closest&&r.target.closest('.vbt-pg,.vbt-tools,.vbt-av,.vbt-nm'))))return;if(!q)q=requestAnimationFrame(run);});
if(typeof showPanel==='function'){const _sp=showPanel;showPanel=function(){close();const r=_sp.apply(this,arguments);if(!q)q=requestAnimationFrame(run);return r;};}
const start=()=>{const v=document.getElementById('view');if(v)mo.observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style']});run();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.vbtRefresh=run;
/* V27.83 · filtros activos de la lista de una pantalla, por título de columna (p. ej. {Provincia:'Salta',Localidad:'Orán'}):
   así «Campaña WhatsApp» o «Exportar» pueden trabajar sólo con los clientes filtrados */
window.vbtFilters=scr=>{if(scr&&typeof curScreen!=='undefined'&&curScreen!==scr)return {};const out={};
 document.querySelectorAll('#view table').forEach(tb=>{if(!tb._vbt||!tb.dataset.vbk)return;const st=ST[tb.dataset.vbk];if(!st)return;Object.entries(st.f).forEach(([i,v])=>{const c=tb._vbt.C[+i];if(v&&c&&!(c.t in out))out[c.t]=v;});});return out;};
})();
