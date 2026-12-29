# V29.28 · todas las demos con selector arrancan igual. Uso: inicio1.py <carpeta de demos>
import sys,os
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
D=[d for d in ['medicina','salud','taller','serviciotecnico','mostrador','gimnasio','mayorista','carniceria','distribuidora'] if os.path.exists(f'{sys.argv[1]}/{d}/index.html')]
web=lambda p:(lambda f:f[0].evaluate("document.body.innerText.replace(/\\s+/g,' ')") if f else '')([x for x in p.frames if x.name=='pubframe'])
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d in D:
        U=f'file://{sys.argv[1]}/{d}/index.html'
        def nueva(h,cx=None):
            cx=cx or b.new_context(viewport={'width':400,'height':820});cx.route('**/fonts.*/**',lambda r:r.abort());p=cx.new_page();p.on('pageerror',lambda e:E.append(d+': '+str(e)[:150]));p.goto(U+h);p.wait_for_timeout(3000);return p
        p=nueva('#acceso');ok(p.query_selector('#vbr-ov'),f'{d}: entrando desde la web pregunta');p.query_selector_all('.vbr-it')[1].click();p.wait_for_timeout(3600)
        ok(p.evaluate("!document.getElementById('vbr-ov')&&!/acceso/.test(location.hash)&&!!document.getElementById('pubframe').offsetParent"),f'{d}: al elegir muestra su web');T=web(p)
        if d=='medicina':ok('Odontológico Centro' in T and 'Médico Centro' not in T,'medicina: la web queda como odontología · '+T[:90])
        p.evaluate("[...document.querySelectorAll('button')].filter(e=>/^Entendido$/.test(e.innerText.trim())).forEach(e=>e.click());location.hash='#acceso'");p.wait_for_timeout(1300);ok(p.evaluate("!document.getElementById('vbr-ov')"),f'{d}: no vuelve a preguntar en la misma visita');L=p.evaluate("document.querySelector('#login').innerText")
        if d!='salud':ok('Barbería' not in L,f'{d}: el ingreso no dice barbería')
        p.evaluate("document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2300);V=p.evaluate("document.querySelector('#view').innerText");ok('Resumen del negocio' in V and '¿Qué querés hacer?' in V,f'{d}: entra al Resumen con «¿Qué querés hacer?»')
        if d=='medicina':ok(all(x in V for x in['Sala de espera','Agenda de turnos','Historia clínica','Asistente del consultorio']),'medicina: con los accesos del consultorio');ok(not any(x in V.lower() for x in['barber','corte ']),'medicina: el inicio no nombra barbería')
        p.context.close()
    if 'medicina' in D:
        U=f'file://{sys.argv[1]}/medicina/index.html';cx=b.new_context(viewport={'width':400,'height':820});p=nueva('',cx) if False else cx.new_page();p.goto(U);p.wait_for_timeout(2800);p.query_selector_all('.vbr-it')[1].click();p.wait_for_timeout(900);p.close();p=cx.new_page();p.goto(U);p.wait_for_timeout(2800);ok(p.query_selector('#vbr-ov'),'medicina: en otra visita vuelve a preguntar');cx.close()
        for q,x in [('odonto','Odontológico'),('kinesiologia','Kinesiología'),('psico','Psicología'),('centro','Clínica')]:
            p=b.new_context(viewport={'width':400,'height':820}).new_page();p.goto(U+'?rubro='+q+'#acceso');p.wait_for_timeout(4200);T=web(p);ok(not p.query_selector('#vbr-ov') and x.lower() in T.lower(),f'medicina ?rubro={q} abre directo · '+T[:60]);p.context.close()
    b.close()
ok(not E,'sin errores '+str(E[:4]));print('%d/%d OK'%(n[1],n[0]))
