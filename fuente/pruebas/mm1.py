# V27.51 · Mermas y devoluciones: «Cargar merma» desde la pantalla, contadores en 0 ocultos y tarjetas en celular
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':390,'height':844});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("go('mermas')");pg.wait_for_timeout(400)
    chk(pg.locator('[data-act=mmNew]').count()==1,'botón «Cargar merma» en la pantalla')
    z=ev("[...document.querySelectorAll('.mm2 .grid.g4>.card.kpi.mm-zero')].every(k=>getComputedStyle(k).display==='none')");chk(z,'en celular los contadores en 0 no ocupan lugar')
    w=ev("document.documentElement.scrollWidth");chk(w<=392,'sin desborde horizontal a 390 px (%s)'%w)
    vis=ev("(()=>{const td=document.querySelector('table.vbc td[data-l=\"Pérdida\"]');if(!td)return 'sin columna';const r=td.getBoundingClientRect();return r.right<=391&&r.width>0})()")
    chk(vis is True or vis=='sin columna','la pérdida de cada merma queda a la vista (%s)'%vis)
    p0=ev("(()=>{const p=S.products.find(x=>x.active&&!x.archived&&x.unit==='u'&&!isKit(x)&&x.stock>3);return [p.id,p.name,p.stock]})()")
    n0=ev("mermasL().length")
    pg.click('[data-act=mmNew]');pg.wait_for_timeout(200);pg.fill('#mm-q',p0[1][:12]);pg.wait_for_timeout(400)
    chk(pg.locator('.mm-it').count()>=1,'buscar el artículo muestra resultados')
    pg.locator('.mm-it[data-id="%s"]'%p0[0]).first.click() if pg.locator('.mm-it[data-id="%s"]'%p0[0]).count() else pg.locator('.mm-it').first.click()
    pg.wait_for_timeout(400)
    chk(pg.locator('#aj-d').count()==1 and (pg.locator('#aj-t').count()==0 or ev("document.getElementById('aj-t').value")=='rotura'),'se abre el ajuste con «rotura» elegido')
    pg.fill('#aj-d','1');pg.fill('#aj-m','Se cayó al reponer');pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(400)
    chk(ev("mermasL().length")==n0+1,'la merma queda registrada')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
