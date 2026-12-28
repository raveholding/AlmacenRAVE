# V29.21 · asistente del consultorio: conversación de turnos (responder la hora), horas dichas de muchas formas y frases naturales. Uso: voz2.py <url>
import sys,datetime
from playwright.sync_api import sync_playwright
U=sys.argv[1];n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def abrir(i):
        c=b.new_context(viewport={'width':390,'height':844},timezone_id='America/Argentina/Salta');c.add_init_script("window.speechSynthesis&&(speechSynthesis.speak=()=>{})");pg=c.new_page();pg.clock.install(time=datetime.datetime(2026,12,28,16,5,tzinfo=datetime.timezone.utc))
        pg.on('pageerror',lambda e:E.append(str(e)[:250]));pg.goto(U);pg.wait_for_timeout(4500);pg.locator('#vbr-ov button').nth(i).click();pg.wait_for_timeout(2500)
        pg.evaluate("document.getElementById('vbg-ov')&&document.getElementById('vbg-ov').remove();location.hash='#acceso'");pg.wait_for_timeout(1500);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(2200);pg.evaluate("go('mdvoz')");pg.wait_for_timeout(600);return pg
    pg=abrir(0);ev=pg.evaluate
    say=lambda t:ev("t=>{const r=MDVOZ.oir(t);return (r&&r.msg)||''}",t)
    lim=lambda:ev("(()=>{const d=MDVOZ.dr[MDVOZ.cust];if(d)d.turno=null;MDVOZ.op=null;MDVOZ.ct=null})()")
    T=lambda:ev("(()=>{const d=MDVOZ.dr[MDVOZ.cust],o=MDVOZ.op;return d&&d.turno?d.turno.day+' '+bcHM(d.turno.t):o?o.day+' '+bcHM(o.min)+' (ocupado, da opciones)':''})()")
    L='Dame un turno la semana que viene para el lunes'
    for resp,h in [('A las 14:45','14:45'),('14:45','14:45'),('14.45','14:45'),('1445','14:45'),('a las 14 y 45','14:45'),('catorce cuarenta y cinco','14:45'),('a las 2:45 p. m.','14:45'),('tres menos cuarto','14:45'),('a las tres y media de la tarde','15:30'),('15 hs','15:00'),('quince horas','15:00'),('para las cinco','17:00'),('tipo 5 y cuarto','17:15'),('mejor a eso de las seis','18:00'),('a la una y media','13:30'),('dale, a las cuatro','16:00'),('sí, poneme a las 11','11:00'),('al mediodía','12:00'),('11 y media de la mañana','11:30')]:
        lim();q=say(L);r=say(resp);t=T();ok('2027-01-04 '+h in t,f'«{resp}» → {t} · {r}')
    lim();say(L);r=say('la primera');ok('2027-01-04' in T(),'«la primera» → '+T()+' · '+r)
    lim();say(L);r=say('cualquiera');ok('2027-01-04' in T(),'«cualquiera» → '+T())
    lim();q=say('Darme un turno la semana que viene para el lunes al mediodía');ok('04/01/2027' in q or '2027-01-04' in T(),'con «al mediodía» · '+q)
    lim();q=say('turno el viernes a la tarde');ok('¿A qué hora' in q,q)
    lim();q=say('turno para el viernes de la semana que viene a las 16');ok('2027-01-08' in T(),T()+' · '+q)
    lim();q=say('quiero un turno');ok('día' in q,q);q=say('el miércoles');ok('hora' in q,q);say('a las 5');ok('2026-12-30 17:00' in T(),T())
    lim();q=say('agendame un turno a las 4 de la tarde');ok('día' in q,q);say('mañana');ok('2026-12-29 16:00' in T(),'guarda la hora: '+T())
    lim();say(L);say('a las 5');q=say('mejor a las 6');ok('18:00' in T(),'cambia la hora · '+T());q=say('mejor el martes');ok('2027' in T() or '2026-12-29' in T(),'cambia el día · '+T()+' · '+q)
    lim();q=say('¿Cuándo hay lugar?');ok('hay lugar' in q,q)
    lim();q=say('¿Qué horarios tenés mañana?');ok('hay lugar' in q,q)
    lim();q=say('dame una cita para mañana a las 11');ok('2026-12-29 11:00' in T(),T()+' · '+q)
    lim();say(L);q=say('no sé qué decir');ok('hora' in q,'si no entiende, repite la pregunta · '+q)
    lim();say(L);q=say('presión 120 80');ok('120/80' in q,'en medio de la pregunta se puede dictar otra cosa');q=say('a las 14:45');ok('14:45' in T(),'y después contestar la hora · '+T())
    lim()
    for f,x in [('Hacer summer diafragma','iafragma'),('hacé zoom al diafragma','iafragma'),('mostrame la radiografía','En pantalla'),('acercame el corazón','oraz'),('a ver el pulmón izquierdo','ulm'),('zoom en el pulmón derecho','ulm'),('más grande','Más'),('achicá la imagen','chic'),('imagen completa','completa'),
      ('tiene 38 y medio de fiebre','38,5'),('temperatura 38,5','38,5'),('fiebre de 39','39'),('la presión es de 12 8','120/80'),('presión 13 con 8','130/80'),('le tomé la presión y tiene 140 90','140/90'),('pesa 72 kilos','72'),('mide un metro setenta y cinco','175'),('mide 1,75','175'),('satura 97','97'),('saturación 97 por ciento','97'),('frecuencia cardíaca 80','80'),('pulso 76','76'),
      ('es alérgico a la penicilina','enicilina'),('el paciente es alérgico al ibuprofeno','buprofeno'),('toma enalapril 10 miligramos','nalapril'),('está tomando losartán','osart'),('recetale ibuprofeno 400 cada 8 horas','buprofeno'),('haceme una receta de paracetamol 1 gramo','aracetamol'),('necesita un hemograma','emograma'),('pedile una radiografía de tórax','órax'),('pedí un electrocardiograma','lectro'),('hacele un certificado de reposo por 48 horas','eposo'),('certificado por reposo de 48 horas','eposo'),
      ('viene por dolor de garganta','olor'),('consulta por tos y mocos','os y'),('le duele la cabeza hace tres días','abeza'),('refiere dolor lumbar','umbar'),('diagnóstico faringitis','aringitis'),('tiene faringitis','aringitis'),('anotá que durmió mal','notado'),('nota: paciente en buen estado general','notado'),('¿a qué es alérgico?','lergi'),('¿qué toma?','oma'),('¿qué le hicimos la última vez?','')]:
        q=say(f);ok(q and 'No lo entendí' not in q and x.lower() in q.lower(),f'«{f}» → {q[:110]}')
    pg.context.close();b.close()
ok(not E,'sin errores '+str(E));print('%d/%d OK'%(n[1],n[0]))
