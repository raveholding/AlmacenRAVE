# V27.78 · Capa GIMNASIO: los 8 rubros (gimnasio, box, bienestar, academias, artes marciales, club, personal trainer, todos)
# recorren TODAS las pantallas visibles sin errores de JavaScript; el Entrenador entra y ve lo suyo; celular de 390 px sin desborde.
# Uso: python3 fuente/pruebas/gym2.py [http://127.0.0.1:8765/index.html]
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
ESPERA={'gym':['gacceso','gsocios','gclases','glockers'],'box':['gwod','gclases'],'danza':['gclases','gcred'],'academia':['gacad'],'contacto':['gcontacto'],'club':['gcanchas','gtorneos'],'pt':['grutinas','gsocios'],'todo':['gcanchas','gwod','gacad','gtorneos']}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for k,esp in ESPERA.items():
        ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate;errs=[]
        pg.on('pageerror',lambda e,errs=errs:errs.append(str(e)[:200]))
        pg.goto(URL+'#acceso');pg.wait_for_timeout(2200);pg.locator('#vbr-ov .vbr-it[data-k=%s]'%k).click();pg.wait_for_timeout(1200);pg.evaluate("(()=>{const b=document.querySelector('#vbg-ov [data-v=ok]');if(b)b.click();})()");pg.wait_for_timeout(300)
        pg.locator('.lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1500)
        vis=ev("Object.keys(SCREENS).filter(k=>scrOk(k)&&uxVis(k))")
        for s in vis:
            try: ev("k=>go(k)",s);pg.wait_for_timeout(120)
            except Exception as e: errs.append(s+': '+str(e)[:120])
        ev("$$('#modal-root .ov').forEach(o=>o.remove())")
        falta=[s for s in esp if s not in vis]
        chk(not falta and not errs,'rubro %s: %d pantallas sin errores, con %s %s %s'%(k,len(vis),'/'.join(esp),falta or '',errs[:3]))
        ctx.close()
    # Entrenador
    ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate;errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(2200);pg.locator('#vbr-ov .vbr-it[data-k=gym]').click();pg.wait_for_timeout(1000);pg.evaluate("(()=>{const b=document.querySelector('#vbg-ov [data-v=ok]');if(b)b.click();})()");pg.wait_for_timeout(300)
    pg.locator('.lg-qs button',has_text='Entrenador').first.click();pg.wait_for_timeout(1500)
    v=ev("Object.keys(SCREENS).filter(k=>scrOk(k)&&uxVis(k))")
    chk(ev("user&&user.role")=='entrenador' and 'grutinas' in v and 'gmaq' in v and 'config' not in v,'Entrenador: entra con un toque y ve rutinas y máquinas, no Configuración')
    ctx.close()
    # celular (rubro «todos»: todas las pantallas del gimnasio y las principales del núcleo)
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=ctx.new_page();ev=pg.evaluate;errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(2200);pg.locator('#vbr-ov .vbr-it[data-k=todo]').click();pg.wait_for_timeout(1000);pg.evaluate("(()=>{const b=document.querySelector('#vbg-ov [data-v=ok]');if(b)b.click();})()");pg.wait_for_timeout(300)
    pg.locator('.lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1500)
    anch=[]
    for s in ['inicio','ginicio','gdash','gacceso','gsocios','gplanes','gcred','gcontacto','gclases','grutinas','grx','gwod','gmaq','gacad','gcanchas','gtorneos','glockers','vender','clientes','caja','config']:
        ev("k=>go(k)",s);pg.wait_for_timeout(500)
        w=ev("document.documentElement.scrollWidth")
        if w>392: anch.append('%s(%d)'%(s,w))
    chk(not anch and not errs,'celular 390 px: las pantallas del gimnasio (con Máquinas) sin desborde horizontal ni errores %s %s'%(anch,errs[:2]))
    b.close()
print('%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
