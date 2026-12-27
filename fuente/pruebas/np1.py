# V29.2 · Producto ↔ Compras. Uso: python3 pruebas/np1.py file:///…/index.html (demo compilada con NPC=1)
import sys
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w in(1366,390):
        cx=b.new_context(viewport={'width':w,'height':860});pg=cx.new_page();pg.set_default_timeout(6000);ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:250]));pg.on('console',lambda m:m.type=='error' and 'producto:' in m.text and errs.append(m.text[:250]))
        pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);pg.add_style_tag(content='.pr .pr-p[hidden]{display:block!important}');ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(3000)
        ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())")
        ev("""(()=>{S.suppliers=[{id:'pv1',razon:'Distribuidora Norte',cuit:'30712345671',iva:'Responsable Inscripto',saldo:0,activo:true},{id:'pv2',razon:'Bebidas del Valle',cuit:'30700000001',iva:'Responsable Inscripto',saldo:0,activo:true}];S.receipts=[];S.pOrders=[];S.supLedger=[];S.repo=[];go('inventario');})()""");pg.wait_for_timeout(500)
        R=ev("S.rubros.find(r=>r.kind==='rubro').id")
        # --- alta simple: sólo lo obligatorio
        ev("A.pedit({dataset:{id:''}})");pg.wait_for_timeout(300);chk(pg.locator('.dlg.np').count()==1,f'{w}: formulario por secciones')
        ids='pm-n,pm-r,pm-u,pm-c,pm-t,pm-p,pm-f,pm-st,pm-b,pm-sub,pm-gr,pm-plu,pm-mk,pm-d,pm-e,pm-m,pm-a'.split(',');chk(all(ev("!!document.getElementById('%s')"%i) for i in ids),'siguen todos los campos de siempre')
        chk(ev("(()=>{const m=document.querySelector('.dlg.np .mb');return m.scrollWidth<=m.clientWidth+1})()"),'sin desborde');pg.screenshot(path='/tmp/np_a%d.png'%w);chk(ev("(()=>{const r=document.querySelector('.dlg.np .mf').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>0})()"),'Guardar siempre a la vista')
        pg.fill('#pm-n','Simple %d'%w);pg.select_option('#pm-r',R);pg.fill('#pm-f','1500');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(500)
        x=ev("S.products.find(p=>p.name==='Simple %d')"%w);chk(x and x['price']==150000 and 'iva' not in x and not x.get('sku'),'alta simple: nombre, rubro y precio');chk(ev("S.repo.length")==0,'sin datos de compra no crea reglas')
        # --- alta completa
        ev("A.pedit({dataset:{id:''}})");pg.wait_for_timeout(300);pg.fill('#pm-n','Fernet %d'%w);pg.select_option('#pm-r',R);pg.select_option('#np-pr','pv1');pg.fill('#np-sk','FB-750');pg.select_option('#np-cl','Caja');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(200)
        chk('cuántas unidades' in pg.locator('#modal-root').inner_text(),'caja sin unidades: avisa');pg.fill('#np-fa','6');pg.fill('#pm-c','1900,83');pg.locator('#np-ci').click();c=pg.input_value('#pm-c');chk(c.replace('.','') in('2300','2300,00'),'suma el IVA al costo: '+c);pg.fill('#pm-p','50');pg.wait_for_timeout(150);pg.fill('#pm-f','3500');pg.fill('#np-mi','3');pg.select_option('#np-iv','10.5');c=pg.input_value('#pm-c');chk(c.replace('.','').startswith('2100,'),'al cambiar el IVA se recalcula: '+c);pg.locator('#np-ci').click();pg.fill('#pm-c','2300')
        pg.fill('#pm-st','4');pg.screenshot(path='/tmp/np_b%d.png'%w);chk('13.800' in pg.locator('#np-bu').inner_text(),'muestra el costo por caja');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(500)
        x=ev("S.products.find(p=>p.name==='Fernet %d')"%w);F=x['id'];chk((x['cost'],x['price'],x['sku'],x['cmpL'],x['bulto'],x['iva'],x['pct'])==(230000,350000,'FB-750','Caja',6,10.5,50),'guarda costo, código, caja x 6, IVA y %');r=ev("prvRule('%s')"%F);chk(r and (r['provId'],r['min'],r['pack'])==('pv1',3,6),'proveedor y mínimo van a las reglas de reposición');chk(ev("prodStatus(prod('%s'))"%F)=='ok' and ev("(prod('%s').stock=3,prodStatus(prod('%s')))"%(F,F))=='low','«stock bajo» usa su mínimo');ev("prod('%s').stock=4"%F)
        # --- editar sin tocar nada no cambia nada
        a=ev("JSON.stringify([prod('%s').price,prod('%s').cost,prod('%s').stock,prod('%s').iva,prod('%s').bulto,prvRule('%s')])"%((F,)*6));ev("A.pedit({dataset:{id:'%s'}})"%F);pg.wait_for_timeout(300);chk(pg.input_value('#np-pr')=='pv1' and pg.input_value('#pm-p')=='50','al editar vuelve proveedor y %');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(400);chk(ev("JSON.stringify([prod('%s').price,prod('%s').cost,prod('%s').stock,prod('%s').iva,prod('%s').bulto,prvRule('%s')])"%((F,)*6))==a,'abrir y guardar no cambia precio, costo ni stock')
        # --- remito por caja
        ev("cmpS.tab='remito';go('proveedores')");pg.wait_for_timeout(500);ev("cmpNewRemito('pv1');cmpRepaint()");pg.wait_for_timeout(300);pg.fill('[data-cr=nro]','0001-%d'%w)
        pg.fill('#rc-0-p','FB-750');pg.locator('#rc-0-p').dispatch_event('change');pg.wait_for_timeout(300);chk(ev("crS.rows[0].pid")==F and pg.input_value('#rc-0-k')=='b','encuentra por código del proveedor y propone la caja');chk(pg.input_value('#rc-0-c').replace('.','') in('13800','13800,00'),'propone el costo por caja');chk(ev("document.activeElement.className.includes('r-qty')"),'pasa directo a la cantidad')
        pg.fill('#rc-0-q','2');pg.fill('#rc-0-c','15000');t=pg.locator('[data-rows=rc] .r-note').first.inner_text();chk('4 → 16' in t and '2.500' in t,'2 cajas = 12 unidades: '+t)
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'remito sin desborde')
        # crear producto desde el remito
        pg.locator('[data-act=crNuevoProd]').click();pg.wait_for_timeout(300);chk(pg.input_value('#np-pr')=='pv1' and pg.input_value('#pm-st')=='0','producto nuevo con el proveedor puesto y stock 0');pg.fill('#pm-n','Nuevo %d'%w);pg.select_option('#pm-r',R);pg.fill('#pm-c','1000');pg.fill('#pm-f','1500');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(500)
        chk(ev("crS.rows.length")==2 and ev("prod(crS.rows[1].pid).name")=='Nuevo %d'%w and ev("crS.rows[0].qty")=='2','vuelve al remito con el renglón agregado y sin perder lo cargado');pg.fill('#rc-1-q','10');pg.fill('#rc-1-c','1000');pg.screenshot(path='/tmp/np_c%d.png'%w,full_page=True)
        # borrador
        k=ev("crS.key");ev("A.crGuardar()");pg.wait_for_timeout(400);chk(ev("crB().length")==1 and pg.locator('.crb').count()==1 and ev("prod('%s').stock"%F)==4,'borrador guardado, el stock no cambia');pg.locator('[data-act=crAbrir]').click();pg.wait_for_timeout(400);chk(ev("crS.key")==k and ev("crS.rows.length")==2 and pg.input_value('#rc-0-c').replace('.','').startswith('15000'),'se abre igual y con la misma clave')
        pg.locator('[data-act=cmpRemitoGo]').click();pg.wait_for_timeout(300);pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(900)
        x=ev("prod('%s')"%F);chk((x['stock'],x['cost'],x['price'])==(16,250000,350000),'entran 12, costo $ 2.500 y el precio NO cambia solo %s'%[x['stock'],x['cost'],x['price']]);chk(ev("crB().length")==0,'el borrador se va al confirmar');chk(ev("S.suppliers[0].saldo")==4000000,'deuda = $ 40.000')
        # revisión de precios
        v=pg.locator('.rvp-r[data-pid="%s"] .rvp-i'%F).input_value();chk(v.replace('.','') in('3800','3800,00'),'sugerido manteniendo el margen: '+v);chk(pg.locator('.rvp-d.am').count()>=1,'semáforo');pg.screenshot(path='/tmp/np_d%d.png'%w,full_page=True);pg.locator('[data-act=pvAplicar]').click();pg.wait_for_timeout(400);chk(ev("prod('%s').price"%F)==380000,'al aprobar cambia el precio');chk(ev("S.audit.some(a=>a.action==='PRECIO_PRODUCTO'&&/Fernet %d/.test(a.detail||a.d||JSON.stringify(a)))"%w),'queda en auditoría')
        chk(ev("npProm('%s').prom"%F)==245000,'costo promedio 4 a $ 2.300 + 12 a $ 2.500 = $ 2.450')
        # doble confirmación con la misma clave
        n=ev("""(async()=>{const r=S.receipts[0];const s=prod('%s').stock;const z=await CMP.recibir({idempotency_key:r.key,proveedor_id:'pv1',tipo_comprobante:r.tipo,nro_comprobante:r.nro,condicion_pago:'credito',items:[{producto_id:'%s',cantidad:12,precio_costo:2500}]});return[z.repetido,prod('%s').stock-s]})()"""%(F,F,F));chk(n==[True,0],'reintentar no carga dos veces')
        # sin IVA + centavos + otro bulto
        ev("cmpNewRemito('pv1');cmpRepaint()");pg.wait_for_timeout(300);pg.fill('[data-cr=nro]','0002-%d'%w);pg.select_option('#cr-civa','sin');S1=ev("cmpProdIndex().labelOf.get(S.products.find(p=>p.name==='Simple %d').id)"%w);pg.fill('#rc-0-p',S1);pg.wait_for_timeout(300);pg.select_option('#rc-0-k','o');pg.wait_for_timeout(200);pg.locator('.r-f').first.fill('7');pg.fill('#rc-0-q','1');pg.fill('#rc-0-c','1000')
        pg.fill('[data-cr=decl]','1210');t=pg.locator('#cr-declwarn').inner_text();chk('redondeo' in t,'$ 1.000 + IVA en 7 unidades: '+t);pg.locator('[data-act=cmpRemitoGo]').click();pg.wait_for_timeout(300);pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(700);x=ev("S.products.find(p=>p.name==='Simple %d')"%w);chk((x['cost'],x['bulto'])==(17286,7),'costo con IVA $ 172,86 y recuerda el bulto %s'%[x['cost'],x.get('bulto')])
        # IVA en la venta
        ev("S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0})")
        z=ev("[ivaIt('%s'),ivaIt(S.products.find(p=>p.name==='Simple %d').id)]"%(F,w));chk(z==[{'iva':10.5},{}],'a la factura va el IVA del producto; sin dato, el general')
        # permisos
        ev("window._r=user.role;S.roles.zz=Object.keys(PERMS).filter(k=>!['view_cost','purchases'].includes(k));user.role='zz';go('inventario');A.pedit({dataset:{id:'%s'}})"%F);pg.wait_for_timeout(300);chk(pg.locator('#pm-c').count()==0 and pg.locator('#np-pr,#np-iv,#np-bu').count()==0,'sin permiso no ve costo, IVA ni proveedor');pg.locator('#modal-root .mf [data-m=ok]').last.click();pg.wait_for_timeout(300);x=ev("prod('%s')"%F);chk((x['cost'],x['iva'],x['sku'],x['bulto'])==(250000,10.5,'FB-750',6),'y al guardar no borra lo que no ve');ev("user.role=window._r;delete S.roles.zz")
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde final');cx.close()
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
