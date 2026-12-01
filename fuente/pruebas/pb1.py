# V27.58 · Vender: sin hueco entre la barra de arriba, la de cobro (F1…F12) y la de búsqueda, en varios anchos
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w,h in [(1920,1000),(1280,800),(1100,700),(1024,700)]:
        pg=b.new_page(viewport={'width':w,'height':h});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
        ev("go('caja')");pg.wait_for_timeout(300)
        if pg.locator('#ap').count(): pg.fill('#ap','1000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(300)
        ev("go('vender')");pg.wait_for_timeout(500);pg.fill('#psearch','a');pg.wait_for_timeout(400);ev("window.scrollTo(0,600)");pg.wait_for_timeout(300)
        r=ev("(()=>{const t=document.querySelector('#top').getBoundingClientRect(),f=document.querySelector('#fbar'),s=document.querySelector('.pos3-stk');const fr=f?f.getBoundingClientRect():null;return [Math.round(t.bottom),fr?Math.round(fr.top):null,fr?Math.round(fr.bottom):Math.round(t.bottom),s?Math.round(s.getBoundingClientRect().top):null]})()")
        ok=(r[1] is None or abs(r[0]-r[1])<=2) and (r[3] is None or abs(r[2]-r[3])<=2)
        chk(ok,'%s px: barras pegadas sin hueco (arriba termina %s · cobro %s–%s · búsqueda %s)'%(w,r[0],r[1],r[2],r[3]))
        if w==1280: chk(pg.locator('#es-btn').count()==0,'en computadora sin cámara compatible no aparece «Escanear» (se usa el lector USB)')
        pg.close()
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
