# V27.57 · Diseño profesional en computadora: recorre TODAS las pantallas (1280 px)
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ids=ev("Object.keys(SCREENS).filter(id=>scrOk(id))");ver=[];tech=[];ov=[];top=[];n=0
    for i in ids:
        ev("go('%s')"%i);pg.wait_for_timeout(250)
        if ev("curScreen")!=i: continue
        n+=1
        if ev("[...document.querySelectorAll('#view *')].some(e=>e.offsetParent&&[...e.childNodes].some(c=>c.nodeType===3&&/\\[VERIFICAR/i.test(c.nodeValue)))"): ver.append(i)
        if ev("[...document.querySelectorAll('#view p,#view .warnbox,#view div.sm')].some(e=>e.offsetParent&&!e.closest('details:not([open]),table,label')&&/\\.sql\\b|SQL Editor|Edge Function/i.test(e.textContent))"): tech.append(i)
        if ev("document.documentElement.scrollWidth")>1282: ov.append(i)
        if ev("document.querySelector('#top').getBoundingClientRect().height")>80: top.append(i)
    chk(n>=40,'se recorrieron %s pantallas'%n)
    chk(not ver,'no se ven marcas internas [VERIFICAR] %s'%ver)
    chk(not tech,'las notas técnicas (.sql, Supabase…) no quedan a la vista del dueño %s'%tech)
    chk(not ov,'ninguna pantalla se corre para el costado %s'%ov)
    chk(not top,'la barra de arriba entra en una fila %s'%top)
    ev("go('legal')");pg.wait_for_timeout(300)
    chk(pg.locator('details.vbf[data-k^="ayuda"]').count()>=1,'las ayudas largas quedan plegadas en «ℹ️ Ayuda»')
    chk(pg.locator('#top a[href="#menu"]').get_attribute('aria-label')=='Ver menú público','los íconos de la barra tienen nombre para lectores de pantalla')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
