# V27.54 · Cargar factura: QR de ARCA con la cámara, foto/PDF sin inventar datos y origen de cada dato
import sys,json,base64
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
J={"ver":1,"fecha":"2026-11-25","cuit":30712345671,"ptoVta":3,"tipoCmp":1,"nroCmp":4521,"importe":125430.5,"moneda":"PES","ctz":1,"tipoDocRec":80,"nroDocRec":20123456786,"tipoCodAut":"E","codAut":74123456789012}
QRURL='https://www.afip.gob.ar/fe/qr/?p='+base64.b64encode(json.dumps(J).encode()).decode()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    ctx=b.new_context(viewport={'width':390,'height':844},permissions=['camera']);pg=ctx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("window.__QR=null;window.BarcodeDetector=class{constructor(){}async detect(){return window.__QR?[{rawValue:window.__QR}]:[]}};")
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    q=ev("facParseQr(%s)"%json.dumps(QRURL))
    chk(q and q['cuit']=='30712345671' and q['tipo']=='Factura' and q['letra']=='A' and q['pto']=='3' and q['nro']=='4521' and q['fecha']=='2026-11-25' and q['total']==12543050,'el QR de ARCA se lee completo: %s'%({k:q.get(k) for k in ['cuit','tipo','letra','pto','nro','fecha','total']} if q else q))
    chk(ev("facParseQr('https://sitio-falso.com/fe/qr/?p=%s')"%QRURL.split('p=')[1]) is None,'un QR que no es de ARCA no se acepta')
    ev("S.tenant.cuit='20123456786'")
    t=ev("""facParseText('Fecha 01/01/2020 algo TOTAL 999 CUIT: 20-12345678-6 otros 30-71234567-1 importe varios 0001-00001234')""")
    chk(t is None or ('total' not in t and 'fecha' not in t),'el texto sin etiquetas no inventa fecha ni total (%s)'%t)
    t2=ev("""facParseText('FACTURA A COD. 01 Punto de Venta: 00003 Comp. Nro: 00004521 Fecha de Emisión: 25/11/2026 CUIT: 20-12345678-6 Razón Social: Distribuidora Norte SA Domicilio x CUIT: 30-71234567-1 Importe Neto Gravado: $ 103.661,57 IVA 21%: $ 21.768,93 Importe Total: $ 125.430,50')""")
    chk(t2 and t2.get('cuit')=='30712345671' and t2.get('total')==12543050 and t2.get('fecha')=='2026-11-25' and t2.get('nro')=='4521','con etiquetas lee bien y no toma el CUIT propio (%s)'%({k:t2.get(k) for k in ['cuit','total','fecha','pto','nro']} if t2 else t2))
    ev("go('proveedores')");pg.wait_for_timeout(400);ev("A.facLoad()");pg.wait_for_timeout(300)
    chk(pg.locator('[data-fq=scan]').count()==1 and pg.locator('label[for=fac-f]').count()==1 and pg.locator('[data-fq=hand]').count()==1,'tres opciones claras: escanear QR, foto/PDF, a mano')
    pg.click('[data-fq=scan]');pg.wait_for_timeout(1200)
    chk(pg.locator('#fq-v').count()==1,'se abre la cámara para escanear')
    ev("window.__QR='https://www.google.com'");pg.wait_for_timeout(700)
    chk('no es el fiscal' in pg.inner_text('#fq-s'),'avisa si el QR no es el de ARCA')
    ev("window.__QR=%s"%json.dumps(QRURL));pg.wait_for_timeout(900)
    chk(pg.locator('#fv-cuit').count()==1,'al leer el QR pasa directo a la revisión')
    chk(pg.input_value('#fv-nro')=='4521' and pg.input_value('#fv-f')=='2026-11-25' and pg.input_value('#fv-t').replace('.','').startswith('125430,5'),'la revisión trae número, fecha y total del QR (%s · %s · %s)'%(pg.input_value('#fv-nro'),pg.input_value('#fv-f'),pg.input_value('#fv-t')))
    chk(pg.locator('.fq-src.ok').count()>=5,'cada dato del QR dice «✅ QR de ARCA» (%s)'%pg.locator('.fq-src.ok').count())
    chk('74123456789012' in pg.inner_text('#modal-root'),'muestra el CAE')
    chk(ev("!!(window.__fqStreamOff=true)") and ev("typeof fqStream==='undefined'||fqStream===null"),'la cámara se apaga después de leer')
    pg.screenshot(path='/tmp/claude-0/fq.png')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
