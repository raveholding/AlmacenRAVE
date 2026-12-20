# V27.79 · Capa ÓPTICA (DEMO_CAPA=optica,moda): tienda con calibres y probador virtual, orden de laboratorio desde la tienda,
# laboratorio y taller, pacientes y recetas, rol Técnico de laboratorio, promo armazón + cristales y sin errores de JavaScript.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/moda-out opticas   y servir /tmp/moda-out por http
# Uso: python3 fuente/pruebas/opt1.py http://127.0.0.1:8830/opticas/ [capturas]
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8830/opticas/'
CAP=sys.argv[2] if len(sys.argv)>2 else ''
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
def frm(pg):return [f for f in pg.frames if f.url=='about:srcdoc'][0]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    # la guía «Cómo probar la demo» (armado completo) se marca como vista para que no tape los clics
    pg.add_init_script("try{['ropa','bazar','opticas'].forEach(k=>localStorage.setItem('vbg.'+k,'1'))}catch(e){}")
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(3500);f=frm(pg);E=f.evaluate
    chk(ev("RAVE_DEMO.catalogo")=='optica','demo de óptica (capa optica + moda)')
    chk(E("!!document.querySelector('.fx-hero')&&document.body.innerText.includes('Probador virtual')"),'tienda con el frente de la óptica y el probador virtual')
    chk(E("typeof window.OPT_TRY==='object'"),'probador virtual cargado en la tienda')
    E("window.OPT_TRY.open('rec-rec')");pg.wait_for_timeout(800)
    chk(E("!!document.getElementById('op-try')&&!document.getElementById('op-try').hidden"),'el probador virtual se abre sobre la tienda')
    if CAP: pg.screenshot(path=os.path.join(CAP,'opticas-probador-1280.png'))
    E("window.OPT_TRY.close()");pg.wait_for_timeout(300)
    E("(()=>{const t=document.querySelector('.nl-tile[data-fam=\"rec-red\"]');t&&t.click()})()");pg.wait_for_timeout(800)
    chk(E("document.body.innerText.includes('Calibre')"),'la ficha del armazón pide el calibre (ancho del cristal)')
    if CAP: pg.screenshot(path=os.path.join(CAP,'opticas-ficha-1280.png'))
    n0=ev("OPT().orders.length")
    code=ev("OPT_PUB.add({items:[{pid:S.products.find(p=>p.fam==='rec-red').id,qty:1}],frame:{fam:'rec-red',name:'Armazón redondo de metal',cal:52,br:20,tl:145,color:'Dorado'},lens:{tipo:'mon',fam:'cri-pol',name:'Cristales policarbonato',trat:['ar']},rx:{mode:'type',od:{esf:'-1.00',cil:'0.00',eje:''},oi:{esf:'-1.25',cil:'0.00',eje:''},dp:62},pac:{name:'Cliente web (ejemplo)',phone:''},total:15000000})")
    chk(code and ev("OPT().orders.length")==n0+1,'la compra del probador crea la orden de laboratorio %s'%code)
    # ---- panel ----
    pg.goto(URL+'#acceso');pg.wait_for_timeout(1500)
    chk(pg.locator('.lg-qs [data-lgu]',has_text='Técnico de laboratorio').count()==1,'el Técnico de laboratorio se elige con un toque')
    ev("(()=>{const o=document.getElementById('vbg-ov');if(o)o.hidden=true})()");pg.locator('.lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(2000)
    bad=[]
    for k in ['optlab','optpac','optprob','omni','moda','ur_chk','ur_tiktok','menuadmin','legal']:
        ev("k=>go(k)",k);pg.wait_for_timeout(300)
        if ev("curScreen")!=k: bad.append(k)
    chk(not bad,'pantallas de la óptica (laboratorio, pacientes, probador) y de la tienda abren %s'%bad)
    ev("go('optlab')");pg.wait_for_timeout(600)
    chk(pg.locator('.op-board .op-col').count()>=6,'tablero del taller por etapas')
    if CAP: pg.screenshot(path=os.path.join(CAP,'opticas-taller-1280.png'))
    chk(not ev("scrOk('probador')") and not ev("scrOk('taller')"),'sin probador de talles ni talleres de confección (son de ropa)')
    pr=ev("(()=>{const a=S.products.find(p=>p.fam==='rec-rec'),c=S.products.find(p=>p.fam==='cri-mon');return nlPromoCalc([{pid:a.id,qty:1,price:a.price,rubro:a.rubro},{pid:c.id,qty:1,price:c.price,rubro:c.rubro}],'').best})()")
    chk(pr and pr['id']=='pr-combo','promo armazón + cristales −15 %')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    ev("A.logout?A.logout():null");pg.goto(URL+'#acceso');pg.wait_for_timeout(1500)
    if pg.locator('.lg-qs [data-lgu]',has_text='Técnico de laboratorio').count():
        ev("(()=>{const o=document.getElementById('vbg-ov');if(o)o.hidden=true})()");pg.locator('.lg-qs [data-lgu]',has_text='Técnico de laboratorio').first.click();pg.wait_for_timeout(2000)
        chk(ev("curScreen")=='optlab','el técnico entra directo al taller')
    pg.set_viewport_size({'width':390,'height':844});pg.goto(URL+'#menu');pg.wait_for_timeout(3000)
    chk(frm(pg).evaluate("document.documentElement.scrollWidth<=392"),'celular: la tienda entra en el ancho')
    if CAP: pg.screenshot(path=os.path.join(CAP,'opticas-tienda-390.png'))
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d'%(sum(res),len(res)))
sys.exit(0 if all(res) else 1)
