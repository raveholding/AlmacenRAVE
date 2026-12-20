# Copia de vb2.py para las demos de capa (V27.81): las palabras de búsqueda salen del catálogo de cada demo.
# V27.74 · Vender (artículo → cantidad → buscar), Periféricos (secciones e interruptor de balanza) y listas nuevas (p5n)
# Compilar antes: RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 FR=1 GI=1 VB2=1 python3 build.py demo /tmp/rave/iv.html
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
def login(pg):
    pg.goto(URL+'#acceso');pg.wait_for_timeout(1200)
    if pg.locator('button',has_text='ADMIN').count(): pg.locator('button',has_text='ADMIN').first.click()
    else: pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]')
    pg.wait_for_timeout(900)
    if pg.evaluate("!!document.getElementById('vbg-ov')"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    login(pg)
    W1=ev("""(()=>{const L=S.products.filter(p=>p.active&&!p.posHide&&!p.svc&&!(p.dp&&(p.dp.ins||p.dp.bollo||p.dp.extra||p.dp.half)));const ws=[];for(const p of L){const w=p.name.toLowerCase().split(/[^a-záéíóúñü]+/).filter(x=>x.length>5&&/^[a-z]+$/.test(x)).find(w=>S.products.filter(q=>q.active&&(q.name+' '+(q.sub||'')).toLowerCase().includes(w)).length===1);if(w&&!ws.includes(w))ws.push(w);}
      const n=w=>{const q=document.getElementById('psearch');return L.filter(p=>(p.name+' '+(p.sub||'')).toLowerCase().includes(w)).length;};return ws.filter(w=>n(w)===1).slice(0,2)})()""")
    print('palabras',W1)
    # ---- Vender ----
    ev("go('caja')");pg.wait_for_timeout(300)
    if pg.locator('#ap').count(): pg.fill('#ap','1000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(300)
    ev("go('vender')");pg.wait_for_timeout(500)
    n0=ev("pos.lines.length")
    pg.locator('#psearch').fill('');pg.locator('#psearch').type(W1[0]);pg.wait_for_timeout(300);pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    chk(ev("document.activeElement.dataset.fld")=='qty','Enter en el buscador con un solo artículo: el cursor pasa a la cantidad')
    pg.keyboard.type('3');pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    chk(ev("pos.lines[pos.lines.length-1].qty")==3,'la cantidad escrita queda cargada (3)')
    chk(ev("document.activeElement.id")=='psearch','después de la cantidad, el cursor vuelve a «Buscar»')
    pg.locator('#psearch').type(W1[1]);pg.wait_for_timeout(300);pg.locator('#pgrid [data-act=padd]').first.click();pg.wait_for_timeout(400)
    chk(ev("document.activeElement.dataset.fld")=='qty','al tocar un artículo también pide la cantidad')
    pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    chk(ev("document.activeElement.id")=='psearch' and ev("pos.lines[pos.lines.length-1].qty")==1,'Escape vuelve al buscador sin cambiar la línea')
    bc=ev("(S.products.find(p=>p.barcode&&p.active&&p.unit==='u')||{}).barcode")
    if bc:
        n1=ev("pos.lines.length");ev("document.activeElement.blur()");pg.keyboard.type(bc,delay=8);pg.keyboard.press('Enter');pg.wait_for_timeout(400)
        chk(ev("document.activeElement.dataset.fld")!='qty','con el lector de código no se pregunta la cantidad (suma 1 y sigue)')
    # lector lento (70 ms por tecla) sobre la cantidad: no debe cargar el código como cantidad
    pg.locator('#psearch').fill('');pg.locator('#psearch').type(W1[1]);pg.wait_for_timeout(300);pg.locator('#pgrid [data-act=padd]').first.click();pg.wait_for_timeout(400)
    if bc and ev("document.activeElement.dataset.fld")=='qty':
        pg.keyboard.type(bc,delay=70);pg.keyboard.press('Enter');pg.wait_for_timeout(500)
        chk(ev("pos.lines.every(l=>l.qty<1000)"),'lector a 70 ms sobre la cantidad: ninguna línea queda con el código como cantidad')
    pg.locator('#pgrid [data-act=padd]').first.click() if pg.locator('#pgrid [data-act=padd]').count() else None;pg.wait_for_timeout(400)
    if ev("document.activeElement.dataset.fld")=='qty':
        pg.keyboard.type('gin');pg.wait_for_timeout(300)
        chk(ev("document.activeElement.id")=='psearch' and ev("document.getElementById('psearch').value")=='gin','si se escribe una letra en la cantidad, va al buscador')
    # ---- Periféricos ----
    ev("go('dispositivos')");pg.wait_for_timeout(700)
    chk(ev("!!document.querySelector('#bb-balcard').closest('.card:not(#bb-balcard)')"),'el interruptor de la balanza está dentro de «Balanza y etiquetas»')
    pg.locator('.ux-chip',has_text='Balanza y etiquetas').first.click();pg.wait_for_timeout(1100)
    h=ev("document.querySelector('.bb-sw').getBoundingClientRect().height")
    chk(20<=h<=30,'el interruptor de la balanza tiene forma de interruptor (alto %s px)'%h)
    top=ev("(()=>{const c=[...document.querySelectorAll('#view .card')].find(c=>!c.classList.contains('ux-hid')&&/Balanza y etiquetas/.test((c.querySelector('h2,h3')||{}).textContent||'')&&!c.closest('#ux-secnav'));return c.getBoundingClientRect().top})()")
    chk(0<=top<=200,'al elegir una sección, la pantalla baja hasta ella (arriba a %s px)'%round(top))
    was=ev("document.querySelector('.bb-sw').checked");pg.locator('.bb-sw').click();pg.wait_for_timeout(200)
    chk(ev("document.querySelector('.bb-sw').checked")!=was and ev("S.cfg.vbBal")==(not was),'el interruptor de la balanza prende y apaga')
    pg.locator('.bb-sw').click();pg.wait_for_timeout(200)
    # ---- Listas ----
    ev("go('clientes')");pg.wait_for_timeout(700)
    chk(pg.locator('.vbt-tools [data-vbt=c]').count()==1,'Clientes: botón «Columnas» al lado del buscador')
    chk(pg.locator('.vbt-av').count()>=3,'Clientes: iniciales del nombre en círculo')
    chk(pg.locator('a.vbt-wa').count()>=3,'Clientes: botón verde de WhatsApp')
    chk(ev("document.documentElement.scrollWidth")<=1282,'Clientes: la lista entra en el ancho (sin barra para el costado)')
    pg.locator('[data-vbt=c]').click();pg.wait_for_timeout(200)
    chk(pg.locator('.vbt-pop [data-ci]').count()>=5,'«Columnas» abre la lista de columnas')
    first=pg.locator('.vbt-pop [data-ci]').first;ci=first.get_attribute('data-ci');was=first.is_checked();first.click();pg.wait_for_timeout(200)
    vis=ev("getComputedStyle(document.querySelectorAll('#view table thead th')[%s]).display"%ci)
    chk((vis=='none')==was,'ocultar o mostrar una columna funciona')
    pg.locator('.vbt-pop [data-vbt=cr]').click();pg.wait_for_timeout(200);pg.keyboard.press('Escape')
    # más de 10 clientes: el paginado aparece y se puede llegar a la página 2 (antes desaparecía por la clave con «↕»)
    ev("for(let i=0;i<26;i++)S.customers.push(Object.assign({},S.customers[0],{id:'tx'+i,name:'Prueba '+i,n:'9'+i}));");ev("go('inicio')");pg.wait_for_timeout(300);ev("go('clientes')");pg.wait_for_timeout(1200)
    chk(pg.locator('.vbt-pg:not([hidden]) nav button[data-p="1"]').count()>=1,'Clientes con más de 10: aparece el paginado')
    chk(ev("document.querySelectorAll('#view table tbody tr:not(.vbt-h)').length")<=11,'Clientes: se ven 10 por página')
    ev("go('roles')");pg.wait_for_timeout(600)
    ev("go('legal')");pg.wait_for_timeout(700)
    if pg.locator('.vbt-pg:not([hidden])').count():
        t1=ev("document.querySelector('.vbt-pg:not([hidden]) span').textContent")
        pg.locator('.vbt-pg:not([hidden]) nav button[data-p="1"]').first.click();pg.wait_for_timeout(300)
        t2=ev("document.querySelector('.vbt-pg:not([hidden]) span').textContent")
        chk(t1!=t2 and '11' in t2,'paginado: página 2 (%s → %s)'%(t1,t2))
        pg.locator('.vbt-pg:not([hidden]) select').first.select_option('0');pg.wait_for_timeout(300)
        chk(ev("[...document.querySelectorAll('#view table')].every(t=>!t.querySelector('tbody tr.vbt-h'))"),'«Filas por página: Todas» muestra todo')
        pg.locator('.vbt-pg:not([hidden]) select').first.select_option('10')
    ev("go('inventario')");pg.wait_for_timeout(700)
    chk(ev("document.querySelector('#view table.inv').getBoundingClientRect().right<=document.querySelector('#view table.inv').closest('.tw').getBoundingClientRect().right+6"),'Inventario: las columnas entran (sin botones cortados)')
    chk(pg.locator('#view table.inv tbody tr.vbt-h').count()==0,'Inventario: sin doble paginado (usa su «Ver más»)')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
