import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
SC=float(sys.argv[1]) if len(sys.argv)>1 else 2.25
CSS='*:focus,*:focus-visible{outline:0!important}'
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'],env={**__import__('os').environ,'LANG':'es_AR.UTF-8','LANGUAGE':'es_AR'})
    p=abrir(b,'vb-demo-gim.club',400,820,SC,tema='dark',movil=True)
    def sh(n,q=p):
        q.wait_for_timeout(500);q.evaluate("document.activeElement&&document.activeElement.blur()");q.add_style_tag(content=CSS);q.wait_for_timeout(150);q.screenshot(path=f'/tmp/vd/s/gy{n}.jpg',**J)
    top=lambda sel,off=80:p.evaluate("([s,o])=>{const e=document.querySelector(s);if(e)window.scrollBy(0,e.getBoundingClientRect().top-o);return !!e}",[sel,off])
    p.evaluate("go('gdash')");p.wait_for_timeout(500);sh('dash')
    print(top('#view [data-act=gDf]',140));sh('cont')
    print(p.evaluate("(()=>{const e=[...document.querySelectorAll('#view [data-act=gDf]')].find(e=>/Ausente/.test(e.textContent));e.click();return e.textContent})()"));p.wait_for_timeout(400);top('#view [data-act=gDf]',140);sh('aus')
    print(p.evaluate("(()=>{const e=document.querySelector('#view [data-act=gWaSent]');return e.outerHTML.slice(0,200)+decodeURIComponent(e.dataset.href||'')})()"))
    p.evaluate("go('gsocios')");p.wait_for_timeout(400);top('#view [data-act=gPay]',420);sh('soc')
    p.evaluate("go('gclases')");p.wait_for_timeout(400);sh('cla')
    p.evaluate("go('grutinas')");p.wait_for_timeout(400);top('#view [data-act=gRtEdit]',150);sh('rut')
    p.evaluate("go('gmapa')");p.wait_for_timeout(500);p.evaluate("(()=>{const e=[...document.querySelectorAll('#view [data-act=gmpModo]')].find(e=>/3D/.test(e.textContent));e&&e.click()})()");p.wait_for_timeout(900);top('#view canvas',200);sh('mapa')
    p.evaluate("go('club')");p.wait_for_timeout(500);sh('club')
    p.evaluate("go('gacceso')");p.wait_for_timeout(300);p.evaluate("(()=>{const e=[...document.querySelectorAll('#view [data-act=gSim]')].find(e=>/Al d/.test(e.textContent));e.click()})()");p.wait_for_timeout(500);sh('acc')
    p.evaluate("A.gKiosk()");p.wait_for_timeout(600);sh('kio0')
    print(p.evaluate("document.querySelector('#g-kiosk').innerHTML.slice(0,900)"))
    print(p.evaluate("(()=>{try{const c=S.customers.find(c=>{const m=gm(c.id);return m&&m.due>=addDays(gT(),12)&&gRoutineOf(c.id)&&gStatus(c)&&!gFrozen(m)&&G().att.filter(a=>a.cust===c.id).length>8});window.__c=c;const i=document.querySelector('#g-kiosk input');if(i){i.value=(gm(c.id).nfc||gCode(c));const b=document.querySelector('#g-kiosk [data-act=gGo],#g-kiosk [data-act=gKGo],#g-kiosk form button');b?b.click():i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}return gCode(c)+' '+c.name+' '+gAppLink(c).length}catch(e){return 'ERR '+e.message}})()"))
    p.wait_for_timeout(300);p.evaluate("(()=>{const k=document.querySelector('#g-kiosk');[...k.querySelectorAll('button')].filter(b=>/Simular|Salir/.test(b.textContent)).forEach(b=>b.style.display='none');[...k.querySelectorAll('img')].slice(1).forEach(e=>e.style.visibility='hidden');const i=k.querySelector('input');i.value=''})()");sh('kio1')
    lk=p.evaluate("(()=>{try{return gAppLink(__c)}catch(e){return ''}})()")
    h=lk.split('#',1)[-1];print(len(h))
    q=p.context.new_page();q.set_viewport_size({'width':400,'height':820});q.clock.install(time=p.evaluate("Date.now()")/1000)
    u=p.url.split('#')[0].split('?')[0];u=u[:u.rfind('/')+1]+'socio.html#'+h;q.goto(u);q.wait_for_timeout(1200)
    T=q.evaluate("[...document.querySelectorAll('#tabs button')].map(e=>e.dataset.t+':'+e.textContent)");print(T)
    for k,t in enumerate(T):
        q.evaluate("t=>document.querySelector(`#tabs [data-t=\"${t}\"]`).click()",t.split(':')[0]);q.evaluate("(()=>{const e=document.querySelector('#pwa-bar');e&&e.remove();[...document.querySelectorAll('#app *')].filter(e=>/^Tus datos se actualizaron/.test(e.textContent.trim())).forEach(e=>e.remove());scrollTo(0,0)})()");sh(f'app{k}',q)
    b.close()
