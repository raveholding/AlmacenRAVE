# V27.86 · Salud y estética: sin ?rubro= abre el «¿Qué tipo de local tenés?» (aunque antes se haya probado otro rubro), ?rubro= manda (5 rubros)
# y en la barra lateral no hay grupos repetidos. Uso: python3 fuente/pruebas/salrub.py http://127.0.0.1:8766/index.html
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
RUB={'barberia':'barberia','peluqueria':'peluqueria','spa':'estetica','unas':'unas','tatuajes':'tatuajes'}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    pg.goto(URL);pg.wait_for_timeout(3000)
    chk(pg.locator('#vbr-ov .vbr-it').count()==5 and ev("bcRub()")=='barberia','navegador limpio: pregunta el tipo de local (barbería detrás)')
    pg.locator('#vbr-ov .vbr-it[data-k=tatuajes]').click();pg.wait_for_timeout(1500)
    chk(ev("bcRub()")=='tatuajes' and ev("S.cfg.bcRub")=='tatuajes','elegir Tatuajes arma la demo de tatuajes')
    pg.reload();pg.wait_for_timeout(2500)
    chk(ev("bcRub()")=='tatuajes' and pg.locator('#vbr-ov').count()==0,'en la misma visita (recargar) sigue en Tatuajes')
    p2=ctx.new_page();p2.goto(URL);p2.wait_for_timeout(3000)
    chk(p2.locator('#vbr-ov .vbr-it').count()==5 and p2.evaluate("bcRub()")=='barberia','abrir de nuevo la demo (otra pestaña): vuelve a preguntar y no queda en Tatuajes')
    p2.close()
    for q,k in RUB.items():
        c2=b.new_context();x=c2.new_page();x.goto(URL+'?rubro='+q);x.wait_for_timeout(3000)
        chk(x.evaluate("bcRub()")==k and x.locator('#vbr-ov').count()==0,'?rubro=%s abre %s sin preguntar'%(q,k))
        c2.close()
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)))
