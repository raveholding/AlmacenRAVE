import sys,glob,os,time;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
SX="(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n.nodeValue.includes('(ejemplo)'))n.nodeValue=n.nodeValue.replace(/ ?\\(ejemplo\\)/g,'')})()"
FE="document.querySelectorAll('input[type=date]').forEach(i=>{const v=i.value;i.type='text';i.value=v?v.split('-').reverse().join('/'):''})"
X="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    def sh(p,n):p.evaluate(FE);p.evaluate("document.activeElement&&document.activeElement.blur()");p.evaluate(SX);p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    def N(d,**q):p=abrir(b,'../../tmp/d2/'+d,400,820,2.25,movil=True,**q);p.add_style_tag(content=':has(>.vb2-go),.vb2-go,.vb2-x{visibility:hidden!important}');p.evaluate("window.open=()=>({document:{write(){},close(){}}})");return p
    def di(p,t,n=''):
        p.evaluate(X);r=p.evaluate("t=>{AS.pending=null;const r=assistHandle(t,'voice')||{};return r.msg}",t);print(t,'→',str(r)[:120].replace('\n',' / '));p.wait_for_timeout(600)
        if n:sh(p,n)
    def ch(p,t,n):p.evaluate(X);p.evaluate("t=>{AS.pending=null;A.asToggle();ASIS.tab='hablar';asPaint();document.querySelector('#as-log')&&(document.querySelector('#as-log').innerHTML='');asRun(t)}",t);p.wait_for_timeout(900);sh(p,n);p.evaluate("A.asClose()")
    def rul(p,pre):
        [os.remove(z) for z in glob.glob(f'/tmp/vd/s/{pre}rul*.jpg')]
        p.evaluate(X);p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0]})()");p.wait_for_timeout(400);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
        while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/{pre}rul{n:02d}.jpg',**J);n+=1
    def go(p,x,n,dy=0):p.evaluate(X);p.evaluate("x=>go(x)",x);p.wait_for_timeout(700);p.evaluate("d=>window.scrollBy(0,d)",dy);sh(p,n)
    BT=lambda p,x:(p.evaluate("x=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>e.innerText.trim().includes(x)).click()",x),p.wait_for_timeout(700))
    V=sys.argv[1]
    if 'x' in V:
        p=N('gimnasio');p.evaluate("(()=>{const d=document.createElement('div');d.id='gpcfg';d.innerHTML='<select id=gp-v><option value=box selected></select>';document.body.appendChild(d);d.firstChild.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>d.remove(),50);S.tenant.name='Box Demo';save()})()");p.wait_for_timeout(900)
        go(p,'gclases','bxc0');go(p,'gwod','bxw0');di(p,'Santiago hizo 4 y 35 en el WOD');go(p,'gwod','bxw1',230);go(p,'gcred','bxp0',150);p.evaluate("go('gacceso')");p.wait_for_timeout(500);p.evaluate("[...document.querySelectorAll('#view button')].find(e=>e.innerText.trim()==='Al día').click()");p.wait_for_timeout(700);p.evaluate("window.scrollBy(0,330)");sh(p,'bxa0')
        h=p.evaluate("(()=>{const c=S.customers.find(c=>{const m=gm(c.id);return m&&m.due>=addDays(gT(),12)&&gRoutineOf(c.id)&&gStatus(c)&&!gFrozen(m)&&G().att.filter(a=>a.cust===c.id).length>8});return gAppLink(c)})()").split('#',1)[-1]
        q=p.context.new_page();q.set_viewport_size({'width':400,'height':820});q.clock.install(time=p.evaluate("Date.now()")/1000);u=p.url.split('#')[0].split('?')[0];q.goto(u[:u.rfind('/')+1]+'socio.html#'+h);q.wait_for_timeout(1300);T=q.evaluate("[...document.querySelectorAll('#tabs button')].map(e=>e.dataset.t+':'+e.textContent)");print(T)
        for k,t in enumerate(T[:4]):q.evaluate("t=>document.querySelector(`#tabs [data-t=\"${t}\"]`).click()",t.split(':')[0]);q.evaluate("(()=>{const e=document.querySelector('#pwa-bar');e&&e.remove();[...document.querySelectorAll('#app *')].filter(e=>/^Tus datos se actualizaron/.test(e.textContent.trim())).forEach(e=>e.remove());scrollTo(0,0)})()");sh(q,f'bxs{k}')
        q.close()
        go(p,'gdash','bxd0',330);ch(p,'¿Quién no viene hace 10 días?','bxi0');di(p,'Escribile a Santiago','bxi1');rul(p,'bx');p.context.close()
    if 'k' in V:
        p=N('cafeteria');go(p,'dpsalon','cfs0');di(p,'Un café con leche y dos medialunas para la mesa 4');p.evaluate("(()=>{const o=S.dp.orders.slice().sort((a,b)=>b.n-a.n)[0];DP_FLOW.confirm(o,'Camila');dpCommit()})()");go(p,'dpcocina','cfc0',330);p.evaluate("(()=>{const o=S.dp.orders.slice().sort((a,b)=>b.n-a.n)[0];DP_FLOW.accept(o,6,'Franco');dpCommit()})()");go(p,'dpcocina','cfc1',330)
        p.evaluate("(()=>{const e=[...document.querySelectorAll('#view *')].filter(e=>/Mesa 4/.test(e.textContent)&&/Medialunas/.test(e.textContent)).pop();e&&window.scrollBy({top:e.getBoundingClientRect().top-160,behavior:'instant'})})()");sh(p,'cfc2')
        go(p,'fidel','cff0');p.evaluate("(()=>{const e=[...document.querySelectorAll('#view h2,#view h3')];console.log(e.map(x=>x.innerText).join('|'))})()");ch(p,'¿Quién cumple años esta semana?','cfb0');ch(p,'¿Cuánto me cuesta un flat white?','cfk0');go(p,'dpfichas','cfk1');go(p,'push','cfn0');rul(p,'cf')
        p.evaluate("go('dpsalon')");p.wait_for_timeout(500);BT(p,'Ver la carta de una mesa');p.wait_for_timeout(1500)
        p.add_style_tag(content="iframe[name=dp-cf],#dp-cf{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99999!important;border:0!important;border-radius:0!important;transform:none!important;max-width:none!important;background:#fff}.ov,.dlg,.dlg *{transform:none!important;overflow:visible!important}");p.wait_for_timeout(600)
        def fr():return [f for f in p.frames if f.name=='dp-cf' or 'srcdoc' in f.url][-1]
        HI="[...document.querySelectorAll('body *')].filter(e=>/^\\W*Escribinos$/.test(e.innerText||'')&&e.offsetHeight<70).forEach(e=>{e.style.setProperty('display','none','important')})"
        fr().evaluate(HI);p.screenshot(path='/tmp/vd/s/cfq0.jpg',**J);print(fr().evaluate("[...document.querySelectorAll('button,a')].map(e=>e.innerText.trim()).filter(x=>x&&x.length<18).slice(0,14).join('|')"))
        for t,n in(('Mi pedido','cfq1'),('Club','cfq2')):fr().evaluate("t=>{const e=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim().startsWith(t));e&&e.click()}",t);p.wait_for_timeout(800);fr().evaluate(HI);p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
        p.context.close()
    if 'o' in V:
        p=N('opticas');go(p,'optlab','opl0');ch(p,'¿Ya están los lentes de Ana?','ope0');ch(p,'¿Qué anteojos están listos?','opi0');di(p,'Avisale a Sofía','opi1')
        go(p,'optlab','opl1',430);p.evaluate("(()=>{const f=S.products.find(p=>/rectangular/i.test(p.name)&&p.stock>1),l=S.products.find(p=>/monofocal/i.test(p.name)),c=S.customers.find(c=>/Camila/.test(c.name));pos.lines=[];[f,l].filter(Boolean).forEach(x=>pos.lines.push({pid:x.id,name:pfull(x),rubro:x.rubro,qty:1,price:x.price,cost:x.cost,unit:x.unit,list:x.price}));pos.cust=c.id;S.quotes=[];A.qtSave()})()");p.wait_for_timeout(500);p.evaluate("(()=>{const b=[...document.querySelectorAll('#modal-root .btn.gold')].pop();b&&b.click()})()");p.wait_for_timeout(500);go(p,'presup','opp0',200);rul(p,'op');p.context.close()
        p=N('opticas',entrar=False,arch='index.html');p.wait_for_timeout(1500);sh(p,'opw0');f=[x for x in p.frames if x.name=='pubframe'][0];print(f.evaluate("[...document.querySelectorAll('button,a')].map(e=>e.innerText.trim()).filter(x=>/prob/i.test(x)).join('|')"));f.evaluate("(()=>{const e=[...document.querySelectorAll('button,a')].find(e=>/prob/i.test(e.innerText)&&e.offsetParent);e&&e.click()})()");p.wait_for_timeout(1800);p.screenshot(path='/tmp/vd/s/opt0.jpg',**J)
        f.evaluate("(()=>{const e=[...document.querySelectorAll('button')].find(e=>/Modelo 2/i.test(e.innerText)&&e.offsetParent);e&&e.click();setTimeout(()=>{const z=[...document.querySelectorAll('button')].find(e=>/^Ojo de gato/.test(e.innerText.trim())&&e.offsetParent);z&&z.click()},500)})()");p.wait_for_timeout(1700);p.screenshot(path='/tmp/vd/s/opt1.jpg',**J);print(f.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.innerText.trim()).slice(-30).join('|')"));p.context.close()
    if 'm' in V:
        p=N('mayorista');sh(p,'myi0');di(p,'Subí 8 por ciento las cervezas','myp0');BT(p,'Aplicar a');p.evaluate("go('etiquetas')");p.wait_for_timeout(700);p.evaluate("window.scrollBy(0,1010)");sh(p,'mye0');ch(p,'¿Qué hay que pedir?','myr0')
        p.evaluate("(()=>{const D=rpD();S.products.filter(p=>p.active&&p.stock>0).slice(0,4).forEach((x,i)=>D.items.push({pid:x.id,q:[6,4,12,8][i],ts:now(),m:'cam'}));save()})()");go(p,'repesc','myc0');ch(p,'¿Quién me debe?','myd0');di(p,'Escribile a Kiosco El Paso','myd1');go(p,'proveedores','myf0');p.evaluate("(()=>{const b=[...document.querySelectorAll('#view button')].find(e=>/Cargar factura/.test(e.innerText));b&&b.click()})()");p.wait_for_timeout(700);sh(p,'myf1');rul(p,'my');p.context.close()
        p=N('mayorista',entrar=False,arch='index.html');p.wait_for_timeout(1500);sh(p,'myw0');f=[x for x in p.frames if x.name=='pubframe'][0];f.evaluate("window.scrollBy(0,900)");p.wait_for_timeout(800);sh(p,'myw1');p.context.close()
    if 'd' in V:
        p=N('distribuidora');go(p,'preventa','dsp0',560);ch(p,'¿Qué pedidos hay para armar?','dsa0');ch(p,'¿Por dónde anda el camión?','dsr0');ch(p,'¿Cuánto falta cobrar en la calle?','dsc0');go(p,'reparto','dsb0');BT(p,'Hojas de ruta');sh(p,'dsh0');BT(p,'Rendiciones');sh(p,'dsn0');go(p,'vales','dsv0',160);go(p,'pedidosv','dso0',330)
        p.evaluate("(()=>{const s=document.querySelector('#view select');})()");p.evaluate("go('copiloto')");p.wait_for_timeout(500);print(p.evaluate("(()=>{const s=document.querySelector('#view select');if(!s)return'-';const o=[...s.options].find(o=>/Mart/.test(o.text));if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))}return [...s.options].map(o=>o.text).join()})()"));p.wait_for_timeout(800);sh(p,'dsk0');p.evaluate("window.scrollBy(0,420)");sh(p,'dsk1')
        if not p.evaluate("!!S.sales.find(s=>s.cust&&s.status==='ok')"):p.evaluate("(()=>{const x=S.products[0];pos.lines=[{pid:x.id,name:pfull(x),rubro:x.rubro,qty:6,price:x.price,cost:x.cost,unit:x.unit,list:x.price}];const r=commitSale('efectivo','',undefined,pos.lines,{custId:S.customers[0].id});pos.lines=[];return r.err})()")
        rul(p,'ds');p.context.close()
    b.close()
