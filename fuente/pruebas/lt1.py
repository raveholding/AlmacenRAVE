# V27.61 · Vencimientos y lotes (FEFO): casos del pedido + formulario, inventario, devoluciones y ajustes
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("go('caja')");pg.wait_for_timeout(300)
    if pg.locator('#ap').count(): pg.fill('#ap','1000');pg.click('[data-act=openCaja]');pg.wait_for_timeout(300)
    # producto perecedero con 2 lotes: 3 que vencen mañana y 10 el mes próximo
    ev("""(()=>{const d=n=>dkey(now()+n*864e5);const p=S.products.find(x=>x.active&&!x.archived&&x.unit==='u'&&!isKit(x));window.__P=p.id;p.stock=0;p.lotes=true;p.vtoDias=15;p.vtoBlock=false;p.needStock=false;
      ltAdd(p,{qty:3,vto:d(1),cod:'A12'});ltAdd(p,{qty:10,vto:d(30),cod:'B07'});save();})()""")
    chk(ev("prod(__P).stock")==13,'ingresar 2 lotes suma stock (13)')
    ev("go('vender');pos.lines=[];const p=prod(__P);pos.lines.push({pid:p.id,name:p.name,rubro:p.rubro,qty:5,price:p.price,cost:p.cost,unit:'u',list:p.price});posCart()");pg.wait_for_timeout(300)
    chk('Vence en 1 día' in pg.inner_text('#pcart'),'el carrito avisa «Vence en 1 día»')
    r=ev("(()=>{const r=commitSale('efectivo',false,'local',pos.lines.slice(),{});return r.err||r.sale.n})()")
    L=ev("lotesL().filter(l=>l.pid===__P).map(l=>[l.cod,l.qty,l.est])")
    chk(['A12',0,'AGOTADO'] in L and ['B07',8,'ACTIVO'] in L,'venta de 5: lote A12 3→0 AGOTADO y B07 10→8 (%s)'%L)
    chk(ev("prod(__P).stock")==8,'stock del producto = suma de lotes (8)')
    mv=ev("lotMovL().filter(m=>m.pid===__P&&m.tipo==='VENTA_POS').map(m=>m.qty)")
    chk(sorted(mv)==[-3,-2],'2 movimientos de lote vinculados a la venta %s'%mv)
    chk(ev("S.audit.slice(-6).some(a=>a.action==='VENTA_LOTES'&&/A12/.test(a.detail)&&/B07/.test(a.detail))") or ev("JSON.stringify(S.audit.slice(-6)).includes('A12')"),'la auditoría dice de qué lotes salió')
    # combo con el perecedero
    ev("""(()=>{const p=prod(__P);const o=S.products.find(x=>x.active&&!isKit(x)&&x.id!==p.id&&x.unit==='u');const k={id:'kit-lt',name:'Combo prueba lotes',rubro:p.rubro,unit:'u',price:p.price*2,cost:0,stock:0,active:true,kit:[{pid:p.id,qty:2},{pid:o.id,qty:1}]};S.products.push(k);save();})()""")
    ev("pos.lines=[];const k=prod('kit-lt');pos.lines.push({pid:k.id,name:k.name,rubro:k.rubro,qty:1,price:k.price,cost:0,unit:'u',list:k.price})")
    r=ev("(()=>{const r=commitSale('efectivo',false,'local',pos.lines.slice(),{});return r.err||r.sale.n})()")
    chk(ev("lotesL().find(l=>l.cod==='B07').qty")==6 and ev("lotMovL().some(m=>m.tipo==='VENTA_COMBO'&&m.pid===__P&&m.qty===-2)"),'combo: descuenta 2 del lote por FEFO (VENTA_COMBO)')
    # vencido en modo bloquear
    ev("""(()=>{const p=prod(__P);ltAdd(p,{qty:2,vto:dkey(now()-2*864e5),cod:'V01'});p.vtoBlock=true;save();})()""")
    ev("pos.lines=[];const p=prod(__P);pos.lines.push({pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,unit:'u',list:p.price})")
    r=ev("(()=>{const r=commitSale('efectivo',false,'local',pos.lines.slice(),{});return r.err||'VENDIO'})()")
    chk('LOTE_VENCIDO_BLOQUEADO' in r and ev("lotesL().find(l=>l.cod==='V01').qty")==2,'bloquea la venta del lote vencido y no toca stock')
    # modo avisar: pide confirmación
    ev("prod(__P).vtoBlock=false;posCart()");ev("A.cobrar()");pg.wait_for_timeout(300)
    chk('vencidos en el ticket' in pg.inner_text('#modal-root'),'modo avisar: pide confirmar antes de cobrar')
    pg.keyboard.press('Escape');pg.wait_for_timeout(200);ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    # pase a merma
    nm=ev("mermasL().length");st0=ev("prod(__P).stock")
    ev("go('inventario')");pg.wait_for_timeout(300);ev("A.padj({dataset:{id:__P}})");pg.wait_for_timeout(300)
    chk(pg.locator('#lt-box').count()==1 and 'V01' in pg.inner_text('#lt-box'),'«Stock» abre el Gestor de lotes')
    pg.locator('#lt-box tr:has-text("V01") [data-lt=mer]').click();pg.wait_for_timeout(200);pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(300)
    m=ev("mermasL()[mermasL().length-1]")
    chk(ev("mermasL().length")==nm+1 and m['tipo']=='vencimiento' and m['qty']==-2,'pasar a merma: queda en Mermas como Vencimiento (-2)')
    chk(ev("lotesL().find(l=>l.cod==='V01').est")=='MERMADO' and ev("prod(__P).stock")==st0-2,'lote MERMADO y stock baja 2')
    chk(ev("S.audit.slice(-3).some(a=>a.action==='MERMA_VENCIMIENTO')"),'auditoría MERMA_VENCIMIENTO')
    pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(300)
    # devolución vuelve al lote
    s=ev("(()=>{pos.lines=[];const p=prod(__P);pos.lines.push({pid:p.id,name:p.name,rubro:p.rubro,qty:2,price:p.price,cost:p.cost,unit:'u',list:p.price});const r=commitSale('efectivo',false,'local',pos.lines.slice(),{});return r.sale.id})()")
    q0=ev("lotesL().find(l=>l.cod==='B07').qty")
    r=ev("(()=>{const s=S.sales.find(x=>x.id==='%s');const r=devCommit(s,[{i:0,qty:1}],'efectivo','Prueba de devolución');return r.err||'ok'})()"%s)
    chk(r=='ok' and ev("lotesL().find(l=>l.cod==='B07').qty")==q0+1,'devolución: la unidad vuelve a su lote (%s)'%r)
    # ajuste que resta: sale de lotes por FEFO
    q0=ev("ltSum(__P)");ev("stockAdjust(prod(__P),-1,'Recuento')")
    chk(ev("ltSum(__P)")==q0-1,'un ajuste que resta descuenta de los lotes')
    # inventario: semáforo y filtro
    ev("rerender()");pg.wait_for_timeout(300)
    chk(pg.locator('.lt-pill').count()>=1,'Inventario muestra el semáforo de vencimiento en Stock')
    ev("ltAdd(prod(__P),{qty:1,vto:dkey(now()+5*864e5),cod:'P05'});save();rerender()");pg.wait_for_timeout(300)
    chk(pg.locator('.lt-chip').count()==1,'aparece el filtro «Próximos a vencer / vencidos»')
    pg.locator('.lt-chip').click();pg.wait_for_timeout(300)
    rows=pg.locator('table.inv tbody tr:not(.rgroup)').count()
    chk(rows>=1 and ev("[...document.querySelectorAll('table.inv tbody tr:not(.rgroup) [data-id]')].every(e=>{const p=prod(e.dataset.id);return !p||p.lotes})"),'el filtro muestra sólo productos con vencimientos cerca (%s)'%rows)
    pg.locator('.lt-chip').click();pg.wait_for_timeout(200)
    # formulario: crear producto con lote inicial
    ev("A.pedit({dataset:{}})");pg.wait_for_timeout(300)
    chk(pg.locator('#pm-sub').is_hidden() and pg.locator('#pm-gr').is_hidden(),'el formulario ya no muestra Presentación ni Grupo/bodega')
    chk(pg.locator('details.pf-adv').count()==1 and not ev("document.querySelector('details.pf-adv').open"),'«Opciones avanzadas y menú digital» plegado')
    pg.fill('#pm-n','Yogur prueba lotes');pg.select_option('#pm-r',index=1);pg.fill('#pm-f','1500');pg.fill('#pm-st','12');pg.check('#pm-lt');pg.wait_for_timeout(100)
    chk(pg.locator('#pm-lti').is_visible(),'al marcar «Controla vencimiento» aparece el lote inicial')
    pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(300)
    chk(pg.locator('#pm-n').count()==1,'sin fecha de vencimiento no guarda')
    pg.fill('#pm-ltv','2027-01-15');pg.fill('#pm-ltc','Y-1');pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(400)
    y=ev("(()=>{const p=S.products.find(x=>x.name==='Yogur prueba lotes');return p?[p.lotes,p.stock,ltSum(p.id),lotesL().filter(l=>l.pid===p.id).map(l=>l.cod+' '+l.vto)]:null})()")
    chk(y and y[0] and y[1]==12 and y[2]==12,'producto nuevo con lote inicial de 12 (%s)'%y)
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
