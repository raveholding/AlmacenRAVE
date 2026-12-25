/* ===== Capa GIMNASIO · visor del Mapa del local (2D con grilla + 3D isométrico propio) =====
   Un solo dibujante para el sistema (gym-70-mapa.js) y para la app del socio (socio.html lo carga como mapa-visor.js,
   lo copia tools/demos/build-demos.sh). Canvas 2D puro: sin librerías, sin CDN, sin texturas ni sombras pesadas.
   Datos: el JSON del plano (grid · zonas · elementos). Medidas en celdas de la grilla (grid.cell_meters metros cada una).
   API: VBMapaVisor.create(canvas,{modo,edit,snap,estado(el),onSelect(id),onChange(kind,el),onTap}) →
        {set(L),modo(m),select(id,centrar),fit(),girar(),zoom(f),redraw(),overlaps(),destroy()} */
(function(R){
'use strict';
var ALTO={maquina:1.3,sector:.06,cancha:.03,salon:.1,locker:1.9,acceso:2.2,otro:.8};
var AREA={sector:1,cancha:1,salon:1};
var AC='#c6f135',BAD='#ef4444';
function corners(e){var cx=e.x+e.w/2,cy=e.y+e.h/2,a=(+e.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),hw=e.w/2,hh=e.h/2;
 return[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(function(p){return[cx+p[0]*c-p[1]*s,cy+p[0]*s+p[1]*c];});}
function sat(A,B){var P=[A,B];for(var k=0;k<2;k++)for(var i=0;i<4;i++){var p=P[k][i],q=P[k][(i+1)%4],nx=q[1]-p[1],ny=p[0]-q[0],a1=1e9,a2=-1e9,b1=1e9,b2=-1e9;
  A.forEach(function(v){var d=v[0]*nx+v[1]*ny;if(d<a1)a1=d;if(d>a2)a2=d;});B.forEach(function(v){var d=v[0]*nx+v[1]*ny;if(d<b1)b1=d;if(d>b2)b2=d;});
  if(a2<=b1+1e-6||b2<=a1+1e-6)return false;}return true;}
/* superposición: entre equipos sólidos, o entre áreas (sector, cancha, salón); un equipo sobre un área no cuenta */
function overlaps(L){var E=(L&&L.elementos)||[],o=[];for(var i=0;i<E.length;i++)for(var j=i+1;j<E.length;j++){var a=E[i],b=E[j];if(!!AREA[a.tipo]!==!!AREA[b.tipo])continue;if(sat(corners(a),corners(b)))o.push([a.id,b.id]);}return o;}
function inPoly(x,y,P){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;}
function hexA(h,a){h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(function(c){return c+c;}).join('');var n=parseInt(h,16)||0;return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')';}
function shade(h,f){h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(function(c){return c+c;}).join('');var n=parseInt(h,16)||0,r=n>>16&255,g=n>>8&255,b=n&255;
 var m=function(v){return Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f)));};return'rgb('+m(r)+','+m(g)+','+m(b)+')';}

function create(cv,opt){
 opt=opt||{};var ctx=cv.getContext('2d'),L=null,modo=opt.modo||'2d',sel=null,hl=null,hlT=0,ang=0,v={s:10,ox:0,oy:0},W=0,H=0,dpr=1,P={},drag=null,pan=null,pinch=null,moved=0,raf=0,dead=false,ov=[];
 var est=opt.estado||function(e){return e.estado||'operativa';};
 function G(){return(L&&L.grid)||{cell_meters:.5,width_cells:40,height_cells:28};}
 function zc(e){var z=((L&&L.zonas)||[]).find(function(z){return z.id===e.zona_id;});return z?z.color:'#71717a';}
 function size(){var r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);var w=Math.max(10,Math.round(r.width)),h=Math.max(10,Math.round(r.height));
  if(w!==W||h!==H){W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;return true;}return false;}
 /* proyección: 2D directo; 3D isométrica girada de a 90° alrededor del centro de la grilla */
 function rot(x,y){var g=G(),cx=g.width_cells/2,cy=g.height_cells/2,dx=x-cx,dy=y-cy;for(var i=0;i<ang;i++){var t=dx;dx=-dy;dy=t;}return[dx+cx,dy+cy];}
 var C30=Math.cos(Math.PI/6),S30=.5;
 function pr(x,y,z){if(modo==='2d')return[v.ox+x*v.s,v.oy+y*v.s];var r=rot(x,y);return[v.ox+(r[0]-r[1])*C30*v.s,v.oy+((r[0]+r[1])*S30-(z||0))*v.s];}
 function unpr2(X,Y){return[(X-v.ox)/v.s,(Y-v.oy)/v.s];}
 function zOf(e){return(ALTO[e.tipo]||.8)/(G().cell_meters||.5);}
 function fit(){size();var g=G();if(modo==='2d'){var s=Math.min(W/(g.width_cells+2),H/(g.height_cells+2));v.s=s;v.ox=(W-g.width_cells*s)/2;v.oy=(H-g.height_cells*s)/2;}
  else{var pts=[[0,0],[g.width_cells,0],[g.width_cells,g.height_cells],[0,g.height_cells]].map(function(p){var r=rot(p[0],p[1]);return[(r[0]-r[1])*C30,(r[0]+r[1])*S30];}),
   zt=2.4/(g.cell_meters||.5),x0=Math.min.apply(0,pts.map(function(p){return p[0];})),x1=Math.max.apply(0,pts.map(function(p){return p[0];})),y0=Math.min.apply(0,pts.map(function(p){return p[1];}))-zt,y1=Math.max.apply(0,pts.map(function(p){return p[1];}));
   var s3=Math.min(W/((x1-x0)*1.08),H/((y1-y0)*1.1));v.s=s3;v.ox=(W-(x1-x0)*s3)/2-x0*s3;v.oy=(H-(y1-y0)*s3)/2-y0*s3;}
  draw();}
 function label(t,X,Y,px,col){if(px<8)return;ctx.font='600 '+Math.min(15,px)+'px system-ui,-apple-system,"Segoe UI",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  var w=ctx.measureText(t).width;ctx.fillStyle='rgba(10,10,10,.72)';ctx.fillRect(X-w/2-4,Y-px*.65,w+8,px*1.3);ctx.fillStyle=col||'#fff';ctx.fillText(t,X,Y);}
 function short(t,n){t=String(t||'');return t.length>n?t.slice(0,n-1)+'…':t;}
 function poly(P0){ctx.beginPath();P0.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});ctx.closePath();}
 function draw(){if(dead)return;size();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#101010';ctx.fillRect(0,0,W,H);if(!L)return;
  var g=G(),E=(L.elementos||[]).slice(),cm=g.cell_meters||.5,m1=Math.max(1,Math.round(1/cm));ov=overlaps(L);var ovs={};ov.forEach(function(p){ovs[p[0]]=ovs[p[1]]=1;});
  /* piso y grilla */
  poly([pr(0,0,0),pr(g.width_cells,0,0),pr(g.width_cells,g.height_cells,0),pr(0,g.height_cells,0)]);ctx.fillStyle='#1a1a1a';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1;ctx.stroke();
  var step=v.s*(modo==='2d'?1:.85)>=7?1:m1;ctx.lineWidth=1;
  for(var x=step;x<g.width_cells;x+=step){var a=pr(x,0,0),b=pr(x,g.height_cells,0);ctx.strokeStyle=x%m1?'rgba(255,255,255,.035)':'rgba(255,255,255,.08)';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
  for(var y=step;y<g.height_cells;y+=step){var c=pr(0,y,0),d=pr(g.width_cells,y,0);ctx.strokeStyle=y%m1?'rgba(255,255,255,.035)':'rgba(255,255,255,.08)';ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke();}
  /* zonas: recuadro que abarca sus elementos */
  (L.zonas||[]).forEach(function(z){var Z=E.filter(function(e){return e.zona_id===z.id;});if(!Z.length)return;var xs=[],ys=[];Z.forEach(function(e){corners(e).forEach(function(p){xs.push(p[0]);ys.push(p[1]);});});
   var x0=Math.max(0,Math.min.apply(0,xs)-.5),x1=Math.min(g.width_cells,Math.max.apply(0,xs)+.5),y0=Math.max(0,Math.min.apply(0,ys)-.5),y1=Math.min(g.height_cells,Math.max.apply(0,ys)+.5);
   poly([pr(x0,y0,0),pr(x1,y0,0),pr(x1,y1,0),pr(x0,y1,0)]);ctx.fillStyle=hexA(z.color,.07);ctx.fill();ctx.setLineDash([5,4]);ctx.strokeStyle=hexA(z.color,.55);ctx.stroke();ctx.setLineDash([]);
   var lp=pr(x0,y0,0);if(modo==='2d'){ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=hexA(z.color,.95);ctx.fillText(short(z.nombre,28),lp[0]+4,lp[1]+3);}});
  /* elementos: áreas primero; en 3D de atrás hacia adelante */
  var dep=function(e){var r=rot(e.x+e.w/2,e.y+e.h/2);return r[0]+r[1];};
  E.sort(function(a,b){var A=AREA[a.tipo]?0:1,B=AREA[b.tipo]?0:1;return A-B||(modo==='3d'?dep(a)-dep(b):0);});
  E.forEach(function(e){var mt=est(e)==='mantenimiento',col=mt?'#b91c1c':zc(e),K=corners(e),isA=!!AREA[e.tipo],isS=sel===e.id;
   if(modo==='2d'){poly(K.map(function(p){return pr(p[0],p[1],0);}));ctx.fillStyle=hexA(col,isA?.28:.78);ctx.fill();
    ctx.lineWidth=isS?3:1.4;ctx.strokeStyle=isS?AC:ovs[e.id]?BAD:mt?BAD:'rgba(255,255,255,.45)';if(ovs[e.id]&&!isS)ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);
    var c0=pr(e.x+e.w/2,e.y+e.h/2,0),px=Math.max(9,Math.min(13,v.s*.9));if(Math.min(e.w,e.h)*v.s>=14||isS)label(short(e.nombre,Math.max(6,Math.round(e.w*v.s/7))),c0[0],c0[1],px,mt?'#fecaca':'#fff');
    if(mt&&v.s>5){ctx.font='700 '+Math.round(px)+'px system-ui';ctx.fillStyle=BAD;ctx.textAlign='left';ctx.textBaseline='top';var tp=pr(K[0][0],K[0][1],0);ctx.fillText('⚠',tp[0]+2,tp[1]+1);}}
   else{var z=zOf(e),B=K.map(function(p){return pr(p[0],p[1],0);}),T=K.map(function(p){return pr(p[0],p[1],z);});
    var sides=[0,1,2,3].map(function(i){var j=(i+1)%4,m=rot((K[i][0]+K[j][0])/2,(K[i][1]+K[j][1])/2);return{i:i,j:j,d:m[0]+m[1],nx:(K[j][1]-K[i][1])};});
    sides.sort(function(a,b){return a.d-b.d;}).forEach(function(sd){poly([B[sd.i],B[sd.j],T[sd.j],T[sd.i]]);ctx.fillStyle=shade(col,sd.d>dep(e)?.62:.42);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.stroke();});
    poly(T);ctx.fillStyle=isA?hexA(col,.5):shade(col,1.12);ctx.fill();ctx.lineWidth=isS?3:1;ctx.strokeStyle=isS?AC:ovs[e.id]?BAD:'rgba(255,255,255,.3)';ctx.stroke();
    var c1=pr(e.x+e.w/2,e.y+e.h/2,z+(isA?0:.6));if(!isA||isS||Math.min(e.w,e.h)*v.s>18)label(short(e.nombre,16),c1[0],c1[1]-(isA?0:6),Math.max(9,Math.min(12,v.s*.8)),mt?'#fecaca':'#fff');}});
  /* resaltado al leer una estación */
  if(hl){var e2=(L.elementos||[]).find(function(x){return x.id===hl;});var t=(Date.now()-hlT)/1000;if(e2&&t<4){var cc=pr(e2.x+e2.w/2,e2.y+e2.h/2,modo==='3d'?zOf(e2):0),rr=(Math.max(e2.w,e2.h)/2+1+(t%1)*2)*v.s*(modo==='3d'?.9:1);
    ctx.beginPath();ctx.arc(cc[0],cc[1],rr,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle=hexA(AC,Math.max(0,1-(t%1)));ctx.stroke();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}else hl=null;}}
 function hit(X,Y){var E=(L&&L.elementos)||[];var dep=function(e){var r=rot(e.x+e.w/2,e.y+e.h/2);return r[0]+r[1];};
  var O=E.slice().sort(function(a,b){var A=AREA[a.tipo]?0:1,B=AREA[b.tipo]?0:1;return(B-A)||(modo==='3d'?dep(b)-dep(a):0);});
  for(var i=0;i<O.length;i++){var e=O[i],K=corners(e);if(modo==='2d'){if(inPoly(X,Y,K.map(function(p){return pr(p[0],p[1],0);})))return e;}
   else{var z=zOf(e),B=K.map(function(p){return pr(p[0],p[1],0);}),T=K.map(function(p){return pr(p[0],p[1],z);});if(inPoly(X,Y,T)||inPoly(X,Y,B))return e;for(var k=0;k<4;k++){var j=(k+1)%4;if(inPoly(X,Y,[B[k],B[j],T[j],T[k]]))return e;}}}return null;}
 function pt(ev){var r=cv.getBoundingClientRect();return[ev.clientX-r.left,ev.clientY-r.top];}
 function snapV(n){var s=opt.snap||1;return Math.round(n/s)*s;}
 function clampE(e){var g=G();e.x=Math.max(0,Math.min(g.width_cells-Math.min(e.w,g.width_cells),e.x));e.y=Math.max(0,Math.min(g.height_cells-Math.min(e.h,g.height_cells),e.y));}
 function zoomAt(f,X,Y){var ns=Math.max(2,Math.min(80,v.s*f));f=ns/v.s;v.ox=X-(X-v.ox)*f;v.oy=Y-(Y-v.oy)*f;v.s=ns;draw();}
 function down(ev){if(!L)return;cv.setPointerCapture&&cv.setPointerCapture(ev.pointerId);var p=pt(ev);P[ev.pointerId]=p;var ids=Object.keys(P);moved=0;
  if(ids.length===2){var a=P[ids[0]],b=P[ids[1]];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,s:v.s,ox:v.ox,oy:v.oy,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};drag=null;pan=null;return;}
  var e=hit(p[0],p[1]);if(opt.edit&&modo==='2d'&&e){var w=unpr2(p[0],p[1]);drag={id:e.id,w:w,x:e.x,y:e.y,dirty:false};if(sel!==e.id){sel=e.id;opt.onSelect&&opt.onSelect(e.id);}draw();}
  else pan={p:p,ox:v.ox,oy:v.oy,e:e};ev.preventDefault();}
 function move(ev){if(!P[ev.pointerId])return;var p=pt(ev),o=P[ev.pointerId];moved+=Math.abs(p[0]-o[0])+Math.abs(p[1]-o[1]);P[ev.pointerId]=p;var ids=Object.keys(P);
  if(pinch&&ids.length>=2){var a=P[ids[0]],b=P[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,ns=Math.max(2,Math.min(80,pinch.s*d/pinch.d)),f=ns/pinch.s,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   v.s=ns;v.ox=m[0]-(pinch.m[0]-pinch.ox)*f;v.oy=m[1]-(pinch.m[1]-pinch.oy)*f;draw();return;}
  if(drag){var e=L.elementos.find(function(x){return x.id===drag.id;});if(!e)return;var w=unpr2(p[0],p[1]),nx=snapV(drag.x+w[0]-drag.w[0]),ny=snapV(drag.y+w[1]-drag.w[1]);
   if(nx!==e.x||ny!==e.y){if(!drag.dirty){drag.dirty=true;opt.onChange&&opt.onChange('antes',e);}e.x=nx;e.y=ny;clampE(e);draw();}return;}
  if(pan){v.ox=pan.ox+p[0]-pan.p[0];v.oy=pan.oy+p[1]-pan.p[1];draw();}}
 function up(ev){if(!P[ev.pointerId])return;delete P[ev.pointerId];
  if(drag){var e=L.elementos.find(function(x){return x.id===drag.id;});if(drag.dirty&&e)opt.onChange&&opt.onChange('mover',e);drag=null;}
  else if(pan&&moved<8&&!pinch){var e2=pan.e;sel=e2?e2.id:null;opt.onSelect&&opt.onSelect(sel);opt.onTap&&opt.onTap(sel);draw();}
  pan=null;if(Object.keys(P).length<2)pinch=null;}
 function wheel(ev){ev.preventDefault();var p=pt(ev);zoomAt(ev.deltaY<0?1.15:1/1.15,p[0],p[1]);}
 cv.style.touchAction='none';cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',wheel,{passive:false});
 var ro=null;try{ro=new ResizeObserver(function(){if(size())fit();});ro.observe(cv);}catch(e){window.addEventListener('resize',fit);}
 var api={
  set:function(L2){L=L2;draw();return api;},
  modo:function(m){if(m&&m!==modo){modo=m;fit();}return modo;},
  select:function(id,centrar){sel=id||null;if(id&&centrar){var e=(L.elementos||[]).find(function(x){return x.id===id;});if(e){size();var s0=v.s;fit();v.s=Math.max(v.s*1.6,s0);var c=modo==='2d'?[e.x+e.w/2,e.y+e.h/2]:null;
     if(c){v.ox=W/2-c[0]*v.s;v.oy=H/2-c[1]*v.s;}else{var p0=pr(e.x+e.w/2,e.y+e.h/2,0);v.ox+=W/2-p0[0];v.oy+=H/2-p0[1];}hl=id;hlT=Date.now();}}draw();return api;},
  sel:function(){return sel;},fit:fit,redraw:draw,overlaps:function(){return overlaps(L);},
  girar:function(){ang=(ang+1)%4;fit();},zoom:function(f){zoomAt(f,W/2,H/2);},
  snap:function(s){opt.snap=s;},edit:function(b){opt.edit=!!b;},estado:function(f){est=f;draw();},
  view:function(){return{s:v.s,ox:v.ox,oy:v.oy,modo:modo,ang:ang};},
  pantalla:function(id){var e=(L.elementos||[]).find(function(x){return x.id===id;});if(!e)return null;var r=cv.getBoundingClientRect(),c=pr(e.x+e.w/2,e.y+e.h/2,modo==='3d'?zOf(e)/2:0);return[r.left+c[0],r.top+c[1]];},
  destroy:function(){dead=true;cancelAnimationFrame(raf);try{ro&&ro.disconnect();}catch(e){}cv.removeEventListener('pointerdown',down);cv.removeEventListener('pointermove',move);cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up);cv.removeEventListener('wheel',wheel);}};
 setTimeout(fit,0);return api;}
R.VBMapaVisor={create:create,overlaps:overlaps,corners:corners,ALTO:ALTO,AREA:AREA};
})(typeof window!=='undefined'?window:this);
