# V28.4 · Número de caja del equipo: nunca traba el ingreso y el equipo no se pierde. Nube simulada. Uso: python3 pruebas/eq1.py file|http…/index.html (variante cliente)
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
CJ={k:'dviejo%06d'%k for k in range(1,14)}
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
    if '/rest/v1/cajas' in p:return J([{'nro':k,'nombre':'Nicolas','dispositivo':v,'visto':'2026-12-25T15:47:00Z'} for k,v in sorted(CJ.items())])
    if 'rpc/registrar_caja' in p:
        b=json.loads(q.post_data);n=b['p_nro'];dv=b['p_disp']
        if CJ.get(n,dv)!=dv:return J(False)
        for k in [k for k,v in CJ.items() if v==dv]:del CJ[k]
        CJ[n]=dv;return J(True)
    if 'rpc/liberar_caja' in p:return J(CJ.pop(json.loads(q.post_data)['p_nro'],None) is not None)
    if 'rpc/' in p:return J([] if re.search('bajar|leer',p) else {'ok':True})
    return J([])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w,h in((1366,860),(390,844)):
        CJ.clear();CJ.update({k:'dviejo%06d'%k for k in range(1,14)});db['llaves']={}
        cx=b.new_context(viewport={'width':w,'height':h});pg=cx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]));cx.route(re.compile(r'supabase\.co'),nube)
        def abre():pg.goto(U+'?r=%d#acceso'%len(res));pg.wait_for_timeout(2200)
        def entra():
            pg.fill('#cl-em','juan@x.com');pg.fill('#cl-pw','ClaveDeJuan1');pg.click('#cl-go')
            for _ in range(60):
                if ev("typeof user!=='undefined'&&!!user&&location.hash.startsWith('#panel')"):break
                if 'Número de caja para este equipo' in pg.locator('#modal-root').inner_text():return False
                pg.wait_for_timeout(200)
            pg.wait_for_timeout(1800);return True
        abre();db['llaves']=ev("(async()=>{const w=await wrapDek(rnd(32),'ClaveDeJuan1');return{'u-juan':{kdf:w.kdf,wrap:w.wrap,temporal:false}}})()")
        chk(entra(),'%d: administrador en equipo nuevo entra sin el cartel'%w);chk(ev("S.tenant.caja")==14 and CJ.get(14)==ev("cl.dev"),'toma sola la caja libre 14');chk(all(CJ[k].startswith('dviejo') for k in range(1,14)),'no le quita el número a nadie')
        dv=ev("cl.dev");abre();chk(entra() and ev("cl.dev")==dv and ev("S.tenant.caja")==14,'al volver a entrar es el mismo equipo y la misma caja')
        sn=ev("cl.snum");ev("new Promise(f=>{const q=indexedDB.deleteDatabase(DBNAME);q.onsuccess=q.onerror=q.onblocked=()=>f(1)})");abre()
        chk(ev("cl.dev")==dv and ev("cl.snum")>sn+1000,'si se pierde la base del navegador, sigue siendo el mismo equipo y no repite movimientos de stock');chk(entra() and ev("S.tenant.caja")==14 and len(CJ)==14,'y conserva su caja 14')
        ev("(async()=>{await kvPut('cloud',Object.assign(await kvGet('cloud'),{marca:1}))})()");cx.add_init_script("(()=>{const o=IDBFactory.prototype.open;let n=0;IDBFactory.prototype.open=function(){if(++n<=9){throw new Error('prueba')}return o.apply(this,arguments)}})()")
        ev("localStorage.clear()");abre();pg.wait_for_timeout(2500);chk(entra() and ev("cl.dev")==dv and ev("S.tenant.caja")==14,'si el navegador no puede leer al arrancar, no se pisa la identidad del equipo')
        for _ in range(4):
            x=pg.locator('#modal-root [data-m=x]')
            if x.count():x.first.click();pg.wait_for_timeout(500)
        ev("location.hash='#panel/nube'");pg.wait_for_timeout(1500);chk(pg.locator('[data-act=nbCajaUsar]').count()==13,'Nube: «Usar en este equipo»');x=pg.locator('button:has-text("Números de caja")');x.count() and x.first.evaluate('e=>e.click()');pg.wait_for_timeout(500);pg.locator('#cajas-card').screenshot(path='/tmp/eq_%d.png'%w)
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde')
        pg.locator('[data-act=nbCajaUsar][data-id="1"]').evaluate('e=>e.click()');pg.wait_for_timeout(300);pg.click('#modal-root [data-m=ok]');pg.wait_for_timeout(1200);chk(ev("S.tenant.caja")==1 and CJ.get(1)==dv and 14 not in CJ,'recupera la caja 1')
        cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
