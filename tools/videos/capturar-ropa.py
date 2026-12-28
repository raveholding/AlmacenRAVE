import sys,os,glob,time;sys.path.insert(0,'/tmp')
from lib import abrir
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);FIN="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);D='../../tmp/g3/ropa';N=lambda **q:abrir(b,D,400,820,2.25,movil=True,**q)
    def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(300);p.screenshot(path=f'/tmp/vd/s/ro{n}.jpg',**J)
    p=N();p.evaluate("S.nl.consig.forEach(c=>c.name=c.name.replace(' (ejemplo)',''))")
    p.evaluate("go('prendas')");p.wait_for_timeout(500);p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500);sh(p,'a0')
    p.evaluate("asRun('Cargá una campera talle M a 12 mil','voice')");p.wait_for_timeout(700);sh(p,'a1');p.evaluate("asRun('Sí','voice')");p.wait_for_timeout(700);sh(p,'a2');p.evaluate("A.asClose();"+FIN)
    # etiqueta en grande e impresión en hoja
    for t,d,ta,c,pr in [('Vestido','floreado','S','floral','16000'),('Jean','oxford','38','denimo','15500'),('Buzo','con capucha','L','verde','13000'),('Camisa','a cuadros','M','rojo','8500'),('Pollera','tableada','M','camel','11000'),('Remera','de banda','L','negro','7000'),('Campera','de cuero','M','negro','38000'),('Vestido','de fiesta','M','rojo','32000'),('Jean','mom','40','denim','14000'),('Buzo','universitario','L','gris','12000'),('Zapatillas','urbanas','38','blanco','19000')]:
        p.evaluate("o=>PRENDAS.alta(o)",dict(tipo=t,det=d,talle=ta,color=c,est='buena',precio=int(pr)*100,cant=1))
    p.evaluate("go('prendas')");p.wait_for_timeout(300);p.fill('#pn-d','');p.fill('#pn-p','12000');p.wait_for_timeout(300);p.evaluate("document.querySelector('.prn-v').scrollIntoView({block:'start'});window.scrollBy(0,-90)");sh(p,'e0')
    p.evaluate("A.prnImp()");p.wait_for_timeout(700);p.evaluate("document.querySelector('.prn-pv').scrollTop=0");sh(p,'e1')
    html=p.evaluate("(()=>{const P=lbPending({}).filter(r=>(prod(r.pid)||{}).uni);return lbBuild(P.concat(P).map(r=>({pid:r.pid,copies:1})),{tpl:lbCfg().tpls.find(t=>/^Prenda/.test(t.name)).id,start:0,paper:'a4'}).html})()")
    q=b.new_page(viewport={'width':800,'height':1131},device_scale_factor=2.25);q.set_content(html);q.wait_for_timeout(700);q.screenshot(path='/tmp/vd/s/roe2.jpg',clip=dict(x=100,y=70,width=400,height=820),**J);q.close();p.evaluate(FIN)
    p.evaluate("(()=>{const x=S.products.find(p=>p.uni&&p.name==='Campera'&&p.stock>0);const y=S.products.find(p=>p.uni&&p.name==='Vestido floreado');pos.lines=[];nlToPos(x,1);nlToPos(y,1);go('vender')})()");p.wait_for_timeout(800);sh(p,'v0');p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>e.children.length===0&&/^Campera/.test(e.textContent)&&e.offsetParent);e&&window.scrollBy(0,e.getBoundingClientRect().top-170)})()");sh(p,'v1')
    p.evaluate("pos.lines=[];go('prendas');A.prnTab({dataset:{t:'unicas'}})");p.wait_for_timeout(500);sh(p,'u0');p.evaluate("A.prnTab({dataset:{t:'consig'}})");p.wait_for_timeout(400);p.evaluate("window.scrollTo(0,60)");sh(p,'c0')
    p.evaluate("go('moda')");p.wait_for_timeout(600);sh(p,'t0');p.evaluate("window.scrollBy(0,320)");sh(p,'t1')
    [os.remove(f) for f in glob.glob('/tmp/vd/s/rorul*.jpg')]
    p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.status==='ok'&&s.cust);go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0]})()");p.wait_for_timeout(400);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/rorul{n:02d}.jpg',**J);n+=1
    p.context.close();p=N(entrar=False,arch='index.html');p.wait_for_timeout(2500);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())");p.screenshot(path='/tmp/vd/s/row0.jpg',**J)
    f=max(p.frames,key=lambda x:x.evaluate("document.querySelectorAll('.nl-tile').length"));f.evaluate("(()=>{const e=document.querySelector('.fx-shop')||document.querySelector('.nl-tile');window.scrollTo({top:e.getBoundingClientRect().top+scrollY-70,behavior:'instant'})})()");p.wait_for_timeout(800);p.screenshot(path='/tmp/vd/s/row1.jpg',**J);b.close()
