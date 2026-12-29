# V29.37 · Descuento en % por renglón. Uso: python3 pruebas/bon1.py <carpeta> (demo con BON=1 LST=1)
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:400]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':800}).new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout
        g.goto(f'file://{R}/index.html#acceso');esp(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())");cl()
        D=E("""(()=>{S.cfg.wholesale=Object.assign({},S.cfg.wholesale,{on:true});S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});const P=S.products.filter(p=>p.active&&!p.archived&&p.unit==='u'&&!isKit(p)&&p.id!=='p_envio').slice(0,2);P.forEach(p=>{p.price=1000000;p.cost=600000;p.floor=0;p.stock=100;p.pres=[];});P[1].pres=[{lv:wsConf().levels[0].id,qty:6,unit:700000}];S.cfg.listas=[{id:'L',name:'Rev',on:true,k:'desc',v:20,rd:0,ex:[]}];S.customers.push(Object.assign({},S.customers[0],{id:'c1',name:'Zul',last:'P',num:9001,lista:'L',status:'activo',elim:0,wa:'',taxid:''}));pos.lines=[];go('vender');return P.map(x=>x.id)})()""");esp(400);cl()
        f=lambda x,i=0:g.locator(f'#pcart [data-line="{i}"][data-fld="{x}"]');
        def pon(x,v,i=0):f(x,i).fill(v);f(x,i).evaluate("e=>e.dispatchEvent(new Event('change',{bubbles:true}))");esp(120)
        L=lambda i=0:E("i=>{const l=pos.lines[i];return[l.price,l.bon||0,l.man||0,l.list]}",i)
        E("i=>A.padd({dataset:{id:i}})",D[0]);esp(700);chk(f('bon').count()==1,'el renglón tiene «Desc. %»');pon('bon','10');chk(L()[:2]==[900000,10] and '10 % de descuento' in g.inner_text('#pcart') and 'como precio de' not in g.inner_text('#pcart'),'10 % de $ 10.000 = $ 9.000',[L(),g.inner_text('#pcart')[:300]]);chk(E("document.querySelector('#pcart .f4').scrollWidth<=document.querySelector('#pcart .f4').clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1"),'entra en la pantalla');g.locator('#pcart .cline').first.scroll_into_view_if_needed();g.screenshot(path=f'/tmp/bo{w}.png')
        pon('qty','3');chk(E("posTotal()")==2700000 and L()[1]==10,'al cambiar la cantidad se mantiene',L());E("pos.cust='c1';posCart()");chk(L()[0]==720000,'se suma a la lista del cliente (−20 % y −10 %)',L());E("pos.cust='';posCart()");chk(L()[0]==900000,'sin cliente vuelve');pon('bon','15,5');chk(L()[:2]==[845000,15.5],'acepta decimales y reemplaza',L());pon('bon','');chk(L()==[1000000,0,0,1000000],'vacío: vuelve al precio normal',L())
        pon('bon','120');chk(L()[1]==0,'no acepta 100 % o más');pon('price','8.000');pon('bon','10');chk(L()[:2]==[720000,10],'sobre un precio puesto a mano');pon('bon','0');chk(L()[0]==800000 and L()[2]==1,'vuelve al precio puesto a mano',L());pon('bon','10');pon('price','5.000');chk(L()[:2]==[500000,0],'cambiar el precio a mano saca el descuento',L())
        E("pos.lines=[];posCart()");E("i=>A.padd({dataset:{id:i}})",D[1]);esp(700);pon('bon','10');pon('qty','6');b0=E("(()=>{const r=priceResolve(prod('%s'),6,{cust:null,chan:wsChan()});return r.amt?Math.round(r.amt/6):r.price})()"%D[1]);chk(L()[0]==round(b0*.9),'respeta el precio por cantidad',[L(),b0])
        E("prod('%s').floor=900000"%D[1]);r=E("(()=>{const r=commitSale('efectivo',false,'',pos.lines,{ws:{chan:'minorista'}});return r.err||''})()");chk('piso' in r,'respeta el precio mínimo',r);E("prod('%s').floor=0"%D[1])
        r=E("(()=>{const T=posTotal(),r=commitSale('efectivo',false,'',pos.lines,{ws:{chan:'minorista'}});if(r.err)return r.err;const h=ticketHTML(r.sale);return[r.sale.total===T,r.sale.items[0].bo,/10 % de descuento/.test(h)]})()");chk(r==[True,10,True],'se cobra, queda guardado y sale en el ticket',r)
        # permiso del encargado
        E("pos.lines=[];S.cfg.ctl=Object.assign({},S.cfg.ctl,{lim:20,obl:true});window._r=user.role;user.role='mostrador';posCart()");E("i=>A.padd({dataset:{id:i}})",D[0]);esp(700);pon('bon','15');chk(L()[1]==15 and g.locator('#modal-root .ov').count()==0,'15 %: no pide permiso');pon('bon','30');esp(200);chk('Rebaja de 30' in g.inner_text('#modal-root'),'30 %: pide permiso del encargado',g.inner_text('#modal-root')[:200]);g.locator('#modal-root [data-m=x]').last.click();esp(200);chk(L()[0]>700000,'sin permiso no queda el 30 %',L());cl();E("user.role=window._r;S.cfg.ctl.lim=0")
        E("pos.lines=[];pos.cust='';posCart()");chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er[:2])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
