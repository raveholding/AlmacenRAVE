import sys,time;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True)
    sh=lambda n:p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    print('premios',p.evaluate("[fidCfg().game.on,fidCfg().game.prizes.map(x=>x.label+':'+x.w).join(', ')]"))
    p.evaluate("(()=>{S.cfg.fid2&&0;const s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');window.__s=s;})()");p.wait_for_timeout(500)
    print('venta',p.evaluate("[__s&&__s.n,__s&&__s.custName]"));p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:sh(f'rul{n:02d}');n+=1
    print('ruleta',n,p.evaluate("document.querySelector('#wheel-res')?.innerText"));p.close()
    p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True)
    p.evaluate("go('monedero')");p.wait_for_timeout(700);sh('mon')
    p.evaluate("go('crm')");p.wait_for_timeout(500);p.evaluate("(()=>{const f=[...document.querySelectorAll('#view a,#view button')].find(e=>/Bandeja/.test(e.innerText));f&&f.click()})()");p.wait_for_timeout(500);p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>/Rotisería Don Pepe/.test(e.textContent)&&e.children.length===0);window.scrollBy(0,e.getBoundingClientRect().top-90)})()");p.wait_for_timeout(500);sh('conv')
    p.evaluate("go('modulos')");p.wait_for_timeout(400);p.evaluate("A.vbfPlan({dataset:{p:'total'}})");p.wait_for_timeout(900)
    print(p.evaluate("['personal','rrhh','tareas'].map(k=>k+scrOk(k)).join(' ')"))
    for s in('personal','rrhh','tareas'):p.evaluate(f"go('{s}')");p.wait_for_timeout(800);sh(s)
    print(p.evaluate("[...document.querySelectorAll('.ux-tabs a')].map(e=>e.dataset.id).join()"));p.close()
    p=abrir(b,'svb-carniceria.balanzas',400,820,2.25,movil=True,entrar=False,arch='index.html');p.wait_for_timeout(600)
    p.evaluate("(()=>{const w=(r)=>{r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(getComputedStyle(e).position==='fixed'&&/Entrar al sistema/.test(e.textContent)&&e.textContent.length<80)e.style.setProperty('display','none','important')})};w(document)})()")
    fr=[f for f in p.frames];print('marcos',len(fr),[f.url[:60] for f in fr])
    p.wait_for_timeout(300);sh('web0');f=fr[-1]
    for F in fr:
        try:F.evaluate("[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&/Entrar al sistema/.test(e.textContent)&&e.textContent.length<80).forEach(e=>e.style.setProperty('display','none','important'))")
        except Exception:pass
    p.wait_for_timeout(200);sh('web0')
    print(f.evaluate("[...document.querySelectorAll('h2,h3')].filter(e=>e.offsetParent).slice(0,12).map(e=>e.innerText.trim().slice(0,28)).join(' | ')"))
    f.evaluate("(()=>{const a=[...document.querySelectorAll('a,button')].find(e=>/Ver productos/.test(e.innerText));a&&a.click()})()");p.wait_for_timeout(1500);sh('web1');b.close()
