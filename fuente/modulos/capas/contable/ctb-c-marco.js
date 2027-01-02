/* ===== ctb-c · Capa CONTABLE · marco: une el motor del estudio con el sistema de Vincular Business (02/01/2027) =====
   · Cada tema del estudio es una pantalla del sistema (reg) con su interruptor (vbMod). Las vistas del mismo tema y las de la ficha son pestañas.
   · Honorarios se cobran en Vender, con la caja, los medios de pago y el ticket del sistema; al cobrar, la factura queda cobrada.
   · Vencimientos en el calendario de arriba y preguntas de la cartera en el asistente. */
(function(){if(!isCtbBuild()||!window.CTBM)return;
const M=window.CTBM,E=M.S,MD=window.CTB_MODS,V=window.VBR,ON={};
MD.forEach(([k,scr,t,d])=>{ON[k]=typeof vbMod==='function'?vbMod(k,t,d,{scr}):()=>true;});
const on=k=>{if(!S||!S.cfg||!S.cfg.ctbBas)return !!(MD.find(m=>m[0]===k)||[])[4];try{return !!ON[k]();}catch(e){return true;}};
/* pantalla → [título, ícono, emoji, sección, vistas del motor [clave, pestaña], interruptor] */
const P={
 ctinicio:['Inicio del estudio','home','🏠','Estudio',[['inicio','Inicio']]],
 ctbandeja:['Bandeja de entrada','inbox','📥','Estudio',[['bandeja','Bandeja']],'ct_bandeja'],
 ctagenda:['Vencimientos y tareas','cal','📆','Estudio',[['agenda','Agenda']],'ct_agenda'],
 ctavance:['Avance del mes','list','🗂️','Estudio',[['avance','Avance']],'ct_avance'],
 ctclientes:['Cartera de clientes','users','👥','Cartera',[['todos','Todos'],['mono','Monotributistas'],['ri','Responsables inscriptos'],['soc','Sociedades'],['ph','Personas humanas']]],
 ctdocs:['Documentos','file','📁','Cartera',[['docs','Documentos']],'ct_docs'],
 ctiva:['IVA y Libro IVA','file','🧾','Impuestos',[['posiva','IVA de la cartera'],['libroiva','Libro IVA Digital']],'ct_iva'],
 ctmono:['Monotributo','pct','📊','Impuestos',[['recat','Tope y recategorización']],'ct_mono'],
 ctarca:['Datos de ARCA','bank','🏛️','Impuestos',[['sctc','Deudas y vencimientos'],['miscomp','Mis Comprobantes'],['ccmac','Cuenta corriente (CCMA)']],'ct_arca'],
 ctcont:['Contabilidad y papeles','book','📒','Impuestos',[['cont','Contabilidad'],['papeles','Papeles de trabajo']],'ct_cont'],
 cthon:['Honorarios','cash','💳','Ventas y caja',[['hon','Honorarios']],'ct_hon'],
 ctsue:['Sueldos','users','💼','Cartera',[['sue','Sueldos']],'ct_sue'],
 ctbanco:['Conciliación bancaria','bank','🏦','Impuestos',[['banco','Conciliación']],'ct_banco'],
 ctia:['Cargar con foto','file','📷','Cartera',[['ia','Cargar con foto']],'ct_ia'],
 ctecom:['Tiendas online','cart','🛍️','Cartera',[['ecom','Tiendas']],'ct_ecom'],
 ctinv:['Inversiones','pct','📈','Cartera',[['mkt','Mercado'],['cart','Cartera y órdenes'],['perf','Perfil del inversor']],'ct_inv'],
 ctrep:['Informes con tu marca','file','🎨','Estudio',[['reportes','Informe mensual'],['rep','Exportaciones']],'ct_rep'],
 ctportal:['Portal del cliente','lock','🔐','Cartera',[['portal','Lo que ve el cliente']],'ct_portal'],
 ctpreg:['Preguntas sobre la cartera','list','💬','Estudio',[['asistente','Preguntas']],'ct_preg'],
 ctapi:['Otros sistemas','gear','🔌','Sistema',[['api','Otros sistemas']],'ct_api'],
 ctcons:['Consultas de la web','globe','🌐','Cartera',[['sitio','Consultas']],'ct_cons'],
 ctcfg:['Ajustes del estudio','gear','🏢','Sistema',[['config','Ajustes']]]};
const DE={cliente:'ctclientes',dash:'ctinicio',cli:'ctclientes',venc:'ctagenda',tareas:'ctagenda'};for(const k in P)P[k][4].forEach(v=>{DE[v[0]]=k;});
/* lo que ya hace el sistema: el motor manda a la pantalla del sistema */
const SIS={caja:'caja',equipo:'personal',club:'clientes',auditoria:'auditoria',usr:'roles'};
/* partes de la ficha que dependen de un módulo */
const AREA={arca:'ct_arca',cont:'ct_cont',docs:'ct_docs',sue:'ct_sue',banco:'ct_banco',ecom:'ct_ecom',inv:'ct_inv',ia:'ct_ia',reportes:'ct_rep',portal:'ct_portal',hon:'ct_hon',sitio:'ct_cons',posiva:'ct_iva',avance:'ct_avance'};
M.pon('areaOn',()=>a=>a==='caja'||a==='equipo'||a==='club'?false:AREA[a]?on(AREA[a]):true);
M.pon('modOff',()=>()=>`<div class="card" style="max-width:560px;margin:24px auto;text-align:center"><div style="font-size:34px" aria-hidden="true">🧩</div><h2>Función apagada</h2><p class="mut">${user&&user.role==='admin'?'Se prende en Sistema → Módulos.':'La puede prender el titular del estudio.'}</p>${user&&user.role==='admin'?'<button class="btn gold" data-cact="cfgmods">Abrir Módulos</button>':''}</div>`);
M.pon('modeBar',()=>()=>'');
const caja=()=>document.getElementById('ctb-view'),e1=s=>M.esc(s);
const rol=()=>{const r=!user?null:user.role==='admin'||user.role==='supervisor'?'admin':'sec';E.role=r;return r;};
/* ---------- recorrido: una vista del motor abre su pantalla del sistema ---------- */
let pend=null;
const abre=(v,pinta)=>{const scr=DE[v];if(!scr)return;if(!scrOk(scr)){pend=null;toast('Esa función está apagada. Se prende en Sistema → Módulos.',1);return;}if(curScreen===scr&&caja()){pinta();window.scrollTo(0,0);}else{pend=v;go(scr);}};
M.pon('render',o=>function(){if(!caja()||!rol())return;return o();});
M.pon('goView',()=>v=>{M.cierra();if(SIS[v])return go(SIS[v]);if(!DE[v])v='inicio';E.view=v==='dash'?'inicio':v;E.ctx=null;abre(E.view,M.pinta);});
M.pon('goC',o=>(c,v)=>{const el=caja();if(el&&curScreen!=='ctclientes')el.id='ctb-view0';o(c,v);if(el)el.id='ctb-view';if(E.view!=='cliente')return;abre('cliente',M.pinta);});
Object.assign(M.ACT,{openpub(){location.hash='#menu';},closepub(){},secret(){},cfgmods(){go('modulos');},switchuser(){A.logout?A.logout():go('inicio');},theme(){},paleta(){},
 cajacobrar(){go('vender');}});
/* ---------- pestañas: del tema, o de la ficha del cliente (dos filas) ---------- */
const tab=(t,sel,at,n)=>`<a role="tab" tabindex="0" aria-selected="${sel}" class="${sel?'on':''}" ${at}>${e1(t)}${n?`<span class="ctb-n">${e1(n)}</span>`:''}</a>`;
M.pon('buildNav',()=>()=>{const z=document.getElementById('ctb-tabs');if(!z)return;const p=P[curScreen];if(!p)return;
 if(E.view==='cliente'&&E.ctx){const c=M.cl(E.ctx),n=M.cliCounts(c),G=[];M.navCliente(c).forEach(x=>{if(x.length===1)G.push([x[0],[]]);else if(!x[3]&&M.AREAS&&puede(M.CVAREA[x[0]]))G[G.length-1][1].push(x);});
  const L=G.filter(g=>g[1].length);const cual=L.find(g=>g[1].some(x=>x[0]===E.cv))||L[0];const cu=g=>g[1].some(x=>n[x[0]]);
  z.innerHTML=`<div class="ux-tabs" role="tablist" aria-label="Ficha del cliente">${L.map(g=>tab(g[0]==='General'?'Resumen':g[0],g===cual,`data-cact="cgo" data-v="${g[1][0][0]}"`,g!==cual&&cu(g)?'!':'')).join('')}</div>${cual&&cual[1].length>1?`<div class="ux-tabs ctb-sub" role="tablist" aria-label="${e1(cual[0])}">${cual[1].map(x=>tab(x[1],x[0]===E.cv,`data-cact="cgo" data-v="${x[0]}"`,n[x[0]]?n[x[0]][0]:'')).join('')}</div>`:''}`;}
 else{const L=mias(p[4]);z.innerHTML=L.length>1?`<div class="ux-tabs" role="tablist" aria-label="${e1(p[0])}">${L.map(v=>tab(v[1],E.view===v[0],`data-cact="go" data-v="${v[0]}"`,'')).join('')}</div>`:'';}
 z.querySelectorAll('.ux-tabs').forEach(b=>{const t=b.querySelector('.on');if(t&&b.scrollWidth>b.clientWidth)b.scrollLeft=t.offsetLeft-b.offsetLeft-16;});});
const puede=a=>{if(AREA[a]&&!on(AREA[a]))return false;return E.role==='admin'||!!M.PERM.sec[a];};
/* vistas del tema que este usuario puede abrir */
const mias=vs=>vs.filter(v=>{const a=M.VAREA[v[0]];return !a||a==='admin'||puede(a);});
/* ---------- pantallas ---------- */
for(const id in P){const [t,ic,,,vs,mod]=P[id];
 reg(id,t,IC[ic]?ic:'file',['ctcfg','ctapi'].includes(id)?'config':'tasks',()=>'<div class="ctb"><div id="ctb-tabs"></div><div id="ctb-view"></div></div>',()=>{rol();
  if(pend&&DE[pend]===id)E.view=pend;else if(DE[E.view]!==id||(E.view==='cliente'&&!E.ctx)){E.view=(mias(vs)[0]||vs[0])[0];E.ctx=null;}pend=null;M.pinta();});
 SCREENS[id].show=()=>{if(!user)return true;rol();return(!mod||on(mod))&&mias(vs).length>0;};}
if(!PERMS.tasks)try{PERMS.tasks='Tareas';}catch(e){}
/* tocar la entrada del menú vuelve a la lista, aunque se esté en una ficha */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-act=nav][data-id]');if(!a||!P[a.dataset.id])return;const id=a.dataset.id,r=curScreen===id&&caja();pend=null;rol();E.view=(mias(P[id][4])[0]||P[id][4][0])[0];E.ctx=null;if(r)M.pinta();},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#ctb-tabs a')){e.preventDefault();e.target.click();}});
/* ---------- inicio: accesos y sólo los datos de lo que está prendido ---------- */
{const o=M.V.inicio;M.V.inicio=()=>{let h=o();const H=[['👤','Nuevo cliente','cact="clinew"',puede('clientes_edit')],['🧾','Cargar comprobantes','ctb="comp"',puede('comprobantes')],['📆','Vencimientos','cact="go" data-v="agenda"',on('ct_agenda')],['💵','Cobrar honorarios','cact="go" data-v="hon"',on('ct_hon')],['📊','Monotributo','cact="go" data-v="recat"',on('ct_mono')&&puede('impuestos')],['💬','Consultas web','cact="go" data-v="sitio"',on('ct_cons')]].filter(x=>x[3]);
  const T=document.createElement('template');T.innerHTML=h;const q=T.content.querySelector('.ph');if(q){const d=document.createElement('div');d.className='ctb-haz';d.innerHTML=H.map(x=>`<button type="button" data-${x[2]}><span aria-hidden="true">${x[0]}</span><b>${x[1]}</b></button>`).join('');q.after(d);}
  if(!on('ct_arca'))T.content.querySelectorAll('[data-v=sct],[data-v=ddjj]').forEach(x=>x.remove());
  T.content.querySelectorAll('.kpi').forEach(k=>{const t=(k.querySelector('small')||{}).textContent||'';if((!on('ct_arca')&&/deuda en ARCA|DDJJ/.test(t))||(!on('ct_hon')&&/Honorarios/.test(t))||(!on('ct_bandeja')&&/Bandeja/.test(t))||(!on('ct_mono')&&/tope/.test(t)))k.remove();});
  const w=document.createElement('div');w.appendChild(T.content);return w.innerHTML;};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ctb]');if(!b)return;if(b.dataset.ctb==='comp'){const L=M.CL;if(!L.length)return M.ACT.clinew({});
  M.modal('Cargar comprobantes','<p class="mut">¿De qué cliente?</p><div class="ctb-haz">'+L.map(c=>`<button type="button" data-ctb="ir" data-id="${c.id}"><b>${e1(c.n)}</b></button>`).join('')+'</div>');}
 if(b.dataset.ctb==='ir')M.cliente(+b.dataset.id,'ventas');});
/* ---------- ajustes: lo que ya está en el sistema no se repite ---------- */
for(let i=M.CFGS.length-1;i>=0;i--)if(['mods','usuarios','caja','rrhh','club'].includes(M.CFGS[i].k))M.CFGS.splice(i,1);
{const o=M.V.config;M.V.config=()=>{const T=document.createElement('template');T.innerHTML=o();T.content.querySelectorAll('.cfg-card').forEach(c=>{if(/Desarrollador|Sitio público y acceso/.test(c.dataset.cfgt||''))c.remove();});const w=document.createElement('div');w.appendChild(T.content);return w.innerHTML;};}
{const o=M.V.hon;M.V.hon=()=>o().replace('class="grid g21"','class="grid"');}
E.tab.sitio='leads';
/* ---------- honorarios: se cobran en Vender ---------- */
const ficha=c=>{let x=S.customers.find(k=>k.ctb===c.id&&!k.elim);if(x)return x;x=custCreate({name:c.n.slice(0,40),last:'',wa:String(c.tel||'').replace(/^549/,''),club:false,comm:true},'estudio');if(!x||!x.id)return null;x.ctb=c.id;x.taxid=String(c.cuit||'').replace(/\D/g,'');x.limit=x.limit||100000000;if(M.CFG.mode==='ejemplo')x.example=true;return x;};
M.ACT.cobrar=d=>{const f=M.FACT.find(x=>x.id===+d.id);if(!f)return;if(f.est==='Cobrada')return toast('Esa factura ya está cobrada.');if(!can('sell'))return toast('Tu usuario no puede cobrar.',1);M.cierra();const c=M.cl(f.cid),k=ficha(c);
 if(V.aVender([{pid:'ct-hon',name:f.con,qty:1,price:Math.round(f.imp*100)}],{tipo:'cthon',id:f.id,label:f.con+' · '+c.n},k&&k.id))toast('Elegí cómo paga y cobrá.');};
V.alCobrar('cthon',(src,sale)=>{const f=M.FACT.find(x=>x.id===+src.id);if(!f)return;f.est='Cobrada';f.cobro={ts:now(),venta:sale.n||sale.id,cobrado:sale.total/100};M.logA('Honorarios cobrados: '+M.cl(f.cid).n+' · '+f.con);M.save(true);});
/* ---------- calendario de arriba ---------- */
(window.CAL_EXTRA=window.CAL_EXTRA||[]).push((a,b,p)=>{if(!on('ct_agenda')||!user||user.role==='empleado')return;const G={};M.VEN.forEach(v=>{if(v.fecha<a||v.fecha>b||v.estado!=='Pendiente'||!M.CL.some(c=>c.id===v.cid))return;(G[v.fecha+'|'+v.tipo]=G[v.fecha+'|'+v.tipo]||[]).push(M.cl(v.cid).n);});
 for(const k in G){const [f,t]=k.split('|');p(f,'vence',t,G[k].slice(0,3).join(', ')+(G[k].length>3?' y '+(G[k].length-3)+' más':''),{go:'ctagenda'});}
 if(on('ct_hon')&&can('sell'))M.FACT.forEach(f=>{if(f.est!=='Cobrada'&&f.ve>=a&&f.ve<=b)p(f.ve,'cobro',M.cl(f.cid).n,f.con+' · '+money(f.imp*100),{go:'cthon',v:f.imp*100});});});
/* ---------- asistente ---------- */
if(typeof asisReg==='function'){const N=q=>String(q||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 asisReg({id:'ctb.cartera',desc:'Preguntar por la cartera del estudio',example:'qué vence esta semana',perm:'tasks',match:raw=>{const t=N(raw);return(/\b(venc\w*|monotribut\w*|recategori\w*|ccma|ddjj|declaracion\w*|domicilio fiscal|notificacion\w*|libro iva|credito fiscal|debito fiscal|honorario\w*|cuit)\b/.test(t)||(/\b(deuda|debe|factur\w*|saldo)\b/.test(t)&&/\b(arca|cliente\w*)\b/.test(t))||(/\b(deuda|debe|factur\w*|iva|saldo)\b/.test(t)&&M.CL.some(c=>N(c.n).split(/[^a-z]+/).some(w=>w.length>4&&t.includes(w)))))?{q:raw}:null;},
  run:p=>{let h='';if(/honorario/.test(N(p.q))){const L=M.FACT.filter(f=>M.estF(f)!=='Cobrada'&&M.CL.some(c=>c.id===f.cid));const T={};L.forEach(f=>T[f.cid]=(T[f.cid]||0)+f.imp);return{state:'ejecutado',msg:L.length?'Honorarios por cobrar: '+M.ars(L.reduce((a,f)=>a+f.imp,0))+'.\n'+Object.keys(T).sort((a,b)=>T[b]-T[a]).slice(0,6).map(k=>'• '+M.cl(k).n+': '+M.ars(T[k])).join('\n'):'No hay honorarios por cobrar.',go:'cthon'};}
   try{h=M.aiAnswer(p.q).h;}catch(e){return{state:'rechazado',msg:'No pude buscar eso en la cartera.'};}const d=document.createElement('div');d.innerHTML=String(h).replace(/<\/(tr|p|div|li)>|<br\s*\/?>/g,'\n').replace(/<\/t[dh]>/g,' · ');return{state:'ejecutado',msg:d.textContent.replace(/ · \n/g,'\n').replace(/\n{2,}/g,'\n').trim().slice(0,900),go:null};}});}
/* ---------- datos ---------- */
window.CTB={P,on,ficha,
 /* demo recién armada o reiniciada: el motor también empieza de nuevo */
 nueva(){if(M.RESTAURADO){M.otra();return;}M.CL.forEach(ficha);}};
try{M.V.sitio&&(M.S.brand=Object.assign({},M.S.brand,{n:'Estudio Contable Demo',color:'#2563eb'}));}catch(e){}
})();
