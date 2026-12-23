/* =====================================================================
   V27.90 · ASISTENTE: CAMBIAR PRECIOS HABLANDO + frases naturales
   · «cambiá el precio de la coca a 2500», «ponele 2.500 a la coca», «subí la coca 10%», «que el fernet salga 12 mil».
   · Si falta el producto o el precio, lo pregunta. SIEMPRE muestra antes → después y espera la confirmación.
   · Usa posPriceCheck/posApplyPrice (lo mismo que «✎ $» en Vender): permiso «Editar productos», historial y auditoría.
   ===================================================================== */
const ASPX={ult:null,ts:0};
const aspW={cero:0,un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintiun:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100,ciento:100,doscientos:200,trescientos:300,cuatrocientos:400,quinientos:500,seiscientos:600,setecientos:700,ochocientos:800,novecientos:900};
/* «dos mil quinientos» → «2500»; un número suelto («coca de dos litros») queda como está */
function aspPalabras(t){return t.split(' ').reduce((o,w)=>{const L=o[o.length-1];const v=aspW[w];
  if(L&&L.n){if(v!==undefined){L.c+=v;L.w.push(w);return o;}if(w==='mil'){L.m+=(L.c||1)*1000;L.c=0;L.w.push(w);return o;}if(w==='y'){L.w.push(w);return o;}}
  if(v!==undefined)o.push({n:1,m:0,c:v,w:[w]});else if(w==='mil'&&!(L&&/^\$?\d/.test(L.s||'')))o.push({n:1,m:1000,c:0,w:[w]});else o.push({s:w});return o;},[])
 .map(x=>{if(!x.n)return x.s;const y=x.w[x.w.length-1]==='y'?(x.w.pop(),' y'):'';const v=x.m+x.c;return(x.w.length>1||v>=30?String(v):x.w.join(' '))+y;}).join(' ');}
const aspTxt=raw=>aspPalabras(String(raw||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/por ciento/g,'%').replace(/[¿?¡!;:"«»]/g,' ').replace(/,(?!\d)|\.(?!\d)/g,' ').replace(/\s+/g,' ').trim()).replace(/\b(\d{1,3}) mil (\d{1,3})\b(?!\s*%)/g,(m,a,b)=>String(+a*1000+ +b));
/* cortesías que no cambian el pedido */
const aspLimpio=t=>{let a;t=String(t||'').trim();do{a=t;t=t.replace(/^(?:hola|che|ey|asistente|por favor|bueno|dale|a ver|oye)[\s,]+/,'').replace(/^(?:me\s+)?(?:podes|podrias|puedes|podras)\s+(?:me\s+)?/,'').replace(/^(?:yo\s+)?(?:quiero|quisiera|queria|necesito|necesitaria|hay que|tengo que|vamos a|te pido)\s+(?:que\s+(?:me\s+)?(?=\w))?/,'').replace(/[\s,]+(?:por favor|gracias|porfa|dale)$/,'').trim();}while(a!==t);return t;};
const ASP_N='(\\d{1,3}(?:[. ]\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)\\s*(mil|k)?\\b\\s*(pesos|%)?';
const ASP_V='cambi\\w*|modific\\w*|actualiz\\w*|correg\\w*|corrij\\w*|edit\\w*|fij\\w*|pon\\w*|dej\\w*|sub\\w*|aument\\w*|baj\\w*|rebaj\\w*|descont\\w*|remarc\\w*';
const aspNum=(n,k)=>{n=n.replace(/ /g,'');n=/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(n)?n.replace(/\./g,'').replace(',','.'):n.replace(',','.');return parseFloat(n)*(k?1000:1);};
const aspQ=q=>q.replace(/\b(?:el|un|su|al|del|de)?\s*(?:nuevo\s+)?precios?(?:\s+(?:de venta|final))?\b/g,' ').replace(/\b(?:ahora|por unidad|cada un[oa]|la unidad|el kilo|el producto|producto|articulo)\b/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:(?:a|al|de|del|en|el|la|los|las|que|por)\s+)+/,'').replace(/^(?:a|al|de|del|en|el|la|los|las|que|por)$/,'').replace(/(?:\s+(?:a|al|de|en|por|sea|este|quede))+$/,'').trim();
/* devuelve {q,v,modo:'fijo'|'pct'|'suma'} o null si la frase no pide cambiar un precio */
function asisPrecio(raw){let t=aspLimpio(aspTxt(raw));if(!t||/\b(?:stock|costo|costos|caja|ticket|cantidad|permisos?|clave|pin|contrasena|usuario)\b/.test(t))return null;
 const dice=/\bprecios?\b/.test(t);let vb=(t.match(new RegExp('^(?:se\\s+|le\\s+|me\\s+)?('+ASP_V+')\\b'))||[])[1]||'';let r=vb?t.slice(t.indexOf(vb)+vb.length).trim():'';
 if(!vb){let m=t.match(new RegExp('^(?:que\\s+)?(.+?)\\s+(?:(?:ahora|pasa a|va a)\\s+)?(?:salga|valga|cueste|valer|salir|costar|quede|este|sea)\\s+(?:a\\s+|en\\s+|de\\s+)?\\$?\\s*'+ASP_N+'$'));
  if(!m)m=t.match(new RegExp('^(?:el\\s+)?(?:nuevo\\s+)?precio\\s+(?:nuevo\\s+)?(?:de\\s+|del\\s+)?(.+?)\\s+(?:a|ahora|nuevo)\\s+\\$?\\s*'+ASP_N+'$'));
  return m&&m[4]!=='%'?{q:aspQ(m[1]),v:aspNum(m[2],m[3]),modo:'fijo'}:null;}
 const dir=/^(?:sub|aument|remarc)/.test(vb)?1:/^(?:baj|rebaj|descont)/.test(vb)?-1:0;
 if(/^pon/.test(vb)&&!dice&&!/^pon(?:e|er)?(?:le|les|lo|la)\b/.test(vb)&&!/\$|\bpesos\b/.test(r))return null;/* «poné 2 coca» carga el ticket */
 let q=r,v=NaN,con='',u='';
 let m=r.match(new RegExp('^(.*?)(?:\\b(a|al|en|por|un|de|hasta)\\s+)?(\\$)?\\s*'+ASP_N+'(?:\\s+(?:mas|menos|cada un[oa]|la unidad|el kilo|ahora))?$'));
 if(m&&(m[2]||m[3]||m[6]||dir&&dice)&&!(m[2]==='de'&&!m[6])){q=m[1];con=m[2]||'';v=aspNum(m[4],m[5]);u=m[6]||'';}
 else{m=r.match(new RegExp('^(?:(?:el\\s+)?precio\\s+)?(?:(a|en|un)\\s+)?(\\$)?\\s*'+ASP_N+'\\s+(?:mas\\s+|menos\\s+)?(?:a|al|el|la|los|las|de|del|en)\\s+(.+)$'));
  if(m){q=m[6];con=m[1]||'';v=aspNum(m[3],m[4]);u=m[5]||'';}}
 q=aspQ(q);if(!dice&&isNaN(v))return null;if(!dice&&!dir&&!(con||u||/\$/.test(r)||/^pon/.test(vb)))return null;
 if(!dice&&/^dej|^pon/.test(vb)&&!(v>=10))return null;
 const modo=u==='%'?'pct':dir&&con!=='a'&&con!=='hasta'&&!isNaN(v)?'suma':'fijo';
 return{q,v:modo==='fijo'?v:v*(dir||1),modo,dir};}
const aspProd=q=>{let L=asFindProducts(q);if(!L.length)L=ASN.buscar(S.products.filter(p=>!p.archived&&p.active!==false).map(p=>({n:pfull(p),id:p.id})),q).map(x=>prod(x.id)).filter(Boolean);return L;};
function aspPaso(p){
 if(!can('edit_products'))return{state:'rechazado',msg:'Tu rol no puede cambiar precios. Pedíselo al encargado.'};
 let pr=p.pid&&prod(p.pid);
 if(!pr&&!p.q&&ASPX.ult&&now()-ASPX.ts<3*6e4)pr=prod(ASPX.ult);
 if(!pr&&!p.q){AS.pending={type:'slot',asp:'q',p,key:uid()};return{state:'pregunta',msg:'¿A qué producto le cambio el precio?'};}
 if(!pr){const f=asFold(p.q),rb=(S.rubros||[]).find(r=>r.kind==='rubro'&&(asFold(r.name)===f||'todo '+asFold(r.name)===f));
  const L=aspProd(p.q);
  if(/^(?:tod[oa]s?|todos los productos|todo)$/.test(f)||rb&&L.length!==1){const ok=SCREENS.precios&&(!SCREENS.precios.show||SCREENS.precios.show());return{state:'rechazado',msg:'Hablando cambio un producto por vez. Para '+(rb?'todo el rubro «'+rb.name+'»':'todos')+' usá «Actualizar precios», que te muestra la lista antes de guardar.',go:ok?'precios':null};}
  if(!L.length){AS.pending={type:'slot',asp:'q',p,key:uid()};return{state:'pregunta',msg:'No encontré «'+p.q+'». ¿Cómo se llama el producto? También sirve el código de barras.'};}
  if(L.length>1){const T=L.slice(0,8);AS.pending={type:'choose',asp:'pid',opts:T.map(x=>x.id),p,then:'stock',key:uid()};return{state:'pregunta',msg:'¿Cuál de estos? Decime el número:\n'+T.map((x,i)=>(i+1)+') '+pfull(x)+' — '+money(x.price)).join('\n')+(L.length>8||L.length===8?'\nSi no está, decime el nombre más completo.':'')};}
  pr=L[0];}
 ASPX.ult=pr.id;ASPX.ts=now();
 if(isNaN(p.v)){AS.pending={type:'slot',asp:'v',p:Object.assign({},p,{pid:pr.id}),key:uid()};return{state:'pregunta',msg:pfull(pr)+' está a '+money(pr.price)+'. ¿Qué precio le pongo?'};}
 const old=pr.price,nv=p.modo==='pct'?Math.round(old*(1+p.v/100)/100)*100:p.modo==='suma'?old+Math.round(p.v*100):Math.round(p.v*100);
 if(!(nv>0))return{state:'rechazado',msg:'El precio tiene que ser mayor que cero. No cambié nada.'};
 if(nv===old)return{state:'ejecutado',msg:pfull(pr)+' ya está a '+money(old)+'.'};
 const mal=posPriceCheck(pr,nv);if(mal)return{state:'rechazado',msg:mal+' No cambié nada.',go:can('edit_products')?'inventario':null};
 const pc=old>0?Math.round((nv-old)/old*100):0;let ojo='';
 if(+pr.cost>0&&nv<pr.cost)ojo='\nOjo: queda por debajo del costo.';else if(old>0&&(pc>=60||pc<=-40))ojo='\nOjo: es un cambio grande, revisá el número.';
 AS.pending={type:'confirm',actionId:'asistente.precio',summary:'Precio de «'+pfull(pr)+'»: '+money(old)+' → '+money(nv),key:uid(),
  exec:()=>{if(!can('edit_products'))return{state:'rechazado',msg:'Tu rol no puede cambiar precios.'};const x=prod(pr.id);if(!x||x.archived)return{state:'fallido',msg:'El producto ya no está. No cambié nada.'};
   if(x.price!==old)return{state:'rechazado',msg:'El precio cambió recién desde otro equipo: ahora está a '+money(x.price)+'. Pedímelo de nuevo.'};
   const e=posPriceCheck(x,nv);if(e)return{state:'rechazado',msg:e};
   const go0=typeof giOrigin!=='undefined'?giOrigin:'';try{if(typeof giOrigin!=='undefined')giOrigin='Asistente';posApplyPrice(x,nv,null,'el asistente');}finally{if(typeof giOrigin!=='undefined')giOrigin=go0;}
   ASPX.ts=now();if(!document.querySelector('#modal-root .ov'))try{rerender();}catch(z){}
   const s=asSync();return{state:s,msg:'Listo: '+pfull(x)+' ahora está a '+money(x.price)+'.'+(s!=='ejecutado'?' Se sube a la nube cuando vuelva internet.':'')};}};
 return{state:'confirmar',msg:pfull(pr)+': de '+money(old)+' a '+money(nv)+(pr.unit==='kg'?' el kilo':pr.unit==='l'?' el litro':'')+(old>0&&pc?' ('+(pc>0?'+':'')+pc+' %)':'')+'.'+ojo+'\n¿Lo cambio?'};}
asisReg({id:'asistente.precio',desc:'Cambiar el precio de un producto (pide confirmación)',example:'cambiá el precio de coca cola a 2500',perm:'edit_products',risk:'write_impact',confirm:'confirm',service:'posApplyPrice (mismo que «✎ $» en Vender)',match:()=>null,run:aspPaso});
{const _s=asStockMsg;asStockMsg=function(p){ASPX.ult=p.id;ASPX.ts=now();return _s.apply(this,arguments);};}
const ASP_ORD={primera:1,primero:1,segunda:2,segundo:2,tercera:3,tercero:3,cuarta:4,cuarto:4,quinta:5,quinto:5};
{const _i=assistInterpret;assistInterpret=function(raw){if(!asisOn())return _i.apply(this,arguments);
 const t=asFold(raw).replace(/,/g,' ').replace(/\s+/g,' ').trim(),P=AS.pending;
 if(P&&P.type==='confirm'){if(/^(?:si|sip|dale|ok|okey|listo|bueno|perfecto|exacto|correcto|claro|obvio|de una|confirm\w*|hacelo|cambial[oa]|ponel[oe])(?: (?:si|dale|ok|confirm\w*|hacelo|cambial[oa]|ponel[oe]|por favor|gracias|esta bien|correcto|de una))*$/.test(t))return{act:{id:'__confirm'},params:{},text:raw};
  if(/^(?:no|cancel\w*|dejal[oa]|nada)(?: (?:no|gracias|dejal[oa]|cancel\w*|asi))*$/.test(t))return{act:ACTIONS.get('assistant.cancel'),params:{},text:raw};}
 if(P&&P.type==='choose'){const m=t.match(/^(?:es |quiero )?(?:el |la |opcion |numero )*(\w+)$/),n=m&&(ASP_ORD[m[1]]||AS_NUM[m[1]]||(/^\d+$/.test(m[1])?+m[1]:0));if(n>=1&&n<=P.opts.length&&n%1===0)return{act:{id:'__choose'},params:{n},text:raw};}
 const x=asisPrecio(raw);if(x&&!(P&&P.asp==='v'&&!x.q))return{act:ACTIONS.get('asistente.precio'),params:x,text:raw};
 const r=_i.apply(this,arguments);if(r&&!r.act){/* «podés agregarme 2 coca» → «agregame 2 coca» */const l=aspLimpio(t).replace(/^(agreg|sum|carg|anot|sac|quit|ajust|llev)(?:ar|ue?s|es)(me|le|lo)?\b/,'$1a$2').replace(/^mostrar(?:me)?\b/,'mostrame');if(l&&l!==t){const r2=_i.call(this,l);if(r2&&r2.act)return Object.assign(r2,{text:raw});}}return r;};}
{const _h=assistHandle;assistHandle=function(raw,origin){const P=AS.pending;if(!asisOn()||!P||!P.asp)return _h.apply(this,arguments);
 const it=assistInterpret(raw);if(!it)return null;const id=it.act&&it.act.id;if(id!=='__slot'&&id!=='__choose')return _h.apply(this,arguments);
 AS.origin=origin||'text';AS.pending=null;const p=Object.assign({},P.p);AS.last={text:raw,origin:AS.origin,actionId:'asistente.precio',risk:'write_impact',fields:'precio'};
 if(id==='__choose')p.pid=P.opts[it.params.n-1];else if(P.asp==='q'){p.q=aspQ(aspLimpio(aspTxt(raw)))||raw.trim();}
 else{const m=aspTxt(raw).match(new RegExp('^(?:.*?\\s)?\\$?\\s*'+ASP_N+'(?:\\s.*)?$'));if(!m){AS.pending=P;return{state:'pregunta',msg:'Decime el precio en números, por ejemplo 2500. O «cancelar».'};}
  const v=aspNum(m[1],m[2]);if(m[3]==='%'){p.modo='pct';p.v=v*(p.dir||1);}else{p.modo='fijo';p.v=v;}}
 return aspPaso(p);};}
