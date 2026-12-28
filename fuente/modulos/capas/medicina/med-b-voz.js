/* ===== med-b · MANOS LIBRES (V29.12) · el profesional habla mientras atiende y se arma la ficha =====
   · Escucha continua con el reconocimiento de voz del navegador (sin costo, sin clave) o escribiendo la misma frase.
   · Entiende por reglas: paciente, evolución, motivo, diagnóstico, signos, alergias, odontograma, presupuesto, recetas, turnos, lectura de datos.
   · Todo queda en un BORRADOR por paciente: nada entra en la historia clínica hasta tocar «Firmar y guardar». La voz nunca firma.
   · Pantalla para el paciente (otra ventana): odontograma, presupuesto e imágenes. Sin diagnósticos, evolución ni alergias.
   VOZ (texto → números, fechas, horas, importes) no conoce el rubro: sirve para taller, gastronomía, stock, etc. */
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
 if((m=t.match(/\b(?:en|dentro de) (\d+|una?) (dia|semana|mes)(?:e?s)?\b/))){const n=/^una?$/.test(m[1])?1:+m[1];if(m[2]==='mes'){d.setMonth(d.getMonth()+n);return key(d);}return mas(n*(m[2]==='semana'?7:1));}
 if(/\bpasado manana\b/.test(t))return mas(2);if(/(^|[^a] )\bmanana\b/.test(t.replace(/\b(?:de|por|a) la manana\b/g,'')))return mas(1);if(/\bhoy\b/.test(t))return key(d);
 if((m=t.match(new RegExp('\\b(\\d{1,2}) de ('+MS.join('|')+')\\b')))){const y=new Date(b.getFullYear(),MS.indexOf(m[2]),+m[1],12);if(y<d)y.setFullYear(y.getFullYear()+1);return key(y);}
 if((m=t.match(new RegExp('\\b('+DS.join('|')+')\\b')))){let n=(DS.indexOf(m[1])-d.getDay()+7)%7||7;return mas(n);}
 if((m=t.match(/\b(?:el|dia) (\d{1,2})\b(?! ?(?:y|:|de))/))&&+m[1]>=1&&+m[1]<=31){const y=new Date(b.getFullYear(),b.getMonth(),+m[1],12);if(y<d)y.setMonth(y.getMonth()+1);return key(y);}
 return '';}
/* «a las 4 y cuarto», «16 30», «5 menos cuarto» → minutos; antes de abrir se entiende de la tarde */
function hora(t,abre){const m=t.match(/\ba las? (\d{1,2})(?: ?(?::|y) ?(\d{1,2}|media|cuarto)| (\d{2})\b| menos (cuarto|\d{1,2}))?/)||t.match(/\b(\d{1,2}):(\d{2})\b/);if(!m)return null;let h=+m[1],x=m[2]||m[3]||'',q=x==='media'?30:x==='cuarto'?15:+x||0;if(m[4])q=-(m[4]==='cuarto'?15:+m[4]);let r=h*60+q;if(h>23||q>59)return null;if((/de la (tarde|noche)/.test(t)||(!/de la manana/.test(t)&&r<abre))&&h<12)r+=720;return r;}
return{fold,num,fecha,hora};})();

(function(){if(!window.MDV)return;const{hc,cover,ST,odoHTML,plTot,TEETH,nm,custOf,td,svIdx,ensureMed,RK,RP,dmyX,waTo,cN,imp,inom}=window.MDV;
const V=window.MDVOZ={on:false,cust:'',dr:{},log:[],tv:'odo',zoom:1,say:true,rec:null,mudo:false,oyo:'',pide:null};
const nuevo=()=>({ev:[],motivo:'',dx:'',sv:{},odo:{},items:[],desc:0,cuotas:1,docs:[],alerg:[],med:[],turno:null,prof:''});
const dr=()=>V.dr[V.cust]||(V.dr[V.cust]=nuevo());
const hayAlgo=d=>!!(d&&(d.ev.length||d.motivo||d.dx||Object.keys(d.sv).length||Object.keys(d.odo).length||d.items.length||d.docs.length||d.alerg.length||d.med.length||d.turno));
const odoT=()=>Object.assign(JSON.parse(JSON.stringify(hc(V.cust).odo||{})),JSON.parse(JSON.stringify(dr().odo)));
const cap=s=>{s=String(s||'').trim();return s.charAt(0).toUpperCase()+s.slice(1);};
const punto=s=>/[.!?]$/.test(s)?s:s+'.';
const EST={c:'caries',r:'restauración',i:'prestación indicada',h:'realizada'},CARA={O:'oclusal',V:'vestibular',L:'lingual o palatina',M:'mesial',D:'distal'};
/* prácticas que no están en el nomenclador: se presupuestan con el precio que dice el profesional */
const LIBRES=[['implante','Implante'],['corona','Corona'],['puente','Puente'],['protesis','Prótesis'],['perno','Perno'],['carilla','Carilla'],['placa','Placa de descanso'],['ortodoncia','Ortodoncia']];
const ALIAS={odonto:{conducto:3,endodoncia:3,resina:2,arreglo:2,empaste:2,limpieza:1,fluor:1,extraccion:4,extraer:4,blanqueamiento:5,radiografia:6,periapical:6}};
function practica(t){const al=ALIAS[RK()]||{};for(const k in al)if(new RegExp('\\b'+k).test(t)){const p=prod(BC_SVC[al[k]][0]);if(p)return{svc:p.id,name:p.name};}
 if(RK()==='odonto')for(const[k,n]of LIBRES)if(new RegExp('\\b'+k).test(t))return{svc:'',name:n};
 let best=null,pt=0;BC_SVC.forEach(sv=>{const p=prod(sv[0]);if(!p)return;const W=VOZ.fold(p.name).replace(/[()]/g,' ').split(/\s+/).filter(w=>w.length>4);const n=W.filter(w=>new RegExp('\\b'+w.slice(0,-1)).test(t)).length/Math.max(1,W.length);if(n>pt&&n>=.5){pt=n;best={svc:p.id,name:p.name};}});return best;}
const piezas=t=>{const T=new Set(TEETH());let s=t.replace(/\b([1-4])[ .]([1-8])\b/g,(m,a,b)=>a+b);return[...new Set((s.match(/\b\d{2}\b/g)||[]).filter(x=>T.has(x)))];};
const caras=t=>{const F=[];if(/oclusal|incisal/.test(t))F.push('O');if(/vestibular/.test(t))F.push('V');if(/lingual|palatin/.test(t))F.push('L');if(/mesial/.test(t))F.push('M');if(/distal/.test(t))F.push('D');return F;};
/* «850» para algo que vale cientos de miles son miles: se muestra siempre el importe completo */
/* alergia ↔ receta: mismo nombre o misma familia (lista corta de ayuda; no reemplaza el control del profesional) */
const FAM={aines:['ibuprofeno','diclofenac','naproxeno','ketorolac','aspirina','acetilsalicilico','meloxicam','ketoprofeno'],penicilina:['penicilina','amoxicilina','ampicilina','amoxidal','clavulanico'],sulfas:['sulfametoxazol','cotrimoxazol','trimetoprima','sulfa']};
const choque=(tx,L)=>L.find(a=>{const k=VOZ.fold(a),z=VOZ.fold(tx);return z.includes(k)||(FAM[k]||[]).some(f=>z.includes(f));});
const pesos=n=>Math.round((n<2000?n*1000:n)*100);
const precioDe=t=>{const m=t.match(/(?:\ba|\ben|\bpor|\bsale|\bvale|\bcuesta|\bson|\bde) (\d+(?:\.\d+)?)(?: pesos)?(?! ?(?:cuotas|dias|semanas|mes|por ciento|%))\s*(?:,|$)/);return m?pesos(+m[1]):null;};
const lblIt=i=>inom(i)+(i.pieza?' en '+i.pieza:'');
const totD=d=>{const os=hc(V.cust).cob.os;const t=d.items.reduce((a,i)=>{const c=imp(os,i);a.tot+=c.tot;a.cov+=c.cov;a.pac+=c.pac;return a;},{tot:0,cov:0,pac:0});t.desc=Math.round(t.pac*(d.desc||0)/100);t.fin=t.pac-t.desc;return t;};
function sumarItem(pr,pieza,precio){const d=dr();let it=d.items.find(i=>inom(i)===pr.name&&(i.pieza||'')===(pieza||''));if(!it){it={id:uid(),svc:pr.svc,name:pr.svc?'':pr.name,pieza:pieza||'',caras:'',estado:'Presupuestado',precio:null};d.items.push(it);}if(precio!=null)it.precio=precio;
 if(!pr.svc&&it.precio==null){V.pide={k:'precio',id:it.id};return{it,falta:true};}return{it};}

/* ---------- una frase → cambios en el borrador. Devuelve {ok,msg} ---------- */
function frase(raw){raw=String(raw||'').trim();const t=VOZ.num(raw).replace(/ , ?$/,'').trim();if(!t)return null;
 const snap=JSON.stringify(V.dr[V.cust]||null),c0=V.cust;const r=interpretar(raw,t)||{ok:false,msg:'No lo entendí. Podés sumarlo a la evolución o decirlo de otra forma.'};
 if(r.stop)return r;const L={id:uid(),raw,msg:r.msg,ok:r.ok,snap:r.lee||!r.ok?null:snap,cust:c0};V.log.unshift(L);V.log=V.log.slice(0,40);return r;}
function interpretar(raw,t){let m;const P=V.pide;V.pide=null;
 if(/^(deshacer|deshace(lo)?|borra(r|lo)? lo ultimo|saca(r)? lo ultimo|no,? eso no)$/.test(t)){deshacer();return{ok:true,lee:true,msg:'Listo, saqué lo último.'};}
 if(/^(pausa|silencio|deja de escuchar|para de escuchar|termina de escuchar)$/.test(t)){V.parar();return{stop:true,ok:true,msg:'Dejé de escuchar.'};}
 if((m=t.match(/^(?:abri|abrir|abrime|busca|buscar|buscame|pasa a|ficha de|historia de|paciente)\s+(?:(?:la|al|el|a)\s+)?(?:ficha|historia(?: clinica)?|paciente)?\s*(?:(?:de|del|a)\s+)?(?:paciente\s+)?(.{3,40})$/)))return paciente(m[1]);
 if(!V.cust)return{ok:false,msg:'Primero elegí el paciente. Decí, por ejemplo: «abrí la ficha de…».'};
 const c=custOf(V.cust),h=hc(V.cust),d=dr(),od=RK()==='odonto';
 if(P&&P.k==='precio'&&(m=t.match(/(\d+(?:\.\d+)?)/))){const it=d.items.find(i=>i.id===P.id);if(it){it.precio=pesos(+m[1]);return{ok:true,msg:lblIt(it)+': '+money(it.precio)+'.'};}}
 if(/^(firmar|firma|guardar|guarda|guardalo|terminamos|termine|cerrar ficha)$/.test(t)){A.mvRev();return{ok:true,lee:true,msg:'Revisá y tocá «Firmar y guardar».'};}
 /* leer en voz alta */
 if(od&&/\b(lee|leeme|leer|decime|repasa).*(pieza|odontograma|diente)/.test(t)){const O=odoT(),L=Object.keys(O).filter(p=>O[p].t||Object.keys(O[p].f).length).sort();return{ok:true,lee:true,msg:L.length?L.map(p=>p+': '+(O[p].t==='aus'?'ausente':O[p].t==='ext'?'extracción indicada':Object.entries(O[p].f).map(([f,e])=>EST[e]+' '+CARA[f]).join(', '))).join('. ')+'.':'El odontograma no tiene nada marcado.'};}
 if(/^(?:que |cuales son (?:las |sus )?|tiene |leeme (?:las |los )?|es )?(?:alerg|a que es alerg)/.test(t)&&!/ a (?!que)/.test(t)){const L=h.alerg.concat(d.alerg);return{ok:true,lee:true,msg:L.length?'Alergias: '+L.join(', ')+'.':'No tiene alergias registradas.'};}
 if(/\bque (medicacion|toma|remedios)|^(medicacion|que medicacion) (habitual|toma)/.test(t)){const L=h.med.concat(d.med);return{ok:true,lee:true,msg:L.length?'Toma '+L.join(', ')+'.':'No tiene medicación registrada.'};}
 if(/\b(ultima (consulta|visita|evolucion)|que (le )?hicimos la ultima)/.test(t)){const e=h.ev.slice().sort((a,b)=>b.d.localeCompare(a.d))[0];return{ok:true,lee:true,msg:e?'El '+dmyX(e.d)+', '+e.prof+': '+(e.motivo?e.motivo+'. ':'')+e.txt:'No hay consultas anteriores.'};}
 if(/\b(lee|leeme|cuanto (da|es|sale)|total).*(presupuesto|total|todo)?/.test(t)&&/presupuesto|total|cuanto/.test(t)&&!/\d/.test(t)){const x=totD(d);return{ok:true,lee:true,msg:d.items.length?d.items.map(i=>lblIt(i)+', '+money(imp(h.cob.os,i).pac)).join('. ')+'. Total a cargo del paciente: '+money(x.fin)+'.':'Todavía no hay nada presupuestado.'};}
 /* pantalla del paciente */
 if(/\b(mostra|mostrar|mostrale|mostrame|pone|poner)\b.*\b(radiografia|imagen|estudio|foto|placa)\b/.test(t)&&!/presupuest/.test(t)){if(!h.adj.length)return{ok:false,msg:'Este paciente no tiene imágenes. Se cargan en Historia clínica → Adjuntos.'};V.tv='img';V.zoom=1;return{ok:true,lee:true,msg:'En pantalla: '+h.adj[h.adj.length-1].n+'.'};}
 if(/^(agranda|agrandar|agrandala|acerca|zoom|mas grande)/.test(t)){V.zoom=Math.min(4,V.zoom+.7);return{ok:true,lee:true,msg:'Más grande.'};}
 if(/^(achica|achicar|achicala|aleja|mas chico|tamano normal)/.test(t)){V.zoom=Math.max(1,V.zoom-.7);return{ok:true,lee:true,msg:'Más chico.'};}
 if(/^(mostra|mostrar|mostrale|mostrame)\b.*presupuest/.test(t)){V.tv='pre';return{ok:true,lee:true,msg:'En pantalla: el presupuesto.'};}
 if(od&&/^(mostra|mostrar|mostrale|mostrame)\b.*(odontograma|pieza|boca|diente)/.test(t)){V.tv='odo';return{ok:true,lee:true,msg:'En pantalla: el odontograma.'};}
 /* texto libre de la historia clínica */
 const RX=(re)=>{const x=raw.match(re);return x&&x[1].trim().length>1?cap(x[1].trim()):'';};let x;
 if((x=RX(/^(?:motivo(?: de (?:la )?consulta)?|consulta por|viene por)\s*[:,]?\s*(.+)$/i))){d.motivo=x;return{ok:true,msg:'Motivo: '+x+'.'};}
 if((x=RX(/^(?:diagn[oó]stico)\s*[:,]?\s*(?:de\s+)?(.+)$/i))){d.dx=x;return{ok:true,msg:'Diagnóstico: '+x+'.'};}
 if((x=RX(/^(?:(?:es |paciente )?al[eé]rgic[oa] a(?:l| la)?|(?:sumar |anotar |tiene )?alergia a(?:l| la)?)\s+(.+)$/i))){d.alerg.push(x);return{ok:true,msg:'Alergia a '+x+'. Queda como alerta fija al firmar.'};}
 if((x=RX(/^(?:toma|medicaci[oó]n habitual|medicaci[oó]n)\s*[:,]?\s+(.+)$/i))){d.med.push(x);return{ok:true,msg:'Medicación habitual: '+x+'.'};}
 if((m=raw.match(/^(receta|recetar|recetale|recet[aá]|orden|pedir|ped[ií]|solicitar|certificado|indicaciones)\s*(?:de|para|por)?\s*[:,]?\s*(.{3,})$/i))){const k=VOZ.fold(m[1]),tp=/^recet/.test(k)?'Receta':k==='certificado'?'Certificado':k==='indicaciones'?'Indicaciones':'Orden';const tx=cap(m[2].trim());const al=tp==='Receta'&&choque(tx,h.alerg.concat(d.alerg));d.docs.push({tipo:tp,txt:tx});return{ok:true,alerta:!!al,msg:(al?'Atención: tiene alergia a '+al+'. ':'')+tp+': '+tx+'.'};}
 if((x=RX(/^(?:evoluci[oó]n|anot[aá]r?|escrib[ií]r?|nota|agreg[aá]r? a la evoluci[oó]n)\s*[:,]?\s+(?:que\s+)?(.+)$/i))&&!esTurno(t)){d.ev.push(punto(x));return{ok:true,msg:'Anotado en la evolución.'};}
 /* signos vitales */
 const S0=[];if((m=t.match(/\b(?:presion|tension)(?: arterial)?(?: de)? (\d{1,3})(?: ?(?:,|\/|sobre|con|y|a))? ?(\d{1,3})\b/))){let a=+m[1],b=+m[2];if(a<30)a*=10;if(b<20)b*=10;if(a>=60&&a<=260&&b>=30&&b<=160&&a>b){d.sv.pas=a;d.sv.pad=b;S0.push('presión '+a+'/'+b);}else return{ok:false,msg:'La presión no me cierra. Decila así: «presión 120 80».'};}
 if((m=t.match(/\bpes(?:o|a)(?: de)? (\d{1,3}(?:\.\d)?)/))){d.sv.peso=+m[1];S0.push('peso '+m[1].replace('.',',')+' Kg.');}
 if((m=t.match(/\b(?:talla|mide|altura)(?: de)? (\d(?:\.\d{1,2})|\d{2,3})/))){let v=+m[1];if(v<3)v=Math.round(v*100);d.sv.talla=v;S0.push('talla '+v+' cm');}
 if((m=t.match(/\bglu[cs]emia(?: de| en)? (\d{2,3})/))){d.sv.glu=+m[1];S0.push('glucemia '+m[1]);}
 if((m=t.match(/\bsaturacion(?: de| en)? (\d{2,3})/))&&+m[1]<=100){d.sv.sat=+m[1];S0.push('saturación '+m[1]+' %');}
 if((m=t.match(/\btemperatura(?: de)? (\d{2}(?:\.\d)?)/))){d.ev.push('Temperatura '+m[1].replace('.',',')+' °C.');S0.push('temperatura '+m[1].replace('.',',')+' °C');}
 if(S0.length)return{ok:true,msg:punto(cap(S0.join(', ')))};
 /* turno */
 if(esTurno(t))return turno(t,d,c);
 /* presupuesto */
 if((m=t.match(/descuento(?: del?| de un)? (\d{1,2})/))||(m=t.match(/(\d{1,2}) ?(?:por ciento|%) de descuento/))){d.desc=Math.min(50,+m[1]);V.tv='pre';return{ok:true,msg:'Descuento del '+d.desc+' %. Total: '+money(totD(d).fin)+'.'};}
 if((m=t.match(/\ben (\d{1,2}) cuotas/))&&d.items.length){d.cuotas=Math.min(12,Math.max(1,+m[1]));return{ok:true,msg:d.cuotas+' cuotas de '+money(Math.round(totD(d).fin/d.cuotas))+'.'};}
 const pr=practica(t),pz=od?piezas(t):[],fa=od?caras(t):[];
 if((m=t.match(/\b(?:en vez de \d+(?:\.\d+)? ?,? ?)?(?:pone(?:lo|la)?|deja(?:lo|la)?|cambia(?:lo|la)?|que sea|baja(?:lo|la)?|subi(?:lo|la)?)\b.*?\b(?:en|a) (\d+(?:\.\d+)?)\s*$/))&&d.items.length){const it=(pr&&d.items.find(i=>inom(i)===pr.name))||(!pr&&d.items[d.items.length-1]);if(it){it.precio=pesos(+m[1]);V.tv='pre';return{ok:true,msg:lblIt(it)+' ahora sale '+money(it.precio)+'.'};}}
 if((m=t.match(/^(?:saca|sacar|quita|quitar|borra|borrar)\b/))&&pr&&d.items.some(i=>inom(i)===pr.name)){d.items=d.items.filter(i=>inom(i)!==pr.name||(pz.length&&!pz.includes(i.pieza)));return{ok:true,msg:'Saqué '+pr.name+' del presupuesto.'};}
 if(od&&pz.length){const r=dental(t,pz,fa,pr,d);if(r)return r;}
 if(pr&&/presupuest|cotiza|agrega|suma|cobra|necesita|indic|hay que|vamos a|hacer/.test(t)){const nn=(t.match(/\b(\d{1,2}) sesion/)||[])[1];const r=sumarItem(pr,'',precioDe(t));V.tv='pre';if(nn&&+nn>1)for(let i=1;i<Math.min(20,+nn);i++)d.items.push(Object.assign({},r.it,{id:uid()}));
  return{ok:true,msg:r.falta?pr.name+': ¿a qué precio?':'Presupuesto: '+(nn>1?nn+' × ':'')+pr.name+', '+money(imp(h.cob.os,r.it).tot)+(nn>1?' cada una':'')+'.'};}
 if((m=raw.match(/^dolor (?:de )?(\d{1,2})/i))){d.ev.push('Dolor '+m[1]+' de 10.');return{ok:true,msg:'Dolor '+m[1]+' de 10.'};}
 return null;}
function dental(t,pz,fa,pr,d){const T=odoT(),L=[];const plan=/indic|hay que|necesita|vamos a|le vamos|hacerle|haremos|presupuest|para hacer/.test(t);const aus=/\b(falta|ausente|no tiene|perdid|no esta)\b/.test(t),ext=/\b(extraccion|extraer|sacar la pieza)\b/.test(t),limp=/\b(sana|sano|borra|borrar|limpia la pieza)\b/.test(t);
 const est=/\bcaries\b/.test(t)?'c':/\b(ya (?:esta )?hech|realizad|terminad|termine|hicimos|hice|quedo hech)/.test(t)?'h':/\b(restauracion|obturacion|amalgama)\b/.test(t)||(/\bresina\b/.test(t)&&!plan&&/\btiene\b/.test(t))?'r':(plan||pr)&&!aus&&!ext?'i':'';
 if(!est&&!aus&&!ext&&!limp)return null;const F=fa.length?fa:['O'];let falta=false;
 pz.forEach(p=>{const o=JSON.parse(JSON.stringify(T[p]||{f:{},t:''}));if(limp){o.f={};o.t='';}else{if(aus)o.t='aus';else if(ext)o.t='ext';if(est&&!aus&&!ext)F.forEach(f=>o.f[f]=est);if(est==='h'&&o.t==='ext')o.t='aus';}d.odo[p]=o;
  let s=limp?p+': sin hallazgos':aus?p+': pieza ausente':ext?p+': extracción indicada':est==='i'?p+': indicada '+(pr?pr.name.toLowerCase():'prestación')+(fa.length?', cara '+F.map(f=>CARA[f]).join(' y '):''):est==='h'?p+': '+(pr?pr.name.toLowerCase():'prestación')+' realizada':p+': '+EST[est]+' '+F.map(f=>CARA[f]).join(' y ')+(fa.length?'':' (cara no indicada: revisar)');
  if((plan||/implante|corona|puente|protesis/.test(t))&&pr&&est!=='h'){const r=sumarItem(pr,p,precioDe(t.replace(new RegExp('\\b'+p+'\\b','g'),'')));if(r.falta)falta=r.it;s+=(aus||ext?', se presupuesta '+pr.name.toLowerCase():'');}
  L.push(s);d.ev.push(punto(s.replace(' (cara no indicada: revisar)','')));});
 V.tv='odo';return{ok:true,msg:L.join('. ')+'.'+(falta?' ¿A qué precio el '+falta.name.toLowerCase()+'?':'')};}
const esTurno=t=>/\b(turno|sobreturno|control (?:en|el|para)|agendal[oae]?|agendar|que vuelva|vuelve)\b/.test(t)||(/\banota(?:lo|la|r)\b/.test(t)&&/\ba las? \d/.test(t));
function turno(t,d,c){const p=(d.turno&&!VOZ.fecha(t,now()))?d.turno.day:'',day=VOZ.fecha(t,now())||p,min=VOZ.hora(t,BC_OPEN),sobre=/sobreturno|igual|de todas formas/.test(t);const e=bcEmp(d.prof)||bcBarbs()[0];
 if(!day)return{ok:false,msg:'¿Para qué día? Decí, por ejemplo: «turno el jueves a las 4 y cuarto».'};
 const pr=practica(t),svc=pr&&pr.svc?pr.svc:BC_SVC[RK()==='odonto'?0:1][0],dur=bcSvcDur([svc]);const dd=dmyX(day);
 if(bcDow(day)===0)return{ok:false,msg:'El '+dd+' es domingo y está cerrado.'};
 const lib=bcSlots(e.bc.br,e.id,day,dur).map(x=>x.t);const cerca=(q)=>lib.map(h=>({h,k:Math.abs(+h.slice(0,2)*60+ +h.slice(3)-q)})).sort((a,b)=>a.k-b.k).slice(0,3).map(x=>x.h).sort();
 if(min==null){V.pideDia=day;d.turno=null;return{ok:!!lib.length,lee:true,msg:lib.length?'El '+dd+' hay lugar a las '+cerca(15*60).join(', ')+'. ¿A qué hora?':'El '+dd+' no queda lugar.'};}
 if(min<BC_OPEN||min+dur>BC_CLOSE)return{ok:false,msg:'Ese horario está fuera de la atención ('+bcHM(BC_OPEN)+' a '+bcHM(BC_CLOSE)+').'};
 const ocup=!bcFree(e.id,day,min,dur);if(ocup&&!sobre)return{ok:false,msg:'El '+dd+' a las '+bcHM(min)+' está ocupado.'+(lib.length?' Hay a las '+cerca(min).join(', ')+'.':'')+' Decí la hora, o «sobreturno el… a las…».'};
 d.turno={day,t:min,svc,dur,barb:e.id,br:e.bc.br,sobre:ocup};return{ok:true,msg:(ocup?'Sobreturno':'Turno')+' el '+dd+' a las '+bcHM(min)+' con '+bcBN(e.id)+'. Se reserva al firmar.'};}
function paciente(q){q=q.replace(/^(la|el|de|del|a)\s+/,'').trim();const W=q.split(/\s+/).filter(w=>w.length>1);const L=(S.customers||[]).filter(c=>c.bc).filter(c=>{const n=VOZ.fold(nm(c));return W.every(w=>n.split(/\s+/).some(x=>x.startsWith(w)));});
 const hoy=L.filter(c=>G().turnos.some(t=>t.cust===c.id&&t.day===td()&&t.st!=='cancel'));const R=hoy.length===1?hoy:L;if(R.length===1){elegir(R[0].id);return{ok:true,lee:true,msg:'Ficha abierta.'};}
 return{ok:false,msg:R.length?'Hay '+R.length+' pacientes con ese nombre. Elegilo de la lista.':'No encontré ese paciente.'};}
function elegir(id){V.cust=id;V.pide=null;V.zoom=1;V.tv=RK()==='odonto'?'odo':'pre';const d=dr();if(!d.prof){const t=G().turnos.filter(x=>x.cust===id&&x.day===td()).sort((a,b)=>(b.st==='atend')-(a.st==='atend'))[0];d.prof=(user&&bcEmp(user.empId)&&bcEmp(user.empId).bc?user.empId:'')||(t&&t.barb)||(bcBarbs()[0]||{}).id;}}
function deshacer(){const i=V.log.findIndex(l=>l.snap&&!l.des&&l.cust===V.cust);if(i<0)return false;const L=V.log[i];V.dr[L.cust]=JSON.parse(L.snap)||nuevo();L.des=true;return true;}

/* ---------- escuchar ---------- */
function decir(m){if(!V.say||!window.speechSynthesis||typeof asisDecir!=='function')return;try{V.mudo=true;asisDecir(m,true);const f=()=>{if(speechSynthesis.speaking||speechSynthesis.pending)return setTimeout(f,150);setTimeout(()=>{V.mudo=false;},250);};setTimeout(f,200);setTimeout(()=>{V.mudo=false;},15000);}catch(e){V.mudo=false;}}
V.oir=raw=>{const r=frase(raw);if(!r)return null;V.oyo='';if(curScreen==='mdvoz')rerender();if(r.msg)decir(r.msg);return r;};
V.parar=()=>{V.on=false;try{V.rec&&V.rec.stop();}catch(e){}V.rec=null;clearTimeout(V.tm);};
const vida=()=>{clearTimeout(V.tm);V.tm=setTimeout(()=>{if(V.on){V.parar();if(curScreen==='mdvoz')rerender();toast('Dejé de escuchar: pasaron 5 minutos sin que hables.');}},3e5);};
function escuchar(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('Este navegador no reconoce voz. Usá Chrome o Edge, o escribí la frase.',1);
 const r=V.rec=new SR();r.lang='es-AR';r.continuous=true;r.interimResults=true;r.onresult=ev=>{if(V.mudo)return;let it='';for(let i=ev.resultIndex;i<ev.results.length;i++){const x=ev.results[i];if(x.isFinal){vida();V.oir(x[0].transcript);}else it+=x[0].transcript;}const o=$('#mv-oyo');if(o&&it)o.textContent=it;};
 r.onerror=ev=>{if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){V.parar();toast('El micrófono está bloqueado. Permitilo en el candado de la barra del navegador.',1);rerender();}else if(ev.error==='network'){V.parar();toast('Para dictar hace falta internet. Podés escribir la frase.',1);rerender();}};
 r.onend=()=>{if(V.rec!==r)return;if(V.on&&curScreen==='mdvoz'&&user)setTimeout(()=>{try{if(V.on&&V.rec===r)r.start();}catch(e){}},300);else{V.on=false;V.rec=null;}};
 try{r.start();V.on=true;vida();}catch(e){V.on=false;}}
A.mvMic=()=>{if(V.on)V.parar();else{if(!V.cust&&!V.aviso)V.aviso=1;escuchar();}rerender();};
A.mvSay=()=>{V.say=!V.say;if(!V.say)try{speechSynthesis.cancel();}catch(e){}V.mudo=false;rerender();};
A.mvEj=el=>V.oir(el.dataset.t);A.mvUndo=()=>{if(!deshacer())return toast('No hay nada para deshacer.');rerender();};
A.mvEsc=()=>{const x=val('mv-tx').trim();if(!x)return;const el=$('#mv-tx');if(el)el.value='';V.oir(x);setTimeout(()=>{const i=$('#mv-tx');if(i&&innerWidth>700)i.focus();},30);};
A.mvEvo=el=>{const l=V.log.find(x=>x.id===el.dataset.id);if(!l||!V.cust)return;const s=JSON.stringify(dr());dr().ev.push(punto(cap(l.raw)));l.ok=true;l.snap=s;l.cust=V.cust;l.msg='Sumado a la evolución.';rerender();};
A.mvQ=el=>{const d=dr(),k=el.dataset.k,i=+el.dataset.i;if(Array.isArray(d[k]))d[k].splice(i,1);else if(k==='turno')d.turno=null;else if(k==='sv')d.sv={};else if(k==='desc')d.desc=0;rerender();};
A.mvIr=el=>{const t=bcTur(el.dataset.id);if(t&&t.cust)elegir(t.cust);go('mdvoz');};
A.mvLimpiar=()=>modal('Descartar el borrador','<p>Se borra lo dictado de este paciente que todavía no se firmó.</p>',{okText:'Descartar',onOk:()=>{V.dr[V.cust]=nuevo();elegir(V.cust);V.log=[];rerender();}});
function leerPantalla(){const e=$('#mv-ev');if(e&&V.cust&&e.dataset.c===V.cust)dr().ev=e.value.split('\n').map(x=>x.trim()).filter(Boolean);}

/* ---------- revisar y firmar ---------- */
A.mvRev=()=>{leerPantalla();const d=dr(),c=custOf(V.cust);if(!c)return toast('Elegí el paciente.',1);if(!hayAlgo(d))return toast('Todavía no hay nada para firmar.',1);const x=totD(d);
 const F=[];if(d.motivo)F.push(['Motivo',esc(d.motivo)]);if(d.ev.length)F.push(['Evolución',d.ev.map(esc).join('<br>')]);if(d.dx)F.push(['Diagnóstico',esc(d.dx)]);if(Object.keys(d.sv).length)F.push(['Signos',esc(svTxt(d.sv))]);if(Object.keys(d.odo).length)F.push(['Odontograma','Piezas '+Object.keys(d.odo).sort().join(', ')]);if(d.alerg.length)F.push(['Alergias nuevas','<b>'+d.alerg.map(esc).join(', ')+'</b>']);if(d.med.length)F.push(['Medicación habitual',d.med.map(esc).join(', ')]);if(d.docs.length)F.push(['Documentos (copia)',d.docs.map(z=>esc(z.tipo+': '+z.txt)).join('<br>')]);if(d.items.length)F.push(['Presupuesto',d.items.length+' práctica(s) · a cargo del paciente '+money(x.fin)]);if(d.turno)F.push([d.turno.sobre?'Sobreturno':'Próximo turno',dmyX(d.turno.day)+' · '+bcHM(d.turno.t)]);
 const CH=d.docs.filter(z=>z.tipo==='Receta').map(z=>[z.txt,choque(z.txt,hc(c.id).alerg.concat(d.alerg))]).filter(z=>z[1]);const sinP=d.items.some(i=>!i.svc&&i.precio==null);
 modal('Revisar y firmar · '+nm(c),`<div class="tw"><table><tbody>${F.map(([a,b])=>`<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table></div><label for="mv-p">Firma</label><select id="mv-p">${bcBarbs().map(e=>`<option value="${e.id}"${d.prof===e.id?' selected':''}>${esc(bcBN(e.id))}</option>`).join('')}</select>${CH.length?`<p class="warnbox"><b>Revisá la receta:</b>&nbsp;${CH.map(z=>esc(z[0])+' (alergia a '+esc(z[1])+')').join(', ')}</p>`:''}${sinP?'<p class="warnbox">Hay prácticas sin precio: van al presupuesto en $ 0. Podés completarlo antes de firmar.</p>':''}<p class="sm mut">Leé lo que se transcribió: al firmar entra en la historia clínica con tu nombre, fecha y hora.</p>`,{okText:'Firmar y guardar',onOk:()=>{d.prof=val('mv-p');firmar(c,d);}});};
const svTxt=v=>[v.pas?'presión '+v.pas+'/'+v.pad:'',v.peso?'peso '+String(v.peso).replace('.',',')+' Kg.':'',v.talla?'talla '+v.talla+' cm':'',v.glu?'glucemia '+v.glu:'',v.sat?'saturación '+v.sat+' %':''].filter(Boolean).join(' · ');
function firmar(c,d){const h=hc(c.id),e=bcEmp(d.prof),pr=bcBN(e.id),t0=td();
 if(d.ev.length||d.motivo||d.dx||Object.keys(d.sv).length){h.ev.push({id:uid(),d:t0,ts:now(),prof:pr,esp:e.bc.esp,motivo:d.motivo,txt:(d.ev.join('\n')+(Object.keys(d.sv).length?(d.ev.length?'\n':'')+cap(svTxt(d.sv))+'.':''))||'Consulta.',dx:d.dx,firm:true,voz:true});h.ult=t0;audit('HCE_EVOLUCION',nm(c)+' · '+pr+' · manos libres');}
 Object.keys(d.odo).forEach(p=>h.odo[p]=d.odo[p]);if(Object.keys(d.odo).length)audit('ODONTOGRAMA','piezas '+Object.keys(d.odo).join(', ')+' · manos libres');
 if(d.sv.pas){const u=h.sv.slice().sort((a,b)=>a.d.localeCompare(b.d)).pop()||{};h.sv.push({d:t0,pas:d.sv.pas,pad:d.sv.pad,peso:d.sv.peso||u.peso,talla:d.sv.talla||u.talla,glu:d.sv.glu||u.glu,sat:d.sv.sat||u.sat});}
 d.alerg.forEach(a=>{if(!h.alerg.includes(a))h.alerg.push(a);});d.med.forEach(a=>{if(!h.med.includes(a))h.med.push(a);});
 d.docs.forEach(z=>{h.docs.push({id:uid(),d:t0,tipo:z.tipo,txt:z.txt,prof:pr,pend:z.tipo==='Orden'});audit('HCE_'+z.tipo.toUpperCase(),nm(c));});
 let plan=null;if(d.items.length){const os=h.cob.os;plan={id:uid(),cust:c.id,tit:RK()==='odonto'?'Plan de tratamiento odontológico':'Plan de tratamiento',d:t0,cuotas:d.cuotas||1,pag:[],items:d.items.map(i=>{const o=Object.assign({},i);if(d.desc)o.precio=Math.round((i.precio!=null?i.precio:imp(os,i).tot)*(100-d.desc)/10000)*100;return o;})};(ST().planes=ST().planes||[]).push(plan);audit('PLAN_GUARDADO',nm(c)+' · manos libres');}
 let tx='';if(d.turno){const z=d.turno;if(!bcFree(z.barb,z.day,z.t,z.dur)&&!z.sobre){save();d.turno=null;tx=' El horario del turno se ocupó: elegí otro.';}else{bcNewTurno({br:z.br,barb:z.barb,day:z.day,t:z.t,dur:z.dur,svcs:[z.svc],cust:c.id,name:nm(c),tel:c.wa||'',st:'conf',origin:'mostrador',note:z.sobre?'Sobreturno pedido por el profesional':''});tx=' Turno reservado.';}}
 V.dr[c.id]=nuevo();V.dr[c.id].prof=d.prof;V.log=[];V.ult=plan?{cust:c.id,plan:plan.id}:null;save();rerender();toast('Firmado y guardado.'+tx,/ocupó/.test(tx)?1:0);}

/* ---------- pantalla para el paciente ---------- */
window.mdPac=()=>{if(!user||!V.cust)return'<p class="v">Bienvenido</p>';const c=custOf(V.cust),h=hc(V.cust),d=dr();if(!c)return'';
 const U=V.ult&&V.ult.cust===V.cust&&!d.items.length?(ST().planes||[]).find(p=>p.id===V.ult.plan):null;const its=U?U.items:d.items;
 if(V.tv==='img'&&h.adj.length){const a=h.adj[h.adj.length-1];return'<h2>'+esc(a.n)+'</h2><div class="im"><img src="'+a.u+'" style="transform:scale('+V.zoom+')" alt=""></div>';}
 if(V.tv==='pre'||RK()!=='odonto'){if(!its.length)return'<p class="v">Hola, '+esc(c.name)+'</p>';const x=U?Object.assign(plTot(U),{desc:0}):totD(d);const fin=U?x.pac:x.fin,cu=U?U.cuotas:d.cuotas;return'<h2>Tu presupuesto</h2>'+its.map(i=>'<div class="r"><span>'+esc(lblIt(i))+'</span><b>'+money(imp(h.cob.os,i).pac)+'</b></div>').join('')+(x.desc?'<div class="r"><span>Descuento '+d.desc+' %</span><b>−'+money(x.desc)+'</b></div>':'')+'<div class="r t"><span>Total a tu cargo</span><b>'+money(fin)+'</b></div>'+(cu>1?'<p>'+cu+' cuotas de '+money(Math.round(fin/cu))+'</p>':'');}
 return'<h2>Tu boca hoy</h2><div class="od">'+svgOdo()+'</div><p class="ley"><i style="background:#ef4444"></i>Caries <i style="background:#3b82f6"></i>Arreglo anterior <i style="background:#f59e0b"></i>Para hacer <i style="background:#22c55e"></i>Hecho</p>';};
const svgOdo=()=>((odoHTML(Object.assign({},hc(V.cust),{odo:odoT()})).match(/<svg[\s\S]*?<\/svg>/)||[''])[0]).replace(/max-width:760px/,'max-width:none');
A.mvTV=()=>{const w=window.open('','vbpac');if(!w)return toast('Permití las ventanas emergentes para abrir la pantalla del paciente.',1);w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(S.tenant.name)}</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a}header{padding:20px 36px;font-size:26px;font-weight:700;border-bottom:4px solid ${getComputedStyle(document.documentElement).getPropertyValue('--gold')||'#0e7490'}}#p{padding:24px 36px}h2{font-size:38px;margin:0 0 18px}.v{font-size:52px;text-align:center;margin-top:22vh}.r{display:flex;justify-content:space-between;gap:24px;font-size:32px;padding:14px 0;border-bottom:1px solid #cbd5e1}.t{font-size:42px;border:0;padding-top:22px}p{font-size:26px}.ley i{display:inline-block;width:22px;height:22px;border-radius:6px;margin:0 8px 0 20px;vertical-align:-3px}.od svg{width:100%;height:auto}.im{overflow:hidden;height:74vh;display:grid;place-items:center}.im img{max-width:100%;max-height:74vh;transition:transform .3s}</style></head><body><header>${esc(S.tenant.name)}</header><div id="p"></div><script>var u='';function d(){try{var h=window.opener.mdPac();if(h!==u){u=h;document.getElementById('p').innerHTML=h;}}catch(e){}}d();setInterval(d,700);<\/script></body></html>`);w.document.close();};
A.mvVer=el=>{V.tv=el.dataset.v;rerender();};

/* ---------- pantalla ---------- */
const EJ={odonto:['caries oclusal en el 16','en el 36 falta la pieza, le vamos a hacer un implante a 850 mil','hay que hacer una resina en el 26 oclusal','el implante, en vez de 850, ponelo en 650','descuento del 10 por ciento','leeme las piezas','turno en 7 días a las 4 y cuarto'],
 medico:['motivo dolor de cabeza hace tres días','presión 120 80, peso 72','anotá examen neurológico normal','diagnóstico cefalea tensional','orden hemograma y glucemia','¿tiene alergias?','control en 15 días a las 5 y media'],
 clinica:['motivo control anual','presión 130 85','anotá examen cardiológico normal','orden ecocardiograma','¿qué medicación toma?','control en un mes a las 11'],
 kinesio:['motivo lumbalgia','dolor 7 de 10','anotá movilidad reducida, se trabaja con calor y elongación','presupuestá 10 sesiones de kinesiología','turno el jueves a las 4 y media'],
 psico:['motivo ansiedad','anotá buena adherencia, se trabaja registro semanal','turno en una semana a las 6 de la tarde']};
reg('mdvoz','Manos libres','voz','bc_agenda',()=>{ensureMed();const at=G().turnos.filter(t=>t.day===td()&&t.cust&&['llego','llam','atend'].includes(t.st)).sort((a,b)=>(b.st==='atend')-(a.st==='atend')||a.t-b.t);const mia=user&&user.empId&&bcEmp(user.empId)&&bcEmp(user.empId).bc?at.filter(t=>t.barb===user.empId):at;
 if(!V.cust||!custOf(V.cust)){V.cust='';const z=mia.find(t=>t.st==='atend')||mia[0];if(z)elegir(z.cust);}
 const c=custOf(V.cust),h=c?hc(V.cust):null,d=c?dr():null,od=RK()==='odonto';const C=(S.customers||[]).filter(x=>x.bc).slice().sort((a,b)=>nm(a).localeCompare(nm(b),'es'));
 const SR=!!(window.SpeechRecognition||window.webkitSpeechRecognition);const x=(k,i)=>`<button class="btn sm vb-ib" data-act="mvQ" data-k="${k}" data-i="${i||0}" aria-label="Quitar">✕</button>`;
 const bloque=(t,b)=>`<div class="card mv-b"><h3>${t}</h3>${b}</div>`;const T=d?totD(d):null;
 return `<div class="row" style="flex-wrap:wrap;gap:.4rem;align-items:center"><h1 class="sp">Manos libres</h1><button class="btn sm" data-act="mvSay" aria-pressed="${V.say}">${V.say?'🔊 Responde en voz alta':'🔇 Responde en silencio'}</button><button class="btn sm" data-act="mvTV">📺 Pantalla del paciente</button></div>
 <p class="sm mut">Hablá mientras atendés: la ficha se completa sola en un borrador. Nada queda en la historia clínica hasta que toques «Firmar y guardar».</p>
 <div class="card mv-top"><div class="mv-mic"><button class="mv-btn${V.on?' on':''}" data-act="mvMic" aria-pressed="${V.on}" ${SR?'':'disabled'}><span aria-hidden="true">🎙</span><b>${V.on?'Escuchando · tocá para pausar':'Empezar a escuchar'}</b></button><p id="mv-oyo" class="mv-oyo" aria-live="polite">${V.on?'Te escucho…':SR?'':'Este navegador no reconoce voz: escribí la frase, o usá Chrome o Edge.'}</p></div>
  <div class="mv-cc"><label for="mv-c">Paciente</label><select id="mv-c"><option value="">— elegir —</option>${mia.length?`<optgroup label="En el consultorio ahora">${mia.map(t=>`<option value="${t.cust}"${t.cust===V.cust?' selected':''}>${esc(t.name)} · ${bcHM(t.t)}</option>`).join('')}</optgroup>`:''}<optgroup label="Todos">${C.filter(z=>!mia.some(t=>t.cust===z.id)).map(z=>`<option value="${z.id}"${z.id===V.cust?' selected':''}>${esc(nm(z))}</option>`).join('')}</optgroup></select>
  ${h&&(h.alerg.length||h.riesgo.length)?`<p class="sm" style="margin:.4rem 0 0">${h.alerg.map(a=>`<span class="tag bad">Alergia: ${esc(a)}</span>`).join(' ')} ${h.riesgo.map(a=>`<span class="tag warn">${esc(a)}</span>`).join(' ')}</p>`:''}
  <div class="row" style="gap:.4rem;margin-top:.5rem"><input id="mv-tx" class="sp" autocomplete="off" placeholder="O escribí la frase…" aria-label="Escribir la frase"><button class="btn" data-act="mvEsc">Enviar</button></div></div></div>
 <div class="mv-priv">🔒 El navegador transcribe el audio por internet (en Chrome lo procesa Google). Avisale al paciente y evitá decir su nombre completo o DNI. El sistema no guarda grabaciones.</div>
 ${c?`<div class="mv-g"><div>
  ${V.log.length?bloque('Lo que entendí',`<div class="mv-log">${V.log.slice(0,6).map(l=>`<div class="mv-l${l.ok?'':' no'}${l.des?' des':''}"><small>«${esc(l.raw)}»</small><div>${esc(l.msg)}</div>${!l.ok&&!l.des?`<button class="btn sm" data-act="mvEvo" data-id="${l.id}">Sumar a la evolución</button>`:''}</div>`).join('')}</div><button class="btn sm" data-act="mvUndo" style="margin-top:.4rem">↩ Deshacer lo último</button>`):''}
  ${bloque('Probá decir',`<div class="mv-ej">${(EJ[RK()]||EJ.medico).map(e=>`<button class="btn sm" data-act="mvEj" data-t="${esc(e)}">${esc(e)}</button>`).join('')}</div>`)}</div>
  <div>${od?bloque('Odontograma',`<div class="mv-od">${svgOdo()}</div><p class="sm mut">Rojo: caries · Azul: restauración · Naranja: indicada · Verde: realizada</p>`):''}
  ${bloque('Evolución',`${d.motivo?`<p class="sm"><b>Motivo:</b> ${esc(d.motivo)}</p>`:''}<textarea id="mv-ev" data-c="${V.cust}" rows="${Math.min(8,Math.max(3,d.ev.length+1))}" placeholder="Lo que dictes aparece acá. También lo podés corregir a mano." aria-label="Evolución">${esc(d.ev.join('\n'))}</textarea>${d.dx?`<p class="sm"><b>Diagnóstico:</b> ${esc(d.dx)}</p>`:''}${Object.keys(d.sv).length?`<p class="sm"><b>Signos:</b> ${esc(svTxt(d.sv))} ${x('sv')}</p>`:''}${d.alerg.map((a,i)=>`<p class="sm"><span class="tag bad">Alergia nueva: ${esc(a)}</span> ${x('alerg',i)}</p>`).join('')}${d.med.map((a,i)=>`<p class="sm">Medicación: ${esc(a)} ${x('med',i)}</p>`).join('')}`)}
  ${d.items.length?bloque('Presupuesto',`<div class="tw"><table><tbody>${d.items.map((i,n)=>`<tr><td>${esc(lblIt(i))}</td><td class="r"><b>${!i.svc&&i.precio==null?'sin precio':money(imp(h.cob.os,i).pac)}</b>${imp(h.cob.os,i).cov?`<div class="sm mut">cubre ${money(imp(h.cob.os,i).cov)}</div>`:''}</td><td class="r">${x('items',n)}</td></tr>`).join('')}${T.desc?`<tr><td>Descuento ${d.desc} %</td><td class="r">−${money(T.desc)}</td><td class="r">${x('desc')}</td></tr>`:''}<tr><td><b>A cargo del paciente</b></td><td class="r"><b>${money(T.fin)}</b></td><td></td></tr></tbody></table></div>${d.cuotas>1?`<p class="sm">${d.cuotas} cuotas de ${money(Math.round(T.fin/d.cuotas))}</p>`:''}`):''}
  ${d.docs.length?bloque('Recetas y órdenes',d.docs.map((z,i)=>`<p class="sm"><span class="tag">${esc(z.tipo)}</span> ${esc(z.txt)} ${x('docs',i)}</p>`).join('')+'<p class="sm mut">Quedan como copia. La receta u orden válida se emite en la plataforma registrada que use el profesional.</p>'):''}
  ${d.turno?bloque(d.turno.sobre?'Sobreturno':'Próximo turno',`<p>${dmyX(d.turno.day)} a las <b>${bcHM(d.turno.t)}</b> con ${esc(bcBN(d.turno.barb))} ${x('turno')}</p>`):''}
  <div class="row mv-pie"><button class="btn gold" data-act="mvRev">Revisar y firmar</button>${hayAlgo(d)?'<button class="btn" data-act="mvLimpiar">Descartar</button>':''}${V.ult&&V.ult.cust===V.cust?`<button class="btn" data-act="plOpen" data-id="${V.ult.plan}">Abrir y enviar el presupuesto</button>`:''}</div></div></div>`:'<div class="card"><p class="mut">Elegí el paciente, o decí «abrí la ficha de…».</p></div>'}
`;},
 ()=>{const s=$('#mv-c');if(s)s.addEventListener('change',()=>{leerPantalla();if(s.value)elegir(s.value);else V.cust='';V.log=[];rerender();});const e=$('#mv-ev');if(e)e.addEventListener('input',leerPantalla);const i=$('#mv-tx');if(i)i.addEventListener('keydown',k=>{if(k.key==='Enter'){k.preventDefault();A.mvEsc();}});},'Barbería');
setInterval(()=>{if(V.on&&(curScreen!=='mdvoz'||!user))V.parar();},1000);
if(typeof A.logout==='function'){const o=A.logout;A.logout=function(){V.parar();V.cust='';V.dr={};V.log=[];V.ult=null;return o.apply(this,arguments);};}
try{UX_DESC.mdvoz='Dictá mientras atendés: odontograma, evolución, presupuesto, recetas y próximo turno.';const i=NAV.findIndex(q=>q[0]==='mdhce');NAV.splice(i<0?NAV.length:i,0,['mdvoz','Barbería']);UX_SEC_OF.mdvoz='Barbería';if(!UX_COMPACT_OK.includes('mdvoz'))UX_COMPACT_OK.push('mdvoz');}catch(e){}
const st=document.createElement('style');st.textContent=`.mv-top{display:grid;grid-template-columns:minmax(240px,1fr) minmax(280px,1.3fr);gap:1rem;align-items:center;margin:.6rem 0}.mv-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:.7rem;min-height:72px;border-radius:18px;border:2px solid var(--gold);background:transparent;color:inherit;font:inherit;cursor:pointer}.mv-btn span{font-size:1.7rem}.mv-btn.on{background:#b91c1c;border-color:#b91c1c;color:#fff;animation:mvp 1.6s infinite}.mv-btn:disabled{opacity:.5;cursor:default}@keyframes mvp{50%{box-shadow:0 0 0 10px rgba(185,28,28,.16)}}@media (prefers-reduced-motion:reduce){.mv-btn.on{animation:none}}.mv-priv{font-size:.82rem;opacity:.8;margin:.2rem 0 .8rem}.mv-oyo{min-height:1.4em;margin:.5rem 0 0;text-align:center;font-style:italic;opacity:.8}.mv-g{display:grid;grid-template-columns:minmax(260px,.8fr) minmax(320px,1.4fr);gap:1rem;align-items:start}.mv-b{margin-bottom:.8rem}.mv-b h3{margin-top:0}.mv-l{padding:.5rem .65rem;border-left:4px solid #15803d;background:rgba(127,127,127,.08);border-radius:8px;margin-bottom:.4rem}.mv-l.no{border-color:#d97706}.mv-l.des{opacity:.45;text-decoration:line-through}.mv-l small{opacity:.7}.mv-ej{display:flex;flex-wrap:wrap;gap:.35rem}.mv-ej .btn{white-space:normal;text-align:left}.mv-od svg{width:100%;height:auto}.mv-pie{gap:.5rem;flex-wrap:wrap;margin:.4rem 0 1rem}#mv-ev{width:100%}@media (max-width:820px){.mv-top,.mv-g{grid-template-columns:minmax(0,1fr)}}`;document.head.appendChild(st);
})();
