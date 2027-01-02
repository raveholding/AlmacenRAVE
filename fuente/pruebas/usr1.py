# Cambiar de usuario en el mismo equipo, y equipo nuevo, con los volúmenes de Almacén RAVE (datos ficticios, nube simulada con 90.000 registros).
# Uso: python3 pruebas/usr1.py <index armado 'cliente' con nube> [segundos de espera por pedido]
import sys,json,time,re,os,urllib.parse
from playwright.sync_api import sync_playwright
SRC=sys.argv[1];LAT=float(sys.argv[2]) if len(sys.argv)>2 else 0.25
AQ=os.path.dirname(os.path.abspath(__file__));SEED=re.search(r"SEED=r'''(.*?)'''",open(AQ+'/vel1.py',encoding='utf8').read(),re.S).group(1)
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
CID='54bcdbb3-efc8-46a1-a460-000000000001';G={'a@a.com':('11111111-efc8-46a1-a460-000000000001','Nico','admin'),'j@a.com':('22222222-efc8-46a1-a460-000000000002','Juan','admin'),'m@a.com':('33333333-efc8-46a1-a460-000000000003','Mostrador','mostrador')}
K={};DB={};T0=[time.time()];N=[];YO=['a@a.com'];CAIDA=[False];res=[]
MOS={'ventas','smov','turnos','movs','audit','sellos','otp','cusos','tlogs','clientes','fiado','fich'}
UNA={'smov','audit','asiento','cmsg','cierres'}
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m,flush=True)
def iso(t):return time.strftime('%Y-%m-%dT%H:%M:%S',time.gmtime(t))+'.%06dZ'%round((t%1)*1e6%1e6)
INI=[True]
def pone(c,i,d,x=False):T0[0]=T0[0]+1e-5 if INI[0] else max(T0[0]+1e-5,time.time());DB[(c,i)]=[c,i,d,x,iso(T0[0])]
def srv(r):
    q=r.request;u=q.url.split('.co')[1]
    if q.method=='OPTIONS':return r.fulfill(status=200,headers=H,body='')
    if CAIDA[0]:return r.abort()
    N.append(u.split('?')[0]);time.sleep(LAT);b='{}';me=G[YO[0]];z=urllib.parse.unquote(u)
    fila=lambda f:{'coleccion':f[0],'id':f[1],'datos':f[2],'borrado':f[3],'actualizado':f[4]}
    if '/token' in u:YO[0]=q.post_data_json.get('email',YO[0]);me=G[YO[0]];b=json.dumps({'access_token':'x','refresh_token':'y','expires_in':3600,'user':{'id':me[0],'email':YO[0]}})
    elif '/miembros' in u:b=json.dumps([{'rol':me[2],'nombre':me[1],'comercio_id':CID,'comercios':{'id':CID,'nombre':'RAVE','slug':'almacen-rave'}}])
    elif '/llaves_rec' in u:b='[]'
    elif '/llaves' in u:b=json.dumps([dict(K['rec'],temporal=False)])
    elif 'rpc/bajar' in u:
        a=q.post_data_json;L=sorted((f for f in DB.values() if not a['p_desde'] or f[4]>=a['p_desde']),key=lambda f:(f[4],f[0],f[1]));b=json.dumps([fila(f) for f in L[:min(a['p_limite'],1000)]])
    elif 'rpc/sincronizar' in u:
        rj=[]
        for x in q.post_data_json['p_cambios']:
            c,i,d=x['c'],x['id'],x['d'];k=(c,i)
            if me[2]!='admin' and c not in MOS:rj.append({'c':c,'id':i,'motivo':'tu rol no puede modificar esto'});continue
            if k in DB and c in UNA:continue
            if c=='smov':p=DB[('prod',d['pid'])];pone('prod',d['pid'],dict(p[2],stock=round(p[2]['stock']+d['d'],3)))
            if c=='prod':d=dict(d,stock=DB[k][2]['stock'] if k in DB else 0)
            pone(c,i,d,bool(x.get('x')))
        b=json.dumps({'rechazos':rj})
    elif '/rest/v1/registros' in u:
        m=re.search(r'coleccion=eq\.(\w+)',z);ids=re.findall(r'"([^"]+)"',z) or re.findall(r'[?&]id=eq\.([^&]+)',z);b=json.dumps([fila(DB[(m.group(1),i)]) for i in ids if (m.group(1),i) in DB])
    elif 'rpc/registrar_caja' in u:b='true'
    elif 'rpc/vb_version' in u:b='56'
    elif 'rpc/publicar_menu' in u:b='{"ok":true,"version":5}'
    elif 'rpc/' in u:b='null'
    elif '/rest/v1/' in u:b='[]'
    r.fulfill(status=200,content_type='application/json',body=b,headers=H)
html=open(SRC,encoding='utf8').read()
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--no-proxy-server']);E=[]
    def equipo():
        cx=br.new_context(viewport={'width':1440,'height':850});cx.route('https://*.supabase.co/**',srv);cx.route('https://fonts.*/**',lambda r:r.abort())
        cx.route('http://localhost:9/**',lambda r:r.fulfill(status=200,content_type='text/html',body=html) if r.request.url.split('?')[0].split('#')[0].endswith('/') else r.fulfill(status=404,body=''))
        p=cx.new_page();p.on('pageerror',lambda e:E.append(str(e)[:200]));p.goto('http://localhost:9/#acceso');p.wait_for_timeout(2500);return cx,p
    def entrar(p,mail):
        p.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())")
        p.evaluate("location.hash='#acceso'");p.wait_for_timeout(700)
        p.evaluate("m=>{if(!document.querySelector('#cl-pw')){loginMode='ingresar';cloudLogin()}const e=document.querySelector('#cl-em');e.value=m}",mail);p.fill('#cl-pw','ClaveLarga123');N.clear();t=time.time();p.click('#cl-go')
        p.wait_for_selector('#panel:not([hidden])',timeout=400000);p.evaluate("new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))");return time.time()-t,sum('rpc/bajar' in x for x in N)
    def sale(p):p.evaluate(quieto);p.evaluate('A.logout()');p.wait_for_function('()=>!cl.ready&&!user',timeout=60000);p.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");p.wait_for_timeout(1200)
    quieto="async()=>{for(let i=0;i<200;i++){if(!cl.busy&&!cl.revisar.length)return;await new Promise(r=>setTimeout(r,200))}}" if 'cl.revisar' in html else "async()=>{for(let i=0;i<200;i++){if(!cl.busy)return;await new Promise(r=>setTimeout(r,200))}}"
    cx,p=equipo();r=p.evaluate(SEED,[CID,G['a@a.com'][0]]);K['rec']=r['rec']
    # la nube queda con lo mismo que el equipo + movimientos de stock y auditoría de otros equipos
    W=p.evaluate("()=>collectAll().map(x=>[x.c,x.id,x.w])");ST=dict(p.evaluate("()=>S.products.map(x=>[x.id,x.stock])"));AX=p.evaluate("()=>S.auditX");T0[0]-=7200
    for c,i,d in W:pone(c,i,dict(d,stock=ST[i]) if c=='prod' else d)
    for a in AX:pone('audit',a['id'],a)
    for i in range(20000):pone('smov','otro-%d'%i,{'pid':W[i%3000][1],'d':-1,'dev':'dotro'})
    INI[0]=False;print('nube',len(DB));p.evaluate("()=>{cl.ready=false;clearInterval(cl.timer)}");p.goto('about:blank');p.goto('http://localhost:9/#acceso');p.wait_for_timeout(2500)
    t,n=entrar(p,'a@a.com');print(f'Nico, su equipo de siempre: {t:.1f} s, {n} pedidos de bajada');p.wait_for_timeout(5000);p.evaluate(quieto)
    for _ in range(40):
        if ('cfg','clubkey') in DB:break
        p.wait_for_timeout(500)
    club=json.dumps(DB.get(('cfg','clubkey'),[0,0,0])[2]);chk(club!='0','la llave del Club se crea una vez')
    # otro usuario en el mismo equipo
    sale(p);t,n=entrar(p,'j@a.com');chk(t<10 and n<=4,f'entra Juan en el equipo de Nico: {t:.1f} s, {n} pedidos de bajada');p.wait_for_timeout(5000);p.evaluate(quieto)
    chk(json.dumps(DB[('cfg','clubkey')][2])==club,'no cambia la llave del Club');chk(p.evaluate("user.name")=='Juan' and p.evaluate("S.products.length")==3925,'es Juan, con todo')
    # Nico vende y cambia un precio sin internet; entra Juan
    sale(p);entrar(p,'a@a.com');p.wait_for_timeout(4000);p.evaluate(quieto);ids=p.evaluate("[S.products[40].id,S.products[41].id,S.products[42].id]")
    s0=DB[('prod',ids[0])][2]['stock'];CAIDA[0]=True;p.evaluate("()=>{S.products[40].stock-=3;S.products[41].price=777700;S.sales.push(Object.assign({},S.sales[0],{id:'vtaoff1',n:'9-1'}));save()}");p.wait_for_timeout(2500);sale(p);CAIDA[0]=False
    entrar(p,'j@a.com');p.wait_for_timeout(6000);p.evaluate(quieto)
    chk(DB[('prod',ids[0])][2]['stock']==s0-3 and p.evaluate("prod(%r).stock"%ids[0])==s0-3,f'el descuento de stock que faltaba subir no se pierde ({s0} → {DB[("prod",ids[0])][2]["stock"]})')
    chk(DB[('prod',ids[1])][2]['price']==777700 and p.evaluate("prod(%r).price"%ids[1])==777700,'el precio cambiado sin internet llega a la nube');chk(('ventas','vtaoff1') in DB,'la venta también')
    # mostrador no puede cambiar precios: lo que dejó Nico vuelve a lo de la nube
    CAIDA[0]=True;p.evaluate("()=>{S.products[42].price=999900;S.products[40].stock-=1;save()}");p.wait_for_timeout(2500);sale(p);CAIDA[0]=False;pr=DB[('prod',ids[2])][2]['price']
    t,n=entrar(p,'m@a.com');p.wait_for_timeout(5000);p.evaluate(quieto);chk(p.evaluate("prod(%r).price"%ids[2])==pr==DB[('prod',ids[2])][2]['price'],f'un cambio sin permiso no queda distinto en este equipo ({t:.1f} s)');chk(DB[('prod',ids[0])][2]['stock']==s0-4,'el stock sí se descuenta')
    igual="(W)=>{const M=new Map(collectAll().map(x=>[x.c+'|'+x.id,canon(x.w)]));let f=0,d=0;for(const[c,i,w]of W){const a=M.get(c+'|'+i);if(a===undefined)f++;else if(a!==w)d++;}return[f,d,M.size]}"
    ref=[x for x in p.evaluate("()=>collectAll().map(x=>[x.c,x.id,canon(x.w)])") if x[0] not in('audit','cfg','clientes')]
    sA=p.evaluate("()=>S.products.reduce((a,x)=>a+x.stock,0)");xA=p.evaluate("()=>S.auditX.length");cx.close()
    # equipo nuevo
    cx,p=equipo();t,n=entrar(p,'j@a.com');p.evaluate(quieto);print(f'equipo nuevo, {len(DB)} registros: {t:.1f} s, {n} pedidos de bajada');z=p.evaluate(igual,ref);chk(z[0]==0 and z[1]==0,f'equipo nuevo: queda igual al otro, registro por registro {z}')
    chk(abs(p.evaluate("()=>S.products.reduce((a,x)=>a+x.stock,0)")-sA)<.01,'mismo stock total');a=p.evaluate("()=>[S.auditX.length,new Set(S.auditX.map(x=>x.id)).size,S.products.length,new Set(S.products.map(x=>x.id)).size]");chk(a[0]==a[1] and a[2]==a[3],f'nada repetido {a}')
    chk(json.dumps(DB[('cfg','clubkey')][2])==club,'la llave del Club sigue siendo la misma');chk(t<45,f'equipo nuevo en {t:.1f} s')
    chk(not E,'sin errores '+str(E[:3]));br.close()
print(f'{sum(res)} / {len(res)}')
