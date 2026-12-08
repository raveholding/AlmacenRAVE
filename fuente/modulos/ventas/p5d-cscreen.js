/* ===== V26.49 · 4.34 H5 · Pantalla del cliente (segundo monitor) =====
   · Ruta `#pantalla-cliente/<caja>` dentro del MISMO index.html (misma marca, CSP y build). Arranca en modo mínimo:
     NO abre el estado, NO descifra nada, NO pide usuario; sólo escucha.
   · Canal BroadcastChannel('svb-cs-' + base de la build + '-' + caja): las 4 publicaciones comparten origen en GitHub Pages,
     así que el nombre de la base separa una demo del sistema real.
   · Mensajes versionados {v:1,type:'cart'|'paid'|'idle',seq,name,lines,sub,ben,adj,total,cust}. NUNCA viajan costos, márgenes,
     CUIT, DNI, teléfono ni saldos (los saldos del cliente están APAGADOS por decisión del dueño, 2026-11-04). */
const CS_V=1;
const csCh=caja=>'svb-cs-'+((window.RAVE_BUILD&&window.RAVE_BUILD.db)||'rave')+'-'+caja;
const csIsRoute=()=>/^#pantalla-cliente(\/|$)/.test(location.hash||'');
let CS_BC=null,CS_SEQ=0,CS_LAST='';
function csSupported(){return typeof BroadcastChannel!=='undefined';}
function csOut(){if(!csSupported())return null;const c=csCh(S&&S.tenant?S.tenant.caja:1);if(CS_BC&&CS_BC.name===c)return CS_BC;try{CS_BC&&CS_BC.close();}catch(e){}CS_BC=new BroadcastChannel(c);return CS_BC;}
/* Datos públicos del comercio para la pantalla del cliente (los mismos que ya muestra el menú público). Nunca costos, saldos ni datos de clientes. */
function csExtras(){try{const first=n=>String(n||'').trim().split(/\s+/)[0]||'';const m=S.menu||{},w=m.wifi||{},pr=m.promo||{};const ig=(m.social||[]).find(x=>x.on!==false&&x.k==='instagram'&&x.handle);
 return{cajero:(typeof user!=='undefined'&&user&&user.name)?first(user.name):'',caja:S.tenant&&S.tenant.caja||'',sub:(S.tenant&&S.tenant.slogan)||'',promo:pr.on&&pr.es?String(pr.es).replace(/\*\*/g,'').slice(0,140):'',
  wifi:w.on&&w.ssid?{ssid:String(w.ssid).slice(0,40),pass:String(w.pass||'').slice(0,40)}:null,ig:ig?String(ig.handle).slice(0,40):'',wa:S.tenant&&S.tenant.wa?String(S.tenant.wa).replace(/\D/g,'').slice(0,16):'',
  url:typeof cardLinkBase==='function'?cardLinkBase()+'#menu':''};}catch(e){return{};}}
/* Sugerencias de la caja: lo más vendido (y del mismo rubro que lo que lleva) que todavía no está en la compra. Sólo nombre y precio de venta. */
let CS_POP=null,CS_POP_T=0;
function csSuggest(){try{const RX=/alcohol|cerveza|vino|fernet|licor|whisky|vodka|gin\b|ron\b|tabaco|cigarr|aperitivo|\+ ?18/i;const inC=new Set(pos.lines.map(l=>l.pid)),rub=new Set(pos.lines.map(l=>l.rubro));
 if(!CS_POP||Date.now()-CS_POP_T>60000){CS_POP={};(S.sales||[]).slice(-300).forEach(v=>(v.lines||v.items||[]).forEach(l=>{if(l&&l.pid)CS_POP[l.pid]=(CS_POP[l.pid]||0)+(+l.qty||1);}));CS_POP_T=Date.now();}
 const L=(S.products||[]).filter(p=>p.active&&!p.archived&&p.price>0&&!inC.has(p.id)&&(p.stock===undefined||p.stock===null||p.stock>0)&&(!p.unit||p.unit==='u')&&!RX.test(p.rubro?String((S.rubros||[]).find(r=>r.id===p.rubro)?.name||'')+' '+p.name:p.name))
  .map(p=>({p,sc:(CS_POP[p.id]||0)*2+(rub.has(p.rubro)?3:0)})).sort((a,b)=>b.sc-a.sc);
 return L.slice(0,2).map(x=>({name:String(typeof pfull==='function'?pfull(x.p):x.p.name).slice(0,60),price:x.p.price}));}catch(e){return[];}}
function csPayload(type,extra){const first=n=>String(n||'').trim().split(/\s+/)[0]||'';const cust=pos.cust?custById(pos.cust):null;
 const lines=pos.lines.map(l=>({name:String(l.name).slice(0,80),qty:l.qty,unit:l.unit||'u',amt:typeof lnAmt==='function'?lnAmt(l):Math.round(l.qty*l.price)}));
 const sub=typeof posGross==='function'?posGross():lines.reduce((a,l)=>a+l.amt,0);const B=typeof posBen==='function'?posBen():{disc:0};
 let adj=[],total=sub-(B.disc||0);if(typeof paCalcFor==='function'&&!pos.mix){const R=paCalcFor([{m:pos.method,b:total}]);adj=R.adj.map(a=>({label:a.label,amt:a.amt}));total=R.total;}
 return Object.assign({v:CS_V,type,seq:++CS_SEQ,ts:Date.now(),name:(S.tenant&&S.tenant.name)||'',lines,sub,ben:B.disc?{label:B.label,amt:B.disc}:null,adj,total,method:MET[pos.method]||pos.method,cust:cust?{first:first(cust.name)}:null,sug:type==='cart'?csSuggest():[],x:csExtras()},extra||{});}
function csPush(){if(!csSupported()||!S||!S.cfg)return;const ch=csOut();if(!ch)return;const p=csPayload(pos.lines.length?'cart':'idle');const k=JSON.stringify([p.type,p.lines,p.total,p.adj,p.ben,p.cust,p.method,p.sug]);if(k===CS_LAST)return;CS_LAST=k;try{ch.postMessage(p);}catch(e){}}
function csPaid(sale){if(!csSupported())return;const ch=csOut();if(!ch)return;CS_LAST='';try{ch.postMessage({v:CS_V,type:'paid',seq:++CS_SEQ,ts:Date.now(),name:(S.tenant&&S.tenant.name)||'',total:sale.total,vuelto:sale.vuelto||0,x:csExtras()});}catch(e){}}
A.csOpen=()=>{if(!csSupported())return toast('Este navegador no permite la pantalla del cliente.',1);const u=location.href.split('#')[0]+'#pantalla-cliente/'+encodeURIComponent(S.tenant.caja);
 const w=window.open(u,'svb-cs-'+S.tenant.caja,'popup,width=1024,height=700');if(!w)return toast('El navegador bloqueó la ventana: permití ventanas emergentes para este sitio.',1);
 audit('PANTALLA_CLIENTE','abierta · caja '+S.tenant.caja);setTimeout(()=>{CS_LAST='';csPush();},900);toast('Pantalla del cliente abierta: arrastrala al segundo monitor y poné pantalla completa (F11).');};

/* ---------- lado del cliente: modo mínimo (V27.63 · diseño de pantalla de caja: detalle, total grande, promo, QR, pie con datos del local) ---------- */
function csBoot(){const caja=decodeURIComponent((location.hash.split('/')[1]||'1'));document.title='Pantalla del cliente';
 const cv=n=>{try{return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}catch(e){return'';}};
 const ACC=cv('--gold')||'#c9963e',ACC2=cv('--gold2')||ACC;
 const st=document.createElement('style');st.textContent=`:root{--a:${ACC};--a2:${ACC2}}html,body{margin:0;height:100%;background:#0b0b0d;color:#f4f4f5;font:18px/1.3 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
 #cs{display:grid;grid-template-rows:auto 1fr auto;height:100vh;box-sizing:border-box;background:radial-gradient(120% 90% at 50% -10%,#17171b,#0b0b0d)}
 #cs .top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:2vw;padding:2vh 3vw;border-bottom:2px solid var(--a)}
 #cs .brand{display:flex;align-items:center;gap:1.4vw;min-width:0}#cs .brand img{height:9vh;max-width:12vw;object-fit:contain;border-radius:10px}#cs .brand h1{margin:0;font-size:5.2vh;letter-spacing:.04em;color:var(--a);line-height:1}#cs .brand small{display:block;font-size:2vh;color:#a1a1aa;margin-top:.6vh;letter-spacing:.06em;text-transform:uppercase}
 #cs .pill{font-size:3vh;font-weight:700;letter-spacing:.03em;white-space:nowrap}#cs .pill i{display:inline-block;width:1.6vh;height:1.6vh;border-radius:50%;background:#34d27b;margin-right:1vh;box-shadow:0 0 1.4vh #34d27b}
 #cs .clk{justify-self:end;display:flex;align-items:center;gap:1.6vw;text-align:right;color:#a1a1aa;font-size:2.3vh}#cs .clk b{display:block;color:#fff;font-size:5vh;line-height:1}#cs .clk span{display:block;font-size:2vh;margin-top:.4vh}
 #cs .main{display:grid;grid-template-columns:1.55fr 1fr;gap:2vw;padding:2.4vh 3vw;min-height:0}#cs .main.one{grid-template-columns:1fr}
 #cs .L{display:grid;grid-template-rows:auto 1fr auto;gap:1.6vh;min-height:0}#cs h2{margin:0;font-size:3vh;letter-spacing:.03em;font-family:inherit;font-weight:700}#cs h1{font-family:inherit;font-weight:800}
 #cs .tbl{overflow:hidden;border-radius:1.4vh;background:#111114;border:1px solid #27272a;display:flex;flex-direction:column;min-height:0}
 #cs .th,#cs .tr{display:grid;grid-template-columns:3.2fr .8fr 1.2fr 1.3fr;gap:1vw;padding:1.4vh 1.6vw;align-items:center}#cs .th{font-size:2vh;color:#a1a1aa;letter-spacing:.06em;text-transform:uppercase;background:#16161a}
 #cs .th span:nth-child(n+2),#cs .tr span:nth-child(n+2){text-align:right}#cs .th span:nth-child(2),#cs .tr span:nth-child(2){text-align:center}
 #cs .rows{overflow:auto;scrollbar-width:none;flex:1}#cs .rows::-webkit-scrollbar{display:none}#cs .tr{font-size:2.7vh;border-top:1px solid #1f1f23}#cs .tr.last{outline:2px solid var(--a);outline-offset:-2px;border-radius:1.2vh;background:rgba(255,255,255,.03)}
 #cs .tr.dsc{background:rgba(52,210,123,.08);color:#7bd88f}#cs .tr.dsc b{background:rgba(52,210,123,.2);padding:.2vh 1vw;border-radius:.8vh;justify-self:end}#cs .tr.rec{color:#ffb4a8}
 #cs .tot{border:2px solid var(--a);border-radius:1.8vh;padding:1.4vh 1.6vw;text-align:center;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0));box-shadow:0 0 3vh rgba(0,0,0,.4)}
 #cs .tot .s{font-size:2.5vh;color:#a1a1aa}#cs .tot .s u{text-decoration:none;color:#7bd88f}#cs .tot .b{font-size:6.4vh;font-weight:800;letter-spacing:.01em;line-height:1.15;white-space:nowrap}#cs .tot .b em{font-style:normal;color:var(--a)}#cs .tot .m{font-size:2.3vh;color:#a1a1aa;margin-top:.4vh}
 #cs .R{display:grid;grid-auto-rows:min-content;gap:1.8vh;align-content:start;min-height:0;overflow:hidden}#cs .card{border:1px solid #2a2a2f;border-radius:1.8vh;padding:2.2vh 1.8vw;background:#121216}
 #cs .promo{border-color:var(--a);background:linear-gradient(135deg,rgba(255,255,255,.05),rgba(255,255,255,0))}#cs .promo small{display:block;color:var(--a);font-weight:800;letter-spacing:.05em;font-size:2.4vh;margin-bottom:.8vh}#cs .promo p{margin:0;font-size:3.1vh;line-height:1.25}
 #cs .sug{border-color:#2f6f4f;background:linear-gradient(135deg,rgba(52,210,123,.08),rgba(52,210,123,0))}#cs .sug small{display:block;color:#7bd88f;font-weight:800;letter-spacing:.05em;font-size:2.4vh;margin-bottom:1vh}#cs .sug .si{display:flex;justify-content:space-between;gap:1vw;font-size:2.9vh;padding:.7vh 0;border-top:1px solid #23232a}#cs .sug .si:first-of-type{border-top:0}#cs .sug .si b{color:#fff;white-space:nowrap}
 #cs .qr{display:flex;align-items:center;gap:1.6vw}#cs .qr svg,#cs .qr img{width:15vh;height:15vh;background:#fff;border-radius:1vh;padding:.8vh;flex:none}#cs .qr b{display:block;font-size:2.9vh;margin-bottom:.6vh;color:var(--a)}#cs .qr span{font-size:2.3vh;color:#a1a1aa}
 #cs .foot{display:flex;flex-wrap:wrap;justify-content:center;gap:.6vh 2vw;padding:1.6vh 3vw;border-top:1px solid #27272a;color:#a1a1aa;font-size:2.2vh;background:#0e0e11}#cs .foot b{color:#e4e4e7;font-weight:600}
 #cs .full{grid-row:1/4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh;text-align:center;padding:4vh 6vw}#cs .full img.lg{max-width:42vw;max-height:34vh;object-fit:contain;border-radius:16px}#cs .full h1{margin:0;font-size:8vh;color:var(--a);letter-spacing:.04em}
 #cs .full .big{font-size:9vh;font-weight:800}#cs .full .mid{font-size:5.5vh}#cs .full .wait{color:#a1a1aa;font-size:2.6vh}#cs .full .row{display:flex;gap:2vw;align-items:stretch;justify-content:center;flex-wrap:wrap}#cs .full .card{max-width:36vw;text-align:left}`;document.head.appendChild(st);
 const app=document.getElementById('app');if(app)app.hidden=true;const root=document.createElement('div');root.id='cs';root.setAttribute('aria-live','polite');document.body.appendChild(root);
 const M=n=>typeof money==='function'?money(n):'$ '+(n/100).toFixed(2);let lastTs=0,timer=null,name='',X={};
 const logo=typeof LOGO_MENU==='string'&&LOGO_MENU?LOGO_MENU:'';
 const qrHtml=u=>{try{return u&&typeof QR!=='undefined'&&QR.svg?QR.svg(String(u).slice(0,300),4,2):'';}catch(e){return'';}};
 const clk=()=>{const d=new Date();return`<div class="clk"><div><b>${d.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})}</b><span>${d.toLocaleDateString('es-AR',{day:'2-digit',month:'short',year:'numeric'}).replace(/\./g,'').toUpperCase()}</span></div></div>`;};
 const head=(pill)=>`<div class="top"><div class="brand">${logo?`<img src="${logo}" alt="">`:''}<div><h1>${esc(name||'¡Bienvenido!')}</h1><small>${esc(X.sub||'')}${X.sub&&X.caja?' · ':''}${X.caja?'Caja '+esc(String(X.caja).padStart(2,'0')):''}</small></div></div><div class="pill">${pill}</div><div class="clk-w" style="justify-self:end;display:flex;align-items:center;gap:1.6vw">${X.cajero?`<span style="font-size:2.3vh;color:#a1a1aa">Cajero: <b style="color:#fff;font-weight:600">${esc(X.cajero)}</b></span><span style="width:1px;height:6vh;background:#3f3f46"></span>`:''}${clk().replace('class="clk"','class="clk" style="justify-self:auto"')}</div></div>`;
 const foot=()=>{const p=[];p.push('<span>¡Gracias por tu visita!</span>');if(X.wifi)p.push(`<span>WiFi: <b>${esc(X.wifi.ssid)}</b>${X.wifi.pass?` (Clave: <b>${esc(X.wifi.pass)}</b>)`:''}</span>`);if(X.ig)p.push(`<span>Instagram: <b>${esc(X.ig)}</b></span>`);if(X.wa)p.push(`<span>Pedidos por WhatsApp: <b>${esc(X.wa)}</b></span>`);return`<div class="foot">${p.join('<span>·</span>')}</div>`;};
 const promoCard=()=>X.promo?`<div class="card promo"><small>¡PROMO DE HOY!</small><p>${esc(X.promo)}</p></div>`:'';
 const sugCard=sg=>sg&&sg.length?`<div class="card sug"><small>TE SUGERIMOS SUMAR</small>${sg.map(x=>`<div class="si"><span>${esc(x.name)}</span><b>${M(x.price)}</b></div>`).join('')}</div>`:'';
 const qrCard=()=>{const q=qrHtml(X.url);return q?`<div class="card qr">${q}<div><b>Mirá el menú y sumate al Club</b><span>Escaneá el código con la cámara de tu celular</span></div></div>`:'';};
 const idle=()=>{root.innerHTML=`${head('<i></i>BIENVENIDO')}<div class="full" style="grid-row:2/3">${logo?`<img class="lg" src="${logo}" alt="">`:''}<h1>${esc(name||'¡Bienvenido!')}</h1><p class="wait">Te estamos esperando en la caja${X.caja?' '+esc(String(X.caja).padStart(2,'0')):''}</p><div class="row">${promoCard()}${qrCard()}</div></div>${foot()}`;};
 const show=m=>{if(!m||m.v!==CS_V||typeof m.ts!=='number'||m.ts<lastTs)return;lastTs=m.ts;name=m.name||name;X=m.x||X;clearTimeout(timer);
  if(m.type==='idle'||(m.type==='cart'&&!(m.lines||[]).length))return idle();
  if(m.type==='paid'){root.innerHTML=`${head('<i></i>COMPRA FINALIZADA')}<div class="full" style="grid-row:2/3"><div class="big">¡Gracias por su compra!</div><div class="mid">Total ${M(m.total)}</div>${m.vuelto>0?`<div class="mid" style="color:var(--a)">Su vuelto: ${M(m.vuelto)}</div>`:''}</div>${foot()}`;timer=setTimeout(idle,60000);return;}
  const n=m.lines.reduce((a,l)=>a+(+l.qty||0),0);const side=promoCard()+sugCard(m.sug)+qrCard();const last=m.lines.length-1;
  const rows=m.lines.map((l,i)=>`<div class="tr${i===last?' last':''}"><span>${esc(l.name)}</span><span>${String(l.qty).replace('.',',')}${l.unit&&l.unit!=='u'?' '+esc(l.unit):''}</span><span>${M(Math.round(l.amt/(+l.qty||1)))}</span><span>${M(l.amt)}</span></div>`).join('')
   +(m.ben?`<div class="tr dsc"><span>${esc(m.ben.label)}</span><span>-</span><span>-</span><b>− ${M(m.ben.amt)}</b></div>`:'')
   +(m.adj||[]).map(a=>`<div class="tr ${a.amt<0?'dsc':'rec'}"><span>${esc(a.label)}</span><span>-</span><span>-</span><b>${a.amt<0?'− ':'+ '}${M(Math.abs(a.amt))}</b></div>`).join('');
  root.innerHTML=`${head('<i></i>TU COMPRA EN CURSO')}<div class="main${side?'':' one'}"><div class="L"><h2>${m.cust?`Hola, ${esc(m.cust.first)} · `:''}DETALLE DE TU COMPRA</h2>
   <div class="tbl"><div class="th"><span>Producto</span><span>Cant.</span><span>Unitario</span><span>Sub-total</span></div><div class="rows">${rows}</div></div>
   <div class="tot"><div class="s">Total de artículos: ${String(n).replace('.',',')} · Subtotal: ${M(m.sub)}${m.ben?` · <u>Ahorro: ${M(m.ben.amt)}</u>`:''}</div><div class="b">TOTAL A PAGAR: <em>${M(m.total)}</em></div><div class="m">Medio de pago: ${esc(m.method||'')}</div></div></div>${side?`<div class="R">${side}</div>`:''}</div>${foot()}`;
  const r=root.querySelector('.rows');if(r)r.scrollTop=r.scrollHeight;};
 idle();setInterval(()=>{const c=root.querySelector('.clk');if(c){const t=clk();c.outerHTML=t.replace('class="clk"','class="clk" style="justify-self:auto"');}},20000);
 if(!csSupported()){root.innerHTML='<div class="full"><h1>Este navegador no permite la pantalla del cliente</h1></div>';return;}
 const bc=new BroadcastChannel(csCh(caja));bc.onmessage=e=>show(e.data);window.__cs={show,caja,channel:csCh(caja)};}
