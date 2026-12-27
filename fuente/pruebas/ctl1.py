"""V28.3 · Control de caja: tickets sin cobrar, cierre ciego, rebajas, stock por depósito, conteo del día y pérdidas.
Uso: python3 pruebas/ctl1.py [carpeta con index.html]   (demo; datos de ejemplo)"""
import sys,re
from playwright.sync_api import sync_playwright
R=sys.argv[1] if len(sys.argv)>1 else '/tmp/p';SH=len(sys.argv)>2;mal=[]
def chk(c,n,x=''):
    print(('ok    ' if c else 'FALLA ')+n,'' if c else str(x)[:400]);c or mal.append(n)
def nueva(b,w):
    c=b.new_context(viewport={'width':w,'height':850},has_touch=w<900,is_mobile=w<900,service_workers='block');g=c.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:200]));entra(g);return g
def entra(g):
    g.goto(f'file://{R}/index.html#acceso');g.wait_for_timeout(2300)
    if g.locator('button[data-lgu]').count():g.evaluate("document.querySelector('button[data-lgu]').click()")
    else:
        for pin in('1234','1111','0000'):
            if g.evaluate("!!user"):break
            g.fill('#lp',pin);g.click('[data-act=login]');g.wait_for_timeout(600)
    g.wait_for_timeout(2200);g.evaluate("document.querySelectorAll('#vbr-ov,#modal-root .ov,#vbg-ov,.vbg-ov').forEach(x=>x.remove())")
ROL="r=>{const u=S.users.find(x=>x.role===r);user=u;showPanel(curScreen);return u.name}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1366,390):
        print('==',w);g=nueva(b,w);E=g.evaluate;esp=lambda ms:g.wait_for_timeout(ms);cl=lambda:E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())")
        E("(()=>{if(!S.users.some(u=>u.role==='mostrador'))S.users.push({id:'zz',name:'Mostrador',role:'mostrador',pin:'0000'})})()")
        if not E("!!openSess()"):E("go('caja')");esp(300);E("(()=>{const i=document.querySelector('#ap');i.value='10000';A.openCaja()})()");esp(400)
        E("""(()=>{const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!(x.variants||[]).length&&!x.serv);window._a=L[0].id;window._b=L[1].id;L[0].stock=L[1].stock=500;})()""")
        M=E(ROL,'mostrador');E("go('vender')");esp(500);cl()
        N=lambda a:E("a=>S.audit.filter(e=>e.action===a).length",a)
        add=lambda i:(E("i=>A.padd({dataset:{id:window[i]}})",i),esp(250))
        D=lambda:E("CTL.datos(0)")
        add('_a');add('_b');E("A.prm({dataset:{i:0}})");esp(200);chk(N('TICKET_QUITADO')==1,'registra el producto quitado');k=E("pos.ctk")
        chk(not D()['sin'],'el ticket en curso todavía no cuenta')
        E("pos.method='efectivo';window._r=commitSale('efectivo',false,'',pos.lines,{});pos.lines=[];posCart()");esp(200);x=D();u=[z for z in x['U'] if z['n']==M][0]
        chk(not E("_r.err") and u['q']==1 and not x['sin'],'si después se cobra, queda como corrección',[E("_r.err"),u,x['sin']])
        add('_a');E("lineEdit(0,'qty','5')");E("lineEdit(0,'qty','2')");esp(4300);chk(N('TICKET_MENOS')==1,'registra la cantidad bajada (de 5 a 2)');E("lineEdit(0,'qty','3')");E("lineEdit(0,'qty','2')");E("lineEdit(0,'qty','4')");esp(4300);chk(N('TICKET_MENOS')==1,'corregir enseguida no ensucia el registro',N('TICKET_MENOS'))
        E("A.pclear()");esp(150)
        for _ in range(2):g.locator('#modal-root [data-m=ok]').last.click();esp(200)
        x=D();chk(len(x['sin'])==1 and x['sin'][0]['fin']=='BORRAR_OPERACION' and x['sin'][0]['u']==M,'borrar el ticket queda como sin cobrar, con los productos',x['sin']);chk(len(x['sin'][0]['q'])==1,'no cuenta dos veces el mismo producto',x['sin'][0]['q'])
        add('_b')
        if E("typeof giHoldPut==='function'&&giOn('pos_hold')"):
            E("A.giHold()");esp(200);chk(len(D()['sin'])==1,'en pausa no cuenta');E("A.giHoldDrop({dataset:{id:S.holds[S.holds.length-1].id}})");esp(200);g.locator('#modal-root [data-m=ok]').last.click();esp(250);chk(len(D()['sin'])==2,'descartar un ticket en pausa queda registrado',D()['sin'])
            add('_b')
        n=len(D()['sin']);E("save()");esp(900);g.goto('about:blank');entra(g);x=D();chk(N('TICKET_PERDIDO')==1 and any(z['u']==M for z in x['sin'] if z['fin']=='TICKET_PERDIDO'),'cerrar el sistema con artículos cargados queda a nombre de quien atendía',[N('TICKET_PERDIDO'),x['sin'][:1],E("pos.lines.length")])
        E("""(()=>{const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!(x.variants||[]).length&&!x.serv);window._a=L[0].id;window._b=L[1].id;})()""")
        # rebaja
        E(ROL,'mostrador');E("go('vender')");esp(500);cl();add('_a');p0=E("pos.lines[0].price");E("lineEdit(0,'price',String(Math.round(pos.lines[0].price/200)))");esp(400);chk(g.locator('#ct-p').count()==1,'rebaja del 50 % pide permiso')
        g.locator('#modal-root [data-m=x]').last.click();esp(200);chk(E("pos.lines[0].price")==p0,'sin permiso vuelve el precio anterior')
        E("lineEdit(0,'price',String(Math.round(pos.lines[0].price/200)))");esp(400);pin=E("S.users.find(u=>u.role==='admin').pin");g.fill('#ct-p','9');g.locator('#modal-root [data-m=ok]').last.click();esp(200);chk(g.locator('#ct-p').count()==1,'PIN incorrecto no autoriza')
        E("document.querySelector('#ct-a').value=S.users.find(u=>u.role==='admin').id");g.fill('#ct-p',pin);g.locator('#modal-root [data-m=ok]').last.click();esp(300);chk(E("pos.lines[0].price")<p0 and N('REBAJA_AUTORIZADA')==1,'con el PIN del encargado queda autorizada')
        E("lineEdit(0,'price','"+str(p0/100).replace('.',',')+"')");E("lineEdit(0,'price',String(pos.lines[0].price/100*0.95).replace('.',','))");esp(200);chk(g.locator('#ct-p').count()==0,'una rebaja chica no molesta')
        E("commitSale('efectivo',false,'',pos.lines,{});pos.lines=[];posCart()")
        # cierre ciego
        esperado=E("arqueoCalc(openSess(),arqInputs(openSess())).expectedCash");tot=E("arqueoCalc(openSess(),arqInputs(openSess())).total");E("go('caja')");esp(700);t=g.inner_text('#view');chk(E("c=>money(c)",esperado) not in t and E("c=>money(c)",tot) not in t and 'sperado' not in t,'el empleado no ve lo esperado ni el total en Caja',t[:300])
        if SH:g.screenshot(path=f'/tmp/ctl-caja-{w}.png')
        chk(not E("scrOk('arqueo')||scrOk('control')"),'no entra al arqueo ni al control');E("go('contar')");esp(500);chk(g.locator('#ct-b1000').count()==1,'abre el conteo')
        g.fill('#ct-b1000','3');g.fill('#ct-mo','150');esp(100);chk('3.150' in g.inner_text('#ct-tot'),'suma los billetes',g.inner_text('#ct-tot'))
        if SH:g.screenshot(path=f'/tmp/ctl-contar-{w}.png')
        g.click('[data-act=ctlEntregar]');esp(200);g.locator('#modal-root [data-m=ok]').last.click();esp(400);t=g.inner_text('#view');chk('Segundo conteo' in t and E("c=>money(c)",esperado) not in t,'no coincide: pide un solo recuento y no dice cuánto');chk(E("!!openSess()"),'la caja sigue abierta')
        g.fill('#ct-mo',str(esperado/100-500).replace('.',','));g.click('[data-act=ctlEntregar]');esp(200);g.locator('#modal-root [data-m=ok]').last.click();esp(600);sid=E("(CTL.porRevisar()[0]||{}).id");chk(sid and E("i=>S.sessions.find(s=>s.id===i).rend.ef",sid)==esperado-50000,'el segundo conteo queda y la caja se entrega')
        ts=E("i=>S.sessions.find(s=>s.id===i).closedAt",sid);chk(not E("S.closures.some(c=>c.sessId==='"+sid+"')"),'el empleado no sella el cierre')
        # dueño
        E(ROL,'admin');E("go('caja')");esp(700);chk(g.locator('.ct-rev').count()>=1 and 'faltan $ 500' in g.inner_text('.ct-rev').replace('\xa0',' '),'el dueño ve quién contó y cuánto falta',g.inner_text('.ct-rev') if g.locator('.ct-rev').count() else '');chk(E("!!uxBadges().control"),'aviso en la campana')
        E("go('control')");esp(500);v=g.inner_text('#view');chk('Tickets sin cobrar' in v and M in v,'pantalla de control por empleado')
        if SH:g.screenshot(path=f'/tmp/ctl-res-{w}.png',full_page=False)
        # V29.7 · editar, borrar, deshacer y empezar de cero
        n0=E("CTL.datos(0).sin.length");chk(n0>0 and g.locator('[data-act=ctlBorra]').count()>0,'el dueño tiene los botones',n0);nv=E("S.sales.length")
        g.locator('[data-act=ctlNota]').first.click();esp(200);g.fill('#ct-nt','Volvió y pagó');g.locator('#modal-root [data-m=ok]').last.click();esp(400);chk('Volvió y pagó' in g.inner_text('#view'),'nota en el ticket')
        if SH:g.screenshot(path=f'/tmp/ctl-bot-{w}.png',full_page=True)
        g.locator('[data-act=ctlBorra]').first.click();esp(200);g.locator('#modal-root [data-m=ok]').last.click();esp(400);chk(E("CTL.datos(0).sin.length")==n0-1 and E("CTL.datos(0).fuera.length")==1,'borrar lo saca de la cuenta')
        E("document.querySelector('#view details').open=true");g.locator('[data-act=ctlVuelve]').first.click();esp(400);chk(E("CTL.datos(0).sin.length")==n0 and E("CTL.datos(0).fuera.length")==0,'deshacer lo devuelve')
        E("A.ctlCero()");esp(200);g.locator('#modal-root [data-m=ok]').last.click();esp(400);chk(E("CTL.datos(0).sin.length")==0 and E("S.sales.length")==nv and N('TICKET_QUITADO')>0,'empezar de cero no borra ventas ni auditoría')
        E("A.ctlT({dataset:{t:'aju'}})");esp(200);E("A.ctlGuardar()");esp(200);E("A.ctlT({dataset:{t:'res'}})");esp(200);chk(E("CTL.datos(0).sin.length")==0,'guardar ajustes no pierde el reinicio');g.click('[data-act=ctlCeroNo]');esp(400);chk(E("CTL.datos(0).sin.length")==n0,'se deshace el reinicio')
        E(ROL,'supervisor') if E("S.users.some(u=>u.role==='supervisor')") else None;E("go('control')");esp(300);chk(E("user.role")=='admin' or g.locator('[data-act=ctlBorra],[data-act=ctlCero]').count()==0,'el encargado no puede borrar');E(ROL,'admin');E("go('control')");esp(300)
        E("A.ctlT({dataset:{t:'cie'}})");esp(300)
        if SH:g.screenshot(path=f'/tmp/ctl-cie-{w}.png')
        g.locator('[data-act=ctlRevisar]').first.click();esp(900);chk(E("curScreen")=='arqueo' and E("arqSess().id")==sid,'abre el arqueo de esa caja')
        if SH:g.screenshot(path=f'/tmp/ctl-arq-{w}.png')
        E("A.arqClose()");esp(300);g.locator('#modal-root [data-m=ok]').last.click();esp(900);chk(E("i=>(S.closures.find(c=>c.sessId===i)||{data:{}}).data.diff",sid)==-50000,'se sella con la diferencia correcta',E("i=>JSON.stringify(S.closures.slice(-1)[0]).slice(0,200)",sid));chk(E("i=>S.sessions.find(s=>s.id===i).closedAt",sid)==ts,'conserva la hora en que se entregó');chk(not E("CTL.porRevisar().length"),'ya no queda para revisar');chk(E("verifyClosure(S.closures[S.closures.length-1])"),'el sello es válido');chk(E("verifyAudit()")==0,'la auditoría sigue íntegra')
        E("A.ctlT({dataset:{t:'per'}});go('control')");esp(500);v=g.inner_text('#view').replace('\xa0',' ');chk('Faltantes de caja' in v and re.search(r'Faltantes de caja\s+\d+\s+\$ [1-9]',v),'las pérdidas incluyen el faltante',v[:300])
        if SH:g.screenshot(path=f'/tmp/ctl-per-{w}.png')
        E("A.ctlT({dataset:{t:'aju'}})");esp(300)
        if SH:g.screenshot(path=f'/tmp/ctl-aju-{w}.png')
        g.fill('#ca-l','0');E("document.querySelector('#ca-c').click()");E("A.ctlGuardar()");E(ROL,'mostrador');chk(not E("CTL.ciego()"),'se puede apagar el cierre ciego');E("S.cfg.ctl=undefined");E(ROL,'admin')
        # depósitos y conteo
        if E("typeof dpList==='function'&&!!giMod('depots')"):
            E("(()=>{S.cfg.plan='total';giCfg().depots=1;giCfg().count=1;if(dpList().length<2)dpAdd('Depósito Norte','Norte');dpSync();const r=dpRec(_a);r.q[dpList()[1].id]=7;dpSync();go('inventario')})()");esp(800);chk(g.locator('.ct-d').count()>0 and 'Norte' in g.locator('.ct-d').first.inner_text(),'Inventario muestra el stock por depósito')
            if SH:g.screenshot(path=f'/tmp/ctl-inv-{w}.png')
            E("A.ctlDep({dataset:{id:_a}})");esp(200);chk('Norte' in g.inner_text('#modal-root'),'detalle por depósito');cl();E("go('vender')");esp(500);E("pos.q=prod(_a).name;posGrid()");esp(200);chk(g.locator('.ct-dp').count()>0,'Vender muestra el stock por depósito')
            E("pos.q='';go('inventariof')");esp(400);g.click('[data-act=ctlConteo]');esp(400);chk(0<g.locator('.ct-l li').count()<=10,'conteo del día con hasta 10 productos',g.locator('.ct-l li').count());g.locator('.ct-l button').first.click();esp(200);g.fill('#ct-q','3');g.locator('#modal-root [data-m=ok]').last.click();esp(300);chk(g.locator('.ct-l li.ok').count()==1,'guarda lo contado')
            if SH:g.screenshot(path=f'/tmp/ctl-conteo-{w}.png')
            E("A.ivBack()");esp(200);chk(not E("ivCreate('').err"),'una toma completa sigue pudiéndose abrir')
        n=E("async()=>{const o=[];for(const s of Object.keys(SCREENS)){try{go(s);await new Promise(r=>setTimeout(r,25));if(document.documentElement.scrollWidth>innerWidth+2)o.push(s)}catch(e){o.push(s+String(e).slice(0,50))}}return o}");chk(not n,'todas las pantallas sin desborde',n);chk(not g.er,'sin errores',g.er);g.context.close()
print('FALLAS:',mal or 'ninguna')
