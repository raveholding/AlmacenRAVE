import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
[os.remove(f) for f in glob.glob('/tmp/vd/s/rul*.jpg')]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True)
    sh=lambda n:p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/10 %/.test(x.label))})()");p.wait_for_timeout(500)
    p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.4:sh(f'rul{n:02d}');n+=1
    print('ruleta',n,p.evaluate("document.querySelector('#wheel-res')?.innerText"));p.close()
    p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True,entrar=False,arch='index.html');f=p.frames[1]
    print(f.evaluate("[...document.querySelectorAll('h2,h3')].filter(e=>e.offsetParent).slice(0,14).map(e=>e.innerText.trim().slice(0,28)).join(' | ')"))
    f.add_style_tag(content='.vb2-rib{display:none!important}');0 and p.evaluate("document.querySelectorAll('body *').forEach(e=>{if(getComputedStyle(e).position==='fixed'&&/Entrar al sistema/.test(e.textContent)&&e.textContent.length<80)e.style.setProperty('display','none','important')})")
    f.evaluate("(()=>{const e=[...document.querySelectorAll('h2,h3')].find(e=>/producto|cort|pedido/i.test(e.innerText)&&e.offsetParent);e&&e.scrollIntoView({block:'start',behavior:'instant'})})()");p.wait_for_timeout(1500);sh('web1')
    f.evaluate("(()=>{const B=[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/Agregar|Sumar|^\\+/.test(e.innerText.trim()+(e.ariaLabel||'')));B.slice(0,1).forEach(x=>x.click())})()");p.wait_for_timeout(900);sh('web2');p.close()
    for d in('vb-demo-mayorista','vb-demo-distribuidora','vb-demo-gastronomia'):
        p=abrir(b,d,400,820,2.25,movil=True);r=p.evaluate("['personal','rrhh','tareas'].map(k=>k+scrOk(k)).join(' ')");print(d,r)
        if 'personaltrue' in r:
            for s in('personal',):p.evaluate(f"go('{s}')");p.wait_for_timeout(800);sh(s)
            break
        p.close()
    b.close()
