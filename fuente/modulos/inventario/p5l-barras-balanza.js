/* ===== V27.73 · Códigos de barra y balanza (Almacén RAVE · última versión Vincular Business) =====
   Suma, sin quitar nada de lo que ya había:
   · Producto: «🪄 Generar código» (EAN-13 interno con prefijo 290, no choca con etiquetas de balanza 20/21), la pistola no
     guarda el formulario (Enter pasa a Nombre), vista previa con las barras + «✓ EAN-13 válido» + «🖨️ Imprimir etiqueta»,
     y aviso antes de reemplazar un código cargado.
   · Sólo si el negocio usa balanza (Periféricos → «Balanza y productos por peso»): tarjeta «Venta por peso» con interruptor,
     PLU con «Sugerir PLU» y aviso de repetido, Tara (g), y etiquetas de Costo/Precio/Stock que pasan a «por Kg».
   · Vender: la tara se descuenta al leer la balanza; «🖨️ Imprimir ticket con código» (EAN-13 de balanza para cobrar en caja);
     después de agregar por peso también queda en limpio.
   · Inventario: «⚖️ Exportar para balanza» (PLU;NOMBRE;PRECIO_KG;P). Mermas en kilos con la pérdida estimada.
   · Compras: renglón de producto por peso en kilos netos, con «costo total del bulto» que calcula el costo por kg.
   La lectura de etiquetas en caja (prefijos 20/21, PLU y verificador) ya existía y sigue igual (p7c-scale.js). */
(function(){
if(typeof document==='undefined'||window.__vbBarBal)return;window.__vbBarBal=1;

/* ---------- utilidades puras ---------- */
const ean13Check=b=>{let t=0;for(let i=0;i<12;i++)t+=(+b[i])*(i%2?3:1);return String((10-t%10)%10);};
const ean13Valid=c=>/^\d{13}$/.test(c)&&ean13Check(c)===c[12];
function genInternalEAN13(seq){const base='290'+String(seq).padStart(9,'0');return base+ean13Check(base);}
function genScaleEAN13(prefix,plu,pluLen,kg){const n=Math.max(3,Math.min(6,+pluLen||5));const p=String(parseInt(plu,10)).padStart(n,'0');
 const vlen=12-String(prefix).length-n;const g=String(Math.round(kg*1000)).padStart(vlen,'0');if(g.length>vlen)return null;const base=String(prefix)+p+g;return base.length===12?base+ean13Check(base):null;}
function scaleExportText(list){return list.filter(p=>p.plu).map(p=>{const plu=String(parseInt(p.plu,10)).padStart(5,'0');
 const nm=String(p.name||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9\s]/g,'').toUpperCase().replace(/\s+/g,' ').trim().substring(0,24);
 return plu+';'+nm+';'+(Math.round(+p.price||0)/100).toFixed(2)+';P';}).join('\r\n');}
/* dibujo EAN-13 (SVG) */
const EL=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const ER=EL.map(s=>s.replace(/./g,c=>c==='0'?'1':'0'));const EG=ER.map(s=>s.split('').reverse().join(''));
const PAR=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
function ean13Svg(c,h){h=h||60;const f=+c[0];let m='101';for(let i=1;i<7;i++)m+=(PAR[f][i-1]==='L'?EL:EG)[+c[i]];m+='01010';for(let i=7;i<13;i++)m+=ER[+c[i]];m+='101';
 const q=9,W=q*2+95;let r='';for(let i=0;i<m.length;i++)if(m[i]==='1'){const g=i<3||(i>=45&&i<50)||i>=92;r+=`<rect x="${q+i}" y="0" width="1" height="${g?h+5:h}"/>`;}
 const tx=(s,x)=>`<text x="${x}" y="${h+12}" font-size="10" font-family="monospace" text-anchor="middle">${s}</text>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h+14}" role="img" aria-label="Código de barras ${c}" shape-rendering="crispEdges"><g fill="#000">${r}</g>${tx(c[0],q-4)}${tx(c.slice(1,7),q+3+21)}${tx(c.slice(7),q+50+21)}</svg>`;}
window.vbEan={ean13Check,ean13Valid,genInternalEAN13,genScaleEAN13,scaleExportText,ean13Svg};

/* ---------- balanza: ¿la usa este negocio? ---------- */
function balOn(){try{if(S.cfg.vbBal===true)return true;if(S.cfg.vbBal===false)return false;return (S.products||[]).some(p=>!p.archived&&p.unit==='kg')||!!(S.cfg.scaleLabels&&S.cfg.scaleLabels.length)||!!S.cfg.scaleProto;}catch(e){return false;}}
window.vbBalOn=balOn;
const allCodes=()=>{const s=new Set();(S.products||[]).forEach(p=>{if(p.barcode)s.add(String(p.barcode));(p.codes||[]).forEach(k=>k&&k.c&&s.add(String(k.c)));(p.pres||[]).forEach(k=>k&&k.barcode&&s.add(String(k.barcode)));});return s;};
function nextInternal(){const used=allCodes();let n=Math.max(1,+S.cfg.ean290||1);let c=genInternalEAN13(n);while(used.has(c)){n++;c=genInternalEAN13(n);}return{n,c};}
window.vbEan.siguiente=nextInternal;/* V29.26: el próximo código interno libre */
function pluTaken(plu,selfId){const k=String(+plu);return (S.products||[]).find(x=>x.plu&&!x.archived&&String(+x.plu)===k&&x.id!==selfId)||null;}
function pluSuggest(selfId){const used=new Set((S.products||[]).filter(x=>x.plu&&x.id!==selfId).map(x=>+x.plu));const mx=Math.max(0,...used);for(let i=1;i<=mx+1;i++)if(!used.has(i))return i;return mx+1;}
function scaleFmt(){const L=typeof scaleLabelsCfg==='function'?scaleLabelsCfg():[{prefix:'20',pluLen:5,mode:'peso'}];const f=L.find(x=>x.mode==='peso')||{prefix:'20',pluLen:5};return{prefix:String(f.prefix),pluLen:+f.pluLen||5};}
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function printHtml(title,body,w){const html=`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${E(title)}</title><style>@page{size:${w||'58mm'} auto;margin:3mm}body{font-family:Arial,sans-serif;margin:0;text-align:center;color:#000}h1{font-size:13px;margin:0 0 2px}p{margin:1px 0;font-size:11px}.big{font-size:15px;font-weight:700}svg{width:100%;max-width:52mm;height:auto;margin-top:3px}</style></head><body>${body}</body></html>`;
 if(typeof lbPrintDoc==='function')return lbPrintDoc(html);
 const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);const d=f.contentDocument;d.open();d.write(html);d.close();setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(()=>f.remove(),2000);},250);}

const CSS=`
.bb-grp{display:flex;align-items:stretch;gap:0;border:1px solid var(--line,#ddd);border-radius:10px;overflow:hidden;background:var(--card,#fff)}
.bb-grp:focus-within{border-color:var(--gold,#C8963E);box-shadow:0 0 0 3px color-mix(in srgb,var(--gold,#C8963E) 22%,transparent)}
.bb-grp>input{border:0!important;border-radius:0!important;box-shadow:none!important;outline:none!important;flex:1;min-width:0;background:transparent!important}
.bb-grp>button{border:0;border-left:1px solid var(--line,#ddd);background:transparent;color:var(--gold,#C8963E);font-weight:700;padding:0 .8rem;cursor:pointer;white-space:nowrap;font-size:.88rem}
.bb-grp>button:hover{background:color-mix(in srgb,var(--gold,#C8963E) 10%,transparent)}
.bb-prev{margin:.5rem 0 .2rem;border:1px solid var(--line,#ddd);border-radius:12px;padding:.6rem .7rem;display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;background:color-mix(in srgb,var(--card,#fff) 94%,var(--line,#ddd));transition:all .2s ease}
.bb-prev[hidden]{display:none}
.bb-prev .bb-svg{background:#fff;border-radius:6px;padding:4px 6px;width:180px;flex:none}.bb-prev .bb-svg svg{width:100%;height:auto;display:block}
.bb-ok{display:inline-flex;align-items:center;gap:.3rem;font-size:.8rem;font-weight:700;color:#1f8f50;background:rgba(46,160,90,.12);border-radius:99px;padding:.2rem .6rem}
.bb-bad{color:#c0392b;background:rgba(192,57,43,.1)}
.bb-conf{margin:.4rem 0;padding:.55rem .7rem;border:1px solid color-mix(in srgb,var(--gold,#C8963E) 50%,var(--line,#ddd));border-radius:10px;display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;font-size:.88rem}
.bb-card{border:1px solid var(--line,#ddd);border-radius:12px;padding:.7rem .8rem;margin:.7rem 0;background:var(--card,#fff)}
.bb-card .bb-h{display:flex;align-items:center;gap:.7rem}.bb-card .bb-h>div{flex:1;min-width:0}.bb-card .bb-h b{display:block}.bb-card .bb-h small{color:var(--mut,#777);font-size:.8rem;line-height:1.3;display:block}
.bb-sw{appearance:none;-webkit-appearance:none;width:46px!important;height:26px!important;min-width:46px;border-radius:99px;background:color-mix(in srgb,var(--line,#ccc) 90%,#888);position:relative;cursor:pointer;flex:none;margin:0;padding:0!important;border:0!important;transition:background .2s ease}
.bb-sw::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s ease}
.bb-sw:checked{background:var(--gold,#C8963E)}.bb-sw:checked::after{left:23px}.bb-sw:focus-visible{outline:2px solid var(--gold,#C8963E);outline-offset:2px}
.bb-pan{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;overflow:hidden;max-height:0;opacity:0;transition:all .2s ease}
.bb-card.on .bb-pan{max-height:400px;opacity:1;margin-top:.7rem;padding-top:.7rem;border-top:1px solid var(--line,#ddd)}
@media(max-width:560px){.bb-pan{grid-template-columns:1fr}}
.bb-msg{font-size:.78rem;margin-top:.2rem}.bb-msg.ok{color:#1f8f50}.bb-msg.bad{color:#c0392b}
.bb-kg{color:var(--gold,#C8963E)!important;transition:color .2s ease}
.bb-mloss{font-weight:700;margin:.3rem 0 0}
.bb-bulk{display:flex;flex-direction:column;gap:.15rem;margin-top:.3rem}.bb-bulk input{width:100%}.bb-bulk small{color:var(--mut,#777);font-size:.74rem}
`;
function style(){let s=document.getElementById('bb-css');if(!s){s=document.createElement('style');s.id='bb-css';document.head.appendChild(s);}if(s.textContent!==CSS)s.textContent=CSS;}

/* ---------- ficha de producto ---------- */
function prodModal(dlg){const b=dlg.querySelector('#pm-b');if(!b||b.dataset.bb)return;b.dataset.bb='1';style();
 const title=(dlg.getAttribute('aria-label')||(dlg.querySelector('h3')||{}).textContent||'');const editing=/editar/i.test(title);
 const pName=(dlg.querySelector('#pm-n')||{}).value||'';const self=editing?(S.products||[]).find(x=>x.name===pName&&(!b.value||x.barcode===b.value))||(S.products||[]).find(x=>x.name===pName):null;
 b.placeholder='Escaneá o escribí el código…';b.autocomplete='off';
 const g=document.createElement('div');g.className='bb-grp';b.parentNode.insertBefore(g,b);g.appendChild(b);
 const gb=document.createElement('button');gb.type='button';gb.textContent='⚡ Generar código';gb.title='Crea un código EAN-13 interno (prefijo 290) que no se repite';g.appendChild(gb);
 const host=b.closest('.grid')||g;const pv=document.createElement('div');pv.className='bb-prev';pv.hidden=true;pv.setAttribute('aria-live','polite');host.insertAdjacentElement('afterend',pv);
 const cf=document.createElement('div');cf.className='bb-conf';cf.hidden=true;cf.innerHTML='<span>¿Reemplazar el código cargado?</span><button type="button" class="btn sm gold" data-bb="si">Sí, generar</button><button type="button" class="btn sm" data-bb="no">Cancelar</button>';pv.insertAdjacentElement('beforebegin',cf);
 const paint=()=>{const c=b.value.trim();if(!c){pv.hidden=true;pv.innerHTML='';return;}
  if(ean13Valid(c)){const nm=(dlg.querySelector('#pm-n')||{}).value||'';pv.hidden=false;pv.innerHTML=`<div class="bb-svg">${ean13Svg(c,50)}</div><div style="display:flex;flex-direction:column;gap:.35rem;align-items:flex-start"><span class="bb-ok">✓ Código EAN-13 válido${c.startsWith('290')?' · interno':''}</span><button type="button" class="btn sm" data-bb="pr">🖨️ Imprimir etiqueta</button></div>`;}
  else if(/^\d{13}$/.test(c)){pv.hidden=false;pv.innerHTML='<span class="bb-ok bb-bad">⚠️ El último número no coincide: revisá el código (EAN-13 mal leído o mal escrito)</span>';}
  else{pv.hidden=false;pv.innerHTML=`<span class="bb-ok" style="color:var(--mut,#777);background:color-mix(in srgb,var(--line,#ddd) 40%,transparent)">Código ${/^\d{8}$/.test(c)?'EAN-8':/^\d{12}$/.test(c)?'UPC-A':'propio'} · se usa igual para buscar y escanear</span>`;}
  const dup=c&&(S.products||[]).find(x=>x.barcode===c&&(!self||x.id!==self.id));if(dup){pv.hidden=false;pv.insertAdjacentHTML('beforeend',`<span class="bb-ok bb-bad">Ya lo usa «${E(dup.name)}»</span>`);}};
 const gen=()=>{const r=nextInternal();b.value=r.c;b.dataset.bbSeq=String(r.n);cf.hidden=true;b.dispatchEvent(new Event('input',{bubbles:true}));paint();};
 gb.addEventListener('click',()=>{if(b.value.trim()){cf.hidden=false;cf.querySelector('[data-bb=si]').focus();}else gen();});
 cf.addEventListener('click',e=>{const k=e.target.closest('[data-bb]');if(!k)return;if(k.dataset.bb==='si')gen();else{cf.hidden=true;b.focus();}});
 pv.addEventListener('click',e=>{if(!e.target.closest('[data-bb=pr]'))return;const c=b.value.trim();const nm=(dlg.querySelector('#pm-n')||{}).value||'';const pr=(dlg.querySelector('#pm-f')||{}).value||'';
  printHtml('Etiqueta '+c,`<h1>${E(nm)}</h1>${pr?`<p class="big">$ ${E(pr)}</p>`:''}${ean13Svg(c,46)}`);});
 /* la pistola manda Enter: no guarda, pasa a Nombre */
 b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();paint();const n=dlg.querySelector('#pm-n');if(n&&!n.value.trim())n.focus();else{const nx=dlg.querySelector('#pm-sub')||n;nx&&nx.focus();}}},true);
 b.addEventListener('input',paint);paint();
 /* el número interno usado no se vuelve a ofrecer */
 const ok=dlg.querySelector('.mf [data-m=ok]');if(ok)ok.addEventListener('click',()=>{const n=+b.dataset.bbSeq;if(n&&b.value.trim()===genInternalEAN13(n)){S.cfg.ean290=Math.max(+S.cfg.ean290||1,n+1);}},true);
 if(balOn())weighCard(dlg,self);}
function weighCard(dlg,self){const u=dlg.querySelector('#pm-u');const plu=dlg.querySelector('#pm-plu');if(!u||!plu)return;
 const st0=dlg.querySelector('#pm-st');const anchor=dlg.querySelector('.bb-prev')||(st0&&st0.closest('.grid'));if(!anchor)return;
 const c=document.createElement('div');c.className='bb-card';const on=u.value==='kg';if(on)c.classList.add('on');
 c.innerHTML=`<div class="bb-h"><span style="font-size:1.4rem" aria-hidden="true">⚖️</span><div><b>Venta por peso / Producto pesable (balanza)</b><small>Activá esta opción para fiambres, carnes, verduras o productos fraccionados por kg.</small></div><input type="checkbox" class="bb-sw" id="bb-w" ${on?'checked':''} aria-label="Venta por peso"></div>
 <div class="bb-pan"><div class="bb-plu"></div><div><label for="pm-tara">Tara / envase (gramos · opcional)</label><input id="pm-tara" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="0" value="${self&&+self.tare>0?+self.tare:''}" title="Peso de la bandeja o envase que se descuenta solo al pesar"><div class="bb-msg" style="color:var(--mut,#777)">Se descuenta solo al leer la balanza.</div></div></div>`;
 anchor.insertAdjacentElement('afterend',c);
 const pw=plu.closest('div');const slot=c.querySelector('.bb-plu');slot.appendChild(pw);
 const lb=pw.querySelector('label');if(lb)lb.textContent='Código PLU (balanza)';
 const grp=document.createElement('div');grp.className='bb-grp';plu.parentNode.insertBefore(grp,plu);grp.appendChild(plu);const sg=document.createElement('button');sg.type='button';sg.textContent='Sugerir PLU';grp.appendChild(sg);
 const msg=document.createElement('div');msg.className='bb-msg';pw.appendChild(msg);
 const chk=()=>{const v=plu.value.trim();if(!v){msg.textContent='';msg.className='bb-msg';return;}if(!/^\d{1,5}$/.test(v)){msg.textContent='El PLU son de 1 a 5 números.';msg.className='bb-msg bad';return;}
  const t=pluTaken(v,self&&self.id);msg.textContent=t?'Ya lo usa «'+t.name+'»':'✓ PLU libre';msg.className='bb-msg '+(t?'bad':'ok');};
 plu.addEventListener('input',chk);sg.addEventListener('click',()=>{plu.value=String(pluSuggest(self&&self.id));chk();});chk();
 const sw=c.querySelector('#bb-w');
 const lbl=(id,a,b2)=>{const l=dlg.querySelector('label[for="'+id+'"]');if(!l)return;if(!l.dataset.bbo)l.dataset.bbo=l.textContent;const kg=u.value==='kg';l.textContent=kg?b2:l.dataset.bbo;l.classList.toggle('bb-kg',kg);};
 const relabel=()=>{lbl('pm-c','Costo ($)','Costo por Kg ($)');lbl('pm-f','Precio final de venta ($)','Precio por Kg ($)');
  const st=dlg.querySelector('#pm-st');if(st)st.placeholder=u.value==='kg'?'Ej.: 14,500':'0';const sl=dlg.querySelector('label[for="pm-st"]');if(sl)sl.classList.toggle('bb-kg',u.value==='kg');const sf=st&&st.closest('.ux-affix')&&st.closest('.ux-affix').querySelector('.suf');if(sf)sf.textContent=u.value==='kg'?'kg':u.value==='l'?'L':'und';};
 sw.addEventListener('change',()=>{u.value=sw.checked?'kg':(u.value==='kg'?'u':u.value);u.dispatchEvent(new Event('change',{bubbles:true}));c.classList.toggle('on',sw.checked);relabel();if(sw.checked&&!plu.value.trim())plu.focus();});
 u.addEventListener('change',()=>{sw.checked=u.value==='kg';c.classList.toggle('on',sw.checked);relabel();});relabel();
 /* tara: se guarda en el producto al confirmar */
 const ok=dlg.querySelector('.mf [data-m=ok]');if(ok)ok.addEventListener('click',()=>{const t=Math.max(0,Math.round(+String((dlg.querySelector('#pm-tara')||{}).value||'0').replace(/\D/g,'')||0));const nm=(dlg.querySelector('#pm-n')||{}).value.trim();const pl=plu.value.trim();
  setTimeout(()=>{if(document.body.contains(dlg))return;const p=(self&&S.products.find(x=>x.id===self.id))||S.products.slice().reverse().find(x=>x.name===nm&&(!pl||String(x.plu)===pl));if(!p)return;const old=+p.tare||0;
   if(old!==t){if(t>0)p.tare=t;else delete p.tare;if(typeof audit==='function')audit('TARA_PRODUCTO',p.name+' · '+old+' Gr. → '+t+' Gr.');if(typeof save==='function')save();}},250);},true);}

/* ---------- Vender: tara, ticket con código y limpio después de pesar ---------- */
let frP=null;
if(typeof frModal==='function'){const _fm=frModal;frModal=function(p){frP=p;const w=_fm.apply(this,arguments);try{frExtra(w,p);}catch(e){}return w;};}
if(typeof scaleRead==='function'){const _sr=scaleRead;scaleRead=async function(){let kg=await _sr.apply(this,arguments);if(kg!=null&&frP&&+frP.tare>0&&document.querySelector('#fr-n')){const t=+frP.tare/1000;kg=Math.max(0,Math.round((kg-t)*1000)/1000);try{toast('Tara descontada: '+(+frP.tare)+' Gr.');}catch(e){}}return kg;};}
function frExtra(w,p){if(!w||!p||p.unit!=='kg'||!balOn())return;const r=w.querySelector('#fr-r');if(!r||w.querySelector('#bb-tk'))return;style();
 const b=document.createElement('button');b.type='button';b.className='btn';b.id='bb-tk';b.style.cssText='margin-top:.6rem;width:100%;min-height:46px';b.textContent=p.etq&&window.ETQP?'🖨️ Imprimir etiqueta':'🖨️ Imprimir ticket con código';
 if(!p.plu){b.disabled=true;b.title='Cargale un PLU al producto para poder imprimir el ticket con código';}
 if(+p.tare>0){const t=document.createElement('p');t.className='sm mut';t.style.margin='.4rem 0 0';t.textContent='Tara configurada: '+(+p.tare)+' Gr. (se descuenta al leer la balanza).';r.insertAdjacentElement('beforebegin',t);}
 r.insertAdjacentElement('afterend',b);
 b.addEventListener('click',()=>{const N=w.querySelector('#fr-n'),U=w.querySelector('#fr-u'),M=w.querySelector('#fr-m');let kg=0;const m=parseNum(M&&M.value||'');
  if(M&&M.value.trim()&&m>0)kg=Math.round(m*100/p.price*1000)/1000;else{const n=parseNum(N&&N.value||'');kg=n>0?Math.round(n*(+U.value)/1000*1000)/1000:0;}
  if(!(kg>0))return toast('Indicá el peso primero.',1);const F=scaleFmt();const code=genScaleEAN13(F.prefix,p.plu,F.pluLen,kg);if(!code)return toast('El peso no entra en la etiqueta (formato '+F.prefix+').',1);
  const imp=Math.round(kg*p.price);if(typeof audit==='function')audit('TICKET_BALANZA',p.name+' '+kg+' Kg. · '+code);
  if(p.etq&&window.ETQP&&ETQP.imprime(p,kg))return;/* 2/1/2027: con la etiqueta elegida en la ficha */
  printHtml('Ticket '+p.name,`<h1>${E((S.tenant&&S.tenant.name)||'')}</h1><p class="big">${E(p.name)}</p><p>${numAR(kg,3)} Kg. × ${money(p.price)} / Kg.</p><p class="big">${money(imp)}</p>${ean13Svg(code,46)}<p>${new Date().toLocaleString('es-AR')}</p><p>Presentá este ticket en la caja</p>`);});}
if(typeof frAdd==='function'){const _fa=frAdd;frAdd=function(){const r=_fa.apply(this,arguments);try{if(r!==false&&typeof pos!=='undefined'&&(String(pos.q||'').trim()||pos.rub)){pos.q='';pos.rub='';const s=document.getElementById('psearch');if(s)s.value='';
  document.querySelectorAll('[data-act="prub"]').forEach(x=>x.classList.toggle('on',x.dataset.id===''));if(typeof posGrid==='function')posGrid();}}catch(e){}return r;};}

/* ---------- Inventario: exportar PLU para balanza ---------- */
A.bbExport=()=>{const L=(S.products||[]).filter(p=>!p.archived&&p.active!==false&&p.unit==='kg'&&p.plu);
 if(!L.length)return toast('No hay productos por peso con PLU cargado.',1);const sin=(S.products||[]).filter(p=>!p.archived&&p.active!==false&&p.unit==='kg'&&!p.plu).length;
 const d=new Date();const f='balanza-plu-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.txt';
 download(f,scaleExportText(L),'text/plain;charset=utf-8');if(typeof audit==='function')audit('EXPORTAR_BALANZA',L.length+' productos');
 toast(L.length+' productos exportados'+(sin?' · '+sin+' por peso sin PLU no se incluyeron':''));};
function invButton(v){if(!balOn()||v.querySelector('[data-act=bbExport]'))return;const h=v.querySelector('h1');const row=h&&h.parentElement;if(!row||!/inventario|stock/i.test(h.textContent))return;
 const ref=row.querySelector('.btn');const bt=document.createElement('button');bt.type='button';bt.className='btn';bt.dataset.act='bbExport';bt.title='Archivo PLU;NOMBRE;PRECIO_KG;P para Kretz, Systel y otras';bt.textContent='⚖️ Exportar para balanza';
 if(ref)ref.insertAdjacentElement('beforebegin',bt);else row.appendChild(bt);}

/* ---------- Mermas en kilos con pérdida estimada ---------- */
let ajP=null;
if(typeof A.padj==='function'){const _pj=A.padj;A.padj=function(el){ajP=typeof prod==='function'?prod(el&&el.dataset&&el.dataset.id):null;return _pj.apply(this,arguments);};}
function ajModal(dlg){const d=dlg.querySelector('#aj-d');if(!d||d.dataset.bb||!ajP)return;d.dataset.bb='1';const p=ajP;const t=dlg.querySelector('#aj-t');
 if(p.unit==='kg'){const l=dlg.querySelector('label[for="aj-d"]');if(l)l.textContent='Cantidad en kilos (ej.: 0,350 · use - para restar)';d.placeholder='0,000';}
 if(typeof can!=='function'||!can('view_cost')||!(+p.cost>0))return;const o=document.createElement('p');o.className='bb-mloss';o.setAttribute('aria-live','polite');const anchor=dlg.querySelector('#aj-m')||d;anchor.insertAdjacentElement('afterend',o);
 const paint=()=>{const q=Math.abs(parseNum(d.value||''));const tipo=t?t.value:'ajuste';if(!(q>0)||tipo==='ajuste'){o.textContent='';return;}o.textContent='Pérdida estimada: '+money(Math.round(q*p.cost))+' ('+numAR(q,p.unit==='kg'?3:0)+' '+unitLbl(p.unit)+' × '+money(p.cost)+(p.unit==='kg'?' / Kg.':'')+')';};
 d.addEventListener('input',paint);t&&t.addEventListener('change',paint);paint();}

/* ---------- Compras: producto por peso en kilos netos y costo del bulto ---------- */
function cmpRows(v){v.querySelectorAll('.cmp-row').forEach(row=>{const ip=row.querySelector('.r-prod');if(!ip)return;const i=+row.dataset.i;const mode=(row.querySelector('[data-mode]')||{}).dataset;const md=mode&&mode.mode;
  const rows=typeof cmpRowsOf==='function'?cmpRowsOf(md):null;const r=rows&&rows[i];const p=r&&r.pid?S.products.find(x=>x.id===r.pid):null;const kg=!!(p&&p.unit==='kg');
  const lq=row.querySelector('.fq label'),lc=row.querySelector('.fc label');if(lq&&!lq.dataset.bbo){lq.dataset.bbo=lq.textContent;lc&&(lc.dataset.bbo=lc.textContent);}
  if(lq)lq.textContent=kg?'Kilos netos':lq.dataset.bbo;if(lc)lc.textContent=kg?(md==='oc'?'Costo pactado por Kg. ($)':'Costo por Kg. ($)'):lc.dataset.bbo;
  let bk=row.querySelector('.bb-bulk');if(kg&&md!=='oc'){if(!bk){bk=document.createElement('div');bk.className='bb-bulk';bk.innerHTML='<input class="bb-tot" inputmode="decimal" autocomplete="off" placeholder="o total del bulto $" aria-label="Costo total del bulto"><small>Total ÷ kilos = costo por Kg.</small>';row.querySelector('.fc').appendChild(bk);
    bk.querySelector('.bb-tot').addEventListener('input',e=>{const tot=parseNum(e.target.value),q=parseNum(row.querySelector('.r-qty').value);const c=row.querySelector('.r-cost');if(tot>0&&q>0&&c){c.value=String(Math.round(tot/q*100)/100).replace('.',',');c.dispatchEvent(new Event('input',{bubbles:true}));}});}}
  else if(bk)bk.remove();});}

/* ---------- Periféricos: activar / desactivar la balanza para este negocio ---------- */
A.bbBal=el=>{S.cfg.vbBal=!!el.checked;if(typeof audit==='function')audit('CONFIG_BALANZA','usar balanza y productos por peso: '+(el.checked?'sí':'no'));save();toast(el.checked?'Balanza y venta por peso activadas':'Balanza y venta por peso ocultas');};
function devCard(v){if(v.querySelector('#bb-balcard'))return;const h=v.querySelector('h1');if(!h)return;style();const c=document.createElement('div');c.className='card';c.id='bb-balcard';
 c.innerHTML=`<div class="bb-h" style="display:flex;align-items:center;gap:.7rem"><span style="font-size:1.4rem" aria-hidden="true">⚖️</span><div style="flex:1"><b>Balanza y productos por peso</b><small style="display:block;color:var(--mut,#777);font-size:.82rem">Muestra «Venta por peso», PLU, tara, ticket con código y «Exportar para balanza». Si no usás balanza, dejalo apagado.</small></div><input type="checkbox" class="bb-sw" data-bb="bal" ${balOn()?'checked':''} aria-label="Usar balanza y productos por peso"></div>`;
 const after=h.closest('.row')||h;(after.nextElementSibling&&after.nextElementSibling.matches('p')?after.nextElementSibling:after).insertAdjacentElement('afterend',c);}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.matches&&t.matches('input.bb-sw[data-bb=bal]'))A.bbBal(t);},true);

/* ---------- enganche ---------- */
let q=0;const run=()=>{q=0;try{document.querySelectorAll('#modal-root .dlg').forEach(d=>{prodModal(d);ajModal(d);});const v=document.getElementById('view');const id=typeof curScreen!=='undefined'?curScreen:'';
 if(v){if(id==='inventario')invButton(v);if(id==='proveedores')cmpRows(v);if(id==='dispositivos')devCard(v);}}catch(e){}};
const mo=new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run);});
const start=()=>{['view','modal-root'].forEach(i=>{const n=document.getElementById(i);n&&mo.observe(n,{childList:true,subtree:true});});document.addEventListener('input',e=>{if(e.target&&e.target.closest&&e.target.closest('.cmp-row')&&!q)q=requestAnimationFrame(run);},true);run();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
