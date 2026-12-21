# V27.79 · Capa MODA en la fuente única (demos Ropa y Accesorios y Bazar): arranca en la tienda del rubro, franja y doble clic en el logo,
# ficha con talle y carrito, checkout que crea el pedido online, TikTok, cupón de bienvenida, mayorista, promociones en Vender,
# presentaciones Pack x6 / Caja (Curva) x12 / Bulto x48, buscador de talle, pantallas del rubro, barra lateral y sin errores de JavaScript.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/moda-out ropa   (o bazar)  y servir /tmp/moda-out por http
# Uso: python3 fuente/pruebas/moda1.py http://127.0.0.1:8830/ropa/ [capturas]
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8830/ropa/'
CAP=sys.argv[2] if len(sys.argv)>2 else ''
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
SCR=['moda','omni','bimoda','cli360','diseno','ur_ventas','ur_stats','ur_pagos','ur_envios','ur_andreani','ur_correo','ur_ruleta','ur_apps','ur_mkt','ur_chat',
     'ur_igfb','ur_gshop','ur_gpt','ur_tiktok','ur_pin','ur_wa','ur_mktp','ur_fotos','ur_chk','menuadmin','legal','crm','clientes','vender','caja','inventario']
def frm(pg):return [f for f in pg.frames if f.url=='about:srcdoc'][0]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    # la guía «Cómo probar la demo» (armado completo) se marca como vista para que no tape los clics
    pg.add_init_script("try{['ropa','bazar','opticas'].forEach(k=>localStorage.setItem('vbg.'+k,'1'))}catch(e){}")
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(3500)
    cat=ev("RAVE_DEMO.catalogo");ropa=cat=='moda'
    chk(ev("location.hash") in ('','#menu') and ev("!!document.getElementById('pubframe')"),'arranca en la tienda pública (menú en el marco)')
    f=frm(pg);E=f.evaluate
    chk(E("!!document.querySelector('.ap-head')&&!!document.querySelector('.fx-hero')"),'la tienda trae el frente del rubro (encabezado y portada)')
    chk(E("document.querySelectorAll('.nl-tile').length")>=6,'catálogo con fichas de producto')
    chk(E("document.querySelectorAll('[class*=tk]').length")>0 and E("document.body.innerText.includes('TikTok')"),'tira «Visto en TikTok»')
    code=ev("MR().cupon[0]");chk(E("document.body.innerText.includes(%r)"%code),'cupón de bienvenida %s visible en la tienda'%code)
    chk(E("document.body.innerText.includes('por mayor')||document.body.innerText.includes('Por mayor')"),'precio por mayor según importe en la tienda')
    chk(E("!!document.querySelector('.vb2-rib')")or ev("!!document.querySelector('.vb2-rib')"),'franja «doble clic en el logo» para entrar al sistema')
    chk(E("document.body.innerText.includes('Acceso del equipo')"),'«Acceso del equipo» en la tienda')
    if CAP: pg.screenshot(path=os.path.join(CAP,cat+'-tienda-1280.png'))
    # ---- ficha, talle y carrito ----
    fam=ev("MR().store.best.find(i=>{const f=nlFamMap()[i];return f&&f.chart!=='u'})||MR().store.best[0]")
    E("f=>{const t=document.querySelector('.nl-tile[data-fam=\"'+f+'\"]');t&&t.click()}",fam);pg.wait_for_timeout(800)
    E("(()=>{const c=[...document.querySelectorAll('#nl-szs .nl-chip:not(.out)')][0];c&&c.click()})()");pg.wait_for_timeout(300)
    E("document.getElementById('nl-cta').click()");pg.wait_for_timeout(500)
    chk(int(E("(document.querySelector('#cb-count')||{}).textContent||'0'") or 0)>=1,'ficha: se elige el %s y se agrega al carrito'%ev("MR().talle").lower())
    E("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");pg.wait_for_timeout(300)
    E("document.querySelector('#ap-c').click()");pg.wait_for_timeout(600)
    n0=ev("NL().orders.length")
    E("document.getElementById('fx-pay').click()");pg.wait_for_timeout(500)
    chk(E("!!document.querySelector('.fx-co.on')"),'«Finalizar compra» abre el checkout')
    f.fill('#fx-email','prueba@ejemplo.com');f.fill('#fx-name','Cliente de prueba');f.fill('#fx-phone','387 4123456');E("document.querySelector('[data-co=next]').click()");pg.wait_for_timeout(400)
    E("(()=>{const i=document.querySelector('input[name=fx-ship][value=retiro]');i&&i.click()})()");pg.wait_for_timeout(200);E("document.querySelector('[data-co=next]').click()");pg.wait_for_timeout(400)
    E("(()=>{const i=document.querySelector('input[name=fx-pay][value=ef]');i&&i.click()})()");pg.wait_for_timeout(200);E("document.querySelector('[data-co=pay]').click()");pg.wait_for_timeout(700)
    chk(E("!!document.querySelector('.fx-done')"),'checkout: confirmación con número de pedido')
    chk(ev("NL().orders.length")==n0+1 and ev("NL().orders.some(o=>o.src==='checkout')"),'el pedido entra solo a «Pedidos online» del panel')
    # ---- acceso por el logo ----
    E("(()=>{const l=document.querySelector('.ap-logo')||document.querySelector('header .logo');l&&l.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))})()");pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    chk(pg.locator('.lg-qs button',has_text='ADMIN').count()>=1,'sin claves: se elige el usuario con un toque')
    ev("(()=>{const o=document.getElementById('vbg-ov');if(o)o.hidden=true})()");pg.locator('.lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(2000)
    chk(ev("curScreen")=='inicio','al entrar se abre el Resumen')
    qa=ev("[...document.querySelectorAll('#qa-grid [data-qa]')].map(b=>b.dataset.qa)")
    chk('omni' in qa and 'menuadmin' in qa,'«¿Qué querés hacer?» con Pedidos online y Tienda online')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    side=ev("[...document.querySelectorAll('#side a[data-ux]')].map(a=>a.dataset.ux)")
    chk('legal' in side and any(x in side for x in ('menuadmin','mweb')),'«Menú y web» con la tienda (menú público) y Legal')
    for k in ['mtab','mven','monl','mvar','mweb','mred']: chk(k in side,'barra lateral: entrada «%s» del rubro'%ev("k=>UX_GROUPS[k].t()",k))
    if CAP: pg.screenshot(path=os.path.join(CAP,cat+'-panel-1280.png'))
    # ---- pantallas ----
    L=[k for k in SCR if ropa or k!='diseno']+(['probador','taller'] if ropa else [])   # V27.85 · bazar sin diseño de tienda de moda
    bad=[];ws=set()
    for k in L:
        ev("k=>go(k)",k);pg.wait_for_timeout(250)
        if ev("curScreen")!=k or 'Módulo apagado' in ev("document.getElementById('view').innerText"): bad.append(k)
        ws.add(round(ev("document.getElementById('side').getBoundingClientRect().width")))
    chk(not bad,'las %d pantallas del rubro y del núcleo abren %s'%(len(L),bad))
    chk(len(ws)==1,'la barra lateral queda del mismo ancho en todas las pantallas %s'%ws)
    if not ropa: chk(not ev("scrOk('probador')") and not ev("scrOk('taller')"),'sin ropa: sin probador de talles ni talleres de confección')
    ev("go('clientes')");pg.wait_for_timeout(600)
    chk(pg.locator('.vbt-tools [data-vbt=c]').count()==1,'Clientes con las listas nuevas (Columnas)')
    if CAP: pg.screenshot(path=os.path.join(CAP,cat+'-clientes-1280.png'))
    ev("go('omni')");pg.wait_for_timeout(500)
    if CAP: pg.screenshot(path=os.path.join(CAP,cat+'-pedidos-1280.png'))
    # ---- promociones, presentaciones y mayorista ----
    pr=ev("(()=>{const r=NL().promos.find(x=>x.type==='2x1'&&x.on);const p=S.products.find(x=>r.fam.includes(x.fam)&&x.active);return nlPromoCalc([{pid:p.id,qty:2,price:p.price,rubro:p.rubro}],'').best})()")
    chk(pr and pr['disc']>0,'promoción 2x1 del rubro (%s)'%(pr and pr['name']))
    big=ev("(()=>{const p=S.products.find(x=>x.active&&x.price>=1000000);return nlPromoCalc([{pid:p.id,qty:40,price:p.price,rubro:p.rubro}],'').rules.map(r=>r.id)})()")
    chk('pr-may2' in big,'precio por mayor según importe (desde $ 300.000 −25 %)')
    lv=ev("(S.cfg.wholesale.levels||[]).map(l=>l.name)")
    chk(lv[0]=='Pack x6' and lv[2]=='Bulto x48','presentaciones %s'%lv)
    chk(ev("S.products.some(p=>p.pres&&p.pres.length===3)"),'artículos con precio por presentación')
    ben=ev("(()=>{const r=NL().promos.find(x=>x.type==='2x1'&&x.on);const p=S.products.find(x=>r.fam.includes(x.fam)&&x.active);return applyBenefit([{pid:p.id,name:p.name,rubro:p.rubro,qty:2,price:p.price,cost:p.cost,list:p.price,disc:0}],'','')})()")
    chk(ben['kind']=='nlpromo','Vender: la promoción del rubro se aplica como beneficio del ticket')
    r=ev("""(()=>{const p=S.products.find(x=>x.active&&x.stock>2);const n0=S.sales.length;const o=commitSale('efectivo',false,'local',[{pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,list:p.price,disc:0}],{});return {err:o&&o.err||'',n:S.sales.length-n0}})()""")
    chk(not r['err'] and r['n']==1,'Vender: la venta se registra en la caja '+r['err'])
    if ropa:
        fit=ev("NL_PUB.fit('rem-bas',{pecho:90,pref:'regular'})")
        chk(fit and fit['best'],'buscador de talle: recomienda el talle %s'%(fit and fit['best']))
    # ---- celular ----
    pg.set_viewport_size({'width':390,'height':844});pg.goto(URL+'#menu');pg.wait_for_timeout(3000)
    chk(frm(pg).evaluate("document.documentElement.scrollWidth<=392"),'celular: la tienda entra en el ancho')
    if CAP: pg.screenshot(path=os.path.join(CAP,cat+'-tienda-390.png'))
    pg.goto(URL+'#panel/inicio');pg.wait_for_timeout(2000)
    chk(ev("document.documentElement.scrollWidth<=392"),'celular: el panel entra en el ancho')
    if CAP: pg.screenshot(path=os.path.join(CAP,cat+'-panel-390.png'))
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d'%(sum(res),len(res)))
sys.exit(0 if all(res) else 1)
