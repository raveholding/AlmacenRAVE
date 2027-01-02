# Invitación con «Confirm email» prendido (como la nube de Membranas), contra la réplica local. Después de inv1/nub1: python3 pruebas/inv2.py
import subprocess,json,base64
from playwright.sync_api import sync_playwright
B='https://localhost:3443';R=[];E=[]
def ok(c,m):R.append(bool(c));print(('OK   ' if c else 'FALLA ')+str(m))
def cu(u,d=None):return subprocess.run(['curl','-sk','--noproxy','localhost',B+u]+(['--data-binary',d] if d else []),capture_output=True,text=True).stdout.strip()
sql=lambda q:cu('/__sql',q)
cu('/__conf?1');sql("delete from public.comercios");sql("select public.rave_invitar_comercio('d3@prueba.test','Membranas Salta','9VVK-GFSU-TEST')")
link=lambda o:B+'/#invitacion='+base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def ctx(w=1366,h=850):return b.new_context(ignore_https_errors=True,viewport={'width':w,'height':h})
    def ab(c,u):
        g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:250]));g.goto(u);g.wait_for_timeout(3000);return g
    def entra(g):g.wait_for_selector('#sec-ok',timeout=25000);g.check('#sec-ok');g.click('#modal-root [data-m=ok]');g.wait_for_selector('#panel:not([hidden])',timeout=25000);g.wait_for_timeout(2500)
    L=link(dict(e='d3@prueba.test',c='9VVK-GFSU-TEST',n='',q='Membranas Salta',d=1));c=ctx();a=ab(c,L);t=a.inner_text('#login')
    ok('¡Hola!' in t and 'd3@prueba.test' in t and '9VVK' not in t,'bienvenida del dueño sin nombre cargado');a.fill('#cl-fn','Ana');a.fill('#cl-fa','Dueña');a.fill('#cl-pw','Clave-Larga-Ana');a.click('#cl-go');a.wait_for_timeout(2500);t=a.inner_text('#login');a.screenshot(path='/tmp/inv2-espera.png')
    ok('Revisá tu correo' in t and 'Ya lo confirmé' in t,'explica que revise el correo');ok('Clave-Larga' not in a.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"),'la clave no queda guardada')
    a.click('[data-act=ivRe]');a.wait_for_timeout(700);ok('de nuevo' in a.inner_text('#lerr'),'mandar de nuevo')
    a.click('#cl-go');a.wait_for_timeout(1500);ok('falta confirmar' in a.inner_text('#lerr'),'si no confirmó, avisa')
    h=cu('/__okmail?d3@prueba.test')
    x=ab(ctx(390,844),B+'/'+h);t=x.inner_text('#login');x.screenshot(path='/tmp/inv2-otro.png');ok('Correo confirmado' in t and 'enlace de tu invitación' in t and 'access_token' not in x.url,'abierto en otro equipo: explica cómo seguir')
    z=ab(c,B+'/'+h);t=z.inner_text('#login');z.screenshot(path='/tmp/inv2-ok.png');ok('Correo confirmado' in t and 'access_token' not in z.url,'vuelve del correo: confirmado');z.fill('#cl-pw','Clave-Larga-Ana');z.click('#cl-go');entra(z)
    ok(z.evaluate("user.role")=='admin' and not z.evaluate("localStorage.getItem('vb-inv')"),'entra como dueño y la invitación se borra')
    z.evaluate("go('nube')");z.wait_for_timeout(1500)
    if not z.is_visible('#nb-em'):z.locator('#view button',has_text='personas con acceso').first.click();z.wait_for_timeout(500)
    z.fill('#nb-em','emp3@prueba.test');z.fill('#nb-nm','Darío Gómez');z.select_option('#nb-rl','deposito');z.click('[data-act=nbInvite]');z.wait_for_selector('#sec-ok');u=[q for q in z.get_attribute('[data-act=secMail]','data-t').split('\n') if q.startswith('http')][0]
    d=ab(ctx(390,844),u);d.fill('#cl-pw','Clave-Larga-Dario');d.click('#cl-go');d.wait_for_timeout(2500);d.screenshot(path='/tmp/inv2-cel.png');ok('Revisá tu correo' in d.inner_text('#login') and d.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'empleado en el celular: revisá tu correo')
    cu('/__okmail?emp3@prueba.test');d.click('#cl-go');d.wait_for_selector('#panel:not([hidden])',timeout=25000);ok(d.evaluate("user.role")=='deposito','confirma y entra desde la misma pantalla')
    # cerró todo y vuelve a abrir la invitación en otro equipo
    sql("delete from public.comercios");sql("select public.rave_invitar_comercio('d4@prueba.test','Membranas Salta','9VVK-GFSU-TES4')");L=link(dict(e='d4@prueba.test',c='9VVK-GFSU-TES4',n='',q='Membranas Salta',d=1))
    a=ab(ctx(),L);a.fill('#cl-fn','Leo');a.fill('#cl-fa','Dos');a.fill('#cl-pw','Clave-Larga-Leo');a.click('#cl-go');a.wait_for_timeout(2000);cu('/__okmail?d4@prueba.test')
    a=ab(ctx(),L);a.fill('#cl-fn','Leo');a.fill('#cl-fa','Dos');a.fill('#cl-pw','Otra-Clave-Mala');a.click('#cl-go');a.wait_for_timeout(2000);ok('ya tiene cuenta' in a.inner_text('#lerr'),'clave equivocada: dice que ya tiene cuenta');a.fill('#cl-pw','Clave-Larga-Leo');a.click('#cl-go');entra(a);ok(a.evaluate("user.role")=='admin','reabrir la invitación en otro equipo termina el alta')
cu('/__conf?0');print(E,sum(R),'de',len(R))
