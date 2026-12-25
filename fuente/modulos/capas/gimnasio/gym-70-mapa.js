/* ===== Capa GIMNASIO · Mapa del local (2D/3D + QR/NFC) =====
   Una sola fuente de verdad: S.gym.mapa.plano (JSON versionado; se guarda y sincroniza como el resto del estado).
   · Editor 2D (PC): grilla con imán de 0,5 o 1 m, arrastrar, girar 45°/90°, tamaño, deshacer/rehacer y aviso de superposición.
   · Visor 3D isométrico propio (gym-69-mapa-visor.js, Canvas sin librerías) con el MISMO JSON; botón 2D | 3D.
   · Se adapta al rubro (Configuración › Rubro y módulos): gimnasio/box/contacto (máquinas, Sector Kettlebells, funcional, lockers,
     portero), club (canchas unidas a sus reservas), estudio y academia (salones unidos a sus clases o grupos).
   · El estado de cada máquina se lee de «Máquinas y mantenimiento» (no se duplica).
   · Editan Dueño, Administración y Supervisor (permiso gym_admin o gym_mapa); quien tiene rutinas y máquinas (gym_train,
     p. ej. Entrenador) ve el plano y marca mantenimiento; el resto sólo mira. Todo queda en la auditoría.
   · App del socio: el enlace firmado lleva el plano compacto (mp); socio.html lee ?estacion=CÓDIGO, QR con la cámara,
     Web NFC donde exista y selector manual.
   · Conexión a base de datos: si existe window.VB_MAPA_DB={guardar(plano)}, se llama al guardar (además del sincronizado normal). */
(function(){
if(typeof isGymBuild!=='function'||!isGymBuild()||isNC()||typeof VBMapaVisor==='undefined')return;
const TIPOS={maquina:['Máquina','🏋️'],sector:['Sector','🟩'],cancha:['Cancha','🎾'],salon:['Salón','🪞'],locker:['Lockers','🔐'],acceso:['Acceso','🚪'],otro:['Otro','▫️']};
const RUB={todo:'gimnasio',gym:'gimnasio',pt:'entrenamiento personal',box:'box',club:'club',danza:'estudio',academia:'academia',contacto:'academia de combate'};
const VG=()=>{try{return(G().pro&&G().pro.vert)||'todo';}catch(e){return'todo';}};
const KIND=v=>({club:'club',danza:'estudio',academia:'academia'}[v]||'gym');
const clone=o=>JSON.parse(JSON.stringify(o));
const canEd=()=>can('gym_admin')||can('gym_mapa');
const canMt=()=>canEd()||can('gym_train');
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
try{PERMS.gym_mapa='Gimnasio: editar y guardar el mapa del local';}catch(e){}

/* ---------- datos de ejemplo por rubro ---------- */
function sig(){const g=G(),p=g.pro||{};return VG()+'|'+(p.courts||[]).length+'|'+(g.mq||[]).length+'|'+(g.classes||[]).length;}
function seed(){const v=VG(),k=KIND(v),g=G(),p=g.pro||{};
 const L={layout_id:'plano-'+v,version:1,rubro:v,ejemplo:true,propio:false,sig:sig(),actualizado:Date.now(),por:'ejemplo',grid:{cell_meters:.5,width_cells:48,height_cells:32},zonas:[],elementos:[]};
 const Z=(id,n,c)=>{L.zonas.push({id,nombre:n,color:c});return id;};
 const E=o=>{const e=Object.assign({id:'el'+(L.elementos.length+1),maquina_id:'',vinculo:'',tipo:'otro',nombre:'',zona_id:'',x:0,y:0,w:2,h:2,rot:0,estado:'operativa',tag:{codigo_qr:'',nfc_id:''},ejercicios:[],ejemplo:true},o);L.elementos.push(e);return e;};
 const tag=(q,n)=>({codigo_qr:q,nfc_id:n||''});
 const ej=(n,s,r,kg,d,t)=>({nombre:n,series:s,reps:r,kg:kg,descanso:d||60,video:'',tecnica:t||''});
 const KB=[ej('Swing ruso',3,'15','16',60,'Cadera atrás y adelante: la fuerza sale de los glúteos, no de los brazos.'),ej('Sentadilla goblet',3,'12','12',60,'Pesa pegada al pecho, codos adentro y espalda neutra.'),ej('Peso muerto a una pierna',3,'10 por lado','12',60,'Cadera nivelada y la pesa cerca de la pierna de apoyo.'),ej('Turkish get-up',3,'3 por lado','8',90,'Mirá la pesa todo el recorrido y brazo bloqueado.')];
 const acc=(x,y,n)=>E({tipo:'acceso',nombre:n||'Portero digital',zona_id:Z('z-acc','Acceso y recepción','#e4e4e7'),vinculo:'portero',x,y,w:2,h:6,tag:tag('VB-GYM-ACC1','NFC-PRUEBA-ACC1')});
 const mq=(g.mq||[]);
 if(k==='gym'){acc(0,13);E({tipo:'otro',nombre:'Recepción',zona_id:'z-acc',x:3,y:14,w:5,h:2});
  Z('z-mus','Musculación','#65a30d');const mus=mq.filter(q=>!/cardio/i.test(q.zone)&&!/mancuerna/i.test(q.name)).slice(0,6);
  if(!mus.length)E({tipo:'maquina',nombre:'Prensa 45°',zona_id:'z-mus',x:11,y:2,w:5,h:4,tag:tag('VB-GYM-M01','NFC-PRUEBA-M01'),ejercicios:[ej('Prensa',3,'12-15','60',60,'Pies a la altura de la cadera.')]});
  mus.forEach((q,i)=>E({tipo:'maquina',maquina_id:q.id,nombre:q.name,zona_id:'z-mus',x:11+(i%3)*6,y:2+Math.floor(i/3)*6,w:4,h:i%3===2?3:4,tag:tag('VB-GYM-M'+String(i+1).padStart(2,'0'),i?'':'NFC-PRUEBA-M01')}));
  Z('z-kb','Sector Kettlebells','#c6f135');E({tipo:'sector',nombre:'Sector Kettlebells',zona_id:'z-kb',x:31,y:2,w:9,h:9,tag:tag('VB-GYM-KB03','NFC-PRUEBA-KB03'),ejercicios:KB});
  E({tipo:'otro',nombre:'Rack de kettlebells',zona_id:'z-kb',x:32,y:2.5,w:7,h:1.5});
  Z('z-car','Cardio','#22d3ee');mq.filter(q=>/cardio/i.test(q.zone)).slice(0,3).forEach((q,i)=>E({tipo:'maquina',maquina_id:q.id,nombre:q.name,zona_id:'z-car',x:11+i*6,y:24,w:5,h:6,tag:tag('VB-GYM-C0'+(i+1))}));
  if(v==='contacto'){Z('z-tat','Tatami','#a78bfa');E({tipo:'salon',nombre:'Tatami',zona_id:'z-tat',x:30,y:14,w:12,h:12,vinculo:'Tatami',clases:(g.classes||[]).map(c=>c.id),tag:tag('VB-GYM-TT01')});
   E({tipo:'sector',nombre:'Bolsas de boxeo',zona_id:'z-tat',x:30,y:27,w:12,h:4,tag:tag('VB-GYM-BB01'),ejercicios:[ej('Rounds en bolsa',5,'3 min','',60,'Guardia arriba y girá la cadera en cada golpe.')]});}
  else{Z('z-fun',v==='box'?'WOD / Funcional':'Funcional','#a78bfa');E({tipo:'sector',nombre:v==='box'?'Zona WOD':'Zona funcional',zona_id:'z-fun',x:30,y:14,w:12,h:9,tag:tag('VB-GYM-FN01'),ejercicios:[ej('Burpees',4,'10','',45),ej('Box jump',4,'8','',60,'Caé suave con las rodillas apenas flexionadas.'),ej('Wall ball',4,'15','6',60)]});
   if(v==='box'){const rk=mq.find(q=>/rack/i.test(q.name));E({tipo:'maquina',maquina_id:rk?rk.id:'',nombre:rk?rk.name:'Rack de sentadilla',zona_id:'z-fun',x:31,y:24,w:4,h:4,tag:tag('VB-GYM-RK01')});E({tipo:'otro',nombre:'Remos ergómetro',zona_id:'z-fun',x:36,y:24,w:6,h:4});}}
  if(v!=='danza'&&v!=='contacto'){Z('z-lk','Lockers','#71717a');const lz=[...new Set(((p.lockers)||[]).map(l=>l.zone))];
   (lz.length?lz.slice(0,2):['Vestuario hombres','Vestuario mujeres']).forEach((z,i)=>E({tipo:'locker',nombre:'Lockers · '+z,zona_id:'z-lk',vinculo:z,x:45,y:2+i*12,w:3,h:10}));}}
 else if(k==='club'){L.grid={cell_meters:1,width_cells:64,height_cells:44};E({tipo:'acceso',nombre:'Ingreso al club',zona_id:Z('z-acc','Acceso y recepción','#e4e4e7'),vinculo:'portero',x:0,y:36,w:1,h:5,tag:tag('VB-GYM-ACC1','NFC-PRUEBA-ACC1')});
  Z('z-can','Canchas','#38bdf8');const dim=s=>/p[aá]del/i.test(s)?[20,10]:/tenis/i.test(s)?[24,11]:/f[uú]tbol/i.test(s)?[25,15]:[18,9];
  let cx=2,cy=2,rowH=0;const CS=(p.courts||[]).slice(0,4);(CS.length?CS:[{id:'',name:'Cancha de pádel 1',sport:'Pádel'}]).forEach((c,i)=>{const[w,h]=dim(c.sport||c.name);if(cx+w>62){cx=2;cy+=rowH+2;rowH=0;}if(cy+h>32)return;
   E({tipo:'cancha',nombre:c.name+(c.sport&&!norm(c.name).includes(norm(c.sport))?' · '+c.sport:''),zona_id:'z-can',vinculo:c.id,x:cx,y:cy,w,h,tag:tag('VB-GYM-CN0'+(i+1),i?'':'NFC-PRUEBA-CN01')});cx+=w+2;rowH=Math.max(rowH,h);});
  Z('z-mus','Gimnasio del club','#65a30d');const m0=mq.find(q=>!/cardio/i.test(q.zone));E({tipo:'maquina',maquina_id:m0?m0.id:'',nombre:m0?m0.name:'Prensa 45°',zona_id:'z-mus',x:40,y:34,w:3,h:2,tag:tag('VB-GYM-M01')});
  Z('z-kb','Sector Kettlebells','#c6f135');E({tipo:'sector',nombre:'Sector Kettlebells',zona_id:'z-kb',x:45,y:34,w:5,h:5,tag:tag('VB-GYM-KB03','NFC-PRUEBA-KB03'),ejercicios:KB});
  Z('z-lk','Vestuarios y lockers','#71717a');E({tipo:'locker',nombre:'Lockers',zona_id:'z-lk',vinculo:((p.lockers||[])[0]||{}).zone||'',x:56,y:34,w:2,h:6});
  Z('z-buf','Buffet','#a1a1aa');E({tipo:'otro',nombre:'Buffet',zona_id:'z-buf',x:4,y:36,w:10,h:5});}
 else{acc(0,13,v==='academia'?'Ingreso':'Recepción');const sala=c=>{const x=g.acad&&g.acad.gx&&g.acad.gx[c.n0||c.name];return x&&x.sala;};
  let S0;if(k==='academia'){S0=[...new Set((g.classes||[]).map(sala).filter(Boolean))];if(!S0.length)S0=['Estudio 1','Sala teatro','Estudio 2'];S0=S0.slice(0,4).map(n=>[n,c=>sala(c)===n]);}
  else S0=[['Sala reformer',c=>/reformer/i.test(c.name)],['Sala de yoga',c=>/yoga|medita|stretch/i.test(c.name)],['Sala mat',c=>!/reformer|yoga|medita|stretch/i.test(c.name)]];
  const POS=[[8,2,18,13],[28,2,16,13],[8,17,18,13],[28,17,16,13]],COL=['#a78bfa','#34d399','#60a5fa','#f472b6'];
  S0.forEach(([n,f],i)=>{const[x,y,w,h]=POS[i];const zid=Z('z-s'+(i+1),n,COL[i]);E({tipo:'salon',nombre:n,zona_id:zid,vinculo:n,x,y,w,h,clases:(g.classes||[]).filter(f).map(c=>c.id),tag:tag('VB-GYM-SA0'+(i+1),i?'':'NFC-PRUEBA-SA01')});});
  if(k==='estudio'){const rf=mq.filter(q=>/reformer|cadillac|chair|barrel/i.test(q.name)).slice(0,4);(rf.length?rf:[{id:'',name:'Reformer 1'},{id:'',name:'Reformer 2'}]).forEach((q,i)=>E({tipo:'maquina',maquina_id:q.id,nombre:q.name,zona_id:'z-s1',x:10+(i%2)*8,y:4+Math.floor(i/2)*5,w:5,h:2,tag:tag('VB-GYM-RF0'+(i+1))}));}
  Z('z-vst',k==='academia'?'Vestuario y camarín':'Vestuarios','#71717a');E({tipo:'otro',nombre:k==='academia'?'Vestuario y camarín':'Vestuarios',zona_id:'z-vst',x:45,y:20,w:3,h:10});}
 return L;}

/* ---------- estado guardado, borrador y deshacer ---------- */
function MP(){const g=G();if(!g.mapa||typeof g.mapa!=='object')g.mapa={on:true};const m=g.mapa;if(m.on==null)m.on=true;if(!Array.isArray(m.versiones))m.versiones=[];
 if(!m.plano||typeof m.plano!=='object'||!Array.isArray(m.plano.elementos)||(!m.plano.propio&&m.plano.sig!==sig())){m.plano=seed();DR=null;}return m;}
let DR=null,UNDO=[],REDO=[],DIRTY=false,VIS=null,MODO='2d',SELID=null,SNAP=.5;
const plano=()=>MP().plano;
function draft(){const pl=plano();if(!DR||DR._de!==pl.layout_id+'@'+pl.version+'@'+pl.sig){DR=clone(pl);DR._de=pl.layout_id+'@'+pl.version+'@'+pl.sig;UNDO=[];REDO=[];DIRTY=false;}return DR;}
const cur=()=>canEd()?draft():plano();
function snapshot(){UNDO.push(JSON.stringify(DR));if(UNDO.length>60)UNDO.shift();REDO=[];DIRTY=true;}
function cuantoM(L){return L.grid.cell_meters||.5;}

/* ---------- lo que se lee de otros módulos ---------- */
function estOf(e){if(e.tipo==='maquina'&&e.maquina_id&&typeof gMq==='function'){const q=gMq(e.maquina_id);if(q)return q.state==='ok'?'operativa':'mantenimiento';}return e.estado==='mantenimiento'?'mantenimiento':'operativa';}
function ejOf(e){if(Array.isArray(e.ejercicios)&&e.ejercicios.length)return e.ejercicios;
 if(e.tipo==='maquina'&&e.maquina_id)return(G().ex||[]).filter(x=>(x.mach||[]).includes(e.maquina_id)).slice(0,4).map(x=>({nombre:x.name,series:3,reps:'10-12',kg:'',descanso:60,video:x.video||'',tecnica:x.tip||''}));return[];}
function altOf(L,e){const mine=new Set(ejOf(e).map(x=>norm(x.nombre)));let best=null,bs=-1;
 L.elementos.forEach(o=>{if(o.id===e.id||estOf(o)!=='operativa'||!['maquina','sector'].includes(o.tipo))return;const sh=ejOf(o).filter(x=>mine.has(norm(x.nombre))).length;
  const s=sh*3+(o.zona_id===e.zona_id?2:0)+(o.tipo===e.tipo?1:0)+(ejOf(o).length?1:0);if(s>bs){bs=s;best=o;}});return best;}
function nextCls(e){const ids=e.clases||[];let b=null;(G().classes||[]).filter(c=>ids.includes(c.id)).forEach(c=>{const d=typeof gClsNext==='function'?gClsNext(c):'';if(!d)return;const k=d+' '+c.time;if(!b||k<b.k)b={k,c,d};});
 if(!b)return null;const used=(G().res||[]).filter(r=>r.cid===b.c.id&&r.date===b.d).length;return{c:b.c,d:b.d,used,cap:+b.c.cap||0};}
function nextCn(e){const p=G().pro||{},t=gT(),hm=new Date().toTimeString().slice(0,5);
 return(p.cres||[]).filter(b=>b.court===e.vinculo&&!['cancelado','rechazado'].includes(b.st)&&(b.date>t||(b.date===t&&b.time>=hm))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0]||null;}
function libresCn(e){try{const pub=typeof canchasPublic==='function'?canchasPublic():null;if(!pub||!pub.slots[e.vinculo])return[];const out=[];
 pub.days.forEach(d=>{(pub.slots[e.vinculo][d]||[]).forEach(s=>{if(s[2]&&out.length<4)out.push([d,s[0]]);});});return out;}catch(x){return[];}}
const fdia=d=>d===gT()?'Hoy':d===addDays(gT(),1)?'Mañana':dmy(d);
function vincOpts(tipo){const g=G(),p=g.pro||{};
 if(tipo==='maquina')return(g.mq||[]).map(q=>[q.id,q.name+' · '+(q.zone||'')]);
 if(tipo==='cancha')return(p.courts||[]).map(c=>[c.id,c.name+(c.sport?' · '+c.sport:'')]);
 if(tipo==='locker')return[...new Set((p.lockers||[]).map(l=>l.zone))].map(z=>[z,z]);
 if(tipo==='acceso')return[['portero','Portero digital de la puerta'],['recepcion','Recepción']];
 if(tipo==='salon'){const s=new Set();Object.values((g.acad&&g.acad.gx)||{}).forEach(x=>x.sala&&s.add(x.sala));return[...s].map(n=>[n,n]);}return[];}

/* ---------- pantalla ---------- */
const CSS=`.gmp-bar{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:.3rem 0 .6rem}.gmp-seg{display:inline-flex;border:1px solid var(--line,#333);border-radius:12px;padding:2px}
.gmp-seg button{border:0;background:none;color:inherit;min-width:46px;min-height:36px;border-radius:10px;font-weight:700;cursor:pointer}.gmp-seg button[aria-pressed=true]{background:var(--gold,#c6f135);color:#0b0b0d}
.gmp-ej{border:1px dashed var(--gold,#c6f135);border-radius:12px;padding:.5rem .8rem;margin:.2rem 0 .6rem;font-size:.9rem}.gmp-tag{display:inline-block;background:var(--gold,#c6f135);color:#0b0b0d;border-radius:6px;padding:0 .4rem;font-size:.75rem;font-weight:700;vertical-align:middle}
.gmp-main{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:.8rem;align-items:start}.gmp-cvw{position:relative;height:clamp(320px,62vh,680px);border-radius:16px;overflow:hidden;border:1px solid var(--line,#333);background:#101010;outline:none}
.gmp-cvw:focus-visible{box-shadow:0 0 0 3px var(--gold,#c6f135)}.gmp-cvw canvas{width:100%;height:100%;display:block;cursor:grab}.gmp-zm{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}
.gmp-zm button{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(16,16,16,.85);color:#fff;font-size:18px;cursor:pointer}
.gmp-side{border:1px solid var(--line,#333);border-radius:16px;padding:.8rem;min-width:0}.gmp-side h3{margin:.1rem 0 .4rem}.gmp-side label{font-size:.8rem;margin-top:.35rem}.gmp-side input,.gmp-side select,.gmp-side textarea{width:100%}
.gmp-ex{border-top:1px solid var(--line,#333);padding:.35rem 0;font-size:.88rem}.gmp-ov{color:#fca5a5;font-size:.88rem;margin:.4rem 0}.gmp-leg{display:flex;flex-wrap:wrap;gap:.4rem .9rem;margin-top:.6rem;font-size:.85rem}
.gmp-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.3rem;vertical-align:-1px}.gmp-st{display:inline-block;border-radius:99px;padding:.05rem .55rem;font-size:.78rem;font-weight:700}.gmp-st.ok{background:rgba(198,241,53,.16);color:var(--gold,#c6f135)}.gmp-st.mt{background:rgba(239,68,68,.16);color:#fca5a5}
.gmp-row{display:flex;gap:.35rem;flex-wrap:wrap}.gmp-2{display:grid;grid-template-columns:1fr 1fr;gap:.4rem}
@media (max-width:860px){.gmp-main{grid-template-columns:minmax(0,1fr)}.gmp-cvw{height:min(52vh,460px)}.gmp-bar .btn{min-height:40px}}`;
function css(){if(!document.getElementById('gmp-css')){const s=document.createElement('style');s.id='gmp-css';s.textContent=CSS;document.head.appendChild(s);}}
const stH=e=>estOf(e)==='mantenimiento'?'<span class="gmp-st mt">En mantenimiento</span>':'<span class="gmp-st ok">Operativa</span>';
function exH(L){return ejOf(L).map(x=>`<div class="gmp-ex"><b>${esc(x.nombre)}</b> · ${esc(String(x.series||''))} × ${esc(String(x.reps||''))}${x.kg?' · '+esc(String(x.kg))+' kg':''}${x.descanso?' · descanso '+esc(String(x.descanso))+' s':''}${x.tecnica?`<div class="sm mut">${esc(x.tecnica)}</div>`:''}</div>`).join('');}
function infoH(L,e){const z=L.zonas.find(x=>x.id===e.zona_id),t=TIPOS[e.tipo]||TIPOS.otro;let h=`<h3>${t[1]} ${esc(e.nombre)} ${e.ejemplo?'<span class="gmp-tag">ejemplo</span>':''}</h3><div class="sm mut">${t[0]}${z?' · '+esc(z.nombre):''} · ${(e.w*cuantoM(L)).toLocaleString('es-AR')} × ${(e.h*cuantoM(L)).toLocaleString('es-AR')} m</div><p>${stH(e)}</p>`;
 if(estOf(e)==='mantenimiento'){const a=altOf(L,e);h+=a?`<p class="sm">Mientras tanto: <button class="btn sm" data-act="gmpSel" data-id="${a.id}">${esc(a.nombre)}</button></p>`:'';}
 if(e.tipo==='cancha'){const n=nextCn(e),lb=libresCn(e);h+=`<p class="sm"><b>Próxima reserva:</b> ${n?fdia(n.date)+' '+esc(n.time)+' · '+esc(n.who||'')+' ('+esc(n.st)+')':'sin reservas próximas'}</p>${lb.length?'<p class="sm mut">Libres: '+lb.map(x=>fdia(x[0])+' '+x[1]).join(' · ')+'</p>':''}<button class="btn sm gold" data-act="nav" data-id="gcanchas">Reservar</button>`;}
 if(e.tipo==='salon'){const n=nextCls(e);h+=`<p class="sm"><b>Próxima clase:</b> ${n?esc(n.c.name)+' · '+fdia(n.d)+' '+esc(n.c.time)+' · '+n.used+' de '+n.cap+' lugares'+(n.cap&&n.used>=n.cap?' (lista de espera)':''):'sin clases asignadas'}</p><button class="btn sm gold" data-act="nav" data-id="${VG()==='academia'?'gacad':'gclases'}">Reservar lugar</button>`;}
 const ex=exH(e);if(ex)h+=`<h4 style="margin:.6rem 0 .2rem">Ejercicios sugeridos</h4>${ex}`;
 if(e.tag&&(e.tag.codigo_qr||e.tag.nfc_id))h+=`<p class="sm" style="margin-top:.5rem">QR <b>${esc(e.tag.codigo_qr||'—')}</b> · NFC <b>${esc(e.tag.nfc_id||'—')}</b></p>`;
 h+='<div class="gmp-row" style="margin-top:.5rem">';if(canMt())h+=`<button class="btn sm" data-act="gmpMant" data-id="${e.id}">${estOf(e)==='mantenimiento'?'Marcar operativa':'Marcar mantenimiento'}</button>`;
 if(e.tipo==='maquina'&&e.maquina_id)h+='<button class="btn sm" data-act="nav" data-id="gmaq">Ver en Máquinas</button>';if(e.tag&&e.tag.codigo_qr)h+=`<button class="btn sm" data-act="gmpQr" data-id="${e.id}">QR</button>`;return h+'</div>';}
function editH(L,e){const t=TIPOS,V=vincOpts(e.tipo),M=cuantoM(L),ejT=(e.ejercicios||[]).map(x=>[x.nombre,x.series,x.reps,x.kg,x.descanso].join(' | ')).join('\n');
 return`<h3>${t[e.tipo][1]} Editar ${e.ejemplo?'<span class="gmp-tag">ejemplo</span>':''}</h3>
 <label for="gmf-nombre">Nombre</label><input id="gmf-nombre" data-f="nombre" maxlength="50" value="${esc(e.nombre)}">
 <div class="gmp-2"><div><label for="gmf-tipo">Tipo</label><select id="gmf-tipo" data-f="tipo">${Object.keys(t).map(k=>`<option value="${k}"${k===e.tipo?' selected':''}>${t[k][0]}</option>`).join('')}</select></div>
 <div><label for="gmf-zona">Zona</label><select id="gmf-zona" data-f="zona_id">${L.zonas.map(z=>`<option value="${esc(z.id)}"${z.id===e.zona_id?' selected':''}>${esc(z.nombre)}</option>`).join('')}</select></div></div>
 ${V.length?`<label for="gmf-vin">${e.tipo==='maquina'?'Máquina del catálogo':'Vinculado a'}</label><select id="gmf-vin" data-f="vin"><option value="">— Sin vincular —</option>${V.map(o=>`<option value="${esc(o[0])}"${o[0]===(e.tipo==='maquina'?e.maquina_id:e.vinculo)?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`:''}
 <div class="gmp-2"><div><label for="gmf-w">Ancho (m)</label><input id="gmf-w" data-f="w" type="number" min="0.5" step="0.5" value="${e.w*M}"></div><div><label for="gmf-h">Largo (m)</label><input id="gmf-h" data-f="h" type="number" min="0.5" step="0.5" value="${e.h*M}"></div></div>
 <div class="gmp-2"><div><label for="gmf-rot">Giro</label><select id="gmf-rot" data-f="rot">${[0,45,90,135,180,225,270,315].map(r=>`<option value="${r}"${r===(+e.rot||0)?' selected':''}>${r}°</option>`).join('')}</select></div>
 <div><label for="gmf-est">Estado</label>${e.tipo==='maquina'&&e.maquina_id?`<div style="padding-top:.3rem">${stH(e)}</div>`:`<select id="gmf-est" data-f="estado"><option value="operativa">Operativa</option><option value="mantenimiento"${e.estado==='mantenimiento'?' selected':''}>Mantenimiento</option></select>`}</div></div>
 <div class="gmp-2"><div><label for="gmf-qr">Código QR</label><input id="gmf-qr" data-f="qr" maxlength="24" value="${esc(e.tag.codigo_qr||'')}" placeholder="VB-GYM-…"></div><div><label for="gmf-nfc">NFC</label><input id="gmf-nfc" data-f="nfc" maxlength="40" value="${esc(e.tag.nfc_id||'')}"></div></div>
 ${['maquina','sector','otro'].includes(e.tipo)?`<label for="gmf-ej">Ejercicios (uno por renglón: nombre | series | reps | kg | descanso)</label><textarea id="gmf-ej" data-f="ej" rows="4">${esc(ejT)}</textarea>${!e.ejercicios.length&&ejOf(e).length?'<p class="sm mut">Sin cargar: se muestran los de la biblioteca que usan esta máquina.</p>':''}`:''}
 <div class="gmp-row" style="margin-top:.6rem"><button class="btn sm" data-act="gmpRot" data-d="45">↻ 45°</button><button class="btn sm" data-act="gmpRot" data-d="90">↻ 90°</button><button class="btn sm" data-act="gmpDup">Duplicar</button><button class="btn sm" data-act="gmpDel">Quitar</button></div>
 <hr style="opacity:.2;margin:.7rem 0">${infoH(L,e)}`;}
function sideH(){const L=cur(),e=L.elementos.find(x=>x.id===SELID);
 if(!e)return`<h3>${canEd()?'Editor del plano':'Plano'}</h3><p class="sm mut">${canEd()?'Tocá un elemento para editarlo. Arrastralo para moverlo (se acomoda a la grilla); en la PC: flechas para mover, R para girar, Supr para quitar, Ctrl+Z / Ctrl+Y.':'Tocá una máquina, sector, cancha o salón para ver su estado y qué hacer ahí.'}</p>
  <p class="sm">${L.elementos.length} elementos · ${L.grid.width_cells*cuantoM(L)} × ${L.grid.height_cells*cuantoM(L)} m · versión ${plano().version}${DIRTY?' · <b>cambios sin guardar</b>':''}</p>`;
 return canEd()?editH(L,e):infoH(L,e);}
function ovH(L){const o=VBMapaVisor.overlaps(L);if(!o.length)return'';const n=id=>esc((L.elementos.find(x=>x.id===id)||{}).nombre||id);return'⚠ Se superponen: '+o.slice(0,4).map(p=>n(p[0])+' y '+n(p[1])).join(' · ')+(o.length>4?' y '+(o.length-4)+' más':'');}
function render(){css();const L=cur(),ed=canEd(),m=MP();if(SELID&&!L.elementos.some(x=>x.id===SELID))SELID=null;
 return`<div class="gmp"><div class="row" style="flex-wrap:wrap;gap:.5rem"><h1 class="sp">Mapa del local</h1>
 <div class="gmp-seg" role="group" aria-label="Vista del plano"><button type="button" data-act="gmpModo" data-m="2d" aria-pressed="${MODO==='2d'}">2D</button><button type="button" data-act="gmpModo" data-m="3d" aria-pressed="${MODO==='3d'}">3D</button></div></div>
 ${L.ejemplo&&!L.propio?`<p class="gmp-ej"><span class="gmp-tag">ejemplo</span> Plano de ejemplo para ${esc(RUB[VG()]||'tu negocio')}. ${ed?'Mové, girá y cambiá el tamaño de cada elemento y tocá «Guardar plano»: desde ahí queda el tuyo.':'Lo edita el dueño o un supervisor.'}</p>`:''}
 <div class="gmp-bar">${ed?`<button class="btn gold" data-act="gmpAdd">+ Agregar elemento</button><button class="btn" data-act="gmpZonas">Editar zona</button><button class="btn" data-act="gmpTags">QR / NFC</button><button class="btn gold" id="gmp-save" data-act="gmpSave">Guardar plano${DIRTY?' •':''}</button><button class="btn" data-act="gmpVers">Versiones</button>
  <button class="btn sm" data-act="gmpUndo" title="Deshacer (Ctrl+Z)" aria-label="Deshacer"${UNDO.length?'':' disabled'}>↶</button><button class="btn sm" data-act="gmpRedo" title="Rehacer (Ctrl+Y)" aria-label="Rehacer"${REDO.length?'':' disabled'}>↷</button>
  <label class="sm" for="gmp-snap" style="margin:0">Imán</label><select id="gmp-snap" style="width:auto">${[.5,1].map(s=>`<option value="${s}"${s===SNAP?' selected':''}>${String(s).replace('.',',')} m</option>`).join('')}</select>`:''}
  <label class="sr" for="gmp-q">Buscar elemento</label><select id="gmp-q" style="width:auto;max-width:220px"><option value="">Buscar…</option>${L.elementos.map(e=>`<option value="${e.id}">${esc(e.nombre)}</option>`).join('')}</select></div>
 <div class="gmp-main"><div class="gmp-cvw" id="gmp-cvw" tabindex="0" aria-label="Plano del local. ${L.elementos.length} elementos."><canvas id="gmp-cv"></canvas>
  <div class="gmp-zm"><button type="button" data-act="gmpZoom" data-f="1.25" aria-label="Acercar">+</button><button type="button" data-act="gmpZoom" data-f="0.8" aria-label="Alejar">−</button><button type="button" data-act="gmpFit" aria-label="Ver todo">⤢</button>${MODO==='3d'?'<button type="button" data-act="gmpGirar" aria-label="Girar la vista">⟳</button>':''}</div></div>
  <aside class="gmp-side" id="gmp-side" aria-live="polite">${sideH()}</aside></div>
 <div class="gmp-ov" id="gmp-ov" role="status">${ed?ovH(L):''}</div>
 <div class="gmp-leg">${L.zonas.map(z=>`<span><i style="background:${esc(z.color)}"></i>${esc(z.nombre)}</span>`).join('')}<span><i style="background:#b91c1c"></i>En mantenimiento</span></div>
 ${m.versiones.length||plano().version>1?`<p class="sm mut" style="margin-top:.4rem">Versión ${plano().version} · ${plano().por?'guardada por '+esc(plano().por)+' · ':''}${dmy(new Date(plano().actualizado||Date.now()).toISOString().slice(0,10))}</p>`:''}</div>`;}
function paintSide(){const s=document.getElementById('gmp-side');if(s)s.innerHTML=sideH();const o=document.getElementById('gmp-ov');if(o)o.innerHTML=canEd()?ovH(cur()):'';
 const b=document.getElementById('gmp-save');if(b)b.textContent='Guardar plano'+(DIRTY?' •':'');
 document.querySelectorAll('[data-act=gmpUndo]').forEach(x=>x.disabled=!UNDO.length);document.querySelectorAll('[data-act=gmpRedo]').forEach(x=>x.disabled=!REDO.length);}
function after(){const cv=document.getElementById('gmp-cv');if(!cv)return;try{VIS&&VIS.destroy();}catch(e){}
 const L=cur();VIS=VBMapaVisor.create(cv,{modo:MODO,edit:canEd(),snap:SNAP/cuantoM(L),estado:estOf,onSelect:id=>{SELID=id;paintSide();},onChange:k=>{if(k==='antes')snapshot();else paintSide();}});VIS.set(L);if(SELID)VIS.select(SELID);
 const w=document.getElementById('gmp-cvw');w&&w.addEventListener('keydown',ev=>{if(!canEd())return;const k=ev.key,c=ev.ctrlKey||ev.metaKey;
  if(c&&(k==='z'||k==='Z')){ev.preventDefault();A.gmpUndo();return;}if(c&&(k==='y'||k==='Y')){ev.preventDefault();A.gmpRedo();return;}
  const e=SELID&&cur().elementos.find(x=>x.id===SELID);if(!e)return;const st=SNAP/cuantoM(cur()),mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[k];
  if(mv){ev.preventDefault();snapshot();e.x=Math.max(0,e.x+mv[0]);e.y=Math.max(0,e.y+mv[1]);VIS.redraw();paintSide();}else if(k==='r'||k==='R'){ev.preventDefault();A.gmpRot({dataset:{d:45}});}else if(k==='Delete'){ev.preventDefault();A.gmpDel();}});
 const side=document.getElementById('gmp-side');side&&side.addEventListener('change',ev=>{const x=ev.target,f=x.dataset&&x.dataset.f;if(!f||!canEd())return;const L=cur(),e=L.elementos.find(y=>y.id===SELID);if(!e)return;snapshot();const M=cuantoM(L);
  if(f==='nombre'){const v=x.value.trim();if(v)e.nombre=v.slice(0,50);}else if(f==='tipo'){e.tipo=TIPOS[x.value]?x.value:'otro';if(e.tipo!=='maquina')e.maquina_id='';}else if(f==='zona_id')e.zona_id=x.value;
  else if(f==='vin'){if(e.tipo==='maquina'){e.maquina_id=x.value;const q=typeof gMq==='function'&&gMq(x.value);if(q&&(!e.nombre||e.ejemplo))e.nombre=q.name;}else{e.vinculo=x.value;if(e.tipo==='salon')e.clases=(G().classes||[]).filter(c=>{const g=G().acad&&G().acad.gx&&G().acad.gx[c.n0||c.name];return g&&g.sala===x.value;}).map(c=>c.id);}}
  else if(f==='w'||f==='h'){const v=Math.max(.5,Math.min(80,parseFloat(String(x.value).replace(',','.'))||1));e[f]=Math.max(1,Math.round(v/M*2)/2);}
  else if(f==='rot')e.rot=((+x.value||0)%360+360)%360;else if(f==='estado')e.estado=x.value==='mantenimiento'?'mantenimiento':'operativa';
  else if(f==='qr')e.tag.codigo_qr=x.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,24);else if(f==='nfc')e.tag.nfc_id=x.value.trim().slice(0,40);
  else if(f==='ej')e.ejercicios=x.value.split('\n').map(r=>r.split('|').map(s=>s.trim())).filter(r=>r[0]).slice(0,12).map(r=>({nombre:r[0].slice(0,50),series:parseInt(r[1])||3,reps:(r[2]||'10-12').slice(0,16),kg:(r[3]||'').slice(0,8),descanso:parseInt(r[4])||60,video:'',tecnica:''}));
  VIS.redraw();paintSide();});}
reg('gmapa','Mapa del local','home','gym',render,after,'Gimnasio');
SCREENS.gmapa.show=()=>!(S.gym&&S.gym.mapa&&S.gym.mapa.on===false);

/* ---------- acciones ---------- */
const sel=(id,c)=>{SELID=id;if(VIS)VIS.select(id,c);paintSide();};
A.gmpSel=el=>sel(el.dataset.id,true);
A.gmpModo=el=>{MODO=el.dataset.m==='3d'?'3d':'2d';rerender();};
A.gmpZoom=el=>VIS&&VIS.zoom(+el.dataset.f||1);A.gmpFit=()=>VIS&&VIS.fit();A.gmpGirar=()=>VIS&&VIS.girar();
A.gmpUndo=()=>{if(!UNDO.length||!DR)return;REDO.push(JSON.stringify(DR));const de=DR._de;DR=JSON.parse(UNDO.pop());DR._de=de;DIRTY=true;VIS&&VIS.set(DR);paintSide();};
A.gmpRedo=()=>{if(!REDO.length||!DR)return;UNDO.push(JSON.stringify(DR));const de=DR._de;DR=JSON.parse(REDO.pop());DR._de=de;DIRTY=true;VIS&&VIS.set(DR);paintSide();};
A.gmpRot=el=>{const e=SELID&&cur().elementos.find(x=>x.id===SELID);if(!e||!canEd())return;snapshot();e.rot=((+e.rot||0)+(+el.dataset.d||90))%360;VIS&&VIS.redraw();paintSide();};
A.gmpDel=()=>{const L=cur(),e=SELID&&L.elementos.find(x=>x.id===SELID);if(!e||!canEd())return;snapshot();L.elementos=L.elementos.filter(x=>x.id!==e.id);SELID=null;VIS&&VIS.set(L);paintSide();toast('Se quitó '+e.nombre+' (Deshacer con ↶)');};
function libre(L,w,h){const g=L.grid;for(let y=1;y+h<=g.height_cells;y+=1)for(let x=1;x+w<=g.width_cells;x+=1){const t={x,y,w,h,rot:0,tipo:'maquina'};if(!L.elementos.some(o=>!VBMapaVisor.AREA[o.tipo]&&VBMapaVisor.overlaps({elementos:[t,o]}).length))return[x,y];}return[1,1];}
const nid=L=>{let i=L.elementos.length+1;while(L.elementos.some(e=>e.id==='el'+i))i++;return'el'+i;};
A.gmpDup=()=>{const L=cur(),e=SELID&&L.elementos.find(x=>x.id===SELID);if(!e||!canEd())return;snapshot();const d=clone(e);d.id=nid(L);d.nombre=e.nombre+' (copia)';d.tag={codigo_qr:'',nfc_id:''};d.ejemplo=false;const p=libre(L,d.w,d.h);d.x=p[0];d.y=p[1];L.elementos.push(d);sel(d.id);VIS&&VIS.set(L);};
A.gmpAdd=()=>{if(!canEd())return;const L=cur(),V=vincOpts('maquina'),used=new Set(L.elementos.map(e=>e.maquina_id).filter(Boolean));
 modal('Agregar elemento',`<div class="grid g2"><div><label for="gma-t">Tipo</label><select id="gma-t">${Object.keys(TIPOS).map(k=>`<option value="${k}">${TIPOS[k][1]} ${TIPOS[k][0]}</option>`).join('')}</select></div>
 <div><label for="gma-z">Zona</label><select id="gma-z">${L.zonas.map(z=>`<option value="${esc(z.id)}">${esc(z.nombre)}</option>`).join('')}</select></div></div>
 <label for="gma-m">Máquina del catálogo (para el tipo Máquina)</label><select id="gma-m"><option value="">— Otra, escribo el nombre —</option>${V.filter(o=>!used.has(o[0])).map(o=>`<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('')}</select>
 <label for="gma-n">Nombre</label><input id="gma-n" maxlength="50" placeholder="Ej.: Sector Kettlebells, Cancha 2, Sala A">
 <div class="grid g2"><div><label for="gma-w">Ancho (m)</label><input id="gma-w" type="number" min="0.5" step="0.5" value="2"></div><div><label for="gma-h">Largo (m)</label><input id="gma-h" type="number" min="0.5" step="0.5" value="2"></div></div>`,
 {okText:'Agregar',onOk:w=>{const t=val('gma-t'),mid=t==='maquina'?val('gma-m'):'',q=mid&&typeof gMq==='function'?gMq(mid):null,n=(val('gma-n').trim()||(q?q.name:'')).slice(0,50);if(n.length<2)return w._err('Falta el nombre.'),false;
  const M=cuantoM(L),ww=Math.max(1,Math.round((parseFloat(val('gma-w'))||2)/M)),hh=Math.max(1,Math.round((parseFloat(val('gma-h'))||2)/M));snapshot();const p=libre(L,ww,hh);
  const e={id:nid(L),maquina_id:mid,vinculo:'',tipo:t,nombre:n,zona_id:val('gma-z')||(L.zonas[0]||{}).id||'',x:p[0],y:p[1],w:ww,h:hh,rot:0,estado:'operativa',tag:{codigo_qr:'',nfc_id:''},ejercicios:[],ejemplo:false};
  L.elementos.push(e);SELID=e.id;rerender();}});};
A.gmpZonas=()=>{if(!canEd())return;const L=cur();const row=(z,i)=>`<div class="grid g3" data-zi="${i}" style="align-items:end"><div><label for="gz-n${i}">Zona</label><input id="gz-n${i}" maxlength="30" value="${esc(z.nombre)}"></div><div><label for="gz-c${i}">Color</label><input id="gz-c${i}" type="color" value="${esc(z.color)}"></div><div class="sm mut">${L.elementos.filter(e=>e.zona_id===z.id).length} elemento(s)${L.elementos.some(e=>e.zona_id===z.id)?'':` · <label class="chk" style="display:inline"><input type="checkbox" id="gz-x${i}"> quitar</label>`}</div></div>`;
 modal('Editar zona',`${L.zonas.map(row).join('')}<h4 style="margin-top:.8rem">Nueva zona</h4><div class="grid g2"><div><label for="gz-nn">Nombre</label><input id="gz-nn" maxlength="30" placeholder="Ej.: Funcional"></div><div><label for="gz-nc">Color</label><input id="gz-nc" type="color" value="#84cc16"></div></div>`,
 {okText:'Aplicar',onOk:()=>{snapshot();L.zonas.forEach((z,i)=>{const n=val('gz-n'+i).trim();if(n)z.nombre=n;const c=val('gz-c'+i);if(/^#[0-9a-f]{6}$/i.test(c))z.color=c;});
  L.zonas=L.zonas.filter((z,i)=>{const x=document.getElementById('gz-x'+i);return!(x&&x.checked);});const nn=val('gz-nn').trim();if(nn){let i=L.zonas.length+1;while(L.zonas.some(z=>z.id==='z'+i))i++;L.zonas.push({id:'z'+i,nombre:nn.slice(0,30),color:/^#[0-9a-f]{6}$/i.test(val('gz-nc'))?val('gz-nc'):'#84cc16'});}
  rerender();toast('Zonas actualizadas: guardá el plano para confirmar');}});};
A.gmpMant=el=>{if(!canMt())return;const id=el.dataset.id,L=cur(),e=L.elementos.find(x=>x.id===id);if(!e)return;const to=estOf(e)==='mantenimiento'?'operativa':'mantenimiento';
 if(e.tipo==='maquina'&&e.maquina_id&&typeof gMq==='function'&&gMq(e.maquina_id)){const q=gMq(e.maquina_id);q.state=to==='operativa'?'ok':'rep';if(q.state==='ok')q.notes='';audit(q.state==='ok'?'GYM_EQUIPO_OPERATIVO':'GYM_EQUIPO_REPARACION',q.name+' · desde el mapa');}
 else{[plano(),DR].forEach(P0=>{const x=P0&&P0.elementos.find(y=>y.id===id);if(x)x.estado=to;});}
 audit('GYM_MAPA_MANT',e.nombre+' → '+(to==='operativa'?'operativa':'en mantenimiento'));save();VIS&&VIS.redraw();paintSide();toast(e.nombre+': '+(to==='operativa'?'operativa':'en mantenimiento'));};
function guardar(nota){const m=MP(),d=draft(),prev=m.plano,ov=VBMapaVisor.overlaps(d);
 m.versiones.unshift({version:prev.version,ts:prev.actualizado||Date.now(),por:prev.por||'',nota:prev.nota||'',json:JSON.stringify(prev)});m.versiones=m.versiones.slice(0,12);
 const nv=clone(d);delete nv._de;nv.version=(prev.version||1)+1;nv.actualizado=Date.now();nv.por=(user&&user.name)||'';nv.propio=true;nv.nota=nota||'';m.plano=nv;DR=null;draft();
 audit('GYM_MAPA_GUARDAR','Versión '+nv.version+' · '+nv.elementos.length+' elementos'+(ov.length?' · '+ov.length+' superposición(es)':''));save();
 try{window.VB_MAPA_DB&&typeof window.VB_MAPA_DB.guardar==='function'&&window.VB_MAPA_DB.guardar(clone(nv));}catch(e){console.warn('VB_MAPA_DB',e);}
 rerender();toast('Plano guardado · versión '+nv.version);}
A.gmpSave=()=>{if(!canEd())return;const o=VBMapaVisor.overlaps(draft());if(o.length)confirmBox('Hay elementos superpuestos',ovH(draft()).replace('⚠ ','')+'. ¿Guardar igual?',()=>guardar(),'Guardar igual');else guardar();};
A.gmpVers=()=>{if(!canEd())return;const m=MP();
 modal('Versiones del plano',`<p class="sm">Actual: <b>versión ${plano().version}</b> · ${plano().elementos.length} elementos.</p>${m.versiones.length?`<div class="tw"><table><thead><tr><th>Versión</th><th>Fecha</th><th>Por</th><th class="r"></th></tr></thead><tbody>${m.versiones.map((v,i)=>`<tr><td>${v.version}</td><td>${new Date(v.ts).toLocaleString('es-AR')}</td><td>${esc(v.por||'')}</td><td class="r"><button class="btn sm" data-act="gmpRest" data-i="${i}">Restaurar</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="sm mut">Todavía no hay versiones anteriores: se crea una cada vez que guardás.</p>'}
 <div class="gmp-row" style="margin-top:.6rem"><button class="btn" data-act="gmpExp">Exportar JSON</button><button class="btn" data-act="gmpImp">Importar JSON</button></div><input type="file" id="gmp-file" accept="application/json,.json" hidden>`,{ok:false,cancelText:'Cerrar'});
 const f=document.getElementById('gmp-file');f&&f.addEventListener('change',()=>{const fl=f.files&&f.files[0];if(!fl)return;fl.text().then(t=>importar(t)).catch(()=>toast('No se pudo leer el archivo',1));});};
A.gmpRest=el=>{const v=MP().versiones[+el.dataset.i];if(!v)return;try{const p=JSON.parse(v.json);draft();snapshot();const de=DR._de;DR=Object.assign(p,{_de:de});SELID=null;audit('GYM_MAPA_RESTAURAR','Versión '+v.version+' al borrador');$$('#modal-root .ov').forEach(o=>o.remove());rerender();toast('Versión '+v.version+' en el editor: guardá para confirmar');}catch(e){toast('Esa versión está dañada',1);}};
A.gmpExp=()=>{const L=clone(cur());delete L._de;const b=new Blob([JSON.stringify(L,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(L.layout_id||'plano')+'-v'+L.version+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);audit('GYM_MAPA_EXPORTAR',a.download);};
A.gmpImp=()=>{const f=document.getElementById('gmp-file');f&&f.click();};
/* importar: se valida y se limpia todo (sin HTML), queda en el borrador hasta «Guardar plano» */
function limpiar(o){const s=(v,n)=>String(v==null?'':v).replace(/[<>"`]/g,'').slice(0,n||60),N=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d;};
 if(!o||typeof o!=='object'||!o.grid||!Array.isArray(o.elementos)||!Array.isArray(o.zonas))throw new Error('formato');
 const g={cell_meters:[.25,.5,1].includes(+o.grid.cell_meters)?+o.grid.cell_meters:.5,width_cells:N(o.grid.width_cells,8,200,48),height_cells:N(o.grid.height_cells,8,200,32)};
 const zonas=o.zonas.slice(0,30).map((z,i)=>({id:s(z.id,20)||'z'+i,nombre:s(z.nombre,30)||'Zona',color:/^#[0-9a-f]{6}$/i.test(z.color)?z.color:'#84cc16'}));
 const el=o.elementos.slice(0,300).map((e,i)=>({id:s(e.id,20)||'el'+(i+1),maquina_id:s(e.maquina_id,30),vinculo:s(e.vinculo,40),tipo:TIPOS[e.tipo]?e.tipo:(e.tipo==='sector_qr_nfc'?'sector':'otro'),nombre:s(e.nombre,50)||'Elemento',zona_id:s(e.zona_id,20),
  x:N(e.x,0,g.width_cells,0),y:N(e.y,0,g.height_cells,0),w:N(e.w,.5,g.width_cells,2),h:N(e.h,.5,g.height_cells,2),rot:N(e.rot,0,359,0),estado:e.estado==='mantenimiento'?'mantenimiento':'operativa',
  tag:{codigo_qr:s(e.tag&&e.tag.codigo_qr,24).toUpperCase().replace(/[^A-Z0-9-]/g,''),nfc_id:s(e.tag&&e.tag.nfc_id,40)},clases:Array.isArray(e.clases)?e.clases.slice(0,40).map(x=>s(x,30)):undefined,
  ejercicios:(Array.isArray(e.ejercicios)?e.ejercicios:[]).slice(0,12).map(x=>({nombre:s(x.nombre,50),series:N(x.series,1,20,3),reps:s(x.reps,16),kg:s(x.kg,8),descanso:N(x.descanso,0,600,60),video:/^https:\/\//.test(x.video||'')?s(x.video,200):'',tecnica:s(x.tecnica,200)})),ejemplo:!!e.ejemplo}));
 return{layout_id:s(o.layout_id,40)||'plano',version:N(o.version,1,1e6,1),rubro:VG(),ejemplo:false,propio:true,sig:'',grid:g,zonas,elementos:el};}
function importar(t){if(!canEd())return;let p;try{p=limpiar(JSON.parse(t));}catch(e){toast('Ese archivo no es un plano válido',1);return;}draft();snapshot();const de=DR._de;DR=Object.assign(p,{_de:de});SELID=null;audit('GYM_MAPA_IMPORTAR',p.elementos.length+' elementos');$$('#modal-root .ov').forEach(o=>o.remove());rerender();toast('Plano importado: guardá para confirmar');}
window.gMapaImportar=importar;

/* ---------- etiquetas QR / NFC (A4) ---------- */
const urlEst=c=>{let b='';try{b=typeof gAppBase==='function'?gAppBase():'socio.html';}catch(e){b='socio.html';}return b.split('#')[0].split('?')[0]+'?estacion='+encodeURIComponent(c);};
function etiquetasHTML(L){const E=L.elementos.filter(e=>e.tag&&e.tag.codigo_qr);const nm=esc((S.tenant&&S.tenant.name)||'Mi Gimnasio');
 return`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Etiquetas QR / NFC · ${nm}</title><style>@page{size:A4;margin:10mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;margin:0;color:#111}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm}.c{border:1px dashed #999;border-radius:4mm;padding:4mm;text-align:center;break-inside:avoid;height:84mm;display:flex;flex-direction:column;align-items:center;justify-content:center}
.c svg{width:44mm;height:44mm}.n{font-weight:800;font-size:13pt;margin:2mm 0 1mm}.k{font:700 11pt ui-monospace,Menlo,monospace}.f{font-size:7.5pt;color:#444;margin-top:1.5mm}.u{font-size:6pt;color:#666;margin-top:1mm;overflow-wrap:anywhere}.b{background:#c6f135;color:#111;border-radius:2mm;padding:.6mm 2.5mm;font-weight:800;font-size:8pt;margin-bottom:2mm}</style></head>
<body><div class="g">${E.map(e=>`<div class="c"><div class="b">${nm}</div>${QR.svg(urlEst(e.tag.codigo_qr),3,2)}<div class="n">${esc(e.nombre)}</div><div class="k">${esc(e.tag.codigo_qr)}</div><div class="f">${e.tag.nfc_id?'NFC '+esc(e.tag.nfc_id)+' · ':''}Escaneá con la cámara o acercá el celular</div><div class="u">${esc(urlEst(e.tag.codigo_qr))}</div></div>`).join('')}</div></body></html>`;}
window.gMapaEtiquetasHTML=()=>etiquetasHTML(cur());
A.gmpTags=()=>{if(!canEd())return;const L=cur(),E=L.elementos,sin=E.filter(e=>['maquina','sector','cancha','salon','acceso'].includes(e.tipo)&&!(e.tag&&e.tag.codigo_qr));
 modal('QR / NFC de las estaciones',`<p class="sm">Cada etiqueta abre la app del socio en esa estación (<code>?estacion=CÓDIGO</code>). Para NFC grabá en el tag el mismo enlace o anotá su número de serie en «NFC».</p>
 <div class="tw"><table><thead><tr><th>Elemento</th><th>QR</th><th>NFC</th></tr></thead><tbody>${E.map(e=>`<tr><td>${esc(e.nombre)}</td><td>${esc((e.tag&&e.tag.codigo_qr)||'—')}</td><td>${esc((e.tag&&e.tag.nfc_id)||'—')}</td></tr>`).join('')}</tbody></table></div>
 <div class="gmp-row" style="margin-top:.6rem">${sin.length?`<button class="btn" data-act="gmpGen">Generar ${sin.length} código(s) faltante(s)</button>`:''}<button class="btn gold" data-act="gmpPrint">Imprimir etiquetas A4</button><button class="btn" data-act="gmpDesc">Descargar etiquetas</button></div>`,{ok:false,cancelText:'Cerrar'});};
A.gmpGen=()=>{const L=cur();snapshot();const P0={maquina:'M',sector:'S',cancha:'CN',salon:'SA',acceso:'ACC'};const used=new Set(L.elementos.map(e=>e.tag&&e.tag.codigo_qr).filter(Boolean));
 L.elementos.forEach(e=>{if(!P0[e.tipo]||(e.tag&&e.tag.codigo_qr))return;let i=1,c;do{c='VB-GYM-'+P0[e.tipo]+String(i++).padStart(2,'0');}while(used.has(c));used.add(c);e.tag=Object.assign({nfc_id:''},e.tag,{codigo_qr:c});});
 $$('#modal-root .ov').forEach(o=>o.remove());A.gmpTags();paintSide();toast('Códigos generados: guardá el plano para confirmar');};
A.gmpPrint=()=>{const h=etiquetasHTML(cur()),w=window.open('','_blank');if(!w){toast('Permití las ventanas emergentes para imprimir, o usá «Descargar etiquetas»',1);return;}w.document.write(h);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch(e){}},400);audit('GYM_MAPA_ETIQUETAS','Impresión A4');};
A.gmpDesc=()=>{const b=new Blob([etiquetasHTML(cur())],{type:'text/html'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='etiquetas-qr-nfc.html';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);audit('GYM_MAPA_ETIQUETAS','Descarga');};
A.gmpQr=el=>{const e=cur().elementos.find(x=>x.id===el.dataset.id);if(!e||!e.tag.codigo_qr)return;const u=urlEst(e.tag.codigo_qr);modal('QR · '+e.nombre,`<div style="width:240px;height:240px;margin:0 auto;background:#fff;padding:8px;border-radius:10px">${QR.svg(u,4,2)}</div><p class="sm mut" style="text-align:center">${esc(e.tag.codigo_qr)}${e.tag.nfc_id?' · NFC '+esc(e.tag.nfc_id):''}</p>`,{ok:false,cancelText:'Cerrar'});};
document.addEventListener('change',ev=>{const x=ev.target;if(!x)return;
 if(x.id==='gmp-snap'){SNAP=+x.value===1?1:.5;VIS&&VIS.snap(SNAP/cuantoM(cur()));}
 else if(x.id==='gmp-q'&&x.value)sel(x.value,true);
 else if(x.id==='gp-mapa'){MP().on=x.checked;audit('GYM_MAPA_MODULO',x.checked?'Mapa del local prendido':'Mapa del local apagado');save();try{rerender();}catch(e){}}});

/* ---------- Configuración › Rubro y módulos: prender / apagar ---------- */
if(typeof window.gProCfg==='function'){const o=window.gProCfg;window.gProCfg=function(){const h=o.apply(this,arguments);const on=!(S.gym&&S.gym.mapa&&S.gym.mapa.on===false);
 return h.replace('<div class="grid g3" style="margin-top:.6rem">','<div class="grid g3" style="margin-top:.6rem"><label class="row" style="gap:.4rem"><input type="checkbox" id="gp-mapa"'+(on?' checked':'')+'> Mapa del local (2D/3D, QR y NFC)</label>');};}

/* ---------- barra lateral, molde de la demo, Resumen ---------- */
try{window.VB_CAPA_PANTALLAS=(window.VB_CAPA_PANTALLAS||[]).concat(['gmapa']);}catch(e){}
try{const M=UX_GROUPS.gym||null,sec=(typeof UX_SEC_OF!=='undefined'&&UX_SEC_OF.ginicio)||GW().g;if(M&&!M.items.some(i=>i[0]==='gmapa'))M.items.push(['gmapa','Mapa del local']);UX_SEC_OF.gmapa=sec;
 if(!NAV.some(x=>x[0]==='gmapa'))NAV.push(['gmapa',sec]);if(!UX_COMPACT_OK.includes('gmapa'))UX_COMPACT_OK.push('gmapa');
 UX_DESC.gmapa='El plano del local en 2D y 3D: máquinas, sectores, canchas y salones con su estado, QR y NFC. El socio escanea y ve qué hacer en cada estación.';
 if(window.VB_EMO)window.VB_EMO.gmapa='🗺️';}catch(e){}
try{if(typeof gymSplit==='function')gymSplit();}catch(e){}

/* ---------- app del socio: el enlace lleva el plano compacto ---------- */
function compacto(){const L=plano(),g=L.grid;
 return{g:[g.cell_meters,g.width_cells,g.height_cells],z:L.zonas.map(z=>[z.id,z.nombre,z.color]),
  e:L.elementos.map(e=>{const x={};if(e.tipo==='cancha'){const n=nextCn(e);x.cn=e.vinculo||'';x.nx=n?fdia(n.date)+' '+n.time+' · reservada':'';x.lb=libresCn(e);}
   if(e.tipo==='salon'){x.cl=(e.clases||[]).slice(0,12);const n=nextCls(e);if(n)x.nx=n.c.name+' · '+fdia(n.d)+' '+n.c.time+' · '+n.used+'/'+n.cap;}
   const a=estOf(e)==='mantenimiento'?altOf(L,e):null;if(a)x.alt=a.id;
   return[e.id,e.tipo,e.nombre,e.zona_id,e.x,e.y,e.w,e.h,+e.rot||0,estOf(e)==='mantenimiento'?1:0,(e.tag&&e.tag.codigo_qr)||'',(e.tag&&e.tag.nfc_id)||'',ejOf(e).map(j=>[j.nombre,j.series,j.reps,j.kg,j.descanso,j.video||'',j.tecnica||'']),x];})};}
window.gMapaCompacto=compacto;
if(typeof gAppPayload==='function'){const o=gAppPayload;gAppPayload=function(){const r=o.apply(this,arguments);try{if(MP().on!==false)r.mp=compacto();}catch(e){console.warn('mapa',e);}return r;};}
window.gMapa={MP,plano,draft,estOf,ejOf,altOf,overlaps:()=>VBMapaVisor.overlaps(cur()),visor:()=>VIS,sel:id=>sel(id,true),seed};
})();
