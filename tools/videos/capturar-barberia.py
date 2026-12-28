import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);D='../../tmp/d2/salud'
[os.remove(f) for f in glob.glob('/tmp/vd/s/barul*.jpg')]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);N=lambda **k:abrir(b,D,400,820,2.25,movil=True,**k)
    def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/ba{n}.jpg',**J)
    top=lambda p,re,off=90:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('#view *')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e)window.scrollBy(0,e.getBoundingClientRect().top-o);return !!e}",[re,off])
    # web
    p=N(entrar=False,arch='index.html');p.wait_for_timeout(1500);p.add_style_tag(content='.vb2-rib{display:none!important}');f=[x for x in p.frames if x.name=='pubframe'][0];f.add_style_tag(content='.vb2-rib{display:none!important}');sh(p,'w0')
    f.evaluate("[...document.querySelectorAll('button')].find(e=>/Reservar turno/.test(e.innerText)).click()");p.wait_for_timeout(900);sh(p,'w1');print('W1',f.evaluate("document.body.innerText.slice(-900)"));p.context.close()
    # asistente
    p=N();p.evaluate("go('bcagenda')");p.wait_for_timeout(400);p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500);sh(p,'a0')
    p.evaluate("asRun('Agendá a Iván Saravia el lunes a las 17, corte y barba','voice')");p.wait_for_timeout(700);sh(p,'a1');p.evaluate("asRun('Sí','voice')");p.wait_for_timeout(700);sh(p,'a2');p.context.close()
    # sillas y cola
    p=N();p.evaluate("go('bchoy')");p.wait_for_timeout(500);top(p,'^Cola de espera$',70);sh(p,'s0');p.evaluate("[...document.querySelectorAll('#view button')].find(e=>/Tomar de la cola/.test(e.innerText)).click()");p.wait_for_timeout(800);sh(p,'s1');print('S',p.evaluate("(document.querySelector('#modal-root')||{}).innerText"));p.context.close()
    # confirmaciones y reseñas
    p=N();p.evaluate("go('crm')");p.wait_for_timeout(300);p.evaluate("[...document.querySelectorAll('#view button,#view a')].find(e=>/Confirmaciones y rese/.test(e.innerText)).click()");p.wait_for_timeout(500);top(p,'^Sin confirmar$',330);sh(p,'c0')
    p.evaluate("[...document.querySelectorAll('#view button')].find(e=>/Respondió 1/.test(e.innerText)).click()");p.wait_for_timeout(500);sh(p,'c1')
    p.evaluate("window.scrollTo(0,0);[...document.querySelectorAll('#view button,#view a')].find(e=>/Encuestas y rese/.test(e.innerText)).click()");p.wait_for_timeout(600);sh(p,'e0');print('E',p.evaluate("document.querySelector('#view').innerText.slice(0,900)"));p.context.close()
    # ficha y liquidación
    p=N();p.evaluate("go('bcficha')");p.wait_for_timeout(300);p.evaluate("[...document.querySelectorAll('#view button')].filter(e=>e.innerText.trim()==='Ficha')[0].click()");p.wait_for_timeout(500);sh(p,'f0');p.evaluate("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove());go('bcbarb')");p.wait_for_timeout(500);top(p,'^Julián Ferreyra$',250);sh(p,'l0');p.context.close()
    # club
    p=N();p.evaluate("go('fidel')");p.wait_for_timeout(400);sh(p,'k0');p.evaluate("go('monedero')");p.wait_for_timeout(400);sh(p,'k1')
    print(p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0];return fidCfg().game.on+' '+fidCfg().game.prizes.map(x=>x.label)})()"));p.wait_for_timeout(500);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/barul{n:02d}.jpg',**J);n+=1
    print('ruleta',n);b.close()
