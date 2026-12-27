# V29.6 · Fotos que no llegaron a la nube + permisos en Almacén RAVE. Uso: python3 pruebas/ft2.py /ruta/index.html (variante cliente)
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
        F='"data:image/webp;base64,'+'A'*60+'"'
        z=ev("""async()=>{const F=%s,G='data:image/webp;base64,'+'B'.repeat(60),o=[];const rec=async(id,extra)=>{const p=S.products.find(x=>x.id===id),d=JSON.parse(JSON.stringify(p));delete d.img;delete d.imgTs;delete d.imgOff;delete d.stock;Object.assign(d,extra||{},{stock:p.stock});cl.fp['prod|'+id]=cyrb(canon((()=>{const w=JSON.parse(JSON.stringify(p));delete w.stock;return w})()));cl.base[id]=p.stock;await applyRec({coleccion:'prod',id,datos:d,borrado:false});const q=S.products.find(x=>x.id===id);const w=JSON.parse(JSON.stringify(q));delete w.stock;return[q.img||'',q.price,q.stock,cl.fp['prod|'+id]!==cyrb(canon(w))]};
          const P=S.products.slice(0,5);P.forEach(p=>{p.img=F;p.imgTs=1000;delete p.imgOff;p.stock=7;});
          o.push(await rec(P[0].id,{price:12300}));o.push(await rec(P[1].id,{img:'',imgOff:true,imgTs:2000}));o.push(await rec(P[2].id,{img:G,imgTs:3000}));P[3].imgTs=undefined;delete P[3].imgTs;o.push(await rec(P[3].id,{}));P[4].img='';P[4].imgOff=true;o.push(await rec(P[4].id,{}));return o}"""%F)
        chk(z[0][0].endswith('AAAA') and z[0][1:]==[12300,7,True],'la nube no tiene la foto: el equipo la conserva, toma el precio nuevo y la vuelve a subir');chk(z[1][0]=='','si otro la quitó a propósito, se quita');chk(z[2][0].endswith('BBBB'),'si la nube tiene una más nueva, gana ésa');chk(z[3][0].endswith('AAAA') and z[3][3],'también las fotos viejas sin fecha');chk(z[4][0]=='','la que se quitó en este equipo no vuelve')
        ev("go('roles')");pg.wait_for_timeout(1200);chk(pg.locator('.pm-card').count()==1,'permisos en Almacén RAVE');t=pg.locator('#ux-secnav').inner_text() if pg.locator('#ux-secnav').count() else '';chk('Cargando' not in t and 'Consultando' not in t,'sin «Cargando…» fijo en las tarjetas');pg.screenshot(path='/tmp/ft2_%d.png'%w,full_page=True);chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
