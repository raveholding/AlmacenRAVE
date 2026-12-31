// node --experimental-strip-types mpago_test.mjs · webhook de Mercado Pago Point con firma y la API simulada
import { manejar, firmaOk, buscar } from './handler.ts';
let ok=0,bad=0;const chk=(c,m)=>{console.log((c?'OK   ':'FALLA ')+m);c?ok++:bad++;};
const te=new TextEncoder();const hx=async(k,m)=>{const key=await crypto.subtle.importKey('raw',te.encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,te.encode(m))),x=>x.toString(16).padStart(2,'0')).join('');};
const env={SUPABASE_URL:'https://p.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'srv',MP_ACCESS_TOKEN:'APP_USR-x',MP_WEBHOOK_SECRET:'s3cr3t',MP_COMERCIO:'almacen-rave'};
let guardado=null,leido=0;
const fake=async(url,o={})=>{const R=(b,s=200)=>new Response(JSON.stringify(b),{status:s});
 if(url.includes('/v1/payments/987654')){leido++;return R({id:987654,status:'approved',transaction_amount:1500.5,transaction_details:{net_received_amount:1455.49},payment_type_id:'debit_card',point_of_interaction:{type:'POINT',device:{serial_number:'PAX-123'}},external_reference:'V-0042',date_approved:'2026-11-14T10:00:00Z',payer:{email:'x@y.com'},card:{last_four_digits:'1234'}});}
 if(url.includes('/rest/v1/comercios'))return R([{id:'c1'}]);
 if(url.includes('/rest/v1/mp_pagos')){const b=JSON.parse(o.body);guardado=Array.isArray(b)?(b.length>1?b:b[0]):b;return new Response(null,{status:201});}
 if(url.includes('/v1/payments/search')){buscado=url;return R({results:[{id:111,status:'approved',transaction_amount:25000,payment_type_id:'account_money',date_approved:'2026-11-30T10:00:00Z',payer:{email:'a@b.com',identification:{number:'20123456786'}}},{id:222,status:'pending',transaction_amount:900,payment_type_id:'bank_transfer',date_created:'2026-11-30T10:01:00Z'}]});}
 return R({},404);};
let buscado='';
const ts=String(Math.floor(Date.now()/1000));const rq='req-1';const v1=await hx('s3cr3t',`id:987654;request-id:${rq};ts:${ts};`);
const call=(sig,id='987654',e=env)=>manejar(new Request(`https://f/mpago?c=webhook&data.id=${id}&type=payment`,{method:'POST',headers:{'x-signature':sig,'x-request-id':rq},body:JSON.stringify({type:'payment',data:{id}})}),e,fake);
let r=await call(`ts=${ts},v1=${v1}`);
chk(r.status===200&&guardado&&guardado.monto===150050&&guardado.neto===145549&&guardado.terminal==='PAX-123'&&guardado.referencia==='V-0042'&&guardado.estado==='approved','pago de Point guardado en centavos con terminal y referencia');
chk(!JSON.stringify(guardado).includes('1234')&&!JSON.stringify(guardado).includes('x@y.com'),'no guarda datos de la tarjeta ni del pagador');
guardado=null;r=await call(`ts=${ts},v1=${'0'.repeat(64)}`);chk(r.status===401&&!guardado,'firma falsa: rechazada');
r=await call(`ts=${Math.floor(Date.now()/1000)-3600},v1=${await hx('s3cr3t',`id:987654;request-id:${rq};ts:${Math.floor(Date.now()/1000)-3600};`)}`);chk(r.status===401,'firma vieja (más de 10 min): rechazada');
r=await call(`ts=${ts},v1=${v1}`,'987654',{...env,MP_ACCESS_TOKEN:''});chk(r.status===503,'sin configurar: no hace nada');
r=await manejar(new Request('https://f/mpago',{method:'POST',body:JSON.stringify({accion:'estado'})}),{...env,MP_WEBHOOK_SECRET:''},fake);chk((await r.json()).configurado===false,'estado: apagada');
guardado=null;const bq=await buscar(env,fake);
chk(bq.ok&&bq.n===2&&Array.isArray(guardado)&&guardado[0].monto===2500000&&guardado[0].medio==='account_money'&&guardado[1].estado==='pending','buscar: guarda las transferencias recientes a alias/CVU');
chk(buscado.includes('begin_date=')&&!JSON.stringify(guardado).includes('20123456786')&&!JSON.stringify(guardado).includes('a@b.com'),'buscar: últimos minutos y sin datos del pagador');
r=await manejar(new Request('https://f/mpago',{method:'POST',body:JSON.stringify({accion:'buscar'})}),{...env,MP_ACCESS_TOKEN:''},fake);chk(r.status===503,'buscar sin configurar: no hace nada');
chk(await firmaOk('s3cr3t',`ts=${ts},v1=${v1}`,rq,'987654'),'plantilla oficial de firma «id;request-id;ts»');
/* varias cuentas y avisos del celular */
const {leerAviso}=await import('./handler.ts');
for(const [t,m] of [['Recibiste $ 5.000,50 de Juan Pérez',500050],['Te transfirieron $12.500',1250000],['Transferencia recibida · Ingresó $ 1.234.567,00 a tu cuenta',123456700],['Cobraste $ 900 con QR',90000],['Te enviaron $5,000.50',500050],
 ['Enviaste $ 5.000 a Ana',null],['Pagaste $ 1.200 en el super',null],['Tu código es 123456',null],['Recibiste $ 5.000. Tu saldo es $ 80.000',null],['Podés pedir un préstamo de $ 500.000',null],['Transferencia rechazada: recibiste $0',null],['Recibiste un mensaje',null]])chk(leerAviso(t)===m,'aviso: «'+t+'» → '+m);
const env2={...env,CUENTAS:[{n:2,token:'T2',secreto:'s2'}]};let G=[],toks=[];const f2=async(u,o={})=>{if(u.includes('/payments/search')){toks.push(o.headers.authorization);return o.headers.authorization==='Bearer APP_USR-x'?new Response('{}',{status:500}):new Response(JSON.stringify({results:[{id:777,status:'approved',transaction_amount:10}]}));}
 if(u.includes('/comercios'))return new Response('[{"id":"c1"}]');if(u.includes('/mp_pagos')){G=JSON.parse(o.body);return new Response(null,{status:201});}if(u.includes('/payments/55'))return new Response(JSON.stringify({id:55,status:'approved',transaction_amount:20}));return fake(u,o);};
r=await buscar(env2,f2);chk(toks.length===2&&G[0].cuenta==='mp2'&&r.n===1&&/cuenta 1/.test(r.error),'dos cuentas: si la 1 falla, la 2 igual guarda con su nombre');
const v2=await hx('s2',`id:55;request-id:${rq};ts:${ts};`);r=await manejar(new Request('https://f/mpago?c=webhook&data.id=55&type=payment',{method:'POST',headers:{'x-signature':`ts=${ts},v1=${v2}`,'x-request-id':rq},body:'{}'}),env2,f2);chk(r.status===200&&G[0].cuenta==='mp2','webhook firmado por la cuenta 2');
let body=null;const f3=async(u,o)=>{body=JSON.parse(o.body);return new Response('"ok"');};const av=(k,b)=>manejar(new Request('https://f/mpago?c=aviso&k='+k,{method:'POST',body:JSON.stringify(b)}),env,f3);
r=await av('a'.repeat(48),{titulo:'Ualá',texto:'Recibiste $ 3.000 de Juan Secreto'});chk(r.status===200&&body.p_monto===300000&&!JSON.stringify(body).includes('Secreto')&&/^av[0-9a-f]{30}$/.test(body.p_id),'aviso: guarda el importe y no el nombre');
body=null;r=await av('corta',{texto:'Recibiste $ 1'});chk(r.status===401&&!body,'aviso sin clave válida: rechazado');r=await av('a'.repeat(48),{texto:'Pagaste $ 1'});chk((await r.json()).ignorado&&!body,'un gasto no se guarda');
console.log(ok+' OK / '+bad+' FALLAN de '+(ok+bad));process.exit(bad?1:0);
