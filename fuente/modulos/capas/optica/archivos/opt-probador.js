/* ===== Óptica · Probador virtual de la tienda (corre dentro del menú público) =====
   El paciente se prueba los armazones con la cámara, una foto o un modelo de ejemplo. El armazón se dibuja a ESCALA REAL:
   la distancia entre las pupilas en la foto equivale a su distancia pupilar (DP, en mm), así que al cambiar el calibre
   (ancho de cada cristal) se ve más ancho o más angosto sobre la cara. Después elige cristales, tratamientos y carga la receta;
   todo entra al carrito y la orden queda en «Laboratorio y taller» del panel para el técnico. */
(function(){
'use strict';
function CAT(){try{return window.parent.RAVE_API.catalog();}catch(e){return null;}}
function PUB(){try{return window.parent.OPT_PUB||null;}catch(e){return null;}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];});}
function money(n){return '$ '+Math.round(n).toLocaleString('es-AR');}
function q1(s,r){return (r||document).querySelector(s);}
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function f2(n){return (Math.round(n*100)/100).toFixed(2);}
var CARD_MM=85.6;
/* ---- catálogo agrupado por modelo ---- */
var F={},COL={};
function load(){var c=CAT();if(!c||!c.nl)return false;F={};COL=c.nl.col||{};
  (c.productos||[]).forEach(function(p){if(!p.nl)return;var n=p.nl,f=F[n.fam];
    if(!f){var def=(c.nl.fams||{})[n.fam]||{};f=F[n.fam]={id:n.fam,name:p.nom,cat:p.cat,price:p.precio,colors:[],v:{},sizes:(c.nl.sizes[def.chart]||['U'])};}
    if(f.colors.indexOf(n.color)<0)f.colors.push(n.color);(f.v[n.color]=f.v[n.color]||{})[n.talle]={id:p.id,n:n.n};});
  return Object.keys(F).length>0;}
function colHex(k){return (COL[k]||['','#555'])[1];}
function colName(k){return (COL[k]||[k])[0];}
function frames(kind){return Object.keys(F).filter(function(k){return window.OPT_FR[k]&&(!kind||k.indexOf(kind)===0);});}
function vInfo(fam,color,sz){var f=F[fam];var o=f&&(f.v[color]||{})[sz];return o||{id:'',n:0};}
function mix(h,t,a){var p=function(x){x=x.replace('#','');if(x.length===3)x=x.replace(/./g,'$&$&');return[parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)];};
  var A=p(h),B=p(t);return 'rgb('+A.map(function(v,i){return Math.round(v+(B[i]-v)*a);}).join(',')+')';}
/* ---- estado ---- */
var ST={open:false,step:1,kind:'rec-',fam:'',color:'',cal:'',dp:63,src:'',W:600,H:800,eyes:[[238,372],[362,372]],card:null,mode:'',adj:{s:1,y:0},
  lens:'mon',mat:'cri-mon',solCol:'gris',trat:{ar:true,blu:false,fot:false},fotCol:'fotogris',
  rx:{mode:'type',od:{esf:'0.00',cil:'0.00',eje:'',add:''},oi:{esf:'0.00',cil:'0.00',eje:'',add:''},photo:'',name:'',phone:''},snaps:[],stream:null,det:null,detT:0};
try{var sv=JSON.parse(localStorage.getItem('op.me')||'{}');if(sv.dp)ST.dp=+sv.dp;if(sv.rx)ST.rx=Object.assign(ST.rx,sv.rx,{photo:''});}catch(e){}
function saveMe(){try{localStorage.setItem('op.me',JSON.stringify({dp:ST.dp,rx:{mode:ST.rx.mode,od:ST.rx.od,oi:ST.rx.oi,name:ST.rx.name,phone:ST.rx.phone}}));}catch(e){}}
/* ---- modelos de ejemplo (ilustraciones propias, sin personas reales) ---- */
function model(k){var skin=k==='b'?'#e7bf9f':'#d9a982',hair=k==='b'?'#3b2416':'#2a211c',shirt=k==='b'?'#5BB8E8':'#10284A';
  var hairB=k==='b'?'<path d="M138 380Q120 170 300 150Q480 170 462 380L470 640Q420 690 400 600L420 360Q380 250 300 250Q220 250 180 360L200 600Q180 690 130 640Z" fill="'+hair+'"/>':
     '<path d="M150 360Q140 200 300 175Q460 200 450 360Q430 270 300 262Q170 270 150 360Z" fill="'+hair+'"/>';
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset="1" stop-color="#d9e3ee"/></linearGradient><radialGradient id="ck" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e58f7d" stop-opacity=".35"/><stop offset="1" stop-color="#e58f7d" stop-opacity="0"/></radialGradient></defs>'+
   '<rect width="600" height="800" fill="url(#bg)"/>'+(k==='b'?'<path d="M150 380Q130 600 170 700H430Q470 600 450 380Z" fill="'+hair+'"/>':'')+
   '<path d="M70 800Q90 640 230 610H370Q510 640 530 800Z" fill="'+shirt+'"/><path d="M250 560H350V640Q300 680 250 640Z" fill="'+skin+'"/>'+
   '<ellipse cx="152" cy="400" rx="24" ry="42" fill="'+skin+'"/><ellipse cx="448" cy="400" rx="24" ry="42" fill="'+skin+'"/>'+
   '<path d="M300 205Q440 205 448 380Q450 520 380 588Q340 625 300 625Q260 625 220 588Q150 520 152 380Q160 205 300 205Z" fill="'+skin+'"/>'+hairB+
   '<path d="M196 330Q236 312 276 326" fill="none" stroke="'+hair+'" stroke-width="9" stroke-linecap="round"/><path d="M324 326Q364 312 404 330" fill="none" stroke="'+hair+'" stroke-width="9" stroke-linecap="round"/>'+
   '<path d="M206 372Q238 350 270 372Q238 392 206 372Z" fill="#fff"/><path d="M330 372Q362 350 394 372Q362 392 330 372Z" fill="#fff"/>'+
   '<circle cx="238" cy="372" r="13" fill="#5a3b26"/><circle cx="362" cy="372" r="13" fill="#5a3b26"/><circle cx="238" cy="372" r="6" fill="#111"/><circle cx="362" cy="372" r="6" fill="#111"/><circle cx="242" cy="368" r="3" fill="#fff"/><circle cx="366" cy="368" r="3" fill="#fff"/>'+
   '<path d="M300 380Q292 440 280 468Q300 482 320 468" fill="none" stroke="#b9805f" stroke-width="5" stroke-linecap="round"/>'+
   '<ellipse cx="228" cy="470" rx="34" ry="20" fill="url(#ck)"/><ellipse cx="372" cy="470" rx="34" ry="20" fill="url(#ck)"/>'+
   '<path d="M258 530Q300 556 342 530" fill="none" stroke="#a5534a" stroke-width="7" stroke-linecap="round"/></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);}
var MODEL_EYES=[[238,372],[362,372]];
/* ---- UI ---- */
var root=null;
var STEPS=[[1,'Armazón'],[2,'Medidas'],[3,'Cristales'],[4,'Receta'],[5,'Resumen']];
function ensure(){if(root)return root;root=document.createElement('div');root.id='op-try';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Probador virtual de anteojos');
  root.innerHTML='<div class="op-in"><div class="op-top"><b>Probador virtual</b><span class="op-sub">Probate los anteojos a escala real</span><button type="button" class="op-x" id="op-close" aria-label="Cerrar el probador">✕</button></div>'+
   '<div class="op-main"><div class="op-left"><div class="op-stage" id="op-stage"><div class="op-media" id="op-media"></div><svg class="op-ov" id="op-ov" preserveAspectRatio="xMidYMid slice"></svg><div class="op-badge" id="op-badge" hidden></div><div class="op-hint" id="op-hint" hidden></div><div class="op-cd" id="op-cd" hidden></div></div>'+
   '<div class="op-tools" role="toolbar" aria-label="Fuente de la imagen"><button type="button" class="op-tb" data-src="cam">📷 <span>Cámara</span></button><label class="op-tb">🖼️ <span>Subir foto</span><input type="file" accept="image/*" id="op-file" hidden></label><button type="button" class="op-tb" data-src="a">🙂 <span>Modelo 1</span></button><button type="button" class="op-tb" data-src="b">🙂 <span>Modelo 2</span></button></div>'+
   '<div class="op-tools2"><button type="button" class="op-sb" id="op-shot" hidden>📸 Sacar foto</button><button type="button" class="op-sb" id="op-eyes">👁️ Ubicar ojos</button><button type="button" class="op-sb" id="op-snap">➕ Guardar para comparar</button></div>'+
   '<div class="op-adj"><label>Tamaño <input type="range" id="op-as" min="85" max="115" value="100"></label><label>Altura <input type="range" id="op-ay" min="-12" max="12" value="0"></label></div>'+
   '<div class="op-snaps" id="op-snaps"></div></div>'+
   '<div class="op-right"><ol class="op-steps" id="op-steps">'+STEPS.map(function(s){return '<li><button type="button" data-st="'+s[0]+'"><i>'+s[0]+'</i>'+s[1]+'</button></li>';}).join('')+'</ol><div class="op-pane" id="op-pane"></div>'+
   '<div class="op-nav"><button type="button" class="op-btn ghost" id="op-prev">Anterior</button><div class="op-tot" id="op-tot"></div><button type="button" class="op-btn" id="op-next">Siguiente</button></div></div></div></div>';
  document.body.appendChild(root);
  q1('#op-close',root).addEventListener('click',close);
  root.addEventListener('keydown',function(e){if(e.key==='Escape'){if(ST.mode){ST.mode='';paintOv();}else close();}});
  qa('.op-tb[data-src]',root).forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-src');if(k==='cam')startCam();else useModel(k);});});
  q1('#op-file',root).addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(f)usePhoto(f);e.target.value='';});
  q1('#op-shot',root).addEventListener('click',shoot);
  q1('#op-eyes',root).addEventListener('click',function(){ST.mode=ST.mode==='eyes'?'':'eyes';hint(ST.mode==='eyes'?'Arrastrá cada círculo al centro de la pupila. Tocá «Listo» cuando estén bien.':'');paintOv();});
  q1('#op-snap',root).addEventListener('click',snap);
  q1('#op-as',root).addEventListener('input',function(){ST.adj.s=this.value/100;paintOv();});
  q1('#op-ay',root).addEventListener('input',function(){ST.adj.y=+this.value;paintOv();});
  q1('#op-steps',root).addEventListener('click',function(e){var b=e.target.closest('[data-st]');if(b)go(+b.getAttribute('data-st'));});
  q1('#op-prev',root).addEventListener('click',function(){go(ST.step-1);});
  q1('#op-next',root).addEventListener('click',function(){if(ST.step<5)go(ST.step+1);else addCart();});
  dragInit();return root;}
function hint(t){var h=q1('#op-hint',root);if(!h)return;h.hidden=!t;h.innerHTML=t?esc(t)+(ST.mode?' <button type="button" class="op-ok" id="op-hok">Listo</button>':''):'';var b=q1('#op-hok',root);b&&b.addEventListener('click',function(){if(ST.mode==='card')calcCard();ST.mode='';hint('');paintOv();if(ST.step===2)paintPane();});}
function badge(t){var b=q1('#op-badge',root);if(!b)return;b.hidden=!t;b.textContent=t||'';}
/* ---- fuentes de imagen ---- */
function setMedia(el,W,H){var m=q1('#op-media',root);m.innerHTML='';m.appendChild(el);ST.W=W;ST.H=H;q1('#op-ov',root).setAttribute('viewBox','0 0 '+W+' '+H);}
function stopCam(){if(ST.stream){try{ST.stream.getTracks().forEach(function(t){t.stop();});}catch(e){}}ST.stream=null;clearInterval(ST.detT);ST.detT=0;var b=q1('#op-shot',root);if(b)b.hidden=true;badge('');}
function useModel(k){stopCam();var im=new Image();im.alt='Modelo de ejemplo';im.className='op-img';im.onload=function(){setMedia(im,600,800);ST.src='model';ST.eyes=MODEL_EYES.map(function(p){return p.slice();});ST.dpSrc=ST.dp;hint('');paintOv();};im.src=model(k);}
function usePhoto(file){stopCam();var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
    var mx=1000,sc=Math.min(1,mx/Math.max(im.naturalWidth,im.naturalHeight));var c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    var im2=new Image();im2.className='op-img';im2.alt='Tu foto';im2.onload=function(){setMedia(im2,c.width,c.height);ST.src='photo';ST.eyes=[[c.width*.41,c.height*.42],[c.width*.59,c.height*.42]];
      detectOn(im2).then(function(ok){if(!ok){ST.mode='eyes';hint('Arrastrá cada círculo al centro de tu pupila. Tocá «Listo» cuando estén bien.');}else hint('');paintOv();});};im2.src=c.toDataURL('image/jpeg',.88);};im.src=r.result;};r.readAsDataURL(file);}
function startCam(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hint('Este navegador no permite usar la cámara. Probá «Subir foto».');return;}
  stopCam();navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720},height:{ideal:960}},audio:false}).then(function(st){
    ST.stream=st;var v=document.createElement('video');v.className='op-vid';v.setAttribute('playsinline','');v.muted=true;v.autoplay=true;v.srcObject=st;
    v.onloadedmetadata=function(){v.play();var W=v.videoWidth||720,H=v.videoHeight||960;setMedia(v,W,H);ST.src='cam';ST.eyes=[[W*.4,H*.44],[W*.6,H*.44]];ST.mode='';
      q1('#op-shot',root).hidden=false;hint('Ubicá tus ojos sobre la línea punteada y mirá a la cámara. Después tocá «Sacar foto» para ajustar con precisión.');paintOv();
      if('FaceDetector' in window){try{ST.det=new window.FaceDetector({fastMode:true,maxDetectedFaces:1});badge('Seguimiento automático de la cara');ST.detT=setInterval(function(){track(v);},160);}catch(e){ST.det=null;}}};
  }).catch(function(){hint('No pudimos abrir la cámara (permiso denegado o sin cámara). Probá «Subir foto» o un modelo de ejemplo.');});}
function track(v){if(!ST.det||ST.mode||v.readyState<2)return;ST.det.detect(v).then(function(fs){var f=fs&&fs[0];if(!f)return;var E=(f.landmarks||[]).filter(function(l){return l.type==='eye';});
  if(E.length>=2){var p=E.map(function(l){var a=l.locations||[];var x=0,y=0;a.forEach(function(q){x+=q.x;y+=q.y;});return[ST.W-x/a.length,y/a.length];}).sort(function(a,b){return a[0]-b[0];});ST.eyes=p;paintOv();}}).catch(function(){});}
function detectOn(img){if(!('FaceDetector' in window))return Promise.resolve(false);try{var d=new window.FaceDetector({fastMode:false,maxDetectedFaces:1});
  return d.detect(img).then(function(fs){var f=fs&&fs[0];var E=f?(f.landmarks||[]).filter(function(l){return l.type==='eye';}):[];if(E.length<2)return false;
   ST.eyes=E.map(function(l){var a=l.locations||[];var x=0,y=0;a.forEach(function(q){x+=q.x;y+=q.y;});return[x/a.length,y/a.length];}).sort(function(a,b){return a[0]-b[0];});return true;}).catch(function(){return false;});}catch(e){return Promise.resolve(false);}}
function shoot(){var v=q1('#op-media video',root);if(!v)return;var cd=q1('#op-cd',root);var n=3;cd.hidden=false;cd.textContent=n;
  var t=setInterval(function(){n--;if(n>0){cd.textContent=n;return;}clearInterval(t);cd.hidden=true;
    var c=document.createElement('canvas');c.width=ST.W;c.height=ST.H;var g=c.getContext('2d');g.translate(ST.W,0);g.scale(-1,1);g.drawImage(v,0,0,ST.W,ST.H);
    var eyes=ST.eyes;stopCam();var im=new Image();im.className='op-img';im.alt='Tu foto';im.onload=function(){setMedia(im,c.width,c.height);ST.src='photo';ST.eyes=eyes;ST.mode='eyes';hint('¡Lista! Ajustá los círculos al centro de cada pupila y tocá «Listo».');paintOv();};im.src=c.toDataURL('image/jpeg',.88);},700);}
/* ---- arrastre de marcadores (ojos y tarjeta) ---- */
function svgPt(e){var sv=q1('#op-ov',root);var p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var m=sv.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0};}
function dragInit(){var sv=q1('#op-ov',root),cur=null;
  sv.addEventListener('pointerdown',function(e){var t=e.target.closest('[data-mk]');if(!t)return;cur=t.getAttribute('data-mk');try{sv.setPointerCapture(e.pointerId);}catch(x){}e.preventDefault();});
  sv.addEventListener('pointermove',function(e){if(!cur)return;var p=svgPt(e);var k=cur.split(':');var arr=k[0]==='e'?ST.eyes:ST.card;arr[+k[1]]=[Math.max(0,Math.min(ST.W,p.x)),Math.max(0,Math.min(ST.H,p.y))];paintOv();});
  ['pointerup','pointercancel'].forEach(function(ev){sv.addEventListener(ev,function(){if(cur&&ST.step===2)paintPane();cur=null;});});}
/* ---- dibujo del armazón sobre la cara ---- */
function curFrame(){var fr=window.OPT_FR[ST.fam]||{};var cal=+ST.cal||fr.cal||52;return{fr:fr,cal:cal,br:fr.br||18,h:cal*(fr.hr||.75)};}
function overlay(){var e0=ST.eyes[0],e1=ST.eyes[1];var dx=e1[0]-e0[0],dy=e1[1]-e0[1];var d=Math.hypot(dx,dy)||1;var ppm=d/(ST.dp||63)*ST.adj.s;
  var ang=Math.atan2(dy,dx)*180/Math.PI;var mx=(e0[0]+e1[0])/2,my=(e0[1]+e1[1])/2;var c=curFrame();if(!ST.fam)return'';
  var hex=colHex(ST.color);var r=window.optFrame(ST.fam,{cal:c.cal,paint:hex,line:mix(hex,'#000000',.45),tint:c.fr.sun?'#1b232b':'#d4ecfb'});
  /* las pupilas quedan un poco por encima del centro del cristal (altura de montaje habitual) */
  var oy=c.h*.07+ST.adj.y;
  return '<g transform="translate('+mx.toFixed(1)+' '+my.toFixed(1)+') rotate('+ang.toFixed(2)+') scale('+ppm.toFixed(4)+') translate(0 '+oy.toFixed(2)+')" filter="url(#op-sh)">'+r.d+'</g>';}
function marker(k,i,p,col,lab){var R=Math.max(10,ST.W/60);return '<g data-mk="'+k+':'+i+'" class="op-mk" style="cursor:grab"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(R*2.2)+'" fill="transparent"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+R+'" fill="'+col+'" fill-opacity=".18" stroke="'+col+'" stroke-width="'+(R/4)+'"/><path d="M'+(p[0]-R*1.6)+' '+p[1]+'H'+(p[0]+R*1.6)+'M'+p[0]+' '+(p[1]-R*1.6)+'V'+(p[1]+R*1.6)+'" stroke="'+col+'" stroke-width="'+(R/6)+'"/><text x="'+p[0]+'" y="'+(p[1]-R*2)+'" text-anchor="middle" font-size="'+(R*1.2)+'" font-weight="700" fill="'+col+'" style="paint-order:stroke;stroke:#fff;stroke-width:'+(R/3)+'px">'+lab+'</text></g>';}
function paintOv(){if(!root)return;var sv=q1('#op-ov',root);var h='<defs><filter id="op-sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1" flood-opacity=".35"/></filter></defs>';
  if(ST.src==='cam'&&!ST.mode){var y=ST.H*.44;h+='<ellipse cx="'+(ST.W/2)+'" cy="'+(ST.H*.5)+'" rx="'+(ST.W*.27)+'" ry="'+(ST.H*.27)+'" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-dasharray="10 8"/><path d="M'+(ST.W*.3)+' '+y+'H'+(ST.W*.7)+'" stroke="#5BB8E8" stroke-width="3" stroke-dasharray="8 8"/>';}
  h+=overlay();
  if(ST.mode==='eyes'||ST.mode==='card'){h+=marker('e',0,ST.eyes[0],'#1F7FBF','D')+marker('e',1,ST.eyes[1],'#1F7FBF','I');}
  if(ST.mode==='card'&&ST.card){h+='<path d="M'+ST.card[0][0]+' '+ST.card[0][1]+'L'+ST.card[1][0]+' '+ST.card[1][1]+'" stroke="#E0662F" stroke-width="'+Math.max(2,ST.W/300)+'" stroke-dasharray="6 5"/>'+marker('c',0,ST.card[0],'#E0662F','◀')+marker('c',1,ST.card[1],'#E0662F','▶');}
  sv.innerHTML=h;var eb=q1('#op-eyes',root);if(eb){eb.classList.toggle('on',ST.mode==='eyes');eb.textContent=ST.mode==='eyes'?'✓ Listo':'👁️ Ubicar ojos';}}
/* ---- medidas ---- */
function startCard(){if(!ST.src){useModel('a');}ST.mode='card';var y=Math.max(ST.eyes[0][1],ST.eyes[1][1])+ST.H*.14;var cx=(ST.eyes[0][0]+ST.eyes[1][0])/2,dd=Math.hypot(ST.eyes[1][0]-ST.eyes[0][0],ST.eyes[1][1]-ST.eyes[0][1]);
  ST.card=[[cx-dd*.68,y],[cx+dd*.68,y]];hint('Sostené una tarjeta (DNI, débito o crédito: 85,6 mm) horizontal debajo de la nariz, apoyada en la cara. Llevá los marcadores naranjas a los dos bordes y los azules a tus pupilas.');paintOv();}
function calcCard(){if(!ST.card)return;var cp=Math.hypot(ST.card[1][0]-ST.card[0][0],ST.card[1][1]-ST.card[0][1]);var ep=Math.hypot(ST.eyes[1][0]-ST.eyes[0][0],ST.eyes[1][1]-ST.eyes[0][1]);if(cp<10)return;
  var dp=Math.round(ep/(cp/CARD_MM)*2)/2;if(dp<48||dp>80){hint('La medida dio '+dp+' mm, fuera de lo habitual: revisá los marcadores.');return;}ST.dp=dp;ST.card=null;saveMe();}
function fit(cal,br){var fp=cal+br,dec=(fp-ST.dp)/2;var ok=dec>=-1&&dec<=4.5;return{dec:dec,cls:ok?'ok':(dec>4.5?'big':'small'),txt:ok?'Ideal para tu distancia pupilar':(dec>4.5?'Grande para tu cara: el cristal queda muy descentrado':'Chico para tu distancia pupilar')};}
function recCal(){var f=F[ST.fam];if(!f)return '';var fr=window.OPT_FR[ST.fam]||{};var best='',bd=99;f.sizes.forEach(function(s){var c=+s||fr.cal||52;var d=Math.abs(c+(fr.br||18)-ST.dp-4);if(d<bd){bd=d;best=s;}});return best;}
/* ---- paso a paso ---- */
function isSun(){return ST.fam.indexOf('sol-')===0;}
function needsAdd(){return ['pro','bif','ocu'].indexOf(ST.lens)>=0;}
function lensFam(){if(ST.lens==='mon')return ST.mat;return {pro:'cri-pro',bif:'cri-bif',ocu:'cri-ocu',sol:'cri-sol',neu:'cri-neu',none:''}[ST.lens]||'';}
function items(){var L=[];var fi=vInfo(ST.fam,ST.color,ST.cal);if(ST.fam)L.push({pid:fi.id,fam:ST.fam,name:F[ST.fam].name,det:colName(ST.color)+(ST.cal&&ST.cal!=='U'?' · calibre '+ST.cal:''),price:F[ST.fam].price,n:fi.n});
  var lf=lensFam();if(lf&&F[lf]){var lc=lf==='cri-sol'?ST.solCol:F[lf].colors[0];var li=vInfo(lf,lc,'U');L.push({pid:li.id,fam:lf,name:F[lf].name,det:lf==='cri-sol'?colName(lc):'',price:F[lf].price,n:li.n});}
  if(lf&&lf!=='cri-sol'){[['ar','tra-ar'],['blu','tra-blu'],['fot','tra-fot']].forEach(function(t){if(ST.trat[t[0]]&&F[t[1]]){var c=t[1]==='tra-fot'?ST.fotCol:F[t[1]].colors[0];var i=vInfo(t[1],c,'U');L.push({pid:i.id,fam:t[1],name:F[t[1]].name,det:t[1]==='tra-fot'?colName(c):'',price:F[t[1]].price,n:i.n});}});}
  return L;}
function total(){return items().reduce(function(a,x){return a+x.price;},0);}
function paintTot(){var t=q1('#op-tot',root);var L=items();var tot=total();var combo=L.length>1&&L[0]&&(L[0].fam.indexOf('rec-')===0||L[0].fam.indexOf('sol-')===0)&&L.some(function(x){return x.fam.indexOf('cri-')===0;});
  t.innerHTML='<small>Total</small><b>'+money(tot)+'</b>'+(combo?'<em>−15 % armazón + cristales en el carrito</em>':'');
  var nx=q1('#op-next',root);nx.textContent=ST.step<5?'Siguiente':'Agregar al carrito';nx.classList.toggle('buy',ST.step===5);q1('#op-prev',root).disabled=ST.step===1;}
function go(n){n=Math.max(1,Math.min(5,n));var msg='';if(n>1&&!ST.fam){msg='Elegí un armazón para seguir';n=1;}
  if(n>2&&ST.fam&&F[ST.fam].sizes.length>1&&!ST.cal){msg='Elegí el calibre del armazón';n=1;}
  if(n===5&&!rxOk()){msg=rxErr;n=4;}
  if(n===5&&ST.fam)capture(function(u){ST.snapNow=u;if(ST.step===5&&u)paintPane();});
  ST.step=n;qa('#op-steps button',root).forEach(function(b){var k=+b.getAttribute('data-st');b.classList.toggle('on',k===n);b.classList.toggle('done',k<n);b.setAttribute('aria-current',k===n?'step':'false');});paintPane();q1('#op-pane',root).scrollTop=0;if(msg)flash(msg);}
function flash(t){var p=q1('#op-pane',root);var d=document.createElement('div');d.className='op-flash';d.setAttribute('role','alert');d.textContent=t;p.insertBefore(d,p.firstChild);setTimeout(function(){d.remove();},2600);}
function thumb(fam,color){var hex=colHex(color);var r=window.optFrame(fam,{paint:hex,line:mix(hex,'#000000',.45)});var pad=6;return '<svg viewBox="'+(-r.W/2-pad)+' '+(-r.H/2-pad-4)+' '+(r.W+pad*2)+' '+(r.H+pad*2+4)+'" aria-hidden="true">'+r.d+'</svg>';}
function dimSvg(fam,cal){var fr=window.OPT_FR[fam]||{};var r=window.optFrame(fam,{cal:cal,paint:'#10284A',line:'#0a1628'});var w=r.w,br=r.br,cx=br/2+w/2,h=r.h,y=-h/2-9,y2=h/2+10;
  var t=function(x,y,s){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="6.2" font-weight="700" fill="#1F7FBF">'+s+'</text>';};
  return '<svg viewBox="'+(-r.W/2-8)+' '+(y-10)+' '+(r.W+16)+' '+(h+38)+'" class="op-dim" role="img" aria-label="Medidas del armazón: calibre '+w+', puente '+br+', varilla '+(fr.tl||140)+' milímetros">'+r.d+
   '<path d="M'+(-cx-w/2)+' '+y+'H'+(-cx+w/2)+'M'+(-cx-w/2)+' '+(y-3)+'V'+(y+3)+'M'+(-cx+w/2)+' '+(y-3)+'V'+(y+3)+'" stroke="#1F7FBF" stroke-width=".8"/>'+t(-cx,y-3,'Calibre '+w)+
   '<path d="M'+(-br/2)+' '+y2+'H'+(br/2)+'M'+(-br/2)+' '+(y2-3)+'V'+(y2+3)+'M'+(br/2)+' '+(y2-3)+'V'+(y2+3)+'" stroke="#E0662F" stroke-width=".8"/>'+t(0,y2+8,'Puente '+br).replace('#1F7FBF','#E0662F')+
   '<text x="'+(cx+w/2-4)+'" y="'+(y2+8)+'" text-anchor="end" font-size="5.6" fill="#64748B">Varilla '+(fr.tl||140)+' mm</text></svg>';}
var rxErr='';
function num(v){v=String(v==null?'':v).replace(',','.').trim();if(v===''||v==='-'||v==='+')return NaN;return +v;}
function rxOk(){rxErr='';if(ST.lens==='none'||ST.lens==='neu')return true;if(ST.rx.mode==='photo'){if(!ST.rx.photo){rxErr='Subí la foto de tu receta (o elegí otra opción)';return false;}return true;}if(ST.rx.mode==='turno')return true;
  var bad='';['od','oi'].forEach(function(k){var o=ST.rx[k],E=num(o.esf),Cc=num(o.cil),Ax=num(o.eje),Ad=num(o.add);var n=k==='od'?'ojo derecho':'ojo izquierdo';
    if(isNaN(E)||E<-20||E>20||Math.abs(E*4-Math.round(E*4))>1e-6)bad=bad||'Revisá la esfera del '+n+' (de −20 a +20, de a 0,25)';
    if(!isNaN(Cc)&&(Cc<-8||Cc>8||Math.abs(Cc*4-Math.round(Cc*4))>1e-6))bad=bad||'Revisá el cilindro del '+n;
    if(!isNaN(Cc)&&Cc!==0&&(isNaN(Ax)||Ax<0||Ax>180||Ax!==Math.round(Ax)))bad=bad||'Con cilindro hace falta el eje del '+n+' (0 a 180°)';
    if(needsAdd()&&(isNaN(Ad)||Ad<0.5||Ad>4))bad=bad||'Para multifocales/bifocales falta la adición del '+n+' (+0,50 a +4,00)';});
  rxErr=bad;return !bad;}
function maxPow(){var m=0;['od','oi'].forEach(function(k){var E=num(ST.rx[k].esf)||0,C=num(ST.rx[k].cil)||0;m=Math.max(m,Math.abs(E),Math.abs(E+C));});return m;}
function sel(id,from,to,step,val,plus){var h='<select id="'+id+'">';for(var v=from;v<=to+1e-9;v+=step){var s=f2(v);var lab=(v>0&&plus!==false?'+':'')+s.replace('.',',');h+='<option value="'+s+'"'+(s===String(val)?' selected':'')+'>'+lab+'</option>';}return h+'</select>';}
function paintPane(){var p=q1('#op-pane',root);var f=F[ST.fam];var h='';
  if(ST.step===1){var kinds=[['rec-','Recetados'],['sol-','De sol']];
    h='<h3>Elegí tu armazón</h3><div class="op-chips" role="tablist">'+kinds.map(function(k){return '<button type="button" class="op-chip'+(ST.kind===k[0]?' on':'')+'" data-kind="'+k[0]+'" role="tab" aria-selected="'+(ST.kind===k[0])+'">'+k[1]+'</button>';}).join('')+'</div>'+
     '<div class="op-grid">'+frames(ST.kind).map(function(k){var g=F[k];return '<button type="button" class="op-fr'+(ST.fam===k?' on':'')+'" data-fam="'+k+'" aria-pressed="'+(ST.fam===k)+'">'+thumb(k,ST.fam===k?ST.color:g.colors[0])+'<b>'+esc(window.OPT_FR[k].n)+'</b><small>'+money(g.price)+'</small></button>';}).join('')+'</div>';
    if(f){h+='<div class="op-sel"><div class="op-lbl">'+esc(f.name)+'</div><div class="op-lbl2">Color · <b>'+esc(colName(ST.color))+'</b></div><div class="op-sws">'+f.colors.map(function(c){return '<button type="button" class="op-sw'+(c===ST.color?' on':'')+'" data-col="'+c+'" title="'+esc(colName(c))+'" aria-label="'+esc(colName(c))+'"><i style="background:'+colHex(c)+'"></i></button>';}).join('')+'</div>';
      if(f.sizes.length>1){var rc=recCal();h+='<div class="op-lbl2">Calibre (ancho de cada cristal, en mm)</div><div class="op-cals">'+f.sizes.map(function(s){var i=vInfo(ST.fam,ST.color,s);var fi=fit(+s,(window.OPT_FR[ST.fam]||{}).br||18);
          return '<button type="button" class="op-cal'+(s===ST.cal?' on':'')+(i.n<=0?' out':'')+'" data-cal="'+s+'" aria-pressed="'+(s===ST.cal)+'">'+s+'<small>'+(i.n<=0?'sin stock':(s===rc?'recomendado':(i.n<=2?'quedan '+i.n:'')))+'</small><span class="op-dot '+fi.cls+'"></span></button>';}).join('')+'</div>';
        if(ST.cal){var fi2=fit(+ST.cal,(window.OPT_FR[ST.fam]||{}).br||18);h+='<p class="op-fit '+fi2.cls+'">'+(fi2.cls==='ok'?'✔ ':'⚠ ')+esc(fi2.txt)+' (DP '+String(ST.dp).replace('.',',')+' mm). <button type="button" class="op-link" data-go="2">Ajustar medidas</button></p>';}}
      h+='</div>';}
  }else if(ST.step===2){var fr=window.OPT_FR[ST.fam]||{};var cal=+ST.cal||fr.cal||52;var fi3=fit(cal,fr.br||18);
    h='<h3>Tus medidas</h3><p class="op-p">El probador usa tu <b>distancia pupilar (DP)</b> para mostrar el armazón a escala real. Si no la sabés, medila con una tarjeta.</p>'+
     '<div class="op-dp"><label for="op-dp">Distancia pupilar</label><div class="op-dprow"><button type="button" class="op-pm" data-dp="-0.5" aria-label="Restar medio milímetro">−</button><input id="op-dp" type="text" inputmode="decimal" value="'+String(ST.dp).replace('.',',')+'"><span>mm</span><button type="button" class="op-pm" data-dp="0.5" aria-label="Sumar medio milímetro">+</button></div><small>Adultos: entre 54 y 74 mm · chicos: entre 43 y 58 mm</small></div>'+
     '<button type="button" class="op-btn ghost full" id="op-card">💳 Medir mi DP con una tarjeta</button>'+
     (ST.fam?'<div class="op-dimw">'+dimSvg(ST.fam,cal)+'</div><p class="op-fit '+fi3.cls+'">'+(fi3.cls==='ok'?'✔ ':'⚠ ')+esc(fi3.txt)+': cada cristal se descentra '+String(Math.abs(Math.round(fi3.dec*10)/10)).replace('.',',')+' mm '+(fi3.dec>=0?'hacia la nariz':'hacia afuera')+'.</p>':'')+
     '<details class="op-det"><summary>¿Dónde veo las medidas de mis anteojos actuales?</summary><p>En la cara interna de la varilla vienen tres números, por ejemplo <b>52 □ 18 140</b>: calibre 52 mm (ancho de cada cristal), puente 18 mm y varilla 140 mm. Si tus anteojos te quedan cómodos, elegí el calibre más parecido.</p></details>';
  }else if(ST.step===3){var sun=isSun();if(sun&&['sol','neu','none'].indexOf(ST.lens)<0)ST.lens='none';if(!sun&&(ST.lens==='sol'||ST.lens==='none'))ST.lens='mon';
    if(ST.fam==='rec-air'&&ST.mat==='cri-mon')ST.mat='cri-pol';
    var opts=sun?[['none','Así como vienen','Cristales de sol originales, sin graduación (UV400).',0],['sol','Graduados de sol','Tu receta en cristales de sol.','cri-sol']]:
      [['mon','Monofocales','Una sola graduación: lejos o cerca.',ST.mat],['pro','Multifocales progresivos','Lejos, intermedia y cerca en el mismo cristal, sin línea.','cri-pro'],['bif','Bifocales','Lejos y cerca, con la línea de lectura.','cri-bif'],['ocu','Ocupacionales','Para la compu y la lectura (intermedia y cerca).','cri-ocu'],['neu','Sin aumento','Para descanso o estética, sin receta.','cri-neu']];
    h='<h3>Tus cristales</h3><div class="op-opts">'+opts.map(function(o){var pr=o[3]&&F[o[3]]?F[o[3]].price:0;return '<button type="button" class="op-opt'+(ST.lens===o[0]?' on':'')+'" data-lens="'+o[0]+'" aria-pressed="'+(ST.lens===o[0])+'"><b>'+esc(o[1])+'</b><small>'+esc(o[2])+'</small><em>'+(pr?'+ '+money(pr):'Incluido')+'</em></button>';}).join('')+'</div>';
    if(ST.lens==='mon'){var mp=maxPow();h+='<div class="op-lbl2">Material</div><div class="op-mats">'+[['cri-mon','Orgánico 1.50','Liviano, el más económico'],['cri-pol','Policarbonato 1.59','Irrompible: ideal para chicos, deporte y armazones al aire'],['cri-hi','Alto índice 1.67','Más finos para graduaciones altas']].map(function(m){var dis=ST.fam==='rec-air'&&m[0]==='cri-mon';
        return '<button type="button" class="op-mat'+(ST.mat===m[0]?' on':'')+'" data-mat="'+m[0]+'"'+(dis?' disabled':'')+'><b>'+m[1]+'</b><small>'+m[2]+'</small><em>'+(F[m[0]]?money(F[m[0]].price):'')+'</em></button>';}).join('')+'</div>'+
        (mp>=4&&ST.mat!=='cri-hi'?'<p class="op-fit big">⚠ Con tu graduación ('+f2(mp).replace('.',',')+') te recomendamos alto índice 1.67: el cristal queda mucho más fino.</p>':'')+(ST.fam==='rec-air'?'<p class="op-p sm">Los armazones al aire se perforan: van en policarbonato o alto índice.</p>':'');}
    if(ST.lens==='sol'&&F['cri-sol'])h+='<div class="op-lbl2">Color del cristal</div><div class="op-sws">'+F['cri-sol'].colors.map(function(c){return '<button type="button" class="op-sw'+(c===ST.solCol?' on':'')+'" data-solc="'+c+'" title="'+esc(colName(c))+'"><i style="background:'+colHex(c)+'"></i></button>';}).join('')+'</div>';
    if(ST.lens!=='none'&&ST.lens!=='sol'){h+='<div class="op-lbl2">Tratamientos</div><div class="op-tr">'+[['ar','tra-ar','Antirreflejo premium','Menos reflejos y mejor visión de noche. Recomendado.'],['blu','tra-blu','Filtro de luz azul','Si pasás muchas horas frente a pantallas.'],['fot','tra-fot','Fotocromático','Claros adentro, se oscurecen al sol.']].map(function(t){var pr=F[t[1]]?F[t[1]].price:0;
        return '<label class="op-ck"><input type="checkbox" data-tr="'+t[0]+'"'+(ST.trat[t[0]]?' checked':'')+'><span><b>'+t[2]+'</b><small>'+t[3]+'</small></span><em>+ '+money(pr)+'</em></label>';}).join('')+'</div>';
      if(ST.trat.fot&&F['tra-fot'])h+='<div class="op-sws">'+F['tra-fot'].colors.map(function(c){return '<button type="button" class="op-sw'+(c===ST.fotCol?' on':'')+'" data-fotc="'+c+'" title="'+esc(colName(c))+'"><i style="background:'+colHex(c)+'"></i></button>';}).join('')+'</div>';}
  }else if(ST.step===4){if(ST.lens==='none'||ST.lens==='neu'){h='<h3>Receta</h3><p class="op-p">Elegiste cristales <b>sin graduación</b>: no hace falta receta. Seguí al resumen.</p>';}
    else{var m=ST.rx.mode;h='<h3>Tu receta</h3><div class="op-chips">'+[['type','Escribir los valores'],['photo','Subir foto de la receta'],['turno','No tengo receta']].map(function(x){return '<button type="button" class="op-chip'+(m===x[0]?' on':'')+'" data-rx="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div>';
      if(m==='type'){var row=function(k,lab){var o=ST.rx[k];return '<tr><th scope="row">'+lab+'</th><td>'+sel('op-'+k+'-esf',-12,8,.25,o.esf)+'</td><td>'+sel('op-'+k+'-cil',-6,0,.25,o.cil,false)+'</td><td><input id="op-'+k+'-eje" type="text" inputmode="numeric" maxlength="3" placeholder="°" value="'+esc(o.eje)+'"></td>'+(needsAdd()?'<td>'+sel('op-'+k+'-add',0,3.5,.25,o.add||'0.00')+'</td>':'')+'</tr>';};
        h+='<div class="op-rxw"><table class="op-rx"><thead><tr><th></th><th>Esfera</th><th>Cilindro</th><th>Eje</th>'+(needsAdd()?'<th>Adición</th>':'')+'</tr></thead><tbody>'+row('od','OD <small>ojo derecho</small>')+row('oi','OI <small>ojo izquierdo</small>')+'</tbody></table></div>'+
         '<p class="op-p sm">Copiá los números tal cual figuran en la receta de tu oftalmólogo (vigente, de menos de un año). Antes de tallar, un óptico la revisa y te confirma por WhatsApp.</p>';}
      else if(m==='photo'){h+='<label class="op-up">'+(ST.rx.photo?'<img src="'+ST.rx.photo+'" alt="Tu receta">':'<span>📄 Tocá para sacar o elegir la foto de tu receta</span>')+'<input type="file" accept="image/*" id="op-rxf" hidden></label><p class="op-p sm">El óptico transcribe tu receta y te confirma por WhatsApp antes de tallar los cristales.</p>';}
      else{h+='<p class="op-p">Sin problema: dejá el pedido hecho y coordinamos un <b>control visual</b> en la óptica. Los cristales se tallan cuando tengamos tu receta.</p>';}
      h+='<div class="op-cnt"><label>Tu nombre <input id="op-nm" type="text" autocomplete="name" value="'+esc(ST.rx.name)+'"></label><label>WhatsApp <input id="op-ph" type="tel" autocomplete="tel" placeholder="387 …" value="'+esc(ST.rx.phone)+'"></label></div>';}
  }else{var L=items();var days=ST.lens==='pro'?'7 a 10':((ST.lens==='none')?'1 a 2':'3 a 5');
    h='<h3>Resumen</h3><div class="op-sum">'+(ST.snapNow?'<img src="'+ST.snapNow+'" alt="Así te quedan">':'')+'<ul>'+L.map(function(x){return '<li><span><b>'+esc(x.name)+'</b>'+(x.det?'<small>'+esc(x.det)+'</small>':'')+(x.n<=0?'<small class="op-w">sin stock: lo pedimos (demora extra)</small>':'')+'</span><em>'+money(x.price)+'</em></li>';}).join('')+'</ul></div>'+
     '<div class="op-facts"><span>👁️ DP '+String(ST.dp).replace('.',',')+' mm</span><span>📐 '+(ST.cal&&ST.cal!=='U'?ST.cal+' □ '+((window.OPT_FR[ST.fam]||{}).br||18):'medida única')+'</span><span>⏱️ Listos en '+days+' días hábiles</span></div>'+
     '<p class="op-p sm">Precios de ejemplo. En el carrito se aplica <b>−15 % por armazón + cristales</b> y elegís cómo pagar (Mercado Pago, transferencia o en la óptica) y si retirás o te lo enviamos.</p>'+
     '<a class="op-btn ghost full" id="op-wa" target="_blank" rel="noopener noreferrer" href="'+waLink()+'">Consultar por WhatsApp</a>';}
  p.innerHTML=h;paintTot();bindPane();}
function rxText(){var r=ST.rx;if(ST.lens==='none'||ST.lens==='neu')return 'Sin graduación';if(r.mode==='photo')return 'Receta: foto adjunta';if(r.mode==='turno')return 'Sin receta: pide turno de control';
  var t=function(k){var o=r[k];return k.toUpperCase()+' esf '+o.esf+' cil '+o.cil+(o.eje?' eje '+o.eje+'°':'')+(needsAdd()&&o.add?' add +'+o.add:'');};return t('od')+' · '+t('oi');}
function waLink(){var wa='';try{wa=(window.parent.S.tenant.wa)||'';}catch(e){}var L=items();
  var t='Hola! Usé el probador virtual y quiero estos anteojos:\n'+L.map(function(x){return '• '+x.name+(x.det?' ('+x.det+')':'')+' '+money(x.price);}).join('\n')+'\nDP: '+ST.dp+' mm\n'+rxText()+'\nTotal: '+money(total());
  return 'https://wa.me/'+wa+'?text='+encodeURIComponent(t);}
function bindPane(){var p=q1('#op-pane',root);
  qa('[data-kind]',p).forEach(function(b){b.addEventListener('click',function(){ST.kind=b.getAttribute('data-kind');paintPane();});});
  qa('[data-fam]',p).forEach(function(b){b.addEventListener('click',function(){pickFam(b.getAttribute('data-fam'));});});
  qa('[data-col]',p).forEach(function(b){b.addEventListener('click',function(){ST.color=b.getAttribute('data-col');paintOv();paintPane();});});
  qa('[data-cal]',p).forEach(function(b){b.addEventListener('click',function(){ST.cal=b.getAttribute('data-cal');paintOv();paintPane();});});
  qa('[data-go]',p).forEach(function(b){b.addEventListener('click',function(){go(+b.getAttribute('data-go'));});});
  qa('[data-dp]',p).forEach(function(b){b.addEventListener('click',function(){ST.dp=Math.max(40,Math.min(80,ST.dp+(+b.getAttribute('data-dp'))));saveMe();paintOv();paintPane();});});
  var dp=q1('#op-dp',p);dp&&dp.addEventListener('change',function(){var v=num(dp.value);if(v>=40&&v<=80){ST.dp=Math.round(v*2)/2;saveMe();}paintOv();paintPane();});
  var cb=q1('#op-card',p);cb&&cb.addEventListener('click',startCard);
  qa('[data-lens]',p).forEach(function(b){b.addEventListener('click',function(){ST.lens=b.getAttribute('data-lens');paintPane();});});
  qa('[data-mat]',p).forEach(function(b){b.addEventListener('click',function(){ST.mat=b.getAttribute('data-mat');paintPane();});});
  qa('[data-solc]',p).forEach(function(b){b.addEventListener('click',function(){ST.solCol=b.getAttribute('data-solc');paintPane();});});
  qa('[data-fotc]',p).forEach(function(b){b.addEventListener('click',function(){ST.fotCol=b.getAttribute('data-fotc');paintPane();});});
  qa('[data-tr]',p).forEach(function(b){b.addEventListener('change',function(){ST.trat[b.getAttribute('data-tr')]=b.checked;paintPane();});});
  qa('[data-rx]',p).forEach(function(b){b.addEventListener('click',function(){ST.rx.mode=b.getAttribute('data-rx');saveMe();paintPane();});});
  ['od','oi'].forEach(function(k){['esf','cil','eje','add'].forEach(function(x){var el=q1('#op-'+k+'-'+x,p);el&&el.addEventListener('change',function(){ST.rx[k][x]=el.value.trim();saveMe();paintTot();});});});
  var nm=q1('#op-nm',p);nm&&nm.addEventListener('input',function(){ST.rx.name=nm.value;saveMe();});var ph=q1('#op-ph',p);ph&&ph.addEventListener('input',function(){ST.rx.phone=ph.value;saveMe();});
  var rf=q1('#op-rxf',p);rf&&rf.addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var sc=Math.min(1,900/Math.max(im.width,im.height));var c=document.createElement('canvas');c.width=im.width*sc;c.height=im.height*sc;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ST.rx.photo=c.toDataURL('image/jpeg',.8);paintPane();};im.src=r.result;};r.readAsDataURL(f);});}
function pickFam(k){ST.fam=k;var f=F[k];ST.color=f.colors.filter(function(c){return f.sizes.some(function(s){return vInfo(k,c,s).n>0;});})[0]||f.colors[0];
  ST.cal=f.sizes.length===1?f.sizes[0]:recCal();if(ST.cal&&vInfo(k,ST.color,ST.cal).n<=0){var alt=f.sizes.filter(function(s){return vInfo(k,ST.color,s).n>0;})[0];if(alt)ST.cal=alt;}
  if(k.indexOf('sol-')===0){if(['sol','none'].indexOf(ST.lens)<0)ST.lens='none';}else if(ST.lens==='none'||ST.lens==='sol')ST.lens='mon';
  if(k==='rec-kid'&&ST.dp>58)ST.dp=52;if(!ST.src)useModel('a');paintOv();paintPane();}
/* ---- fotos para comparar ---- */
function capture(cb){var c=document.createElement('canvas');var W=ST.W,H=ST.H,sc=Math.min(1,520/W);c.width=Math.round(W*sc);c.height=Math.round(H*sc);var g=c.getContext('2d');
  var m=q1('#op-media',root).firstChild;try{if(m.tagName==='VIDEO'){g.save();g.translate(c.width,0);g.scale(-1,1);g.drawImage(m,0,0,c.width,c.height);g.restore();}else g.drawImage(m,0,0,c.width,c.height);}catch(e){}
  var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+c.width+'" height="'+c.height+'">'+overlay()+'</svg>';var im=new Image();
  im.onload=function(){g.drawImage(im,0,0,c.width,c.height);var u='';try{u=c.toDataURL('image/jpeg',.82);}catch(e){}cb(u);};im.onerror=function(){cb('');};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
function snap(){if(!ST.fam){flash('Elegí un armazón primero');return;}capture(function(u){if(!u)return;ST.snaps.unshift({u:u,fam:ST.fam,color:ST.color,cal:ST.cal});ST.snaps=ST.snaps.slice(0,4);paintSnaps();});}
function paintSnaps(){var w=q1('#op-snaps',root);w.innerHTML=ST.snaps.length?ST.snaps.map(function(s,i){return '<button type="button" data-i="'+i+'" title="Volver a este"><img src="'+s.u+'" alt="'+esc(window.OPT_FR[s.fam].n+' '+colName(s.color))+'"><small>'+esc(window.OPT_FR[s.fam].n)+(s.cal&&s.cal!=='U'?' · '+s.cal:'')+'</small></button>';}).join(''):'';
  qa('button',w).forEach(function(b){b.addEventListener('click',function(){var s=ST.snaps[+b.getAttribute('data-i')];ST.fam=s.fam;ST.color=s.color;ST.cal=s.cal;ST.kind=s.fam.slice(0,4);paintOv();paintPane();});});}
/* ---- al carrito + orden de laboratorio ---- */
function addCart(){if(!rxOk()){go(4);return;}var L=items();var miss=L.filter(function(x){return !x.pid;});if(miss.length){flash('No encontramos '+miss[0].name+' en la tienda');return;}
  var added=0;L.forEach(function(x){var b=document.querySelector('.card[data-id="'+x.pid+'"] .qty-btn.plus');if(b&&!b.disabled){b.click();added++;}});
  capture(function(u){var fr=window.OPT_FR[ST.fam]||{};var pub=PUB();var code='';
    try{if(pub)code=pub.add({items:L.map(function(x){return{pid:x.pid,fam:x.fam,name:x.name,det:x.det,price:x.price};}),
      frame:{fam:ST.fam,name:F[ST.fam].name,style:fr.n,color:colName(ST.color),cal:+ST.cal||fr.cal||0,br:fr.br||0,tl:fr.tl||0},
      lens:{tipo:ST.lens,fam:lensFam(),name:lensFam()&&F[lensFam()]?F[lensFam()].name:'',trat:Object.keys(ST.trat).filter(function(k){return ST.trat[k];})},
      rx:{mode:(ST.lens==='none'||ST.lens==='neu')?'none':ST.rx.mode,od:ST.rx.od,oi:ST.rx.oi,photo:ST.rx.photo,dp:ST.dp},name:ST.rx.name,phone:ST.rx.phone,tryon:u,total:total()})||'';}catch(e){}
    var p=q1('#op-pane',root);p.innerHTML='<div class="op-done"><div class="op-ok-i">✓</div><h3>¡Listo! Ya está en tu carrito</h3>'+(code?'<p>Tu orden de laboratorio es <b>'+esc(code)+'</b>. Cuando se confirme el pago, el técnico empieza a preparar tus anteojos y te avisamos por WhatsApp cuando estén listos.</p>':'<p>Completá el pago en el carrito.</p>')+
      (u?'<img src="'+u+'" alt="Así te quedan">':'')+'<button type="button" class="op-btn full" id="op-pay">Ir a pagar</button><button type="button" class="op-btn ghost full" id="op-more">Seguir probando</button></div>';
    q1('#op-pay',p).addEventListener('click',function(){close();setTimeout(function(){var b=document.getElementById('cart-bar');b&&b.click();},250);});
    q1('#op-more',p).addEventListener('click',function(){go(1);});q1('#op-tot',root).innerHTML='';q1('#op-next',root).textContent='Siguiente';});}
/* ---- abrir / cerrar ---- */
var lastFocus=null;
function open(fam,step){if(!load())return;ensure();ST.open=true;lastFocus=document.activeElement;root.classList.add('open');document.documentElement.style.overflow='hidden';
  if(fam&&window.OPT_FR[fam]){ST.kind=fam.slice(0,4);pickFam(fam);}else if(!ST.fam){var b=frames('rec-')[0];if(b){ST.kind='rec-';pickFam(b);}}
  if(!ST.src)useModel('a');else paintOv();paintSnaps();go(step||1);setTimeout(function(){try{q1('#op-close',root).focus();}catch(e){}},50);}
function close(){stopCam();if(ST.src==='cam')ST.src='';ST.open=false;if(root)root.classList.remove('open');document.documentElement.style.overflow='';ST.mode='';try{lastFocus&&lastFocus.focus();}catch(e){}}
window.OPT_TRY={open:open,close:close,state:function(){return ST;}};
/* ---- puntos de entrada en la tienda ---- */
var IC='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 13.5q2-1.5 4 0M3 13l1.5-5M21 13l-1.5-5"/></svg>';
function band(){if(q1('.op-band'))return;var t=q1('.fx-trust');if(!t)return;var b=document.createElement('section');b.className='op-band';b.setAttribute('aria-label','Probador virtual');
  var demo=window.optFrame('rec-rec',{cal:52,paint:'#10284A',line:'#0a1628'});
  b.innerHTML='<div class="op-bt"><span class="op-k">Nuevo · Probador virtual</span><h2>Probate los anteojos<br>antes de comprar</h2><ol><li><b>1</b>Usá la cámara, subí una foto o probá con un modelo.</li><li><b>2</b>Elegí armazón, color y <strong>calibre</strong>: lo ves a escala real.</li><li><b>3</b>Sumá cristales, tratamientos y tu receta, y pagá online.</li></ol><button type="button" class="op-btn" id="op-bgo">'+IC+' Abrir el probador</button></div>'+
   '<div class="op-bv" aria-hidden="true"><img src="'+model('b')+'" alt=""><svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice"><g transform="translate(300 375) scale(1.97)">'+demo.d+'</g></svg><span class="op-bcal">52 □ 18</span></div>';
  t.parentNode.insertBefore(b,t.nextSibling);q1('#op-bgo',b).addEventListener('click',function(){open();});}
function headBtn(){var hi=q1('.ap-hi');if(!hi||q1('#op-hb',hi))return;var b=document.createElement('button');b.type='button';b.className='ap-ib op-hb';b.id='op-hb';b.setAttribute('aria-label','Probador virtual');b.title='Probador virtual';b.innerHTML=IC;b.addEventListener('click',function(){open();});hi.insertBefore(b,hi.firstChild);}
function pdpBtn(){var pd=document.getElementById('nl-pdp');if(!pd||!pd.classList.contains('open')||q1('#op-pdp',pd))return;var h=q1('.nl-h',pd);if(!h||!load())return;var nm=h.textContent.trim();
  var fam=Object.keys(F).filter(function(k){return F[k].name===nm&&window.OPT_FR[k];})[0];if(!fam)return;var anchor=q1('#nl-pwa',pd);if(!anchor)return;
  var b=document.createElement('button');b.type='button';b.id='op-pdp';b.className='nl-btn full op-pdpb';b.innerHTML=IC+' Probátelos con la cámara';b.addEventListener('click',function(){open(fam);});anchor.parentNode.insertBefore(b,anchor);
  var gl=q1('#nl-gol',pd);gl&&gl.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();open(fam,2);},true);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.fx-hero [data-go="shop"]');if(b){e.preventDefault();e.stopImmediatePropagation();open();}},true);
function tick(){band();headBtn();pdpBtn();}
function start(){tick();new MutationObserver(function(){if(!start.t)start.t=setTimeout(function(){start.t=0;tick();},80);}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  try{var ss=window.parent.sessionStorage;if(ss.getItem('op.open')){ss.removeItem('op.open');setTimeout(function(){open();},900);}}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,300);});else setTimeout(start,300);
})();
