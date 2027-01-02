// réplica local de la nube (sólo pruebas): archivos + ingreso + datos por PostgREST real
import https from 'https';import http from 'http';import fs from 'fs';import path from 'path';import crypto from 'crypto';import {execFileSync} from 'child_process';
const SEC='local-solo-pruebas-0123456789abcdef0123456789',DIR=process.env.DIR,b=o=>Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64url');
const jwt=(sub,email)=>{const h=b({alg:'HS256',typ:'JWT'}),p=b({sub,email,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600});return h+'.'+p+'.'+crypto.createHmac('sha256',SEC).update(h+'.'+p).digest('base64url');};
let conf=false;const U=new Map(),RF=new Map();let caido=false;const errs=[];
const sql=q=>execFileSync('psql',['postgres://postgres:pg@127.0.0.1:5432/vbcli','-Atq','-c',q],{encoding:'utf8'}).trim();
const J=(r,c,o)=>{r.writeHead(c,{'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'});r.end(JSON.stringify(o));};
const ses=u=>{const rt=crypto.randomUUID();RF.set(rt,u);return{access_token:jwt(u.id,u.email),refresh_token:rt,expires_in:3600,token_type:'bearer',user:{id:u.id,email:u.email}};};
https.createServer({key:fs.readFileSync('k.pem'),cert:fs.readFileSync('c.pem')},async(q,r)=>{const u=new URL(q.url,'https://localhost:3443');let bd='';for await(const c of q)bd+=c;
 try{
 if(u.pathname==='/__sql')return r.end(sql(bd));if(u.pathname==='/__caer'){caido=u.search==='?1';return r.end('ok');}if(u.pathname==='/__conf'){conf=u.search==='?1';return r.end('ok');}if(u.pathname==='/__okmail'){const n=U.get(u.search.slice(1));n.ok=1;return r.end('#access_token='+jwt(n.id,n.email)+'&expires_in=3600&refresh_token=x&token_type=bearer&type=signup');}if(u.pathname==='/auth/v1/resend')return J(r,200,{});if(u.pathname==='/__errs')return r.end(JSON.stringify(errs));
 if(/^\/(auth|rest|functions|storage)\//.test(u.pathname)){if(q.method==='OPTIONS')return J(r,200,{});if(caido)return r.destroy();}
 if(u.pathname==='/auth/v1/signup'){const x=JSON.parse(bd);if(U.has(x.email)){const n=U.get(x.email);if(!conf)return J(r,422,{msg:'User already registered'});return J(r,200,{id:crypto.randomUUID(),email:x.email,identities:n.ok?[]:[{}]});}const id=crypto.randomUUID();sql(`insert into auth.users(id,email) values('${id}','${x.email}')`);const n={id,email:x.email,pw:x.password};n.ok=!conf;U.set(x.email,n);return J(r,200,conf?{id,email:x.email,identities:[{}]}:ses(n));}
 if(u.pathname==='/auth/v1/token'){const x=JSON.parse(bd);if(u.searchParams.get('grant_type')==='password'){const n=U.get(x.email);if(n&&n.pw===x.password&&!n.ok)return J(r,400,{code:400,error_code:'email_not_confirmed',msg:'Email not confirmed'});return n&&n.pw===x.password?J(r,200,ses(n)):J(r,400,{error_description:'Invalid login credentials'});}const n=RF.get(x.refresh_token);return n?J(r,200,ses(n)):J(r,400,{error:'x'});}
 if(u.pathname.startsWith('/auth/'))return J(r,200,{external:{}});
 if(u.pathname.startsWith('/rest/v1/')){const h={...q.headers};delete h.host;delete h.apikey;delete h['accept-encoding'];const p=http.request({host:'127.0.0.1',port:3011,path:u.pathname.slice(8)+u.search,method:q.method,headers:h},s=>{let t='';s.on('data',c=>t+=c);s.on('end',()=>{if(s.statusCode>=400)errs.push(s.statusCode+' '+u.pathname+' '+t.slice(0,250));r.writeHead(s.statusCode,{...s.headers,'access-control-allow-origin':'*'});r.end(t);});});p.on('error',e=>J(r,502,{error:e.message}));p.end(bd);return;}
 if(/^\/(functions|storage)\//.test(u.pathname))return J(r,404,{error:'sin función local'});
 const f=path.join(DIR,u.pathname==='/'?'index.html':u.pathname);if(!f.startsWith(DIR)||!fs.existsSync(f)){r.writeHead(404);return r.end();}
 r.writeHead(200,{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png'}[path.extname(f)]||'application/json'});r.end(fs.readFileSync(f));
 }catch(e){J(r,500,{error:String(e.message).slice(0,300)});}
}).listen(3443,()=>console.log('listo'));
