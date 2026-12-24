# V27.63 · Lector de huellas (ZKTeco) en Almacén RAVE: activar, emparejar, registrar, identificar en Vender, fichar en el kiosco y quitar.
# Usa el agente local en modo SIMULADO (datos ficticios). Requiere Go. Uso: python3 pruebas/hu1.py [index.html]
import sys,os,http.server,socketserver,threading,subprocess,tempfile,time,re,queue,json
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/tmp/rave/hu.html'
AG=os.environ.get('AGENTE_SRC','/home/claude/raveholding/cannabismatica/tools/agente-huellas')
d=tempfile.mkdtemp();os.makedirs(d+'/s');open(d+'/s/index.html','wb').write(open(HTML,'rb').read())
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=d+'/s',**k)
    def log_message(s,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
ORIG='http://127.0.0.1:%d'%srv.server_address[1];URL=ORIG+'/index.html'
res=[];errs=[]
def chk(c,m): print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
exe=d+'/agente';subprocess.run(['go','build','-o',exe,'.'],cwd=AG,check=True)
ag=subprocess.Popen([exe,'-simular','-origen',ORIG],env=dict(os.environ,VBONG_HUELLAS_DIR=d+'/datos'),stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
L=queue.Queue();threading.Thread(target=lambda:[L.put(l) for l in ag.stdout],daemon=True).start()
def codigo():
    t0=time.time();v=False
    while time.time()-t0<5:
        try:l=L.get(timeout=.5)
        except queue.Empty:continue
        if 'emparejar' in l:v=True
        m=re.search(r'\b(\d{6})\b',l)
        if m and v:return m.group(1)
time.sleep(.8)
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("localStorage.removeItem('vbong_huella_par');S.cfg.huella=null")
    ev("go('caja')");pg.wait_for_timeout(300)
    if pg.locator('#ap').count():pg.fill('#ap','10000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(400)
    def dedo(x,n=1,cada=1.1):
        for _ in range(n):ev("HU.pedir('/sim/dedo',{dedo:%s})"%json.dumps(x));time.sleep(cada)
    # --- apagado por defecto
    ev("go('vender')");pg.wait_for_timeout(400)
    chk(pg.locator('#hu-btn').count()==0,'apagado: Vender no muestra «Huella»')
    ev("go('dispositivos')");pg.wait_for_timeout(500)
    chk('Lector de huellas digitales' in pg.inner_text('#hu-card') and pg.locator('[data-act=huOn]').count()==1,'Periféricos ofrece activar el lector (apagado por defecto)')
    pg.click('[data-act=huOn]');pg.wait_for_timeout(300)
    chk(not ev("huOn()"),'sin confirmar la revisión legal no se activa')
    pg.check('#hu-legal');pg.click('[data-act=huOn]');pg.wait_for_timeout(1500)
    chk(ev("S.cfg.huella.on===true&&!!S.cfg.huella.legal.user"),'activado, con quién confirmó la revisión legal')
    chk(ev("S.audit.some(a=>a.action==='HUELLA_ACTIVADA')"),'la activación queda en la auditoría')
    ev("go('dispositivos')");pg.wait_for_timeout(900)
    chk('falta emparejar' in pg.locator('[data-hu-st]').first.inner_text(),'detecta el agente y el lector (falta emparejar): '+pg.locator('[data-hu-st]').first.inner_text())
    # --- emparejar
    pg.click('[data-act=huPar]');pg.wait_for_timeout(500);cod=codigo()
    chk(bool(cod),'el agente mostró el código en la PC')
    pg.fill('#hu-cod','000000' if cod!='000000' else '111111');pg.click('.mf [data-m=ok]');pg.wait_for_timeout(500)
    chk('incorrecto' in pg.inner_text('#modal-root .ov:last-child .merr').lower(),'código equivocado rechazado: '+pg.inner_text('#modal-root .ov:last-child .merr'))
    pg.fill('#hu-cod',cod);pg.click('.mf [data-m=ok]');pg.wait_for_timeout(1500)
    chk(ev("!!JSON.parse(localStorage.getItem('vbong_huella_par')).clave"),'emparejado: la clave queda sólo en este navegador')
    chk(ev("JSON.stringify(S).indexOf(JSON.parse(localStorage.getItem('vbong_huella_par')).clave)<0"),'la clave no va a los datos del sistema (no se sincroniza)')
    ev("HU.ts=0;HU.detectar()");pg.wait_for_timeout(900)
    chk(ev("HU.listo()"),'estado: lector listo')
    r=ev("fetch('http://127.0.0.1:52181/identificar',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.status)")
    chk(r==401,'pedido sin firma rechazado por el agente (%s)'%r)
    # --- registrar a una persona del personal
    E=ev("S.employees.filter(e=>e.active).slice(0,2).map(e=>[e.id,e.name])");C=ev("S.customers.filter(c=>!c.elim).slice(0,2).map(c=>[c.id,custFull(c)])")
    ev("go('dispositivos')");pg.wait_for_timeout(600)
    pg.click('[data-act=huReg][data-t=e][data-id="%s"]'%E[0][0]);pg.wait_for_timeout(300)
    pg.click('.mf [data-m=ok]');pg.wait_for_timeout(200)
    chk('consentimiento' in pg.inner_text('#modal-root .ov:last-child .merr').lower(),'sin consentimiento no se registra: '+pg.inner_text('#modal-root .ov:last-child .merr'))
    pg.check('#hu-ok');pg.select_option('#hu-dedo','Pulgar derecho');pg.click('.mf [data-m=ok]');pg.wait_for_timeout(600)
    chk('Apoyá' in pg.inner_text('[data-hu-msg]'),'pide apoyar el dedo: '+pg.inner_text('[data-hu-msg]'))
    dedo('A',1);dedo('B',1,1.6);dedo('A',2,2.0);pg.wait_for_timeout(1500)
    h=ev("S.employees.find(e=>e.id==='%s').huella"%E[0][0])
    chk(h and re.match(r'^[0-9a-f]{64}$',h['hash']) and h['dedo']=='Pulgar derecho' and h['consent']['version'],'empleado: referencia, hash, dedo y consentimiento guardados')
    chk(not re.search(r'tpl|imagen|image',json.dumps(ev("S.employees.find(e=>e.id==='%s')"%E[0][0])),re.I),'la ficha no guarda ni la plantilla ni la imagen')
    chk(ev("S.audit.some(a=>a.action==='HUELLA_REGISTRADA')"),'el registro queda en la auditoría')
    # --- registrar a un cliente (con buscador)
    ev("go('dispositivos')");pg.wait_for_timeout(500);pg.click('[data-act=huRegCli]');pg.wait_for_timeout(300)
    lab=ev("(()=>{const c=S.customers.find(x=>x.id==='%s');return custFull(c)+(c.dni?' · DNI '+c.dni:'')+' · N° '+c.num})()"%C[0][0])
    pg.fill('#hu-cq',lab);pg.click('.mf [data-m=ok]');pg.wait_for_timeout(500)
    pg.check('#hu-ok');pg.click('.mf [data-m=ok]');pg.wait_for_timeout(500)
    dedo('C',3,1.8);pg.wait_for_timeout(1500)
    chk(ev("!!S.customers.find(c=>c.id==='%s').huella"%C[0][0]),'cliente: huella registrada')
    # la misma huella en otra persona: se rechaza
    ev("go('dispositivos')");pg.wait_for_timeout(500);pg.click('[data-act=huReg][data-t=e][data-id="%s"]'%E[1][0]);pg.wait_for_timeout(300)
    pg.check('#hu-ok');pg.click('.mf [data-m=ok]');pg.wait_for_timeout(500);dedo('A',3,1.8);pg.wait_for_timeout(1500)
    chk(not ev("S.employees.find(e=>e.id==='%s').huella"%E[1][0]) and pg.locator('#toast div',has_text='ya está registrada').count()>=1,'la misma huella en otra persona se rechaza y avisa de quién es')
    # --- Vender: identificar al cliente
    ev("go('vender');pos.cust='';posCart()");pg.wait_for_timeout(500)
    chk(pg.locator('#hu-btn').count()==1,'Vender muestra «☝ Huella»')
    pg.click('#hu-btn');pg.wait_for_timeout(400);dedo('C',1);pg.wait_for_timeout(1300)
    chk(ev("pos.cust")==C[0][0],'huella del cliente: queda como cliente del ticket')
    ev("pos.cust='';posCart()");pg.click('#hu-btn');pg.wait_for_timeout(400);dedo('Z',1);pg.wait_for_timeout(1300)
    chk(ev("pos.cust")=='' and pg.locator('#toast div',has_text='No se encontró').count()>=1,'huella desconocida: no cambia nada y avisa')
    pg.click('#hu-btn');pg.wait_for_timeout(400);dedo('A',1);pg.wait_for_timeout(1300)
    chk(ev("pos.cust")=='' and pg.locator('#toast div',has_text='personal').count()>=1,'huella de una persona del personal: no se toma como cliente')
    chk(ev("S.audit.filter(a=>/^HUELLA_(IDENTIFICADA|SIN)/.test(a.action)).length>=3"),'cada identificación queda en la auditoría')
    # --- fichaje en el kiosco
    ev("S.punches=S.punches.filter(p=>p.empId!=='%s')"%E[0][0]);ev("hrCfg().on=true")
    ev("A.hrKiosk()");pg.wait_for_timeout(500)
    chk(pg.locator('#hu-kbtn').count()==1,'el kiosco ofrece «☝ Fichar con huella»')
    chk('Huella: pendiente' not in pg.inner_text('#hr-kiosk'),'ya no dice «pendiente de dispositivo»')
    pg.click('#hu-kbtn');pg.wait_for_timeout(400);dedo('A',1);pg.wait_for_timeout(1400)
    pu=ev("S.punches.filter(p=>p.empId==='%s').slice(-1)[0]"%E[0][0])
    chk(pu and pu['method']=='huella' and pu['kind']=='in','fichó la entrada con huella')
    chk(E[0][1] in pg.inner_text('#hr-kiosk'),'el kiosco muestra el nombre y la hora')
    ev("document.getElementById('hr-kiosk').remove();clearInterval(hrK.tick)")
    # --- quitar
    ev("go('dispositivos')");pg.wait_for_timeout(500);pg.click('[data-act=huQuitar][data-t=e][data-id="%s"]'%E[0][0]);pg.wait_for_timeout(300)
    pg.click('.mf [data-m=ok]');pg.wait_for_timeout(200);chk('motivo' in pg.inner_text('#modal-root .ov:last-child .merr').lower(),'quitar pide el motivo')
    pg.fill('#hu-mot','lo pidió la persona');pg.click('.mf [data-m=ok]');pg.wait_for_timeout(900)
    chk(ev("!S.employees.find(e=>e.id==='%s').huella&&S.employees.find(e=>e.id==='%s').huellaHist.slice(-1)[0].enPc===true"%(E[0][0],E[0][0])),'quitada de la ficha y de la PC, con historial')
    reg=ev("HU.pedir('/registradas',{}).then(j=>Object.keys(j.refs))")
    chk(('e'+E[0][0]) not in reg,'el agente ya no tiene esa huella: %s'%reg)
    # --- permisos y agente caído
    ev("user.role='cajero'");ev("go('dispositivos')");pg.wait_for_timeout(300);ev("user.role='admin'")
    ag.terminate();ag.wait(5);time.sleep(.3);ev("HU.ts=0;HU.detectar()");pg.wait_for_timeout(1500)
    ev("go('vender')");pg.wait_for_timeout(500)
    pg.click('#hu-btn');pg.wait_for_timeout(600)
    chk(pg.locator('#toast div',has_text='no está listo').count()>=1,'sin agente: avisa que el lector no está listo y no bloquea la venta')
    ev("S.cfg.huella.on=false");ev("go('caja')");pg.wait_for_timeout(300);ev("go('vender')");pg.wait_for_timeout(500)
    chk(pg.locator('#hu-btn').count()==0,'apagado de nuevo: desaparece el botón')
    bad=[e for e in errs if '52181' not in e and 'ERR_CONNECTION_REFUSED' not in e and 'Failed to load' not in e and 'fetching the script' not in e and 'supabase' not in e.lower()]
    chk(not bad,'consola sin errores: %s'%bad[:3])
    b.close()
finally:
  if ag.poll() is None:ag.terminate()
print('\n%d OK / %d FALLAN de %d'%(sum(res),len(res)-sum(res),len(res)))
sys.exit(0 if all(res) else 1)
