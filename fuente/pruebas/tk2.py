# V28.5 · un equipo que toma un número ya usado sigue la numeración de tickets. Uso: python3 pruebas/tk2.py file:///…/index.html (demo)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto(sys.argv[1]+'#acceso');g.wait_for_timeout(2500)
    g.evaluate("(document.querySelector('button[data-lgu]')||document.querySelector('[data-act=login]')).click()");g.wait_for_timeout(1500)
    r=g.evaluate("""(()=>{const c=S.tenant.caja;const mx=seqDe(S.sales,c+'-');S.seq={};if(!openSess())S.sessions.push({id:uid(),caja:c,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});
     const q=S.products.find(x=>x.active&&x.unit==='u'&&x.stock>3&&!x.vars&&!isKit(x));const v=()=>commitSale('efectivo',false,'local',[{pid:q.id,name:q.name,rubro:q.rubro,qty:1,price:q.price,cost:q.cost,list:q.price}]);
     const a=v(),z=v();return [mx,a.err||'',seqDe(S.sales,c+'-'),S.sales.filter(s=>s.n===c+'-'+(mx+1)).length,S.sales.filter(s=>s.n===c+'-1').length]})()""");b.close()
print(r,'OK' if r[2]==r[0]+2 and r[3]==1 and r[4]<=1 else 'FALLA')
