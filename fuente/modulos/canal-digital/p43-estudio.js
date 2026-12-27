/* ===== V27.62 · Estudio de diseño, Kit de marca y Cartelera TV (sólo Almacén RAVE) =====
   Adaptación del pedido «Módulo de Diseño, Etiquetas, Cartelería y Cartelera Digital» al sistema real:
   una página sin librerías externas (funciona sin internet), dibujo propio en <canvas> 2D.
   - Kit de marca (S.cfg.brand): logo, 2 colores, tipografía, teléfono/WhatsApp, dirección, redes y enlace del menú.
     Toda plantilla nueva toma el logo, los colores y los datos del comercio.
   - Estudio (S.designs): plantillas por tipo (ofertas 3×3 y 4×4, cartel OFERTA/LIQUIDACIÓN, historia, post, carta por rubro,
     sticker de delivery, aranceles), productos del inventario con 4 modos de precio, QR (menú, WhatsApp, Maps, enlace),
     textos, formas y stickers. Arrastrar, cambiar tamaño, guías de alineación, capas, deshacer/rehacer (Ctrl+Z / Ctrl+Y),
     cambio de formato en 1 clic (9:16, 1:1, A4 vertical/horizontal, A3, TV 16:9), PNG en alta, impresión A4/A3 y compartir.
     Cada producto guarda su precio al diseñar: si cambió en el sistema, avisa y actualiza todos con un botón.
     «Quitar fondo blanco» para fotos de producto con fondo claro (sin servicios externos).
   - Cartelera TV (S.tvs): listas de diseños por pantalla, rotación cada N segundos o fija, pantalla completa sin cursor;
     se redibuja cada 2 s con los precios y el stock actuales: «AGOTADO» aparece solo cuando un producto queda sin stock.
   Las etiquetas de góndola masivas ya existen en «Etiquetas» (editor en mm, cola por cambios de precio, A4 y térmicas). */
const ST_FMT={story:{t:'Historia 9:16',w:1080,h:1920},post:{t:'Post 1:1',w:1080,h:1080},a4v:{t:'A4 vertical',w:2480,h:3508,mm:[210,297]},a4h:{t:'A4 horizontal',w:3508,h:2480,mm:[297,210]},a3:{t:'A3 afiche',w:3508,h:4961,mm:[297,420]},tv:{t:'TV 16:9',w:1920,h:1080}};
const ST_FONTS=['Poppins','Playfair Display','Georgia','Arial','Impact'];
const designsL=()=>S.designs||(S.designs=[]);const tvsL=()=>S.tvs||(S.tvs=[]);
const stUid=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function stBrand(){const b=(S.cfg.brand=S.cfg.brand||{});const t=S.tenant||{};return{name:b.name||t.name||'Mi comercio',logo:b.logo||'',c1:b.c1||'#FF841A',c2:b.c2||'#0B0B0D',font:b.font||'Poppins',
 tel:b.tel||t.phone||'',wa:b.wa||t.phone||'',addr:b.addr||t.addr||t.address||'',ig:b.ig||'',fb:b.fb||'',url:b.url||(location.origin+location.pathname)};}
/* ---------- precios por modo ---------- */
function stPrice(o){const p=prod(o.pid);if(!p)return{main:'—',sub:'',cur:0};const pr=+p.price||0;const u=p.unit&&p.unit!=='u'?'/'+unitLbl(p.unit):'';
 if(o.mode==='promo'){const n=Math.max(2,+o.promoN||2),v=o.promoP>0?o.promoP:Math.round(pr*n*.9);return{main:n+' x '+money(v),sub:'Unidad '+money(pr),cur:pr};}
 if(o.mode==='cash'){const c=Math.round(pr*(1-(+o.cashPct||10)/100));return{main:money(c),sub:'Efectivo · Lista '+money(pr),cur:pr};}
 if(o.mode==='pct'){const d=Math.max(1,Math.min(90,+o.pct||20));return{main:money(Math.round(pr*(1-d/100))),sub:'-'+d+'% · antes '+money(pr),cur:pr,off:d};}
 return{main:money(pr)+u,sub:'',cur:pr};}
const stOutdated=d=>d.objs.filter(o=>o.t==='prod'&&prod(o.pid)&&(+prod(o.pid).price||0)!==o.priceAt);
/* ---------- imágenes ---------- */
const ST_IMC={};let stOnImg=null;
function stImg(src){if(!src)return null;let c=ST_IMC[src];if(c)return c.ok?c.img:null;const img=new Image();if(!/^data:/.test(src))img.crossOrigin='anonymous';c=ST_IMC[src]={img,ok:false};
 img.onload=()=>{c.ok=true;if(stOnImg)stOnImg();};img.onerror=()=>{c.err=true;};img.src=src;return null;}
/* ---------- dibujo ---------- */
function stRR(c,x,y,w,h,r){r=Math.max(0,Math.min(r||0,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function stWrap(c,txt,x,y,w,lh,max,align){const words=String(txt||'').split(/\s+/);const lines=[];let cur='';
 String(txt||'').split('\n').forEach(par=>{cur='';par.split(/\s+/).forEach(wd=>{const t=cur?cur+' '+wd:wd;if(c.measureText(t).width>w&&cur){lines.push(cur);cur=wd;}else cur=t;});lines.push(cur);});
 const L=lines.slice(0,max||99);if(lines.length>(max||99)){let l=L[L.length-1];while(l&&c.measureText(l+'…').width>w)l=l.slice(0,-1);L[L.length-1]=l+'…';}
 c.textAlign=align||'left';const ax=align==='center'?x+w/2:align==='right'?x+w:x;L.forEach((l,i)=>c.fillText(l,ax,y+i*lh));return L.length*lh;}
function stContain(c,img,x,y,w,h){const s=Math.min(w/img.width,h/img.height);const dw=img.width*s,dh=img.height*s;c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
function stCover(c,img,x,y,w,h){const s=Math.max(w/img.width,h/img.height);const sw=w/s,sh=h/s;c.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h);}
function stQRUrl(o){const B=stBrand();if(o.kind==='wa')return 'https://wa.me/'+String(B.wa).replace(/\D/g,'')+(o.msg?'?text='+encodeURIComponent(o.msg):'');if(o.kind==='maps')return 'https://maps.google.com/?q='+encodeURIComponent(o.val||B.addr||B.name);if(o.kind==='url')return o.val||B.url;return B.url;}
function stDrawObj(c,o,D,opt){const B=stBrand();c.save();if(o.op!=null)c.globalAlpha=o.op;
 if(o.t==='rect'){stRR(c,o.x,o.y,o.w,o.h,o.r||0);c.fillStyle=o.fill||B.c1;c.fill();if(o.stroke){c.lineWidth=o.sw||6;c.strokeStyle=o.stroke;c.stroke();}}
 else if(o.t==='text'){c.fillStyle=o.color||'#fff';let fz=o.size;const fnt=z=>(o.weight||700)+' '+z+'px "'+(o.font||B.font)+'", sans-serif';c.font=fnt(fz);
  if(o.max===1){while(fz>8&&c.measureText(String(o.txt||'')).width>o.w){fz=Math.floor(fz*.94);c.font=fnt(fz);}}c.textBaseline='top';stWrap(c,o.txt,o.x,o.y+(o.max===1?(o.size-fz)/2:0),o.w,fz*1.15,o.max||20,o.align||'left');}
 else if(o.t==='img'||o.t==='logo'){const src=o.t==='logo'?B.logo:o.src;const im=stImg(src);if(im){if(o.r){stRR(c,o.x,o.y,o.w,o.h,o.r);c.clip();}(o.fit==='cover'?stCover:stContain)(c,im,o.x,o.y,o.w,o.h);}
  else if(opt&&opt.edit){c.strokeStyle='rgba(128,128,128,.6)';c.setLineDash([12,10]);c.lineWidth=4;c.strokeRect(o.x,o.y,o.w,o.h);c.setLineDash([]);c.fillStyle='rgba(128,128,128,.8)';c.font='600 '+Math.max(18,o.h/8)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.t==='logo'?'Logo (cargalo en Kit de marca)':'Imagen',o.x+o.w/2,o.y+o.h/2);}}
 else if(o.t==='qr'){let m=null;try{m=QR.encode(stQRUrl(o));}catch(e){}c.fillStyle='#fff';stRR(c,o.x,o.y,o.w,o.h,o.w*.04);c.fill();if(m){const n=m.length,q=2,cell=o.w/(n+q*2);c.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])c.fillRect(o.x+(x+q)*cell,o.y+(y+q)*cell,Math.ceil(cell),Math.ceil(cell));}}
 else if(o.t==='sticker'){const r=Math.min(o.w,o.h)/2;c.fillStyle=o.fill||'#E53935';if(o.shape==='circle'){c.beginPath();c.arc(o.x+o.w/2,o.y+o.h/2,r,0,Math.PI*2);c.fill();}else{stRR(c,o.x,o.y,o.w,o.h,o.h/2);c.fill();}
  c.fillStyle=o.color||'#fff';c.font='800 '+Math.round(o.h*.36)+'px "'+B.font+'", sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(o.txt,o.x+o.w/2,o.y+o.h/2,o.w*.88);}
 else if(o.t==='prod'){const p=prod(o.pid);const P=stPrice(o);const pad=o.w*.06;stRR(c,o.x,o.y,o.w,o.h,o.w*.06);c.fillStyle=o.bg||'#fff';c.fill();
  const ih=o.h*.5;const src=p?(o.img||prodImg(p)):'';const im=stImg(src);if(im)stContain(c,im,o.x+pad,o.y+pad,o.w-pad*2,ih-pad);
  else{c.fillStyle='rgba(0,0,0,.06)';stRR(c,o.x+pad,o.y+pad,o.w-pad*2,ih-pad,o.w*.04);c.fill();c.fillStyle='rgba(0,0,0,.35)';c.font='800 '+Math.round(ih*.32)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';const em=p&&window.vbEmo?vbEmo(p):'';if(em){c.fillStyle='#000';c.font=Math.round(ih*.5)+'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';}c.fillText(em||(p?p.name:'?').split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase(),o.x+o.w/2,o.y+pad+(ih-pad)/2);}
  const fs=Math.max(14,o.w*.085);c.fillStyle=o.ink||'#111';c.font='700 '+fs+'px "'+B.font+'", sans-serif';c.textBaseline='top';let y=o.y+ih+pad*.6;y+=stWrap(c,p?p.name:'Producto eliminado',o.x+pad,y,o.w-pad*2,fs*1.12,2,'center');
  if(p&&p.sub&&o.showSub!==false){c.font='500 '+(fs*.72)+'px "'+B.font+'", sans-serif';c.fillStyle='rgba(0,0,0,.55)';c.textAlign='center';c.fillText(p.sub,o.x+o.w/2,y+fs*.1);}
  const bh=o.h*.2,bw=o.w-pad*2,by=o.y+o.h-bh-pad;stRR(c,o.x+pad,by,bw,bh,bh*.22);c.fillStyle=o.badge||B.c1;c.fill();c.fillStyle=o.badgeInk||B.c2;c.textAlign='center';c.textBaseline='middle';
  c.font='800 '+Math.round(bh*(P.sub?.42:.55))+'px "'+B.font+'", sans-serif';c.fillText(P.main,o.x+o.w/2,by+bh*(P.sub?.38:.52),bw*.92);if(P.sub){c.font='600 '+Math.round(bh*.22)+'px "'+B.font+'", sans-serif';c.fillText(P.sub,o.x+o.w/2,by+bh*.78,bw*.92);}
  if(P.off){const r=o.w*.13;c.fillStyle='#E53935';c.beginPath();c.arc(o.x+o.w-r*.9,o.y+r*.9,r,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.font='800 '+Math.round(r*.62)+'px sans-serif';c.fillText('-'+P.off+'%',o.x+o.w-r*.9,o.y+r*.92);}
  if(p&&o.agotado!==false&&(+p.stock||0)<=0&&!isKit(p)){c.save();stRR(c,o.x,o.y,o.w,o.h,o.w*.06);c.clip();c.fillStyle='rgba(0,0,0,.55)';c.fillRect(o.x,o.y,o.w,o.h);c.translate(o.x+o.w/2,o.y+o.h/2);c.rotate(-Math.PI/9);c.fillStyle='#E53935';c.fillRect(-o.w,-o.h*.08,o.w*2,o.h*.16);c.fillStyle='#fff';c.font='900 '+Math.round(o.h*.1)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('AGOTADO',0,0);c.restore();}}
 c.restore();}
function stRender(c,D,scale,opt){const F=ST_FMT[D.fmt]||ST_FMT.post;c.save();c.scale(scale,scale);c.fillStyle=D.bg||stBrand().c2;c.fillRect(0,0,F.w,F.h);
 if(D.bgImg){const im=stImg(D.bgImg);if(im)stCover(c,im,0,0,F.w,F.h);}D.objs.forEach(o=>stDrawObj(c,o,D,opt));c.restore();}
/* ---------- plantillas ---------- */
function stPickProds(n,rubro){let L=S.products.filter(p=>p.active&&!p.archived&&(!rubro||p.rubro===rubro)&&(+p.price||0)>0);
 try{if(typeof posTopIds==='function'){const top=posTopIds();const idx=id=>{const i=top.indexOf(id);return i<0?1e9:i;};L.sort((a,b)=>idx(a.id)-idx(b.id));}}catch(e){}return L.slice(0,n);}
function stProd(p,x,y,w,h,ex){return Object.assign({id:stUid(),t:'prod',pid:p.id,x,y,w,h,mode:'unit',priceAt:+p.price||0,bg:'#ffffff',ink:'#111111'},ex||{});}
function stHeader(F,B,title,sub){const o=[];const m=F.w*.06;o.push({id:stUid(),t:'rect',x:0,y:0,w:F.w,h:F.h*.15,fill:B.c1,r:0});
 o.push({id:stUid(),t:'logo',x:m,y:F.h*.025,w:F.h*.1,h:F.h*.1,fit:'contain'});
 o.push({id:stUid(),t:'text',txt:title,x:m+F.h*.12,y:F.h*.03,w:F.w-m*2-F.h*.12,size:Math.round(F.h*.05),color:B.c2,weight:900,align:'left',max:1});
 if(sub)o.push({id:stUid(),t:'text',txt:sub,x:m+F.h*.12,y:F.h*.09,w:F.w-m*2-F.h*.12,size:Math.round(F.h*.022),color:B.c2,weight:600,max:1});return o;}
function stFooter(F,B){const m=F.w*.06,h=F.h*.08;return[{id:stUid(),t:'rect',x:0,y:F.h-h,w:F.w,h,fill:'#000000',r:0,op:.35},
 {id:stUid(),t:'text',txt:[B.wa?'WhatsApp '+B.wa:'',B.addr,B.ig?'@'+B.ig.replace(/^@/,''):''].filter(Boolean).join('  ·  ')||B.name,x:m,y:F.h-h+h*.3,w:F.w-m*2-h,size:Math.round(h*.3),color:'#ffffff',weight:600,max:1},
 {id:stUid(),t:'qr',kind:'menu',x:F.w-m-h*.86,y:F.h-h+h*.07,w:h*.86,h:h*.86}];}
const ST_TPL={
 grid3:{t:'Grilla de ofertas 3×3',k:'Folletos',fmt:'a4v',make:(F,B,r)=>stGrid(F,B,3,3,'OFERTAS DE LA SEMANA',r)},
 grid4:{t:'Grilla de ofertas 4×4',k:'Folletos',fmt:'a4v',make:(F,B,r)=>stGrid(F,B,4,4,'OFERTAS',r)},
 oferta:{t:'Cartel OFERTA',k:'Carteles de góndola',fmt:'a4v',make:(F,B,r)=>stBig(F,B,'OFERTA','#E53935',r)},
 liquida:{t:'Cartel LIQUIDACIÓN',k:'Carteles de góndola',fmt:'a4h',make:(F,B,r)=>stBig(F,B,'LIQUIDACIÓN','#111111',r)},
 story:{t:'Historia de WhatsApp / IG',k:'Redes',fmt:'story',make:(F,B,r)=>stGrid(F,B,2,3,'¡Hoy en '+B.name+'!',r)},
 post:{t:'Post cuadrado',k:'Redes',fmt:'post',make:(F,B,r)=>stGrid(F,B,2,2,'Promos de la semana',r)},
 carta:{t:'Carta / lista de precios por rubro',k:'Menús y cartas',fmt:'a4v',make:(F,B,r)=>stList(F,B,r)},
 tvmenu:{t:'Menú para TV',k:'Menús y cartas',fmt:'tv',make:(F,B,r)=>stGrid(F,B,4,2,B.name,r)},
 delivery:{t:'Sticker «Envío a domicilio»',k:'Etiquetas y stickers',fmt:'post',make:(F,B)=>stDelivery(F,B)},
 aranceles:{t:'Aranceles / lista de servicios',k:'Folletos',fmt:'a4v',make:(F,B,r)=>stList(F,B,r,'ARANCELES')},
 blank:{t:'En blanco',k:'Libre',fmt:'post',make:(F,B)=>[]}};
function stGrid(F,B,cols,rows,title,rubro){const o=stHeader(F,B,title,B.addr);const m=F.w*.05,top=F.h*.17,bot=F.h*.1,gap=F.w*.025;const L=stPickProds(cols*rows,rubro);
 const cw=(F.w-m*2-gap*(cols-1))/cols,ch=(F.h-top-bot-gap*(rows-1))/rows;L.forEach((p,i)=>{const c=i%cols,r=Math.floor(i/cols);o.push(stProd(p,m+c*(cw+gap),top+r*(ch+gap),cw,ch));});return o.concat(stFooter(F,B));}
function stBig(F,B,word,col,rubro){const p=stPickProds(1,rubro)[0];const m=F.w*.06;const o=[{id:stUid(),t:'rect',x:0,y:0,w:F.w,h:F.h*.24,fill:col,r:0},
 {id:stUid(),t:'text',txt:word,x:m,y:F.h*.045,w:F.w-m*2,size:Math.round(Math.min(F.h*.15,F.w/word.length*1.5)),color:'#ffffff',weight:900,align:'center',max:1}];
 if(p)o.push(stProd(p,m,F.h*.28,F.w-m*2,F.h*.6,{mode:word==='OFERTA'?'pct':'cash',pct:20,cashPct:15}));o.push({id:stUid(),t:'logo',x:F.w/2-F.h*.04,y:F.h*.9,w:F.h*.08,h:F.h*.08});return o;}
function stList(F,B,rubro,title){const o=stHeader(F,B,title||(rubro?(rub(rubro)||{}).name||'Lista de precios':'Lista de precios'),B.wa?'Pedidos por WhatsApp '+B.wa:'');const m=F.w*.07;let y=F.h*.19;const L=stPickProds(18,rubro);const rh=(F.h*.72)/Math.max(10,L.length);
 L.forEach(p=>{o.push({id:stUid(),t:'text',txt:pfull(p),x:m,y,w:F.w*.62,size:Math.round(rh*.5),color:'#ffffff',weight:600,max:1});
  o.push(Object.assign(stProd(p,F.w*.7,y-rh*.12,F.w*.23,rh*.82,{}),{t:'price'}));y+=rh;});return o.concat(stFooter(F,B));}
function stDelivery(F,B){return[{id:stUid(),t:'rect',x:F.w*.06,y:F.h*.06,w:F.w*.88,h:F.h*.88,fill:B.c1,r:F.w*.1},
 {id:stUid(),t:'text',txt:'🛵',x:0,y:F.h*.14,w:F.w,size:Math.round(F.h*.2),color:B.c2,align:'center',max:1},
 {id:stUid(),t:'text',txt:'ENVÍO A DOMICILIO',x:F.w*.1,y:F.h*.44,w:F.w*.8,size:Math.round(F.h*.085),color:B.c2,weight:900,align:'center',max:2},
 {id:stUid(),t:'text',txt:B.wa?'Pedí por WhatsApp '+B.wa:B.name,x:F.w*.1,y:F.h*.68,w:F.w*.8,size:Math.round(F.h*.04),color:B.c2,weight:700,align:'center',max:2},
 {id:stUid(),t:'qr',kind:'wa',msg:'Hola, quiero hacer un pedido',x:F.w*.4,y:F.h*.76,w:F.w*.2,h:F.w*.2}];}
/* «price»: sólo el precio de un producto (para listas) */
{const _d=stDrawObj;stDrawObj=function(c,o,D,opt){if(o.t!=='price')return _d.apply(this,arguments);const P=stPrice(o);const B=stBrand();c.save();stRR(c,o.x,o.y,o.w,o.h,o.h*.25);c.fillStyle=o.badge||B.c1;c.fill();c.fillStyle=o.badgeInk||B.c2;c.font='800 '+Math.round(o.h*.55)+'px "'+B.font+'", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(P.main,o.x+o.w/2,o.y+o.h*.54,o.w*.9);c.restore();};}
function stNorm(L){(L||[]).forEach(o=>{if(!(o.h>0))o.h=Math.round((o.size||40)*1.2*(o.max&&o.max<6?o.max:2));['x','y','w','h'].forEach(k=>{if(!isFinite(o[k]))o[k]=0;});});return L;}
function stNewDesign(tk,fmt,rubro){const T=ST_TPL[tk]||ST_TPL.blank;const f=fmt||T.fmt;const F=ST_FMT[f];const B=stBrand();
 const D={id:stUid(),name:T.t+' · '+dmy(dkey(now())),tpl:tk,fmt:f,bg:B.c2,objs:stNorm(T.make(F,B,rubro)),ts:now(),upd:now(),user:user?user.name:''};designsL().push(D);audit('DISENO_NUEVO',D.name);save();return D;}
/* cambio de formato en 1 clic */
function stResize(D,f2){stNorm(D.objs);const A0=ST_FMT[D.fmt],A1=ST_FMT[f2];const sx=A1.w/A0.w,sy=A1.h/A0.h,s=Math.min(sx,sy);
 D.objs.forEach(o=>{const cx=(o.x+o.w/2)*sx,cy=(o.y+o.h/2)*sy;const full=o.t==='rect'&&o.w>=A0.w*.98;o.w=full?o.w*sx:o.w*s;o.h=o.t==='rect'?o.h*(full?sy:s):o.h*s;o.x=cx-o.w/2;o.y=cy-o.h/2;if(o.size)o.size=Math.round(o.size*s);});D.fmt=f2;}
/* ---------- Editor ---------- */
let ST={D:null,sel:null,undo:[],redo:[],tab:'tpl',q:''};
function stSnap(){if(!ST.D)return;ST.undo.push(JSON.stringify(ST.D));if(ST.undo.length>60)ST.undo.shift();ST.redo=[];}
let stSaveT=0;function stTouch(){if(!ST.D)return;ST.D.upd=now();clearTimeout(stSaveT);stSaveT=setTimeout(()=>save(),500);}
function stUndo(){if(!ST.undo.length)return;ST.redo.push(JSON.stringify(ST.D));const d=JSON.parse(ST.undo.pop());Object.assign(ST.D,d);ST.sel=null;stTouch();stPaint();stProps();}
function stRedo(){if(!ST.redo.length)return;ST.undo.push(JSON.stringify(ST.D));const d=JSON.parse(ST.redo.pop());Object.assign(ST.D,d);ST.sel=null;stTouch();stPaint();stProps();}
let stGuides=[];
function stPaint(){const cv=$('#st-cv');if(!cv||!ST.D)return;const F=ST_FMT[ST.D.fmt];const wrap=cv.parentElement;const avail=Math.max(200,wrap.clientWidth-8),maxH=Math.max(300,window.innerHeight-200);
 const sc=Math.min(avail/F.w,maxH/F.h);const dpr=window.devicePixelRatio||1;cv.style.width=Math.round(F.w*sc)+'px';cv.style.height=Math.round(F.h*sc)+'px';cv.width=Math.round(F.w*sc*dpr);cv.height=Math.round(F.h*sc*dpr);ST.sc=sc;
 const c=cv.getContext('2d');stRender(c,ST.D,sc*dpr,{edit:true});c.save();c.setTransform(sc*dpr,0,0,sc*dpr,0,0);
 const o=ST.D.objs.find(x=>x.id===ST.sel);if(o){c.strokeStyle='#2F80ED';c.lineWidth=2/sc;c.strokeRect(o.x,o.y,o.w,o.h);const hs=10/sc;c.fillStyle='#fff';[[o.x,o.y],[o.x+o.w,o.y],[o.x,o.y+o.h],[o.x+o.w,o.y+o.h]].forEach(([x,y])=>{c.fillRect(x-hs/2,y-hs/2,hs,hs);c.strokeRect(x-hs/2,y-hs/2,hs,hs);});}
 c.strokeStyle='#FF2D95';c.lineWidth=1.5/sc;stGuides.forEach(g=>{c.beginPath();if(g.v){c.moveTo(g.v,0);c.lineTo(g.v,F.h);}else{c.moveTo(0,g.h);c.lineTo(F.w,g.h);}c.stroke();});c.restore();
 const ob=$('#st-out');if(ob){const n=stOutdated(ST.D).length;ob.hidden=!n;ob.querySelector('b').textContent=n;}}
function stHit(x,y){for(let i=ST.D.objs.length-1;i>=0;i--){const o=ST.D.objs[i];if(o.lock)continue;if(x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)return o;}return null;}
function stBindCanvas(){const cv=$('#st-cv');if(!cv)return;let drag=null;
 const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/ST.sc,y:(e.clientY-r.top)/ST.sc};};
 cv.addEventListener('pointerdown',e=>{const p=pt(e);const o=ST.D.objs.find(x=>x.id===ST.sel);const hs=14/ST.sc;
  if(o){const cs=[[o.x,o.y,'tl'],[o.x+o.w,o.y,'tr'],[o.x,o.y+o.h,'bl'],[o.x+o.w,o.y+o.h,'br']].find(([x,y])=>Math.abs(p.x-x)<hs&&Math.abs(p.y-y)<hs);if(cs){stSnap();drag={o,mode:cs[2],p0:p,b:{x:o.x,y:o.y,w:o.w,h:o.h}};cv.setPointerCapture(e.pointerId);return;}}
  const h=stHit(p.x,p.y);ST.sel=h?h.id:null;if(h){stSnap();drag={o:h,mode:'move',p0:p,b:{x:h.x,y:h.y,w:h.w,h:h.h}};cv.setPointerCapture(e.pointerId);}stPaint();stProps();});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);const dx=p.x-drag.p0.x,dy=p.y-drag.p0.y;const o=drag.o,b=drag.b;const F=ST_FMT[ST.D.fmt];stGuides=[];
  if(drag.mode==='move'){o.x=b.x+dx;o.y=b.y+dy;const th=10/ST.sc;const xs=[[0,F.w/2,F.w]];const ys=[[0,F.h/2,F.h]];ST.D.objs.forEach(q=>{if(q!==o){xs.push([q.x,q.x+q.w/2,q.x+q.w]);ys.push([q.y,q.y+q.h/2,q.y+q.h]);}});
   const cand=[[o.x,0],[o.x+o.w/2,o.w/2],[o.x+o.w,o.w]];let bx=null;xs.flat().forEach(v=>cand.forEach(([a,off])=>{if(Math.abs(a-v)<th&&(bx==null||Math.abs(a-v)<bx.d))bx={d:Math.abs(a-v),x:v-off,g:v};}));if(bx){o.x=bx.x;stGuides.push({v:bx.g});}
   const cy=[[o.y,0],[o.y+o.h/2,o.h/2],[o.y+o.h,o.h]];let by=null;ys.flat().forEach(v=>cy.forEach(([a,off])=>{if(Math.abs(a-v)<th&&(by==null||Math.abs(a-v)<by.d))by={d:Math.abs(a-v),y:v-off,g:v};}));if(by){o.y=by.y;stGuides.push({h:by.g});}}
  else{const keep=['img','logo','prod','qr','sticker','price'].includes(o.t);let nx=b.x,ny=b.y,nw=b.w,nh=b.h;
   if(drag.mode.includes('r'))nw=b.w+dx;if(drag.mode.includes('l')){nw=b.w-dx;nx=b.x+dx;}if(drag.mode.includes('b'))nh=b.h+dy;if(drag.mode[0]==='t'){nh=b.h-dy;ny=b.y+dy;}
   nw=Math.max(30,nw);nh=Math.max(20,nh);if(keep){const r=b.h/b.w;nh=nw*r;if(drag.mode[0]==='t')ny=b.y+b.h-nh;}if(o.t==='text'&&o.size){o.size=Math.max(8,Math.round(o.size*(nw/o.w)));}o.x=nx;o.y=ny;o.w=nw;o.h=nh;}
  stPaint();});
 const end=()=>{if(drag){drag=null;stGuides=[];stTouch();stPaint();stProps();}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 cv.addEventListener('dblclick',()=>{const t=$('#st-p-txt');if(t)t.focus();});}
function stKeys(e){if(curScreen!=='estudio'||!ST.D||STE.tab!=='editor')return;const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;const k=e.key;const mod=e.ctrlKey||e.metaKey;
 if(mod&&k.toLowerCase()==='z'){e.preventDefault();e.shiftKey?stRedo():stUndo();return;}if(mod&&k.toLowerCase()==='y'){e.preventDefault();stRedo();return;}
 const o=ST.D.objs.find(x=>x.id===ST.sel);if(!o)return;
 if(k==='Delete'||k==='Backspace'){e.preventDefault();stSnap();ST.D.objs=ST.D.objs.filter(x=>x!==o);ST.sel=null;stTouch();stPaint();stProps();return;}
 if(mod&&k.toLowerCase()==='d'){e.preventDefault();stSnap();const n=JSON.parse(JSON.stringify(o));n.id=stUid();n.x+=30;n.y+=30;ST.D.objs.push(n);ST.sel=n.id;stTouch();stPaint();stProps();return;}
 const st=e.shiftKey?20:4;const mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[k];if(mv){e.preventDefault();o.x+=mv[0];o.y+=mv[1];stTouch();stPaint();}}
document.addEventListener('keydown',stKeys);
function stAdd(o){stSnap();stNorm([o]);const F=ST_FMT[ST.D.fmt];o.id=stUid();if(o.x==null){o.x=(F.w-o.w)/2;o.y=(F.h-o.h)/2;}ST.D.objs.push(o);ST.sel=o.id;stTouch();stPaint();stProps();}
function stLeftHTML(){const tab=ST.tab;const F=ST_FMT[ST.D.fmt];const tabs=[['tpl','Plantillas'],['prod','Productos'],['el','Elementos']];
 let h=`<div class="st-tabs">${tabs.map(([k,t])=>`<button class="btn sm ${tab===k?'gold':''}" data-st="tab" data-k="${k}">${t}</button>`).join('')}</div>`;
 if(tab==='tpl'){const g={};Object.entries(ST_TPL).forEach(([k,T])=>{(g[T.k]=g[T.k]||[]).push([k,T]);});
  h+=`<label for="st-rub">Productos de</label><select id="st-rub"><option value="">Los más vendidos</option>${S.rubros.filter(r=>r.kind==='rubro').map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select>
  <p class="sm mut">Al elegir una plantilla se reemplaza el diseño actual (podés deshacer con Ctrl+Z).</p>`+Object.entries(g).map(([k,L])=>`<div class="st-gr"><b class="sm">${esc(k)}</b>${L.map(([id,T])=>`<button class="btn st-item" data-st="tpl" data-k="${id}">${esc(T.t)}<small>${esc(ST_FMT[T.fmt].t)}</small></button>`).join('')}</div>`).join('');}
 if(tab==='prod'){const q=norm(ST.q||'');const L=(q?S.products.filter(p=>!p.archived&&p.active&&(norm(p.name).includes(q)||String(p.barcode||'')===ST.q)):stPickProds(20)).slice(0,30);
  h+=`<input id="st-q" placeholder="Buscar producto o código" value="${esc(ST.q||'')}" autocomplete="off"><div class="st-pl">${L.map(p=>`<button class="btn st-item" data-st="addp" data-id="${p.id}"><span>${esc(pfull(p))}</span><small>${money(p.price)} · stock ${esc(stockTxt(p))}</small><b>＋</b></button>`).join('')||'<p class="mut sm">Sin resultados.</p>'}</div>`;}
 if(tab==='el'){h+=`<div class="st-gr"><b class="sm">Textos y formas</b><button class="btn st-item" data-st="add" data-k="title">Título</button><button class="btn st-item" data-st="add" data-k="text">Texto</button><button class="btn st-item" data-st="add" data-k="rect">Rectángulo / fondo</button><button class="btn st-item" data-st="add" data-k="logo">Logo del comercio</button><label class="btn st-item" for="st-file">Imagen desde el equipo</label><input id="st-file" type="file" accept="image/*" hidden></div>
  <div class="st-gr"><b class="sm">Código QR</b>${[['menu','Menú / catálogo online'],['wa','WhatsApp con mensaje'],['maps','Cómo llegar (Maps)'],['url','Enlace propio']].map(([k,t])=>`<button class="btn st-item" data-st="addqr" data-k="${k}">${t}</button>`).join('')}</div>
  <div class="st-gr"><b class="sm">Stickers</b>${[['NUEVO','#2E7D32'],['SIN TACC','#1565C0'],['SOLO EFECTIVO','#6A1B9A'],['ENVÍO GRATIS','#E53935'],['2x1','#E53935'],['OFERTA','#E53935']].map(([t,c])=>`<button class="btn st-item" data-st="stk" data-t="${t}" data-c="${c}"><span style="color:${c};font-weight:800">●</span> ${t}</button>`).join('')}</div>`;}
 return h;}
function stProps(){const box=$('#st-props');if(!box||!ST.D)return;const o=ST.D.objs.find(x=>x.id===ST.sel);
 if(!o){box.innerHTML=`<b>Diseño</b><label for="st-p-name">Nombre</label><input id="st-p-name" value="${esc(ST.D.name)}" maxlength="80"><label for="st-p-bg">Fondo</label><input id="st-p-bg" type="color" value="${esc(ST.D.bg||'#000000')}">
  <p class="sm mut">Tocá un elemento para editarlo. Atajos: Supr borra · Ctrl+D duplica · flechas mueven · Ctrl+Z deshace.</p>`;return;}
 const col=(id,v,t)=>`<div><label for="${id}">${t}</label><input id="${id}" type="color" value="${esc(v||'#000000')}"></div>`;let h=`<b>${{text:'Texto',rect:'Forma',img:'Imagen',logo:'Logo',qr:'Código QR',sticker:'Sticker',prod:'Producto',price:'Precio'}[o.t]||o.t}</b>`;
 if(o.t==='text')h+=`<label for="st-p-txt">Texto</label><textarea id="st-p-txt" rows="3">${esc(o.txt)}</textarea><div class="grid g2"><div><label for="st-p-size">Tamaño</label><input id="st-p-size" inputmode="numeric" value="${o.size}"></div>${col('st-p-color',o.color,'Color')}</div>
  <div class="grid g2"><div><label for="st-p-font">Letra</label><select id="st-p-font">${ST_FONTS.map(f=>`<option ${f===(o.font||stBrand().font)?'selected':''}>${f}</option>`).join('')}</select></div><div><label for="st-p-al">Alinear</label><select id="st-p-al">${[['left','Izquierda'],['center','Centro'],['right','Derecha']].map(([k,t])=>`<option value="${k}" ${o.align===k?'selected':''}>${t}</option>`).join('')}</select></div></div>`;
 if(o.t==='rect')h+=`<div class="grid g2">${col('st-p-fill',o.fill,'Color')}<div><label for="st-p-r">Redondeo</label><input id="st-p-r" inputmode="numeric" value="${Math.round(o.r||0)}"></div></div>`;
 if(o.t==='sticker')h+=`<label for="st-p-txt">Texto</label><input id="st-p-txt" value="${esc(o.txt)}" maxlength="20"><div class="grid g2">${col('st-p-fill',o.fill,'Color')}<div><label for="st-p-sh">Forma</label><select id="st-p-sh"><option value="pill">Píldora</option><option value="circle" ${o.shape==='circle'?'selected':''}>Círculo</option></select></div></div>`;
 if(o.t==='qr')h+=`<label for="st-p-qk">Lleva a</label><select id="st-p-qk">${[['menu','Menú / catálogo online'],['wa','WhatsApp'],['maps','Cómo llegar'],['url','Enlace propio']].map(([k,t])=>`<option value="${k}" ${o.kind===k?'selected':''}>${t}</option>`).join('')}</select>${o.kind==='wa'?`<label for="st-p-msg">Mensaje prearmado</label><input id="st-p-msg" value="${esc(o.msg||'')}" maxlength="120">`:''}${o.kind==='url'||o.kind==='maps'?`<label for="st-p-val">${o.kind==='url'?'Enlace':'Dirección'}</label><input id="st-p-val" value="${esc(o.val||'')}" maxlength="300">`:''}<p class="sm mut">${esc(stQRUrl(o))}</p>`;
 if(o.t==='prod'||o.t==='price'){const p=prod(o.pid);h+=`<p class="sm">${p?esc(pfull(p))+' · '+money(p.price):'Producto eliminado'}</p><label for="st-p-mode">Precio</label><select id="st-p-mode">${[['unit','Precio unitario'],['promo','Promo cantidad (2 x $…)'],['cash','Efectivo vs. lista'],['pct','Porcentaje de descuento']].map(([k,t])=>`<option value="${k}" ${o.mode===k?'selected':''}>${t}</option>`).join('')}</select>
  ${o.mode==='promo'?`<div class="grid g2"><div><label for="st-p-pn">Cantidad</label><input id="st-p-pn" inputmode="numeric" value="${o.promoN||2}"></div><div><label for="st-p-pp">Precio promo $</label><input id="st-p-pp" inputmode="decimal" value="${o.promoP?esc(pesosStr(o.promoP)):''}"></div></div>`:''}
  ${o.mode==='cash'?`<label for="st-p-cp">Descuento en efectivo %</label><input id="st-p-cp" inputmode="numeric" value="${o.cashPct||10}">`:''}${o.mode==='pct'?`<label for="st-p-pc">Descuento %</label><input id="st-p-pc" inputmode="numeric" value="${o.pct||20}">`:''}
  ${o.t==='prod'?`<div class="grid g2">${col('st-p-pbg',o.bg||'#ffffff','Tarjeta')}${col('st-p-badge',o.badge||stBrand().c1,'Precio')}</div><button class="btn sm" data-st="nobg">Quitar fondo blanco de la foto</button>${o.img?'<button class="btn sm ghost" data-st="origimg">Volver a la foto original</button>':''}`:''}`;}
 if(o.t==='img')h+=`<label for="st-p-fit">Ajuste</label><select id="st-p-fit"><option value="contain">Entera</option><option value="cover" ${o.fit==='cover'?'selected':''}>Llenar el recuadro</option></select><button class="btn sm" data-st="nobg">Quitar fondo blanco</button>`;
 h+=`<div class="row st-lay"><button class="btn sm" data-st="up" title="Traer al frente">⬆ Adelante</button><button class="btn sm" data-st="down" title="Enviar atrás">⬇ Atrás</button><button class="btn sm" data-st="dup">Duplicar</button><button class="btn sm danger" data-st="del">Borrar</button></div>`;
 box.innerHTML=h;}
function stApplyProp(id,v){const o=ST.D.objs.find(x=>x.id===ST.sel);if(id==='st-p-name'){ST.D.name=v.slice(0,80);stTouch();return;}if(id==='st-p-bg'){ST.D.bg=v;stTouch();stPaint();return;}if(!o)return;
 const num=x=>{const n=parseNum(x);return isNaN(n)?null:n;};
 ({'st-p-txt':()=>o.txt=v,'st-p-size':()=>{const n=num(v);if(n>4)o.size=Math.min(600,Math.round(n));},'st-p-color':()=>o.color=v,'st-p-font':()=>o.font=v,'st-p-al':()=>o.align=v,'st-p-fill':()=>o.fill=v,'st-p-r':()=>o.r=Math.max(0,num(v)||0),'st-p-sh':()=>o.shape=v,
  'st-p-qk':()=>{o.kind=v;setTimeout(stProps,0);},'st-p-msg':()=>o.msg=v,'st-p-val':()=>o.val=v,'st-p-mode':()=>{o.mode=v;setTimeout(stProps,0);},'st-p-pn':()=>o.promoN=Math.max(2,Math.round(num(v)||2)),'st-p-pp':()=>{const c=cents(v);o.promoP=c>0?c:0;},
  'st-p-cp':()=>o.cashPct=Math.max(1,Math.min(90,num(v)||10)),'st-p-pc':()=>o.pct=Math.max(1,Math.min(90,num(v)||20)),'st-p-pbg':()=>o.bg=v,'st-p-badge':()=>o.badge=v,'st-p-fit':()=>o.fit=v}[id]||(()=>{}))();stTouch();stPaint();}
/* quitar fondo blanco: relleno desde los bordes con tolerancia (sin servicios externos) */
function stNoBg(src){return new Promise((res,rej)=>{const im=new Image();if(!/^data:/.test(src))im.crossOrigin='anonymous';im.onload=()=>{try{const mx=900,s=Math.min(1,mx/Math.max(im.width,im.height));const w=Math.round(im.width*s),h=Math.round(im.height*s);
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h);const a=d.data;const seen=new Uint8Array(w*h);const st=[];
  const ok=i=>{const r=a[i*4],g=a[i*4+1],b=a[i*4+2];return r>225&&g>225&&b>225&&Math.max(r,g,b)-Math.min(r,g,b)<28;};
  for(let i=0;i<w;i++){st.push(i,(h-1)*w+i);}for(let j=0;j<h;j++){st.push(j*w,j*w+w-1);}
  while(st.length){const i=st.pop();if(seen[i])continue;seen[i]=1;if(!ok(i))continue;a[i*4+3]=0;const px=i%w,py=(i/w)|0;if(px>0)st.push(i-1);if(px<w-1)st.push(i+1);if(py>0)st.push(i-w);if(py<h-1)st.push(i+w);}
  x.putImageData(d,0,0);res(c.toDataURL('image/png'));}catch(e){rej(e);}};im.onerror=rej;im.src=src;});}
async function stExport(D,kind){const F=ST_FMT[D.fmt];const c=document.createElement('canvas');c.width=F.w;c.height=F.h;
 const srcs=D.objs.map(o=>o.t==='logo'?stBrand().logo:o.t==='img'?o.src:o.t==='prod'?(o.img||(prod(o.pid)?prodImg(prod(o.pid)):'')):'').filter(Boolean);if(D.bgImg)srcs.push(D.bgImg);
 srcs.forEach(stImg);await new Promise(r=>{let n=0;const t=setInterval(()=>{n++;if(srcs.every(s=>ST_IMC[s]&&(ST_IMC[s].ok||ST_IMC[s].err))||n>40){clearInterval(t);r();}},100);});
 stRender(c.getContext('2d'),D,1,{});let url;try{url=c.toDataURL('image/png');}catch(e){return toast('Una foto de internet no deja exportar la imagen: cambiala por una del equipo o quitala.',1);}
 audit('DISENO_EXPORTAR',D.name+' · '+(kind||'png'));
 if(kind==='print'){const mm=F.mm||[210,297*(F.h/F.w)*210/297];const fr=document.createElement('iframe');fr.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(fr);
  fr.contentDocument.write(`<!doctype html><html><head><title>${esc(D.name)}</title><style>@page{size:${F.mm?F.mm[0]+'mm '+F.mm[1]+'mm':'A4'};margin:0}html,body{margin:0}img{width:100%;height:auto;display:block}</style></head><body><img src="${url}"></body></html>`);fr.contentDocument.close();
  setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){}setTimeout(()=>fr.remove(),60000);},400);return;}
 const name=(D.name||'diseno').replace(/[^\w\-áéíóúñ ]/gi,'').replace(/\s+/g,'-').slice(0,60)+'.png';
 if(kind==='share'&&navigator.canShare){try{const blob=await (await fetch(url)).blob();const f=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:D.name});return;}}catch(e){}}
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Imagen descargada: '+name);}
/* ---------- pantalla ---------- */
let STE={tab:'mis'};
A.stTab=el=>{STE.tab=el.dataset.k;rerender();};
A.stNew=()=>{const w=modal('Nuevo diseño',`<label for="stn-t">Tipo de pieza</label><select id="stn-t">${Object.entries(ST_TPL).map(([k,T])=>`<option value="${k}">${esc(T.k)} · ${esc(T.t)}</option>`).join('')}</select>
 <label for="stn-f">Formato</label><select id="stn-f"><option value="">El de la plantilla</option>${Object.entries(ST_FMT).map(([k,F])=>`<option value="${k}">${esc(F.t)}</option>`).join('')}</select>
 <label for="stn-r">Productos de</label><select id="stn-r"><option value="">Los más vendidos</option>${S.rubros.filter(r=>r.kind==='rubro').map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select>
 <p class="sm mut">Toma el logo, los colores y los datos de tu Kit de marca.</p>`,{okText:'Crear',onOk:()=>{const D=stNewDesign(val('stn-t'),val('stn-f')||null,val('stn-r')||null);stOpen(D.id);}});};
function stOpen(id){const D=designsL().find(d=>d.id===id);if(!D)return;stNorm(D.objs);ST={D,sel:null,undo:[],redo:[],tab:'tpl',q:''};STE.tab='editor';STE.id=id;if(curScreen!=='estudio')go('estudio');else rerender();}
A.stOpen=el=>stOpen(el.dataset.id);
A.stDup=el=>{const D=designsL().find(d=>d.id===el.dataset.id);if(!D)return;const n=JSON.parse(JSON.stringify(D));n.id=stUid();n.name=D.name+' (copia)';n.ts=n.upd=now();designsL().push(n);save();rerender();};
A.stDel=el=>{const D=designsL().find(d=>d.id===el.dataset.id);if(!D)return;modal('Borrar diseño',`<p>¿Borrar <b>${esc(D.name)}</b>? No se puede deshacer.</p>`,{okText:'Borrar',onOk:()=>{S.designs=designsL().filter(d=>d!==D);tvsL().forEach(t=>t.items=t.items.filter(i=>i!==D.id));audit('DISENO_BORRAR',D.name);save();rerender();}});};
function stThumb(D,cv){const F=ST_FMT[D.fmt];const s=Math.min(220/F.w,220/F.h);cv.width=Math.round(F.w*s);cv.height=Math.round(F.h*s);stRender(cv.getContext('2d'),D,s,{});}
function stMisHTML(){const L=designsL().slice().sort((a,b)=>b.upd-a.upd);
 return `<div class="row" style="gap:.5rem;margin:.6rem 0"><button class="btn gold" data-act="stNew">+ Nuevo diseño</button></div>`+(L.length?`<div class="st-grid">${L.map(D=>{const n=stOutdated(D).length;return `<div class="card st-card"><canvas class="st-th" data-id="${D.id}"></canvas><b>${esc(D.name)}</b><span class="sm mut">${esc(ST_FMT[D.fmt].t)} · ${esc(dmy(dkey(D.upd)))}</span>${n?`<span class="tag warn">${n} precio${n===1?'':'s'} desactualizado${n===1?'':'s'}</span>`:''}
  <div class="row" style="gap:.3rem;flex-wrap:wrap"><button class="btn sm gold" data-act="stOpen" data-id="${D.id}">Abrir</button><button class="btn sm" data-act="stDup" data-id="${D.id}">Duplicar</button><button class="btn sm danger" data-act="stDel" data-id="${D.id}">Borrar</button></div></div>`;}).join('')}</div>`:`<div class="card"><p>Todavía no hay diseños. Tocá <b>+ Nuevo diseño</b> y elegí una plantilla: folleto de ofertas, historia para WhatsApp, cartel de góndola, carta o sticker.</p></div>`);}
function stEditorHTML(){if(!ST.D||!designsL().includes(ST.D)){const D=designsL().find(d=>d.id===STE.id);if(D)ST={D,sel:null,undo:[],redo:[],tab:'tpl',q:''};else{STE.tab='mis';return stMisHTML();}}
 return `<div class="st-bar"><select id="st-fmt" aria-label="Formato">${Object.entries(ST_FMT).map(([k,F])=>`<option value="${k}" ${ST.D.fmt===k?'selected':''}>${esc(F.t)}</option>`).join('')}</select>
  <button class="btn sm" data-st="undo" title="Deshacer (Ctrl+Z)">↶</button><button class="btn sm" data-st="redo" title="Rehacer (Ctrl+Y)">↷</button><span class="sp"></span>
  <button class="btn sm" data-st="share">📲 Compartir</button><button class="btn sm" data-st="print">🖨️ Imprimir</button><button class="btn sm gold" data-st="png">⬇️ PNG</button></div>
  <div id="st-out" class="warnbox st-out" hidden>Hay <b>0</b> productos con precios desactualizados. <button class="btn sm gold" data-st="upd">Actualizar todos los precios ahora</button></div>
  <div class="st-ed"><aside class="card st-left" id="st-left">${stLeftHTML()}</aside><div class="st-stage"><canvas id="st-cv"></canvas></div><aside class="card st-right" id="st-props"></aside></div>`;}
function stBrandHTML(){const B=stBrand();const b=S.cfg.brand||{};
 return `<div class="card"><h3>Kit de marca</h3><p class="sm mut">Todo diseño nuevo toma estos datos automáticamente.</p>
 <div class="st-brand"><div class="st-logo">${B.logo?`<img src="${esc(B.logo)}" alt="Logo">`:'<span class="mut sm">Sin logo</span>'}</div><div><label class="btn" for="br-logo">Cargar logo (PNG transparente)</label><input id="br-logo" type="file" accept="image/png,image/webp,image/jpeg,image/svg+xml" hidden>${B.logo?'<button class="btn ghost" data-st="nologo">Quitar logo</button>':''}</div></div>
 <div class="grid g2"><div><label for="br-name">Nombre</label><input id="br-name" value="${esc(b.name||'')}" placeholder="${esc(B.name)}"></div><div><label for="br-font">Tipografía</label><select id="br-font">${ST_FONTS.map(f=>`<option ${f===B.font?'selected':''}>${f}</option>`).join('')}</select></div>
 <div><label for="br-c1">Color principal</label><input id="br-c1" type="color" value="${esc(B.c1)}"></div><div><label for="br-c2">Color secundario</label><input id="br-c2" type="color" value="${esc(B.c2)}"></div>
 <div><label for="br-tel">Teléfono</label><input id="br-tel" value="${esc(b.tel||'')}" placeholder="${esc(B.tel)}"></div><div><label for="br-wa">WhatsApp</label><input id="br-wa" value="${esc(b.wa||'')}" placeholder="${esc(B.wa)}"></div>
 <div><label for="br-addr">Dirección</label><input id="br-addr" value="${esc(b.addr||'')}" placeholder="${esc(B.addr)}"></div><div><label for="br-ig">Instagram</label><input id="br-ig" value="${esc(b.ig||'')}" placeholder="@comercio"></div>
 <div><label for="br-fb">Facebook</label><input id="br-fb" value="${esc(b.fb||'')}"></div><div><label for="br-url">Enlace del menú / catálogo</label><input id="br-url" value="${esc(b.url||'')}" placeholder="${esc(B.url)}"></div></div>
 <button class="btn gold" data-st="brsave">Guardar kit de marca</button></div>`;}
reg('estudio','Estudio de diseño','list','edit_products',()=>{const t=STE.tab;const tabs=[['mis','Mis diseños'],['editor','Editor'],['marca','Kit de marca']];
 return `<div class="row"><h1 class="sp">Estudio de diseño</h1><button class="btn sm" data-act="nav" data-id="cartelera">📺 Cartelera TV</button><button class="btn sm" data-act="nav" data-id="etiquetas">Etiquetas de góndola</button></div>
 <p class="sm mut ux-sub">Folletos, historias, carteles y cartas con tus productos y precios reales.</p>
 <nav class="ux-tabs st-nav" role="tablist">${tabs.map(([k,n])=>`<button class="btn sm ${t===k?'gold':''}" role="tab" aria-selected="${t===k}" data-act="stTab" data-k="${k}">${n}</button>`).join('')}</nav>
 ${t==='editor'?stEditorHTML():t==='marca'?stBrandHTML():stMisHTML()}`;},()=>{stAfter();});
function stAfter(){const v=$('#view');if(!v)return;stOnImg=()=>{if(STE.tab==='editor')stPaint();else v.querySelectorAll('canvas.st-th').forEach(c=>{const D=designsL().find(d=>d.id===c.dataset.id);if(D)stThumb(D,c);});};
 v.querySelectorAll('canvas.st-th').forEach(c=>{const D=designsL().find(d=>d.id===c.dataset.id);if(D)stThumb(D,c);});
 const lf=$('#br-logo');if(lf)lf.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(f.size>3e6)return toast('El logo pesa más de 3 MB.',1);const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,600/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.cfg.brand=S.cfg.brand||{};S.cfg.brand.logo=c.toDataURL('image/png');audit('MARCA_LOGO','logo nuevo');save();rerender();};im.src=r.result;};r.readAsDataURL(f);});
 if(STE.tab!=='editor'||!ST.D)return;stBindCanvas();stProps();stPaint();setTimeout(stPaint,60);
 const fm=$('#st-fmt');if(fm)fm.addEventListener('change',()=>{stSnap();stResize(ST.D,fm.value);stTouch();stPaint();});
 const left=$('#st-left'),props=$('#st-props');
 left.addEventListener('input',e=>{if(e.target.id==='st-q'){ST.q=e.target.value;clearTimeout(ST.qt);ST.qt=setTimeout(()=>{left.innerHTML=stLeftHTML();const q=$('#st-q');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}},180);}});
 left.addEventListener('change',e=>{if(e.target.id==='st-file'){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1400/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const F=ST_FMT[ST.D.fmt];const w=F.w*.5;stAdd({t:'img',src:c.toDataURL('image/jpeg',.9),w,h:w*c.height/c.width,fit:'contain'});};im.src=r.result;};r.readAsDataURL(f);}});
 props.addEventListener('input',e=>{if(e.target.id&&e.target.id.startsWith('st-p-'))stApplyProp(e.target.id,e.target.value);});
 props.addEventListener('change',e=>{if(e.target.id&&e.target.id.startsWith('st-p-')){stSnap();stApplyProp(e.target.id,e.target.value);}});}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-st]');if(!b||curScreen!=='estudio')return;const k=b.dataset.st;const F=ST.D?ST_FMT[ST.D.fmt]:null;const o=ST.D?ST.D.objs.find(x=>x.id===ST.sel):null;
 if(k==='brsave'){const g=id=>val(id).trim();S.cfg.brand=Object.assign(S.cfg.brand||{},{name:g('br-name'),font:val('br-font'),c1:val('br-c1'),c2:val('br-c2'),tel:g('br-tel'),wa:g('br-wa'),addr:g('br-addr'),ig:g('br-ig'),fb:g('br-fb'),url:/^https?:\/\//.test(g('br-url'))?g('br-url'):''});audit('MARCA_KIT','colores '+val('br-c1')+' / '+val('br-c2'));save();toast('Kit de marca guardado');rerender();return;}
 if(k==='nologo'){if(S.cfg.brand)S.cfg.brand.logo='';save();rerender();return;}
 if(!ST.D)return;
 if(k==='tab'){ST.tab=b.dataset.k;$('#st-left').innerHTML=stLeftHTML();return;}
 if(k==='tpl'){stSnap();const T=ST_TPL[b.dataset.k];const f=T.fmt;ST.D.fmt=f;ST.D.objs=stNorm(T.make(ST_FMT[f],stBrand(),val('st-rub')||null));ST.D.tpl=b.dataset.k;ST.D.bg=stBrand().c2;ST.sel=null;const fm=$('#st-fmt');if(fm)fm.value=f;stTouch();stPaint();stProps();return;}
 if(k==='addp'){const p=prod(b.dataset.id);if(!p)return;const w=Math.min(F.w,F.h)*.36;stAdd(stProd(p,null,null,w,w*1.35));return;}
 if(k==='add'){const B=stBrand();const s=Math.min(F.w,F.h);if(b.dataset.k==='title')stAdd({t:'text',txt:'Título',w:F.w*.8,h:s*.12,size:Math.round(s*.09),color:'#ffffff',weight:900,align:'center'});
  if(b.dataset.k==='text')stAdd({t:'text',txt:'Escribí acá',w:F.w*.6,h:s*.08,size:Math.round(s*.045),color:'#ffffff',weight:500,align:'left'});
  if(b.dataset.k==='rect')stAdd({t:'rect',w:F.w*.5,h:F.h*.15,fill:B.c1,r:Math.round(s*.03)});if(b.dataset.k==='logo')stAdd({t:'logo',w:s*.2,h:s*.2});return;}
 if(k==='addqr'){const s=Math.min(F.w,F.h)*.22;stAdd({t:'qr',kind:b.dataset.k,msg:b.dataset.k==='wa'?'Hola, vi su promo y quiero hacer un pedido':'',w:s,h:s});return;}
 if(k==='stk'){const s=Math.min(F.w,F.h);stAdd({t:'sticker',txt:b.dataset.t,fill:b.dataset.c,w:s*.36,h:s*.11});return;}
 if(k==='undo')return stUndo();if(k==='redo')return stRedo();
 if(k==='png'||k==='print'||k==='share')return stExport(ST.D,k);
 if(k==='upd'){stSnap();const L=stOutdated(ST.D);L.forEach(x=>x.priceAt=+prod(x.pid).price||0);audit('DISENO_PRECIOS',ST.D.name+' · '+L.length+' precios actualizados');stTouch();stPaint();toast(L.length+' precio(s) actualizado(s)');return;}
 if(!o)return;
 if(k==='del'){stSnap();ST.D.objs=ST.D.objs.filter(x=>x!==o);ST.sel=null;}
 if(k==='dup'){stSnap();const n=JSON.parse(JSON.stringify(o));n.id=stUid();n.x+=30;n.y+=30;ST.D.objs.push(n);ST.sel=n.id;}
 if(k==='up'||k==='down'){stSnap();const L=ST.D.objs;const i=L.indexOf(o);const j=k==='up'?Math.min(L.length-1,i+1):Math.max(0,i-1);L.splice(i,1);L.splice(j,0,o);}
 if(k==='origimg'){stSnap();delete o.img;}
 if(k==='nobg'){const src=o.t==='img'?o.src:(o.img||(prod(o.pid)?prodImg(prod(o.pid)):''));if(!src)return toast('Ese producto no tiene foto.',1);b.disabled=true;b.textContent='Procesando…';
  try{const out=await stNoBg(src);stSnap();if(o.t==='img')o.src=out;else o.img=out;toast('Fondo quitado');}catch(err){toast('No se pudo procesar esa foto (si es de internet, subila desde el equipo).',1);}}
 stTouch();stPaint();stProps();});
window.addEventListener('resize',()=>{if(curScreen==='estudio'&&STE.tab==='editor')stPaint();});
/* ---------- Cartelera TV ---------- */
A.tvNew=()=>tvEdit(null);A.tvEditB=el=>tvEdit(tvsL().find(t=>t.id===el.dataset.id));
function tvEdit(t){const D=designsL();if(!D.length)return toast('Primero creá un diseño en el Estudio (por ejemplo «Menú para TV»).',1);
 modal(t?'Editar pantalla':'Nueva pantalla',`<label for="tv-n">Nombre</label><input id="tv-n" maxlength="40" value="${esc(t?t.name:'TV Caja 1')}">
 <p class="sm"><b>Qué muestra</b> (en este orden)</p><div class="tv-list">${D.map(d=>`<label class="chk"><input type="checkbox" class="tv-ck" value="${d.id}" ${t&&t.items.includes(d.id)?'checked':''}> ${esc(d.name)} <span class="sm mut">${esc(ST_FMT[d.fmt].t)}</span></label>`).join('')}</div>
 <div class="grid g2"><div><label for="tv-m">Modo</label><select id="tv-m"><option value="rot">Rotar</option><option value="fix" ${t&&t.mode==='fix'?'selected':''}>Fija (el primero)</option></select></div><div><label for="tv-s">Cambiar cada (segundos)</label><input id="tv-s" inputmode="numeric" value="${t?t.secs:15}"></div></div>`,
 {okText:'Guardar',onOk:x=>{const items=[...document.querySelectorAll('.tv-ck:checked')].map(c=>c.value);if(!items.length)return x._err('Elegí al menos un diseño.'),false;const secs=Math.max(5,Math.min(600,parseInt(val('tv-s'),10)||15));
  const d={name:val('tv-n').trim()||'Pantalla',items,mode:val('tv-m'),secs};if(t)Object.assign(t,d);else tvsL().push(Object.assign({id:stUid()},d));audit('CARTELERA',(t?'editar ':'nueva ')+d.name+' · '+items.length+' diseño(s)');save();rerender();}});}
A.tvDel=el=>{const t=tvsL().find(x=>x.id===el.dataset.id);if(!t)return;S.tvs=tvsL().filter(x=>x!==t);save();rerender();};
A.tvPlay=el=>tvPlay(el.dataset.id,true);
let TVP=null;
function tvPlay(id,fs){const t=tvsL().find(x=>x.id===id);if(!t)return toast('Esa pantalla ya no existe.',1);tvStop();try{localStorage.setItem('rave.tv.id',id);}catch(e){}
 const root=document.createElement('div');root.id='tv-root';root.innerHTML='<canvas id="tv-a"></canvas><canvas id="tv-b"></canvas><button id="tv-x" class="btn sm" type="button">Salir (Esc)</button>';document.body.appendChild(root);
 TVP={t,i:0,cur:'a',root,last:0};const draw=()=>{if(!TVP)return;const D=designsL().find(d=>d.id===TVP.t.items[TVP.i]);const cv=root.querySelector('#tv-'+TVP.cur);if(!D)return;const W=window.innerWidth,H=window.innerHeight,dpr=window.devicePixelRatio||1;
  cv.width=W*dpr;cv.height=H*dpr;const F=ST_FMT[D.fmt];const s=Math.min(W/F.w,H/F.h);const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,cv.width,cv.height);c.save();c.translate((W-F.w*s)/2*dpr,(H-F.h*s)/2*dpr);stRender(c,D,s*dpr,{});c.restore();};
 const next=()=>{if(!TVP)return;const n=TVP.t.items.length;if(TVP.t.mode==='fix'||n<2){draw();return;}TVP.i=(TVP.i+1)%n;TVP.cur=TVP.cur==='a'?'b':'a';draw();root.querySelector('#tv-a').classList.toggle('on',TVP.cur==='a');root.querySelector('#tv-b').classList.toggle('on',TVP.cur==='b');};
 root.querySelector('#tv-a').classList.add('on');draw();stOnImg=draw;
 TVP.redraw=setInterval(draw,2000);TVP.rot=setInterval(next,Math.max(5,TVP.t.secs)*1000);
 let idle;const wake=()=>{root.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>root.classList.add('idle'),3000);};root.addEventListener('mousemove',wake);wake();
 root.querySelector('#tv-x').addEventListener('click',tvStop);TVP.key=e=>{if(e.key==='Escape')tvStop();};document.addEventListener('keydown',TVP.key);TVP.rs=()=>draw();window.addEventListener('resize',TVP.rs);
 if(fs&&root.requestFullscreen)root.requestFullscreen().catch(()=>{});audit('CARTELERA_PLAY',t.name);}
function tvStop(){if(!TVP)return;clearInterval(TVP.redraw);clearInterval(TVP.rot);document.removeEventListener('keydown',TVP.key);window.removeEventListener('resize',TVP.rs);try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}TVP.root.remove();TVP=null;try{localStorage.removeItem('rave.tv.id');}catch(e){}}
reg('cartelera','Cartelera TV','list','edit_products',()=>{const L=tvsL();
 return `<div class="row"><h1 class="sp">Cartelera TV</h1><button class="btn sm" data-act="nav" data-id="estudio">🎨 Estudio de diseño</button><button class="btn gold" data-act="tvNew">+ Nueva pantalla</button></div>
 <p class="sm mut ux-sub">Pantallas para el televisor del local: rotan tus diseños y se actualizan solas con los precios y el stock.</p>
 ${L.length?`<div class="st-grid">${L.map(t=>`<div class="card st-card"><b>📺 ${esc(t.name)}</b><span class="sm mut">${t.items.length} diseño(s) · ${t.mode==='fix'?'fija':'cambia cada '+t.secs+' s'}</span>
  <span class="sm">${t.items.map(i=>{const d=designsL().find(x=>x.id===i);return d?esc(d.name):'';}).filter(Boolean).join(' · ')}</span>
  <div class="row" style="gap:.3rem;flex-wrap:wrap"><button class="btn sm gold" data-act="tvPlay" data-id="${t.id}">▶ Reproducir en esta pantalla</button><button class="btn sm" data-act="tvEditB" data-id="${t.id}">Editar</button><button class="btn sm danger" data-act="tvDel" data-id="${t.id}">Borrar</button></div></div>`).join('')}</div>`:'<div class="card"><p>Creá una pantalla y elegí qué diseños muestra. Tip: en el Estudio, la plantilla <b>«Menú para TV»</b> ya viene en formato 16:9.</p></div>'}
 <div class="card"><h3>Cómo ponerlo en el televisor</h3><ol class="sm"><li>En el Smart TV o TV Box abrí el navegador y entrá a esta misma dirección.</li><li>Iniciá sesión (conviene un usuario sólo para la pantalla).</li><li>Entrá a <b>Cartelera TV</b> y tocá <b>▶ Reproducir en esta pantalla</b>: queda en pantalla completa y sin cursor.</li></ol>
 <p class="sm mut">Los precios y el «AGOTADO» se redibujan cada 2 segundos con los datos del equipo. En el mismo equipo de la caja el cambio es inmediato; en otro equipo, apenas llega la sincronización de la nube. Si ese equipo se reinicia, al entrar vuelve a reproducir solo.</p></div>`;});
/* si el equipo quedó reproduciendo una pantalla, vuelve solo al iniciar sesión */
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(!TVP&&user){const id=localStorage.getItem('rave.tv.id');if(id&&tvsL().some(t=>t.id===id))setTimeout(()=>tvPlay(id,false),300);}}catch(e){}return r;};}
/* menú lateral: dentro de «Productos y stock», debajo de «Precios y etiquetas» */
try{QS_OF.estudio=QS_OF.cartelera='Productos y stock';QS_EMO.estudio='🎨';QS_EMO.cartelera='📺';if(typeof UX_SEC_OF!=='undefined'){UX_SEC_OF.estudio=UX_SEC_OF.cartelera='Productos y stock';}
 if(typeof NAV!=='undefined'){for(let i=NAV.length-1;i>=0;i--)if(NAV[i][0]==='estudio'||NAV[i][0]==='cartelera')NAV.splice(i,1);
  let at=-1;['etiquetas','precios'].some(k=>{at=NAV.findIndex(x=>x[0]===k);return at>=0;});const sec=at>=0?NAV[at][1]:'Productos y stock';const ins=[['estudio',sec],['cartelera',sec]];if(at>=0)NAV.splice(at+1,0,...ins);else NAV.push(...ins);}}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
.st-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.8rem;margin-top:.6rem}
.st-card{display:flex;flex-direction:column;gap:.35rem;margin:0}.st-th{width:100%;height:auto;max-height:240px;object-fit:contain;border-radius:10px;background:#000}
.st-nav{display:flex;gap:.4rem;margin:.5rem 0}
.st-bar{display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;margin:.4rem 0}.st-bar select{max-width:200px}
.st-out{margin:.4rem 0}
.st-ed{display:grid;grid-template-columns:250px minmax(0,1fr) 260px;gap:.8rem;align-items:start}
.st-left,.st-right{margin:0;max-height:calc(100vh - 190px);overflow:auto;position:sticky;top:calc(var(--topH,60px) + 8px)}
.st-stage{display:flex;justify-content:center;align-items:flex-start;min-width:0;background:repeating-conic-gradient(rgba(128,128,128,.12) 0 25%,transparent 0 50%) 0 0/20px 20px;border-radius:14px;padding:4px}
#st-cv{touch-action:none;box-shadow:0 10px 30px rgba(0,0,0,.35);border-radius:4px;cursor:default}
.st-tabs{display:flex;gap:.3rem;margin-bottom:.5rem;flex-wrap:wrap}.st-gr{display:flex;flex-direction:column;gap:.3rem;margin:.5rem 0}
.st-item{display:flex;flex-direction:column;align-items:flex-start;text-align:left;margin:0;min-height:40px;white-space:normal}.st-item small{font-weight:400;opacity:.75}
.st-pl .st-item{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;column-gap:.4rem}.st-pl .st-item b{grid-row:1/3;grid-column:2;align-self:center;font-size:1.2rem}
.st-right label{margin-top:.35rem}.st-lay{gap:.3rem;flex-wrap:wrap;margin-top:.7rem}
.st-brand{display:flex;gap:1rem;align-items:center;margin:.4rem 0 .8rem}.st-logo{width:110px;height:110px;border-radius:14px;border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;overflow:hidden;background:repeating-conic-gradient(rgba(128,128,128,.15) 0 25%,transparent 0 50%) 0 0/14px 14px}.st-logo img{max-width:100%;max-height:100%}
.tv-list{display:flex;flex-direction:column;gap:.2rem;max-height:40vh;overflow:auto;margin-bottom:.5rem}
#tv-root{position:fixed;inset:0;z-index:99999;background:#000}#tv-root canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .8s ease}#tv-root canvas.on{opacity:1}
#tv-root #tv-x{position:absolute;top:12px;right:12px;z-index:2;opacity:.7}#tv-root.idle{cursor:none}#tv-root.idle #tv-x{opacity:0}
@media (max-width:1100px){.st-ed{grid-template-columns:1fr}.st-left,.st-right{position:static;max-height:none}.st-stage{order:-1}}
`;document.head.appendChild(st);})();
