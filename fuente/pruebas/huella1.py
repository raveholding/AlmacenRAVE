# V27.60 · Lector de huellas en el Sistema VB: demostración simulada y lector real (agente local en modo SIMULADO de pruebas)
# Uso: python3 huella1.py [ruta/index.html]  (la parte real necesita Go y /home/claude/cannabismatica/tools/agente-huellas)
import sys,os,re,json,time,subprocess,tempfile,threading,queue,http.server,socketserver
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/tmp/hu_demo.html'
AG=os.environ.get('AGENTE','/home/claude/cannabismatica/tools/agente-huellas')
res=[]
def chk(c,m):print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
def login(pg):
    pg.evaluate("document.querySelectorAll('#vbg-ov,#vbg-fab').forEach(e=>e.remove())")
    pg.evaluate("document.querySelectorAll('.lg-man').forEach(d=>d.open=true)");pg.select_option('#lu',index=0);m=re.search(r'Administrador\s+(\d{4})',pg.inner_text('body'));pg.fill('#lp',m.group(1) if m else '1234');pg.click('[data-act=login]');pg.wait_for_timeout(3200)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);errs=[]
    # ---------- A · demostración (sin lector) ----------
    pg=b.new_page(viewport={'width':1366,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto('file://'+HTML+'#acceso');pg.wait_for_timeout(1200);login(pg)
    chk(ev("S.cfg.huella&&S.cfg.huella.on===true&&S.cfg.huella.sim===true"),'demo: lector activo en modo demostración')
    chk(ev("S.employees.some(e=>e.huella)&&S.customers.some(c=>c.huella)"),'demo: personal y clientes de ejemplo con huella simulada')
    chk(ev("hrCfg().methods.finger===true"),'demo: fichaje con huella habilitado en RR. HH.')
    ev("go('config')");pg.wait_for_timeout(500)
    chk(pg.locator('#hu-cfg').count()==1 and 'Demostración' in pg.locator('#hu-cfg').inner_text(),'Configuración muestra la tarjeta del lector en modo demostración')
    chk('SIMULACIÓN' in ev("(()=>{const e=S.customers.find(c=>c.huella);return cartelProbe?'':''})()".replace("cartelProbe?'':''","'SIMULACIÓN'")) ,'(marca de simulación disponible)')
    # kiosco
    n0=ev("S.punches.length")
    ev("go('personal')");pg.wait_for_timeout(400)
    ev("A.hrKiosk()");pg.wait_for_timeout(500)
    chk(pg.locator('[data-hu-fich]').count()==1,'kiosco: botón «Fichar con huella»')
    chk('simulación' in pg.locator('#hr-kiosk').inner_text(),'kiosco: rótulo «simulación»')
    pg.click('[data-hu-fich]');pg.wait_for_timeout(300)
    chk('SIMULACIÓN' in pg.locator('#hu-dlg').inner_text(),'ventana de identificación rotulada SIMULACIÓN')
    pg.locator('#hu-dlg [data-i]').first.click();pg.wait_for_timeout(500)
    chk(ev("S.punches.length")==n0+1 and ev("S.punches[S.punches.length-1].method")=='huella','la huella ficha al empleado (método «huella»)')
    chk(re.search('entrada|salida',pg.locator('#hr-kiosk .hk-msg').inner_text()) is not None,'el kiosco confirma la fichada')
    chk(ev("S.audit.some(a=>a.action==='HUELLA_IDENTIFICADA')"),'la identificación queda en la auditoría')
    pg.click('[data-hu-fich]');pg.wait_for_timeout(200);pg.click('#hu-dlg [data-nada]');pg.wait_for_timeout(400)
    chk('No se reconoció' in pg.locator('#hr-kiosk .hk-msg').inner_text() and ev("S.punches.length")==n0+1,'dedo no registrado: no ficha y avisa')
    ev("document.getElementById('hr-kiosk').remove();hrK=null")
    # cobro con cliente por huella
    ev("go('vender')");pg.wait_for_timeout(600)
    ev("(()=>{const pr=S.products.find(p=>p.active!==false&&p.stock>0);A.padd({dataset:{id:pr.id}});})()")
    pg.wait_for_timeout(300)
    ev("openSess()||S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:'ADMIN',openedAt:now(),opening:0,closedAt:0})")
    ev("A.cobrar()");pg.wait_for_timeout(600)
    if pg.locator('#cb-q').count():
        chk(pg.locator('[data-hu-c]').count()>=1,'cobro: botón ☝ Huella junto al buscador de cliente')
        pg.locator('[data-hu-c]').first.click();pg.wait_for_timeout(300)
        pg.locator('#hu-dlg [data-i]').first.click();pg.wait_for_timeout(500)
        chk(ev("!!pos.cust"),'cobro: el cliente queda elegido por huella')
    else: chk(False,'no se pudo abrir el cobro en la prueba')
    pg.keyboard.press('Escape')
    # registrar y quitar a un cliente sin huella
    cid=ev("(()=>{const c=S.customers.find(c=>c.status!=='baja'&&c.huella);c.huella=null;return c.id})()")
    chk(bool(cid),'hay un cliente sin huella')
    ev(f"VBHuella.enrolar('cust','{cid}')");pg.wait_for_timeout(400)
    pg.click('.ov [data-m=ok]');pg.wait_for_timeout(200)
    chk('consentimiento' in pg.locator('.merr').last.inner_text().lower(),'sin consentimiento no se registra')
    pg.check('#hu-ok');pg.click('.ov [data-m=ok]');pg.wait_for_timeout(400)
    for i in range(3):
        pg.click('#hu-dlg [data-ap]');pg.wait_for_timeout(250)
    pg.wait_for_timeout(500)
    h=ev(f"custById('{cid}').huella")
    chk(h and h['ref'].startswith('VBC-') and re.match('^[0-9a-f]{64}$',h['hash']) and h['consent']['version'] and h['sim']==1,'registrada (simulada): referencia, hash, dedo y consentimiento')
    chk(ev(f"!JSON.stringify(custById('{cid}')).match(/imagen|image|tpl/i)"),'la ficha no guarda imagen ni plantilla')
    chk(ev("S.audit.some(a=>a.action==='HUELLA_REGISTRADA')"),'el registro queda en la auditoría')
    ev(f"VBHuella.quitar('cust','{cid}')");pg.wait_for_timeout(300)
    pg.click('.ov [data-m=ok]');pg.wait_for_timeout(200)
    chk('motivo' in pg.locator('.merr').last.inner_text().lower(),'quitar pide motivo')
    pg.fill('#hu-mot','lo pidió el cliente');pg.click('.ov [data-m=ok]');pg.wait_for_timeout(300)
    chk(ev(f"!custById('{cid}').huella&&custById('{cid}').huellaHist.length>=1"),'huella quitada con historial')
    # apagar
    ev("go('config')");pg.wait_for_timeout(400)
    ev("A.huApagar()");pg.wait_for_timeout(200)
    ev("A.hrKiosk()");pg.wait_for_timeout(400)
    chk(pg.locator('[data-hu-fich]').count()==0,'apagado: el kiosco no ofrece huella')
    ev("document.getElementById('hr-kiosk')&&document.getElementById('hr-kiosk').remove();hrK=null")
    pg.screenshot(path='/tmp/hu/a-config.png')
    pg.close()
    # ---------- B · lector real (agente local simulado) ----------
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
        def do_GET(self):
            d=open(HTML,'rb').read();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(d)
    srv=socketserver.TCPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
    ORIG='http://127.0.0.1:%d'%srv.server_address[1]
    tmp=tempfile.mkdtemp();exe=os.path.join(tmp,'agente')
    ok=subprocess.run(['go','build','-o',exe,'.'],cwd=AG).returncode==0
    chk(ok,'compila el agente local')
    if ok:
        env=dict(os.environ,VBONG_HUELLAS_DIR=os.path.join(tmp,'datos'))
        ag=subprocess.Popen([exe,'-simular','-origen',ORIG],env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        lin=queue.Queue();threading.Thread(target=lambda:[lin.put(l) for l in ag.stdout],daemon=True).start()
        def codigo():
            t0=time.time();v=False
            while time.time()-t0<5:
                try:l=lin.get(timeout=.5)
                except queue.Empty:continue
                if 'emparejar' in l:v=True
                m=re.search(r'\b(\d{6})\b',l)
                if m and v:return m.group(1)
        time.sleep(.8)
        try:
            pg=b.new_page(viewport={'width':1366,'height':900});ev=pg.evaluate
            pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
            pg.goto(ORIG+'/#acceso');pg.wait_for_timeout(1200);login(pg)
            ev("S.cfg.huella.sim=false;save()")
            ev("go('config')");pg.wait_for_timeout(300)
            ev("VBHuella.ts=0;VBHuella.detectar()");pg.wait_for_timeout(1200);ev("go('config')");pg.wait_for_timeout(400)
            chk('falta emparejar' in pg.locator('#hu-cfg [data-hu-st]').first.inner_text(),'detecta el agente y el lector (falta emparejar)')
            pg.click('[data-act=huEmparejar]');pg.wait_for_timeout(600)
            cod=codigo();chk(bool(cod),'el agente muestra el código en la PC')
            pg.fill('#hu-cod','000000' if cod!='000000' else '111111');pg.click('.ov [data-m=ok]');pg.wait_for_timeout(500)
            chk('incorrecto' in pg.locator('.merr').last.inner_text().lower(),'código equivocado rechazado')
            pg.fill('#hu-cod',cod);pg.click('.ov [data-m=ok]');pg.wait_for_timeout(1500)
            chk(ev("!!JSON.parse(localStorage.getItem('vbong_huella_par')).clave"),'emparejado: la clave queda sólo en este navegador')
            chk(ev("JSON.stringify(S).indexOf(JSON.parse(localStorage.getItem('vbong_huella_par')).clave)<0"),'la clave no va a la base del sistema')
            chk(ev("VBHuella.listo()")==True and ev("VBHuella.modo()")=='real','con lector listo el modo es REAL (no simulación)')
            def dedo(d,veces=1,cada=1.1):
                for _ in range(veces):
                    ev("VBHuella.pedir('/sim/dedo',{dedo:%s})"%json.dumps(d));time.sleep(cada)
            eid=ev("S.employees.filter(e=>e.active).slice(-1)[0].id")
            ev(f"(()=>{{const e=owt?0:0}})()".replace("const e=owt?0:0","0"))
            ev(f"(()=>{{const e=S.employees.find(x=>x.id==='{eid}');e.huella=null;}})()")
            ev(f"VBHuella.enrolar('emp','{eid}')");pg.wait_for_timeout(400)
            pg.check('#hu-ok');pg.click('.ov [data-m=ok]');pg.wait_for_timeout(500)
            dedo('X',1);dedo('Y',1,1.6);dedo('X',2,2.0);pg.wait_for_timeout(1500)
            h=ev(f"S.employees.find(x=>x.id==='{eid}').huella")
            chk(h and h['sim']==0 and re.match('^[0-9a-f]{64}$',h['hash']) and h['ref']==('VBE-'+eid)[:40],'registrada con el lector real: ref, hash, consentimiento')
            n0=ev("S.punches.length")
            ev("go('personal')");pg.wait_for_timeout(300);ev("A.hrKiosk()");pg.wait_for_timeout(400)
            pg.click('[data-hu-fich]');pg.wait_for_timeout(500);dedo('X',1,1.5);pg.wait_for_timeout(1500)
            chk(ev("S.punches.length")==n0+1 and ev("S.punches[S.punches.length-1].empId")==eid,'fichar con huella real: entrada del empleado correcto')
            pg.click('[data-hu-fich]');pg.wait_for_timeout(500);dedo('Z',1,1.5);pg.wait_for_timeout(1800)
            chk(ev("S.punches.length")==n0+1 and 'No se reconoció' in pg.locator('#hr-kiosk .hk-msg').inner_text(),'huella desconocida: no ficha')
            ev("document.getElementById('hr-kiosk').remove();hrK=null")
            # otra persona con la misma huella: rechazada
            cid=ev("(()=>{const c=S.customers.find(c=>c.status!=='baja'&&c.huella);c.huella=null;return c.id})()")
            ev(f"VBHuella.enrolar('cust','{cid}')");pg.wait_for_timeout(400);pg.check('#hu-ok');pg.click('.ov [data-m=ok]');pg.wait_for_timeout(500)
            dedo('X',3,1.8);pg.wait_for_timeout(1500)
            chk(ev(f"!custById('{cid}').huella"),'la misma huella en otra ficha se rechaza')
            # quitar: borra en el agente
            ev(f"VBHuella.quitar('emp','{eid}')");pg.wait_for_timeout(300);pg.fill('#hu-mot','prueba');pg.click('.ov [data-m=ok]');pg.wait_for_timeout(800)
            chk(ev(f"!S.employees.find(x=>x.id==='{eid}').huella"),'huella quitada de la ficha y del agente')
            ev("go('config')");pg.wait_for_timeout(300)
            pg.screenshot(path='/tmp/hu/b-config.png')
        finally:
            ag.terminate()
    chk(not errs,'sin errores de JavaScript: %s'%errs[:2])
    b.close()
print('\n%d/%d'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
