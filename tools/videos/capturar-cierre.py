# Cierre de la serie «Un sistema, todos los rubros»: una pantalla fuerte de cada rubro. Uso: python3 capturar-cierre.py [clave…]
from cap import *
V=sys.argv[1:]
def paso(n,f):
    if V and n not in V:return
    try:f();print('ok',n)
    except Exception as e:print('!!',n,str(e)[:300])
RESP="document.querySelectorAll('#asis-out,.as-res').forEach(e=>e.scrollTop=9e9)"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR','--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def med():
        p=P(b,'medicina',arch='index.html?rubro=odonto');p.go('mdvoz');p.e("[...document.querySelectorAll('#view button')].find(e=>/Ver la boca en 3D/.test(e.innerText)).click()");p.w(6000)
        print(p.e("[...document.querySelectorAll('#view button')].map(e=>e.innerText.trim()).join('|').slice(0,900)"))
        p.e("(()=>{const e=[...document.querySelectorAll('#view h3')].find(e=>/Boca 3D/.test(e.innerText));e.scrollIntoView({block:'start'});scrollBy(0,-90)})()");p.w(3000);p.sh('zmed');p.fin()
    def gas():
        p=P(b,'gastronomia');p.go('dpsalon');p.e("document.querySelector('.pl-c').scrollIntoView({block:'start'});scrollBy(0,-140)");p.sh('zgas');p.fin()
    def rop():
        p=P(b,'ropa',entrar=False,arch='index.html');p.w(1500);f=[x for x in p.p.frames if x.name=='pubframe'][0]
        H="[...document.querySelectorAll('body *')].filter(e=>/Entrar al sistema|Escribinos/.test(e.textContent)&&getComputedStyle(e).position==='fixed'&&e.offsetHeight<90).forEach(e=>e.style.setProperty('display','none','important'))"
        p.e(H);f.evaluate(H);p.sh('zrop');f.evaluate("window.scrollBy(0,900)");p.w(900);p.sh('zrop2');p.fin()
    def dis():
        p=P(b,'mayorista');p.go('torre');p.e("(()=>{const m=[...document.querySelectorAll('#view svg,#view canvas')].sort((a,b)=>b.clientHeight-a.clientHeight)[0];m.scrollIntoView({block:'start'});scrollBy(0,-90)})()");p.w(300);p.bt('10x');p.bt('Simular');p.w(2500);p.e("[...document.querySelectorAll('#view button')].filter(e=>/^(✕|×)$/.test(e.innerText.trim())).forEach(e=>e.click())");p.w(200);p.sh('zdis');p.fin()
    def gim():
        p=P(b,'gimnasio');p.e("A.asToggle();ASIS.tab='hablar';asPaint();asRun('¿Quién no viene hace 10 días?')");p.w(900);p.sh('zgim');p.fin()
    def tal():
        p=P(b,'taller');p.go('srvot','ztal');p.go('srvlub','ztal2');p.fin()
    def car():
        p=P(b,'carniceria');p.go('produccion');p.e("document.querySelector('#view .pd-c [data-act=pdHacer]').click()");p.w(400);p.sh('zcar');p.fin()
    def sal():
        p=P(b,'salud');p.go('bcagenda');p.top('^Julián',330);p.sh('zsal');p.fin()
    def may():
        p=P(b,'distribuidora');p.go('cheques','zmay');p.fin()
    def cmp():
        p=P(b,'camping');p.go('cmpmapa','zcmp');p.fin()
    def cor():
        p=P(b,'corralon');p.go('corrcalc');p.e("[...document.querySelectorAll('#view a')].find(a=>/Pared de ladrillo/.test(a.innerText)).click()");p.w(300);p.e("document.querySelector('#cc-m2').value='12';A.corrCalcGo()");p.w(300);p.e("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>/202/.test(e.textContent)&&!e.children.length);e&&e.scrollIntoView({block:'center'})})()");p.sh('zcor');p.fin()
    def est():
        p=P(b,'estacionamiento');p.go('estmapa','zest');p.fin()
    def alm():
        p=P(b,'mostrador');p.e("(()=>{pos.lines=[];go('vender');S.products.filter(p=>p.active&&p.stock>3&&p.unit==='u'&&/Yerba|Aceite|Galle/i.test(p.name)&&!isKit(p)).slice(0,3).forEach(x=>A.padd({dataset:{id:x.id}}))})()");p.w(600);p.cl();p.e("A.cobrar({dataset:{}})");p.w(600);p.bt('Transferencia',r='#modal-root');p.w(300);p.p.keyboard.press('F12')
        for _ in range(60):
            if p.e("[...document.querySelectorAll('body>*')].some(e=>!/^(SCRIPT|STYLE)$/.test(e.tagName)&&/Transferencia aprobada/.test(e.innerText||''))"):break
            p.w(300)
        p.w(700);p.sh('zalm');p.fin()
    def opt():
        p=P(b,'opticas');p.go('optlab','zopt');p.fin()
    for n,f in dict(med=med,gas=gas,rop=rop,dis=dis,gim=gim,tal=tal,car=car,sal=sal,may=may,cmp=cmp,cor=cor,est=est,alm=alm,opt=opt).items():paso(n,f)
    b.close()
