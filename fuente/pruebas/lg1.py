# V27.64 · Acceso del equipo rediseñado: estructura, pestañas, ojo, ayuda, errores y que cada tamaño entre sin scroll.
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/lg.html'
res=[]
def chk(c,m): print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for nombre,vp in [('compu',{'width':1366,'height':768}),('tablet',{'width':820,'height':1100}),('celular',{'width':390,'height':760}),('celular chico',{'width':360,'height':640})]:
        p=b.new_page(viewport=vp);errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:150]))
        p.goto(U+'#acceso');p.wait_for_timeout(1000)
        ver=lambda s:p.locator(s).first.is_visible() if p.locator(s).count() else False
        chk(ver('.lg-go') and p.evaluate("document.querySelector('.lg-go').getBoundingClientRect().bottom<=innerHeight"),nombre+': el botón «Ingresar» se ve sin scroll')
        chk(p.evaluate("document.documentElement.scrollWidth<=innerWidth"),nombre+': sin scroll horizontal')
        chk(ver('.lg-show')==(vp['width']>=1024),nombre+': panel visual '+('visible' if vp['width']>=1024 else 'oculto'))
        chk(not errs,nombre+': sin errores de página %s'%errs)
        p.close()
    p=b.new_page(viewport={'width':1366,'height':768});p.goto(U+'#acceso');p.wait_for_timeout(1000)
    chk(p.locator('.lg-seg button').count()==3 and 'Tengo invitación' in p.inner_text('.lg-seg'),'3 pestañas: Ingresar, Crear comercio, Tengo invitación')
    chk(p.locator('.vbb,.vbcred').count()==0,'sin el banner publicitario de Vincular Business')
    chk('Desarrollado por' in p.inner_text('.lg-foot') and p.locator('.lg-ic a').count()>=2,'pie «Desarrollado por VINCULAR BUSINESS» con íconos de contacto')
    chk(p.get_attribute('#cl-em','inputmode')=='email' and p.get_attribute('#cl-em','autocomplete')=='username' and p.get_attribute('#cl-pw','autocomplete')=='current-password','correo y contraseña con los atributos para el celular y el gestor de claves')
    p.click('[data-act=lgEye]');chk(p.get_attribute('#cl-pw','type')=='text','el ojo muestra la contraseña');p.click('[data-act=lgEye]');chk(p.get_attribute('#cl-pw','type')=='password','y la vuelve a ocultar')
    p.click('#cl-go');p.wait_for_timeout(300)
    chk('correo válido' in p.inner_text('#lerr') and not p.is_disabled('#cl-go'),'sin correo: error claro y el botón queda disponible')
    p.fill('#cl-em','a@b.com');p.click('#cl-go');p.wait_for_timeout(300);chk('contraseña' in p.inner_text('#lerr').lower(),'sin contraseña: error claro')
    p.click('.lg-seg [data-mode=crear]');p.wait_for_timeout(200)
    chk(all(p.locator(s).count()==1 for s in ['#cl-nm','#cl-em','#cl-pw','#cl-co']),'«Crear comercio»: nombre, correo, contraseña y código')
    p.click('.lg-seg [data-mode=unirme]');p.wait_for_timeout(200)
    chk(all(p.locator(s).count()==1 for s in ['#cl-em','#cl-pw','#cl-co']) and p.locator('#cl-nm').count()==0,'«Tengo invitación»: correo, contraseña y código')
    p.click('.lg-seg [data-mode=ingresar]');p.click('.lg-aux a');p.wait_for_timeout(200)
    chk(p.locator('[data-act=cloudForgot]').count()==1 and 'administrador' in p.inner_text('.lg-help'),'«¿Olvidaste tu clave?» abre la ayuda con el correo de recuperación')
    chk(p.locator('.lg-seg [aria-selected=true]').inner_text()=='Ingresar','en la ayuda sigue marcada la pestaña Ingresar')
    p.click('.lg-back');p.wait_for_timeout(400);chk('#menu' in p.url or p.locator('.lgin').count()==0,'«← Volver al menú» sale del acceso')
    b.close()
print('\n%d OK / %d FALLAN de %d'%(sum(res),len(res)-sum(res),len(res)));sys.exit(0 if all(res) else 1)
