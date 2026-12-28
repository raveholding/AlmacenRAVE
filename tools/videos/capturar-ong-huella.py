import sys;sys.path.insert(0,'/tmp')
from on2 import ong
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);p=ong(b,2.25)
    p.evaluate("location.hash='#dispensar'");p.wait_for_timeout(700);p.evaluate("[...document.querySelectorAll('button')].find(e=>/Identificar paciente con huella/.test(e.innerText)).click()");p.wait_for_timeout(500);p.evaluate("[...document.querySelectorAll('button')].find(e=>/Leer huella/.test(e.innerText)).click()");p.wait_for_timeout(600);p.evaluate("(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())n.nodeValue=n.nodeValue.replace(/ · Dolor crónico/,'')})()");p.screenshot(path='/tmp/vd/s/ond3.jpg',**J);p.wait_for_timeout(2200);p.screenshot(path='/tmp/vd/s/ond4.jpg',**J)
    p.evaluate("location.hash='#cultivo'");p.wait_for_timeout(600);p.evaluate("[...document.querySelectorAll('button,a')].find(e=>/^Trazabilidad$/.test(e.innerText.trim()))?.click()");p.wait_for_timeout(600);p.evaluate("window.scrollBy(0,430);document.scrollingElement.scrollTop+=0;[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+200&&/auto|scroll/.test(getComputedStyle(e).overflowY)).forEach(e=>e.scrollTop=430)");p.wait_for_timeout(400);p.screenshot(path='/tmp/vd/s/onc2.jpg',**J);b.close()
