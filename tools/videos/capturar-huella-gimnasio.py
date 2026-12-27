import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abrir(b,'vb-demo-gim.club',400,820,2.25,tema='dark',movil=True);er=[];p.on('pageerror',lambda e:er.append(str(e)))
    p.clock.run_for(4000) if False else p.wait_for_timeout(2500)
    print(p.evaluate("JSON.stringify(S.customers.filter(c=>c.huella).map(c=>[c.name,gm(c.id)&&gm(c.id).due,gStatus(c)]))"))
    p.evaluate("go('gacceso')");p.wait_for_timeout(500);p.screenshot(path='/tmp/vd/ac/u0.jpg',**J)
    p.evaluate("A.gKiosk()");p.wait_for_timeout(300);p.click('#g-kiosk [data-act=gHuella]');p.wait_for_timeout(400);p.screenshot(path='/tmp/vd/ac/u1.jpg',**J)
    n=p.evaluate("G().acc.length");ok=p.evaluate("S.customers.filter(c=>c.huella).findIndex(c=>gm(c.id)&&gm(c.id).due>=addDays(gT(),6)&&!gFrozen(gm(c.id)))");print('ok idx',ok)
    p.locator('[data-i="%d"]'%max(ok,0)).click();p.wait_for_timeout(500)
    print(n,p.evaluate("G().acc.length"),p.evaluate("JSON.stringify(G().acc.slice(-1)[0])"));p.screenshot(path='/tmp/vd/ac/u2.jpg',**J)
    p.evaluate("(()=>{const k=document.querySelector('#g-kiosk');[...k.querySelectorAll('button')].filter(b=>/Simular|Salir/.test(b.textContent)).forEach(b=>b.style.display='none');k.querySelectorAll('.tag').forEach(e=>e.style.display='none');[...k.querySelectorAll('img')].slice(1).filter(e=>e.offsetWidth>90).forEach(e=>e.style.visibility='hidden');S.customers.forEach(c=>{if(c.birth&&c.birth.slice(5)===gT().slice(5))c.birth='1995-03-10'});document.activeElement.blur()})()");p.screenshot(path='/tmp/vd/s/gyhue.jpg',**J)
    p.click('#g-kiosk [data-act=gHuella]');p.locator('[data-i="2"]').click();p.wait_for_timeout(400);p.evaluate('document.activeElement.blur()');p.screenshot(path='/tmp/vd/s/gyhux.jpg',**J);print(p.evaluate('JSON.stringify(G().acc.slice(-1)[0])'))
    p.click('#g-kiosk [data-act=gHuella]');p.click('[data-nada]');p.wait_for_timeout(300);print(p.evaluate("document.querySelector('#g-kres').innerText"))
    p.evaluate("A.gKclose()");p.evaluate("A.gFicha({dataset:{id:S.customers.find(c=>!c.huella&&gm(c.id)).id}})");p.wait_for_timeout(500);p.screenshot(path='/tmp/vd/ac/u3.jpg',**J)
    p.evaluate("document.querySelector('#modal-root [data-act=huEnrolar]').click()");p.wait_for_timeout(300);print(p.evaluate("document.querySelector('#modal-root').innerText.slice(0,120)"));print('errores',er)
    b.close()
