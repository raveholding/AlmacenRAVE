# V27.53 · Recorre TODAS las pantallas en un celular (390 px): sin desborde horizontal, sin tablas cortadas y sin errores
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':390,'height':844});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ids=ev("Object.keys(SCREENS).filter(id=>scrOk(id))");ov=[];cut=[];n=0
    for i in ids:
        ev("go('%s')"%i);pg.wait_for_timeout(250)
        if ev("curScreen")!=i: continue
        n+=1
        if ev("document.documentElement.scrollWidth")>392: ov.append(i)
        if ev("[...document.querySelectorAll('#view table')].some(t=>{const r=t.getBoundingClientRect();return r.width>0&&t.scrollWidth>(t.closest('.tw')||t.parentElement).clientWidth+4})"): cut.append(i)
    chk(n>=20,'se recorrieron %s pantallas'%n)
    chk(not ov,'ninguna pantalla se corre para el costado %s'%ov)
    chk(not cut,'ninguna tabla queda cortada %s'%cut)
    chk(pg.locator('#top #as-open').count()==0 or ev("document.querySelector('#top').scrollWidth<=document.querySelector('#top').clientWidth+2"),'la barra de arriba entra completa')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
