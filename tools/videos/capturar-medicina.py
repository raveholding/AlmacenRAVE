import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=90);FIN="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    p=abrir(b,'../../tmp/d2/medicina',400,820,2.25,movil=True,arch='index.html?rubro=odonto');p.evaluate("[...document.querySelectorAll('button')].filter(e=>/^Entendido$/.test(e.innerText.trim())).forEach(e=>e.click())")
    sh=lambda n:p.screenshot(path=f'/tmp/vd/s/me{n}.jpg',**J)
    for s in ['inicio','mdsala','mdhce','mdplan','mdcob','mdliq','mddash','mdvoz']:p.evaluate("s=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());go(s)}",s);p.wait_for_timeout(700);sh(s)
    print(p.evaluate("document.querySelector('#view').innerText.slice(0,900)"));print(p.evaluate("Object.keys(window).filter(k=>/^MDV|voz|MDA/i.test(k)).join()+' '+Object.keys(A).filter(k=>/^mv|^md/.test(k)).join()"))
    b.close()
