# Productos → «Ordenar»: repetidos, revisión, nombres, deshacer y fotos. Uso: python3 pruebas/ord1.py file:///…/index.html [productos.json] (demo con PRM=1 PRD=1 NPC=1 ORD=1)
import sys,json,io,os,threading,http.server
from PIL import Image
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
D=os.path.dirname(sys.argv[1].replace('file://',''))
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=D,**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=sv.serve_forever,daemon=True).start();U=f'http://localhost:{sv.server_port}/index.html'
o=io.BytesIO();Image.effect_noise((900,700),60).convert('RGB').save(o,'JPEG');F=o.getvalue()
def red(r):
    u=r.request.url;h={'access-control-allow-origin':'*','content-type':'application/json'}
    if 'localhost' in u or u[:5] in('data:','blob:'):return r.continue_()
    if '/api/v2/product' in u:
        if '7790895000997' in u and 'openfoodfacts' in u:return r.fulfill(status=200,headers=h,body=json.dumps({'status':1,'product':{'image_front_url':'https://images.openfoodfacts.org/x.jpg'}}))
        return r.fulfill(status=404,headers=h,body='{"status":0}')
    if 'images.openfoodfacts' in u:return r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'image/jpeg'},body=F)
    r.abort()
def entra(b,w,h):
    cx=b.new_context(viewport={'width':w,'height':h},service_workers='block');cx.route('**/*',red);pg=cx.new_page();pg.set_default_timeout(20000);pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(U+'#acceso');pg.wait_for_timeout(2500);pg.evaluate("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(2800)
    pg.evaluate("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove());go('inventario')");pg.wait_for_timeout(500);return pg
MK="""()=>{const b=S.products.find(p=>!p.archived&&!isKit(p)&&p.unit==='u'),mk=(id,n,c,pr,st,x)=>{const p=Object.assign(JSON.parse(JSON.stringify(b)),{id,name:n,sub:'',barcode:c,codes:[],price:pr,cost:50000,stock:st,img:'',imgOff:false,kit:undefined,pres:[],hist:false,archived:false,active:true},x||{});S.products.push(p);return p;};
 mk('a1','ZZ GALLETA UNO 100 GR','7790895000997',100000,10);mk('a2','ZZ GALLETA UNO 100G','77908950009970',100000,99);
 mk('b1','ZZ BEBIDA DOS','7790520026132',100000,5);mk('b2','ZZ BEBIDA DOS','7790895000430',100000,7);
 mk('c1','ZZ PRECIO TRES','cod3',100000,5);mk('c2','ZZ PRECIO TRES','cod3',120000,5);
 mk('n1','ZZ PAÃ‘AL  KNNOR 153GG','',100000,1);save();}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w,h in((1366,768),(390,800)):
        pg=entra(b,w,h);ev=pg.evaluate;ev(MK);ev("go('inventario')");pg.wait_for_timeout(400)
        chk(ev("[['7790040143241','77900401432410'],['7790040143241','779004014324'],['a','A']].every(x=>ORDPROD.mismoCod(...x))&&![['7790520026132','7790895000997'],['7790520026132',''],['12','1']].some(x=>ORDPROD.mismoCod(...x))"),f'{w}: reconoce el código mal tipeado y no mezcla códigos distintos')
        s=ev("ORDPROD.analizar().seg.map(([p,o])=>[p.id,o.id])");rv=ev("ORDPROD.analizar().rev.map(L=>L.map(p=>p.id).sort().join())");chk(['a1','a2'] in s,'seguro: igual nombre, precio y código');chk('b1,b2' in rv and 'c1,c2' in rv and not any('b1' in x or 'c1' in x for x in s),'otro código u otro precio va a revisar')
        pg.locator('[data-act=ordAbrir]').first.click();pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/ord_rep_{w}.png')
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.or-l').scrollWidth<=document.querySelector('.or-l').clientWidth+1"),'sin desborde')
        a0=ev("JSON.stringify([prod('a1'),prod('a2')].map(p=>[p.barcode,p.codes,p.stock,p.price]))")
        pg.locator('[data-orx=unir]').click();pg.wait_for_timeout(500);x=ev("[prod('a1'),prod('a2')]");chk(x[0]['stock']==10 and x[0]['price']==100000 and any(c['c']=='77908950009970' for c in x[0]['codes']) and x[1]['archived'],'une: conserva precio y stock, suma el código y archiva el otro');chk(ev("ORDPROD.analizar().seg.length")==0,'no quedan seguros')
        pg.locator('[data-orx=des]').click();pg.wait_for_timeout(500);chk(ev("JSON.stringify([prod('a1'),prod('a2')].map(p=>[p.barcode,p.codes,p.stock,p.price]))")==a0 and not ev("prod('a2').archived"),'deshacer deja todo como estaba')
        pg.locator('[data-ort=rev]').click();pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/ord_rev_{w}.png');pg.locator('[data-orx=no][data-a=b1],[data-orx=no][data-b=b1]').first.click();pg.wait_for_timeout(200);chk(not any('b1' in y for y in ev("ORDPROD.analizar().rev.map(L=>L.map(p=>p.id).join())")),'«Son distintos» no vuelve a aparecer')
        pg.locator('[data-orx=uno][data-a=c1],[data-orx=uno][data-b=c1]').first.click();pg.wait_for_timeout(300);chk('precios distintos' in pg.locator('.dlg').last.inner_text(),'avisa si el precio es distinto');pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(400);chk(ev("prod('c1').archived!==prod('c2').archived"),'une de a uno')
        pg.locator('[data-ort=nom]').click();pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/ord_nom_{w}.png');chk(pg.locator('.or-n:has([data-id=n1]) [type=text]').input_value()=='ZZ PAÑAL KNORR 153G','propone el nombre corregido');pg.locator('[data-orx=nom]').click();pg.wait_for_timeout(400);chk(ev("prod('n1').name")=='ZZ PAÑAL KNORR 153G','corrige');pg.locator('[data-orx=des]').click();pg.wait_for_timeout(300);chk('Ã‘' in ev("prod('n1').name"),'deshace el nombre')
        ev("S.products.forEach(p=>{if(!/^(a1|b1)$/.test(p.id))p.imgOff=true;})");pg.locator('[data-ort=fot]').click();pg.locator('[data-orx=fot]').click();pg.locator('#or-fe b').wait_for(timeout=20000);chk(ev("prod('a1').img.startsWith('data:image')&&prod('a1').img.length<45000&&!prod('b1').img"),'foto por código, liviana; si no hay, no inventa');chk(ev("prod('a1').price")==100000,'no toca precios')
        ev("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());[user,S.users.find(u=>u.id===user.id)].forEach(u=>{if(u){u.role='cajero';u.rol='cajero';}});go('inventario')");pg.wait_for_timeout(300);chk(not ev("SCREENS.inventario.render().includes('ordAbrir')") and ev("(A.ordAbrir(),!document.querySelector('.or-t'))"),'sólo el administrador');pg.close()
    if len(sys.argv)>2:
        pg=entra(b,1366,768);L=json.load(open(sys.argv[2]));r=pg.evaluate("""L=>{S.products=L.map(p=>({codes:[],pres:[],...p}));S.lotes=[];const t=performance.now(),A=ORDPROD.analizar(),ms=performance.now()-t,f=p=>[p.name,p.barcode,p.price,p.cost,p.stock,p.img?1:0];return{ms,seg:A.seg.map(x=>x.map(f)),rev:A.rev.map(x=>x.map(f)),nom:ORDPROD.nombres().map(([p,n])=>[p.name,n])}}""",L);json.dump(r,open('/tmp/ord-real.json','w'),ensure_ascii=False,indent=0);print('REAL',int(r['ms']),'ms · seguros',len(r['seg']),'· revisar',len(r['rev']),'· nombres',len(r['nom']))
        t=pg.evaluate("()=>{A.ordAbrir();const t=performance.now();document.querySelector('[data-orx=unir]').click();return[performance.now()-t,S.products.filter(p=>p.archived).length,ORDPROD.analizar().seg.length]}");print('REAL unir',t)
    b.close()
chk(not errs,'sin errores '+str(errs[:3]));print(sum(res),'/',len(res))
