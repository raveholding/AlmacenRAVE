# V29.1 · Vender: «Consultar precio», con nube simulada. Uso: python3 pruebas/pc1.py /ruta/index.html (variante cliente)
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
        ev("S.products[0].barcode='7790580200114';S.products[1].barcode='7790000000011';S.products[2].price=123400;S.sessions.push({id:'s1',caja:S.tenant.caja,openedBy:user.name,openedAt:Date.now(),opening:0,closedAt:0});location.hash='#panel/vender'");pg.wait_for_timeout(1800);pg.screenshot(path='/tmp/pc_v%d.png'%w)
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),f'{w}: sin desborde');chk(pg.locator('#pc-btn').is_visible(),'botón en Vender')
        ev("A.padd({dataset:{id:'q5'}})");tk=ev("JSON.stringify(pos.lines)");n=ev("S.audit.filter(a=>/^TICKET_/.test(a.action)).length")
        pg.locator('#pc-btn').click();pg.wait_for_timeout(300);chk(ev("document.activeElement.id")=='pc-q','el lector escribe directo')
        for c,nm in(('7790580200114','CARTAS DE LOBA DOLAR 0'),('7790000000011','BLUNT DE ORO X 1 1')):
            pg.keyboard.type(c);pg.keyboard.press('Enter');pg.wait_for_timeout(200);t=pg.locator('#pc-r').inner_text();chk(nm in t and '4.500' in t,'lee '+nm)
        pg.screenshot(path='/tmp/pc_%d.png'%w);pg.keyboard.type('7799999999999');pg.keyboard.press('Enter');pg.wait_for_timeout(150);chk('no está cargado' in pg.locator('#pc-r').inner_text(),'código desconocido: avisa y nada más')
        pg.fill('#pc-q','ocb');pg.wait_for_timeout(500);chk(pg.locator('.pc-l button').count()>=5,'busca por nombre');pg.locator('.pc-l button').first.click();pg.wait_for_timeout(150);chk('1.234' in pg.locator('#pc-r').inner_text(),'muestra el elegido')
        pg.locator('#modal-root [data-m=ok]').click();pg.wait_for_timeout(300);chk(ev("JSON.stringify(pos.lines)")==tk,'el ticket no cambió');chk(ev("S.audit.filter(a=>/^TICKET_/.test(a.action)).length")==n,'no figura como producto quitado');chk(ev("S.audit.filter(a=>a.action==='CONSULTA_PRECIO').length")==3,'queda como consulta')
        pg.keyboard.press('Alt+KeyP');pg.wait_for_timeout(250);chk(pg.locator('#pc-q').count()==1,'Alt + P');pg.fill('#pc-q','7790580200114');pg.keyboard.press('Enter');pg.wait_for_timeout(150);pg.locator('[data-pc=add]').click();pg.wait_for_timeout(400);chk(ev("pos.lines.length")==2 and ev("pos.lines[1].pid")=='q0' and pg.locator('#modal-root .ov').count()==0,'«Agregar al ticket» lo suma')
        # 2/1/2027 · varios consultados: elegir cuáles van al ticket, con su cantidad
        def leer(c):pg.fill('#pc-q',c);pg.keyboard.press('Enter');pg.wait_for_timeout(150)
        pg.wait_for_timeout(700);ev("pos.lines=[];pos.sel=-1;posCart();document.getElementById('pq-bar')&&(document.getElementById('pq-bar').hidden=true);S.products[3].barcode='7790000000035';S.products[4].barcode='7790000000042';S.products[4].unit='kg';S.products[4].price=800000;S.products[3].price=250000")
        ev("A.pcAbrir()");pg.wait_for_timeout(250);chk(pg.locator('.pc-m').count()==0,'empieza sin lista')
        leer('7790580200114');chk(pg.locator('.pc-m').count()==0 and pg.locator('[data-pc=add]').count()==1,'con uno solo queda como antes')
        leer('7790000000011');leer('7790000000035');leer('7790000000042');leer('7790580200114')
        chk(pg.locator('.pc-m li').count()==4,'cuatro consultados, sin repetir');chk(ev("pos.lines.length")==0 and pg.locator('.pc-go').is_disabled(),'nada va al ticket hasta elegir')
        fila=lambda t:pg.locator('.pc-m li').filter(has_text=t)
        n0=ev("pfull(S.products[0])");n3=ev("pfull(S.products[3])");n4=ev("pfull(S.products[4])")
        fila(n0).locator('.pc-s').click();fila(n3).locator('.pc-s').click();pg.wait_for_timeout(100)
        fila(n3).locator('.pc-q').fill('3');fila(n0).locator('[data-pc=mas]').click();pg.wait_for_timeout(100)
        t=pg.locator('.pc-go').inner_text();chk('2 artículos' in t and '16.500' in t,'total de lo elegido: '+t)
        # el lector escribe un código estando en la cantidad: consulta ese y no cambia la cantidad
        fila(n3).locator('.pc-q').fill('7790000000011');pg.keyboard.press('Enter');pg.wait_for_timeout(150);chk(fila(n3).locator('.pc-q').input_value()=='3' and pg.locator('.pc-m li').count()==4,'lector sobre la cantidad: no la cambia')
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1") and ev("(()=>{const d=document.querySelector('#modal-root .dlg');return d.scrollWidth<=d.clientWidth+1})()"),'sin desborde en la ventana')
        pg.screenshot(path='/tmp/pcv_%d.png'%w)
        ev("window.__n=S.audit.filter(a=>/^TICKET_/.test(a.action)).length");pg.locator('.pc-go').click();pg.wait_for_timeout(600)
        chk(ev("JSON.stringify(pos.lines.map(l=>[l.pid,l.qty]).sort())")==ev("JSON.stringify([[S.products[0].id,2],[S.products[3].id,3]].sort())"),'van los dos elegidos con su cantidad')
        chk(pg.locator('#modal-root .ov').count()==0 and ev("S.audit.filter(a=>/^TICKET_/.test(a.action)).length===window.__n"),'los no elegidos no figuran como quitados')
        pg.screenshot(path='/tmp/pct_%d.png'%w)
        # por peso + sacar de la lista + volver a abrir empieza de cero
        ev("A.pcAbrir()");pg.wait_for_timeout(250);chk(pg.locator('.pc-m').count()==0,'al volver a abrir, lista vacía');leer('7790000000042');leer('7790000000035');leer('7790000000011')
        fila(ev("pfull(S.products[1])")).locator('[data-pc=saca]').click();pg.wait_for_timeout(100);chk(pg.locator('.pc-m li').count()==2,'✕ lo saca de la lista')
        fila(n4).locator('.pc-s').click();fila(n3).locator('.pc-s').click();pg.wait_for_timeout(100);chk('lo que se pesa' in pg.locator('.pc-go').inner_text(),'avisa que falta pesar')
        pg.locator('.pc-go').click();pg.wait_for_timeout(500);chk(pg.locator('#fr-n').count()==1 and ev("qtyIn(S.products[3].id)")==4,'el de unidad suma y el de peso pregunta cuánto')
        pg.fill('#fr-n','250');pg.locator('#modal-root [data-m=ok]').click();pg.wait_for_timeout(600);chk(ev("qtyIn(S.products[4].id)")==0.25 and ev("pos.lines.length")==3,'250 Gr. al ticket')
        ev("window.__n=S.audit.filter(a=>/^TICKET_/.test(a.action)).length;A.prm({dataset:{i:0}})");pg.wait_for_timeout(400);chk(ev("pos.lines.length===2&&S.audit.filter(a=>/^TICKET_/.test(a.action)).length>window.__n"),'quitar del ticket uno ya agregado sí queda registrado');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
