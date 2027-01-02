# Capa CONTABLE de punta a punta. Armar antes: sh tools/demos/build-demos.sh /tmp/fin/b contable · Uso: python3 pruebas/ctb1.py [index.html] [carpeta de capturas]
import sys
from playwright.sync_api import sync_playwright
U='file://'+(sys.argv[1] if len(sys.argv)>1 else '/tmp/fin/b/contable/index.html');O=sys.argv[2] if len(sys.argv)>2 else '/tmp';R=[];E=[]
def ok(c,m):R.append(bool(c));print(('OK   ' if c else 'FALLA ')+str(m))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def ab(w=1366,h=900,hash='#acceso',**k):
        g=b.new_context(viewport={'width':w,'height':h},accept_downloads=True,**k).new_page();g.on('pageerror',lambda x:E.append(str(x)[:300]));g.on('console',lambda m:E.append(m.text[:250]) if m.type=='error' and 'Failed to load' not in m.text else None);g.goto(U+hash);g.wait_for_timeout(3200);return g
    def entra(g,i):g.locator('.lg-qs button').nth(i).click();g.wait_for_timeout(1700)
    # web
    g=ab(hash='');ev=g.evaluate
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):g.locator('#vbg-ov [data-v=ok]').click()
    f=g.frame_locator('#pubframe');t=f.locator('body').inner_text();ok('Abonos mensuales' in t and 'Pack Pyme' in t and 'Inversor' not in t,'web: abonos y servicios, sin lo que está apagado')
    f.locator('#cq-n').fill('Cliente Web Prueba');f.locator('#cq-t').fill('3875551234');f.locator('#cq-b').click();g.wait_for_timeout(300);ok('Recibimos tu consulta' in f.locator('#cq-r').inner_text(),'web: la consulta entra')
    f.locator('header img').first.dblclick();g.wait_for_timeout(1500);ok(g.locator('#login').is_visible() and 'Tu estudio' in g.inner_text('#login') and 'stock' not in g.inner_text('#login').lower(),'ingreso con textos de estudio');g.screenshot(path=O+'/c-log.png')
    entra(g,0);ok(ev("curScreen")=='ctinicio','abre en el inicio del estudio')
    menu=ev("[...document.querySelectorAll('#side .ux-sec')].map(x=>x.innerText.trim().split('\\n')[0])");ok(menu==['Estudio','Cartera','Impuestos','Ventas y caja','Sistema'],'menú: %s'%menu)
    vis=ev("Object.keys(CTB.P).filter(k=>uxVis(k))");ok(set(vis)=={'ctinicio','ctbandeja','ctagenda','ctavance','ctclientes','ctdocs','ctiva','ctmono','ctarca','ctcont','cthon','ctcons','ctcfg'},'sólo lo básico prendido (%d)'%len(vis))
    ok(not any(ev("k=>uxVis(k)",k) for k in('inicio','presup','mermas','proveedores','fidel','cupones','menuadmin','reparto','personal','rrhh','finanzas','contable','crm','precios','etiquetas','inventariof','informes','monedero','fidplus')),'lo de comercio, apagado')
    ok('Cliente Web Prueba' in ev("(go('ctcons'),'')") or g.wait_for_timeout(600) or 'Cliente Web Prueba' in g.inner_text('#view'),'la consulta de la web está en el sistema')
    # todo lo avanzado se prende desde Módulos
    ev("go('modulos')");g.wait_for_timeout(600);t=g.inner_text('#mn-mods');ok('Estudio contable' in t and 'Sueldos' in t and 'Inversiones en bolsa' in t,'Módulos: el tema del estudio va primero');g.screenshot(path=O+'/c-mod.png',full_page=True)
    g.click('#mn-mods [data-k=ct_sue]');g.wait_for_timeout(500);ok(ev("uxVis('ctsue')"),'un toque prende Sueldos');g.click('#mn-mods [data-k=ct_sue]');g.wait_for_timeout(300)
    if g.locator('#modal-root [data-m=ok]').count():g.click('#modal-root [data-m=ok]');g.wait_for_timeout(300)
    ok(not ev("uxVis('ctsue')"),'y otro lo apaga');ok('🧩' in ev("(CTBM.S.ctx=1,CTBM.S.cv='sue',CTBM.V.cliente())"),'en la ficha avisa que está apagado')
    for m in ev("CTB_MODS.map(m=>m[0])"):ev("k=>giSetMod(k,true)",m)
    # cada pantalla y cada parte de la ficha de cada cliente
    mal=[]
    for s in ev("Object.keys(CTB.P)"):
        for v in ev("s=>CTB.P[s][4].map(v=>v[0])",s):
            ev("v=>CTBM.ir(v)",v);g.wait_for_timeout(160);t=ev("(document.getElementById('ctb-view')||{}).innerText||''")
            if len(t)<90 or 'No se pudo mostrar' in t or 'undefined' in t or 'NaN' in t or ev("curScreen")!=s:mal.append((s,v,t[:80]))
    ok(not mal,'todas las pantallas del estudio andan %s'%mal);mal=[];n=0
    for c in ev("CTBM.CL.map(c=>c.id)"):
        for v in ev("c=>CTBM.navCliente(CTBM.cl(c)).filter(x=>x.length>1&&!x[3]).map(x=>x[0])",c):
            ev("([c,v])=>CTBM.cliente(c,v)",[c,v]);g.wait_for_timeout(110);t=g.inner_text('#ctb-view');n+=1
            if len(t)<60 or 'No se pudo mostrar' in t or 'undefined' in t or 'NaN' in t or ev("document.querySelectorAll('#ctb-tabs .on').length")<1:mal.append((c,v,t[:80]))
    ok(not mal,'ficha: %d partes en 6 clientes %s'%(n,mal))
    ok(ev("document.querySelectorAll('#ctb-view').length")==1,'una sola vista')
    ev("window.CTB_BASICO();save();go('ctclientes')");g.wait_for_timeout(500);g.click('#side [data-id=ctclientes]');g.wait_for_timeout(400);ok('Todos los clientes' in g.inner_text('#ctb-view'),'el menú vuelve a la lista')
    # alta de cliente
    g.click('#ctb-view [data-cact=clinew]');g.wait_for_timeout(400);F=ev("[...document.querySelectorAll('#ctb-mbox form [name]')].map(x=>x.name+':'+x.type)");g.screenshot(path=O+'/c-alta.png')
    def pon(n,v):
        q=g.locator('#ctb-mbox form [name=%s]'%n)
        if q.count():q.first.fill(v)
    pon('cuit','20-12345678-6');pon('n','Kiosco de Prueba');pon('hon','55000');pon('tel','5493875550000');g.click('#ctb-mbox form .btn.gold');g.wait_for_timeout(900);ok(ev("CTBM.CL.some(c=>c.n==='Kiosco de Prueba')"),'alta de cliente (%s)'%len(F))
    ev("CTBM.cierra()")
    # comprobante
    ev("CTBM.cliente(1,'ventas')");g.wait_for_timeout(400);q0=ev("CTBM.V&&document.querySelectorAll('#ctb-view tbody tr').length");g.locator('#ctb-view .btn.gold').first.click();g.wait_for_timeout(300);ok(g.locator('#ctb-mbox form').count()==1,'se abre la carga de comprobantes');g.screenshot(path=O+'/c-comp.png');ev("CTBM.cierra()")
    # honorario cobrado con la caja del sistema
    ev("go('caja')");g.wait_for_timeout(500)
    if g.locator('#ap').count():g.fill('#ap','1000');g.click('[data-act=openCaja]');g.wait_for_timeout(500)
    ev("CTBM.ir('hon')");g.wait_for_timeout(500);fid=ev("CTBM.FACT.find(f=>f.est!=='Cobrada'&&f.cid===1).id");im=ev("i=>CTBM.FACT.find(f=>f.id===i).imp",fid);g.screenshot(path=O+'/c-hon.png')
    g.locator('#ctb-view [data-cact=cobrar][data-id="%s"]'%fid).click();g.wait_for_timeout(700);ok(ev("curScreen")=='vender' and ev("pos.lines[0].price")==im*100 and ev("custFull(custById(pos.cust))").startswith('Panader'),'honorario → Cobrar, con cliente e importe');g.screenshot(path=O+'/c-cobrar.png')
    r=ev("(()=>{const r=commitSale('transferencia','',undefined,pos.lines,{custId:pos.cust});return r.err||r.sale.total})()");ok(r==im*100 and ev("i=>CTBM.FACT.find(f=>f.id===i).est",fid)=='Cobrada','al cobrar, la factura queda cobrada (%s)'%r);ev("pos.lines=[];pos.cust=''")
    ev("go('vender')");g.wait_for_timeout(600);g.locator('[data-act=padd][data-id=ct-cert]').first.click();g.wait_for_timeout(300);r=ev("(()=>{const r=commitSale('efectivo','',undefined,pos.lines,{});return r.err||r.sale.total})()");ok(r==6000000,'un servicio suelto también se cobra (%s)'%r);ev("pos.lines=[]")
    # calendario y asistente
    ok(ev("CAL.junta('2000-01-01','2099-01-01').some(e=>e.go==='ctagenda')"),'los vencimientos están en el calendario')
    a=ev("(async()=>{const r=await assistInterpret('qué honorarios me deben');return JSON.stringify(r)})()") if ev("typeof assistInterpret==='function'") else '';ok('ctb.cartera' in a or 'cobrar' in a,'asistente: honorarios (%s)'%a[:120])
    # guarda y vuelve
    ev("save()");g.wait_for_timeout(900);g.reload();g.wait_for_timeout(3000)
    if ev("!user"):
        ev("location.hash='#acceso'");g.wait_for_timeout(900);entra(g,0)
    ok(ev("CTBM.CL.some(c=>c.n==='Kiosco de Prueba')") and ev("i=>CTBM.FACT.find(f=>f.id===i).est",fid)=='Cobrada' and ev("giOn('ct_sue')")==False,'al volver a abrir está todo, con los mismos módulos')
    # otros usuarios
    for i,nom in((2,'Contador'),(3,'Secretaría')):
        x=ab();entra(x,i);ex=x.evaluate;v=ex("Object.keys(CTB.P).filter(k=>uxVis(k)&&scrOk(k))");ok(ex("curScreen")=='ctinicio' and 'ctcfg' not in v and 'ctclientes' in v,nom+': entra y no ve los ajustes (%d pantallas)'%len(v))
        ex("go('ctiva')");x.wait_for_timeout(500);t=x.inner_text('#view');ok('Sin permiso' not in t and ('IVA de la cartera' in t)==(i==2),nom+(': ve la posición de IVA' if i==2 else ': ve el Libro IVA, no las liquidaciones'));ex("CTBM.cliente(1,'iva')");x.wait_for_timeout(500);t=x.inner_text('#ctb-view');ok('Débito' in t if i==2 else 'Sin permiso' in t,nom+': ficha según su permiso')
    x=ab();entra(x,1);ok(x.evaluate("!uxVis('ctclientes')||!scrOk('ctclientes')"),'Empleado: no ve la cartera')
    # celular
    d=ab(390,844,has_touch=True,is_mobile=True);entra(d,0);d.screenshot(path=O+'/c-m1.png');des=[]
    for v in('inicio','bandeja','agenda','avance','todos','docs','posiva','libroiva','recat','sctc','miscomp','cont','papeles','hon','sitio','config'):
        d.evaluate("v=>CTBM.ir(v)",v);d.wait_for_timeout(350);w=d.evaluate("document.documentElement.scrollWidth-innerWidth")
        if w>1:des.append((v,w))
    for v in('resumen','ventas','iva','iibb','gan','ret','ddjj','sct','registral','cont','docs'):
        d.evaluate("v=>CTBM.cliente(1,v)",v);d.wait_for_timeout(300);w=d.evaluate("document.documentElement.scrollWidth-innerWidth")
        if w>1:des.append(('ficha '+v,w))
    ok(not des,'celular sin desborde %s'%des);d.evaluate("CTBM.cliente(1,'iva')");d.wait_for_timeout(500);d.screenshot(path=O+'/c-m2.png');d.evaluate("CTBM.ir('hon')");d.wait_for_timeout(500);d.screenshot(path=O+'/c-m3.png')
    d.evaluate("document.documentElement.dataset.theme='dark'");d.evaluate("CTBM.cliente(3,'resumen')");d.wait_for_timeout(500);d.screenshot(path=O+'/c-m4.png')
    E=[x for x in E if x];ok(not E,'sin errores %s'%E[:5])
print(sum(R),'de',len(R))
