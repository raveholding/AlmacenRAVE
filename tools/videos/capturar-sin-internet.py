import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True)
    p.evaluate("go('vender')");p.wait_for_timeout(600);n0=p.evaluate("S.sales.length")
    p.evaluate("[...document.querySelectorAll('#view [data-act=padd]')].find(x=>x.innerText.includes('Entraña')).click()");p.wait_for_timeout(4300)
    p.context.set_offline(True);p.wait_for_timeout(300)
    p.evaluate("[...document.querySelectorAll('#view [data-act=cobrar]')].filter(e=>e.offsetParent).pop().click()");p.wait_for_timeout(900)
    p.evaluate("[...document.querySelectorAll('[data-act=rcvJusto]')].pop().click()");p.wait_for_timeout(400);p.screenshot(path='s/cob.jpg',type='jpeg',quality=93)
    p.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/CONFIRMAR COBRO/.test(e.innerText)).click()");p.wait_for_timeout(1500)
    print('online',p.evaluate("navigator.onLine"),'ventas',n0,'->',p.evaluate("S.sales.length"));p.screenshot(path='s/ok.jpg',type='jpeg',quality=93);b.close()
