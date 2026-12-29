# V29.27 · asistente en tatuajes, uñas, spa, peluquería y barbería. Uso: salas1.py <carpeta con salud/>
import sys,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
Tz=datetime.timezone(datetime.timedelta(hours=-3))
C={'tatuajes':[('¿Quién no firmó el consentimiento?','no firmaron'),('¿Qué señas faltan?','por $'),('¿Quién tiene que volver?','volver'),('¿Quién no confirmó?','confirma'),('Agendá a Iván el lunes a las 17, piercing de lóbulo','con Brenda Sosa|con Sofía Vera|Lo más cerca'),('no',''),('¿Quién sigue?','Sigue')],
 'unas':[('¿A quién le toca el service?','volver'),('Agendá a Belén Tolaba el martes a las 11, lifting de pestañas','con Lucía Medina|Lo más cerca'),('no',''),('¿Quién no firmó el consentimiento?','no se pide'),('¿Qué señas faltan?','no está activada')],
 'estetica':[('¿A quién se le vence el paquete?','vence'),('¿Quién no firmó el consentimiento?','firma'),('Agendá a Carla el lunes a las 17, masaje descontracturante','con Lorena Paz|con Florencia Ruiz|Lo más cerca'),('no',''),('¿Cuánto vendimos hoy?','')],
 'barberia':[('¿Quién tiene que volver?','volver'),('Agendá a Iván Saravia el lunes a las 17, corte y barba','17:00'),('no','')],'peluqueria':[('¿Quién no firmó el consentimiento?','firma')]}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for r,L in C.items():
        c=b.new_context(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta');p=c.new_page();p.route('**/fonts.*/**',lambda x:x.abort());p.clock.install(time=datetime.datetime(2026,12,26,18,42,tzinfo=Tz));p.on('pageerror',lambda e:E.append(r+str(e)[:200]))
        p.goto(f'file://{sys.argv[1]}/salud/index.html?rubro={r}');p.wait_for_timeout(2500);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());location.hash='#acceso'");p.wait_for_timeout(1000);p.evaluate("document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300)
        H=lambda t:p.evaluate("t=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());const r=assistHandle(t,'voice')||{};return[r.state||'',r.msg||'',(document.querySelector('#modal-root textarea')||{}).value||'']}",t)
        for t,x in L:
            s,m,_=H(t);ok(any(z.lower() in m.lower() for z in x.split('|')) and 'No entendí' not in m,f'[{r}] {t} → '+m.replace('\n',' / ')[:230])
            if '• ' in m and 'escribile' in m:
                q=m.split('• ')[1].split(' · ')[0];s,m2,tx=H('Escribile a '+q);ok(tx.startswith('Hola '+q.split()[0]) and 'undefined' not in tx and q in m2,f'   Escribile a {q} ✉ '+tx.replace('\n',' / ')[:200])
        p.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());go('bcbarb')");p.wait_for_timeout(500);ok(p.evaluate("(()=>{const f=document.createRange();return [...document.querySelectorAll('.kpi.ux-kh>b')].every(e=>{f.selectNodeContents(e);return new Set([...f.getClientRects()].map(z=>Math.round(z.top))).size<2})})()"),f'[{r}] los importes entran en un renglón');c.close()
    b.close()
ok(not E,'sin errores '+str(E[:3]));print('%d/%d OK'%(n[1],n[0]))
