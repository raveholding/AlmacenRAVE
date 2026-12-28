import sys;sys.path.insert(0,'/tmp')
from on2 import ong
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);p=ong(b,2.25)
    p.add_style_tag(content='*{caret-color:transparent!important}')
    def sh(n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(400);p.screenshot(path=f'/tmp/vd/s/on{n}.jpg',**J)
    def go(h):p.evaluate("h=>{location.hash='#'+h}",h);p.wait_for_timeout(700)
    top=lambda re,off=90:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('body *')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-o)}return !!e}",[re,off])
    # asistente
    go('reprocann');p.click('#asisBtn');p.wait_for_timeout(700);sh('a0')
    def di(t):p.fill('#asQ',t);p.press('#asQ','Enter');p.wait_for_timeout(900);return p.evaluate("(document.querySelector('#asQ').closest('[class*=as],[id*=as]')||document.body).parentElement.innerText.slice(-500)")
    for i,t in enumerate(['¿Qué REPROCANN están vencidos?','¿Cuánto se dispensó hoy?']):print('>>',t,di(t));sh(f'a{i+1}')
    for t in ['¿Quién debe la cuota?','¿Qué hay pendiente?','¿Qué lotes quedan con poco stock?','¿Hay solicitudes nuevas?']:print('>>',t,di(t)[-260:])
    p.click('#asX');go('reprocann');sh('r0');print(top('^TODOS LOS PACIENTES$|^Todos los pacientes$',300));sh('r1')
    go('cultivo');sh('c0');p.evaluate("[...document.querySelectorAll('button,a')].find(e=>/^Trazabilidad$/.test(e.innerText.trim()))?.click()");p.wait_for_timeout(600);sh('c1')
    go('club');sh('k0');go('caja');sh('j0');go('rrhh');sh('h0');go('legajos');sh('l0');go('publico');sh('w0');go('stock');sh('s0')
    # dispensa con huella
    go('dispensar');sh('d0');p.evaluate("[...document.querySelectorAll('button')].find(e=>/Identificar paciente con huella/.test(e.innerText)).click()");p.wait_for_timeout(500);sh('d1');p.wait_for_timeout(2500);sh('d2');print(p.evaluate("document.body.innerText.slice(-500)"));b.close()
