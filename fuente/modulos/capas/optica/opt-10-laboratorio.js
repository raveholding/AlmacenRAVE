/* ===== Capa ÓPTICA · laboratorio y taller de lentes, pacientes y recetas, probador virtual en el local =====
   Portado de la demo de Ópticas a la fuente única. Usa las piezas del núcleo (reg, S, A, modal, toast, audit, WhatsApp) y
   los pedidos online de la capa moda (NL()). Rol «Técnico de laboratorio» con el permiso «lab» (opt-60-demo.js). */

/* ===== Óptica · dibujo de armazones a escala (en milímetros) =====
   Lo usan la tienda (ilustraciones, probador virtual) y el panel (orden de taller).
   optFrame(fam,{cal,br,paint,line,sun,tint,temples}) → {d,W,H,w,h,br}: el centro del armazón queda en (0,0),
   cada cristal mide «cal» mm de ancho (calibre) y el puente «br» mm. */
(function(G){
var FR={
 'rec-rec':{st:'rect',br:18,hr:.74,tl:140,rim:2.6,n:'Rectangular'},
 'rec-red':{st:'round',br:20,hr:.92,tl:140,rim:1.1,metal:1,n:'Redondo'},
 'rec-way':{st:'way',br:18,hr:.78,tl:145,rim:2.8,n:'Clásico (wayfarer)'},
 'rec-cat':{st:'cat',br:17,hr:.76,tl:140,rim:2.6,n:'Ojo de gato'},
 'rec-hex':{st:'hex',br:19,hr:.86,tl:145,rim:1.1,metal:1,n:'Hexagonal'},
 'rec-air':{st:'air',br:18,hr:.62,tl:140,rim:.6,metal:1,n:'Al aire'},
 'rec-kid':{st:'round2',br:15,hr:.84,tl:125,rim:2.4,n:'Infantil'},
 'sol-avi':{st:'avi',br:16,hr:.86,tl:140,rim:1.1,metal:1,sun:1,n:'Aviador'},
 'sol-way':{st:'way',br:18,hr:.8,tl:145,rim:2.8,sun:1,n:'Wayfarer'},
 'sol-ova':{st:'ova',br:17,hr:.9,tl:140,rim:2.8,sun:1,n:'Oversize'},
 'sol-dep':{st:'dep',br:14,hr:.62,tl:130,rim:2.6,sun:1,cal:64,n:'Deportivo'}};
function f1(n){return Math.round(n*10)/10;}
/* polígono con esquinas redondeadas */
function rpoly(P,r){var n=P.length,d='';
  for(var i=0;i<n;i++){var p=P[i],a=P[(i+n-1)%n],b=P[(i+1)%n];
    var la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]);var ra=Math.min(r,la/2),rb=Math.min(r,lb/2);
    var s=[p[0]+(a[0]-p[0])*ra/la,p[1]+(a[1]-p[1])*ra/la],e=[p[0]+(b[0]-p[0])*rb/lb,p[1]+(b[1]-p[1])*rb/lb];
    d+=(i?'L':'M')+f1(s[0])+' '+f1(s[1])+'Q'+f1(p[0])+' '+f1(p[1])+' '+f1(e[0])+' '+f1(e[1]);}
  return d+'Z';}
function ell(w,h){return 'M'+f1(-w/2)+' 0A'+f1(w/2)+' '+f1(h/2)+' 0 1 0 '+f1(w/2)+' 0A'+f1(w/2)+' '+f1(h/2)+' 0 1 0 '+f1(-w/2)+' 0Z';}
/* cristal del lado izquierdo del dibujo: la nariz queda hacia +x */
function lens(st,w,h){var W=w/2,H=h/2;
  switch(st){
   case 'round':return ell(w,h);
   case 'round2':return rpoly([[-W,-H],[W,-H],[W,H],[-W,H]],h*.46);
   case 'way':return rpoly([[-W-1,-H],[W,-H],[w*.41,H],[-w*.36,H]],h*.22);
   case 'cat':return rpoly([[-W-2,-h*.64],[W,-h*.46],[w*.44,H],[-w*.36,H],[-W,-h*.02]],h*.26);
   case 'hex':return rpoly([[-W,0],[-w*.26,-H],[w*.26,-H],[W,0],[w*.26,H],[-w*.26,H]],2.2);
   case 'air':return rpoly([[-W,-H],[W,-H],[W,H],[-W,H]],h*.36);
   case 'avi':return rpoly([[-W,-h*.36],[-w*.3,-H],[w*.44,-H],[W,-h*.28],[w*.2,h*.52],[-w*.34,h*.44]],h*.34);
   case 'ova':return rpoly([[-W,-H],[W,-H],[W,H],[-W,H]],h*.42);
   case 'dep':return rpoly([[-W,-h*.44],[W,-H],[w*.46,h*.16],[w*.08,H],[-w*.42,h*.44]],h*.26);
   default:return rpoly([[-W,-H],[W,-H],[W,H],[-W,H]],h*.26);}}
function optFrame(fam,o){o=o||{};var f=FR[fam]||FR['rec-rec'];var w=+o.cal||f.cal||52,h=w*f.hr,br=+o.br||f.br,cx=br/2+w/2;
  var paint=o.paint||'#222',line=o.line||'rgba(0,0,0,.55)',sun=o.sun!=null?o.sun:!!f.sun,rim=f.rim;
  var L=lens(f.st,w,h);
  var tint=o.tint||(sun?'#1d242b':'#cfe6f5'),lo=sun?.8:.16;
  var hl='<path d="M'+f1(-w*.32)+' '+f1(-h*.22)+'Q'+f1(-w*.1)+' '+f1(-h*.4)+' '+f1(w*.18)+' '+f1(-h*.34)+'" fill="none" stroke="#fff" stroke-opacity="'+(sun?.35:.55)+'" stroke-width="'+f1(Math.max(1,w*.035))+'" stroke-linecap="round"/>';
  function one(tr){return '<g transform="'+tr+'"><path d="'+L+'" fill="'+tint+'" fill-opacity="'+lo+'"/>'+hl+
     (f.st==='air'?'<path d="'+L+'" fill="none" stroke="#9aa6b0" stroke-width="0.7"/><circle cx="'+f1(w*.44)+'" cy="'+f1(-h*.3)+'" r="1.2" fill="#9aa6b0"/><circle cx="'+f1(-w*.47)+'" cy="'+f1(-h*.3)+'" r="1.2" fill="#9aa6b0"/>':
      '<path d="'+L+'" fill="none" stroke="'+line+'" stroke-width="'+f1(rim+.9)+'"/><path d="'+L+'" fill="none" stroke="'+paint+'" stroke-width="'+f1(rim)+'"/>')+'</g>';}
  var out='';
  /* varillas plegadas detrás de los cristales (sólo en la ilustración del catálogo) */
  if(o.temples){var y0=-h*.05,xe=cx+w/2+3;
    out+='<path d="M'+f1(-xe)+' '+f1(y0)+'Q'+f1(-cx*.2)+' '+f1(y0+h*.12)+' '+f1(br*.9)+' '+f1(y0+h*.05)+'" fill="none" stroke="'+line+'" stroke-width="'+f1(rim*.9+.9)+'" stroke-linecap="round" opacity=".25"/>'+
         '<path d="M'+f1(xe)+' '+f1(y0+1.5)+'Q'+f1(cx*.2)+' '+f1(y0+h*.16)+' '+f1(-br*.9)+' '+f1(y0+h*.08)+'" fill="none" stroke="'+paint+'" stroke-width="'+f1(Math.max(1,rim*.8))+'" stroke-linecap="round" opacity=".45"/>';}
  out+=one('translate('+f1(-cx)+' 0)')+one('translate('+f1(cx)+' 0) scale(-1 1)');
  /* puente */
  if(f.metal){var yb=-h*.16;
    out+='<path d="M'+f1(-br/2-.5)+' '+f1(yb)+'Q0 '+f1(yb-h*.16)+' '+f1(br/2+.5)+' '+f1(yb)+'" fill="none" stroke="'+paint+'" stroke-width="1.5"/>';
    if(f.st==='avi')out+='<path d="M'+f1(-br/2-w*.22)+' '+f1(-h*.5)+'L'+f1(br/2+w*.22)+' '+f1(-h*.5)+'" stroke="'+paint+'" stroke-width="1.4"/>';
    if(f.st!=='air')out+='<ellipse cx="'+f1(-br*.42)+'" cy="'+f1(h*.1)+'" rx="1.6" ry="2.6" fill="#fff" fill-opacity=".6" stroke="#9aa6b0" stroke-width=".4"/><ellipse cx="'+f1(br*.42)+'" cy="'+f1(h*.1)+'" rx="1.6" ry="2.6" fill="#fff" fill-opacity=".6" stroke="#9aa6b0" stroke-width=".4"/>';
    else out+='<path d="M'+f1(-br/2-1)+' '+f1(-h*.3)+'Q0 '+f1(-h*.42)+' '+f1(br/2+1)+' '+f1(-h*.3)+'" fill="none" stroke="'+paint+'" stroke-width="1.4"/>';}
  else{var yt=f.st==='way'||f.st==='cat'?-h*.42:-h*.3;
    out+='<path d="M'+f1(-br/2-1)+' '+f1(yt)+'Q0 '+f1(yt-h*.12)+' '+f1(br/2+1)+' '+f1(yt)+'" fill="none" stroke="'+line+'" stroke-width="'+f1(rim*1.5+.9)+'"/><path d="M'+f1(-br/2-1)+' '+f1(yt)+'Q0 '+f1(yt-h*.12)+' '+f1(br/2+1)+' '+f1(yt)+'" fill="none" stroke="'+paint+'" stroke-width="'+f1(rim*1.5)+'"/>';}
  /* bisagras */
  var ye=f.st==='cat'?-h*.42:-h*.28,xo=cx+w/2;
  out+='<rect x="'+f1(-xo-4)+'" y="'+f1(ye-1.8)+'" width="5" height="3.6" rx="1" fill="'+paint+'" stroke="'+line+'" stroke-width=".4"/><rect x="'+f1(xo-1)+'" y="'+f1(ye-1.8)+'" width="5" height="3.6" rx="1" fill="'+paint+'" stroke="'+line+'" stroke-width=".4"/>';
  return{d:out,W:2*xo+8,H:h+6,w:w,h:h,br:br};}
G.OPT_FR=FR;G.optFrame=optFrame;
})(window);

/* ===== Óptica · Laboratorio y taller de lentes, pacientes y recetas (panel del Sistema VB) =====
   · Órdenes de trabajo para el técnico: pedido online → en cola → tallado → montaje → control de calidad → listo → entregado.
   · Cada orden trae armazón (calibre □ puente – varilla), cristal, tratamientos, receta OD/OI, DP y la foto del probador virtual,
     y calcula lo que el técnico necesita: descentrado por lado, diámetro mínimo del cristal, transposición y equivalente esférico.
   · Pacientes con historial de recetas y aviso de control vencido. Rol «Técnico de laboratorio».
   Todos los datos son de EJEMPLO. */
(function(){try{
if(typeof PERMS==='object'&&!PERMS.lab)PERMS.lab='Laboratorio óptico: órdenes de taller, pacientes y recetas';
const OPST=[['web','Pedido online','Confirmar pago y receta'],['cola','En cola','Esperando cristales o turno de taller'],['tallado','Tallado','Tallado y biselado de cristales'],
 ['montaje','Montaje','Montaje en el armazón'],['control','Control de calidad','Frontofocómetro, centrado y ajuste'],['listo','Listo para retirar','Avisar al paciente'],['entregado','Entregado','']];
const OPN=Object.fromEntries(OPST.map((x,i)=>[x[0],i]));
const LENS_T={mon:'Monofocal',pro:'Multifocal progresivo',bif:'Bifocal',ocu:'Ocupacional',sol:'Solar graduado',neu:'Sin aumento',none:'Cristales de sol originales'};
const TRAT_T={ar:'Antirreflejo',blu:'Filtro luz azul',fot:'Fotocromático'};
const DAY=864e5;
window.OPT=function(){if(!S.opt)S.opt={v:1,seq:1040,orders:[],patients:[],seeded:0};const o=S.opt;o.orders=o.orders||[];o.patients=o.patients||[];if(!o.seeded)opSeed(o);return o;};
function opRx(esf,cil,eje,add){return{esf:(+esf).toFixed(2),cil:(+cil).toFixed(2),eje:eje===''?'':String(eje),add:add?(+add).toFixed(2):''};}
function opSeed(o){o.seeded=1;const t=now();
 const P=[['p1','Laura Méndez (ejemplo)','3874001101',opRx(-2.5,-0.75,180),opRx(-2.25,-0.5,175),62,40],['p2','Jorge Ríos (ejemplo)','3874001102',opRx(1.25,-0.5,90,2),opRx(1,-0.75,85,2),64,120],
  ['p3','Ana Paz (ejemplo)','3874001103',opRx(-6,-1.25,10),opRx(-5.75,-1,170),60,200],['p4','Carlos Vega (ejemplo)','3874001104',opRx(1.5,0,''),opRx(1.5,0,''),66,420],
  ['p5','Sofía Álvarez (ejemplo)','3874001105',opRx(-1,-1.5,90),opRx(-1.25,-1.25,95),59,25],['p6','Martín Sosa (ejemplo)','3874001106',opRx(-0.75,0,''),opRx(-1,-0.25,180),65,30],
  ['p7','Roberto Díaz (ejemplo)','3874001107',opRx(0.5,-0.75,100,1.75),opRx(0.75,-0.5,80,1.75),63,15]];
 o.patients=P.map(p=>({id:p[0],name:p[1],phone:p[2],dp:p[5],rxs:[{id:uid(),ts:t-p[6]*DAY,od:p[3],oi:p[4],dp:p[5],dr:'Dra. Gómez · oftalmóloga (ejemplo)',note:''}],
  notes:p[0]==='p4'?'Usa anteojos sólo para leer.':''}));
 o.patients.find(p=>p.id==='p4').rxs.unshift({id:uid(),ts:t-800*DAY,od:opRx(1,0,''),oi:opRx(1,0,''),dp:66,dr:'Dr. Lamas (ejemplo)',note:''});
 const fr=(fam,color,cal)=>{const f=(window.OPT_FR||{})[fam]||{};return{fam,name:(nlFams().find(x=>x[0]===fam)||[])[1]||fam,style:f.n||'',color,cal,br:f.br||18,tl:f.tl||140};};
 const mk=(code,pid,st,frame,tipo,lfam,trat,days,dueD,src,extra)=>{const p=o.patients.find(x=>x.id===pid);const rx=p.rxs[0];
  const ts=t-days*DAY;const hist=[{ts,st:'web',u:src==='web'?'Tienda online':'Mostrador'}];OPST.slice(1,OPN[st]+1).forEach((s,i)=>hist.push({ts:ts+(i+1)*DAY*.6,st:s[0],u:'Técnico de laboratorio'}));
  return Object.assign({id:uid(),code,ts,due:t+dueD*DAY,st,src,patId:pid,pac:{name:p.name,phone:p.phone},frame,lens:{tipo,fam:lfam,name:(nlFams().find(x=>x[0]===lfam)||[])[1]||'',trat},
   rx:{mode:'type',od:rx.od,oi:rx.oi,dp:rx.dp,photo:''},notes:'',qc:{},hist,tryon:''},extra||{});};
 o.orders=[
  mk('OPT-1031','p6','web',fr('sol-avi','Dorado',58),'sol','cri-sol',[],0.2,6,'web',{nl:'',pay:'Pago con Mercado Pago (ejemplo)'}),
  mk('OPT-1032','p1','cola',fr('rec-rec','Carey',52),'mon','cri-mon',['ar'],1,2,'local'),
  mk('OPT-1033','p7','cola',{fam:'',name:'Armazón propio del paciente',style:'Rectangular',color:'Negro',cal:54,br:17,tl:145,own:true},'ocu','cri-ocu',['ar','blu'],0.5,4,'local',{notes:'Trae su armazón: revisar tornillos de las bisagras.'}),
  mk('OPT-1034','p3','tallado',fr('rec-red','Dorado',50),'mon','cri-hi',['ar','blu'],2,1,'web'),
  mk('OPT-1035','p2','montaje',fr('rec-way','Negro',54),'pro','cri-pro',['ar'],4,3,'local'),
  mk('OPT-1036','p4','control',fr('rec-hex','Plata',52),'mon','cri-mon',['ar'],3,0,'local'),
  mk('OPT-1037','p5','listo',fr('rec-cat','Carey',52),'mon','cri-pol',['blu'],5,-1,'web'),
  mk('OPT-1029','p1','entregado',fr('sol-way','Negro',55),'none','',[],30,-25,'local')];
 o.orders.find(x=>x.code==='OPT-1037').qc={pot:1,cen:1,alt:1,trt:1,aju:1};
 o.seq=1040;}
const opP=id=>OPT().patients.find(p=>p.id===id);
const opO=id=>OPT().orders.find(o=>o.id===id);
const fmt=n=>{n=+n;if(isNaN(n))return '—';return (n>0?'+':'')+n.toFixed(2).replace('.',',');};
const fdt=ts=>new Date(ts).toLocaleDateString('es-AR',{day:'2-digit',month:'2-digit'});
const fdl=ts=>new Date(ts).toLocaleDateString('es-AR',{weekday:'short',day:'2-digit',month:'2-digit'});
/* ---- cálculos para el técnico ---- */
function opCalc(o){const f=o.frame||{},rx=o.rx||{};const cal=+f.cal||0,br=+f.br||0,dp=+rx.dp||0;const R={};
 if(cal&&br&&dp){R.fpd=cal+br;R.dec=(R.fpd-dp)/2;R.ed=cal+4;R.dmin=Math.ceil(R.ed+2*Math.abs(R.dec)+2);}
 const fr=(window.OPT_FR||{})[f.fam];R.h=fr?Math.round(cal*fr.hr):(f.own?Math.round(cal*.72):0);
 R.alt=R.h?Math.round(R.h/2+(o.lens&&o.lens.tipo==='pro'?4:2)):0;
 R.eye={};['od','oi'].forEach(k=>{const e=parseFloat((rx[k]||{}).esf),c=parseFloat((rx[k]||{}).cil),a=parseInt((rx[k]||{}).eje,10);if(isNaN(e))return;const cc=isNaN(c)?0:c;
  let ta=isNaN(a)?'':((a+90)%180)||180;R.eye[k]={se:e+cc/2,tr:cc?{esf:e+cc,cil:-cc,eje:ta}:null,max:Math.max(Math.abs(e),Math.abs(e+cc))};});
 R.max=Math.max(0,...Object.values(R.eye).map(x=>x.max));
 R.warn=[];if(R.max>=4&&o.lens&&o.lens.fam&&o.lens.fam!=='cri-hi')R.warn.push('Graduación alta ('+fmt(R.max)+'): conviene alto índice 1.67 para que el cristal quede fino.');
 if(o.lens&&o.lens.tipo==='pro'&&R.h&&R.h<30)R.warn.push('Armazón bajo ('+R.h+' mm) para progresivos: usar corredor corto.');
 if(R.dec>4.5)R.warn.push('Descentrado grande ('+R.dec.toFixed(1).replace('.',',')+' mm por lado): verificar diámetro del cristal en bruto.');
 if(f.fam==='rec-air'&&o.lens&&o.lens.fam==='cri-mon')R.warn.push('Armazón al aire: se perfora, no usar orgánico 1.50 (policarbonato o 1.67).');
 if(o.rx&&o.rx.mode==='photo')R.warn.push('Receta en foto: transcribir los valores y confirmar con el paciente antes de tallar.');
 if(o.rx&&o.rx.mode==='turno')R.warn.push('Sin receta: coordinar control visual antes de pasar a taller.');
 return R;}
function opFrameSvg(f,w){if(!f)return '';const fam=f.fam&&window.OPT_FR[f.fam]?f.fam:'rec-rec';const r=window.optFrame(fam,{cal:f.cal||52,br:f.br,paint:'#10284A',line:'#0a1628'});
 return `<svg viewBox="${-r.W/2-4} ${-r.H/2-6} ${r.W+8} ${r.H+12}" width="${w||80}" aria-hidden="true">${r.d}</svg>`;}
function opDimSvg(f){if(!f||!f.cal)return '';const fam=f.fam&&window.OPT_FR[f.fam]?f.fam:'rec-rec';const r=window.optFrame(fam,{cal:f.cal,br:f.br,paint:'#10284A',line:'#0a1628'});const w=r.w,br=r.br,cx=br/2+w/2,h=r.h,y=-h/2-8,y2=h/2+9;
 const t=(x,y,s,c)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="5.6" font-weight="700" fill="${c}">${s}</text>`;
 return `<svg class="op-dimp" viewBox="${-r.W/2-6} ${y-9} ${r.W+12} ${h+34}" role="img" aria-label="Calibre ${w}, puente ${br}">${r.d}<path d="M${-cx-w/2} ${y}H${-cx+w/2}M${-cx-w/2} ${y-3}V${y+3}M${-cx+w/2} ${y-3}V${y+3}" stroke="#1F7FBF" stroke-width=".7"/>${t(-cx,y-3,'Calibre '+w,'#1F7FBF')}
 <path d="M${cx-w/2} ${-h/2}V${h/2}M${cx-w/2-3} ${-h/2}H${cx-w/2+3}M${cx-w/2-3} ${h/2}H${cx-w/2+3}" stroke="#64748B" stroke-width=".6"/><text x="${cx-w/2-3}" y="2" text-anchor="end" font-size="5" fill="#64748B">${Math.round(h)} mm</text>
 <path d="M${-br/2} ${y2}H${br/2}M${-br/2} ${y2-3}V${y2+3}M${br/2} ${y2-3}V${y2+3}" stroke="#E0662F" stroke-width=".7"/>${t(0,y2+7,'Puente '+br,'#E0662F')}</svg>`;}
function opStLabel(st){return (OPST[OPN[st]]||[st,st])[1];}
function opDue(o){if(o.st==='entregado')return '';const d=Math.ceil((o.due-now())/DAY);return d<0?`<span class="tag bad">Atrasada ${-d} d</span>`:(d===0?'<span class="tag warn">Vence hoy</span>':`<span class="tag">${fdl(o.due)}</span>`);}
function opPay(o){if(!o.nl)return o.pay||'';try{const n=NL().orders.find(x=>x.n===o.nl);if(!n)return o.nl;const st=(n.pay||{}).state;return o.nl+' · '+({pendiente:'pago pendiente',pagado:'pago confirmado',aprobado:'pago confirmado',a_verificar:'transferencia a verificar',al_retirar:'paga al retirar',rechazado:'pago rechazado'}[st]||st||n.status||'');}catch(e){return o.nl;}}
/* ---- pedido que llega del probador virtual de la tienda ---- */
window.OPT_PUB={add(d){try{const O=OPT();const code='OPT-'+(++O.seq);const it=(d&&d.items)||[];
  let pat=null;const ph=String(d.phone||'').replace(/\D/g,'');if(ph)pat=O.patients.find(p=>String(p.phone).replace(/\D/g,'').slice(-8)===ph.slice(-8));
  const rx=d.rx||{};const typed=rx.mode==='type';
  if(!pat&&(d.name||ph)){pat={id:uid(),name:String(d.name||'Cliente web').slice(0,80),phone:ph,dp:+rx.dp||0,rxs:[],notes:'Alta desde el probador virtual'};O.patients.unshift(pat);}
  if(pat&&typed)pat.rxs.unshift({id:uid(),ts:now(),od:rx.od,oi:rx.oi,dp:+rx.dp||0,dr:'Cargada por el paciente en la web (a verificar)',note:''});
  if(pat&&rx.dp)pat.dp=+rx.dp;
  const lens=d.lens||{};const days=lens.tipo==='pro'?8:(lens.tipo==='none'?1:4);
  const o={id:uid(),code,ts:now(),due:now()+days*DAY,st:'web',src:'web',patId:pat?pat.id:'',pac:{name:pat?pat.name:(d.name||'Cliente web'),phone:ph},
   frame:d.frame||{},lens:{tipo:lens.tipo||'',fam:lens.fam||'',name:lens.name||'',trat:lens.trat||[]},rx:{mode:rx.mode||'',od:rx.od,oi:rx.oi,dp:+rx.dp||0,photo:rx.photo||''},
   items:it,total:d.total||0,tryon:d.tryon||'',notes:'',qc:{},nl:'',hist:[{ts:now(),st:'web',u:'Tienda online (probador virtual)'}]};
  O.orders.unshift(o);audit('OPTICA_ORDEN_WEB',code+' · '+(o.frame.name||'')+' · '+(o.lens.name||''));save();return code;}catch(e){console.warn('OPT_PUB',e);return '';}}};
/* el checkout de la tienda vincula la orden de laboratorio con el pedido online (nombre, celular y estado del pago) */
/* la capa moda se carga después (DEMO_CAPA=optica,moda): el enganche se hace cuando termina de cargar todo */
setTimeout(()=>{if(typeof window.nlChkCreate==='function'&&!window.nlChkCreate.__op){const _c=window.nlChkCreate;window.nlChkCreate=function(f){const r=_c.apply(this,arguments);
  try{if(r&&!r.err){const ord=NL().orders.filter(x=>x.src==='checkout').sort((a,b)=>(b.ts||0)-(a.ts||0))[0];if(ord){const pids=new Set((ord.lines||ord.items||[]).map(l=>l.pid));
    const o=OPT().orders.find(x=>x.st==='web'&&!x.nl&&now()-x.ts<6*3600e3&&(x.items||[]).every(i=>!i.pid||pids.has(i.pid)));
    if(o){o.nl=ord.n;const b=ord.buyer||{};if(b.name&&/Cliente web/.test(o.pac.name))o.pac.name=b.name;if(b.phone&&!o.pac.phone)o.pac.phone=b.phone;o.hist.push({ts:now(),st:'web',u:'Checkout: pedido '+ord.n});save();}}}}catch(e){}
  return r;};window.nlChkCreate.__op=1;}},0);
/* ---- acciones ---- */
function opRe(){try{showPanel(curScreen);}catch(e){}}
function opCloseTop(){const o=[...document.querySelectorAll('#modal-root .ov')].pop();o&&o.remove();}
A.opOpen=el=>opModal(el.dataset.id);
A.opMove=el=>{const o=opO(el.dataset.id);if(!o)return;const i=OPN[o.st]+(+el.dataset.d);if(i<0||i>=OPST.length)return;
  if(+el.dataset.d>0&&o.st==='control'&&Object.keys(o.qc||{}).filter(k=>o.qc[k]).length<5){toast('Completá el control de calidad antes de marcarla lista',1);return;}
  if(+el.dataset.d>0&&o.st==='web'&&(o.rx.mode==='turno'))toast('Ojo: la orden no tiene receta todavía',1);
  o.st=OPST[i][0];o.hist.push({ts:now(),st:o.st,u:(typeof user!=='undefined'&&user&&user.name)||'—'});audit('OPTICA_ESTADO',o.code+' → '+OPST[i][1]);save();toast(o.code+': '+OPST[i][1]);opCloseTop();opRe();if(el.dataset.keep)opModal(o.id);};
A.opPrint=el=>opPrint(el.dataset.id);
A.opWa=el=>{const o=opO(el.dataset.id);if(!o)return;const tx=o.st==='listo'?`Hola ${o.pac.name.split(' ')[0]}! Tus anteojos ya están listos para retirar en ${S.tenant.name} (orden ${o.code}). Te esperamos. 👓`:
  `Hola ${o.pac.name.split(' ')[0]}! Te escribimos de ${S.tenant.name} por tu orden ${o.code}: está en «${opStLabel(o.st)}». Cualquier duda, respondé este mensaje.`;window.open(waLink(tx,o.pac.phone?'549'+String(o.pac.phone).replace(/\D/g,'').replace(/^549/,''):''),'_blank','noopener');audit('OPTICA_AVISO',o.code);};
A.opFilter=el=>{OPUI.f=el.dataset.f;opRe();};
A.opShowDone=()=>{OPUI.done=!OPUI.done;opRe();};
const OPUI={f:'todas',done:false,q:''};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
  if(t.dataset.opqc){const o=opO(t.dataset.id);if(!o)return;o.qc=o.qc||{};o.qc[t.dataset.opqc]=t.checked?1:0;save();}
  if(t.dataset.opnote){const o=opO(t.dataset.id);if(!o)return;o.notes=t.value.slice(0,500);save();}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='op-q'){OPUI.q=t.value;clearTimeout(OPUI.t);OPUI.t=setTimeout(()=>{opRe();setTimeout(()=>{const i=$('#op-q');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},0);},250);}});
/* ---- tarjetas y tablero ---- */
function opCard(o){const R=opCalc(o);const tr=(o.lens.trat||[]).map(k=>TRAT_T[k]||k).join(' + ');
 return `<button class="op-kc${o.st==='listo'?' ok':''}" data-act="opOpen" data-id="${o.id}"><span class="op-kh"><b>${esc(o.code)}</b>${opDue(o)}</span>
 <span class="op-kp">${esc(o.pac.name)}</span><span class="op-kf">${opFrameSvg(o.frame,64)}<span><b>${esc(o.frame.style||o.frame.name||'')}</b> ${esc(o.frame.color||'')}<br><small>${o.frame.cal?o.frame.cal+' □ '+o.frame.br:''}${o.frame.own?' · propio':''}</small></span></span>
 <span class="op-kl">${esc(LENS_T[o.lens.tipo]||'')}${o.lens.name?' · '+esc((o.lens.name.match(/\d\.\d\d/)||[''])[0]):''}${tr?'<br><small>'+esc(tr)+'</small>':''}</span>
 <span class="op-kt">${o.src==='web'?'<span class="tag">🌐 web</span>':'<span class="tag">🏪 local</span>'}${o.tryon?'<span class="tag">📸 probador</span>':''}${R.warn.length?`<span class="tag warn">⚠ ${R.warn.length}</span>`:''}${o.rx.mode==='photo'?'<span class="tag">📄 receta en foto</span>':''}</span></button>`;}
reg('optlab','Laboratorio y taller','factory','lab',()=>{const O=OPT();const q=(OPUI.q||'').toLowerCase();
 let L=O.orders.filter(o=>!q||(o.code+' '+o.pac.name+' '+(o.frame.name||'')).toLowerCase().includes(q));
 if(OPUI.f==='web')L=L.filter(o=>o.src==='web');if(OPUI.f==='local')L=L.filter(o=>o.src==='local');if(OPUI.f==='atr')L=L.filter(o=>o.st!=='entregado'&&o.due<now());
 const act=O.orders.filter(o=>o.st!=='entregado');const k=(st)=>act.filter(o=>o.st===st).length;
 const cols=OPST.filter(s=>s[0]!=='entregado'||OPUI.done);
 return `<div class="row"><h1 class="sp">Laboratorio y taller de lentes</h1><button class="btn gold" data-act="opNew">+ Nueva orden</button></div>
 <div class="grid g4"><div class="card kpi"><span>Pedidos online a confirmar</span><b>${k('web')}</b><small>vienen del probador virtual</small></div>
 <div class="card kpi"><span>En taller</span><b>${k('cola')+k('tallado')+k('montaje')+k('control')}</b><small>cola, tallado, montaje y control</small></div>
 <div class="card kpi"><span>Listos para retirar</span><b>${k('listo')}</b><small>avisá por WhatsApp</small></div>
 <div class="card kpi"><span>Atrasadas</span><b>${act.filter(o=>o.due<now()&&o.st!=='listo').length}</b><small>pasaron la fecha prometida</small></div></div>
 <div class="row op-tb"><input id="op-q" type="search" placeholder="Buscar por orden, paciente o armazón" value="${esc(OPUI.q)}" aria-label="Buscar órdenes">
 ${[['todas','Todas'],['web','Web'],['local','Local'],['atr','Atrasadas']].map(x=>`<button class="btn sm ${OPUI.f===x[0]?'gold':'ghost'}" data-act="opFilter" data-f="${x[0]}">${x[1]}</button>`).join('')}
 <button class="btn sm ghost" data-act="opShowDone">${OPUI.done?'Ocultar entregadas':'Ver entregadas'}</button></div>
 <div class="op-board">${cols.map(s=>{const C=L.filter(o=>o.st===s[0]).sort((a,b)=>a.due-b.due);return `<section class="op-col" aria-label="${esc(s[1])}"><header><b>${esc(s[1])}</b><span>${C.length}</span><small>${esc(s[2])}</small></header>${C.map(opCard).join('')||'<p class="sm mut op-empty">Sin órdenes</p>'}</section>`;}).join('')}</div>
 <p class="sm mut">Tocá una orden para ver la ficha de taller con receta, medidas y cálculos, avanzarla de etapa, imprimirla o avisar al paciente. Datos de ejemplo.</p>`;});
/* ---- ficha de la orden (para el técnico) ---- */
function opRxTable(rx,add){const row=(k,l)=>{const r=(rx||{})[k]||{};return `<tr><th scope="row">${l}</th><td>${fmt(r.esf)}</td><td>${fmt(r.cil)}</td><td>${r.eje!==''&&r.eje!=null?esc(r.eje)+'°':'—'}</td>${add?`<td>${r.add?fmt(r.add):'—'}</td>`:''}</tr>`;};
 return `<table class="op-rxt"><thead><tr><th></th><th>Esfera</th><th>Cilindro</th><th>Eje</th>${add?'<th>Adición</th>':''}</tr></thead><tbody>${row('od','OD')}${row('oi','OI')}</tbody></table>`;}
function opModal(id){const o=opO(id);if(!o)return;const R=opCalc(o);const i=OPN[o.st];const add=['pro','bif','ocu'].includes(o.lens.tipo);const next=OPST[i+1],prev=OPST[i-1];
 const tr=(o.lens.trat||[]).map(k=>TRAT_T[k]||k).join(', ')||'Sin tratamientos';
 const QC=[['pot','Potencia verificada en el frontofocómetro'],['cen','Centrado según DP'],['alt','Altura de montaje'],['trt','Tratamientos sin rayas ni manchas'],['aju','Armazón ajustado y limpio']];
 const calc=R.dec!=null?`<div class="op-calc"><div><span>DP</span><b>${String(o.rx.dp).replace('.',',')} mm</b><small>monocular ≈ ${(o.rx.dp/2).toFixed(1).replace('.',',')} / ${(o.rx.dp/2).toFixed(1).replace('.',',')}</small></div>
  <div><span>Descentrado por lado</span><b>${Math.abs(R.dec).toFixed(1).replace('.',',')} mm</b><small>${R.dec>=0?'hacia nasal':'hacia temporal'}</small></div>
  <div><span>Diámetro mínimo</span><b>Ø ${R.dmin} mm</b><small>orientativo (ED ≈ calibre + 4)</small></div>
  <div><span>Altura de montaje</span><b>${R.alt?R.alt+' mm':'—'}</b><small>${o.lens.tipo==='pro'?'medir con el armazón puesto':'estimada'}</small></div></div>`:'<p class="sm mut">Faltan medidas (calibre, puente o DP).</p>';
 const trn=Object.entries(R.eye).filter(([k,v])=>v.tr).map(([k,v])=>`${k.toUpperCase()}: ${fmt(v.tr.esf)} ${fmt(v.tr.cil)} × ${v.tr.eje}°`).join(' · ');
 const se=Object.entries(R.eye).map(([k,v])=>`${k.toUpperCase()} ${fmt(v.se)}`).join(' · ');
 const body=`<div class="op-mh"><span class="tag ${o.st==='listo'?'ok':''}">${esc(opStLabel(o.st))}</span>${opDue(o)}<span class="tag">${o.src==='web'?'🌐 Tienda online':'🏪 Mostrador'}</span>${o.nl||o.pay?`<span class="tag">${esc(opPay(o))}</span>`:''}</div>
 <div class="op-steps2">${OPST.map((s,k)=>`<span class="${k<i?'done':(k===i?'on':'')}">${esc(s[1])}</span>`).join('')}</div>
 <div class="op-mg"><div><h4>Paciente</h4><p><b>${esc(o.pac.name)}</b>${o.pac.phone?'<br>📱 '+esc(o.pac.phone):''}${o.patId?`<br><a href="#panel/optpac" data-act="opPacOpen" data-id="${o.patId}">Ver ficha y recetas</a>`:''}</p>
  <h4>Armazón</h4><p><b>${esc(o.frame.name||'')}</b><br>${esc(o.frame.style||'')} · ${esc(o.frame.color||'')}<br><span class="op-big">${o.frame.cal||'—'} □ ${o.frame.br||'—'} – ${o.frame.tl||'—'}</span> <small class="mut">calibre □ puente – varilla</small></p>${opDimSvg(o.frame)}</div>
 <div><h4>Cristales</h4><p><b>${esc(LENS_T[o.lens.tipo]||'—')}</b>${o.lens.name?'<br>'+esc(o.lens.name):''}<br>${esc(tr)}</p>
  <h4>Receta ${o.rx.mode==='photo'?'(foto)':(o.rx.mode==='turno'?'(pendiente)':'')}</h4>${o.rx.mode==='turno'||o.lens.tipo==='none'||o.lens.tipo==='neu'?`<p class="sm">${o.lens.tipo==='none'||o.lens.tipo==='neu'?'Sin graduación.':'El paciente no tiene receta: coordinar control.'}</p>`:opRxTable(o.rx,add)}
  ${o.rx.photo?`<a href="${o.rx.photo}" target="_blank" rel="noopener"><img class="op-rxph" src="${o.rx.photo}" alt="Foto de la receta"></a>`:''}
  ${se?`<p class="sm mut">Equivalente esférico: ${se}${trn?'<br>Transpuesta: '+trn:''}</p>`:''}</div>
 ${o.tryon?`<div><h4>Probador virtual</h4><img class="op-try" src="${o.tryon}" alt="Así le quedaban al paciente"></div>`:''}</div>
 <h4>Medidas para el taller</h4>${calc}${R.warn.length?`<ul class="op-warn">${R.warn.map(w=>`<li>⚠ ${esc(w)}</li>`).join('')}</ul>`:''}
 ${['control','listo','entregado'].includes(o.st)?`<h4>Control de calidad</h4><div class="op-qc">${QC.map(q=>`<label><input type="checkbox" data-opqc="${q[0]}" data-id="${o.id}"${(o.qc||{})[q[0]]?' checked':''}> ${q[1]}</label>`).join('')}</div>`:''}
 <h4>Notas del técnico</h4><textarea rows="2" data-opnote="1" data-id="${o.id}" placeholder="Ej.: cristal pedido al laboratorio, ajustar plaquetas…">${esc(o.notes||'')}</textarea>
 <details class="op-hist"><summary>Historial (${o.hist.length})</summary><ul>${o.hist.map(h=>`<li>${new Date(h.ts).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ${esc(opStLabel(h.st))} · ${esc(h.u||'')}</li>`).join('')}</ul></details>
 <div class="op-acts">${prev?`<button class="btn ghost" data-act="opMove" data-d="-1" data-keep="1" data-id="${o.id}">← ${esc(prev[1])}</button>`:''}<button class="btn ghost" data-act="opPrint" data-id="${o.id}">🖨️ Orden de taller</button><button class="btn ghost" data-act="opWa" data-id="${o.id}">💬 WhatsApp</button>${next?`<button class="btn gold" data-act="opMove" data-d="1" data-keep="1" data-id="${o.id}">Pasar a ${esc(next[1])} →</button>`:''}</div>`;
 modal(o.code+' · '+o.pac.name,body,{wide:true,ok:false,cancelText:'Cerrar'});}
/* ---- orden de taller impresa ---- */
function opPrint(id){const o=opO(id);if(!o)return;const R=opCalc(o);const add=['pro','bif','ocu'].includes(o.lens.tipo);const tr=(o.lens.trat||[]).map(k=>TRAT_T[k]||k).join(', ')||'—';
 const html=`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc(o.code)}</title><style>body{font:12px/1.4 Arial,sans-serif;color:#000;margin:18px}h1{font-size:20px;margin:0}h2{font-size:13px;margin:14px 0 4px;border-bottom:1px solid #000;padding-bottom:2px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4px 6px;text-align:center}th[scope=row]{text-align:left}.g{display:grid;grid-template-columns:1fr 1fr;gap:14px}.big{font-size:18px;font-weight:700}.k{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.k div{border:1px solid #000;padding:6px}.k b{display:block;font-size:15px}svg{width:100%;max-width:320px}.w li{font-weight:700}.qc span{display:inline-block;margin-right:14px}@page{size:A5;margin:10mm}</style></head><body>
 <div style="display:flex;justify-content:space-between;align-items:flex-end"><div><h1>ORDEN DE TALLER ${esc(o.code)}</h1>${esc(S.tenant.name)} · ingreso ${new Date(o.ts).toLocaleDateString('es-AR')} · entrega ${new Date(o.due).toLocaleDateString('es-AR')}</div><div class="big">${esc(opStLabel(o.st))}</div></div>
 <h2>Paciente</h2>${esc(o.pac.name)} ${o.pac.phone?'· '+esc(o.pac.phone):''} · origen: ${o.src==='web'?'tienda online':'mostrador'}
 <div class="g"><div><h2>Armazón</h2>${esc(o.frame.name||'')}<br>${esc(o.frame.style||'')} · ${esc(o.frame.color||'')}${o.frame.own?' · ARMAZÓN DEL PACIENTE':''}<br><span class="big">${o.frame.cal} □ ${o.frame.br} – ${o.frame.tl}</span>${opDimSvg(o.frame)}</div>
 <div><h2>Cristales</h2>${esc(LENS_T[o.lens.tipo]||'')}<br>${esc(o.lens.name||'')}<br>Tratamientos: ${esc(tr)}<h2>Receta</h2>${o.rx.mode==='turno'?'PENDIENTE':opRxTable(o.rx,add)}</div></div>
 <h2>Medidas</h2><div class="k"><div>DP<b>${o.rx.dp||'—'} mm</b></div><div>Descentrado/lado<b>${R.dec!=null?Math.abs(R.dec).toFixed(1)+' mm '+(R.dec>=0?'nasal':'temp.'):'—'}</b></div><div>Ø mínimo<b>${R.dmin||'—'} mm</b></div><div>Altura<b>${R.alt||'—'} mm</b></div></div>
 ${R.warn.length?`<h2>Atención</h2><ul class="w">${R.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}
 <h2>Notas</h2>${esc(o.notes||'')}&nbsp;<h2>Control de calidad</h2><div class="qc"><span>☐ Potencia</span><span>☐ Centrado</span><span>☐ Altura</span><span>☐ Tratamientos</span><span>☐ Ajuste</span></div>
 <p style="margin-top:24px">Firma del técnico: ______________________ &nbsp; Fecha: ____/____</p></body></html>`;
 let f=$('#op-printf');if(!f){f=document.createElement('iframe');f.id='op-printf';f.title='Orden de taller';f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);}
 f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print();}catch(e){toast('No se pudo imprimir',1);}};f.srcdoc=html;audit('OPTICA_IMPRIME',o.code);}
/* ---- nueva orden en el mostrador ---- */
A.opNew=el=>{const O=OPT();const pid=el&&el.dataset&&el.dataset.pid||'';if(pid)opCloseTop();const frs=nlFams().filter(f=>window.OPT_FR&&window.OPT_FR[f[0]]);const lens=nlFams().filter(f=>/^cri-/.test(f[0]));
 const P=pid?opP(pid):null;const rx=P&&P.rxs[0]||{od:opRx(0,0,''),oi:opRx(0,0,''),dp:P&&P.dp||63};
 const opt=(a,b,st,v)=>{let h='';for(let x=a;x<=b+1e-9;x+=st){const s=x.toFixed(2);h+=`<option value="${s}"${s===String(v)?' selected':''}>${x>0?'+':''}${s.replace('.',',')}</option>`;}return h;};
 const rxr=k=>`<tr><th scope="row">${k.toUpperCase()}</th><td><select id="on-${k}-esf">${opt(-12,8,.25,rx[k].esf)}</select></td><td><select id="on-${k}-cil">${opt(-6,0,.25,rx[k].cil)}</select></td><td><input id="on-${k}-eje" inputmode="numeric" value="${esc(rx[k].eje||'')}" style="width:4.5rem"></td><td><select id="on-${k}-add"><option value="">—</option>${opt(.75,3.5,.25,rx[k].add)}</select></td></tr>`;
 const body=`<div class="grid g3"><label>Paciente<select id="on-pat"><option value="">— Nuevo paciente —</option>${O.patients.map(p=>`<option value="${p.id}"${p.id===pid?' selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
  <label>Nombre (si es nuevo)<input id="on-nm" placeholder="Nombre y apellido"></label><label>Celular<input id="on-ph" inputmode="tel" placeholder="387…"></label></div>
  <div class="grid g3"><label>Armazón<select id="on-fr"><option value="own">Armazón propio del paciente</option>${frs.map(f=>`<option value="${f[0]}">${esc(f[1])}</option>`).join('')}</select></label>
  <label>Calibre □ puente<span class="row"><input id="on-cal" inputmode="numeric" value="52" style="width:4.5rem"> □ <input id="on-br" inputmode="numeric" value="18" style="width:4.5rem"></span></label><label>Color<input id="on-col" placeholder="Ej.: Negro"></label></div>
  <div class="grid g3"><label>Cristal<select id="on-ln">${lens.map(f=>`<option value="${f[0]}">${esc(f[1])}</option>`).join('')}</select></label>
  <label>Tratamientos<span class="row"><label><input type="checkbox" id="on-ar" checked> AR</label><label><input type="checkbox" id="on-blu"> Luz azul</label><label><input type="checkbox" id="on-fot"> Foto</label></span></label>
  <label>DP (mm)<input id="on-dp" inputmode="decimal" value="${rx.dp||63}"></label></div>
  <table class="op-rxt"><thead><tr><th></th><th>Esfera</th><th>Cilindro</th><th>Eje</th><th>Adición</th></tr></thead><tbody>${rxr('od')}${rxr('oi')}</tbody></table>
  <div class="grid g3"><label>Entrega prometida<input id="on-due" type="date" value="${new Date(now()+4*DAY).toISOString().slice(0,10)}"></label><label style="grid-column:span 2">Notas<input id="on-no" placeholder="Opcional"></label></div>`;
 modal('Nueva orden de taller',body,{wide:true,okText:'Crear orden',onOk:w=>{const g=id=>$('#'+id,w);const err=m=>{$('.merr',w).textContent=m;return false;};
  let pat=opP(g('on-pat').value);if(!pat){const nm=g('on-nm').value.trim();if(!nm)return err('Elegí un paciente o escribí el nombre.');pat={id:uid(),name:nm.slice(0,80),phone:g('on-ph').value.replace(/\D/g,''),dp:0,rxs:[],notes:''};O.patients.unshift(pat);}
  const r={};for(const k of ['od','oi']){const eje=g('on-'+k+'-eje').value.trim();const cil=+g('on-'+k+'-cil').value;if(cil!==0&&!(eje!==''&&+eje>=0&&+eje<=180))return err('Falta el eje del '+k.toUpperCase()+' (0 a 180°).');r[k]={esf:g('on-'+k+'-esf').value,cil:g('on-'+k+'-cil').value,eje,add:g('on-'+k+'-add').value};}
  const dp=parseFloat(g('on-dp').value.replace(',','.'));if(!(dp>=40&&dp<=80))return err('Revisá la DP (40 a 80 mm).');
  const fam=g('on-fr').value,lf=g('on-ln').value,F=(window.OPT_FR||{})[fam];const nf=nlFams();
  const frame=fam==='own'?{fam:'',name:'Armazón propio del paciente',style:'',color:g('on-col').value||'',cal:+g('on-cal').value||0,br:+g('on-br').value||0,tl:0,own:true}:
    {fam,name:(nf.find(x=>x[0]===fam)||[])[1],style:F.n,color:g('on-col').value||'',cal:+g('on-cal').value||F.cal||52,br:+g('on-br').value||F.br,tl:F.tl};
  const tipo=lf==='cri-pro'?'pro':lf==='cri-bif'?'bif':lf==='cri-ocu'?'ocu':lf==='cri-sol'?'sol':lf==='cri-neu'?'neu':'mon';
  if(['pro','bif','ocu'].includes(tipo)&&(!r.od.add||!r.oi.add))return err('Para '+(LENS_T[tipo]||'').toLowerCase()+' falta la adición.');
  const trat=['ar','blu','fot'].filter(k=>g('on-'+k).checked);const code='OPT-'+(++O.seq);const due=new Date(g('on-due').value+'T18:00').getTime()||now()+4*DAY;
  pat.rxs.unshift({id:uid(),ts:now(),od:r.od,oi:r.oi,dp,dr:'Cargada en el mostrador',note:''});pat.dp=dp;
  O.orders.unshift({id:uid(),code,ts:now(),due,st:'cola',src:'local',patId:pat.id,pac:{name:pat.name,phone:pat.phone},frame,lens:{tipo,fam:lf,name:(nf.find(x=>x[0]===lf)||[])[1]||'',trat},
   rx:{mode:'type',od:r.od,oi:r.oi,dp,photo:''},notes:g('on-no').value.slice(0,300),qc:{},tryon:'',hist:[{ts:now(),st:'web',u:'Mostrador'},{ts:now(),st:'cola',u:(user&&user.name)||''}]});
  audit('OPTICA_ORDEN',code+' · '+pat.name);save();toast('Orden '+code+' creada');setTimeout(()=>{if(curScreen!=='optlab')go('optlab');else opRe();},50);return true;}});};
/* ---- pacientes y recetas ---- */
reg('optpac','Pacientes y recetas','users','lab',()=>{const O=OPT();const q=(OPUI.qp||'').toLowerCase();const L=O.patients.filter(p=>!q||p.name.toLowerCase().includes(q)||String(p.phone).includes(q));
 const venc=p=>{const r=p.rxs[0];return !r||now()-r.ts>365*DAY;};
 return `<div class="row"><h1 class="sp">Pacientes y recetas</h1><button class="btn gold" data-act="opPacNew">+ Nuevo paciente</button></div>
 <div class="grid g4"><div class="card kpi"><span>Pacientes</span><b>${O.patients.length}</b></div><div class="card kpi"><span>Control vencido</span><b>${O.patients.filter(venc).length}</b><small>receta de más de un año</small></div>
 <div class="card kpi"><span>Con orden en curso</span><b>${new Set(O.orders.filter(o=>o.st!=='entregado').map(o=>o.patId)).size}</b></div></div>
 <div class="card"><div class="tw"><table><thead><tr><th>Paciente</th><th>Última receta</th><th>OD</th><th>OI</th><th>DP</th><th>Órdenes</th><th></th></tr></thead><tbody>
 ${L.map(p=>{const r=p.rxs[0];const os=O.orders.filter(o=>o.patId===p.id);const sh=x=>x?`${fmt(x.esf)} ${fmt(x.cil)}${x.eje?' × '+esc(x.eje)+'°':''}${x.add?' ad '+fmt(x.add):''}`:'—';
  return `<tr><td><b>${esc(p.name)}</b><br><small class="mut">${esc(p.phone||'')}</small></td><td>${r?fdt(r.ts):'—'} ${venc(p)?'<span class="tag warn">control vencido</span>':''}</td><td>${sh(r&&r.od)}</td><td>${sh(r&&r.oi)}</td><td>${p.dp||'—'}</td><td>${os.length}</td><td><button class="btn sm" data-act="opPacOpen" data-id="${p.id}">Ver</button></td></tr>`;}).join('')}
 </tbody></table></div></div>`;});
A.opPacOpen=el=>{const p=opP(el.dataset.id);if(!p)return;opCloseTop();if(curScreen!=='optpac'){go('optpac');setTimeout(()=>A.opPacOpen(el),120);return;}const os=OPT().orders.filter(o=>o.patId===p.id);
 const venc=!p.rxs[0]||now()-p.rxs[0].ts>365*DAY;
 const body=`<p>📱 ${esc(p.phone||'—')} · DP ${p.dp||'—'} mm${p.notes?'<br><small class="mut">'+esc(p.notes)+'</small>':''}</p>${venc?'<p class="tag warn">Pasó más de un año del último control: recordale pedir turno.</p>':''}
 <h4>Recetas</h4>${p.rxs.map(r=>`<div class="op-rxh"><b>${new Date(r.ts).toLocaleDateString('es-AR')}</b> · ${esc(r.dr||'')}${opRxTable(r,!!(r.od&&r.od.add))}</div>`).join('')||'<p class="sm mut">Sin recetas.</p>'}
 <h4>Órdenes</h4>${os.map(o=>`<p><a href="#" data-act="opOpen" data-id="${o.id}">${esc(o.code)}</a> · ${fdt(o.ts)} · ${esc(o.frame.name||'')} · <span class="tag">${esc(opStLabel(o.st))}</span></p>`).join('')||'<p class="sm mut">Sin órdenes.</p>'}
 <div class="op-acts"><button class="btn ghost" data-act="opRemind" data-id="${p.id}">💬 Recordar control</button><button class="btn gold" data-act="opNew" data-pid="${p.id}">+ Orden con esta receta</button></div>`;
 modal(p.name,body,{wide:true,ok:false,cancelText:'Cerrar'});};
A.opRemind=el=>{const p=opP(el.dataset.id);if(!p)return;window.open(waLink(`Hola ${p.name.split(' ')[0]}! Te escribimos de ${S.tenant.name}: ya pasó un tiempo desde tu último control visual. ¿Querés que te reservemos un turno? 👓`,p.phone?'549'+String(p.phone).replace(/\D/g,''):''),'_blank','noopener');};
A.opPacNew=()=>{modal('Nuevo paciente',`<div class="grid g3"><label>Nombre y apellido<input id="pn-nm"></label><label>Celular<input id="pn-ph" inputmode="tel"></label><label>DP (mm)<input id="pn-dp" inputmode="decimal" placeholder="63"></label></div>`,
 {okText:'Guardar',onOk:w=>{const nm=$('#pn-nm',w).value.trim();if(!nm){$('.merr',w).textContent='Escribí el nombre.';return false;}OPT().patients.unshift({id:uid(),name:nm.slice(0,80),phone:$('#pn-ph',w).value.replace(/\D/g,''),dp:parseFloat(($('#pn-dp',w).value||'').replace(',','.'))||0,rxs:[],notes:''});save();opRe();return true;}});};
/* ---- probador virtual (para usar en el local con una tablet) ---- */
reg('optprob','Probador virtual','camera','lab',()=>{const W=OPT().orders.filter(o=>o.tryon).slice(0,8);
 return `<div class="row"><h1 class="sp">Probador virtual</h1><button class="btn gold" data-act="opTry">Abrir el probador</button></div>
 <div class="grid g3" style="align-items:start"><div class="card"><h3>Cómo funciona</h3><ol class="sm"><li>El paciente usa la cámara, sube una foto o prueba con un modelo.</li><li>Ubica sus pupilas y carga su <b>distancia pupilar</b> (o la mide con una tarjeta): el armazón se dibuja a <b>escala real</b>.</li><li>Elige armazón, color y <b>calibre</b> (ancho del cristal): ve en el momento si le queda grande o chico.</li><li>Suma cristales, tratamientos y receta, y paga online. La orden entra a <a href="#panel/optlab">Laboratorio y taller</a> con la foto.</li></ol></div>
 <div class="card"><h3>En el local</h3><p class="sm">Abrilo en una tablet o en la compu del mostrador para que el paciente compare armazones sin probarse todos. También queda en la tienda online: <a href="#menu">ver la tienda</a>.</p></div>
 <div class="card"><h3>Límites de la demo</h3><p class="sm">La medida con tarjeta es orientativa: el óptico confirma DP y altura con el paciente. El seguimiento automático de la cara funciona en los navegadores que lo permiten; si no, se ubican los ojos a mano.</p></div></div>
 <h3>Últimas pruebas que terminaron en pedido</h3><div class="op-gal">${W.map(o=>`<button data-act="opOpen" data-id="${o.id}"><img src="${o.tryon}" alt="${esc(o.frame.name||'')}"><small>${esc(o.code)} · ${esc(o.frame.style||'')}</small></button>`).join('')||'<p class="sm mut">Todavía no hay pedidos desde el probador. Probalo vos y finalizá una compra de ejemplo.</p>'}</div>`;});
A.opTry=()=>{try{sessionStorage.setItem('op.open','1');}catch(e){}location.hash='#menu';};
/* ---- pestañas propias si la barra del sistema no las muestra (p. ej. el rol Técnico de laboratorio) ---- */
function opTabs(id){const v=$('#view');if(!v||/Órdenes de taller/.test(v.textContent))return;const T=[['optlab','👓 Órdenes de taller'],['optpac','🩺 Pacientes y recetas'],['optprob','🪞 Probador virtual']];
 v.insertAdjacentHTML('afterbegin',`<div class="row op-tabs">${T.map(t=>`<a class="btn sm ${t[0]===id?'gold':'ghost'}" href="#panel/${t[0]}">${t[1]}</a>`).join('')}</div>`);}
['optlab','optpac','optprob'].forEach(k=>{if(SCREENS[k])SCREENS[k].after=()=>opTabs(k);});
/* ---- barra lateral, botones del Resumen y buscador ---- */
{const SO={optlab:'Pedidos y reparto',optpac:'Pedidos y reparto',optprob:'Pedidos y reparto'};if(typeof QS_OF==='object')Object.assign(QS_OF,SO);if(typeof UX_SEC_OF==='object')Object.assign(UX_SEC_OF,SO);}
if(typeof UX_GROUPS==='object')UX_GROUPS.optlab={t:()=>'Laboratorio y taller',icon:'factory',items:[['optlab','Órdenes de taller'],['optpac','Pacientes y recetas'],['optprob','Probador virtual']]};
if(typeof QS_EMO==='object')Object.assign(QS_EMO,{optlab:'👓',optpac:'🩺',optprob:'🪞'});
if(typeof UX_TITLE==='object')Object.assign(UX_TITLE,{optlab:'Laboratorio y taller',optpac:'Pacientes y recetas',optprob:'Probador virtual'});
if(typeof qaItems==='function'&&!window.__opQa){window.__opQa=1;const _q=qaItems;qaItems=function(){const L=_q();try{if(qaVis('optlab'))L.splice(0,0,['optlab','👓','Taller de lentes','Órdenes para el técnico']);if(qaVis('optprob'))L.splice(2,0,['optprob','🪞','Probador virtual','Usalo en el local']);}catch(e){}return L;};}
}catch(e){console.warn('óptica',e);}})();

