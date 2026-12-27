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
import time
NM={2:'Guille',3:'Guille',4:'Nico',5:'Nico'};hace=lambda d:time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime(time.time()-d*86400))
VS={k:hace(6) for k in range(1,14)};VS.update({2:hace(1),4:hace(.5),5:hace(1)})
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
    if '/rest/v1/cajas' in p:return J([{'nro':k,'nombre':NM.get(k,'Juan'),'usuario_id':NM.get(k,'u-juan'),'dispositivo':v,'visto':VS.get(k) or time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())} for k,v in sorted(CJ.items())])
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
        chk(ev("(()=>{S.sales.push({n:'1-37',caja:1},{n:'14-90',caja:14},{n:'11-99',caja:11});const r=[seqDe(S.sales,'1-',S.seq[1]),seqDe(S.sales,'1-',50),seqDe([],'1-')];S.sales.splice(-3);return r.join()})()")=='37,50,0','los tickets siguen la numeración de esa caja')
        ev("A.nbCajasLimpiar()");pg.wait_for_timeout(600);m=ev("[...document.querySelectorAll('[data-lz]:checked')].map(i=>+i.dataset.lz)");chk(m==[3]+list(range(6,14)) and pg.locator('[data-lz="1"]').count()==0,'limpieza: deja el último de cada usuario, este equipo y los de hace poco %s'%m);pg.screenshot(path='/tmp/lz_%d.png'%w)
        chk(ev("(()=>{const x=document.querySelector('#modal-root .tw');return x.scrollWidth<=x.clientWidth+1})()"),'la lista entra en la pantalla');pg.click('#modal-root [data-m=ok]');pg.wait_for_timeout(1500);chk(sorted(CJ)==[1,2,4,5],'quita sólo los marcados %s'%sorted(CJ))
        CJ.update({20:'dviejo000020',21:'dviejo000021'});VS.update({20:hace(45),21:hace(5)});ev("cajasViejas()");pg.wait_for_timeout(900);chk(sorted(CJ)==[1,2,4,5,21],'más de 7 días sin entrar: se quita solo')
        # V28.9 · con la caja cerrada pasa al número libre más bajo; con la caja abierta no se toca
        ev("(async()=>{await rpc('registrar_caja',{p_comercio:cl.comercio.id,p_nro:14,p_disp:cl.dev,p_nombre:'Juan'});S.tenant.caja=14;S.sales.push({id:'zz',n:'3-37',caja:3,ts:1,items:[],total:0,status:'anulada'})})()");pg.wait_for_timeout(300);CJ[1]='dviejo000001';VS[1]=hace(0)
        ev("cl.lastErr='';S.sessions.push({id:'ab',caja:14,openedBy:'Juan Romero',openedAt:Date.now(),opening:0,closedAt:0});cl.lastErr='';cl.cursor=cl.cursor||'x';cajaCompacta()");pg.wait_for_timeout(500);chk(ev("S.tenant.caja")==14 and CJ.get(14)==dv,'con la caja abierta no cambia el número')
        ev("showPanel('inicio')");pg.wait_for_timeout(500);chk('Caja de Juan abierta' in pg.locator('#top').evaluate('e=>e.textContent'),'arriba dice de quién es la caja')
        ev("S.sessions.push({id:'ab3',caja:3,openedBy:'Otro',openedAt:1,opening:0,closedAt:0});S.sessions.find(s=>s.id==='ab').closedAt=Date.now();cl.lastErr='';cl.cursor=cl.cursor||'x';cajaCompacta()");pg.wait_for_timeout(500);chk(ev("S.tenant.caja")==6 and 14 not in CJ,'cerrada: pasa al libre más bajo, sin usar uno con caja abierta → %s'%ev("S.tenant.caja"))
        ev("S.sessions.find(s=>s.id==='ab3').closedAt=2;cl.lastErr='';cl.cursor=cl.cursor||'x';cajaCompacta()");pg.wait_for_timeout(500);chk(ev("S.tenant.caja")==3 and ev("seqDe(S.sales,'3-',S.seq[3])")==37,'y los tickets siguen desde el último');chk(CJ[1]=='dviejo000001' and CJ[2].startswith('dviejo'),'no le saca el número a nadie')
        cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
