# V29.3 · Reparto del arqueo con los números reales del 26/12. Uso: python3 pruebas/rq1.py file:///…/index.html
import sys
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1366,390):
        pg=b.new_page(viewport={'width':w,'height':860});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(3000)
        ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())")
        chk(ev("ownerMode()")is False,f'{w}: negocio con socios')
        ev("""(()=>{S.cfg.tax={};S.rubros=S.rubros.filter(r=>r.kind!=='rubro').concat([{id:'rn',name:'Bebidas',kind:'rubro',owner:'Nico',reparte:true},{id:'rj',name:'Drugstore',kind:'rubro',owner:'Juan',reparte:true}]);S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sales=[];S.movs=[];S.arqDraft={};
          S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});const v=(id,r,pr,g)=>S.sales.push({id,n:id,ts:now(),user:user.name,caja:S.tenant.caja,sessId:'zz',items:[{pid:'x'+r,name:'x',rubro:r,qty:1,price:pr,cost:pr-g,disc:0}],total:pr,method:'efectivo',pays:[{m:'efectivo',a:pr}],status:'ok',fee:0});
          v('v1','rn',17830000,4301500);v('v2','rj',27850000,7651400);go('arqueo');})()""");pg.wait_for_timeout(700)
        C="(()=>{const c=arqCtx();return[c.a.netSum,c.a.reparte.map(r=>r.final),c.a.reparte.map(r=>r.sep),c.a.reparte.map(r=>r.lleva)]})()"
        pg.fill('#aq-g','260000');pg.wait_for_timeout(200);t=pg.locator('#arq-warn').inner_text();chk('Otros gastos del día' in t and '260.000' in t,'dice cuál es el gasto que se come la ganancia: '+t[:90]);r=pg.locator('#arq-prev').inner_text();chk('Nico $ 30.000 · Juan $ 30.000' in r and 'revisá lo cargado' in r,'el informe muestra los 30.000 de cada uno')
        pg.fill('#aq-g','26000');pg.wait_for_timeout(200);chk(ev(C)==[3352900,[1676450,1676450],[3000000,3000000],[4676450,4676450]],'119.529 − 26.000 − 60.000 = 33.529, la mitad cada uno %s'%ev(C));chk(pg.locator('#arq-warn .errbox').count()==0,'sin aviso rojo')
        r=pg.locator('#arq-prev').inner_text();i=[r.find(x) for x in('Ganancia de ventas: Nico','− Gastos','− Impuestos','Lo que sobra')];chk(-1 not in i and i==sorted(i),'orden: ganancia, gastos, impuestos, lo que sobra');print(r[r.find('Liquidación'):][:620]) if w==390 else 0
        pg.fill('#aq-g','');ev("S.employees=[{id:'e1',name:'Guille',rate:325000,active:true}];Object.assign(arqDraft(arqSess()),{empId:'e1',hours:'8'});rerender()");pg.wait_for_timeout(300);chk(ev(C)[0]==3352900,'igual si el empleado se carga por horas')
        pg.fill('#aq-h','20');pg.wait_for_timeout(200);chk('Impuesto no cubierto' in pg.locator('#arq-warn').inner_text(),'si de verdad no alcanza para impuestos, lo avisa');chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');pg.locator('#arq-prev').screenshot(path='/tmp/rq%d.png'%w);pg.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
