"""Sistema entregado sin nube (Membranas Salta): vacío, cuenta del Dueño, usuarios, dos cajas, no pierde datos, respaldo. Nada de demo.
Uso: python3 tools/pruebas/entrega.py <carpeta armada> [carpeta de la versión anterior, con ejemplos]"""
import sys,os,re,time,subprocess,json,tempfile,shutil
from playwright.sync_api import sync_playwright
W=tempfile.mkdtemp();D=W+'/x';NEW=os.path.abspath(sys.argv[1]);OLD=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else None
def pon(s):
 shutil.rmtree(D,ignore_errors=True);shutil.copytree(s,D,ignore=shutil.ignore_patterns('.git'))
pon(OLD or NEW);srv=subprocess.Popen(['python3','-m','http.server','8772','-d',W],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);R=[];U='http://localhost:8772/x/'
def ok(n,c,x=''):R.append(bool(c));print('OK   ' if c else 'FALLA',n,'' if c else str(x)[:600])
MAL=re.compile(r'\b(demo|demostraci[oó]n|simulad[oa]s?|\(ej\.?\)|de ejemplo|ejemplos)\b',re.I)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':1366,'height':860},accept_downloads=True,service_workers='block');c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
  g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)[:300]));q=g.evaluate
  cdp=c.new_cdp_session(g);cdp.send('WebAuthn.enable');AU=cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})['authenticatorId']
  if OLD:
   g.goto(U+'#acceso');g.wait_for_timeout(4000);ok('antes tenía ejemplos',q("S.products.length")>0);q("save()");g.wait_for_timeout(600);pon(NEW)
  g.goto(U);g.reload();g.wait_for_timeout(4500);g.screenshot(path='/tmp/E-web.png')
  F=[f for f in g.frames if f!=g.main_frame];tw=g.inner_text('body')+' '.join(f.inner_text('body') for f in F)
  ok('web sin demo',not MAL.search(tw),[tw[max(0,m.start()-50):m.end()+40] for m in MAL.finditer(tw)]);ok('web sin «Entrar al sistema»','Entrar al sistema' not in tw)
  ok('web con las dos sucursales','Urquiza 1111' in tw and 'La Vega' in tw,tw[:500]);print('   web:',re.sub(r'\s+',' ',tw)[:1500])
  g.goto(U+'#acceso');g.reload();g.wait_for_timeout(3500);g.screenshot(path='/tmp/E-crear.png')
  ok('pide crear la cuenta',g.query_selector('#va-n'));ok('nace vacío',q("[S.products,S.customers,S.sales,S.suppliers,S.users,S.employees,S.purchases,S.cash,S.closures].map(x=>(x||[]).length).join()")=='0,0,0,0,0,0,0,0,0',q("[S.products,S.customers,S.sales,S.suppliers,S.users,S.employees,S.purchases,S.cash,S.closures].map(x=>(x||[]).length).join()"))
  print('   no vacíos:',q("Object.keys(S).filter(k=>Array.isArray(S[k])&&S[k].length).map(k=>k+':'+S[k].length).join(' ')"));print('   suc:',q("JSON.stringify([S.branches,S.registers,S.rubros.map(r=>r.name),S.tenant])")[:1800])
  F2=lambda n,a,m,pw:(g.fill('#va-n',n),g.fill('#va-a',a),g.fill('#va-m',m),g.fill('#va-p',pw))
  F2('Dueño','Prueba','dueno@x.com','corta');g.click('[data-act=vaCrear]');g.wait_for_timeout(300);ok('clave corta no crea',q("S.users.length")==0);g.fill('#va-p','clave larga 1');g.click('[data-act=vaCrear]');g.wait_for_timeout(900);cod=g.inner_text('#en-cod');ok('da código',len(cod)==11,cod)
  ok('la clave no queda guardada',not q("JSON.stringify(S).includes('clave larga 1')"))
  g.click('[data-act=vaSigue]');g.wait_for_timeout(500);g.screenshot(path='/tmp/E-elegir.png');ok('ofrece huella, PIN y correo',q("[...document.querySelectorAll('.va-op')].map(x=>x.dataset.k).join()")=='bio,pin,mail',g.inner_text('#login'))
  g.click('[data-k=bio]');g.wait_for_timeout(1500);g.screenshot(path='/tmp/E-inicio.png');ok('primeros pasos a la vista',g.is_visible('#en-pasos'))
  bad=[];SC=q("Object.keys(SCREENS).filter(k=>scrOk(k))");print('   pantallas',len(SC))
  for s in SC:
   q(f"location.hash='#panel/{s}'");g.wait_for_timeout(350);q("closeAll()");t=g.inner_text('body')
   for m in MAL.finditer(t):bad.append(s+': '+re.sub(r'\s+',' ',t[max(0,m.start()-70):m.end()+50]))
   if s in('modulos','config','inventario','roles','caja','sucursales','vender'):g.screenshot(path=f'/tmp/E-{s}.png',full_page=False)
  ok('ninguna pantalla habla de demo',not bad,'');[print('     ',x) for x in dict.fromkeys(bad)]
  # equipo
  ok('puestos disponibles',all(x in q("Object.keys(S.roles).join()") for x in('supervisor','preventista')),q("Object.keys(S.roles).join()"))
  q("location.hash='#panel/roles'");g.wait_for_timeout(500);q("A.userEdit({dataset:{id:''}})");g.wait_for_timeout(400);g.screenshot(path='/tmp/E-usuario.png');print('   usuario:',re.sub(r'\s+',' ',g.inner_text('#modal-root'))[:600])
  g.fill('#fu-n','Super');g.fill('#fu-a','Uno');g.fill('#fu-m','dueno@x.com');g.check('[name=fu-r][value=supervisor]');OKM="[...document.querySelectorAll('#modal-root [data-m=ok]')].pop().click()";q(OKM);g.wait_for_timeout(500);ok('no repite correo',q("S.users.length")==1);g.fill('#fu-m','super@x.com');q(OKM);g.wait_for_timeout(900)
  tmp=g.inner_text('#va-tmp');ok('suma un supervisor con clave temporal',q("S.users.length")==2 and len(tmp)==9,tmp);g.screenshot(path='/tmp/E-temporal.png');q(OKM);g.wait_for_timeout(300);g.screenshot(path='/tmp/E-roles.png');ok('la lista muestra el equipo','Falta su primer ingreso' in g.inner_text('#va-eq'))
  q("A.fichaMia()");g.wait_for_timeout(500);g.screenshot(path='/tmp/E-ficha.png');ok('mi ficha: huella activa','Activada en este equipo' in g.inner_text('#va-fm'));g.click('[data-act=vaPinT]');g.wait_for_timeout(300);g.fill('#vc-0','mala');g.fill('#vc-1','4321');g.fill('#vc-2','4321');q(OKM);g.wait_for_timeout(500);ok('PIN pide la clave actual',q("!S.users[0].pin"));g.fill('#vc-0','clave larga 1');q(OKM);g.wait_for_timeout(600);ok('crea su PIN',q("S.users[0].pin")=='4321');q("closeAll()")
  q("location.hash='#panel/inventario'");g.wait_for_timeout(500);g.click('[data-act=pedit]:visible');g.wait_for_timeout(500);g.screenshot(path='/tmp/E-prod.png')
  print('   alta:',q("[...document.querySelectorAll('#modal-root input,#modal-root select')].filter(x=>x.offsetParent).map(x=>x.id+'='+x.value).join(' ')"))
  g.fill('#pm-n','Membrana 4mm');g.select_option('#pm-r',index=1);q("(()=>{const f=(i,v)=>{const e=document.getElementById(i);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}};f('pm-c','30000');f('pm-p','50');f('pm-f','45000');f('pm-st','10');})()");q("[...document.querySelectorAll('#modal-root [data-m=ok]')].pop().click()");g.wait_for_timeout(700)
  ok('carga un producto desde la pantalla',q("S.products.length")==1,g.inner_text('#modal-root')[-500:]);q("closeAll()");P=q("JSON.stringify([S.products[0]&&S.products[0].price,S.products[0]&&S.products[0].stock,S.dstk])");print('   prod',P)
  q("location.hash='#panel/caja'");g.wait_for_timeout(600);g.screenshot(path='/tmp/E-caja.png')
  print('   opciones',q("[...document.querySelectorAll('#view select option')].map(x=>x.value+':'+x.textContent).join(' | ')"))
  g.fill('#ap','10000');g.click('[data-act=openCaja]');g.wait_for_timeout(700);ok('abre la caja de Urquiza',q("openSess()&&openSess().branchId")=='urq',q("JSON.stringify(S.sessions)"))
  VTA="""()=>{const p=S.products[0],r=commitSale('efectivo',true,'local',[{pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,unit:'u',list:p.price}],{recv:p.price});return JSON.stringify([r.err||'',r.sale&&r.sale.n,r.sale&&!!r.sale.arca,dpQty(p.id,'urq'),dpQty(p.id,'veg'),p.stock])}"""
  r=json.loads(q(VTA));ok('vende en Urquiza sin factura simulada y baja su stock',r[0]=='' and r[2]==False and r[5]==9,r);print('   venta',r);q("closeAll()")
  q("rerender()");g.wait_for_timeout(500);g.click('#en-cajas [data-id=r2]');g.wait_for_timeout(400);g.fill('#en-ap','5000');q("[...document.querySelectorAll('#modal-root [data-m=ok]')].pop().click()");g.wait_for_timeout(700);g.screenshot(path='/tmp/E-caja2.png')
  ok('las dos cajas abiertas a la vez',q("S.sessions.filter(s=>!s.closedAt).map(s=>s.branchId).sort().join()")=='urq,veg' and q("openSess().branchId")=='veg',q("JSON.stringify(S.sessions)"))
  r=json.loads(q(VTA));print('   venta La Vega',r);g.wait_for_timeout(400);ok('vende en La Vega y baja su stock',r[0]=='' and q("dpQty(S.products[0].id,'urq')+'/'+dpQty(S.products[0].id,'veg')")=='9/-1',q("JSON.stringify(S.dstk)"));ok('cada caja con su venta',q("S.sessions.map(x=>S.sales.filter(v=>v.sessId===x.id).length).join()")=='1,1');q("closeAll()")
  g.wait_for_timeout(500);g.reload();g.wait_for_timeout(3500);g.screenshot(path='/tmp/E-ingreso.png');t=g.inner_text('#login');ok('ingreso limpio',not MAL.search(t) and '1234' not in t and '2222' not in t,t);print('   ingreso:',re.sub(r'\s+',' ',t));ok('al recargar sigue todo',q("[S.products.length,S.users.length].join()")=='1,2')
  g.screenshot(path='/tmp/E-ingreso.png')
  pass
  # versión nueva publicada
  s=open(D+'/index.html',encoding='utf8').read();s2=re.sub(r'("ver": *")2026[^"]*"',r'\g<1>2027-01-02 00:00 UTC"',s);print('   cambia sello:',s!=s2);open(D+'/index.html','w',encoding='utf8').write(s2)
  g.reload();g.wait_for_timeout(3500);ok('no aparece nada que no se cargó',q("[S.customers,S.sales,S.suppliers,S.employees,S.purchases||[],S.coupons||[],S.convs||[],S.orders||[]].map(x=>x.length).join()")=='0,2,0,0,0,0,0,0',q("Object.keys(S).filter(k=>Array.isArray(S[k])&&S[k].length).map(k=>k+':'+S[k].length).join(' ')"));ok('una versión nueva no borra nada',q("[S.products.length,S.users.length].join()")=='1,2')
  g.set_viewport_size({'width':390,'height':820});g.wait_for_timeout(300);g.screenshot(path='/tmp/E-ingreso-cel.png')
  # respaldo
  q("user=S.users[0];location.hash='#panel/config'");g.wait_for_timeout(700);ok('tarjeta de respaldo',g.query_selector('#en-resp'))
  with g.expect_download() as d:q("A.enResp()")
  bk='/tmp/E-bk.json';d.value.save_as(bk);print('   ',d.value.suggested_filename)
  c2=b.new_context(viewport={'width':1366,'height':860},service_workers='block');h=c2.new_page();h.goto(U+'#acceso');h.wait_for_timeout(3500);h.evaluate("A.enRest()");h.set_input_files('#en-file',bk);h.wait_for_timeout(500);h.evaluate("document.querySelector('#modal-root [data-m=ok]').click()");h.wait_for_timeout(900);h.reload();h.wait_for_timeout(3500)
  ok('restaura en otro equipo',h.evaluate("[S.products.length,S.users.length].join()")=='1,2')
  # ingresos
  sal=lambda:(q("closeAll();user=null;location.hash='#acceso';showLogin()"),g.wait_for_timeout(500))
  g.set_viewport_size({'width':1366,'height':860});sal();g.screenshot(path='/tmp/E-ingreso.png');g.click('.lg-huella');g.wait_for_timeout(700);ok('entra con huella',q("user&&user.id")=='u1',g.inner_text('#login'))
  sal();cdp.send('WebAuthn.setUserVerified',{'authenticatorId':AU,'isUserVerified':False});g.click('.lg-huella');g.wait_for_timeout(1200);ok('sin huella confirmada no entra',q("!user"));cdp.send('WebAuthn.setUserVerified',{'authenticatorId':AU,'isUserVerified':True})
  sal();g.click('.va-seg [data-k=pin]');g.fill('#va-pin','9999');g.click('[data-va]');g.wait_for_timeout(300);ok('PIN malo no entra',q("!user"));g.fill('#va-pin','4321');g.click('[data-va]');g.wait_for_timeout(500);ok('entra con PIN',q("user&&user.id")=='u1')
  sal();g.click('.va-seg [data-k=mail]');g.fill('#va-m','DUENO@x.com');g.fill('#va-p','otra cosa');g.click('[data-va]');g.wait_for_timeout(700);ok('clave mala no entra',q("!user"));g.fill('#va-p','clave larga 1');g.keyboard.press('Enter');g.wait_for_timeout(900);ok('entra con correo y clave',q("user&&user.id")=='u1')
  sal();g.click('.lg-qs [data-id]:nth-child(2)');g.wait_for_timeout(300);g.fill('#va-p',tmp);g.click('[data-va]');g.wait_for_timeout(700);g.fill('#va-p1','supersuper');g.fill('#va-p2','supersuper');g.click('[data-va]');g.wait_for_timeout(700);g.click('[data-k=pin]');g.fill('#va-p1','2222');g.fill('#va-p2','2222');g.click('[data-va]');g.wait_for_timeout(900);ok('entra el supervisor con su clave temporal y elige la suya',q("user&&user.role")=='supervisor' and q("!S.users[1].tmp"))
  q("A.userEdit({dataset:{id:''}})");g.wait_for_timeout(300);ok('el supervisor no crea usuarios',not g.query_selector('#fu-n'))
  bad=[]
  for s in q("Object.keys(SCREENS).filter(k=>scrOk(k))"):
   q(f"location.hash='#panel/{s}'");g.wait_for_timeout(200);bad+=[s for m in MAL.finditer(g.inner_text('body'))]
  ok('supervisor: sin demo',not bad,bad)
  sal();g.click('[data-act=vaOlvide]');g.fill('#va-m','dueno@x.com');g.fill('#va-k',cod);g.fill('#va-p','nueva clave 2');g.click('[data-va]');g.wait_for_timeout(700);ok('recupera con el código y lo cambia',g.query_selector('#en-cod') and g.inner_text('#en-cod')!=cod);g.click('[data-act=vaSigue]');g.wait_for_timeout(300);g.click('[data-k=mail]');g.wait_for_timeout(500);ok('entra con la clave nueva',q("user&&user.id")=='u1')
  # cuenta creada con la versión anterior: sólo nombre y PIN
  q("closeAll();S.users=[{id:'u1',name:'Nicolas',role:'admin',pin:'1234',active:true}];localStorage.removeItem('vb-acceso:'+RAVE_BUILD.db);save()");g.wait_for_timeout(500);g.reload();g.wait_for_timeout(3500);g.screenshot(path='/tmp/E-viejo.png');ok('la cuenta anterior sigue y entra con su PIN',g.query_selector('#va-pin') and not g.query_selector('#va-n'));g.fill('#va-pin','1234');g.click('[data-va]');g.wait_for_timeout(1700);g.screenshot(path='/tmp/E-completa.png');ok('le pide completar la ficha',g.query_selector('#fu-p'))
  g.fill('#fu-a','Romero');g.fill('#fu-m','nico@x.com');g.fill('#fu-p','clave nueva 9');q(OKM);g.wait_for_timeout(700);sal();g.click('.va-seg [data-k=mail]');g.fill('#va-p','clave nueva 9');g.click('[data-va]');g.wait_for_timeout(800);ok('y ya entra con correo',q("user&&user.name")=='Nicolas')
  c3=b.new_context(viewport={'width':1366,'height':860},service_workers='block');k=c3.new_page();k.add_init_script("indexedDB.open=()=>{throw new Error('x')}");k.goto(U+'#acceso');k.wait_for_timeout(3500);print('   sin base:',re.sub(r'\s+',' ',k.inner_text('#login'))[:200])
  ok('sin errores',not E,E)
finally:srv.kill()
print(sum(R),'/',len(R))
