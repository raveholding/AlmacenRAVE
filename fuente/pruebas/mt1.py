# V29.16 · motivo obligatorio y detalle de tickets sin cobrar. Uso: python3 pruebas/mt1.py <carpeta> (demo con MTV=1)
import sys
from playwright.sync_api import sync_playwright
sys.argv=[sys.argv[0]]+sys.argv[1:];R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:300]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':800}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));E=g.evaluate
        def entra():
            g.goto(f'file://{R}/index.html#acceso');g.wait_for_timeout(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");g.wait_for_timeout(2600);cl()
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())");esp=g.wait_for_timeout
        PR="(()=>{const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!(x.variants||[]).length&&!x.serv);window._a=L[0].id;window._b=L[1].id;L[0].stock=L[1].stock=500})()"
        entra();E(PR);E("S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});go('vender')");esp(500);cl()
        add=lambda i:(E("i=>A.padd({dataset:{id:window[i]}})",i),esp(200));ok=lambda:(g.locator('#modal-root [data-m=ok]').last.click(),esp(250));D=lambda:E("CTL.datos(0)");pon=lambda t:g.locator('.mt-o',has_text=t).last.click()
        add('_a');add('_b');E("A.pclear()");esp(150);ok();chk('obligatorio' in g.locator('.merr').last.inner_text() and E("pos.lines.length")==2,'sin motivo no borra');pon('Otro');ok();chk(E("pos.lines.length")==2,'«Otro» exige escribir');g.screenshot(path=f'/tmp/mt_a{w}.png');pon('No le alcanzó');ok();x=D()
        chk(E("pos.lines.length")==0 and len(x['sin'])==1 and x['sin'][0]['mot']=='No le alcanzó la plata' and len(x['sin'][0]['q'])==1,'borra con el motivo',x['sin'])
        add('_a');E("A.prm({dataset:{i:0}})");esp(150);g.locator('#modal-root [data-m=x]').last.click();chk(E("pos.lines.length")==1,'cancelar deja el producto');E("A.prm({dataset:{i:0}})");esp(150);pon('Me equivoqué');ok();x=D();chk(E("pos.lines.length")==0 and len(x['sin'])==2 and x['sin'][0]['mot']=='Me equivoqué al marcar','quitar el último producto pide motivo',x['sin'])
        add('_a');add('_b');E("A.prm({dataset:{i:0}})");esp(150);chk(g.locator('.mt-w').count()==0 and E("pos.lines.length")==1,'con más productos no molesta');E("commitSale('efectivo',false,'',pos.lines,{});pos.lines=[];posCart()");esp(200);x=D();chk(len(x['cor'])==1 and len(x['sin'])==2,'corregido y cobrado')
        add('_a');E("A.giHold()");esp(200);cl();E("A.giHoldDrop({dataset:{id:S.holds[S.holds.length-1].id}})");esp(200);ok();esp(600);chk(g.locator('.mt-w[data-falta]').count()==1 and g.locator('.mt-w [data-m=x]').count()==0,'descartar una pausa: pregunta y no se puede cancelar');pon('Se cobró en otro');ok()
        add('_b');E("save()");esp(900);g.goto('about:blank');entra();E("CTL_X.falta()");esp(300);t=g.locator('.mt-w').last.inner_text() if g.locator('.mt-w').count() else '';chk('Quedó un ticket sin cobrar' in t,'se cerró el sistema: pregunta al volver a entrar',t);E("document.querySelector('.mt-w').remove();CTL_X.falta()");esp(200);chk(g.locator('.mt-w').count()==1,'si la cierran, vuelve a preguntar');g.screenshot(path=f'/tmp/mt_b{w}.png');pon('Era una prueba');ok();E("CTL_X.falta()");esp(200);chk(g.locator('.mt-w').count()==0 and all(k['mot'] for k in D()['sin']),'contestado: no pregunta más')
        E("go('control')");esp(600);v=g.inner_text('#view');chk('No le alcanzó la plata' in v and 'Corregidos y cobrados' in v,'la lista muestra el motivo');chk(E("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');g.screenshot(path=f'/tmp/mt_c{w}.png',full_page=True)
        i=[k for k in D()['sin'] if k['mot'].startswith('Me equiv')][0]['id'];E("i=>A.ctlVer({dataset:{id:i}})",i);esp(300);t=g.locator('.dlg').last.inner_text();import re
        chk(re.search(r'a las \d\d:\d\d:\d\d',t) and 'Quitó del ticket' in t and 'Paso a paso' in t and 'Me equivoqué al marcar' in t and 'cerca de esa hora' in t,'detalle con hora, pasos y motivo',t);chk('mismo producto' not in t or 'venta' in t,'ventas cercanas');g.screenshot(path=f'/tmp/mt_d{w}.png');cl()
        E("i=>A.ctlVer({dataset:{id:i}})",D()['cor'][0]['id']);esp(200);chk('Se cobró' in g.locator('.dlg').last.inner_text(),'detalle del corregido');cl();chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er)
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
