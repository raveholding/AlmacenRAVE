import sys,glob,os,time;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
SX="(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n.nodeValue.includes('(ejemplo)'))n.nodeValue=n.nodeValue.replace(/ ?\\(ejemplo\\)/g,'')})()"
FE="document.querySelectorAll('input[type=date]').forEach(i=>{const v=i.value;if(v){i.type='text';i.value=v.split('-').reverse().join('/')}});[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&/^Entrar al sistema$/.test(e.textContent.trim())).forEach(e=>{let n=e;while(n&&n!==document.body){if(getComputedStyle(n).position==='fixed')n.style.setProperty('display','none','important');n=n.parentElement}})"
X="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    def sh(p,n):p.evaluate(FE);p.evaluate("document.activeElement&&document.activeElement.blur()");p.evaluate(SX);p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    def N(d,**q):p=abrir(b,'../../tmp/g5/'+d,400,820,2.25,movil=True,**q);p.evaluate("window.open=()=>({document:{write(){},close(){}}})");return p
    def di(p,t,n=''):
        p.evaluate(X);r=p.evaluate("t=>{const r=assistHandle(t,'voice')||{};return r.msg}",t);print(t,'→',str(r)[:200].replace('\n',' / '));p.wait_for_timeout(600)
        if n:sh(p,n)
    def ch(p,t,n):p.evaluate(X);p.evaluate("try{ASIS.log&&(ASIS.log.length=0)}catch(e){}");p.evaluate("t=>{A.asToggle();ASIS.tab='hablar';asPaint();asRun(t)}",t);p.wait_for_timeout(900);sh(p,n);p.evaluate("A.asClose()")
    def rul(p,pre):
        [os.remove(z) for z in glob.glob(f'/tmp/vd/s/{pre}rul*.jpg')]
        p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0]})()");p.wait_for_timeout(400);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
        while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/{pre}rul{n:02d}.jpg',**J);n+=1
    def go(p,x,n,dy=0):
        p.evaluate(X);p.evaluate("x=>go(x)",x);p.wait_for_timeout(600);p.evaluate("d=>window.scrollBy(0,d)",dy);sh(p,n)
    BT=lambda p,x:(p.evaluate("x=>[...document.querySelectorAll('#modal-root button')].find(e=>e.innerText.trim().startsWith(x)).click()",x),p.wait_for_timeout(600))
    if 'c' in sys.argv[1]:
        p=N('corralon');sh(p,'fei0');go(p,'corrcalc','fec0',0)
        ch(p,'¿Cuántos ladrillos para una pared de 4 por 3?','fec1');di(p,'Hacele el presupuesto a Mariana Torres');p.wait_for_timeout(300);p.evaluate("window.scrollTo(0,0)");sh(p,'fev0');p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>/ladrillo hueco/i.test(e.textContent)&&!e.children.length);e&&window.scrollBy({top:e.getBoundingClientRect().top-140,behavior:'instant'})})()");sh(p,'fev1')
        p.evaluate("pos.lines=[];pos.cust=''")
        di(p,'Subí 8 por ciento Aceros del Valle','fep0');p.evaluate("window.scrollBy(0,430)");sh(p,'fep1')
        c=p.evaluate("S.customers.find(c=>/Del Valle/.test(c.name)).id")
        print(p.evaluate("(c)=>{A.vbAcNew();A.vbAcCust({dataset:{id:c}});A.vbAcAdd({dataset:{id:'cem-50'}});A.vbAcAdd({dataset:{id:'hie-8'}});vbAcDraft.items[0].qty=96;vbAcDraft.items[1].qty=48;go('acopios');}",c));p.wait_for_timeout(400);sh(p,'fea0')
        p.evaluate("A.vbAcSave()");p.wait_for_timeout(600);BT(p,'Registrar acopio');p.evaluate("(()=>{const a=vbArr('acopios')[0];if(a){a.items[0].ret=48;save()}})()")
        go(p,'corrent','fee0',0);p.evaluate("window.scrollBy(0,420)");sh(p,'fee1');go(p,'corrstock','fes0',150);go(p,'presup','feq0');go(p,'acopios','fea2')
        p.evaluate("(()=>{const c=S.customers.find(c=>/Mariana/.test(c.name));pos.lines=[];corrAVender([{pid:'her-amo',qty:1},{pid:'her-dis',qty:5},{pid:'fer-tor',qty:2}],c.id)})()");p.wait_for_timeout(500);sh(p,'fef0');r=p.evaluate("(()=>{const r=commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust});pos.lines=[];return r.err})()");print(r);rul(p,'fe');p.context.close()
        p=N('corralon',entrar=False,arch='index.html');p.wait_for_timeout(1500);sh(p,'few0');f=[x for x in p.frames if x.name=='pubframe'][0];f.evaluate("document.querySelector('[data-c=c-fer]').click();document.querySelector('#catalogo').scrollIntoView()");p.wait_for_timeout(500);sh(p,'few1');p.context.close()
    if 'b' in sys.argv[1]:
        p=N('bazar');sh(p,'bzi0');ch(p,'¿Qué regalo hay por 20 mil?','bzr0');ch(p,'¿Quién cumple años esta semana?','bzc0');di(p,'Escribile a Camila','bzc1');di(p,'Subí las tazas un 10 por ciento','bzp0');BT(p,'Aplicar precio')
        ch(p,'¿Hay termos negros?','bzh0');go(p,'moda','bzm0',0);go(p,'omni','bzo0',0);go(p,'repesc','bzk0');go(p,'etiquetas','bze0');go(p,'cartelera','bzt0');go(p,'vender','bzv0');rul(p,'bz');p.context.close()
        p=N('bazar',entrar=False,arch='index.html');p.wait_for_timeout(1500);sh(p,'bzw0');f=[x for x in p.frames if x.name=='pubframe'][0];print(f.evaluate("(()=>{const e=[...document.querySelectorAll('h2,h3')].map(x=>x.innerText);const g=[...document.querySelectorAll('h2,h3')].find(x=>/infaltab|vendid|nuevo|destac|producto/i.test(x.innerText));if(g){g.scrollIntoView();window.scrollBy(0,-120)}return e.join('|')})()"));p.wait_for_timeout(900);sh(p,'bzw1');p.context.close()
    b.close()
