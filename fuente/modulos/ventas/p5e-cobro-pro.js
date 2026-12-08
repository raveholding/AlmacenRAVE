/* ===== V27.65 · Cobro con diseño profesional (Confirmar cobro) =====
   Sólo reordena y viste lo que ya genera cobroView(): no cambia ningún cálculo, medio de pago, validación ni comprobante.
   · Resumen arriba con TOTAL A COBRAR; en dos columnas: 1) medio de pago + importe + vuelto, 2) cliente y Club, 3) facturación y comprobante.
   · Botones de importe rápido (justo y redondeos) y botón «CONFIRMAR COBRO: $ total (Enter / F12)».
   · Usa los colores de cada marca (variables --gold, --card, --ink…). Si algo falla, queda el cobro de siempre. */
(function(){
if(typeof cobroView!=='function'||typeof cobroRender!=='function'||typeof A==='undefined')return;
const CBP_CSS=`
.dlg[aria-label="Confirmar cobro"]{width:min(1080px,96vw);max-width:none;padding:0;border-radius:22px;border:1px solid var(--gold,#c9963e);background:var(--card-bg,var(--card,#fff));color:var(--ink,#242220);display:flex;flex-direction:column;max-height:94vh;overflow:hidden}
.dlg[aria-label="Confirmar cobro"]>h3{margin:0;padding:1.1rem 1.7rem;font-size:1.45rem;border-bottom:1px solid var(--line,#e7e2d7);display:flex;flex-direction:column;gap:.15rem;font-family:inherit}
.dlg[aria-label="Confirmar cobro"]>h3 small{font-size:.82rem;font-weight:500;color:var(--mut,#6b6455)}
.dlg[aria-label="Confirmar cobro"]>.mb{padding:1.2rem 1.7rem;overflow:auto;flex:1}
.dlg[aria-label="Confirmar cobro"]>.merr{padding:0 1.7rem}
.dlg[aria-label="Confirmar cobro"]>.mf{display:flex;justify-content:space-between;gap:1rem;padding:1rem 1.7rem;border-top:1px solid var(--line,#e7e2d7);background:var(--card-bg,var(--card,#fff))}
.dlg[aria-label="Confirmar cobro"]>.mf .btn{min-height:50px;border-radius:12px;font-size:1rem}
.dlg[aria-label="Confirmar cobro"]>.mf [data-m=ok]{flex:1;max-width:560px;margin-left:auto;font-weight:800;letter-spacing:.01em;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.cb-hero{display:flex;align-items:center;justify-content:space-between;gap:1.4rem;padding:1rem 1.3rem;border:1px solid var(--gold,#c9963e);border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--gold,#c9963e) 16%,transparent),transparent 70%);margin-bottom:1rem}
.cb-hero>.card{border:0;background:none;padding:0;margin:0;box-shadow:none;flex:1;display:grid;grid-template-columns:1fr auto;gap:.2rem 1.4rem;align-items:center}
.cb-hero>.card .row.sm{grid-column:1}.cb-hero>.card hr{display:none}
.cb-hero>.card>.row:last-child{grid-column:2;grid-row:1/span 6;flex-direction:column;align-items:flex-end;gap:.1rem;text-align:right}
.cb-hero .total{font-weight:800;font-size:2.3rem;line-height:1.1;color:var(--gold,#c9963e);letter-spacing:.01em}
.cb-hero>.card>.row:last-child .sp{font-size:.78rem;font-weight:700;letter-spacing:.07em;color:var(--mut,#6b6455);flex:none}
.cb-cols>*,.cb-right>*{min-width:0}.cb-cols{display:grid;grid-template-columns:1.05fr 1fr;gap:1rem;align-items:start}
.cb-right{display:grid;gap:1rem}
.cb-sec{border:1px solid var(--line,#e7e2d7);border-radius:16px;padding:1rem 1.1rem;background:var(--card,transparent)}
.cb-sec>h4{margin:0 0 .8rem;font-size:.82rem;letter-spacing:.07em;text-transform:uppercase;color:var(--gold,#a87a28);font-family:inherit}
.cb-chips{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:0 0 .9rem!important}
.cb-chips .btn{justify-content:flex-start;text-align:left;min-height:46px;padding:.6rem .9rem;border-radius:12px;font-weight:600}
.cb-chips .btn.on{border:2px solid var(--gold,#c9963e);background:color-mix(in srgb,var(--gold,#c9963e) 16%,transparent);color:inherit}
.cb-chips .btn.on::after{content:"✔";margin-left:auto;color:var(--gold,#c9963e)}
.cb-sec .rcvbox{border:0;background:none;padding:0;margin:0}
.cb-sec .rcvbox label b{font-weight:600}
.cb-sec #rcv{border:2px solid var(--gold,#c9963e);border-radius:12px}
.cb-quick{display:flex;flex-wrap:wrap;gap:.45rem;margin:.6rem 0 .2rem}.cb-quick .btn{border-radius:999px;padding:.25rem .75rem;min-height:34px}
.cb-quick .btn.on{border-color:var(--gold,#c9963e);background:color-mix(in srgb,var(--gold,#c9963e) 18%,transparent)}
.cb-sec .vuelto{background:rgba(52,210,123,.12);border:1px solid #34d27b;border-radius:14px;text-align:left;padding:.8rem 1rem;animation:none}
.cb-sec .vuelto span{color:#1f9d5c;font-size:.78rem}.cb-sec .vuelto b{font-weight:800;font-size:2rem;line-height:1.1;color:#1f9d5c}.cb-sec .vuelto small{color:var(--mut,#6b6455)}
.cb-sec .card{margin:.4rem 0}
/* V27.66 · todo el cobro entra en pantalla, sin scroll: 3 columnas, resumen compacto y espacios ajustados al alto */
@media(min-width:1100px){
.dlg[aria-label="Confirmar cobro"]{width:min(1340px,97vw);max-height:98vh}
.dlg[aria-label="Confirmar cobro"]>h3{padding:.7rem 1.4rem;font-size:1.25rem;flex-direction:row;align-items:baseline;gap:.8rem}
.dlg[aria-label="Confirmar cobro"]>.mb{padding:.8rem 1.4rem}
.dlg[aria-label="Confirmar cobro"]>.mf{padding:.65rem 1.4rem}
.dlg[aria-label="Confirmar cobro"]>.mf .btn{min-height:46px}
.cb-hero{padding:.55rem 1.1rem;margin-bottom:.7rem;border-radius:14px}
.cb-hero>.card{grid-template-columns:1fr auto}
.cb-hero>.card .row.sm{max-height:3.4em;overflow:hidden}
.cb-hero .total{font-size:1.9rem}
.cb-hero>.card{gap:0 1.2rem;padding:0!important;margin:0!important;background:none!important;border:0!important}
.cb-hero>.card .row.sm{max-height:none;overflow:visible;padding:0;margin:0;line-height:1.3;font-size:.84rem}
.cb-hero>.card{grid-template-columns:1fr 1fr auto;grid-template-rows:repeat(4,auto);grid-auto-flow:column;gap:0 1.6rem}
.cb-hero>.card .row.sm{grid-column:auto!important}
.cb-hero>.card>.row:last-child{grid-column:3!important;grid-row:1/span 4!important}
.cb-quick{flex-wrap:nowrap;overflow:hidden}.cb-quick .btn{padding:.15rem .6rem;font-size:.84rem;white-space:nowrap;flex:0 1 auto}
.cb-sec #rcv{font-size:1.3rem;padding:.45rem .8rem;min-height:0;height:46px}
.cb-sec .rcvbox .btn{min-height:46px}
.cb-cols{grid-template-columns:1.15fr 1fr 1fr;gap:.8rem}
.cb-right{display:contents}
.cb-sec{padding:.75rem .9rem;border-radius:14px}
.cb-sec>h4{margin-bottom:.55rem}
.cb-chips{gap:.45rem;margin-bottom:.6rem!important}
.cb-chips .btn{min-height:40px;padding:.4rem .8rem}
.cb-quick{margin:.4rem 0 .1rem}.cb-quick .btn{min-height:30px}
.dlg #vuelto .vuelto,.cb-sec .vuelto{padding:.35rem .9rem!important;display:flex!important;flex-direction:row!important;align-items:baseline;gap:.7rem;flex-wrap:nowrap}.dlg #vuelto .vuelto>*,.cb-sec .vuelto>span,.cb-sec .vuelto>b,.cb-sec .vuelto>small,.cb-sec .vuelto>div{margin:0!important;display:inline!important;width:auto!important}.cb-sec .vuelto b{font-size:1.4rem!important;line-height:1.2}.cb-sec .vuelto small{margin-left:auto!important;font-size:.74rem}
}
@media(min-width:1100px) and (max-height:820px){
.dlg[aria-label="Confirmar cobro"]>h3{padding:.5rem 1.4rem}
.dlg[aria-label="Confirmar cobro"]>.mb{padding:.6rem 1.4rem}
.dlg[aria-label="Confirmar cobro"]>.mf{padding:.5rem 1.4rem}
.dlg[aria-label="Confirmar cobro"]>.mf .btn{min-height:42px}
.cb-hero{margin-bottom:.5rem;padding:.4rem 1rem}.cb-hero .total{font-size:1.7rem}
.cb-sec{padding:.6rem .8rem}.cb-chips .btn{min-height:36px;padding:.3rem .7rem}
.cb-sec .vuelto b{font-size:1.3rem}
.cb-chips{gap:.35rem}.cb-chips .btn{min-height:32px!important;padding:.2rem .65rem!important;font-size:.9rem!important}
.cb-sec #rcv,.cb-sec .rcvbox .btn{height:40px!important;min-height:0!important}.cb-quick .btn{min-height:28px!important;padding:.15rem .6rem!important}.cb-sec .rcvbox label{margin:0 0 .15rem!important}
.cb-sec h4{margin-bottom:.4rem}.cb-sec label{margin-top:.25rem}.cb-sec .rcvbox>p.mut{display:none}
}
@media(min-width:1100px) and (max-height:690px){
.cb-chips{grid-template-columns:repeat(3,minmax(0,1fr))}.cb-chips .btn{font-size:.8rem!important;padding:.2rem .5rem!important}
.cb-sec .vuelto{padding:.3rem .8rem}.cb-sec .vuelto b{font-size:1.2rem}
.dlg[aria-label="Confirmar cobro"]>.mb{padding:.4rem 1.4rem}.dlg[aria-label="Confirmar cobro"]>h3{padding:.35rem 1.4rem}.dlg[aria-label="Confirmar cobro"]>.mf{padding:.4rem 1.4rem}
}
@media(max-width:860px){.dlg[aria-label="Confirmar cobro"]{width:calc(100vw - 16px);max-height:96vh;border-radius:16px}.dlg[aria-label="Confirmar cobro"]>h3,.dlg[aria-label="Confirmar cobro"]>.mb,.dlg[aria-label="Confirmar cobro"]>.mf{padding-left:.9rem;padding-right:.9rem}.cb-chips{grid-template-columns:repeat(2,minmax(0,1fr))}.cb-chips .btn{padding:.5rem .6rem;font-size:.88rem}.cb-hero .total{font-size:1.9rem}.dlg[aria-label="Confirmar cobro"]>.mf{flex-direction:column-reverse}.dlg[aria-label="Confirmar cobro"]>.mf .btn{width:100%;white-space:normal;line-height:1.2;max-width:none}.cb-cols{grid-template-columns:minmax(0,1fr)}.cb-hero{flex-direction:column;align-items:stretch}.dlg[aria-label="Confirmar cobro"]>.mf{flex-wrap:wrap}.dlg[aria-label="Confirmar cobro"]>.mf [data-m=ok]{max-width:none;width:100%}}
`;
function cbpStyle(){let st=document.getElementById('cbp-css');if(!st){st=document.createElement('style');st.id='cbp-css';document.head.appendChild(st);}if(st.textContent!==CBP_CSS)st.textContent=CBP_CSS;}
const isArca=el=>/arca|rcp/i.test((el.id||'')+' '+(el.getAttribute&&el.getAttribute('data-act')||''))||!!el.querySelector('#arca-rcp,[id^=rcp],[data-act*=arca],[id*=arca]');
/* importes rápidos: justo + redondeos hacia arriba */
function cbpQuick(){try{const t=typeof rcvTotal==='function'?rcvTotal():0;if(!(t>0)||typeof pesosStr!=='function')return'';const S0=new Set([t]);[500,1000,5000,10000,20000].forEach(m=>{const v=Math.ceil(t/(m*100))*(m*100);if(v>=t)S0.add(v);});
 const L=[...S0].sort((a,b)=>a-b).slice(0,4);const cur=typeof cents==='function'&&pos.recv?cents(pos.recv):NaN;
 return `<div class="cb-quick" role="group" aria-label="Importes rápidos">${L.map((v,i)=>`<button type="button" class="btn sm ${v===cur?'on':''}" data-act="cbquick" data-v="${pesosStr(v)}">${money(v)}${i===0?' (Justo)':''}</button>`).join('')}</div>`;}catch(e){return'';}}
function cbpBuild(html){
 const d=document.createElement('div');d.innerHTML=html;const kids=[...d.children];if(kids.length<3)return html;
 const sum=kids[0];const rcv=d.querySelector('#rcvbox');const ctip=d.querySelector('#cb-ctip');const g2=kids.find(k=>k.classList&&k.classList.contains('g2'));
 if(!rcv||!g2||!sum.classList.contains('card'))return html;
 const chips=kids[kids.indexOf(rcv)+1];if(!chips||!chips.classList.contains('row'))return html;
 chips.className='cb-chips';
 const iC=kids.indexOf(chips),iG=kids.indexOf(g2);
 const mid=kids.filter((k,i)=>i>iC&&i<iG&&k!==ctip);
 const isCust=k=>k.matches('label[for=cb-q],#cb-q,#cb-res,.okbox.row');
 const isDoc=k=>(k.tagName==='P'&&/^\s*documento/i.test(k.textContent))||isArca(k);
 const custParts=mid.filter(isCust),arca=mid.filter(k=>!isCust(k)&&isDoc(k)),left=mid.filter(k=>!isCust(k)&&!isDoc(k));
 const after=kids.filter((k,i)=>i>iG);
 /* título del total */
 const tr=sum.querySelector('.row:last-child .sp');if(tr&&/^\s*total\s*$/i.test(tr.textContent))tr.textContent='TOTAL A COBRAR';
 const q=rcv.querySelector('#vuelto');const qk=cbpQuick();if(q&&qk){const ph=document.createElement('div');ph.innerHTML=qk;q.parentNode.insertBefore(ph.firstChild,q);}
 const box=document.createElement('div');box.className='cb-pro';
 const hero=document.createElement('div');hero.className='cb-hero';hero.appendChild(sum);box.appendChild(hero);
 const cols=document.createElement('div');cols.className='cb-cols';
 const s1=document.createElement('section');s1.className='cb-sec';s1.innerHTML='<h4>1. Seleccionar medio de pago</h4>';[chips,rcv,...left].forEach(k=>s1.appendChild(k));
 const right=document.createElement('div');right.className='cb-right';
 const s2=document.createElement('section');s2.className='cb-sec';s2.innerHTML='<h4>2. Cliente y Club</h4>';[...custParts,g2,...after].forEach(k=>s2.appendChild(k));
 const s3=document.createElement('section');s3.className='cb-sec';s3.innerHTML='<h4>3. Facturación y comprobante</h4>';if(ctip)s3.appendChild(ctip);arca.forEach(k=>s3.appendChild(k));
 right.appendChild(s2);if(s3.children.length>1)right.appendChild(s3);cols.appendChild(s1);cols.appendChild(right);box.appendChild(cols);
 return box.outerHTML;}
const _cv=cobroView;
cobroView=function(){const h=_cv.apply(this,arguments);try{cbpStyle();return cbpBuild(h);}catch(e){return h;}};
/* encabezado, textos de los botones y total en el pie */
function cbpFix(w){try{if(!w||!w.querySelector('.cb-pro'))return;const h=w.querySelector('.dlg>h3');
 if(h&&!h.querySelector('small')){const cj=(S.tenant&&S.tenant.caja)||'';h.insertAdjacentHTML('beforeend','<small>Caja '+String(cj).padStart(2,'0')+(typeof user!=='undefined'&&user&&user.name?' · '+esc(String(user.name).split(' ')[0]):'')+'</small>');}
 const t=w.querySelector('.cb-hero .total');const ok=w.querySelector('.mf [data-m=ok]');if(ok&&t)ok.textContent='✔ CONFIRMAR COBRO: '+t.textContent.trim()+' (Enter / F12)';
 const x=w.querySelector('.mf [data-m=x]');if(x)x.textContent='Cancelar / Volver (Esc)';}catch(e){}}
const _cr=cobroRender;cobroRender=function(){const r=_cr.apply(this,arguments);try{cbpFix(cobroW());}catch(e){}return r;};
const _co=A.cobrar;A.cobrar=function(){const r=_co.apply(this,arguments);try{cbpFix(cobroW());}catch(e){}return r;};
/* importe rápido: igual que «Justo», con el importe elegido */
A.cbquick=el=>{const v=el.dataset.v;pos.recv=v;const i=$('#rcv');if(i)i.value=v;const w=cobroW();const vv=$('#vuelto',w||document);if(vv&&typeof vueltoHTML==='function')vv.innerHTML=vueltoHTML(cents(v),rcvTotal());
 if(w)w.querySelectorAll('.cb-quick .btn').forEach(b=>b.classList.toggle('on',b===el));if(i)i.focus();};
/* al escribir el importe se marca el rápido que coincide */
document.addEventListener('input',e=>{const t=e.target;if(!t||t.id!=='rcv')return;const w=cobroW();if(!w)return;const c=typeof cents==='function'?cents(t.value):NaN;w.querySelectorAll('.cb-quick .btn').forEach(b=>b.classList.toggle('on',typeof cents==='function'&&cents(b.dataset.v)===c));});
})();
