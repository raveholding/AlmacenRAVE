# V27.49 · Inventario rápido y legible: de a 60, contador real, tarjetas en celular, «Más filtros» y chip de stock bajo
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("""(()=>{const b=S.products.find(x=>x.active&&!x.archived);for(let i=S.products.length;i<400;i++)S.products.push(Object.assign({},b,{id:'tz'+i,name:'Artículo de prueba '+i,code:''}));})()""")
    tot=ev("S.products.filter(p=>!p.archived).length")
    ev("go('inventario')");pg.wait_for_timeout(500)
    n=pg.locator('table.inv tbody tr:not(.rgroup)').count()
    chk(n==60,'muestra de a 60 artículos (%s de %s)'%(n,tot))
    pt=pg.inner_text('.inv-pager') if pg.locator('.inv-pager').count() else ''
    chk('Mostrando 60 de' in pt,'dice «%s» (activos: %s)'%(pt.replace(chr(10),' '),tot))
    pg.click('.inv-pager [data-act=invMore]:not([data-all])');pg.wait_for_timeout(300)
    chk(pg.locator('table.inv tbody tr:not(.rgroup)').count()==120,'«Ver 60 más» suma otros 60')
    pg.fill('#iq','prueba 39');pg.wait_for_timeout(300)
    k=pg.locator('table.inv tbody tr:not(.rgroup)').count();t=pg.inner_text('#view .card .row span[aria-live]')
    chk(k>=1 and 'resultado' in t,'el buscador busca en todo el inventario (%s · %s)'%(k,t))
    pg.fill('#iq','');pg.wait_for_timeout(300)
    chk(pg.locator('table.inv tbody tr:not(.rgroup)').count()==60,'al cambiar el filtro vuelve a 60')
    chk(pg.locator('.inv-lowchip').count()<=1,'chip de stock bajo (si hay)')
    pg.set_viewport_size({'width':390,'height':844});ev("rerender()");pg.wait_for_timeout(400)
    chk(pg.locator('details.inv-more').count()==1,'en celular los filtros secundarios van en «Más filtros»')
    r=ev("(()=>{const tr=document.querySelector('table.inv2 tbody tr:not(.rgroup)');const nm=tr.querySelector('td.rb');const a=nm.getBoundingClientRect();return [getComputedStyle(tr).display,a.left>=0&&a.right<=391,!!tr.querySelector('td.inv-act')]})()")
    chk(r[0]=='flex' and r[1] and r[2],'cada artículo es una tarjeta con el nombre completo a la vista y los botones en fila (%s)'%r)
    w=ev("document.documentElement.scrollWidth");chk(w<=392,'sin desborde horizontal a 390 px (%s)'%w)
    pg.click('details.inv-more>summary');pg.wait_for_timeout(100);pg.fill('#ipmin','100');pg.wait_for_timeout(300)
    chk(ev("document.querySelector('details.inv-more').open") and ev("document.activeElement.id")=='ipmin','escribir «precio desde» no cierra los filtros ni pierde el foco')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
