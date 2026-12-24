import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1]
er=[]
def abre(b,w,touch):
    c=b.new_context(viewport={'width':w,'height':844 if touch else 850},has_touch=touch,is_mobile=touch,service_workers='block');g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto(U+'#acceso');g.wait_for_timeout(2500);g.evaluate("(document.querySelector('button[data-lgu]')||document.querySelector('[data-act=login]')).click()");g.wait_for_timeout(2500)
    g.evaluate("""(()=>{document.querySelectorAll('#vbr-ov,#modal-root .ov,#vbg-ov,.vbg-ov').forEach(x=>x.remove());const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!(typeof frPorG==='function'&&frPorG(x))&&!(x.variants||[]).length);window._a=L[0].id;window._b=L[1].id;L[0].barcode='7790001000015';L[1].barcode='7790001000022';L[0].stock=L[1].stock=500;L[0].name='Zumbita uno';L[1].name='Palmiro dos';go('vender');})()""");g.wait_for_timeout(900)
    g.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");return g
ST="JSON.stringify({f:document.activeElement&&(document.activeElement.dataset.fld||document.activeElement.id||document.activeElement.tagName),v:document.activeElement&&document.activeElement.value,l:pos.lines.map(l=>[l.name.slice(0,8),l.qty])})"
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    g=abre(b,1366,False)
    def scan(c):
        for k in c: g.keyboard.press(k,delay=2)
        g.keyboard.press('Enter');g.wait_for_timeout(400)
    g.fill('#psearch','zumbita');g.wait_for_timeout(300);g.keyboard.press('Enter');g.wait_for_timeout(300);print('buscar+Enter',g.evaluate(ST))
    g.keyboard.type('3');g.keyboard.press('Enter');g.wait_for_timeout(200);print(' 3 Enter',g.evaluate(ST))
    scan('7790001000022');print('lector',g.evaluate(ST));scan('7790001000022');print('lector otra vez',g.evaluate(ST));scan('7790001000015');print('lector otro',g.evaluate(ST))
    g.mouse.move(700,600);g.wait_for_timeout(500);g.fill('#psearch','palmiro');g.wait_for_timeout(300);g.locator('[data-act=padd]').first.click();g.wait_for_timeout(300);print('tocar',g.evaluate(ST));scan('7790001000015');print('lector sobre cantidad',g.evaluate(ST))
    m=abre(b,390,True);m.fill('#psearch','zumbita');m.wait_for_timeout(300);m.locator('[data-act=padd]').first.tap();m.wait_for_timeout(600);print('celu tocar',m.evaluate(ST));m.evaluate("typeof asisInit=='function'");m.fill('#pq-bar input','5');m.wait_for_timeout(500);print(' escribe 5',m.evaluate(ST));m.screenshot(path='/tmp/q1.png');m.tap('[data-pq="1"]');m.wait_for_timeout(100);print(' +',m.evaluate(ST));m.fill('#psearch','palmiro');m.wait_for_timeout(300);m.locator('#pgrid [data-act=padd]').first.tap();m.wait_for_timeout(300);print('otro',m.evaluate(ST));m.keyboard.type('12');m.tap('[data-pq=ok]');m.wait_for_timeout(200);print('listo',m.evaluate(ST),m.locator('#pq-bar').is_hidden());m.evaluate("addByCode('7790001000015')");m.wait_for_timeout(200);print('codigo celu',m.evaluate(ST));m.evaluate("go('inicio')");m.wait_for_timeout(500);print('se va',m.locator('#pq-bar').is_hidden())
    def lento(c):
        for k in c: g.keyboard.press(k);g.wait_for_timeout(110)
        g.keyboard.press('Enter');g.wait_for_timeout(400)
    g.evaluate("pos.lines=[];pos.sel=-1;posCart()");scan('7790001000022');lento('7790001000015');print('lector lento',g.evaluate(ST));g.keyboard.type('4');g.keyboard.press('Enter');g.wait_for_timeout(200);print('4 Enter',g.evaluate(ST));g.evaluate("(()=>{const p=S.products.find(x=>x.unit==='kg'&&x.active);if(p)A.padd({dataset:{id:p.id}});})()");g.wait_for_timeout(300);print('por kilo',g.evaluate(ST));print(er)
