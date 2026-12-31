# Movimiento Inteligente: sh tools/clientes/armar-movimiento.sh /tmp/cli/mov ; servir esa carpeta en el puerto 8811 ; python3 fuente/pruebas/nc1.py
import re
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8811/index.html';E=[];N=[0,0]
def ok(c,m):
    N[0]+=1;N[1]+=bool(c);print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for n,w,h in(('pc',1366,820),('cel',390,844)):
        c=b.new_context(viewport={'width':w,'height':h},locale='es-AR',timezone_id='America/Argentina/Salta');pg=c.new_page();ev=pg.evaluate;W=pg.wait_for_timeout
        pg.on('pageerror',lambda e:E.append(n+' '+str(e)[:300]));pg.goto(U);W(5000);pg.screenshot(path=f'/tmp/m_{n}_web.png')
        ok(not ev("!!document.getElementById('vbr-ov')"),n+' no pregunta el rubro')
        fr=[f for f in pg.frames if f.name=='pubframe'];t=(fr[0] if fr else pg).evaluate("document.body.innerText");ok('Movimiento Inteligente' in t or 'MOVIMIENTO' in t.upper(),'web con su nombre');ok(not re.search('Entrar al sistema|Gimnasio Demo|demo de eval',t,re.I),'web sin textos de demo')
        ev("location.hash='#acceso'");W(1200);pg.screenshot(path=f'/tmp/m_{n}_crear.png');ok(ev("!!document.querySelector('#va-m')"),'pide crear la cuenta');ok(pg.input_value('#va-n')=='Nahuel','viene con su nombre')
        pg.fill('#va-m','prueba.nc@gmail.com');pg.fill('#va-p','corta');pg.click('[data-act=vaCrear]');W(300);ok('8 caracteres' in ev("document.querySelector('#va-er').textContent"),'clave corta');pg.fill('#va-p','clave larga 1');pg.click('[data-act=vaCrear]');W(900)
        cod=ev("(document.querySelector('#en-cod')||{}).innerText");ok(re.fullmatch(r'\w{5}-\w{5}',cod or ''),'código de recuperación');pg.click('[data-act=vaSigue]');W(500);pg.click('[data-k=pin]');pg.fill('#va-p1','4821');pg.fill('#va-p2','4821');pg.screenshot(path=f'/tmp/m_{n}_cod.png');pg.click('[data-act=vaPin]');W(2500)
        ok(ev("user&&user.role==='admin'&&S.users.length===1&&location.hash==='#panel/ginicio'"),'entra y es el único usuario');pg.screenshot(path=f'/tmp/m_{n}_ini.png')
        print(ev("[...document.querySelectorAll('#side a')].map(a=>a.innerText.trim().replace(/\\s+/g,' ')).filter(Boolean).join(' · ')"))
        ok(not ev("/Reiniciar demo/.test(document.body.innerText)"),'sin «Reiniciar demo»');ok(ev("VB_VERSION||''").startswith('1.0'),'versión '+str(ev("VB_VERSION")))
        L=ev("Object.keys(SCREENS).filter(k=>scrOk(k))");bad=[]
        for k in L:
            ev("k=>go(k)",k);W(200);t=ev("document.getElementById('view').innerText");o=ev("document.documentElement.scrollWidth-innerWidth")
            if o>2:bad.append(f'{k}:desborde {o}')
            if len(t)<20:bad.append(k+':vacía')
            m=re.search(r'.{0,30}(Reiniciar demo|Demo de evaluaci|esta demo|Gimnasio Demo|la demo).{0,40}',t)
            if m:bad.append(k+': '+m.group(0).replace('\n',' '))
            if k in('ginicio','gagenda','gsocios','grutinas','gplanes','vender','config','informes','gacceso'):pg.screenshot(path=f'/tmp/m_{n}_{k}.png')
        ok(not bad,f'{len(L)} pantallas {bad}');print(L)
        r=ev("""(()=>{const c=S.customers.find(c=>S.gym.m[c.id]&&!S.gym.m[c.id].baja),m=S.gym.m[c.id],d=m.due;const pl=S.gym.plans.find(x=>x.id===m.plan),pr=prod(pl.pid);if(!openSess()){try{A.openCash&&0}catch(e){}}
          pos.lines=[{pid:pr.id,name:pr.name,rubro:pr.rubro,qty:1,price:pr.price,cost:0,unit:'u',list:pr.price}];const z=commitSale('efectivo',false,'local',pos.lines,{custId:c.id});pos.lines=[];return{err:z&&z.err,antes:d,despues:S.gym.m[c.id].due}})()""");print(r);ok(not r.get('err') and r['despues']>r['antes'],'cobrar el plan extiende el vencimiento')
        # asistente
        ok(ev("typeof asRun==='function'&&(SCREENS.config,true)"),'lleva el asistente')
        # datos propios y persistencia frente a una versión nueva
        ev("A.ncEmpezar()");W(300);pg.locator('#modal-root [data-m=ok]').last.click();W(1000)
        ok(ev("S.customers.length===0&&S.sales.length===0&&S.gym.plans.length===4&&S.gym.ex.length>10&&S.products.length===4&&S.users[0].mail==='prueba.nc@gmail.com'"),'empezar con mis datos: quedan cuenta, planes y ejercicios')
        for k in L:ev("k=>go(k)",k);W(90)
        ok(not ev("!!document.querySelector('.demo-b')&&document.querySelector('.demo-b').offsetHeight>0"),'se va la etiqueta de datos de ejemplo')
        ev("go('ginicio')");W(400);ok(ev("!!document.querySelector('#nc-resp')"),'recuerda el respaldo');pg.screenshot(path=f'/tmp/m_{n}_vacio.png')
        ev("(()=>{S.customers.push({id:'zz0',num:9,name:'Del',last:'Respaldo',wa:'',dni:'',cards:[],cardSecrets:{},consent:{},ts:Date.now(),status:'activo',limit:0,notes:''});save()})()")
        with pg.expect_download() as dl:ev("A.ncResp()")
        F='/tmp/nc-resp.json';dl.value.save_as(F);ev("S.customers=[];save()");W(300)
        with pg.expect_file_chooser() as fc:ev("setTimeout(()=>A.ncRest(),0)")
        open('/tmp/nc-malo.json','w').write('{"app":"otro"}');fc.value.set_files('/tmp/nc-malo.json');W(400);ok(ev("S.customers.length")==0 and not ev("!!document.querySelector('#modal-root .ov')"),'rechaza un archivo ajeno')
        with pg.expect_file_chooser() as fc:ev("setTimeout(()=>A.ncRest(),0)")
        fc.value.set_files(F);W(500);pg.locator('#modal-root [data-m=ok]').last.click();W(6500);ok(ev("S.customers.length===1&&S.customers[0].last==='Respaldo'"),'restaura el respaldo');pg.fill('#va-pin','4821');pg.keyboard.press('Enter');W(1500);ev("S.customers=[]")
        ev("(()=>{S.customers.push({id:'zz1',num:1,name:'Alumna',last:'Real',wa:'',dni:'',cards:[],cardSecrets:{},consent:{},ts:Date.now(),status:'activo',limit:0,notes:''});save()})()");W(1500)
        html=pg.request.get(U).text();v=re.search(r'"ver": "([^"]+)"',html).group(1)
        c.route('**/index.html',lambda r:r.fulfill(body=html.replace(v,'2099-01-01 00:00 UTC'),content_type='text/html'))
        pg.goto(U+'#acceso');pg.reload();W(5000);ok(ev("RAVE_BUILD.ver").startswith('2099'),'simula una versión nueva');ok(ev("S.customers.length===1&&S.customers[0].last==='Real'&&S.cfg.ncCuenta.email==='prueba.nc@gmail.com'"),'una versión nueva NO borra sus datos ni su cuenta')
        pg.screenshot(path=f'/tmp/m_{n}_login.png');pg.fill('#va-pin','4821');pg.keyboard.press('Enter');W(2000);ok(ev("!!user"),'ingresa con su PIN')
        ev("A.logout&&A.logout()");ev("location.hash='#acceso'");W(800);ev("showLogin()");pg.click('[data-act=vaOlvide]');pg.fill('#va-m','prueba.nc@gmail.com');pg.fill('#va-k',cod);pg.fill('#va-p','otra clave 9');pg.click('[data-act=vaReset]');W(900);pg.click('[data-act=vaSigue]');W(400);pg.click('[data-k=mail]');W(900);ok(ev("!!user&&!user.pin"),'recupera el acceso con el código')
        # cuenta anterior (Gmail + PIN)
        ev("S.users=[{id:'u-adm',name:'Nahuel Cornu',role:'admin',pin:'573912',email:'prueba.nc@gmail.com'}];localStorage.clear();save()");W(1200);pg.goto(U+'#acceso');pg.reload();W(5000);pg.fill('#va-pin','573912');pg.keyboard.press('Enter');W(2500);ok(ev("!!user&&document.querySelector('#fu-m').value==='prueba.nc@gmail.com'&&!!document.querySelector('#fu-p')"),'la cuenta anterior entra con su PIN y se le pide la clave');c.close()
    c=b.new_context(viewport={'width':390,'height':844});pg=c.new_page();pg.on('pageerror',lambda e:E.append('socio '+str(e)[:200]));pg.goto(U.replace('index','socio'));pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/m_socio.png');t=pg.inner_text('body');ok('Nahuel' in t or 'Movimiento' in t,'app del alumno');ok('Mi Gimnasio' not in t and 'gimnasio' not in t and 'socio' not in t.lower(),'sin la marca del gimnasio')
    b.close()
print('errores',E[:6]);print(f'{N[1]}/{N[0]}')
