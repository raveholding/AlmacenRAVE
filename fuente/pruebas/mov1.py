# Billeteras, movimientos y pagos con su ticket, y consumo propio. Uso: mov1.py <carpeta de demos> [nube]  (nube: réplica local con Almacén RAVE)
import sys,subprocess,json,time
from playwright.sync_api import sync_playwright
res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
VEN="""([id,q,m,acc])=>{const p=prod(id);pos.lines=[{pid:p.id,name:pfull(p),rubro:p.rubro,qty:q,price:p.price,cost:p.cost,list:p.price,disc:0,unit:'u'}];const r=commitSale(m,false,'local',pos.lines,{recv:0,acc:acc?{[m]:acc}:null,pdSkip:1});pos.lines=[];document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());return r.err?{err:r.err}:{id:r.sale.id,n:r.sale.n,t:r.sale.total}}"""
X="()=>document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
def cuenta(g,t,n,av,meds):
    g.evaluate("A.accEdit()");g.wait_for_timeout(150);g.select_option('#ac-t',t);g.fill('#ac-n',n);g.select_option('#ac-av',av)
    for m in ('transferencia','qr','modo','debito','credito'):g.set_checked(f'[data-acm={m}]',m in meds)
    if g.evaluate("!ownerMode()"):g.select_option('#ac-r','')
    g.click('#modal-root [data-m=ok]');g.wait_for_timeout(200);return g.evaluate("n=>(S.cfg.payAcc.find(a=>a.name===n)||{}).id",n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for d in ('distribuidora','mostrador'):
        g=b.new_context(viewport={'width':1366,'height':900}).new_page();g.on('pageerror',lambda e:errs.append(d+str(e)[:200]));g.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');g.wait_for_timeout(2200);g.evaluate("document.querySelector('.lg-qs button').click()");g.wait_for_timeout(1500);g.add_style_tag(content='#vbr-ov,#vbg-ov{display:none!important}');e=g.evaluate
        e("go('movpagos')");g.wait_for_timeout(700);t=g.inner_text('#view');chk(e("curScreen")=='movpagos' and 'pagos con su ticket' in t and g.locator('.mp-t tbody tr').count()>(3 if time.localtime(time.time()-10800+time.timezone).tm_hour>=9 else 0),f'{d}: la pantalla trae el día');g.screenshot(path=f'/tmp/mov_{d}.png')
        chk(g.locator('.ux-tabs a',has_text='Movimientos y pagos').count()==1,f'{d}: es una pestaña de Gestión de caja')
        n0=e("PG.todas().length");u=cuenta(g,'Ualá','Ualá prueba','',['transferencia','qr']);m=cuenta(g,'Mercado Pago','MP Juan','mp1',['transferencia','qr']);bk=cuenta(g,'Banco','Banco Macro','cel',['transferencia','debito']);chk(u and m and bk and e("PG.todas().length")==n0+3,f'{d}: se cargan varias billeteras y bancos')
        e("A.accEdit()");g.wait_for_timeout(100);g.fill('#ac-n','Otra MP');g.select_option('#ac-av','mp1');g.click('#modal-root [data-m=ok]');g.wait_for_timeout(100);chk('ya es la' in g.locator('#modal-root .merr').last.inner_text(timeout=2000) and e("PG.todas().length")==n0+3,f'{d}: dos cuentas no pueden ser la misma conexión');e(X)
        P=e("S.products.filter(p=>p.active&&!isKit(p)&&p.stock>40&&p.cost>0&&p.id!=='p_envio'&&!(typeof ltOn==='function'&&ltOn(p)))[0].id")
        # pago a mano que coincide solo con su ticket
        s=e(VEN,[P,1,'transferencia',u]);chk('id' in s,f'{d}: venta por transferencia a Ualá {s}')
        a=e("([u,t])=>{const r=PG.manual({acc:u,amt:t,ts:Date.now()-60000,med:'transferencia',op:'UA-1001'});save();return r.r?r.r.id:r}",[u,s['t']]);z=e("([a,id])=>{const X=PG.cruce(Date.now()-3e6,Date.now()+1e4),p=X.P.find(p=>p.id===a);return[p.uni&&p.uni.id===id,p.C.length]}",[a,s['id']]);chk(z==[True,1],f'{d}: el pago coincide con su ticket {z}')
        chk(e("([u,t])=>PG.manual({acc:u,amt:t,ts:Date.now(),op:'UA-1001'})",[u,s['t']])=='Esa operación ya está cargada.',f'{d}: la misma operación no entra dos veces')
        # dos ventas iguales: no adivina
        s2=e(VEN,[P,1,'transferencia',u]);z=e("a=>{const p=PG.cruce(Date.now()-3e6,Date.now()+1e4).P.find(p=>p.id===a);return[!!p.uni,p.C.length]}",a);chk(z==[False,2],f'{d}: con dos tickets iguales no elige solo {z}')
        # se elige a mano en la pantalla
        e("go('movpagos')");g.wait_for_timeout(400);g.select_option('#mp-v','sin');g.wait_for_timeout(150);g.locator(f'[data-act=mpBus][data-id="{a}"]').click();g.wait_for_timeout(200);g.locator(f'#modal-root input[value="{s["id"]}#0"]').check();g.click('#modal-root [data-m=ok]');g.wait_for_timeout(300)
        chk(e("a=>PG.links(a).map(r=>r.reft).join()",a)=='Venta '+s['n'],f'{d}: queda unido al ticket {s["n"]}');e("id=>saleDetailOpen(id)",s['id']);g.wait_for_timeout(200);t=g.inner_text('#modal-root');chk('Pagos recibidos de este ticket' in t and 'UA-1001' in t and 'identificado por' in t,f'{d}: el detalle del ticket muestra su pago');e(X)
        chk('ya tiene su pago' in e("([a,id])=>{const X=PG.cruce(Date.now()-3e6,Date.now()+1e4);const r=PG.manual({acc:S.cfg.payAcc.slice(-1)[0].id,amt:12345,ts:Date.now()});const q=PG.cruce(Date.now()-3e6,Date.now()+1e4);const e=PG.vincular(q.P.find(p=>p.id===r.r.id),q.C.find(c=>c.id===id));PG.borrar(r.r.id);return e}",[a,s['id']]),f'{d}: un ticket no recibe dos pagos')
        # cuenta distinta: no lo ofrece como coincidencia
        z=e("([bk,t])=>{const r=PG.manual({acc:bk,amt:t,ts:Date.now()});const p=PG.cruce(Date.now()-3e6,Date.now()+1e4).P.find(p=>p.id===r.r.id);const n=p.C.length;PG.borrar(r.r.id);return n}",[bk,s['t']]);chk(z==0,f'{d}: si entró a otra cuenta no coincide')
        e("([a])=>{PG.soltar(a);save()}",[a]);chk(e("a=>PG.links(a).length",a)==0 and e("S.audit.some(x=>x.action==='PAGO_DESVINCULADO')"),f'{d}: se puede deshacer y queda en Auditoría')
        x=e("()=>{const n=S.finRec.length;if(typeof finMatch==='function')finMatch();return[n===S.finRec.length,S.finRec.filter(r=>r.man&&r.ref).length]}");chk(x==[True,0],f'{d}: no se mezcla con el extracto del banco')
        g.fill('#mp-q',s['n']);g.wait_for_timeout(350);
        if e("curScreen")!='movpagos':e("go('movpagos')")
        g.select_option('#mp-v','');g.wait_for_timeout(150);t=g.inner_text('.mp-t');chk('Ticket '+s['n'] in t and g.locator('.mp-t tbody tr').count()<=3,f'{d}: buscador por ticket');g.fill('#mp-q','');g.wait_for_timeout(300)
        with g.expect_download() as dl:g.click('[data-act=mpCsv]')
        c=open(dl.value.path(),encoding='utf8').read();chk('Hora del pago' in c and s['n'] in c,f'{d}: descarga para Excel')
        # permisos
        chk(e("()=>{const u=user;user=Object.assign({},u,{role:'mostrador'});const r=[uxVis('movpagos'),CP.ve(),PG.edita()];user=u;return r.join()}")=='false,false,false',f'{d}: quien atiende no ve los pagos ni registra consumo')
        # consumo propio
        k=e("i=>{const p=prod(i);return[p.stock,p.cost,S.sales.length,arqueoCalc(openSess(),arqInputs(openSess())).total]}",P);e("go('vender')");g.wait_for_timeout(400);e("i=>{A.padd({dataset:{id:i}});A.padd({dataset:{id:i}})}",P);g.wait_for_timeout(200)
        g.click('[data-act=cpAbrir]');g.wait_for_timeout(200);g.screenshot(path=f'/tmp/cp_{d}.png');g.click('#modal-root [data-m=ok]');g.wait_for_timeout(200);chk('quién' in g.locator('#modal-root .merr').last.inner_text(timeout=2000),f'{d}: pide quién lo consume');g.fill('#cp-q','Nico');g.click('#modal-root [data-m=ok]');g.wait_for_timeout(300)
        z=e("i=>{const p=prod(i),G=CP.grupos(0,Infinity)[0];return[p.stock,G.v,G.quien,S.sales.length,arqueoCalc(openSess(),arqInputs(openSess())).total,pos.lines.length]}",P);chk(z==[k[0]-2,k[1]*2,'Nico',k[2],k[3],0],f'{d}: baja el stock, queda al costo y no es venta ni caja {z}')
        e("go('mermas')");g.wait_for_timeout(400);chk(e("curScreen")!='mermas' or 'Nico' in g.inner_text('#cp-card'),f'{d}: se ve por persona en Mermas');g.screenshot(path=f'/tmp/cpm_{d}.png')
        gid=e("CP.grupos(0,Infinity)[0].g");chk(e("g=>CP.anular(g,'')",gid)!='' and e("g=>CP.anular(g,'Era una prueba')",gid)=='' and e("i=>prod(i).stock",P)==k[0] and e("CP.grupos(0,Infinity).slice(0,2).reduce((a,g)=>a+g.v,0)")==0 and e("g=>CP.anular(g,'otra vez')",gid)=='Ya está anulado.',f'{d}: anular devuelve el stock una sola vez')
        # pagarlo al costo
        e("go('vender')");g.wait_for_timeout(300);e("i=>A.padd({dataset:{id:i}})",P);g.click('[data-act=cpAbrir]');g.fill('#cp-q','Juan');g.select_option('#cp-m','paga');g.click('#modal-root [data-m=ok]');g.wait_for_timeout(200);chk(e("pos.lines[0].price")==k[1] and g.locator('#cp-av').count()==1,f'{d}: pasa a precio de costo');e("A.cpNo()");chk(e("i=>pos.lines[0].price===prod(i).price&&!pos.cpq",P),f'{d}: vuelve al precio normal')
        e("()=>{pos.cpq='Juan';cpCosto();window.__r=commitSale('efectivo',false,'local',pos.lines,{recv:0,noAdj:1});pos.lines=[];posCart()}");chk(e("__r.sale&&__r.sale.cp==='Juan'&&__r.sale.total")==k[1] and e("pos.cpq")=='',f'{d}: el ticket queda a costo y con quién')
        chk(e("()=>{const r=['movpagos','consumo'].map(k=>{const a=giSetMod(k,false);const v=k==='movpagos'?uxVis('movpagos'):CP.ve();giSetMod(k,true);return a+v});return r.join()}")=='false,false',f'{d}: los dos se apagan en Módulos')
        g.set_viewport_size({'width':390,'height':844});e("go('movpagos')");g.wait_for_timeout(500);chk(e("document.documentElement.scrollWidth")<=392,f'{d}: entra en el celular');g.screenshot(path=f'/tmp/movc_{d}.png');g.context.close()
    if 'nube' in sys.argv:
        B='https://localhost:3443';H=lambda pa,q:subprocess.run(['curl','-sk','--noproxy','localhost',B+pa,'--data-binary',q],capture_output=True,text=True).stdout.strip();sql=lambda q:H('/__sql',q)
        sys.path.insert(0,'/tmp/rig');from ravemenu import entra
        g=entra(b);g.on('pageerror',lambda e:errs.append('rave '+str(e)[:200]));e=g.evaluate;cid=e("cl.comercio.id")
        e("()=>{const r=S.rubros.find(r=>r.kind==='rubro').id;S.products.push({id:'z1',name:'Yerba',sub:'',grupo:'',rubro:r,price:500000,cost:300000,stock:100,unit:'u',barcode:'7790001',plu:'',menu:true,active:true,desc:'',featured:false,pres:[]});S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now()-1000,opening:0,closedAt:0});save()}")
        m=cuenta(g,'Mercado Pago','MP Juan','mp1',['transferencia','qr']);m2=cuenta(g,'Mercado Pago','MP Nico','mp2',['transferencia','qr']);u=cuenta(g,'Ualá','Ualá local','cel',['transferencia'])
        s1=e(VEN,['z1',1,'transferencia',m]);s2=e(VEN,['z1',2,'transferencia',m2]);s3=e(VEN,['z1',3,'transferencia',u])
        k=e("async([c,u])=>rpc('cobro_aviso_crear',{p_comercio:c,p_cuenta:u})",[cid,u]);chk(isinstance(k,str) and len(k)==48,'RAVE: clave para el celular')
        import hashlib;hk=hashlib.sha256(k.encode()).hexdigest()
        sql(f"insert into public.mp_pagos(id,comercio_id,monto,estado,medio,fecha) values('111','{cid}',{s1['t']},'approved','account_money',now()-interval '30 seconds')");sql(f"insert into public.mp_pagos(id,comercio_id,monto,estado,medio,fecha,cuenta) values('222','{cid}',{s2['t']},'approved','bank_transfer',now()-interval '20 seconds','mp2')")
        r=[sql(f"select public.cobro_aviso_entrar('{hk}','av{'a'*30}',{s3['t']},'bank_transfer',now())") for _ in range(2)]+[sql("select public.cobro_aviso_entrar('nada','avx',1,'x',now())")];chk('ok' in r[0] and 'repetido' in r[1] and 'clave' in r[2],f'RAVE: el aviso entra una vez y sin clave no entra {r}')
        e("go('movpagos')");g.wait_for_timeout(1200);e("async()=>PG.cargar(Date.now()-864e5,true)");z=e("()=>PG.cruce(Date.now()-3e6,Date.now()+6e4).P.map(p=>p.accN+'>'+(p.uni?p.uni.n:'-')).sort()");chk(z==sorted([f"MP Juan>{s1['n']}",f"MP Nico>{s2['n']}",f"Ualá local>{s3['n']}"]),f'RAVE: tres cuentas, cada pago con su ticket {z}')
        e("()=>rerender()");g.wait_for_timeout(300);g.screenshot(path='/tmp/mov_rave.png');g.click('[data-act=mpTodos]');g.click('#modal-root [data-m=ok]');g.wait_for_timeout(400);chk(e("S.finRec.filter(r=>r.mv).length")==3,'RAVE: se confirman las tres juntas')
        e("async()=>{CP.registrar([{pid:'z1',qty:2}],'Juan','negocio','');for(let i=0;i<60&&cl.busy;i++)await new Promise(r=>setTimeout(r,100));await cloudSync(true)}");g.wait_for_timeout(800);z=sql("select coleccion||':'||count(*) from public.registros where coleccion in ('finrec','merma') group by coleccion order by 1");chk('finrec:3' in z and 'merma:1' in z,f'RAVE: se guarda en la nube {z}');chk(e("prod('z1').stock")==92,'RAVE: stock al día')
        e("()=>{trShow(true)}");g.wait_for_timeout(900);t=g.inner_text('#tr-pan');chk('MP Juan' in t and 'MP Nico' in t and 'Ualá local' in t and 'Venta '+s1['n'] in t,'RAVE: Transferencias y avisos con todas las cuentas');g.select_option('#tr-pan select','Ualá local');g.wait_for_timeout(200);chk(g.locator('#tr-pan .it').count()==1,'RAVE: se filtra por billetera')
        e("()=>{trShow(false);window.__c=[];const o=avCartel;avCartel=(a,b,c)=>{__c.push(a+'|'+c)};mpaNotify({id:'9',monto:100000,medio:'bank_transfer',cuenta:'mp2',fecha:new Date().toISOString()});accById(S.cfg.payAcc[0].id).avisa=false;mpaNotify({id:'8',monto:1,medio:'bank_transfer',cuenta:'mp1',fecha:new Date().toISOString()});avCartel=o}");z=e("__c");chk(len(z)==1 and 'MP Nico' in z[0],f'RAVE: el aviso dice en qué cuenta entró y respeta las que no avisan {z}')
        chk(sql("select has_function_privilege('authenticated','public.cobro_aviso_entrar(text,text,bigint,text,timestamptz)','execute')") in('f','false') or 'f' in sql("select has_function_privilege('authenticated','public.cobro_aviso_entrar(text,text,bigint,text,timestamptz)','execute')")[:40],'RAVE: nadie con sesión puede inventar un aviso')
    b.close()
chk(not errs,f'sin errores {errs[:3]}');print(f'{sum(res)}/{len(res)}');sys.exit(0 if all(res) else 1)
