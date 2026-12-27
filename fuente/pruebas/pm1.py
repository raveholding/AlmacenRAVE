# V29.6 · Permisos por rol. Uso: python3 pruebas/pm1.py file:///…/index.html (demo compilada con PRM=1)
import sys
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1366,390):
        pg=b.new_page(viewport={'width':w,'height':860});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:250]))
        pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(2800)
        ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove());go('roles')");pg.wait_for_timeout(800)
        a=ev("JSON.stringify([S.roles,(S.cfg.ctl||{}).pm||0])");chk(pg.locator('.pm-card').count()==1,f'{w}: pantalla nueva');chk(ev("JSON.stringify([S.roles,(S.cfg.ctl||{}).pm||0])")==a,'abrirla no cambia ningún permiso')
        chk(ev("(()=>{const k=new Set([...document.querySelectorAll('.pm-sw')].map(x=>x.dataset.rp.split('|')[1]));return Object.keys(PERMS).every(p=>k.has(p))&&k.size===Object.keys(PERMS).length&&document.querySelectorAll('.pm-sw').length===k.size})()"),'están todos los permisos, una sola vez')
        chk(ev("[...document.querySelectorAll('.pm-sw')].every(x=>{const[r,p]=x.dataset.rp.split('|');return p==='control'||x.checked===S.roles[r].includes(p)})"),'muestran lo que hay guardado')
        chk('Control de caja' in pg.locator('.pm-g').first.inner_text() or 'Control de caja' in pg.locator('#pm-l').inner_text(),'aparece Control de caja');chk(pg.locator('[data-rp="supervisor|control"]').is_checked(),'supervisor ya lo tenía: figura prendido');pg.screenshot(path='/tmp/pm_%d.png'%w,full_page=True)
        pg.locator('.pm-r[data-r=mostrador]').evaluate('e=>e.click()');chk(not pg.locator('[data-rp="mostrador|control"]').is_checked(),'mostrador no')
        antes=ev("JSON.parse(JSON.stringify(S.roles))");pg.locator('[data-rp="mostrador|control"]').evaluate('e=>e.click()');pg.wait_for_timeout(250);d=ev("S.roles")
        chk('control' in d['mostrador'] and 'control' in d['supervisor'],'se lo doy al mostrador y el supervisor lo conserva');chk(all([x for x in d[r] if x!='control']==[x for x in antes[r] if x!='control'] for r in antes),'los demás permisos quedan igual');chk(ev("S.audit.some(a=>a.action==='PERMISO'&&/mostrador · control · otorgado/.test(a.detail))"),'queda en auditoría')
        ver="(()=>{const r=user.role;user.role='%s';const v=[!!SCREENS.control.show(),can(SCREENS.control.perm),CTL.gest()];user.role=r;return v})()"
        chk(ev(ver%'mostrador')==[True,True,False],'mostrador ve Control pero sigue sin cerrar la caja');chk(ev(ver%'supervisor')==[True,True,True],'supervisor igual que antes');chk(ev(ver%'operador')==[False,False,False],'operador no lo ve')
        pg.locator('.pm-r[data-r=supervisor]').evaluate('e=>e.click()');pg.locator('[data-rp="supervisor|control"]').evaluate('e=>e.click()');pg.wait_for_timeout(200);chk(ev(ver%'supervisor')==[False,False,True],'se lo saco al supervisor: no ve Control y sigue cerrando la caja')
        ev("user.role='mostrador';go('control')");pg.wait_for_timeout(500);chk(ev("curScreen")=='control' and pg.locator('.card.kpi').count()>=3,'con el permiso, entra a la pantalla');ev("user.role='admin';go('control')");pg.wait_for_timeout(300);ev("A.ctlTab&&A.ctlTab({dataset:{t:'aju'}})");ev("go('roles')");pg.wait_for_timeout(500)
        pg.fill('#pm-q','preci');chk(0<pg.locator('.pm-i').count()<8,'buscador');pg.fill('#pm-q','zzz');chk('No hay permisos' in pg.locator('#pm-l').inner_text(),'búsqueda vacía');pg.fill('#pm-q','')
        pg.locator('.pm-r[data-r=admin]').evaluate('e=>e.click()');chk(pg.locator('.pm-sw:not(:disabled)').count()==0 and pg.locator('.pm-sw:not(:checked)').count()==0,'administrador: todo y fijo')
        pg.locator('[data-act=pmTabla]').evaluate('e=>e.click()');pg.wait_for_timeout(300);chk(ev("document.querySelectorAll('.pm-tb [data-rp]').length===Object.keys(PERMS).length*Object.keys(S.roles).length"),'tabla para comparar, completa');pg.locator('.pm-tb [data-rp="operador|tasks"]').evaluate('e=>e.click()');chk(ev("S.roles.operador.includes('tasks')"),'también se cambia desde la tabla');pg.locator('[data-act=pmTabla]').evaluate('e=>e.click()');pg.wait_for_timeout(300)
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde')
        ev("user.role='supervisor';S.roles.supervisor.push('roles');go('roles')");pg.wait_for_timeout(300);chk(pg.locator('.pm-sw:not(:disabled)').count()==0,'quien no es administrador sólo mira');pg.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
