from capturar_free_base import *
from lib import _fuente
import json
BOX="(e)=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}"
with sync_playwright() as pw:
    b=pw.chromium.launch()
    cx=b.new_context(viewport={'width':400,'height':820},device_scale_factor=2.25,has_touch=True,is_mobile=True,locale='es-AR',timezone_id='America/Argentina/Salta')
    cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    cx.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=CSS,headers={'Access-Control-Allow-Origin':'*'}));cx.route('**/fonts.gstatic.com/**',_fuente)
    g=cx.new_page();g.clock.install(time=HORA);g.goto('http://localhost:8078/index.html',wait_until='load');g.wait_for_timeout(2500)
    def sh(n):g.evaluate("document.activeElement&&document.activeElement.blur()");g.evaluate(SX);g.wait_for_timeout(400);g.screenshot(path=f's/{n}.jpg',**J)
    def ver(r='#modal-root'):return g.evaluate("r=>[...document.querySelectorAll(r+' button,'+r+' input,'+r+' select,'+r+' textarea')].filter(x=>x.offsetParent).map(x=>x.tagName[0]+':'+(x.id||x.name||'')+':'+(x.placeholder||x.innerText||x.value||'').trim().replace(/\\s+/g,' ').slice(0,40)+'/'+(x.dataset.act||x.dataset.m||x.dataset.npt||'')).join(' | ')",r)
    sh('h1');print(ver('body'))
    v=iter(['Verdulería La Huerta','Laura','3870000000'])
    for e in g.locator('input:visible').all():
        if e.get_attribute('type')=='checkbox':e.check(force=True)
        else:
            x=next(v,None);x and e.fill(x)
    sh('h2');g.locator('#w5').fill('Verdulería');g.evaluate('scrollTo(0,0);document.querySelectorAll("*").forEach(e=>{if(e.scrollTop)e.scrollTop=0})');sh('h2b')
    c=g.locator('button:visible',has_text='Continuar').first;print('continuar',c.evaluate(BOX));c.click();g.wait_for_timeout(1200);sh('h3');print(ver('body'))
    k=secrets.token_urlsafe(10)+'A1'
    for e,x in zip(g.locator('input:visible').all(),['Laura','Ejemplo','laura@example.com','3870000000',k]):e.fill(x)
    g.locator('button:visible',has_text='Crear mi cuenta').click();g.wait_for_timeout(2000);sh('h4')
    for i in range(8):
        x=g.locator('button:visible').filter(has_text=re.compile('Ya lo guard|Google o correo|Ahora no|Más tarde|Omitir',16))
        if not x.count():break
        x.first.click();g.wait_for_timeout(900)
    print(g.evaluate("[curScreen,S.products.length]"));sh('h5')
    print(g.evaluate("JSON.stringify((S.rubros||[]).slice(0,20))")[:1200])
    g.add_style_tag(content='[data-act=frNube],#toast,.toast{display:none!important}')
    R={}
    g.evaluate("S.rubros[0].name='Verdulería';S.rubros[0].mNom='Verdulería';S.rubros[0].color='#1f8a4c';save()")
    def box(n,js):
        r=g.evaluate("js=>{const e=eval(js);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}",js);R[n]=r;print(n,r)
    BT="[...document.querySelectorAll('button')].filter(e=>e.offsetParent)"
    def clk(js):g.evaluate("js=>eval(js).click()",js);g.wait_for_timeout(700)
    g.evaluate("go('inicio')");g.wait_for_timeout(600);sh('v0');box('v0nuevo',BT+".find(e=>/Nuevo producto|Nuevo\\s+producto/.test(e.innerText))")
    g.evaluate("go('inventario')");g.wait_for_timeout(600)
    clk(BT+".find(e=>/^\\W*Producto$/.test(e.innerText.trim()))")
    g.fill('#pm-n','Tomate redondo');g.select_option('#pm-r',label='Verdulería');g.select_option('#pm-u',label='Kg.');g.wait_for_timeout(300);g.fill('#pm-c','1700');g.fill('#pm-f','2500');g.fill('#pm-st','40');g.evaluate("document.querySelector('#pm-f').dispatchEvent(new Event('change',{bubbles:true}))")
    g.wait_for_timeout(400)
    g.evaluate("(()=>{const e=document.querySelector('#pm-n');let p=e;while(p&&!(p.scrollHeight>p.clientHeight+20&&/auto|scroll/.test(getComputedStyle(p).overflowY)))p=p.parentElement;p.scrollTop+=e.getBoundingClientRect().top-205})()");sh('v1');box('v1n',"document.querySelector('#pm-n')");box('v1u',"document.querySelector('#pm-u')");box('v1f',"document.querySelector('#pm-f')");box('v1ok',BT+".find(e=>e.innerText.trim()==='Guardar')")
    print(ver())
    g.evaluate("document.querySelector('#pm-f').scrollIntoView({block:'center'})");sh('v2');box('v2f',"document.querySelector('#pm-f')");box('v2st',"document.querySelector('#pm-st')")
    clk(BT+".find(e=>e.innerText.trim()==='Guardar')");g.wait_for_timeout(700);print(g.evaluate("[S.products.length,document.querySelector('#modal-root').innerText.slice(0,300)]"));sh('v3')
    print(g.evaluate("JSON.stringify(S.products[0])")[:900])
    g.evaluate("""()=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());const t=S.products[0];[['Papa',1200,800,60],['Banana',2200,1500,25],['Cebolla',1300,850,30],['Lechuga',3000,1900,4],['Manzana roja',3200,2100,18],['Zanahoria',1400,900,22]].forEach((a,i)=>{const p=JSON.parse(JSON.stringify(t));p.id='vf'+i;p.name=a[0];p.price=a[1]*100;p.cost=a[2]*100;p.stock=a[3];if(p.ean)p.ean='';if(p.codes)p.codes=[];p.plu='';S.products.push(p)});save();go('inicio');go('inventario')}""");g.wait_for_timeout(700);sh('v4');g.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>!e.children.length&&/^General$/.test(e.textContent.trim())&&e.getBoundingClientRect().top>300);e&&scrollBy({top:e.getBoundingClientRect().top-120,behavior:'instant'})})()");sh('v5')
    AV="(()=>{const e=[...document.querySelectorAll('#view *')].filter(e=>/Todavía no guardaste/.test(e.textContent)&&!e.querySelector('h1,h2,h3')).sort((a,b)=>b.textContent.length-a.textContent.length)[0];e&&e.remove()})()"
    g.evaluate("go('caja')");g.wait_for_timeout(500);g.evaluate(AV);ic=g.locator('#view input:visible').first;ic.fill('20000');g.evaluate("document.activeElement.scrollIntoView({block:'center'})");sh('v6');box('v6ok',BT+".filter(e=>/Abrir caja/.test(e.innerText)).pop()");clk("[...document.querySelectorAll('#view button')].filter(e=>/Abrir caja/.test(e.innerText)&&e.offsetParent).pop()")
    g.evaluate("go('vender')");g.wait_for_timeout(900);g.evaluate(AV)
    print(g.evaluate("[...document.querySelectorAll('#view [data-act=padd]')].filter(e=>e.offsetParent).map(e=>e.innerText.trim().replace(/\\s+/g,' ')+' '+Math.round(e.getBoundingClientRect().top)).join(' | ')"))
    g.evaluate("(()=>{const e=[...document.querySelectorAll('#view [data-act=padd]')].find(e=>e.offsetParent);e&&scrollBy({top:e.getBoundingClientRect().top-200,behavior:'instant'})})()");sh('v7');box('v7t',"[...document.querySelectorAll('#view [data-act=padd]')].find(e=>/Tomate/.test(e.innerText)&&e.offsetParent)")
    g.fill('#psearch','tom');g.wait_for_timeout(900);g.evaluate("document.querySelector('#psearch').scrollIntoView({block:'start'});scrollBy(0,-130)");g.wait_for_timeout(300);g.evaluate(SX);g.screenshot(path='s/v7.jpg',**J);print('res',g.evaluate("[...document.querySelectorAll('#view *')].filter(e=>!e.children.length&&/Tomate/.test(e.textContent)&&e.offsetParent).map(e=>[e.textContent,Math.round(e.getBoundingClientRect().x),Math.round(e.getBoundingClientRect().y)])"));g.fill('#psearch','');g.evaluate('scrollTo(0,0)')
    OK="()=>{const x=[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/^Listo$/.test(e.innerText.trim()));x&&x.click()}"
    def suma(pid,q):
        g.evaluate("i=>A.padd({dataset:{id:i}})",pid);g.wait_for_timeout(300)
        g.evaluate("""([i,q])=>{const l=pos.lines.find(l=>(l.id||l.pid||l.prod)===i)||pos.lines[pos.lines.length-1];l.qty=q}""",[pid,q]);g.evaluate("posCart()");g.wait_for_timeout(200);g.evaluate(OK)
    t0=g.evaluate("S.products[0].id")
    for a,q in((t0,1.5),('vf0',2),('vf1',1)):suma(a,q)
    print(g.evaluate("JSON.stringify(pos.lines)")[:600])
    g.wait_for_timeout(2500);g.evaluate("(()=>{const e=[...document.querySelectorAll('#view [data-act=prm]')].filter(x=>x.offsetParent)[0];scrollBy({top:e.getBoundingClientRect().top-210,behavior:'instant'})})()");sh('v8');box('v8c',BT+".find(e=>/Ver ticket y cobrar/.test(e.innerText))")
    COB="[...document.querySelectorAll('#view [data-act=cobrar]')].filter(e=>e.offsetParent).pop().click()"
    g.evaluate(COB);g.wait_for_timeout(700);g.locator('#modal-root button:visible',has_text='$ 10.000').last.click();g.wait_for_timeout(400);g.evaluate("(()=>{const e=document.querySelector('#rcv');e&&e.scrollIntoView({block:'center'})})()");sh('v9');box('v9ok',BT+".find(e=>/CONFIRMAR COBRO/.test(e.innerText))")
    clk(BT+".find(e=>/CONFIRMAR COBRO/.test(e.innerText))");g.wait_for_timeout(900);sh('w0')
    def cerrar():
        for _ in range(4):g.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");g.wait_for_timeout(150)
    cerrar()
    g.evaluate("""()=>{const t=Date.now();[['Rosa','Díaz'],['Jorge','Paz']].forEach((n,i)=>S.customers.push({id:'c'+i,num:i+1,name:n[0],last:n[1],wa:'+54938700201'+(37+i),cards:[],cardSecrets:{},consent:{},ts:t,status:'activo',limit:5000000,secret:'x'+i,channel:'minorista',term:30}));save()}""")
    for c,L in(('c0',(('vf4',2),('vf2',1))),('c1',(('vf3',1),('vf1',2)))):
        g.evaluate("go('vender')");g.wait_for_timeout(500)
        for a,q in L:suma(a,q)
        g.evaluate("c=>{A.fpay({dataset:{m:'fiado'}});A.cbcust({dataset:{id:c}})}",c);g.wait_for_timeout(300);g.evaluate(COB);g.wait_for_timeout(700)
        g.evaluate("[...document.querySelectorAll('#modal-root button')].find(e=>/Mandar a Fiado/.test(e.innerText)).click()");g.wait_for_timeout(500)
        g.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/CONFIRMAR/.test(e.innerText)).click()");g.wait_for_timeout(1200);cerrar()
    print(g.evaluate("JSON.stringify(S.customers.map(c=>debtOf(c.id)))+S.sales.length+' '+S.products.map(p=>p.name+p.stock)"))
    g.evaluate("go('clientes')");g.wait_for_timeout(600);sh('w1')
    g.evaluate("go('inventario')");g.wait_for_timeout(700);g.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].find(e=>!e.children.length&&/^Lechuga/.test(e.textContent.trim()));e&&scrollBy({top:e.getBoundingClientRect().top-230,behavior:'instant'})})()");sh('w2')
    g.evaluate("go('inicio')");g.wait_for_timeout(500);g.evaluate(AV);sh('w4')
    g.evaluate("go('caja')");g.wait_for_timeout(500);g.evaluate("[...document.querySelectorAll('#view button')].filter(e=>e.offsetParent).find(e=>/Arqueo y cierre/.test(e.innerText)&&e.dataset.act).click()");g.wait_for_timeout(800);g.fill('#aq-d','28350');g.wait_for_timeout(400);g.evaluate("[...document.querySelectorAll('#view *')].filter(e=>!e.children.length&&/sin diferencia|falta|sobra/.test(e.textContent)).map(e=>e)[0].scrollIntoView({block:'center'})");sh('w5')
    json.dump(R,open('rects.json','w'))
