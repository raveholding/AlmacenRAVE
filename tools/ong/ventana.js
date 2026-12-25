/* ---------- ventana del asistente (igual para todas las organizaciones) ----------
   crear(ad): ad conecta los datos de cada sistema → responde(t), avisos(), precios{}, sug(), quien(), ok(), ocupado(), ir(go), paciente(id), toast(m,mal), im(e), clase, vars */
function crear(ad){
const d=document,DIA=864e5;let box=null,voz=false,rec=null,hold=false,de=null,tab='hablar',L=[],pend=null,ult=null,ultT=0;const vistosHoy=new Set();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=d.createElement('style');st.id='vb-asis-css';st.textContent=`#asis{${ad.vars}}
#asis .ast{display:flex;gap:6px;padding:10px 14px 0}#asis .ast button{all:unset;box-sizing:border-box;flex:1;text-align:center;min-height:38px;line-height:38px;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer;border:1px solid var(--aL)}#asis .ast button[aria-selected=true]{background:var(--aS);border-color:var(--aA)}#asis .ast button:focus-visible,#asis .asv button:focus-visible,#asis .asok button:focus-visible{outline:3px solid var(--aA);outline-offset:1px}
#asis .ast i,#asisBtn .n2{font-style:normal;display:inline-block;min-width:18px;height:18px;line-height:18px;padding:0 5px;border-radius:99px;font-size:11px;font-weight:800;text-align:center;background:#a35c00;color:#fff;box-sizing:border-box}#asis .ast i.u,#asisBtn .n2.u{background:#c62828}#asis .ast i{margin-left:6px}
#asisBtn{position:relative;overflow:visible!important}#asisBtn .n2{position:absolute;top:-6px;right:-6px}
#asis .asv{flex:none;border:1px solid var(--aL);border-left:4px solid #64748b;border-radius:12px;padding:11px 12px;font-size:14px;line-height:1.4;overflow-wrap:anywhere}#asis .asv.Urgente{border-left-color:#c62828}#asis .asv.Oportunidad{border-left-color:#1d7a46}#asis .asv small{display:block;font-weight:800;font-size:12px;margin-bottom:3px}#asis .asv p{margin:4px 0 0;opacity:.85}
#asis .asv div,#asis .asok{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}#asis .asv button,#asis .asok button{all:unset;box-sizing:border-box;min-height:36px;padding:7px 13px;border:1px solid var(--aL);border-radius:10px;font-size:13px;font-weight:700;cursor:pointer}#asis .asv button:hover{background:var(--aS)}#asis .asok .si{background:#1d7a46;border-color:#1d7a46;color:#fff}
#asis .ab[hidden],#asis .as[hidden],#asis form[hidden]{display:none!important}`;d.head.appendChild(st);
/* avisos: cada uno se puede marcar «Listo» o dejar para después */
const K=()=>'vb.asis.'+(ad.clave||'')+'.'+ad.quien();
const vistos=()=>{try{const o=JSON.parse(localStorage.getItem(K())||'{}'),t=Date.now();Object.keys(o).forEach(k=>{if(o[k]<t)delete o[k]});return o}catch(e){return{}}};
function marcar(k,ms){const o=vistos();o[k]=Date.now()+ms;try{localStorage.setItem(K(),JSON.stringify(o))}catch(e){}}
function calc(){try{const v=vistos();L=ad.ok()?ad.avisos().filter(a=>!v[a.clave]):[]}catch(e){L=[]}const O={Urgente:0,Oportunidad:1,Resumen:2};L.sort((a,b)=>O[a.tag]-O[b.tag]);insignia();return L}
function insignia(){const b=d.getElementById('asisBtn');if(!b)return;const n=L.length,u=L.filter(a=>a.tag==='Urgente').length;let s=b.querySelector('.n2');if(!n){if(s)s.remove()}else{if(!s){s=d.createElement('span');b.appendChild(s)}s.className='n2'+(u?' u':'');s.textContent=n>99?'99+':n}b.setAttribute('aria-label','Asistente'+(n?' ('+n+(n===1?' aviso':' avisos')+(u?', '+u+(u===1?' urgente':' urgentes'):'')+')':''))}
function ronda(){if(!ad.ok()){L=[];insignia();return}const q=ad.quien();if(ronda.q!==q){ronda.q=q;vistosHoy.clear()}calc();const U=L.filter(a=>a.tag==='Urgente'&&!vistosHoy.has(a.clave));L.forEach(a=>vistosHoy.add(a.clave));if(U.length&&!ad.ocupado())ad.toast(U.length===1?'Aviso urgente: '+U[0].t:'Tenés '+U.length+' avisos urgentes. Tocá ✨.');if(box&&!box.hidden&&tab==='avisos'&&!box.contains(d.activeElement))pinta()}
/* voz */
let vz=null;const vozAR=()=>{if(vz)return vz;try{const V=speechSynthesis.getVoices();vz=V.find(v=>/es[-_]AR/i.test(v.lang))||V.find(v=>/es[-_](419|MX|US|UY|CL)/i.test(v.lang))||V.find(v=>/^es/i.test(v.lang))||null}catch(e){}return vz};
function habla(t,f){try{speechSynthesis.cancel();if(!t||(!voz&&!f))return;const h=ASN.hablado(t);(h.match(/[^.!?]+[.!?]*/g)||[h]).slice(0,14).forEach(x=>{if(!x.trim())return;const u=new SpeechSynthesisUtterance(x.trim());u.lang='es-AR';const v=vozAR();if(v)u.voice=v;u.rate=1.03;speechSynthesis.speak(u)})}catch(e){}}
function oir(h){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return ad.toast('Este navegador no reconoce la voz. Usá Chrome o Edge.',1);if(rec){rec.stop();return}abre(true);tab='hablar';pinta();
 const m=box.querySelector('#asM'),i=box.querySelector('#asQ');let fin='',conf=1,err='';try{speechSynthesis.cancel()}catch(e){}
 rec=new SR();rec.lang='es-AR';rec.interimResults=true;rec.continuous=!!h;hold=!!h;m.classList.add('oye');
 rec.onresult=ev=>{let it='';for(let k=ev.resultIndex;k<ev.results.length;k++){const x=ev.results[k];if(x.isFinal){fin+=' '+x[0].transcript;if(x[0].confidence>0)conf=Math.min(conf,x[0].confidence)}else it+=x[0].transcript}i.value=(fin+' '+it).trim()};
 rec.onerror=e=>{err=e.error||'error'};
 rec.onend=()=>{rec=null;hold=false;m.classList.remove('oye');const t=(fin.trim()||i.value).trim();i.value='';if(!ad.ok())return;if(t.length>1&&conf>=.4)return pregunta(t);if(err==='aborted')return;const x=err==='not-allowed'||err==='service-not-allowed'?'El micrófono está bloqueado. Permitilo en el candado de la barra del navegador.':err==='network'?'Para hablar hace falta internet. Podés escribir.':'No te escuché bien. ¿Me lo repetís?';burb(x);habla(x)};
 try{rec.start()}catch(e){rec=null;hold=false;m.classList.remove('oye')}}
d.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyV'&&ad.ok()){e.preventDefault();if(!e.repeat&&!rec)oir(true)}else if(e.key==='Escape'&&box&&!box.hidden&&!ad.modal())abre(false)},true);
d.addEventListener('keyup',e=>{if(hold&&(e.code==='KeyV'||e.key==='Alt')){e.preventDefault();hold=false;setTimeout(()=>{if(rec)rec.stop()},250)}},true);
/* cambiar precios y aportes: un producto por vez, muestra antes → después y espera la confirmación */
const plata=ASN.plata,ent=t=>t.replace(/\baportes?(?:\s+sugeridos?)?\b|\bdonacion(?:es)?(?:\s+sugeridas?)?\b/gi,'precio').replace(/\s(?:(?:por|el|la|cada)\s+)?(?:gramo|gr|unidad|frasco)\b\.?/gi,' ');
const esPrecio=t=>/\b(dosis|gotas|toma|mg|thc|cbd\s*\d+\s*mg)\b/i.test(t)?null:asisPrecio(ent(t));
function paso(p){const P=ad.precios,no=P.puede();if(no)return{m:no};const T=P.lista();let x=p.id&&T.find(y=>y.id===p.id);
 if(!x&&!p.q&&!p.otro&&ult&&Date.now()-ultT<18e4)x=T.find(y=>y.id===ult);
 if(!x&&!p.q){pend={k:'q',p};return{m:'¿A qué producto se lo cambio?'}}
 if(!x){if(/^(tod[oa]s?|todos los productos)$/.test(ASN.fold(p.q)))return{m:'Hablando cambio un producto por vez.'};const F=ASN.buscar(T,p.q),ex=F.filter(y=>ASN.fold(y.n)===ASN.fold(p.q)),R=ex.length===1?ex:F;
  if(!R.length){pend={k:'q',p};return{m:'No encontré «'+p.q+'». ¿Cómo se llama el producto?'}}
  if(R.length>1){const S=R.slice(0,8);pend={k:'el',p,o:S.map(y=>y.id)};return{m:'¿Cuál de estos? Decime el número:\n'+S.map((y,i)=>(i+1)+') '+y.n+' — '+(y.p>0?plata(y.p):'sin importe')).join('\n')}}
  x=R[0]}
 ult=x.id;ultT=Date.now();const imp=x.tipo;
 if(isNaN(p.v)){pend={k:'v',p:Object.assign({},p,{id:x.id})};return{m:x.n+(x.p>0?' está a '+plata(x.p)+x.por:' no tiene '+imp+' cargado')+'. ¿Cuánto le pongo?'}}
 if(p.modo!=='fijo'&&!(x.p>0))return{m:x.n+' no tiene '+imp+' cargado. Decime el importe, por ejemplo 2500.'};
 const old=x.p,nv=p.modo==='pct'?Math.round(old*(1+p.v/100)/100)*100:p.modo==='suma'?old+Math.round(p.v*100):Math.round(p.v*100);
 if(!(nv>0))return{m:'Tiene que ser mayor que cero. No cambié nada.'};if(nv===old)return{m:x.n+' ya está a '+plata(old)+x.por+'.'};
 const pc=old>0?Math.round((nv-old)/old*100):0,ojo=old>0&&(pc>=60||pc<=-40)?'\nOjo: es un cambio grande, revisá el número.':'';pend={k:'ok',id:x.id,old,nv,q:ad.quien()};
 return{m:x.n+': '+imp+' de '+(old>0?plata(old):'$ 0')+' a '+plata(nv)+x.por+(pc?' ('+(pc>0?'+':'')+pc+' %)':'')+'.'+(x.nota?'\n'+x.nota:'')+ojo+'\n¿Lo cambio?',ok:1}}
const SI=/^(?:si|sip|dale|ok|okey|listo|bueno|perfecto|exacto|correcto|claro|obvio|de una|confirm\w*|hacelo|cambial[oa]|ponel[oe])(?: (?:si|dale|ok|confirm\w*|hacelo|cambial[oa]|ponel[oe]|por favor|gracias|esta bien|correcto|de una))*$/,NO=/^(?:no|cancel\w*|dejal[oa]|nada)(?: (?:no|gracias|dejal[oa]|cancel\w*|asi))*$/,ORD={primera:1,primero:1,segunda:2,segundo:2,tercera:3,tercero:3,cuarta:4,cuarto:4,quinta:5,quinto:5};
function confirma(P){if(P.q!==ad.quien())return{m:'No cambié nada.'};const no=ad.precios.puede();if(no)return{m:no};const x=ad.precios.lista().find(y=>y.id===P.id);if(!x)return{m:'El producto ya no está. No cambié nada.'};if(x.p!==P.old)return{m:'El importe cambió recién desde otro equipo: ahora está a '+plata(x.p)+'. Pedímelo de nuevo.'};
 const e=ad.precios.aplicar(P.id,P.nv,P.old);if(e)return{m:e};ultT=Date.now();const y=ad.precios.lista().find(z=>z.id===P.id);return{m:'Listo: '+y.n+' ahora está a '+plata(y.p)+y.por+'.'}}
const listaAv=L=>L.slice(0,4).map(a=>'• '+ASN.avisoTxt(a)).join('\n')+(L.length>4?'\n… y '+(L.length-4)+' más en la pestaña Avisos.':'');
function resolver(t){const f=ASN.fold(t).replace(/[.,]/g,' ').replace(/\s+/g,' ').trim(),P=pend;pend=null;
 const x=esPrecio(t);
 if(P){if(NO.test(f))return{m:'Listo, no cambié nada.'};
  if(P.k==='ok'&&SI.test(f))return confirma(P);
  if(P.k==='el'){const m=f.match(/^(?:es |quiero )?(?:el |la |opcion |numero )*(\w+)$/),n=m&&(ORD[m[1]]||aspW[m[1]]||(/^\d+$/.test(m[1])?+m[1]:0));if(n>=1&&n<=P.o.length)return paso(Object.assign({},P.p,{id:P.o[n-1]}));if(!x)return paso(Object.assign({},P.p,{q:aspQ(aspLimpio(aspTxt(ent(t))))||t}))}
  if(P.k==='q'&&!x)return paso(Object.assign({},P.p,{q:aspQ(aspLimpio(aspTxt(ent(t))))||t}));
  if(P.k==='v'&&!(x&&x.q)){const m=aspTxt(ent(t)).match(new RegExp('^(?:.*?\\s)?\\$?\\s*'+ASP_N+'(?:\\s.*)?$'));if(m){const v=aspNum(m[1],m[2]);return paso(Object.assign({},P.p,m[3]==='%'?{modo:'pct',v:v*(P.p.dir||1)}:{modo:'fijo',v}))}pend=P;return{m:'Decime el importe en números, por ejemplo 2500. O «cancelar».'}}}
 if(x){if(/\bun\s+(?:precio|aporte)/i.test(t))x.otro=1;return paso(x)}
 if(/^(?:(?:mostrame |decime |ver )?(?:los |las )?(?:avisos|alertas|novedades|pendientes)|que hay (?:de nuevo|pendiente)|que tengo que hacer(?: hoy)?|como arrancamos|que es lo (?:mas )?(?:urgente|importante)|hay algo urgente|resumen(?: del dia| de hoy)?|buen(?:os)? dias?|buenas|hola)$/.test(f)){const l=calc();return{m:l.length?listaAv(l):'Está todo en orden: no hay avisos pendientes.'}}
 if(/^(?:que (?:hay que |tengo que |conviene )?(?:pedir|comprar|reponer|preparar)|que se (?:termina|esta por terminar|acaba))$/.test(f)){const l=ad.avisos().filter(a=>a.tipo==='stock');return{m:l.length?listaAv(l):'Nada se termina en los próximos días al ritmo actual.'}}
 return ad.responde(t)}
function burb(t,yo,r){const x=d.createElement('div');x.className='am'+(yo?' yo':'');x.textContent=t;box.querySelectorAll('.asok').forEach(e=>e.remove());
 if(r&&r.b&&(r.go||r.pac)){x.appendChild(d.createElement('br'));const a=d.createElement('a');a.href='#';a.textContent=r.b+' →';a.onclick=e=>{e.preventDefault();if(r.pac||innerWidth<900)abre(false);if(r.pac)ad.paciente(r.pac);else ad.ir(r.go)};x.appendChild(a)}
 if(r&&r.ok){const o=d.createElement('div');o.className='asok';o.innerHTML='<button type="button" class="si">Sí, cambiar</button><button type="button">No</button>';o.children[0].onclick=()=>pregunta('sí');o.children[1].onclick=()=>pregunta('no');x.appendChild(o)}
 const b=box.querySelector('.ab');b.appendChild(x);b.scrollTop=1e6}
function pregunta(t){t=String(t||'').trim().slice(0,200);if(!t||!ad.ok())return;if(!box)crea();burb(t,1);let r;try{r=resolver(t)}catch(e){pend=null;r={m:'No pude resolver esa consulta. Probá con otras palabras.'}}burb(r.m,0,r);habla(r.m);return r}
const IC={Urgente:'🔴',Oportunidad:'🟢',Resumen:'📋'};
function pinta(){if(!box)return;const n=L.length,u=L.some(a=>a.tag==='Urgente');box.querySelector('.ast').innerHTML=[['hablar','Hablar'],['avisos','Avisos']].map(([k,t])=>`<button type="button" role="tab" data-t="${k}" aria-selected="${tab===k}">${t}${k==='avisos'&&n?`<i class="${u?'u':''}">${n}</i>`:''}</button>`).join('');
 box.querySelectorAll('.ast button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;if(tab==='avisos')calc();pinta();const x=box.querySelector('.ast [data-t="'+tab+'"]');if(x)x.focus()});
 const h=tab==='hablar',V=box.querySelector('.avs');box.querySelector('.ab').hidden=!h;box.querySelector('.as').hidden=!h;box.querySelector('form').hidden=!h;V.hidden=h;if(h)return;
 V.innerHTML=(n?'<button type="button" class="'+ad.clase+'" data-leer style="align-self:flex-start;width:auto">🔊 Leer los avisos</button>':'')+L.map((a,i)=>`<div class="asv ${a.tag}"><small>${IC[a.tag]} ${a.tag}</small><b>${esc(a.t)}</b><p>${esc(a.a)}</p><div>${a.scr?`<button type="button" data-x="ir" data-i="${i}">Abrir</button>`:''}<button type="button" data-x="ok" data-i="${i}">Listo</button><button type="button" data-x="ds" data-i="${i}">Recordar mañana</button></div></div>`).join('')||'<p style="margin:6px 2px">Está todo en orden: no hay avisos pendientes.</p>';
 const l=V.querySelector('[data-leer]');if(l)l.onclick=()=>habla(L.slice(0,4).map(a=>a.t+' '+a.a).join('\n'),1);
 V.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const a=L[+b.dataset.i];if(!a)return;if(b.dataset.x==='ir'){abre(false);ad.ir(a.scr);return}marcar(a.clave,b.dataset.x==='ok'?45*DIA:18*36e5);calc();pinta()})}
function crea(){box=d.createElement('section');box.id='asis';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Asistente');
 box.innerHTML=`<div class="ah">${ad.im('✨')}<b>Asistente</b><button type="button" class="${ad.clase}" id="asV" title="Leer las respuestas en voz alta" aria-label="Leer las respuestas en voz alta" aria-pressed="false">🔈</button><button type="button" class="${ad.clase}" id="asX" title="Cerrar" aria-label="Cerrar">✕</button></div><div class="ast" role="tablist"></div><div class="ab" aria-live="polite"></div><div class="ab avs" hidden></div><div class="as"></div><form><input class="in" id="asQ" autocomplete="off" maxlength="200" placeholder="Preguntame o pedime algo" aria-label="Tu pregunta"><button type="button" class="btn" id="asM" title="Hablar (Alt + V mantenido)" aria-label="Hablar">🎤</button><button class="btn pri" title="Enviar" aria-label="Enviar">➤</button></form>`;
 d.body.appendChild(box);box.querySelector('#asX').onclick=()=>abre(false);
 box.querySelector('form').addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();const i=box.querySelector('#asQ');pregunta(i.value);i.value=''});
 box.querySelector('#asV').onclick=e=>{voz=!voz;e.currentTarget.setAttribute('aria-pressed',String(voz));e.currentTarget.textContent=voz?'🔊':'🔈';if(!voz)habla('')};
 const m=box.querySelector('#asM');if(!(window.SpeechRecognition||window.webkitSpeechRecognition))m.style.display='none';else m.onclick=()=>oir(false)}
function abre(v){if(v&&!ad.ok())return;if(!box){if(!v)return;crea()}
 if(v){const q=ad.quien();if(de!==q){de=q;pend=null;ult=null;tab='hablar';box.querySelector('.ab').innerHTML='';burb('Hola'+(ad.nombre()?', '+ad.nombre():'')+'. ¿Qué necesitás?')}calc();
  box.querySelector('.as').innerHTML=ad.sug().map(x=>'<button type="button">'+esc(x)+'</button>').join('');box.querySelectorAll('.as button').forEach(b=>{b.onclick=()=>pregunta(b.textContent)});if(ad.alAbrir)ad.alAbrir()}
 box.hidden=!v;pinta();const bt=d.getElementById('asisBtn');if(bt)bt.setAttribute('aria-expanded',String(!!v));if(v){if(innerWidth>=900&&tab==='hablar')box.querySelector('#asQ').focus()}else{habla('');if(rec)rec.stop()}}
setInterval(()=>{try{ronda()}catch(e){}},3e5);
return{abre,alternar:()=>abre(!box||box.hidden),cerrar(){abre(false);de=null;pend=null;L=[];insignia()},abierto:()=>!!box&&!box.hidden,ronda,insignia,pregunta,resolver,avisos:calc}}
