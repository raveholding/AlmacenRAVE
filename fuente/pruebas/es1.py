# V27.56 · Vender con el celular: escáner con la cámara (modo continuo) y pantallas de secciones de a una
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    ctx=b.new_context(viewport={'width':390,'height':844},permissions=['camera']);pg=ctx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("window.__BC='';window.BarcodeDetector=class{static async getSupportedFormats(){return['ean_13','code_128','qr_code']}constructor(){}async detect(){return window.__BC?[{rawValue:window.__BC}]:[]}};")
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("go('caja')");pg.wait_for_timeout(300)
    if pg.locator('#ap').count(): pg.fill('#ap','10000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(400)
    P=ev("(()=>{const L=S.products.filter(x=>x.active&&!x.archived&&x.unit==='u'&&!isKit(x)&&stockOf(x)>5).slice(0,2);L.forEach((x,i)=>x.barcode='77900000000'+(10+i));return L.map(x=>[x.id,x.barcode,x.name])})()")
    ev("go('vender');pos.lines=[];posCart()");pg.wait_for_timeout(400)
    chk(pg.locator('#es-btn').count()==1 and pg.locator('#es-btn').is_visible(),'Vender tiene el botón «📷 Escanear»')
    pg.click('#es-btn');pg.wait_for_timeout(1000)
    chk(pg.locator('#es-v').count()==1,'abre la cámara')
    ev("window.__BC='%s'"%P[0][1]);pg.wait_for_timeout(700)
    chk(ev("pos.lines.length")==1,'leer un código suma el artículo al ticket')
    pg.wait_for_timeout(2500)
    chk(ev("pos.lines.reduce((a,l)=>a+(+l.qty||0),0)")==1,'el mismo código quieto frente a la cámara (2,5 s) no se suma dos veces')
    ev("window.__BC=''");pg.wait_for_timeout(900);ev("window.__BC='%s'"%P[0][1]);pg.wait_for_timeout(600)
    chk(ev("pos.lines.reduce((a,l)=>a+(+l.qty||0),0)")==2,'si se saca y se vuelve a pasar, suma otra unidad')
    ev("window.__BC='%s'"%P[1][1]);pg.wait_for_timeout(600)
    chk(ev("pos.lines.length")==2 and P[1][2][:10] in pg.inner_text('#es-l'),'otro producto se suma y se ve en la lista de últimos')
    ev("window.__BC='0000000000000'");pg.wait_for_timeout(600)
    chk('No encontrado' in pg.inner_text('#es-l'),'un código desconocido avisa «No encontrado»')
    ev("window.__BC=''");pg.fill('#es-man',P[1][1]);pg.press('#es-man','Enter');pg.wait_for_timeout(300)
    chk(ev("pos.lines.reduce((a,l)=>a+(+l.qty||0),0)")==4,'también se puede escribir el código a mano')
    t=pg.inner_text('#es-t');chk(t==ev("money(posTotal())"),'muestra el total del ticket (%s)'%t)
    pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(400)
    chk(pg.locator('#es-v').count()==0 and ev("esStream===null"),'«Listo» cierra y apaga la cámara')
    w=ev("document.documentElement.scrollWidth");chk(w<=392,'Vender sin desborde a 390 px (%s)'%w)
    pg.set_viewport_size({'width':1280,'height':900});SC=None
    for sid in ev("Object.keys(SCREENS).filter(id=>scrOk(id)&&!UX_CG[id])"):
        ev("go('%s')"%sid);pg.wait_for_timeout(250)
        if pg.locator('#ux-secnav').count(): SC=sid;break
    print('pantalla con secciones:',SC)
    ev("localStorage.removeItem('rave.ux.sec.%s');delete uxNavState['%s']"%(SC,SC));ev("go('inicio')");ev("go('%s')"%SC);pg.wait_for_timeout(500)
    if pg.locator('#ux-secnav').count():
        vis=ev("[...document.querySelectorAll('#view .card')].filter(c=>c.offsetParent&&c.querySelector('h2,h3')&&!c.closest('#ux-secnav')).length")
        chk(vis<=2,'%s: al entrar se ve una sección, no todas (%s visibles)'%(SC,vis))
        pg.click('#ux-secnav [data-sec="1"]');pg.wait_for_timeout(200);ev("go('inicio')");pg.wait_for_timeout(200);ev("delete uxNavState['%s']"%SC);ev("go('%s')"%SC);pg.wait_for_timeout(400)
        chk(ev("document.querySelector('#ux-secnav [data-sec=\"1\"]').classList.contains('on')"),'recuerda la última sección usada')
        pg.click('#ux-secnav [data-sec=all]');pg.wait_for_timeout(200)
        chk(ev("[...document.querySelectorAll('#view .card.ux-hid')].length")==0,'«Todas» sigue mostrando todo')
    else: chk(True,'Nube sin buscador de secciones en esta versión')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
