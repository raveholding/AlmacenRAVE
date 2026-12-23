/* =====================================================================
   V27.31 · Demo de turnos por rubro: spa y estética, barbería, peluquería, uñas y pestañas,
   tatuajes y piercing (la salud va en la demo VB-CentrodeSalud).
   ---------------------------------------------------------------------
   · El tipo de local se elige en «Hoy en el local» o en Configuración. Cambian el nombre del local, las palabras
     (barbero → estilista, esteticista, manicurista, tatuador, profesional; silla → camilla o mesa), los servicios
     con precio y duración, los productos y sus categorías, el equipo, los clientes de ejemplo, el premio del Club
     y el turnero web. Al volver a «Barbería» queda todo como estaba.
   · Lo propio de cada rubro, en «Fichas» (pantalla nueva): ficha técnica con los campos del rubro (fórmula de color,
     tipo de piel y fototipo, forma de uña, proyecto de tatuaje con tintas y lote, obra social), consentimiento
     informado, evolución por visita, paquetes de sesiones, señas para confirmar turnos largos y recordatorios de
     mantenimiento o cuidados posteriores por WhatsApp (los envía una persona con un toque).
   ===================================================================== */
(function(){if(typeof isBarberBuild!=='function'||!isBarberBuild())return;
const F=['Sofía','Valentina','Camila','Martina','Lucía','Florencia','Agustina','Micaela','Julieta','Carolina','Paula','Rocío','Antonella','Milagros','Daniela','Victoria','Belén','Natalia','Josefina','Abril','Lourdes','Candela','Mariana','Celeste'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* svc: [nombre, precio $, minutos, descripción] × 8 · cats: [servicios, cat1..cat4] · prod: 5+5+3+4 [nombre, descripción]
   staff: [nombre, apodo, especialidad] × 8 · fem: proporción de clientas · ciclo: días para el recordatorio */
const R={
 barberia:{t:'Barbería',ten:'Mi Barbería',pro:'barbero',pros:'barberos',loc:'barbería',pu:'silla',pus:'sillas',ico:'✂',fem:0,ciclo:30,sena:0,buf:5,
  fichaT:'Perfiles de corte',premio:'Un corte clásico gratis',pitch:'Tu corte, a tu hora. **Reservá online** en Centro o Norte.'},
 peluqueria:{t:'Peluquería y estilismo',ten:'Mi Peluquería',pro:'estilista',pros:'estilistas',loc:'peluquería',pu:'silla',pus:'sillas',ico:'✂',acc:'#c026d3',emo:'💇',fem:.7,ciclo:40,sena:20,senaMin:60,buf:10,
  fichaT:'Fichas colorimétricas',premio:'Un brushing gratis',pitch:'Corte, color y peinados. **Reservá online** en Centro o Norte.',
  svc:[['Corte dama',14000,45,'Lavado, corte y brushing.'],['Color raíz',22000,90,'Aplicación, exposición y lavado con secado.'],['Mechas / balayage',48000,150,'Aclarado, matiz y brushing.'],['Brushing',8000,30,'Lavado y brushing.'],['Corte caballero',9000,30,'Tijera y máquina.'],['Corte niño/a',7000,25,'Hasta 12 años.'],['Alisado con keratina',55000,150,'Consultá antes por WhatsApp.'],['Peinado de fiesta',18000,45,'Recogidos y ondas.']],
  cats:['Servicios de peluquería','Styling','Color y tratamiento','Cuidado diario','Accesorios'],
  prod:[['Spray de fijación fuerte','Sella el peinado sin endurecer.'],['Cera modeladora','Textura y definición.'],['Polvo de volumen','Volumen instantáneo.'],['Protector térmico','Cuida el cabello de la planchita.'],['Mousse para rulos','Define sin frizz.'],['Máscara matizadora','Neutraliza tonos amarillos.'],['Ampolla reparadora','Tratamiento intensivo.'],['Baño de crema nutritivo','Hidratación profunda.'],['Kit de retoque de raíz','Para usar entre visitas.'],['Shampoo para cabello teñido','Cuida el color.'],['Shampoo de uso diario','Limpieza suave.'],['Acondicionador','Desenreda y suaviza.'],['Aceite de argán','Brillo y puntas sanas.'],['Cepillo redondo térmico','Para brushing en casa.'],['Peine de carbono','Antiestático.'],['Broches y hebillas','Set surtido.'],['Toalla de microfibra','Seca sin frizz.']],
  staff:[['Carolina Benítez','Caro','Color y balayage'],['Julián Ferreyra','Juli','Cortes de autor'],['Daniela Ríos','Dani','Alisados'],['Brenda Sosa','Bren','Peinados de fiesta'],['Lucía Medina','Lu','Mechas'],['Facundo Ruiz','Facu','Cortes caballero'],['Milagros Ortiz','Mili','Color fantasía'],['Romina Vera','Romi','Cortes de niños']]},
 estetica:{t:'Spa y estética',ten:'Mi Spa',pro:'terapeuta',pros:'terapeutas',loc:'spa',pu:'cabina',pus:'cabinas',ico:'✿',acc:'#0d9488',emo:'🌸',fem:.82,ciclo:45,sena:20,senaMin:45,buf:15,
  fichaT:'Anamnesis y fichas',premio:'Una limpieza facial de regalo',pitch:'Tratamientos faciales, corporales y masajes. **Reservá online** en Centro o Norte.',
  svc:[['Limpieza facial profunda',25000,60,'Higiene, extracción y máscara según tu piel.'],['Masaje descontracturante',22000,50,'Espalda, cuello y hombros.'],['Depilación láser · zona chica',18000,20,'Axilas, bozo o cavado.'],['Depilación láser · piernas',42000,45,'Piernas completas.'],['Drenaje linfático',24000,50,'Manual, piernas y abdomen.'],['Peeling químico',30000,45,'Renovación de la piel.'],['Masaje con piedras calientes',30000,60,'Relajación profunda.'],['Dermaplaning',12000,20,'Exfoliación y luminosidad.']],
  cats:['Tratamientos y masajes','Facial','Corporal','Aromaterapia','Regalos'],
  prod:[['Sérum de vitamina C','Luminosidad y antioxidante.'],['Crema hidratante de día','Con ácido hialurónico.'],['Contorno de ojos','Bolsas y ojeras.'],['Protector solar FPS 50','Uso diario.'],['Agua micelar','Desmaquilla y limpia.'],['Crema reafirmante','Corporal.'],['Aceite de masajes','Almendras y lavanda.'],['Exfoliante corporal','Sales y aceites.'],['Gel reductor','Efecto frío.'],['Crema post depilación','Calma e hidrata.'],['Vela aromática','Lavanda y vainilla.'],['Aceite esencial de lavanda','Relajante.'],['Sales de baño','Minerales.'],['Bata de toalla','Talle único.'],['Vincha de spa','Algodón.'],['Gift card spa','Regalá un tratamiento.'],['Kit regalo facial','Sérum, crema y contorno.']],
  staff:[['Valeria Gómez','Vale','Faciales y peeling'],['Lorena Paz','Lore','Masajes'],['Agustina Cruz','Agus','Depilación láser'],['Brenda Sosa','Bren','Drenaje linfático'],['Lucía Medina','Lu','Faciales'],['Florencia Ruiz','Flor','Masajes con piedras'],['Camila Ortiz','Cami','Láser'],['Silvina Vera','Sil','Corporales']]},
 unas:{t:'Uñas y pestañas',ten:'Mi Estudio de Uñas',pro:'manicurista',pros:'manicuristas',loc:'manicuría',pu:'mesa',pus:'mesas',ico:'💅',acc:'#e11d48',emo:'💅',fem:.95,ciclo:21,sena:0,buf:10,
  fichaT:'Fichas de estructura',premio:'Un esmaltado semipermanente gratis',pitch:'Uñas, pies y pestañas. **Reservá online** en Centro o Norte.',
  svc:[['Esmaltado semipermanente',9000,45,'Manos, con limado y cutículas.'],['Kapping en gel',14000,75,'Refuerzo sobre la uña natural.'],['Uñas esculpidas',22000,120,'Acrílico o gel, forma a elección.'],['Service de mantenimiento',15000,90,'Relleno de esculpidas o kapping.'],['Pedicura spa',13000,60,'Exfoliación, hidratación y esmaltado.'],['Retiro de producto',5000,20,'Retiro cuidando la uña natural.'],['Lifting de pestañas',16000,60,'Con tinte incluido.'],['Nail art (por uña)',1200,10,'Diseños, piedras y foil.']],
  cats:['Uñas y pestañas','Esmaltes','Cuidado de manos y pies','Pestañas y cejas','Accesorios'],
  prod:[['Esmalte semipermanente','Más de 60 colores.'],['Top coat brillo','Larga duración.'],['Base niveladora','Para uñas finas.'],['Esmalte tradicional','Secado rápido.'],['Removedor sin acetona','Suave con la uña.'],['Aceite de cutículas','Con vitamina E.'],['Crema de manos','Hidratación diaria.'],['Fortalecedor de uñas','Para uñas débiles.'],['Exfoliante de manos','Azúcar y aceites.'],['Crema de pies','Talones suaves.'],['Sérum de pestañas','Crecimiento y fuerza.'],['Rímel','Volumen.'],['Sérum de cejas','Densidad.'],['Lima de vidrio','No daña la uña.'],['Kit de manicura','Estuche completo.'],['Stickers de nail art','Planchas surtidas.'],['Gift card de uñas','Regalá un servicio.']],
  staff:[['Micaela Arias','Mica','Esculpidas'],['Rocío Cruz','Ro','Nail art'],['Antonella Paz','Anto','Semipermanente'],['Brenda Sosa','Bren','Pedicura spa'],['Lucía Medina','Lu','Lifting de pestañas'],['Florencia Ruiz','Flor','Kapping'],['Julieta Ortiz','Juli','Diseños'],['Sabrina Vera','Sabri','Esculpidas']]},
 tatuajes:{t:'Tatuajes y piercing',ten:'Mi Estudio de Tatuajes',pro:'tatuador',pros:'tatuadores',loc:'estudio',pu:'camilla',pus:'camillas',ico:'✒',acc:'#7c3aed',emo:'🖋️',fem:.45,ciclo:30,sena:30,senaMin:0,buf:20,
  fichaT:'Consentimientos y diseños',premio:'Un piercing de lóbulo gratis',pitch:'Tatuajes, diseños propios y piercing. **Reservá tu consulta** en Centro o Norte.',
  svc:[['Tatuaje chico (hasta 5 cm)',25000,60,'Fine line o minimalista.'],['Tatuaje mediano (hasta 15 cm)',60000,150,'Diseño a medida.'],['Sesión de tatuaje (3 h)',90000,180,'Para proyectos grandes.'],['Retoque y control',8000,30,'A los 30 días, sin cargo el primero.'],['Piercing de lóbulo',12000,20,'Con joya de titanio.'],['Piercing de cartílago',16000,30,'Hélix, tragus o conch.'],['Diseño personalizado',15000,60,'Boceto a partir de tu idea.'],['Consulta para cover-up',10000,30,'Evaluamos cómo tapar un tatuaje.']],
  cats:['Tatuajes y piercing','Cuidado del tatuaje','Joyería de titanio','Higiene','Merch y regalos'],
  prod:[['Crema cicatrizante','Para las primeras semanas.'],['Film protector','Segunda piel transpirable.'],['Jabón neutro','Limpieza sin perfume.'],['Protector solar para tatuajes','Cuida el color.'],['Manteca hidratante','Mantenimiento diario.'],['Aro de titanio para lóbulo','Hipoalergénico.'],['Barbell de titanio','Para cartílago.'],['Argolla clicker','Varias medidas.'],['Septum','Titanio grado implante.'],['Labret','Rosca interna.'],['Solución salina','Limpieza del piercing.'],['Gasas estériles','Sobre individual.'],['Spray limpiador','Sin alcohol.'],['Remera del estudio','Algodón.'],['Gorra del estudio','Bordada.'],['Gift card de tatuaje','Regalá una sesión.'],['Stickers flash','Diseños del estudio.']],
  staff:[['Martín Ferreyra','Tincho','Realismo'],['Nicolás Paz','Nico','Old school'],['Tomás Gutiérrez','Tomi','Fine line'],['Brenda Sosa','Bren','Piercing'],['Lucas Medina','Luki','Black work'],['Florencia Ruiz','Flor','Acuarela'],['Kevin Ortiz','Kevo','Lettering'],['Sofía Vera','Sofi','Piercing y fine line']]}};
/* V27.85 · rubro elegido: por la URL (?rubro=barberia|peluqueria|spa|unas|tatuajes, así enlaza cada tarjeta de la web) o el que se eligió
   antes (se guarda); se usa desde el primer pintado (sin pantallazos de otro rubro). Sin elección: barbería (salud) o consultorio (medicina). */
const RUB_AL={spa:'estetica',estetica:'estetica',belleza:'estetica',barberia:'barberia',barber:'barberia',peluqueria:'peluqueria',unas:'unas',pestanas:'unas',nails:'unas',tatuajes:'tatuajes',tatuaje:'tatuajes',tattoo:'tatuajes',piercing:'tatuajes',odontologia:'odonto',kinesiologia:'kinesio',psicologia:'psico'};
const rubK=()=>{const B=window.RAVE_BUILD||{};return (B.db||location.pathname)+'|vb2.'+(window.VB_MED?'medv':'salv');};
/* V27.86 · demo de salud y estética: la elección dura la visita (sessionStorage). Antes quedaba guardada para siempre (y además en S.cfg.bcRub):
   quien probó Tatuajes una vez volvía a abrir la demo directo en Tatuajes, sin el «¿Qué tipo de local tenés?». Medicina sigue como estaba. */
const rubDemo=()=>{const B=window.RAVE_BUILD||{};return B.variant==='demo'&&!window.VB_MED;};
const rubSt=()=>{try{return rubDemo()?window.sessionStorage:window.localStorage;}catch(e){return window.localStorage;}};
let rubPre=null;
const rubElegido=()=>{if(rubPre===null){rubPre='';try{const m=/[?&]rubro=([a-z_-]+)/i.exec(location.search);let v=m?m[1].toLowerCase():'';v=RUB_AL[v]||v;
  if(v&&R[v]){rubPre=v;rubSt().setItem(rubK(),v);}else{const g=rubSt().getItem(rubK())||'';if(g&&R[g])rubPre=g;}}catch(e){}}return rubPre&&R[rubPre]?rubPre:'';};
window.bcRubElegir=v=>{if(!R[v])return;rubPre=v;try{rubSt().setItem(rubK(),v);}catch(e){}};
window.bcRubGuardado=()=>{try{const g=rubSt().getItem(rubK())||'';return R[g]?g:'';}catch(e){return '';}};
const RK=()=>{const d=window.VB_MED?'medico':'barberia';const k=rubElegido()||(rubDemo()?'':(S.cfg&&S.cfg.bcRub))||d;return R[k]?k:(R[d]?d:Object.keys(R)[0]);};
const RP=()=>R[RK()];
window.bcRub=RK;
/* ---------- palabras ---------- */
function pairs(){const P=RP();if(RK()==='barberia')return[];const t=P.ten;return[['Mi Barbería · Barbería y estética',t],['Mi Barbería',t],['MI BARBERÍA',t.toUpperCase()],['Barbería y estética',P.t],['BARBERÍA · ESTÉTICA',(P.sub||P.t).toUpperCase()],
 ['Barberos',cap(P.pros)],['barberos',P.pros],['Barbero',cap(P.pro)],['barbero',P.pro],...(P.pac?[['Clientes','Pacientes'],['clientes','pacientes'],['Cliente','Paciente'],['cliente','paciente']]:[]),['la barbería',(P.locArt||(P.loc==='spa'||P.loc==='estudio'?'el':'la'))+' '+P.loc],['La barbería',cap(P.locArt||(P.loc==='spa'||P.loc==='estudio'?'el':'la'))+' '+P.loc],['las sillas',(P.puArt==='el'?'los ':'las ')+P.pus],['la silla',(P.puArt||'la')+' '+P.pu],['Las sillas',(P.puArt==='el'?'Los ':'Las ')+P.pus],['La silla',cap(P.puArt||'la')+' '+P.pu],['Barbería',cap(P.loc)],['barbería',P.loc],['Sillas',cap(P.pus)],['sillas',P.pus],['Silla',cap(P.pu)],['silla',P.pu],['Tu corte,','Tu turno,'],['tu corte','tu servicio'],['💈',P.ico],['cortes',P===R.consultorio?'sesiones':'servicios'],['corte gratis',P.premio.toLowerCase()]];}
function rw(s){if(typeof s!=='string'||RK()==='barberia')return s;let o=s;pairs().forEach(([a,b])=>{o=o.split(a).join(b);});return o;}
window.bcRw=rw;
const wrapR=k=>{const sc=SCREENS[k];if(!sc||sc._rw)return;const r=sc.render;sc._rw=1;sc.render=function(){return rw(r.apply(this,arguments));};};
function wrapAll(){Object.keys(SCREENS).forEach(wrapR);}
setTimeout(wrapAll,0);
try{const _m=modal;modal=function(t,b,o){return _m.call(this,rw(t),rw(b),o);};}catch(e){}
try{const _t=toast;toast=function(m,e){return _t.call(this,rw(m),e);};}catch(e){}
/* textos que se dibujan fuera de las pantallas (grilla de Vender, avisos, ventanas): mismo cambio de palabras */
function rwTree(root){if(RK()==='barberia'||!root)return;const P0=pairs();const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const L=[];let n;while((n=w.nextNode()))L.push(n);
 L.forEach(t=>{const v=t.nodeValue;if(!/arber|illa|liente|corte/.test(v))return;let o=v;P0.forEach(([a,b])=>{if(o.indexOf(a)>=0)o=o.split(a).join(b);});if(o!==v)t.nodeValue=o;});}
try{let q=0;new MutationObserver(M=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;paintRub();if(RK()!=='barberia')rwTree(document.body);});}).observe(document.body,{childList:true,subtree:true});}catch(e){}
/* sin asistente de texto y voz en la demo de turnos */
const noAsis=()=>{if(typeof ASIS!=='undefined')return;/* V27.89: el asistente inteligente sí sirve en este rubro */try{S.cfg.assistant={on:false,voice:false,tts:false};}catch(e){}};
try{if(typeof ASIS==='undefined')assistCfgCard=function(){return '';};}catch(e){}try{if(typeof ASIS==='undefined')asBtn=function(){return '';};}catch(e){}
/* emblema, color y título del rubro (la barbería conserva su logo original) */
function logoURI(P){if(!P||!P.emo)return'';const W=String(P.ten).replace(/^Mi /,'').toUpperCase().split(' ');
 /* nombre en una o dos líneas, con el tamaño que entra en el emblema */
 let L=[W.join(' ')];if(L[0].length>11&&W.length>1){let best=null;for(let i=1;i<W.length;i++){const a=W.slice(0,i).join(' '),b=W.slice(i).join(' ');const m=Math.max(a.length,b.length);if(!best||m<best[2])best=[a,b,m];}L=[best[0],best[1]];}
 const mx=Math.max(...L.map(x=>x.length));const sz=Math.max(18,Math.min(40,Math.floor(270/(mx*0.68))));const y0=L.length>1?238:262;
 const tx=L.map((t,i)=>`<text x="160" y="${y0+(i+1)*(sz+4)}" font-family="Arial,Helvetica,sans-serif" font-size="${sz}" font-weight="700" fill="${i===L.length-1?P.acc:'#fff'}" text-anchor="middle">${t.replace(/&/g,'&amp;')}</text>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><rect width="320" height="320" rx="64" fill="#141414"/><circle cx="160" cy="${L.length>1?112:128}" r="${L.length>1?76:84}" fill="none" stroke="${P.acc}" stroke-width="12"/><text x="160" y="${L.length>1?142:160}" font-size="${L.length>1?82:92}" text-anchor="middle">${P.emo}</text><text x="160" y="${y0}" font-family="Arial,Helvetica,sans-serif" font-size="22" font-weight="700" fill="#cfcfcf" text-anchor="middle">MI</text>${tx}</svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
window.bcLogo=()=>logoURI(RP());
function paintRub(){try{const P=RP(),de=document.documentElement;if(P.acc){de.style.setProperty('--gold',P.acc);de.style.setProperty('--gold2',P.acc);}else{de.style.removeProperty('--gold');de.style.removeProperty('--gold2');}
 if(S.tenant&&S.tenant.name){const tn=(RK()!=='barberia'&&/barber/i.test(S.tenant.name))?P.ten:S.tenant.name;document.title=tn+' · '+P.t+' · Sistema VB (demo)';}
 const L=logoURI(P);if(L&&typeof LOGO_MENU!=='undefined')document.querySelectorAll('img').forEach(i=>{if(i.getAttribute('src')===LOGO_MENU||i.dataset.rubLogo){i.dataset.rubLogo=1;if(i.getAttribute('src')!==L)i.setAttribute('src',L);}});
 if(!L)document.querySelectorAll('img[data-rub-logo]').forEach(i=>{if(typeof LOGO_MENU!=='undefined')i.setAttribute('src',LOGO_MENU);delete i.dataset.rubLogo;});}catch(e){}}
window.uxSecHook=k=>k==='Barbería'&&RK()!=='barberia'?cap(RP().loc):'';

/* ---------- aplicar el rubro a los datos de ejemplo (y restaurar) ---------- */
const PERM0={};
function apply(){const k=RK(),P=R[k],D=G();
 /* servicios */
 BC_SVC.forEach((s,i)=>{const p=prod(s[0]);if(!p)return;if(!p.r0)p.r0={name:p.name,price:p.price,desc:p.desc,dur:p.svc.dur};const x=P.svc&&P.svc[i];
  p.name=x?x[0]:p.r0.name;p.price=x?x[1]*100:p.r0.price;p.desc=x?x[3]:p.r0.desc;p.svc.dur=x?x[2]:p.r0.dur;});
 const tip=prod(BC_TIP);if(tip){if(!tip.r0)tip.r0={name:tip.name,desc:tip.desc};tip.name=k==='barberia'?tip.r0.name:'Propina para '+(P.pro==='profesional'?'el profesional':'el '+P.pro);tip.desc=k==='barberia'?tip.r0.desc:'Va 100 % a quien atendió.';}
 /* ventas anteriores: los ítems de servicios muestran el nombre del rubro */
 (S.sales||[]).forEach(x=>(x.items||[]).forEach(i=>{const p=prod(i.pid);if(p&&p.svc){if(i.r0==null)i.r0=i.name;i.name=k==='barberia'?i.r0:p.name;}}));
 /* productos y categorías */
 BC_PROD.forEach((s,i)=>{const p=prod(s[0]);if(!p)return;if(!p.r0)p.r0={name:p.name,desc:p.desc};const x=P.prod&&P.prod[i];p.name=x?x[0]:p.r0.name;p.desc=x?x[1]:p.r0.desc;});
 BC_CATS.forEach((c,i)=>{const r=S.rubros.find(z=>z.id===c[0]);if(!r)return;if(!r.r0)r.r0={name:r.name,mNom:r.mNom,mTitle:r.mTitle};const n=P.cats?P.cats[i]:null;r.name=n||r.r0.name;r.mTitle=n||r.r0.mTitle;r.mNom=n?n.split(' ')[0]:r.r0.mNom;});
 /* equipo */
 BC_BARB.forEach((b,i)=>{const e=S.employees.find(z=>z.id===b[0]);if(!e||!e.bc)return;if(!e.r0)e.r0={name:e.name,apodo:e.bc.apodo,esp:e.bc.esp,cargo:e.cargo,dept:e.dept};const x=P.staff&&P.staff[i];
  e.name=x?x[0]+' (ejemplo)':e.r0.name;e.bc.apodo=x?x[1]:e.r0.apodo;e.bc.esp=x?x[2]:e.r0.esp;e.cargo=x?rw(e.r0.cargo):e.r0.cargo;e.dept=x?cap(P.loc):e.r0.dept;});
 (S.users||[]).forEach(u=>{if(!u.r0)u.r0=u.name;const e=u.empId&&S.employees.find(z=>z.id===u.empId);u.name=u.r0;if(k!=='barberia'&&e&&e.r0&&e.bc){u.name=rw(u.r0.replace(e.r0.name.replace(' (ejemplo)',''),e.name.replace(' (ejemplo)','')));}else if(k!=='barberia')u.name=rw(u.r0);});
 (S.puestos||[]).forEach(p=>{if(!p.r0)p.r0=p.name;p.name=rw(p.r0);});(S.tasks||[]).forEach(t=>{if(!t.r0)t.r0=t.title;t.title=rw(t.r0);});
 /* clientes: nombres femeninos según el rubro (mismo apellido e historial) */
 let j=0;(S.customers||[]).forEach((c,i)=>{if(!c.bc||c.bc.real)return;/* V27.82 · los pacientes/clientes reales no se renombran */if(c.r0==null)c.r0=c.name;const fem=((i*37)%100)/100<P.fem;c.name=fem?F[(i+j++)%F.length]:c.r0;});
 D.turnos.forEach(t=>{const c=t.cust&&S.customers.find(z=>z.id===t.cust);if(t.r0==null)t.r0=t.name;t.name=c?custFull(c).replace(' (ejemplo)',''):t.r0;});
 /* local, sucursales, Club y menú */
 if(S.tenant){if(!S.tenant.r0)S.tenant.r0={name:S.tenant.name,legal:S.tenant.legal,slogan:S.tenant.slogan};S.tenant.name=k==='barberia'?S.tenant.r0.name:P.ten;S.tenant.legal=rw(S.tenant.r0.legal||'');S.tenant.slogan=k==='barberia'?S.tenant.r0.slogan:P.t;}
 BC_BR.forEach(b=>{if(!b.r0)b.r0=b.name;b.name=rw(b.r0);});(S.branches||[]).forEach(b=>{if(!b.r0)b.r0=b.name;b.name=rw(b.r0);});(S.registers||[]).forEach(b=>{if(!b.r0)b.r0=b.name;b.name=rw(b.r0);});
 if(S.loyalty){if(!S.loyalty.r0)S.loyalty.r0=S.loyalty.reward;S.loyalty.reward=k==='barberia'?S.loyalty.r0:P.premio;}
 (S.plans||[]).forEach(p=>{if(!p.r0)p.r0={name:p.name,desc:p.desc};p.name=rw(p.r0.name);p.desc=rw(p.r0.desc).replace('prioridad en la cola de espera','prioridad en la agenda');});
 if(S.menu){const m=S.menu;if(!m.r0)m.r0={title:m.title,pitch:m.pitch&&m.pitch.es,promo:m.promo&&m.promo.es,sub:m.sub&&m.sub.es};m.title=k==='barberia'?m.r0.title:P.ten.toUpperCase();if(m.pitch)m.pitch.es=k==='barberia'?m.r0.pitch:P.pitch;if(m.promo)m.promo.es=k==='barberia'?m.r0.promo:'**10 visitas = '+P.premio.toLowerCase()+'** con el Club';if(m.sub)m.sub.es=k==='barberia'?m.r0.sub:P.t;}
 if(S.cfg&&S.cfg.ticket){const tk=S.cfg.ticket;if(tk.r0==null)tk.r0=tk.msg||'';tk.msg=rw(tk.r0);}
 /* títulos del menú */
 const T0={bchoy:'Hoy en el local',bcagenda:'Agenda de turnos',bcbarb:'Barberos y liquidación',bcrank:'Ranking y trazabilidad',bcmkt:'Campañas por WhatsApp'};Object.keys(T0).forEach(id=>{if(SCREENS[id])SCREENS[id].t=rw(T0[id]);});
 if(SCREENS.bcficha)SCREENS.bcficha.t=P.fichaT;
 try{(UX_GROUPS&&Object.values(UX_GROUPS)||[]).forEach(g=>(g.items||[]).forEach(it=>{if(it.r0==null)it.r0=it[1];it[1]=rw(it.r0);}));}catch(e){}
 Object.keys(PERMS).forEach(p=>{if(/^bc_/.test(p)){if(!PERM0[p])PERM0[p]=PERMS[p];PERMS[p]=rw(PERM0[p]);}});
 rubStore();D._rubV=k;save();}
window.bcRubApply=apply;
const ensure=()=>{try{noAsis();if(S.bc&&S.bc.turnos&&(G()._rubV||'barberia')!==RK())apply();}catch(e){console.warn(e);}};
/* cada pantalla se asegura de tener el rubro aplicado */
setTimeout(()=>{Object.keys(SCREENS).forEach(k=>{const sc=SCREENS[k];if(sc._ens)return;sc._ens=1;const r=sc.render;sc.render=function(){ensure();return r.apply(this,arguments);};});},0);
/* elegir el tipo de local */
const SEL=()=>`<label for="bcr-sel" class="sm" style="font-weight:600">Tipo de local</label> <select id="bcr-sel" class="bcr-sel" style="max-width:320px">${Object.keys(R).map(k=>`<option value="${k}"${RK()===k?' selected':''}>${esc(R[k].t)}</option>`).join('')}</select>`;
document.addEventListener('change',e=>{const x=e.target;if(!x||!x.classList||!x.classList.contains('bcr-sel'))return;if(R[x.value])window.bcRubElegir(x.value);S.cfg.bcRub=R[x.value]?x.value:RK();apply();audit('RUBRO_LOCAL',R[RK()].t);
 try{if(typeof pubRefresh==='function')pubRefresh();}catch(e){}if(typeof paintHead==='function')try{paintHead();}catch(e){}rerender();toast('Listo: el sistema quedó como '+R[RK()].t.toLowerCase()+'.');});
if(SCREENS.bchoy){const _h=SCREENS.bchoy.render;SCREENS.bchoy.render=function(){const h=_h.apply(this,arguments);if(!can('config'))return h;return `<div class="card row" style="flex-wrap:wrap;gap:.5rem;align-items:center;margin-bottom:.6rem">${SEL()}<span class="sm mut">Demo: cambiá el rubro y el sistema se adapta (servicios, equipo, fichas y turnero).</span></div>`+h;};}
if(SCREENS.config){const _c=SCREENS.config.render;SCREENS.config.render=function(){const h=_c.apply(this,arguments);const card=`<div class="card" style="margin:1rem 0"><h2>Rubro del local</h2><p class="sm mut">Elegí el tipo de local: cambian los servicios, las palabras del sistema, las fichas de clientes y el turnero web.</p>${SEL()}</div>`;const i=h.indexOf('</h1>');return i<0?card+h:h.slice(0,i+5)+card+h.slice(i+5);};}
/* turnero web: palabras del rubro */
if(window.BC_API&&BC_API.ctx){const _x=BC_API.ctx;BC_API.ctx=function(){try{ensure();}catch(e){}const c=_x.apply(this,arguments);try{c.rw=pairs();c.rub={k:RK(),t:RP().t,ten:RP().ten,ico:RP().ico,acc:RP().acc||'',logo:logoURI(RP())};if(Array.isArray(c.cats))c.cats=c.cats.map(x=>{const r=(S.rubros||[]).find(z=>z.id===x.id);return Object.assign({},x,{n:r&&RK()!=='barberia'?r.name:x.n});});}catch(e){}return c;};}

/* =====================================================================
   FICHAS: lo propio de cada rubro
   ===================================================================== */
const FIELDS={
 barberia:[['fade','Tipo de fade','sel',['Bajo','Medio','Alto','Taper','Sin fade']],['maq','Medidas de máquina','text','Ej.: 0,5 a los costados · 3 arriba'],['barba','Acabado de barba','sel',['Sin barba','Perfilada','Degradada','Completa','Candado']],['alc','Alergia a productos con alcohol','sel',['No','Sí']]],
 peluqueria:[['pelo','Diagnóstico capilar','sel',['Sano','Seco','Graso','Poroso','Dañado por químicos']],['marca','Marca de tintura','text','Ej.: Koleston'],['tonos','Tonos mezclados','text','Ej.: 7.1 + 8.0'],['gramos','Gramos','num'],['oxi','Oxidante (vol)','sel',['10','20','30','40']],['tiempo','Exposición (min)','num'],['prueba','Prueba de alergia al tinte','date']],
 estetica:[['emb','Embarazo','sel',['No','Sí']],['marca','Marcapasos o implantes metálicos','sel',['No','Sí']],['foto','Medicación fotosensible (isotretinoína, etc.)','sel',['No','Sí']],['cir','Cirugías recientes','text',''],['alerg','Alergias','text',''],['piel','Tipo de piel','sel',['Normal','Seca','Grasa','Mixta','Sensible']],['fototipo','Fototipo','sel',['I','II','III','IV','V','VI']],['pres','Presión preferida','sel',['Suave','Media','Firme']],['temp','Temperatura','sel',['Templada','Cálida']],['mus','Música','sel',['Relajante','Naturaleza','Silencio']]],
 unas:[['tec','Técnica aplicada','sel',['Semipermanente','Kapping','Soft gel','Esculpidas']],['forma','Forma','sel',['Almendra','Cuadrada','Coffin','Stiletto','Redonda']],['curva','Curvatura','sel',['Natural','C media','C pronunciada']],['largo','Largo','sel',['Corto','Medio','Largo']],['acril','Alergia a acrilatos','sel',['No','Sí']],['color','Color o diseño preferido','text','']],
 tatuajes:[['proy','Diseño aprobado','text','Ej.: rosa fine line'],['zona','Zona anatómica','text',''],['tam','Tamaño (cm)','text',''],['ses','Sesiones previstas','num'],['ref','Referencia o boceto (link)','text',''],['tinta','Tintas: marca y lote','text','Ej.: Eternal Ink · lote E2405'],['aguja','Agujas: marca y lote','text','Ej.: Cheyenne 3RL · lote C881']]};
const CONS={peluqueria:'Prueba de alergia al tinte y conformidad con el color',estetica:'Anamnesis firmada y consentimiento informado del tratamiento',tatuajes:'Consentimiento legal: mayor de 18, estado de salud, diseño aprobado y cuidados posteriores'};
const PACKS={barberia:[['Cortes · 4 por mes',4,32000]],peluqueria:[['Brushing · 4 sesiones',4,28000],['Tratamiento capilar · 3',3,45000]],estetica:[['Depilación láser piernas · 6 sesiones',6,220000],['Limpieza facial · 4 sesiones',4,90000],['Masajes · 5 sesiones',5,100000]],
 unas:[['Semipermanente · 4 servicios',4,32000],['Mantenimiento esculpidas · 3',3,40000]],tatuajes:[['Proyecto grande · 4 sesiones',4,320000]]};
const SEED={barberia:{fade:['Bajo','Medio','Alto','Taper'],maq:['0,5 costados · 3 arriba','1 costados · tijera arriba','0 nuca · 2 costados'],barba:['Sin barba','Perfilada','Degradada','Completa'],alc:['No','No','No','No','Sí']},
 peluqueria:{pelo:['Sano','Seco','Poroso','Dañado por químicos'],marca:['Koleston','Igora','Majirel'],tonos:['7.1 + 8.0','6.0 + 9.11','10.21 matiz','5.3 + 6.3'],gramos:[45,60,90],oxi:['20','20','30'],tiempo:[30,35,40]},
 estetica:{emb:['No','No','No','No','No','No','No','Sí'],marca:['No','No','No','No','No','No','No','No','No','Sí'],foto:['No','No','No','No','No','No','Sí'],alerg:['','','','','Ácido salicílico'],piel:['Normal','Seca','Grasa','Mixta','Sensible'],fototipo:['II','III','III','IV'],pres:['Suave','Media','Firme'],temp:['Templada','Cálida'],mus:['Relajante','Naturaleza','Silencio']},
 unas:{tec:['Semipermanente','Kapping','Soft gel','Esculpidas'],forma:['Almendra','Cuadrada','Coffin','Stiletto'],curva:['Natural','C media','C pronunciada'],largo:['Corto','Medio','Largo'],acril:['No','No','No','No','No','Sí'],color:['Nude','Rojo','French','Pastel','Glitter']},
 tatuajes:{proy:['Rosa fine line','Lettering en antebrazo','Brazo completo realismo','Golondrinas old school','Mandala en espalda','Retrato de mascota'],zona:['Antebrazo','Muñeca','Brazo','Pantorrilla','Espalda','Costillas'],tam:['5','10','15','30','40'],ses:[1,1,2,4],tinta:['Eternal Ink · lote E2405','Dynamic Black · lote DB118','World Famous · lote WF77'],aguja:['Cheyenne 3RL · lote C881','Kwadron 5RS · lote K204']}};
function ST(){const D=G();if(!D.rub)D.rub={};const k=RK();if(!D.rub[k])D.rub[k]={f:{},packs:[],sena:{},sent:[]};return D.rub[k];}
function rubStore(){const s=ST();if(!s.seeded)seedRub(s);}
let LVC=null,LVT=0;
function lvMap(){if(LVC&&now()-LVT<5000)return LVC;const M={};G().turnos.forEach(t=>{if(t.st!=='hecho'||!t.cust)return;const o=M[t.cust];if(!o||o.day<t.day)M[t.cust]={day:t.day,svcs:t.svcs,barb:t.barb};});
 (S.sales||[]).forEach(x=>{if(!x.cust||x.status&&x.status!=='ok')return;const d=dkey(x.ts);const sv=(x.items||[]).map(i=>i.pid).filter(id=>BC_SVC.some(z=>z[0]===id));if(!sv.length)return;const o=M[x.cust];if(!o||o.day<d)M[x.cust]={day:d,svcs:sv,barb:x.bcBarb||(o&&o.barb)||''};});
 LVC=M;LVT=now();return M;}
const lastVisit=cid=>lvMap()[cid]||null;
function seedRub(s){const k=RK(),td=dkey(now());let n=11;const Rn=()=>{n=(n*9301+49297)%233280;return n/233280;};const pick=L=>L[Math.floor(Rn()*L.length)];
 const C=(S.customers||[]).filter(c=>c.bc);const SD=SEED[k]||{};
 C.forEach((c,i)=>{const f={};(FIELDS[k]||[]).forEach(([id,,ty])=>{if(SD[id])f[id]=pick(SD[id]);else if(ty==='date')f[id]=Rn()<.6?addDays(td,-Math.floor(Rn()*120)):'';});
  if(CONS[k])f.cons=Rn()<.78?{ok:true,f:addDays(td,-Math.floor(Rn()*200))}:{ok:false,f:''};
  f.hist=[];const lv=lastVisit(c.id);if(lv&&Rn()<.6)f.hist.push({d:lv.day,txt:k==='consultorio'?pick(['Mejora del dolor 7 → 4. Seguimos con ejercicios.','Bajó 1,2 kg. Ajustamos colaciones.','Trabajamos técnicas de respiración.','Movilidad completa, alta en 2 sesiones.']):k==='tatuajes'?pick(['Sesión 1: contorno completo.','Sombras al 50 %.','Control: cicatrizó bien.']):k==='estetica'?pick(['Buena tolerancia, sin enrojecimiento.','Piel deshidratada: sumar sérum.','Sesión 3 de 6.']):pick(['Conforme con el resultado.','Pidió más corto la próxima.','Quiere probar otro color.']),by:bcBN(lv.barb)});
  s.f[c.id]=f;});
 (PACKS[k]||[]).forEach((p,i)=>{for(let q=0;q<3;q++){const c=C[(i*7+q*11+3)%C.length];if(!c)continue;const used=Math.floor(Rn()*p[1]);s.packs.push({id:uid(),cust:c.id,name:p[0],tot:p[1],used,price:p[2]*100,desde:addDays(td,-Math.floor(Rn()*60)),vence:addDays(td,q===0?8+Math.floor(Rn()*10):60+Math.floor(Rn()*60)),usos:[]});}});
 if(RP().sena)G().turnos.filter(t=>t.day>=td&&t.day<=addDays(td,7)&&BC_LIVE.includes(t.st)).forEach(t=>{const a=senaAmt(t);if(a)s.sena[t.id]={amt:a,st:Rn()<.55?'pagada':'pend',f:Rn()<.55?td:''};});
 s.seeded=true;}
function senaAmt(t){const P=RP();if(!P.sena)return 0;const dur=t.dur||0;if(P.senaMin&&dur<P.senaMin)return 0;return Math.round(bcSvcTot(t.svcs)*P.sena/100/10000)*10000;}
const waTo=(tel,msg)=>{let d=String(tel||'').replace(/\D/g,'');if(!d)return'';if(d.length===10)d='549'+d;return 'https://wa.me/'+d+'?text='+encodeURIComponent(msg);};
const cN=c=>c?String(c.name||'').split(' ')[0]:'';
function waB(c,key,msg,label){if(!c||!c.wa)return '<span class="sm mut">Sin WhatsApp</span>';const sent=ST().sent.some(x=>x.k===key&&x.c===c.id&&x.d===dkey(now()));const u=waTo(c.wa,msg);
 return `<button class="btn sm ${sent?'':'gold'}" data-act="bfWa" data-c="${c.id}" data-k="${esc(key)}" data-u="${esc(u)}">💬 ${esc(label||'WhatsApp')}${sent?' ✓':''}</button>`;}
A.bfWa=el=>{const s=ST();s.sent.push({k:el.dataset.k,c:el.dataset.c,d:dkey(now())});s.sent=s.sent.filter(x=>x.d>=addDays(dkey(now()),-30));audit('RUBRO_WHATSAPP',el.dataset.k);save();openExternal(el.dataset.u);rerender();};
/* seguimientos: mantenimiento, cuidados y control */
window.bcSegs=()=>segs();
function segs(){const k=RK(),P=RP(),td=dkey(now()),L=[],s=ST(),ten=P.ten;
 (S.customers||[]).filter(c=>c.bc).forEach(c=>{const lv=lastVisit(c.id);if(!lv)return;const d=gDiffD(lv.day,td);const sv=bcSvcName(lv.svcs);
  if(k==='tatuajes'){const tat=(lv.svcs||[]).some(id=>BC_SVC.slice(0,3).some(x=>x[0]===id));if(tat&&d>=1&&d<=3)L.push({c,k:'cuid',why:'Se tatuó hace '+d+' día(s): '+sv,msg:`Hola ${cN(c)}! ¿Cómo va tu tatuaje? Recordá: lavar con jabón neutro 2 veces por día, crema cicatrizante fina, nada de sol ni pileta por 15 días y no rascar. Cualquier duda escribinos. ${ten}`});
   else if(d>=28&&d<=40&&!G().turnos.some(t=>t.cust===c.id&&t.day>lv.day))L.push({c,k:'ctrl',why:'Control de los 30 días · '+sv,msg:`Hola ${cN(c)}! Ya pasaron 30 días de tu tatuaje. Te esperamos para el control y el retoque sin cargo. ¿Te reservamos un turno? ${ten}`});return;}
  if(d>=Math.round(P.ciclo*.7)&&d<=P.ciclo+90&&!G().turnos.some(t=>t.cust===c.id&&t.day>lv.day))L.push({c,k:'mant',why:'Última visita hace '+d+' días · '+sv,msg:k==='unas'?`Hola ${cN(c)}! Ya pasaron ${d} días desde tu ${sv.toLowerCase()}. Es momento del service para que no se levanten. ¿Te reservamos un turno? ${ten}`:k==='peluqueria'?`Hola ${cN(c)}! Ya pasaron ${d} días desde tu ${sv.toLowerCase()}: si querés retocar la raíz o el color, te reservamos un turno. ${ten}`:k==='consultorio'?`Hola ${cN(c)}! Te escribimos de ${ten} para coordinar tu control. ¿Qué día te queda cómodo?`:k==='estetica'?`Hola ${cN(c)}! Para que el tratamiento rinda, te recomendamos la próxima sesión. ¿Te reservamos un turno? ${ten}`:`Hola ${cN(c)}! Ya pasaron ${d} días desde tu último corte. ¿Te reservamos un turno? ${ten}`});});
 s.packs.filter(p=>p.used<p.tot).forEach(p=>{const c=S.customers.find(z=>z.id===p.cust);if(!c)return;const dv=gDiffD(td,p.vence);if(dv<=20)L.push({c,k:'pack',why:p.name+': le quedan '+(p.tot-p.used)+' sesión(es) y vence en '+dv+' días',msg:`Hola ${cN(c)}! Te quedan ${p.tot-p.used} sesiones de tu paquete «${p.name}» y vence el ${dmyX(p.vence)}. ¿Las agendamos? ${ten}`});});
 return L;}
const gDiffD=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
const dmyX=d=>d?d.split('-').reverse().join('/'):'—';
let BT='fichas',BQ='';
reg('bcficha','Fichas de clientes','agenda','bc_agenda',()=>{rubStore();const k=RK(),P=RP();const T=[['fichas',k==='consultorio'?'Historias':k==='tatuajes'?'Proyectos':'Fichas'],['seg','Seguimientos'],['packs','Paquetes de sesiones']].concat(P.sena?[['sena','Señas']]:[]);if(!T.some(x=>x[0]===BT))BT='fichas';
 const bar=`<div class="row" style="flex-wrap:wrap;gap:.4rem"><h1 class="sp">${esc(P.fichaT)}</h1>${T.map(([x,l])=>`<button class="btn sm ${BT===x?'gold':''}" data-act="bfTab" data-t="${x}">${l}</button>`).join('')}</div>`;
 let b='';try{b=({fichas:vFichas,seg:vSeg,packs:vPacks,sena:vSena}[BT])();}catch(e){console.error(e);b='<p class="mut">No se pudo mostrar.</p>';}return bar+b;},null,'Barbería');
A.bfTab=el=>{BT=el.dataset.t;rerender();};
function vFichas(){const k=RK(),P=RP(),s=ST(),FL=FIELDS[k]||[];const q=bcNorm(BQ);
 const C=(S.customers||[]).filter(c=>c.bc&&(!q||bcNorm(custFull(c)).includes(q))).map(c=>({c,lv:lastVisit(c.id)})).sort((a,b)=>((b.lv?b.lv.day:'')).localeCompare(a.lv?a.lv.day:'')).slice(0,60);
 const cons=CONS[k];const sinC=cons?(S.customers||[]).filter(c=>c.bc&&s.f[c.id]&&!(s.f[c.id].cons||{}).ok).length:0;
 return `<p class="sm mut" style="margin:.5rem 0">${k==='consultorio'?'Historia breve de cada paciente: obra social, motivo, indicación médica y evolución de cada sesión.':k==='tatuajes'?'Cada cliente con su proyecto: zona, tamaño, sesiones, referencia del diseño y trazabilidad de tintas y lote.':'Ficha técnica de cada cliente con los datos que tu equipo necesita en la '+esc(P.pu)+'.'}${cons?' Consentimiento: «'+esc(cons)+'».':''}</p>
 <div class="row" style="gap:.5rem;flex-wrap:wrap;margin-bottom:.5rem"><input id="bf-q" placeholder="Buscar cliente" value="${esc(BQ)}" style="max-width:260px" aria-label="Buscar cliente">${cons?`<span class="tag ${sinC?'warn':'ok'}">${sinC} sin consentimiento firmado</span>`:''}</div>
 <div class="tw"><table><thead><tr><th>Cliente</th><th>Última visita</th>${FL.slice(0,3).map(f=>`<th>${esc(f[1])}</th>`).join('')}${cons?'<th>Consentimiento</th>':''}<th></th></tr></thead><tbody>${C.map(({c,lv})=>{const f=s.f[c.id]||{};
  return`<tr><td><b>${esc(custFull(c).replace(' (ejemplo)',''))}</b></td><td class="sm">${lv?dmyX(lv.day)+'<div class="mut">'+esc(bcSvcName(lv.svcs))+'</div>':'—'}</td>${FL.slice(0,3).map(([id,,ty])=>`<td class="sm">${esc(ty==='date'?dmyX(f[id]):f[id]==null||f[id]===''?'—':String(f[id]))}</td>`).join('')}${cons?`<td>${(f.cons||{}).ok?'<span class="tag ok">Firmado '+dmyX(f.cons.f)+'</span>':'<span class="tag bad">Falta</span>'}</td>`:''}<td class="r"><button class="btn sm gold" data-act="bfFicha" data-id="${c.id}">${k==='consultorio'?'Historia':'Ficha'}</button></td></tr>`;}).join('')}</tbody></table></div>`;}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='bf-q'){BQ=e.target.value;clearTimeout(window._bfq);window._bfq=setTimeout(()=>{rerender();setTimeout(()=>{const x=$('#bf-q');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length);}},30);},350);}});
A.bfFicha=el=>{const k=RK(),s=ST(),c=S.customers.find(z=>z.id===el.dataset.id);if(!c)return;const f=s.f[c.id]||(s.f[c.id]={hist:[]});if(!f.hist)f.hist=[];const FL=FIELDS[k]||[],cons=CONS[k];
 const inp=([id,l,ty,o])=>`<div><label for="bf-${id}">${esc(l)}</label>${ty==='sel'?`<select id="bf-${id}"><option value="">—</option>${o.map(x=>`<option${f[id]===x?' selected':''}>${esc(x)}</option>`).join('')}</select>`:`<input id="bf-${id}" ${ty==='date'?'type="date"':ty==='num'?'type="number" min="0" max="50"':''} value="${esc(f[id]==null?'':String(f[id]))}" placeholder="${esc(typeof o==='string'?o:'')}">`}</div>`;
 const P0=s.packs.filter(p=>p.cust===c.id);
 modal((k==='consultorio'?'Historia · ':'Ficha · ')+custFull(c).replace(' (ejemplo)',''),`<div class="grid g2">${FL.map(inp).join('')}</div>
 ${cons?`<h4 style="margin:.8rem 0 .3rem">Consentimiento</h4><label class="chk"><input type="checkbox" id="bf-cons" ${(f.cons||{}).ok?'checked':''}> ${esc(cons)}${(f.cons||{}).ok?' · firmado el '+dmyX(f.cons.f):''}</label> ${c.wa?`<button class="btn sm" data-act="bfConsWa" data-id="${c.id}">💬 Enviar el texto para firmar</button>`:''}`:''}
 ${P0.length?`<h4 style="margin:.8rem 0 .3rem">Paquetes</h4>${P0.map(p=>`<p class="sm"><b>${esc(p.name)}</b> · ${p.used}/${p.tot} usadas · vence ${dmyX(p.vence)}</p>`).join('')}`:''}
 <h4 style="margin:.8rem 0 .3rem">${k==='consultorio'?'Evolución':'Notas por visita'}</h4>${f.hist.length?`<div class="tw"><table><tbody>${f.hist.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(h=>`<tr><td>${dmyX(h.d)}</td><td>${esc(h.txt)}</td><td class="sm mut">${esc(h.by||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sm mut">Sin notas todavía.</p>'}
 <label for="bf-nota">Nueva nota de hoy</label><input id="bf-nota" placeholder="${k==='consultorio'?'Ej.: dolor 6/10, sumamos ejercicios de core':'Ej.: conforme, repetir la próxima'}">`,{wide:true,okText:'Guardar',onOk:w=>{
  FL.forEach(([id,,ty])=>{const v=val('bf-'+id);f[id]=ty==='num'?(v===''?'':Math.max(0,parseInt(v,10)||0)):v.trim();});
  if(cons){const ok=$('#bf-cons').checked;if(ok&&!(f.cons||{}).ok)f.cons={ok:true,f:dkey(now())};else if(!ok)f.cons={ok:false,f:''};}
  const nt=val('bf-nota').trim();if(nt)f.hist.push({d:dkey(now()),txt:nt,by:user?user.name:''});audit('FICHA_CLIENTE',custFull(c));save();rerender();toast('Ficha guardada');}});};
A.bfConsWa=el=>{const k=RK(),c=S.customers.find(z=>z.id===el.dataset.id);if(!c)return;const txt={peluqueria:'Declaro que se realizó la prueba de alergia al tinte 48 h antes y estoy conforme con el color elegido.',estetica:'Declaro que informé mis antecedentes de salud, embarazo y medicación, que me explicaron el tratamiento, sus riesgos y los cuidados posteriores, y doy mi consentimiento.',tatuajes:'Declaro ser mayor de 18 años, no estar bajo efectos de alcohol o drogas, haber informado mis condiciones de salud y alergias, y conocer los cuidados posteriores. Doy mi consentimiento para el tatuaje o piercing.',consultorio:'Doy mi consentimiento para la atención y autorizo el tratamiento de mis datos de salud con fines asistenciales, según la Ley 25.326.'}[k]||'';
 openExternal(waTo(c.wa,`Hola ${cN(c)}! Para tu turno en ${RP().ten} necesitamos tu conformidad. Respondé «ACEPTO» a este mensaje:\n\n${txt}`));audit('CONSENTIMIENTO_ENVIADO',custFull(c));};
function vSeg(){const L=segs();const K={mant:'Mantenimiento',cuid:'Cuidados posteriores',ctrl:'Control y retoque',pack:'Paquete por vencer'};
 return `<p class="sm mut" style="margin:.5rem 0">${RK()==='tatuajes'?'Cuidados del tatuaje los primeros días y el control de los 30 días.':'Clientes a quienes conviene escribirles hoy: los que ya cumplieron '+RP().ciclo+' días desde su última visita y los paquetes por vencer.'} Cada botón abre WhatsApp con el texto listo.</p>
 <div class="tw"><table><tbody>${L.slice(0,80).map(x=>`<tr><td><b>${esc(custFull(x.c).replace(' (ejemplo)',''))}</b><div class="sm mut">${esc(x.why)}</div></td><td><span class="tag">${K[x.k]}</span></td><td class="r">${waB(x.c,x.k,x.msg)} <button class="btn sm" data-act="bfFicha" data-id="${x.c.id}">Ficha</button></td></tr>`).join('')||'<tr><td class="mut">Nada para enviar hoy.</td></tr>'}</tbody></table></div>`;}
function vPacks(){const s=ST(),k=RK();return `<div class="row" style="margin:.5rem 0;gap:.5rem;flex-wrap:wrap"><span class="sp sm mut">Paquetes de sesiones prepagas: se cobran en Vender y cada visita descuenta una sesión.</span><button class="btn gold" data-act="bfPackNew">+ Vender paquete</button></div>
 <div class="tw"><table data-bulk="bfpack"><thead><tr><th>Cliente</th><th>Paquete</th><th class="r">Usadas</th><th>Vence</th><th></th></tr></thead><tbody>${s.packs.slice().sort((a,b)=>(a.used>=a.tot)-(b.used>=b.tot)||a.vence.localeCompare(b.vence)).map(p=>{const c=S.customers.find(z=>z.id===p.cust);const fin=p.used>=p.tot;
  return`<tr data-id="${p.id}"><td><b>${esc(c?custFull(c).replace(' (ejemplo)',''):'—')}</b></td><td>${esc(p.name)}<div class="sm mut">${money(p.price)}</div></td><td class="r"><span class="tag ${fin?'':p.tot-p.used<=1?'warn':'ok'}">${p.used}/${p.tot}</span></td><td>${dmyX(p.vence)}</td><td class="r">${fin?'<span class="sm mut">Terminado</span>':`<button class="btn sm gold" data-act="bfPackUse" data-id="${p.id}">Usar una sesión</button>`} <button class="btn sm vb-ib vb-del" data-act="bfPackDel" data-id="${p.id}" title="Borrar" aria-label="Borrar paquete">🗑</button></td></tr>`;}).join('')||'<tr><td class="mut">Todavía no hay paquetes.</td></tr>'}</tbody></table></div>`;}
A.bfPackNew=()=>{const k=RK(),C=(S.customers||[]).filter(c=>c.bc).slice().sort((a,b)=>custFull(a).localeCompare(custFull(b),'es'));const PK=PACKS[k]||[];
 modal('Vender paquete',`<div class="grid g2"><div><label for="bp-c">Cliente</label><select id="bp-c">${C.map(c=>`<option value="${c.id}">${esc(custFull(c).replace(' (ejemplo)',''))}</option>`).join('')}</select></div><div><label for="bp-p">Paquete</label><select id="bp-p">${PK.map((p,i)=>`<option value="${i}">${esc(p[0])} · ${money(p[2]*100)}</option>`).join('')}</select></div></div><p class="sm mut">Se carga en Vender para cobrarlo con cualquier medio de pago. Vence a los 90 días.</p>`,{okText:'Cargar en Vender',onOk:()=>{const p=PK[+val('bp-p')],cid=val('bp-c');if(!p)return false;if(pos.lines.length){toast('Terminá o borrá la operación que está en Vender antes de cobrar.',1);return false;}
  let pr=prod('p-pack');if(!pr){const base=prod('sv-corte')||S.products[0];pr=Object.assign({},base,{id:'p-pack',name:'Paquete de sesiones',svc:{dur:0,pop:0},menu:false,featured:false,demo:true});S.products.push(pr);}
  const s=ST();const pk={id:uid(),cust:cid,name:p[0],tot:p[1],used:0,price:p[2]*100,desde:dkey(now()),vence:addDays(dkey(now()),90),usos:[]};s.packs.push(pk);
  pos.lines=[{pid:pr.id,name:p[0],rubro:pr.rubro,qty:1,price:p[2]*100,cost:0,unit:'u',list:p[2]*100}];pos.sel=0;pos.cust=cid;audit('PAQUETE_VENDIDO',p[0]);save();toast('Paquete cargado en Vender: elegí el medio de pago y cobrá.');go('vender');}});};
A.bfPackUse=el=>{const s=ST(),p=s.packs.find(x=>x.id===el.dataset.id);if(!p||p.used>=p.tot)return;p.used++;p.usos=(p.usos||[]).concat([dkey(now())]);audit('PAQUETE_SESION',p.name+' · '+p.used+'/'+p.tot);save();rerender();
 if(typeof vbUndoPush==='function')vbUndoPush({label:'Sesión descontada ('+p.used+'/'+p.tot+')',undo:()=>{p.used--;p.usos.pop();save();rerender();}});else toast('Sesión descontada');};
A.bfPackDel=el=>{const s=ST();if(typeof vbRemove==='function')vbRemove({get:()=>s.packs,ids:[el.dataset.id],label:'Paquete borrado',audit:'PAQUETE_BORRADO'});};
try{if(window.VB_BULK)VB_BULK.bfpack={can:()=>can('config'),del:ids=>vbRemove({get:()=>ST().packs,ids,label:ids.length+' paquete(s) borrado(s)',audit:'PAQUETE_BORRADO'})};}catch(e){}
function vSena(){const s=ST(),P=RP(),td=dkey(now());const lim=addDays(td,7);const L=G().turnos.filter(t=>t.day>=td&&t.day<=lim&&BC_LIVE.includes(t.st)).map(t=>{if(!s.sena[t.id]){const a=senaAmt(t);if(a)s.sena[t.id]={amt:a,st:'pend',f:''};}return{t,x:s.sena[t.id]};}).filter(o=>o.x).sort((a,b)=>(a.x.st==='pagada')-(b.x.st==='pagada')||(a.t.day+bcHM(a.t.t)).localeCompare(b.t.day+bcHM(b.t.t)));
 const pend=L.filter(o=>o.x.st==='pend');
 return `<div class="grid g3" style="margin:.5rem 0"><div class="card kpi"><span>Señas pendientes</span><b>${pend.length}</b><span>${money(pend.reduce((a,o)=>a+o.x.amt,0))}</span></div><div class="card kpi"><span>Señas cobradas</span><b>${L.length-pend.length}</b><span>turnos asegurados</span></div><div class="card kpi"><span>Regla</span><b>${P.sena} %</b><span>${P.senaMin?'turnos de '+P.senaMin+' min o más':'todos los turnos'}</span></div></div>
 <p class="sm mut">Turnos de los próximos 7 días. La seña confirma el turno y se descuenta al cobrar. Si a las 48 h no llegó, conviene liberar el horario.</p>
 <div class="tw"><table><thead><tr><th>Turno</th><th>Cliente</th><th>Servicio</th><th class="r">Seña</th><th>Estado</th><th></th></tr></thead><tbody>${L.slice(0,40).map(({t,x})=>{const c=t.cust&&S.customers.find(z=>z.id===t.cust);const tel=c?c.wa:t.tel;const msg=`Hola ${String(t.name).split(' ')[0]}! Para confirmar tu turno del ${dmyX(t.day)} a las ${bcHM(t.t)} (${bcSvcName(t.svcs)}) te pedimos una seña de ${money(x.amt)}. Podés transferir y mandarnos el comprobante por acá. ¡Gracias! ${P.ten}`;
  return`<tr><td>${dmyX(t.day)} · ${bcHM(t.t)}<div class="sm mut">${esc(bcBN(t.barb))}</div></td><td><b>${esc(t.name)}</b></td><td class="sm">${esc(bcSvcName(t.svcs))}</td><td class="r">${money(x.amt)}</td><td>${x.st==='pagada'?'<span class="tag ok">Cobrada'+(x.m==='mp'?' · Mercado Pago':x.m==='transf'?' · transferencia':'')+'</span>':(x.m==='transf'?'<span class="tag warn">Transferencia informada</span>':'<span class="tag warn">Pendiente</span>')}${x.web?'<div class="sm mut">Reservó en la web'+(x.ref?' · '+esc(x.ref):'')+'</div>':''}</td>
  <td class="r">${x.st==='pagada'?`<button class="btn sm" data-act="bfSena" data-id="${t.id}" data-v="pend">Deshacer</button>`:`${tel?`<button class="btn sm" data-act="bfWa" data-c="${esc(c?c.id:t.id)}" data-k="sena" data-u="${esc(waTo(tel,msg))}">💬 Pedir seña</button>`:''} <button class="btn sm gold" data-act="bfSena" data-id="${t.id}" data-v="pagada">Marcar cobrada</button>`}</td></tr>`;}).join('')||'<tr><td class="mut">No hay turnos que requieran seña.</td></tr>'}</tbody></table></div>`;}
A.bfSena=el=>{const x=ST().sena[el.dataset.id];if(!x)return;x.st=el.dataset.v;if(x.st==='pagada'&&!x.m)x.m=x.inf?'transf':'';x.f=x.st==='pagada'?dkey(now()):'';audit('SENA_'+(x.st==='pagada'?'COBRADA':'PENDIENTE'),'turno '+el.dataset.id+' · '+money(x.amt));save();rerender();};
window.BCR={R,RK,RP,ST,FIELDS,CONS,lastVisit,waTo,cN,dmyX,gDiffD,waB,rw,rubStore};
/* en el menú, después de la agenda */
try{if(UX_SEC_OF){UX_SEC_OF.bcficha='Barbería';const i=NAV.findIndex(x=>x[0]==='bcagenda');NAV.splice(i+1,0,['bcficha','Barbería']);UX_DESC.bcficha='Fichas técnicas, consentimientos, paquetes de sesiones, señas y recordatorios según el tipo de local.';}}catch(e){}
})();
