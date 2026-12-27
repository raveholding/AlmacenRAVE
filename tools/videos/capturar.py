import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
import json,time
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True);J=dict(type='jpeg',quality=93)
    def sh(n):p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    p.evaluate("go('vender')");p.wait_for_timeout(800);sh('pos0')
    p.evaluate("[...document.querySelectorAll('#view [data-act=padd]')].find(x=>x.innerText.includes('Entraña')).click()")
    t0=time.time();L=[]
    for i in range(40):
        sh(f'bal{i:02d}');L.append(round(time.time()-t0,2));
        if L[-1]>5:break
    print('balanza',len(L),L[-1]);p.wait_for_timeout(600);sh('ticket')
    p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>/^Total$/.test(e.textContent.trim())&&e.offsetParent);e&&e.scrollIntoView({block:'center'})})()");p.wait_for_timeout(400);sh('total')
    # sin internet: venta real con la red cortada
    p.context.set_offline(True);p.evaluate("window.dispatchEvent(new Event('offline'))");p.wait_for_timeout(500);sh('off0')
    print('online?',p.evaluate("navigator.onLine"))
    p.evaluate("[...document.querySelectorAll('#view [data-act=cobrar]')].filter(e=>e.offsetParent).pop().click()");p.wait_for_timeout(1500);sh('off1')
    q="[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&!e.closest('#side,#view,#top,#vb-tab')).map(e=>(e.dataset.act||e.id)+':'+e.innerText.trim().slice(0,24)).join(' | ')"
    print(p.evaluate(q));p.keyboard.press('Escape');p.wait_for_timeout(500);print('ventas',p.evaluate("(()=>{try{return S.sales.length+' '+S.sales.slice(-1)[0].total}catch(e){return String(e)}})()"));p.context.set_offline(False)
    p.close()
    p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True)
    p.evaluate("document.querySelector('#top [data-act=uxBell]').click()");p.wait_for_timeout(900);sh('avisos')
    p.evaluate("[...document.querySelectorAll('[data-act=asisTab]')][0].click()");p.wait_for_timeout(500);sh('as0')
    p.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=asisDecir]')].find(e=>/vendimos hoy/.test(e.innerText));e.click()})()");p.wait_for_timeout(1800);sh('as1')
    p.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=asisDecir]')].find(e=>/hay que pedir/.test(e.innerText));e.click()})()");p.wait_for_timeout(1800);sh('as2')
    p.evaluate("document.querySelector('[data-act=asClose]').click();go('clientes')");p.wait_for_timeout(800);p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>/Parrilla El Gaucho/.test(e.textContent)&&e.children.length===0);const y=e.getBoundingClientRect().top;window.scrollBy(0,y-150)})()");p.wait_for_timeout(500);sh('cli')
    p.evaluate("go('fidel')");p.wait_for_timeout(300);p.evaluate("(()=>{const f=[...document.querySelectorAll('.ux-tabs a')].find(e=>/Sellos/.test(e.innerText));f&&f.click()})()");p.wait_for_timeout(600);p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>/^Tarjeta modelo del negocio/.test(e.textContent.trim())&&e.children.length===0);e&&(e.click(),e.scrollIntoView({block:'start'}),window.scrollBy(0,-90))})()");p.wait_for_timeout(900);sh('sello')
    b.close()
