import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);D='../../tmp/g1/gastronomia'
[os.remove(f) for f in glob.glob('/tmp/vd/s/rerul*.jpg')]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);N=lambda **k:abrir(b,D,400,820,2.25,movil=True,**k)
    def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/re{n}.jpg',**J)
    top=lambda p,re,off=90:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('#view *')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e)window.scrollBy(0,e.getBoundingClientRect().top-o);return !!e}",[re,off])
    p=N();print(p.evaluate("(()=>{go('dpsalon');return [...document.querySelectorAll('#view a[href]')].map(a=>a.getAttribute('href')).slice(0,6)})()"))
    # carta desde el QR
    p.evaluate("(()=>{const x=[...document.querySelectorAll('#view button')].find(e=>/carta de una mesa/i.test(e.innerText));x&&x.click()})()");p.wait_for_timeout(1500);p.screenshot(path='/tmp/re/q0.jpg',**J);print(p.evaluate("(document.querySelector('#modal-root')||{}).innerText?.slice(0,200)"),[f.name+f.url[:50] for f in p.frames],len(p.context.pages));p.context.close()
    p=N();p.evaluate("go('dpmozo')");p.wait_for_timeout(400);p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500);sh(p,'a0')
    for i,t in enumerate(['Confirmá el pedido de la mesa 4','La mesa 2 sale en 15 minutos']):p.evaluate("t=>asRun(t,'voice')",t);p.wait_for_timeout(700);sh(p,f'a{i+1}')
    p.evaluate("A.asClose();go('dpcocina')");p.wait_for_timeout(700);top(p,'^En preparaci',120);sh(p,'k1');p.context.close()
    p=N();p.evaluate("go('dpcocina')");p.wait_for_timeout(500);top(p,'^Nuevas',90);sh(p,'k0')
    p.evaluate("go('dpdelivery')");p.wait_for_timeout(500);sh(p,'d0');p.evaluate("window.scrollBy(0,430)");p.wait_for_timeout(200);sh(p,'d1')
    p.evaluate("go('dpfichas')");p.wait_for_timeout(500);sh(p,'f0');p.evaluate("go('monedero')");p.wait_for_timeout(500);sh(p,'m0')
    p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))})()");p.wait_for_timeout(500);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/rerul{n:02d}.jpg',**J);n+=1
    print('ruleta',n);p.context.close()
    p=abrir(b,D,1920,1080,1);p.evaluate("go('cartelera')");p.wait_for_timeout(700);p.evaluate("tvPlay(S.tvs[0].id,false)");p.wait_for_timeout(1300);p.add_style_tag(content='#tv-x{display:none}');p.screenshot(path='/tmp/vd/s/retv0.jpg',**J);p.context.close()
    # ONG
    p=abrir(b,'vb-demo-ong',400,820,1,movil=True,entrar=False);p.wait_for_timeout(800);p.evaluate("[...document.querySelectorAll('button,a')].find(e=>/Usar PIN/.test(e.innerText)).click()");p.wait_for_timeout(800);p.screenshot(path='/tmp/on/01.jpg',**J);print(p.evaluate("document.body.innerText.slice(0,500)"),p.evaluate("[...document.querySelectorAll('input,select,button')].filter(e=>e.offsetParent).map(e=>e.tagName+'#'+e.id+':'+(e.placeholder||e.innerText||'').slice(0,30)).join(' | ')"))
    b.close()
