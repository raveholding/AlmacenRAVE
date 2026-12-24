# V27.92 · Ingreso con huella, personas del equipo y ficha, con nube simulada. Uso: python3 pruebas/in1.py file|http…/index.html (variante cliente)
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
    if '/rest/v1/cajas' in p:return J([{'nro':1,'nombre':'a','visto':'2026-12-01'}])
    if 'rpc/registrar_caja' in p:return J(True)
    if 'rpc/' in p:return J([] if re.search('bajar|leer',p) else {'ok':True})
    return J([])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);cx=b.new_context(viewport={'width':1366,'height':860});pg=cx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]));cx.route(re.compile(r'supabase\.co'),nube)
    cdp=cx.new_cdp_session(pg);cdp.send('WebAuthn.enable');A1=cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','ctap2Version':'ctap2_1','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'hasPrf':True,'automaticPresenceSimulation':True}})['authenticatorId']
    pg.goto(U+'#acceso');pg.wait_for_timeout(2500);chk(pg.locator('.lg-quick').count()==0 and pg.locator('#cl-pw').count()==1,'equipo nuevo: acceso de siempre')
    K=ev("(async()=>{const raw=rnd(32),o={};for(const [u,pw] of [['u-juan','ClaveDeJuan1'],['u-gui','ClaveDeGuille1']]){const w=await wrapDek(raw,pw);o[u]={kdf:w.kdf,wrap:w.wrap,temporal:false};}return o})()");db['llaves']=K
    def listo():
        for _ in range(80):
            if ev("typeof user!=='undefined'&&!!user"):return
            pg.wait_for_timeout(250)
        raise SystemExit('no entró: '+pg.locator('#login').inner_text()[:600])
    def entra(m,pw):
        pg.fill('#cl-em',m);pg.fill('#cl-pw',pw);pg.click('#cl-go');listo();pg.wait_for_timeout(2600)
    entra('juan@x.com','ClaveDeJuan1');chk(ev("user.name")=='Juan','entra con contraseña');chk(pg.locator('#fu-n').count()==1 and ev("document.querySelector('#fu-m').value")=='juan@x.com','pide completar la ficha una vez');pg.screenshot(path='/tmp/hu0.png')
    pg.fill('#fu-a','Romero');pg.fill('#fu-c','387 5551234');pg.click('#modal-root [data-m=ok]');pg.wait_for_timeout(1500);chk('u-juan' in db['fichas'] and 'Romero' not in json.dumps(db['fichas']),'la ficha viaja cifrada');chk(ev("user.name")=='Juan','el nombre en caja y ventas no cambia')
    chk('huella' in pg.locator('#modal-root').inner_text().lower(),'ofrece activar la huella');pg.click('#modal-root [data-m=ok]');pg.wait_for_timeout(2500);chk(ev("(async()=>{const r=await kvGet('bio:juan@x.com');return !!r&&!JSON.stringify(r).includes('ClaveDeJuan')})()"),'guarda la clave cifrada con la huella')
    ev("A.logout()");pg.wait_for_timeout(2500);ev("location.hash='#acceso'");pg.wait_for_timeout(1200);chk(pg.locator('#lg-hu').count()==1 and 'Juan' in pg.locator('.lg-quick').inner_text(),'acceso: persona y botón de huella');pg.screenshot(path='/tmp/hu1.png');n=len(db['log'])
    pg.click('#lg-hu');listo();pg.wait_for_timeout(2500);chk(ev("user.name")=='Juan' and len(db['log'])==n+1,'entra con la huella');chk(pg.locator('#modal-root .ov').count()==0,'no vuelve a pedir la ficha ni la huella')
    ev("location.hash='#panel/nube'");pg.wait_for_timeout(700);chk(pg.locator('[data-act=bioDel]').count()==1 and pg.locator('[data-act=fichaMia]').count()==1,'Nube: quitar huella y mi ficha');ev("location.hash='#panel/roles'");pg.wait_for_timeout(1200);x=pg.locator('#fu-eq').inner_text() if pg.locator('#fu-eq').count() else '';chk('Juan Romero' in x and 'Falta completar' in x,'el administrador ve las fichas → '+x.replace('\n',' '))
    ev("A.logout()");pg.wait_for_timeout(2500);ev("location.hash='#acceso'");pg.wait_for_timeout(1000);entra('guille@x.com','ClaveDeGuille1');chk(ev("user.name")=='Guillermo','otra persona en el mismo equipo');pg.click('#modal-root [data-m=x]');pg.wait_for_timeout(900);x=pg.locator('#modal-root .ov');x.count() and pg.click('#modal-root [data-m=x]')
    ev("A.logout()");pg.wait_for_timeout(2500);ev("location.hash='#acceso'");pg.wait_for_timeout(1000);chk(pg.locator('.lg-qs button').count()==2 and pg.locator('#lg-hu').count()==0,'dos personas; Guillermo sin huella no ve el botón')
    pg.click('.lg-qs button:has-text("Juan")');listo();pg.wait_for_timeout(1500);chk(ev("user.name")=='Juan','tocar el nombre entra directo con la huella')
    ev("A.logout()");pg.wait_for_timeout(2500);G['juan@x.com']['pw']='OtraClave12345';ev("location.hash='#acceso'");pg.wait_for_timeout(1000);pg.click('.lg-qs button:has-text("Juan")');pg.wait_for_timeout(2500);chk('cambió' in pg.locator('#lerr').inner_text() and pg.locator('#lg-hu').count()==0,'si cambió la contraseña, la huella deja de servir');G['juan@x.com']['pw']='ClaveDeJuan1'
    pg.click('[data-mode=unirme]');chk(pg.locator('#cl-fn').count()==1 and pg.locator('#cl-fa').count()==1,'invitación: pide nombre y apellido');pg.click('#cl-go');chk('nombre' in pg.locator('#lerr').inner_text(),'no deja seguir sin completarlos')
    # equipo sin PRF: no se ofrece a medias
    pg.click('[data-mode=ingresar]');cdp.send('WebAuthn.removeVirtualAuthenticator',{'authenticatorId':A1});cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}});pg.wait_for_timeout(300);r=ev("(async()=>{cl.email='z@x.com';try{await __HU.crear('z@x.com','x'.repeat(12));return 'guardó'}catch(e){return e.message}})()");chk(r=='SIN_PRF' and ev("(async()=>!(await kvGet('bio:z@x.com')))()"),'lector sin cifrado: no guarda nada')
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(300);chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'celular sin desborde');pg.screenshot(path='/tmp/hu2.png')
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
