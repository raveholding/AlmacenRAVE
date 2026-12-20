# V27.78 · Capa GIMNASIO en la fuente única: rubro al abrir, web pública, acceso por el logo, pantallas del gimnasio,
# cuota cobrada en Vender que extiende el vencimiento, control de acceso, reservas de clase, canchas online, torneos y sin errores de JavaScript.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/gym-out gimnasio   y servir /tmp/gym-out/gimnasio por http
# Uso: python3 fuente/pruebas/gym1.py [http://127.0.0.1:8765/index.html]
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
G_ALL=['ginicio','gdash','gacceso','gsocios','gplanes','gcred','gcontacto','gclases','grutinas','grx','gwod','gmaq','gacad','gcanchas','gtorneos','glockers']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'TUNNEL' not in m.text and 'Failed to load resource' not in m.text else None)
    # ---- 1) abre en la web con la elección de rubro ----
    pg.goto(URL);pg.wait_for_timeout(2500)
    chk(pg.locator('#vbr-ov .vbr-it').count()==8,'al abrir pregunta el rubro (8 tipos de gimnasio)')
    chk(ev("location.hash")in('','#menu') and ev("!!document.getElementById('pubframe')"),'la demo arranca en la web pública (menú en el marco)')
    pg.locator('#vbr-ov .vbr-it[data-k=todo]').click();pg.wait_for_timeout(1500)
    chk(not ev("!!document.getElementById('vbr-ov')") and ev("S.gym.pro.vert")=='todo','elegido «Todos los módulos»: queda guardado')
    if ev("!!document.getElementById('vbg-ov')"):  # guía «Cómo probar la demo» (armado completo con armar-demos.sh)
        chk(True,'la guía «Cómo probar la demo» aparece después de elegir el rubro');pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(400)
    fr=pg.frame_locator('#pubframe')
    chk(fr.locator('#logo').count()==1 and fr.locator('#team').count()==1,'la web tiene logo y «Acceso del equipo»')
    chk(pg.frame_locator('#pubframe').locator('.vb2-rib').count()+pg.locator('.vb2-rib').count()>=1,'franja «doble clic en el logo» para entrar al sistema')
    fr.locator('#logo').dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    chk(pg.locator('.vbr-btn').count()>=1,'«Cambiar rubro» en el ingreso')
    chk(pg.locator('.lg-qs [data-lgu]',has_text='Entrenador').count()==1,'el usuario Entrenador se elige con un toque')
    pg.locator('.lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    chk(ev("curScreen")=='inicio','al entrar se abre el Resumen')
    chk(ev("!!document.getElementById('g-hoy')"),'el Resumen trae «Gimnasio hoy»')
    chk(ev("[...document.querySelectorAll('#qa-grid [data-qa]')].map(b=>b.dataset.qa).includes('gacceso')"),'«¿Qué querés hacer?» con Control de acceso')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    # ---- 2) todas las pantallas del gimnasio con «Todos los módulos» ----
    bad=[]
    for k in G_ALL:
        ev("k=>go(k)",k);pg.wait_for_timeout(350)
        if ev("curScreen")!=k or 'Módulo apagado' in ev("document.getElementById('view').innerText"): bad.append(k)
    chk(not bad,'las %d pantallas del gimnasio abren (sin redirección ni módulo apagado) %s'%(len(G_ALL),bad))
    side=ev("[...document.querySelectorAll('#side a[data-ux]')].map(a=>a.textContent.trim())")
    chk(any('Socios y acceso' in s for s in side) and any('Clases y entrenamiento' in s for s in side),'la barra lateral reparte el gimnasio en entradas (Socios y acceso, Clases y entrenamiento…)')
    # ---- 3) cuota: se cobra en Vender y extiende el vencimiento ----
    r=ev("""(()=>{const c=gMembers().find(x=>{const m=gm(x.id);return m&&!m.baja&&!m.freeze&&gPlan(m.plan)&&!gPlan(m.plan).days;});const m=gm(c.id),pl=gPlan(m.plan),before=m.due,n0=S.sales.length;
      const o=commitSale('efectivo',false,'local',[{pid:pl.pid,name:pl.name,rubro:'gm-memb',qty:1,price:prod(pl.pid).price,cost:0,list:prod(pl.pid).price,disc:0}],{custId:c.id});
      return {err:o&&o.err||'',before,after:gm(c.id).due,ventas:S.sales.length-n0,pay:(S.gym.pays||[]).some(x=>x.cust===c.id&&x.until===gm(c.id).due)}})()""")
    chk(not r['err'] and r['ventas']==1 and r['after']>r['before'] and r['pay'],'cobrar la cuota en Vender registra la venta y extiende el vencimiento (%s → %s)'%(r['before'],r['after']))
    e=ev("(()=>{const pl=S.gym.plans[0];const o=commitSale('efectivo',false,'local',[{pid:pl.pid,name:pl.name,rubro:'gm-memb',qty:1,price:prod(pl.pid).price,cost:0,list:prod(pl.pid).price,disc:0}],{});return o&&o.err||''})()")
    chk('socio' in e,'la cuota sin socio no se cobra: '+e)
    # ---- 4) control de acceso ----
    ok=ev("(()=>{const c=gActives().find(x=>gm(x.id).due>=gT()&&!gFrozen(gm(x.id)));const n=S.gym.acc.length;gRead(gCode(c));return {n:S.gym.acc.length-n,res:S.gym.acc[S.gym.acc.length-1].res}})()")
    chk(ok['n']==1 and ok['res']!='denied','acceso con el código del socio al día: entra (%s)'%ok['res'])
    den=ev("(()=>{const c=gMembers().find(x=>{const m=gm(x.id);return m&&!m.baja&&gDiff(m.due,gT())>(+S.gym.cfg.grace||0)+1&&!gFrozen(m);});if(!c)return 'sin vencido';gRead(c.dni);return S.gym.acc[S.gym.acc.length-1].res})()")
    chk(den=='denied','acceso con documento de un socio con la cuota vencida: no entra')
    # ---- 5) reservas de clase ----
    ev("go('gclases')");pg.wait_for_timeout(500)
    rs=ev("(()=>{const c=S.gym.classes.find(x=>{const nd=gNextDate(x.day);return S.gym.res.filter(r=>r.cid===x.id&&r.date===nd).length<x.cap;});const nd=gNextDate(c.day);const free=gActives().find(s=>!S.gym.res.some(r=>r.cid===c.id&&r.date===nd&&r.cust===s.id));const n=S.gym.res.length;"
            "const sel=document.createElement('select');sel.id='gr-m';sel.innerHTML='<option value=\"'+free.id+'\" selected>x</option>';document.body.appendChild(sel);A.gClsRes({dataset:{cid:c.id}});sel.remove();return S.gym.res.length-n+((S.gym.pro&&S.gym.pro.wl||[]).length?0:0)})()")
    chk(rs==1,'reservar un lugar en una clase con cupo')
    # ---- 6) canchas online desde la web ----
    pub=ev("(()=>{const s=pubSite();return !!(s.canchas&&s.canchas.courts&&s.canchas.courts.length)})()")
    chk(pub,'la web publica las canchas para reservar online')
    rq=ev("""(()=>{const s=pubSite().canchas;const p=S.gym.pro;const n=p.cres.length;let o=null;
      for(const c of s.courts){for(const d of s.days.slice(1)){const sl=(s.slots[c.id][d]||[]).find(x=>x[2]);if(sl){o={court:c.id,date:d,time:sl[0]};break;}}if(o)break;}
      const r=window.RAVE_API.courtReq(Object.assign({name:'Prueba (ejemplo)',tel:'3874000000'},o));return {ok:r&&r.ok,n:p.cres.length-n}})()""")
    chk(rq['ok'] and rq['n']==1,'pedido de turno de cancha desde la web: entra a «Pedidos online»')
    # ---- 7) torneos y página pública ----
    ev("go('gtorneos')");pg.wait_for_timeout(500)
    chk(ev("(S.gym.pro.trn||[]).length")>=1 and 'Torneo' in ev("document.getElementById('view').innerText"),'Torneos con datos de ejemplo')
    tid=ev("S.gym.pro.trn[0].id");ev("id=>{location.hash='#torneo/'+id}",tid);pg.wait_for_timeout(1200)
    chk(ev("!!document.getElementById('tz-pub')") and 'Posiciones' in ev("document.getElementById('tz-pub').innerText") or 'Llaves' in ev("(document.getElementById('tz-pub')||{}).innerText||''"),'página pública del torneo (#torneo/…)')
    ev("location.hash='#panel/inicio'");pg.wait_for_timeout(800)
    # ---- 8) cambiar rubro en Configuración ----
    ev("$$('#modal-root .ov').forEach(o=>o.remove())");ev("go('config')");pg.wait_for_timeout(600)
    chk(pg.locator('#vbr-card [data-act=vbRubro]').count()==1 and pg.locator('#gpcfg').count()==1,'Configuración: «Rubro de la demo» y «Rubro y módulos» del gimnasio')
    pg.locator('#vbr-card [data-act=vbRubro]').click();pg.wait_for_timeout(400);pg.locator('#vbr-ov .vbr-it[data-k=box]').click();pg.wait_for_timeout(1500)
    chk(ev("S.gym.pro.vert")=='box' and ev("scrOk('gwod')") and not ev("scrOk('gcanchas')"),'cambiar a Box/CrossFit: aparece WOD y salen las canchas')
    # ---- 9) Vender ----
    ev("go('vender')");pg.wait_for_timeout(700)
    chk(pg.locator('#psearch').count()==1 and pg.locator('#view [data-act=padd]').count()>=5,'Vender con los productos del gimnasio (con foto de ejemplo)')
    n0=ev("pos.lines.length");pg.locator('#view [data-act=padd]').first.click();pg.wait_for_timeout(400)
    chk(ev("pos.lines.length")==n0+1 and ev("document.activeElement.dataset.fld")=='qty','tocar un producto lo carga y pasa a la cantidad (como todas las demos)')
    # ---- 10) app del socio: enlace de la ficha y enlace armado a mano (sin HTML ni javascript:) ----
    link=ev("gAppLink(gActives()[0])");nm=ev("gActives()[0].name")
    p2=b.new_page();p2.on('pageerror',lambda e:errs.append('socio: '+str(e)[:200]));p2.goto(URL.replace('index.html','')+'socio.html#'+link.split('#',1)[1]);p2.wait_for_timeout(1500)
    chk(nm in p2.evaluate("document.body.innerText"),'la app del socio abre con el enlace de su ficha (%s)'%nm)
    import json,base64
    X='<img src=x onerror="window.__x=1">';o={'b':X,'n':'Ana'+X,'c':'SG-1'+X,'p':X,'k':X,'ma':X,'sl':[X,[[X,5,X]]],'pay':['javascript:window.__x=2',X],'d':X,'st':['ok',X],'av':[],'cl':[[X,1,X]]}
    p2.goto(URL.replace('index.html','')+'socio.html#s='+base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('='));p2.wait_for_timeout(1200)
    chk(p2.evaluate("!window.__x&&!document.querySelector('[onerror]')&&![...document.querySelectorAll('a[href]')].some(a=>/^javascript/i.test(a.getAttribute('href')))"),'enlace armado a mano con HTML y javascript: no se ejecuta nada')
    p2.close()
    b.close()
print('\n'.join('JS: '+e for e in errs))
chk(not errs,'sin errores de JavaScript')
print('%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
