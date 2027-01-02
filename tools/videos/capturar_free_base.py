import sys;sys.path.insert(0,'/tmp/v2')
from cap import *
from lib import _fuente
import secrets,re
# Free: copia local del publicado, con datos inventados y sin salir a internet
def entrar(b):
    cx=b.new_context(viewport={'width':400,'height':820},device_scale_factor=2.25,has_touch=True,is_mobile=True,locale='es-AR',timezone_id='America/Argentina/Salta')
    cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    cx.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=CSS,headers={'Access-Control-Allow-Origin':'*'}));cx.route('**/fonts.gstatic.com/**',_fuente)
    g=cx.new_page();g.clock.install(time=HORA);g.goto('http://localhost:8078/index.html',wait_until='load');g.wait_for_timeout(2500)
    g.screenshot(path='/tmp/v2/s/fr_ini.jpg',**J)
    v=iter(['Almacén Don Luis','Luis','3870000000'])
    for e in g.locator('input:visible').all():
        if e.get_attribute('type')=='checkbox':e.check(force=True)
        else:
            x=next(v,None);x and e.fill(x)
    g.locator('button:visible',has_text='Continuar').first.click();g.wait_for_timeout(1200)
    k=secrets.token_urlsafe(10)+'A1'
    for e,x in zip(g.locator('input:visible').all(),['Luis','Ejemplo','luis@example.com','3870000000',k]):e.fill(x)
    g.locator('button:visible',has_text='Crear mi cuenta').click();g.wait_for_timeout(2000)
    for _ in range(8):
        x=g.locator('button:visible').filter(has_text=re.compile('Ya lo guard|Google o correo|Ahora no|Más tarde|Omitir',16))
        if not x.count():break
        x.first.click();g.wait_for_timeout(900)
    return g
