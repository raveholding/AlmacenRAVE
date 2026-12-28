import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    def ini(d,scr,ac=False):
        p=abrir(b,'../../tmp/d2/'+d,400,820,2.25,movil=True)
        if ac:
            p.evaluate("vbRubroElegir&&vbRubroElegir()") if p.evaluate("typeof vbRubroElegir==='function'") else None
        p.evaluate("s=>go(s)",scr);p.wait_for_timeout(500);p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500);return p
    def di(p,t):p.evaluate("t=>asRun(t,'voice')",t);p.wait_for_timeout(800);return p.evaluate("AS.log.slice(-1)[0].t")
    p=ini('gimnasio','gsocios');sh(p,'gya0');r=di(p,'¿Quién no viene hace 10 días?');print(r);sh(p,'gya1');n=r.split('• ')[1].split(' ')[0];print(n,di(p,'Escribile a '+r.split('• ')[1].split(' ·')[0]));sh(p,'gya2');p.context.close()
    p=ini('carniceria','precios');sh(p,'caa0');print(di(p,'Subí el asado de tira un 10 por ciento'));sh(p,'caa1');print(di(p,'Sí'));sh(p,'caa2');p.context.close()
    b.close()
