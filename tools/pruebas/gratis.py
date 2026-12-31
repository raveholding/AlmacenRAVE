"""Punto de venta GRATIS: trae los datos de la versión anterior sin perder nada, vende, cobra fiado, cierra caja, copia y restaura, PIN y nube simulada.
Uso: python3 tools/pruebas/gratis.py <carpeta web armada> <html de la versión anterior>"""
import sys,os,json,time,subprocess,tempfile,re
from playwright.sync_api import sync_playwright
WEB,OLD=map(os.path.abspath,sys.argv[1:3]);W=tempfile.mkdtemp();os.makedirs(W+'/old');os.symlink(OLD,W+'/old/index.html');os.symlink(WEB,W+'/gratis')
srv=subprocess.Popen(['python3','-m','http.server','8766','-d',W],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);R=[]
def ok(n,c,x=''):R.append(bool(c));print('OK  ' if c else 'FALLA',n,'' if c else x)
U='http://localhost:8766'
VIEJO=r"""()=>{const t=Date.now(),D=864e5;S=DEF();Object.assign(S.biz,{name:'Kiosco Sol',phone:'387 4123456',addr:'Belgrano 10',cuit:'20-1-1',msg:'Volvé pronto',w:58,rubro:'kiosco'});S.setup={done:true,acceptedAt:t-9*D,acceptedBy:'Marta Ruiz'};S.contacto={id:'free_x',nombre:'Marta',tel:'3874123456',ok:1,at:t};S.cats=['General','Bebidas'];S.theme='light';
S.products=[{id:'p1',name:'Agua 500',code:'7790001',cat:'Bebidas',price:100000,cost:60000,stock:20,min:4,unit:'u',active:true},{id:'p2',name:'Queso',code:'',cat:'Fiambres',price:1200000,cost:800000,stock:3.5,min:0,unit:'kg',active:true},{id:'p3',name:'Viejo',code:'x',cat:'General',price:5000,cost:0,stock:0,min:0,unit:'u',active:false}];S.fav=['p1'];
S.clients=[{id:'c1',name:'Juan Pérez',phone:'387 5111222',doc:'30111222',limit:0,created:t-5*D},{id:'c2',name:'Eva',phone:'',doc:'',limit:5000000,created:t}];
S.cierres=[{id:'k1',n:1,ts:t-2*D,init:1000000,movs:[{ts:t-2*D+1,type:'out',amt:50000,why:'Hielo'}],closeTs:t-2*D+36e5,by:{ef:200000,tr:100000},ing:0,egr:50000,total:300000,nSales:2,exp:1150000,counted:1140000,diff:-10000,note:'ok'}];
S.caja.open={id:'k2',n:2,ts:t-36e5,init:500000,movs:[{ts:t-30e5,type:'in',amt:20000,why:'Cambio'}]};S.seq={sale:5,caja:2,nc:1};
const v=(id,n,ts,items,o)=>Object.assign({id,n,ts,items,sub:0,discPct:0,disc:0,total:items.reduce((a,i)=>a+Math.round(i.price*i.qty),0),pay:'ef',recv:0,change:0,cli:'',fiado:0},o);const a={pid:'p1',name:'Agua 500',qty:2,price:100000,cost:60000,unit:'u'};
S.sales=[v('v1',1,t-2*D+1e6,[a],{caja:'k1',pays:[{m:'ef',a:200000}]}),v('v2',2,t-2*D+2e6,[Object.assign({},a,{qty:1})],{caja:'k1',pay:'tr',pays:[{m:'tr',a:100000}]}),
 v('v3',3,t-20e5,[a,{pid:'p2',name:'Queso',qty:.25,price:1200000,cost:800000,unit:'kg'}],{caja:'k2',discPct:10,disc:50000,total:450000,pay:'mixto',pays:[{m:'ef',a:150000},{m:'cc',a:300000}],cli:'c1',fiado:300000}),
 v('v4',4,t-19e5,[a],{caja:'k2',voided:t-18e5,voidWhy:'Error',pays:[{m:'ef',a:200000}]}),v('v5',5,t-10e5,[a],{caja:'k2',pays:[{m:'ef',a:200000}],recv:500000,change:300000})];
S.ccPays=[{id:'q1',ts:t-5e5,cli:'c1',amt:100000,m:'ef',caja:'k2'}];S.ncs=[{id:'n1',n:1,ts:t-4e5,sale:'v5',saleN:5,items:[{pid:'p1',name:'Agua 500',qty:1,price:100000,cost:60000,unit:'u'}],total:100000,refund:'ef',why:'Roto',caja:'k2',cli:''}];S.sales[4].ret={0:1};S.caja.open.movs.push({ts:t-4e5,type:'out',amt:100000,why:'NC 1',nc:'n1'});
S.holds=[{id:'h1',ts:t,cart:[{pid:'p1',name:'Agua 500',qty:3,price:100000,cost:60000,unit:'u'}],disc:0,cli:'c2'}];S.pin='4321';save();return{exp:cajaRes(S.caja.open).exp,cc:ccBal('c1'),hoy:sumR(d0(t),d0(t)+864e5).t}}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':1366,'height':860},accept_downloads=True);NUBE=[]
  def ruta(r):
   u=r.request.url
   if 'localhost' in u:return r.continue_()
   if 'supabase.co' in u:
    NUBE.append((r.request.method,u.split('.co')[1],r.request.post_data));H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    if r.request.method=='OPTIONS':return r.fulfill(status=200,headers=H)
    j='[]'
    if 'free_users?select' in u:j=json.dumps([{'id':'u1','full_name':'Marta Ruiz','email':'m@x.com','consent_partners':False}])
    if '/auth/v1/user' in u:j=json.dumps({'id':'u1','email':'m@x.com'})
    return r.fulfill(status=200,headers=H,content_type='application/json',body=j)
   if 'openfoodfacts' in u and '/api/v2' in u:return r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps({'status':1,'product':{'product_name_es':'Galletitas Prueba','brands':'Marca X','quantity':'200 g'}}))
   return r.abort()
  c.route('**/*',ruta);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)[:300]))
  g.goto(U+'/old/index.html');g.wait_for_timeout(900);V=g.evaluate(VIEJO);g.evaluate("localStorage.setItem('vb-nube-sess',JSON.stringify({access_token:'t',refresh_token:'r',exp:Date.now()+36e5,user:{id:'u1',email:'m@x.com'}}))");g.wait_for_timeout(500)
  g.goto(U+'/gratis/index.html');g.wait_for_timeout(3500)
  ok('pide el PIN de antes',g.query_selector('#va-pin') is not None);g.screenshot(path='/tmp/N-ingreso.png');g.fill('#va-pin','1111');g.click('[data-va]');g.wait_for_timeout(200);ok('PIN malo no entra',g.evaluate("!user"));g.fill('#va-pin','4321');g.click('[data-va]');g.wait_for_timeout(900)
  ok('avisa que se pasó todo','Pasamos todo' in g.inner_text('#modal-root'));g.evaluate("FREE.cerrar()")
  q=lambda s:g.evaluate(s)
  ok('productos',q("[S.products.length,prod('p1').stock,prod('p2').stock,prod('p2').unit,prod('p1').barcode,prod('p3').active,stockMin(prod('p1')),rubName(prod('p2').rubro),prod('p1').featured].join()")=='3,20,3.5,kg,7790001,false,4,Fiambres,true',q("JSON.stringify(S.products)"))
  ok('negocio y ticket',q("[S.tenant.name,S.tenant.address,S.cfg.ticket.w,S.cfg.ticket.msg,S.users[0].name,fcfg().rubro].join()")=='Kiosco Sol,Belgrano 10,58,Volvé pronto,Marta Ruiz,kiosco')
  ok('ventas y numeración',q("[S.sales.length,S.sales.map(s=>s.n).join('/'),S.seq[1],S.sales[3].status,S.sales[2].total,S.sales[2].items.reduce((a,i)=>a+lineTotal(i),0)].join()")=='5,1-1/1-2/1-3/1-4/1-5,5,anulada,450000,450000',q("JSON.stringify(S.sales[2])"))
  ok('fiado igual que antes',q("debtOf('c1')")==V['cc'],[q("debtOf('c1')"),V])
  ok('caja sigue abierta con el mismo efectivo esperado',q("openSess().id")=='k2' and q("arqueoCalc(openSess(),{}).expectedCash")==V['exp'],[q("(()=>{try{return JSON.stringify(arqueoCalc(openSess(),{}).expectedCash)}catch(e){return e.message}})()"),V])
  ok('cierre anterior sellado',q("[S.closures.length,S.closures[0].data.diff,verifyClosure(S.closures[0])].join()") in('1,-10000,true',),q("JSON.stringify([S.closures[0],String(verifyClosure)])")[:900])
  ok('devolución y venta en pausa',q("[S.returns.length,S.returns[0].total,S.holds.length,S.holds[0].total].join()")=='1,100000,1,300000')
  ok('la base anterior queda intacta',g.evaluate("FREE.leerViejo().then(v=>v.sales.length+'/'+v.products.length)")=='5/3')
  ok('sin ejemplos',q("[S.suppliers.length,S.employees.length,S.convs?S.convs.length:0,S.coupons.length].join()")=='0,0,0,0',q("[S.suppliers.length,S.employees.length,S.convs?S.convs.length:0,S.coupons.length].join()"))
  g.wait_for_timeout(4200);T=[x[1].split('?')[0].split('/')[-1] for x in NUBE if x[0]=='POST']
  ok('respaldo en la nube sigue con la misma cuenta',all(t in T for t in('free_products','free_customers','free_sales','free_backups')),T)
  bk=[x for x in NUBE if 'free_backups' in x[1] and x[0]=='POST'];ok('el respaldo lleva todo',bk and len(json.loads(bk[-1][2])['state']['sales'])==5)
  # vender
  g.evaluate("location.hash='#panel/vender'");g.wait_for_timeout(700);g.evaluate("A.padd({dataset:{id:'p1'}})");g.evaluate("A.cobrar()");g.wait_for_timeout(500);g.screenshot(path='/tmp/N-cobro.png')
  r=q("commitSale('efectivo',false,'local',pos.lines,{recv:200000})");ok('vende y sigue la numeración',r.get('sale',{}).get('n')=='1-6',r);g.evaluate("closeAll();pos.lines=[]");ok('descuenta stock',q("prod('p1').stock")==19)
  r=q("commitSale('fiado',false,'local',[{pid:'p1',name:'Agua 500',rubro:prod('p1').rubro,qty:1,price:100000,cost:60000,unit:'u',list:100000}],{custId:'c1'})");ok('fía sin límite cargado',not r.get('err'),r)
  ok('respeta el límite cuando lo tiene',bool(q("commitSale('fiado',false,'local',[{pid:'p1',name:'Agua 500',rubro:prod('p1').rubro,qty:99,price:100000,cost:60000,unit:'u',list:100000}],{custId:'c2'})").get('err')))
  ok('cobra el fiado',q("fiadoPay('c1',50000,'efectivo')")=='' and q("debtOf('c1')")==V['cc']+100000-50000)
  g.evaluate("A.parca()");ok('ARCA con candado','VB Base' in g.inner_text('#modal-root') and not q("pos.arca"));g.evaluate("FREE.cerrar()")
  g.evaluate("location.hash='#panel/proveedores'");g.wait_for_timeout(400);ok('pantalla de otro plan: candado','Compras y proveedores' in g.inner_text('#modal-root'));g.evaluate("FREE.cerrar()")
  # producto nuevo con código
  g.evaluate("location.hash='#panel/inventario'");g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-act=pedit]').click()");g.wait_for_timeout(500);g.fill('#pw-q','7790895000997');g.click('#pw-go');g.wait_for_timeout(1500);g.screenshot(path='/tmp/N-prod.png')
  ok('busca por código en catálogos gratuitos','Galletitas' in (g.input_value('#pm-n') or '')+g.inner_text('#modal-root'),g.inner_text('#pw-res'))
  g.evaluate("closeAll()")
  # importar planilla con categorías nuevas y cambiar precios
  open('/tmp/pl.csv','w',encoding='utf8').write('\ufeffcodigo;nombre;categoria;precio;costo;stock;minimo\n7790001000012;Gaseosa cola 1,5 L;Gaseosas;2500;1800;24;6\n;Pan casero;;3200;;10;2\n')
  g.evaluate("location.hash='#panel/frimp'");g.wait_for_timeout(500);g.set_input_files('#im-f','/tmp/pl.csv');g.wait_for_timeout(600);g.evaluate("A.impGo()");g.wait_for_timeout(300);g.evaluate("document.querySelector('#modal-root [data-m=ok]').click()");g.wait_for_timeout(600)
  ok('importa la planilla y crea la categoría',q("(()=>{const p=S.products.find(x=>/Gaseosa/.test(x.name)),b=S.products.find(x=>/Pan casero/.test(x.name));return p&&b?[rubName(p.rubro),p.price,p.stock,stockMin(p),rubName(b.rubro),p.min].join():''})()")=='Gaseosas,250000,24,6,General,',q("JSON.stringify(S.products.slice(-2))"))
  g.evaluate("location.hash='#panel/inventario'");g.wait_for_timeout(500);g.click('[data-act=frPrecios]');g.wait_for_timeout(500);ok('cambiar precios por porcentaje',g.query_selector('[data-act=giPTab][data-t=bulk].on') is not None);g.screenshot(path='/tmp/N-bulk.png')
  # reportes
  g.evaluate("location.hash='#panel/frrep'");g.wait_for_timeout(500);ok('reportes suman lo del día',q("FREE.resumen(...(()=>{const d=new Date();d.setHours(0,0,0,0);return[d.getTime(),d.getTime()+864e5]})()).t")==V['hoy']+200000,V)
  g.screenshot(path='/tmp/N-frrep.png');g.evaluate("location.hash='#panel/inicio'");g.wait_for_timeout(600);g.screenshot(path='/tmp/N-inicio.png');g.evaluate("location.hash='#panel/inventario'");g.wait_for_timeout(600);g.screenshot(path='/tmp/N-inventario.png');g.evaluate("location.hash='#panel/caja'");g.wait_for_timeout(600);g.screenshot(path='/tmp/N-caja.png');g.evaluate("location.hash='#panel/vender'");g.wait_for_timeout(600);g.screenshot(path='/tmp/N-vender.png');g.evaluate("location.hash='#panel/clientes'");g.wait_for_timeout(600);g.screenshot(path='/tmp/N-clientes.png');g.evaluate("location.hash='#panel/movpagos'");g.wait_for_timeout(600);g.screenshot(path='/tmp/N-movpagos.png')
  # cierre real desde la pantalla
  g.evaluate("location.hash='#panel/arqueo'");g.wait_for_timeout(700);g.screenshot(path='/tmp/N-arqueo.png')
  ef=q("arqueoCalc(openSess(),{}).expectedCash");i=g.query_selector('[data-aq=declared],[data-aq=cash],#aq-dec');ok('campo de efectivo contado',i is not None,q("[...document.querySelectorAll('#view [data-aq]')].map(x=>x.dataset.aq+x.id).join()"))
  if i:
   i.fill(str(ef//100));g.wait_for_timeout(300);g.evaluate("A.arqClose()");g.wait_for_timeout(400);g.evaluate("document.querySelector('#modal-root [data-m=ok]').click()");g.wait_for_timeout(700);ok('cierra la caja sin diferencia',q("[S.closures.length,S.closures[1]&&S.closures[1].data.diff,!!openSess()].join()")=='2,0,false',q("JSON.stringify(S.closures[1]&&S.closures[1].data.diff)"))
  # recarga: sigue todo, no vuelve a migrar
  g.wait_for_timeout(500);n=q("S.sales.length");g.reload();g.wait_for_timeout(3000);g.fill('#va-pin','4321');g.click('[data-va]');g.wait_for_timeout(700);ok('al recargar no se pierde ni se duplica',q("S.sales.length")==n==7,[q("S.sales.length"),n]);ok('no repite el aviso de renovación','Pasamos todo' not in g.inner_text('#modal-root'))
  # copia y restaurar
  with g.expect_download() as d:g.evaluate("A.frCopia()")
  f='/tmp/copia.vbpv';d.value.save_as(f);j=json.load(open(f));ok('copia .vbpv',j['app']=='vb-puntodeventa' and len(j['state']['sales'])==7)
  g.evaluate("FREE.cerrar()");c2=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);c2.route('**/*',ruta);h=c2.new_page();h.on('pageerror',lambda e:E.append('m:'+str(e)[:300]));h.goto(U+'/gratis/index.html');h.wait_for_timeout(3000);ok('equipo nuevo: bienvenida',h.query_selector('#w1') is not None);h.screenshot(path='/tmp/M-wiz.png');h.check('#wok')
  with h.expect_file_chooser() as fc:h.click('#wrs')
  fc.value.set_files(f);h.wait_for_timeout(700);h.click('#modal-root [data-ok]');h.wait_for_timeout(1200);ok('restaura la copia nueva',h.evaluate("S.sales.length")==7 and h.evaluate("!!user"))
  vj={'app':'vb-puntodeventa','ver':'1.0','exported':1798700000000,'state':g.evaluate("FREE.leerViejo()")};json.dump(vj,open('/tmp/vieja.vbpv','w'))
  h.evaluate("location.hash='#panel/frcfg'");h.wait_for_timeout(500)
  with h.expect_file_chooser() as fc:h.evaluate("A.frRest()")
  fc.value.set_files('/tmp/vieja.vbpv');h.wait_for_timeout(700);h.click('#modal-root [data-ok]');h.wait_for_timeout(1000);ok('restaura una copia de la versión anterior',h.evaluate("S.sales.length+'/'+S.products.length")=='5/3',h.evaluate("S.sales.length"))
  for s in['inicio','vender','caja','inventario','precios','frimp','clientes','frrep','frfun','frcfg','frayu','dispositivos','movpagos']:
   h.evaluate(f"location.hash='#panel/{s}'");h.wait_for_timeout(600);h.screenshot(path=f'/tmp/M-{s}.png');w=h.evaluate("document.documentElement.scrollWidth");
   if w>392:ok('ancho '+s,False,w)
  # respaldo viejo desde la nube
  ok('lee un respaldo viejo de la nube',h.evaluate("(o)=>{const n=FREE.leerCopia({app:'vb-puntodeventa',state:o});return n.sales.length}",vj['state'])==5)
  # cuenta nueva: mismo ingreso que todo Vincular Business
  c3=b.new_context(viewport={'width':1366,'height':860});c3.route('**/*',ruta);k=c3.new_page();k.on('pageerror',lambda e:E.append('n:'+str(e)[:300]));k.goto(U+'/gratis/index.html');k.wait_for_timeout(3200)
  k.fill('#w1','Almacén Nuevo');k.fill('#w4','Rosa Díaz');k.fill('#w3','387 4555666');k.check('#wok');k.click('#wgo');k.wait_for_timeout(700);ok('después del negocio pide crear la cuenta, con el nombre puesto',k.input_value('#va-n')=='Rosa' and k.input_value('#va-a')=='Díaz' and k.evaluate('!user'))
  k.fill('#va-m','rosa@x.com');k.fill('#va-p','clave larga 1');k.click('[data-act=vaCrear]');k.wait_for_timeout(900);cod=k.inner_text('#en-cod');k.click('[data-act=vaSigue]');k.wait_for_timeout(400);k.screenshot(path='/tmp/N-elegir.png');k.click('[data-k=pin]');k.fill('#va-p1','2468');k.fill('#va-p2','2468');k.click('[data-va]');k.wait_for_timeout(1500);ok('entra con su cuenta',k.evaluate("user&&user.mail")=='rosa@x.com' and k.evaluate("curScreen")=='inicio',k.evaluate("location.hash+curScreen"))
  k.screenshot(path='/tmp/N-barra.png');sd=k.inner_text('#side');ok('barra con los temas de Vincular Business',all(x in sd for x in('Ventas y caja','Productos y stock','Clientes y fidelidad','Informes','Web y marketing','Sistema','Mejorar sistema')),sd)
  ok('cada opción de la barra abre',k.evaluate("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id).every(i=>{location.hash='#panel/'+i;showPanel(i);return curScreen===i})"))
  k.evaluate("document.querySelector('#side [data-k=presup]').click()");k.wait_for_timeout(300);ok('con candado muestra el plan','VB Base' in k.inner_text('#modal-root'));k.evaluate("FREE.cerrar()")
  k.evaluate("showPanel('inicio')");k.wait_for_timeout(300);ab=lambda:k.evaluate("[...document.querySelectorAll('#side .ux-sec[aria-expanded=true]')].map(x=>x.dataset.s).join()");n0=ab();k.click('#side [data-s="Ventas y caja"]');n1=ab();k.click('#side [data-s="Productos y stock"]');n2=ab();ok('un tema abierto por vez, como Almacén RAVE',[n0,n1,n2]==['','Ventas y caja','Productos y stock'],[n0,n1,n2]);k.wait_for_timeout(300);k.screenshot(path='/tmp/N-barra.png')
  k.reload();k.wait_for_timeout(3000);ok('al volver pide ingresar',k.query_selector('#va-pin') is not None and k.evaluate('!user'));ok('tema con la luna',k.evaluate("!!document.querySelector('#login .bp-th img[alt=\"🌓\"]')"),k.evaluate("document.querySelector('#login .lg-util').innerHTML")[:300]);t0=k.evaluate("document.documentElement.dataset.theme");k.click('#login .bp-th');k.wait_for_timeout(200);ok('la luna cambia el tema',k.evaluate("document.documentElement.dataset.theme")!=t0);k.screenshot(path='/tmp/N-osc.png')
  k.evaluate("location.hash='#panel/caja'");k.wait_for_timeout(500);ok('sin ingresar no se ve ninguna pantalla',k.evaluate("!user&&document.querySelector('#panel').hidden"))
  k.click('[data-act=vaOlvide]');k.fill('#va-m','rosa@x.com');k.fill('#va-k',cod);k.fill('#va-p','otra clave 2');k.click('[data-va]');k.wait_for_timeout(700);k.click('[data-act=vaSigue]');k.wait_for_timeout(300);k.click('[data-k=mail]');k.wait_for_timeout(800);ok('recupera con su código',k.evaluate("!!user"))
  # quien lo usaba sin PIN entra igual y se le ofrece la cuenta
  k.evaluate("(()=>{S.users=[{id:'u-adm',name:'Rosa Díaz',role:'admin',pin:''}];const f=fcfg();delete f.cuenta;delete f.setup.nuevo;save();Object.keys(localStorage).filter(x=>/vb-acceso/.test(x)).forEach(x=>localStorage.removeItem(x))})()");k.wait_for_timeout(500);k.reload();k.wait_for_timeout(4500);ok('sin PIN de antes: entra directo y ofrece la cuenta',k.evaluate("!!user") and k.query_selector('#fu-p') is not None)
  k.fill('#fu-m','rosa@x.com');k.fill('#fu-p','clave larga 3');k.evaluate("[...document.querySelectorAll('#modal-root [data-m=ok]')].pop().click()");k.wait_for_timeout(900);ok('al completarla da el código',k.query_selector('#va-rec') is not None);k.reload();k.wait_for_timeout(3000);ok('y desde ahí pide ingresar',k.evaluate('!user') and k.query_selector('#va-p') is not None)
  ok('sin errores de página',not E,E)
finally: srv.kill()
print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
