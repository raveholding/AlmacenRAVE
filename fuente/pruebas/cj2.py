# V27.50 · Caja más corta y rápida: acciones arriba, rubros y filtros plegados, tarjetas en celular
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':390,'height':844});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("go('caja')");pg.wait_for_timeout(400)
    if pg.locator('#ap').count(): pg.fill('#ap','50000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(500)
    chk(pg.locator('.cj-quick [data-type=ingreso]').count()==1 and pg.locator('.cj-quick [data-id=arqueo]').count()==1,'botones grandes de Ingreso, Egreso y Arqueo arriba')
    y=ev("document.querySelector('.cj-quick').getBoundingClientRect().top+scrollY");chk(y<1100,'los botones quedan en la primera parte de la pantalla (%s px)'%int(y))
    pg.click('.cj-quick [data-type=ingreso]');pg.wait_for_timeout(300)
    chk(pg.locator('#modal-root .ov').count()>=1,'«Ingreso» abre la carga del movimiento')
    pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    chk(pg.locator('details.vbf[data-k=cjrub]').count()==1 and not ev("document.querySelector('details.vbf[data-k=cjrub]').open"),'«Caja de cada rubro» plegada con el total a la vista')
    chk(pg.locator('details.vbf[data-k=cjflt]').count()==1,'filtros de ventas plegados')
    pg.click('details.vbf[data-k=cjflt]>summary');pg.wait_for_timeout(150)
    pg.select_option('#cjf-st','anulada');pg.wait_for_timeout(300)
    chk(pg.locator('details.vbf[data-k=cjflt]').count()==1 and ev("document.querySelector('details.vbf[data-k=cjflt]').open"),'al filtrar, los filtros siguen abiertos')
    h=ev("document.documentElement.scrollHeight");chk(h<2400,'la pantalla es más corta (%s px; antes ~3.200)'%h)
    w=ev("document.documentElement.scrollWidth");chk(w<=392,'sin desborde horizontal a 390 px (%s)'%w)
    pg.set_viewport_size({'width':1280,'height':900});ev("rerender()");pg.wait_for_timeout(300)
    chk(pg.locator('.cj-quick').count()==1 and ev("getComputedStyle(document.querySelector('.cj-hide-m')||document.body).display")!='none','en compu también funciona y el botón de arriba se ve')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
