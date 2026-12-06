# V27.64 · Demos VB: estética final, planes Base/Crecer/Pro/Total, módulos Pro, funciones que se prenden y apagan y elegir el rubro.
# Uso: python3 vbfinal1.py <carpeta con mostrador/ mayorista/ distribuidora/ carniceria/>  (salida de tools/demos/armar-demos.sh)
import sys,os,re,json
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/vbf'
res=[]
def chk(c,m):print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
PRO=['launch','centro','estudio','cartelera','push','finanzas']
DEM=[('mostrador','almacen','VB Base',False),('carniceria','polleria','VB Crecer',False),('mayorista','bebidas','VB Crecer',False),('distribuidora','limpieza','VB Pro',True)]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for nom,rub,plan,pro in DEM:
        print('==',nom)
        ctx=b.new_context(viewport={'width':1440,'height':900});pg=ctx.new_page();ev=pg.evaluate;errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto('file://'+OUT+'/'+nom+'/index.html#acceso');pg.wait_for_timeout(2200)
        chk(pg.locator('#vbr-ov .vbr-it').count()>=4,nom+': al entrar pide el rubro')
        pg.click(f'.vbr-it[data-k="{rub}"]');pg.wait_for_timeout(4500)
        chk(pg.locator('#vbr-ov').count()==0,nom+': elegido el rubro, se cierra')
        ev("document.querySelectorAll('#vbg-ov,#vbg-fab').forEach(e=>e.remove())")
        pg.evaluate("document.querySelectorAll('.lg-man').forEach(d=>d.open=true)");pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(3500)
        ev("document.querySelectorAll('#vbg-ov').forEach(e=>e.remove())")
        chk(ev("localStorage.getItem('vbr.rubro')")==rub,nom+': rubro guardado ('+rub+')')
        chk(ev("GI_PLANS[giPlan()].t")==plan,nom+': plan '+plan)
        chk(ev("document.documentElement.classList.contains('vbf')")and ev("document.documentElement.dataset.theme")=='dark',nom+': estética VB (oscuro)')
        vis=ev("Object.fromEntries(%s.map(k=>[k,!!SCREENS[k]&&uxVis(k)]))"%json.dumps(PRO))
        if pro: chk(all(vis.get(k,True) for k in ['estudio','cartelera','finanzas']) ,nom+': módulos Pro visibles en VB Pro %s'%vis)
        else: chk(not any(vis.values()),nom+': módulos Pro ocultos fuera de Pro/Total %s'%vis)
        chk(not ev("!!SCREENS.seguridad&&uxVis('seguridad')"),nom+': Portero y seguridad apagado hasta que se prenda')
        ev("go('modulos')");pg.wait_for_timeout(900)
        chk(pg.locator('#vbf-plan .vbf-pl').count()==4 and pg.locator('#vbf-pro').count()==1,nom+': Módulos con los 4 planes y los módulos Pro/Total')
        if not pro:
            pg.click('#vbf-plan .vbf-pl[data-p="pro"]');pg.wait_for_timeout(900)
            chk(ev("uxVis('estudio')&&uxVis('finanzas')"),nom+': vista previa Pro muestra Estudio y Finanzas')
            pg.click('#vbf-plan .vbf-pl[data-p="%s"]'%('esencial' if plan=='VB Base' else 'mayorista'));pg.wait_for_timeout(700)
            chk(not ev("uxVis('estudio')"),nom+': volviendo a su plan se ocultan')
        else:
            sw=pg.locator('#vbf-pro [data-act=vbfPortero]')
            chk(sw.count()==1,nom+': interruptor de Portero y seguridad (opcional)')
            sw.click();pg.wait_for_timeout(700);chk(ev("uxVis('seguridad')"),nom+': portero prendido aparece en el menú')
            pg.locator('#vbf-pro [data-act=vbfPortero]').click();pg.wait_for_timeout(500)
        chk(ev("!!document.querySelector('#vbf-plan')")and not ev("document.documentElement.classList.contains('vbf-noia')")==(False),nom+': asistente IA sólo en Total (oculto)')
        ev("go('config')");pg.wait_for_timeout(900)
        chk(pg.locator('#view.cfg2 .vbf-head h1').count()==1,nom+': Configuración con el título arriba y secciones a la izquierda')
        pg.click('[data-sec="g:Funciones"]');pg.wait_for_timeout(500)
        chk(pg.locator('#vbf-fx .vbf-row').count()>=5 and pg.locator('#vbf-fx').is_visible(),nom+': sección Funciones con interruptores')
        chk(pg.locator('#vbr-card').count()==1,nom+': tarjeta «Rubro de la demo»')
        pg.click('#vbf-fx [data-k="fiado"]');pg.wait_for_timeout(600)
        chk(ev("S.cfg.fx.fiado===false&&S.audit.some(a=>a.action==='FUNCION_APAGADA')"),nom+': fiado apagado y en Auditoría')
        ev("go('vender')");pg.wait_for_timeout(900)
        chk(ev("[...document.querySelectorAll('[data-m=fiado]')].every(e=>!e.offsetParent)"),nom+': sin fiado no aparece la tecla Cta. cte.')
        ev("A.fpay({dataset:{m:'fiado'}})");chk(ev("pos.method")!='fiado',nom+': no se puede elegir fiado')
        ev("go('config')");pg.wait_for_timeout(500);pg.click('[data-sec="g:Funciones"]');pg.wait_for_timeout(300);pg.click('#vbf-fx [data-k="fiado"]');pg.wait_for_timeout(500)
        chk(ev("vbFiadoOn()"),nom+': fiado prendido de nuevo')
        on0=ev("!!(S.payadj&&S.payadj.on)");pg.click('#vbf-fx [data-k="payadj"]');pg.wait_for_timeout(500)
        chk(ev("!!(S.payadj&&S.payadj.on)")!=on0,nom+': recargos y descuentos se prenden y apagan')
        pg.click('#vbf-fx [data-k="payadj"]');pg.wait_for_timeout(400)
        # recorrer todo el menú sin errores
        ids=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
        for i in ids:
            ev(f"go('{i}')");pg.wait_for_timeout(350)
        chk(not errs,nom+': %d pantallas sin errores de JavaScript %s'%(len(ids),errs[:2]))
        # celular
        pg.set_viewport_size({'width':390,'height':844});ev("go('config')");pg.wait_for_timeout(800)
        chk(ev("document.documentElement.scrollWidth-innerWidth")<=2,nom+': Configuración en el celular sin desbordes')
        ev("vbRubroElegir()");pg.wait_for_timeout(400)
        chk(ev("document.querySelector('#vbr-ov .vbr-box').scrollWidth<=innerWidth"),nom+': elegir rubro en el celular')
        pg.screenshot(path=f'/tmp/rd/t-{nom}-cel-rubro.png');ev("document.querySelector('#vbr-ov [data-x]').click()")
        ctx.close()
    b.close()
print('\n%d/%d'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
