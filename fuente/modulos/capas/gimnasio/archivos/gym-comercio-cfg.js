/* V27.46 · configuración de esta demo para vb_comercio.js (datos fiscales de EJEMPLO) */
window.VBCOM_CFG={key:'gym',demo:true,
 legal:{"razon": "Gimnasio Demo S.R.L.", "cuit": "30-71897754-8", "iva": "IVA Responsable Inscripto", "dom": "Av. Paraguay 1630, A4400 Salta Capital", "wa": "+54 9 387 448-4132", "email": "vincularbusiness@gmail.com"},
 
 cobros:{billetera:'Mercado Pago',source:()=>{try{if(typeof S!=='object'||!Array.isArray(S.sales))return [];const C2=S.customers||[];const out=[];S.sales.slice(-80).forEach(s=>{if(s.status==='anulada')return;const P=s.pays&&s.pays.length?s.pays:[{m:s.method,a:s.total}];const cu=s.custName||((C2.find(c=>c.id===s.cust)||{}).name)||'';P.forEach((p,k)=>out.push({id:s.id+':'+k,monto:(p.a||0)/100,medio:p.m||'',de:cu,ref:'Venta '+(s.n||'')}));});return out;}catch(e){return [];}},admin:()=>{try{return !!user&&/^#panel/.test(location.hash);}catch(e){return false;}}}
};
window.VBCOM_CFG.nav={ren:{menuadmin:'Web del gimnasio',gini:'Panel del gimnasio'},home:'inicio',homeFrom:['ginicio']};
