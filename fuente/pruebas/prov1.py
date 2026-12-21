# V27.83 · Clientes por PROVINCIA y LOCALIDAD (distribuidoras): alta con provincia/localidad, cliente viejo «Sin dato», importación
# desde CSV con columnas provincia/localidad, «Filtrar» de la lista (localidad según la provincia), «Columnas», campaña de WhatsApp
# y exportación sólo con los filtrados, localidad en Pedidos y en Reparto, celular 390 px sin desbordes y sin errores JS.
# Armar antes:  RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 FR=1 GI=1 VB2=1 python3 fuente/build.py demo /tmp/fin/b/ar.html (núcleo de Almacén RAVE sin nube)  y  sh tools/demos/build-demos.sh /tmp/fin/b
# Uso: python3 fuente/pruebas/prov1.py [URL ...]   (por defecto el perfil cliente de Almacén RAVE y la demo Distribuidora)
import sys,os,csv,io
from playwright.sync_api import sync_playwright
URLS=sys.argv[1:] or ['file:///tmp/fin/b/ar.html','file:///tmp/fin/b/distribuidora/index.html']
res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
os.makedirs('/tmp/fin',exist_ok=True)
CSV='/tmp/fin/clientes-prov.csv'
open(CSV,'w',encoding='utf-8').write('nombre;whatsapp;cuit;provincia;localidad;direccion\nMembranas Norte (ejemplo);387 4990001;;Salta;Oran;Calle 1\nMotos Repuestos (ejemplo);381 4990002;;tucuman;San Miguel de Tucumán;Calle 2\nCliente Caba (ejemplo);11 49900003;;CABA;Palermo;Calle 3\n')
CSVBAD='/tmp/fin/clientes-prov-mal.csv'
open(CSVBAD,'w',encoding='utf-8').write('nombre;whatsapp;provincia;localidad\nMal Provincia (ejemplo);387 4990009;Narnia;X\n')
def login(pg,url):
    pg.goto(url+'#acceso');pg.wait_for_timeout(1500)
    try: pg.wait_for_selector('#login:not([hidden]) button:has-text("ADMIN"), #lu, #vbr-ov .vbr-it',timeout=8000)
    except Exception: pass
    if pg.locator('#vbr-ov .vbr-it').count():
        pg.locator('#vbr-ov .vbr-it').first.click();pg.wait_for_timeout(1200);pg.goto(url+'#acceso');pg.wait_for_timeout(1500)
    for _ in range(2):
        if pg.evaluate("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    if pg.locator('#login .lg-qs button',has_text='ADMIN').count(): pg.locator('#login .lg-qs button',has_text='ADMIN').first.click()
    elif pg.locator('button',has_text='ADMIN').count(): pg.locator('button',has_text='ADMIN').first.click()
    else: pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]')
    pg.wait_for_timeout(1200)
    if pg.evaluate("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
def filt(pg,ev,col,val):
    if not pg.locator('.vbt-pop').count(): pg.locator('#view .vbt-tools [data-vbt=f]').first.click();pg.wait_for_timeout(250)
    i=ev("t=>{const L=[...document.querySelectorAll('.vbt-pop label')];const l=L.find(x=>x.firstChild&&x.firstChild.textContent.trim()===t);return l?l.querySelector('select').dataset.fi:null}",col)
    if i is None: return False
    pg.select_option('.vbt-pop select[data-fi="%s"]'%i,label=val);pg.wait_for_timeout(350)
    return True
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for URL in URLS:
        nom='almacenrave' if 'ar.html' in URL else URL.rstrip('/').split('/')[-2]
        print('==== '+nom+' ('+URL+')')
        errs=[]
        ctx=b.new_context(viewport={'width':1280,'height':900},accept_downloads=True);pg=ctx.new_page();ev=pg.evaluate
        ctx.on('page',lambda x:x.close())
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        login(pg,URL)
        ev("window.open=()=>{window.__open=(window.__open||0)+1;return null};openExternal=u=>{window.__ext=(window.__ext||[]).concat([u]);}")
        # cliente viejo sin provincia/localidad
        ev("""(()=>{if(!S.customers.some(c=>c.id==='viejo-ej')){const c=custCreate({name:'Cliente',last:'Viejo Ejemplo',wa:'387 4000111',birth:'1980-01-01',club:!ownerMode(),comm:true},'mostrador');c.id='viejo-ej';c.addr='Urquiza 1, Salta';c.zone='Centro';c.consent.comm=true;save();}})()""")
        ev("go('clientes')");pg.wait_for_timeout(600)
        hs=ev("[...document.querySelectorAll('#view table thead th')].map(t=>t.textContent.replace(/[↕↑↓▲▼⇅]/g,'').trim())")
        chk('Provincia' in hs and 'Localidad' in hs,'la lista de Clientes tiene columnas Provincia y Localidad')
        sd=ev("(()=>{const tb=document.querySelector('#view table');const H=[...tb.querySelectorAll('thead th')].map(t=>t.textContent.replace(/[↕↑↓▲▼⇅]/g,'').trim());const i=H.indexOf('Provincia');const r=[...tb.querySelectorAll('tbody tr')].find(r=>r.innerText.includes('Viejo Ejemplo'));return r?r.children[i].textContent.trim():null})()")
        chk(sd=='Sin dato','el cliente viejo sin datos figura como «Sin dato» (%s)'%sd)
        # alta con provincia y localidad
        pg.locator('#view [data-act=cuEdit][data-id=""]').first.click();pg.wait_for_timeout(400)
        chk(pg.locator('.ov #cu-pv option').count()==25,'Provincia: lista con las 24 jurisdicciones + «Sin dato»')
        pg.fill('.ov #cu-n','Lubricentro Orán (ejemplo)')
        if pg.locator('.ov #cu-l').count() and not ev("ownerMode()"): pg.fill('.ov #cu-l','Ejemplo')
        pg.fill('.ov #cu-w','387 4555666')
        if not ev("ownerMode()"): pg.fill('.ov #cu-b','1980-01-01')
        pg.select_option('.ov #cu-pv','Salta');pg.fill('.ov #cu-lc','San Ramón de la Nueva Orán')
        pg.locator('.ov button',has_text='Guardar').click();pg.wait_for_timeout(600)
        c=ev("(()=>{const c=S.customers.find(x=>x.name==='Lubricentro Orán (ejemplo)');return c?[c.prov,c.loc]:null})()")
        chk(c==['Salta','San Ramón de la Nueva Orán'],'alta: el cliente queda con provincia y localidad (%s)'%c)
        # sugerencias de localidades ya cargadas
        cid=ev("S.customers.find(x=>x.name==='Lubricentro Orán (ejemplo)').id")
        ev("A.cuEdit({dataset:{id:'%s'}})"%cid)
        pg.wait_for_timeout(400)
        sug=ev("[...document.querySelectorAll('.ov #cu-lcl option')].map(o=>o.value)")
        chk('San Ramón de la Nueva Orán' in sug,'Localidad sugiere las ya cargadas de la provincia')
        pg.select_option('.ov #cu-pv','Jujuy');pg.wait_for_timeout(200)
        sug2=ev("[...document.querySelectorAll('.ov #cu-lcl option')].map(o=>o.value)")
        chk('San Ramón de la Nueva Orán' not in sug2,'al cambiar de provincia las sugerencias cambian')
        pg.select_option('.ov #cu-pv','Salta')
        pg.locator('.ov button',has_text='Guardar').click();pg.wait_for_timeout(500)
        # importación desde CSV
        ev("go('impex')");pg.wait_for_timeout(500)
        chk(pg.locator('#im-e option[value=clientes]').count()==1,'Importar: se pueden importar clientes')
        pg.select_option('#im-e','clientes');pg.set_input_files('#im-f',CSVBAD);pg.wait_for_timeout(800)
        chk('no reconocida' in ev("document.getElementById('im-body').innerText"),'una provincia que no existe se marca con error y no se importa')
        pg.set_input_files('#im-f',CSV);pg.wait_for_timeout(800)
        m=ev("({p:imp.map.prov,l:imp.map.loc})")
        chk(m['p']>=0 and m['l']>=0,'las columnas provincia y localidad se reconocen solas (%s)'%m)
        pg.locator('[data-act=impGo]').click();pg.wait_for_timeout(300);pg.locator('.ov button',has_text='Confirmar').last.click() if pg.locator('.ov button',has_text='Confirmar').count() else None
        pg.wait_for_timeout(600)
        im=ev("['Membranas Norte (ejemplo)','Motos Repuestos (ejemplo)','Cliente Caba (ejemplo)'].map(n=>{const c=S.customers.find(x=>x.name===n);return c?[c.prov,c.loc,c.addr]:null})")
        chk(im[0] and im[0][0]=='Salta' and im[1] and im[1][0]=='Tucumán' and im[2] and im[2][0]=='Ciudad Autónoma de Buenos Aires','importación: provincia normalizada (tucuman → Tucumán, CABA) %s'%im)
        chk(im[0] and im[0][1]=='Oran' and im[0][2]=='Calle 1','importación: localidad y dirección quedan cargadas')
        # filtro en la lista
        ev("go('clientes')");pg.wait_for_timeout(600)
        ev("document.querySelectorAll('.vbt-pg select[data-vbt=ps]').forEach(s=>{s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}))})");pg.wait_for_timeout(300)
        chk(filt(pg,ev,'Provincia','Salta'),'«Filtrar» ofrece Provincia')
        vis=ev("[...document.querySelectorAll('#view table tbody tr')].filter(r=>!r.classList.contains('vbt-h')&&r.offsetParent).map(r=>r.innerText)")
        chk(vis and all('Salta' in r for r in vis) and not any('Tucumán' in r for r in vis),'filtro por provincia: sólo clientes de Salta (%d)'%len(vis))
        locs=ev("(()=>{const L=[...document.querySelectorAll('.vbt-pop label')];const l=L.find(x=>x.firstChild&&x.firstChild.textContent.trim()==='Localidad');return l?[...l.querySelectorAll('option')].map(o=>o.textContent):[]})()")
        chk('San Ramón de la Nueva Orán' in locs and 'San Miguel de Tucumán' not in locs,'Localidad depende de la provincia elegida (%s)'%locs)
        filt(pg,ev,'Localidad','San Ramón de la Nueva Orán')
        vis=ev("[...document.querySelectorAll('#view table tbody tr')].filter(r=>!r.classList.contains('vbt-h')&&r.offsetParent).map(r=>r.innerText)")
        chk(len(vis)>=1 and all('Orán' in r for r in vis),'filtro por localidad: sólo los de Orán (%d)'%len(vis))
        chk(ev("JSON.stringify(vbtFilters('clientes'))")=='{"Provincia":"Salta","Localidad":"San Ramón de la Nueva Orán"}','el filtro queda disponible para campañas y exportación')
        pg.keyboard.press('Escape');pg.wait_for_timeout(200)
        # campaña sólo a los filtrados
        ev("const c=S.customers.find(x=>x.name==='Lubricentro Orán (ejemplo)');c.consent.comm=true;save()")
        pg.locator('#view [data-act=cuCamp]').first.click();pg.wait_for_timeout(400)
        camp=ev("[...document.querySelectorAll('.ov tbody tr')].map(r=>r.innerText)")
        chk(pg.locator('.ov [data-geo-camp]').count()==1 and camp and all('Viejo' not in r for r in camp) and any('Orán' in r for r in camp),'Campaña WhatsApp: sólo los clientes del filtro (%d)'%len(camp))
        pg.locator('.ov button',has_text='Cerrar').last.click();pg.wait_for_timeout(200)
        # exportación
        rows=ev("(()=>{const E=EXPORTS.clientes;return {h:E.h(),r:E.rows()}})()")
        hi=rows['h']
        chk('provincia' in hi and 'localidad' in hi,'la exportación lleva provincia y localidad')
        ip=hi.index('provincia');il=hi.index('localidad')
        chk(rows['r'] and all(r[ip]=='Salta' and r[il]=='San Ramón de la Nueva Orán' for r in rows['r']),'exportar desde Clientes con filtro: sólo esos clientes (%d)'%len(rows['r']))
        with pg.expect_download() as d:
            pg.locator('#view [data-act=exp][data-ent=clientes][data-fmt=csv]').first.click();pg.wait_for_timeout(300)
            if pg.locator('.ov button',has_text='Confirmar').count(): pg.locator('.ov button',has_text='Confirmar').last.click()
            else: pg.locator('.ov .btn.gold').last.click()
        txt=open(d.value.path(),encoding='utf-8-sig').read()
        chk('provincia' in txt.splitlines()[0] and 'Viejo' not in txt and 'Orán' in txt,'el CSV exportado trae sólo los filtrados con provincia y localidad')
        # columnas
        pg.locator('#view .vbt-tools [data-vbt=c]').first.click();pg.wait_for_timeout(250)
        cl=ev("[...document.querySelectorAll('.vbt-pop label')].map(l=>l.innerText.trim())")
        chk('Provincia' in cl and 'Localidad' in cl,'«Columnas» permite mostrar u ocultar Provincia y Localidad')
        pg.keyboard.press('Escape')
        pg.locator('#view .vbt-tools [data-vbt=f]').first.click();pg.wait_for_timeout(200);pg.locator('.vbt-pop [data-vbt=clr]').click();pg.wait_for_timeout(300)
        chk(ev("JSON.stringify(vbtFilters('clientes'))")=='{}','«Quitar filtros» vuelve a mostrar a todos')
        # cliente viejo: la dirección y la zona se conservan al editarlo
        ev("A.cuEdit({dataset:{id:'viejo-ej'}})");pg.wait_for_timeout(400)
        pg.select_option('.ov #cu-pv','Salta');pg.fill('.ov #cu-lc','salta')
        pg.locator('.ov button',has_text='Guardar').click();pg.wait_for_timeout(500)
        v=ev("(()=>{const c=S.customers.find(x=>x.id==='viejo-ej');return [c.prov,c.loc,c.addr,c.zone]})()")
        chk(v[0]=='Salta' and v[2]=='Urquiza 1, Salta' and v[3]=='Centro','cliente viejo: se le carga la provincia y no pierde dirección ni zona (%s)'%v)
        # pedidos y reparto (si están)
        if ev("!!SCREENS.pedidosv&&scrOk('pedidosv')&&vbArr('sordr').length>0"):
            ev("go('pedidosv')");pg.wait_for_timeout(500)
            hs=ev("[...document.querySelectorAll('#view table thead th')].map(t=>t.textContent.replace(/[↕↑↓▲▼⇅]/g,'').trim())")
            chk('Localidad' in hs,'Pedidos de venta: columna Localidad (para filtrar)')
        if ev("!!SCREENS.reparto&&scrOk('reparto')") and ev("(S.envios||[]).length>0"):
            ev("(()=>{const e=S.envios.find(x=>x.estado!=='cancelado');if(e){e.cli=Object.assign({},e.cli,{loc:'Tartagal'});save();}})()")
            ev("go('reparto')");pg.wait_for_timeout(500)
            chk(pg.locator('#rep-fl').count()==1,'Reparto: filtro por localidad')
            if pg.locator('#rep-fl').count():
                pg.select_option('#rep-fl','Tartagal');pg.wait_for_timeout(400)
                n=ev("document.querySelectorAll('#view .rep-col article').length")
                chk(n>=1,'Reparto filtrado por localidad (%d envíos)'%n)
                pg.select_option('#rep-fl','')
        # celular
        pg.keyboard.press('Escape');ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
        pg.set_viewport_size({'width':390,'height':844});ev("go('clientes')");pg.wait_for_timeout(700)
        chk(ev("document.documentElement.scrollWidth")<=392,'Clientes a 390 px sin desborde (%s)'%ev("document.documentElement.scrollWidth"))
        pg.locator('#view .vbt-tools [data-vbt=f]').first.click();pg.wait_for_timeout(250)
        chk(ev("(()=>{const p=document.querySelector('.vbt-pop');if(!p)return false;const r=p.getBoundingClientRect();return r.left>=0&&r.right<=392})()"),'«Filtrar» entra en la pantalla del celular')
        pg.keyboard.press('Escape')
        ev("A.cuEdit({dataset:{id:'viejo-ej'}})");pg.wait_for_timeout(400)
        chk(ev("document.documentElement.scrollWidth")<=392 and ev("(()=>{const e=document.querySelector('.ov #cu-lc');const r=e.getBoundingClientRect();return r.right<=392})()"),'ficha del cliente a 390 px: provincia y localidad entran')
        chk(not errs,'sin errores JS %s'%errs[:3])
        ctx.close()
    b.close()
print('RESULTADO prov1: %d/%d'%(sum(res),len(res)))
