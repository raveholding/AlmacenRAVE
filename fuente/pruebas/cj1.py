# V27.91 · La misma caja en la computadora y en el celular. Uso: python3 pruebas/cj1.py file:///…/index.html
import sys
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':390,'height':844},has_touch=True);ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(3000)
    ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())")
    # celular (equipo 7) con las tres cajas abiertas en la computadora
    ev("""(()=>{S.cfg.cashProfile='multi';S.sessions.forEach(s=>{if(!s.closedAt)s.closedAt=now();});S.registers=['Nico','Juan','Guille'].map((n,i)=>({id:'r'+i,name:n,code:n,type:'operational',active:true,branchId:'',parentId:''}));
      ['Nicolas','Juan','Guillermo'].forEach((n,i)=>S.sessions.push({id:'s'+i,caja:i+1,openedBy:n,openedAt:now()-36e5,opening:100000,closedAt:0,regId:'r'+i,regName:['Nico','Juan','Guille'][i],branchId:''}));
      S.tenant.caja=7;S.tenant.regId='';window._r=user.role;user.name='Guillermo';user.id='g1';user.role='supervisor';go('caja');})()""");pg.wait_for_timeout(400)
    t=lambda:pg.locator('#view').inner_text()
    chk(pg.locator('[data-act=cajaSeguir]').count()==1 and 'Guille' in pg.locator('[data-act=cajaSeguir]').inner_text(),'Guillermo ve sólo «Seguir con Caja Guille»')
    chk(pg.locator('[data-act=openCaja]').count()==0 and 'Todas las cajas están abiertas' in t(),'sin cajas libres: lo explica y no muestra un botón que falla');pg.screenshot(path='/tmp/cj1.png')
    ev("go('vender')");pg.wait_for_timeout(500);chk(ev("!!document.querySelector('#pcart [data-act=cajaSeguir]')"),'en Vender también se puede seguir con un toque')
    ev("go('caja');rerender()");pg.wait_for_timeout(300);pg.click('[data-act=cajaSeguir]');pg.wait_for_timeout(400)
    chk(ev("openSess()&&openSess().id")=='s2' and 'también en este equipo' in t(),'sigue con la misma caja');pg.screenshot(path='/tmp/cj2.png')
    x=ev("""(()=>{const p=S.products.find(p=>p.active!==false&&!p.archived&&p.unit==='u'&&p.price>0&&!isKit(p)&&!p.vars);p.stock=50;pos.lines.length=0;pos.lines.push({pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,unit:p.unit,list:p.price});
      const n0=arqueoCalc(openSess(),arqInputs(openSess())).total;const f=typeof commitSale==='function'?commitSale:null;window._p=p.price;S.sales.push({id:'v1',n:'7-1',ts:now(),user:user.name,caja:7,sessId:openSess().id,items:[{pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,disc:0}],total:p.price,method:'efectivo',pays:[{m:'efectivo',a:p.price}],status:'ok',fee:0});
      const e=addMov('egreso',S.rubros.find(r=>r.kind==='rubro').id,'prueba',1000);return [n0,arqueoCalc(openSess(),arqInputs(openSess())).total,e,S.movs[S.movs.length-1].sessId]})()""")
    chk(x[1]-x[0]==ev('_p') and x[3]=='s2','venta y egreso del celular suman a la caja de la compu '+str(x[2]))
    ev("user.name='Juan';user.id='j1';user.role=window._r;go('caja');rerender()");pg.wait_for_timeout(300)
    chk(ev("openSess()")is None and ev("cajaSigo().map(s=>s.id).join()")=='s1,s0,s2','otro usuario en el mismo celular elige la suya; el administrador ve todas, la suya primero')
    pg.click('[data-act=cajaSeguir] >> nth=0');pg.wait_for_timeout(300);chk(ev("openSess().id")=='s1','Juan sigue con la suya');ev("user.name='Guillermo';user.id='g1'");chk(ev("openSess().id")=='s2','cada usuario conserva la suya')
    ev("user.role='supervisor';user.name='Juan';user.id='j1';user.role=window._r;go('arqueo');rerender()");pg.wait_for_timeout(500);chk('se vendió desde más de un equipo' in t(),'el arqueo avisa antes de cerrar')
    ev("go('caja');rerender()");pg.wait_for_timeout(300);pg.click('[data-act=cajaSoltar]');pg.wait_for_timeout(300);chk(ev("openSess()")is None and not ev("S.sessions.find(s=>s.id==='s1').closedAt"),'dejar de usarla no la cierra')
    ev("cjSet('s1');S.sessions.find(s=>s.id==='s1').closedAt=now();go('caja');rerender()");pg.wait_for_timeout(300);chk(ev("openSess()")is None and ev("document.querySelector('#ap-reg').value")=='r1','al cerrarse se suelta sola y propone abrir la caja de Juan')
    pg.fill('#ap','0');pg.click('[data-act=openCaja]');pg.wait_for_timeout(300);chk(ev("openSess()&&openSess().regName")=='Juan' and ev("openSess().caja")==7,'abrir una caja propia sigue igual')
    # número de equipo
    chk(ev("(async()=>{const f=window.fetch;window.fetch=async()=>new Response('[{\"nro\":1},{\"nro\":2},{\"nro\":4}]',{status:200,headers:{'content-type':'application/json'}});cl.comercio={id:'x'};cl.ses={access:'a',exp:Date.now()+9e6,refresh:'r'};try{return await cajaNroSolo(true)}finally{window.fetch=f;cl.comercio=null;cl.ses=null}})()")=='3','número de equipo libre, sin preguntar')
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
