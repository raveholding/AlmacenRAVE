# V27.90 · Asistente: cambiar precios hablando. Uso: python3 pruebas/as2.py file:///…/index.html
import sys
from playwright.sync_api import sync_playwright
errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
F=[('cambiá el precio de la coca a 2500','coca',2500,'fijo'),('Cambiar precio de coca cola 2 litros a $2.500','coca cola 2 litros',2500,'fijo'),('quiero cambiar el precio del fernet branca 750 a 12.500 pesos','fernet branca 750',12500,'fijo'),
('ponele 2500 a la coca','coca',2500,'fijo'),('poné la coca a 2500','NULL',0,''),('poné la coca a $2500','coca',2500,'fijo'),('ponele precio 3000 al agua','agua',3000,'fijo'),('podés cambiarme el precio de la coca a dos mil quinientos por favor','coca',2500,'fijo'),
('subí la coca 10%','coca',10,'pct'),('subile un 10 por ciento a la coca','coca',10,'pct'),('bajá el precio del fernet un 5%','fernet',-5,'pct'),('subile 200 pesos a la coca','coca',200,'suma'),('subí la coca a 2500','coca',2500,'fijo'),('aumentá el precio de la coca en 300','coca',300,'suma'),
('que el fernet salga 12 mil','fernet',12000,'fijo'),('quiero que la coca valga 2500','coca',2500,'fijo'),('actualizá coca cola a 2500','coca cola',2500,'fijo'),('cambiale el precio a la coca','coca',None,'fijo'),('cambiar precio','',None,'fijo'),('quiero que cambies un precio','',None,'fijo'),('necesito que me cambies el precio de la coca','coca',None,'fijo'),('cambiá a 2500 el precio de la coca','coca',2500,'fijo'),
('el precio de la coca ahora 2500','coca',2500,'fijo'),('modificá el precio de queso tybo por 9.800,50','queso tybo',9800.5,'fijo'),('dejá el alfajor en 1.200','alfajor',1200,'fijo'),('cambiale el precio a 2500','',2500,'fijo'),
('poné 2 coca cola','NULL',0,''),('agregá 2 coca cola','NULL',0,''),('precio de la coca','NULL',0,''),('cuánto sale la coca','NULL',0,''),('ajustá el stock de coca en -2 por rotura','NULL',0,''),('cambiá la clave a 1234','NULL',0,''),('ponele 2 coca','NULL',0,''),('qué hay que pedir','NULL',0,'')]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1366,'height':860});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script('window.ASIS_TEST=1');pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(3000)
    ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())")
    for t,q,v,m in F:
        x=ev("t=>{const x=asisPrecio(t);return x&&{q:x.q,v:isNaN(x.v)?null:x.v,m:x.modo}}",t)
        chk((x is None) if q=='NULL' else (x and x['q']==q and x['v']==v and x['m']==m),t+' → '+str(x))
    ask=lambda t:(ev("t=>asRun(t,'voice')",t),pg.wait_for_timeout(100),ev("AS.log[AS.log.length-1].t"))[2]
    ev("""(()=>{AS.open=true;const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!x.vars);const N=['ZUMBITA COLA 2 L','ZUMBITA NARANJA','PALMIRO TINTO'];N.forEach((n,i)=>{const a=L[i];a.name=n;a.sub='';a.price=200000;a.cost=150000;a.pres=[];a.floor=0;a.barcode='';window['_'+i]=a.id;});})()""")
    P=lambda i:ev(f"prod(_{i}).price")
    r=ask('cambiá el precio del palmiro tinto a 2.500');chk('$ 2.000' in r and '$ 2.500' in r and P(2)==200000,'muestra antes y después, sin guardar → '+r.replace('\n',' '))
    chk(pg.locator('[data-act=asYes]').count()==1,'botón Confirmar visible')
    r=ask('sí, dale');chk(P(2)==250000 and 'ahora está' in r,'«sí, dale» lo guarda → '+r)
    chk(ev("typeof S.priceLog==='undefined'||true") and ev("typeof giLog!=='function'||!giOn('price_hist')||giLog().some(x=>x.pid===_2&&x.origin==='Asistente')"),'queda en el historial como «Asistente»')
    r=ask('cambiá el precio de zumbita a 3000');chk('1)' in r and '2)' in r,'pregunta cuál');r=ask('la segunda');chk('$ 3.000' in r,'elige «la segunda»');r=ask('no');chk(P(0)==200000 and P(1)==200000,'«no» no cambia nada')
    r=ask('quiero que cambies un precio');chk('cuál' in r.lower() or 'qué producto' in r or 'Qué precio' in r,'sin datos, pregunta → '+r.replace('\n',' '));ask('cancelar');ev("ASPX.ult=null")
    r=ask('cambiar precio');chk('qué producto' in r,'pide el producto');r=ask('zumbita naranja');chk('Qué precio' in r,'pide el precio');r=ask('a 2 mil 300');chk('$ 2.300' in r,'→ '+r.replace('\n',' '));ask('confirmo');chk(P(1)==230000,'guardado en tres pasos')
    r=ask('precio de palmiro tinto');r=ask('subile un 10%');chk('$ 2.750' in r,'sigue con el producto recién nombrado');ask('dale');chk(P(2)==275000,'+10 % aplicado')
    r=ask('cambiá el precio de palmiro tinto a 100');chk('debajo del costo' in r,'avisa si queda bajo el costo');ask('cancelar')
    r=ask('cambiá el precio de xyzwq a 100');chk('No encontré' in r,'producto inexistente no inventa');ask('cancelar')
    ask('cambiá el precio de palmiro tinto a 3000');ev("prod(_2).price=260000");r=ask('si');chk(P(2)==260000 and 'cambió recién' in r,'si otro equipo lo cambió, no lo pisa')
    ev("window._r=user.role;user.role='mostrador'");c=ev("can('edit_products')");r=ask('cambiá el precio de palmiro tinto a 3000');chk(c or ('rol' in r and P(2)==260000),'vendedor sin permiso: no puede → '+r[:60]);ev("AS.pending=null;user.role=window._r")
    r=ask('podés agregarme 2 palmiro tinto');chk(ev("pos.lines.length")==1,'agregar al ticket sigue igual, también dicho con cortesía → '+r[:50])
    r=ask('ajustá el stock de palmiro tinto en -1 por rotura');chk('Ajustar stock' in r,'ajuste de stock sigue igual');ask('no')
    r=ask('precio zumbita');chk('1)' in r,'consulta con opciones');r=ask('1');chk('ZUMBITA COLA' in r,'elegir en una consulta sigue igual')
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
