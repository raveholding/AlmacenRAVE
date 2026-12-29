# V29.34 · Dividir la cuenta en gastronomía (8 rubros), cafetería y camping. Uso: python3 pruebas/dv1.py <carpeta con gastronomia/ cafeteria/ camping/>
import sys,os
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0;q=''
def chk(c,t,x=''):
    global n;n+=1
    if not c:mal.append(q+t);print('FALLA',q+t,str(x)[:400])
with sync_playwright() as p:
    b=p.chromium.launch()
    def abre(d,w=1366):
        g=b.new_context(viewport={'width':w,'height':800},service_workers='block').new_page();g.set_default_timeout(7000);g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:250]))
        g.goto(f'file://{R}/{d}/index.html#acceso');g.wait_for_timeout(2500);g.evaluate("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");g.wait_for_timeout(2500)
        g.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov,.vbg-ov,#modal-root .ov').forEach(x=>x.remove());if(!openSess())S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});window.open=()=>null;window.print=()=>{}");return g
    okb=lambda g:(g.locator('#modal-root .dv [data-m=ok]').click(),g.wait_for_timeout(700))
    def paga(g,met='efectivo'):   # cobra con la ventana real de Vender
        g.evaluate("m=>{pos.method=m;const o=[...document.querySelectorAll('#modal-root .ov')].pop();if(!o||!o.querySelector('[data-act=cbmet],#rcv,[data-m=ok]'))A.cobrar();}",met);g.wait_for_timeout(250)
        k=g.evaluate("S.sales.length");g.evaluate("m=>{const x=document.querySelector('#modal-root [data-act=cbmet][data-m='+m+']');x&&x.click()}",met);g.wait_for_timeout(150);g.evaluate("()=>{const r=document.querySelector('#modal-root #rcv');if(r){r.value='999999';r.dispatchEvent(new Event('input',{bubbles:true}))}}");g.locator('#modal-root [data-m=ok]').last.click();g.wait_for_timeout(500)
        ok=g.evaluate("S.sales.length")==k+1;g.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");return ok
    STK="JSON.stringify(S.products.map(p=>[p.id,p.stock]))"
    for d in ['gastronomia']+['gastronomia/'+x for x in('parrilla','cafeteria','bar','pizzeria','foodtruck','cadena','darkkitchen')]+['cafeteria']:
        q=d+': ';g=abre(d);E=g.evaluate;sal=E("GRX.salon!==false")
        # cuenta: 1 plato con ficha ×3 + otro ×1 + bebida ×2
        SET="""()=>{const P=S.products.filter(x=>x.active&&x.menu&&x.dp&&!x.dp.ind&&x.price>0),k=P.filter(x=>isKit(x)&&(x.kit||[]).length),o=P.filter(x=>!isKit(x));const it=[[k[0],3],[k[1]||k[0],1],[o[0]||k[2],2]];const items=it.map(([p,q])=>({id:uid(),pid:p.id,qty:q,ex:[]}));let t=null,o1;
          if(GRX.salon!==false){t=S.dp.tables.find(x=>!x.session);dpOpenSess(t,3,true);o1=DP_FLOW.create({channel:'mozo',tableId:t.id,sessionId:t.session.id,items,status:'entregado',by:'x'});}else o1=DP_FLOW.create({channel:'mostrador',items,status:'listo',by:'x'});
          o1.status=t?'entregado':'listo';return{t:t?t.id:'',o:o1.id,tot:dpOrderTot(o1)}}"""
        # todo junto en una venta: referencia de stock
        r=E(SET);chk(r['tot']>0,'arma la cuenta',r);ds="r=>({dataset:r.t?{t:r.t}:{o:r.o}})"
        s0=dict(E("S.products.map(p=>[p.id,p.stock])"));E("r=>A.dpCobrar(%s(r))"%("("+ds+")"),r);g.wait_for_timeout(500);chk(paga(g),'cobro normal sigue igual');s1=dict(E("S.products.map(p=>[p.id,p.stock])"));chk(E("r=>{const o=dpO(r.o),t=r.t&&dpT(r.t);return o.paid&&(!t||!t.session)}",r),'el cobro normal cierra la mesa');dif={k:round(s0[k]-s1[k],3) for k in s0 if abs(s0[k]-s1[k])>1e-9}
        # partes iguales entre 3, con medios distintos
        r=E(SET);s0=dict(E("S.products.map(p=>[p.id,p.stock])"));v0=E("S.sales.length");tot=[]
        for i,m in enumerate(('efectivo','debito','transferencia')):
            if i==0:E("r=>A.dpDividir((%s)(r),{n:3})"%ds,r);g.wait_for_timeout(200);chk('Cada uno paga' in g.locator('.dv').inner_text(),'propone partes iguales');d=='cafeteria' and g.screenshot(path='/tmp/dv_ig.png')
            else:
                g.wait_for_timeout(1300);chk(g.locator('.dv').count()==1,'vuelve a ofrecer la parte siguiente')
                if not g.locator('.dv').count():E("r=>A.dpDividir((%s)(r))"%ds,r);g.wait_for_timeout(200)
            okb(g);chk(paga(g,m),'cobra la parte %d'%(i+1),g.locator('#toast').inner_text())
            if i==0 and r['t']:chk(E("t=>!!dpT(t).session&&dpFalta(t.length?dpT(t):0)>0",r['t']),'la mesa sigue abierta con lo que falta')
        L=E("v=>S.sales.slice(v).map(s=>[s.total,s.method,s.items.reduce((a,i)=>a+Math.round(i.qty*i.price),0),s.dpRef])",v0);chk(len(L)==3 and sum(x[2] for x in L)==r['tot'],'la suma de las partes es exacta',[L,r['tot']]);chk(max(x[2] for x in L)-min(x[2] for x in L)<=300,'partes parejas',L);chk([x[1] for x in L]==['efectivo','debito','transferencia'],'cada uno con su medio',L)
        chk(E("r=>{const o=dpO(r.o),t=r.t&&dpT(r.t);return o.paid&&!!o.saleId&&(!t||!t.session)}",r),'con la última se cierra sola');s1=dict(E("S.products.map(p=>[p.id,p.stock])"));d2={k:round(s0[k]-s1[k],3) for k in s0 if abs(s0[k]-s1[k])>1e-9};chk(d2==dif,'el stock baja igual que en un solo cobro',[d2,dif])
        # cada uno lo suyo, compartido y anulación
        r=E(SET);E("r=>A.dpDividir((%s)(r))"%ds,r);g.wait_for_timeout(200);g.locator('[data-dv=su]').click();okb(g);chk('Marcá' in g.locator('.dv .merr').inner_text(),'pide marcar algo')
        g.locator('[data-d="0"]').select_option('2');g.locator('[data-p1="1"]').click();x=E("r=>{const L=dpLines([dpO(r.o)]);return Math.round(L[0].price/2)+L[1].price}",r);d=='cafeteria' and g.screenshot(path='/tmp/dv_su.png');okb(g);chk(paga(g),'cobra lo suyo');s=E("S.sales[S.sales.length-1]");chk(s['total']==x or s.get('benefit') or s.get('adj'),'medio plato compartido + uno entero',[s['total'],x])
        f=E("r=>DIV.falta(dpCuenta(r.t?dpT(r.t):null,dpO(r.o)))",r);chk(f==r['tot']-x,'falta el resto',[f,r['tot'],x]);E("s=>{s=S.sales.find(z=>z.id===s);voidCore(s,'prueba')}",s['id']);chk(E("r=>DIV.falta(dpCuenta(r.t?dpT(r.t):null,dpO(r.o)))",r)==r['tot'],'si se anula la parte, vuelve a faltar')
        # importe y después todo lo que falta con «Cobrar»
        E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");g.wait_for_timeout(1300);E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");E("r=>A.dpDividir((%s)(r))"%ds,r);g.wait_for_timeout(200);g.locator('[data-dv=im]').click();g.fill('#dv-x','99999999');okb(g);chk('más de lo que falta' in g.locator('.dv .merr').inner_text(),'no deja pagar de más');g.fill('#dv-x','1.500');okb(g);chk(paga(g),'cobra un importe');chk(E("S.sales[S.sales.length-1].items.reduce((a,i)=>a+Math.round(i.qty*i.price),0)")==150000,'importe exacto')
        g.wait_for_timeout(1200);E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");E("r=>A.dpCobrar((%s)(r))"%ds,r);g.wait_for_timeout(500);chk(paga(g),'«Cobrar» toma sólo lo que falta');chk(E("S.sales[S.sales.length-1].items.reduce((a,i)=>a+Math.round(i.qty*i.price),0)")==r['tot']-150000 and E("r=>dpO(r.o).paid",r),'y completa la cuenta')
        # otra venta con la mesa «soltada» no la cierra
        if sal:
            r=E(SET);E("go('dpsalon')");g.wait_for_timeout(300);E("t=>A.dpMesa({dataset:{id:t}})",r['t']);g.wait_for_timeout(200);chk(g.locator('[data-mesa=dividir]').count()==1,'botón en la mesa')
            E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");m=E("t=>{const a=ACTIONS.get('gastro.dividir'),l=dpT(t).label.toLowerCase();const p=a.match('dividí la '+l+' entre 4');return p&&a.run(p).msg}",r['t']);chk(m and 'Entre 4' in m,'asistente: dividí la mesa',m);g.wait_for_timeout(200)
        chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not g.er,'sin errores',g.er[:2]);print('listo',d);g.close()
    q='camping: ';g=abre('camping');E=g.evaluate
    r=E("(()=>{const m=S.cmp.mesas.find(x=>!x.t);const P=S.products.filter(p=>p.rubro==='cm-gas'&&p.active);P.forEach(p=>p.stock=50);m.t={id:'tkX',abierto:now(),est:'',lines:[{pid:P[0].id,qty:2,price:P[0].price},{pid:P[1].id,qty:3,price:P[1].price}]};return{m:m.id,p:[P[0].id,P[1].id],tot:m.t.lines.reduce((a,l)=>a+l.qty*l.price,0)}})()")
    E("m=>{go('cmpgas');setTimeout(()=>A.cmpMesa({dataset:{id:m}}),200)}",r['m']);g.wait_for_timeout(600);g.locator('[data-a=div]').click();g.wait_for_timeout(200);g.locator('[data-n="1"]').click();v0=E("S.sales.length")
    for i in range(3):
        if i:g.wait_for_timeout(1300)
        chk(g.locator('.dv').count()==1,'ofrece la parte %d'%(i+1));okb(g);chk(paga(g),'cobra parte %d'%(i+1),g.locator('#toast').inner_text())
        if i==0:
            E("m=>A.cmpMesa({dataset:{id:m}})",r['m']);g.wait_for_timeout(200);t=g.locator('#modal-root').inner_text();chk('Ya pagaron' in t and 'Cobrar lo que falta' in t,'la mesa muestra lo pagado',t);g.locator('#modal-root [data-rm="0"]').click();chk(E("m=>S.cmp.mesas.find(x=>x.id===m).t.lines.length",r['m'])==2,'no deja quitar lo ya pagado');g.locator('#modal-root [data-a=anu]').click();chk(E("m=>!!S.cmp.mesas.find(x=>x.id===m).t",r['m']),'no deja anular con partes cobradas');E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())")
    chk(E("v=>S.sales.slice(v).reduce((a,s)=>a+s.items.reduce((b,i)=>b+Math.round(i.qty*i.price),0),0)",v0)==r['tot'],'suma exacta');chk(E("m=>!S.cmp.mesas.find(x=>x.id===m).t",r['m']),'se cierra con la última');chk(E("p=>p.map(i=>prod(i).stock)",r['p'])==[48,47],'stock exacto',E("p=>p.map(i=>prod(i).stock)",r['p']))
    # parte pagada y el resto a la cabaña
    z=E("(()=>{const m=S.cmp.mesas.find(x=>!x.t),e=S.cmp.est.find(e=>e.st==='adentro');const P=S.products.filter(p=>p.rubro==='cm-gas'&&p.active);m.t={id:'tkY',abierto:now(),est:e.id,lines:[{pid:P[0].id,qty:1,price:1000000}]};return{m:m.id,e:e.id,s:CAMP.saldo(e)}})()")
    E("m=>A.cmpMesa({dataset:{id:m}})",z['m']);g.wait_for_timeout(200);g.locator('[data-a=div]').click();g.wait_for_timeout(150);g.locator('[data-dv=im]').click();g.fill('#dv-x','4000');okb(g);chk(paga(g),'paga una parte');g.wait_for_timeout(1300);E("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");E("m=>A.cmpMesa({dataset:{id:m}})",z['m']);g.wait_for_timeout(200);g.locator('[data-a=imp]').click();g.wait_for_timeout(200);chk(E("e=>CAMP.saldo(CAMP.estDe(e))",z['e'])==z['s']+600000,'a la cabaña va sólo lo que faltaba')
    # estadía entre varios
    s0=E("e=>CAMP.saldo(CAMP.estDe(e))",z['e']);E("()=>{go('cmpres')}");g.wait_for_timeout(300);h=E("e=>{const u=CAMP.estDe(e).uni;const x=[...document.querySelectorAll('#view [data-act]')].find(b=>b.dataset.id===e||b.dataset.id===u);x&&x.click();return !!x}",z['e']);g.wait_for_timeout(300)
    if h and g.locator('[data-a=parte]').count():
        g.locator('[data-a=parte]').click();g.wait_for_timeout(200);okb(g);chk(paga(g),'cobra una parte de la estadía');s1=E("e=>CAMP.saldo(CAMP.estDe(e))",z['e']);chk(0<s1<s0,'baja el saldo de la estadía',[s0,s1])
    else:chk(False,'encuentra la estadía',h)
    chk(not g.er,'sin errores',g.er[:2]);g.close()
    q='celular: ';g=abre('gastronomia/bar',390);E=g.evaluate;t=E("(()=>{const t=S.dp.tables.find(t=>t.session&&dpSessOrders(t).length&&!dpSessOrders(t).some(o=>['pend_mozo','pend_caja'].includes(o.status)));return t&&t.id})()");E("t=>A.dpDividir({dataset:{t}})",t);g.wait_for_timeout(200);g.screenshot(path='/tmp/dv_m1.png');g.locator('[data-dv=su]').click();g.wait_for_timeout(150);chk(E("(()=>{const m=document.querySelector('.dv .mb')||document.querySelector('.dv .dlg');return m.scrollWidth<=m.clientWidth+1})()"),'sin desborde');g.screenshot(path='/tmp/dv_m2.png')
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
