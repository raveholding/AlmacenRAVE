# Pantallas cortas, menú de un tema por vez, billeteras y consumo a la vista, y aviso de versión nueva. Uso: cor1.py (réplica local con Almacén RAVE)
import sys,re,shutil
from playwright.sync_api import sync_playwright
sys.path.insert(0,'/tmp/rig');from ravemenu import entra
res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
SW='/tmp/rig/rave/sw.js';sw=open(SW,encoding='utf8').read()
with sync_playwright() as p:
  try:
    b=p.chromium.launch(args=['--no-proxy-server']);g=entra(b,1366,768);e=g.evaluate;g.on('pageerror',lambda x:errs.append(str(x)[:200]));e("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())")
    e("go('vender')");g.wait_for_timeout(500);z=e("()=>{const s=document.getElementById('side');const L=[...s.querySelectorAll('a[data-ux],button.ux-sec')].filter(x=>x.offsetHeight>5),f=s.querySelector('.bp-foot,.mp-pin').getBoundingClientRect().top;return[L.length,Math.round(L.at(-1).getBoundingClientRect().bottom),Math.round(f)]}");chk(z[0]<=11 and z[1]<=z[2],f'el menú entra entero en 768 de alto {z}')
    chk(g.locator('[data-act=cpAbrir]').count()==1,'Vender: «Consumo propio» a la vista sin productos cargados');g.click('[data-act=cpAbrir]');g.wait_for_timeout(200);chk('Cargá primero' in g.inner_text('body'),'y explica qué hacer')
    e("document.getElementById('side').classList.add('mp-ab')")
    S=g.locator('#side button.ux-sec');n=S.count();S.nth(0).dispatch_event('click');S.nth(2).dispatch_event('click');chk(e("document.querySelectorAll('#side button.ux-sec[aria-expanded=true]').length")==1,f'un solo tema abierto ({n} temas)')
    todas=e("[...document.querySelectorAll('#side a[data-ux]')].map(a=>a.dataset.ux)");chk(len(todas)>=17,f'no se perdió ninguna entrada {len(todas)}')
    e("document.getElementById('side').classList.remove('mp-ab')");e("go('billeteras')");g.wait_for_timeout(400);chk(g.locator('.ux-tabs a.on',has_text='Billeteras y bancos').count()==1 and g.locator('#acc-card [data-act=accEdit]').count()==1,'Gestión de caja → Billeteras y bancos')
    for i,(t,n) in enumerate((('Mercado Pago','MP uno'),('Ualá','Uala dos'),('Banco','Macro tres'))):
        g.locator('#acc-card [data-act=accEdit][data-id=""]').click();g.select_option('#ac-t',t);g.fill('#ac-n',n);g.click('#modal-root [data-m=ok]');g.wait_for_timeout(250)
    chk(all(x in g.inner_text('#acc-card') for x in('MP uno','Uala dos','Macro tres')),'se agregan tres cuentas y se ven')
    for k,mx in (('config',1.5),('impex',1.2),('fidplus',1.2),('legal',1.2),('roles',1.4),('inicio',1.7),('reparto',1.4),('inventario',2.7)):
        e("k=>go(k)",k);g.wait_for_timeout(450);h=e("document.querySelector('#view').scrollHeight")/768;chk(h<=mx,f'{k}: {h:.1f} pantallas');g.screenshot(path=f'/tmp/cor_{k}.png',full_page=True)
    e("go('config')");g.wait_for_timeout(400);g.locator('#ux-secnav [data-sec="g:Ventas y cobros"]').click();g.wait_for_timeout(300);chk(g.locator('#acc-card').is_visible(),'Configuración: Billeteras está en «Ventas y cobros»')
    c=g.locator('#acc-card .pl-h h3');c.click();a=g.locator('#acc-card').get_attribute('class');g.wait_for_timeout(100);c.press('Enter');chk(a!=g.locator('#acc-card').get_attribute('class'),'se abre y se cierra con mouse y teclado')
    e("go('config')");g.wait_for_timeout(300);g.locator('#ux-secnav [data-sec=all]').click();g.wait_for_timeout(300);h=e("document.querySelector('#view').scrollHeight")/768;chk(h<3,f'«Ver todo»: {h:.1f} pantallas (eran 9)')
    g.fill('#ux-sec-q','telegram');g.wait_for_timeout(300);chk(e("[...document.querySelectorAll('#view .card.pl-c')].some(c=>c.offsetHeight>100&&/Telegram/i.test(c.innerText))"),'el buscador muestra la opción abierta')
    e("go('fidplus')");g.wait_for_timeout(400);x=e("()=>[...document.querySelectorAll('#view input')].length");e("[...document.querySelectorAll('#view .btn.gold')].find(b=>/Guardar niveles/.test(b.textContent)).click()");g.wait_for_timeout(300);chk(x>10 and not errs,'guardar funciona con tarjetas cerradas')
    e("go('inicio')");g.wait_for_timeout(300);h0=e("document.querySelector('#view').scrollHeight");g.click('#rs-mas');h1=e("document.querySelector('#view').scrollHeight");chk(h1>h0+300,'«Ver más indicadores» los muestra')
    # Finanzas se abre como los demás temas, con sus cuatro funciones
    e("()=>{['cheques','informes'].forEach(k=>giSetMod(k,true));['finanzas','contable'].forEach(k=>VB_FUNCION.poner(k,true));go('modulos')}");g.wait_for_timeout(500)
    g.mouse.move(30,300);g.wait_for_timeout(700);chk(e("()=>{const a=document.querySelector('#side a.on').getBoundingClientRect(),p=document.querySelector('#side .bp-foot').getBoundingClientRect();return a.bottom<=p.top+1}"),'al abrir el menú, la pantalla en uso queda a la vista')
    g.locator('#side .ux-sec[data-s=Finanzas]').click();g.wait_for_timeout(300);z=e("()=>{const b=document.querySelector('#side .ux-sec[data-s=Finanzas]').nextElementSibling,p=document.querySelector('#side .bp-foot').getBoundingClientRect().top;return[[...b.querySelectorAll('a')].map(a=>a.dataset.ux).join(),[...b.querySelectorAll('a')].every(a=>a.getBoundingClientRect().bottom<=p+1)]}");chk(z==['finanzas,cheques,contable,informes',True],f'Finanzas: cuatro funciones a la vista {z}')
    for k in('finanzas','cheques','contable','informes'):
        e("k=>go(k)",k);g.wait_for_timeout(350);chk(e("k=>curScreen===k&&document.querySelectorAll('#side a.on').length===1&&document.querySelector('#side a.on').dataset.ux===k&&document.querySelectorAll('.ux-tabs a').length>=4",k),f'Finanzas → {k}')
    g.mouse.move(900,400)
    # versión nueva
    e("VB_ACT.mira()");g.wait_for_timeout(500);chk(g.locator('#act-b').count()==0,'con la última versión no avisa')
    v=e("RAVE_BUILD.ver");open(SW,'w',encoding='utf8').write(sw.replace(v,'2099-01-01 00:00 UTC'));e("VB_ACT.mira()");g.wait_for_timeout(600);chk(g.locator('#act-b').is_visible(),'si hay una versión nueva, avisa');g.screenshot(path='/tmp/cor_act.png')
    e("()=>{pos.lines=[{pid:'x',name:'x',qty:1,price:1,cost:0,list:1,disc:0,rubro:'x'}]}");g.click('[data-act=actYa]');g.wait_for_timeout(300);chk(e("typeof pos==='object'&&pos.lines.length")==1,'con una venta en curso no recarga');e("pos.lines=[]")
    with g.expect_navigation(timeout=20000):g.click('[data-act=actYa]')
    g.wait_for_timeout(2500);open(SW,'w',encoding='utf8').write(sw);g.locator('input[type=password]:visible').first.fill('Clave-Larga-Dueno');g.keyboard.press('Enter');g.wait_for_selector('#panel:not([hidden])',timeout=20000);g.wait_for_timeout(2500);chk(e("typeof S==='object'&&S.cfg.payAcc.length")==3,'actualiza y conserva los datos')
    # celular
    g.set_viewport_size({'width':390,'height':844})
    for k in('config','billeteras','inicio','roles'):
        e("k=>{if(user)go(k)}",k);g.wait_for_timeout(300);chk(e("document.documentElement.scrollWidth")<=392,f'celular {k}: sin desborde')
    e("go('finanzas')");g.wait_for_timeout(500);e("toast('x')");R="q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.top,r.bottom]}";tab=e(R,'#vb-tab')[0];mv=e(R,'.f2-q');to=e(R,'#toast');chk(mv[1]<=tab and to[1]<=mv[0],f'celular: «+ Movimiento» y los avisos no tapan la barra {mv} {to} {tab}')
    g.click('#burger');g.wait_for_timeout(400);chk(not g.locator('.f2-q').is_visible(),'con el menú abierto no hay botones encima')
    b.close()
  finally:open(SW,'w',encoding='utf8').write(sw)
chk(not errs,f'sin errores {errs[:3]}');print(f'{sum(res)}/{len(res)}');sys.exit(0 if all(res) else 1)
