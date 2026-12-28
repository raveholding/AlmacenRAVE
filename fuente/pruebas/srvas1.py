# V29.25 · asistente en taller y servicio técnico. Uso: srvas1.py <carpeta con taller/ y serviciotecnico/>
import sys,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
Tz=datetime.timezone(datetime.timedelta(hours=-3))
CASOS={'taller':[('¿A quién le toca el service?','venc'),('Escribile a Florencia','Florencia Díaz listo'),('¿Qué está listo para retirar?','retirar'),('¿Ya está la Amarok de Sergio?','ya está listo'),('Avisale que está listo','Sergio Romero listo'),('¿Cómo va el auto de Pablo?',''),('¿Qué presupuestos no contestaron?','esperan'),
 ('Agendá a Florencia el lunes a las 10, cambio de aceite','Florencia Díaz · Cambio de aceite y filtro · el lunes 28/12 a las 10:00 en Box'),('sí','Listo: Florencia'),('mandale la confirmación','Florencia Díaz'),('Agendá a Martín el martes a las 11 para alineación y balanceo','¿Con cuál viene'),('la hilux','Hilux'),('mejor a las 15','15:00'),('sí','Listo'),
 ('agendá un turno para Lucía','¿Para qué día'),('el miércoles','¿Qué trabajo'),('service completo','hay lugar'),('a las 9','09:00'),('no','no'),('¿qué turnos hay el lunes?','Florencia Díaz'),('¿hay lugar mañana?',''),('¿cuántos autos hay en el taller?','abiertas'),('Avisale a Lucía que está listo','Todavía no'),('¿cuánto vendimos hoy?',''),('subí el aromatizante 10 %','')],
 'serviciotecnico':[('¿Qué está listo para retirar?','retirar'),('¿Ya está el celular de Martín?','Todavía no'),('¿Quién no contestó el presupuesto?','esperan'),('¿cuántos equipos hay en el taller?','abiertas'),('¿cuánto vale el vidrio templado?','')]}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d,L in CASOS.items():
        c=b.new_context(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta');p=c.new_page();p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,26,18,42,tzinfo=Tz));p.on('pageerror',lambda e:E.append(str(e)[:200]))
        p.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');p.wait_for_timeout(2500);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300)
        J=p.evaluate("(()=>{const o=SRVB.D().ot.filter(o=>o.st==='listo')[0],g=SRVB.D().gar[0];const f=o=>{const b=SRVB.bien(o.bien);return[(SRV.T?b.modelo:b.tipo),SRVB.cN(SRVB.cli(b.cust))]};return[f(o),f(g)]})()")
        X=L+[(f'¿Ya está el {J[0][0]} de {J[0][1]}?','ya está listo'),('avisale','listo. Revisalo'),(f'¿El {J[1][0]} de {J[1][1]} tiene garantía?','garantía')]
        for t,x in X:
            s,m,i=p.evaluate("t=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());const it=assistInterpret(t);const r=assistHandle(t,'voice')||{};return[r.state||'',r.msg||'',it&&it.act&&it.act.id||'-']}",t)
            tx=p.evaluate("(document.querySelector('#modal-root textarea')||{}).value||''")
            ok(all(w.lower() in m.lower() for w in (x.split(' ') if x=='Florencia Díaz listo' or x=='Sergio Romero listo' else [x])),f'{t} → {i} [{s}] '+m.replace('\n',' / ')[:260]+(' ✉ '+tx[:120] if tx else ''))
        # el técnico no ve precios
        q=p.evaluate("(()=>{const u=user;user=S.users.find(x=>x.role==='tecnico');const r=assistHandle('qué está listo para retirar','text');const z=assistHandle('a cuánto está el presupuesto de lucía sin respuesta','text');user=u;return (r.msg||'')+(z&&z.msg||'')})()");ok('$' not in q,'el técnico no ve precios')
        c.close()
    b.close()
ok(not E,'sin errores '+str(E[:3]));print('%d/%d OK'%(n[1],n[0]))
