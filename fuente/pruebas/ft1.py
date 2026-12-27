# V29.0 · Productos: filas parejas y «Recuperar fotos», con nube simulada. Uso: python3 pruebas/ft1.py /ruta/index.html (variante cliente)
import urllib.parse
# V28.8 · Avisos y sonidos + los cobros viejos no se repiten al ingresar. Uso: python3 pruebas/av1.py /ruta/index.html (variante cliente)
import datetime
import sys,json,re,http.server,threading,os,functools
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
D=os.path.dirname(os.path.abspath(sys.argv[1]));H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=D);H.log_message=lambda *a:None
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=D,**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=sv.serve_forever,daemon=True).start();U=f'http://localhost:{sv.server_port}/index.html'
CID='11111111-1111-4111-8111-111111111111';G={'juan@x.com':dict(id='u-juan',pw='ClaveDeJuan1',nombre='Juan',rol='admin'),'guille@x.com':dict(id='u-gui',pw='ClaveDeGuille1',nombre='Guillermo',rol='supervisor')}
MP=[];QS=[];IM='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
db={'llaves':{},'fichas':{},'log':[]};tok={}
def nube(r):
    q=r.request;u=q.url;p=u.split('.supabase.co')[1];h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    J=lambda o,s=200:r.fulfill(status=s,headers={**h,'content-type':'application/json'},body=json.dumps(o))
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=h)
    me=next((x for x in G.values() if 'T'+x['id'] in (q.headers.get('authorization') or '')),None)
    if '/auth/v1/token' in p:
        b=json.loads(q.post_data);g=G.get(b.get('email'));db['log'].append(b.get('email'))
        if not g or g['pw']!=b.get('password'):return J({'error_description':'Invalid login credentials','msg':'Invalid login credentials'},400)
        return J({'access_token':'T'+g['id'],'refresh_token':'r','expires_in':3600,'user':{'id':g['id'],'email':b['email']}})
    if '/rest/v1/fichas_usuario' in p:
        if q.method=='POST':
            b=json.loads(q.post_data);db['fichas'][b['usuario_id']]=b['ficha'];return J([],201)
        return J([{'usuario_id':k,'ficha':v} for k,v in db['fichas'].items() if f'eq.{k}' in p or 'usuario_id=eq' not in p])
    if '/rest/v1/miembros' in p:
        if 'usuario_id=eq' in p and me:return J([{'rol':me['rol'],'nombre':me['nombre'],'comercio_id':CID,'comercios':{'id':CID,'nombre':'Almacén Prueba','slug':'x'}}])
        return J([{'usuario_id':g['id'],'nombre':g['nombre'],'rol':g['rol'],'email':e} for e,g in G.items()])
    if '/rest/v1/llaves?' in p:return J([db['llaves'][me['id']]] if me and me['id'] in db['llaves'] else [])
    if '/rest/v1/registros' in p:
        QS.append(p);z=urllib.parse.unquote(p)
        if 'offset=' in z and 'offset=0' not in z:return J([])
        if 'imgOff=eq.true' in z:return J([{'id':'q3'}])
        if 'eq.audit' in z:return J([{'ts':'1000','d':'CARTAS DE LOBA DOLAR 8 · foto nueva','u':'Juan'},{'ts':'1000','d':'OCB ORGANICO 1/4 10 · foto nueva','u':'Juan'},{'ts':'2000','d':'OCB ORGANICO 1/4 10 · foto quitada','u':'Juan'}])
        if 'id=in.' in z:return J([{'id':k,'img':IM,'ts':'5'} for k in ('q0','q1') if '"'+k+'"' in z])
        return J([{'id':k} for k in ('q0','q1','q2','q3')])
    if '/rest/v1/cajas' in p:return J([{'nro':1,'nombre':'a','visto':'2026-12-01'}])
    if 'rpc/registrar_caja' in p:return J(True)
    if 'rpc/mp_pagos_leer' in p:return J(MP)
    if 'rpc/' in p:return J([] if re.search('bajar|leer',p) else {'ok':True})
    return J([])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1600,390):
        MP.clear();cx=b.new_context(viewport={'width':w,'height':860});pg=cx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]));cx.route(re.compile(r'supabase\.co'),nube)
        pg.goto(U+'#acceso');pg.wait_for_timeout(2200);db['llaves']=ev("(async()=>{const w=await wrapDek(rnd(32),'ClaveDeJuan1');return{'u-juan':{kdf:w.kdf,wrap:w.wrap,temporal:false}}})()")
        pg.fill('#cl-em','juan@x.com');pg.fill('#cl-pw','ClaveDeJuan1');pg.click('#cl-go');pg.wait_for_timeout(5000)
        for _ in range(3):
            x=pg.locator('#modal-root [data-m=x]');x.count() and (x.first.click(),pg.wait_for_timeout(400))
        ev("(()=>{S.rubros.push({id:'beb',name:'Bebidas',kind:'rubro',color:'#2e7d4f',owner:'Nico'},{id:'dru',name:'Drugstore',kind:'rubro',color:'#c9963e',owner:'Juan'});const r=S.rubros.filter(x=>x.kind==='rubro');S.products=[];for(let i=0;i<40;i++)S.products.push({id:'q'+i,name:['CARTAS DE LOBA DOLAR','BLUNT DE ORO X 1','OCB ORGANICO 1/4','FILTROS FUMANCHU MARRON'][i%4]+' '+i,rubro:r[i%r.length].id,price:450000,cost:300000,stock:150,unit:'u',active:true,menu:false,img:i%5==2?LOGO_MENU:''});document.documentElement.dataset.theme='light'})()")
        ev("location.hash='#panel/inventario'");pg.wait_for_timeout(1800)
        r=ev("[...document.querySelectorAll('table.inv tbody tr:not(.rgroup)')].filter(t=>t.offsetHeight&&t.querySelector('td.rb')).map(t=>[t.offsetHeight,t.querySelector('td.rb').offsetHeight])")
        if w>900:chk(len(r)>10 and all(a-b<=1 for a,b in r),f'{w}: filas parejas {r[0]}')
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');pg.evaluate("window.scrollTo(0,200)");pg.wait_for_timeout(300);pg.screenshot(path='/tmp/ft_%d.png'%w)
        ev("S.products.find(p=>p.id==='q3').img='';window.__p=JSON.stringify(S.products.map(p=>[p.id,p.price,p.stock,p.cost]));window.scrollTo(0,0)")
        im2=ev("S.products.find(p=>p.id==='q2').img.slice(0,60)");pg.locator('[data-act=ftAbrir]').click();pg.wait_for_timeout(2500);t=pg.locator('#modal-root').inner_text();pg.screenshot(path='/tmp/ftm_%d.png'%w)
        chk('2 fotos recuperadas' in t,'baja las que faltan');chk(ev("['q0','q1'].every(i=>S.products.find(p=>p.id===i).img.length>50)"),'quedan en el producto');chk(ev("S.products.find(p=>p.id==='q2').img.slice(0,60)")==im2,'no pisa una foto que ya estaba')
        chk(not ev("S.products.find(p=>p.id==='q3').img"),'no vuelve a poner una quitada a propósito');chk('sólo estaban en este equipo' in t and ev("S.products.find(p=>p.id==='q7').imgTs>1e12"),'sube las que sólo están acá')
        chk('CARTAS DE LOBA DOLAR 8' in t and 'OCB ORGANICO 1/4 10' not in t,'lista las perdidas, sin las quitadas');chk(ev("JSON.stringify(S.products.map(p=>[p.id,p.price,p.stock,p.cost]))===__p"),'precio, costo y stock iguales')
        pg.locator('[data-act=ftEdit]').first.click();pg.wait_for_timeout(500);chk('CARTAS DE LOBA DOLAR 8' in pg.locator('#modal-root').evaluate("e=>e.innerHTML"),'abre el producto para cargar la foto');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
