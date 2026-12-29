import sys,glob,os,time;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
SX="(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n.nodeValue.includes(' (ejemplo)'))n.nodeValue=n.nodeValue.split(' (ejemplo)').join('')})()"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    FE="document.querySelectorAll('input[type=date]').forEach(i=>{const v=i.value;if(v){i.type='text';i.value=v.split('-').reverse().join('/')}});[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&/^Entrar al sistema$/.test(e.textContent.trim())).forEach(e=>{let n=e;while(n&&n!==document.body){if(getComputedStyle(n).position==='fixed')n.style.setProperty('display','none','important');n=n.parentElement}})"
    def sh(p,n):p.evaluate(FE);p.evaluate("document.activeElement&&document.activeElement.blur()");p.evaluate(SX);p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    def N(d,**q):p=abrir(b,'../../tmp/g5/'+d,400,820,2.25,movil=True,**q);p.evaluate("window.open=()=>({document:{write(){},close(){}}})");return p
    X="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
    def di(p,t,n):
        p.evaluate(X);p.evaluate("t=>{if(!ASIS.open)A.asToggle();ASIS.tab='hablar';asPaint();const i=document.querySelector('#as-in,#asis input,#as-t');if(i)i.value=t;}",t) if False else None
        r=p.evaluate("t=>{const r=assistHandle(t,'voice')||{};return r.msg}",t);print(t,'→',r[:160].replace('\n',' / '));p.wait_for_timeout(500)
        if n:sh(p,n)
    def rul(p,pre):
        [os.remove(z) for z in glob.glob(f'/tmp/vd/s/{pre}rul*.jpg')]
        p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0]})()");p.wait_for_timeout(400);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
        while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/{pre}rul{n:02d}.jpg',**J);n+=1
    ir=lambda p,x,o=80:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('#view h1,#view h2,#view h3,#view b,#view summary')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.offsetParent);if(e)window.scrollBy({top:e.getBoundingClientRect().top-o,behavior:'instant'});return !!e}",[x,o])
    BT=lambda p,x:(p.evaluate("x=>[...document.querySelectorAll('#modal-root button')].find(e=>e.innerText.trim().startsWith(x)).click()",x),p.wait_for_timeout(600))
    if 'e' in sys.argv[1]:
        p=N('estacionamiento')
        # movimiento real del día: se cobran salidas con las mismas pantallas
        print(p.evaluate("""()=>{let n=0;const L=EST.adentro().filter(t=>!t.mens&&!t.hotel).sort((a,b)=>a.in-b.in).slice(0,9);for(const t of L){A.estTk({dataset:{id:t.id}});const b=[...document.querySelectorAll('#modal-root button')].find(e=>/^Cobrar salida/.test(e.innerText.trim()));b.click();const r=commitSale(n%3?'efectivo':'transferencia','',undefined,pos.lines,{});if(r.err)return r.err;pos.lines=[];pos.vbrSrc=null;n++;}
          EST.adentro().filter(t=>t.hotel).slice(0,2).forEach(t=>{A.estTk({dataset:{id:t.id}});const b=[...document.querySelectorAll('#modal-root button')].find(e=>/salida a cuenta/.test(e.innerText));b.click();});
          const m=EST.D().mens.find(m=>!EST.morosoDe(m));A.estCuota({dataset:{id:m.id}});commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust});pos.lines=[];pos.vbrSrc=null;
          const D=EST.D().coch.filter(c=>c.tipo==='auto'&&!c.man&&!c.fija&&!EST.tkDe(c.id)).slice(0,6);D.forEach((c,i)=>EST.D().tk.push({id:'tz'+i,n:2000+i,pat:'AG '+(210+i*37)+' KM',tipo:'auto',coch:c.id,in:now()-(i*13+4)*60000,st:'adentro',serv:[],modo:'hora'}));return n}"""))
        p.evaluate(X);p.evaluate("go('estmapa')");p.wait_for_timeout(600);sh(p,'esm0')
        di(p,'Entra una camioneta AG 345 BC','esa0');BT(p,'Registrar ingreso');p.evaluate("document.querySelector('.vbr-tile[data-id^=C]').scrollIntoView({block:'start'});window.scrollBy(0,-130)");sh(p,'esa1')
        di(p,'¿Cuánto debe el 303?','')
        p.evaluate("(()=>{const t=EST.adentro().find(x=>/303/.test(x.pat))||EST.adentro().find(t=>!t.mens&&!t.hotel&&t.tipo==='auto'&&now()-t.in>5e6);t.in=now()-135*60000;t.serv=[{pid:'es-l-comp',price:1500000}];window.__t=t;t.pat='AD 303 EF'})()")
        di(p,'Cobrale la salida al 303','ess0');p.evaluate(X)
        p.evaluate("go('esttar')");p.wait_for_timeout(500);ir(p,'^Simulador',70);sh(p,'est0')
        p.evaluate("go('estmens')");p.wait_for_timeout(500);sh(p,'esn0')
        p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint();asRun('¿Quién me debe la cuota?')");p.wait_for_timeout(900);sh(p,'esn2');p.evaluate("A.asClose()");di(p,'Escribile a Raúl','esn1');p.evaluate(X)
        p.evaluate("go('esthot')");p.wait_for_timeout(500);p.evaluate("window.scrollBy(0,170)");sh(p,'esh0')
        p.evaluate("go('estloc')");p.wait_for_timeout(500);sh(p,'esl0')
        p.evaluate("go('esttick')");p.wait_for_timeout(500);sh(p,'esk0')
        for x in('caja','auditoria'):p.evaluate("x=>go(x)",x);p.wait_for_timeout(500);sh(p,'es_'+x)
        p.evaluate("go('estmapa')");p.evaluate("window.prompt=()=>'2222'");p.evaluate("(()=>{const t=EST.adentro().find(t=>/AF 505/.test(t.pat));A.estTk({dataset:{id:t.id}});[...document.querySelectorAll('#modal-root button')].find(e=>/^Anular/.test(e.innerText.trim())).click()})()");p.evaluate(X);p.evaluate("go('auditoria')");p.wait_for_timeout(500);p.evaluate("window.scrollBy(0,300)");sh(p,'es_auditoria')
        rul(p,'es');p.context.close()
    if 'c' in sys.argv[1]:
        p=N('camping');p.evaluate("go('cmpmapa')");p.wait_for_timeout(500);p.evaluate("window.scrollBy(0,200)");sh(p,'cam0');ir(p,'^Cabañas',140);sh(p,'cam1')
        print(p.evaluate("(()=>{A.asToggle();ASIS.tab='hablar';asPaint();return [...document.querySelectorAll('#asis input,#asis textarea,[id^=as-]')].map(e=>e.id).join()})()"))
        r=p.evaluate("(()=>{asRun&&asRun('Reservá la cabaña 1 para Laura el jueves por 2 noches')})()") if p.evaluate("typeof asRun")=='function' else p.evaluate("typeof asSend+typeof asSay+typeof asAsk+Object.keys(ASIS)");print(r);p.wait_for_timeout(900);sh(p,'caa0')
        p.evaluate("typeof A.asClose==='function'&&A.asClose()")
        di(p,'Entonces la 3','');FF=p.evaluate("['d','h'].map(k=>document.querySelector('#ck-'+k).value)");sh(p,'caa1');p.evaluate("v=>['d','h'].forEach((k,i)=>{const e=document.querySelector('#ck-'+k);e.type='date';e.value=v[i]})",FF);BT(p,'Guardar reserva')
        di(p,'Cargale dos cervezas a la cabaña 4','cac0');BT(p,'Cargar a la estadía');p.evaluate("A.cmpEst({dataset:{id:CAMP.D().est.find(e=>e.uni==='C04').id}})");p.wait_for_timeout(400);sh(p,'cac1');p.evaluate(X)
        p.evaluate("go('cmpinst')");p.wait_for_timeout(500);sh(p,'cap0');p.evaluate("window.scrollBy(0,330)");sh(p,'cap1')
        p.evaluate("go('cmpgas')");p.wait_for_timeout(500);sh(p,'cag0')
        p.evaluate("go('cmpsoc')");p.wait_for_timeout(500);p.evaluate("window.scrollBy(0,330)");sh(p,'cas0')
        p.evaluate("go('cmpsub')");p.wait_for_timeout(500);sh(p,'cal0')
        p.evaluate("(()=>{const c=S.customers.find(c=>c.cmpSocio);A.cmpCuota({dataset:{id:c.id}});const r=commitSale('efectivo','',undefined,pos.lines,{custId:pos.cust});pos.lines=[];pos.vbrSrc=null;return r.err})()")
        rul(p,'ca');p.context.close()
        p=N('camping',entrar=False,arch='index.html');p.evaluate("(()=>{const g=document.querySelector('.vb2-go');if(g)g.parentElement.style.setProperty('display','none','important')})()");sh(p,'caw0');f=[x for x in p.frames if x.name=='pubframe'];
        if f:f[0].evaluate("document.querySelectorAll('input[type=date]').forEach(i=>{});document.querySelector('#co-t').value='cabana';document.querySelector('#co-b').click();document.querySelector('#co-t').scrollIntoView({block:'start'});document.querySelectorAll('input[type=date]').forEach(i=>{const v=i.value;i.type='text';i.value=v.split('-').reverse().join('/')})");p.wait_for_timeout(500);sh(p,'caw1')
    b.close()
