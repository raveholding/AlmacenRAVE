import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import abrir
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);FIN="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    for d,k in [('taller','t'),('serviciotecnico','s')]:
        D='../../tmp/g2/'+d;N=lambda **q:abrir(b,D,400,820,2.25,movil=True,**q)
        p=N();sh=lambda n:(p.evaluate("document.activeElement&&document.activeElement.blur()"),p.wait_for_timeout(300),p.screenshot(path=f'/tmp/vd/s/{k}{n}.jpg',**J))
        p.evaluate("go('srvlub')" if k=='t' else "go('srvot')");p.wait_for_timeout(500);p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500);sh('a0')
        Q=['¿A quién le toca el service?','Escribile a Florencia'] if k=='t' else ['¿Ya está el lavarropas de Facundo?','Avisale que está listo']
        for i,t in enumerate(Q):p.evaluate("t=>asRun(t,'voice')",t);p.wait_for_timeout(800);sh(f'a{i+1}')
        if k=='t':
            p.evaluate(FIN);p.evaluate("t=>asRun(t,'voice')",'Agendá a Florencia el lunes a las 10, cambio de aceite');p.wait_for_timeout(700);sh('b0');p.evaluate("asRun('sí','voice')");p.wait_for_timeout(700);sh('b1')
            p.evaluate("A.asClose();go('srvturnos')");p.wait_for_timeout(500);p.fill('#srvt-d','2026-12-28');p.evaluate("document.querySelector('#srvt-d').dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(500);p.evaluate("(()=>{const e=document.querySelector('.srv-agenda');window.scrollBy(0,e.getBoundingClientRect().top-120)})()");sh('b2')
        else:p.evaluate("A.asClose()")
        go=lambda s,n,y=0:(p.evaluate(FIN),p.evaluate("s=>go(s)",s),p.wait_for_timeout(600),p.evaluate("y=>window.scrollTo(0,y)",y),sh(n))
        go('srvcom','co',60);go('srvgar','ga',90);go('srvbien','bi',150);go('monedero','mo');go('fidel','fi')
        bid=p.evaluate("SRVB.D().bienes.map(b=>[b.id,SRVB.D().ot.filter(o=>o.bien===b.id).length,SRVB.D().gar.filter(g=>g.bien===b.id).length]).sort((a,b)=>b[1]-a[1]||b[2]-a[2])[0][0]")
        p.evaluate("i=>A.srvBien({dataset:{id:i}})",bid);p.wait_for_timeout(400);p.evaluate("document.activeElement.blur();document.querySelectorAll('#modal-root .tw').forEach(e=>{e.scrollLeft=0;e.style.overflow='hidden'})");sh('hi');p.evaluate(FIN)
        p.evaluate("A.srvNueva()");p.wait_for_timeout(400);sh('nu');p.evaluate(FIN)
        O=p.evaluate("['presu','proceso','listo'].map(s=>{const o=SRVB.D().ot.filter(o=>o.st===s&&o.items.length>1).sort((a,b)=>SRVB.otTot(b)-SRVB.otTot(a))[0];return[o.n,SRVB.cli(o.cust).wa.slice(-4),o.id,SRVB.bT(SRVB.bien(o.bien)),SRVB.cN(SRVB.cli(o.cust))]})");print(d,O)
        p.evaluate("i=>A.srvOt({dataset:{id:i,tab:'det'}})",O[1][2]);p.wait_for_timeout(300);sh('de');p.evaluate(FIN)
        [os.remove(f) for f in glob.glob(f'/tmp/vd/s/{k}rul*.jpg')]
        print(p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.status==='ok');__s.cust=S.customers[4].id;__s.custName=custFull(S.customers[4]);go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0];return !!__s})()"));p.wait_for_timeout(500);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
        while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/{k}rul{n:02d}.jpg',**J);n+=1
        print('ruleta',n);p.context.close()
        p=N(entrar=False,arch='index.html');p.evaluate("document.querySelector('#vbr-ov .vbr-it[data-k=%s]')?.click()"%('mix' if k=='t' else 'todo'));p.wait_for_timeout(1800);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove());const g=document.querySelector('.vb2-go');if(g)g.parentElement.style.setProperty('display','none','important')")
        f=next(x for x in p.frames if x.evaluate("!!document.querySelector('#tk-n')"));p.screenshot(path=f'/tmp/vd/s/{k}w0.jpg',**J)
        for i,o in enumerate(O[:2]):
            f.evaluate("([n,w])=>{document.querySelector('#tk-n').value=n;document.querySelector('#tk-w').value=w;document.querySelector('[data-a=track]').click();const e=document.querySelector('#tk-r');window.scrollTo({top:e.getBoundingClientRect().top+scrollY-110,behavior:'instant'})}",o[:2]);p.wait_for_timeout(500);p.screenshot(path=f'/tmp/vd/s/{k}w{i+1}.jpg',**J)
            if i==0:
                f.evaluate("document.querySelector('[data-a=aprobar]').click()");p.wait_for_timeout(500);p.screenshot(path=f'/tmp/vd/s/{k}w3.jpg',**J)
        p.context.close()
    b.close()
