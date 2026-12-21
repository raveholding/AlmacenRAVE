# V27.83 · Capa CAMPING de punta a punta: web para nuevos socios (membresías, tarifas, cotizador, pileta, carta, solicitud de alta que entra
# al sistema), doble clic en el logo → Acceso del equipo sin claves, check-in con precio en vivo (temporada alta sólo sobre la base, descuento
# de socio sólo con cuotas al día), sin superposición ni mantenimiento, mesa con cuenta imputada a la parcela (stock una sola vez), check-out
# bloqueado con ticket abierto y con saldo, cobro del saldo en Vender, pileta (aforo) y turnos con seña, recargo nocturno y descuento de socio,
# socios (cuota y alta desde la web), liquidación 70/30 de subalquileres, sin push, sin Centro, sin naranja, 390 px y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/fin/b camping
# Uso: python3 fuente/pruebas/camp1.py [file:///tmp/fin/b/camping/index.html]
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/fin/b/camping/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
NARANJA='rgb(255, 132, 26)'
def conf(pg):
    pg.wait_for_timeout(300)
    if pg.locator('.ov button',has_text='Confirmar').count(): pg.locator('.ov button',has_text='Confirmar').last.click()
    else: pg.locator('.ov .btn.gold').last.click()
    pg.wait_for_timeout(400)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    ctx.on('page',lambda x:x.close())
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    fr=pg.frame_locator('#pubframe')
    chk(all(fr.locator('#'+s).count()==1 for s in ['membresias','tarifas','pileta','carta','solicitud']),'web para nuevos socios: membresías, tarifas, pileta y canchas, carta y solicitud')
    fr.locator('#co-b').click();pg.wait_for_timeout(200)
    chk('noche(s)' in fr.locator('#co-r').inner_text(),'cotizador de la web con la misma función de precio')
    fr.locator('#so-n').fill('Lucas Prueba');fr.locator('#so-w').fill('387 4999000');fr.locator('#so-b').click();pg.wait_for_timeout(300)
    chk(ev("CAMP.D().sol.some(s=>s.nombre==='Lucas Prueba'&&s.st==='pend')"),'la solicitud de alta entra al sistema')
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Recepción' in qs and 'Bar' in qs,'recepción y bar con un toque, sin clave')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
    SCR=['cmpmapa','cmpres','cmpgas','cmpinst','cmpsoc','cmpsub','cmptar']
    chk(all(k in side for k in SCR),'pantallas del camping en la barra lateral')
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
    # ---- función de precio ----
    r=ev("""(()=>{const T=CAMP.D().cfg.tar;const soc=S.customers.find(c=>CAMP.socioAlDia(c)),mor=S.customers.find(c=>CAMP.socioDe(c)&&!CAMP.socioAlDia(c)),nos=S.customers.find(c=>!c.cmpSocio&&c.example);
     const o={uni:'P04',desde:'2027-04-10',hasta:'2027-04-12',adultos:3,menores:1,veh:1};const a=CAMP.calcularAlojamiento(Object.assign({cust:nos.id},o)),s=CAMP.calcularAlojamiento(Object.assign({cust:soc.id},o)),m=CAMP.calcularAlojamiento(Object.assign({cust:mor.id},o));
     const al=CAMP.calcularAlojamiento({uni:'P04',desde:'2027-01-10',hasta:'2027-01-12',adultos:2,menores:0,veh:0,cust:nos.id});
     return {a:a.tot,esp:2*(T.parcela.base+T.parcela.adulto+T.parcela.menor+T.parcela.veh),s:s.tot,sEsp:a.tot-Math.round(a.tot*T.pctSocio/100),m:m.tot,al:al.tot,alEsp:2*Math.round(T.parcela.base*(100+T.pctAlta)/100)}})()""")
    chk(r['a']==r['esp'],'precio: base + adulto adicional + menor + vehículo por noche (%s)'%r['a'])
    chk(r['s']==r['sEsp'] and r['m']==r['a'],'descuento de socio sólo con cuotas al día (socio %s, moroso %s)'%(r['s'],r['m']))
    chk(r['al']==r['alEsp'],'temporada alta por noche sólo sobre la base (%s)'%r['al'])
    # ---- check-in en P04 ----
    ev("go('cmpmapa')");pg.wait_for_timeout(300)
    chk(ev("document.querySelectorAll('#view .vbr-tile').length")==33,'mapa del predio: 24 parcelas, 6 cabañas y 3 domos')
    pg.locator('#view .vbr-tile[data-id=P04]').click();pg.wait_for_timeout(300)
    soc=ev("S.customers.find(c=>CAMP.socioAlDia(c)).id")
    pg.select_option('.ov #ck-c',soc);pg.fill('.ov #ck-a','3');pg.wait_for_timeout(200)
    chk('socio' in pg.locator('.ov #ck-p').inner_text() and '$' in pg.locator('.ov #ck-p').inner_text(),'el precio se calcula en vivo con el descuento de socio')
    pg.locator('.ov button',has_text='Hacer check-in').click();pg.wait_for_timeout(500)
    e=ev("(()=>{const e=CAMP.D().est.find(x=>x.uni==='P04'&&x.st==='adentro');return e?{id:e.id,tot:CAMP.cargosTot(e)}:null})()")
    chk(e is not None and e['tot']>0,'check-in en P04 con su cargo de alojamiento')
    chk(ev("CAMP.solapa('P04',dkey(now()),addDays(dkey(now()),1))"),'no se puede superponer otra estadía en P04')
    pg.locator('#view .vbr-tile[data-id=P17]').click();pg.wait_for_timeout(300)
    chk(pg.locator('.ov #ck-c').count()==0,'no hay check-in en una parcela en mantenimiento (P17)')
    # ---- mesa imputada a P04 ----
    ev("go('cmpgas')");pg.wait_for_timeout(300)
    chk(ev("document.querySelectorAll('#view .vbr-tile').length")==14,'mapa gastronómico: 14 unidades')
    st0=ev("[prod('cm-g-cer').stock,prod('cm-g-ham').stock]")
    pg.locator('#view .vbr-tile[data-id=BAR-M04]').click();pg.wait_for_timeout(300)
    pg.select_option('.ov #mo-e',e['id']);pg.locator('.ov button',has_text='Abrir cuenta').click();pg.wait_for_timeout(500)
    pg.locator('.ov [data-add=cm-g-cer]').click();pg.locator('.ov [data-add=cm-g-cer]').click();pg.locator('.ov [data-add=cm-g-ham]').click();pg.wait_for_timeout(200)
    chk(ev("prod('cm-g-cer').stock")==st0[0],'el stock no baja mientras la cuenta está abierta')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove());go('cmpmapa')");pg.wait_for_timeout(200)
    pg.locator('#view .vbr-tile[data-id=P04]').click();pg.wait_for_timeout(300)
    chk('Ticket abierto' in pg.locator('.ov').last.inner_text(),'con la cuenta abierta el check-out de P04 queda bloqueado')
    pg.locator('.ov button',has_text='Cerrar').last.click();pg.wait_for_timeout(200)
    ev("go('cmpgas')");pg.wait_for_timeout(200);pg.locator('#view .vbr-tile[data-id=BAR-M04]').click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Imputar consumo a la parcela').click();pg.wait_for_timeout(400)
    st1=ev("[prod('cm-g-cer').stock,prod('cm-g-ham').stock]")
    e2=ev("(()=>{const e=CAMP.D().est.find(x=>x.id==='%s');return {tot:CAMP.cargosTot(e),gas:e.cargos.filter(c=>c.origen==='gas').length}})()"%e['id'])
    chk(e2['gas']==1 and e2['tot']==e['tot']+2*450000+950000 and st1==[st0[0]-2,st0[1]-1],'consumo imputado a P04 (cargo cruzado) y el stock baja una sola vez %s'%st1)
    # ---- P02: bloqueado por BAR-M02 ----
    ev("go('cmpmapa')");pg.wait_for_timeout(200);pg.locator('#view .vbr-tile[data-id=P02]').click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Ejecutar check-out').click();pg.wait_for_timeout(300)
    chk(ev("CAMP.D().est.find(x=>x.uni==='P02'&&x.st==='adentro')!==undefined"),'P02 no hace check-out: tiene un ticket abierto en BAR-M02')
    pg.locator('.ov button',has_text='Cerrar').last.click();pg.wait_for_timeout(200)
    # ---- check-out de P04: saldo → Vender → check-out ----
    pg.locator('#view .vbr-tile[data-id=P04]').click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Ejecutar check-out').click();pg.wait_for_timeout(300)
    chk(ev("CAMP.D().est.find(x=>x.id==='%s').st"%e['id'])=='adentro','con saldo pendiente no se cierra la estancia')
    pg.locator('.ov button',has_text='Cobrar saldo en Vender').last.click();pg.wait_for_timeout(600)
    chk(ev("curScreen")=='vender' and ev("pos.lines[0].pid")=='cm-p-aloj','el saldo pasa a Vender')
    ev("commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust})");pg.wait_for_timeout(300)
    chk(ev("CAMP.saldo(CAMP.D().est.find(x=>x.id==='%s'))"%e['id'])==0,'cobrado: saldo cero')
    ev("pos.lines=[];pos.vbrSrc=null;pos.cust='';go('cmpmapa')");pg.wait_for_timeout(300)
    pg.locator('#view .vbr-tile[data-id=P04]').click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Ejecutar check-out').click();conf(pg)
    chk(ev("CAMP.D().est.find(x=>x.id==='%s').st"%e['id'])=='cerrada' and ev("window.__open||0")>0,'check-out y cierre de estancia con comprobante')
    # ---- pileta y canchas ----
    ev("go('cmpinst')");pg.wait_for_timeout(300)
    pg.locator('#view [data-act=cmpEntrada]').click();pg.wait_for_timeout(300);pg.fill('.ov #pe-a','500');pg.locator('.ov button',has_text='Registrar').click();pg.wait_for_timeout(300)
    chk('aforo' in pg.locator('.ov').last.inner_text(),'pileta: no se supera el aforo')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    pt=ev("""(()=>{const T=CAMP.D().cfg.tar;const soc=S.customers.find(c=>CAMP.socioAlDia(c)),nos=S.customers.find(c=>!c.cmpSocio&&c.example);return {d:CAMP.precioTurno('f5',15,nos.id).tot,n:CAMP.precioTurno('f5',20,nos.id).tot,s:CAMP.precioTurno('f5',15,soc.id).tot,b:T.inst.f5.turno,pn:T.nocturno.pct,ps:T.pctSocio}})()""")
    chk(pt['d']==pt['b'] and pt['n']==round(pt['b']*(100+pt['pn'])/100) and pt['s']==pt['b']-round(pt['b']*pt['ps']/100),'turnos: recargo nocturno y descuento de socio %s'%pt)
    pg.locator('#view [data-act=cmpTurnoNuevo]').click();pg.wait_for_timeout(300)
    pg.select_option('.ov #tn-i','padel');pg.select_option('.ov #tn-h','10');pg.locator('.ov button',has_text='Reservar').click();pg.wait_for_timeout(700)
    t=ev("(()=>{const t=CAMP.D().turnos.slice(-1)[0];return {id:t.id,precio:t.precio}})()")
    chk(ev("curScreen")=='vender' and ev("pos.lines[0].price")==round(t['precio']*0.3),'la seña (30 %) se cobra en Vender')
    ev("commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust})");ev("pos.lines=[];pos.vbrSrc=null;pos.cust=''")
    ev("go('cmpinst')");pg.wait_for_timeout(300)
    pg.locator('#view [data-act=cmpTurnoCobrar][data-id="%s"]'%t['id']).click();pg.wait_for_timeout(500)
    chk(ev("pos.lines[0].price")==t['precio']-round(t['precio']*0.3),'al cobrar el turno se descuenta la seña')
    ev("commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust})");ev("pos.lines=[];pos.vbrSrc=null;pos.cust=''")
    chk(ev("CAMP.D().turnos.find(x=>x.id==='%s').st"%t['id'])=='cobrado','turno cobrado')
    # ---- socios ----
    ev("go('cmpsoc')");pg.wait_for_timeout(300)
    sid=ev("CAMP.D().sol.find(s=>s.nombre==='Lucas Prueba').id")
    pg.locator('#view [data-act=cmpSolOk][data-id="%s"]'%sid).click();pg.wait_for_timeout(300)
    chk(ev("S.customers.some(c=>c.cmpSocio&&c.name==='Lucas')"),'la solicitud de la web se aprueba y queda socio')
    mor=ev("S.customers.find(c=>CAMP.socioDe(c)&&!CAMP.socioAlDia(c)).id")
    pg.locator('#view [data-act=cmpCuota][data-id="%s"]'%mor).click();pg.wait_for_timeout(500)
    ev("commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust})");ev("pos.lines=[];pos.vbrSrc=null;pos.cust=''")
    chk(ev("CAMP.socioAlDia(custById('%s'))"%mor),'al cobrar la cuota el socio queda al día')
    # ---- subalquiler ----
    ev("go('cmpsub')");pg.wait_for_timeout(300)
    m0=ev("S.movs.length")
    pg.locator('#view [data-act=cmpLiq][data-id=pr1]').click();conf(pg)
    l=ev("(()=>{const l=CAMP.D().liq.slice(-1)[0];return l?{tot:l.tot,parte:l.parte}:null})()")
    chk(l and l['parte']==round(l['tot']*0.7) and ev("S.movs.length")>m0,'liquidación 70/30 al propietario con egreso de caja %s'%l)
    chk(ev("document.querySelector('#view [data-act=cmpLiq][data-id=pr1]').disabled"),'no se liquida dos veces lo mismo')
    # ---- estética y celular ----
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
print('RESULTADO camp1: %d/%d'%(sum(res),len(res)))
