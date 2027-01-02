# Productos → Ordenar → «Por peso»: de «100 G QUESO» a venta por Kg., con nube simulada. Uso: python3 pruebas/kg1.py /ruta/index.html (variante cliente)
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
        ev("""()=>{const b=S.products[0],mk=(id,n,c,pr,co,st,x)=>S.products.push(Object.assign(JSON.parse(JSON.stringify(b)),{id,name:n,sub:'',barcode:c,codes:[],price:pr,cost:co,stock:st,unit:'u',pres:[],noStock:false,needStock:false},x||{}));
         mk('ty','100 G QUESO TYBO','100 g tyb',170000,108500,5.5,{pres:[{lv:'pack',qty:20,unit:150000}],codes:[{c:'7790000000998'}]});mk('ja','100 G JAMON','100 g jam',180000,108000,24.5);mk('fi','10 G FIAMBRE','valor 10',1000,800,70648);mk('kc','100 G SALAME','',230000,1000,9);mk('kk','PICADA','',500000,0,0,{kit:[{pid:'kc',qty:2}]});
         S.cfg.posTop=['ja','ty'];S.repo=[{id:'ty',min:10}];S.sessions.push({id:'s1',caja:S.tenant.caja,openedBy:user.name,openedAt:Date.now(),opening:0,closedAt:0});save();go('inventario')}""");pg.wait_for_timeout(600)
        ev("A.pedit({dataset:{id:'ty'}})");pg.wait_for_timeout(600);chk(pg.locator('#kg-av').is_visible(),f'{w}: la ficha avisa');pg.screenshot(path='/tmp/kg_f_%d.png'%w);pg.locator('#kg-av button').click();pg.wait_for_timeout(400)
        chk(ev("[...document.querySelectorAll('.or-n [type=checkbox]:checked')].map(x=>x.dataset.id).join()")=='ty','desde la ficha viene marcado sólo ése');ev("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());A.ordAbrir()");pg.wait_for_timeout(300)
        pg.locator('[data-ort=kg]').click();pg.wait_for_timeout(200);pg.screenshot(path='/tmp/kg_%d.png'%w)
        chk(ev("(()=>{const q=i=>document.querySelector('.or-n [data-id='+i+']');return q('ty')&&!q('fi').checked&&q('kc').disabled&&!q('kc').checked})()"),'el de 10 Gr. queda para revisar y el de un combo no se pasa');t=pg.locator('.or-n:has([data-id=ty])').inner_text();chk('17.000' in t and '10.850' in t and '0,55' in t,'muestra precio, costo y stock por Kg.')
        chk(ev("(()=>{const d=document.querySelector('#modal-root .dlg');return d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1})()"),'sin desborde')
        pg.locator('[data-orx=kg]').click();pg.wait_for_timeout(700);x=ev("(()=>{const n=S.products.find(p=>p.name==='QUESO TYBO'&&!p.archived),o=prod('ty');return{n,o,top:S.cfg.posTop.map(i=>prod(i).name),min:stockMin(n)}})()");n=x['n'];o=x['o']
        chk(n['unit']=='kg' and n['price']==1700000 and n['cost']==1085000 and n['stock']==0.55 and n['barcode']=='100 g tyb' and n['codes'][0]['c']=='7790000000998' and n['pres'][0]['qty']==2 and n['pres'][0]['unit']==1500000,'por Kg.: precio, costo, stock, códigos y mayorista')
        chk(o['archived'] and o['stock']==0 and o['price']==170000 and o['barcode']=='','el anterior queda archivado, con su precio');chk(x['top']==['JAMON','QUESO TYBO'] and x['min']==1,'siguen los fijados y el mínimo')
        chk(ev("!prod('fi').archived&&!prod('kc').archived"),'los no marcados no cambian');ev("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());go('vender')");pg.wait_for_timeout(600)
        ev("addByCode('100 g tyb')");pg.wait_for_timeout(300);pg.screenshot(path='/tmp/kg_v_%d.png'%w);pg.fill('#fr-n','250');pg.wait_for_timeout(100);chk('4.250' in pg.locator('#fr-r').inner_text(),'250 Gr. = $ 4.250, lo mismo que antes');pg.locator('#modal-root [data-m=ok]').click();pg.wait_for_timeout(500)
        chk(ev("pos.lines.length===1&&pos.lines[0].unit==='kg'&&pos.lines[0].qty===0.25&&lineTotal(pos.lines[0])===425000"),'0,250 Kg. en el ticket');pg.screenshot(path='/tmp/kg_t_%d.png'%w)
        pid=ev("pos.lines[0].pid");tk=ev("(()=>{const s={id:'z',n:'1-1',ts:Date.now(),items:pos.lines.map(l=>Object.assign({},l)),total:425000,method:'efectivo',status:'ok',user:'x',caja:1};try{return typeof ticketHTML==='function'?ticketHTML(s).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,400):''}catch(e){return 'ERR '+e}})()");print('   ticket:',tk)
        ev("pos.lines=[];posCart();go('inventario')");pg.wait_for_timeout(300);ev("stockAdjust(S.products.find(p=>p.name==='QUESO TYBO'&&!p.archived),-0.25,'venta')");ev("A.ordAbrir()");pg.wait_for_timeout(300);pg.locator('[data-orx=deskg]').click();pg.wait_for_timeout(600)
        chk(ev("(()=>{const o=prod('ty'),n=S.products.find(p=>p.name==='QUESO TYBO');return !o.archived&&o.active&&o.stock===3&&o.barcode==='100 g tyb'&&o.price===170000&&n.archived&&n.stock===0&&S.cfg.posTop.join()==='ja,ty'})()"),'deshacer: vuelve como estaba, descontando lo vendido');chk(ev("S.audit.filter(a=>a.action==='PRODUCTO_A_KILO').length")>=2,'queda en Auditoría');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
