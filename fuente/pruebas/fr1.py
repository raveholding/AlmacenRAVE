# V27.46 · Vender fraccionado por peso o medida: «¿Cuánto?» con gramos, botones rápidos, por importe y stock
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/fr.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':860});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.evaluate("(()=>{const u=document.querySelector('#lu');u.selectedIndex=0;document.querySelector('#lp').value='1234';})()");pg.evaluate("document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(600)
    pid=ev("(()=>{let p=S.products.find(x=>x.active&&!x.archived&&x.unit==='kg');if(!p){p=S.products.find(x=>x.active&&!x.archived&&x.unit==='u');p.unit='kg';}p.price=1000000;return p.id})()")  # $10.000 el kg
    ev("go('vender')");pg.wait_for_timeout(400);ev("pos.lines=[];posCart()")
    ev("A.padd({dataset:{id:'%s'}})"%pid);pg.wait_for_timeout(300)
    chk(pg.locator('#fr-n').count()==1,'tocar un producto por kilo abre «¿Cuánto?» (no suma 1 kg)')
    pg.click('[data-fr="250"]');chk(pg.inner_text('[data-fr="750"]').strip()=='¾ Kg.','botón ¾ kg existe');pg.wait_for_timeout(150)
    chk('0,25' in pg.inner_text('#fr-r') and '2.500' in pg.inner_text('#fr-r'),'botón 250 g: 0,25 kg = $ 2.500 → %s'%pg.inner_text('#fr-r'))
    pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(300)
    L=ev("pos.lines.map(l=>[l.pid,l.qty,l.price])")
    chk(L==[[pid,0.25,1000000]],'se agrega una línea de 0,25 kg al precio por kilo: %s'%L)
    chk(ev("posTotal()")==250000,'el total del ticket es $ 2.500')
    ev("A.padd({dataset:{id:'%s'}})"%pid);pg.wait_for_timeout(300)
    pg.fill('#fr-m','3000');pg.wait_for_timeout(100)
    chk('0,3 Kg.' in pg.inner_text('#fr-r'),'por importe: $ 3.000 → 0,3 kg (%s)'%pg.inner_text('#fr-r'))
    pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(300)
    ev("A.padd({dataset:{id:'%s'}})"%pid);pg.wait_for_timeout(300)
    pg.fill('#fr-n','1,5');pg.select_option('#fr-u','1000');pg.wait_for_timeout(100)
    chk('1,5 Kg.' in pg.inner_text('#fr-r'),'escribir 1,5 kg funciona (%s)'%pg.inner_text('#fr-r'))
    pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    ev("A.padd({dataset:{id:'%s'}})"%pid);pg.wait_for_timeout(300)
    pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(200)
    chk(pg.locator('#fr-n').count()==1 and ev("pos.lines.length")==2,'sin cantidad no agrega nada y avisa')
    pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    u=ev("S.products.find(x=>x.active&&!x.archived&&x.unit==='u'&&x.id!=='%s'&&stockOf(x)>2).id"%pid)
    n0=ev("pos.lines.length");ev("A.padd({dataset:{id:'%s'}})"%u);pg.wait_for_timeout(200)
    chk(pg.locator('#fr-n').count()==0 and ev("pos.lines.length")==n0+1,'un producto por unidad se sigue sumando con un toque')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
