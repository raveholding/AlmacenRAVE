# Invitación en un enlace (p109) contra la réplica local. Uso: bash /tmp/rig/up (ver nube-local/LEEME.md) ; python3 pruebas/inv1.py
import subprocess,json,base64
from playwright.sync_api import sync_playwright
B='https://localhost:3443';R=[];E=[]
def ok(c,m):R.append(bool(c));print(('OK   ' if c else 'FALLA ')+str(m))
sql=lambda q:subprocess.run(['curl','-sk','--noproxy','localhost',B+'/__sql','--data-binary',q],capture_output=True,text=True).stdout.strip()
sql("delete from public.comercios");sql("select public.rave_invitar_comercio('dueno2@prueba.test','Membranas Salta','MEMBRANAS-2026')")
link=lambda o:B+'/#invitacion='+base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def eq(u,w=1366,h=850):
        g=b.new_context(ignore_https_errors=True,viewport={'width':w,'height':h}).new_page();g.on('pageerror',lambda e:E.append(str(e)[:250]));g.goto(u);g.wait_for_timeout(3000);return g
    a=eq(link(dict(e='dueno2@prueba.test',c='MEMBRANAS-2026',n='Juan Prueba',q='Membranas Salta',d=1)));t=a.inner_text('#login');a.screenshot(path='/tmp/inv-dueno.png')
    ok('¡Hola, Juan!' in t and 'cuenta de dueño' in t and 'dueno2@prueba.test' in t,'el dueño ve su bienvenida');ok('MEMBRANAS-2026' not in t and 'invitacion' not in a.url,'el código no se ve ni queda en la dirección');ok(a.input_value('#cl-fn')=='Juan' and a.input_value('#cl-fa')=='Prueba','nombre y apellido completos')
    a.reload();a.wait_for_timeout(3000);ok('¡Hola, Juan!' in a.inner_text('#login'),'si recarga, sigue la invitación')
    a.fill('#cl-pw','Clave-Larga-Dueno');a.click('#cl-go');a.wait_for_selector('#sec-ok',timeout=25000);a.screenshot(path='/tmp/inv-codigo.png');a.check('#sec-ok');a.click('#modal-root [data-m=ok]');a.wait_for_selector('#panel:not([hidden])',timeout=25000);a.wait_for_timeout(3000);ok(a.evaluate("user.role")=='admin' and a.evaluate("sessionStorage.length===0||!Object.keys(sessionStorage).some(k=>/vb-inv/.test(k))"),'entra como dueño y la invitación se borra')
    a.evaluate("go('nube')");a.wait_for_timeout(1500)
    if not a.is_visible('#nb-em'):a.locator('#view button',has_text='personas con acceso').first.click();a.wait_for_timeout(500)
    a.fill('#nb-em','dario@prueba.test');a.fill('#nb-nm','Darío Gómez');a.select_option('#nb-rl','deposito');a.click('[data-act=nbInvite]');a.wait_for_selector('#sec-ok');a.wait_for_timeout(400);a.screenshot(path='/tmp/inv-envio.png');msg=a.get_attribute('[data-act=secMail]','data-t');print(msg)
    ok('te sumó al sistema de Membranas Salta como Depósito' in msg and '#invitacion=' in msg,'mensaje con enlace');u=[x for x in msg.split('\n') if x.startswith('http')][0]
    d=eq(u,390,844);t=d.inner_text('#login');d.screenshot(path='/tmp/inv-empleado.png');ok('¡Hola, Darío!' in t and 'Depósito' in t and 'Membranas Salta' in t,'el empleado ve su bienvenida con el puesto');ok(d.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'entra en el celular')
    d.fill('#cl-pw','corta');d.click('#cl-go');d.wait_for_timeout(300);ok('10 caracteres' in d.inner_text('#lerr'),'avisa si la clave es corta');d.fill('#cl-pw','Clave-Larga-Dario');d.click('#cl-go');d.wait_for_selector('#panel:not([hidden])',timeout=25000);ok(d.evaluate("user.role")=='deposito','entra con su puesto')
    o=eq(u);o.fill('#cl-fa','Otro');o.fill('#cl-pw','Otra-Clave-12345');o.click('#cl-go');o.wait_for_timeout(2500);ok(o.is_hidden('#panel'),'el enlace usado no sirve otra vez: '+o.inner_text('#lerr'));o.click('[data-act=ivYa]');o.wait_for_timeout(400);ok(o.input_value('#cl-em')=='dario@prueba.test' and o.is_visible('#cl-em'),'«Ya tengo cuenta» lleva a Ingresar con su correo')
    o.click('[data-mode=ayuda]');o.wait_for_timeout(400);o.locator('.iv-c summary').first.click();o.wait_for_timeout(300);t=o.inner_text('#login');o.screenshot(path='/tmp/inv-ayuda.png');ok('Soy el dueño' in t and 'código de recuperación' in t and o.is_visible('#cl-em'),'recuperar: el dueño, con correo y código');o.locator('.iv-c summary').nth(1).click();o.wait_for_timeout(300);ok('Restablecer acceso' in o.inner_text('#login'),'recuperar: al equipo se la restablece el dueño')
    for x in('#invitacion=basura123456','#invitacion='+base64.urlsafe_b64encode(b'{"e":"<img>","c":"x"}').decode()):
        z=eq(B+'/'+x);ok('Hola' not in z.inner_text('#login'),'un enlace roto muestra el ingreso de siempre')
print(E,sum(R),'de',len(R))
