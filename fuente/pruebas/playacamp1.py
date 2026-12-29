# V29.30 · asistente en estacionamiento y camping. Uso: playacamp1.py <carpeta con estacionamiento/ y camping/>
import sys,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
Tz=datetime.timezone(datetime.timedelta(hours=-3))
C={'estacionamiento':[('¿Cuántas cocheras libres hay?','libres de 42','est.libres'),('¿Hay lugar para motos?','Moto'.lower(),'est.libres'),('¿hay lugar para colectivos?','colectivo','est.libres'),('Entra una camioneta AG 345 BC','AG 345 BC va a la cochera C','est.ingreso'),('entró el a g 3 4 6 b c','AG 346 BC','est.ingreso'),('ingresa ABC 123 por el día','ABC 123 va a la cochera','est.ingreso'),
  ('entra AD 655 HB','cuota vencida','est.ingreso'),('entra el AB 101 CD','ya está adentro','est.ingreso'),('entra el auto 345','patente completa','est.ingreso'),('¿Cuánto debe el 101?','AB 101 CD','est.debe'),('cobrale la salida','Son $','est.salida'),('Cobrale la salida al AB 101 CD','AB 101 CD estuvo','est.salida'),('¿dónde está el AE 123 KT?','Es mensual','est.debe'),('¿cuánto debe el 999?','No encontré','est.debe'),
  ('¿Quién me debe la cuota?','2 mensuales deben','est.cuotas'),('Escribile a Raúl','Raúl Vega listo','est.avisar'),('¿Qué autos llevan más tiempo?','más tiempo','est.mas'),('¿cuánto entró hoy en la playa?','Hoy','est.hoy'),('¿cuánto vendí hoy?','','-est'),('¿hay stock de aromatizante?','','-est')],
 'camping':[('Reservá la cabaña 1 para Laura el jueves por 2 noches','ya está tomada','cmp.reservar'),('Entonces la 3','La cabaña 3 está libre del 31/12 al 2/1. Para Laura Paz','cmp.reservar'),('Reservá la cabaña 3 para Laura el jueves por 2 noches','Laura Paz','cmp.reservar'),('reservá un domo para Martín del 2 de enero hasta el 5 de enero','del 2/1 al 5/1','cmp.reservar'),('reservá la cabaña 3','¿Desde qué día','cmp.reservar'),('reservá la parcela 17 para Ana mañana','mantenimiento','cmp.reservar'),('reservá la cabaña 9 para Ana mañana','No existe','cmp.reservar'),
  ('Cargale dos cervezas a la cabaña 4','2 × Cerveza','cmp.cargar'),('cargá una hamburguesa y 3 gaseosas a la parcela 1','3 × Gaseosa','cmp.cargar'),('cargale una pizza a la cabaña 3','no tiene a nadie','cmp.cargar'),('cargale 500 cervezas a la cabaña 4','Sin stock','cmp.cargar'),('¿Qué cabañas hay libres el sábado?','libres el 2/1','cmp.libres'),('¿hay lugar este fin de semana?','Parcelas','cmp.libres'),('¿está libre la cabaña 1 el jueves?','Julia Ortiz','cmp.libres'),
  ('¿Quién se va mañana?','Mañana','cmp.salen'),('¿quién se va hoy?','Sofía Ruiz','cmp.salen'),('¿quién llega esta semana?','2 reservas','cmp.llegan'),('¿cuánto debe la cabaña 2?','Debe $','cmp.debe'),('¿Qué socios deben la cuota?','2 socios deben','cmp.cuotas'),('escribile a Diego','Diego Rojas listo','cmp.avisar'),('¿cuánto vendí hoy?','','-cmp'),('¿hay stock de carbón?','','-cmp')]}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d,L in C.items():
        c=b.new_context(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta');p=c.new_page();p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,26,18,42,tzinfo=Tz));p.on('pageerror',lambda e:E.append(str(e)[:200]))
        p.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');p.wait_for_timeout(2500);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300)
        for t,x,a in L:
            s,m,i=p.evaluate("t=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());const it=assistInterpret(t);const r=assistHandle(t,'voice')||{};return[r.state||'',r.msg||'',it&&it.act&&it.act.id||'-']}",t)
            bien=not i.startswith(a[1:]+'.') if a[0]=='-' else i==a
            ok(bien and all(w.lower() in m.lower() for w in [x]),f'{t} → {i} [{s}] '+m.replace('\n',' / ')[:230])
        q=lambda t:p.evaluate("t=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());assistHandle(t,'voice')}",t)
        g=lambda x:(p.evaluate("x=>[...document.querySelectorAll('#modal-root button')].find(e=>e.innerText.trim()===x).click()",x),p.wait_for_timeout(500))
        p.evaluate("window.open=()=>({document:{write(){},close(){}}})")
        if d[0]=='e':
            q('entra una camioneta AG 345 BC');g('Registrar ingreso');ok(p.evaluate("EST.adentro().filter(t=>EST.patN(t.pat)==='AG345BC'&&t.tipo==='cam').length")==1,'el ingreso dictado queda registrado')
            q('entra AD 655 HB');g('Registrar ingreso');ok(p.evaluate("!EST.adentro().some(t=>EST.patN(t.pat)==='AD655HB')"),'el mensual moroso no entra sin PIN')
        else:
            q('cargale dos cervezas a la cabaña 4');A=p.evaluate("[prod('cm-g-cer').stock,CAMP.saldo(CAMP.D().est.find(e=>e.uni==='C04'))]");g('Cargar a la estadía');B=p.evaluate("[prod('cm-g-cer').stock,CAMP.saldo(CAMP.D().est.find(e=>e.uni==='C04'))]");ok(A[0]-B[0]==2 and B[1]-A[1]==900000,f'el consumo baja stock y suma al saldo {A} {B}')
            q('reservá la cabaña 3 para Laura el jueves por 2 noches');g('Guardar reserva');ok(p.evaluate("CAMP.D().est.filter(e=>e.uni==='C03'&&e.st==='reserva').length")==1,'la reserva dictada queda guardada');q('reservá la cabaña 3 para Ana el viernes por 1 noche');ok(not p.evaluate("!!document.querySelector('#ck-d')"),'no deja pisar esa reserva')
        p.evaluate("go('inicio')");p.wait_for_timeout(500);ok('Mapa' in p.evaluate("document.querySelector('#view').innerText"),'el mapa está en «¿Qué querés hacer?»');ok(p.evaluate("document.documentElement.scrollWidth")<=392,'390 px sin desbordes')
        c.close()
    b.close()
ok(not E,'sin errores '+str(E[:3]));print('%d/%d OK'%(n[1],n[0]))
