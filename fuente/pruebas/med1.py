# V27.82 · Capa MEDICINA (salud + medicina) en la fuente única: selector de rubro al abrir, arranca en el turnero web, acceso por el logo,
# pantallas clínicas, turno web → sala de espera → atención → historia clínica (evolución, odontograma) → cobro del copago con obra social
# en Vender → prestación a la cobertura y liquidación del profesional; 5 rubros con su acento, sin naranja, sin push, celular 390 px, sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/serv/b medicina  y servir por http
# Uso: python3 fuente/pruebas/med1.py [http://127.0.0.1:8861/b/medicina/index.html]
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8861/b/medicina/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
os.makedirs('/tmp/serv',exist_ok=True)
MD=['mddash','mdsala','mdvoz','mdhce','mdplan','mdcob','mdliq']
SCR=MD+['bchoy','bcagenda','bcdia','bccrm','bcins','bcrank','bcstock','bcmkt']
NARANJA='rgb(255, 132, 26)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    ctx.on('page',lambda x:x.close())  # ventanas de impresión
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    # ---- 1) selector de rubro al abrir ----
    its=ev("[...document.querySelectorAll('#vbr-ov .vbr-it b')].map(b=>b.innerText)")
    chk(len(its)==5 and 'Odontología' in its and 'Consultorio médico' in its and 'Centro médico multiprofesional' in its,'al abrir pide el rubro (%s)'%its)
    pg.locator('#vbr-ov .vbr-it',has_text='Odontología').click();pg.wait_for_timeout(1500)
    chk(ev("!document.getElementById('vbr-ov')&&bcRub()==='odonto'"),'elegir Odontología arma la demo odontológica')
    if ev("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    fr=pg.frame_locator('#pubframe');txt=fr.locator('body').inner_text()
    chk('turno' in txt.lower() and 'arber' not in txt,'arranca en la web de turnos del consultorio (sin textos de barbería)')
    chk(fr.locator('#team').count()==1,'la web tiene «Acceso del equipo»')
    fr.locator('header img').first.dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Recepción' in qs and ('Odontólogo' in qs or 'odontólogo' in qs.lower()),'recepción y profesional se eligen con un toque')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    chk(ev("user&&user.role")=='admin','entra el administrador sin clave')
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].flatMap(a=>UX_GROUPS[a.dataset.ux]?uxGroupItems(a.dataset.ux).map(x=>x[0]):[a.dataset.id])")  # las pestañas de cada entrada también cuentan
    chk('push' not in side and not ev("scrOk('push')"),'sin notificaciones push')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    chk('menuadmin' in side and 'legal' in side,'«Menú y web» con Menú público y Legales')
    chk(all(k in side for k in MD),'pantallas clínicas en la barra lateral (%s)'%[k for k in MD if k not in side])
    bad=[]
    for k in SCR:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("curScreen")!=k or 'Módulo apagado' in ev("document.getElementById('view').innerText"): bad.append(k)
    chk(not bad,'las %d pantallas abren %s'%(len(SCR),bad))
    # ---- 2) turno web → sala de espera → atención ----
    r=ev("""(()=>{const c=BC_API.ctx();const br=c.brs[0].id;const sv=c.svcs[2].id;const D=BC_API.days();let day='',sl=null;for(const d of D.slice(1)){const L=BC_API.slots(br,'',d.k,[sv]);if(L.length){day=d.k;sl=L[0];break;}}
      if(!sl)return {err:'sin horarios'};const o=BC_API.book({br,svcs:[sv],name:'Paciente Prueba',tel:'3874000099',day,t:sl.t});if(!o.ok)return {err:o.msg};
      const t=G().turnos.find(x=>x.n===o.n);return {ok:1,id:t.id,st:t.st,sv,cust:t.cust}})()""")
    chk(r.get('ok') and r['st']=='pend','turno pedido desde la web entra «a confirmar» %s'%(r.get('err') or ''))
    ev("id=>{const t=bcTur(id);t.day=dkey(now());}",r['id'])
    ev("go('mdsala')");pg.wait_for_timeout(400)
    chk('Paciente Prueba' in ev("document.getElementById('view').innerText"),'el turno de hoy aparece en la Sala de espera')
    st=ev("""(id=>{const out=[];['conf','llego','llam','atend'].forEach(v=>{A.bcSt({dataset:{id,v}});out.push(bcTur(id).st);});return out})""",r['id'])
    chk(st==['conf','llego','llam','atend'],'confirmado → en sala → llamado → en atención (%s)'%st)
    # ---- 3) historia clínica: cobertura, evolución firmada y odontograma ----
    cid=ev("id=>bcTur(id).cust",r['id'])
    chk(cid and ev("c=>!!S.customers.find(x=>x.id===c)",cid),'el paciente nuevo queda dado de alta al llegar a la sala')
    ev("c=>hceOpen(c,'res')",cid);pg.wait_for_timeout(400)
    pg.select_option('#hc-os','OSDE');pg.fill('#hc-al','Penicilina');pg.locator('[data-hc=saveRes]').click();pg.wait_for_timeout(400)
    pg.locator('[data-ht=ev]').click();pg.wait_for_timeout(300)
    pg.fill('#ev-m','Dolor en pieza 36');pg.fill('#ev-t','Caries oclusal profunda en 36. Se indica resina.');pg.locator('[data-hc=saveEv]').click();pg.wait_for_timeout(400)
    pg.locator('[data-ht=odo]').click();pg.wait_for_timeout(300)
    pg.locator('[data-hc=odoMode][data-m=i]').click();pg.locator('polygon[data-pz="36"][data-f="O"]').first.click();pg.wait_for_timeout(400)
    h=ev("c=>{const h=ST().h[c];return {os:h.cob.os,al:h.alerg,ev:h.ev.length,odo:h.odo['36']&&h.odo['36'].f.O}}" .replace('ST()','BCR.ST()'),cid)
    chk(h['os']=='OSDE' and h['al']==['Penicilina'] and h['ev']>=1 and h['odo']=='i','historia clínica: cobertura, alergia, evolución firmada y odontograma (%s)'%h)
    pg.locator('[data-hc=odoPlan]').click();pg.wait_for_timeout(900)
    chk(ev("curScreen")=='mdplan' and ev("BCR.ST().planes.some(p=>p.cust==='%s'&&p.items.some(i=>i.pieza==='36'))"%cid),'lo indicado en el odontograma pasa al plan y presupuesto')
    pg.keyboard.press('Escape');ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    # receta imprimible
    ev("c=>hceOpen(c,'doc')",cid);pg.wait_for_timeout(300)
    pg.fill('#dc-x','Amoxicilina 500 mg cada 8 h por 7 días (ejemplo)') if False else pg.fill('#dc-x','Ibuprofeno 400 mg cada 8 h por 3 días (ejemplo)')
    pg.locator('[data-hc=saveDoc]').click();pg.wait_for_timeout(600)
    chk(ev("c=>BCR.ST().h[c].docs.some(d=>d.tipo==='Receta'&&/Ibuprofeno/.test(d.txt))",cid),'receta guardada e imprimible')
    ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    # ---- 4) cobro: sólo el copago de la obra social en Vender ----
    ev("id=>A.bcCobrar({dataset:{id}})",r['id']);pg.wait_for_timeout(500)
    pg.locator('.ov button',has_text='Pasar a Vender').first.click();pg.wait_for_timeout(1200)
    pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    c=ev("""(r=>{if(!pos.bcSrc)return {err:'el turno no llegó a Vender'};const l=pos.lines.find(x=>x.pid===r.sv);const p=prod(r.sv);
      const n=S.sales.length;const o=commitSale('efectivo',false,'local',pos.lines,{});if(o&&o.err)return {err:o.err};
      const pr=(BCR.ST().prest||[]).find(x=>x.t===r.id);return {n:S.sales.length-n,name:l&&l.name,cop:l&&l.price,tot:p.price,st:bcTur(r.id).st,pr:pr&&{cob:pr.cob,cov:pr.cov,pac:pr.pac,est:pr.est}}})""",r)
    chk(not c.get('err') and c['n']==1 and 'copago OSDE' in (c['name'] or '') and 0<c['cop']<c['tot'],'Vender cobra sólo el copago de OSDE (%s)'%{k:c.get(k) for k in ('name','cop','tot','err')})
    chk(c.get('st')=='hecho' and c.get('pr') and c['pr']['cob']=='OSDE' and c['pr']['cov']>0 and c['pr']['est']=='pendiente','la prestación queda para presentar a la obra social (%s)'%c.get('pr'))
    ev("go('mdliq')");pg.wait_for_timeout(400)
    chk('Liquidación' in ev("document.getElementById('view').innerText"),'liquidación por profesional')
    # ---- 5) los 5 rubros con su acento y sin naranja ----
    ACC={'medico':'#0e7490','odonto':'#0369a1','clinica':'#0f766e','kinesio':'#15803d','psico':'#6d28d9'}
    for k in ACC:
        ev("k=>{vbRubroElegir();}",k);pg.wait_for_timeout(300)
        pg.locator('#vbr-ov .vbr-it[data-k=%s]'%k).click();pg.wait_for_timeout(700)
        ev("go('mdhce')");pg.wait_for_timeout(500)
        na=ev("""(N=>{let n=0;document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.ux-pos-btn,#view button').forEach(e=>{const cs=getComputedStyle(e);[cs.backgroundColor,cs.color].forEach(c=>{if(c===N)n++;});});
          return {n,rub:bcRub(),acc:getComputedStyle(document.documentElement).getPropertyValue('--sal-acc').trim(),svc:BC_API.ctx().svcs.length,t:document.getElementById('view').innerText.slice(0,400)}})""",NARANJA)
        chk(na['rub']==k and na['n']==0 and na['svc']>=6 and na['acc'].lower()==ACC[k] and 'arber' not in na['t'],'rubro %s: servicios propios y acento %s sin naranja'%(k,na['acc']))
    for th in ('dark','light'):
        ev("t=>{try{localStorage.setItem('rave.theme',t);localStorage.setItem('rave.tema',t);}catch(e){};document.documentElement.dataset.theme=t;if(typeof themeApply==='function')themeApply();}",th)
        ev("go('mdsala')");pg.wait_for_timeout(700)
        na=ev("""(N=>{const out=[];document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.ux-pos-btn,#view button,#view a,.ux-tabs a.on,#top *').forEach(e=>{const cs=getComputedStyle(e);
           [cs.backgroundColor,cs.color,cs.borderTopColor].forEach(c=>{if(c===N)out.push(e.tagName);});});return {n:out.length,css:[...document.querySelectorAll('style')].filter(s=>/#ff841a/i.test(s.textContent)).length}})""",NARANJA)
        chk(na['n']==0 and na['css']==0,'tema %s: ningún naranja #FF841A %s'%(th,na if na['n'] or na['css'] else ''))
    # ---- 6) celular 390 px sin desbordes ----
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(500)
    over=[]
    for k in SCR+['inicio','vender','caja']:
        ev("k=>go(k)",k);pg.wait_for_timeout(450)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('%s:%d'%(k,w))
    ev("c=>hceOpen(c,'odo')",cid);pg.wait_for_timeout(400)
    w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
    if w>392: over.append('hce-odo:%d'%w)
    chk(not over,'celular 390 px: sin desbordes horizontales %s'%over)
    pg.screenshot(path='/tmp/serv/med-cel.png')
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
