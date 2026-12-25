/* ---------- Control de caja · conexión con el sistema del taller (ventas de mostrador y turno de caja) ---------- */
(function(){if(!window.VBControl||typeof DB==='undefined')return;
/*TAPA*/
const ciego=()=>!!ME&&!isBoss()&&can('caja'),reg=()=>DB.ctl||(DB.ctl=[]);
const C=VBControl.crear({clave:'taller',que:'Ventas',btn:'btn s',pri:'btn p',inp:'',vars:'--cF:var(--card);--cT:var(--tx);--cL:var(--bd);--cS:var(--hov);--cA:var(--acc)',
 ok:()=>!!ME&&!!DB,gest:()=>!!ME&&isBoss(),quien:()=>ME?ME.n:'',lineas:()=>((UI.vt&&UI.vt.lines)||[]).map(l=>({k:(l.repId||'')+'|'+l.desc,n:l.desc,q:+l.qty||0,u:'u.',v:Math.round(((+l.pu||0)*(+l.qty||0))*(1+(+l.iva||0)/100)*100)})),
 hechas:()=>(DB.ventas||[]).length,pausadas:()=>0,log:(a,t)=>{const L=reg();L.unshift({ts:Date.now(),user:ME?ME.n:'',a,d:t});if(L.length>600)L.length=600;save()},leer:reg,
 plata:c=>fmt(c/100).replace(/,00$/,''),centavos:t=>{t=String(t).trim().replace(/[$\s]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(t)?Math.round(+t*100):NaN},
 caja:()=>null,perdidas:(a,b)=>{let n=0,v=0;(DB.hist||[]).forEach(x=>{const t=Date.parse(x.fecha+'T12:00');if(t>=a&&t<b)x.cierres.forEach(c=>{if(c.dif<-.004){n++;v+=Math.round(-c.dif*100)}})});const G={};DB.kardex.forEach(k=>{if(k.t<a||k.t>=b||!(k.delta<0)||!/ajuste/i.test(k.tipo))return;const r=repOf(k.repId),o=G[k.tipo]=G[k.tipo]||[0,0];o[0]++;o[1]+=Math.round(-k.delta*((r&&r.pc)||0)*100)});return[['Faltantes de caja',n,v],...Object.entries(G).map(([k,o])=>['Stock: '+k,o[0],o[1]])]},
 notaP:'Lo que salió del stock por ajuste se valúa al costo.',toast:(m,x)=>toast(m,x)});
window.vbControl=C;ACT.vbctl=()=>C.abre('res');
const v0=V.caja;V.caja=()=>{let s=v0();if(ME&&isBoss()){const i=s.indexOf('</div>',s.indexOf('class="bar"'));if(i>0)s=s.slice(0,i)+'<span class="sp"></span><button class="btn" data-act="vbctl">🔎 Control de caja</button>'+s.slice(i)}return s};
/* recepción cierra el turno contando a ciegas: no ve lo esperado; si no coincide cuenta una vez más y la diferencia la ven el dueño y el jefe */
const c0=ACT.cajacierre,a0=CHG.arcalc;CHG.arcalc=t=>{if(!ciego())a0(t)};
ACT.cajacierre=(...x)=>{c0(...x);if(!ciego()||!MODAL)return;const M=MODAL,ok=M.onOk;let n=0;const p=$('#mbody p');if(p)p.textContent='Contá el efectivo de cada caja y entregá el turno.';
 document.querySelectorAll('#mbody table tr').forEach(r=>{if(r.children[3])r.children[3].remove();if(r.children[1])r.children[1].remove()});const m=$('#ar_m');if(m){const l=document.querySelector('label[for=ar_m]');if(l)l.textContent='Algo para avisar (opcional)'}
 M.onOk=()=>{let mal=false;for(const c of DB.cajas){const r=val('ar_'+c.id).trim();if(r===''){merr('Contá el efectivo de '+c.n+'.');return false}if(Math.abs(r2(num(r))-cajaEfectivo(c.id))>.004)mal=true}if(mal&&!n){n=1;merr('El conteo no coincide. Contá una vez más: el segundo es el que queda.');return false}if(mal&&m&&m.value.trim().length<4)m.value=(m.value.trim()+' Contado a ciegas, dos veces').trim();return ok.call(M)}};
const mira=()=>{if(!ciego()||UI.view&&UI.view!=='caja')return;const v=$('#view');if(!v||!v.querySelector('[data-act=cajaabrir],[data-act=cajacierre]'))return;v.querySelectorAll('.g3>.kpi .v').forEach(x=>{if(/\d/.test(x.textContent))x.textContent='Al cerrar'});
 v.querySelectorAll('table').forEach(t=>{const i=[...t.querySelectorAll('thead th')].findIndex(h=>/arqueo/i.test(h.textContent));if(i>=0)t.querySelectorAll('tbody tr').forEach(f=>{const c=f.children[i];if(c&&/esperado/.test(c.textContent))c.textContent='Lo ven el dueño y el jefe de taller'})})};
const vw=$('#view');if(vw)new MutationObserver(mira).observe(vw,{childList:true,subtree:true});
})();
