# V29.39 · Interruptores: cada función nueva se apaga y se prende desde Módulos, sin perder datos. Uso: python3 pruebas/int1.py <carpeta>
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:400]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':1366,'height':800}).new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout
    g.goto(f'file://{R}/index.html#acceso');esp(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
    cl=lambda:E("document.querySelectorAll('#vbr-ov,#vbg-ov,#modal-root .ov').forEach(x=>x.remove())");cl()
    E("S.cfg.wholesale=Object.assign({},S.cfg.wholesale,{on:true});S.cfg.listas=[{id:'L',name:'R',on:true,k:'desc',v:10,rd:0,ex:[]}];S.customers.push(Object.assign({},S.customers[0],{id:'c1',lista:'L',status:'activo',elim:0}));S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0})")
    K=E("VB_MODS");chk(len(K)>=9,'hay interruptores',K);E("go('modulos')");esp(400);t=g.inner_text('#view');chk(all(E("k=>giMod(k).t",k) in t for k in K),'todos figuran en Módulos',[k for k in K if E("k=>giMod(k).t",k) not in t]);chk(E("VB_MODS.every(k=>giOn(k))"),'arrancan prendidos')
    pid=E("S.products.find(p=>p.active&&!p.archived&&p.unit==='u'&&!isKit(p)&&p.id!=='p_envio').id")
    def ve():
        cl();E("go('modulos')");esp(250);E("go('vender')");esp(450);E("i=>{pos.lines=[];A.padd({dataset:{id:i}})}",pid);esp(200);r={}
        r['calendario']=E("!!document.querySelector('.hc-cal')&&getComputedStyle(document.querySelector('.hc-cal')).display!=='none'||!!document.querySelector('.hc-tab')");r['consulta_precio']=g.locator('#pc-btn').count()>0;r['bonif']=g.locator('[data-fld=bon]').count()>0
        for k,s in(('informes','informes'),('listas','listas'),('produccion','produccion')):r[k]=E("s=>scrOk(s)",s)
        r['precio_lista']=E("i=>LST.deCli(custById('c1'))!==null",pid)
        E("pos.lines=[];posCart();A.cuEdit({dataset:{id:''}})");esp(300);r['cuit_arca']=g.locator('.cui').count()>0;cl()
        E("i=>A.padd({dataset:{id:i}})",pid);E("A.pclear({dataset:{}})");esp(200);r['motivo_ticket']=g.locator('[name=mt]').count()>0;cl();E("pos.lines=[];posCart()")
        r['nc_parcial']=E("(()=>{const s={id:'q',status:'ok',doc:'factura_pendiente_cae',arca:{cae:'1',letra:'B'},items:[{pid:'x',qty:1,price:1}]};return devAllowed(s)===''})()");return r
    a=ve();chk(all(a.values()),'prendido: todo a la vista',a);E("VB_MODS.forEach(k=>giSetMod(k,false))");d=ve();chk(not any(d.values()),'apagado: nada a la vista',d);chk(E("S.cfg.listas.length===1&&custById('c1').lista==='L'"),'apagar no borra nada');E("VB_MODS.forEach(k=>giSetMod(k,true))");e=ve();chk(all(e.values()),'al prender vuelve todo',e)
    E("window._r=user.role;user.role='mostrador'");chk(E("giSetMod('bonif',false)")!='' and E("giOn('bonif')"),'sólo el administrador los toca');E("user.role=window._r");chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er[:2]);b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
