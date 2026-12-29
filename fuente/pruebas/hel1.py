# V29.36 · Heladería dentro de Cafetería. Uso: python3 pruebas/hel1.py <carpeta de cafetería>
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:400]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':800}).new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout
        g.goto(f'file://{R}/index.html#acceso');esp(2500);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#vbg-ov,#modal-root .ov').forEach(x=>x.remove())");cl()
        chk(E("G()&&S.products.filter(p=>/^h_/.test(p.id)).length")==8 and E("S.rubros.some(r=>r.id==='dp-hel')"),'8 productos de heladería y su rubro')
        E("S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0})")
        # sabores
        E("go('dpsabores')");esp(400);cl();chk('Pistacho' in g.inner_text('#view') and 'Se terminó' in g.inner_text('#view'),'pantalla de sabores',g.inner_text('#view')[:200]);g.screenshot(path=f'/tmp/he_s{w}.png');chk(E("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');g.locator('.sb-t',has_text='Limón').click();esp(200);chk(E("dpSabs().find(x=>x.n==='Limón').on")==False,'marcar «Se terminó»')
        E("A.sbNuevo()");esp(150);g.fill('#sb-n','limon');g.locator('#modal-root [data-m=ok]').last.click();chk('ya está' in g.locator('.merr').last.inner_text(),'no repite sabores');g.fill('#sb-n','Mate cocido');g.locator('#modal-root [data-m=ok]').last.click();esp(150);chk(E("dpSabs().some(x=>x.n==='Mate cocido'&&x.on)"),'agrega un sabor');cl()
        # mozo
        E("dpCompose({ch:'mozo',t:G().tables[0].id})");esp(250);g.locator('[data-cc=dp-hel]').click();esp(100);g.locator('[data-cadd=h_cua]').click();esp(150);B=lambda t:g.locator('#modal-root .ov').last.locator('[data-sb]',has_text=t).first
        chk(B('Limón').is_disabled(),'el que se terminó no se elige');g.locator('#modal-root [data-m=ok]').last.click();chk('al menos un sabor' in g.locator('.merr').last.inner_text(),'pide un sabor')
        for t in('Tramontana','Sambayón','Vainilla'):B(t).click()
        g.screenshot(path=f'/tmp/he_m{w}.png');B('Granizado').click();chk('Ya elegiste 3' in g.locator('.merr').last.inner_text(),'respeta el máximo');g.locator('#modal-root [data-m=ok]').last.click();esp(200);t=g.inner_text('#dp-cmp');chk('Sabores: Tramontana, Sambayón, Vainilla' in t,'sabores en el pedido',t[-300:]);g.locator('#modal-root [data-m=ok]').last.click();esp(300);cl()
        o=E("(()=>{const o=G().orders[G().orders.length-1];return[o.items[0].sab,dpLinesHTML(o),dpOrderTot(o)]})()");chk(o[0]==['Tramontana','Sambayón','Vainilla'] and 'Tramontana' in o[1] and o[2]==750000,'salen en la comanda de cocina',o)
        # carta del cliente
        r=E("DP_API.send({name:'Ana',tel:'3875550123',modo:'retiro',lines:[{pid:'h_med',qty:1,sab:['Limón','Inventado']}]})");chk(not r['ok'] and 'sabores' in r['msg'],'la carta no acepta sabores terminados',r)
        r=E("DP_API.send({name:'Ana',tel:'3875550123',modo:'retiro',lines:[{pid:'h_med',qty:1,sab:['Chocolate','Chocolate','Vainilla','Limón']}]})");chk(r['ok'] and E("G().orders[G().orders.length-1].items[0].sab.join()")=='Chocolate,Vainilla','pedido del cliente con sabores válidos',r)
        # por peso en Vender
        q=E("(()=>{const p=prod('in-helado'),a=stockOf(p);const L=[{pid:p.id,name:p.name,rubro:p.rubro,qty:0.35,price:p.price,cost:p.cost,unit:'kg',list:p.price}];const r=commitSale('efectivo',false,'',L,{});return r.err||[p.unit,p.posHide,r.sale.total,Math.round((a-stockOf(p))*1000)]})()");chk(q==['kg',False,910000,350],'350 g por peso: cobra y descuenta stock',q)
        q=E("(()=>{const h=prod('in-helado'),a=stockOf(h),p=prod('h_kil');const r=commitSale('efectivo',false,'',[{pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:0,unit:'u',list:p.price}],{});return r.err||Math.round((a-stockOf(h))*1000)})()");chk(q==1000,'el pote de 1 kg descuenta 1 kg de helado',q)
        E("go('vender')");esp(400);cl();E("A.padd({dataset:{id:'in-helado'}})");esp(250);chk(E("pos.lines[0].unit")=='kg' and '(Kg.)' in g.inner_text('#pcart'),'en Vender la cantidad va en kilos');E('pos.lines=[]');cl()
        E("DPU.ficha='h_cop';go('dpfichas')");esp(300);chk('Copa helada' in g.inner_text('#view') and 'undefined' not in g.inner_text('#view'),'ficha técnica')
        # quien ya tenía la demo
        chk(E("(()=>{S.products=S.products.filter(p=>!/^h_|^in-(helado|cucu|vasito|pote)$/.test(p.id));S.rubros=S.rubros.filter(r=>r.id!=='dp-hel');delete S.cfg.helMig;G();return S.products.filter(p=>/^h_/.test(p.id)).length===8&&S.rubros.some(r=>r.id==='dp-hel')})()"),'a quien ya la había abierto también le aparece');chk(E("verifyAudit()")==0,'auditoría íntegra')
        # carta real
        f=b.new_context(viewport={'width':390,'height':800}).new_page();f.set_default_timeout(6000);f.goto(f'file://{R}/index.html');esp(3000);fr=[x for x in f.frames if x.query_selector('[data-a=cat]')]
        if fr:
            x=fr[0];[y.evaluate("document.querySelectorAll('#vbg-ov,#vbr-ov').forEach(o=>o.remove())") for y in f.frames];x.locator('[data-a=cat][data-v=dp-hel]').click();x.locator('[data-id=h_cua]').click();x.locator('[data-a=addok]').click();chk('al menos un sabor' in x.inner_text('#esb'),'carta: pide sabores');[x.locator('[data-a=sab]',has_text=t).first.click() for t in('Tramontana','Vainilla')];f.wait_for_timeout(200);f.screenshot(path='/tmp/he_c.png');chk(x.locator('[data-a=sab]',has_text='Pistacho').is_disabled(),'carta: sin el que se terminó');x.locator('[data-a=addok]').click();x.locator('[data-a=tab][data-v=pedido]').first.click();chk('Sabores: Tramontana, Vainilla' in x.inner_text('#root'),'carta: en mi pedido')
        else:chk(False,'no abrió la carta',[y.url[:60] for y in f.frames])
        chk(not er,'sin errores',er[:2])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
