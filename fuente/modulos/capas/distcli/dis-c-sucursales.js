/* ===== dis-c · Capa DISTCLI · dos sucursales, dos especialidades, una empresa (Membranas Salta, 30/12/2026) =====
   · Web: el frente (p52) muestra una tarjeta por sucursal con su acceso; al elegirla se ve sólo su catálogo y el pedido de WhatsApp dice para qué
     sucursal es. Sin sucursal elegida, cada artículo va a la que corresponde a su categoría.
   · Sistema: una caja y un stock por sucursal. Al abrir la caja de una sucursal, este equipo pasa a descontar de su depósito.
   · Configuración → «Sucursales»: nombre, especialidad, dirección, teléfono, WhatsApp y qué categorías vende cada una. Lo completa el dueño.
   Datos en S.cfg.sucWeb (lista) y S.cfg.sucCat ({categoría:[sucursales]}). Una categoría sin asignar se ve en las dos. */
(function(){if(typeof isDisBuild!=='function'||!isDisBuild()||window.RAVE_DEMO.catalogo!=='membranas')return;
const E=s=>VBR.esc(s),U='urq',V='veg';
(window.VB_CAPA_PANTALLAS=window.VB_CAPA_PANTALLAS||[]).push('cajasx');   /* con dos sucursales, «Cajas y sucursales» va en el menú */
const SUC=()=>[
 {id:U,ic:'🏠',n:'Casa Central',lugar:'Urquiza 1111',esp:'Especialistas en impermeabilización',btn:'Comprar impermeabilizantes',tag:'Unidad especializada en impermeabilización',dir:'Urquiza 1111, Salta Capital',tel:'(0387) 421-1169',wa:'',
  items:['Membranas asfálticas con aluminio','Membranas geotextiles y alto tránsito','Membranas líquidas y poliuretánicas','Pinturas, imprimaciones y selladores','Asesoramiento técnico y coordinación de obras']},
 {id:V,ic:'🧱',n:'Sucursal',lugar:'Parque La Vega',esp:'Ferretería, corralón y materiales de construcción',btn:'Comprar ferretería y construcción',tag:'Unidad de ferretería y construcción',dir:'Parque La Vega, Salta Capital',tel:'',wa:'',
  items:['Materiales para la construcción','Ferretería general','Herramientas y accesorios','Productos para mantenimiento y reparación','Membranas y productos impermeabilizantes']}];
const CATS=[['f-obr','Materiales de construcción','#7b7f86'],['f-hie','Hierros y chapas','#3d4a5c'],['f-fer','Ferretería general','#b45309'],['f-her','Herramientas','#1d4ed8'],['f-man','Mantenimiento y reparación','#0f766e']];
const P=[['fo-cem50','Cemento portland','bolsa 50 kg','f-obr',14500,240,[['p',48,13900]]],['fo-cal25','Cal hidratada','bolsa 25 kg','f-obr',6900,110,[]],['fo-peg25','Pegamento para cerámicos','bolsa 25 kg','f-obr',7800,90,[]],
 ['fo-lad','Ladrillo hueco 12x18x33','unidad','f-obr',820,3200,[['p',224,790]]],['fo-blo','Bloque de cemento 19x19x39','unidad','f-obr',1750,600,[['p',90,1690]]],['fo-yeso','Yeso para revoque','bolsa 30 kg','f-obr',9200,60,[]],
 ['fh-8','Hierro nervado 8 mm','barra 12 m','f-hie',9800,180,[]],['fh-10','Hierro nervado 10 mm','barra 12 m','f-hie',15600,120,[]],['fh-cha','Chapa acanalada galvanizada C25','3,05 m','f-hie',41500,70,[]],['fh-mal','Malla sima Q188','2,40 x 6 m','f-hie',61000,18,[]],
 ['ff-tor','Tornillos autoperforantes 6x1"','caja x 100','f-fer',6900,85,[]],['ff-tar','Tarugos nº 8 con tornillo','x 50','f-fer',5400,60,[]],['ff-cla','Clavos 2"','bolsa 1 kg','f-fer',5200,90,[]],['ff-can','Candado de bronce 40 mm','unidad','f-fer',12800,26,[]],['ff-lla','Canilla esférica 1/2"','unidad','f-fer',9600,32,[]],['ff-foc','Foco LED 12 W','unidad','f-fer',3400,96,[]],
 ['ft-tal','Taladro percutor 13 mm','750 W','f-her',118000,9,[]],['ft-amo','Amoladora angular 115 mm','850 W','f-her',96500,11,[]],['ft-mar','Martillo carpintero','500 g','f-her',17900,22,[]],['ft-pal','Pala ancha','unidad','f-her',23500,30,[]],['ft-car','Carretilla reforzada','100 L','f-her',104000,10,[]],
 ['fm-enl','Enduido plástico interior','balde 4 kg','f-man',14800,36,[]],['fm-cin','Cinta aisladora','20 m','f-man',2100,130,[]],['fm-esp','Espuma de poliuretano','750 ml','f-man',16900,40,[]],['fm-lat','Látex interior','balde 20 L','f-man',112000,24,[]]];
const r10=x=>Math.round(x/10)*10;
{const o=kiniBase;kiniBase=function(d){const r=o.apply(this,arguments);try{
 /* catálogo de ejemplo de ferretería, detrás del de membranas */
 const i=d.rubros.findIndex(x=>x.kind!=='rubro'),C=CATS.map(([id,name,color])=>({id,name,color,mNom:name,mTitle:name,layout:'rows',alcohol:false,owner:'',reparte:false,kind:'rubro',mHint:'',active:true}));d.rubros.splice(i<0?d.rubros.length:i,0,...C);
 d.products=d.products.concat(P.map(([id,name,sub,rubro,price,stock,pres],k)=>({id,name,sub,grupo:'',rubro,price:price*100,cost:r10(price*.72)*100,stock,unit:'u',barcode:kiniEan(900+k),plu:'',menu:true,active:true,desc:'',featured:false,demo:true,example:true,pres:pres.map(([lv,qty,u])=>({lv,qty,unit:u*100,barcode:''}))})));
 d.cfg.sucWeb=SUC();d.cfg.sucCat={};CATS.forEach(c=>{d.cfg.sucCat[c[0]]=[V];});
 /* cajas: una por sucursal, cada una con su principal */
 d.cfg.cashProfile='branches';d.branches=[{id:U,code:'1',name:'Casa Central · Urquiza 1111',active:true},{id:V,code:'2',name:'Parque La Vega',active:true}];
 d.registers=[{id:'r1',code:'1',name:'Caja Urquiza',type:'operational',branchId:U,parentId:'rp',active:true},{id:'r2',code:'2',name:'Caja La Vega',type:'operational',branchId:V,parentId:'rpv',active:true},
  {id:'rp',code:'P1',name:'Principal Urquiza',type:'main',branchId:U,parentId:'',active:true},{id:'rpv',code:'P2',name:'Principal La Vega',type:'main',branchId:V,parentId:'',active:true}];
 (d.sessions||[]).forEach(s=>{const g=d.registers.find(x=>x.id===s.regId);if(g){s.regName=g.name;s.branchId=g.branchId;}});
 /* stock: ferretería sólo en La Vega; membranas, repartido */
 d.cfg.depots=[{id:U,name:'Urquiza 1111',suc:'Casa Central'},{id:V,name:'Parque La Vega',suc:'Parque La Vega'}];
 d.dstk=d.products.filter(p=>p.stock>0).map(p=>{const v=/^f-/.test(p.rubro)?p.stock:Math.round(p.stock*.3);return{id:p.id,q:{[U]:p.stock-v,[V]:v},min:{}};});
}catch(e){console.warn('disSuc',e&&e.message);}return r;};}
const lista=()=>(S&&S.cfg&&S.cfg.sucWeb)||[];
const catDe=id=>{const a=((S.cfg||{}).sucCat||{})[id];return a&&a.length?a:lista().map(s=>s.id);};
/* este equipo descuenta del depósito de la sucursal cuya caja está usando */
function alinear(){try{if(!user||!S.cfg||!S.cfg.sucWeb||typeof openSess!=='function')return;const s=openSess(),b=s&&s.branchId;if(b&&dpCur()!==b&&dpList().some(d=>d.id===b))dpSetCur(b);}catch(e){}}
{const _s=save;save=function(){alinear();return _s.apply(this,arguments);};}
/* mover mercadería de una sucursal a la otra: sólo el Dueño (30/12). Lo puede habilitar para otro puesto en Usuarios y permisos. Recibir lo enviado
   sigue abierto a Depósito y Supervisor. La plata entre sucursales ya pide la autorización del Dueño (p3f, xfReasons). */
PERMS.mover_suc='Mover stock entre sucursales';
if(typeof dpSend==='function'){const _d=dpSend;dpSend=function(){if(!can('mover_suc'))return{err:'Sólo el Dueño mueve stock entre sucursales (o quien él habilite en Usuarios y permisos).'};return _d.apply(this,arguments);};
 const _n=A.dpSendNew;A.dpSendNew=function(){if(!can('mover_suc'))return toast('Sólo el Dueño mueve stock entre sucursales. Pedíselo desde acá: anotá qué hace falta en «Reposición».',1);return _n.apply(this,arguments);};}
/* lo que lee el frente de la tienda */
window.VBF_SUC=()=>{const L=lista();if(L.length<2)return null;const R={},M={};(S.rubros||[]).forEach(r=>{if(r.kind==='rubro'){const c=catDe(r.id);[r.name,r.mTitle,r.mNom].forEach(n=>{if(n)R[n]=c;});M[r.id]=c;}});
 const PS={};S.products.forEach(p=>{PS[p.id]=M[p.rubro]||L.map(s=>s.id);});return{L:L.map(s=>Object.assign({},s,{wa:String(s.wa||'').replace(/\D/g,'')})),cat:R,prod:PS};};
/* ---------- Configuración → Sucursales ---------- */
A.disSucEdit=el=>{if(!can('config'))return toast('Sólo el administrador',1);const s=lista().find(x=>x.id===el.dataset.id);if(!s)return;
 const f=(k,t,v,m,x)=>`<div><label for="ds-${k}">${t}</label><input id="ds-${k}" maxlength="${m}" value="${E(v||'')}" autocomplete="off" ${x||''}></div>`;
 modal('Sucursal · '+E(s.lugar),`<div class="grid g2">${f('n','Tipo','' + s.n,30)}${f('lugar','Nombre o lugar',s.lugar,40)}${f('dir','Dirección',s.dir,90)}${f('tel','Teléfono',s.tel,30,'inputmode="tel"')}${f('wa','WhatsApp para pedidos',s.wa,20,'inputmode="tel" placeholder="Vacío: usa el del comercio"')}${f('btn','Texto del botón',s.btn,40)}</div>${f('esp','Especialidad',s.esp,70)}
 <label for="ds-items">Qué ofrece (una línea por punto)</label><textarea id="ds-items" rows="5" maxlength="400">${E((s.items||[]).join('\n'))}</textarea>`,
 {okText:'Guardar',onOk:w=>{const g=k=>val('ds-'+k).replace(/[<>]/g,'').trim();if(!g('lugar')||!g('btn'))return w._err('Completá el nombre y el texto del botón.'),false;let wa=g('wa').replace(/\D/g,'');if(wa&&wa.length<10)return w._err('El WhatsApp va con característica, por ejemplo 387 5123456.'),false;
  if(wa&&!/^54/.test(wa))wa='549'+wa.replace(/^0/,'');else if(/^54(?!9)/.test(wa))wa='549'+wa.slice(2);
  ['n','lugar','dir','tel','btn','esp'].forEach(k=>{s[k]=g(k);});s.wa=wa;s.items=val('ds-items').split('\n').map(x=>x.replace(/[<>]/g,'').trim()).filter(Boolean).slice(0,8);
  const nom=s.lugar,b=(S.branches||[]).find(x=>x.id===s.id),d=(S.cfg.depots||[]).find(x=>x.id===s.id);if(b)b.name=(s.n&&s.n!=='Sucursal'?s.n+' · ':'')+nom;if(d)d.name=nom;
  audit('SUCURSAL_EDITAR',nom);save();pubReload();rerender();toast('Sucursal guardada');}});};
A.disSucCat=el=>{if(!can('config'))return toast('Sólo el administrador',1);const id=el.dataset.id,s=el.dataset.s,a=new Set(catDe(id));a.has(s)?a.delete(s):a.add(s);if(!a.size)return toast('La categoría tiene que estar en al menos una sucursal.',1);
 S.cfg.sucCat=S.cfg.sucCat||{};S.cfg.sucCat[id]=[...a];audit('SUCURSAL_CATEGORIA',((S.rubros.find(r=>r.id===id)||{}).name||id)+' → '+[...a].map(x=>(lista().find(y=>y.id===x)||{}).lugar).join(' y '));save();pubReload();rerender();};
function tarjeta(){const L=lista();if(!L.length)return'';const C=S.rubros.filter(r=>r.kind==='rubro'&&r.active!==false);
 return`<div class="card" id="dis-suc" style="margin-top:1rem"><h3>Cajas y sucursales: datos de cada sucursal</h3><p class="sm mut">Cada una con sus datos, su caja, su stock y su catálogo en la tienda online.</p><div class="grid g2">${L.map(s=>`<div><b>${E(s.ic)} ${E(s.n)} · ${E(s.lugar)}</b><p class="sm" style="margin:.3rem 0">${E(s.esp)}<br>${E(s.dir||'Sin dirección')}<br>Teléfono: ${E(s.tel||'a completar')}<br>WhatsApp: ${E(s.wa||'el del comercio')}</p><button class="btn sm" data-act="disSucEdit" data-id="${s.id}">Editar datos</button></div>`).join('')}</div>
 <h4 style="margin:1rem 0 .3rem">Qué categorías vende cada una</h4><div class="tw"><table data-nosort><thead><tr><th>Categoría</th>${L.map(s=>`<th>${E(s.lugar)}</th>`).join('')}</tr></thead><tbody>${C.map(r=>`<tr><td>${E(r.name)}</td>${L.map(s=>{const on=catDe(r.id).includes(s.id);return`<td><button class="btn sm ${on?'gold':''}" data-act="disSucCat" data-id="${r.id}" data-s="${s.id}" aria-pressed="${on}" aria-label="${E(r.name)} en ${E(s.lugar)}">${on?'Sí':'No'}</button></td>`;}).join('')}</tr>`).join('')}</tbody></table></div></div>`;}
{let ok=false;const _r=route;route=function(){const r=_r.apply(this,arguments);if(!ok&&SCREENS.config){ok=true;const c=SCREENS.config.render;SCREENS.config.render=function(){const h=c.apply(this,arguments);if(typeof h!=='string'||!can('config'))return h;const i=h.indexOf('</div>',h.indexOf('id="dis-card"'));return i>0?h.slice(0,i+6)+tarjeta()+h.slice(i+6):tarjeta()+h;};}return r;};}
})();
