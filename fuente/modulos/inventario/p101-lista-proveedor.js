/* ===== Cargar la lista del proveedor desde Excel o PDF (30/12/2026) =====
   Lee .xlsx, .xls viejo, .csv y PDF con texto; reconoce código, descripción y costo; muestra qué sube, qué baja, qué es nuevo y qué conviene revisar.
   Nada se guarda hasta confirmar y se puede deshacer (usa S.priceBatches, el mismo «Deshacer» de Precios y etiquetas).
   El código del proveedor queda en el producto: p.cprov=[{s:proveedor,c:código}] y la próxima lista se enlaza sola. Todo se lee en el equipo. */
(function(){
if(typeof A==='undefined'||typeof xlsxRows!=='function'||typeof giBatches!=='function'||window.LPROV)return;
const N=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9%$ ]/g,' ').replace(/\s+/g,' ').trim();
/* ---------- números: 12.345,67 · 12,345.67 · 12345.67 · 12.345 (miles) ---------- */
function num(s,xl){s=String(s==null?'':s).replace(/u\$s|usd|ars|\$|\s|\u00a0/gi,'');if(!/^\d[\d.,]*$/.test(s))return NaN;
 if(xl&&/^\d+,\d+$/.test(s))return parseFloat(s.replace(',','.'));
 const c=s.lastIndexOf(','),d=s.lastIndexOf('.');if(c>=0&&d>=0)return parseFloat(c>d?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,''));
 const k=c>=0?',':d>=0?'.':'';if(!k)return parseFloat(s);const P=s.split(k);
 if(P.length>2)return P.slice(1).every(x=>x.length===3)?parseFloat(P.join('')):NaN;
 if(P[1].length===3&&P[0].length<=3&&P[0]!=='0')return parseFloat(P.join(''));return parseFloat(P[0]+'.'+(P[1]||'0'));}
/* ---------- Excel viejo (.xls, BIFF8) ---------- */
function xlsRows(buf){const u=new Uint8Array(buf),v=new DataView(buf);if(u.length<1536||v.getUint32(0,true)!==0xE011CFD0)throw new Error('El archivo no es un Excel válido.');
 const ss=1<<v.getUint16(30,true),off=s=>(s+1)*ss,FREE=0xFFFFFFFA,fat=[],dif=[];for(let i=0;i<109;i++)dif.push(v.getUint32(76+i*4,true));
 let ds=v.getUint32(68,true),g=0;while(ds<FREE&&g++<5000){for(let i=0;i<ss/4-1;i++)dif.push(v.getUint32(off(ds)+i*4,true));ds=v.getUint32(off(ds)+ss-4,true);}
 dif.filter(x=>x<FREE).forEach(x=>{for(let i=0;i<ss/4&&off(x)+i*4+4<=u.length;i++)fat.push(v.getUint32(off(x)+i*4,true));});
 const cad=(s,F,sz,base)=>{const o=[];let n=0;while(s<FREE&&n++<1e6){const a=base(s);o.push(u.subarray(a,a+sz));s=F[s];}let t=0;o.forEach(x=>t+=x.length);const r=new Uint8Array(t);t=0;o.forEach(x=>{r.set(x,t);t+=x.length;});return r;};
 const dir=cad(v.getUint32(48,true),fat,ss,off),dv=new DataView(dir.buffer);let wb=null,root=null;
 for(let i=0;i+128<=dir.length;i+=128){const l=dv.getUint16(i+64,true);let n='';for(let k=0;k<l-2;k+=2)n+=String.fromCharCode(dv.getUint16(i+k,true));const e={s:dv.getUint32(i+116,true),z:dv.getUint32(i+120,true)};if(dir[i+66]===5)root=e;else if(/^(Workbook|Book)$/i.test(n))wb=e;}
 if(!wb)throw new Error('No encontré las hojas del Excel.');let D;
 if(wb.z>=v.getUint32(56,true))D=cad(wb.s,fat,ss,off);else{const mf=cad(v.getUint32(60,true),fat,ss,off),mv=new DataView(mf.buffer),MF=[];for(let i=0;i+4<=mf.length;i+=4)MF.push(mv.getUint32(i,true));const mini=cad(root.s,fat,ss,off);const o=[];let s=wb.s,n=0;while(s<FREE&&n++<1e5){o.push(...mini.subarray(s*64,s*64+64));s=MF[s];}D=Uint8Array.from(o);}
 D=D.slice(0,wb.z);const w=new DataView(D.buffer),R=[];for(let p=0;p+4<=D.length;){const t=w.getUint16(p,true),l=w.getUint16(p+2,true);R.push([t,p+4,l,p]);p+=4+l;}
 const b8=R[0]&&w.getUint16(R[0][1],true)===0x600;if(!b8)throw new Error('Este Excel es de una versión muy vieja: abrilo y guardalo como .xlsx.');
 if(R.some(r=>r[0]===0x2F))throw new Error('El Excel tiene contraseña: guardalo sin clave y volvé a subirlo.');
 const SST=[];const i0=R.findIndex(r=>r[0]===0xFC);
 if(i0>=0){const seg=[R[i0]];for(let i=i0+1;R[i]&&R[i][0]===0x3C;i++)seg.push(R[i]);let si=0,p=seg[0][1]+8,fin=seg[0][1]+seg[0][2];const cnt=w.getUint32(seg[0][1]+4,true);
  const sig=()=>{si++;if(!seg[si])return false;p=seg[si][1];fin=p+seg[si][2];return true;},by=()=>{if(p>=fin&&!sig())return 0;return D[p++];},u16=()=>by()|by()<<8;
  for(let q=0;q<cnt;q++){if(p>=fin&&!sig())break;const l=u16();let f=by();const rt=f&8?u16():0,ex=f&4?(u16()|u16()<<16):0;let s='';for(let k=0;k<l;k++){if(p>=fin){if(!sig())break;f=by();}s+=String.fromCharCode(f&1?u16():by());}for(let k=0;k<rt*4+ex;k++)by();SST.push(s);}}
 const rk=x=>{let n;if(x&2)n=(x|0)>>2;else{const b=new DataView(new ArrayBuffer(8));b.setUint32(4,x&0xFFFFFFFC,true);n=b.getFloat64(0,true);}return x&1?n/100:n;};
 const nt=x=>String(+x.toFixed(6)).replace('.',','),str=(a,l,f)=>{let s='';for(let k=0;k<l;k++)s+=String.fromCharCode(f&1?w.getUint16(a+k*2,true):D[a+k]);return s;};
 return R.filter(r=>r[0]===0x85&&D[r[1]+5]===0).map(([,a])=>{const pos=w.getUint32(a,true),nm=str(a+8,D[a+6],D[a+7]),rows=[],put=(r,c,x)=>{const L=rows[r]=rows[r]||[];L[c]=String(x).trim();};
  let i=R.findIndex(r=>r[3]===pos),pend=null;for(i++;R[i]&&R[i][0]!==0x0A;i++){const [t,p,l]=R[i],r=l>=2?w.getUint16(p,true):0,c=l>=4?w.getUint16(p+2,true):0;if(r>20050)continue;
   if(t===0xFD)put(r,c,SST[w.getUint32(p+6,true)]||'');else if(t===0x203)put(r,c,nt(w.getFloat64(p+6,true)));else if(t===0x27E)put(r,c,nt(rk(w.getUint32(p+6,true))));
   else if(t===0xBD){const n=(l-6)/6;for(let k=0;k<n;k++)put(r,c+k,nt(rk(w.getUint32(p+4+k*6+2,true))));}
   else if(t===0x06){if(w.getUint16(p+12,true)!==0xFFFF)put(r,c,nt(w.getFloat64(p+6,true)));else if(D[p+6]===0)pend=[r,c];}
   else if(t===0x207&&pend){put(pend[0],pend[1],str(p+3,w.getUint16(p,true),D[p+2]));pend=null;}else if(t===0x204)put(r,c,str(p+9,w.getUint16(p+6,true),D[p+8]));}
  const o=[];for(let k=0;k<rows.length;k++){const L=rows[k]||[];o.push(Array.from(L,x=>x||''));}return{n:nm,rows:o};});}
/* ---------- PDF: texto con su posición → filas y columnas ---------- */
let libP=null;
async function pdfLib(){if(libP)return libP;return libP=(async()=>{if(typeof VB_PDFJS==='undefined'||typeof DecompressionStream==='undefined')throw new Error('Este navegador no puede leer PDF: actualizalo o subí la lista en Excel.');
 for(const b of VB_PDFJS){const bin=Uint8Array.from(atob(b),c=>c.charCodeAt(0));const s=document.createElement('script');s.textContent=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text();document.head.appendChild(s);s.remove();}
 if(!window.pdfjsLib)throw new Error('No se pudo abrir el lector de PDF.');return window.pdfjsLib;})().catch(e=>{libP=null;throw e;});}
async function pdfLineas(buf,di){const L=await pdfLib();let doc;try{doc=await L.getDocument({data:new Uint8Array(buf),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:0}).promise;}catch(e){throw new Error(/password/i.test(String(e&&e.name))?'El PDF tiene contraseña: pedile al proveedor uno sin clave.':'No se pudo abrir el PDF. Probá con el Excel.');}
 const out=[];const np=Math.min(doc.numPages,400);for(let i=1;i<=np;i++){if(di)di('Leyendo página '+i+' de '+np+'…');const pg=await doc.getPage(i),vp=pg.getViewport({scale:1}),t=await pg.getTextContent();const W=[];
  t.items.forEach(it=>{const s=String(it.str||'');if(!s.trim())return;const [x,y]=vp.convertToViewportPoint(it.transform[4],it.transform[5]),h=Math.hypot(it.transform[2],it.transform[3])||it.height||8,cw=it.width/s.length;
   s.replace(/\S+/g,(w,k)=>{W.push({t:w,x:x+k*cw,r:x+(k+w.length)*cw,y,h});return w;});});
  W.sort((a,b)=>a.y-b.y||a.x-b.x);let cur=null;W.forEach(w=>{if(!cur||Math.abs(w.y-cur.y)>Math.max(2,cur.h*.45)){cur={p:i,y:w.y,h:w.h,w:[]};out.push(cur);}cur.w.push(w);});pg.cleanup();if(i%5===0)await new Promise(r=>setTimeout(r));}
 try{doc.destroy();}catch(e){}out.forEach(l=>{l.w.sort((a,b)=>a.x-b.x);const o=[];l.w.forEach(w=>{const u=o[o.length-1];if(u&&w.x-u.r<w.h*.08&&w.x-u.r>-w.h){u.t+=w.t;u.r=Math.max(u.r,w.r);}else o.push(Object.assign({},w));});l.w=o;});
 out.paginas=np;return out;}
const esPrecio=t=>/^\$?\d[\d.,]*$/.test(t)&&(/[.,]\d/.test(t)||/^\$/.test(t)||t.replace(/\D/g,'').length>=3)&&num(t)>0;
function pdfFilas(L){const D=L.filter(l=>l.w.some(w=>esPrecio(w.t))&&l.w.some(w=>/[a-záéíóúñ]{2}/i.test(w.t))&&l.w.length>1);if(D.length<1)return[];
 const mx=Math.ceil(Math.max(...L.map(l=>l.w[l.w.length-1].r)))+2,cv=new Float64Array(mx+1),hs=D.map(l=>l.h).sort((a,b)=>a-b),h=hs[hs.length>>1];
 D.forEach(l=>l.w.forEach(w=>{for(let x=Math.max(0,Math.floor(w.x));x<=Math.min(mx,Math.ceil(w.r)-1);x++)cv[x]++;}));
 const tol=Math.floor(D.length*.015),min=D.length>=12?Math.max(2.5,h*.35):h*.9,cor=[];let a=-1;for(let x=0;x<=mx;x++){if(cv[x]<=tol){if(a<0)a=x;}else{if(a>0&&x-a>=min)cor.push((a+x)/2);a=-1;}}
 const n=cor.length+1,col=w=>{const m=(w.x+w.r)/2;let i=0;while(i<cor.length&&m>cor[i])i++;return i;};
 let R=L.map(l=>{const r=Array(n).fill('');l.w.forEach(w=>{const i=col(w);r[i]+=(r[i]?' ':'')+w.t;});return r;});
 /* descripción partida en dos columnas: se une lo que no tiene título propio y es texto */
 const dat=new Set(D),tip=i=>{let nu=0,tx=0,co=0,k=0;L.forEach((l,j)=>{if(!dat.has(l))return;const c=R[j][i];if(!c)return;k++;if(/^\$?\s?\d[\d.,]*$/.test(c)&&num(c)>=0)nu++;else if(!/\s/.test(c)&&/\d/.test(c))co++;else tx++;});return!k?'v':nu/k>.7?'n':(co+nu)/k>.7?'c':'t';};
 const hi=cab(R),T=R[0].map((_,i)=>tip(i)),H=hi>=0?R[hi]:null;for(let i=n-1;i>0;i--)if(T[i]!=='n'&&T[i-1]==='t'&&(T[i]==='t'||T[i]==='v')&&(!H||!H[i].trim()||!H[i-1].trim())){R.forEach(r=>{r[i-1]=(r[i-1]+' '+r[i]).trim();r.splice(i,1);});T.splice(i,1);}
 /* dos listas una al lado de la otra: se ponen una abajo de la otra */
 const K=T.join(''),m=K.length%2===0&&K.slice(0,K.length/2)===K.slice(K.length/2)&&/t/.test(K.slice(0,K.length/2))&&/n/.test(K.slice(0,K.length/2));if(m){const q=K.length/2;const o=[];let ini=0;for(let i=1;i<=L.length;i++)if(i===L.length||L[i].p!==L[ini].p){for(let k=0;k<2;k++)for(let j=ini;j<i;j++)o.push(R[j].slice(k*q,k*q+q));ini=i;}R=o;}
 return R.filter(r=>r.some(c=>c));}
/* ---------- qué columna es cada cosa ---------- */
const SY={code:['codigo','cod','cod art','codigo articulo','cod articulo','codigo producto','cod producto','codigo proveedor','cod prov','sku','ref','referencia','codigo interno','id','item','art','nro articulo','n articulo','code'],
 ean:['ean','ean13','codigo de barras','codigo barras','cod barras','cod barra','codigo barra','barcode','cod de barras','gtin'],
 desc:['descripcion','descripcion del articulo','descripcion articulo','descripcion producto','detalle','producto','articulo','nombre','denominacion','descrip','desc','productos','articulos','concepto','mercaderia'],
 cost:['costo','precio costo','precio de costo','costo unitario','costo actualizado','costo final','costo neto','neto','precio neto','precio s iva','precio sin iva','precio unitario','precio lista','precio de lista','lista','precio','p unitario','p unit','unitario','importe','valor','contado','precio contado','precio final','p lista','precios','costo c iva','precio c iva','precio con iva'],
 rub:['rubro','categoria','familia','seccion','linea']};
const quita=h=>N(h).replace(/[$%]/g,'').replace(/\b(ars|usd|u s|en pesos|pesos)\b/g,'').replace(/\s+/g,' ').trim();
const es=(k,h)=>{h=quita(h);return!!h&&(SY[k].includes(h)||k==='cost'&&/^(costo|precio|neto|lista)\b/.test(h)&&!/venta|publico|sugerido|pvp|reventa/.test(h)&&h.length<40||k==='code'&&/^cod(igo)?\b/.test(h)&&!/barra/.test(h)&&h.length<30||k==='desc'&&/^(descripcion|detalle|producto|articulo)\b/.test(h)&&h.length<40);};
function cab(R){let b=-1,bs=1;for(let i=0;i<Math.min(R.length,60);i++){const r=R[i];let s=0;['code','ean','desc','cost','rub'].forEach(k=>{if(r.some(c=>c&&es(k,c)))s++;});if(r.some(c=>esPrecio(String(c))))s-=2;if(s>bs){bs=s;b=i;}}return b;}
function mapear(R,hi,xl){const n=Math.max(...R.map(r=>r.length),0),H=hi>=0?R[hi]:[],M={code:-1,ean:-1,desc:-1,cost:-1,rub:-1},us=new Set();
 const pon=(k,i)=>{if(i>=0&&M[k]<0&&!us.has(i)){M[k]=i;us.add(i);}};
 if(hi>=0){['ean','code','desc','rub'].forEach(k=>{SY[k].forEach(s=>pon(k,H.findIndex(h=>quita(h)===s)));pon(k,H.findIndex((h,i)=>!us.has(i)&&es(k,h||'')));});SY.cost.slice(0,7).forEach(s=>pon('cost',H.findIndex(h=>quita(h)===s)));pon('cost',H.findIndex((h,i)=>!us.has(i)&&/^costo\b/.test(quita(h||''))));SY.cost.forEach(s=>pon('cost',H.findIndex(h=>quita(h)===s)));pon('cost',H.findIndex((h,i)=>!us.has(i)&&es('cost',h||'')));}
 const D=R.slice(hi+1,hi+401),st=[];for(let i=0;i<n;i++){const V=D.map(r=>String(r[i]||'').trim()).filter(Boolean),q=V.length||1;st.push({k:V.length,l:V.reduce((a,x)=>a+x.length,0)/q,nu:V.filter(x=>num(x,xl)>0).length/q,de:V.filter(x=>/[.,]\d{1,4}$/.test(x)||/\$/.test(x)).length/q,to:V.filter(x=>!/\s/.test(x)&&/\d/.test(x)).length/q,le:V.filter(x=>/[a-záéíóúñ]{3}/i.test(x)).length/q,un:new Set(V).size/q});}
 const mej=(k,f)=>{if(M[k]>=0)return;let b=-1,bs=0;st.forEach((s,i)=>{if(us.has(i)||s.k<Math.max(1,D.length*.2))return;const x=f(s,i);if(x>bs){bs=x;b=i;}});pon(k,b);};
 mej('desc',s=>s.le>.6?s.l*s.un:0);mej('cost',(s,i)=>s.nu>.6?(1+s.de)*(i>M.desc?2:1):0);if(M.ean<0)mej('code',s=>s.to>.7&&s.un>.7?s.un+(s.l<16?.5:0):0);return M;}
/* junta las hojas de un Excel que tienen las mismas columnas */
function preparar(H,xl){const X=H.map(h=>{const R=h.rows.filter(r=>r&&r.some(c=>String(c||'').trim())),hi=cab(R),M=mapear(R,hi,xl);let k=0;if(M.cost>=0)R.slice(hi+1).forEach(r=>{if(num(r[M.cost],xl)>0)k++;});return{n:h.n,R,hi,M,k};}).filter(x=>x.R.length);
 if(!X.length)return null;X.sort((a,b)=>b.k-a.k);const b=X[0],ig=X.filter(x=>x===b||x.k&&x.M.code===b.M.code&&x.M.desc===b.M.desc&&x.M.cost===b.M.cost&&x.M.ean===b.M.ean);
 return{H:X,sel:ig.length>1?'*':b.n,ig};}
/* ---------- evaluación contra el inventario ---------- */
const provs=()=>(typeof cmpArr==='function'?cmpArr('suppliers'):S.suppliers||[]).filter(s=>s&&s.activo!==false),pNom=s=>s.razon||s.name||'';
const llave=t=>{const n=N(t);if(!n)return'';const s=provs().find(x=>N(pNom(x))===n);return s?s.id:'n:'+n.slice(0,40);};
const desc=t=>{let f=1;String(t||'').split(/[+ ]+/).filter(Boolean).forEach(x=>{const v=parseFloat(x.replace(',','.'));if(v>0&&v<100)f*=1-v/100;});return f;};
const eanOk=c=>{if(!/^(\d{8}|\d{12,14})$/.test(c))return false;const d=c.padStart(14,'0');let t=0;for(let i=0;i<13;i++)t+=+d[i]*(i%2?1:3);return(10-t%10)%10===+d[13];};
const pal=t=>new Set(N(t).split(' ').filter(x=>x.length>2||/\d/.test(x)));
const parecido=(a,b)=>{const x=pal(a),y=pal(b);if(!x.size||!y.size)return 1;let n=0;x.forEach(w=>{if(y.has(w)||[...y].some(z=>w.length>3&&z.length>3&&(z.startsWith(w.slice(0,4)))))n++;});return n/Math.min(x.size,y.size);};
function evaluar(D,M,o,xl){const sup=o.sup,f=desc(o.desc)*(1+(+o.iva||0)/100)*(o.cur==='usd'?(+o.cot||0):1),act=S.products.filter(p=>!p.archived&&p.id!=='p_envio'&&!(typeof isKit==='function'&&isKit(p)));
 const iP=new Map(),iC=new Map(),iA=new Map(),iN=new Map(),dup=new Set(),add=(m,k,p)=>{if(!k)return;if(m.has(k)&&m.get(k)!==p)dup.add(m===iN?k:'');else m.set(k,p);};
 act.forEach(p=>{(p.cprov||[]).forEach(c=>{if(c&&c.s===sup)iP.set(N(c.c),p);});[p.barcode].concat((p.codes||[]).map(k=>k&&k.c)).forEach(c=>{if(c)iC.set(N(c),p);});[p.cod,p.alt].forEach(c=>{if(c&&!iA.has(N(c)))iA.set(N(c),p);});add(iN,N(pfull(p)),p);if(p.sub)add(iN,N(p.name),p);});
 const R={up:[],nu:[],rev:[],eq:0,sin:[],tot:0,vis:new Set()},vC=new Map(),usd=new Set();
 D.forEach((r,i)=>{const g=k=>M[k]>=0?String(r[M[k]]==null?'':r[M[k]]).trim():'';const cr=g('cost'),v=num(cr,xl),d=g('desc').replace(/\s+/g,' ').slice(0,120),c=g('code').slice(0,40),e=g('ean').replace(/\s/g,'').slice(0,20);
  if(!d&&!c&&!e)return;if(!(v>0)){if((c||e)&&d&&!es('desc',d))R.sin.push([c||e,d,cr]);return;}if(!d&&!c&&!e)return;
  const cost=Math.round(v*f*100);if(!(cost>0)){R.sin.push([c||e,d,cr]);return;}R.tot++;
  const x={i,c,e,d,cost,ch:[],av:[],ru:g('rub')},k=N(c||e)||'d:'+N(d);const an=vC.get(k);if(an){if(an.cost===cost)return void R.tot--;if(!an.av.includes('Está repetido en la lista con otro costo'))an.av.push('Está repetido en la lista con otro costo');x.av.push('Está repetido en la lista con otro costo');}else vC.set(k,x);
  let p=c&&iP.get(N(c)),por='su código';if(!p&&e){p=iC.get(N(e));por='código de barras';}if(!p&&c){p=iC.get(N(c));por='código';}if(!p&&c){p=iA.get(N(c));por='código';}if(!p&&d&&iN.has(N(d))){if(dup.has(N(d)))x.av.push('Hay más de un producto con ese nombre');p=iN.get(N(d));por='nombre';}
  if(p){x.p=p;x.por=por;R.vis.add(p.id);if(por!=='nombre'&&d&&parecido(d,pfull(p))<.2)x.av.push('El código coincide pero el nombre es distinto');const c0=+p.cost||0;
   if(c0>0&&(cost>c0*2.5||cost<c0*.4))x.av.push('El costo cambia demasiado: ¿es por caja o por unidad?');
   if(cost!==c0)x.ch.push({f:'cost',from:c0,to:cost});let np=p.price;if(o.pv==='margen'){if(c0>0&&p.price>0)np=giRound(cost*p.price/c0,o.rd);else if(o.pct!==''&&o.pct>=0)np=giRound(cost*(1+o.pct/100),o.rd);}else if(o.pv==='pct'&&o.pct!=='')np=giRound(cost*(1+o.pct/100),o.rd);
   if(cost!==c0||o.pv==='pct'){if(np>0&&np!==p.price){x.ch.push({f:'price',from:p.price,to:np});if(p.price>0)(p.pres||[]).forEach(q=>{if(q&&q.lv&&q.unit>0){const u=giRound(q.unit*np/p.price,o.rd);if(u>0&&u!==q.unit)x.ch.push({f:'pres:'+q.lv,from:q.unit,to:u});}});}}
   x.np=np;x.link=c&&!(p.cprov||[]).some(q=>q.s===sup&&N(q.c)===N(c));if(!x.ch.length&&!x.av.length){R.eq++;if(x.link)(R.lk=R.lk||[]).push(x);return;}}
  else{x.np=o.pct!==''?giRound(cost*(1+o.pct/100),o.rd):0;const rr=x.ru&&S.rubros.find(q=>q.kind==='rubro'&&N(q.name)===N(x.ru));x.rub=rr?rr.id:o.rub;if(!d)x.av.push('No tiene descripción');}
  (x.av.length?R.rev:x.p?R.up:R.nu).push(x);});
 /* el repetido se detecta recién con el segundo: el primero también va a revisar */
 ['up','nu'].forEach(k=>{R[k]=R[k].filter(x=>x.av.length?(R.rev.push(x),0):1);});
 R.falta=act.filter(p=>(p.cprov||[]).some(c=>c&&c.s===sup)&&!R.vis.has(p.id)).length;return R;}
/* ---------- guardar y deshacer ---------- */
function aplicar(R,o,no,si,file){if(!can('edit_products'))return{err:'Tu rol no puede cambiar productos.'};const T=R.up.concat(o.nuevos?R.nu:[]).filter(x=>!no.has(x.i)).concat(R.rev.filter(x=>si.has(x.i)&&(x.p||o.nuevos&&x.d)));if(!T.length)return{err:'No hay nada marcado para cargar.'};
 const alta=T.filter(x=>!x.p);if(alta.length){if(o.pct==='')return{err:'Poné la ganancia % para calcular el precio de venta de los productos nuevos.'};if(alta.some(x=>!x.rub))return{err:'Elegí la categoría para los productos nuevos.'};}
 S.seqPB=(S.seqPB||0)+1;const b={id:uid(),n:'AM-'+S.seqPB,ts:now(),user:user.name,desc:('Lista de '+o.supN+' · '+file).slice(0,160),changes:[],nuevos:[],undone:0};const pre=giOrigin;giOrigin='Lista de '+o.supN;let act=0;
 const liga=(p,c)=>{if(!c)return;p.cprov=(p.cprov||[]).filter(q=>q.s!==o.sup).concat([{s:o.sup,c}]).slice(-8);};
 try{T.forEach(x=>{if(x.p){const p=prod(x.p.id);if(!p)return;let n=0;x.ch.forEach(c=>{if((giGetField(p,c.f)||0)!==c.from)return;giSetField(p,c.f,c.to);b.changes.push({pid:p.id,f:c.f,from:c.from,to:c.to});n++;});if(n)act++;if(x.link)liga(p,x.c);return;}
   const bc=[x.e,x.c].find(c=>eanOk(String(c||'')))||'';const p={id:uid(),name:x.d.slice(0,80),sub:'',grupo:'',rubro:x.rub,price:x.np,cost:x.cost,stock:0,unit:'u',barcode:bc,plu:'',menu:!!o.web,active:true,desc:'',featured:false,pres:[]};if(x.c&&x.c!==bc)liga(p,x.c);else if(x.c)liga(p,x.c);S.products.push(p);b.nuevos.push(p.id);});
  (R.lk||[]).forEach(x=>liga(x.p,x.c));
  giBatches().push(b);audit('LISTA_PROVEEDOR',b.n+' · '+b.desc+' · '+act+' actualizados · '+b.nuevos.length+' nuevos');
  const C=S.cfg.lprov=S.cfg.lprov||{};C[o.sup]={n:o.supN,iva:o.iva,desc:o.desc,pv:o.pv,pct:o.pct,rd:o.rd,rub:o.rub,cur:o.cur,ts:now()};save();}finally{giOrigin=pre;}
 try{if(typeof pubReload==='function')pubReload();}catch(e){}return{b,act,nu:b.nuevos.length};}
{const _u=giBulkUndo;giBulkUndo=function(id){const b=giBatches().find(x=>x.id===id),N0=b&&!b.undone&&b.nuevos||[];const r=_u.apply(this,arguments);if(r.err||!N0.length)return r;let q=0;const us=new Set();S.sales.forEach(s=>(s.items||[]).forEach(i=>us.add(i.pid)));(S.receipts||[]).concat(S.pOrders||[],S.sordr||[]).forEach(o=>(o.items||[]).forEach(i=>i&&us.add(i.pid)));
  S.products=S.products.filter(p=>{if(!N0.includes(p.id)||us.has(p.id)||+p.stock)return true;q++;return false;});audit('LISTA_PROVEEDOR_DESHECHA',b.n+' · '+q+' productos nuevos quitados'+(q<N0.length?' · '+(N0.length-q)+' quedan porque ya se usaron':''));save();r.ok+=q;r.skip+=N0.length-q;return r;};}
/* ---------- pantalla ---------- */
let V=null;const pc=(a,b)=>a>0?(b>=a?'+':'−')+numAR(Math.abs(b-a)/a*100,1)+' %':'';
function abrir(){if(!can('edit_products')||!can('view_cost'))return toast('Para cargar listas hace falta permiso de productos y de costos.',1);V={o:{sup:'',supN:'',iva:'0',desc:'',cur:'ars',cot:'',pv:'margen',pct:'',rd:0,rub:'',nuevos:true,web:false},no:new Set(),si:new Set(),tab:'up'};
 const w=V.w=modal('Cargar lista del proveedor',`<div class="lp"><p style="margin-top:0">Subí la lista como te la manda el proveedor. Antes de guardar ves qué cambia.</p>
 <label for="lp-s">Proveedor</label><input id="lp-s" list="lp-sl" maxlength="80" autocomplete="off" placeholder="Elegilo o escribí el nombre"><datalist id="lp-sl">${[...new Set(provs().map(pNom).concat(Object.values(S.cfg.lprov||{}).map(x=>x.n)))].filter(Boolean).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <label for="lp-f">Archivo (Excel o PDF)</label><input id="lp-f" type="file" accept=".xlsx,.xls,.csv,.txt,.tsv,.pdf,application/pdf"><div id="lp-e" role="status" aria-live="polite"></div><div id="lp-b"></div></div>`,{wide:true,okText:'Ver los cambios',onOk:()=>{paso();return false;}});
 $('#lp-f',w).addEventListener('change',leer);$('#lp-s',w).addEventListener('change',()=>{prov();if(V.t)pinta();});w.addEventListener('change',e=>{if(!/^(pct|cot|desc)$/.test(e.target.dataset.lpo||''))cambio(e);});let tm;w.addEventListener('input',e=>{if(/^(pct|cot|desc)$/.test(e.target.dataset.lpo||'')){clearTimeout(tm);V.pend=()=>{V.pend=null;cambio(e);};tm=setTimeout(()=>{if(V&&V.pend)V.pend();},450);}});w.addEventListener('click',clic);}
const est=(t,m)=>{const e=$('#lp-e',V.w);if(e)e.innerHTML=t?`<div class="${m?'errbox':'okbox'}">${esc(t)}</div>`:'';};
function prov(){const t=val('lp-s').replace(/[<>]/g,'').trim(),o=V.o;o.supN=t;o.sup=llave(t);const c=(S.cfg.lprov||{})[o.sup];if(c&&V.mem!==o.sup){V.mem=o.sup;['iva','desc','pv','pct','rd','cur'].forEach(k=>{if(c[k]!==undefined)o[k]=c[k];});if(S.rubros.some(r=>r.id===c.rub))o.rub=c.rub;}}
async function leer(ev){const f=ev.target.files[0];if(!f)return;const my=V;V.t=null;$('#lp-b',V.w).innerHTML='';prov();if(f.size>25e6)return est('El archivo supera 25 MB.',1);est('Leyendo '+f.name+'…');
 try{const buf=await f.arrayBuffer(),u=new Uint8Array(buf,0,Math.min(8,buf.byteLength)),sg=String.fromCharCode(...u);let H,xl=true;
  if(/^%PDF/.test(sg)||/\.pdf$/i.test(f.name)){xl=false;const L=await pdfLineas(buf,t=>{if(V===my)est(t);});if(L.reduce((a,l)=>a+l.w.length,0)<8)throw new Error('El PDF es una foto o un escaneo: no tiene texto para leer. Pedile al proveedor el Excel o el PDF original.');H=[{n:'PDF',rows:pdfFilas(L)}];V.pag=L.paginas;if(!H[0].rows.length)throw new Error('No encontré precios en el PDF.');}
  else if(sg.startsWith('PK')){H=[];const r0=await xlsxRows(buf,0),n=(xlsxRows.hojas||['Hoja 1']).slice(0,40);H.push({n:n[0]||'Hoja 1',rows:r0});for(let i=1;i<n.length;i++){try{H.push({n:n[i],rows:await xlsxRows(buf,i)});}catch(e){}}}
  else if(u[0]===0xD0&&u[1]===0xCF)H=xlsRows(buf);
  else{let t=new TextDecoder('utf-8').decode(buf);if(t.includes('\uFFFD'))t=new TextDecoder('windows-1252').decode(buf);if(/<table/i.test(t)){const d=new DOMParser().parseFromString(t,'text/html');H=[{n:'Hoja 1',rows:[...d.querySelectorAll('tr')].map(r=>[...r.querySelectorAll('td,th')].map(c=>c.textContent.trim()))}];}else H=[{n:'Lista',rows:parseCSV(t)}];xl=false;}
  if(V!==my)return;const P=preparar(H,xl);if(!P)throw new Error('El archivo está vacío.');V.xl=xl;V.P=P;V.file=f.name;V.sel=P.sel;elegir();est('');if(!V.D.length)throw new Error('No encontré filas con datos.');if(V.D.length>20000)throw new Error('La lista tiene más de 20.000 filas: subila en partes.');
  const mu=V.D.slice(0,300).map(r=>String(r[V.M.cost]||'')).join(' ')+' '+(V.H||[]).join(' ');if(/u\$s|usd|d[oó]lar/i.test(mu)&&V.mem!==V.o.sup)V.o.cur='usd';if(/\bc(on|\/)?\s*iva/i.test((V.H||[])[V.M.cost]||''))V.o.iva='0';
  V.t=1;pinta();}catch(e){if(V===my){V.t=null;$('#lp-b',V.w).innerHTML='';est(String(e&&e.message||e),1);}}}
function elegir(){const P=V.P,L=V.sel==='*'?P.ig:P.H.filter(h=>h.n===V.sel),b=L[0];V.M=Object.assign({},b.M);V.H=b.hi>=0?b.R[b.hi]:[];V.D=[];L.forEach(h=>{V.D=V.D.concat(h.R.slice(h.hi+1));});V.no.clear();V.si.clear();}
const op=(L,v)=>L.map(([k,t])=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`).join('');
function pinta(){const o=V.o,b=$('#lp-b',V.w);if(!V.t||!b)return;const n=Math.max(...V.D.slice(0,400).map(r=>r.length),V.H.length),ej=i=>{const r=V.D.find(x=>num(x[V.M.cost],V.xl)>0&&x[i]);return r?String(r[i]).slice(0,22):'';};
 const cols=[['-1','— no está —']].concat(Array.from({length:n},(_,i)=>[i,(V.H[i]?String(V.H[i]).slice(0,28):'Columna '+(i+1))+(ej(i)?' · ej. '+ej(i):'')])),sc=(k,t)=>`<div><label for="lp-c-${k}">${t}</label><select id="lp-c-${k}" data-lpm="${k}">${op(cols,V.M[k])}</select></div>`;
 b.innerHTML=`<div class="lp-sec"><h4>1. Qué tiene cada columna</h4>${V.P.H.length>1?`<label for="lp-h">Hoja del Excel</label><select id="lp-h">${op((V.P.ig.length>1?[['*','Todas las que tienen lista ('+V.P.ig.length+' hojas)']]:[]).concat(V.P.H.map(h=>[h.n,h.n+' · '+h.k+' precios'])),V.sel)}</select>`:''}
 <div class="lp-g">${sc('code','Código')}${sc('desc','Descripción')}${sc('cost','Precio de costo')}${sc('ean','Código de barras (si está)')}</div></div>
 <div class="lp-sec"><h4>2. Cómo se calcula</h4><div class="lp-g"><div><label for="lp-iva">El costo de la lista</label><select id="lp-iva" data-lpo="iva">${op([['0','Ya es el costo final'],['21','Sumarle IVA 21 %'],['10.5','Sumarle IVA 10,5 %']],o.iva)}</select></div>
 <div><label for="lp-desc">Descuento que te hacen (%)</label><input id="lp-desc" data-lpo="desc" inputmode="decimal" placeholder="Ej.: 10 o 30+5" value="${esc(o.desc)}"></div>
 <div><label for="lp-cur">Moneda</label><select id="lp-cur" data-lpo="cur">${op([['ars','Pesos'],['usd','Dólares']],o.cur)}</select></div>${o.cur==='usd'?`<div><label for="lp-cot">Cotización del dólar ($)</label><input id="lp-cot" data-lpo="cot" inputmode="decimal" value="${esc(o.cot)}"></div>`:''}
 <div><label for="lp-pv">Precio de venta de los que ya tenés</label><select id="lp-pv" data-lpo="pv">${op([['margen','Mantener mi ganancia'],['mant','No tocarlo, sólo el costo'],['pct','Costo + ganancia %']],o.pv)}</select></div>
 <div><label for="lp-pct">Ganancia % ${o.pv==='pct'?'':'(para los nuevos)'}</label><input id="lp-pct" data-lpo="pct" inputmode="decimal" placeholder="Ej.: 40" value="${esc(String(o.pct).replace('.',','))}"></div>
 <div><label for="lp-rd">Redondeo</label><select id="lp-rd" data-lpo="rd">${op([[0,'Sin redondeo'],[10,'A $ 10'],[50,'A $ 50'],[100,'A $ 100']],o.rd)}</select></div>
 <div><label for="lp-rub">Categoría de los nuevos</label><select id="lp-rub" data-lpo="rub"><option value="">Elegir…</option>${op(S.rubros.filter(r=>r.kind==='rubro'&&r.active!==false).map(r=>[r.id,r.name]),o.rub)}</select></div></div>
 <label class="lp-ck"><input type="checkbox" data-lpo="nuevos" ${o.nuevos?'checked':''}> Crear los productos que no tengo (con stock 0)</label><label class="lp-ck"><input type="checkbox" data-lpo="web" ${o.web?'checked':''}> Mostrar los nuevos en la tienda online</label></div><div id="lp-r"></div>`;
 res();}
function res(){const o=V.o,r=$('#lp-r',V.w),ok=V.w.querySelector('.mf [data-m=ok]');if(!r)return;V.w._err('');V.R=null;const falta=!o.sup?'Escribí el proveedor: los códigos de la lista son de él.':V.M.cost<0?'Elegí la columna del precio de costo.':V.M.desc<0&&V.M.code<0&&V.M.ean<0?'Elegí la columna del código o de la descripción.':o.cur==='usd'&&!(o.cot>0)?'Escribí la cotización del dólar.':'';
 if(falta){r.innerHTML=`<div class="warnbox">${falta}</div>`;ok.textContent='Cargar';ok.disabled=true;return;}
 const R=V.R=evaluar(V.D,V.M,o,V.xl),T=[['up','Cambian de costo',R.up],['nu','Nuevos',R.nu],['rev','Para revisar',R.rev]];if(!(V.tab in R)||!R[V.tab].length)V.tab=(T.find(t=>t[2].length)||T[0])[0];
 const sb=R.up.filter(x=>x.cost>(+x.p.cost||0)&&x.p.cost>0),m=sb.length?sb.reduce((a,x)=>a+(x.cost-x.p.cost)/x.p.cost*100,0)/sb.length:0;
 r.innerHTML=`<div class="lp-sec"><h4>3. Qué va a cambiar</h4><p class="lp-k"><b>${R.tot}</b> artículos leídos${V.pag&&!V.xl?' en '+V.pag+' página(s)':''}${sb.length?' · '+sb.length+(sb.length===1?' sube, ':' suben, en promedio ')+numAR(m,1)+' %':''}${R.eq?' · '+R.eq+' sin cambios':''}${R.falta?' · '+R.falta+' de este proveedor no vinieron en la lista':''}</p>
 <div class="lp-t" role="tablist">${T.map(([k,t,L])=>`<button type="button" role="tab" data-lpt="${k}" aria-selected="${V.tab===k}">${t} <span>${L.length}</span></button>`).join('')}</div><div id="lp-l">${lista()}</div>
 ${R.sin.length?`<details><summary>${R.sin.length===1?'1 renglón':R.sin.length+' renglones'} sin precio válido (no se cargan)</summary><p class="sm mut">${R.sin.slice(0,40).map(x=>esc(x.filter(Boolean).join(' · '))).join('<br>')}</p></details>`:''}</div>`;boton();}
const marc=x=>x.av.length?V.si.has(x.i):!V.no.has(x.i);
function lista(){const R=V.R,L=R[V.tab],nu=V.tab==='nu';if(!L.length)return'<p class="mut">No hay artículos acá.</p>';if(nu&&!V.o.nuevos)return'<p class="mut">Los nuevos no se van a crear: está apagado en el paso 2.</p>';
 return`<div class="tw"><table data-nosort data-vbt-off class="nocards"><thead><tr><th><input type="checkbox" data-lpa aria-label="Marcar todos" ${L.every(marc)?'checked':''}></th><th>Artículo</th><th class="r">Costo</th><th class="r">Venta</th></tr></thead><tbody>${L.slice(0,250).map(x=>{const p=x.p,c0=p?+p.cost||0:0,v1=x.np||(p?p.price:0);return`<tr><td><input type="checkbox" data-lpx="${x.i}" ${marc(x)?'checked':''} aria-label="Cargar ${esc(x.d||x.c)}"></td><td><b>${esc(p?pfull(p):x.d||'Sin descripción')}</b><small>${esc([x.c||x.e,p&&N(x.d)!==N(pfull(p))?x.d:'',p?'por '+x.por:''].filter(Boolean).join(' · '))}</small>${x.av.map(a=>`<small class="lp-av">⚠ ${esc(a)}</small>`).join('')}</td>
  <td class="r">${p&&c0?`<small>${money(c0)}</small>`:''}<b>${money(x.cost)}</b>${p&&c0&&c0!==x.cost?`<small class="${x.cost>c0?'lp-up':'lp-dn'}">${pc(c0,x.cost)}</small>`:''}</td><td class="r">${p&&v1!==p.price?`<small>${money(p.price)}</small>`:''}<b>${v1>0?money(v1):'—'}</b>${v1>0&&v1<=x.cost?'<small class="lp-av">Sin ganancia</small>':''}</td></tr>`;}).join('')}</tbody></table></div>${L.length>250?`<p class="sm mut">Se ven los primeros 250 de ${L.length}. Se cargan todos los marcados.</p>`:''}`;}
function boton(){const R=V.R,ok=V.w.querySelector('.mf [data-m=ok]');const a=R.up.filter(marc).length+R.rev.filter(x=>x.p&&marc(x)).length,n=V.o.nuevos?R.nu.filter(marc).length+R.rev.filter(x=>!x.p&&marc(x)).length:0;ok.disabled=!(a+n);ok.textContent=a+n?'Cargar: '+[a?a+' cambian':'',n?n+(n===1?' nuevo':' nuevos'):''].filter(Boolean).join(' y '):'Nada para cargar';}
function cambio(e){const t=e.target,d=t.dataset,o=V.o;if(!V.t)return;if(d.lpm){V.M[d.lpm]=+t.value;V.no.clear();V.si.clear();res();}else if(t.id==='lp-h'){V.sel=t.value;elegir();pinta();}
 else if(d.lpo){const k=d.lpo;if(t.type==='checkbox')o[k]=t.checked;else if(k==='pct'||k==='cot'){const v=t.value.trim()===''?'':parseNum(t.value);if(v!==''&&!(v>=0&&v<1e5)){V.w._err('Escribí un número válido.');return;}o[k]=v;}else if(k==='rd')o[k]=+t.value;else o[k]=t.value.replace(/[<>]/g,'').trim();if(k==='cur'||k==='pv')pinta();else res();}
 else if(d.lpx!==undefined||d.lpa!==undefined){const L=d.lpa!==undefined?V.R[V.tab]:[V.R[V.tab].find(x=>x.i===+d.lpx)];L.forEach(x=>{const s=x.av.length?V.si:V.no,on=x.av.length?t.checked:!t.checked;on?s.add(x.i):s.delete(x.i);});if(d.lpa!==undefined)$('#lp-l',V.w).innerHTML=lista();boton();}}
function clic(e){const b=e.target.closest('[data-lpt]');if(!b||!V.R)return;V.tab=b.dataset.lpt;$$('[data-lpt]',V.w).forEach(x=>x.setAttribute('aria-selected',x===b));$('#lp-l',V.w).innerHTML=lista();}
function paso(){if(V.pend)V.pend();if(!V.t)return V.w._err('Elegí el archivo de la lista.');if(!V.R)return;const r=aplicar(V.R,V.o,V.no,V.si,V.file);if(r.err)return V.w._err(r.err);V.w.remove();
 modal('Lista cargada',`<p><b>${esc(V.o.supN)}</b>: ${[r.act?r.act+(r.act===1?' producto actualizado':' productos actualizados'):'',r.nu?r.nu+(r.nu===1?' nuevo':' nuevos'):''].filter(Boolean).join(' y ')||'quedaron enlazados los códigos'}.</p><p class="sm mut">Queda guardado en el historial de precios. Si algo salió mal, deshacé toda la carga acá o en «Precios y etiquetas».</p><button type="button" class="btn" data-act="lpDeshacer" data-id="${r.b.id}">Deshacer esta carga</button>`,{noCancel:true,okText:'Listo'});V=null;rerender();}
A.lpDeshacer=el=>{const w=el.closest('.ov');confirmBox('Deshacer la carga','Vuelven los costos y precios anteriores y se quitan los productos nuevos que todavía no se usaron.',()=>{const r=giBulkUndo(el.dataset.id);if(r.err)return toast(r.err,1);if(w)w.remove();toast('Carga deshecha'+(r.skip?' · '+r.skip+' sin tocar porque ya cambiaron':''));rerender();},'Deshacer');};
A.lpAbrir=abrir;
window.LPROV={num,xlsRows,pdfLineas,pdfFilas,preparar,evaluar,aplicar,cab,mapear,llave};
/* accesos: Productos y stock · Precios y etiquetas (reemplaza el pegado como primera opción) · Proveedores */
const BT='<button class="btn" data-act="lpAbrir">📄 Cargar lista</button>',lpOn=typeof vbMod==='function'?vbMod('lista_prov','Cargar la lista del proveedor','Subí el Excel o PDF del proveedor y actualizá costos y precios, con vista previa y deshacer.',{scr:'inventario'}):()=>true,puede=()=>lpOn()&&can('edit_products')&&can('view_cost');
if(SCREENS.inventario){const _r=SCREENS.inventario.render;SCREENS.inventario.render=function(){const h=_r.apply(this,arguments);if(typeof h!=='string'||!puede())return h;const k='<button class="btn gold" data-act="pedit" data-id="">';return h.includes(k)?h.replace(k,BT+k):h;};}
if(SCREENS.precios){const _r=SCREENS.precios.render;SCREENS.precios.render=function(){const h=_r.apply(this,arguments),k='<h3 style="margin-top:0">Lista del proveedor</h3>';return typeof h==='string'&&puede()&&h.includes(k)?h.replace(k,k+'<p><button class="btn gold" data-act="lpAbrir">📄 Cargar desde Excel o PDF</button></p><p class="sm mut">También podés pegarla:</p>'):h;};}
if(SCREENS.proveedores){const _r=SCREENS.proveedores.render;SCREENS.proveedores.render=function(){const h=_r.apply(this,arguments);if(typeof h!=='string'||!puede()||h.includes('lpAbrir'))return h;const i=h.indexOf('</h1>');return i<0?h:h.slice(0,i+5)+BT+h.slice(i+5);};}
const st=document.createElement('style');st.textContent='.lp h4{margin:0 0 .5rem}.lp-sec{border-top:1px solid var(--line);margin-top:1rem;padding-top:1rem}.lp-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem .9rem}.lp-g select,.lp-g input{width:100%}.lp-ck{display:flex;gap:.6rem;align-items:center;min-height:44px;font-weight:500}.lp input[type=checkbox]{width:22px;height:22px;min-height:0;flex:none;margin:0}.lp-t{display:flex;gap:.3rem;overflow-x:auto;border-bottom:1px solid var(--line);margin-bottom:.5rem}.lp-t button{font:inherit;font-weight:600;white-space:nowrap;background:none;border:0;border-bottom:3px solid transparent;color:var(--mut);padding:.7rem .7rem;min-height:44px;cursor:pointer}.lp-t button[aria-selected=true]{color:var(--ink);border-color:var(--gold)}.lp td.r b,.lp td.r small{white-space:nowrap}.lp td small{display:block;font-size:.84rem;color:var(--mut)}.lp .lp-av{color:var(--red);font-weight:600}.lp .lp-up{color:var(--red)}.lp .lp-dn{color:var(--ok,#15803d)}#lp-l .tw{max-height:46vh;overflow:auto}#lp-e{margin-top:.6rem}@media(max-width:560px){.lp-g{grid-template-columns:1fr}.lp td{font-size:.88rem;letter-spacing:-.01em}.lp td,.lp th{padding:.5rem .3rem}}';document.head.appendChild(st);
})();
