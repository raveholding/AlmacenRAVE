/* ===== V29.37 · Nota de crédito parcial: devolver sólo algunos artículos de una venta facturada =====
   Usa la misma ventana «Devolución parcial» de los tickets. Si la venta tiene CAE, primero se emite la nota de crédito en ARCA por lo devuelto
   (la calcula el servidor) y recién con el CAE vuelve el stock y sale la plata. La factura original no cambia.
   Si ARCA no contesta, la devolución queda «en trámite» en este equipo y se completa sola (no se emite dos veces: viaja con su identificador).
   La nota queda en S.returns[].nc, sin los datos del cliente (están en la factura). */
let ncpCon=null,ncpGo=null;
(function(){
if(typeof devCommit!=='function'||typeof arcaCall!=='function')return;
const ncOn=typeof vbMod==='function'?vbMod('nc_parcial','Nota de crédito parcial','Devolver sólo una parte de una venta facturada, sin anular toda la factura.'):()=>true;
const K='ncp.'+(typeof DBNAME!=='undefined'?DBNAME:''),lee=()=>{try{return JSON.parse(localStorage.getItem(K)||'[]');}catch(e){return[];}},pone=L=>{try{L.length?localStorage.setItem(K,JSON.stringify(L)):localStorage.removeItem(K);}catch(e){}};
const cae=s=>!!(s&&s.arca&&s.arca.cae),num=a=>String(a.letra||'')+' '+String(a.pto||0).padStart(4,'0')+'-'+String(a.nro||0).padStart(8,'0'),pend=s=>lee().find(x=>x.sale===s.id);
ncpCon=cae;
{const o=devAllowed;devAllowed=function(s){if(!ncOn()||!cae(s)||s.status!=='ok'||s.arcaNC)return o.apply(this,arguments);if(!s.items.some((it,i)=>it.qty-retQty(s.id,i)>1e-9))return'Ya se devolvió todo lo de esta venta.';return'';};}
const limpia=r=>{const o=Object.assign({},r);['ok','ya','observaciones','mensaje','codigos','reintento_en_seg','lineas','receptor','error'].forEach(k=>delete o[k]);return o;};
function sim(s,t){const f=dkey(now()),iva=Math.round(t-t/1.21);S.arcaSimSeq=(S.arcaSimSeq||0)+1;return{estado:'aprobado',tipo:8,letra:'B',pto:1,nro:S.arcaSimSeq,cae:'7'+String(Math.floor(Math.random()*1e13)).padStart(13,'0'),vto:dkey(now()+864e6),fecha:f,total:t,neto:t-iva,iva,cuit:s.arca.cuit,razon:s.arca.razon,cond:s.arca.cond,ambiente:'simulacion',sim:true,qr:null};}
function cierra(s,p,r){const nc=limpia(r),c=devCommit(s,p.L,p.refund,p.mot,{id:p.id,nc});if(c.err)return c;audit('ARCA_NC_PARCIAL',s.n+' · NC '+num(nc)+' · '+money(c.r.total)+(nc.sim?' · simulada':''));save();return c;}
/* pide la nota; devuelve {ok,r} | {pend,msg} | {err} */
async function pide(s,p){try{const r=await arcaCall('nota_parcial',{venta_id:s.id,dev_id:p.id,lineas:p.L});if(r.estado==='aprobado'&&r.cae)return{ok:1,r};if(r.estado==='rechazado')return{err:r.error||'ARCA rechazó la nota de crédito.'};return{pend:1,msg:r.mensaje||r.error||'ARCA todavía no respondió.'};}
 catch(e){const m=String((e&&e.message)||'');if(e&&(e.net||e.status>=500))return{pend:1,msg:'ARCA o internet no respondieron.'};return{err:/desconocida/i.test(m)?'Falta actualizar la función «arca» de la nube (avisá a Vincular Business).':/rol/i.test(m)?'La nota de crédito la emite el administrador.':m||'No se pudo emitir.'};}}
const listo=(s,c)=>{const w=modal('Nota de crédito emitida',`<div class="okbox"><div><b>Nota de crédito ${esc(num(c.r.nc))}</b><br>${money(c.r.total)} · CAE ${esc(c.r.nc.cae)}</div></div><p>${c.r.lines.map(l=>esc(numAR(l.qty,3)+' × '+l.name)).join('<br>')}</p><p class="sm mut">El stock ya volvió. La factura ${esc(num(s.arca))} sigue vigente por el resto.${c.r.nc.sim?' <b>Simulada, sin validez fiscal.</b>':''}</p>`,{okText:'Imprimir',cancelText:'Cerrar',onOk:()=>{ncpImp(c.r);}});return w;};
ncpGo=async function(s,L,refund,mot,w){const v=devCommit(s,L,refund,mot,{dry:1});if(v.err)return w._err(v.err),false;const p={id:uid().replace(/[^\w-]/g,'').slice(0,24),sale:s.id,L,refund,mot:String(mot).trim(),ts:now()};
 if(s.arca.sim){const c=cierra(s,p,sim(s,v.total));if(c.err)return w._err(c.err),false;rerender();setTimeout(()=>listo(s,c),0);return;}
 if(!arcaOn()||navigator.onLine===false)return w._err('Sin internet: la nota de crédito se emite cuando vuelva la conexión.'),false;
 w._err('Emitiendo la nota de crédito en ARCA…');try{await arcaSyncFirst();}catch(e){}
 const a=lee();a.push(p);pone(a);const r=await pide(s,p);if(r.pend){rerender();setTimeout(()=>modal('Nota de crédito en trámite',`<p>${esc(r.msg)}</p><p>La devolución quedó guardada y <b>se completa sola</b> cuando ARCA responda, en este equipo. <b>No la cargues de nuevo</b> y esperá el aviso para devolver el dinero.</p>`,{okText:'Entendido'}),0);return;}
 pone(lee().filter(x=>x.id!==p.id));if(r.err)return w._err(r.err),false;const c=cierra(s,p,r.r);if(c.err)return w._err('ARCA aprobó la nota ('+num(r.r)+'), pero no se pudo registrar acá: '+c.err),false;rerender();setTimeout(()=>listo(s,c),0);};
/* lo que quedó en trámite */
let yendo=0;async function sigue(){if(yendo||!user||!can('void')||!arcaOn()||navigator.onLine===false)return;yendo=1;try{for(const p of lee()){const s=S.sales.find(x=>x.id===p.sale);if(!s)continue;if(rets().some(r=>r.id===p.id)){pone(lee().filter(x=>x.id!==p.id));continue;}
  if(p.refund==='efectivo'&&!openSess())continue;const r=await pide(s,p);if(r.pend)continue;if(r.err){pone(lee().filter(x=>x.id!==p.id));audit('ARCA_NC_PARCIAL_ERROR',s.n+' · '+r.err);toast('La nota de crédito de la venta '+s.n+' no se emitió: '+r.err,1);continue;}
  const c=cierra(s,p,r.r);if(c.err){toast('Nota de crédito '+num(r.r)+' aprobada; falta registrar la devolución: '+c.err,1);continue;}pone(lee().filter(x=>x.id!==p.id));rerender();toast('Nota de crédito '+num(c.r.nc)+' emitida · venta '+s.n+' · devolvé '+money(c.r.total));}}finally{yendo=0;}}
setInterval(sigue,60000);setTimeout(sigue,15000);window.NCP={sigue,pend:lee};
{const o=A.devOpen;A.devOpen=function(el){const s=S.sales.find(x=>x.id===el.dataset.id);if(s&&pend(s)){sigue();return toast('Esta venta tiene una nota de crédito en trámite: se completa sola.',1);}const n=document.querySelectorAll('#modal-root .ov').length,r=o.apply(this,arguments);
  if(cae(s)&&!devAllowed(s)){const w=[...document.querySelectorAll('#modal-root .ov')].pop(),t=w&&w.querySelector('.mb p');if(t&&w.querySelector('#dv-r')){t.innerHTML=`La venta tiene factura <b>${esc(num(s.arca))}</b>: se emite una <b>nota de crédito por lo que se devuelve</b> y la factura sigue vigente por el resto. No se puede deshacer.${s.arca.sim?' <span class="tag sim">SIMULADA</span>':''}`;const b=w.querySelector('[data-m=ok]');if(b)b.textContent='Emitir nota de crédito';}}return r;};}
/* con una devolución parcial ya no se anula completa: volvería dos veces el stock y la plata */
{const o=A.voidsale;A.voidsale=function(el){const s=S.sales.find(x=>x.id===el.dataset.id);if(s&&s.status!=='anulada'&&(rets().some(r=>r.sale===s.id)||pend(s))){return modal('Venta '+s.n+' con devolución parcial',`<p>Ya se devolvió una parte (${money(saleRetTotal(s))}), así que no se anula completa.</p><p>Para devolver el resto usá <b>«Devolución parcial»</b>.</p>`,devAllowed(s)||pend(s)?{okText:'Entendido'}:{okText:'Devolver el resto',onOk:()=>{setTimeout(()=>A.devOpen({dataset:{id:s.id}}),0);}});}return o.apply(this,arguments);};}
/* comprobante */
function ncpImp(r){const s=S.sales.find(x=>x.id===r.sale);if(!s||!r.nc)return;const items=r.lines.map(l=>{const it=s.items[l.i]||{};const g=Math.round(l.qty*it.price),d=g-l.amount;return Object.assign({},it,{name:l.name,qty:l.qty,disc:d>0?d:0,bo:0,g:it.porG?Math.round(l.qty*it.porG):undefined});});
 const dif=r.total-items.reduce((a,i)=>a+Math.round(i.qty*i.price)-i.disc,0);printSale(s.id,{copy:'ncp-'+r.id,reprint:true,sale:Object.assign({},s,{items,total:r.total,benefit:null,adj:dif?[{label:'Recargo por medio de pago',amt:dif}]:null,pays:null,recv:0,vuelto:0,fiadoAmt:0,balance:0,paid:r.total,fiado:false,method:r.refund==='efectivo'?'efectivo':s.method==='fiado'||s.method==='mixto'?'transferencia':s.method,_nc:Object.assign({receptor:s.arca&&s.arca.receptor},r.nc)})});}
A.ncpImp=el=>{const r=rets().find(x=>x.id===el.dataset.id);if(r)ncpImp(r);};window.NCP.imp=ncpImp;
/* a la vista: detalle de la venta y Mermas y devoluciones */
{const o=devBtn;devBtn=function(s){const R=rets().filter(r=>r.sale===s.id&&r.nc);return (R.map(r=>`<button class="btn sm" data-act="ncpImp" data-id="${esc(r.id)}">Imprimir NC ${esc(num(r.nc))}</button>`).join(''))+(s&&pend(s)?'<span class="tag warn">Nota de crédito en trámite</span>':o.apply(this,arguments));};}
/* IVA del mes (estimado): las notas parciales lo bajan. El libro IVA ventas las toma en p7e-fin2 */
if(typeof finIvaMonth==='function'){const o=finIvaMonth;finIvaMonth=function(ym){const r=o.apply(this,arguments),d=rets().filter(x=>x.nc&&String(x.nc.fecha||dkey(x.ts)).slice(0,7)===ym).reduce((a,x)=>a+(+x.nc.iva||0),0);return d?Object.assign({},r,{df:r.df-d}):r;};}
})();
