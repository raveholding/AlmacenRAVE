# V27.65 · Ingreso con PIN o clave en la nube: guardar, abrir, bloqueo y pantalla de acceso
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
res=[]
def chk(c,m): print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=b.new_page(viewport={'width':1280,'height':800});errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:150]))
    p.goto(U+'#acceso');p.wait_for_timeout(1200);ev=p.evaluate
    chk(ev("typeof window.__PIN")=='object','el módulo de PIN está cargado')
    chk(p.locator('#cl-pin').count()==0,'sin PIN guardado no aparece «Ingresar con PIN»')
    ev("__PIN.save('ana@rave.com','MiClaveSegura123','4821')");
    r=ev("__PIN.open('ana@rave.com','4821')");chk(r.get('pass')=='MiClaveSegura123','PIN correcto devuelve la contraseña')
    r=ev("__PIN.open('ANA@rave.com','4821')");chk(r.get('pass')=='MiClaveSegura123','el correo no distingue mayúsculas')
    r=ev("__PIN.open('ana@rave.com','1111')");chk(r.get('err')=='mal' and r.get('left')==4,'PIN malo: quedan 4 intentos → %s'%r)
    r=ev("__PIN.open('ana@rave.com','4821')");chk(r.get('pass')=='MiClaveSegura123','el PIN bueno vuelve a abrir y reinicia el contador')
    r=ev("__PIN.open('ana@rave.com','12')");chk(r.get('err')=='mal','PIN corto se rechaza')
    for i in range(4): ev("__PIN.open('ana@rave.com','0000')")
    r=ev("__PIN.open('ana@rave.com','0000')");chk(r.get('err')=='bloq','a los 5 PIN malos se bloquea y borra → %s'%r)
    r=ev("__PIN.open('ana@rave.com','4821')");chk(r.get('err')=='nada','después del bloqueo ni el PIN bueno abre')
    ev("kvPut('cloud',{v:1,dev:'d1',snum:0,email:'ana@rave.com'})");ev("cl.meta={email:'ana@rave.com'}")
    ev("__PIN.save('ana@rave.com','MiClaveSegura123','4821')")
    p.goto(U+'#acceso');p.wait_for_timeout(1200);ev("cl.meta={email:'ana@rave.com'}");ev("cloudLogin()");p.wait_for_timeout(1500)
    chk(p.locator('#cl-pin').count()==1 and p.locator('#cl-pin').is_visible(),'con PIN guardado aparece el campo PIN')
    chk(p.locator('#cl-pw').count()==1,'la contraseña sigue disponible')
    ev("window.__args=null;cloudSignInFlow=async(e,pw,o)=>{window.__args=[e,pw];}")
    p.fill('#cl-pin','9999');p.click('#pin-go');p.wait_for_timeout(500)
    chk('Te quedan 4' in p.inner_text('#lerr'),'PIN malo en pantalla: %s'%p.inner_text('#lerr'))
    p.fill('#cl-pin','4821');p.press('#cl-pin','Enter');p.wait_for_timeout(700)
    a=ev("window.__args");chk(a==['ana@rave.com','MiClaveSegura123'],'PIN bueno (con Enter) ingresa con el correo y la contraseña guardada → %s'%a)
    chk(not errs,'sin errores JS %s'%errs)
    print('%d OK / %d FALLAN de %d'%(sum(res),len(res)-sum(res),len(res)))
