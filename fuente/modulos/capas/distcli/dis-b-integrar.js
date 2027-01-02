/* ===== dis-b · Capa DISTCLI · integración (acento propio, sección, inicio por usuario) y, en Repuestos T, «Buscar por moto» (V27.84) =====
   Buscar por moto: marca → modelo (de las compatibilidades cargadas en cada artículo), texto libre por artículo, código de fábrica o
   alternativo; stock, precio, precio por caja y «A Vender». Cada artículo se edita con «Códigos y motos» (código de fábrica, alternativo
   y modelos compatibles). La misma búsqueda por modelo y código funciona en Vender, en Inventario y en la tienda online. */
(function(){if(typeof isDisBuild!=='function'||!isDisBuild()||!window.VBR||!window.DISCLI)return;
const V=window.VBR,E=V.esc,K=window.DISCLI,X=K.X;
try{Object.assign(IC,{moto:'M5 17a3 3 0 1 0 0-.01M19 17a3 3 0 1 0 0-.01M8 17h7l-3-7h4l3 7M10 10H6l-1 3'});}catch(e){}
const MIAS=K.MOTO?['motobus']:[];
V.integrar({sec:K.MOTO?'Repuestos':'Distribución',pantallas:MIAS,extra:[],acento:X.acc,emo:{motobus:'🏍️'},desc:{motobus:'Repuestos por marca y modelo de moto, código de fábrica o alternativo; stock y precio por caja.'},
 nav:[],home:u=>u&&u.role==='preventista'?'preventa':u&&u.role==='deposito'?'pedidosv':u&&u.role==='repartidor'?'copiloto':''});
/* Membranas Salta (2/1/2027): naranja y negro de su logo. Sobre el naranja va texto negro (contraste 7:1); los textos en color usan un naranja más oscuro. */
if(!K.MOTO)document.head.appendChild(Object.assign(document.createElement('style'),{id:'dis-marca',textContent:`html html,html{--dis-on:#140800}html:root{--gold-ink:#B84300!important}html[data-theme=dark]:root{--gold-ink:#FF9A4D!important}
html .lgin,html[data-theme] .lgin{--lg-ac:#FF6B00!important;--lg-ac2:#E85F00!important;--lg-on:#140800!important}html[data-theme=light] .lgin .lg-back,html[data-theme=light] .lgin .lg-link,html[data-theme=light] .lgin button[class*=link]{color:#B84300!important}html .btn.gold,html .fk.gold,html .fk.gold small,html[data-theme=dark] .btn.gold,html[data-theme=dark] .fk.gold,html[data-theme=dark] .fk.gold small,html #side a.on,html #side a.on *,html .ux-pos-btn,html .ux-pos-btn *,html .vb2-rib .vb2-go{color:#140800!important}`}));
if(!K.MOTO)return;
const F={marca:'',modelo:'',q:''};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const motos=()=>{const m=new Map();(S.products||[]).forEach(p=>(p.motos||[]).forEach(([a,b])=>{if(!m.has(a))m.set(a,new Set());m.get(a).add(b);}));return m;};
function lista(){const q=norm(F.q).split(' ').filter(Boolean);return (S.products||[]).filter(p=>p.active!==false&&!p.archived).filter(p=>{
 if(F.marca&&!(p.motos||[]).some(([a,b])=>a===F.marca&&(!F.modelo||b===F.modelo)))return false;
 if(!q.length)return true;const h=norm([p.name,p.sub,p.cod,p.alt,p.compat,p.barcode].join(' '));return q.every(w=>h.includes(w));});}
reg('motobus','Buscar por moto','moto','sell',()=>{const M=motos();const marcas=[...M.keys()].sort((a,b)=>a.localeCompare(b,'es'));const mods=F.marca&&M.get(F.marca)?[...M.get(F.marca)].sort((a,b)=>a.localeCompare(b,'es')):[];
 const L=lista();const cmp=p=>{const L=(p.motos||[]).map(m=>m.join(' '));if(!L.length)return 'Sin modelos cargados';const f=F.marca?L.filter(x=>x.startsWith(F.marca+' ')).concat(L.filter(x=>!x.startsWith(F.marca+' '))):L;return f.slice(0,5).join(' · ')+(L.length>5?' y '+(L.length-5)+' más':'');};const caja=p=>(p.pres||[]).length?(p.pres.map(x=>x.qty+' u: '+money(x.unit)).join(' · ')):'';
 return `<div class="row"><h1 class="sp">Buscar por moto</h1><span class="sm mut">${L.length} artículo${L.length===1?'':'s'}</span></div>
 <div class="card"><div class="grid g3"><div><label for="mb-ma">Marca</label><select id="mb-ma"><option value="">Todas</option>${marcas.map(m=>`<option ${m===F.marca?'selected':''}>${E(m)}</option>`).join('')}</select></div>
 <div><label for="mb-mo">Modelo</label><select id="mb-mo" ${F.marca?'':'disabled'}><option value="">${F.marca?'Todos los modelos':'Elegí la marca'}</option>${mods.map(m=>`<option ${m===F.modelo?'selected':''}>${E(m)}</option>`).join('')}</select></div>
 <div><label for="mb-q">Artículo o código</label><input id="mb-q" value="${E(F.q)}" placeholder="Ej.: kit, pastillas, HF113, 06455…" autocomplete="off"></div></div></div>
 <div class="card" style="margin-top:1rem"><div class="tw"><table><thead><tr><th>Código</th><th>Alternativo</th><th>Artículo</th><th>Compatible con</th><th class="r">Stock</th><th class="r">Precio</th><th></th></tr></thead><tbody>
 ${L.slice(0,200).map(p=>`<tr><td><b>${E(p.cod||'—')}</b></td><td>${E(p.alt||'—')}</td><td>${E(p.name)}${p.sub?` <span class="sm mut">${E(p.sub)}</span>`:''}</td><td class="sm" title="${E(p.compat||'')}">${E(cmp(p))}</td>
  <td class="r ${p.stock<=0?'neg':''}">${p.stock}</td><td class="r"><b>${money(p.price)}</b>${caja(p)?`<div class="sm mut">${E(caja(p))}</div>`:''}</td>
  <td class="r" style="white-space:nowrap"><button class="btn sm gold" data-act="mbVender" data-id="${E(p.id)}">A Vender</button>${can('edit_products')?` <button class="btn sm" data-act="mbEdit" data-id="${E(p.id)}">Códigos y motos</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="mut">No hay artículos para esa búsqueda.</td></tr>'}
 </tbody></table></div><p class="sm mut">La búsqueda por modelo y por código también funciona en Vender, en Inventario y en la tienda online.</p></div>`;},
 ()=>{const ma=$('#mb-ma'),mo=$('#mb-mo'),q=$('#mb-q');if(ma)ma.addEventListener('change',()=>{F.marca=ma.value;F.modelo='';rerender();});if(mo)mo.addEventListener('change',()=>{F.modelo=mo.value;rerender();});
  if(q)q.addEventListener('input',()=>{F.q=q.value;const p=q.selectionStart;rerender();const n=$('#mb-q');if(n){n.focus();n.setSelectionRange(p,p);}});});
A.mbVender=el=>{const p=prod(el.dataset.id);if(!p)return;const L=pos.lines.find(l=>l.pid===p.id);if(L)L.qty+=1;else pos.lines.push({pid:p.id,name:pfull(p),rubro:p.rubro,qty:1,price:p.price,cost:p.cost,unit:p.unit,list:p.price});pos.sel=pos.lines.length-1;go('vender');toast(p.name+' en Vender');};
A.mbEdit=el=>{const p=prod(el.dataset.id);if(!p||!can('edit_products'))return;
 const w=modal('Códigos y motos · '+p.name,`<div class="grid g2"><div><label for="mb-cod">Código de fábrica</label><input id="mb-cod" maxlength="40" value="${E(p.cod||'')}"></div><div><label for="mb-alt">Código alternativo</label><input id="mb-alt" maxlength="40" value="${E(p.alt||'')}"></div></div>
  <label for="mb-mot">Motos compatibles (una por renglón: marca y modelo, p. ej. «Honda CG 150 Titan»)</label><textarea id="mb-mot" rows="7">${E((p.motos||[]).map(m=>m.join(' ')).join('\n'))}</textarea>`,
  {okText:'Guardar',onOk:()=>{const cod=w.querySelector('#mb-cod').value.replace(/[<>]/g,'').trim(),alt=w.querySelector('#mb-alt').value.replace(/[<>]/g,'').trim();
   const ms=w.querySelector('#mb-mot').value.split('\n').map(x=>x.replace(/[<>]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,60).map(x=>{const i=x.indexOf(' ');return i>0?[x.slice(0,i),x.slice(i+1)]:[x,''];});
   p.cod=cod;p.alt=alt;p.motos=ms;p.compat=ms.map(m=>m.join(' ').trim()).join(' · ');p.desc=[cod?'Cód. '+cod:'',alt?'Alt. '+alt:'',p.compat?'Para: '+p.compat:''].filter(Boolean).join(' · ');
   audit('REPUESTO_COMPAT',p.name+' · '+ms.length+' modelos');save();try{if(typeof pubReload==='function')pubReload();}catch(e){}rerender();toast('Guardado');}});};
})();
