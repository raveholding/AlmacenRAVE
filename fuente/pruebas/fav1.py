# Avisos de Finanzas: el número del menú y la lista de «Hoy» coinciden siempre. Uso: fav1.py (réplica local con Almacén RAVE)
import sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,'/tmp/rig');from ravemenu import entra
res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);g=entra(b,1366,850);e=g.evaluate;g.on('pageerror',lambda x:errs.append(str(x)[:200]));e("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())")
    e("()=>{VB_FUNCION.poner('finanzas',true);finCfg().bancos=[];save()}")
    N="()=>((uxBadges().finanzas||{}).n||0)";L="()=>document.querySelectorAll('#fin-avisos li').length"
    e("go('finanzas')");g.wait_for_timeout(500);chk(e(N)==0 and e(L)==0,'sin nada pendiente no hay número');chk('cargá el saldo' in g.inner_text('#fin-avisos'),'sin caja ni bancos no inventa falta de plata')
    e("""()=>{const D=864e5,r=S.rubros[0].id;const V=(n,c,d)=>S.sales.push({id:uid(),n,ts:now()-d*D,status:'ok',user:user.name,cust:c,method:'fiado',fiado:true,pays:[{m:'fiado',a:100000,fee:0}],total:100000,items:[{pid:'x',name:'X',qty:1,price:100000,cost:0,rubro:r}]});
      S.customers.push({id:'c1',name:'Ana',last:'Uno',wa:'3875000001'},{id:'c2',name:'Beto',last:'Dos'});V('1-1','c1',60);V('1-2','c1',55);V('1-3','c1',50);V('1-4','c2',45);
      S.suppliers.push({id:'p1',name:'Bodega Norte',plazo:30},{id:'p2',name:'Bebidas Sur',plazo:30});let q=0;for(const[id,k]of[['p1',2],['p2',1]]){let sal=0;for(let i=0;i<k;i++){S.receipts=S.receipts||[];S.receipts.push({id:uid(),provId:id,ts:now()-40*D,total:200000,cond:'cc',tipo:'FA',nro:'000'+(++q),items:[]});sal+=200000;}S.supLedger.push({id:uid(),provId:id,seq:++q,ts:now()-40*D,tipo:'Factura',monto:sal,saldo:sal});}save();rerender()}""");g.wait_for_timeout(600)
    n=e(N);t=g.inner_text('#fin-avisos');chk(n==5 and e(L)==5,f'cuatro ventas de dos clientes y tres facturas: 5 avisos, 5 renglones ({n}/{e(L)})');chk('Ana Uno te debe $ 3.000' in t and '3 ventas' in t and 'Bodega Norte' in t,'cada uno dice quién y cuánto');g.screenshot(path='/tmp/fav1.png',full_page=True)
    e("()=>{finCfg().bancos=[{name:'Banco',saldo:10000,fecha:dkey(now())}];save();rerender()}");g.wait_for_timeout(400);chk(e(N)==6 and e(L)==6 and 'Puede faltar plata' in g.inner_text('#fin-avisos'),'la falta de caja es un solo aviso')
    g.wait_for_timeout(5500);chk(g.locator('#side a[data-ux=finanzas] .ux-bd, #side .ux-sb .ux-bd').filter(has_text='6').count()>=1,'el menú muestra el mismo número')
    g.locator('#fin-avisos li').first.get_by_text('Ocultar por hoy').click();g.wait_for_timeout(300);chk(e(N)==5 and e(L)==5 and 'Mostrar 1 oculto' in g.inner_text('#fin-avisos'),'ocultar baja el número y la lista');g.click('[data-act=fvMostrar]');g.wait_for_timeout(300);chk(e(N)==6,'y se puede volver a mostrar')
    for i,x in ((0,'Recordarles a los clientes'),(2,'Deuda con proveedores'),(5,'Flujo de fondos proyectado')):
        e("()=>{finTab='hoy';rerender()}");g.wait_for_timeout(250);g.locator('#fin-avisos li').nth(i).locator('.gold').click();g.wait_for_timeout(300);chk(x in g.inner_text('#fin-body'),f'el botón lleva a «{x}»')
    e("go('vender')");g.wait_for_timeout(300);e("()=>{finTab='flujo';asisCalc(true);const a=ASIS.av.find(x=>x.scr==='finanzas');window.__a=!!a;if(a)A.asisIr({dataset:{id:a.id}})}");g.wait_for_timeout(500);chk(e("__a&&curScreen==='finanzas'") and g.locator('#fin-avisos li').count()==6,'la campana lleva directo a la lista')
    e("()=>{finTab='flujo';rerender()}");e("document.querySelector('#side a[data-id=finanzas]').click()");g.wait_for_timeout(400);chk(g.locator('#fin-avisos').count()==1,'desde el menú se entra a los avisos')
    e("S.customers.push({id:'c3',name:'Caro',last:'Tres'});S.sales.push({...S.sales.find(s=>s.n==='1-4'),id:uid(),n:'1-5',cust:'c3'})");g.wait_for_timeout(11000);chk(e(L)==7==e(N),'si aparece uno nuevo con la pantalla abierta, se suma solo');e("()=>{S.sales=S.sales.filter(s=>s.n!=='1-5')}")
    e("()=>{S.fiadoPays.push({id:uid(),cust:'c1',amount:300000,ts:now(),method:'efectivo'},{id:uid(),cust:'c2',amount:100000,ts:now(),method:'efectivo'});save();rerender()}");g.wait_for_timeout(300);chk(e(N)==e(L) and 'te debe' not in g.inner_text('#fin-avisos'),'al cobrar, el aviso se va solo')
    g.set_viewport_size({'width':360,'height':800});e("rerender()");g.wait_for_timeout(300);chk(e("document.documentElement.scrollWidth")<=362,'celular sin desborde');g.screenshot(path='/tmp/fav2.png');b.close()
chk(not errs,f'sin errores {errs[:3]}');print(f'{sum(res)}/{len(res)}');sys.exit(0 if all(res) else 1)
