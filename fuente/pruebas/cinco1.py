# V29.32 · asistente en box, cafetería, óptica, mayorista y distribuidora. Uso: cinco1.py <carpeta de demos>
import sys,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
Tz=datetime.timezone(datetime.timedelta(hours=-3))
C={'gimnasio':[('¿Qué clases hay mañana?','clase','gym.clases'),('¿qué clases hay el lunes?','Funcional','gym.clases'),('¿Quién va ganando el WOD?','1.º','gym.wod'),('¿cuál es el wod de hoy?','Fran','gym.wod'),('Santiago hizo 4 y 35 en el WOD','4:35','gym.marca'),('anotá 4:10 a Valentina Núñez en el wod','4:10','gym.marca'),('¿hay lugar en la clase de las 19?','','tarea.lugar'),('¿Quién no viene hace 10 días?','Santiago','tarea.inactivos')],
 'cafeteria':[('Un café con leche y dos medialunas para la mesa 4','1× Café con leche, 2× Medialunas','gastro.orden'),('mandale un tostado a la mesa 3','1× Tostado','gastro.orden'),('un latte con leche de almendras para la mesa 4','Latte','gastro.orden'),('¿Cuánto me cuesta un flat white?','te cuesta','gastro.costo'),('¿cuánto gano con un capuccino?','Te quedan','gastro.costo'),('¿qué falta en la cocina?','prepar','gastro.cocina'),('¿Quién cumple años esta semana?','cumple','tarea.cumple')],
 'opticas':[('¿Ya están los lentes de Ana?','tallado de cristales','opt.estado'),('¿Qué anteojos están listos?','Sofía','opt.listos'),('Avisale a Sofía','Sofía Álvarez listo','opt.avisar'),('¿qué hay en el taller?','en curso','opt.taller'),('¿hay algo atrasado en el taller?','','opt.taller'),('¿A quién le toca control?','más de un año','opt.control'),('escribile','listo. Revisalo','opt.avisar'),('¿hay armazones negros?','','-opt')],
 'mayorista':[('Subí 5 por ciento las gaseosas','Todavía no cambié nada','precio.grupo'),('subí un 8% todas las cervezas','cervezas','precio.grupo'),('¿Quién me debe?','Te deben','tarea.debe'),('¿Qué hay que pedir?','','asistente.reponer'),('subí la gaseosa cola un 5%','','-precio')],
 'distribuidora':[('¿Por dónde anda el camión?','Le quedan','rep.donde'),('¿dónde está Martín?','Martín','rep.donde'),('¿Cuánto falta cobrar en la calle?','Faltan cobrar','rep.cobrar'),('¿Qué pedidos hay para armar?','para armar','rep.armar'),('¿quién me debe?','Te deben','tarea.debe')]}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d,L in C.items():
        c=b.new_context(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta');p=c.new_page();p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,26,18,42,tzinfo=Tz));p.on('pageerror',lambda e:E.append(str(e)[:200]))
        p.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');p.wait_for_timeout(2600)
        if d=='gimnasio':p.evaluate("document.querySelector('.vbr-it[data-k=box]').click()");p.wait_for_timeout(900);ok(p.evaluate("S.tenant.name")=='Box Demo','el nombre acompaña al rubro elegido')
        p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300)
        for t,x,a in L:
            s,m,i=p.evaluate("t=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());AS.pending=null;const it=assistInterpret(t);const r=assistHandle(t,'voice')||{};return[r.state||'',r.msg||'',it&&it.act&&it.act.id||'-']}",t)
            ok((not i.startswith(a[1:]+'.') if a[0]=='-' else i==a) and x.lower() in m.lower(),f'{t} → {i} [{s}] '+m.replace('\n',' / ')[:300])
        if d=='mayorista':
            a=p.evaluate("(()=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());AS.pending=null;assistHandle('Subí 5 por ciento las gaseosas','voice');return S.products.filter(p=>/^Gaseosa/.test(p.name)).map(p=>p.price)})()")
            p.evaluate("[...document.querySelectorAll('#modal-root button')].find(b=>/^Aplicar a/.test(b.innerText.trim())).click()");p.wait_for_timeout(500);z=p.evaluate("S.products.filter(p=>/^Gaseosa/.test(p.name)).map(p=>p.price)");ok(all(y>x for x,y in zip(a,z)),f'sube todo el grupo sólo al confirmar {a} {z}')
            p.evaluate("go('etiquetas')");p.wait_for_timeout(500);ok(p.evaluate("lbQ().filter(x=>!x.done&&/^Gaseosa/.test((prod(x.pid)||{}).name||'')).length")>=2,'las etiquetas nuevas quedan en cola')
        c.close()
    b.close()
ok(not E,'sin errores '+str(E[:3]));print('%d/%d OK'%(n[1],n[0]))
