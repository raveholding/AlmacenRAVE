import datetime
HORA=datetime.datetime(2026,12,26,18,42,tzinfo=datetime.timezone(datetime.timedelta(hours=-3)))
X="document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())"
SACAR="#vbs-fab,#vbg-pill,#vbc-fab,.vbd-mini,.vbd-item,#toast,.toast,.pw-fab,#wfab{display:none!important}*{caret-color:transparent!important}"
# Las tipografías se sirven como si vinieran de fonts.gstatic.com: la política de seguridad de las demos no acepta fuentes incrustadas.
FN='/tmp/fn/node_modules/@fontsource/'
def css():
    return ''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(https://fonts.gstatic.com/{f}/{w}.woff2) format('woff2')}}"
        for f,n,W in(('playfair-display','Playfair Display',(700,800)),('plus-jakarta-sans','Plus Jakarta Sans',(400,500,600,700,800)),('poppins','Poppins',(400,500,600,700,800)),('bebas-neue','Bebas Neue',(400,))) for w in W)
def _fuente(r):
    f,w=r.request.url.split('/')[-2:];w=w.split('.')[0];r.fulfill(status=200,content_type='font/woff2',body=open(f'{FN}{f}/files/{f}-latin-{w}-normal.woff2','rb').read(),headers={'Access-Control-Allow-Origin':'*'})
CSS=css()
def abrir(b,d,w,h,s,tema='light',movil=False,entrar=True,arch='index.html#acceso'):
    cx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s,has_touch=movil,is_mobile=movil,locale='es-AR',timezone_id='America/Argentina/Salta')
    cx.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=CSS,headers={'Access-Control-Allow-Origin':'*'}))
    cx.route('**/fonts.gstatic.com/**',_fuente)
    p=cx.new_page();p.clock.install(time=HORA);p.goto((__import__('os').environ.get('BASE') or 'file:///home/claude/../../tmp/d2')+'/'+d.split('/')[-1]+'/'+arch,wait_until='domcontentloaded');p.wait_for_timeout(2800);p.evaluate(X)
    if entrar:
        if 'rubro=' in arch:p.evaluate("location.hash='#acceso'");p.wait_for_timeout(1200)
        p.evaluate("document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2500);p.evaluate(X)
        p.evaluate(f"document.documentElement.dataset.theme='{tema}'")
    p.add_style_tag(content=SACAR);p.wait_for_timeout(500);return p
