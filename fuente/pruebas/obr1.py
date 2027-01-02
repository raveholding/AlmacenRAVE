# Capa OBRAS en la réplica local de la nube (Membranas): calculadora, presupuesto con fotos y PDF, salida y vuelta, anticipo, cobro, detalle y otro equipo.
# Uso: después de /tmp/rig/run2.sh (ver tools/clientes/nube-local/LEEME.md): python3 pruebas/obr1.py [carpeta de capturas]
import subprocess,json,base64,sys,re
from playwright.sync_api import sync_playwright
B='https://localhost:3443';R=[];E=[];O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
def ok(c,m):R.append(bool(c));print(('OK   ' if c else 'FALLA ')+str(m))
def cu(u,d=None):return subprocess.run(['curl','-sk','--noproxy','localhost',B+u]+(['--data-binary',d] if d else []),capture_output=True,text=True).stdout.strip()
sql=lambda q:cu('/__sql',q)
link=lambda o:B+'/#invitacion='+base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
sql("delete from public.comercios");sql("select public.rave_invitar_comercio('obra@prueba.test','Membranas Salta','OBRA-2026-TEST')")
from PIL import Image,ImageDraw
for n,c in(('antes1','#8a8f94'),('antes2','#6d7a80'),('despues1','#c9ced2')):
    im=Image.new('RGB',(3000,2000),c);d=ImageDraw.Draw(im)
    for i in range(0,3000,160):d.line((i,0,i+500,2000),fill='#555' if 'antes' in n else '#eee',width=14)
    d.text((100,100),n,fill='white');im.save('/tmp/%s.jpg'%n,quality=90)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def ab(u,w=1366,h=900,**k):
        g=b.new_context(ignore_https_errors=True,viewport={'width':w,'height':h},**k).new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]));g.goto(u);g.wait_for_timeout(3000);return g
    g=ab(link(dict(e='obra@prueba.test',c='OBRA-2026-TEST',n='Luis Dueño',q='Membranas Salta',d=1)));ev=g.evaluate
    g.fill('#cl-pw','Clave-Larga-Luis');g.click('#cl-go');g.wait_for_selector('#sec-ok',timeout=25000);g.check('#sec-ok');g.click('#modal-root [data-m=ok]');g.wait_for_selector('#panel:not([hidden])',timeout=25000);g.wait_for_timeout(2500)
    ok('Stock alerta' not in g.inner_text('#view') or ev("S.products.filter(p=>p.active&&!p.vbrSvc).length")==0,'nace sin productos');ok(ev("SCREENS.obras&&scrOk('obras')&&scrOk('corrcalc')"),'obras y calculadora en el menú')
    # calculadora = Ormiflex, sin productos
    C=lambda s,m,man=1:{x['k']+str(i):x['q'] for i,x in enumerate(ev("([s,m,man])=>OBRC.calc('membrana',{sup:s,m2:m,man}).map(x=>({k:x.k,q:x.q}))",[s,m,man]))}
    N=lambda s,m:[round(x,2) for x in ev("([s,m])=>OBRC.calc('membrana',{sup:s,m2:m,man:1}).map(x=>x.need)",[s,m])]
    ok(N('sin',100)==[30,120,1] and C('sin',100)['malu1']==12,'100 m² sin tránsito: 30 L, 12 rollos, 1 L (igual que Ormiflex)');ok(C('con',100)['mgeo1']==12 and N('con',100)[2]==100,'con tránsito: 12 rollos y 100 kg');ok(C('bajo',37)['mint1']==5 and N('bajo',37)[0]==11.1,'bajo piso 37 m²: 5 rollos');ok(C('sin',250)['malu1']==30 and N('sin',250)==[75,300,2.5],'250 m²: 75 L, 30 rollos, 2,5 L')
    # productos del negocio
    ev("""()=>{const r=S.rubros.find(x=>x.kind==='rubro').id;[['px-mem','Membrana con aluminio Profesional 40 kg','rollo 10 m²',1000000,600000,50],['px-imp18','Pintura asfáltica Profesional','x 18 L',1000000,700000,20],['px-imp4','Pintura asfáltica Profesional','x 4 L',350000,200000,20],['px-alu','Pintura asfáltica aluminizada Ormiflex 8','1 L',1000000,500000,20]].forEach(([id,name,sub,price,cost,stock])=>S.products.push({id,name,sub,rubro:r,price,cost,stock,unit:'u',barcode:'',active:true,menu:true,desc:'',img:''}));save();}""")
    r=ev("OBRC.calc('membrana',{sup:'sin',m2:41,man:1}).map(x=>[x.pid,x.q])");ok(r==[['px-imp18',1],['px-mem',5],['px-alu',1]],'elige el envase que sale menos: %s'%r)
    ev("go('corrcalc')");g.wait_for_timeout(600);g.fill('#cc-m2','41');g.click('#view [data-act=corrCalcGo]');g.wait_for_timeout(300);g.screenshot(path=O+'/o-calc.png');ok('5 u' in g.inner_text('#cc-res') and '$ 70.000' in g.inner_text('#cc-res'),'calculadora en pantalla con precio');g.select_option('#cc-res select','px-imp4');g.wait_for_timeout(200);ok('4 u' in g.inner_text('#cc-res'),'al cambiar el producto recalcula')
    for k,f in dict(liquida={'m2':'50'},techo={'an':'6','la':'8'},muro={'m2':'12'},revoque={'m2':'20'},hormigon={'m2':'20'},carpeta={'m2':'20'},piso={'m2':'20'},pintura={'m2':'80'}).items():
        g.click('#view [data-act=corrCalcTab][data-k=%s]'%k);g.wait_for_timeout(150);[g.fill('#cc-'+a,c) for a,c in f.items()];g.click('#view [data-act=corrCalcGo]');g.wait_for_timeout(200);t=g.inner_text('#cc-res');ok('HACE FALTA' in t.upper() and 'NaN' not in t and len(t.split('\n'))>3,'calculadora: '+k)
    # presupuesto como el de Membranas
    ev("go('obras')");g.wait_for_timeout(500);g.click('#view [data-act=obNueva]');g.wait_for_timeout(500)
    g.click('#ob-c');g.keyboard.type('Sonia');g.keyboard.press('Tab');g.wait_for_timeout(60)
    if g.evaluate('document.activeElement.id')!='ob-t':g.focus('#ob-t')
    g.keyboard.type('387 5375867',delay=30);ok(g.input_value('#ob-t')=='387 5375867' and g.locator('[data-act=obCli]').count()==1,'de un campo al otro no se pierde lo escrito');g.fill('#ob-nm','Dentro de la ciudad');g.fill('#ob-u','Mitre 100');g.select_option('#ob-te','Techo de chapa')
    def tar(i,t,q,pr):
        if g.locator('[data-ob="tar.%d.t"]'%i).count()==0:g.click('[data-act=obTar]');g.wait_for_timeout(200)
        g.fill('[data-ob="tar.%d.t"]'%i,t);g.fill('[data-ob="tar.%d.q"]'%i,q);g.fill('[data-ob="tar.%d.p"]'%i,pr)
    tar(0,'Imprimación sobre parapetos','20','1000');tar(1,'Colocación de membranas','41','10.000');tar(2,'Pintura aluminizada en costuras','10','1000')
    g.click('[data-act=obCalc]');g.wait_for_timeout(300);g.click('.ob-cal [data-act=corrCalcTab][data-k=membrana]');g.wait_for_timeout(200);g.fill('.ob-cal #cc-m2','41');g.click('.ob-cal [data-act=corrCalcGo]');g.wait_for_timeout(300);g.screenshot(path=O+'/o-cal2.png');g.click('#modal-root [data-m=ok]');g.wait_for_timeout(500)
    g.fill('[data-ob="mat.1.q"]','6');g.fill('[data-ob="mat.1.m"]','Profesional');g.wait_for_timeout(1000)
    t=g.inner_text('#ob-tot');ok('$ 440.000' in t and '$ 80.000' in t and '$ 520.000' in t and '$ 512.000' in t,'mismas cuentas que su presupuesto: 440.000 + 80.000 = 520.000; contado 512.000')
    ok(ev("quotes().length")==1 and ev("quotes()[0].n").startswith('P1-'),'se guarda solo, con número')
    g.set_input_files('[data-ob-up=fa]',['/tmp/antes1.jpg','/tmp/antes2.jpg']);g.wait_for_timeout(2500);ok(ev("quotes()[0].obra.fa.length")==2 and ev("S.evid.every(e=>e.bytes<400000&&e.path)"),'fotos del antes, achicadas y con su lugar en la nube')
    g.fill('[data-ob="fa.0.t"]','Parapeto con filtración');g.click('.ob-det details summary');g.fill('#ob-no','Colocación 100 % adherida\nDuración del trabajo: 3 a 5 días hábiles');g.wait_for_timeout(1000);g.screenshot(path=O+'/o-pre.png',full_page=True)
    def pdf(t,n):
        ev("window.__obPdf=null");g.click('#view [data-act=obPdf][data-t=%s]'%t);next((1 for _ in range(60) if ev('!!window.__obPdf') or g.wait_for_timeout(300)),0)
        x=ev("new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(window.__obPdf)})");open(O+'/'+n+'.pdf','wb').write(base64.b64decode(x));return subprocess.run(['pdftotext','-layout',O+'/'+n+'.pdf','-'],capture_output=True,text=True).stdout
    t=pdf('pre','o-presupuesto');ok(all(x in t for x in('PRESUPUESTO','Sonia','Colocación de membranas','$ 410.000','$ 520.000','$ 512.000','Garantía','387 5375867','Luis Herrera','Parapeto con filtración','Techo de')),'PDF del presupuesto completo')
    ev("window.open=(u)=>{window.__wa=u;return null}");g.screenshot(path=O+'/o-listo.png')
    with g.expect_download() as d:g.click('#modal-root [data-k=wa]')
    ok(d.value.suggested_filename.endswith('.pdf') and '5493875375867' in ev("window.__wa") and ev("quotes()[0].obra.et")=='env','WhatsApp: baja el PDF, abre el chat del cliente y queda Enviado (%s)'%d.value.suggested_filename)
    # aceptado, salida y vuelta
    g.click('#view [data-act=obEt]');g.wait_for_timeout(500);ok('Soplete' in g.inner_text('#view'),'herramientas de siempre');g.locator('.ob-hr input').first.check();g.wait_for_timeout(300);g.fill('#ob-hn','Andamio');g.click('[data-act=obHer]');g.wait_for_timeout(300)
    g.fill('#ob-ll-1','7');g.click('[data-act=obSale]');g.wait_for_timeout(600);ok(ev("[prod('px-mem').stock,prod('px-imp18').stock,prod('px-alu').stock]")==[43,19,19] and ev("quotes()[0].obra.et")=='obra','la salida baja el stock: 7 rollos, 1 y 1')
    g.screenshot(path=O+'/o-lle.png',full_page=True);t=pdf('lle','o-hoja');ok('HOJA DE OBRA' in t and 'Andamio' in t and '$' not in t,'hoja de obra sin precios');g.click('#modal-root [data-m=x]')
    g.fill('#ob-vu-1','1');g.click('[data-act=obVuelve]');g.wait_for_timeout(500);ok(ev("prod('px-mem').stock")==44,'lo que vuelve entra al stock');g.fill('#ob-vu-1','99');g.click('[data-act=obVuelve]');g.wait_for_timeout(200);ok(ev("prod('px-mem').stock")==44,'no vuelve más de lo que salió')
    # anticipo
    ev("go('caja')");g.wait_for_timeout(500)
    if g.locator('#ap').count():g.fill('#ap','1000');g.click('[data-act=openCaja]');g.wait_for_timeout(600)
    ev("OBRA.abre(quotes()[0].id,'pre')");g.wait_for_timeout(500);g.click('[data-act=obAnt]');g.wait_for_timeout(300);ok(g.input_value('#ob-ap') in('312000','312.000'),'propone 60 %% de anticipo (%s)'%g.input_value('#ob-ap'));g.click('#modal-root [data-m=ok]');g.wait_for_timeout(700)
    r=ev("(()=>{const r=commitSale('efectivo','',undefined,pos.lines,{});return r.err||r.sale.total})()");ok(r==31200000 and ev("quotes()[0].obra.ant[0].a")==31200000,'anticipo cobrado en Vender y anotado en la obra (%s)'%r);ev("pos.lines=[];pos.cust=''")
    # terminado
    ev("OBRA.abre(quotes()[0].id,'fin')");g.wait_for_timeout(600);g.set_input_files('[data-ob-up=fd]','/tmp/despues1.jpg');g.wait_for_timeout(1800);g.click('[data-act=obGas]');g.wait_for_timeout(200);g.fill('[data-ob="gas.0.t"]','Flete');g.fill('[data-ob="gas.0.a"]','15000');g.check('[data-ob="gas.0.c"]');g.wait_for_timeout(300);g.check('[data-ob=cont]');g.wait_for_timeout(600)
    t=g.inner_text('#ob-tot');ok('$ 535.000' in t and '$ 527.000' in t and '$ 215.000' in t,'total con gasto 535.000, contado 527.000, saldo 215.000');ok('después de materiales' in g.inner_text('#view'),'el dueño ve lo que queda');g.screenshot(path=O+'/o-fin.png',full_page=True)
    s0=ev("prod('px-mem').stock");g.click('[data-act=obCobrar]');g.wait_for_timeout(700);ok('la obra' in g.inner_text('#view') ,'pasa a Vender');r=ev("(()=>{const r=commitSale('efectivo','',undefined,pos.lines,{});return r.err||r.sale.total})()");ok(r==21500000 and ev("quotes()[0].obra.et")=='fac' and ev("prod('px-mem').stock")==s0,'saldo cobrado, sin bajar el stock dos veces (%s)'%r);ev("pos.lines=[]")
    ev("OBRA.abre(quotes()[0].id,'fin')");g.wait_for_timeout(600);t=pdf('fin','o-detalle');ok(all(x in t for x in('DETALLE DEL TRABAJO','Antes','Después','Flete','Anticipo recibido','SALDO','Venta ')),'PDF del trabajo terminado con antes, después, gastos y venta');g.click('#modal-root [data-m=x]')
    ok('De obra' in ev("(go('presup'),SCREENS.presup.render())"),'Presupuestos ofrece «De obra»')
    # sin salida registrada, baja al cobrar
    s0=ev("prod('px-alu').stock");ev("()=>{go('obras')}");g.click('#view [data-act=obVolver]');g.wait_for_timeout(300);g.click('#view [data-act=obNueva]');g.wait_for_timeout(300);g.fill('#ob-c','Otro');g.click('.ob-det [data-act=obMat]');g.wait_for_timeout(200);g.fill('[data-ob="mat.0.t"]','aluminizada');g.wait_for_timeout(100);v=ev("pfull(prod('px-alu'))");g.fill('[data-ob="mat.0.t"]',v);g.keyboard.press('Tab');g.wait_for_timeout(500);ok(ev("OBRA.cur().obra.mat[0].p")==1000000 and ev("OBRA.cur().obra.mat[0].q")==1,'elegir un producto trae su precio');g.fill('[data-ob="mat.0.q"]','2');g.wait_for_timeout(900)
    g.click('#view [data-act=obTab][data-t=fin]');g.wait_for_timeout(300);g.click('[data-act=obCobrar]');g.wait_for_timeout(500);ev("commitSale('efectivo','',undefined,pos.lines,{})");ok(ev("prod('px-alu').stock")==s0-2,'sin salida registrada, el stock baja al cobrar');ev("pos.lines=[]")
    ev("pvxSubirPend()");ev("cloudSync(true)");g.wait_for_timeout(5000);x=sql("select string_agg(datos::text,'') from public.registros where coleccion='presup'");ok('"obra":' not in x and 'Mitre' not in x  and '5375867' not in x and '__pii' in x,'en la nube, teléfono, dirección y detalle de la obra viajan cifrados')
    # otro equipo, celular
    d=ab(B+'/#acceso',390,844,has_touch=True,is_mobile=True);d.fill('#cl-em','obra@prueba.test');d.fill('#cl-pw','Clave-Larga-Luis');d.click('#cl-go');d.wait_for_selector('#panel:not([hidden])',timeout=30000);d.wait_for_timeout(4000)
    q=d.evaluate("quotes().filter(q=>q.obra&&q.custName==='Sonia').map(q=>[q.obra.et,q.obra.ubic,q.obra.fa.length,q.obra.ant.length])");ok(q==[['fac','Mitre 100',2,1]],'otro equipo ve la obra completa: %s'%q)
    d.evaluate("go('obras')");d.wait_for_timeout(700);d.screenshot(path=O+'/o-cel0.png')
    for t in('pre','lle','fin'):
        d.evaluate("t=>OBRA.abre(quotes().find(q=>q.custName==='Sonia').id,t)",t);d.wait_for_timeout(700);ok(d.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'celular sin desborde: '+t);d.wait_for_timeout(900);ok(t=='lle' or d.evaluate("[...document.querySelectorAll('img[data-ob-f]')].length>0&&[...document.querySelectorAll('img[data-ob-f]')].every(i=>i.naturalWidth>300)"),'las fotos se ven en el otro equipo: '+t);d.screenshot(path=O+'/o-cel-%s.png'%t,full_page=True)
    d.evaluate("go('corrcalc')");d.wait_for_timeout(500);d.fill('#cc-m2','41');d.click('#view [data-act=corrCalcGo]');d.wait_for_timeout(300);d.screenshot(path=O+'/o-cel-calc.png',full_page=True);ok(d.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'celular sin desborde: calculadora')
print(E,sum(R),'de',len(R));print(cu('/__errs')[:600])
