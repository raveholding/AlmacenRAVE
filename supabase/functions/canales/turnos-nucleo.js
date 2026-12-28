// GENERADO por tools/turnos-sync.sh desde p81-habla.js y p82-turnos-nucleo.js. No editar acá.
/* ===== VOZ (V29.13) · texto hablado o escrito → números, fechas, horas e importes. No conoce el rubro.
   Lo usan «Manos libres» (capa medicina) y «Turnos por WhatsApp» (p82), y también corre en el servidor
   (supabase/functions/canales/turnos-nucleo.js, que se genera con tools/turnos-sync.sh). Funciones puras. ===== */
const VOZ=(function(){
const fold=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const U={cero:0,un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiun:21,veintiuno:21,veintiuna:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29},
 D={treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90},C={cien:100,ciento:100,doscientos:200,trescientos:300,cuatrocientos:400,quinientos:500,seiscientos:600,setecientos:700,ochocientos:800,novecientos:900};
/* «treinta y seis» → 36 · «ciento veinte mil» → 120000 · «35 mil» → 35000 · «35.000» → 35000. «un», «una» sueltos quedan como palabra */
function num(t){let s=fold(t).replace(/\$/g,' ').replace(/\b(\d{1,3})((?:\.\d{3})+)\b/g,(m,a,b)=>a+b.replace(/\./g,'')).replace(/(\d),(\d)/g,'$1.$2').replace(/[¿?¡!;:"«»()]/g,' ').replace(/[,.](?=\s|$)/g,' , ');
 const T=s.split(/\s+/).filter(Boolean),out=[];let i=0;
 while(i<T.length){let tot=0,cur=0,ok=false,j=i,last='';
  for(;j<T.length;j++){const w=T[j];if(w in C&&!(last&&last!=='mil'&&last!=='M')){cur+=C[w];last='C';ok=true;}
   else if(w in D&&!['D','U','N'].includes(last)){cur+=D[w];last='D';ok=true;}
   else if(w==='y'&&last==='D'&&U[T[j+1]]>0&&U[T[j+1]]<10){cur+=U[T[++j]];last='U';}
   else if(w in U&&!['D','U','N'].includes(last)){if(U[w]===1&&w!=='veintiun'&&!ok&&!/^(mil|millon)/.test(T[j+1]||''))break;cur+=U[w];last='U';ok=true;}
   else if(/^\d+(\.\d+)?$/.test(w)&&!ok){cur=+w;last='N';ok=true;}
   else if(w==='mil'&&last!=='mil'){tot+=(cur||1)*1000;cur=0;last='mil';ok=true;}
   else if(/^mill(on|ones)$/.test(w)&&ok){tot+=(cur||1)*1e6;cur=0;last='M';}
   else break;}
  if(ok&&j>i){out.push(String(Math.round((tot+cur)*100)/100));i=j;}else out.push(T[i++]);}
 return out.join(' ');}
const DS=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'],MS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/* texto ya pasado por num() → 'AAAA-MM-DD' o '' */
function fecha(t,base){const b=new Date(base),d=new Date(b.getFullYear(),b.getMonth(),b.getDate(),12);let m;const mas=n=>{d.setDate(d.getDate()+n);return key(d);};
 /* «el viernes de la semana que viene» → el de la próxima semana, no el de ésta */
 if(/\b(?:semana (?:que viene|proxima|siguiente)|proxima semana)\b/.test(t)&&(m=t.match(new RegExp('\\b('+DS.join('|')+')\\b'))))return mas(((8-(d.getDay()||7))+((DS.indexOf(m[1])+6)%7)));
 if((m=t.match(/\b(?:en|dentro de) (\d+|una?) (dia|semana|mes)(?:e?s)?\b/))){const n=/^una?$/.test(m[1])?1:+m[1];if(m[2]==='mes'){d.setMonth(d.getMonth()+n);return key(d);}return mas(n*(m[2]==='semana'?7:1));}
 if(/\bpasado manana\b/.test(t))return mas(2);if(/\bmanana\b/.test(t.replace(/\b(?:de|por|a) la manana\b|\bhasta manana\b/g,'')))return mas(1);if(/\bhoy\b/.test(t))return key(d);
 if((m=t.match(new RegExp('\\b(\\d{1,2}) de ('+MS.join('|')+')\\b')))){const y=new Date(b.getFullYear(),MS.indexOf(m[2]),+m[1],12);if(y<d)y.setFullYear(y.getFullYear()+1);return key(y);}
 if((m=t.match(new RegExp('\\b('+DS.join('|')+')\\b')))){let n=(DS.indexOf(m[1])-d.getDay()+7)%7||7;return mas(n);}
 if((m=t.match(/\b(?:el|dia) (\d{1,2})\b(?! ?(?:y|:|de))/))&&+m[1]>=1&&+m[1]<=31){const y=new Date(b.getFullYear(),b.getMonth(),+m[1],12);if(y<d)y.setMonth(y.getMonth()+1);return key(y);}
 return '';}
/* «a las 4 y cuarto», «16 30», «5 menos cuarto» → minutos; antes de abrir se entiende de la tarde */
function hora(t,abre){t=t.replace(/\b(a|para) la una\b/g,'$1 la 1').replace(/\b(?:para|tipo|sobre|como|eso de|cerca de)(?: a)? (las? \d)/g,'a $1').replace(/\bp ?\.? ?,? ?m\b/g,'de la tarde').replace(/\ba ?\.? ?,? ?m\b/g,'de la manana');const m=t.match(/\ba las? (\d{1,2})(?: ?(?::|y) ?(\d{1,2}|media|cuarto)|[ .](\d{2})\b| menos (cuarto|\d{1,2}))?/)||t.match(/\b(\d{1,2}):(\d{2})\b/);if(!m)return null;let h=+m[1],x=m[2]||m[3]||'',q=x==='media'?30:x==='cuarto'?15:+x||0;if(m[4])q=-(m[4]==='cuarto'?15:+m[4]);let r=h*60+q;if(h>23||q>59)return null;if((/de la (tarde|noche)/.test(t)||(!/de la manana/.test(t)&&r<abre))&&h<12)r+=720;return r;}
return{fold,num,fecha,hora};})();
/* ===== TWN · turnos por mensaje, NÚCLEO COMPARTIDO (V29.13) =====
   El mismo código corre en el sistema (p83) y en el servidor (supabase/functions/canales). Por reglas, sin IA y sin costo. Funciones puras:
   paso(foto, sesion, texto, quien) → {ok, msg, ses, acc, persona}
     ok=false  el mensaje no es de turnos: que siga el asistente o una persona.
     acc       {k:'alta'|'cambio'|'baja'|'conf', id, tid, …}: quien llama la aplica en la agenda real ANTES de mandar msg; si el lugar se ocupó, usa falla().
   foto = lo que se puede ofrecer (sin nombres ni teléfonos): servicios, profesionales, horario, lugares ocupados.
   Hora de Argentina siempre (UTC−3), corra donde corra. */
const TWN=(function(){
const fold=s=>VOZ.fold(s).replace(/[^a-z0-9ñ:.,$+/ -]/g,' ').replace(/\s+/g,' ').trim();
const DS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const p2=n=>String(n).padStart(2,'0'),hm=t=>p2(Math.floor(t/60))+':'+p2(t%60);
const reloj=ms=>{const s=new Date(ms-108e5).toISOString();return{day:s.slice(0,10),min:+s.slice(11,13)*60+ +s.slice(14,16)};};
const med=d=>new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),12);
const dow=d=>med(d).getDay();
const mas=(d,n)=>{const x=med(d);x.setDate(x.getDate()+n);return x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate());};
const dif=(a,b)=>Math.round((med(b)-med(a))/864e5);
const dl=(d,w)=>{const n=dif(w.day,d);return(n===0?'hoy ':n===1?'mañana ':'')+DS[dow(d)]+' '+(+d.slice(8))+'/'+(+d.slice(5,7));};
const plata=c=>'$ '+String(Math.round(c/100)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
/* huella corta del teléfono (con el comercio como sal): para reconocer los turnos propios sin publicar el número */
function clave(tel,sal){const d=String(tel||'').replace(/\D/g,'').slice(-10);if(d.length<8)return'';let a=0xdeadbeef,b=0x41c6ce57;const s=(sal||'')+'|'+d;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36);}
/* suma a la foto lo que se tomó después de publicarla. tomas: [{id,k,tid,rec,day,t,dur,svc,c,cl}] en orden */
function fundir(f,T){f=JSON.parse(JSON.stringify(f||{}));f.ocu=f.ocu||[];f.tur=f.tur||[];const he=new Set(f.hechas||[]);
 (T||[]).forEach(x=>{if(he.has(x.id))return;const v=f.tur.find(t=>t.id===x.tid);
  if(x.k==='conf'){if(v)v.st='conf';return;}
  if(x.k!=='alta'||v){f.ocu=f.ocu.filter(o=>o[4]!==x.tid);if(v){const c=(f.clases||[]).find(c=>c.id===v.rec);if(c)c.n--;f.tur=f.tur.filter(t=>t!==v);}}
  if(x.k!=='baja'){const cl=(f.clases||[]).find(c=>c.id===x.rec);if(cl)cl.n++;else f.ocu.push([x.rec,x.day,x.t,x.dur,x.tid]);f.tur.push({id:x.tid,k:x.cl||'',c:x.c||'',day:x.day,t:x.t,dur:x.dur,svc:x.svc,rec:x.rec,st:x.k==='alta'?f.conf||'conf':'conf'});}});return f;}

/* ---------- lugares libres ---------- */
/* feriados nacionales de fecha fija; los móviles y el cierre propio se cargan en «días cerrados» */
const FER=['01-01','03-24','04-02','05-01','05-25','06-20','07-09','12-08','12-25'];
const svcDe=(f,id)=>(f.svcs||[]).find(s=>s.id===id)||null,recDe=(f,id)=>(f.rec||[]).find(r=>r.id===id)||null;
function libres(f,q,day,w){const ant=f.ant==null?60:f.ant,mi=day===w.day?w.min+ant:day===mas(w.day,1)?w.min+ant-1440:0;if(day<w.day||dif(w.day,day)>(f.dias||14)||(f.cerr||[]).includes(day)||(f.fer&&FER.includes(day.slice(5))))return[];
 if(f.clases)return f.clases.filter(c=>c.svc===q.svc&&c.day===day&&c.t>=mi&&c.n<c.cap).sort((a,b)=>a.t-b.t).map(c=>({day,t:c.t,rec:c.id}));
 const s=svcDe(f,q.svc),dur=s?s.d:30,H=(f.hor||{})[dow(day)]||[],R=(f.rec||[]).filter(r=>(!q.rec||r.id===q.rec)&&(!q.suc||!r.suc||r.suc===q.suc)),out=[],O=(f.ocu||[]).filter(o=>o[1]===day&&o[4]!==q.no);
 const carga=r=>O.filter(o=>o[0]===r.id).length;
 H.forEach(([a,b])=>{for(let t=a;t+dur<=b;t+=f.paso||15){if(t<mi)continue;const L=R.filter(r=>O.filter(o=>o[0]===r.id&&t<o[2]+o[3]+(f.buf||0)&&o[2]<t+dur+(f.buf||0)).length<(r.cap||1));if(L.length)out.push({day,t,rec:L.sort((x,y)=>carga(x)-carga(y))[0].id});}});return out;}
const otro=(L,v)=>v?L.filter(x=>x.day!==v.day||x.t!==v.t||x.rec!==v.rec):L;
const enFr=(L,fr)=>fr==='m'?L.filter(x=>x.t<780):fr==='t'?L.filter(x=>x.t>=780&&x.t<1200):fr==='n'?L.filter(x=>x.t>=1140):L;
const media=(L,n)=>{const E=L.filter(x=>x.t%30===0);return E.length>=n?E:L;};
const reparte=(L,n)=>{if(L.length<=n)return L;L=media(L,n);const o=[];for(let i=0;i<n;i++)o.push(L[Math.round(i*(L.length-1)/(n-1))]);return o;};
/* '' si ese día se atiende; si no, por qué */
function cerrado(f,d,t){if(f.clases)return'';if((f.cerr||[]).includes(d)||(f.fer&&FER.includes(d.slice(5))))return'dia';const H=(f.hor||{})[dow(d)]||[];if(!H.length)return'dia';return t!=null&&!H.some(([a,b])=>t>=a&&t<b)?'hora':'';}
/* 6 opciones: del día pedido, o repartidas en los próximos 3 días con lugar */
function ofrece(f,q,w){if(q.day){const L=enFr(otro(libres(f,q,q.day,w),q.igual),q.fr);if(L.length){if(q.t!=null)return L.slice().sort((a,b)=>Math.abs(a.t-q.t)-Math.abs(b.t-q.t)).slice(0,5).sort((a,b)=>a.t-b.t);return reparte(L,6);}}
 const o=[];let n=0,d=q.day&&q.day>=w.day?q.day:w.day;for(let i=0;i<=(f.dias||14)&&n<3;i++){const L=enFr(otro(libres(f,q,mas(d,i),w),q.igual),q.fr);if(L.length){n++;o.push(...reparte(q.t!=null?media(L,2).slice().sort((a,b)=>Math.abs(a.t-q.t)-Math.abs(b.t-q.t)).slice(0,2).sort((a,b)=>a.t-b.t):L,2));}}return o;}

/* ---------- entender ---------- */
const VAC=new Set('para con por una uno del las los que quiero quisiera turno hacer hacerme sacar the mi me de la el en y o a al un es servicio consulta'.split(' '));
const pal=s=>fold(s).split(/[^a-z0-9ñ]+/).filter(w=>w.length>2&&!VAC.has(w));
const raiz=w=>w.length>4?w.replace(/(es|s|ar|arme|o|a|e)$/,''):w;
/* servicios que calzan con lo escrito; vacío si ninguno */
function buscaSvc(f,t){const T=pal(t).map(raiz);const cons=/\bconsulta\b/.test(t);let P=(f.svcs||[]).map(s=>{const N=[...new Set(pal(s.n).map(raiz))],K=(s.k||[]).map(fold);let h=N.filter(n=>T.some(x=>x===n||(n.length>3&&x.length>3&&(x.startsWith(n)||n.startsWith(x))))).length;if(K.some(k=>k&&(' '+t+' ').includes(' '+k+' ')))h+=2;if(cons&&/consulta/.test(fold(s.n)))h+=1;return{s,h,m:N.length-h};}).filter(x=>x.h>0);
 if(!P.length)return[];const h=Math.max(...P.map(x=>x.h));P=P.filter(x=>x.h===h);const m=Math.min(...P.map(x=>x.m));if(m<=0)P=P.filter(x=>x.m===m);return P.map(x=>x.s);}
function buscaRec(f,t){const T=new Set(t.split(/[^a-z0-9ñ]+/));return(f.rec||[]).filter(r=>r.ver!==false&&pal(r.n).filter(w=>w.length>2&&!/^(dra?|lic|klg[oa]|ejemplo)$/.test(w)).some(w=>T.has(w)));}
const buscaSuc=(f,t)=>(f.sucs||[]).filter(s=>pal(s.n).some(w=>!/^(sucursal|local|sede)$/.test(w)&&(' '+t+' ').includes(' '+w+' ')));
function hora(t,f,suelta){const ab=Math.min(1439,...Object.values(f.hor||{}).flat().map(x=>x[0]),...(f.clases||[]).map(c=>c.t));let h=VOZ.hora(t,ab);if(h!=null)return h;let m=t.match(/\b(\d{1,2})(?:[:.](\d{2}))? ?(?:hs?|horas)\b/)||t.match(/\b(\d{1,2})[:.](\d{2})\b/)||t.match(/\b(?:tipo|las|sobre las|cerca de las) (\d{1,2})()\b/)||t.match(/\b(\d{1,2})() de la (?:tarde|noche|manana)\b/)||(suelta&&t.match(/(?:^|\s)(\d{1,2})()$/));if(!m)return null;let r=+m[1]*60+(+m[2]||0);if(+m[1]>23||(+m[2]||0)>59)return null;if(+m[1]<12&&(/de la (tarde|noche)/.test(t)||(!/de la manana/.test(t)&&r<ab)))r+=720;return r;}
const franja=t=>/\b(?:a|por|de) la manana\b|\btemprano\b|\bmediodia\b/.test(t)?'m':/\btarde\b/.test(t)?'t':/\bnoche\b/.test(t)?'n':'';
function fecha(t,w){let m=t.match(/\b(\d{1,2})[/-](\d{1,2})\b/);if(m&&+m[1]>=1&&+m[1]<=31&&+m[2]>=1&&+m[2]<=12){let y=+w.day.slice(0,4);let k=y+'-'+p2(m[2])+'-'+p2(m[1]);if(k<w.day)k=(y+1)+k.slice(4);return k;}return VOZ.fecha(t,med(w.day).getTime());}
const SI=/^(si|sii+|sip|dale|ok|oka|okey|listo|perfecto|confirmo|confirmar|confirmado|de una|bueno|genial|correcto|esta bien|va|1|👍)\b/,NO=/^(no|nop|mejor no|2|cancelar?|deja|dejalo)\b/;
const PERSONA=/\b(persona|humano|alguien|recepcion|secretaria|encargad[oa]|asesor|operador|llamen|llamame)\b/;
const URG=/dolor (?:muy )?(?:fuerte|intenso|insoportable|de pecho|en el pecho)|no (?:puedo|puede) respirar|falta (?:de|el) aire|sangr[ao]|hemorragia|desmay|convuls|emergencia|infarto|\bacv\b|perdio el conocimiento/;
const PIDE=/\b(turnos?|citas?|reserv\w*|agend\w*|anot(?:ame|arme|ar))\b|\b(?:hay|tenes|tienen|tendran|tendrias) (?:algun )?(?:lugar|horarios?|disponib\w*|cupos?)\b|\bme (?:pueden|podes|podrian) atender\b/;
const VER=/\b(?:cuando|a que hora|que dia)\b.*\b(?:tengo|era|es|tenia)\b.*\bturno\b|\b(?:mi|mis) turnos?\b|\btengo turno\b/;
const BAJA=/\b(cancel\w*|anul\w*|no (?:puedo|voy a poder|voy a|podre) (?:ir|asistir|llegar)|no voy|dar de baja|suspend\w*)\b/;
const CAMB=/\b(cambi\w*|reprogram\w*|mover|pasar(?:lo|me)?|posterg\w*|adelant\w*|correr)\b/;

/* ---------- conversación ---------- */
const nu=ms=>({ts:ms,st:'',modo:'',svc:'',suc:'',rec:'',day:'',t:null,fr:'',nom:'',ext:'',op:null,err:0,hum:0,ref:''});
function paso(f,ses,texto,q){q=q||{};const ms=q.ahora||Date.now(),w=reloj(ms),raw=String(texto||'').replace(/\s+/g,' ').trim().slice(0,400);
 let s=ses&&ms-ses.ts<72e5?JSON.parse(JSON.stringify(ses)):nu(ms);if(ses&&ses.hum&&ms-ses.hum<144e5)s.hum=ses.hum;s.ts=ms;
 const no=()=>({ok:false,ses:s}),di=(msg,x)=>Object.assign({ok:true,msg,ses:s},x||{});
 if(!f||!f.on||!raw)return no();
 const t=fold(raw),n=VOZ.num(raw).replace(/ , ?$/,'').trim(),vivo=!!s.st;
 const sinF=z=>z.replace(/\b\d{1,2}[/-]\d{1,2}\b/g,' '),hx=su=>{const h=hora(sinF(n),f,su);return h!=null?h:hora(sinF(t),f,false);};
 const mios=(f.tur||[]).filter(x=>((q.conv&&x.c===q.conv)||(q.verif&&q.k&&x.k===q.k))&&(x.day>w.day||(x.day===w.day&&x.t>w.min))).sort((a,b)=>(a.day+hm(a.t)).localeCompare(b.day+hm(b.t)));
 const persona=m=>{const h=nu(ms);h.hum=ms;s=h;return di(m||'Te paso con una persona del equipo. En un momento te responden por acá. 🙌',{persona:true});};
 if(f.salud&&URG.test(t)&&(vivo||!s.hum))return persona('Si es una emergencia llamá al 911 o andá ahora a la guardia más cercana; no esperes un turno por acá.\n\nYa le aviso al equipo para que te conteste.');
 if(s.hum)return no();
 const nomSvc=id=>(svcDe(f,id)||{n:'Turno'}).n,nomRec=id=>{const r=recDe(f,id);return r&&r.ver!==false?r.n:'';};
 const tl=x=>dl(x.day,w)+' a las '+hm(x.t)+' · '+nomSvc(x.svc)+(nomRec(x.rec)?' con '+nomRec(x.rec):'');
 const lista=(L,tx)=>L.map((x,i)=>(i+1)+'. '+tx(x)).join('\n');
 const pregunta=(st,msg,op)=>{s.st=st;s.op=op||null;s.err=0;return di(msg);};
 const elegido=()=>{const m=/^(?:la |el |opcion |numero |nro )?(\d{1,2})(?: ?[.)])?$/.exec(n);return s.op&&m&&s.op[+m[1]-1]!==undefined?s.op[+m[1]-1]:undefined;};
 const nid=()=>'tw'+clave('99999999'+String(ms).slice(-8),(q.conv||'')+(q.mid||'')+raw);

 /* junta lo que venga en la frase: «corte con Lucas el jueves a las 5» */
 function junta(suelta){let hubo=false;
  const S=(f.svcs||[]).length===1?[f.svcs[0]]:buscaSvc(f,t);if(!s.svc||(S.length===1&&s.st==='svc')){if(S.length===1){if(s.svc!==S[0].id&&(f.svcs||[]).length>1)hubo=true;s.svc=S[0].id;s.dudo=null;}else if(S.length>1&&S.length<(f.svcs||[]).length){s.dudo=S.map(x=>x.id);hubo=true;}}
  if((f.sucs||[]).length>1){const U=buscaSuc(f,t);if(U.length===1){s.suc=U[0].id;hubo=true;const r=recDe(f,s.rec);if(r&&r.suc&&r.suc!==s.suc)s.rec='';}}
  const R=buscaRec(f,t);if(R.length===1){s.rec=R[0].id;if(R[0].suc)s.suc=R[0].suc;hubo=true;}else if(/\b(cualquiera|me da igual|indistinto|el que sea|quien sea)\b/.test(t)){s.rec='';hubo=true;}
  const d=fecha(n,w);if(d){s.day=d;s.t=null;hubo=true;}const h=hx(suelta);if(h!=null){s.t=h;hubo=true;}
  const r=franja(t);if(r){s.fr=r;if(h==null)s.t=null;hubo=true;}else if(h!=null||d)s.fr='';
  return hubo;}
 const resumen=()=>{const v=svcDe(f,s.svc),su=(f.sucs||[]).find(x=>x.id===s.suc);return'📅 '+dl(s.day,w)+' a las '+hm(s.t)+'\n• '+nomSvc(s.svc)+(v&&v.p?' ('+plata(v.p)+(f.pnota?' '+f.pnota:'')+')':'')+(nomRec(s.sl)?'\n• Con '+nomRec(s.sl):'')+(su&&f.sucs.length>1?'\n• '+su.n+(su.dir?', '+su.dir:''):f.dir?'\n• '+f.dir:'')+(s.nom?'\n• A nombre de '+s.nom:'')+(s.ext?'\n• '+s.ext:'');};
 function pideHora(pre){const v0=s.modo==='cambio'?mios.find(x=>x.id===s.ref):null;const Q={svc:s.svc,rec:s.rec,suc:s.suc,day:s.day,t:s.t,fr:s.fr,no:v0?s.ref:'',igual:v0},L=ofrece(f,Q,w);if(!L.length)return s.rec?(s.rec='',pideHora('No encontré lugar con esa persona. Con el resto del equipo tengo:\n')):persona('No me quedan lugares en los próximos '+(f.dias||14)+' días. Le aviso al equipo para que te busque uno.');
  const un=L.every(x=>x.day===L[0].day);if(!pre&&s.day&&L[0].day!==s.day)pre=(cerrado(f,s.day)?dl(s.day,w).replace(/^./,c=>c.toUpperCase())+' no atendemos. ':'Para '+dl(s.day,w)+' no me queda lugar'+(s.fr?' en ese horario':'')+'. ');
  return pregunta('hora',(pre||'')+(un?'Horarios libres para '+dl(L[0].day,w)+':\n':'Tengo estos lugares:\n')+lista(L,x=>(un?'':dl(x.day,w)+' · ')+hm(x.t)+(!s.rec&&nomRec(x.rec)?' con '+nomRec(x.rec):''))+'\n\nRespondé con el número, o decime otro día y hora.',L);}
 function sigue(){
  if(!s.svc){const V=s.dudo?(f.svcs||[]).filter(x=>s.dudo.includes(x.id)):(f.svcs||[]);s.dudo=null;return pregunta('svc',(s.modo==='alta'&&!vivo?'¡Hola'+(q.nombre&&q.cli?' '+q.nombre.split(' ')[0]:'')+'! Te ayudo con el turno. ':'')+'¿Para qué '+(f.clases?'clase':'servicio')+'?\n'+lista(V.slice(0,12),x=>x.n+(x.p?' · '+plata(x.p):''))+'\n\nRespondé con el número o escribilo.',V.slice(0,12).map(x=>x.id));}
  if((f.sucs||[]).length>1&&!s.suc&&!s.rec)return pregunta('suc','¿En qué sucursal?\n'+lista(f.sucs,x=>x.n+(x.dir?' · '+x.dir:'')),f.sucs.map(x=>x.id));
  if(!s.day||s.t==null||!s.sl){
   if(s.day&&s.day<w.day){s.day='';s.t=null;}
   if(s.day&&dif(w.day,s.day)>(f.dias||14)){const m='Por acá doy turnos hasta '+dl(mas(w.day,f.dias||14),w)+'. ';s.day='';s.t=null;return pideHora(m);}
   if(!s.day&&s.t!=null){const o=ofrece(f,{svc:s.svc,rec:s.rec,suc:s.suc,t:s.t,no:s.modo==='cambio'?s.ref:''},w).find(x=>x.t===s.t);if(o)return pideHora();}
   if(s.day&&s.t!=null){const L=libres(f,{svc:s.svc,rec:s.rec,suc:s.suc,no:s.modo==='cambio'?s.ref:''},s.day,w),x=L.find(y=>y.t===s.t);if(x)s.sl=x.rec;else{const D=dl(s.day,w).replace(/^./,c=>c.toUpperCase()),z=cerrado(f,s.day,s.t);if(z)return pideHora(D+(z==='hora'?' a las '+hm(s.t):'')+' no atendemos. ');return pideHora(D+' a las '+hm(s.t)+(s.rec&&nomRec(s.rec)?' con '+nomRec(s.rec):'')+' no está libre. ');}}
   else return pideHora();}
  if(s.sl&&!s.suc){const r=recDe(f,s.sl);if(r&&r.suc)s.suc=r.suc;}
  if(s.modo==='cambio'){const v=mios.find(x=>x.id===s.ref);return pregunta('ok','¿Cambio tu turno?\nAntes: '+(v?tl(v):'')+'\nAhora: '+dl(s.day,w)+' a las '+hm(s.t)+(nomRec(s.sl)?' con '+nomRec(s.sl):'')+'\n\n1. Sí, cambialo\n2. No');}
  if(!s.nom&&q.cli&&q.nombre)s.nom=q.nombre;
  if(!s.nom)return pregunta('nom','¿A nombre de quién lo anoto? (nombre y apellido)');
  if(!q.tel&&!s.tel)return pregunta('tel','¿Qué número de WhatsApp te sirve para avisarte? (con código de área)');
  if(f.pide&&!s.ext)return pregunta('ext',f.pide.txt);
  return pregunta('ok','Te anoto así:\n'+resumen()+'\n\n1. Confirmar\n2. Cambiar algo');}
 const cual=(modo,L,tx)=>{s.modo=modo;return pregunta('cual',tx+'\n'+lista(L,tl)+'\n\nRespondé con el número.',L.map(x=>x.id));};
 function tomaRef(id){const v=mios.find(x=>x.id===id);if(!v)return persona();s.ref=id;const falta=dif(w.day,v.day)*1440+v.t-w.min;
  if((s.modo==='cambio'||s.modo==='baja')&&falta<(f.canc==null?120:f.canc))return persona('Tu turno es '+tl(v)+' y falta muy poco para cambiarlo por acá. Ya le aviso al equipo para que te responda.');
  if(s.modo==='baja')return pregunta('okb','¿Cancelo este turno?\n'+tl(v)+'\n\n1. Sí, cancelalo\n2. No, lo mantengo');
  s.svc=v.svc;const r=recDe(f,v.rec);s.rec=r&&r.ver!==false?v.rec:'';s.suc=r&&r.suc||'';s.day='';s.t=null;s.sl='';const nd=fecha(n,w),nh=hx();if(nd)s.day=nd;if(nh!=null)s.t=nh;return sigue();}
 const fin=(acc,msg)=>{const h=nu(ms);const a=Object.assign({id:nid(),c:q.conv||'',cl:q.k||''},acc);s=h;return di(msg,{acc:a});};

 /* intención nueva (también en medio de otra) */
 const baja=BAJA.test(t)&&(/turno|cita|reserva|clase/.test(t)||mios.length>0)&&!(vivo&&s.modo==='alta'&&!/turno|cita|reserva/.test(t)),camb=CAMB.test(t)&&(/turno|cita|reserva|clase/.test(t)||(!vivo&&mios.length>0))&&!(vivo&&s.st!=='cual');
 if(vivo&&PERSONA.test(t)&&s.st!=='nom')return persona();
 if(!vivo||baja||camb){
  if((baja||camb)&&!(vivo&&s.st==='okb')){const modo=baja&&!camb?'baja':'cambio';s=Object.assign(nu(ms),{modo});if(!mios.length)return PIDE.test(t)||/turno|reserva/.test(t)?persona('No encuentro un turno próximo hecho desde este número. Te paso con una persona para que lo busque.'):no();return mios.length===1?tomaRef(mios[0].id):cual(modo,mios.slice(0,6),modo==='baja'?'¿Cuál cancelo?':'¿Cuál querés cambiar?');}
  if(!vivo&&VER.test(t)&&!/\b(sacar|quiero|necesito|pedir)\b/.test(t)){s=nu(ms);if(!mios.length)return di('No tengo un turno próximo hecho desde este número. Si querés uno, escribí «turno».');return di((mios.length>1?'Tus próximos turnos:\n':'Tu próximo turno:\n')+mios.slice(0,6).map(x=>'• '+tl(x)).join('\n')+'\n\nPara modificarlo escribí «cambiar turno» o «cancelar turno».');}
  if(!vivo&&mios.length&&/^(si,? )?(confirmo|confirmado|confirmar|voy|ahi estare|ahi estoy|si voy)\b/.test(t)){const v=mios[0];return fin({k:'conf',tid:v.id},'¡Gracias! Quedó confirmado: '+tl(v)+'. Te esperamos.');}
  const S=buscaSvc(f,t),conF=fecha(n,w)||hx()!=null;
  if(!PIDE.test(t)&&!((f.svcs||[]).length>1&&S.length&&conF))return no();
  if(f.soc&&!(q.verif&&q.k&&f.soc.includes(q.k)))return persona('Las reservas por acá son para socios y no encuentro este número en la lista. Te paso con una persona del equipo.');
  if(mios.length>=(f.max||2))return di('Ya tenés '+mios.length+' turnos reservados:\n'+mios.map(x=>'• '+tl(x)).join('\n')+'\n\nPara modificarlos escribí «cambiar turno» o «cancelar turno».');
  s=Object.assign(nu(ms),{modo:'alta'});junta();return sigue();}

 /* en conversación */
 if(/^(salir|chau|nada|deja|dejalo|olvidate|no quiero(?: turno)?|cancelar?|menu)$/.test(t)&&s.st!=='ok'&&s.st!=='okb'){s=nu(ms);return di('Listo, no anoté nada. Cuando quieras un turno escribí «turno».');}
 if(/\b(cuanto (?:sale|cuesta|es|cobran)|precio|valor)\b/.test(t)){const V=buscaSvc(f,t).length?buscaSvc(f,t):s.svc?[svcDe(f,s.svc)]:(f.svcs||[]);const L=V.filter(x=>x&&x.p).slice(0,10);if(L.length)return di(L.map(x=>'• '+x.n+': '+plata(x.p)).join('\n')+(f.pnota?'\n('+f.pnota+')':'')+'\n\n'+(s.st==='hora'?'¿Qué día y horario te queda bien?':s.st==='ok'?'¿Lo confirmo? Respondé 1.':'Seguimos con tu turno cuando quieras.'));}
 if(/\b(donde (?:queda|estan|es)|direccion|ubicacion)\b/.test(t)){const D=(f.sucs||[]).filter(x=>x.dir).map(x=>'• '+x.n+': '+x.dir).join('\n')||f.dir;if(D)return di(D+'\n\nSeguimos con tu turno cuando quieras.');}
 const no2=m=>{s.err=(s.err||0)+1;return s.err>=3?persona('No te estoy entendiendo bien. Te paso con una persona del equipo.'):di(m);};
 const e=elegido();
 if(s.st==='svc'){if(e!==undefined)s.svc=e;else if(!junta()||(!s.svc&&!s.dudo))return no2('No reconocí el servicio. Respondé con el número de la lista, o «persona» para hablar con alguien.');return sigue();}
 if(s.st==='suc'){if(e!==undefined)s.suc=e;else{const a=s.suc,b=s.rec;junta();if(a===s.suc&&b===s.rec)return no2('Respondé con el número de la sucursal.');}return sigue();}
 if(s.st==='hora'){if(e!==undefined){s.day=e.day;s.t=e.t;s.sl=e.rec;return sigue();}s.sl='';const d0=s.day;if(!junta(!!s.day))return no2(/\botro|mas\b/.test(t)?'Decime qué día y a qué hora te queda bien. Por ejemplo: «jueves a las 17».':'No entendí el horario. Respondé con el número, o escribí por ejemplo «jueves a las 17».');if(!s.day&&d0)s.day=d0;if(s.t!=null&&!s.day&&s.op&&s.op.every(x=>x.day===s.op[0].day))s.day=s.op[0].day;return sigue();}
 if(s.st==='nom'){if(hx()!=null||/^(el )?(lunes|martes|miercoles|jueves|viernes|sabado|manana|hoy|pasado)\b/.test(t)){const d=s.day;s.sl='';if(junta()){if(!s.day)s.day=d;return sigue();}}const N=raw.replace(/^(a nombre de|soy|me llamo|mi nombre es|es|para)\s+/i,'').replace(/[^\p{L}' .-]/gu,'').trim().slice(0,50);if(N.length<3||PIDE.test(fold(N)))return no2('Necesito el nombre y apellido para anotarlo.');s.nom=N.split(' ').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' ');return sigue();}
 if(s.st==='tel'){const d=raw.replace(/\D/g,'');if(d.length<10||d.length>13)return no2('Necesito el número completo con código de área. Por ejemplo: 387 555 1234.');s.tel=d;return sigue();}
 if(s.st==='ext'){if(f.pide.rx&&!new RegExp(f.pide.rx,'i').test(raw))return no2(f.pide.err||f.pide.txt);s.ext=raw.replace(/[<>{}]/g,'').slice(0,80);return sigue();}
 if(s.st==='ok'){
  if(SI.test(t)&&!fecha(n,w)&&hx()==null){const b={day:s.day,t:s.t,rec:s.sl,svc:s.svc,suc:s.suc,dur:(svcDe(f,s.svc)||{d:30}).d};
   if(s.modo==='cambio')return fin(Object.assign({k:'cambio',tid:s.ref,ses:s},b),'✅ Listo, cambié tu turno: '+dl(s.day,w)+' a las '+hm(s.t)+(nomRec(s.sl)?' con '+nomRec(s.sl):'')+'. ¡Te esperamos!');
   const a=Object.assign({k:'alta',nom:s.nom,ext:s.ext,tel:q.tel?'':s.tel||'',ses:s},b);const msg=(f.conf==='pend'?'✅ Anotado. Te confirmamos por acá en cuanto lo revise el equipo:\n':'✅ ¡Turno confirmado!\n')+resumen()+'\n\nPara modificarlo escribí «cambiar turno» o «cancelar turno».';const r=fin(a,msg);r.acc.tid=r.acc.id;return r;}
  const d0=s.day,sl0=s.sl;s.sl='';if(junta()){if(s.day!==d0&&s.t==null){}return sigue();}s.sl=sl0;
  if(NO.test(t)){if(s.modo==='cambio'){s=nu(ms);return di('Listo, tu turno queda como estaba.');}s.st='hora';s.sl='';s.day='';s.t=null;s.fr='';s.op=null;return di('¿Qué cambiamos? Decime otro día y hora, otro servicio, o «salir» para no reservar.');}
  return no2('Respondé 1 para confirmar o 2 para cambiar algo.');}
 if(s.st==='cual'){if(e===undefined)return no2('Respondé con el número del turno.');return tomaRef(e);}
 if(s.st==='okb'){if(SI.test(t)||baja){const v=mios.find(x=>x.id===s.ref);return fin({k:'baja',tid:s.ref},'Listo, cancelé tu turno: '+(v?tl(v):'')+'. Cuando quieras otro escribí «turno».');}if(NO.test(t)){s=nu(ms);return di('Perfecto, tu turno sigue en pie.');}return no2('Respondé 1 para cancelarlo o 2 para mantenerlo.');}
 return no();}
/* el lugar se ocupó entre que lo ofreció y lo confirmó: vuelve a ofrecer con la agenda al día */
function falla(f,acc,q){if(!acc.ses)return{ok:true,msg:'No pude hacer el cambio. Te paso con una persona del equipo.',ses:null,persona:true};const s=Object.assign({},acc.ses,{st:'hora',sl:'',op:null,t:null});const r=paso(f,s,acc.day.slice(8)+'/'+acc.day.slice(5,7),q);r.msg='Justo se ocupó ese horario. '+r.msg;r.acc=null;return r;}
return{paso,falla,fundir,libres,clave,reloj,hm,dl};})();
export default TWN;
