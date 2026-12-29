# V29.38 · Producción con receta. Uso: python3 pruebas/pro2.py <carpeta> (demo con PRO=1)
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:500]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':800}).new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout
        g.goto(f'file://{R}/index.html#acceso');esp(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())");top=lambda:g.locator('#modal-root .ov').last;ok=lambda:(top().locator('[data-m=ok]').click(),esp(250));err=lambda:top().locator('.merr').inner_text();cl();tx=lambda:g.inner_text('#view')
        E("""()=>{const b=S.products.find(p=>p.unit==='u'&&!isKit(p)&&p.id!=='p_envio');const m=(id,name,unit,stock,cost,price)=>S.products.push(Object.assign({},b,{id,name,sub:'',unit,stock,cost,price,barcode:'',codes:[],pres:[],floor:0,lotes:false,needStock:false,active:true,archived:false}));m('zp','Zpan casero','kg',2,0,300000);m('zh','Zharina','kg',15,100000,150000);m('zl','Zlevadura','u',10,20000,40000);S.cfg.recetas=[];S.ctasks=[];go('produccion')}""");esp(400);cl()
        ss=lambda:E("['zp','zh','zl'].map(i=>prod(i).stock)")
        chk('No hay nada planificado' in tx(),'pantalla vacía invita a crear la receta');g.locator('#view [data-act=pdReceta]').last.click();esp(200);ok();chk('Elegí el producto' in err(),'pide producto');g.fill('#rc-p','Zpan casero');ok();chk('rinde' in err(),'pide rinde');g.fill('#rc-r','13');ok();chk('ingrediente' in err(),'pide ingredientes')
        g.fill('#rc-i','Zharina');esp(50);chk('(Kg.)' in g.inner_text('#rc-u'),'muestra la unidad del ingrediente',g.inner_text('#rc-u'));g.fill('#rc-q','10');g.locator('#rc-ok').click();g.fill('#rc-i','Zlevadura');g.fill('#rc-q','4');g.locator('#rc-q').press('Enter');chk(g.locator('#rc-x li').count()==2,'dos ingredientes (Enter agrega)');g.fill('#rc-e','1.900');esp(50)
        c=E("PROD.costo({rinde:13,ing:[{pid:'zh',qty:10},{pid:'zl',qty:4}],extra:190000},13).uni");chk(c==round((1000000+80000+190000)/13) and '976,92' in g.inner_text('#rc-c'),'calcula el costo por kilo',[c,g.inner_text('#rc-c')]);g.screenshot(path=f'/tmp/pd_r{w}.png');ok();chk('Alcanza para 19,5 Kg.' in tx(),'dice para cuánto alcanza',tx()[:500]);g.screenshot(path=f'/tmp/pd_l{w}.png')
        E("A.pdReceta({dataset:{}})");esp(150);g.fill('#rc-p','Zpan casero');g.fill('#rc-r','1');g.fill('#rc-i','Zharina');g.fill('#rc-q','1');ok();chk('ya tiene receta' in err(),'no repite receta');cl()
        # producir
        g.locator('#view .pd-c [data-act=pdHacer]').first.click();esp(200);g.fill('#pd-q','13');g.fill('#pd-s','12,5');esp(50);chk('96 %' in top().inner_text(),'muestra el rinde',top().inner_text()[:400]);g.screenshot(path=f'/tmp/pd_h{w}.png');ok();chk(ss()==[14.5,5,6],'descuenta ingredientes y suma lo que salió',ss());chk(E("prod('zp').cost")==round(1270000/12.5),'actualiza el costo con el rinde real',E("prod('zp').cost"));chk('Zpan casero' in tx() and '96 %' in tx(),'queda en Hecho')
        g.locator('#view [data-act=pdDes]').first.click();esp(150);ok();chk(ss()==[2,15,10] and E("prod('zp').cost")==0,'deshacer deja todo como estaba',[ss(),E("prod('zp').cost")]);chk('Deshecha' in tx(),'queda marcada')
        # planificar
        E("A.pdHacer({dataset:{r:S.cfg.recetas[0].id}})");esp(150);g.fill('#pd-q','26');g.locator('#pd-p').click();esp(300);t=tx();chk('Mañana' in t and 'Falta: 5 Kg. de Zharina' in t and 'Para comprar' in t,'planificado para mañana con lo que falta comprar',t[:600]);g.screenshot(path=f'/tmp/pd_p{w}.png');chk(ss()==[2,15,10],'planificar no mueve stock');chk(E("S.ctasks.filter(t=>t.op&&!t.done).length")==1,'queda en el calendario')
        E("prod('zh').needStock=true");g.locator('#view [data-act=pdHacer][data-t]').click();esp(150);ok();chk('No alcanza' in err(),'si el producto exige stock, no deja',err());cl();E("prod('zh').needStock=false;prod('zh').stock=40");g.locator('#view [data-act=pdHacer][data-t]').click();esp(150);ok();chk(ss()==[28,20,2] and E("S.ctasks.filter(t=>t.op&&!t.op.res).length")==0,'completa lo planificado',ss())
        # vencimientos
        E("""()=>{const h=prod('zh');h.lotes=true;h.stock=30;S.lotes=(S.lotes||[]).filter(l=>l.pid!=='zh');ltAdd(h,{qty:10,vto:'2027-01-10',cod:'A',tipo:'INGRESO'},true);ltAdd(h,{qty:20,vto:'2027-06-10',cod:'B',tipo:'INGRESO'},true);prod('zp').lotes=true;prod('zp').stock=0;S.lotes=S.lotes.filter(l=>l.pid!=='zp');S.cfg.recetas[0].dias=3;rerender();A.pdHacer({dataset:{r:S.cfg.recetas[0].id}})}""");esp(200);chk(g.input_value('#pd-vt')!='','propone el vencimiento');g.fill('#pd-q','19,5');ok();chk(E("ltAct('zh').map(l=>l.qty)")==[15] and E("ltSum('zp')")==19.5,'usa primero lo que vence antes y crea el lote nuevo',E("[ltAct('zh').map(l=>l.qty),ltSum('zp')]"));E("PROD.deshacer(PROD.ops().find(t=>t.op.res&&!t.op.des&&t.op.res.ln))");chk(E("ltSum('zh')")==30 and E("ltSum('zp')")==0,'deshacer devuelve los lotes',E("[ltSum('zh'),ltSum('zp')]"))
        E("window._r=user.role;user.role='mostrador'");chk(not E("scrOk('produccion')"),'el mostrador no entra');E("user.role=window._r;giCfg().produccion=0");chk(not E("scrOk('produccion')"),'se puede apagar');E("giCfg().produccion=1")
        chk(E("verifyAudit()")==0,'auditoría íntegra');chk(E("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde');chk(not er,'sin errores',er[:2])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
