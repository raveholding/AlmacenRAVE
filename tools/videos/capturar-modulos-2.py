from cap import *
V=sys.argv[1]
GPT="(()=>{const e=S.products.filter(p=>p.active&&p.stock>0&&/Yerba|Fideos|Gaseosa cola/.test(p.name));return e.map(x=>[x.id,x.name,x.barcode,x.stock].join())})()"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']+(['--use-file-for-fake-video-capture=/tmp/vd/cam.mjpeg'] if os.path.exists('/tmp/vd/cam.mjpeg') else []))
    def rul(p,pre):
        [os.remove(z) for z in glob.glob(f'/tmp/vd/s/{pre}rul*.jpg')]
        p.cl();print(p.e("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0];return __s&&custFull(custById(__s.cust))})()"));p.w();p.e("gameSpin(__s,'ruleta')");t0=time.time();n=0
        while time.time()-t0<4.6:p.p.screenshot(path=f'/tmp/vd/s/{pre}rul{n:02d}.jpg',**J);n+=1
    if '4' in V:
        p=P(b,'mayorista');print(p.e(GPT));p.go('repesc');p.p.context.grant_permissions(['camera'],origin='file://');p.e("A.rpAbrir()");p.w(1200);p.sh('stS0');p.e("RP.pid=S.products.find(p=>p.active&&/Yerba/.test(p.name)).id;rpPinta()");p.w(500);p.sh('stS1');p.e("A.rpSug()");p.w(300);p.sh('stS2');p.cl();p.e("A.rpCerrar&&A.rpCerrar()")
        p.go('repesc');p.sh('stR1');print(p.e("[...document.querySelectorAll('#view button')].map(e=>e.innerText.trim()).join('|')"));p.fin()
    if '5' in V:
        p=P(b,'mostrador');rul(p,'cl');p.go('sorteos','clS0');p.e("(()=>{const s=[...S.sales].reverse().find(s=>s.status==='ok'&&s.cust&&SRT.X().some(x=>!x.fin&&SRT.deVenta(x,s)>0));window.__v=s;})()");print(p.e("[!!window.__v,Object.keys(window).filter(k=>/tick|recibo/i.test(k)).slice(0,30).join()]"));p.go('fidplus');print(p.e("curScreen"));p.go('fidel','clF0');p.go('crm','clC0');print(p.e("[...document.querySelectorAll('#view a,#view button')].map(e=>e.innerText.trim()).slice(0,40).join('|')"));p.fin()
        p=P(b,'gastronomia');p.go('push','clP0');p.fin()
    if '6' in V:
        p=P(b,'ropa');p.go('omni','onO0');print(p.e("[...document.querySelectorAll('#view a,#view button')].map(e=>e.innerText.trim()).slice(0,40).join('|')"));p.go('crm','onB0');print(p.e("[...document.querySelectorAll('#view a,#view button')].map(e=>e.innerText.trim()).slice(0,40).join('|')"));p.fin()
        p=P(b,'ropa',entrar=False,arch='index.html');p.w(1500);p.sh('onW0');f=[x for x in p.p.frames if x.name=='pubframe'];print(len(f));f and (f[0].evaluate("window.scrollBy(0,900)"),p.w(800),p.sh('onW1'));p.fin()
        p=P(b,'salud');p.e("A.twIr()");p.w(700);p.sh('onT0');p.fin()
    if '8' in V:
        p=P(b,'distribuidora');p.go('preventa');p.e("document.querySelector('[data-act=pvxAbrir]').click()");p.w(800);p.sh('rpP0');print(p.e("curScreen+' '+[...document.querySelectorAll('#view button,#view a')].map(e=>e.innerText.trim()).join('|').slice(0,500)"));p.go('pvped','rpP1');p.go('reparto','rpB0');p.bt('Hojas de ruta');p.sh('rpH0');p.bt('Rendiciones');p.sh('rpN0');p.go('equipo','rpM0');print(p.e("[(S.gpsPts||[]).length]"));p.go('copiloto');print(p.e("(()=>{const s=document.querySelector('#view select');if(!s)return'-';const o=[...s.options].find(o=>/Mart/.test(o.text));if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))}return [...s.options].map(o=>o.text).join()})()"));p.w(700);p.sh('rpK0');p.top('COBRAR|Entregar',300);p.sh('rpK1');p.fin()
        p=P(b,'mayorista');p.go('torre','rpT0');p.fin()
    if '9' in V:
        p=P(b,'ropa');p.go('rrhh','eqR0');
        for t in('calendario','fichaje','nomina','legajos'):p.e("t=>A.hrTab({dataset:{t}})",t);p.w(400);p.sh('eq_'+t)
        print(p.e("[hrTier(),S.employees.map(e=>e.name+':'+(e.pin||'')).join()]"));p.e("A.hrKiosk()");p.w(500);p.sh('eqK0');p.e("A.hrKioskExit&&A.hrKioskExit()");p.w(300);p.go('tareas','eqT0');p.go('vales','eqV0');p.go('roles','eqP0');p.fin()
    if '0' in V:
        p=P(b,'gastronomia');p.go('dpsalon');p.e("document.querySelector('.pl-c').scrollIntoView({block:'start'});scrollBy(0,-140)");p.sh('saS0')
        p.e("""()=>{const t=dpT('I10');G().orders=G().orders.filter(o=>o.tableId!=='I10');t.session=null;dpOpenSess(t,8,true);const P=S.products.filter(p=>p.active&&p.menu&&p.dp&&!p.dp.sab).slice(0,8);DP_FLOW.create({channel:'mozo',tableId:'I10',items:P.map(p=>({id:uid(),pid:p.id,qty:1,ex:[],note:''})),status:'entregado'});dpCommit()}""");p.e("rerender();document.querySelector('.pl-c').scrollIntoView({block:'start'});scrollBy(0,-140)");p.sh('saS1')
        print(p.e("DP_API.bill('I10',{modo:'su',n:8,tip:10})"));p.e("A.dpMesa({dataset:{id:'I10'}})");p.w(400);p.sh('saM0');p.cl();p.e("A.dpDividir({dataset:{t:'I10'}})");p.w(400);p.sh('saD0');p.e("document.querySelector('[data-dv=su]').click()");p.w(300);p.sh('saD1');print(p.e("document.querySelector('.dv').innerText.slice(0,500)"));p.cl()
        p.go('dppropinas','saP0')
        p.e("A.dpCarta({dataset:{t:'I10'}})");p.w(1800);p.p.add_style_tag(content="iframe[name=dp-cf],#dp-cf{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99999!important;border:0!important;border-radius:0!important;transform:none!important;max-width:none!important;background:#fff}.ov,.dlg,.dlg *{transform:none!important;overflow:visible!important}")
        p.w(500);F=[f for f in p.p.frames if f.name=='dp-cf' or 'srcdoc' in f.url][-1];F.evaluate("document.querySelectorAll('#vbg-ov').forEach(o=>o.remove())");F.locator('[data-a=tab][data-v=estado]').first.click();p.w(400);p.p.screenshot(path='/tmp/vd/s/saQ0.jpg',**J);F.locator('[data-a=bill]').click();p.w(300);p.p.screenshot(path='/tmp/vd/s/saQ1.jpg',**J);F.locator('[data-a=bmodo][data-v=su]').click();p.w(300);p.p.screenshot(path='/tmp/vd/s/saQ2.jpg',**J);p.fin()
    b.close()
