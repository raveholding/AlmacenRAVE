# V29.24 · asistente en salón y cocina. Uso: gasist1.py <index.html de gastronomia>
import sys,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=b.new_page(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta');p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,26,21,42,tzinfo=datetime.timezone.utc));p.on('pageerror',lambda e:E.append(str(e)[:200]))
    p.goto('file://'+sys.argv[1]+'#acceso');p.wait_for_timeout(2500);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300)
    print(p.evaluate("G().orders.filter(o=>!['entregado','cancelado'].includes(o.status)).map(o=>o.n+' '+dpOrigin(o)+' '+o.status).join(' | ')"))
    d=lambda t:p.evaluate("t=>{const it=assistInterpret(t);if(!it||!it.act)return ['NO',''];const r=assistHandle(t,'voice');return [r.state,r.msg]}",t)
    for t,x in [('¿Qué mesas están ocupadas?','Ocupadas'),('¿qué mesas hay libres?','Libres'),('¿Cuánto lleva la mesa 4?','Mesa 4'),('Confirmá el pedido de la mesa 4','#'),('la mesa 2 sale en 15 minutos','15 minutos'),('¿Qué falta en la cocina?','preparación'),('agregá 2 limonadas a la mesa 4','2×'),('mesa 6, una milanesa napolitana y una gaseosa','Pedido'),('la mesa 2 está lista','listo'),('mesa 2 servida','entregado'),('cuenta mesa 4','cuenta pedida'),('¿qué insumos faltan?',''),('¿cuál es el plato más vendido?','vendido'),('¿cuánto vendimos hoy?','Ventas hoy'),('¿quién me debe?','debe')]:
        s,m=d(t);ok(s!='NO' and x.lower() in m.lower(),f'{t} → [{s}] '+m.replace('\n',' / ')[:200])
    p.evaluate("go('dpmozo')");p.wait_for_timeout(400);ok(p.evaluate("Math.max(...[...document.querySelectorAll('#view button svg')].map(s=>s.getBoundingClientRect().width))")<30,'íconos de tamaño normal');b.close()
ok(not E,'sin errores '+str(E[:3]));print('%d/%d OK'%(n[1],n[0]))
