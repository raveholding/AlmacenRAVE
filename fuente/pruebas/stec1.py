# V27.82 · Capa SERVICIOS · SERVICIO TÉCNICO: selector de rubro al abrir, web con seguimiento por N.º de orden, acceso por el logo,
# recepción (cliente nuevo, equipo con serie, clave, accesorios, términos y comprobante) → diagnóstico → presupuesto → aprobación del cliente
# desde la web → en reparación → en prueba → listo (aviso) → cobro en Vender con stock y garantía → seguimiento web «Entregado» → reclamo de
# garantía; técnico sin precios; sin naranja, sin push, celular 390 px y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/serv/b serviciotecnico  y servir por http
# Uso: python3 fuente/pruebas/stec1.py (st1.py ya era la prueba de la tienda) [http://127.0.0.1:8861/b/serviciotecnico/index.html]
import sys,os
from urllib.parse import unquote
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8861/b/serviciotecnico/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
os.makedirs('/tmp/serv',exist_ok=True)
SCR=['srvot','srvbien','srvgar','srvrec','srvcom']
NARANJA='rgb(255, 132, 26)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    ctx.on('page',lambda x:x.close())
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    its=ev("[...document.querySelectorAll('#vbr-ov .vbr-it b')].map(b=>b.innerText)")
    chk(len(its)==5 and 'Electrodomésticos' in its and 'Celulares y tablets' in its and 'Computación' in its,'al abrir pide el rubro (%s)'%its)
    pg.locator('#vbr-ov .vbr-it[data-k=cel]').click();pg.wait_for_timeout(1500)
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    ev("window.open=()=>{window.__open=(window.__open||0)+1;return null};openExternal=u=>{window.__ext=(window.__ext||[]).concat([u]);}")
    fr=pg.frame_locator('#pubframe')
    areas=ev("[...new Set(SRV_API.ctx().svcs.map(s=>s.area))]")
    chk(fr.locator('#seguimiento').count()==1 and fr.locator('#turnos').count()==0 and areas==['Celulares y tablets'],'web del servicio técnico: seguimiento, servicios del rubro (%s) y tienda'%areas)
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Jefe técnico' in qs and 'Recepción' in qs and 'Técnico' in qs,'jefe técnico, recepción y técnico se eligen con un toque')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
    chk('push' not in side and not ev("scrOk('push')"),'sin notificaciones push')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    chk('menuadmin' in side and 'legal' in side and 'vender' in side,'«Menú y web» con Menú público y Legales')
    chk(all(k in side for k in SCR) and 'srvlub' not in side and 'srvturnos' not in side,'pantallas del servicio técnico en la barra lateral, sin lubricentro ni turnos del taller')
    bad=[]
    for k in SCR:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("curScreen")!=k: bad.append(k)
    chk(not bad,'las %d pantallas abren %s'%(len(SCR),bad))
    # ---- recepción ----
    ev("go('srvot')");pg.wait_for_timeout(300)
    pg.locator('#view [data-act=srvNueva]').click();pg.wait_for_timeout(400)
    pg.fill('#sn-n','Cliente Recepción Ejemplo');pg.fill('#sn-w','387 400-1122');pg.select_option('#sn-tipo','Celular');pg.fill('#sn-mar','Samsung Galaxy A34');pg.fill('#sn-ser','IMEI 3510000000')
    pg.fill('#sn-pass','Patrón en L');pg.fill('#sn-f','Pantalla rota, no da imagen');pg.locator('.sn-ck[value="Cargador"]').check()
    o0=ev("window.__open||0")
    pg.locator('.ov button',has_text='Crear orden').click();pg.wait_for_timeout(900)
    o=ev("(()=>{const o=S.srv.ot.slice(-1)[0];const b=S.srv.bienes.find(x=>x.id===o.bien);const c=S.customers.find(x=>x.id===o.cust);return {id:o.id,n:o.n,st:o.st,chk:o.chk,pass:o.pass,serie:b.serie,tipo:b.tipo,cli:c.name+' '+c.last}})()")
    chk(o['st']=='recibido' and o['chk']==['Cargador'] and o['pass']=='Patrón en L' and o['serie']=='IMEI 3510000000' and 'Recepción' in o['cli'],'recepción: cliente nuevo, equipo con serie, clave, accesorios y N.º de orden (%s)'%o)
    chk(ev("window.__open||0")>o0,'se imprime el comprobante de recepción con el N.º de orden')
    pg.fill('#ot-d','Display roto. Se cambia el módulo.');pg.locator('.ov [data-srv=next]').click();pg.wait_for_timeout(300)
    pg.locator('.ov [data-srvt=presu]').click();pg.wait_for_timeout(300)
    pg.select_option('#ot-i','rc-pant-a');pg.locator('.ov [data-srv=add]').click();pg.wait_for_timeout(250)
    pg.select_option('#ot-i','mo-pant');pg.locator('.ov [data-srv=add]').click();pg.wait_for_timeout(250)
    pg.locator('.ov [data-act=srvWa][data-k=presu]').click();pg.wait_for_timeout(300)
    chk(ev("id=>S.srv.ot.find(o=>o.id===id).st",o['id'])=='presu' and 'APRUEBO' in unquote(ev("(window.__ext||[]).slice(-1)[0]") or ''),'diagnóstico y presupuesto enviados por WhatsApp')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    # ---- el cliente aprueba desde la web ----
    ev("showPub&&showPub()") if ev("typeof showPub==='function'") else ev("RAVE_API&&location.assign('#')")
    r=ev("([n])=>SRV_API.track(n,'1122')",[o['n']])
    chk(r.get('ok') and r['st']=='presu' and r['total']>0 and len(r['items'])==2,'seguimiento por N.º de orden + últimos 4 del WhatsApp muestra el presupuesto')
    a=ev("([n])=>SRV_API.approve(n,'1122',true)",[o['n']])
    chk(a.get('ok') and ev("id=>S.srv.ot.find(o=>o.id===id).st",o['id'])=='aprob','el cliente aprueba el presupuesto desde el seguimiento web')
    for _ in range(3):
        ev("id=>A.srvOt({dataset:{id,tab:'det'}})",o['id']);pg.wait_for_timeout(200);pg.locator('.ov [data-srv=next]').click();pg.wait_for_timeout(250)
    chk(ev("id=>S.srv.ot.find(o=>o.id===id).st",o['id'])=='control','no pasa a «Listo» sin marcar las pruebas del equipo')
    ev("id=>A.srvOt({dataset:{id,tab:'det'}})",o['id']);pg.wait_for_timeout(200);ev("document.querySelectorAll('.ot-qa').forEach(x=>x.checked=true)");pg.locator('.ov [data-srv=next]').click();pg.wait_for_timeout(250)
    chk(ev("id=>S.srv.ot.find(o=>o.id===id).st",o['id'])=='listo','en reparación → en prueba → listo para retirar')
    ev("id=>A.srvOt({dataset:{id,tab:'ent'}})",o['id']);pg.wait_for_timeout(300)
    pg.locator('.ov [data-act=srvWa][data-k=listo]').click();pg.wait_for_timeout(300)
    chk('listo para retirar' in unquote(ev("(window.__ext||[]).slice(-1)[0]") or ''),'aviso de «listo para retirar» por WhatsApp')
    s0=ev("prod('rc-pant-a').stock")
    ev("id=>A.srvOt({dataset:{id,tab:'ent'}})",o['id']);pg.wait_for_timeout(300)
    pg.locator('.ov [data-srv=cobrar]').click();pg.wait_for_timeout(1200);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    c=ev("""(id=>{if(!pos.srvSrc)return {err:'no llegó a Vender'};const n=S.sales.length;const r=commitSale('efectivo',false,'local',pos.lines,{});if(r&&r.err)return {err:r.err};pos.lines=[];
      const o=S.srv.ot.find(x=>x.id===id);return {n:S.sales.length-n,st:o.st,gar:S.srv.gar.filter(g=>g.ot===id).map(g=>g.meses),stk:prod('rc-pant-a').stock}})""",o['id'])
    chk(not c.get('err') and c['n']==1 and c['st']=='entregado' and c['stk']==s0-1,'entrega y cobro en Vender: descuenta el repuesto %s'%(c.get('err') or ''))
    chk(sorted(c.get('gar',[]))==[3,6],'garantías de la pantalla (6 meses) y de la mano de obra (3 meses) %s'%c.get('gar'))
    r=ev("([n])=>SRV_API.track(n,'1122')",[o['n']])
    chk(r['st']=='entregado' and len(r['gar'])==2,'el seguimiento web muestra «Entregado» y la garantía')
    ev("go('srvgar')");pg.wait_for_timeout(300)
    gid=ev("id=>S.srv.gar.find(g=>g.ot===id).id",o['id'])
    ev("id=>A.srvReclamo({dataset:{id}})",gid);pg.wait_for_timeout(300);pg.fill('#rc-t','La pantalla parpadea');pg.locator('.ov button',has_text='Abrir orden de garantía').click();pg.wait_for_timeout(500)
    chk(ev("S.srv.ot.slice(-1)[0].falla").startswith('Garantía') and ev("id=>S.srv.gar.find(g=>g.id===id).reclamos.length",gid)==1,'el reclamo de garantía abre una orden nueva vinculada')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    ev("go('srvrec')");pg.wait_for_timeout(300)
    chk(pg.locator('#view [data-act=srvWaX]').count()>0,'recordatorios: listos sin retirar y presupuestos sin respuesta por WhatsApp')
    # ---- técnico sin precios ----
    def entrar(uid):
        ev("typeof A.logout==='function'&&A.logout()");pg.wait_for_timeout(800)
        ev("RAVE_API.openPanel()");pg.wait_for_timeout(800)
        ev("u=>document.querySelector('#login .lg-qs button[data-lgu=\"'+u+'\"]').click()",uid);pg.wait_for_timeout(1500)
    entrar('us-tec')
    v=ev("(()=>{go('srvot');return {u:user&&user.role,scr:curScreen,th:[...document.querySelectorAll('#view th')].map(t=>t.innerText)}})()")
    chk(v['u']=='tecnico' and v['scr']=='srvot' and not any('TOTAL' in t.upper() for t in v['th']),'el técnico entra a las órdenes y no ve precios')
    entrar(ev("S.users.find(u=>u.role==='admin').id"))
    for th in ('dark','light'):
        ev("t=>{try{localStorage.setItem('rave.theme',t);localStorage.setItem('rave.tema',t);}catch(e){};document.documentElement.dataset.theme=t;if(typeof themeApply==='function')themeApply();}",th)
        ev("go('srvot')");pg.wait_for_timeout(700)
        na=ev("""(N=>{const out=[];document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.ux-pos-btn,#view button,#view a,.ux-tabs a.on,#top *').forEach(e=>{const cs=getComputedStyle(e);
           [cs.backgroundColor,cs.color,cs.borderTopColor].forEach(c=>{if(c===N)out.push(e.tagName);});});return {n:out.length,css:[...document.querySelectorAll('style')].filter(s=>/#ff841a/i.test(s.textContent)).length}})""",NARANJA)
        chk(na['n']==0 and na['css']==0,'tema %s: acento violeta y ningún naranja #FF841A %s'%(th,na if na['n'] or na['css'] else ''))
    for kk,ar in (('pc','Computación'),('audio','Audio, TV y consolas'),('hog','Electrodomésticos'),('todo',None)):
        ev("vbRubroElegir()");pg.wait_for_timeout(200);pg.locator('#vbr-ov .vbr-it[data-k=%s]'%kk).click();pg.wait_for_timeout(600)
        a2=ev("[...new Set(SRV_API.ctx().svcs.map(s=>s.area))]")
        chk(ev("S.cfg.srvSub")==kk and (a2==[ar] if ar else len(a2)==4),'rubro %s: servicios del rubro (%s)'%(kk,a2))
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(500)
    over=[]
    for k in SCR+['inicio','vender','caja','clientes']:
        ev("k=>go(k)",k);pg.wait_for_timeout(450)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('%s:%d'%(k,w))
    for tab in ('det','presu','ent','hist'):
        ev("([id,t])=>A.srvOt({dataset:{id,tab:t}})",[o['id'],tab]);pg.wait_for_timeout(300)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('ot-%s:%d'%(tab,w))
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    ev("A.srvNueva()");pg.wait_for_timeout(300)
    w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
    if w>392: over.append('recepcion:%d'%w)
    chk(not over,'celular 390 px: sin desbordes horizontales %s'%over)
    pg.screenshot(path='/tmp/serv/st-cel.png')
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
