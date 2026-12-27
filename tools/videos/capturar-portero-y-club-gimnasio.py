import sys,time,glob,os,http.server,threading,functools;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S0=http.server.ThreadingHTTPServer(('127.0.0.1',8931),functools.partial(H,directory='/tmp/port'));threading.Thread(target=S0.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    cx=b.new_context(viewport={'width':400,'height':820},device_scale_factor=2.25,has_touch=True,is_mobile=True,locale='es-AR',timezone_id='America/Argentina/Salta')
    p=cx.new_page();p.clock.install(time=datetime.datetime(2026,12,27,3,12,tzinfo=datetime.timezone(datetime.timedelta(hours=-3))));p.goto('http://localhost:8931/index.html#acceso');p.wait_for_timeout(2500);p.evaluate(X);p.evaluate("document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2500);p.evaluate("save()");p.wait_for_timeout(1500)
    dni=p.evaluate("(()=>{const c=S.customers.find(c=>{const m=gm(c.id);return m&&m.due>=addDays(gT(),12)&&!gFrozen(m)&&c.dni});return c.dni+' '+c.name})()");print(dni)
    c=cx.new_cdp_session(p);c.send('WebAuthn.enable');c.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})
    p.goto('http://localhost:8931/portero.html');p.wait_for_timeout(800)
    p.evaluate("""async()=>{const e=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');const id='u1';
      const k=await navigator.credentials.create({publicKey:{rp:{name:'G',id:'localhost'},user:{id:new TextEncoder().encode(id),name:'Diego',displayName:'Diego'},challenge:new Uint8Array(32),pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',requireResidentKey:true,userVerification:'required'},attestation:'none'}});
      localStorage.setItem('gpt_users',JSON.stringify([{id,name:'Diego · entrenador',role:'Personal',on:true,consent:{ts:Date.now()},face:{d:[[0]],ts:Date.now()},pk:[{id:e(k.rawId),pub:e(k.response.getPublicKey()),alg:-7,kind:'Dispositivo',ts:Date.now()}]}]));
      const s=JSON.parse(localStorage.getItem('gpt_set')||'{}');s.brand='Gimnasio Demo';s.sound=false;s.bio={pk:{on:true},face:{on:true,thr:0.5,live:true,tl:15}};localStorage.setItem('gpt_set',JSON.stringify(s))}""")
    p.reload();p.wait_for_timeout(1800);sh=lambda n:(p.wait_for_timeout(250),p.screenshot(path=f'/tmp/vd/s/gy{n}.jpg',**J))
    p.add_style_tag(content='#toast,.toast{display:none!important}');sh('por0')
    p.evaluate("document.querySelector('[data-act=gxsoc]').click()");p.wait_for_timeout(500);p.screenshot(path='/tmp/vd/s/gyporK.jpg',**J)
    [p.keyboard.press(x) for x in dni.split()[0]];p.keyboard.press('Enter');p.wait_for_timeout(900);sh('porS');p.reload();p.wait_for_timeout(1500);p.add_style_tag(content='#toast,.toast{display:none!important}')
    p.evaluate("document.querySelector('[data-act=staff]').scrollIntoView({block:'center'})");sh('por1')
    p.evaluate("document.querySelector('[data-act=staff]').click()");p.wait_for_timeout(500);sh('por2');print(p.evaluate("[...document.querySelectorAll('#v_staff [data-act]')].map(e=>e.dataset.act+'/'+e.innerText).join(' | ')"))
    p.evaluate("document.querySelectorAll('#v_staff [data-act]').forEach(e=>{if(/pk/i.test(e.dataset.act))e.click()})");p.wait_for_timeout(1100);sh('por3')
    b.close()
    b=pw.chromium.launch(args=['--no-proxy-server']);D='vb-demo-gim.club';p=abrir(b,D,400,820,2.25,tema='dark',movil=True)
    [os.remove(f) for f in glob.glob('/tmp/vd/s/gyrul*.jpg')]
    print(p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/10 %/.test(x.label));return __s&&__s.custName})()"));p.wait_for_timeout(500)
    p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/gyrul{n:02d}.jpg',**J);n+=1
    print('ruleta',n,p.evaluate("document.querySelector('#wheel-res')?.innerText"));p.close()
    p=abrir(b,D,400,820,2.25,tema='dark',movil=True)
    p.evaluate("(()=>{const c=S.customers.find(c=>/Luc/.test(c.name));go('monedero')})()");p.wait_for_timeout(700);sh('mon')
    p.evaluate("go('fidel')");p.wait_for_timeout(500);p.evaluate("[...document.querySelectorAll('#view *')].filter(e=>/^Tarjeta modelo del negocio/.test(e.textContent.trim())&&e.children.length<3).slice(-1)[0]?.click()");p.wait_for_timeout(500);p.evaluate("[...document.querySelectorAll('#view *')].find(e=>/^Tarjeta modelo del negocio/.test(e.textContent.trim()))?.scrollIntoView()");p.evaluate("scrollBy(0,-70)");sh('sel')
    p.evaluate("go('rrhh')");p.wait_for_timeout(400);p.evaluate("document.querySelector('#view [data-t=fichaje]').click()");p.wait_for_timeout(300);p.evaluate("document.querySelector('[data-act=hrKiosk]').click()");p.wait_for_timeout(900);p.evaluate("document.activeElement.blur();document.querySelectorAll('#hr-kiosk .tag').forEach(e=>e.style.visibility='hidden')");sh('fic0')
    print(p.evaluate("document.querySelector('#hr-kiosk')?.innerText.slice(0,500)"))
    p.evaluate("A.huFichar()");p.wait_for_timeout(700);sh('fic1')
    print(p.evaluate("[...document.querySelectorAll('#modal-root button,.hu-sim ~ *')].map(e=>e.dataset.act+'/'+e.innerText.slice(0,40)).join(' | ')"))
    b.close()
