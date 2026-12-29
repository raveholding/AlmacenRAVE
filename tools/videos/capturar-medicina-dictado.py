import sys,glob,os,time;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);FIN="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
ENT="[...document.querySelectorAll('button')].filter(e=>/^Entendido$/.test(e.innerText.trim())).forEach(e=>e.click())"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);D='../../tmp/g5/medicina';U='index.html?rubro=odonto';N=lambda **q:abrir(b,D,400,820,2.25,movil=True,arch=U,**q)
    COB="(()=>{const M={'Swiss Medical':'Cobertura A','OSDE':'Cobertura B','Galeno':'Cobertura C','PAMI':'Cobertura D','IPS':'Cobertura E'};const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())for(const k in M)if(n.nodeValue.includes(k))n.nodeValue=n.nodeValue.split(k).join(M[k])})()"
    def sh(p,n):p.evaluate(COB);p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/me{n}.jpg',**J)
    ir=lambda p,x,o=80:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('#view h1,#view h2,#view h3,#view h4,#view b,#view summary')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.offsetParent);if(e)window.scrollBy({top:e.getBoundingClientRect().top-o,behavior:'instant'});return !!e}",[x,o])
    p=N();p.evaluate(ENT);p.evaluate("go('mdvoz')");p.wait_for_timeout(600);print(p.evaluate("[...document.querySelectorAll('#view h2,#view h3')].map(e=>e.innerText).join(' | ')"))
    say=lambda t:print(t,'→',p.evaluate("t=>{const r=MDVOZ.oir(t);return r&&r.msg}",t))
    print(ir(p,'^Odontograma',70));sh(p,'v0')
    say('caries oclusal en el 16');p.wait_for_timeout(500);ir(p,'^Odontograma',70);sh(p,'v1')
    say('en el 36 va un implante, marcalo como ausente');say('850 mil');p.wait_for_timeout(500);ir(p,'^Odontograma',70);sh(p,'v2')
    say('resina en el 16');say('en 3 cuotas');p.wait_for_timeout(500);print(ir(p,'resupuesto',70));sh(p,'v3')
    say('mostrame la radiografía panorámica');p.wait_for_timeout(900);print(ir(p,'adiograf',70));sh(p,'v4')
    say('turno el jueves a las 11');p.wait_for_timeout(500);sh(p,'v5')
    p.evaluate("MDVOZ.tv='pre'");
    with p.expect_popup() as pp:p.evaluate("document.querySelector('[data-act=mvTV]').click()")
    q=pp.value;q.wait_for_timeout(1200);q.set_viewport_size({'width':400,'height':820});q.wait_for_timeout(600);q.screenshot(path='/tmp/vd/s/mev6.jpg',**J);p.context.close()
    p=N();p.evaluate(ENT);p.evaluate("go('mdsala')");p.wait_for_timeout(500);p.evaluate("window.scrollBy(0,560)");sh(p,'s0');print(p.evaluate("[...document.querySelectorAll('#view button')].map(e=>e.innerText).filter(x=>/lam|ala/i.test(x)).slice(0,8).join('|')"))
    p.evaluate("go('mdcob')");p.wait_for_timeout(400);p.evaluate("[...document.querySelectorAll('#view button')].find(e=>/Prestaciones a cob/.test(e.innerText)).click()");p.wait_for_timeout(500);sh(p,'c0');p.evaluate("window.scrollBy(0,420)");sh(p,'c1')
    p.evaluate("go('mdplan')");p.wait_for_timeout(400);p.evaluate("window.scrollBy(0,480)");sh(p,'p0')
    p.evaluate("go('mdliq')");p.wait_for_timeout(400);p.evaluate("window.scrollBy(0,250)");sh(p,'l0');p.evaluate("window.scrollBy(0,420)");sh(p,'l1')
    p.evaluate("go('bcagenda');A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(600)
    for i,t in enumerate(['¿Quién no confirmó?','¿Quién sigue?','¿Quién tiene que volver?']):print(t,p.evaluate("t=>{const r=assistHandle(t,'voice')||{};return r.msg}",t)[:200])
    p.evaluate("A.asClose()")
    [os.remove(z) for z in glob.glob('/tmp/vd/s/merul*.jpg')]
    p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0]})()");p.wait_for_timeout(400);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/merul{n:02d}.jpg',**J);n+=1
    p.context.close()
    p=N(entrar=False);p.evaluate("(()=>{const g=document.querySelector('.vb2-go');if(g)g.parentElement.style.setProperty('display','none','important')})()");p.evaluate(ENT);sh(p,'w0');f=[x for x in p.frames if x.name=='pubframe'][0];f.evaluate("[...document.querySelectorAll('button')].find(e=>/Reservar turno/.test(e.innerText)).click()");p.wait_for_timeout(900);sh(p,'w1');b.close()
