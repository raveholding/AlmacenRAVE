# Almacén RAVE · «Armá tu evento»: calculador real (index.html de la tienda) con las reglas y precios publicados el 31/12/2026.
import sys,json;sys.path.insert(0,'/home/claude/almacenrave/tools/videos')
import lib
from playwright.sync_api import sync_playwright
R={"durs": {"3": 1, "5": 1.35, "6": 1.7}, "ninos": 0.5, "tipos": {"comida": {"beb": 0.9, "com": 1}, "fiesta": {"beb": 1.4, "com": 0.7}, "picada": {"beb": 1, "com": 0.8}}, "margen": 10, "items": [{"g": "com", "k": "e1", "w": 1, "pp": 0.375, "cat": "Pizzas, empanadas y s\u00e1ndwiches", "pid": "mv62weiouxzxv7", "veg": True, "mult": 1, "tacc": False, "hielo": False}, {"g": "com", "k": "e2", "w": 1, "pp": 0.3333333333333333, "cat": "Pizzas, empanadas y s\u00e1ndwiches", "pid": "mv62weiqyqgkjj", "veg": False, "mult": 1, "tacc": False, "hielo": False}, {"g": "com", "k": "e5", "w": 0.5, "pp": 0.25, "cat": "Tablas y picadas", "pid": "mvsa3npwutk6by", "veg": True, "mult": 1, "tacc": True, "hielo": False}, {"g": "com", "k": "e7", "w": 1, "pp": 0.125, "cat": "Platos calientes", "pid": "mv62weirzjrjkb", "veg": True, "mult": 1, "tacc": False, "hielo": False}, {"g": "sin", "k": "e9", "w": 1, "pp": 1.695, "cat": "Gaseosas, aguas y jugos", "pid": "mv62weiqnxneic", "veg": False, "mult": 1, "tacc": True, "hielo": False}, {"g": "sin", "k": "e10", "w": 0.6, "pp": 0.156, "cat": "Gaseosas, aguas y jugos", "pid": "mv62weipwxguwh", "veg": False, "mult": 1, "tacc": True, "hielo": False}, {"g": "alc", "k": "e11", "w": 1, "pp": 1.105, "cat": "Cerveza", "pid": "mv62weiqn0ohon", "veg": False, "mult": 1, "tacc": True, "hielo": False}, {"g": "alc", "k": "e12", "w": 0.8, "pp": 0.333, "cat": "Vino", "pid": "mv62weipcp4x4d", "veg": False, "mult": 1, "tacc": True, "hielo": False}, {"g": "alc", "k": "e13", "w": 0.6, "pp": 0.12, "cat": "Tragos y aperitivos", "pid": "promo-8", "veg": False, "mult": 1, "tacc": True, "hielo": False}]}
C=[{"id": "mv62weipcp4x4d", "nom": "BALBO TINTO CAJA 6 UND", "sub": "", "precio": 21000}, {"id": "promo-8", "nom": "Fernet 1882 + Coca-Cola", "sub": "750 ml + 3 lt", "precio": 16000}, {"id": "mvsa3npwutk6by", "nom": "Pehuamar papas chimichurri 80 G", "sub": "", "precio": 3000}, {"id": "mv62weiqn0ohon", "nom": "CERVEZA PACENA 430 MLT - 2 X $ 7.500", "sub": "", "precio": 4000}, {"id": "mv62weiqyqgkjj", "nom": "EMPANADAS CARNE X 1 DOCENA", "sub": "", "precio": 8000}, {"id": "mv62weirzjrjkb", "nom": "TARTA DE CHOCLO", "sub": "", "precio": 8000}, {"id": "mv62weiqnxneic", "nom": "LATA COCA COLA 354 MLT", "sub": "", "precio": 2500}, {"id": "mv62weiouxzxv7", "nom": "PIZZA PARA HORNEAR MUZARELLA X 1", "sub": "", "precio": 6000}, {"id": "mv62weipwxguwh", "nom": "CUNNINGTON AGUA TONICA 2.25LT", "sub": "", "precio": 3000}]
J=dict(type='jpeg',quality=94);T={}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    cx=b.new_context(viewport={'width':400,'height':820},device_scale_factor=2.25,has_touch=True,is_mobile=True,locale='es-AR',timezone_id='America/Argentina/Salta')
    cx.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=lib.CSS,headers={'Access-Control-Allow-Origin':'*'}));cx.route('**/fonts.gstatic.com/**',lib._fuente)
    p=cx.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:150]));p.goto('file:///home/claude/almacenrave/index.html',wait_until='domcontentloaded');p.wait_for_timeout(5000)
    p.evaluate("([R,C])=>{const s=RAVE_API.site();RAVE_EV.rules=()=>R;const o=RAVE_API.catalog;RAVE_API.catalog=()=>({...o(),productos:C})}",[R,C])
    f=[f for f in p.frames if f.name=='pubframe' or f!=p.main_frame][0]
    f.evaluate("()=>{window.RAVE_WA='5493874574892';const a=document.querySelector('#age-gate');a&&a.remove();RAVE_EV_OPEN()}");p.wait_for_timeout(800)
    def sh(n,tap=None):
        p.wait_for_timeout(250)
        if tap:
            q=f.locator(tap).first.bounding_box();T[n]=[round((q['x']+q['width']/2)/400,3),round((q['y']+q['height']/2)/820,3)] if q else None
        p.screenshot(path='/tmp/vd/s/ev'+n+'.jpg',**J)
    f.fill('#evp-ad','15');sh('g0','[data-ev=p][data-f=ni]')
    f.evaluate("()=>{}")
    for i in range(5):f.locator('[data-ev=p][data-f=ni]').click()
    sh('g1','[data-ev=next]');f.locator('[data-ev=next]').click()
    sh('t0','[data-ev=tipo][data-v=comida]');f.locator('[data-ev=tipo][data-v=comida]').click();sh('t1','[data-ev=next]');f.locator('[data-ev=next]').click()
    sh('q0','[data-ev=grp][data-v=alc]');f.locator('[data-ev=grp][data-v=alc]').click();sh('q1','[data-ev=next]');f.locator('[data-ev=next]').click()
    sh('p0');print(f.inner_text('.ev-w'),f.inner_text('#ev-live'))
    f.evaluate("()=>{const x=document.querySelector('.ev-bd');x.scrollTop=9999}");sh('p1','[data-ev=wa]');sh('p2','[data-ev=cart]')
    f.locator('[data-ev=cart]').click();p.wait_for_timeout(600);sh('c0')
    json.dump(T,open('/tmp/vd/ev.json','w'));print(T);b.close()
