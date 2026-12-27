import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
D='../../tmp/d1/mostrador'
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    N=lambda:abrir(b,D,400,820,2.25,movil=True)
    def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(300);p.screenshot(path=f'/tmp/vd/s/al{n}.jpg',**J)
    p=N();p.evaluate("go('vender')");p.wait_for_timeout(600);n0=p.evaluate("S.sales.length")
    AG="n=>{const e=[...document.querySelectorAll('#pos-top [data-act=padd]')][n];e.scrollIntoView({inline:'center',block:'nearest'});e.click()}"
    for i in (1,3,4):p.evaluate(AG,i);p.wait_for_timeout(700)
    sh(p,'q')
    print(p.evaluate("pos.lines.length+' '+[...document.querySelectorAll('#modal-root button')].map(e=>e.innerText).join('|')"))
    p.wait_for_timeout(3500);p.context.set_offline(True);sh(p,'v0')
    print('fk',p.evaluate("[...document.querySelectorAll('.fk')].filter(e=>e.offsetParent).map(e=>e.innerText.replace(/\\s+/g,' ')).join('|')"))
    p.evaluate("[...document.querySelectorAll('#view [data-act=cobrar]')].filter(e=>e.offsetParent).pop().click()");p.wait_for_timeout(900);p.evaluate("[...document.querySelectorAll('[data-act=rcvJusto]')].pop()?.click()");sh(p,'v1')
    print([x for x in p.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.innerText)") if 'OBR' in x.upper()]);p.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/CONFIRMAR COBRO/.test(e.innerText)).click()");p.wait_for_timeout(1500);sh(p,'v2');print('ventas',n0,p.evaluate("S.sales.length+' '+navigator.onLine"));p.context.close()
    # transferencia
    p=N();p.evaluate("go('vender')");p.wait_for_timeout(500);p.evaluate("document.querySelector('#vbc-fab').click()");p.wait_for_timeout(300);p.evaluate("Math.random=()=>.3;document.querySelector('[data-sim]').click()");p.wait_for_timeout(700);sh(p,'t0');p.wait_for_timeout(5500);sh(p,'t1');p.context.close()
    # ARCA
    p=N();p.evaluate("go('vender')");p.wait_for_timeout(500)
    p.evaluate("[...document.querySelectorAll('#view [data-act=padd]')].slice(0,3).forEach(e=>e.click())");p.wait_for_timeout(700);p.keyboard.press('Escape')
    p.evaluate("(()=>{const e=[...document.querySelectorAll('[data-act=parca]')].filter(e=>e.offsetParent)[0];e&&e.scrollIntoView({block:'center',inline:'center'})})()");sh(p,'a0');p.keyboard.press('F8');p.wait_for_timeout(500);sh(p,'a1')
    print('arca visibles',p.evaluate("[...document.querySelectorAll('[data-act=parca]')].filter(e=>e.offsetParent).map(e=>e.innerText+JSON.stringify(e.getBoundingClientRect())).join('|')"));p.context.close()
    # fiado
    p=N();p.evaluate("go('clientes')");p.wait_for_timeout(600);sh(p,'f0');print(p.evaluate("JSON.stringify(S.customers.map(c=>[c.name,typeof debtOf==='function'?debtOf(c.id):'' ]))+[...new Set([...document.querySelectorAll('#view [data-act]')].map(e=>e.dataset.act+'/'+e.innerText.trim().slice(0,16)))].slice(0,40).join(' ')"));p.context.close()
    # control y auditoría
    p=N();print(p.evaluate("JSON.stringify([S.users?.map(u=>u.name),S.employees?.map(u=>u.name)])"));p.evaluate("go('auditoria')");p.wait_for_timeout(500);sh(p,'c0');p.evaluate("go('control')");p.wait_for_timeout(500);sh(p,'c1');p.evaluate("go('etiquetas')");p.wait_for_timeout(500);sh(p,'e0');p.evaluate("go('fidel')");p.wait_for_timeout(400);sh(p,'s0');p.evaluate("go('monedero')");p.wait_for_timeout(400);sh(p,'s1');b.close()
