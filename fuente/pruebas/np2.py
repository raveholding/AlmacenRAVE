# V29.2 · Remito con nube simulada: corte, borrador, reintento y precios. Uso: python3 pruebas/np2.py /ruta/index.html (variante cliente)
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
MP=[];RX=[];OKS=set();RED={'corte':False};QS=[];IM='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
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
    if 'rpc/compras_snapshot' in p:return J({'proveedores':[{'id':'pv1','razon_social':'Distribuidora Norte','cuit':'30712345671','condicion_iva':'Responsable Inscripto','saldo_cuenta_corriente':0,'activo':True}],'ordenes':[],'ingresos':[],'cuenta':[]})
    if 'rpc/procesar_recepcion' in p:
        b=json.loads(q.post_data);b=b.get('p',b);RX.append(b)
        if RED['corte']:return r.abort()
        rep=b['idempotency_key'] in OKS;OKS.add(b['idempotency_key'])
        return J({'ok':True,'repetido':rep,'tipo_comprobante':b['tipo_comprobante'],'nro_comprobante':b['nro_comprobante'],'proveedor_id':'pv1','total':30000,'condicion_pago':'credito','saldo_proveedor':30000,'items':[{'producto_id':i['producto_id'],'nombre':'x','cantidad':i['cantidad'],'precio_costo':i['precio_costo'],'stock_anterior':4,'stock_nuevo':16,'costo_anterior':2300,'costo_nuevo':i['precio_costo']} for i in b['items']],'diferencias':[]})
    if 'rpc/' in p:return J([] if re.search('bajar|leer',p) else {'ok':True})
    return J([])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1600,390):
        MP.clear();RX.clear();OKS.clear();RED['corte']=False;cx=b.new_context(viewport={'width':w,'height':860});pg=cx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]));cx.route(re.compile(r'supabase\.co'),nube)
        pg.goto(U+'#acceso');pg.wait_for_timeout(2200);db['llaves']=ev("(async()=>{const w=await wrapDek(rnd(32),'ClaveDeJuan1');return{'u-juan':{kdf:w.kdf,wrap:w.wrap,temporal:false}}})()")
        pg.fill('#cl-em','juan@x.com');pg.fill('#cl-pw','ClaveDeJuan1');pg.click('#cl-go');pg.wait_for_timeout(5000)
        for _ in range(3):
            x=pg.locator('#modal-root [data-m=x]');x.count() and (x.first.click(),pg.wait_for_timeout(400))
        ev("(()=>{S.rubros.push({id:'beb',name:'Bebidas',kind:'rubro',color:'#2e7d4f',owner:'Nico'},{id:'dru',name:'Drugstore',kind:'rubro',color:'#c9963e',owner:'Juan'});const r=S.rubros.filter(x=>x.kind==='rubro');S.products=[];for(let i=0;i<40;i++)S.products.push({id:'q'+i,name:['CARTAS DE LOBA DOLAR','BLUNT DE ORO X 1','OCB ORGANICO 1/4','FILTROS FUMANCHU MARRON'][i%4]+' '+i,rubro:r[i%r.length].id,price:450000,cost:300000,stock:150,unit:'u',active:true,menu:false,img:i%5==2?LOGO_MENU:''});document.documentElement.dataset.theme='light'})()")
        ev("(()=>{const p=S.products[0];Object.assign(p,{name:'Fernet',price:350000,cost:230000,stock:4,unit:'u',sku:'FB-750',cmpL:'Caja',bulto:6});cmpS.tab='remito';go('proveedores')})()");pg.wait_for_timeout(1800)
        chk(ev("CMP.mode()")=='nube','trabaja contra la nube');ev("cmpNewRemito('pv1');cmpRepaint()");pg.wait_for_timeout(400);pg.fill('[data-cr=nro]','0001-9');pg.fill('#rc-0-p','FB-750');pg.wait_for_timeout(300);pg.fill('#rc-0-q','2');pg.fill('#rc-0-c','15000')
        RED['corte']=True;pg.locator('[data-act=cmpRemitoGo]').click();pg.wait_for_timeout(300);pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(5000);t=pg.locator('#modal-root').inner_text();chk('borrador' in t,'se corta al confirmar: queda borrador');k=RX[0]['idempotency_key'];chk(ev("crB().length")==1 and ev("prod('q0').stock")==4,'nada sumado')
        chk(RX[0]['items'][0]['cantidad']==12 and RX[0]['items'][0]['precio_costo']==2500,'al servidor van 12 unidades a $ 2.500');pg.locator('#modal-root [data-m=x]').last.click();pg.wait_for_timeout(300)
        ev("cl.online=false");ev("A.cmpRemitoGo()");pg.wait_for_timeout(300);chk('Sin conexión' in pg.locator('#modal-root').inner_text() and ev("crB().length")==1,'sin internet avisa y no duplica el borrador');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(300)
        ev("cmpNewRemito('');cmpRepaint()");pg.wait_for_timeout(300);chk(pg.locator('.crb').count()==1,'aparece «remito sin confirmar»');RED['corte']=False;ev("cl.online=true");pg.locator('[data-act=crAbrir]').click();pg.wait_for_timeout(400);pg.locator('[data-act=cmpRemitoGo]').click();pg.wait_for_timeout(300);pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(5000)
        chk(RX[-1]['idempotency_key']==k,'vuelve internet: se confirma con la misma clave');chk(ev("crB().length")==0 and pg.locator('.rvp-r').count()==1,'sin borrador y con precios para revisar');pg.locator('[data-act=pvAplicar]').click();pg.wait_for_timeout(400);chk(ev("prod('q0').price")==380000,'precio aprobado')
        ev("go('inventario');A.pedit({dataset:{id:'q0'}})");pg.wait_for_timeout(500);chk(pg.locator('.dlg.np').count()==1,'formulario nuevo');pg.screenshot(path='/tmp/np2_%d.png'%w);chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
