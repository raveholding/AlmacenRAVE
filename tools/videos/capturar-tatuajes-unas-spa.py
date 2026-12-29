import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);D='../../tmp/g4/salud';FIN="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
R={'tatuajes':('qt',['¿Qué señas faltan?','Escribile a Ciro'],'Agendá a Iván el lunes a las 10, piercing'),
 'unas':('qu',['¿A quién le toca el service?','Escribile a Agustina'],'Agendá a Belén Tolaba el martes a las 10, lifting'),
 'estetica':('qs',['¿A quién se le vence el paquete?','Escribile a Micaela'],'Agendá a Carla el lunes a las 16, masaje')}
solo=sys.argv[1:] or list(R)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    for r in solo:
        k,Q,T=R[r];U='index.html?rubro='+r;N=lambda **q:abrir(b,D,400,820,2.25,movil=True,arch=U,**q)
        def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(350);p.screenshot(path=f'/tmp/vd/s/{k}{n}.jpg',**J)
        top=lambda p,x,o=90:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('#view *')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e)window.scrollBy(0,e.getBoundingClientRect().top-o);return !!e}",[x,o])
        p=N(entrar=False);p.add_style_tag(content='.vb2-rib,.vb2-go{display:none!important}');p.evaluate("(()=>{const g=document.querySelector('.vb2-go');if(g)g.parentElement.style.setProperty('display','none','important')})()")
        f=[x for x in p.frames if x.name=='pubframe'][0];sh(p,'w0');f.evaluate("[...document.querySelectorAll('button')].find(e=>/Reservar turno/.test(e.innerText)).click()");p.wait_for_timeout(900);sh(p,'w1');p.context.close()
        p=N();p.evaluate("go('bcagenda')");p.wait_for_timeout(400);p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500);sh(p,'a0')
        for i,t in enumerate(Q):p.evaluate("t=>asRun(t,'voice')",t);p.wait_for_timeout(800);sh(p,f'a{i+1}')
        p.evaluate(FIN);p.evaluate("t=>asRun(t,'voice')",T);p.wait_for_timeout(700);sh(p,'b0');p.evaluate("asRun('Sí','voice')");p.wait_for_timeout(700);sh(p,'b1');print(r,p.evaluate("[...document.querySelectorAll('.as-b,.asb,[class*=as-m]')].slice(-3,-1).map(e=>e.innerText).join(' / ')"));p.evaluate("A.asClose();"+FIN)
        p.evaluate("go('bcbarb')");p.wait_for_timeout(500);p.evaluate("(()=>{const e=document.querySelector('.bc-chair,.card table,.podio')||document.querySelector('#view table');})()");p.evaluate("window.scrollBy(0,470)");sh(p,'l0');p.evaluate("window.scrollBy(0,560)");sh(p,'l1')
        tab=lambda x:(p.evaluate("go('bcficha')"),p.wait_for_timeout(250),p.evaluate("r=>[...document.querySelectorAll('#view button')].find(e=>new RegExp(r).test(e.innerText)&&e.innerText.length<30).click()",x),p.wait_for_timeout(400))
        if r!='unas':tab('Se.as');p.evaluate("window.scrollBy(0,60)");sh(p,'s0')
        tab('Paquetes');p.wait_for_timeout(500);p.evaluate("window.scrollBy(0,40)");sh(p,'p0');p.evaluate("document.querySelector('[data-act=bfPackUse]').click()");p.wait_for_timeout(500);p.evaluate("(()=>{const t=document.querySelector('[class*=undo]');if(t)t.style.display='none'})()");sh(p,'p1')
        tab('Seguimientos');p.wait_for_timeout(900);sh(p,'g0');tab('^(Fichas|Proyectos)$')
        p.evaluate("(()=>{const s=BCR.ST();const c=S.customers.find(c=>c.bc&&s.f[c.id]&&(!s.f[c.id].cons||!s.f[c.id].cons.ok||BCR.RK()==='unas'));A.bfFicha({dataset:{id:c.id}})})()");p.wait_for_timeout(500);sh(p,'f0')
        cv=p.evaluate("(()=>{const c=document.querySelector('#modal-root canvas');if(!c)return 0;c.scrollIntoView({block:'center'});const r=c.getBoundingClientRect();return[r.x,r.y,r.width,r.height]})()")
        if cv:
            p.wait_for_timeout(300);sh(p,'f1');x,y,w,h=cv;import math
            P=[(x+w*(.16+.5*i/150+.055*math.sin(i/7.5)*(1-i/220)),y+h*(.5-.24*math.cos(i/7.5)*(.55+.45*math.sin(i/17))*(1-i/260))) for i in range(151)]+[(x+w*(.70-.52*i/40),y+h*(.8-.03*math.sin(i/9))) for i in range(41)];p.mouse.move(*P[0]);p.mouse.down();[p.mouse.move(*q) for q in P];p.mouse.up();sh(p,'f2')
        else:p.evaluate("(()=>{const e=[...document.querySelectorAll('#modal-root h4')].find(e=>/Fotos/.test(e.textContent));if(e)e.scrollIntoView({block:'center'})})()");sh(p,'f1')
        p.evaluate(FIN);p.evaluate("go('bcgift')");p.wait_for_timeout(400);sh(p,'x0');p.evaluate("(()=>{const e=[...document.querySelectorAll('#view button')].find(e=>e.innerText.trim()==='QR');if(e)e.click()})()");p.wait_for_timeout(600);sh(p,'x1');p.evaluate(FIN)
        p.evaluate("go('bcagenda')");p.wait_for_timeout(400);sh(p,'n0');top(p,'^\\d\\d:\\d\\d',160);sh(p,'n1')
        [os.remove(z) for z in glob.glob(f'/tmp/vd/s/{k}rul*.jpg')]
        p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/%/.test(x.label))||fidCfg().game.prizes[0]})()");p.wait_for_timeout(400);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
        while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/{k}rul{n:02d}.jpg',**J);n+=1
        p.context.close()
    b.close()
