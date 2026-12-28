# V27.81 · Capa SALUD Y ESTÉTICA en la fuente única: arranca en el turnero, acceso por el logo, pantallas de turnos, turno reservado
# en la web (a confirmar → confirmado → en el local → atendiendo → cobro en Vender con propina → atendido, sello del Club, servicios
# sin descontar stock), los 5 rubros con su acento, push ausente, sin el naranja #FF841A, celular 390 px y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/sal-out salud  y servir /tmp/sal-out/salud por http
# Uso: python3 fuente/pruebas/sal1.py [http://127.0.0.1:8794/index.html]
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8794/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
os.makedirs('/tmp/sal',exist_ok=True)
SCR=['bchoy','bcagenda','bcficha','bcdia','bccrm','bcins','bcgift','bcbarb','bcrank','bcstock','bcmkt']
NARANJA='rgb(255, 132, 26)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    # ---- 1) arranca en el turnero; doble clic en el logo abre el acceso ----
    pg.goto(URL);pg.wait_for_timeout(2800)
    # V27.85 · sin ?rubro= abre el selector de rubro; con ?rubro=tatuajes la web ya es del estudio de tatuajes
    if '?rubro=' not in URL:
        chk(ev("!!document.getElementById('vbr-ov')"),'sin ?rubro= se elige el tipo de local al abrir')
        pg.locator('#vbr-ov .vbr-it[data-k=barberia]').click();pg.wait_for_timeout(1500)
    if ev("!!document.getElementById('vbg-ov')"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(400)
    fr=pg.frame_locator('#pubframe')
    txt=fr.locator('body').inner_text()
    chk(ev("!!document.getElementById('pubframe')") and ('turno' in txt.lower()),'arranca en la web pública con el turnero')
    chk(fr.locator('#team').count()==1,'la web tiene «Acceso del equipo»')
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Recepción' in qs and 'Encargad' in qs,'recepción y encargado se eligen con un toque')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    chk(ev("curScreen")=='inicio' and ev("user&&user.role")=='admin','al entrar se abre el Resumen')
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
    chk('push' not in side and not ev("scrOk('push')"),'sin notificaciones push (no es rubro gastronómico)')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    chk('menuadmin' in side and 'legal' in side,'«Menú y web» con Menú público y Legales')
    bad=[]
    for k in SCR:
        ev("k=>go(k)",k);pg.wait_for_timeout(350)
        if ev("curScreen")!=k or 'Módulo apagado' in ev("document.getElementById('view').innerText"): bad.append(k)
    chk(not bad,'las %d pantallas de turnos abren %s'%(len(SCR),bad))
    grp=ev("Object.values(UX_GROUPS).flatMap(g=>(g.items||[]).map(i=>i[0]))")
    chk(all(k in side or k in grp for k in SCR),'las pantallas de turnos están en la barra lateral o como pestaña de su módulo (V28.7)')
    # ---- 2) turno reservado en la web → atendido y cobrado ----
    r=ev("""(()=>{const c=BC_API.ctx();const br=c.brs[0].id;const sv=c.svcs[0].id;const D=BC_API.days();let day='',sl=null;for(const d of D.slice(1)){const L=BC_API.slots(br,'',d.k,[sv]);if(L.length){day=d.k;sl=L[0];break;}}
      if(!sl)return {err:'sin horarios'};const o=BC_API.book({br,svcs:[sv],name:'Prueba Ejemplo',tel:'3874000099',day,t:sl.t});if(!o.ok)return {err:o.msg};
      const t=G().turnos.find(x=>x.n===o.n);return {ok:1,id:t.id,st:t.st,sv}})()""")
    chk(r.get('ok') and r['st']=='pend','turno reservado desde el turnero web: entra a la agenda «a confirmar» %s'%(r.get('err') or ''))
    if r.get('ok'):
        st=ev("""(id=>{const t=bcTur(id);t.day=dkey(now());const out=[];['conf','llego','atend'].forEach(v=>{A.bcSt({dataset:{id,v}});out.push(bcTur(id).st);});return out})""",r['id'])
        chk(st==['conf','llego','atend'],'confirmado → en el local → atendiendo (%s)'%st)
        ev("id=>A.bcCobrar({dataset:{id}})",r['id']);pg.wait_for_timeout(500)
        pg.fill('#bc-tip','1500') if pg.locator('#bc-tip').count() else None
        pg.locator('.ov button',has_text='Pasar a Vender').first.click();pg.wait_for_timeout(1200)
        pg.keyboard.press('Escape');pg.wait_for_timeout(300)
        c=ev("""(r=>{if(!pos.bcSrc)return {err:'el turno no llegó a Vender'};const p=prod(r.sv),s0=p.stock;const n=S.sales.length;const o=commitSale('efectivo',false,'local',pos.lines,{});if(o&&o.err)return {err:o.err};
          const s=S.sales[S.sales.length-1];return {n:S.sales.length-n,st:bcTur(r.id).st,tip:s.bc&&s.bc.tip,barb:s.bc&&s.bc.barb,stk:prod(r.sv).stock===s0}})""",r)
        chk(not c.get('err') and c['n']==1 and c['st']=='hecho' and c['barb'],'cobro en Vender: venta con el profesional, turno «atendido» %s'%(c.get('err') or ''))
        if not c.get('err'): chk(c['tip']>0 and c['stk'],'la propina queda para el profesional y el servicio no descuenta stock')
    # ---- 3) los 5 rubros: cada uno con su acento, sin el naranja del núcleo ----
    ACC={'barberia':'','peluqueria':'#c026d3','estetica':'#0d9488','unas':'','tatuajes':''}
    for k in ['barberia','peluqueria','estetica','unas','tatuajes']:
        ev("go('bchoy')");pg.wait_for_timeout(300)
        ok=ev("""(k=>{const s=document.querySelector('#view .bcr-sel');if(!s)return 'sin selector';s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}));return bcRub()})""",k)
        pg.wait_for_timeout(500);ev("go('bcagenda')");pg.wait_for_timeout(500)
        na=ev("""(N=>{let n=0;document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.ux-pos-btn,#view button').forEach(e=>{const cs=getComputedStyle(e);[cs.backgroundColor,cs.color].forEach(c=>{if(c===N)n++;});});
          return {n,acc:getComputedStyle(document.documentElement).getPropertyValue('--sal-acc').trim(),svc:BC_API.ctx().svcs.length}})""",NARANJA)
        chk(ok==k and na['n']==0 and na['svc']>=4 and (not ACC[k] or na['acc'].lower()==ACC[k]),'rubro %s: servicios propios y acento %s sin naranja'%(k,na['acc']))
    for th in ('dark','light'):
        ev("t=>{try{localStorage.setItem('rave.theme',t);localStorage.setItem('rave.tema',t);}catch(e){};document.documentElement.dataset.theme=t;if(typeof themeApply==='function')themeApply();}",th)
        ev("go('bcagenda')");pg.wait_for_timeout(700)
        na=ev("""(N=>{const out=[];document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.ux-pos-btn,#view button,#view a,.ux-tabs a.on,#top *').forEach(e=>{const cs=getComputedStyle(e);
           [cs.backgroundColor,cs.color,cs.borderTopColor].forEach(c=>{if(c===N)out.push(e.tagName);});});return {n:out.length,css:[...document.querySelectorAll('style')].filter(s=>/#ff841a/i.test(s.textContent)).length,acc:getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()}})""",NARANJA)
        chk(na['n']==0 and na['css']==0,'tema %s: acento del rubro (%s) y ningún naranja #FF841A %s'%(th,na['acc'],na if na['n'] or na['css'] else ''))
    # ---- 4) celular 390 px sin desbordes ----
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(500)
    over=[]
    for k in SCR+['inicio','vender','caja']:
        ev("k=>go(k)",k);pg.wait_for_timeout(450)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('%s:%d'%(k,w))
    chk(not over,'celular 390 px: sin desbordes horizontales %s'%over)
    pg.screenshot(path='/tmp/sal/cel.png')
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
