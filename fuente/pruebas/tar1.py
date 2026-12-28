# V29.22 · el asistente hace tareas del rubro. Uso: tar1.py <carpeta de demos armadas>
import sys
from playwright.sync_api import sync_playwright
import datetime
D=sys.argv[1];n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    def abrir(d,rub=0):
        c=b.new_context(viewport={'width':390,'height':844},timezone_id='America/Argentina/Salta');p=c.new_page();p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,28,16,5,tzinfo=datetime.timezone.utc));p.on('pageerror',lambda e:E.append(d+': '+str(e)[:200]))
        p.goto(f'file://{D}/{d}/index.html#acceso');p.wait_for_timeout(2500)
        if rub and p.locator('#vbr-ov button').count():p.locator('#vbr-ov button').nth(rub).click();p.wait_for_timeout(3500);p.evaluate("location.hash='#acceso'");p.wait_for_timeout(1200)
        p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())");p.evaluate("document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2200);return p
    def dice(p,t):
        r=p.evaluate("""t=>{const it=assistInterpret(t);const libre=!(it&&it.act);const r=libre?null:assistHandle(t,'voice');return r?[r.state,r.msg]:['','(no entendió)']}""",t);return r[0] or '',r[1]
    def char(p,L):
        for t,x in L:
            if t=='~':p.evaluate("()=>{AS.pending=null;document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())}");continue
            s,m=dice(p,t);ok(all(y.lower() in m.lower() for y in ([x] if isinstance(x,str) else x)),f'{t} → [{s}] '+m.replace('\n',' / ')[:190])
    p=abrir('salud');N=lambda:p.evaluate("G().turnos.length");a=N()
    char(p,[('Agendá un turno para Iván Saravia mañana a las 17 corte y barba',['Iván Saravia','Corte + barba','mañana 29/12','17:']),('sí','Listo')]);ok(N()==a+1,'el turno entró en la agenda');t=p.evaluate("G().turnos.slice(-1)[0]");ok(t['day']=='2026-12-29' and t['st']=='conf',str([t['day'],t['t'],t['st'],t['cust']]))
    char(p,[('mandale la confirmación','Te dejé el mensaje')]);ok('17:' in (p.evaluate("(document.querySelector('#at-w')||{}).value||''")),'mensaje: '+p.evaluate("(document.querySelector('#at-w')||{}).value||''")[:150])
    char(p,[('~',''),('quiero un turno','¿Para quién'),('Diego Cruz','día'),('el jueves','hora'),('a las 4 y media','16:30'),('no, mejor a las 6','18:00'),('dale','Listo'),
      ('anotá a Hernán Flores pasado mañana a la tarde','hora'),('la primera','¿Lo agendo?'),('no','Cancelado'),('reservá un turno mañana a las 11 para Rodrigo Paz','hace Rodrigo Paz'),('un fade',['Rodrigo Paz','Fade','11:00']),('cancelar',''),
      ('~',''),('¿quién sigue?','Sigue'),('¿qué turnos quedan hoy?','turno'),('¿cuántos turnos hay mañana?','mañana'),('¿quién no vino hoy?','vin'),('¿quiénes no vinieron esta semana?','vin'),('¿hay lugar mañana a la tarde con Julián?','lugar'),('¿hay lugar mañana a las 17?','lugar'),('¿cuánto le tengo que pagar a Julián?','le corresponden'),('¿cuánto hay que pagar a los barberos?','')][:-1])
    char(p,[('¿qué clientes no vienen hace 30 días?','días'),('¿quién me debe?','debe'),('¿Qué hay para reponer?',''),('¿Cuánto vendimos hoy?','Ventas hoy'),('abrí la agenda','Agenda'),('subí la cera 10 %','')])
    p.context.close()
    p=abrir('gimnasio');char(p,[('¿Quién no viene hace 10 días?','días'),('¿quién faltó?','días'),('¿quién debe la cuota?','cuota'),('¿cuántos socios activos tengo?','activos')])
    q=p.evaluate("(()=>{const x=gSegments().vencida[0];return gName(x).replace(' (ejemplo)','')})()");char(p,[('~',''),('escribile a '+q,'listo')]);print('   ',p.evaluate("(document.querySelector('#at-w')||{}).value||''")[:140])
    c=p.evaluate("(()=>{const f=TW_AG.clase.foto(twHoy()).clases.filter(c=>c.day>twHoy()&&c.n<c.cap)[0];return [f.svc,f.day,TWN.hm(f.t)]})()");d=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][datetime.date.fromisoformat(c[1]).isoweekday()%7];r=p.evaluate("G().res.length")
    char(p,[('~',''),(f'anotá a Valentina en {c[0]} el {d} a las {int(c[2][:2])}','')]);s,m=dice(p,'1') if 'más de uno' in p.evaluate("(AS.pending&&AS.pending.q==='cual')?'más de uno':''") else ('','');
    if p.evaluate("!!AS.pending&&AS.pending.type==='confirm'"):s,m=dice(p,'sí');ok('Listo' in m or 'ya estaba' in m,m)
    else:ok(False,'no llegó a confirmar · '+m+' '+str(p.evaluate("JSON.stringify(AS.pending)")))
    char(p,[('¿hay lugar mañana?','lugar')]);p.context.close()
    p=abrir('gimnasio',3);print(p.evaluate("S.tenant.name"));char(p,[('¿qué alumnos deben la cuota?','cuota'),('¿qué alumnos no vienen hace dos semanas?','')]);p.context.close()
    p=abrir('carniceria');char(p,[('agregá 2 kilos de asado','asado'),('~',''),('poneme medio kilo de vacío','0,5'),('sumá 300 gramos de chorizo',''),('~',''),('¿quién me debe?','Te deben'),('¿cuánto me debe Don Pepe?','Pepe'),('¿qué hay para reponer?',''),('subí el asado 10 %',''),('~',''),('Subí el asado de tira un 10 por ciento','15.'),('no','')])
    p.evaluate("AS.pending=null");x=p.evaluate("(()=>{const p=S.products.find(p=>p.unit==='kg'&&p.stock>5&&asFindProducts(p.name).length===1);return [p.id,p.name,p.stock]})()");char(p,[(f'anotá merma de 2 kilos de {x[1]}','¿Lo cargo?'),('sí','Quedan')]);ok(abs(p.evaluate("i=>prod(i).stock",x[0])-(x[2]-2))<.001,'el stock bajó 2 kilos');p.context.close()
    for d in ['mostrador','taller','gastronomia','medicina','ropa']:
        p=abrir(d);char(p,[('¿quién me debe?','debe'),('¿cuánto vendimos hoy?','Ventas'),('¿qué clientes no compran hace 30 días?','días')]);p.context.close()
    b.close()
ok(not E,'sin errores '+str(E[:4]));print('%d/%d OK'%(n[1],n[0]))
