# V27.82 · Capa SERVICIOS · TALLER + LUBRICENTRO: selector de rubro al abrir, web con turnos y seguimiento (aprobar el presupuesto desde la web),
# acceso por el logo, turno web → confirmado → llegó → orden de trabajo → presupuesto → aprobado → listo → cobro en Vender con stock y garantía;
# service de lubricentro con aceite por litro y filtros → cobro → próximo service (km y fecha) y recordatorio; combo de service que descuenta
# cada componente; mecánico sin precios; sin naranja, sin push, celular 390 px y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/serv/b taller  y servir por http
# Uso: python3 fuente/pruebas/tal1.py [http://127.0.0.1:8861/b/taller/index.html]
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8861/b/taller/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
os.makedirs('/tmp/serv',exist_ok=True)
SCR=['srvot','srvturnos','srvlub','srvbien','srvgar','srvrec','srvcom','srvamb']
NARANJA='rgb(255, 132, 26)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    ctx.on('page',lambda x:x.close())
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    its=ev("[...document.querySelectorAll('#vbr-ov .vbr-it b')].map(b=>b.innerText)")
    chk(its==['Taller mecánico','Lubricentro','Taller + lubricentro','Gomería'],'al abrir pide el rubro (%s)'%its)
    pg.locator('#vbr-ov .vbr-it[data-k=mix]').click();pg.wait_for_timeout(1500)
    chk(ev("S.cfg.srvSub")=='mix','elegir «Taller + lubricentro» arma la demo')
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    ev("window.open=()=>null;openExternal=u=>{window.__ext=(window.__ext||[]).concat([u]);}")
    fr=pg.frame_locator('#pubframe')
    chk(fr.locator('#seguimiento').count()==1 and fr.locator('#turnos').count()==1 and fr.locator('#tienda .card').count()>10,'web del taller: seguimiento, turnos online, servicios y tienda')
    # ---- web: pedir turno con horarios libres ----
    n0=ev("S.srv.web.filter(x=>x.st==='pend').length")
    fr.locator('#tu-s').select_option('mo-aceite')
    for i in range(4):
        if fr.locator('#tu-h button').count():break
        fr.locator('#tu-d').select_option(index=i+1)
    fr.locator('#tu-h button').first.click()
    fr.locator('#tu-p').fill('AC 987 ZZ');fr.locator('#tu-a').fill('Peugeot 208 2023');fr.locator('#tu-n').fill('Cliente Web Ejemplo');fr.locator('#tu-w').fill('3874009988')
    fr.locator('[data-a=turno]').click();pg.wait_for_timeout(400)
    chk('Listo' in fr.locator('#tu-r').inner_text() and ev("S.srv.web.filter(x=>x.st==='pend').length")==n0+1,'turno pedido desde la web (sólo horarios libres) queda «para confirmar»')
    # ---- web: seguimiento y aprobación del presupuesto ----
    o=ev("(()=>{const o=S.srv.ot.find(x=>x.st==='presu'&&x.items.length);const c=S.customers.find(z=>z.id===o.cust);return {id:o.id,n:o.n,w:String(c.wa).replace(/\\D/g,'').slice(-4)}})()")
    fr.locator('#tk-n').fill(str(o['n']));fr.locator('#tk-w').fill('0000');fr.locator('[data-a=track]').click();pg.wait_for_timeout(200)
    chk('no coinciden' in fr.locator('#tk-r').inner_text(),'el seguimiento pide los últimos 4 del WhatsApp correctos')
    fr.locator('#tk-w').fill(o['w']);fr.locator('[data-a=track]').click();pg.wait_for_timeout(300)
    t=fr.locator('#tk-r').inner_text()
    chk('Presupuesto enviado' in t and 'Total' in t,'seguimiento web: estado, circuito y presupuesto')
    fr.locator('[data-a=aprobar]').click();pg.wait_for_timeout(400)
    chk(ev("id=>{const o=S.srv.ot.find(x=>x.id===id);return o.st==='aprob'&&o.aprob&&/Web/.test(o.aprob.por)}",o['id']),'el cliente aprueba el presupuesto desde la web')
    # ---- acceso ----
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Jefe de taller' in qs and 'Recepción' in qs and 'Mecánico' in qs,'jefe de taller, recepción y mecánico se eligen con un toque')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    chk(ev("user&&user.role")=='admin','entra el administrador sin clave')
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
    chk('push' not in side and not ev("scrOk('push')"),'sin notificaciones push')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    chk('menuadmin' in side and 'legal' in side and 'vender' in side and 'caja' in side,'«Menú y web» con Menú público y Legales, Vender y Caja del núcleo')
    chk(all(k in side for k in SCR),'pantallas del taller en la barra lateral (%s)'%[k for k in SCR if k not in side])
    bad=[]
    for k in SCR:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("curScreen")!=k or 'Módulo apagado' in ev("document.getElementById('view').innerText"): bad.append(k)
    chk(not bad,'las %d pantallas abren %s'%(len(SCR),bad))
    # ---- turno web → confirmado → llegó → orden de trabajo ----
    ev("go('srvturnos')");pg.wait_for_timeout(300)
    wid=ev("S.srv.web.find(x=>x.st==='pend'&&x.pat==='AC 987 ZZ').id")
    pg.locator('[data-act=srvWebOk][data-id="%s"]'%wid).click();pg.wait_for_timeout(400)
    tr=ev("id=>{const x=S.srv.web.find(y=>y.id===id);const t=S.srv.turnos.find(z=>z.id===x.turno);const b=S.srv.bienes.find(z=>z.id===t.bien);return {st:t.st,pat:b.pat,c:!!S.customers.find(c=>c.id===t.cust),wa:(window.__ext||[]).length}}",wid)
    chk(tr['st']=='conf' and tr['pat']=='AC 987 ZZ' and tr['c'] and tr['wa']>=1,'confirmar el pedido web crea cliente, vehículo y turno y abre el WhatsApp')
    tid=ev("id=>S.srv.web.find(y=>y.id===id).turno",wid)
    ev("id=>A.srvTurno({dataset:{id}})",tid);pg.wait_for_timeout(300)
    pg.locator('.ov [data-x=llego]').click();pg.wait_for_timeout(500)
    oid=ev("id=>S.srv.turnos.find(t=>t.id===id).ot",tid)
    chk(oid and pg.locator('.ov').count()>0,'«Llegó» abre la orden de trabajo del turno')
    # diagnóstico y presupuesto con repuesto y mano de obra
    pg.fill('#ot-d','Pastillas gastadas al 90 %. Se cambian.');pg.locator('.ov [data-srv=next]').click();pg.wait_for_timeout(300)
    pg.locator('.ov [data-srvt=presu]').click();pg.wait_for_timeout(300)
    pg.select_option('#ot-i','re-past');pg.fill('#ot-q','1');pg.locator('.ov [data-srv=add]').click();pg.wait_for_timeout(300)
    pg.select_option('#ot-i','mo-frenos');pg.locator('.ov [data-srv=add]').click();pg.wait_for_timeout(300)
    pg.locator('.ov [data-act=srvWa][data-k=presu]').click();pg.wait_for_timeout(300)
    from urllib.parse import unquote
    chk(ev("id=>S.srv.ot.find(o=>o.id===id).st",oid)=='presu' and 'APRUEBO' in unquote(ev("(window.__ext||[]).slice(-1)[0]") or ''),'presupuesto con repuesto y mano de obra enviado por WhatsApp')
    ev("id=>A.srvOt({dataset:{id,tab:'presu'}})",oid);pg.wait_for_timeout(300)
    pg.locator('.ov [data-srv=aprob]').click();pg.wait_for_timeout(300)
    for _ in range(3):
        ev("id=>A.srvOt({dataset:{id,tab:'det'}})",oid);pg.wait_for_timeout(200);ev("document.querySelectorAll('.ot-qa').forEach(x=>x.checked=true)");pg.locator('.ov [data-srv=next]').click();pg.wait_for_timeout(250)
    chk(ev("id=>S.srv.ot.find(o=>o.id===id).st",oid)=='listo','aprobado → en reparación → control de calidad (con sus pruebas) → listo')
    ev("id=>A.srvOt({dataset:{id,tab:'det'}})",oid);pg.wait_for_timeout(200)
    pg.locator('.ov [data-srv=crono]').click();pg.wait_for_timeout(300);pg.locator('.ov [data-srv=crono]').click();pg.wait_for_timeout(300)
    chk(ev("id=>{const o=S.srv.ot.find(o=>o.id===id);return (o.tiempo||[]).length===1&&o.tiempo[0].fin>0&&Object.keys(o.qa||{}).length===5}",oid),'cronómetro de trabajo y control de calidad registrados en la orden')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    s0=ev("prod('re-past').stock");mo0=ev("prod('mo-frenos').stock")
    ev("id=>A.srvOt({dataset:{id,tab:'ent'}})",oid);pg.wait_for_timeout(300)
    pg.locator('.ov [data-srv=cobrar]').click();pg.wait_for_timeout(1200);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    c=ev("""(id=>{if(!pos.srvSrc)return {err:'la orden no llegó a Vender'};const n=S.sales.length;const r=commitSale('efectivo',false,'local',pos.lines,{});if(r&&r.err)return {err:r.err};
      const o=S.srv.ot.find(x=>x.id===id);return {n:S.sales.length-n,st:o.st,pag:o.pagado,gar:S.srv.gar.filter(g=>g.ot===id).length,stk:prod('re-past').stock,mo:prod('mo-frenos').stock}})""",oid)
    ev("pos.lines=[];pos.cust=''")
    chk(not c.get('err') and c['n']==1 and c['st']=='entregado' and c['pag'],'cobro en Vender: la orden queda entregada y cobrada %s'%(c.get('err') or ''))
    chk(c.get('stk')==s0-1 and c.get('mo')==mo0 and c.get('gar',0)>=1,'descuenta el repuesto del stock (no la mano de obra) y crea la garantía (%s)'%c)
    # ---- lubricentro: service rápido con aceite por litro y filtros ----
    bv=ev("(()=>{const b=S.srv.bienes.find(x=>x.km>0);return {id:b.id,km:b.km}})()")
    l0=ev("prod('lu-10w40-l').stock");f0=ev("prod('fi-aire').stock")
    ev("id=>A.srvLubNuevo({dataset:{bien:id}})",bv['id']);pg.wait_for_timeout(300)
    pg.fill('#lb-km',str(bv['km']+5000));pg.select_option('#lb-a','lu-10w40-l');pg.fill('#lb-l','3,5')
    pg.locator('.lb-f[value="fi-aire"]').check();pg.locator('.ov button',has_text='Armar y cobrar').click();pg.wait_for_timeout(1200);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    l=ev("""(r=>{if(!pos.srvSrc)return {err:'no llegó a Vender'};const res=commitSale('efectivo',false,'local',pos.lines,{});if(res&&res.err)return {err:res.err};const b=S.srv.bienes.find(x=>x.id===r.id);
      const lr=S.srv.lub.filter(x=>x.bien===r.id).slice(-1)[0];return {lt:prod('lu-10w40-l').stock,fa:prod('fi-aire').stock,km:b.km,prox:b.prox,lub:lr&&{litros:lr.litros,proxKm:lr.proxKm,fil:lr.filtros.length}}})""",bv)
    chk(not l.get('err') and abs(l['lt']-(l0-3.5))<0.001 and l['fa']==f0-1,'lubricentro: vende 3,5 L de aceite suelto y el filtro, y descuenta el stock (%s)'%{k:l.get(k) for k in ('lt','fa','err')})
    chk(l.get('km')==bv['km']+5000 and l['prox'] and l['prox']['km']==bv['km']+5000+7500 and l['prox']['f'] and l['lub'] and l['lub']['litros']==3.5,'próximo service por km (+7.500 semisintético) y fecha, con la ficha de lo usado (%s)'%l.get('prox'))
    ev("go('srvlub')");pg.wait_for_timeout(300)
    chk(pg.locator('#view [data-act=srvWaX]').count()>0,'recordatorios del próximo service por WhatsApp')
    ev("id=>A.srvBien({dataset:{id}})",bv['id']);pg.wait_for_timeout(300)
    chk('Ficha de lo usado' in pg.locator('.ov').last.inner_text() and '10W40' in pg.locator('.ov').last.inner_text(),'historial del vehículo con services y ficha de lo usado')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    # ---- combo de service y venta por litro en Vender ----
    k=ev("""(()=>{const a=prod('lu-15w40-l').stock,f=prod('fi-aceite').stock,m=prod('mo-aceite').stock,s=prod('lu-5w30-l').stock;const P=prod('cb-basico'),Q=prod('lu-5w30-l');
      const r=commitSale('efectivo',false,'local',[{pid:P.id,name:P.name,rubro:P.rubro,qty:1,price:P.price,cost:0,unit:'u',list:P.price},{pid:Q.id,name:Q.name,rubro:Q.rubro,qty:1.5,price:Q.price,cost:Q.cost,unit:'l',list:Q.price}],{});
      return {err:r&&r.err,a:a-prod('lu-15w40-l').stock,f:f-prod('fi-aceite').stock,m:m-prod('mo-aceite').stock,s:Math.round((s-prod('lu-5w30-l').stock)*100)/100}})()""")
    chk(not k.get('err') and k['a']==4 and k['f']==1 and k['m']==0 and k['s']==1.5,'combo de service descuenta 4 L y el filtro (no la mano de obra) y el aceite suelto se vende por litro (%s)'%k)
    # ---- mecánico sin precios ----
    def entrar(uid):
        ev("typeof A.logout==='function'&&A.logout()");pg.wait_for_timeout(800)
        ev("RAVE_API.openPanel()");pg.wait_for_timeout(800)
        ev("u=>document.querySelector('#login .lg-qs button[data-lgu=\"'+u+'\"]').click()",uid);pg.wait_for_timeout(1500)
    entrar('us-tec')
    v=ev("(()=>{go('srvot');return {u:user&&user.role,scr:curScreen,th:[...document.querySelectorAll('#view th')].map(t=>t.innerText)}})()")
    chk(v['u']=='tecnico' and v['scr']=='srvot' and 'Total' not in v['th'],'el mecánico entra a las órdenes y no ve precios (%s)'%v)
    entrar(ev("S.users.find(u=>u.role==='admin').id"))
    # ---- acento y naranja ----
    for th in ('dark','light'):
        ev("t=>{try{localStorage.setItem('rave.theme',t);localStorage.setItem('rave.tema',t);}catch(e){};document.documentElement.dataset.theme=t;if(typeof themeApply==='function')themeApply();}",th)
        ev("go('srvot')");pg.wait_for_timeout(700)
        na=ev("""(N=>{const out=[];document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.ux-pos-btn,#view button,#view a,.ux-tabs a.on,#top *').forEach(e=>{const cs=getComputedStyle(e);
           [cs.backgroundColor,cs.color,cs.borderTopColor].forEach(c=>{if(c===N)out.push(e.tagName);});});return {n:out.length,css:[...document.querySelectorAll('style')].filter(s=>/#ff841a/i.test(s.textContent)).length,acc:getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()}})""",NARANJA)
        chk(na['n']==0 and na['css']==0,'tema %s: acento azul del taller y ningún naranja #FF841A %s'%(th,na if na['n'] or na['css'] else ''))
    # ---- otros rubros ----
    for kk in ('mec','lub','gom'):
        ev("vbRubroElegir()");pg.wait_for_timeout(200);pg.locator('#vbr-ov .vbr-it[data-k=%s]'%kk).click();pg.wait_for_timeout(600)
        r=ev("(()=>({sub:S.cfg.srvSub,lub:scrOk('srvlub'),svc:SRV_API.ctx().svcs.map(s=>s.area)}))()")
        ok={'mec':(not r['lub']) and 'Lubricentro' not in r['svc'],'lub':r['lub'] and set(r['svc'])=={'Lubricentro'},'gom':'Gomería' in r['svc']}[kk]
        chk(r['sub']==kk and ok,'rubro %s: la web y el menú muestran lo suyo (%s)'%(kk,sorted(set(r['svc']))))
    # ---- celular 390 px ----
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(500)
    over=[]
    ev("vbRubroElegir()");pg.wait_for_timeout(200);pg.locator('#vbr-ov .vbr-it[data-k=mix]').click();pg.wait_for_timeout(600)
    for k in SCR+['inicio','vender','caja','clientes']:
        ev("k=>go(k)",k);pg.wait_for_timeout(450)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('%s:%d %s'%(k,w,ev("""(()=>{const o=[document.documentElement.scrollWidth,document.body.scrollWidth];document.querySelectorAll('body *').forEach(e=>{const cs=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+40&&cs.overflowX==='visible'&&e.clientWidth>0)o.push(e.tagName+'#'+e.id+'.'+String(e.className).slice(0,30)+':'+e.scrollWidth+'/'+e.clientWidth);});return o.slice(0,8).join(' ')})()""")))
    for tab in ('det','presu','ent','hist'):
        ev("([id,t])=>A.srvOt({dataset:{id,tab:t}})",[oid,tab]);pg.wait_for_timeout(300)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('ot-%s:%d'%(tab,w))
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    chk(not over,'celular 390 px: sin desbordes horizontales %s'%over)
    pg.screenshot(path='/tmp/serv/tal-cel.png')
    ev("location.hash='';typeof showPub==='function'&&showPub()");
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
