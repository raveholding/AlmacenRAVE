# V29.10 · Bacano: sh tools/clientes/armar-bacano.sh /tmp/bac ; servir /tmp/bac en el puerto 8801 ; python3 fuente/pruebas/bac1.py
import sys
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8801/index.html';E=[]
def ok(c,m):print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for n,w,h in(('pc',1366,820),('cel',390,844)):
        c=b.new_context(viewport={'width':w,'height':h});pg=c.new_page();ev=pg.evaluate
        pg.on('pageerror',lambda e:E.append(n+' '+str(e)[:300]))
        pg.goto(U);pg.wait_for_timeout(5500)
        print(n,ev("[...document.body.children].filter(x=>x.offsetHeight&&getComputedStyle(x).position=='fixed').map(x=>x.id+'.'+x.className).join(' | ')"))
        ok(not ev("!!document.getElementById('vbr-ov')"),'no pregunta el rubro')
        pg.screenshot(path=f'/tmp/b_{n}_web.png')
        fr=pg.frame_locator('#pubframe');t=fr.locator('body').inner_text();ok('BACANO' in t and 'Mi Barber' not in t,'web de Bacano')
        fr.locator('header img, .top img').first.dblclick();pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/b_{n}_login.png')
        print(ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText.replace('\\n',' - ')+' '+b.dataset.pin)"))
        ok(ev("document.querySelectorAll('#lu option').length")==6,'sólo los seis usuarios de Bacano')
        pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(2500)
        ok(ev("user&&user.role")=='admin','entra el administrador');pg.screenshot(path=f'/tmp/b_{n}_ini.png')
        side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
        print(ev("[...document.querySelectorAll('#side a')].map(a=>a.innerText.trim()).filter(Boolean).join(' · ')"))
        ok(not [k for k in('portal','finanzas','contable','reparto','copiloto','push') if k in side or ev("k=>!!SCREENS[k]&&scrOk(k)",k)],'sin los módulos que no lleva')
        L=ev("Object.keys(SCREENS).filter(k=>scrOk(k))");bad=[]
        for k in L:
            ev("k=>go(k)",k);pg.wait_for_timeout(170)
            t=ev("document.getElementById('view').innerText");o=ev("document.documentElement.scrollWidth-innerWidth")
            if 'Mi Barber' in t or 'arbería y est' in t:bad.append(k+':marca')
            if o>2:bad.append(f'{k}:desborde {o}')
            if len(t)<20:bad.append(k+':vacía')
            if k in('bchoy','bcagenda','vender','config','cajasx','customers','inventario','bcbarb'):pg.screenshot(path=f'/tmp/b_{n}_{k}.png')
        ok(not bad,f'{len(L)} pantallas {bad}')
        r=ev("""(()=>{go('vender');const sv=S.products.find(p=>String(p.id).startsWith('sv-'));const mk=()=>{pos.lines=[{pid:sv.id,name:sv.name,rubro:sv.rubro,qty:1,price:sv.price,cost:0,unit:'u',list:sv.price}];rerender();};
          mk();const a=commitSale('efectivo',false,'local',pos.lines,{});const n=G().turnos.length;const e=bcBarbs(bcEquipoBr())[0];pos.bcBarb=e.id;pos.bcDet='fade 2';const h=!!document.querySelector('#bc-vb')&&!!document.querySelector('#bc-vd');
          const z=commitSale('efectivo',false,'local',pos.lines,{});const t=G().turnos[G().turnos.length-1];return{err:a&&a.err,h,ok:!!(z&&z.sale),ze:z&&z.err,n:G().turnos.length-n,st:t.st,note:t.note}})()""")
        print(r);pg.wait_for_timeout(300)
        ev("pos.lines=[];go('cajasx')");pg.wait_for_timeout(400);ok(ev("!!document.querySelector('#bc-multi')"),'tarjeta de sucursales')
        ev("A.bcMultiToggle({dataset:{on:'0'}})");pg.wait_for_timeout(400);ev("go('bcagenda')");pg.wait_for_timeout(400)
        ok(ev("BC_BR.length")==1 and 'Norte' not in ev("document.getElementById('view').innerText"),'una sola sucursal');ev("A.bcMultiToggle({dataset:{on:'1'}})");pg.wait_for_timeout(300);ok(ev("BC_BR.length")==2,'vuelven las dos')
        c.close()
print('errores',E)
