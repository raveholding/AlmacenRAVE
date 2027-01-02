# V29.8 · Carga rápida: pestañas, varios códigos, unir repetidos, foto automática y pegada. Uso: python3 pruebas/pr1.py file:///…/index.html (demo con PRM=1 PRD=1 NPC=1)
import sys,json,io,base64,os,threading,http.server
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
def foto(col):
    b=io.BytesIO();im=Image.effect_noise((900,700),60).convert('RGB');im.paste(col,(100,100,800,600));im.save(b,'JPEG');return b.getvalue()
F=foto('#c22');F2=foto('#22c');OFF=[]
def red(r):
    u=r.request.url
    if 'localhost' in u or u[:5] in('data:','blob:'):return r.continue_()
    if 'openfoodfacts.org/api' in u:
        OFF.append(u);h={'access-control-allow-origin':'*','content-type':'application/json'}
        if '7790895000997' in u:return r.fulfill(status=200,headers=h,body=json.dumps({'status':1,'product':{'product_name':'Gaseosa de prueba','brands':'Marca','quantity':'1,5 L','image_front_url':'https://images.openfoodfacts.org/images/products/x/front.400.jpg'}}))
        return r.fulfill(status=404,headers=h,body='{"status":0}')
    if '/api/v2/product' in u:return r.fulfill(status=404,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{"status":0}')
    if 'images.openfoodfacts' in u:return r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'image/jpeg'},body=F)
    if 'google.com' in u:return r.fulfill(status=200,body='<h1>g</h1>',content_type='text/html')
    r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w,hh in((1600,834),(390,800)):
        cx=b.new_context(viewport={'width':w,'height':hh},service_workers='block',permissions=['clipboard-read','clipboard-write']);cx.route('**/*',red);pg=cx.new_page();pg.set_default_timeout(6000);ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:250]));pg.on('console',lambda m:m.type=='error' and('producto:' in m.text or 'Content Security' in m.text) and errs.append(m.text[:250]))
        pg.goto(U+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(2800)
        ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove());go('inventario')");pg.wait_for_timeout(600);OFF.clear()
        cierra="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())";R=ev("S.rubros.find(r=>r.kind==='rubro').id")
        ev("A.pedit({dataset:{id:''}})");pg.wait_for_timeout(500);chk(pg.locator('.dlg.np [role=tab]').count()==6,f'{w}: seis pestañas')
        ids='pm-n,pm-r,pm-u,pm-c,pm-t,pm-p,pm-f,pm-st,pm-b,pm-sub,pm-gr,pm-plu,pm-mk,pm-d,pm-e,pm-m,pm-a,pm-ns,pm-ms,pm-imgf,np-pr,np-sk,np-cl,np-fa,np-iv,np-mi'.split(',');chk(all(ev("!!document.getElementById('%s')"%i) for i in ids),'están todos los campos')
        alto=ev("(()=>{const m=document.querySelector('.dlg.np .mb');return[m.scrollHeight,m.clientHeight,m.scrollWidth-m.clientWidth]})()");chk(alto[2]<=1 and(w<900 or alto[0]<=alto[1]+90),'en computadora entra sin bajar %s'%alto);pg.screenshot(path='/tmp/pr_a%d.png'%w)
        chk(ev("(()=>{const r=document.querySelector('.dlg.np .mf').getBoundingClientRect(),h=document.querySelector('.dlg.np h3').getBoundingClientRect();return r.bottom<=innerHeight+1&&h.top>=0})()"),'título y Guardar a la vista')
        # foto sola + nombre
        pg.fill('#pm-b','7790895000997');pg.wait_for_timeout(4200);chk(ev("document.getElementById('pm-imgv').src.startsWith('data:image')"),'foto puesta sola por el código');chk(pg.input_value('#pm-n')!='','completa el nombre: '+pg.input_value('#pm-n'));chk('Open Food Facts' in pg.locator('#pm-imgs').inner_text(),'dice de dónde salió');pg.screenshot(path='/tmp/pr_b%d.png'%w)
        pg.select_option('#pm-r',R);pg.fill('#pm-c','1000');pg.fill('#pm-f','1500');pg.fill('#pm-n','Uno %d'%w);pg.locator('#pr-otro').click();pg.wait_for_timeout(900)
        x=ev("S.products.find(p=>p.name==='Uno %d')"%w);chk(x and x['img'].startswith('data:image') and len(x['img'])<45000 and x['price']==150000,'guarda con foto liviana (%d KB)'%(len(x['img'])//1365));chk(pg.locator('.dlg.np').count()==1 and pg.input_value('#pm-n')=='' and pg.input_value('#pm-r')==R,'«Guardar y cargar otro» abre uno nuevo con el mismo rubro')
        chk(ev("document.activeElement.id")=='pw-q','listo para escanear')
        # sin foto en la web + Google
        pg.fill('#pm-b','7790520026132');pg.wait_for_timeout(1600);chk('Foto de Google' in pg.locator('#pm-imgs').inner_text(),'sin foto: lo dice y ofrece Google')
        pg.fill('#pm-n','Dos %d'%w);COP="async b=>{const x=await(await fetch('data:image/png;base64,'+b)).blob();await navigator.clipboard.write([new ClipboardItem({'image/png':x})])}"
        def png(d):
            o=io.BytesIO();Image.open(io.BytesIO(d)).resize((300,240)).save(o,'PNG');return base64.b64encode(o.getvalue()).decode()
        pg.evaluate("window.__csp=1");ev("async b=>{const a=Uint8Array.from(atob(b),c=>c.charCodeAt(0));await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([a],{type:'image/png'})})])}",png(F))
        ev("window.open=()=>null;document.getElementById('pw-gimg').click()");pg.wait_for_timeout(900);ev("dispatchEvent(new Event('focus'))");pg.wait_for_timeout(600);chk('imagen anterior' in pg.locator('#pm-imgs').inner_text(),'no pega la imagen vieja')
        ev("async b=>{const a=Uint8Array.from(atob(b),c=>c.charCodeAt(0));await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([a],{type:'image/png'})})])}",png(F2));ev("dispatchEvent(new Event('focus'))");pg.wait_for_timeout(900);chk('Foto pegada' in pg.locator('#pm-imgs').inner_text(),'vuelve de Google y se pega sola')
        # códigos
        pg.select_option('#pm-r',R);pg.fill('#pm-f','900');pg.locator('#pr-t-k').click();pg.fill('#cd-n','7790895000997');pg.locator('#cd-ok').click();chk('es de «Uno' in pg.locator('#cd-e').inner_text(),'no deja repetir un código de otro producto');pg.fill('#cd-n','PROMO-%d'%w);pg.locator('#cd-ok').click();pg.fill('#cd-n','CAJA-%d'%w);pg.fill('#cd-u','6');pg.locator('#cd-ok').click();pg.wait_for_timeout(100);pg.screenshot(path='/tmp/pr_c%d.png'%w);pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(500)
        d=ev("S.products.find(p=>p.name==='Dos %d')"%w);chk(d and d['codes']==[{'c':'PROMO-%d'%w,'u':1},{'c':'CAJA-%d'%w,'u':6}] and d['barcode']=='7790520026132','guarda los códigos extra')
        I=d['id'];chk(ev("['7790520026132','PROMO-%d','CAJA-%d'].every(c=>PRK.codDe(c)&&PRK.codDe(c).id==='%s'&&rpFind(c).p.id==='%s')"%(w,w,I,I)),'los tres códigos encuentran el producto');chk(ev("prodMatch(prod('%s'),invQueryParse('PROMO-%d'))"%(I,w)) and ev("pcBusca('PROMO-%d').p.id"%w)==I,'también en Inventario y Consultar precio')
        ev("S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});prod('%s').stock=50;pos.lines=[];go('vender')"%I);pg.wait_for_timeout(500);ev("addByCode('PROMO-%d');addByCode('CAJA-%d')"%(w,w));chk(ev("pos.lines.reduce((a,l)=>a+l.qty,0)")==7,'Vender: suma 1 con el extra y 6 con la caja');ev("pos.lines=[];go('inventario')");pg.wait_for_timeout(300)
        # editar sin tocar
        a=ev("JSON.stringify(prod('%s'))"%I);ev("A.pedit({dataset:{id:'%s'}})"%I);pg.wait_for_timeout(500);pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(400);z=json.loads(a);y=ev("prod('%s')"%I);chk({k:v for k,v in y.items() if k!='msec' and k not in('sku','marca')}=={k:v for k,v in z.items() if k!='msec' and k not in('sku','marca')},'abrir y guardar no cambia nada')
        # cambio de etiqueta
        ev("A.pedit({dataset:{id:'%s'}})"%I);pg.wait_for_timeout(400);pg.fill('#pm-b','EVENTO-%d'%w);chk(pg.locator('#cd-old').is_checked(),'al cambiar el código ofrece seguir leyendo el anterior');pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(400);y=ev("prod('%s')"%I);chk(y['barcode']=='EVENTO-%d'%w and any(k['c']=='7790520026132' for k in y['codes']),'quedan los dos')
        ev("A.pedit({dataset:{id:'%s'}})"%I);pg.wait_for_timeout(400);pg.locator('#pr-t-k').click();ev("[...document.querySelectorAll('.cd-r')].find(r=>r.textContent.includes('7790520026132')).querySelector('[data-cdp]').click()");pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(400);y=ev("prod('%s')"%I);chk(y['barcode']=='7790520026132' and any(k['c']=='EVENTO-%d'%w for k in y['codes']) and len({k['c'] for k in y['codes']})==len(y['codes']),'vuelve al de siempre sin perder el del evento')
        # código duplicado bloqueado como principal
        ev("A.pedit({dataset:{id:''}})");pg.wait_for_timeout(400);pg.fill('#pm-n','X');pg.select_option('#pm-r',R);pg.fill('#pm-f','1');pg.fill('#pm-b','PROMO-%d'%w);pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(200);chk('Ya existe otro producto' in pg.locator('.dlg.np .merr').inner_text(),'un extra no se puede repetir como principal')
        pg.locator('#pr-t-d').click();pg.fill('#pm-b','');pg.select_option('#pm-u','kg');ev("document.getElementById('pm-plu').value='abc'");pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(200);chk(pg.locator('#pm-plu').is_visible(),'un error abre la pestaña donde está');ev(cierra)
        # sumar etiqueta nueva
        ev("A.pedit({dataset:{id:''}})");pg.wait_for_timeout(400);pg.fill('#pw-q','NUEVA-%d'%w);pg.locator('.pr-et button').click();pg.fill('#pk-q','Uno %d'%w);pg.wait_for_timeout(150);pg.locator('.pk-i').first.click();pg.wait_for_timeout(400);chk(ev("PRK.codDe('NUEVA-%d').name"%w)=='Uno %d'%w,'cambió la etiqueta: se suma a uno que ya está');ev(cierra)
        # unir
        ev("S.products.push({id:'rep%d',name:'Uno repetido',rubro:'%s',unit:'u',price:160000,cost:0,stock:5,barcode:'REP-%d',active:true,menu:false,desc:'',codes:[{c:'REPX-%d',u:1}]});prod('%s').stock=10"%(w,R,w,w,x['id']));ev("(()=>{const a=prod('%s'),b=prod('rep%d');A.prkUnir(a,b)})()"%(x['id'],w));pg.wait_for_timeout(200);t=pg.locator('#modal-root').inner_text();chk('precios distintos' in t,'avisa que tienen otro precio');pg.locator('[value=suma]').check();pg.screenshot(path='/tmp/pr_d%d.png'%w);pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(400)
        chk(ev("[prod('%s').stock,prod('%s').price,prod('rep%d').archived,prod('rep%d').stock,PRK.codDe('REP-%d').id===PRK.codDe('REPX-%d').id&&PRK.codDe('REP-%d').id==='%s']"%(x['id'],x['id'],w,w,w,w,w,x['id']))==[15,150000,True,0,True],'une: códigos juntos, stock sumado, precio igual y el otro archivado')
        # mayorista, opciones y menú: pestañas propias, se guardan y los errores abren la que corresponde
        ev("A.pedit({dataset:{id:'%s'}})"%I);pg.wait_for_timeout(400);chk(pg.locator('.dlg.np details.pf-ws,.dlg.np details.pf-adv').count()==0 and all(ev("document.getElementById('pr-p-%s').contains(document.getElementById('%s'))"%(a,c)) for a,c in(('w','wp-box'),('w','wp-fl'),('o','pm-lt'),('o','pm-ns'),('o','pm-a'),('o','kit-on'),('m','pm-m'),('m','pm-d'),('m','pm-e'),('m','pm-ms'),('o','pm-del'))),'mayorista, opciones y menú, sin nada plegado')
        LV=ev("wsConf().levels.map(l=>l.id)");pg.locator('#pr-t-w').click();pg.fill('#wp-q-'+LV[0],'6');pg.locator('#pr-t-d').click();pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(250);chk(pg.locator('#pr-p-w').is_visible() and 'cargá el precio' in pg.locator('.dlg.np .merr').inner_text(),'error de mayorista: abre Mayorista');pg.fill('#wp-t-'+LV[0],'4800');chk(pg.input_value('#wp-u-'+LV[0])=='800' and pg.locator('#pr-t-w .pr-c').inner_text()=='1','calcula por unidad y cuenta la presentación')
        pg.locator('#pr-t-m').click();pg.fill('#pm-d','Bien fría');pg.locator('#pm-m').check();pg.locator('#pr-t-o').click();pg.locator('#pm-ns').check();pg.locator('#pm-lt').check();pg.locator('#pr-t-d').click();pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(250);chk(pg.locator('#pm-ltv').is_visible(),'falta el vencimiento: abre Opciones');pg.locator('#pm-lt').uncheck();pg.locator('#kit-on').check();chk(pg.locator('.kit-row').first.is_visible(),'combo: se arma ahí mismo');chk(ev("(()=>{const m=document.querySelector('.dlg.np .mb');return m.scrollWidth<=m.clientWidth+1})()"),'sin desborde con el combo');pg.locator('#kit-on').uncheck();pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(500);y=ev("prod('%s')"%I);chk(y['pres'][0]['qty']==6 and y['pres'][0]['unit']==80000 and y['desc']=='Bien fría' and y['menu'] and y['noNeg'] if 'noNeg' in y else y['pres'][0]['unit']==80000 and y['desc']=='Bien fría' and y['menu'],'guarda mayorista, menú y opciones')
        # permisos
        ev("window._r=user.role;S.roles.zz=Object.keys(PERMS).filter(k=>!['view_cost','purchases'].includes(k));user.role='zz';A.pedit({dataset:{id:'%s'}})"%I);pg.wait_for_timeout(400);chk(pg.locator('#pr-t-c').count()==0 and pg.locator('#pm-c').count()==0 and pg.locator('#cd-unir').count()==0,'sin permisos: sin Compra, costo ni unir');pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(300);chk(len(ev("prod('%s').codes"%I))==3,'y no pierde los códigos');ev("user.role=window._r;delete S.roles.zz")
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');chk(all('/api/v2/product/' in u and len(u)<170 for u in OFF),'a internet sólo viaja el código');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
