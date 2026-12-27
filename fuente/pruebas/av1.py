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
MP=[]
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
    if 'rpc/mp_pagos_leer' in p:return J(MP)
    if 'rpc/' in p:return J([] if re.search('bajar|leer',p) else {'ok':True})
    return J([])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1366,390):
        MP.clear();cx=b.new_context(viewport={'width':w,'height':860});pg=cx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]));cx.route(re.compile(r'supabase\.co'),nube)
        pg.goto(U+'#acceso');pg.wait_for_timeout(2200);db['llaves']=ev("(async()=>{const w=await wrapDek(rnd(32),'ClaveDeJuan1');return{'u-juan':{kdf:w.kdf,wrap:w.wrap,temporal:false}}})()")
        pg.fill('#cl-em','juan@x.com');pg.fill('#cl-pw','ClaveDeJuan1');pg.click('#cl-go');pg.wait_for_timeout(5000)
        for _ in range(3):
            x=pg.locator('#modal-root [data-m=x]');x.count() and (x.first.click(),pg.wait_for_timeout(400))
        F=lambda m:(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(minutes=m)).isoformat()
        P=lambda i,m,c=600000:{'id':i,'monto':c,'neto':c,'estado':'approved','medio':'account_money','fecha':F(m)}
        ev("window.__v=[];window.__t=[];mpaSpeak=t=>__v.push(t);{const o=avCartel;avCartel=function(a,m,x){__t.push([a,m,x].join(' · '));return o.apply(this,arguments)}}")
        def paso(esp=500):
            ev("__v=[];__t=[];mpaCheck(true)");pg.wait_for_timeout(esp);return ev("[__v,__t]")
        ev("localStorage.setItem('vb.mpa.visto','[\"z\"]');mpaSes=null;mpaOk=0")
        MP[:]=[P(str(i),60+i) for i in range(12)];r=paso(4500);chk(r==[[],[]],f'{w}: al ingresar, 12 cobros del turno anterior no suenan ni aparecen {r}')
        r=paso();chk(r==[[],[]],'la segunda lectura tampoco los repite')
        MP.insert(0,P('n1',0,150000));r=paso();chk(len(r[0])==1 and len(r[1])==1 and '1.500' in r[1][0],f'un cobro nuevo se avisa una vez {r}')
        MP.insert(0,P('n2',40));r=paso();chk(len(r[0])==1,'uno que Mercado Pago informa tarde también se avisa (ya estaba adentro)');r=paso();chk(r==[[],[]],'y no se repite')
        ev("mpaOk=Date.now()-3600000");MP[:0]=[P('c1',50),P('c2',40),P('c3',30)];r=paso();chk(r[0]==[] and len(r[1])==1 and 'Entraron 3' in r[1][0],f'después de un corte van juntos {r[1]}')
        ev("window.__u=user;user=Object.assign({},user,{name:'Otro'})");MP[:0]=[P('d1',90),P('d2',1)];r=paso();chk(len(r[0])==1,'cambia el usuario: sólo lo recién entrado');ev("user=__u;mpaSes=user.name")
        # configuración
        ev("location.hash='#panel/config'");pg.wait_for_timeout(1200);c=pg.locator('#av-card');chk(c.count()==1,'tarjeta en Configuración');b2=pg.locator('#view').get_by_text('Avisos y sonidos',exact=True);chk(b2.first.is_visible(),'se ve el nombre en Configuración');pg.screenshot(path='/tmp/av_a%d.png'%w);b2.first.click();pg.wait_for_timeout(500);c.scroll_into_view_if_needed();pg.screenshot(path='/tmp/av_%d.png'%w)
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde')
        c.locator('[data-av="mp.son"]').select_option('nada');c.locator('[data-av=pos]').select_option('derecha');c.locator('[data-av=seg]').select_option('5');MP.insert(0,P('n3',0));r=paso();chk(r[0]==[] and len(r[1])==1,'sin sonido: sólo el cartel')
        chk(pg.locator('.tr-c:visible').count()>=1,'el cobro sale en el cartel de Vincular Business');pg.screenshot(path='/tmp/tr_c%d.png'%w);ev("document.querySelectorAll('.tr-c').forEach(e=>e.remove());toast('Guardado')");bx=ev("(()=>{const r=document.querySelector('#toast').getBoundingClientRect();return [r.top,r.right,innerWidth]})()");chk(bx[0]<200 and bx[1]<=bx[2]+1,f'el cartel sale arriba {bx}');pg.screenshot(path='/tmp/av_t%d.png'%w);pg.wait_for_timeout(3500);chk(ev("document.querySelector('#toast').children.length")>=1,'dura más de 3,2 s')
        pg.wait_for_timeout(2500);chk(ev("document.querySelector('#toast').children.length")==0,'y se va')
        ev("mpaSpeak=t=>__v.push(t);avTono=()=>__v.push('tono')");c.locator('[data-av="mp.son"]').select_option('tono');MP.insert(0,P('n4',0));chk(paso()[0]==['tono'],'sonido corto');c.locator('[data-av=vol]').select_option('0');MP.insert(0,P('n5',0));chk(paso()[0]==[],'volumen 0 calla todo')
        c.locator('[data-av="mp.on"]').uncheck();MP.insert(0,P('n6',0));chk(paso()==[[],[]],'apagado no avisa')
        g=json.loads(ev("localStorage.getItem(AV_KEY)"));chk(g['pos']=='derecha' and g['vol']==0 and g['mp']['on'] is False,'queda guardado en el equipo')
        ev("uxOpen()");pg.fill('#ux-q','sonido');pg.wait_for_timeout(200);chk('Avisos y sonidos' in pg.locator('#ux-res [data-i]').first.inner_text(),'el buscador lo encuentra');pg.locator('#ux-res [data-i]').first.click();pg.wait_for_timeout(300);chk(pg.locator('#modal-root .ov [data-av=pos]').count()==1,'y abre la ventana');pg.screenshot(path='/tmp/av_m%d.png'%w);pg.locator('#modal-root [data-m=ok]').first.click()
        ev("A.uxBell({dataset:{}})");pg.wait_for_timeout(500);chk(pg.locator('.av-ir:visible').count()==1,'botón en la campana');pg.screenshot(path='/tmp/av_c%d.png'%w);pg.locator('.av-ir [data-act=avAbrir]:visible').first.click();pg.wait_for_timeout(200);chk(pg.locator('#modal-root .ov [data-av=pos]').count()==1,'abre desde la campana')
        ev("document.querySelectorAll('#modal-root .ov').forEach(e=>e.remove());AS.open=false;asPaint();avCfg().mp.on=true;avCfg().vol=80;avSave();location.hash='#panel/inicio'");pg.wait_for_timeout(1500)
        MP.append({'id':'pp','monto':99900,'neto':0,'estado':'pending','medio':'bank_transfer','fecha':F(2)});MP.append({'id':'rr','monto':77700,'neto':0,'estado':'rejected','medio':'visa','fecha':F(2)})
        pg.locator('#tr-top' if w>900 else '#tr-fab').click();pg.wait_for_timeout(700);t=pg.locator('#tr-pan').inner_text();chk('Transferencias y avisos' in t and 'Arrepentimientos' in t and 'Avisar por voz' in t and 'Billetera' in t,'la ventana es la de Vincular Business')
        chk('Acreditada' in t and 'Verificando' in t and '777' not in t and 'imular' not in t,'muestra cobros reales, sin simular ni rechazados');ap=[x for x in MP if x['estado']=='approved'];chk(pg.locator('#tr-pan .it').count()==len(ap)+1,'están todos');pg.screenshot(path='/tmp/tr_%d.png'%w)
        k=pg.locator('#tr-pan [data-tr=voz]');k.check();chk(ev("avCfg().mp.son")=='voz','la voz queda prendida');k.uncheck();chk(ev("avCfg().mp.son")=='nada','y se apaga')
        ev("__v=[];__t=[]");k.check();pg.locator('#tr-pan .pri').click();pg.wait_for_timeout(200);chk(ev("__t[0]").startswith('Prueba') and ev("__v[0]").startswith('Prueba'),'la prueba dice que es prueba');ev("document.documentElement.classList.remove('dark');document.documentElement.dataset.theme='light'");pg.screenshot(path='/tmp/tr_p%d.png'%w)
        pg.locator('#tr-pan [data-t=arr]').click();chk('arrepentimiento' in pg.locator('#tr-pan .lst').inner_text(),'pestaña Arrepentimientos');bx=pg.locator('#tr-pan').bounding_box();chk(bx['x']>=0 and bx['x']+bx['width']<=w and bx['y']+bx['height']<=860,f'entra en la pantalla {bx}');pg.locator('#tr-pan [data-x]').click();chk(not pg.locator('#tr-pan').is_visible(),'se cierra')
        ev("location.hash='#panel/vender'");pg.wait_for_timeout(1500);chk(not pg.locator('#tr-fab').is_visible(),'en Vender no tapa el cobro');pg.screenshot(path='/tmp/tr_v%d.png'%w)
        ev("cl.rol='mostrador';trBtn()");chk(pg.locator('#tr-top').count()==0,'el mostrador no la ve');ev("cl.rol='admin'")
        chk(ev("(()=>{let n=0;_avT=()=>n++;avCfg().vol=0;repTono([[880,0,.1]],.2);avCfg().vol=80;repTono([[880,0,.1]],.2);avCfg().ped.son=false;repTono([[880,0,.1]],.2);return n})()")==1,'el sonido de pedidos respeta volumen e interruptor');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
