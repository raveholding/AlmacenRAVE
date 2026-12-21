# V27.83 · Capa ESTACIONAMIENTO de punta a punta: arranca en su web (tarifas, lugares libres, consulta de ticket), doble clic en el logo →
# Acceso del equipo sin claves, mapa con 42 cocheras, ingreso con patente y ticket con QR, lavado del lavadero, cobro de la salida en Vender
# (separa playa y lavadero), salida a cuenta de hotel (no pasa por caja) y factura del período, mensual moroso (PIN de supervisor) y cuota,
# rendición del lavadero con comisión, tarifas (tolerancia, fracciones, tope), sin push, sin Centro, sin naranja, 390 px sin desbordes y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/fin/b estacionamiento
# Uso: python3 fuente/pruebas/est1.py [file:///tmp/fin/b/estacionamiento/index.html]
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/fin/b/estacionamiento/index.html'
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
    chk(fr.locator('#tarifas').count()==1 and fr.locator('#libres').count()==1 and fr.locator('#ticket').count()==1,'arranca en su web: tarifas, lugares libres y «¿Cuánto debo?»')
    tk=ev("(()=>{const t=EST.adentro().find(x=>!x.mens&&!x.hotel);return t?[t.n,t.pat]:null})()")
    fr.locator('#ct-n').fill(str(tk[0]));fr.locator('#ct-p').fill(tk[1]);fr.locator('#ct-b').click();pg.wait_for_timeout(300)
    chk('a pagar hoy' in fr.locator('#ct-r').inner_text(),'la web calcula cuánto debe un ticket (%s)'%fr.locator('#ct-r').inner_text()[:60])
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Encargado' in qs and 'Cabina' in qs,'encargado y cabina se eligen con un toque, sin clave')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
    SCR=['estmapa','esttick','estmens','esthot','estloc','esttar']
    chk(all(k in side for k in SCR),'pantallas de la playa en la barra lateral')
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
    # ---- tarifa ----
    t=ev("[EST.tarifa('auto',8*60000,'hora').tot,EST.tarifa('auto',60*60000,'hora').tot,EST.tarifa('auto',100*60000,'hora').tot,EST.tarifa('auto',20*3600000,'hora').tot,EST.tarifa('auto',26*3600000,'dia').tot,EST.tarifa('auto',60*60000,'perdido').tot]")
    T=ev("EST.D().cfg.tar")
    chk(t[0]==0 and t[1]==T['hora']['auto'] and t[2]==T['hora']['auto']+T['frac']['auto'] and t[3]==T['tope']['auto'] and t[4]==2*T['dia']['auto'] and t[5]==T['hora']['auto']+T['perdido'],'tarifa: tolerancia, primera hora, fracción, tope diario, por día y ticket perdido %s'%t)
    # ---- mapa ----
    ev("go('estmapa')");pg.wait_for_timeout(400)
    n=ev("document.querySelectorAll('#view .vbr-tile').length");oc=ev("document.querySelectorAll('#view .vbr-tile.ocu,#view .vbr-tile.cta,#view .vbr-tile.mens').length")
    chk(n==42 and oc>=25,'mapa: 42 cocheras en 5 zonas (%d ocupadas)'%oc)
    lib=ev("EST.D().coch.find(c=>c.tipo==='auto'&&!c.man&&!c.fija&&!EST.tkDe(c.id)).id")
    pg.locator('#view .vbr-tile[data-id="%s"]'%lib).click();pg.wait_for_timeout(300)
    pg.fill('.ov #ei-p','AB123CD');o0=ev("window.__open||0")
    pg.locator('.ov button',has_text='Registrar ingreso').click();pg.wait_for_timeout(500)
    t1=ev("(()=>{const t=EST.adentro().find(x=>EST.patN(x.pat)==='AB123CD');return t?{id:t.id,coch:t.coch,pat:t.pat}:null})()")
    chk(t1 and t1['coch']==lib and t1['pat']=='AB 123 CD','ingreso: patente AB123CD en la cochera %s'%lib)
    chk(ev("window.__open||0")>o0,'se imprime el ticket con QR')
    pg.locator('#view .vbr-tile[data-id="%s"]'%lib).click();pg.wait_for_timeout(300)
    chk(pg.locator('.ov #es-det').count()==1,'tocar una cochera ocupada abre la salida')
    ev("EST.D().tk.find(x=>x.id==='%s').in=now()-95*60000"%t1['id'])
    pg.select_option('.ov #es-sv','es-l-comp');pg.wait_for_timeout(200)
    pg.locator('.ov button',has_text='Cobrar salida en Vender').click();pg.wait_for_timeout(800)
    L=ev("pos.lines.map(l=>[l.pid,l.price])")
    chk(ev("curScreen")=='vender' and len(L)==2 and L[0][0]=='es-p-hora' and L[1][0]=='es-l-comp','la salida va a Vender: estacionamiento + lavado %s'%L)
    r=ev("(()=>{const r=commitSale('efectivo','',undefined,pos.lines,{});return r.err||'ok'})()");pg.wait_for_timeout(300)
    tk1=ev("(()=>{const t=EST.D().tk.find(x=>x.id==='%s');return {st:t.st,tot:t.total,cxo:EST.D().cxo.filter(c=>c.tk===t.id).length}})()"%t1['id'])
    chk(r=='ok' and tk1['st']=='cobrado' and tk1['cxo']==1,'al cobrar: ticket cerrado y el lavado queda por cuenta y orden del lavadero %s'%tk1)
    ev("pos.lines=[];pos.vbrSrc=null")
    # ---- hotel: salida a cuenta ----
    h=ev("(()=>{const t=EST.adentro().find(x=>x.hotel);return {id:t.id,coch:t.coch,hotel:t.hotel,d0:debtOf(t.hotel),mov:S.movs.length}})()")
    ev("go('estmapa')");pg.wait_for_timeout(300)
    pg.locator('#view .vbr-tile[data-id="%s"]'%h['coch']).click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Registrar salida a cuenta').click();pg.wait_for_timeout(600)
    h2=ev("(()=>{const t=EST.D().tk.find(x=>x.id==='%s');return {st:t.st,tot:t.total,d1:debtOf(t.hotel)}})()"%h['id'])
    chk(h2['st']=='cuenta' and h2['d1']==h['d0']+h2['tot'] and h2['tot']>0,'hotel: la salida se carga a su cuenta corriente con el convenio (%s)'%h2)
    ev("go('esthot')");pg.wait_for_timeout(300)
    pg.locator('#view [data-act=estFact][data-id="%s"]'%h['hotel']).click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Confirmar').last.click() if pg.locator('.ov button',has_text='Confirmar').count() else pg.locator('.ov .btn.gold').last.click()
    pg.wait_for_timeout(400)
    f=ev("(()=>{const f=EST.D().fact.slice(-1)[0];return {n:f.n,tks:f.tks.length,fact:EST.D().tk.find(x=>x.id==='%s').fact===f.id}})()"%h['id'])
    chk(f['tks']>=1 and f['fact'],'factura del período con las salidas pendientes (%s)'%f['n'])
    chk(ev("go('esthot'),document.querySelector('#view [data-act=estFact][data-id=\"%s\"]').disabled"%h['hotel']),'no se refactura: el botón queda sin salidas pendientes')
    # ---- mensual moroso ----
    ev("go('estmapa')");pg.wait_for_timeout(300)
    mor=ev("(()=>{const m=EST.D().mens.find(x=>EST.morosoDe(x)&&!EST.adentro().some(t=>EST.patN(t.pat)===EST.patN(x.pat)));return m?{id:m.id,pat:m.pat,coch:m.coch}:null})()")
    k2=mor['coch'] if mor['coch'] and not ev("!!EST.tkDe('%s')"%mor['coch']) else ev("EST.D().coch.find(c=>c.tipo==='auto'&&!c.man&&!c.fija&&!EST.tkDe(c.id)).id")
    pg.locator('#view .vbr-tile[data-id="%s"]'%k2).click();pg.wait_for_timeout(300)
    pg.fill('.ov #ei-p',mor['pat']);pg.wait_for_timeout(200)
    chk(pg.locator('.ov #ei-pin').is_visible() and 'vencida' in pg.locator('.ov #ei-info').inner_text(),'mensual moroso: avisa la cuota vencida y pide PIN de supervisor')
    pg.locator('.ov button',has_text='Registrar ingreso').click();pg.wait_for_timeout(300)
    chk(not ev("EST.adentro().some(t=>EST.patN(t.pat)===EST.patN('%s'))"%mor['pat']),'sin PIN no entra')
    pg.fill('.ov #ei-pin','2222');pg.locator('.ov button',has_text='Registrar ingreso').click();pg.wait_for_timeout(500)
    chk(ev("EST.adentro().some(t=>EST.patN(t.pat)===EST.patN('%s')&&t.mens)"%mor['pat']) and ev("allAudit().some(a=>a.action==='EST_MOROSO_AUTORIZADO')"),'con PIN del supervisor entra y queda en auditoría')
    ev("go('estmens')");pg.wait_for_timeout(300)
    pg.locator('#view [data-act=estCuota][data-id="%s"]'%mor['id']).click();pg.wait_for_timeout(600)
    ev("commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust})");pg.wait_for_timeout(300)
    chk(not ev("EST.morosoDe(EST.D().mens.find(x=>x.id==='%s'))"%mor['id']),'al cobrar la cuota queda al día')
    ev("pos.lines=[];pos.vbrSrc=null")
    # ---- rendición del lavadero ----
    ev("go('estloc')");pg.wait_for_timeout(300)
    m0=ev("S.movs.length")
    pg.locator('#view [data-act=estRendir][data-id=lav]').click();pg.wait_for_timeout(300)
    pg.locator('.ov button',has_text='Confirmar').last.click() if pg.locator('.ov button',has_text='Confirmar').count() else pg.locator('.ov .btn.gold').last.click()
    pg.wait_for_timeout(400)
    rr=ev("(()=>{const r=EST.D().rend.slice(-1)[0];return r?{cob:r.cob,com:r.com,canon:r.canon,neto:r.neto,pend:EST.D().cxo.filter(x=>x.loc==='lav'&&!x.rendido).length}:null})()")
    chk(rr and rr['com']==round(rr['cob']*0.10) and rr['canon']>0 and rr['pend']==0,'rendición: comisión 10 %%, canon + expensas y todo rendido %s'%rr)
    # ---- tarifas ----
    ev("go('esttar')");pg.wait_for_timeout(300);pg.fill('#ts-m','8');pg.wait_for_timeout(200)
    chk('$ 0' in pg.locator('#ts-r').inner_text(),'simulador de tarifas (8 min = tolerancia)')
    # ---- estética ----
    nar=ev("(()=>{let n=0;document.querySelectorAll('#side a.on,.btn.gold,#top *').forEach(e=>{const s=getComputedStyle(e);if(s.backgroundColor==='%s'||s.color==='%s')n++;});return n})()"%(NARANJA,NARANJA))
    chk(nar==0,'sin el naranja #FF841A')
    chk(ev("getComputedStyle(document.querySelector('#side')).backgroundColor")=='rgb(36, 34, 32)','barra lateral #242220 (Almacén RAVE)')
    # ---- celular ----
    pg.set_viewport_size({'width':390,'height':844})
    ov=[]
    for k in SCR+['inicio']:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("document.documentElement.scrollWidth")>392: ov.append(k)
    chk(not ov,'390 px sin desbordes %s'%ov)
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print('RESULTADO est1: %d/%d'%(sum(res),len(res)))
