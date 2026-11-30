# V27.47 · Datos fiscales, QR de Data Fiscal (ARCA) y botón de arrepentimiento en el pie de la tienda
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/out_cliente.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900})
    pg=ctx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(500)
    ev("go('legal')");pg.wait_for_timeout(500)
    chk(pg.locator('#fis-card').count()==1,'Legal y cumplimiento muestra «Datos fiscales del sitio»')
    pg.fill('#fis-rs','Almacén Prueba S.R.L.');pg.fill('#fis-cuit','20-12345678-0');pg.click('[data-act=fisSave]');pg.wait_for_timeout(300)
    chk(ev("S.tenant.cuit")!='20123456780','un CUIT con dígito verificador malo no se guarda')
    pg.fill('#fis-cuit','20-12345678-6');pg.fill('#fis-df','https://evil.example.com/qr');pg.click('[data-act=fisSave]');pg.wait_for_timeout(300)
    chk(ev("(S.cfg.fiscal||{}).df||''")=='','un enlace que no es de ARCA no se guarda')
    pg.fill('#fis-df','https://servicios1.afip.gob.ar/clavefiscal/qr/response.aspx?qr=PRUEBA123');pg.fill('#fis-mail','hola@prueba.com');pg.fill('#fis-tel','11 5555-0000')
    pg.click('[data-act=fisSave]');pg.wait_for_timeout(500)
    f=ev("pubFiscal()")
    chk(f['cuit']=='20-12345678-6' and f['razon']=='Almacén Prueba S.R.L.' and '<svg' in f['qr'],'se publica razón social, CUIT con guiones y el QR (%s)'%f['cuit'])
    pg.wait_for_timeout(2500)
    m=ctx.new_page();m.set_viewport_size({'width':390,'height':844});m.on('pageerror',lambda e:errs.append(str(e)[:200]))
    m.goto(URL);m.wait_for_timeout(2500)
    fr=m.frame(name='pubframe') or [f for f in m.frames if f!=m.main_frame][0]
    if fr.locator('#age-gate.open').count(): fr.locator('#ag-yes').click();m.wait_for_timeout(400)
    t=fr.locator('footer.v3-foot').inner_text() if fr.locator('footer.v3-foot').count() else ''
    chk('Almacén Prueba S.R.L.' in t and 'CUIT 20-12345678-6' in t and 'hola@prueba.com' in t,'el pie muestra razón social, CUIT y contacto')
    chk(fr.locator('footer.v3-foot .v3-df svg').count()==1 and 'afip.gob.ar' in (fr.locator('footer.v3-foot .v3-df').get_attribute('href') or ''),'el pie muestra el QR de Data Fiscal enlazado a ARCA')
    chk(fr.locator('[data-v3=arrepgo]').count()==1 and '10 días' in t,'el pie tiene el botón de arrepentimiento con los 10 días')
    w=fr.evaluate("document.documentElement.scrollWidth");chk(w<=392,'sin desborde horizontal a 390 px (%s)'%w)
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
