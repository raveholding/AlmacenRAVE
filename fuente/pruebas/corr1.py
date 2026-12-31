# V27.83 · Capa CORRALÓN de punta a punta: web (catálogo con precio por m², m³ y bolsa, calculadora, pedido de presupuesto que entra al sistema),
# doble clic en el logo → Acceso del equipo sin claves, venta por bolsa con precio por palet, venta fraccionada (m³ y m²), presupuesto, acopio
# pagado y retirado en partes, constructor con acuerdo de gremio y cuenta corriente, entrega con flete por zona (vehículo y carga), actualización
# de precios por proveedor en % con deshacer, stock por depósito y patio, sin push, sin Centro, sin naranja, 390 px sin desbordes y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/fin/b corralon
# Uso: python3 fuente/pruebas/corr1.py [file:///tmp/fin/b/corralon/index.html]
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/fin/b/corralon/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
NARANJA='rgb(255, 132, 26)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    ctx.on('page',lambda x:x.close())
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    fr=pg.frame_locator('#pubframe')
    g=fr.locator('#cr-g').inner_text()
    chk('/ m³' in g and '/ m²' in g and '/ bolsa' in g and 'Por palet' in g,'web: catálogo con precio por m³, m², bolsa y por palet')
    fr.locator('#ca-v').fill('20');fr.locator('#ca-b').click();pg.wait_for_timeout(300)
    chk('Sumado al pedido' in fr.locator('#ca-r').inner_text(),'web: la calculadora suma el piso al pedido')
    fr.locator('[data-add="ari-are"]').click()
    fr.locator('#pe-n').fill('Cliente Web Ejemplo');fr.locator('#pe-w').fill('387 4111222');fr.locator('#pe-z').select_option('z-nor');fr.locator('#pe-b').click();pg.wait_for_timeout(400)
    chk('Recibimos tu pedido' in fr.locator('#pe-r').inner_text() and ev("CORR.D().web.some(w=>w.nombre==='Cliente Web Ejemplo'&&w.items.length>=3)"),'web: el pedido de presupuesto entra al sistema')
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Supervisor' in qs and 'Vendedor' in qs and 'Depósito' in qs,'supervisor, vendedor y depósito con un toque, sin clave')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].flatMap(a=>UX_GROUPS[a.dataset.ux]?uxGroupItems(a.dataset.ux).map(x=>x[0]):[a.dataset.id])")  # las pestañas de cada entrada también cuentan
    SCR=['corrcalc','corrent','corrcta','corrstock','corrprecios','presup','acopios','depositos']
    chk(all(k in side for k in SCR),'pantallas del corralón (y Presupuestos, Acopios y Depósitos) en la barra %s'%[k for k in SCR if k not in side])
    chk('push' not in side and not ev("scrOk('push')"),'sin notificaciones push')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    chk('menuadmin' in side and 'legal' in side,'«Menú y web» con Menú público y Legales')
    bad=[]
    for k in SCR:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("curScreen")!=k: bad.append(k)
    chk(not bad,'las pantallas abren %s'%bad)
    ev("window.open=()=>{window.__open=(window.__open||0)+1;return {document:{write(){},close(){}}}};openExternal=u=>{window.__ext=(window.__ext||[]).concat([u]);}")
    ev("go('caja')");pg.wait_for_timeout(300)
    if pg.locator('#ap').count(): pg.fill('#ap','1000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(300)
    # ---- pedido web → Vender ----
    ev("go('corrcalc')");pg.wait_for_timeout(300)
    wid=ev("CORR.D().web.find(w=>w.nombre==='Cliente Web Ejemplo').id")
    pg.locator('#view [data-act=corrWebVender][data-id="%s"]'%wid).click();pg.wait_for_timeout(600)
    chk(ev("curScreen")=='vender' and ev("pos.lines.some(l=>l.pid==='cer-45')&&pos.lines.some(l=>l.pid==='ari-are')"),'el pedido web pasa a Vender')
    ev("pos.lines=[];pos.cust='';rerender()")
    # ---- calculadora ----
    ev("go('corrcalc')");pg.wait_for_timeout(300)
    pg.fill('#cc-m2','40');pg.locator('#view [data-act=corrCalcGo]').click();pg.wait_for_timeout(300)
    t=pg.locator('#cc-res').inner_text()
    chk('caja(s)' in t and 'Pegamento' in t,'calculadora: piso por m² en cajas enteras con pegamento y pastina')
    pg.locator('#view [data-act=corrCalcTab][data-k=hormigon]').click();pg.wait_for_timeout(200);pg.fill('#cc-m3','2');pg.locator('#view [data-act=corrCalcGo]').click();pg.wait_for_timeout(200)
    r=ev("corrCalc('hormigon',{m3:2}).map(x=>[x.pid,x.qty])")
    chk(['cem-50',14] in r and ['ari-are',1] in r,'calculadora: 2 m³ de hormigón = 14 bolsas, 1 m³ de arena %s'%r)
    pg.locator('#view [data-act=corrCalcVender]').click();pg.wait_for_timeout(600)
    chk(ev("pos.lines.some(l=>l.pid==='cem-50'&&l.qty===14)&&pos.lines.some(l=>l.pid==='ari-gru'&&l.qty===1.4)"),'el cálculo pasa a Vender con cantidades fraccionadas (1,4 m³ de piedra)')
    # ---- presupuesto ----
    q0=ev("quotes().length")
    ev("A.qtSave()");pg.wait_for_timeout(400)
    if pg.locator('.ov').count(): pg.locator('.ov .btn.gold').last.click();pg.wait_for_timeout(400)
    chk(ev("quotes().length")==q0+1,'el cálculo se guarda como presupuesto')
    ev("pos.lines=[];pos.quote='';pos.cust='';rerender()")
    # ---- venta por bolsa con precio por palet y fraccionado ----
    s0=ev("[prod('cem-50').stock,prod('ari-are').stock]")
    ev("corrAVender([{pid:'cem-50',qty:48},{pid:'ari-are',qty:2.5}])");pg.wait_for_timeout(500)
    L=ev("pos.lines.map(l=>[l.pid,l.qty,l.price])")
    pal=ev("prod('cem-50').pres[0].unit");lst=ev("prod('cem-50').price")
    chk(L[0][2]==pal and pal<lst,'48 bolsas de cemento = 1 palet: precio por palet (%s < %s)'%(pal,lst))
    r=ev("(()=>{const r=commitSale('efectivo','',undefined,pos.lines,{});return r.err||'ok'})()")
    s1=ev("[prod('cem-50').stock,prod('ari-are').stock]")
    chk(r=='ok' and s1[0]==s0[0]-48 and abs(s1[1]-(s0[1]-2.5))<1e-6,'venta: baja el stock por bolsa y por m³ fraccionado (%s → %s)'%(s0,s1))
    ev("pos.lines=[];pos.cust='';rerender()")
    # ---- constructor: acuerdo y cuenta corriente ----
    k=ev("(()=>{const c=S.customers.find(x=>x.corrTipo==='constructor'&&x.name.startsWith('Arq'));return {id:c.id,d:debtOf(c.id)}})()")
    ev("corrAVender([{pid:'hie-8',qty:5}],'%s')"%k['id']);pg.wait_for_timeout(400)
    pr=ev("pos.lines[0].price");ls=ev("prod('hie-8').price")
    chk(pr==round(ls*0.92),'constructor: precio de gremio −8 %% por rubro (%s de %s)'%(pr,ls))
    r=ev("(()=>{const r=commitSale('fiado','',undefined,pos.lines,{custId:pos.cust});return r.err||'ok'})()")
    chk(r=='ok' and ev("debtOf('%s')"%k['id'])>k['d'],'constructor: compra en cuenta corriente')
    ev("pos.lines=[];pos.cust='';rerender()")
    # ---- acopio ----
    c=ev("S.customers.find(x=>x.name==='Carlos').id")
    a=ev("(()=>{const r=vbAcopioCreate({cust:'%s',items:[{pid:'lad-hue',qty:1000},{pid:'cem-alb',qty:20}],method:'efectivo'});return r.err||r.ac.id})()"%c)
    r1=ev("(()=>{const r=vbAcopioRetiro('%s',{'lad-hue':400});return r&&r.err?r.err:'ok'})()"%a)
    ac=ev("(()=>{const a=vbArr('acopios').find(x=>x.id==='%s');return [a.state,a.items.find(i=>i.pid==='lad-hue').ret]})()"%a)
    chk(r1=='ok' and ac==['vigente',400],'acopio: pagado hoy y retirado en partes (400 de 1000 ladrillos) %s'%ac)
    # ---- entrega con flete ----
    ev("go('corrent')");pg.wait_for_timeout(300)
    pg.locator('#view [data-act=corrEntNueva]').click();pg.wait_for_timeout(300)
    cid=ev("S.customers.find(x=>x.name.startsWith('Constructora')).id")
    pg.select_option('#ce-c',cid);pg.wait_for_timeout(300)
    pg.select_option('#ce-p','ari-are');pg.fill('#ce-q','5');pg.locator('#view [data-act=corrEntAdd]').click();pg.wait_for_timeout(300)
    chk(ev("document.getElementById('ce-v').value")=='v1','áridos → camión volcador')
    pg.select_option('#ce-p','ari-gru');pg.fill('#ce-q','3');pg.locator('#view [data-act=corrEntAdd]').click();pg.wait_for_timeout(300)
    chk(ev("document.querySelector('#view [data-act=corrEntGuardar]').disabled") and 'supera la capacidad' in pg.locator('#view').inner_text(),'control de carga: 8 m³ superan el volcador de 6 m³')
    pg.locator('#view [data-act=corrEntRm][data-i="1"]').click();pg.wait_for_timeout(300)
    pg.check('#ce-cta');pg.wait_for_timeout(200)
    d0=ev("debtOf('%s')"%cid)
    pg.locator('#view [data-act=corrEntGuardar]').click();pg.wait_for_timeout(500)
    e=ev("(()=>{const e=CORR.D().ent.slice(-1)[0];return {z:e.zona,f:e.flete,p:e.fletePagado,st:e.st}})()")
    zf=ev("CORR.D().zonas.find(z=>z.id==='%s').flete"%e['z'])
    chk(e['f']==zf and e['p'] and ev("debtOf('%s')"%cid)==d0+zf,'entrega programada con el flete de la zona cargado a la cuenta (%s)'%e)
    n=ev("CORR.D().ent.slice(-1)[0].id")
    pg.locator('#view [data-act=corrEntSt][data-id="%s"]'%n).click();pg.wait_for_timeout(200)
    pg.locator('#view [data-act=corrEntSt][data-id="%s"]'%n).click();pg.wait_for_timeout(200)
    chk(ev("CORR.D().ent.find(x=>x.id==='%s').st"%n)=='entregada','estados: programada → en viaje → entregada')
    o0=ev("window.__open||0");pg.locator('#view [data-act=corrRemito][data-id="%s"]'%n).click();pg.wait_for_timeout(200)
    chk(ev("window.__open||0")>o0,'remito de entrega para imprimir')
    # ---- precios por proveedor ----
    ev("go('corrprecios')");pg.wait_for_timeout(300)
    pg.select_option('#pr-s','ace');pg.wait_for_timeout(300);pg.fill('#pr-p','10');pg.wait_for_timeout(300)
    p0=ev("[prod('hie-8').price,prod('hie-8').pres[0].unit,prod('cem-50').price]")
    pg.locator('#view [data-act=corrPrAplicar]').click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Confirmar').last.click() if pg.locator('.ov button',has_text='Confirmar').count() else pg.locator('.ov .btn.gold').last.click()
    pg.wait_for_timeout(400)
    p1=ev("[prod('hie-8').price,prod('hie-8').pres[0].unit,prod('cem-50').price]")
    chk(p1[0]==round(p0[0]*1.1/100)*100 and p1[1]>p0[1] and p1[2]==p0[2],'+10 %% a Aceros del Valle: sube hierro y su atado, el cemento no %s → %s'%(p0,p1))
    pg.locator('#view [data-act=corrPrDeshacer]').first.click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Confirmar').last.click() if pg.locator('.ov button',has_text='Confirmar').count() else pg.locator('.ov .btn.gold').last.click()
    pg.wait_for_timeout(300)
    chk(ev("[prod('hie-8').price,prod('hie-8').pres[0].unit,prod('cem-50').price]")==p0,'deshacer vuelve a los precios de antes')
    # ---- stock por depósito ----
    ev("go('corrstock')");pg.wait_for_timeout(400)
    hs=ev("[...document.querySelectorAll('#view table thead th')].map(t=>t.textContent.replace(/[↕↑↓]/g,'').trim())")
    chk('Patio de áridos' in hs and 'Corralón secundario (Ruta 51)' in hs,'stock por depósito y patio (%d columnas)'%len(hs))
    chk(ev("dpQty('cem-50','d-sec')")==60,'parte del cemento está en el corralón secundario')
    # ---- clientes y constructores ----
    ev("go('corrcta')");pg.wait_for_timeout(300)
    chk('−8 % por rubro' in pg.locator('#view').inner_text(),'constructores con su acuerdo y cuenta corriente')
    # ---- estética ----
    nar=ev("(()=>{let n=0;document.querySelectorAll('#side a.on,.btn.gold,#top *').forEach(e=>{const s=getComputedStyle(e);if(s.backgroundColor==='%s'||s.color==='%s')n++;});return n})()"%(NARANJA,NARANJA))
    chk(nar==0,'sin el naranja #FF841A')
    chk(ev("getComputedStyle(document.querySelector('#side')).backgroundColor")=='rgb(36, 34, 32)','barra lateral #242220 (Almacén RAVE)')
    pg.set_viewport_size({'width':390,'height':844})
    ov=[]
    for k in SCR+['inicio']:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("document.documentElement.scrollWidth")>392: ov.append(k)
    chk(not ov,'390 px sin desbordes %s'%ov)
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print('RESULTADO corr1: %d/%d'%(sum(res),len(res)))
