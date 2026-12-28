/* V29.10 · módulo de comercio (vb_comercio.js) de Bacano: datos fiscales a completar por el cliente */
window.VBCOM_CFG={key:'bacano',demo:true,
 legal:{"razon": "Bacano Show Room · Barber Shop (razón social a completar)", "cuit": "CUIT a completar", "iva": "Condición frente al IVA a completar", "dom": "Balcarce 480 y Av. Bolivia 3150, Salta Capital (datos de ejemplo)", "wa": "+54 9 387 421-5480", "email": "vincularbusiness@gmail.com"},
 cobros:{billetera:'Mercado Pago',source:()=>{try{if(typeof S!=='object'||!Array.isArray(S.sales))return [];const C2=S.customers||[];const out=[];S.sales.slice(-80).forEach(s=>{if(s.status==='anulada')return;const P=s.pays&&s.pays.length?s.pays:[{m:s.method,a:s.total}];const cu=s.custName||((C2.find(c=>c.id===s.cust)||{}).name)||'';P.forEach((p,k)=>out.push({id:s.id+':'+k,monto:(p.a||0)/100,medio:p.m||'',de:cu,ref:'Venta '+(s.n||'')}));});return out;}catch(e){return [];}},admin:()=>{try{return !!user&&/^#panel/.test(location.hash);}catch(e){return false;}}}
};
window.VBCOM_CFG.nav={ren:{menuadmin:'Turnero online'}};
