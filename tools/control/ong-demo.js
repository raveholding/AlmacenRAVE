/* ---------- Control de caja · conexión con la demo ONG (va dentro de su script principal) ---------- */
{/*TAPA*/
const gestC=()=>{const e=E(S.yo);return !!e&&(e.rol==='Presidencia'||e.perm.includes('cfg'))},ciegoC=()=>!!E(S.yo)&&!gestC()&&puede('caja'),T0=x=>Date.parse(x)||0,un0=u=>({g:'Gr.',u:'u.'}[u]||u||'');
const linC=L=>L.map(x=>({k:x.venta?'V'+x.vid:'L'+(x.id||x.sid||x.stock||x.nombre),n:x.nombre,q:+x.cant||0,u:un0(x.unidad),v:Math.round((+x.aporte||0)*100)}));
const cent=t=>{t=String(t).trim().replace(/[$\s]/g,'');if(!/^[\d.,]+$/.test(t))return NaN;return Math.round(parseFloat(t.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'))*100)};
const VC=window.VBControl.crear({clave:'demo-ong',que:'Dispensas y ventas',btn:'btn sm',pri:'btn pri big',inp:'in',vars:'--cF:var(--s1,var(--card));--cT:var(--tx);--cL:var(--ln);--cS:var(--s2);--cA:var(--ac)',
 ok:()=>!!S.yo&&!!E(S.yo)&&!$('#app').hidden,gest:gestC,quien:()=>E(S.yo)?.nombre||'',lineas:()=>linC(D.items),hechas:()=>S.disp.length+(S.ventas||[]).length,pausadas:()=>S.pausa.length,
 log:(a,t)=>{log(a,t);guardar()},plata:c=>$$m(c/100),centavos:cent,leer:()=>S.audit.map(e=>({ts:T0(e.ts),user:E(e.quien)?.nombre||e.quien||'',a:e.acc,d:e.det||''})),
 caja:()=>S.caja.abierta?{id:'CAJA-'+(S.caja.hist.length+1),n:'Caja del día'}:null,
 esperado:id=>{if(id!=='CAJA-'+(S.caja.hist.length+1)||!S.caja.abierta){const h=S.caja.hist[S.caja.hist.length-(+id.slice(5))];return h&&h.met?h.met:null}const t=cajaTot(),s=f=>S.caja.movs.filter(x=>x.tipo==='Aporte'||x.tipo==='Venta').filter(x=>f(x.met||'')).reduce((a,x)=>a+x.importe,0);return{ef:Math.round(t.efEsp*100),tj:Math.round(s(m=>/bito|dito/.test(m))*100),tr:Math.round(s(m=>/transf/i.test(m))*100)}},
 perdidas:(a,b)=>{const f=S.caja.hist.filter(h=>h.ct<h.esp&&T0(h.fecha+'T12:00')>=a&&T0(h.fecha+'T12:00')<b),G={};S.mermas.forEach(m=>{const t=T0(m.fecha+'T12:00');if(t>=a&&t<b)G[m.tipo]=(G[m.tipo]||0)+1});return[['Faltantes de caja',f.length,f.reduce((x,h)=>x+Math.round((h.esp-h.ct)*100),0)],...Object.entries(G).map(([k,n])=>[k,n,null])]},
 notaP:'Las mermas y devoluciones se cuentan; su detalle está en Mermas y devoluciones.',toast:(m,x)=>toast(m,x?'alerta':'check')});
window.vbControl=VC;
const vCaja=V.caja;V.caja=()=>{let h=vCaja();const c=ciegoC();if(c&&S.caja.abierta&&tabCaja==='arqueo'){const i=h.indexOf('<div class="g2">');if(i>0)h=h.slice(0,i)+'<div class="card" style="max-width:560px"><h2>Contá la caja</h2><p class="muted">Contá los billetes y entregá el conteo. El cierre lo hace quien tiene ese permiso.</p><button class="btn pri big mt" data-ctlc>🧮 Contar la caja</button></div>'}
 const i=h.indexOf('<div class="tabs"');return i<0?h:h.slice(0,i)+(gestC()?'<button class="btn" data-ctla style="margin-bottom:12px">🔎 Control de caja</button>':c&&S.caja.abierta&&tabCaja!=='arqueo'?'<button class="btn pri" data-ctlc style="margin-bottom:12px">🧮 Contar la caja</button>':'')+h.slice(i)};Object.assign(V.caja,vCaja);
document.addEventListener('click',e=>{if(e.target.closest('[data-ctla]'))VC.abre('res');else if(e.target.closest('[data-ctlc]'))VC.contar();const x=e.target.closest('[data-dsc]');if(x&&S.pausa[+x.dataset.dsc])VC.descartada(linC(S.pausa[+x.dataset.dsc].items))},true);
let tq=0;const tapaC=()=>{if(tq)return;tq=1;Promise.resolve().then(()=>{tq=0;if(ciegoC()&&location.hash.startsWith('#caja'))tapaEsperado($('#view'))})};new MutationObserver(tapaC).observe($('#view'),{childList:true,subtree:true});
window.vbCajaCiega=ciegoC;render()}
