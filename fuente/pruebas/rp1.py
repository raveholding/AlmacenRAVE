# V27.92 · Escáner de reposición y menú plegable. Uso: python3 pruebas/rp1.py file:///…/index.html
import sys
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']);cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,permissions=['camera']);pg=cx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(3000)
    ev("document.querySelectorAll('#vbr-ov,#modal-root .ov,#vbg-ov').forEach(x=>x.remove())")
    ev("""(()=>{giCfg().repesc=1;S.cfg.plan='total';const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!x.vars&&!x.variants);
     const set=(i,n,c,o)=>{const a=L[i];Object.assign(a,{name:n,sub:'',marca:'',barcode:c,price:200000,cost:120000,stock:18,pres:[],codes:[],bulto:0,img:'',lotes:false},o||{});window['_'+i]=a.id;};
     set(0,'Zumbita Cola 2.25 L','7790001000015',{bulto:6});set(1,'Zumbita Cola 500 ml','7790001000022');set(2,'Yerba Palmiro 1 kg','7790001000039');
     S.sales=S.sales.filter(s=>!(s.items||[]).some(i=>[_0,_1,_2].includes(i.pid)));S.sales.push({id:'x1',n:'1',ts:now()-29*864e5,status:'ok',total:0,items:[{pid:_0,qty:150,price:1}]});S.sales.push({id:'x2',n:'2',ts:now()-1000,status:'anulada',total:0,items:[{pid:_0,qty:999,price:1}]});
     lotesL().push({id:'l1',pid:_0,cod:'A',vto:dkey(now()+4*864e5),ini:6,qty:6,cost:1,est:'ACTIVO',ts:now(),user:'t'});prod(_0).lotes=true;
     S.pOrders=[{id:'o1',num:1,provId:(S.suppliers[0]||{}).id,estado:'Solicitada',items:[{pid:_0,qty:12,cost:1}],total:1,fecha:now()}];go('repesc');rerender();})()""");pg.wait_for_timeout(500)
    chk(pg.locator('[data-act=rpAbrir]').count()==1,'pantalla «Comprar con el celular»')
    st0=ev("[prod(_0).stock,prod(_0).cost,prod(_0).price].join()")
    pg.click('[data-act=rpAbrir]');pg.wait_for_timeout(1200);chk(ev("!!RP.stream"),'abre la cámara');t=lambda:pg.locator('#rp-sh').inner_text()
    ev("rpCodigo('7790001000015')");x=t();chk('18 u. / 3 bultos' in x and '4 días' in x and '12 u.' in x,'stock, días y ya pedido (las anuladas no cuentan) → '+x[:160].replace('\n',' '));chk('Vence en 4 días' in x,'vencimiento más próximo');chk('Último costo $ 1.200' in x,'último costo')
    chk('Para 14 días: 42 u. / 7 bultos' in x or 'Para 14 días' in x,'sugerencia');pg.screenshot(path='/tmp/rp1.png')
    pg.click('[data-act=rpMas]');pg.click('[data-act=rpMas]');chk(ev("rpItem(_0).q")==12,'+1 bulto suma 6 unidades')
    pg.fill('#rp-c','8100');pg.keyboard.press('Enter');pg.wait_for_timeout(150);x=t();chk(ev("rpItem(_0).cost")==135000 and '12,5 %' in x and '32,5 %' in x,'costo del bulto → unidad, variación y margen');pg.screenshot(path='/tmp/rp2.png')
    pg.fill('#rp-cq','3');pg.keyboard.press('Enter');pg.wait_for_timeout(100);chk(ev("rpItem(_0).q")==18,'cantidad escrita en bultos')
    ev("rpCodigo('7799999999991')");chk('no está cargado' in t(),'código desconocido: alta o vincular')
    ev("rpVincular(prod(_1),'7799999999991')");pg.fill('#rp-vu','12');pg.click('#modal-root [data-m=ok]');pg.wait_for_timeout(200);chk(ev("prod(_1).codes[0].u")==12 and ev("rpFind('7799999999991').u")==12,'código de caja vinculado ×12')
    ev("rpItem(_1);RP.pid=_1");pg.click('[data-act=rpMas]');chk(ev("rpItem(_1).q")==12,'la caja suma 12')
    chk(ev("rpParecidos('ZUMBITA cola 2,25 litros')[0].p.id===_0&&rpParecidos('ZUMBITA cola 2,25 litros')[0].c>=.85"),'texto de foto → producto y tamaño correctos')
    chk(ev("(rpParecidos('zumbita cola 500ml')[0]||{}).p.id===_1"),'distingue el tamaño');chk(ev("rpParecidos('detergente magistral limon').length===0||rpParecidos('detergente magistral limon')[0].c<.85"),'no inventa parecidos')
    pg.click('[data-act=rpFoto]');pg.wait_for_timeout(300);pg.fill('#rp-q','palmiro');pg.wait_for_timeout(100);pg.click('#rp-ql [data-act=rpEste]');pg.wait_for_timeout(100);chk(ev("RP.pid===_2") and pg.locator('[data-act=rpUsarFoto]').count()==1,'por foto sin IA: se elige por nombre')
    pg.click('[data-act=rpUsarFoto]');pg.wait_for_timeout(500);chk(ev("/^data:image/.test(prod(_2).img)&&prod(_2).img.length<120000"),'la foto queda en el producto');pg.click('[data-act=rpSin]')
    r0=ev("user.role");ev("(()=>{user.role='supervisor';S.roles.supervisor=S.roles.supervisor.filter(x=>x!=='view_cost');rpVer(prod(_0),'ean',1)})()");x=t();chk('costo' not in x.lower() and 'Ganás' not in x,'sin permiso no se ven costos ni margen');ev(f"user.role='{r0}'")
    pg.click('[data-act=rpCerrar]');pg.wait_for_timeout(200);chk(ev("RP.stream===null&&!document.querySelector('#rp-ov')"),'al cerrar se apaga la cámara')
    chk(ev("[prod(_0).stock,prod(_0).cost,prod(_0).price].join()")==st0,'no cambia stock, costo ni precio del inventario');pg.screenshot(path='/tmp/rp3.png')
    ev("S.suppliers.length||S.suppliers.push({id:'pv1',razon:'Mayorista Uno',cuit:'',iva:'Exento',saldo:0,activo:true,ts:1})");n=ev("S.pOrders.length");pg.click('[data-act=rpGuardar]');pg.click('#modal-root [data-m=ok]');pg.wait_for_timeout(500)
    o=ev("(()=>{const o=S.pOrders.find(o=>o.estado==='Borrador'&&/celular/.test(o.obs));return o&&[o.items.length,o.items.find(i=>i.pid===_0).qty,o.items.find(i=>i.pid===_0).cost,o.obs]})()");chk(o and o[0]==2 and o[1]==18 and o[2]==135000 and 'Palmiro' in o[3],'se guarda como orden borrador, con lo que no había '+str(o));chk(ev("rpD().items.length")==0,'el borrador queda vacío')
    ev("(()=>{S.sessions.some(s=>!s.closedAt)||S.sessions.push({id:'t',caja:S.tenant.caja,openedBy:'x',openedAt:now(),opening:0,closedAt:0});go('vender')})()");pg.wait_for_timeout(500);ev("pos.lines.length=0;prod(_1).stock=50;addByCode('7799999999991')");chk(ev("pos.lines.length===1&&pos.lines[0].qty")==12,'en Vender el código de caja suma 12');ev("addByCode('7790001000022')");chk(ev("pos.lines.reduce((a,l)=>a+l.qty,0)")==13,'el código común sigue igual')
    # lector propio (iPhone): EAN-13 dibujado
    rd=ev("""(()=>{const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'],inv=s=>s.replace(/./g,x=>1-x),rev=s=>[...s].reverse().join('');const c=pwEanFix('779000100001').split('').map(Number);
      let s='101';for(let i=1;i<7;i++){const l=L[c[i]];s+=P[c[0]][i-1]==='L'?l:rev(inv(l));}s+='01010';for(let i=7;i<13;i++)s+=inv(L[c[i]]);s+='101';const k=document.createElement('canvas');k.width=640;k.height=240;const g=k.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,640,240);g.fillStyle='#111';[...s].forEach((b,i)=>{if(b==='1')g.fillRect(100+i*4,30,4,180);});return VBLector.leer(g.getImageData(0,0,640,240).data,640,240)})()""")
    chk(rd==ev("pwEanFix('779000100001')"),'lector para iPhone → '+str(rd))
    chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde en el celular')
    # menú
    pg.set_viewport_size({'width':1366,'height':860});ev("go('inicio');rerender()");pg.wait_for_timeout(400);w=lambda:ev("document.getElementById('side').getBoundingClientRect().width")
    pg.mouse.move(900,500);pg.wait_for_timeout(500);chk(w()==68,'menú plegado: %s'%w());v0=ev("document.getElementById('view').getBoundingClientRect().left");pg.screenshot(path='/tmp/mn1.png')
    pg.mouse.move(30,300);pg.wait_for_timeout(600);chk(w()>=240 and ev("document.getElementById('view').getBoundingClientRect().left")==v0,'se abre solo sin mover la pantalla');pg.screenshot(path='/tmp/mn2.png')
    pg.click('#side .mp-pin');pg.mouse.move(900,500);pg.wait_for_timeout(500);chk(w()>=240 and ev("document.getElementById('view').getBoundingClientRect().left")>v0,'fijo: queda abierto');ev("go('vender')");pg.wait_for_timeout(400);chk(w()>=240,'sigue fijo al cambiar de pantalla');pg.click('#side .mp-pin');pg.mouse.move(900,500);pg.wait_for_timeout(600);chk(w()==68,'vuelve a plegarse')
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(300);chk(ev("document.getElementById('side').getBoundingClientRect().right")<=1,'celular: menú escondido como siempre');ev("A.burger()");pg.wait_for_timeout(400);chk(w()>=240 and ev("getComputedStyle(document.querySelector('#side a .sp')).display")!='none','☰ abre el menú completo')
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
