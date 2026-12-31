# Almacén RAVE con la nube SIN 56-varias-billeteras.sql: todo anda con la cuenta de siempre. Uso: mov0.py (réplica local armada sin el 56)
import sys,subprocess,re
from playwright.sync_api import sync_playwright
sys.path.insert(0,'/tmp/rig');from ravemenu import entra
src=open('pruebas/mov1.py',encoding='utf8').read();VEN=re.search(r'VEN="""(.*?)"""',src,re.S).group(1)
res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
sql=lambda q:subprocess.run(['curl','-sk','--noproxy','localhost','https://localhost:3443/__sql','--data-binary',q],capture_output=True,text=True).stdout.strip()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);g=entra(b);g.on('pageerror',lambda e:errs.append(str(e)[:200]));e=g.evaluate;cid=e("cl.comercio.id")
    chk(sql("select count(*) from pg_proc where proname like 'cobro_%'")=='0','la nube está sin la parte nueva')
    e("()=>{const r=S.rubros.find(r=>r.kind==='rubro').id;S.products.push({id:'z1',name:'Yerba',sub:'',grupo:'',rubro:r,price:500000,cost:300000,stock:100,unit:'u',barcode:'7790001',plu:'',menu:true,active:true,desc:'',featured:false,pres:[]});S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now()-1000,opening:0,closedAt:0});save()}")
    s=e(VEN,['z1',1,'transferencia','']);chk('id' in s,f'venta por transferencia sin elegir cuenta {s}')
    print('    ',sql(f"insert into public.mp_pagos(id,comercio_id,monto,estado,medio,fecha) values('111','{cid}',{s['t']},'approved','account_money',now()-interval '30 seconds')"))
    e("go('movpagos')");g.wait_for_timeout(1200);e("async()=>PG.cargar(Date.now()-864e5,true)");z=e("()=>PG.cruce(Date.now()-3e6,Date.now()+6e4).P.map(p=>p.accN+'>'+(p.uni?p.uni.n:'-'))");chk(len(z)==1 and z[0].endswith('>'+s['n']),f'el cobro de Mercado Pago llega y encuentra su ticket {z}')
    e("()=>rerender()");g.wait_for_timeout(300);t=g.inner_text('#view');chk(s['n'] in t and 'no se pudo' not in t.lower(),'la pantalla lo muestra sin avisos de error')
    e("()=>{trShow(true)}");g.wait_for_timeout(700);t=g.inner_text('#tr-pan');chk('5.000' in t and 'Ver con sus tickets' in t,'Transferencias y avisos sigue andando '+t[:300].replace(chr(10),' / '));e("trShow(false)")
    e("()=>{window.__c=[];const o=avCartel;avCartel=(a,b,c)=>{__c.push(a+'|'+c)};mpaNotify({id:'9',monto:100000,medio:'bank_transfer',fecha:new Date().toISOString()});avCartel=o}");chk(e("__c.length")==1,'el aviso de cobro nuevo aparece')
    e("async()=>{CP.registrar([{pid:'z1',qty:2}],'Juan','negocio','');for(let i=0;i<60&&cl.busy;i++)await new Promise(r=>setTimeout(r,100));await cloudSync(true)}");g.wait_for_timeout(1000);z=sql("select coleccion||':'||count(*) from public.registros where coleccion='merma' group by coleccion");chk('merma:1' in z and e("prod('z1').stock")==97,f'consumo propio descuenta y se guarda en la nube {z}')
    e("()=>{S.cfg.payAcc=(S.cfg.payAcc||[]).concat({id:'q1',tipo:'Ualá',name:'Ualá',av:'cel',meds:['transferencia'],active:true});window.__t=[];const o=toast;toast=(m,x)=>{__t.push(m);o(m,x)};A.blCel({dataset:{id:'q1'}})}");g.wait_for_timeout(300);g.locator('#modal-root [data-m=ok]').last.click();g.wait_for_timeout(700);z=e("__t");chk(any('Falta actualizar el servidor' in x for x in z),f'conectar celular avisa que falta el servidor {z}')
    b.close()
chk(not errs,f'sin errores {errs[:3]}');print(f'{sum(res)}/{len(res)}');sys.exit(0 if all(res) else 1)
