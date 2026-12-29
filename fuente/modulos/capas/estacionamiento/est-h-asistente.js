/* ===== est-h · V29.30 · Playa de estacionamiento: el asistente ✨ también maneja la playa =====
   «Entra una camioneta AG 345 BC», «¿cuánto debe el 101?», «cobrale la salida al 101», «¿hay lugar para motos?», «¿quién me debe la cuota?» y «escribile a Raúl»,
   «¿qué autos llevan más tiempo?», «¿cuánto entró hoy en la playa?». Usa las mismas pantallas, tarifa y controles (moroso con PIN): el asistente deja todo cargado y la persona confirma. */
(function(){if(typeof asisReg!=='function'||typeof isEstBuild!=='function'||!isEstBuild()||!window.EST||typeof VOZ==='undefined')return;
const X=window.EST,D=X.D,N=q=>VOZ.num(q).replace(/ , /g,' ').replace(/\s+/g,' ').trim();
const hoy=()=>dkey(now()),nm=c=>custFull(c||{}).replace(/ \(ejemplo\)/g,'').trim(),dm=d=>+d.slice(8)+'/'+ +d.slice(5,7);
const R=(msg,go)=>({state:'ejecutado',msg,go:go&&SCREENS[go]&&(!SCREENS[go].perm||can(SCREENS[go].perm))?go:null}),no=m=>({state:'rechazado',msg:m});
const lista=(L,f,n)=>L.slice(0,n||5).map(x=>'• '+f(x)).join('\n')+(L.length>(n||5)?'\n… y '+(L.length-(n||5))+' más.':'');
const PREG=/^(?:a |en )?(?:que|quien(?:es)?|cuant\w+|cual(?:es)?|hay|donde|como|tengo|tenemos|queda\w*)\b/;
const NOPAT=new Set(['el','la','al','de','en','un','lo','es','se','me','le','ya','por','del','las','los','una','con','que','hay','dia','hoy','hora','moto','auto']);
/* la patente dicha: «AG 345 BC», «a g 3 4 5 b c», «ABC 123» */
function patente(t){const T=t.replace(/(\d)(?=[a-zñ])/g,'$1 ').replace(/([a-zñ])(?=\d)/g,'$1 ').split(' ');let i=T.findIndex(w=>/^\d{3}$/.test(w)),j=i,num=i<0?'':T[i];
 if(i<0){i=T.findIndex((w,k)=>/^\d$/.test(w)&&/^\d$/.test(T[k+1]||'')&&/^\d$/.test(T[k+2]||''));if(i<0)return null;j=i+2;num=T.slice(i,i+3).join('');}
 const let1=(k,s)=>{let o='';for(;k>=0&&k<T.length&&/^[a-zñ]{1,3}$/.test(T[k])&&!(T[k].length>1&&NOPAT.has(T[k]))&&(o+T[k]).length<=3;k+=s){o=s<0?T[k]+o:o+T[k];if(T[k].length>1)break;}return o.toUpperCase();};
 const a=let1(i-1,-1),b=let1(j+1,1);for(const p of [a.slice(-2)+num+b.slice(0,2),a.slice(-3)+num,num+b.slice(0,3),a.slice(-1)+num+b.slice(0,3)])if(X.patOk(p))return{num,pat:X.patN(p)};return{num,pat:''};}
/* el auto que está adentro: por patente, por los tres números o por número de ticket */
function autos(t){const p=patente(t),L=X.adentro();if(p){const e=p.pat&&L.filter(x=>X.patN(x.pat)===p.pat);return e&&e.length?e:p.pat?[]:L.filter(x=>X.patN(x.pat).includes(p.num));}const m=t.match(/\bticket (\d{4,})\b/);return m?L.filter(x=>x.n===+m[1]):null;}
const costo=t=>t.mens?0:X.tarifa(t.tipo,now()-t.in,t.modo||'hora').tot+(t.serv||[]).reduce((a,s)=>a+s.price,0);
const min=t=>Math.ceil((now()-t.in)/60000),fila=t=>X.patFmt(t.pat)+' · '+t.coch+' · '+X.durTxt(min(t));
let ult={L:[],tk:'',ts:0};const fresco=()=>now()-ult.ts<9e5;
const reg1=(id,desc,example,perm,m,run)=>asisReg({id,desc,example,perm,match:raw=>{const t=N(raw);const x=m(t);return x?(x===true?{t}:x):null;},run});
const tipoDe=t=>/\b(?:camionetas?|suv|utilitario)\b/.test(t)?'cam':/\bmotos?\b/.test(t)?'moto':/\b(?:colectivos?|combis?|micros?)\b/.test(t)?'bus':/\bautos?\b/.test(t)?'auto':'';

reg1('est.ingreso','Registrar un ingreso','entra una camioneta AG 345 BC','sell',t=>/^(?:entra|entro|ingresa|ingreso|llega|llego|registra\w*|anota\w*|carga\w*)\b/.test(t)&&!/\bsalida\b/.test(t)&&patente(t)?true:null,p=>{const q=patente(p.t);if(!q.pat)return no('Decime la patente completa, por ejemplo «AG 345 BC».');
 const ya=X.adentro().find(x=>X.patN(x.pat)===q.pat);if(ya)return no(X.patFmt(q.pat)+' ya está adentro, en la cochera '+ya.coch+'.');
 const m=X.mensDe(q.pat),tipo=tipoDe(p.t)||(m?m.tipo:'')||'auto';const lib=D().coch.filter(c=>!c.man&&!X.tkDe(c.id)&&c.tipo===tipo&&(!c.fija||(m&&c.fija===m.id)));const k=(m&&m.coch&&lib.find(c=>c.id===m.coch))||lib.find(c=>!c.fija);
 if(!k)return no('No quedan cocheras libres para '+X.TIPOS[tipo].toLowerCase()+'.');
 A.estCoch({dataset:{id:k.id}});const i=$('#ei-p');if(!i)return no('No pude abrir el ingreso.');i.value=X.patFmt(q.pat);$('#ei-t').value=tipo;if(/\bpor (?:el )?dia\b|\btodo el dia\b/.test(p.t))$('#ei-m').value='dia';if(/\bnoche\b|\bnocturna\b/.test(p.t))$('#ei-m').value='noche';i.dispatchEvent(new Event('input',{bubbles:true}));
 return R(X.patFmt(q.pat)+' va a la cochera '+k.id+(m?' · es mensual de '+nm(custById(m.cust))+(X.morosoDe(m)?', con la cuota vencida: hace falta el PIN del encargado':', al día'):'')+'.\nTocá «Registrar ingreso».');});

function varios(L){return L.length?R('Hay '+L.length+' con ese número:\n'+lista(L,fila)+'\nDecime la patente completa.'):no('No encontré ese vehículo adentro.');}
reg1('est.salida','Cobrar una salida','cobrale la salida al 101','sell',t=>/^(?:cobra\w*|sale|salio|registra\w*|marca\w*|hace\w*|abri\w*)\b/.test(t)&&(/\bsal(?:e|io|ida)\b/.test(t)||/^cobra/.test(t))&&(autos(t)||fresco()&&ult.tk&&/^(?:cobra(?:le|lo|sela)?|cobra(?:le)? la salida)$/.test(t))?true:null,p=>{let L=autos(p.t);if(!L)L=X.adentro().filter(x=>x.id===ult.tk);if(L.length!==1)return varios(L);const t=L[0];A.estTk({dataset:{id:t.id}});ult.tk=t.id;ult.ts=now();
 return R(X.patFmt(t.pat)+' estuvo '+X.durTxt(min(t))+'. '+(t.mens?'Es mensual: sale sin cargo.':t.hotel?'Va a la cuenta de '+nm(custById(t.hotel))+'.':'Son '+money(costo(t))+'.')+'\nRevisalo y confirmá la salida.');});
reg1('est.debe','Cuánto debe un vehículo','cuánto debe el 101','sell',t=>PREG.test(t)&&/\b(?:debe|paga|sale|va|lleva|esta|estuvo|hace)\b/.test(t)&&autos(t)?true:null,p=>{const L=autos(p.t);if(L.length!==1)return varios(L);const t=L[0];ult={L:[],tk:t.id,ts:now()};
 return R(X.patFmt(t.pat)+' · cochera '+t.coch+'\nEstá hace '+X.durTxt(min(t))+'. '+(t.mens?'Es mensual: no paga por hora.':t.hotel?'Va a la cuenta de '+nm(custById(t.hotel))+'.':'Debe '+money(costo(t))+((t.serv||[]).length?', con '+t.serv.map(s=>((prod(s.pid)||{}).name||'').toLowerCase()).join(' y '):'')+'.\nDecime «cobrale la salida» y te la abro.'));});

reg1('est.libres','Cuántas cocheras hay libres','hay lugar para motos','sell',t=>/\b(?:cocheras?|lugar(?:es)?|espacios?)\b/.test(t)&&(PREG.test(t)||/\blibres?\b/.test(t))&&!/\b(?:turno|mensual|cuota)\b/.test(t),p=>{const k=tipoDe(p.t),n=Object.keys(X.TIPOS).map(x=>[x,D().coch.filter(c=>c.tipo===x&&!c.man&&!c.fija&&!X.tkDe(c.id))]);
 if(k){const L=n.find(x=>x[0]===k)[1];return R(L.length?(L.length===1?'Sí, queda 1 cochera':'Sí, quedan '+L.length+' cocheras')+' para '+X.TIPOS[k].toLowerCase()+': '+L.slice(0,6).map(c=>c.id).join(', ')+(L.length>6?'…':'')+'.':'No, no queda lugar para '+X.TIPOS[k].toLowerCase()+'.','estmapa');}
 const T=n.reduce((a,x)=>a+x[1].length,0);return R(T?(T===1?'Queda 1 cochera libre':'Quedan '+T+' cocheras libres')+' de '+D().coch.length+':\n'+n.map(x=>'• '+X.TIPOS[x[0]]+': '+x[1].length).join('\n'):'La playa está completa.','estmapa');});
reg1('est.mas','Qué vehículos llevan más tiempo','qué autos llevan más tiempo','sell',t=>PREG.test(t)&&/\bmas (?:tiempo|horas)\b/.test(t),()=>{const L=X.adentro().filter(t=>!t.mens).sort((a,b)=>a.in-b.in);return R(L.length?'Los que llevan más tiempo:\n'+lista(L,t=>fila(t)+(t.hotel?' · cuenta de hotel':' · '+money(costo(t)))):'No hay vehículos adentro.','esttick');});
reg1('est.hoy','Cuánto entró hoy en la playa','cuánto entró hoy en la playa','sell',t=>/^cuant\w+\b/.test(t)&&(/\bplaya\b/.test(t)&&/\b(?:entro|hizo|hicimos|cobr\w+|recaud\w+|factur\w+|llev\w+)\b/.test(t)||/\bsalieron\b|\bsalidas\b/.test(t)),()=>{const L=D().tk.filter(t=>t.out&&dkey(t.out)===hoy()&&t.st!=='anulado'),c=L.filter(t=>t.st==='cuenta'),s=L.filter(t=>t.st!=='cuenta').reduce((a,t)=>a+(t.total||0),0);
 return R(L.length?(L.length===1?'Hoy salió 1 vehículo':'Hoy salieron '+L.length+' vehículos')+': '+money(s)+' cobrados'+(c.length?' y '+money(c.reduce((a,t)=>a+(t.total||0),0))+' a cuenta de hoteles':'')+'.\nAdentro hay '+X.adentro().length+'.':'Hoy todavía no salió ninguno. Adentro hay '+X.adentro().length+'.','esttick');});
const mor=()=>D().mens.filter(m=>m.activo!==false&&X.morosoDe(m)).sort((a,b)=>a.hasta.localeCompare(b.hasta)).map(m=>({m,c:custById(m.cust)})).filter(x=>x.c);
reg1('est.cuotas','Qué mensuales deben la cuota','quién me debe la cuota','customers',t=>PREG.test(t)&&/\b(?:cuotas?|mensual(?:es)?)\b/.test(t)&&/\b(?:debe\w*|venci\w+|falta\w*|atrasad\w+|moros\w+|pag\w+)\b/.test(t),()=>{const L=mor();ult={L,tk:'',ts:now()};
 return R(L.length?(L.length===1?'1 mensual debe':L.length+' mensuales deben')+' la cuota, por '+money(L.reduce((a,x)=>a+x.m.cuota,0))+':\n'+lista(L,x=>nm(x.c)+' · '+X.patFmt(x.m.pat)+' · venció el '+dm(x.m.hasta)+' · '+money(x.m.cuota))+'\nDecime «escribile a …» y te armo el mensaje.':'Todos los mensuales están al día.','estmens');});
const quien=t=>{const Q=new Set(VOZ.fold(t).split(/[^a-z0-9ñ]+/).filter(w=>w.length>2)),L=mor();const f=L.filter(x=>VOZ.fold(nm(x.c)).split(' ').some(w=>Q.has(w)));return f.length?f:fresco()&&ult.L.length===1&&/le$/.test(t.split(' ')[0])&&!/ a [a-z]/.test(t)?ult.L:[];};
reg1('est.avisar','Recordar la cuota por WhatsApp','escribile a Raúl','customers',t=>{if(!/^(?:por favor )?(?:escrib|mand|envi|avis|record)\w*\b/.test(t))return null;const L=quien(t);return L.length?{L}:null;},p=>{const{m,c}=p.L[0],w=String(c.wa||'').replace(/\D/g,'');if(w.length<10)return no(nm(c)+' no tiene un WhatsApp cargado.');
 const tx='Hola '+c.name+'! Te recordamos que la cuota de tu cochera ('+X.patFmt(m.pat)+') venció el '+dm(m.hasta)+'. Son '+money(m.cuota)+'. Si ya la pagaste, avisanos. ¡Gracias! '+S.tenant.name;
 modal('WhatsApp a '+nm(c),`<label for="eh-w">Mensaje (lo podés cambiar)</label><textarea id="eh-w" rows="6" maxlength="900">${esc(tx)}</textarea><p class="sm mut">Se abre WhatsApp con el mensaje escrito. Lo mandás vos.</p>`,{okText:'Abrir WhatsApp',onOk:o=>{const t=String($('#eh-w',o).value||'').trim();if(!t){o._err('Escribí el mensaje.');return false;}audit('WHATSAPP_CUOTA','asistente · '+nm(c)+' · '+X.patFmt(m.pat));save();openExternal('https://wa.me/'+(w.startsWith('54')?w:'549'+w)+'?text='+encodeURIComponent(t));}});
 return R('Te dejé el mensaje para '+nm(c)+' listo. Revisalo y tocá «Abrir WhatsApp».');});
const ORD=['est.ingreso','est.salida','est.debe','est.avisar','est.cuotas','est.mas','est.libres','est.hoy'];
{const _i=assistInterpret;assistInterpret=function(raw){if(asisOn()&&(!AS.pending||AS.pending.type==='confirm'))for(const id of ORD){const a=ACTIONS.get(id),m=a&&a.match(raw);if(m)return{act:a,params:m,text:raw};}return _i.apply(this,arguments);};}
/* inicio con las tareas de la playa */
if(typeof qaItems==='function'){const o=qaItems;qaItems=function(){const L=o.apply(this,arguments);try{const V=k=>typeof qaVis==='function'?qaVis(k):scrOk(k);L.splice(1,0,...[['estmapa','🅿️','Mapa de la playa','Ingresos, salidas y cobro'],['estmens','📅','Mensuales','Cuotas y quién debe']].filter(x=>V(x[0])&&!L.some(y=>y[0]===x[0])));}catch(e){}return L;};}
})();
