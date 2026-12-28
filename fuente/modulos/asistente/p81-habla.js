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
