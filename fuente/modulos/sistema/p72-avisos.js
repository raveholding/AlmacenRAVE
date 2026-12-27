/* ===== V28.8 · Avisos y sonidos =====
   Un solo lugar para decidir cómo avisa el sistema: dónde aparece el cartel, cuánto dura, volumen y sonido de cada aviso.
   Se guarda en ESTE equipo (la caja puede hablar y el celular quedar mudo). Se abre desde Configuración, desde la campana y desde el buscador global. */
const AV_KEY='vb.avisos|'+DBNAME;let AV=null;
function avCfg(){if(AV)return AV;let d=null;try{d=JSON.parse(localStorage.getItem(AV_KEY)||'null');}catch(e){}
 const m=(S&&S.cfg&&S.cfg.mpAviso)||{};const b={pos:'abajo',seg:3,vol:80,mp:{on:m.on!==false,son:m.voz===false?'nada':'voz',noti:m.noti!==false},ped:{son:true}};
 const r=Object.assign(b,d||{},{mp:Object.assign(b.mp,d&&d.mp),ped:Object.assign(b.ped,d&&d.ped)});if(!S)return r;AV=r;avPos();return AV;}
function avSave(){try{localStorage.setItem(AV_KEY,JSON.stringify(AV));}catch(e){toast('Este navegador no deja guardar la preferencia: vale hasta cerrar el sistema.',1);}avPos();}
const avVol=()=>Math.max(0,Math.min(100,+avCfg().vol||0))/100;
function avPos(){try{const h=document.documentElement,p=AV&&AV.pos;h.classList.toggle('av-arriba',p==='arriba');h.classList.toggle('av-der',p==='derecha');}catch(e){}}
const avMs=err=>Math.max(err?3200:2000,(+avCfg().seg||3)*1000+200);
{const _t=toast;toast=function(msg,err){const box=$('#toast'),n=box.children.length;_t.apply(this,arguments);const t=box.children[n];if(t&&avMs(err)!==3200){const c=t.cloneNode(true);t.replaceWith(c);setTimeout(()=>c.remove(),avMs(err));}};}
/* sonido corto para los cobros y volumen general para los pedidos del menú */
function avTono(notas,v){if(typeof repTono==='function'&&v>0)try{_avT(notas,v);}catch(e){}}
let _avT=typeof repTono==='function'?repTono:null;
if(_avT)repTono=function(notas,vol){if(!avCfg().ped.son||!avVol())return;return _avT(notas,Math.max(.001,vol*avVol()/.8));};
/* cartel de cobro: lo pinta p73 (Almacén RAVE); en las demos lo hace la ventana común de Vincular Business */
let avCartel=(t,m,s)=>toast('✅ '+t+' · '+m+' · '+s);
/* el volumen de este equipo vale para toda voz del sistema (cobros y asistente) */
try{const _sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{const v=avVol();if(!v)return;u.volume=v;return _sp(u);};}catch(e){}
const avMP=()=>typeof mpaCheck==='function',avPed=()=>typeof repAvisoNuevo==='function';
function avBody(){const c=avCfg(),np=typeof Notification==='undefined'?'este equipo no las ofrece':Notification.permission==='granted'?'permitidas':Notification.permission==='denied'?'bloqueadas en el navegador: se habilitan desde el candado de la barra de direcciones':'te va a pedir permiso';
 const sel=(k,t,v,O)=>`<div><label>${t}<select data-av="${k}">${O.map(([x,n])=>`<option value="${x}" ${String(v)===String(x)?'selected':''}>${n}</option>`).join('')}</select></label></div>`;
 const ch=(k,on,t)=>`<label class="chk"><input type="checkbox" data-av="${k}" ${on?'checked':''}> <span>${t}</span></label>`;
 const asis=typeof asisOn==='function'&&asisOn()&&can('config');
 const tr=avTr();return`<p class="sm mut" style="margin-top:0">Vale sólo para este equipo.</p>${tr?'<div class="row" style="margin-bottom:.6rem"><button class="btn gold" data-act="avTrans">💸 Transferencias y avisos</button></div>':''}
 <div class="grid g3">${sel('pos','Dónde aparecen los carteles comunes',c.pos,[['abajo','Abajo, al centro'],['arriba','Arriba, al centro'],['derecha','Arriba, a la derecha']])}${sel('seg','Cuánto duran',c.seg,[[3,'3 segundos'],[5,'5 segundos'],[8,'8 segundos'],[12,'12 segundos']])}${sel('vol','Volumen',c.vol,[[0,'Sin sonido'],[30,'Bajo'],[80,'Normal'],[100,'Fuerte']])}</div>
 ${avMP()?`<h4>Cobros de Mercado Pago</h4><p class="sm mut" style="margin:0">Su cartel sale siempre arriba a la derecha, para no tapar «Cobrar».</p>${ch('mp.on',c.mp.on,'Avisarme cuando entra un cobro')}${sel('mp.son','Sonido',c.mp.son,[['voz','Decir el importe en voz alta'],['tono','Sonido corto'],['nada','Sin sonido, sólo el cartel']])}${ch('mp.noti',c.mp.noti,'Mostrar también la notificación de Windows o del celular <span class="sm mut">('+np+')</span>')}`:''}
 ${avPed()?`<h4>Pedidos del menú</h4>${ch('ped.son',c.ped.son,'Sonar cuando entra un pedido nuevo')}`:''}
 ${asis?`<h4>Asistente</h4>${ch('asis',!!asCfg().hablaSolo,'Decir en voz alta los avisos urgentes <span class="sm mut">(en todos los equipos)</span>')}`:''}
 <div class="row" style="margin-top:.7rem"><button class="btn" data-act="avProbar">🔊 Probar</button></div>`;}
/* la ventana «💸 Transferencias y avisos»: propia (p73) o la común de las demos (vb_comercio.js) */
const avTr=()=>typeof trShow==='function'?(trOK()?1:0):(window.VBCOM&&$('#vbc-fab')?2:0);
A.avTrans=()=>{$$('#modal-root .ov').forEach(w=>w.querySelector('.av-m,[data-av]')&&w.remove());if(avTr()===1){if(!trOpen())trShow(true);}else if(avTr()===2&&!$('#vbc-pan').classList.contains('on'))setTimeout(()=>$('#vbc-fab').click(),30);};
function avCard(){return`<div class="card" id="av-card" style="margin-top:1rem"><h3>🔔 Avisos y sonidos</h3>${avBody()}</div>`;}
A.avAbrir=()=>{if(!user)return;modal('Avisos y sonidos',avBody(),{noCancel:true,okText:'Listo'});};
A.avProbar=()=>{if(avMP())mpaNotify({id:'prueba',monto:150000,medio:'account_money',fecha:new Date().toISOString()});
 else{toast('Así se ven los avisos en este equipo');avTono([[880,0,.18],[1175,.2,.3]],.25*avVol());}};
document.addEventListener('change',e=>{const t=e.target,k=t&&t.dataset&&t.dataset.av;if(!k||!user)return;const c=avCfg();
 if(k==='asis'){if(!can('config'))return;asCfg().hablaSolo=t.checked;save();return;}
 const v=t.type==='checkbox'?t.checked:(k==='seg'||k==='vol')?+t.value:t.value,p=k.split('.');if(p[1])c[p[0]][p[1]]=v;else c[k]=v;avSave();
 if(k==='mp.noti'&&v&&typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission();
 $$('[data-av="'+k+'"]').forEach(x=>{if(x!==t){if(x.type==='checkbox')x.checked=t.checked;else x.value=t.value;}});});
/* Configuración: segunda tarjeta, a la vista */
if(SCREENS.config){const _r=SCREENS.config.render;SCREENS.config.render=function(){const h=_r.apply(this,arguments);if(typeof h!=='string')return h;const i=h.indexOf('<div class="grid g2">');return i>0?h.slice(0,i)+avCard()+h.slice(i):h+avCard();};}
/* sección propia en Configuración (en computadora las tarjetas van repartidas por sección) */
try{if(typeof UX_CG==='object'&&UX_CG.config)UX_CG.config.splice(1,0,['Avisos y sonidos',/avisos y sonidos/i,'Dónde salen, volumen y voz','M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0']);}catch(e){}
/* campana: botón en la bandeja del asistente y en la ventana de avisos */
const avBtn=()=>'<div class="row av-ir" style="gap:.4rem;margin:.1rem 0 .5rem;flex-wrap:wrap">'+(avTr()?'<button class="btn sm" data-act="avTransB">💸 Transferencias</button>':'')+'<button class="btn sm" data-act="avAbrir">⚙ Sonidos</button></div>';
A.avTransB=()=>{try{if(typeof AS!=='undefined'&&AS.open){AS.open=false;asPaint();}}catch(e){}$$('#modal-root .ov').forEach(w=>w.querySelector('.av-ir')&&w.remove());A.avTrans();};
if(typeof asPaint==='function'){const _p=asPaint;asPaint=function(){const r=_p.apply(this,arguments);try{const d=$('#as-dock');if(d&&!d.hidden&&typeof ASIS!=='undefined'&&ASIS.tab==='avisos'&&!d.querySelector('.av-ir')){const x=d.querySelector('.asis-tabs');x&&x.insertAdjacentHTML('afterend',avBtn());}}catch(e){}return r;};}
{const _s=showPanel;showPanel=function(){if(A.uxBell&&!A.uxBell._av){const _b=A.uxBell;const f=function(){const n=$$('#modal-root .ov').length,r=_b.apply(this,arguments);const w=$$('#modal-root .ov');if(w.length>n){const b=w[w.length-1].querySelector('.mb');b&&!b.querySelector('.av-ir')&&b.insertAdjacentHTML('afterbegin',avBtn());}return r;};Object.assign(f,_b,{_av:1});A.uxBell=f;}avCfg();return _s.apply(this,arguments);};}
/* buscador global: «sonido», «alertas», «notificaciones»… */
if(typeof uxIndex==='function'){const _i=uxIndex;uxIndex=function(){const o=_i.apply(this,arguments);o.unshift({k:'av',id:'av',t:'Avisos y sonidos',s:'Configuración de este equipo',x:'avisos sonidos alertas notificaciones volumen voz',ic:'🔔'});if(avTr())o.unshift({k:'avt',id:'avt',t:'Transferencias y avisos',s:'Cobros que entraron y aviso por voz',x:'transferencias cobros mercado pago arrepentimientos',ic:'💸'});return o;};
 const _g=uxGo;uxGo=function(r){return r&&r.k==='av'?A.avAbrir():r&&r.k==='avt'?A.avTrans():_g.apply(this,arguments);};}
(function(){const s=document.createElement('style');s.id='av-css';s.textContent=`#toast{width:max-content;max-width:92vw}html.av-arriba #toast,html.av-der #toast{bottom:auto;top:calc(4.6rem + env(safe-area-inset-top))}@media(min-width:760px){html.av-der #toast{left:auto;right:1.2rem;transform:none;align-items:flex-end}}#av-card h4,.mb h4{margin:.9rem 0 .3rem}`;document.head.appendChild(s);})();
