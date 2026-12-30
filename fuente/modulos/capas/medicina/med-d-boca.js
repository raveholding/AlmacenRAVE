/* ===== med-d · BOCA 3D (Odontología) · 30/12/2026 =====
   · Modelo: boca general con los colores del odontograma, el implante del presupuesto y su colocación animada. Para explicar; no diagnostica.
   · Boca del paciente: el archivo del escáner intraoral (STL, PLY u OBJ). Se aliviana y se guarda en ESTE equipo (IndexedDB); no se manda a ningún lado.
   El motor (boca3d.js, ~870 KB) se baja recién al abrir el 3D. Fuente del motor: tools/boca3d. Dientes y encías: BodyParts3D, CC BY 4.0. */
(function(){if(!window.MDV)return;const{hc,ST,nm,custOf,RK,inom,td,dmyX}=window.MDV;
const V=()=>window.MDVOZ||{},ES={c:'caries',r:'restauración',i:'prestación indicada',h:'realizada'},CA={O:'oclusal',V:'vestibular',L:'lingual o palatina',M:'mesial',D:'distal'};
const NOM=['','incisivo central','incisivo lateral','canino','primer premolar','segundo premolar','primer molar','segundo molar','muela de juicio'],LAD=['','superior derecho','superior izquierdo','inferior izquierdo','inferior derecho'];
const nombre=p=>{const n=+p[1],l=LAD[+p[0]]||'';return NOM[n]+' '+(n===8?l.replace('derecho','derecha').replace('izquierdo','izquierda'):l);};
/* ---------- motor ---------- */
const base=()=>{const p=location.pathname;return location.origin+(/\/$|\.html?$/.test(p)?p.replace(/[^/]*$/,''):p+'/');};
const url=()=>base()+'boca3d.js?v=11';let cargando=null;
const motor=()=>window.BOCA3D?Promise.resolve():cargando||(cargando=new Promise((ok,no)=>{const s=document.createElement('script');s.src=url();s.onload=()=>window.BOCA3D?ok():no();s.onerror=()=>{cargando=null;no();};document.head.appendChild(s);}));
/* ---------- escaneos en este equipo ---------- */
const db=()=>new Promise((ok,no)=>{const q=indexedDB.open('vb-boca3d',1);q.onupgradeneeded=()=>q.result.createObjectStore('m');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
const K=cid=>((window.RAVE_BUILD||{}).db||location.pathname)+'|'+cid;
const op=async(m,...a)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('m',m==='get'?'readonly':'readwrite'),r=t.objectStore('m')[m](...a);t.oncomplete=()=>{d.close();ok(r.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};});};
/* ---------- estado ---------- */
const B=window.MDB3={cid:'',eng:null,host:null,esc:null,url,motor,op,K,on:false};
/* odontograma + implantes y coronas del presupuesto y del plan */
function odo(cid){const h=hc(cid),v=V(),d=v.cust===cid&&v.dr&&v.dr[cid],o=JSON.parse(JSON.stringify(Object.assign({},h.odo,d?d.odo:{})));const its=(d?d.items:[]).concat(...(ST().planes||[]).filter(p=>p.cust===cid).map(p=>p.items));its.forEach(i=>{if(!i.pieza)return;const n=inom(i),x=o[i.pieza]=o[i.pieza]||{f:{},t:''};if(/implante/i.test(n))x.t='imp';else if(/corona/i.test(n)&&x.t!=='imp')x.t='cor';});return o;}
const dice=(o,p)=>{const x=o[p];if(!x||(!x.t&&!Object.keys(x.f||{}).length))return'sin nada marcado';if(x.t)return{aus:'ausente',ext:'extracción indicada',imp:'implante',cor:'corona'}[x.t];return Object.entries(x.f).map(([f,e])=>ES[e]+' '+CA[f]).join(', ');};
const $h=s=>B.host.querySelector(s),chip=t=>{$h('.b3-chip').textContent=t;};
const PASOS=[[.37,'1. El implante entra en el hueso'],[.53,'2. Se apoya el pilar'],[.82,'3. El tornillo fija el pilar'],[1.01,'4. Se coloca la corona']];
function crearHost(){const b=(k,t,x)=>`<button type="button" class="btn sm" data-b3="${k}" ${x||''}>${t}</button>`,h=document.createElement('div');h.className='b3';h.innerHTML=`<div class="b3-t">${b('modelo','Modelo')}${b('paciente','Boca del paciente')}</div>
 <div class="b3-e"><div class="b3-l"></div><p class="b3-c">Preparando la boca…</p><span class="b3-chip"></span><div class="b3-z">${b('mas','+','aria-label="Acercar"')}${b('menos','−','aria-label="Alejar"')}</div></div>
 <div class="b3-v" data-p="boca"><div class="b3-f">${[['frente','Frente'],['derecha','Derecha'],['izquierda','Izquierda'],['arriba','Arcada superior'],['abajo','Arcada inferior']].map(([k,t])=>b('vista',t,`data-v="${k}"`)).join('')}</div>
 <div class="b3-r"><label>Abrir la boca<input type="range" min="0" max="100" value="35" data-b3r="ab"></label><label class="b3-sm">Ver las raíces<input type="range" min="0" max="100" value="0" data-b3r="en"></label></div>
 <div class="b3-f b3-sm">${b('implante','▶ Ver cómo se coloca un implante')}</div>
 <div class="b3-sp"><div class="b3-f"><label class="btn sm">📤 Arcada superior<input type="file" accept=".stl,.ply,.obj" data-b3f="sup" hidden></label><label class="btn sm">📤 Arcada inferior<input type="file" accept=".stl,.ply,.obj" data-b3f="inf" hidden></label><label class="btn sm">📤 Las dos juntas<input type="file" accept=".stl,.ply,.obj" data-b3f="" multiple hidden></label>${IS_CLIENT?'':b('ejemplo','Probar con un escaneo de ejemplo')}</div>
 <div class="b3-f b3-si">${b('vuelta','Dar vuelta')}${b('girar','Girar')}${b('tumbar','Parar o acostar')}${b('borrar','Quitar el escaneo')}</div><p class="sm mut b3-inf"></p></div></div>
 <div class="b3-v" data-p="implante"><div class="b3-pl">${b('play','Pausar')}<input type="range" min="0" max="1000" value="0" data-b3r="t" aria-label="Avance"></div><div class="b3-f">${b('corte','Ver por dentro o entero')}${b('volver','Volver a la boca')}</div></div>
 <p class="sm mut b3-cr">Modelo general para explicar: no es la boca del paciente ni sirve para diagnosticar. Dientes y encías: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, adaptados.</p>`;
 h.addEventListener('click',e=>{const x=e.target.closest('[data-b3]');if(!x||!B.eng)return;e.stopPropagation();const k=x.dataset.b3;if(k==='mas')B.eng.acercar(1.25);else if(k==='menos')B.eng.acercar(.8);else if(k==='vista')B.vista(x.dataset.v);else if(k==='modelo'||k==='volver')B.modelo(k==='volver');else if(k==='paciente')B.paciente();else if(k==='implante')B.implante();else if(k==='play')B.jugar(!B.eng.estado.jug);else if(k==='corte')B.eng.corte(B.eng.estado.corte===false);else if(k==='ejemplo'){const r=BOCA3D.escaneo.ejemplo();r.m.sup.n=r.m.inf.n='Escaneo de ejemplo';guardar(r);}else if(k==='borrar')quitar();else if(['vuelta','girar','tumbar'].includes(k)&&B.esc){B.esc.t=BOCA3D.escaneo.girar(B.esc.t,k);guardar(B.esc,true);}});
 h.addEventListener('input',e=>{const k=e.target.dataset.b3r,v=+e.target.value;if(!k||!B.eng)return;if(k==='ab')B.eng.abrir(v/100);if(k==='en')B.eng.encia(1-v/100*.92);if(k==='t'){B.eng.ir(v/1000);avance(v/1000,false);}});
 h.addEventListener('change',async e=>{const f=e.target;if(f.dataset.b3f===undefined||!f.files||!f.files.length)return;const L=[...f.files],arc=f.dataset.b3f;if(!arc&&L.length>2){f.value='';return toast('Elegí un archivo por arcada: dos como máximo.',1);}chip('Leyendo el escaneo…');try{await new Promise(r=>setTimeout(r,40));const r=await BOCA3D.escaneo.importar(L,arc,B.esc);Object.values(r.m).forEach(m=>{m.d=m.d||td();});await guardar(r);toast('Escaneo cargado. Si quedó torcido, acomodalo con los botones.');}catch(x){toast(x.message||'No se pudo leer el archivo.',1);pinta();}f.value='';});return h;}
async function guardar(r,quieto){const cid=B.cid;B.esc=r;B.eng.escaneo(r);const h=hc(cid);h.b3={};for(const k in r.m)h.b3[k]={n:r.m[k].n||'',d:r.m[k].d||(r.m[k].d=td()),t:Math.round(r.m[k].i.length/3)};if(!quieto){B.eng.modo('paciente');audit('BOCA_3D_ESCANEO',nm(custOf(cid)));}save();pinta();try{await op('put',r,K(cid));}catch(x){toast('Se ve, pero no se pudo guardar en este equipo (sin espacio o navegación privada).',1);}}
async function quitar(){const cid=B.cid;if(!confirm2('¿Quitar el escaneo de '+nm(custOf(cid))+' de este equipo?'))return;delete hc(cid).b3;B.esc=null;B.eng.escaneo(null);save();try{await op('delete',K(cid));}catch(x){}audit('BOCA_3D_QUITAR',nm(custOf(cid)));pinta();}
/* confirmar sin ventanas del navegador: segundo toque en 4 s */
let cf=0;const confirm2=t=>{if(now()-cf<4000){cf=0;return true;}cf=now();toast(t+' Tocá de nuevo para confirmar.');return false;};
function pinta(){if(!B.host||!B.eng)return;const m=B.eng.estado.modo,p=m==='paciente',hay=!!B.esc,h=B.cid&&hc(B.cid);B.host.dataset.m=m;B.host.classList.toggle('hay',hay);const on=(s,v)=>B.host.querySelectorAll(s).forEach(x=>x.setAttribute('aria-pressed',String(v(x))));on('[data-b3=modelo]',()=>!p);on('[data-b3=paciente]',()=>p);on('[data-b3=vista]',x=>x.dataset.v===B.eng.estado.vista);
 const s=B.eng.estado.sel;chip(m==='implante'?'':p?(hay?'Escaneo de '+nm(custOf(B.cid)):'Todavía sin escaneo'):s?s+' · '+nombre(s)+': '+dice(odo(B.cid),s):'Tocá un diente');
 if(p){const i=$h('.b3-inf'),r=h&&h.b3;i.textContent=hay?Object.entries(B.esc.m).map(([k,x])=>(k==='sup'?'Superior':'Inferior')+': '+(x.n||'')+(x.d?' · '+dmyX(x.d):'')).join(' | ')+'. Guardado en este equipo.':r&&Object.keys(r).length?'El escaneo de este paciente se cargó en otro equipo. Abrilo ahí o volvé a subir el archivo.':'Subí el archivo que exporta el escáner intraoral (STL, PLY u OBJ). Lo acomoda solo y queda en este equipo.';}}
function avance(t,j){const i=PASOS.findIndex(p=>t<p[0]);chip(PASOS[i][1]);$h('[data-b3r=t]').value=Math.round(t*1000);$h('[data-b3=play]').textContent=j?'Pausar':t>=1?'Repetir':'Reproducir';}
/* ---------- acciones (botones y voz) ---------- */
let cola=[];const con=f=>{if(B.eng)f();else cola.push(f);};
B.vista=k=>con(()=>{if(B.eng.estado.modo==='implante')B.eng.modo('boca');B.eng.vista(k);pinta();});
B.modelo=vuelve=>con(()=>{const id=B.eng.estado.imId,de=B.eng.estado.modo;B.eng.modo('boca');if(vuelve&&de==='implante'&&id){B.eng.foco(id);B.encia(.22);}else B.eng.vista('frente');pinta();});
B.paciente=()=>con(()=>{B.eng.modo('paciente');pinta();});
B.foco=p=>con(()=>{if(B.eng.estado.modo!=='boca')B.eng.modo('boca');B.eng.pintar(odo(B.cid));B.eng.foco(p);pinta();});
B.implante=p=>con(()=>{const o=odo(B.cid),s=B.eng.estado.sel,id=p||(o[s]&&o[s].t==='imp'&&s)||Object.keys(o).find(k=>o[k].t==='imp')||s||'36';B.eng.modo('implante',id);B.eng.jugar(true);pinta();avance(0,true);});
B.jugar=on=>con(()=>{B.eng.jugar(on);avance(B.eng.estado.t,on);});
B.encia=v=>con(()=>{B.eng.encia(v);$h('[data-b3r=en]').value=Math.round((1-v)/.92*100);});
B.abrir=v=>con(()=>{B.eng.abrir(v);$h('[data-b3r=ab]').value=v*100;});
B.zoom=f=>con(()=>B.eng.acercar(f));B.modo=()=>B.eng?B.eng.estado.modo:'boca';B.resumen=()=>B.eng&&B.eng.resumen();
/* ---------- montar en una pantalla ---------- */
B.montar=async(el,cid)=>{if(!el)return;if(!B.host)B.host=crearHost();el.appendChild(B.host);const otro=B.cid!==cid;B.cid=cid;if(B.eng){B.eng.pintar(odo(cid));if(!otro){B.eng.estado.sucio=true;pinta();return;}}
 try{await motor();}catch(x){$h('.b3-c').textContent='No se pudo bajar el 3D. Hace falta internet la primera vez.';return;}
 if(!B.eng){try{B.eng=BOCA3D.crear($h('.b3-l'),{odo:odo(B.cid),gira:true,alElegir:p=>{const v=V();if(v.cust===B.cid){v.sel=p;v.pz=p;v.pzt=now();v.tv='b3';}pinta();},alAvanzar:avance});}catch(x){$h('.b3-c').textContent='Este equipo no puede mostrar 3D. Usá el odontograma.';return;}$h('.b3-c').remove();}
 if(otro){B.esc=null;B.eng.escaneo(null);if(B.eng.estado.modo!=='boca')B.eng.modo('boca');B.eng.pintar(odo(cid));B.eng.vista('frente');B.eng.estado.gira=true;B.encia(1);B.eng.abrir(.35);try{const r=await op('get',K(cid));if(r&&B.cid===cid){B.esc=r;B.eng.escaneo(r);}}catch(x){}}
 const c=cola;cola=[];c.forEach(f=>f());pinta();};
B.modal=cid=>{const w=modal('Boca 3D · '+nm(custOf(cid)),'<div class="b3-m"></div>',{wide:true,ok:false,cancelText:'Cerrar'});B.montar(w.querySelector('.b3-m'),cid);return w;};
/* bloque del asistente: se abre a pedido */
B.bloque=()=>B.on?'<div id="mv-b3"></div><button type="button" class="btn sm" data-act="mvB3" style="margin-top:.5rem">Cerrar el 3D</button>':'<p class="sm mut">Mostrale al paciente su odontograma en 3D, cómo se coloca un implante o el escaneo de su propia boca.</p><button type="button" class="btn gold" data-act="mvB3">🦷 Ver la boca en 3D</button>';
A.mvB3=()=>{B.on=!B.on;V().tv=B.on?'b3':'odo';rerender();};
B.enlazar=()=>{const e=$('#mv-b3');if(e&&V().cust)B.montar(e,V().cust);};
/* ---------- voz ---------- */
B.voz=(t,pz,HZ)=>{const v=V(),r=m=>({ok:true,lee:true,b3:true,msg:m}),abre=()=>{B.on=true;v.tv='b3';},ver=/\b(ver|a ver|mostra\w*|abri\w*|pone\w*|explica\w*|ensena\w*|anima\w*|como)\b/.test(t),en3=v.tv==='b3'&&B.on;
 const d3=/\b3 ?d\b|\btres d\b|tridimension/.test(t)||(/\b(boca|odontograma|dientes?|dentadura|modelo|implante)\b.*\b3 de$/.test(t)),z=pz[0];
 if(/\b(escaneo|escaneado|escaner)\b/.test(t)&&(ver||/^(el |la )?(escaneo|boca escaneada)/.test(t))||(en3&&/\bboca del paciente\b/.test(t))){abre();B.paciente();return r(hc(v.cust).b3?'En pantalla: el escaneo del paciente.':'Este paciente todavía no tiene un escaneo. Subilo con los botones.');}
 if((d3||en3||/\bcomo se (coloca|pone)\b/.test(t))&&/\bimplante\b/.test(t)&&(ver||d3)&&!/presupuest|\bmil\b|precio|hacer|falta/.test(t)){abre();B.implante(z);return r('En pantalla: cómo se coloca el implante.');}
 if(d3&&!/presupuest|turno|receta/.test(t)){abre();if(z)B.foco(z);else B.modelo();return r(z?'En 3D: la pieza '+z+'.':'En pantalla: la boca en 3D.');}
 if(!en3)return null;
 if(z&&ver&&!HZ.test(t)){B.foco(z);return r('Pieza '+z+', '+nombre(z)+': '+dice(odo(v.cust),z)+'.');}
 if(z&&/^(?:zoom|acerca\w*|agranda\w*|enfoca\w*|anda)\b/.test(t)&&!HZ.test(t)){B.foco(z);return r('Pieza '+z+'.');}
 if(/\b(raiz|raices)\b|\b(saca|sacar|sin|quita|quitar|transparente)\b.*\bencias?\b|\bencias?\b.*transparente/.test(t)){const no=/\b(sin|saca|sacar|oculta\w*|tapa\w*|quita\w*)\b.*\b(raiz|raices)\b/.test(t);B.encia(no?1:.2);return r(no?'Con la encía.':'Se ven las raíces.');}
 if(/^(?:con|pone\w*|volve\w* a poner|mostra\w*) (?:la )?encias?\b/.test(t)){B.encia(1);return r('Con la encía.');}
 if(/\b(abri|abrir|abrile|abrila|abierta)\b.*\bboca\b|^boca abierta$/.test(t)){B.abrir(.75);return r('Boca abierta.');}if(/\b(cerra|cerrar|cerrale|cerrada)\b.*\bboca\b|^boca cerrada$/.test(t)){B.abrir(0);return r('Boca cerrada.');}
 if(/^(?:pausa|pausala|para|parala|frena\w*)(?: (?:la )?animacion| el implante)?$/.test(t)&&B.modo()==='implante'){B.jugar(false);return r('En pausa.');}if(/^(?:segui|seguir|continua\w*|reproduci\w*|play|dale|de nuevo|otra vez|repeti\w*)$/.test(t)&&B.modo()==='implante'){B.jugar(true);return r('Ahí va.');}
 if(/^(?:volve\w*|volver)\b.*\b(boca|modelo|atras)\b|^volve$/.test(t)){B.modelo(true);return r('En pantalla: la boca.');}
 const vi=[[/\b(arcada|parte|dientes|los)? ?(superior|superiores|de arriba)\b/,'arriba','la arcada superior'],[/\b(arcada|parte|dientes|los)? ?(inferior|inferiores|de abajo)\b/,'abajo','la arcada inferior'],[/\b(de |del )?frente\b/,'frente','de frente'],[/\b(lado )?derech[oa]\b/,'derecha','el lado derecho'],[/\b(lado )?izquierd[oa]\b/,'izquierda','el lado izquierdo']].find(x=>x[0].test(t));
 if(vi&&t.split(' ').length<8&&!HZ.test(t)){B.vista(vi[1]);return r('En pantalla: '+vi[2]+'.');}
 if(/^(?:mas )?(?:agranda\w*|acerca\w*|zoom|mas grande|mas cerca|mas zoom)\b/.test(t)){B.zoom(1.3);return r('Más cerca.');}if(/^(?:achica\w*|aleja\w*|mas chic[oa]|mas lejos)\b/.test(t)){B.zoom(.75);return r('Más lejos.');}
 if(/^(?:toda|completa|entera|toda la boca|boca completa|ver toda)$/.test(t)){B.vista('frente');return r('La boca completa.');}
 return null;};
{const s=document.createElement('style');s.textContent=`.b3{display:grid;gap:.6rem}.b3-t{display:flex;gap:.4rem}.b3-t .btn,.b3-f .btn{flex:none}.b3 [aria-pressed=true]{background:var(--gold);border-color:var(--gold);color:#fff}.b3-e{position:relative;height:clamp(300px,52vh,520px);border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 35%,#c4e3e6 0,#8fc3cb 60%,#6ba9b4 100%)}.b3-l{position:absolute;inset:0}.b3-c{position:absolute;inset:0;display:grid;place-items:center;margin:0;color:#0b3c49;font-weight:600;text-align:center;padding:1rem}.b3-chip{position:absolute;left:10px;top:10px;max-width:calc(100% - 74px);background:rgba(255,255,255,.93);color:#12262b;border-radius:10px;padding:.35rem .7rem;font-weight:600;font-size:.86rem}.b3-chip:empty{display:none}.b3-z{position:absolute;right:10px;top:10px;display:grid;gap:.4rem}.b3-z .btn{width:44px;height:44px;padding:0;font-size:1.2rem;background:rgba(255,255,255,.93);color:#12262b;border:0}.b3-v{display:grid;gap:.6rem}.b3-f{display:flex;gap:.4rem;flex-wrap:wrap}.b3-r{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.3rem 1rem}.b3-r label{font-size:.85rem;margin:0}.b3 input[type=range]{width:100%;height:30px;padding:0;margin:0;accent-color:var(--gold);border:0;background:none;display:block}.b3-pl{display:flex;gap:.7rem;align-items:center}.b3-pl .btn{flex:none;min-width:104px}.b3 p{margin:0}.b3[data-m=implante] [data-p=boca],.b3:not([data-m=implante]) [data-p=implante],.b3[data-m=paciente] .b3-sm,.b3:not([data-m=paciente]) .b3-sp,.b3[data-m=paciente] .b3-cr,.b3:not(.hay) .b3-si{display:none}.b3-sp{display:grid;gap:.6rem}.b3-f label.btn{display:inline-flex;align-items:center;margin:0;cursor:pointer}`;document.head.appendChild(s);}
})();
