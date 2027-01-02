from capturar_free_base import *
with sync_playwright() as pw:
    b=pw.chromium.launch()
    d=P(b,'mostrador');prods=d.e("JSON.stringify(S.products.filter(x=>x.active!==false&&!x.archived&&!isKit(x)&&!(x.variants||[]).length).slice(0,26))");cats=d.e("JSON.stringify(S.tenant?[S.rubros||[],S.cfg.cats||[],S.cfg.rubros||[]]:0)");d.p.context.close()
    g=entrar(b);g.add_style_tag(content='[data-act=frNube],#toast,.toast{display:none!important}')
    def sh(n):g.evaluate("document.activeElement&&document.activeElement.blur()");g.evaluate(SX);g.wait_for_timeout(450);g.screenshot(path=f's/{n}.jpg',**J)
    def ver():return g.evaluate("[...document.querySelectorAll('#modal-root button,#view button')].filter(x=>x.offsetParent).map(x=>x.innerText.trim().replace(/\\s+/g,' ')+'/'+(x.dataset.act||'')).slice(0,60).join(' | ')")
    print(g.evaluate("""([P,C])=>{const ps=JSON.parse(P),c=JSON.parse(C);if(c[0]&&c[0].length)S.rubros=c[0];ps.forEach(x=>{x.example=false;x.name=x.name.replace(/ ?\\(ejemplo\\)/,'')});S.products.push(...ps);save();return [S.products.length,ps.filter(x=>x.img||x.photo).length,ps.map(x=>x.name).join(',')]}""",[prods,cats]))
    g.evaluate("go('caja')");g.wait_for_timeout(500)
    i=g.locator('#view input:visible').first;i.fill('20000');print(ver());g.locator('#view button:visible',has_text='Abrir caja').last.click();g.wait_for_timeout(900);sh('gC0')
    g.evaluate("go('vender')");g.wait_for_timeout(700)
    ids=g.evaluate("S.products.filter(x=>x.unit==='u'&&x.stock>5).slice(0,8).map(x=>[x.id,x.name,x.price])");print(ids)
    OK="()=>{const x=[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/^Listo$/.test(e.innerText.trim()));x&&x.click()}"
    def suma(L):
        for a in L:g.evaluate("i=>A.padd({dataset:{id:i}})",a[0]);g.wait_for_timeout(300);g.evaluate(OK);g.wait_for_timeout(200)
    def cerrar():
        for _ in range(4):
            g.evaluate("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())");g.wait_for_timeout(200)
    COB="[...document.querySelectorAll('#view [data-act=cobrar]')].filter(e=>e.offsetParent).pop().click()"
    suma(ids[1:4]);g.wait_for_timeout(3000)
    g.evaluate("(()=>{const e=[...document.querySelectorAll('#view [data-act=prm]')].filter(x=>x.offsetParent)[0];scrollBy({top:e.getBoundingClientRect().top-210,behavior:'instant'})})()");sh('gV1')
    g.evaluate(COB);g.wait_for_timeout(700);g.locator('#modal-root button:visible',has_text='$ 10.000').last.click();g.wait_for_timeout(400);print(g.evaluate("document.querySelector('#modal-root').innerText.match(/uelto[^\\n]*\\n?[^\\n]*/g)"))
    g.evaluate("(()=>{const e=document.querySelector('#rcv');e&&e.scrollIntoView({block:'center'})})()");sh('gV2')
    g.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/CONFIRMAR COBRO/.test(e.innerText)).click()");g.wait_for_timeout(1500);sh('gV3');print(g.evaluate("document.querySelector('#modal-root').innerText.slice(0,500)"));cerrar()
    # fiado
    g.evaluate("""()=>{const t=Date.now();[['María','Gómez'],['Carlos','Ruiz']].forEach((n,i)=>S.customers.push({id:'c'+i,num:i+1,name:n[0],last:n[1],wa:'+54938700201'+(37+i),cards:[],cardSecrets:{},consent:{},ts:t,status:'activo',limit:5000000,secret:'x'+i,channel:'minorista',term:30}));save()}""")
    for c,L in(('c0',ids[3:5]+ids[:1]),('c1',ids[4:6])):
        g.evaluate("go('vender')");g.wait_for_timeout(500);suma(L);g.evaluate("c=>{A.fpay({dataset:{m:'fiado'}});A.cbcust({dataset:{id:c}})}",c);g.wait_for_timeout(300);g.evaluate(COB);g.wait_for_timeout(700)
        g.evaluate("[...document.querySelectorAll('#modal-root button')].find(e=>/Mandar a Fiado/.test(e.innerText)).click()");g.wait_for_timeout(500)
        print(g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>/CONFIRMAR/.test(e.innerText));if(!b)return document.querySelector('#modal-root').innerText.slice(0,400);b.click();return b.innerText})()"));g.wait_for_timeout(1300);print('>>',g.evaluate("[...document.querySelectorAll('.toast,#toast')].map(x=>x.innerText).join('/')+' M:'+document.querySelector('#modal-root').innerText.slice(-600)"));cerrar()
    print(g.evaluate("JSON.stringify(S.customers.map(c=>debtOf(c.id)))+S.sales.length"))
    g.evaluate("go('clientes')");g.wait_for_timeout(600);sh('gF0')
    # calculadora y calendario
    g.evaluate("go('inicio')");g.wait_for_timeout(500);g.evaluate("[...document.querySelectorAll('#view *')].filter(e=>/Todavía no guardaste/.test(e.textContent)&&!/Resumen/.test(e.textContent)).slice(0,1).forEach(e=>e.remove())");sh('gH0');g.evaluate("A.calcToggle()");g.wait_for_timeout(500);sh('gK0');g.evaluate("A.calcToggle()");g.evaluate("A.calToggle()");g.wait_for_timeout(700);sh('gK1');g.evaluate("A.calToggle()")
    # cierre
    g.evaluate("go('caja')");g.wait_for_timeout(500);print(ver());g.evaluate("[...document.querySelectorAll('#view button')].filter(e=>e.offsetParent).find(e=>/Arqueo y cierre/.test(e.innerText)&&e.dataset.act).click()");g.wait_for_timeout(800);sh('gC1');print(g.evaluate("curScreen"),ver(),g.evaluate("[...document.querySelectorAll('input')].filter(x=>x.offsetParent).map(x=>x.id).join()"))
    g.fill('#aq-d','24700') if g.locator('#aq-d').count() else 0
    g.wait_for_timeout(400);print(g.evaluate("document.querySelector('#view').innerText.slice(600,2600)"));g.evaluate("[...document.querySelectorAll('#view *')].filter(e=>!e.children.length&&/sin diferencia/.test(e.textContent))[0].scrollIntoView({block:'center'})");sh('gC2')
