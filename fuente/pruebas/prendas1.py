# V29.26 · Ropa: cargar y etiquetar, prendas únicas, consignación y códigos en bloque. Uso: prendas1.py <carpeta con ropa/ (y opcional mostrador/)>
import sys,os,datetime
from playwright.sync_api import sync_playwright
n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
Tz=datetime.timezone(datetime.timedelta(hours=-3))
def abre(b,d):
    p=b.new_context(viewport={'width':390,'height':820},timezone_id='America/Argentina/Salta').new_page();p.route('**/fonts.*/**',lambda r:r.abort());p.clock.install(time=datetime.datetime(2026,12,26,18,42,tzinfo=Tz));p.on('pageerror',lambda e:E.append(d+': '+str(e)[:200]))
    p.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');p.wait_for_timeout(2600);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());document.querySelector('#login .lg-qs button').click()");p.wait_for_timeout(2400);return p
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abre(b,'ropa');ev=p.evaluate
    ev("go('prendas')");p.wait_for_timeout(500);ok(ev("document.querySelectorAll('.prn-c').length")>25,'la pantalla abre con sus botones')
    p.evaluate("document.querySelector('[data-act=prnSet][data-v=\"Jean\"]').click()");p.wait_for_timeout(200);ok(ev("document.querySelector('.prn-c.on[data-k=talle]').dataset.v")=='40','al elegir Jean los talles pasan a número')
    p.fill('#pn-d','recto');ev("A.prnOk()");p.wait_for_timeout(200);ok(ev("S.products.some(x=>x.name==='Jean recto'&&x.uni)")is False,'sin precio no guarda')
    p.fill('#pn-p','15.500');p.select_option('#pn-c','cg2');ev("A.prnOk()");p.wait_for_timeout(400)
    x=ev("(()=>{const x=S.products.slice(-1)[0];return{id:x.id,n:x.name,sub:x.sub,pr:x.price,c:x.barcode,ok:vbEan.ean13Valid(x.barcode),st:x.stock,cost:x.cost,cons:x.uni.cons,cola:lbPending({}).some(r=>r.pid===x.id)}})()")
    ok(x['n']=='Jean recto' and x['pr']==1550000 and x['ok'] and x['c'].startswith('290') and x['st']==1 and x['cola'],'prenda con precio, código válido y etiqueta en la cola '+str(x));ok(x['cost']==930000 and x['cons']=='cg2','en consignación el costo es lo que se lleva la persona (60 %)')
    ok(ev("(()=>{const c=S.products.map(p=>p.barcode).filter(Boolean);return new Set(c).size===c.length})()"),'ningún código se repite')
    ev("go('vender')");p.wait_for_timeout(700);inp=ev("(()=>{const i=[...document.querySelectorAll('#view input')].find(i=>/c[oó]digo|buscar|escan/i.test((i.placeholder||'')+(i.getAttribute('aria-label')||'')));if(i){i.id=i.id||'zz-q';return i.id}return''})()")
    p.locator('#'+inp).focus();p.keyboard.type(x['c'],delay=5);p.keyboard.press('Enter');p.wait_for_timeout(900);ok(ev("i=>pos.lines.some(l=>l.pid===i)",x['id']),'el lector la reconoce en Vender (no la toma como balanza)')
    a=ev("PRENDAS.cuenta(PRENDAS.CON()[1]).debe");ev("i=>{const p=prod(i);const l=[{pid:p.id,name:pfull(p),rubro:p.rubro,qty:1,price:p.price,cost:p.cost,unit:'u',list:p.price,disc:0}];S.sales.push({id:'t1',n:'t1',ts:now(),items:l,total:p.price,fee:0,method:'efectivo',status:'ok'});p.stock=0}",x['id'])
    d=ev("PRENDAS.cuenta(PRENDAS.CON()[1]).debe");ok(d-a==930000,'al venderse suma lo que le corresponde (%s → %s)'%(a,d));ev("S.sales.find(s=>s.id==='t1').status='anulada'");ok(ev("PRENDAS.cuenta(PRENDAS.CON()[1]).debe")==a,'si la venta se anula, deja de sumar')
    ok(ev("i=>{const p=prod(i);return p.needStock&&p.stock===0}",x['id']),'vendida: queda en 0 y exige stock')
    ev("pos.lines=[];go('vender')");p.wait_for_timeout(500);inp=ev("(()=>{const i=[...document.querySelectorAll('#view input')].find(i=>/c[oó]digo|buscar|escan/i.test((i.placeholder||'')+(i.getAttribute('aria-label')||'')));i.id=i.id||'zz-q';return i.id})()");p.locator('#'+inp).focus();p.keyboard.type(x['c'],delay=5);p.keyboard.press('Enter');p.wait_for_timeout(900);ok(ev("i=>{const l=pos.lines.find(l=>l.pid===i);return !l||(typeof negOK==='function'&&!canOver(prod(i)))}",x['id']),'no se puede vender dos veces')
    ev("pos.lines=[];document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());go('prendas');A.prnTab({dataset:{t:'consig'}});A.prnLiq({dataset:{id:'cg1'}})");p.wait_for_timeout(400);p.locator('#modal-root button',has_text='Ya le pagué').click();p.wait_for_timeout(400);ok(ev("PRENDAS.cuenta(PRENDAS.CON()[0]).debe")==0 and ev("PRENDAS.CON()[0].pagos[0].monto")==2650000,'pagar deja la cuenta en cero y guarda el pago')
    ev("window.__u='';openExternal=u=>{window.__u=decodeURIComponent(u)};A.prnWa({dataset:{id:'cg2'}})");ok('Belén' in ev("__u") and '7.800' in ev("__u"),'resumen por WhatsApp '+ev("__u")[-140:].replace('\n',' / '))
    ev("A.prnTab({dataset:{t:'unicas'}})");p.wait_for_timeout(300);v=ev("S.products.find(p=>p.name==='Zapatillas urbanas').price");ev("A.prnReb()");p.wait_for_timeout(300);p.locator('#modal-root button',has_text='Rebajar').last.click();p.wait_for_timeout(400);w=ev("S.products.find(p=>p.name==='Zapatillas urbanas').price");ok(w==round(v*.8/10000)*10000,'rebaja 20 %% las de más de 30 días (%s → %s)'%(v,w))
    f=ev("t=>{const r=assistHandle(t,'voice')||{};return r.msg||''}","cargá 3 remeras negras nuevas talle L a 9 mil");ok('Remera · negro · talle L · nueva · $ 9.000 · 3 unidades' in f,'por voz: '+f[:120]);ev("assistHandle('sí','voice')");ok(ev("(()=>{const x=S.products.slice(-1)[0];return x.stock===3&&x.name==='Remera'})()"),'queda cargada con 3 unidades')
    ev("S.products.slice(0,7).forEach(p=>p.barcode='');go('etiquetas')");p.wait_for_timeout(500);ok('7 artículos sin código' in ev("document.querySelector('#lb-sc').innerText"),'avisa cuántos no tienen código');ev("A.lbCodTodos()");p.wait_for_timeout(300);p.locator('#modal-root button',has_text='Crear códigos').click();p.wait_for_timeout(500);ok(ev("S.products.slice(0,7).every(p=>vbEan.ean13Valid(p.barcode))&&!document.querySelector('#lb-sc')"),'les pone código a todos juntos')
    ev("()=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())}")
    for k in ev("Object.keys(SCREENS).filter(k=>{try{const s=SCREENS[k];return(!s.show||s.show())&&(!s.perm||can(s.perm))}catch(e){return false}})"):ev("k=>go(k)",k);p.wait_for_timeout(110)
    ok(ev("(()=>{go('prendas');return document.documentElement.scrollWidth<=392})()"),'entra en el celular sin desbordar')
    r=ev("(()=>{const u=user;user=Object.assign({},u,{role:'zz'});const r=PRENDAS.alta({tipo:'Jean',precio:100});user=u;return r.err||''})()");ok('rol' in r,'sin permiso no carga')
    b.close()
ok(not E,'sin errores en ninguna pantalla '+str(E[:4]));print('%d/%d OK'%(n[1],n[0]))
