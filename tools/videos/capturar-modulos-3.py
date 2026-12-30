from cap import *
import base64
V=sys.argv[1]
FR="position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99999!important;border:0!important;border-radius:0!important;transform:none!important;max-width:none!important;background:#fff"
HI="[...document.querySelectorAll('body *')].filter(e=>/^\\W*(Escribinos|Entrar al sistema)\\W*$/.test(e.innerText||'')&&e.offsetHeight<80).forEach(e=>{e.style.setProperty('display','none','important')})"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=/tmp/vd/cam.mjpeg'])
    def carta(p,mesa,tab):
        p.e("m=>A.dpCarta({dataset:{t:m}})",mesa);p.w(1800);p.p.add_style_tag(content="iframe[name=dp-cf],#dp-cf{"+FR+"}.ov,.dlg,.dlg *{transform:none!important;overflow:visible!important}");p.w(500);F=[f for f in p.p.frames if f.name=='dp-cf' or 'srcdoc' in f.url][-1];F.evaluate("document.querySelectorAll('#vbg-ov').forEach(o=>o.remove())");F.evaluate(HI);print(F.evaluate("[...document.querySelectorAll('[data-a=tab]')].map(e=>e.dataset.v).join()"));F.locator(f'[data-a=tab][data-v={tab}]').first.click();p.w(500);F.evaluate(HI);return F
    if '4' in V:
        p=P(b,'mayorista');p.e("[['k-yerba',14],['k-gas-cola',26],['k-gas-lima',18],['k-agua-sab',9]].forEach(([i,n])=>{prod(i).stock=n})")
        p.go('repesc');p.e("A.rpAbrir()");p.w(4500);p.p.screenshot(path='/tmp/vd/s/stS0.jpg',**J);print('leyó',p.e("RP.pid"));
        p.e("RP.pid=RP.pid||'k-yerba';rpPinta()");p.w(300);p.p.screenshot(path='/tmp/vd/s/stS1.jpg',**J);p.e("A.rpSug()");p.w(400);p.p.screenshot(path='/tmp/vd/s/stS2.jpg',**J);p.e("['k-gas-cola','k-gas-lima','k-agua-sab'].forEach(i=>{RP.pid=i;rpPinta();A.rpSug()})");p.e("rpCerrar()");p.w(400);p.sh('stR1');print(p.e("[...document.querySelectorAll('#view button')].map(e=>e.innerText.trim()+'/'+(e.dataset.act||'')).join('|')"))
        img=base64.b64encode(open('/tmp/vd/factura.jpg','rb').read()).decode()
        p.go('proveedores');p.e("async u=>{const b=new Blob([Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'});facS={cuit:'30712345671',razon:'Bebidas del Norte S.A.',tipo:'Factura',letra:'A',pto:'3',nro:'4821',fecha:'2026-12-26',neto:23688000,iva:4974480,otros:0,total:28662480,src:'IA en la nube',tries:[],url:URL.createObjectURL(b),isPdf:false,name:'factura.jpg',lines:[{desc:'Gaseosa cola 2,25 lt',qty:48,price:225000,sub:10800000},{desc:'Gaseosa lima-limón 2,25 lt',qty:48,price:208000,sub:9984000},{desc:'Agua saborizada 1,5 lt',qty:24,price:121000,sub:2904000}]};facReview()}",'data:image/jpeg;base64,'+img);p.w(800);p.sh('stF0');p.e("(()=>{const m=document.querySelector('#modal-root .ov:last-child .mb')||document.querySelector('#modal-root .dlg');m.scrollTop=99999;})()");p.w(200);p.sh('stF1')
        print(p.e("[...document.querySelectorAll('#modal-root button')].map(e=>e.innerText.trim()+'/'+(e.dataset.act||e.dataset.m||'')).join('|')"));p.p.locator('#modal-root [data-m=ok]').last.click();p.w(1200);p.sh('stF2');p.e("scrollBy(0,500)");p.sh('stF3');p.fin()
    if '5' in V:
        p=P(b,'mostrador');p.e("(()=>{const s=[...S.sales].reverse().find(s=>s.status==='ok'&&s.cust&&SRT.X().some(x=>SRT.deVenta(x,s)>1))||[...S.sales].reverse().find(s=>s.status==='ok'&&SRT.X().some(x=>SRT.deVenta(x,s)>0));window.__v=s;const d=document.createElement('div');d.id='tkv';d.style.cssText='position:fixed;inset:0;background:#d9d4ca;z-index:99998;display:grid;place-items:start center;padding-top:40px;overflow:hidden';d.innerHTML='<div style=\"background:#fff;color:#000;padding:18px 14px;box-shadow:0 20px 50px #0005;width:330px\">'+ticketHTML(s)+'</div>';document.body.appendChild(d)})()");p.sh('clT0');print(p.e("document.querySelector('#tkv').innerText.slice(0,900)"));p.fin()
        p=P(b,'cafeteria');carta(p,p.e("S.dp.tables.find(t=>t.session).id"),'club');p.p.screenshot(path='/tmp/vd/s/clA0.jpg',**J);p.fin()
        p=P(b,'salud');p.go('bcmkt','clM0');p.go('bccrm','clM1');p.fin()
        p=P(b,'gimnasio');p.e("A.asToggle();ASIS.tab='hablar';asPaint();asRun('¿Quién no viene hace 10 días?')");p.w(900);p.sh('clI0');p.fin()
    if '6' in V:
        p=P(b,'ropa',entrar=False,arch='index.html');p.w(1500);f=[x for x in p.p.frames if x.name=='pubframe'][0];p.e(HI);f.evaluate(HI);p.e("[...document.querySelectorAll('body *')].filter(e=>/Entrar al sistema/.test(e.textContent)&&getComputedStyle(e).position==='fixed'&&e.offsetHeight<90).forEach(e=>e.style.setProperty('display','none','important'))");p.sh('onW0');f.evaluate("window.scrollBy(0,900)");p.w(700);p.sh('onW1');p.fin()
        p=P(b,'ropa');p.go('omni');p.top('^Nuevo$',150);p.sh('onO1');p.e("scrollBy(0,560)");p.sh('onO2');p.go('crm');p.bt('Bandeja');p.w(300);p.sh('onB1');print(p.e("[...document.querySelectorAll('#view [data-act]')].map(e=>e.dataset.act+'/'+e.innerText.trim().slice(0,20)).slice(12,50).join('|')"));p.e("window.scrollTo(0,99999)");p.sh('onB2');p.fin()
        p=P(b,'salud');p.e("window.open=()=>null;openExternal=()=>{};A.twIr()");p.w(900);p.p.locator('#tw-tel').fill('5493874449988')
        m=''
        for i,t in enumerate(['Quiero un turno']+['']*9):
            if i:t='Ana Prueba' if 'nombre de quién' in m else '1'
            if i and ('confirmado' in m or 'Anotado' in m):break
            p.p.locator('#tw-t').fill(t);p.p.locator('#tw-t').press('Enter');p.w(250);m=p.p.locator('.tw-b').last.inner_text();print(t,'→',m[:90].replace('\n','/'))
            if i in(0,2):p.e("document.querySelector('#tw-t').scrollIntoView({block:'end'});scrollBy(0,120)");p.sh('onT%d'%i)
        p.e("document.querySelector('#tw-t').scrollIntoView({block:'end'});scrollBy(0,120)");p.sh('onT9');p.go('bcagenda','onT8');p.fin()
    if '8' in V:
        p=P(b,'distribuidora');p.go('preventa');p.e("document.querySelector('[data-act=pvxAbrir]').click()");p.w(800);p.bt('Tomar pedido');p.sh('rpP1');print(p.e("[...document.querySelectorAll('#view [data-act]')].map(e=>e.dataset.act+'/'+e.innerText.trim().slice(0,16)).slice(0,40).join('|')"));p.bt('+') if 0 else 0
        p.fin()
        p=P(b,'mayorista');p.go('torre');p.e("(()=>{const m=[...document.querySelectorAll('#view svg,#view canvas')].sort((a,b)=>b.clientHeight-a.clientHeight)[0];m.scrollIntoView({block:'start'});scrollBy(0,-90)})()");p.sh('rpT1');p.fin()
        p=P(b,'distribuidora');p.go('copiloto');p.e("(()=>{const s=document.querySelector('#view select');const o=[...s.options].find(o=>/Mart/.test(o.text));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()");p.w(600);p.bt('Entregado');p.sh('rpE0');print(p.e("(document.querySelector('#modal-root .ov:last-child')||{innerText:''}).innerText.slice(0,500)"));p.fin()
    if '9' in V:
        p=P(b,'ropa');p.go('rrhh');p.e("A.hrKiosk()");p.w(500);p.e("[...document.querySelectorAll('#hr-kiosk button')].find(e=>/Vendedora/.test(e.innerText)).click()");p.w(400);p.sh('eqK1');print(p.e("document.querySelector('#hr-kiosk').innerText"))
        for d in '1234':p.e("d=>{const x=[...document.querySelectorAll('#hr-kiosk button')].find(e=>e.innerText.trim()===d);x&&x.click()}",d)
        p.w(300);p.sh('eqK2');p.e("(()=>{const x=[...document.querySelectorAll('#hr-kiosk button')].find(e=>/OK|Fichar|✓|Entrar/i.test(e.innerText)&&!/huella/i.test(e.innerText));x&&x.click()})()");p.w(500);p.sh('eqK3');p.e("document.querySelector('#hr-kiosk')&&document.querySelector('#hr-kiosk').remove()")
        p.go('rrhh');p.e("A.hrTab({dataset:{t:'calendario'}})");p.w(400);p.top('^diciembre',90);p.sh('eqH0');p.e("scrollBy(0,330)");p.sh('eqH1');p.go('tareas');p.e("[...document.querySelectorAll('#view input[type=checkbox]')][0].click()");p.w(400);p.sh('eqT1');p.go('vales');p.top('A descontar',120);p.sh('eqV1');p.bt('Registrar descuentos');p.sh('eqV2');p.cl();p.go('roles');p.bt('Mostrad');p.top('^Vender$',330);p.sh('eqP1');p.rol('mostrador');p.go('vender');p.sh('eqP2');p.bt('Más',0,'body');p.sh('eqP3');p.fin()
    if '0' in V:
        p=P(b,'gastronomia');M="""()=>{const t=dpT('I10');G().orders=G().orders.filter(o=>o.tableId!=='I10');t.session=null;dpOpenSess(t,8,true);const P=S.products.filter(p=>p.active&&p.menu&&p.dp&&!p.dp.sab).slice(0,8);DP_FLOW.create({channel:'mozo',tableId:'I10',items:P.map(p=>({id:uid(),pid:p.id,qty:1,ex:[],note:''})),status:'entregado'});dpCommit()}"""
        p.go('dpsalon');p.e(M);F=carta(p,'I10','estado');F.locator('[data-a=bill]').click();p.w(400);F.evaluate(HI);p.p.screenshot(path='/tmp/vd/s/saQ1.jpg',**J);F.locator('[data-a=bmodo][data-v=su]').click();p.w(150);F.locator('[data-a=btip][data-v="10"]').click();p.w(300);p.p.screenshot(path='/tmp/vd/s/saQ2.jpg',**J);p.fin()
        p=P(b,'gastronomia');p.go('dpsalon');p.e(M);p.e("DP_API.bill('I10',{modo:'su',n:8,tip:10})");p.e("A.dpDividir({dataset:{t:'I10'}})");p.w(300);p.e("(()=>{const L=[...document.querySelectorAll('.dv-i li')];L.slice(0,2).forEach((l,i)=>[...l.querySelectorAll('button')].pop().click())})()");p.w(300)
        for k in(0,1):p.e("k=>{const l=document.querySelectorAll('.dv-i li')[k];if(!l.classList.contains('on'))[...l.querySelectorAll('button')].pop().click()}",k);p.w(150)
        p.sh('saD1');p.p.locator('.dv .mf [data-m=ok]').click();p.w(900);p.sh('saC0');print(p.e("[curScreen,(document.querySelector('#modal-root .ov:last-child')||{innerText:''}).innerText.slice(0,300)]"))
        r=p.e("(()=>{const r=commitSale('qr',false,'',pos.lines,{});pos.lines=[];posCart();return r.err||r.sale.total})()");p.w(1500);print(r);p.sh('saC1');p.cl();p.go('dpsalon');p.e("A.dpDividir({dataset:{t:'I10'}})");p.w(400);p.sh('saC2');p.fin()
    b.close()
