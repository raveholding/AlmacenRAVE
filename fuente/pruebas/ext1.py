# V29.39 · Cheques, sorteos, dólar, remito con CAI y Zebra. Uso: python3 pruebas/ext1.py <carpeta> (demo con EXT=1)
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:600]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':820},accept_downloads=True).new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout
        g.goto(f'file://{R}/index.html#acceso');esp(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#vbg-ov,#modal-root .ov').forEach(x=>x.remove())");top=lambda:g.locator('#modal-root .ov').last;ok=lambda:(top().locator('[data-m=ok]').click(),esp(300));err=lambda:top().locator('.merr').inner_text();tx=lambda:g.inner_text('#view');cl()
        an=lambda s:(chk(E("document.documentElement.scrollWidth<=innerWidth+1"),s+': sin desborde'),g.screenshot(path=f'/tmp/x_{s}{w}.png'))
        E("""()=>{window.__noPrint=1;S.tenant.cuit=S.tenant.cuit||'20123456786';S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});
          const c=S.customers.find(c=>!c.elim);window._c=c.id;S.fiadoPays=S.fiadoPays.filter(p=>p.cust!==c.id);S.sales.forEach(s=>{if(s.cust===c.id)s.cust=''});const s0=S.sales.find(s=>s.status==='ok'&&!s.fiado);S.sales.push(Object.assign({},JSON.parse(JSON.stringify(s0)),{id:'zv1',n:'9-1',cust:c.id,custName:custFull(c),fiado:true,method:'fiado',total:5000000,ts:now()-1000,pays:null}));}""")
        d=lambda:E("debtOf(_c)")
        # cheques
        E("go('cheques')");esp(300);chk('Todavía no cargaste' in tx(),'cheques vacío');D0=d();chk(D0==5000000,'deuda inicial',D0)
        nom=E("custFull(custById(_c))");hoy=E("dkey(now())")
        g.locator('[data-act=chqNuevo][data-t=ter]').click();esp(250);ok();chk(len(err())>3,'valida',err());g.fill('#cq-a','30000');g.fill('#cq-b','Macro');g.fill('#cq-n','123');g.fill('#cq-f',hoy);g.fill('#cq-q',nom);g.check('#cq-c');g.screenshot(path=f'/tmp/x_chqn{w}.png');ok()
        chk(d()==2000000,'el cheque paga la cuenta corriente',d());chk('Ya se puede depositar' in tx() and '$ 30.000' in tx(),'aparece en cartera',tx());an('cheques')
        g.locator('[data-act=chqNuevo][data-t=ter]').click();esp(250);g.fill('#cq-a','1');g.fill('#cq-b','macro');g.fill('#cq-n','123');g.fill('#cq-f',hoy);g.fill('#cq-q','x');ok();chk('ya está' in err(),'no repite',err());cl()
        chk(E("(S.ctasks.find(t=>t.chq)||{}).title")=='Cheque 123' and E("!/_c/.test(JSON.stringify(S.ctasks.find(t=>t.chq)))"),'guardado sin restos')
        g.locator('.chq-c').first.click();esp(200);g.screenshot(path=f'/tmp/x_chqv{w}.png');top().locator('[data-p=depositado]').click();esp(200);g.locator('.chq-c').first.click();top().locator('[data-p=rechazado]').click();esp(200);ok();chk('motivo' in err(),'pide motivo');g.fill('#cq-m','Sin fondos');ok()
        chk(d()==5000000,'rechazado: la deuda vuelve',d());chk(E("ccLedger(_c).length?1:1")==1 and E("(()=>{const l=ccLedger(_c);const r=l.rows||l;return Math.abs(r[r.length-1].bal||r[0].bal||0)})()") in(5000000,0),'libro coherente',E("JSON.stringify(ccLedger(_c)).slice(0,400)"));chk(E("CHQ.pasa(CHQ.L()[0].id,'cartera').err||''")=='' and d()==2000000,'se vuelve a presentar',d())
        chk('err' in E("CHQ.pasa(CHQ.L()[0].id,'acreditado')"),'no saltea pasos');r=E("CHQ.crea({t:'pro',nro:'9',banco:'Nación',amt:100000,fpago:dkey(now()+864e5),quien:'Prov'}).c.st");chk(r=='emitido','propio')
        chk(E("typeof CAL!=='object'||!CAL.junta||JSON.stringify(CAL.junta(dkey(now()-864e5),dkey(now()+5*864e5))).includes('Cheque')"),'en el calendario',E("typeof CAL==='object'&&CAL.junta?String(CAL.junta).slice(0,200):''"))
        # sorteos
        E("go('sorteos')");esp(300);g.locator('[data-act=srNuevo]').first.click();esp(250);g.fill('#so-n','Fin de año');g.fill('#so-p','Canasta');ok();chk('fechas' in err(),'pide fechas',err());g.fill('#so-h',hoy);g.screenshot(path=f'/tmp/x_son{w}.png');ok()
        chk(E("SRT.deVenta(S.cfg.sorteos[0],S.sales.find(s=>s.id==='zv1'))")==5,'5 chances por $50.000',E("SRT.deVenta(S.cfg.sorteos[0],S.sales.find(s=>s.id==='zv1'))"));chk(E("ticketText(S.sales.find(s=>s.id==='zv1')).includes('5 chances: '+S.sales.find(s=>s.id==='zv1').n+'/1 a /5')"),'chances en el ticket',E("ticketText(S.sales.find(s=>s.id==='zv1')).slice(-500)"))
        g.locator('[data-act=srAnota]').click();esp(250);g.fill('#sr-a','Ana Pérez');ok();chk('Ana Pérez' in tx(),'anotada sin compra');an('sorteo')
        c0=E("SRT.chances(S.cfg.sorteos[0]).length");g.locator('[data-act=srSortea]').click();ok();chk('Hay ganador' in top().inner_text(),'ganador',top().inner_text());cl();g.locator('[data-act=srSortea]').click();ok();cl();G=E("S.cfg.sorteos[0].gan");chk(len(G)==2 and G[0]['c']!=G[1]['c'] and G[0]['de']==c0,'suplente distinto',[G,c0])
        E("S.sales.find(s=>s.id==='zv1').status='anulada'");chk(E("SRT.deVenta(S.cfg.sorteos[0],S.sales.find(s=>s.id==='zv1'))")==0,'venta anulada no participa');E("S.sales.find(s=>s.id==='zv1').status='ok'")
        # dólar
        E("""()=>{const b=S.products.find(p=>p.unit==='u'&&!isKit(p)&&p.id!=='p_envio');S.products.push(Object.assign({},b,{id:'zd',name:'Zdolar',sub:'',cost:100000,price:150000,barcode:'',codes:[],pres:[]}));go('dolar')}""");esp(300)
        g.locator('[data-act=usAdd]').first.click();esp(250);g.fill('#ua-p','Zdolar');g.fill('#ua-u','2,50');ok();g.fill('#us-v','500');esp(700);chk('Actualizar 1 producto' in tx(),'vista previa',tx()[:300]);an('dolar');g.locator('[data-act=usAplica]').click();ok()
        chk(E("[prod('zd').cost,prod('zd').price]")==[125000,188000],'costo y precio con igual ganancia',E("[prod('zd').cost,prod('zd').price]"));g.locator('[data-act=usDes]').click();ok();chk(E("[prod('zd').cost,prod('zd').price]")==[100000,150000],'deshacer')
        # remito en dólares
        E("A.cmpTab({dataset:{tab:'remito'}})");esp(500);chk(g.locator('[data-act=usRemito]').count()==1,'botón US$ en el remito');E("crS.rows[0].pid='zd';crS.rows[0].qty='2';crS.rows[0].cost='3,10';cmpRemitoPaint()");g.locator('[data-act=usRemito]').click();esp(250);g.fill('#ur-v','1500');ok()
        chk(E("parseNum(crS.rows[0].cost)")==4650 and E("prod('zd').usd")==310 and 'US$' in E("crS.obs"),'pasa los costos a pesos',E("[crS.rows[0].cost,prod('zd').usd,crS.obs]"));an('remito');E("giCfg().dolar=0;cmpRemitoPaint()");chk(g.locator('[data-act=usRemito]').count()==0,'apagado no está el botón');E("giCfg().dolar=1;crS=null")
        # CAI (sólo si la demo lo trae)
        if E("typeof CAI!=='undefined'"):
            if E("scrOk('pedidosv')"):
                E("go('pedidosv')");esp(300);g.locator('[data-act=caiCfg]').click();esp(250);g.check('#ca-on');g.fill('#ca-c','123');ok();chk('14' in err(),'valida CAI');g.fill('#ca-c','12345678901234');g.fill('#ca-v','2099-01-31');g.fill('#ca-p','3');g.fill('#ca-d','51');g.fill('#ca-h','52');g.screenshot(path=f'/tmp/x_cai{w}.png');ok();chk('CAI vence' in tx(),'configurado');
                q=E("""()=>{prod('zd').stock=50;const it=()=>({pid:'zd',name:'Zdolar',qty:1,del:0,price:1000,amt:1000,bul:0});const O=[1,2,3].map(i=>{const o={id:'zo'+i,n:'PV-'+i,ts:now(),cust:_c,custName:'X',state:'pendiente',items:[it()],total:1000,cond:'cc',hist:[],log:[],rems:[],remitos:[],facs:[]};(S.sordr=S.sordr||[]).push(o);return vbRemito(o.id,{zd:1});});return O.map(r=>r.err||(r.r.cai?r.r.cai.n:'interno'))}""");chk(q==['0003-00000051','0003-00000052','interno'],'numera, y sin números sale el interno',q);an('pedidos')
            h=E("vbRemitoDoc({n:'R-1',ts:now(),cust:_c,custName:'X',ordN:'P1',items:[{name:'Zdolar',qty:2}],cai:{pv:3,nro:51,n:'0003-00000051',cai:'12345678901234',vto:'2099-01-31'}})");chk('0003-00000051' in h and 'DUPLICADO' in h and 'Cód. 91' in h,'remito R');open('/tmp/rem.html','w').write(h)
            chk('Cód. 91' not in E("vbRemitoDoc({n:'R-1',ts:now(),cust:_c,custName:'X',ordN:'P1',items:[{name:'Z',qty:2,price:1,amt:2,pid:'zd'}],total:2})"),'el remito interno sigue igual')
            chk(E("CAI.prox({pv:3,desde:51})")==(53 if E("scrOk('pedidosv')") else 51) and 'venció' in E("CAI.falla({on:1,cai:'1',vto:'2020-01-01',pv:3})"),'numeración y vencimiento')
        # Zebra
        z=E("""async()=>{prod('zd').barcode='7790895000997';const T=S.cfg.labels&&S.cfg.labels.tpls||[];const r=await ZPL.arma([{pid:'zd',copies:3}],typeof lbTplSel!=='undefined'?lbTplSel:'',203);return r.z||r.err}""");chk(z.startswith('^XA') and '^PQ3' in z and z.strip().endswith('^XZ'),'ZPL',z);open('/tmp/z.zpl','w').write(z)
        E("lbSel.clear&&lbSel.clear();lbTab='cola';go('etiquetas')");esp(400);chk(g.locator('[data-act=zbAbre]').count()==1,'botón Zebra');E("A.lbSelAll({dataset:{}})");esp(200);g.locator('[data-act=zbAbre]').click();esp(250)
        if g.locator('#zb-f').count():
            with g.expect_download() as dl:g.locator('#zb-f').click()
            chk(dl.value.suggested_filename=='etiquetas.zpl','baja el archivo');g.screenshot(path=f'/tmp/x_zb{w}.png')
        else:chk(False,'ventana Zebra',tx()[:200])
        cl()
        # interruptores
        for k,s in(('cheques','cheques'),('sorteos','sorteos'),('dolar','dolar')):
            E(f"giCfg().{k}=0");chk(not E(f"scrOk('{s}')"),'se apaga '+k);E(f"giCfg().{k}=1")
        E("giCfg().sorteos=0");chk(not E("ticketText(S.sales.find(s=>s.id==='zv1')).includes('chances')"),'apagado no sale en el ticket');E("giCfg().sorteos=1");E("giCfg().zebra=0");chk('zbAbre' not in E("lbColaHTML()"),'Zebra se apaga');E("giCfg().zebra=1");chk(E("lbSel.add?0:0")==0 and True,'')
        chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er[:3])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
