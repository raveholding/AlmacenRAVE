/* ===== V29.42 · Ejemplos de las funciones nuevas en las demos =====
   Cheques, sorteos, costos en dólares, listas de precios, producción y propinas abren con datos de muestra, según el rubro.
   Sólo en las demos (nunca en el sistema de un cliente). Se cargan al entrar, una vez por rubro, y sólo donde no hay nada cargado.
   Usa las mismas funciones que una persona: todo queda en Auditoría. Nombres y bancos inventados. */
(function(){
const D=window.RAVE_DEMO;if(!D||D.cli||IS_CLIENT||typeof route!=='function')return;
const DIA=864e5,k=n=>dkey(now()+n*DIA),T=f=>{try{return f();}catch(e){console.warn('ejemplos',e&&e.message);}};
const cat=()=>D.catalogo||'',pfx=()=>String((S.products[0]||{}).id||'').split('-')[0];
const clave=()=>cat()+'|'+(S.cfg.demoRubro||'')+'|'+pfx();
const nom=(L,i,d)=>{const c=L[i];return c?custFull(c):d;};
function limpia(){const I=S.cfg.ejIds;if(!I)return;const f=x=>!I.includes(x.id);S.ctasks=(S.ctasks||[]).filter(f);['sorteos','listas','recetas'].forEach(c=>{if(Array.isArray(S.cfg[c]))S.cfg[c]=S.cfg[c].filter(f);});S.cfg.ejIds=null;}
function cheques(I){if(!window.CHQ||CHQ.L().length)return;const E=S.customers.filter(c=>!c.elim&&c.status!=='baja'&&c.taxid),P=(S.suppliers||[]).filter(s=>s.activo!==false),pv=i=>P[i%Math.max(1,P.length)]||{razon:'Proveedor (ejemplo)',id:''};
 const F=['Constructora San Bernardo (ejemplo)','Comercial El Portal (ejemplo)','Hotel Los Cerros (ejemplo)','Distribuidora Andina (ejemplo)','Kiosco La Terminal (ejemplo)'],
 t=(i,nro,banco,amt,emi,pago,ech)=>{const c=E[i],r=CHQ.crea({t:'ter',nro,banco,amt,femi:k(emi),fpago:k(pago),quien:c?custFull(c):F[i],cust:c?c.id:'',ech});if(r.t)I.push(r.t.id);return r.t&&r.t.id;},
 p=(i,nro,amt,emi,pago)=>{const x=pv(i),r=CHQ.crea({t:'pro',nro,banco:'Banco del Valle',amt,femi:k(emi),fpago:k(pago),quien:x.razon,prov:x.id});if(r.t)I.push(r.t.id);return r.t&&r.t.id;};
 t(0,'40018233','Banco del Norte',48500000,-31,-1);t(1,'00915507','Banco Andino',32000000,-45,-25);t(2,'77120094','Banco del Valle',61250000,-10,12,1);t(3,'40018901','Banco del Norte',27800000,-5,28);
 let c=t(4,'55300412','Banco Andino',19500000,-40,-9);if(c){CHQ.pasa(c,'depositado');CHQ.pasa(c,'rechazado',{motivo:'Sin fondos',gas:1200000});}
 c=t(1,'00915322','Banco Andino',22400000,-50,-14);if(c)CHQ.pasa(c,'entregado',{quien:pv(0).razon,prov:pv(0).id});
 c=t(0,'40017750','Banco del Norte',35900000,-60,-20);if(c){CHQ.pasa(c,'depositado');CHQ.pasa(c,'acreditado');}
 p(0,'00000214',54000000,-28,2);p(1,'00000215',38600000,-14,16);c=p(2,'00000213',29900000,-40,-6);if(c)CHQ.pasa(c,'debitado');}
const PREMIO={almacen:'Una canasta con productos del local',carniceria:'Un asado para 10 personas',gimnasio:'Tres meses de cuota',moda:'Una orden de compra de $ 100.000',bazar:'Una freidora de aire',optica:'Un par de anteojos de sol',gastro:'Una cena para dos',cafe:'Un desayuno para dos por semana, todo el mes',salud:'Un año de cortes',taller:'Un service completo',servtec:'Un parlante portátil',corralon:'Un taladro percutor',camping:'Un fin de semana en cabaña para cuatro'};
function sorteos(I){if(!window.SRT||SRT.X().length)return;const M=S.sales.filter(v=>v.status==='ok'&&v.ts>now()-45*DIA&&v.total>0).map(v=>v.total).sort((a,b)=>a-b),med=M.length?M[Math.floor(M.length/2)]:1000000,R=[500000,1000000,2000000,5000000,10000000,20000000],v=R.reduce((a,x)=>x<=med?x:a,R[0]),pr=PREMIO[cat()]||'Un pack de productos para tu negocio',
 mk=(name,premio,a,b,man)=>{const s={id:'so'+uid().slice(-8),ts:now(),man:man||[],gan:[],name,premio,desde:k(a),hasta:k(b),por:'monto',v,max:10,quien:'todos',tk:true,bases:'Ejemplo. Una chance por cada '+money(v)+' de compra, hasta 10 por compra. Para participar sin comprar, anotate en el local. Se sortea al día siguiente del cierre.',upd:now()};SRT.X().push(s);I.push(s.id);return s;};
 const s=mk('Sorteo anterior (ejemplo)','Una orden de compra',-32,-15);const r=SRT.sortea(s);if(r.g){const n=r.g;n.ts=now()-14*DIA;s.fin=now()-14*DIA;}else S.cfg.sorteos=SRT.X().filter(x=>x!==s);
 mk('Sorteo del mes (ejemplo)',pr,-14,10,[{n:'Rosa Aguirre (ejemplo)',wa:'',ts:now()-3*DIA},{n:'Pedro Luna (ejemplo)',wa:'',ts:now()-DIA}]);}
const USDR={almacen:/caf[eé]|chocolate|whisk|pila/i,'':/fernet|caf[eé]|aperitivo|chocolate/i,moda:/campera|zapatill|reloj|lente|cartera|mochila/i,bazar:/freidora|licuadora|termo|ventilador/i,optica:/titanio|aire|contacto/i,taller:/est[eé]reo|alarma|c[aá]mara|sint[eé]tico/i,servtec:/pantalla|disco|memoria|cargador/i,corralon:/taladro|amoladora|porcelanato|grifer/i};
function dolar(){if(!window.USD||S.products.some(p=>p.usd>0))return;const C=USD.C(),V0=150000,L=S.products.filter(p=>!p.archived&&p.cost>0&&p.price>0&&p.id!=='p_envio'&&!(typeof isKit==='function'&&isKit(p))),N=[],rx=USDR[cat()];
 L.filter(p=>rx&&rx.test(p.name)).concat(L.slice().sort((a,b)=>b.cost-a.cost)).forEach(p=>{if(N.length<4&&!N.includes(p.name))N.push(p.name);});
 L.filter(p=>N.includes(p.name)).slice(0,24).forEach(p=>{p.usd=Math.max(1,Math.round(p.cost/V0*100));p.cost=Math.round(p.usd*V0/100);});C.v=V0;C.ts=now()-3*DIA;C.by='Ejemplo';audit('DOLAR','ejemplos de la demo · '+N.length+' productos');save();}
function listas(I){if(typeof wsOn!=='function'||!wsOn()||!SCREENS.listas||(S.cfg.listas||[]).length)return;const X=S.cfg.listas=[],rs=S.rubros.filter(r=>r.kind==='rubro'&&S.products.some(p=>!p.archived&&p.rubro===r.id)),
 mk=(name,kk,v,rd,ex)=>{const l={id:'ls'+uid().slice(-8),on:true,ts:now(),upd:now(),name,k:kk,v,rd,ex:ex||[]};X.push(l);I.push(l.id);return l;};
 const a=mk('Revendedores (ejemplo)','desc',10,1000,rs[1]?[{t:'r',id:rs[1].id,k:'desc',v:5}]:[]),b=mk('Empleados (ejemplo)','costo',5,1000);const G=S.customers.filter(c=>!c.elim&&c.status!=='baja'&&!c.lista);
 /* sólo clientes sin compras a cuenta: las demás pantallas quedan con los mismos números */
 const q=G.filter(c=>!(debtOf(c.id)>0)).slice(-3);if(q[0])q[0].lista=a.id;if(q[1])q[1].lista=a.id;if(q[2])q[2].lista=b.id;audit('LISTA_PRECIOS','ejemplos de la demo');save();}
function produccion(I){if(!window.PROD||PROD.Rs().length||!SCREENS.produccion)return;const O=[],m=(pid,rinde,ing,extra,dias)=>{if(!prod(pid)||!ing.every(i=>prod(i[0])))return;const r={id:'rc'+uid().slice(-8),pid,rinde,ing:ing.map(([p,q])=>({pid:p,qty:q})),extra,dias,nota:'',ts:now(),upd:now()};PROD.Rs().push(r);I.push(r.id);O.push(r);},
 nuevo=(id,base,name,price)=>{const b=prod(base);if(!b||prod(id))return;const p=Object.assign(JSON.parse(JSON.stringify(b)),{id,name,sub:'',unit:'u',price,cost:0,stock:0,min:0,barcode:'',code:'',sku:'',codes:[],pres:[],img:'',photo:'',usd:0,floor:0,hist:false});delete p.usd;delete p.dim;delete p.ws;S.products.push(p);};
 if(prod('c-chorizo')){m('c-chorizo',10,[['c-roast',5],['c-pechito',5]],350000,3);m('c-mila-nalga',10,[['c-nalga',8]],900000,2);m('c-hambur',10,[['c-picada',5]],150000,3);}
 else if(prod('a-queso')&&prod('a-jamon')&&prod('a-salame')){nuevo('a-ej-picada','a-queso','Picada para dos (ejemplo)',1490000);nuevo('a-ej-sandwich','a-jamon','Sándwich de jamón y queso (ejemplo)',420000);m('a-ej-picada',5,[['a-queso',1],['a-jamon',1],['a-salame',.75],['a-pan',1]],250000,2);m('a-ej-sandwich',10,[['a-pan',1.2],['a-jamon',.8],['a-queso',.8]],150000,1);}
 else if(prod('k-yerba')&&prod('k-galletitas')){nuevo('k-ej-canasta','k-yerba','Canasta familiar (ejemplo)',1790000);m('k-ej-canasta',10,[['k-yerba',10],['k-azucar',10],['k-fideos',20],['k-aceite',10],['k-galletitas',10]],500000,0);}
 if(!O.length)return;save();O.slice(0,2).forEach((r,i)=>{if(!i&&PROD.need(r,r.rinde).every(x=>!x.falta)){const h=PROD.hacer(r,r.rinde,r.rinde,{costo:!(prod(r.pid).cost>0)});if(h.t)I.push(h.t.id);}const t=PROD.tarea(r,r.rinde*(i?3:2),Date.parse(k(i+1)+'T09:00:00-03:00'));I.push(t.id);});}
function propinas(){if(typeof dpTips!=='function'||!SCREENS.dppropinas||dpTips().length)return;const E=(typeof dpMozosEj==='function'?dpMozosEj():(S.employees||[]).filter(e=>/moz|camar|sal[oó]n/i.test([e.role,e.puesto,e.cargo].join(' ')))).slice(0,3),X=E.length?E:(S.employees||[]).slice(0,3);if(!X.length)return;
 [[0,1,'Mesa 4',350000,1],[0,3,'Mesa 7',520000,0],[1,2,'Mesa 2',280000,1],[1,5,'Mesa 10',760000,0],[2,2,'Mesa 5',410000,1],[0,26,'Mesa 3',300000,1],[1,28,'Mesa 9',640000,1]].forEach(([e,h,mesa,amt,ef])=>{const m=X[e%X.length],ts=now()-h*36e5;dpTips().push({id:uid(),ts,mesa,mozo:m.id,amt,ef:!!ef,paid:ef?ts:0,sale:'',by:'Ejemplo'});});save();}
/* etiqueta de los productos que se pesan: días de duración por tipo (de muestra, los define cada negocio) */
const ETD={'c-vac':[4,'Carne vacuna. Conservar entre 0 y 4 °C.'],'c-cer':[4,'Cerdo. Conservar entre 0 y 4 °C. Cocinar bien.'],'c-pol':[3,'Pollo fresco. Conservar entre 0 y 4 °C. Cocinar bien.'],'c-pes':[2,'Pescado fresco. Conservar entre 0 y 2 °C.'],'c-emb':[5,'Conservar entre 0 y 4 °C. Cocinar antes de consumir.'],'c-ela':[3,'Elaboración propia. Conservar entre 0 y 4 °C. Cocinar antes de consumir.']};
function etiquetas(){if(!window.ETQP)return;let n=0;S.products.forEach(p=>{if(p.unit!=='kg'||!p.plu||p.etq||p.archived)return;const d=ETD[p.rubro]||(/queso|jam[oó]n|salame|mortadela|fiambre|salch|panceta|bondiola/i.test(p.name)?[10,'Conservar en heladera, entre 2 y 8 °C.']:null);p.etq=d?{t:'peso',d:d[1],env:1,vto:1,may:0,vd:d[0]}:{t:'peso',d:'',env:1,vto:0,may:0,vd:0};n++;});if(n)save();}
function carga(){if(!user||!S||!S.cfg||S.cfg.emptyStart||!Array.isArray(S.products)||!S.products.length)return;const q=clave();if(S.cfg.ejNew===q)return;T(limpia);S.cfg.ejNew=q;const I=[];[cheques,sorteos,dolar,listas,produccion,propinas,etiquetas].forEach(f=>T(()=>f(I)));S.cfg.ejIds=I;save();}
window.VB_EJ={carga,clave};
const _r=route;route=function(){T(carga);return _r.apply(this,arguments);};
/* el ingreso no siempre pasa por route: se controla también solo */
setInterval(()=>{if(!user||!S||!S.cfg||S.cfg.emptyStart||S.cfg.ejNew===clave())return;T(carga);if(['cheques','sorteos','dolar','listas','produccion','dppropinas','resumen'].includes(curScreen)&&!document.querySelector('#modal-root .ov'))T(rerender);},700);
})();
