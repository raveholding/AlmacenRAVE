import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);p=abrir(b,'../../tmp/d2/mostrador',400,820,2.25,movil=True,tema='dark')
    p.evaluate("go('vender')");p.wait_for_timeout(600);n0=p.evaluate("S.sales.length");p.context.set_offline(True);p.wait_for_timeout(2500)
    p.evaluate("(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n.nodeValue.includes('(ejemplo)'))n.nodeValue=n.nodeValue.replace(/ ?\\(ejemplo\\)/g,'')})()")
    sh=lambda n:(p.wait_for_timeout(350),p.screenshot(path=f'/tmp/vd/s/sl{n}.jpg',**J))
    p.evaluate("(()=>{const e=document.querySelector('#view [data-act=padd]');window.scrollBy({top:e.getBoundingClientRect().top-420,behavior:'instant'})})()");sh('0')
    for i in range(3):p.evaluate("i=>[...document.querySelectorAll('#view [data-act=padd]')].filter(e=>e.offsetParent)[i].click()",i);p.wait_for_timeout(300)
    p.wait_for_timeout(3800);sh('1')
    p.evaluate("[...document.querySelectorAll('#view [data-act=cobrar]')].filter(e=>e.offsetParent).pop().click()");p.wait_for_timeout(900);p.evaluate("[...document.querySelectorAll('[data-act=rcvJusto]')].pop().click()");sh('2')
    p.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/CONFIRMAR COBRO/.test(e.innerText)).click()");p.wait_for_timeout(1500);sh('3')
    print('en línea',p.evaluate("navigator.onLine"),'ventas',n0,'->',p.evaluate("S.sales.length"),p.evaluate("JSON.stringify(S.sales.slice(-1)[0].total)"),p.evaluate("(document.querySelector('#top')||document.body).innerText.slice(0,300)"));b.close()
