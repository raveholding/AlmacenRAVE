/* V27.84 · configuración del módulo de comercio (vb_comercio.js) de Membranas Salta: datos fiscales de EJEMPLO hasta que el cliente pase los reales */
window.VBCOM_CFG={key:'membranassalta',demo:true,
 legal:{"razon": "Membranas Salta (razón social de ejemplo)", "cuit": "CUIT a completar", "iva": "Condición frente al IVA a completar", "dom": "Domicilio fiscal de ejemplo, Salta Capital, Salta", "wa": "+54 9 387 448-4132", "email": "vincularbusiness@gmail.com"},
 cobros:{billetera:'Mercado Pago',source:()=>{try{if(typeof S!=='object'||!Array.isArray(S.sales))return [];const C2=S.customers||[];const out=[];S.sales.slice(-80).forEach(s=>{if(s.status==='anulada')return;const P=s.pays&&s.pays.length?s.pays:[{m:s.method,a:s.total}];const cu=s.custName||((C2.find(c=>c.id===s.cust)||{}).name)||'';P.forEach((p,k)=>out.push({id:s.id+':'+k,monto:(p.a||0)/100,medio:p.m||'',de:cu,ref:'Venta '+(s.n||'')}));});return out;}catch(e){return [];}},admin:()=>{try{return !!user&&/^#panel/.test(location.hash);}catch(e){return false;}}}
};
window.VBCOM_CFG.nav={ren:{menuadmin:'Tienda online'}};
