# V29.35 · Listas de precios por grupo de clientes. Uso: python3 pruebas/ls1.py <carpeta> (demo con LST=1)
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
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())");ok=lambda:(g.locator('#modal-root [data-m=ok]').last.click(),esp(250));cl()
        if not E("wsOn()"):E("S.cfg.wholesale=Object.assign({},S.cfg.wholesale,{on:true})")
        D=E("""(()=>{S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});const P=S.products.filter(p=>p.active&&!p.archived&&p.unit==='u'&&!isKit(p)&&p.id!=='p_envio').slice(0,4);P.forEach((p,i)=>{p.price=1000000;p.cost=600000;p.floor=0;p.stock=100;p.pres=[];});P[1].rubro=P[0].rubro;const o=S.rubros.find(r=>r.kind==='rubro'&&r.id!==P[0].rubro);P[2].rubro=o.id;P[3].rubro=P[0].rubro;P[3].pres=[{lv:wsConf().levels[0].id,qty:6,unit:700000}];
          const mk=(i,n)=>{const c=Object.assign({},S.customers[0]||{},{id:'c'+i,name:n,last:'Prueba',num:9000+i,lista:'',status:'activo',elim:0,wa:'',taxid:''});S.customers.push(c);return c.id};return{p:P.map(x=>x.id),n:P.map(x=>pfull(x)),r:rubName(o.id),c:[mk(1,'Zulmita'),mk(2,'Dario')]}})()""")
        E("go('listas')");esp(400);chk('Creá tu primera lista' in g.inner_text('#view'),'pantalla vacía explica qué es');E("A.lsNueva()");esp(200);ok();chk('nombre' in g.locator('.merr').last.inner_text(),'pide nombre');g.fill('#le-n','Revendedores');ok();chk('porcentaje' in g.locator('.merr').last.inner_text(),'pide regla');g.fill('#le-v','10');chk('Ejemplo' in g.locator('#le-e').inner_text(),'muestra un ejemplo')
        g.fill('#lx-w','Rubro: '+D['r']);g.select_option('#lx-k','costo');g.fill('#lx-v','25');g.locator('#lx-ok').click();g.fill('#lx-w',D['n'][1]);g.select_option('#lx-k','fijo');g.fill('#lx-v','8.500');g.locator('#lx-ok').click();chk(g.locator('#le-x li').count()==2,'dos excepciones',g.locator('.merr').last.inner_text());g.screenshot(path=f'/tmp/ls_e{w}.png');ok();esp(200)
        chk(g.locator('#lg-q').count()==1,'después de crear pide los clientes');g.fill('#lg-q','Zulmita');esp(100);g.locator('#lg-r [data-c]').first.click();chk(E("custById('c1').lista===S.cfg.listas[0].id"),'agrega el cliente');cl();E("rerender()");g.screenshot(path=f'/tmp/ls_a{w}.png')
        pr=lambda i,c,q=1:E("([i,c,q])=>{const r=priceResolve(prod(i),q,{cust:custById(c),chan:'mayorista'});return[r.amt||r.price*q,r.rule,r.why]}",[D['p'][i],c,q])
        chk([pr(i,'c1')[0] for i in(0,1,2)]==[900000,850000,750000],'10 % general, precio fijo y costo + 25 %',[pr(i,'c1') for i in(0,1,2)]);chk(pr(0,'c2')[0]==1000000 and pr(0,'')[0]==1000000,'los demás pagan el precio normal')
        chk(pr(3,'c1',6)[0]==4200000,'si por cantidad le conviene más, paga ese',pr(3,'c1',6));E("S.agreements.push({id:'ag1',cust:'c1',pid:'%s',price:800000,pct:0,from:'',to:'',active:true})"%D['p'][0]);chk(pr(0,'c1')[0]==800000,'el acuerdo propio manda');E("S.agreements=S.agreements.filter(a=>a.id!=='ag1')")
        E("S.cfg.listas[0].rd=5000");E("prod('%s').price=1234500"%D['p'][0]);chk(pr(0,'c1')[0]==1110000,'redondea a $ 50',pr(0,'c1'));E("S.cfg.listas[0].rd=0;prod('%s').price=1000000"%D['p'][0])
        # Vender de verdad
        E("pos.lines=[];go('vender')");esp(400);cl();E("i=>A.padd({dataset:{id:i}})",D['p'][0]);esp(150);E("pos.cust='c1';posCart()");esp(200);chk(E("pos.lines[0].price")==900000 and 'Lista' in g.inner_text('#pcart'),'Vender: al elegir el cliente cambia el precio',g.inner_text('#pcart')[:300]);g.screenshot(path=f'/tmp/ls_v{w}.png')
        r=E("(()=>{const r=commitSale('efectivo',false,'',pos.lines,{custId:'c1',ws:{chan:'mayorista'}});pos.lines=[];pos.cust='';posCart();return r.err||[r.sale.total,r.sale.items[0].ll,r.sale.wch]})()");chk(r==[900000,'Revendedores','minorista'],'cobra con la lista y queda guardada',r)
        E("prod('%s').floor=950000"%D['p'][0]);r=E("i=>{const p=prod(i);const L=[{pid:i,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,unit:'u',list:p.price}];return (commitSale('efectivo',false,'',L,{custId:'c1',ws:{chan:'mayorista'}}).err||'')}",D['p'][0]);chk('piso' in r,'respeta el precio mínimo',r);E("prod('%s').floor=0"%D['p'][0])
        # ficha, ver, apagar, eliminar, permisos
        chk(E("(()=>{const d=document.createElement('div');d.innerHTML=wsCustCard(custById('c1'));return d.querySelector('#wc-ls').value===S.cfg.listas[0].id})()"),'se ve en la ficha del cliente');E("go('listas')");esp(200);E("A.lsVer({dataset:{id:S.cfg.listas[0].id}})");esp(200);g.fill('#ls-q',D['n'][0][:12]);esp(100);chk('$ 9.000' in g.locator('#ls-t').inner_text().replace('\xa0',' '),'ver precios');g.screenshot(path=f'/tmp/ls_p{w}.png');chk(E("(()=>{const r=EXPORTS.lista_precios.rows();return r.length>0&&r[0].length===5})()"),'exporta');chk(E("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde')
        E("S.cfg.listas[0].on=false");chk(pr(0,'c1')[0]==1000000,'apagada: precio normal');E("S.cfg.listas[0].on=true;edit=0;A.lsEdita({dataset:{id:S.cfg.listas[0].id}})");esp(200);g.locator('#le-del').click();esp(150);g.locator('#modal-root [data-m=ok]').last.click();esp(250);chk(E("S.cfg.listas.length===0&&!custById('c1').lista"),'eliminar devuelve los clientes al precio normal')
        E("window._r=user.role;user.role='mostrador'");chk(not E("scrOk('listas')"),'el mostrador no las cambia');E("user.role=window._r");chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er[:2])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
