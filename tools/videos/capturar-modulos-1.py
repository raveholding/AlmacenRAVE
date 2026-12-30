from cap import *
V=sys.argv[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    if '1' in V:
        p=P(b,'mostrador');p.e("(()=>{const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!(x.variants||[]).length&&!x.serv&&/Yerba|Gaseosa cola/.test(x.name));window._a=L[0].id;window._b=L[1].id})()")
        p.rol('mostrador');p.e("S.holds=[]")
        # ticket borrado
        p.go('vender');p.e("A.padd({dataset:{id:_a}})");p.e("A.padd({dataset:{id:_b}})");p.w(500);p.e("A.pclear()");p.w(400);p.e("document.querySelectorAll('[name=mt]')[1].click()");p.sh('caM0');p.p.locator('#modal-root [data-m=ok]').last.click();p.w(400)
        p.e("(()=>{const V=S.sales.filter(s=>s.status==='ok').slice(-3);audit('REBAJA_AUTORIZADA','Aceite de girasol (1,5 lt) · $ 4.300 → $ 3.000 (-30 %)',{nw:'130000'});audit('ANULAR_VENTA','Venta '+V[0].n+' · '+money(V[0].total)+' · motivo: el cliente se arrepintió')})()")
        # conteo ciego: el encargado de la caja cuenta 18 mil menos
        p.go('contar');p.sh('caC0');esp=p.e("arqueoCalc(openSess(),arqInputs(openSess())).expectedCash")/100;print('esperado',esp);q=esp-18000
        for i in(20000,10000,2000,1000,500,200,100):
            if p.p.locator(f'#ct-b{i}').count():n=int(round(q)//i);p.p.fill(f'#ct-b{i}',str(n));p.w(80);q-=n*i
        p.p.fill('#ct-mo',str(int(round(q))));p.sh('caC1');
        for _ in range(2):
            p.w(300);print(p.e("document.querySelector('#ct-tot').innerText"));p.p.click('[data-act=ctlEntregar]');p.w(300);p.p.locator('#modal-root [data-m=ok]').last.click();p.w(600);p.sh('caC2' if _==0 else 'caC3')
            if _==0:
                q=esp-18000
                for i in(20000,10000,2000,1000,500,200,100):
                    if p.p.locator(f'#ct-b{i}').count():n=int(round(q)//i);p.p.fill(f'#ct-b{i}',str(n));p.w(80);q-=n*i
                p.p.fill('#ct-mo',str(int(round(q))))
        p.rol('admin');p.go('caja');p.p.add_style_tag(content='.ct-rev table{font-size:12px}.ct-rev td,.ct-rev th{padding:7px 4px!important;letter-spacing:0!important}.ct-rev th{font-size:9.5px!important}');p.e("document.querySelector('.ct-rev').scrollIntoView({block:'start'});scrollBy(0,-100);document.querySelectorAll('.ct-rev *').forEach(e=>{if(e.scrollWidth>e.clientWidth+4)e.scrollLeft=999})");p.sh('caD0')
        p.go('control','caR0');p.top('^Tickets sin cobrar$',200);p.sh('caR1');p.e("document.querySelector('[data-act=ctlVer]')&&document.querySelector('[data-act=ctlVer]').click()");p.w(500);p.sh('caV0');p.go('auditoria');print(p.top('ANULAR_VENTA|Anul',200));p.sh('caA0');p.fin()
    if '3' in V:
        p=P(b,'mostrador');p.go('dolar','prD0');print(p.e("[...document.querySelectorAll('#view input')].map(e=>e.id+':'+e.value).join()"));I=p.p.locator('#view input').first;I.fill('1620');I.press('Tab');p.w(500);p.sh('prD1');p.bt('Aplicar') if p.e("[...document.querySelectorAll('#view button')].some(e=>/Aplicar/.test(e.innerText)&&!e.disabled)") else print([p.e("document.querySelector('#view').innerText.slice(0,400)")]);p.sh('prD2');p.p.locator('#modal-root [data-m=ok]').last.click() if p.p.locator('#modal-root [data-m=ok]').count() else 0;p.w(600);p.sh('prD3')
        p.go('etiquetas');p.top('pendiente\\(s\\)',160);p.sh('prE0');print(p.e("S.products.filter(p=>p.usd>0).map(p=>p.name+' '+p.price/100).join(' | ')"));p.go('vender');p.e("(()=>{S.products.filter(p=>p.usd>0).slice(0,3).forEach(x=>A.padd({dataset:{id:x.id}}))})()");p.w(400);p.sh('prV0');p.fin()
        p=P(b,'mayorista');p.go('listas','prL0');p.fin()
    if '4' in V:
        p=P(b,'carniceria');p.go('produccion','stP0');print(p.e("[...document.querySelectorAll('#view button,#view h3')].map(e=>e.innerText.trim()).join(' | ')"));p.e("document.querySelector('#view .pd-c [data-act=pdHacer]').click()");p.w(400);p.sh('stP1');p.fin()
        p=P(b,'mayorista');p.go('repesc','stR0');p.go('proveedores');p.bt('Orden de compra');p.sh('stO0');p.fin()
    if '7' in V:
        p=P(b,'distribuidora');p.go('cheques','fiC0');p.bt('Propios');p.sh('fiC1');p.bt('Recibidos');p.e("[...document.querySelectorAll('#view .card,#view [data-act=chqVer]')].find(e=>/San Cayetano/.test(e.innerText)).click()");p.w(400);p.sh('fiR0');p.cl();p.e("A.calToggle()");p.w(500);p.sh('fiK0');p.e("A.calToggle()");p.go('informes','fiI0');p.bt('Por cliente');p.top('Buscar',150);p.sh('fiI1');p.fin()
    b.close()
