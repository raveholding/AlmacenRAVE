/* ===== obr-a · Capa OBRAS · calculadora de materiales (02/01/2027) · pedido del dueño de VB para Membranas Salta y Corralón / Ferretería =====
   Una sola calculadora para los rubros de construcción: membrana asfáltica (mismas cantidades que el calculador público de Ormiflex), membrana líquida,
   techo de chapa, paredes, revoque, hormigón y contrapiso, carpeta, pisos y pintura.
   · Primero calcula lo que hace falta (litros, kilos, m², unidades) y después busca en los productos del negocio cuántos envases son: lee el contenido del
     nombre o la presentación («18 L», «25 kg», «rollo 10 m²») y propone el que sale menos. Se puede elegir otro.
   · Si el negocio no tiene el producto, el renglón queda igual con su cantidad: sirve para pedirlo o cotizarlo.
   · Rendimientos editables por el administrador (S.cfg.calcR). Todo es orientativo.
   window.OBRC = {K,calc,html,leer,…} lo usa también el presupuesto de obra (obr-c). window.corrCalc queda para el asistente del corralón. */
(function(){if(!window.VBR)return;
const E=VBR.esc,r3=n=>Math.round(n*1000)/1000,up=n=>Math.ceil(n-1e-6),nq=(n,d)=>Number(n).toLocaleString('es-AR',{maximumFractionDigits:d==null?2:d});
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* rendimientos: [valor, qué es] */
const R0={imp:[.3,'Imprimación o pintura asfáltica: litros por m² y mano'],des:[20,'Membrana: % de más por uniones y recortes'],alu:[.01,'Pintura de aluminio en las uniones: litros por m²'],liq:[1,'Membrana líquida: kilos por m² (base diluida y 3 manos)'],
 tra:[1,'Protección transitable sobre membrana: kilos por m²'],hor:[350,'Hormigón: kilos de cemento por m³'],hoa:[.5,'Hormigón: m³ de arena por m³'],hop:[.7,'Hormigón: m³ de piedra por m³'],
 car:[450,'Carpeta: kilos de cemento por m³'],mez:[270,'Mezcla de pared o revoque: kilos de cemento de albañilería por m³'],pin:[10,'Látex: m² por litro y mano'],peg:[5.555,'Pegamento para cerámicos: kilos por m²'],tor:[6,'Techo de chapa: tornillos por m²'],sol:[15,'Techo de chapa: centímetros de solape']};
const r=k=>{const v=S&&S.cfg&&S.cfg.calcR&&+S.cfg.calcR[k];return v>0?v:R0[k][0];};

/* materiales: cómo reconocer el producto del negocio. pref = ids conocidos (corralón de ejemplo) */
const cont={L:/(\d+(?:[.,]\d+)?) ?(?:l|lt|lts|litros?)\b/,kg:/(\d+(?:[.,]\d+)?) ?(?:kg|kgs|kilos?)\b/,m2:/(\d+(?:[.,]\d+)?) ?m(?:2|²|ts2| cuadrados)/,ml:/(\d+(?:[.,]\d+)?) ?m(?:ts?|etros?)?\b(?! ?[2²3³])/,cj:/(?:x|por) ?(\d{2,})\b/};
const MAT={
 imp:{t:'Imprimación o pintura asfáltica',u:'L',si:/imprima|pintura asf|asfaltica (?:de )?base|base (?:asf|para memb)/,no:/alumin|cinta|masilla/},
 malu:{env:'rollo de 10 m²',t:'Membrana asfáltica con aluminio',u:'m2',def:10,si:/membrana.*alumin/,no:/liquida|autoadh|cinta|pintura/},
 mgeo:{env:'rollo de 10 m²',t:'Membrana asfáltica con geotextil expuesto (transitable)',u:'m2',def:10,si:/membrana.*geotex/,no:/liquida|interno|cinta/},
 mint:{env:'rollo de 10 m²',t:'Membrana asfáltica con geotextil interno o polietileno',u:'m2',def:10,si:/membrana.*(?:lisa|bajo|interno|polieti)/,no:/liquida|cinta|alumin/},
 palu:{t:'Pintura asfáltica de aluminio',u:'L',si:/pintura.*alumin|aluminizad|asfaltica de alumin/,no:/membrana|cinta/},
 mliq:{t:'Membrana líquida',u:'kg',si:/membrana liquida/,no:/transparente|poliuret/},
 malla:{env:'rollo de 50 m²',t:'Malla o venda de refuerzo',u:'m2',def:50,si:/malla.*(?:refuerzo|poliester|vidrio)|(?:tela|venda).*refuerzo|manto de refuerzo/},
 chapa:{env:'chapa de 3,05 m',t:'Chapa acanalada',u:'ml',def:3.05,si:/\bchapa (?:acanal|trapez|galvan)/,no:/babeta|cenefa|tornillo/},
 torn:{t:'Tornillos autoperforantes con arandela',u:'cj',def:1,si:/tornillos? autoperf/},
 ais:{env:'rollo de 20 m²',t:'Aislante para techo',u:'m2',def:20,si:/aislante|isolant|espuma aluminiz/},
 cem:{env:'bolsa de 50 kg',t:'Cemento portland',u:'kg',def:50,pref:['cem-50'],si:/cemento (?:portland|normal|gris)|^cemento\b(?!.*alba)/,no:/alban/},
 alb:{env:'bolsa de 40 kg',t:'Cemento de albañilería',u:'kg',def:40,pref:['cem-alb'],si:/cemento de alban|plasticor|hercal/},
 cal:{env:'bolsa de 25 kg',t:'Cal hidratada',u:'kg',def:25,pref:['cal-25'],si:/\bcal (?:hidrat|aerea|viva|comun)/},
 are:{t:'Arena',u:'m3',pref:['ari-are'],si:/\barena\b/},pie:{t:'Piedra partida',u:'m3',pref:['ari-gru'],si:/piedra partida|\bgranza\b/},
 lhue:{t:'Ladrillo hueco 12 × 18 × 33',u:'u',pref:['lad-hue'],si:/ladrillo hueco/},lcom:{t:'Ladrillo común',u:'u',pref:['lad-com'],si:/ladrillo comun/},blo:{t:'Bloque de cemento 20 × 20 × 40',u:'u',pref:['blo-cem'],si:/bloque de (?:cemento|hormigon)/},
 peg:{env:'bolsa de 25 kg',t:'Pegamento para cerámicos',u:'kg',def:25,pref:['peg-25'],si:/pegamento.*ceram|adhesivo.*(?:ceram|porcel)/},pas:{t:'Pastina',u:'kg',def:1,pref:['pas-1'],si:/\bpastina\b/},
 lat:{env:'balde de 20 L',t:'Látex',u:'L',def:20,pref:['pin-lat'],si:/\blatex\b|pintura (?:interior|exterior)/,no:/rodillo/},hid:{env:'bidón de 10 L',t:'Hidrófugo',u:'L',def:10,pref:['imp-hid'],si:/hidrofugo/}};
const UT={L:'L',kg:'kg',m2:'m²',m3:'m³',ml:'m',u:'u',cj:'u'};
const txt=p=>fold(p.name+' '+(p.sub||''));
function contiene(p,m){if(m.u==='u'||m.u==='m3')return 1;if(p.corrCaja&&m.u==='m2')return p.corrCaja;const t=txt(p),x=t.match(cont[m.u]);let v=x?+x[1].replace(',','.'):0;
 if(m.u==='m2'&&!v){const y=t.match(/(\d+(?:[.,]\d+)?) ?m? ?x ?(\d+(?:[.,]\d+)?) ?m\b/);if(y)v=+y[1].replace(',','.')*+y[2].replace(',','.');}return v>0?v:(m.def||1);}
const cands=k=>{const m=MAT[k],P=(S.products||[]).filter(p=>p.active!==false&&!p.archived&&!p.vbrSvc&&p.price>0);const f=(m.pref||[]).map(id=>P.find(p=>p.id===id)).filter(Boolean);if(f.length)return f;
 return P.filter(p=>{const t=txt(p);return m.si.test(t)&&!(m.no&&m.no.test(t));});};
/* x={k,need,por,nota,min}: cuántas unidades de venta son */
function unidades(x,p){const m=MAT[x.k];if(m.u==='m3')return r3(up(x.need*10)/10);const c=p?contiene(p,m):1;return x.por?x.por(c):up(x.need/c);}
function resuelve(x){const m=MAT[x.k];let C=x.pid?[prod(x.pid)].filter(Boolean):cands(x.k);if(C.length>1){const g=p=>unidades(x,p)*p.price,s=p=>p.stock>0?0:1;C=C.slice().sort((a,b)=>s(a)-s(b)||g(a)-g(b));}
 const p=C[0];return{k:x.k,pid:p?p.id:'',t:p?pfull(p):m.t+(m.env?' ('+m.env+')':''),q:p?unidades(x,p):x.por?x.por(m.def||1):m.env?up(x.need/m.def):m.u==='m3'?r3(up(x.need*10)/10):m.u==='u'?up(x.need):r3(up(x.need*100)/100),u:p||m.env?'u':UT[m.u],need:x.need,nu:UT[m.u],p:p?p.price:0,nota:x.nota||'',op:C.slice(0,12).map(z=>z.id),x};}
const ud=p=>p.corrUM?VBR_UM(p):'u';const VBR_UM=p=>window.CORR?CORR.umTxt(p):'u';

/* cálculos: campos [id, texto, valor, opciones o tipo] */
const m2=v=>['m2',v||'Superficie en m²','',''];
const K={
 membrana:{ic:'🧻',t:'Membrana asfáltica',d:'Imprimación, rollos y terminación según el uso de la superficie',f:[['sup','Superficie','sin',[['sin','Expuesta, sin tránsito (con aluminio)'],['con','Expuesta, con tránsito (geotextil expuesto)'],['bajo','No expuesta o bajo piso']]],m2(),['man','Manos de imprimación','1',[['1','1 mano'],['2','2 manos (recomendado)']]]],
  c:v=>{const L=[{k:'imp',need:v.m2*r('imp')*v.man,nota:nq(r('imp'))+' L por m² y mano'},{k:v.sup==='con'?'mgeo':v.sup==='bajo'?'mint':'malu',need:v.m2*(1+r('des')/100),nota:'Rollos con '+nq(r('des'))+' % más por uniones y recortes'}];
   L.push(v.sup==='con'?{k:'mliq',need:v.m2*r('tra'),nota:'Protección: base diluida y 3 manos'}:v.sup==='bajo'?{k:'imp',need:v.m2*r('imp')*v.man,nota:'Protección sobre la membrana'}:{k:'palu',need:v.m2*r('alu'),nota:'Protección de las uniones'});return L;}},
 liquida:{ic:'🪣',t:'Membrana líquida',d:'Kilos totales con base diluida y 3 manos, y malla de refuerzo',f:[m2(),['mal','Malla de refuerzo','si',[['si','En toda la superficie'],['no','Sin malla']]]],c:v=>[{k:'mliq',need:v.m2*r('liq'),nota:nq(r('liq'))+' kg por m²'}].concat(v.mal==='si'?[{k:'malla',need:v.m2*1.1,nota:'10 % más por solapes'}]:[])},
 techo:{ic:'🏠',t:'Techo de chapa',d:'Chapas, tornillos y aislante',f:[['an','Ancho del techo (m)','',''],['la','Largo de la caída (m)','',''],['ais','Aislante','si',[['si','Con aislante'],['no','Sin aislante']]]],ok:v=>v.an>0&&v.la>0,
  c:v=>{const s=r('sol')/100,a=v.an*v.la,por=c=>up(v.an/1)*(v.la<=c?1:up((v.la-s)/(c-s)));return[{k:'chapa',need:a,por,nota:'Ancho útil 1 m, solape de '+nq(r('sol'))+' cm'},{k:'torn',need:a*r('tor'),nota:nq(up(a*r('tor')),0)+' tornillos'}].concat(v.ais==='si'?[{k:'ais',need:a*1.1,nota:'10 % más por solapes'}]:[]);}},
 muro:{ic:'🧱',t:'Pared',d:'Ladrillos o bloques, cemento de albañilería, cal y arena',f:[m2('m² de pared (sin aberturas)'),['lad','Con qué','hue',[['hue','Ladrillo hueco de 12'],['com','Ladrillo común de 15 cm'],['blo','Bloque de cemento de 20']]]],
  c:v=>{const[k,n,z]={hue:['lhue',16,.03],com:['lcom',60,.045],blo:['blo',12.5,.015]}[v.lad||'hue'],L=[{k,need:v.m2*n*1.05,nota:nq(n)+' por m² + 5 %'}];
   if(k==='lhue')L.push({k:'alb',need:v.m2*8,nota:'1 bolsa cada 5 m²'},{k:'cal',need:v.m2*25/6,nota:'1 bolsa cada 6 m²'});else L.push({k:'alb',need:v.m2*z*r('mez'),nota:nq(z*r('mez'),1)+' kg por m²'});L.push({k:'are',need:v.m2*z,nota:nq(z,3)+' m³ por m²'});return L;}},
 revoque:{ic:'🧽',t:'Revoque',d:'Cemento de albañilería y arena según el espesor',f:[m2(),['esp','Espesor en cm','2','']],c:v=>{const z=v.m2*(v.esp||2)/100;return[{k:'alb',need:z*r('mez'),nota:nq(z)+' m³ de mezcla'},{k:'are',need:z*1.05,nota:'1,05 m³ por m³ de mezcla'}];}},
 hormigon:{ic:'🏗️',t:'Hormigón y contrapiso',d:'Cemento, arena y piedra (dosaje 1:3:3)',f:[['m3','m³ de hormigón','',''],['m2','o bien m²','',''],['esp','y espesor en cm','10','']],ok:v=>v.m3>0||v.m2>0,
  c:v=>{const z=v.m3>0?v.m3:v.m2*(v.esp||10)/100;return[{k:'cem',need:z*r('hor'),nota:nq(r('hor')/50,1)+' bolsas de 50 kg por m³'},{k:'are',need:z*r('hoa'),nota:nq(r('hoa'))+' m³ por m³'},{k:'pie',need:z*r('hop'),nota:nq(r('hop'))+' m³ por m³'}];}},
 carpeta:{ic:'📐',t:'Carpeta',d:'Cemento, arena e hidrófugo (1:3)',f:[m2(),['esp','Espesor en cm','3','']],c:v=>{const z=v.m2*(v.esp||3)/100;return[{k:'cem',need:z*r('car'),nota:nq(z)+' m³ de mezcla'},{k:'are',need:z*1.05,nota:'1,05 m³ por m³'},{k:'hid',need:z*r('car')/50*.5,nota:'Medio litro por bolsa de 50 kg'}];}},
 piso:{ic:'🔲',t:'Piso o revestimiento',d:'Cajas enteras, pegamento y pastina',f:[['pid','Material','','piso'],m2('m² a cubrir'),['desp','Desperdicio %','10','']],
  c:v=>{const p=v.pid&&prod(v.pid)||(prod('cer-45')),L=[];if(p&&p.corrCaja){const c=up(v.m2*(1+v.desp/100)/p.corrCaja);L.push({k:'piso',pid:p.id,fijo:r3(c*p.corrCaja),need:v.m2*(1+v.desp/100),nota:c+' caja(s) de '+nq(p.corrCaja)+' m²'});}else L.push({k:'piso',pid:p?p.id:'',need:v.m2*(1+v.desp/100),nota:'Con '+nq(v.desp)+' % de desperdicio'});
   return L.concat([{k:'peg',need:v.m2*r('peg'),nota:'1 bolsa cada 4,5 m²'},{k:'pas',need:v.m2/8,nota:'1 kg cada 8 m²'}]);}},
 pintura:{ic:'🎨',t:'Pintura',d:'Látex según m² y manos',f:[m2('m² a pintar'),['manos','Manos','2','']],c:v=>{const l=v.m2*(v.manos||1)/r('pin');return[{k:'lat',need:l,nota:nq(l,1)+' L ('+nq(r('pin'))+' m² por litro y mano)'}];}}};
MAT.piso={t:'Piso o revestimiento',u:'m2',def:1,si:/porcelanat|ceramic|revestimiento de pared/};
const pisos=()=>{const A=(S.products||[]).filter(p=>p.active!==false&&p.corrCaja);return A.length?A:cands('piso').filter(p=>!/pegamento|adhesivo|pastina/.test(txt(p)));};
function calc(k,v){const c=K[k];if(!c)return[];return c.c(v).filter(x=>x.need>0).map(x=>{const o=resuelve(x);if(x.fijo)o.q=x.fijo;return o;}).filter(x=>x.q>0);}
window.corrCalc=(k,v)=>calc(k,Object.assign({man:1,sup:'sin',lad:'hue',desp:10,manos:2},v)).filter(x=>x.pid).map(x=>({pid:x.pid,qty:x.q,nota:x.nota}));
const orden=()=>{const o=Object.keys(K);return window.CORR?['piso','hormigon','muro','pintura','membrana','liquida','techo','revoque','carpeta'].filter(x=>K[x]):o;};

/* ---------- pantalla y ventana comparten el formulario ---------- */
const U={k:'',v:{},R:null};
const campos=()=>{const c=K[U.k],v=U.v[U.k]||{};return`<div class="grid g3">${c.f.map(([id,t,d,o])=>{const x=v[id]!==undefined?v[id]:d;if(o==='piso'){const P=pisos();return P.length?`<div><label for="cc-pid">${E(t)}</label><select id="cc-pid">${P.map(p=>`<option value="${E(p.id)}" ${p.id===x?'selected':''}>${E(p.name)}${p.corrCaja?' (caja '+nq(p.corrCaja)+' m²)':''}</option>`).join('')}</select></div>`:'';}
  return`<div><label for="cc-${id}">${E(t)}</label>${Array.isArray(o)?`<select id="cc-${id}">${o.map(([a,b])=>`<option value="${a}" ${a===x?'selected':''}>${E(b)}</option>`).join('')}</select>`:`<input id="cc-${id}" inputmode="decimal" autocomplete="off" value="${E(x)}">`}</div>`;}).join('')}</div>`;};
function leer(raiz){const c=K[U.k],v=U.v[U.k]=U.v[U.k]||{},o={};c.f.forEach(([id,,d,t])=>{const e=raiz.querySelector('#cc-'+id);if(!e)return;v[id]=e.value;o[id]=Array.isArray(t)||t==='piso'?(id==='man'?+e.value:e.value):parseFloat(String(e.value).replace(',','.'))||0;});return o;}
const cant=x=>{const p=x.pid&&prod(x.pid);if(!p)return nq(x.q)+' '+x.u;return p.corrUM&&window.CORR?nq(x.q,CORR.FRAC(p)?2:0)+' '+(CORR.umOf(p)==='u'?'u':CORR.umTxt(p)+(x.q!==1&&!CORR.FRAC(p)?'s':'')):nq(x.q)+' u';};
const tabla=()=>{const L=U.R;if(!L)return'';if(!L.length)return'<p class="warnbox">No pude hacer la cuenta con esos datos.</p>';const tot=L.reduce((a,x)=>a+Math.round(x.q*x.p),0),sin=L.filter(x=>!x.pid).length;
 return`<div class="tw" style="margin-top:.8rem"><table data-vbt-off data-nosort><thead><tr><th>Material</th><th class="r">Hace falta</th><th class="r">Llevar</th><th>Cómo se calculó</th><th class="r">Importe</th></tr></thead><tbody>${L.map((x,i)=>`<tr><td>${x.op.length>1?`<select data-cc-op="${i}" aria-label="Producto">${x.op.map(id=>`<option value="${E(id)}" ${id===x.pid?'selected':''}>${E(pfull(prod(id)))}</option>`).join('')}</select>`:E(x.t)}${x.pid?(prod(x.pid).stock<x.q?' <span class="tag warn">hay '+nq(Math.max(0,prod(x.pid).stock))+'</span>':''):' <span class="tag">sin cargar en Productos</span>'}</td><td class="r sm">${nq(x.need)} ${x.nu}</td><td class="r"><b>${cant(x)}</b></td><td class="sm mut">${E(x.nota)}</td><td class="r">${x.p?money(Math.round(x.q*x.p)):'—'}</td></tr>`).join('')}
 <tr><td colspan="4"><b>Total de lista</b></td><td class="r"><b>${money(tot)}</b></td></tr></tbody></table></div><p class="sm mut">Cálculo orientativo: confirmalo con las medidas reales y las indicaciones del fabricante.${sin?' Lo que no está en Productos no suma al total.':''}</p>`;};
const chips=()=>`<div class="ux-tabs ob-k" role="tablist">${orden().map(k=>`<a role="tab" tabindex="0" data-act="corrCalcTab" data-k="${k}" aria-selected="${k===U.k}" class="${k===U.k?'on':''}">${K[k].ic} ${E(K[k].t)}</a>`).join('')}</div>`;
const html=()=>{if(!K[U.k])U.k=orden()[0];return`${chips()}<p class="sm mut">${E(K[U.k].d)}.</p>${campos()}<div class="row" style="margin-top:.7rem"><button type="button" class="btn gold" data-act="corrCalcGo">Calcular</button></div>`;};
const raiz=()=>document.querySelector('#modal-root .ob-cal')||document.getElementById('view');
function pinta(){const m=document.querySelector('#modal-root .ob-cal');if(m)m.innerHTML=html()+`<div id="cc-res">${tabla()}</div>`;else rerender();}
A.corrCalcTab=el=>{U.k=el.dataset.k;U.R=null;pinta();};
A.corrCalcGo=()=>{const c=K[U.k],v=leer(raiz());if(!(c.ok?c.ok(v):v.m2>0))return toast(U.k==='techo'?'Poné el ancho y el largo del techo.':'Indicá la superficie o el volumen.',1);if(v.desp===undefined)v.desp=10;U.R=calc(U.k,v);U.dat=v;const b=raiz().querySelector('#cc-res');if(b)b.innerHTML=tabla()+(raiz().id==='view'?pie():'');};
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-cc-op]');if(!s||!U.R)return;const x=U.R[+s.dataset.ccOp],p=prod(s.value);if(!p)return;x.pid=p.id;x.t=pfull(p);x.p=p.price;x.q=unidades(x.x,p);const b=raiz().querySelector('#cc-res');if(b)b.innerHTML=tabla()+(raiz().id==='view'?pie():'');});
const pie=()=>U.R&&U.R.length?`<div class="row" style="flex-wrap:wrap;gap:.5rem"><button class="btn gold" data-act="corrCalcVender">Pasar a Vender</button>${window.OBRA?'<button class="btn" data-act="obDeCalc">Hacer un presupuesto de obra</button>':''}</div>`:'';
function aVender(items){if(window.corrAVender)return corrAVender(items);items.forEach(it=>{const p=prod(it.pid);if(!p)return;const x=pos.lines.find(l=>l.pid===p.id&&!l.man);if(x)x.qty=r3(x.qty+it.qty);else pos.lines.push({pid:p.id,name:pfull(p),rubro:p.rubro,qty:it.qty,price:p.price,cost:p.cost,unit:p.unit,list:p.price});});pos.sel=pos.lines.length-1;try{if(typeof wsRecalc==='function')wsRecalc();}catch(e){}go('vender');setTimeout(()=>{try{posCart();}catch(e){}},200);}
A.corrCalcVender=()=>{const L=(U.R||[]).filter(x=>x.pid);if(!L.length)return toast('Ninguno de esos materiales está cargado en Productos.',1);aVender(L.map(x=>({pid:x.pid,qty:x.q})));if(L.length<U.R.length)toast('Quedaron afuera los que no están en Productos.');};
A.obRend=()=>{if(!can('config'))return toast('Sólo el administrador',1);modal('Rendimientos de la calculadora',`<p class="sm mut">Ajustalos a los productos que vendés. Vacío: vuelve al valor de siempre.</p><div class="grid g2">${Object.entries(R0).map(([k,[d,t]])=>`<div><label for="cr-${k}">${E(t)}</label><input id="cr-${k}" inputmode="decimal" autocomplete="off" placeholder="${nq(d,3)}" value="${S.cfg.calcR&&S.cfg.calcR[k]?nq(S.cfg.calcR[k],3):''}"></div>`).join('')}</div>`,
 {wide:true,okText:'Guardar',onOk:w=>{const o={};for(const k in R0){const t=val('cr-'+k).trim();if(!t)continue;const n=parseFloat(t.replace(',','.'));if(!(n>0&&n<5000))return w._err('Revisá: '+R0[k][1]+'.'),false;o[k]=n;}S.cfg.calcR=o;audit('CALCULADORA_RENDIMIENTOS',Object.entries(o).map(x=>x.join(' ')).join(', ')||'de fábrica');save();U.R=null;rerender();toast('Rendimientos guardados');}});};
window.OBRC={K,U,calc,html,tabla,cant,aVender,fold,nq,cands};

const web=()=>window.CORR?CORR.D().web.filter(w=>w.st==='nuevo'):[];
reg('corrcalc','Calculadora de materiales','calc','sell',()=>{const W=web();
 return`<div class="row"><h1 class="sp">Calculadora de materiales</h1>${can('config')?'<button class="btn sm" data-act="obRend">Ajustar rendimientos</button>':''}</div>
 ${W.length?`<div class="card"><h3 style="margin-top:0">Pedidos de presupuesto desde la web <span class="tag">${W.length}</span></h3>${W.map(w=>`<div class="row" style="border-top:1px solid var(--line);padding:.5rem 0"><span class="sp"><b>${E(w.nombre)}</b> · ${E(w.tel)} · ${E((CORR.D().zonas.find(z=>z.id===w.zona)||{}).nombre||'retira')}<br><span class="sm mut">${w.items.map(i=>{const p=prod(i.pid);return p?E(cant({pid:i.pid,q:i.qty})+' '+p.name):'';}).filter(Boolean).join(' · ')}${w.nota?' · '+E(w.nota):''}</span></span><button class="btn sm gold" data-act="corrWebVender" data-id="${w.id}">Pasar a Vender</button><button class="btn sm" data-act="corrWebX" data-id="${w.id}">Archivar</button></div>`).join('')}<p class="sm mut">En Vender se ajusta y se guarda como <b>presupuesto</b> o se cobra.</p></div>`:''}
 <div class="card" style="margin-top:1rem">${html()}<div id="cc-res">${tabla()}${pie()}</div></div>`;});
try{if(!IC.calc)IC.calc='M6 3h12v18H6zM9 7h6M9 11h1M12 11h1M15 11h0M9 14h1M12 14h1M9 17h1M12 17h1M15 14v3';if(typeof QS_EMO==='object')QS_EMO.corrcalc='🧮';}catch(e){}

/* asistente: «¿cuántos rollos de membrana para 100 metros?» */
if(typeof asisReg==='function'&&typeof VOZ!=='undefined'){asisReg({id:'obra.membrana',desc:'Calcular membrana para un techo',example:'cuántos rollos de membrana para 100 metros',perm:'sell',
 match:raw=>{const t=fold(VOZ.num(raw));if(!/membrana/.test(t)||!/\b(?:cuant\w+|calcul\w+|necesit\w+|hace falta|lleva\w*)\b/.test(t))return null;const m=t.match(/(\d+(?:[.,]\d+)?) ?(?:metros?|m2|m²|m)\b/),d=t.match(/(\d+(?:[.,]\d+)?) por (\d+(?:[.,]\d+)?)/),f=s=>+s.replace(',','.');const a=d?f(d[1])*f(d[2]):m?f(m[1]):0;return a>0?{a:r3(a),k:/liquida/.test(t)?'liquida':'membrana',s:/transit|terraza|pisa/.test(t)&&!/sin transit/.test(t)?'con':/bajo (?:piso|carpeta)/.test(t)?'bajo':'sin'}:null;},
 run:p=>{const v={m2:p.a,sup:p.s,man:1,mal:'si'};U.k=p.k;U.v[p.k]={m2:String(p.a).replace('.',','),sup:p.s};U.R=calc(p.k,v);return{state:'ejecutado',msg:'Para '+nq(p.a)+' m²:\n'+U.R.map(x=>'• '+cant(x)+' de '+x.t.toLowerCase()).join('\n')+'\nEs orientativo. Está abierto en la calculadora.',go:'corrcalc'};}});
 if(typeof assistInterpret==='function'){const o=assistInterpret;assistInterpret=function(raw){try{if(asisOn()&&(!AS.pending||AS.pending.type==='confirm')){const a=ACTIONS.get('obra.membrana'),m=a&&a.match(raw);if(m)return{act:a,params:m,text:raw};}}catch(e){}return o.apply(this,arguments);};}}
})();
