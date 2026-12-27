# Portero del gimnasio · el socio entra con huella (agente real con lector simulado) o rostro; la puerta (relé) abre sólo con la cuota al día.
# Armar antes: PORTERO=1 sh tools/demos/build-demos.sh /tmp/gp gimnasio · Uso: python3 fuente/pruebas/portgym1.py /tmp/gp/gimnasio
# La cámara y el motor de rostros van simulados: con una persona real hay que probarlo en el equipo de la puerta.
import sys,os,re,json,time,queue,subprocess,tempfile,threading,functools,http.server
from playwright.sync_api import sync_playwright
DIR=sys.argv[1];AG='/home/claude/cannabismatica/tools/agente-huellas';res=[];errs=[];rele=[]
def chk(c,m):print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.startswith('/rele/'):rele.append(s.path);s.send_response(200);s.end_headers();return
        super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
O='http://127.0.0.1:%d'%srv.server_address[1];tmp=tempfile.mkdtemp();exe=tmp+'/agente'
assert subprocess.run(['go','build','-o',exe,'.'],cwd=AG).returncode==0
ag=subprocess.Popen([exe,'-simular','-origen',O],env=dict(os.environ,VBONG_HUELLAS_DIR=tmp+'/d'),stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
lin=queue.Queue();threading.Thread(target=lambda:[lin.put(l) for l in ag.stdout],daemon=True).start()
def codigo():
    t0=time.time();v=False
    while time.time()-t0<5:
        try:l=lin.get(timeout=.5)
        except queue.Empty:continue
        v=v or 'emparejar' in l;m=re.search(r'\b(\d{6})\b',l)
        if m and v:return m.group(1)
time.sleep(.8)
FACE="""(()=>{const P=n=>Array.from({length:128},(_,i)=>Math.sin(i*n)*.09);window.__P=P;window.__quien=1;window.__ojo=true;let k=0;
 const lm=()=>{const c=__ojo&&(++k%6===0)?.1:1;const p=Array.from({length:68},()=>({x:0,y:0}));for(const s of[36,42]){p[s]={x:0,y:0};p[s+3]={x:10,y:0};p[s+1]={x:3,y:2*c};p[s+5]={x:3,y:-2*c};p[s+2]={x:7,y:2*c};p[s+4]={x:7,y:-2*c}}return{positions:p}};
 window.faceapi={tf:{ready:async()=>{}},nets:new Proxy({},{get:()=>({loadFromUri:async()=>{}})}),TinyFaceDetectorOptions:class{},detectSingleFace:()=>({withFaceLandmarks:()=>({withFaceDescriptor:async()=>({detection:{score:.9,box:{width:400}},landmarks:lm(),descriptor:P(__quien)})})})}})()"""
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']);cx=b.new_context(viewport={'width':420,'height':860},permissions=['camera'])
    cx.route('**/ntfy.sh/**',lambda r:r.abort());p=cx.new_page();ev=p.evaluate;p.on('pageerror',lambda e:errs.append(str(e)[:300]))
    p.goto(O+'/index.html#acceso');p.wait_for_timeout(2500);ev("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())");ev("document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(4000)
    ev("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());S.cfg.huella.sim=false;S.customers.forEach(c=>c.huella=null);save()")
    ids=ev("(()=>{const L=gActives().filter(c=>!gFrozen(gm(c.id))&&!gm(c.id).nuevo&&c.dni);const a=L.find(c=>gm(c.id).due>=addDays(gT(),9)),z=L.find(c=>gm(c.id).due<addDays(gT(),-9)),t=L.filter(c=>c!==a&&gm(c.id).due>=addDays(gT(),2))[0];return[a,z,t].map(c=>[c.id,c.dni,c.name])})()");(A,Z,T)=ids
    ev("VBHuella.detectar()");p.wait_for_timeout(600);ev("A.huEmparejar()");p.wait_for_timeout(500);p.fill('#hu-cod',codigo());p.click('.ov [data-m=ok]');p.wait_for_timeout(1500)
    dedo=lambda d,w=1.7:(cx.pages[0].evaluate("d=>VBHuella.pedir('/sim/dedo',{dedo:d})",d),time.sleep(w))
    for (i,_,n),d in((A,'uno'),(Z,'dos')):
        ev(f"VBHuella.enrolar('cust','{i}')");p.wait_for_timeout(400);p.check('#hu-ok');p.click('.ov [data-m=ok]');p.wait_for_timeout(500)
        for _ in range(3):dedo(d,2)
        p.wait_for_timeout(1200);chk(ev(f"(S.customers.find(c=>c.id==='{i}').huella||{{}}).sim")==0,'huella registrada desde el sistema: '+n)
    ev("save()");p.wait_for_timeout(1500);clave=ev("localStorage.getItem('vbong_huella_par')")
    # ---- portero ----
    q=cx.new_page();q.on('pageerror',lambda e:errs.append('P '+str(e)[:300]));q.add_init_script(FACE);q.goto(O+'/portero.html');q.wait_for_timeout(1500)
    chk(q.locator('[data-act=gxhuella],[data-act=gxrostro]').count()==0,'de fábrica viene apagado: no hay botones de huella ni rostro')
    q.evaluate("([k,u])=>{localStorage.setItem('vbong_huella_par',k);const s=JSON.parse(localStorage.getItem('gpt_set')||'{}');s.relayUrl=u;s.relayMs=6000;s.maxFails=5;s.sound=false;localStorage.setItem('gpt_set',JSON.stringify(s))}",[clave,O+'/rele'])
    q.reload();q.wait_for_timeout(1500)
    def panel():
        q.locator('.clock').dblclick();q.wait_for_timeout(400)
        q.keyboard.type('1234');q.keyboard.press('Enter');q.wait_for_timeout(700)
        q.locator('[data-act=tab][data-t=gxbio]').click();q.wait_for_timeout(900)
    casa=lambda:(q.evaluate("document.querySelector('.view.on [data-act=home]')?.click()"),q.wait_for_timeout(300))
    panel();chk(q.locator('[data-act=gxbset]').first.is_disabled(),'sin la revisión legal no se puede activar')
    q.click('[data-act=gxblegal]');q.wait_for_timeout(500);chk('Lector listo' in q.locator('#gxhuest').inner_text(),'el portero encuentra el lector ya emparejado')
    q.click('[data-act=gxbset][data-k=hu]');q.click('[data-act=gxbset][data-k=ros]')
    for (i,dni,n),w in((A,1),(Z,2)):
        q.fill('#gxbq',dni);q.locator('#gxbq').blur();q.wait_for_timeout(400);q.click(f'[data-act=gxbreg][data-id="{i}"]')
        if w==1:q.click('[data-act=gxbregok]');q.wait_for_timeout(200);chk(q.locator('#gxcons').count()==1,'sin consentimiento no registra el rostro')
        q.check('#gxcons');q.evaluate(f"__quien={w}");q.click('[data-act=gxbregok]');q.wait_for_timeout(6500)
    chk('Rostros registrados: 2' in q.locator('#admbody').inner_text(),'dos rostros registrados')
    g=q.evaluate("""()=>new Promise(ok=>{const r=indexedDB.open('gpt_rostros');r.onsuccess=()=>{const t=r.result.transaction(['r','k']),a=t.objectStore('r').getAll(),k=t.objectStore('k').get('c');t.oncomplete=async()=>{let ex=true;try{await crypto.subtle.exportKey('raw',k.result)}catch(e){ex=false}ok([a.result.length,Object.keys(a.result[0]).join(),new TextDecoder().decode(a.result[0].x).includes('0.0'),ex])}}})""")
    chk(g[0]==2 and g[1]=='iv,x' and not g[2] and not g[3],'plantillas cifradas y clave no exportable')
    chk('"face"' not in q.evaluate("JSON.stringify(localStorage)"),'ninguna plantilla de socio en texto plano')
    q.reload();q.wait_for_timeout(1600);ov=lambda:q.locator('#ov').inner_text()
    def huella(d):
        rele.clear();q.click('[data-act=gxhuella]');q.wait_for_timeout(700);dedo(d,1);q.wait_for_timeout(900);return ov()
    t=huella('uno');chk('Puerta abierta' in t and A[2] in t and len(rele)==1 and '/open' in rele[0],'huella al día: abre la puerta una vez '+repr((t[:60],rele)));q.wait_for_timeout(6500)
    t=huella('dos');chk('Cuota vencida' in t and not rele,'huella con cuota vencida: NO abre');q.click('[data-act=gxclose]')
    t=huella('ajeno');chk('Puerta' not in t and not rele,'huella desconocida: NO abre');q.wait_for_timeout(500)
    q.click('[data-act=gxhuella]');q.wait_for_timeout(500);q.click('[data-act=gxhcancel]');q.wait_for_timeout(1500);chk(not rele and q.locator('#v_home.on').count()==1,'cancelar la lectura vuelve al inicio')
    def cara(dni,w,ojo=True,esp=3500):
        rele.clear();q.evaluate(f"__quien={w};__ojo={str(ojo).lower()}");q.click('[data-act=gxrostro]')
        if dni:q.wait_for_timeout(250);q.keyboard.type(dni);q.keyboard.press('Enter')
        q.wait_for_timeout(esp);return ov()
    t=cara(A[1],1);chk('Puerta abierta' in t and len(rele)==1,'DNI + rostro correcto y al día: abre '+repr((t[:60],rele)));q.wait_for_timeout(6500)
    t=cara(Z[1],2);chk('Cuota vencida' in t and not rele,'rostro correcto con cuota vencida: NO abre');q.click('[data-act=gxclose]')
    cara(A[1],3,esp=17000);chk(not rele,'DNI de otro (la cara no coincide): NO abre');casa()
    cara(A[1],1,False,17000);chk(not rele,'foto sin parpadeo: NO abre');casa()
    cara(T[1],1,esp=1500);chk(not rele and 'registraste' in q.locator('#v_keypad').inner_text(),'socio sin rostro registrado: avisa y NO abre');casa()
    # el sistema importa los ingresos con su método
    n=p.evaluate("(()=>{go('ginicio');go('gacceso');return JSON.stringify(G().acc.filter(a=>a.src==='portero').map(a=>a.method+':'+a.res))})()");p.wait_for_timeout(500);n=p.evaluate("JSON.stringify(G().acc.filter(a=>a.src==='portero').map(a=>a.method+':'+a.res))")
    chk(all(x in n for x in('huella:ok','huella:denied','rostro:ok','rostro:denied')),'Control de acceso recibe huella y rostro '+n)
    # consentimiento retirado en la ficha: la huella deja de valer aunque el lector la conozca
    p.evaluate(f"(()=>{{S.customers.find(c=>c.id==='{A[0]}').huella=null;save()}})()");p.wait_for_timeout(1500)
    huella('uno');chk(not rele,'huella quitada de la ficha: NO abre');q.wait_for_timeout(500)
    # baja: se borra el rostro
    p.evaluate(f"(()=>{{S.customers.find(c=>c.id==='{A[0]}').status='baja';save()}})()");p.wait_for_timeout(1500);q.reload();q.wait_for_timeout(1500)
    chk(q.evaluate("()=>new Promise(ok=>{const r=indexedDB.open('gpt_rostros');r.onsuccess=()=>{const a=r.result.transaction('r').objectStore('r').getAllKeys();a.onsuccess=()=>ok(a.result.length)}})")==1,'socio dado de baja: su rostro se borra solo')
    chk(not errs,'sin errores de JavaScript '+' | '.join(errs[:3]));q.screenshot(path='/tmp/portgym.png');b.close()
finally:ag.kill()
print(sum(res),'/',len(res))
