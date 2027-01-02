from cap import *
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--lang=es-AR']);p=P(b,'mostrador');
    p.p.add_style_tag(content='.ej,.tag-ej,.bej{display:none!important}');EJ="document.querySelectorAll('#view *').forEach(e=>{if(!e.children.length&&e.textContent.trim()==='ej.')e.style.display='none'})"
    p.go('clientes');p.e(EJ);p.sh('aF0');p.top('^0001$',90);p.sh('aF1')
    p.go('inventario');p.bt('Stock bajo');p.w(600);p.e(EJ);p.top('^Lácteos y fiambrería$',160);p.e("scrollBy({top:0})");p.sh('aS1')
    # cierre con $2.300 de menos
    p.rol('mostrador');p.e("S.holds=[]");p.go('contar')
    def cargar():
        q=p.e("arqueoCalc(openSess(),arqInputs(openSess())).expectedCash")/100-2300
        for i in(20000,10000,2000,1000,500,200,100):
            if p.p.locator(f'#ct-b{i}').count():n=int(round(q)//i);p.p.fill(f'#ct-b{i}',str(n));p.w(80);q-=n*i
        p.p.fill('#ct-mo',str(int(round(q))))
    cargar();p.sh('aC0')
    for _ in range(2):
        p.w(300);p.p.click('[data-act=ctlEntregar]');p.w(300);p.p.locator('#modal-root [data-m=ok]').last.click();p.w(600)
        if _==0:cargar()
    p.rol('admin');p.go('caja');p.p.add_style_tag(content='.ct-rev table{font-size:12px}.ct-rev td,.ct-rev th{padding:7px 4px!important;letter-spacing:0!important}.ct-rev th{font-size:9.5px!important}')
    p.e("document.querySelector('.ct-rev').scrollIntoView({block:'start'});scrollBy(0,-100);document.querySelectorAll('.ct-rev *').forEach(e=>{if(e.scrollWidth>e.clientWidth+4)e.scrollLeft=999})");p.sh('aC1');p.fin()
