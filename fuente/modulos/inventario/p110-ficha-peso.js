/* ===== 2/1/2027 · Ficha del producto por peso =====
   Sólo si la unidad es Kg.; los demás productos no cambian.
   · «Datos y precio»: la balanza a la vista (PLU, tara y días para el vencimiento).
   · «Mayorista» en kilos: desde cuántos kilos, precio por kilo y total.
   · Pestaña «Etiqueta»: modelo, descripción, envasado, vencimiento y vista previa con un peso de ejemplo.
   · Vender → ticket con código: si el producto tiene su etiqueta elegida, sale con ella.
   · Diseñador: modelos y variables nuevas (peso, importe, envasado, vencimiento…).
   Dato: p.etq={t,d,env,vto,may,vd}. Nunca cambia precios ni PLU. Depende de p18, p5l y p78. */
(function(){
if(typeof A==='undefined'||typeof lbVars!=='function'||!window.vbEan||typeof pwRead!=='function')return;
/* ---------- modelos ---------- */
const MOD=[{k:'peso',name:'Producto pesado 58 × 40',w:58,h:40,media:{type:'roll'},els:()=>[
  lbEl({x:2,y:1.5,w:54,h:6.5,text:'{nombre_producto}',fs:13,bold:1,valign:'top'}),
  lbEl({x:2,y:8,w:54,h:5.5,text:'{texto_etiqueta}',fs:7,valign:'top'}),
  lbEl({type:'line',x:2,y:14,w:54,h:0.3}),
  lbEl({x:2,y:15,w:26,h:5,text:'{peso}',fs:11,bold:1}),
  lbEl({x:2,y:20,w:26,h:3.2,text:'{precio_por_kilo}',fs:7}),
  lbEl({x:28,y:15,w:28,h:8.2,text:'{importe}',fs:20,bold:1,align:'right'}),
  lbEl({x:2,y:23.6,w:27,h:3,text:'{envasado}',fs:6.5}),
  lbEl({x:29,y:23.6,w:27,h:3,text:'{vencimiento}',fs:6.5,bold:1,align:'right'}),
  lbEl({type:'barcode',x:9,y:27,w:40,h:9.3,text:'{codigo_balanza}'}),
  lbEl({x:2,y:36.6,w:54,h:2.6,text:'{comercio}',fs:5.5,align:'center'})]},
 {k:'pesog',name:'Producto pesado 60 × 60 (con más descripción)',w:60,h:60,media:{type:'roll'},els:()=>[
  lbEl({x:2,y:2,w:56,h:4,text:'{comercio}',fs:7.5,align:'center'}),
  lbEl({x:2,y:6.5,w:56,h:8,text:'{nombre_producto}',fs:15,bold:1,align:'center'}),
  lbEl({x:2,y:15,w:56,h:10,text:'{texto_etiqueta}',fs:7.5,align:'center',valign:'top'}),
  lbEl({type:'line',x:2,y:25.8,w:56,h:0.3}),
  lbEl({x:2,y:26.8,w:27,h:6,text:'{peso}',fs:13,bold:1}),
  lbEl({x:2,y:32.8,w:27,h:3.6,text:'{precio_por_kilo}',fs:8}),
  lbEl({x:29,y:26.8,w:29,h:9.6,text:'{importe}',fs:22,bold:1,align:'right'}),
  lbEl({x:2,y:37.3,w:28,h:3.6,text:'{envasado}',fs:7}),
  lbEl({x:30,y:37.3,w:28,h:3.6,text:'{vencimiento}',fs:7,bold:1,align:'right'}),
  lbEl({type:'barcode',x:8,y:42,w:44,h:15.5,text:'{codigo_balanza}'})]}];
LB_PRESETS.push(...MOD);
LB_VARS.push(['peso','Peso'],['importe','Importe (peso por precio)'],['precio_por_kilo','Precio por kilo usado'],['envasado','Fecha de envasado'],['vencimiento','Fecha de vencimiento'],['texto_etiqueta','Descripción de la etiqueta'],['codigo_balanza','Código con el peso']);
const RX=/\{(peso|importe|codigo_balanza)\}/,hechos={};
const mod=k=>hechos[k]||(hechos[k]=Object.assign(lbFromPreset(MOD.find(m=>m.k===k)||MOD[0]),{id:k}));
/* las plantillas propias (del diseñador) que usan el peso también se pueden elegir */
const propias=()=>((S.cfg.lbl||{}).tpls||[]).filter(t=>(t.els||[]).some(e=>RX.test(e.text||'')));
const tpl=id=>propias().find(t=>t.id===id)||mod(id);
/* ---------- datos ---------- */
const DEF={t:'peso',d:'',env:1,vto:0,may:0,vd:0};
const leeE=p=>Object.assign({},DEF,(p&&p.etq)||{});
const fmt=()=>{const L=typeof scaleLabelsCfg==='function'?scaleLabelsCfg():[],f=L.find(x=>x.mode==='peso')||{prefix:'20',pluLen:5};return{p:String(f.prefix),n:+f.pluLen||5};};
function precioKg(p,e,kg){if(!e.may||typeof wsPres!=='function'||!wsOn())return+p.price||0;const k=wsPres(p).filter(x=>x.qty<=kg).pop();return k?k.unit:+p.price||0;}
const fec=t=>dkey(t).split('-').reverse().join('/');
function datos(p,kg){const e=leeE(p),pk=precioKg(p,e,kg),F=fmt(),t=now();
 return{peso:kg.toFixed(3).replace('.',',')+' kg',importe:lbMoney(Math.round(kg*pk)),precio_por_kilo:lbMoney(pk)+' x kg',envasado:e.env?'Envasado '+fec(t):'',vencimiento:e.vto&&e.vd>0?'Vence '+fec(t+e.vd*864e5):'',texto_etiqueta:e.d||'',codigo_balanza:p.plu?vbEan.genScaleEAN13(F.p,p.plu,F.n,kg)||'':''};}
const VAC={peso:'',importe:'',precio_por_kilo:'',envasado:'',vencimiento:'',texto_etiqueta:'',codigo_balanza:''};
let KG=0,EJ=0;
{const _v=lbVars;lbVars=function(p){const o=_v.apply(this,arguments);try{
  if(KG>0)return Object.assign(o,datos(p,KG));
  if(EJ)return Object.assign(o,datos(Object.assign({},p,{plu:p.plu||'1',etq:Object.assign({},DEF,{d:'Descripción del producto',vto:1,vd:5},p.etq||{})}),1.25));
  return Object.assign(o,VAC);}catch(e){return Object.assign(o,VAC);}};}
/* en el lienzo del diseñador se ven con un peso de ejemplo; en una impresión común quedan vacías, nunca inventadas */
{const _h=lbHTML;lbHTML=function(t,p,edit){EJ=edit?1:0;try{return _h.apply(this,arguments);}finally{EJ=0;}};}
function html(p,kg){lbStyle();KG=kg;try{return lbHTML(tpl(leeE(p).t),p);}finally{KG=0;}}
function imprime(p,kg){try{const t=tpl(leeE(p).t);let h=$('#lb-host');if(!h){h=document.createElement('div');h.id='lb-host';h.setAttribute('aria-hidden','true');h.style.cssText='position:fixed;left:-20000px;top:0;visibility:hidden';document.body.append(h);}
 const sal=()=>{h.innerHTML=html(p,kg);lbFit(h);const c=h.innerHTML;h.innerHTML='';lbPrintDoc(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Etiqueta · ${esc(p.name)}</title><style>@page{size:${t.w}mm ${t.h}mm;margin:0}html,body{margin:0;padding:0;background:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}${LB_CSS}</style></head><body>${c}</body></html>`);};
 if(t.els.some(e=>e.type==='logo'))lbLogoReady(sal);else sal();return true;}catch(e){console.error('etiqueta de peso',e);return false;}}
window.ETQP={imprime,datos,html,mod:MOD.map(m=>m.k)};
/* ---------- ficha ---------- */
const num=s=>{const n=parseNum(String(s||''));return n>0?n:0;};
function ficha(w,p){const d=w.querySelector('.dlg.np.pr'),P=w._tabs;if(!d||!P||!P.d||d.dataset.peso)return;d.dataset.peso='1';
 const q=s=>d.querySelector(s),nav=q('.pr-tabs'),u=q('#pm-u'),col=q('.pr-col'),okb=q('.mf [data-m=ok]'),er=q('.merr');if(!nav||!u||!col||!okb)return;
 const E0=leeE(p),kg=()=>u.value==='kg';let visto=0;
 /* pestaña */
 const tb=document.createElement('button');tb.type='button';tb.id='pr-t-e';tb.dataset.prt='e';tb.setAttribute('role','tab');tb.setAttribute('aria-controls','pr-p-e');tb.setAttribute('aria-selected','false');tb.tabIndex=-1;tb.textContent='Etiqueta';
 const pe=document.createElement('div');pe.className='pr-p';pe.id='pr-p-e';pe.hidden=true;pe.setAttribute('role','tabpanel');pe.setAttribute('aria-labelledby','pr-t-e');
 const ops=MOD.map(m=>[m.k,m.name]).concat(propias().map(t=>[t.id,t.name+' (tuya)'])),sw=(id,on,t,x)=>`<label class="ep-s"><span><b>${t}</b><small id="${id}-x">${x}</small></span><input type="checkbox" class="bb-sw" id="${id}" ${on?'checked':''}></label>`;
 pe.innerHTML=`<div class="ep-g"><div class="ep-c"><label for="ep-t">Modelo</label><select id="ep-t">${ops.map(([k,n])=>`<option value="${esc(k)}" ${E0.t===k?'selected':''}>${esc(n)}</option>`).join('')}</select>
 <label for="ep-d">Descripción en la etiqueta</label><textarea id="ep-d" rows="2" maxlength="160" placeholder="Ej.: Novillo. Conservar entre 0 y 4 °C.">${esc(E0.d)}</textarea>
 ${sw('ep-env',E0.env,'Fecha de envasado','La del día en que se imprime.')}${sw('ep-vto',E0.vto,'Fecha de vencimiento','')}${q('#wp-box')?sw('ep-may',E0.may,'Precio mayorista según el peso','Usa la escala que alcance. Para pedidos mayoristas.'):''}</div>
 <div class="ep-v"><div class="ep-vt"><b>Vista previa</b><label for="ep-kg">Peso</label><span class="ep-k"><input id="ep-kg" inputmode="decimal" autocomplete="off" maxlength="7" value="1,250"><i>kg</i></span></div><div id="ep-pv" role="img" aria-label="Vista previa de la etiqueta"></div><p id="ep-av" class="sm" role="status"></p><button type="button" class="btn" id="ep-pr">🖨️ Imprimir etiqueta</button></div></div>`;
 d.querySelector('.mb').append(pe);
 /* días para el vencimiento, junto al PLU y la tara */
 const vd=document.createElement('div');vd.innerHTML=`<label for="pm-vd">Días para el vencimiento</label><input id="pm-vd" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="Ej.: 5" value="${E0.vd||''}"><div class="bb-msg" style="color:var(--mut)">Desde el envasado. Sale en la etiqueta.</div>`;
 /* un PLU cargado o sugerido no dispara nada acá: lo mira p5l */
 const actual=()=>({t:q('#ep-t').value,d:q('#ep-d').value.trim(),env:q('#ep-env').checked?1:0,vto:q('#ep-vto').checked?1:0,may:q('#ep-may')&&q('#ep-may').checked?1:0,vd:Math.round(num(vd.querySelector('input').value))});
 w._etq=()=>{if(!kg())return null;const e=actual();return visto||JSON.stringify(e)!==JSON.stringify(Object.assign({},DEF,E0))||(p&&p.etq)?e:null;};
 const escala=()=>[...d.querySelectorAll('[id^="wp-q-"]')].map(x=>({lv:x.id.slice(5),qty:num(x.value),unit:cents(val('wp-u-'+x.id.slice(5)))})).filter(k=>k.qty>0&&k.unit>0);
 const borr=()=>{const pr=cents(val('pm-f'));return Object.assign({},p||{id:'nuevo',rubro:val('pm-r'),sub:''},{name:val('pm-n').trim()||'Nombre del producto',price:pr>0?pr:0,plu:/^\d{1,5}$/.test(val('pm-plu').trim())?val('pm-plu').trim():'',unit:'kg',etq:actual()},q('#wp-box')?{pres:escala()}:{});};
 const pinta=()=>{if(pe.hidden)return;const x=borr(),e=x.etq,k=Math.min(99.999,num(val('ep-kg'))),pv=q('#ep-pv'),t=tpl(e.t),av=[];
  q('#ep-vto-x').textContent=e.vd>0?'A los '+e.vd+(e.vd===1?' día':' días')+': '+fec(now()+e.vd*864e5):'Falta cargar los días en «Datos y precio».';
  if(!x.plu)av.push('Sin PLU no sale el código de barras: cargalo en «Datos y precio».');if(!(x.price>0))av.push('Falta el precio por kilo.');if(!(k>0))av.push('Escribí el peso.');
  q('#ep-av').textContent=av.join(' ');q('#ep-pr').disabled=!(k>0&&x.price>0);
  const z=Math.max(.6,Math.min(2,(pv.clientWidth-2)/(t.w*LB_PX)));pv.innerHTML=`<div style="width:${t.w*LB_PX*z}px;height:${t.h*LB_PX*z}px"><div style="transform:scale(${z});transform-origin:0 0;width:${t.w}mm;height:${t.h}mm">${html(x,k||1)}</div></div>`;lbFit(pv);};
 /* lugar de la tarjeta de la balanza: a la vista si es por kilo; si no, donde siempre */
 const ubica=()=>{const c=q('.bb-card');if(!c)return;const pan=c.querySelector('.bb-pan');if(pan&&!pan.contains(vd))pan.append(vd);if(kg()){if(c.parentNode!==col){const g=q('#pm-f').closest('.np-g');g&&g.parentNode===col?g.before(c):col.append(c);}}else if(c.parentNode===col){let x=P.k.querySelector('.cd-pv');if(!x){x=document.createElement('div');x.className='cd-pv';P.k.append(x);}x.append(c);}};
 /* mayorista en kilos */
 const wp=q('#wp-box'),txt=(e,a)=>{if(!e)return;if(e.dataset.pu===undefined)e.dataset.pu=e.textContent;e.textContent=kg()?a:e.dataset.pu;};
 const may=()=>{if(!wp)return;wp.querySelectorAll('label[for^="wp-q-"]').forEach(l=>txt(l,'Desde cuántos kilos'));wp.querySelectorAll('label[for^="wp-u-"]').forEach(l=>txt(l,'Precio por kilo'));wp.querySelectorAll('label[for^="wp-t-"]').forEach(l=>txt(l,'Total'));
  wp.querySelectorAll('input[id^="wp-q-"]').forEach(i=>{i.placeholder=kg()?'Ej. 5':'Ej. 6';});wp.querySelectorAll('input[id^="wp-u-"]').forEach(i=>{i.placeholder=kg()?'Por kilo':'Por unidad';});wp.querySelectorAll('input[id^="wp-t-"]').forEach(i=>{i.placeholder=kg()?'Total':'Precio';});
  txt(wp.querySelector('label[for="wp-fl"]'),'Precio mínimo por kilo (opcional)');const mu=wp.querySelector('#wp-m-u');if(mu)txt(mu.previousElementSibling,'Por kilo');txt(wp.querySelector(':scope>p.sm.mut'),'Cargá desde cuántos kilos vale cada precio. Poné el precio por kilo o el total: el otro se completa solo. En Vender, al cliente mayorista se le cobra según los kilos que lleva. Lo que dejes vacío no se usa.');sub();};
 const sub=()=>{if(!wp||!kg())return;wp.querySelectorAll('[id^="wp-m-"]').forEach(s=>{const a=s.textContent,b=a.replace('1 unidad · ','1 kg · ').replace('menos que la unidad','menos que por kilo suelto');if(a!==b)s.textContent=b;});};
 const cambia=()=>{if(kg()){if(!tb.isConnected){nav.append(tb);P.e=pe;}}else if(tb.isConnected){if(!pe.hidden)w._tab('d');tb.remove();delete P.e;pe.hidden=true;}ubica();may();};
 new MutationObserver(ubica).observe(d.querySelector('.mb'),{childList:true,subtree:true});
 new MutationObserver(()=>{if(!pe.hidden){visto=1;pinta();}}).observe(pe,{attributes:true,attributeFilter:['hidden']});
 w.addEventListener('change',ev=>{if(ev.target===u)cambia();else pinta();});w.addEventListener('input',ev=>{sub();pinta();});
 /* los botones de p5l cambian la unidad o el PLU por código */
 u.addEventListener('change',cambia);q('#ep-pr').addEventListener('click',()=>{const x=borr(),k=num(val('ep-kg'));if(k>0&&imprime(x,k))audit('ETIQUETA_PESO',x.name+' · '+numAR(k,3)+' Kg.');});
 /* mensajes: en kilos, y mostrando la pestaña donde está el dato */
 let ult='',tab='';if(er)new MutationObserver(()=>{const a=er.textContent;if(!a||!kg())return;if(a===ult){if(tab)w._tab(tab);return;}
  const nv=wp&&[...wp.querySelectorAll('.wplv .row>b')].map(b=>b.textContent).some(n=>n&&a.startsWith(n));tab=/días para el vencimiento/i.test(a)?'d':/PLU/.test(a)?'d':nv||/piso de precio/i.test(a)?'w':'';
  ult=a.replace('indicá cuántas unidades trae','indicá desde cuántos kilos').replace('traen la misma cantidad de unidades','empiezan en los mismos kilos').replace('el precio de la unidad','el precio por kilo').replace('de la presentación o por unidad','por kilo o el total').replace(/por unidad/g,'por kilo').replace(/ u\)/g,' kg)');if(tab)w._tab(tab);if(ult!==a)er.textContent=ult;}).observe(er,{childList:true,characterData:true,subtree:true});
 okb.addEventListener('click',ev=>{if(!kg())return;const r=vd.querySelector('input').value.trim(),e=actual();let m='';if(r&&!(/^\d{1,3}$/.test(r)&&e.vd>=1))m='Los días para el vencimiento van de 1 a 999.';else if(e.vto&&!e.vd)m='Para imprimir el vencimiento, cargá los días para el vencimiento.';if(m){ev.stopImmediatePropagation();ev.preventDefault();ult='';w._err(m);const i=vd.querySelector('input');setTimeout(()=>i.focus(),30);}},true);
 cambia();}
{const _r=pwRead;pwRead=function(w,p){const o=_r.apply(this,arguments);try{const e=w&&w._etq&&w._etq();if(e&&JSON.stringify(e)!==JSON.stringify((p&&p.etq)||0)){o.etq=e;audit('ETIQUETA_PRODUCTO',val('pm-n').trim()+(e.vd?' · vence a los '+e.vd+' días':''));}}catch(x){console.error('etiqueta de peso',x);}return o;};}
{const _p=A.pedit;A.pedit=function(e){const r=_p.apply(this,arguments);try{const w=$$('#modal-root .ov').pop(),id=e&&e.dataset&&e.dataset.id;if(w&&w._tabs)ficha(w,id?prod(id)||null:null);}catch(x){console.error('producto: peso',x);}return r;};}
/* Inventario: la columna mayorista también en kilos */
if(typeof wsInvTd==='function'){const _t=wsInvTd;wsInvTd=function(p){const h=_t.apply(this,arguments);return p&&p.unit==='kg'?h.replace('<div>Unidad <b>','<div>Por kilo <b>').replace(/ c\/u\)/g,' x kg)'):h;};}
const s=document.createElement('style');s.id='ep-css';s.textContent=`.pr-col>.bb-card{margin:.8rem 0 0;border:0;border-top:1px solid var(--line);border-radius:0;padding:.8rem 0 0}.pr-col>.bb-card .bb-h{display:none}.pr-col>.bb-card.on .bb-pan{margin:0;padding:0;border:0}.pr-col>.bb-card+.np-g{margin-top:.8rem;padding-top:.8rem;border-top:1px solid var(--line)}.pr-col>.bb-card .bb-pan{grid-template-columns:repeat(3,minmax(0,1fr))}.bb-card.on .bb-pan{max-height:none}
.ep-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:1.4rem;align-items:start}.ep-c>label:not(.ep-s){display:block;margin:0 0 .25rem}.ep-c select,.ep-c textarea{width:100%;margin-bottom:.8rem;box-sizing:border-box}.ep-s{display:flex!important;align-items:center;gap:1rem;padding:.7rem 0;margin:0!important;border-top:1px solid var(--line);cursor:pointer}.ep-s>span{flex:1;min-width:0}.ep-s small{display:block;font-weight:400;color:var(--mut);font-size:.84rem;line-height:1.35}
.ep-v{border:1px solid var(--line);border-radius:14px;padding:.9rem;background:color-mix(in srgb,var(--line) 30%,var(--card))}.ep-vt{display:flex;align-items:center;gap:.6rem;margin-bottom:.8rem;flex-wrap:wrap}.ep-vt b{flex:1}.ep-vt label{margin:0;font-size:.84rem;color:var(--mut)}.ep-k{display:inline-flex;align-items:center;gap:.35rem}.ep-k input{width:5.2rem;text-align:right;margin:0}.ep-k i{font-style:normal;color:var(--mut)}#ep-pv{display:grid;justify-content:center;overflow:hidden}#ep-pv>div{background:#fff;border-radius:4px;box-shadow:0 2px 12px rgba(0,0,0,.2);overflow:hidden}#ep-av{margin:.7rem 0 0;color:#b4520b}#ep-av:empty{display:none}:root[data-theme=dark] #ep-av{color:#ffb070}#ep-pr{width:100%;justify-content:center;margin-top:.8rem}
@media(max-width:760px){.ep-g{grid-template-columns:minmax(0,1fr);gap:1rem}.ep-v{order:-1}.pr-col>.bb-card .bb-pan{grid-template-columns:1fr 1fr}.pr-col>.bb-card .bb-plu{grid-column:1/-1}}`;document.head.appendChild(s);
})();
