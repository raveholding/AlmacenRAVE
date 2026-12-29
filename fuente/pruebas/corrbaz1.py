# V29.31 · asistente en corralón y ferretería, y en bazar. Uso: corrbaz1.py <carpeta con corralon/ y bazar/>
import sys,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
Tz=datetime.timezone(datetime.timedelta(hours=-3))
C={'corralon':[('¿Cuántos ladrillos para una pared de 4 por 3?','202 de ladrillo hueco','corr.cuenta'),('pared de 4,5 x 2,80','12,6 m²','corr.cuenta'),('¿qué necesito para un piso de 20 metros?','desperdicio','corr.cuenta'),('hormigón para una losa de 4 por 5 de 12 centímetros','2,4 m³','corr.cuenta'),('¿cuánto hormigón para una platea de 6 por 5?','espesor habitual','corr.cuenta'),('calculá pintura para 80 metros a 3 manos','3 manos','corr.cuenta'),('¿cuánta pintura para una pared de 5 por 3?','pintura','corr.cuenta'),
  ('¿Cuántos ladrillos para una pared de 4 por 3?','202','corr.cuenta'),('hacele el presupuesto a Pedro Nadie','No encontré','corr.pasar'),('Hacele el presupuesto a Mariana Torres','precio de gremio','corr.pasar'),('Subí 8 por ciento Aceros del Valle','Todavía no cambié nada','corr.aumento'),('bajá un 5% la cementera','-5 %','corr.aumento'),('¿Dónde hay cemento?','Depósito cubierto','corr.donde'),('¿Qué entregas hay mañana?','Constructora Del Valle','corr.entregas'),('¿qué presupuestos pidieron por la web?','Roberto','corr.web'),
  ('¿hay martillos?','Martillo','-corr'),('¿cuánto vendí hoy?','','-corr')],
 'bazar':[('¿Qué regalo hay por 20 mil?','con stock','mod.regalo'),('un regalo de hasta 50 mil pesos','•','mod.regalo'),('¿Hay termos negros?','Negro','mod.hay'),('¿hay tazas?','salón','mod.hay'),('Subí las tazas un 10 por ciento','3 variantes','mod.subir'),('bajá los termos un 5%','3 variantes','mod.subir'),('¿qué pedidos hay para preparar?','','mod.pedidos'),('¿Quién cumple años esta semana?','clientes cumplen','tarea.cumple'),('Escribile a Camila','saludo para Camila','tarea.saludo'),('¿quién cumple años hoy?','','tarea.cumple'),('¿cuánto vendí hoy?','Ventas hoy','-mod')]}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d,L in C.items():
        c=b.new_context(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta');p=c.new_page();p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,26,18,42,tzinfo=Tz));p.on('pageerror',lambda e:E.append(str(e)[:200]))
        p.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');p.wait_for_timeout(2500);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300)
        for t,x,a in L:
            s,m,i=p.evaluate("t=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());const it=assistInterpret(t);const r=assistHandle(t,'voice')||{};return[r.state||'',r.msg||'',it&&it.act&&it.act.id||'-']}",t)
            bien=not i.startswith(a[1:]+'.') if a[0]=='-' else i==a
            ok(bien and x.lower() in m.lower(),f'{t} → {i} [{s}] '+m.replace('\n',' / ')[:300])
        g=lambda x:(p.evaluate("x=>[...document.querySelectorAll('button')].find(e=>e.innerText.trim().startsWith(x)).click()",x),p.wait_for_timeout(500))
        if d[0]=='c':
            r=p.evaluate("[pos.lines.length,(custById(pos.cust)||{}).name,pos.lines.find(l=>l.pid==='lad-hue').price,prod('lad-hue').price]");ok(r[0]==4 and 'Mariana' in r[1] and r[2]<r[3],f'el presupuesto queda en Vender con su cliente y su precio {r}')
            a=p.evaluate("(()=>{assistHandle('Subí 8 por ciento Aceros del Valle','voice');return[curScreen,prod('hie-8').price]})()");p.wait_for_timeout(300);g('Aplicar a');p.evaluate("[...document.querySelectorAll('#modal-root .btn.gold')].pop().click()");p.wait_for_timeout(400);z=p.evaluate("prod('hie-8').price");ok(a[0]=='corrprecios' and z>a[1],f'el aumento sólo se aplica al confirmar {a} {z}')
            ok(p.evaluate("[numAR(480,0),numAR(1200,0),numAR(0,0),numAR(10.5,2)].join('|')")=='480|1.200|0|10,5','las cantidades enteras no pierden ceros')
            z=p.evaluate("(()=>{const q=dpRec('cem-50').q,a=q['d-cub'];pos.lines=[];corrAVender([{pid:'cem-50',qty:10}]);const r=commitSale('efectivo','',undefined,pos.lines,{});pos.lines=[];return[r.err||'',a,q['d-cub'],q['d-sal']||0]})()");ok(z[0]=='' and z[1]-z[2]==10 and z[3]==0,f'la venta sale del depósito donde está el material {z}')
            ok(p.evaluate("S.tenant.name")=='Corralón y Ferretería Demo','nombre nuevo')
        else:
            p.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());assistHandle('Subí las tazas un 10 por ciento','voice')");a=p.evaluate("S.products.filter(p=>p.fam==='mes-taz').map(p=>p.price)");g('Aplicar precio');z=p.evaluate("S.products.filter(p=>p.fam==='mes-taz').map(p=>p.price)");ok(all(y==round(x*1.1/10000)*10000 for x,y in zip(a,z)),f'sube todas las tazas al confirmar {a} {z}')
        p.evaluate("go('inicio')");p.wait_for_timeout(500);ok(p.evaluate("document.documentElement.scrollWidth")<=392,'390 px sin desbordes');c.close()
    b.close()
ok(not E,'sin errores '+str(E[:3]));print('%d/%d OK'%(n[1],n[0]))
