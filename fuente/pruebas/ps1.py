# V27.55 · Historial de precios por artículo y pantallas largas en secciones plegables (celular)
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':390,'height':844});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("(()=>{const c=giCfg();['price_hist','price_bulk','kiosk'].forEach(k=>c[k]=true);save();})()");ev("go('precios')");pg.wait_for_timeout(400)
    n=pg.locator('.gh-it').count();arts=ev("new Set(giLog().map(e=>e.pid||e.name)).size")
    chk(n>0 and n==min(arts,120),'una tarjeta por artículo (%s de %s artículos)'%(n,arts))
    pg.fill('#gi-hq','fernet');pg.wait_for_timeout(300)
    chk(pg.locator('.gh-it').count()>=1 and all('ernet' in t for t in pg.locator('.gh-it .gh-h b').all_inner_texts()),'el filtro sigue funcionando')
    pg.click('[data-act=giHistMode][data-m=all]');pg.wait_for_timeout(300)
    chk(pg.locator('#gi-hbox table').count()>=1,'«Todos los cambios» muestra la lista completa')
    pg.click('[data-act=giHistMode][data-m=art]');pg.wait_for_timeout(200)
    for s,k in [('fidel','Sumar sello'),('legal','Datos fiscales'),('integ',''),('menuadmin','')]:
        ev("go('%s')"%s);pg.wait_for_timeout(400)
        a=pg.locator('details.vb-acc').count();op=ev("[...document.querySelectorAll('details.vb-acc')].filter(d=>d.open).length")
        chk(a>=3 and op==1,'%s: en secciones plegables (%s secciones, 1 abierta)'%(s,a))
    ev("go('legal')");pg.wait_for_timeout(300)
    chk(pg.locator('#fis-rs').count()==1 and pg.locator('#fis-rs').is_visible(),'Legal: los datos fiscales siguen a mano')
    pg.set_viewport_size({'width':1280,'height':900});ev("rerender()");pg.wait_for_timeout(300)
    chk(pg.locator('details.vb-acc').count()==0,'en computadora las pantallas se ven completas como antes')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
