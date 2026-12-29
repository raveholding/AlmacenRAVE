# V29.36 · Completar con ARCA (CUIT). Uso: python3 pruebas/cui1.py <carpeta> (demo con CUI=1)
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:400]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':800}).new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout;v=lambda i:g.input_value('#'+i)
        g.goto(f'file://{R}/index.html#acceso');esp(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())");cl()
        cu=lambda pre:E("p=>{for(let i=0;i<99;i++){const s=p+String(20000000+i*37)+'0';for(let k=0;k<10;k++){const c=s.slice(0,10)+k;if(arcaCuitOk(c)&&!S.customers.some(x=>x.taxid===c)&&!(S.suppliers||[]).some(x=>String(x.cuit).replace(/\\D/g,'')===c))return c}}}",pre)
        F,J=cu('20'),cu('30');E("A.cuEdit({dataset:{id:''}})");esp(400);g.fill('#fc-tx',F[:10]);esp(150);chk(v('fc-rz')=='','con 10 números no hace nada')
        g.fill('#fc-tx',F);esp(350);chk('EJEMPLO' in v('fc-rz') and v('fc-cond')=='6' and v('fc-dom')!='','persona: razón, monotributo y domicilio',[v('fc-rz'),v('fc-cond')]);chk(v('cu-n')!='' and v('cu-l')!='' and v('cu-lc')!='','también nombre, apellido y localidad',[v('cu-n'),v('cu-l'),v('cu-lc')]);chk('datos inventados' in g.inner_text('.cui-r'),'la demo avisa que son inventados')
        g.locator('.cui').scroll_into_view_if_needed();g.screenshot(path=f'/tmp/cu_c{w}.png');chk(E("(()=>{const d=document.querySelector('#modal-root .dlg');return d.scrollWidth<=d.clientWidth+1})()"),'sin desborde')
        g.fill('#cu-w','387 5550'+('123' if w>400 else '124'));E("document.querySelector('#cu-c1').checked=true");g.fill('#cu-b','1990-01-02');g.locator('#modal-root [data-m=ok]').last.click();esp(400);c=E("t=>{const c=S.customers.find(x=>x.taxid===t);return c&&[c.id,c.ivaCond,c.razon]}",F);chk(c and c[1]=='6' and 'EJEMPLO' in c[2],'se guarda en la ficha',g.locator('.merr').all_inner_texts());cl()
        E("i=>A.cuEdit({dataset:{id:i}})",c[0]);esp(300);g.fill('#fc-rz','Otro nombre');g.locator('[data-cui=trae]').click();esp(250);t=g.inner_text('.cui-r');chk(v('fc-rz')=='Otro nombre' and 'No coincide' in t,'no pisa lo cargado: pregunta',t);chk('Ya tenés' not in t,'no avisa repetido consigo mismo',t);g.locator('[data-cui=usa]').click();esp(100);chk('EJEMPLO' in v('fc-rz'),'«Usar los de ARCA»');cl()
        E("A.cuEdit({dataset:{id:''}})");esp(300);g.fill('#cu-n','Pepe');g.fill('#fc-tx',F);esp(300);chk(v('cu-n')=='Pepe' and 'Ya tenés un cliente' in g.inner_text('.cui-r'),'avisa CUIT repetido y respeta el nombre escrito');g.fill('#fc-tx',F[:10]+str((int(F[10])+1)%10));g.locator('[data-cui=trae]').click();esp(100);chk('11 números' in g.inner_text('.cui-r'),'CUIT mal escrito');cl()
        # proveedor
        E("A.cmpSupEdit({dataset:{}})");esp(300);g.fill('#sp-cuit',J);esp(300);chk('SRL' in v('sp-rs') and v('sp-iva')=='Responsable Inscripto' and v('sp-dir')!='','proveedor completo',[v('sp-rs'),v('sp-iva')]);cl()
        # cobro con factura
        r=E("""()=>{S.sessions.forEach(s=>s.closedAt=s.closedAt||now());S.sessions.push({id:'zz',caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});const p=S.products.find(p=>p.active&&!p.archived&&p.unit==='u'&&!isKit(p));p.stock=50;pos.lines=[];go('vender');A.padd({dataset:{id:p.id}});return typeof A.cobrar}""");esp(500);cl()
        E("()=>{pos.arca=true;pos.rcp={t:'80',n:'',c:'1',nm:''};const w=modal('Prueba receptor','<div class=\"zz\">'+arcaRcpHtml()+'</div>')}");esp(300);g.fill('#rc-n',F);esp(300);chk(v('rc-c')=='6' and 'EJEMPLO' in v('rc-nm'),'cobro: condición y nombre del receptor');chk(E("pos.rcp.c==='6'&&pos.rcp.n.length===11&&/EJEMPLO/.test(pos.rcp.nm)"),'queda para la factura',E("pos.rcp"))
        cl();E("()=>{pos.rcp={t:'96',n:'',c:'5',nm:''};modal('Prueba','<div>'+arcaRcpHtml()+'</div>')}");esp(200);chk(g.locator('.cui').count()==0,'con DNI no aparece');cl()
        # nube simulada: sin activar, falla y éxito
        E("""()=>{pos.arca=false;pos.lines=[];window.__o=[CLOUD.on,cl.ready,cl.comercio,hreq];CLOUD.on=true;cl.ready=true;cl.comercio={id:'x'};window.__m='no';hreq=async(u,o)=>{if(!/padron/.test(u))throw Object.assign(new Error('x'),{net:1});if(window.__m==='404')throw new Error('404');if(o.body.accion==='estado')return{ok:true,listo:window.__m!=='no'};if(window.__m==='aut')throw new Error('Falta autorizar en ARCA el servicio');if(window.__m==='net')throw Object.assign(new Error('n'),{net:1});return{ok:true,persona:{cuit:o.body.cuit,tipo:'juridica',nombre:'',apellido:'',razon:'<b>X</b> SA',cond:'4',activa:true,domicilio:'A 1',localidad:'SALTA',provincia:'SALTA',avisos:['El CUIT figura inactivo en ARCA.']}}};CUI.st='';CUI.at=0;CUI.cache={}}""")
        E("window._r=user.role;user.role='mostrador';A.cuEdit({dataset:{id:''}})");esp(300);chk(g.locator('[data-cui=trae]').count()==0 or not g.locator('[data-cui=trae]').is_visible(),'sin activar, el mostrador no lo ve');cl();E("user.role=window._r");E("A.cuEdit({dataset:{id:''}})");esp(300);g.fill('#fc-tx',J);esp(200);chk(v('fc-rz')=='' and g.inner_text('.cui-r').strip()=='','sin activar no molesta al escribir');g.locator('[data-cui=trae]').click();esp(300);chk('Administrador de Relaciones' in g.locator('#modal-root .ov').last.inner_text(),'al administrador le explica cómo activarlo');g.screenshot(path=f'/tmp/cu_a{w}.png');cl()
        for m,tx in(('aut','Falta autorizar'),('net','Sin conexión')):
            E("m=>{window.__m=m;CUI.st='';CUI.at=0;A.cuEdit({dataset:{id:''}})}",m);esp(300);g.fill('#fc-tx',J);esp(250);chk(tx in g.inner_text('.cui-r') and v('fc-rz')=='','error claro: '+tx,g.inner_text('.cui-r'));cl()
        E("()=>{window.__m='ok';CUI.st='';CUI.at=0;A.cuEdit({dataset:{id:''}})}");esp(300);g.fill('#fc-tx',J);esp(250);chk(v('fc-rz')=='bX/b SA' or v('fc-rz')=='<b>X</b> SA' and g.locator('.cui-r b b').count()==0,'texto de ARCA sin HTML',v('fc-rz'));chk('inactivo' in g.inner_text('.cui-r') and v('fc-cond')=='4','aviso de inactivo y exento');cl()
        E("()=>{[CLOUD.on,cl.ready,cl.comercio,hreq]=window.__o}");chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er[:2])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
