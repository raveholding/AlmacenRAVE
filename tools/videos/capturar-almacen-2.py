import sys,time,glob,os;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);D='../../tmp/d1/mostrador'
[os.remove(f) for f in glob.glob('/tmp/vd/s/alrul*.jpg')]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);N=lambda **k:abrir(b,D,400,820,2.25,movil=True,**k)
    def sh(p,n):p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(300);p.screenshot(path=f'/tmp/vd/s/al{n}.jpg',**J)
    top=lambda p,re,off=90:p.evaluate("([r,o])=>{const e=[...document.querySelectorAll('#view *')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e)window.scrollBy(0,e.getBoundingClientRect().top-o);return !!e}",[re,off])
    # fiado
    p=N();p.evaluate("go('clientes')");p.wait_for_timeout(500);print('maria',top(p,'^María',240));sh(p,'f1')
    print(p.evaluate("[...new Set([...document.querySelectorAll('#view [data-act]')].map(e=>e.dataset.act+'/'+e.innerText.trim().slice(0,22)))].slice(8,40).join(' | ')"))
    p.evaluate("(()=>{const c=S.customers.find(c=>/María/.test(c.name));const e=document.querySelector(`[data-act=cuEdit][data-id=\"${c.id}\"]`);e&&e.click()})()");p.wait_for_timeout(700);sh(p,'f2');print(p.evaluate("[...document.querySelectorAll('#modal-root button,#modal-root a')].map(e=>(e.dataset.act||'')+'/'+e.innerText.trim().slice(0,30)).join(' | ')"));p.context.close()
    # control y auditoría
    p=N();p.evaluate("""(()=>{const u=user,m=S.users.find(x=>/Mostrador/.test(x.name));user=m;const V=S.sales.filter(s=>s.status==='ok').slice(-3);
      audit('REBAJA_SIN_PERMISO','Aceite de girasol (1,5 lt) · $ 4.300 → $ 3.000 (-30 %)',{nw:'130000'});audit('CAJON_ABIERTO','sin venta · caja 1');audit('ANULAR_VENTA','Venta '+V[0].n+' · '+money(V[0].total)+' · motivo: el cliente se arrepintió');
      audit('TICKET_QUITADO','2 × Cerveza rubia (lata 473 ml) · $ 3.000 · caja 1',{ent:'ticket',eid:'tkx1',old:'2 × Cerveza rubia',nw:'300000'});audit('BORRAR_OPERACION','Yerba mate con palo, Azúcar · $ 6.700 · caja 1',{ent:'ticket',eid:'tkx2',old:'1 × Yerba mate con palo, 1 × Azúcar común',nw:'670000'});user=u;save()})()""")
    p.evaluate("go('control')");p.wait_for_timeout(500);sh(p,'c1');top(p,'^Tickets sin cobrar$',300);sh(p,'c2');p.evaluate("go('auditoria')");p.wait_for_timeout(500);print(top(p,'^BORRAR_OPERACION|^ANULAR_VENTA',200));sh(p,'c0');p.context.close()
    # precio, etiquetas y TV
    p=abrir(b,D,1920,1080,1);p.evaluate("go('cartelera')");p.wait_for_timeout(600);p.evaluate("tvPlay(S.tvs[0].id,false)");p.wait_for_timeout(1200);p.add_style_tag(content='#tv-x{display:none}');p.screenshot(path='/tmp/vd/s/altv0.jpg',**J)
    print(p.evaluate("(()=>{const x=S.products.find(p=>/Yerba/.test(p.name));x.price=560000;return Object.keys(A).filter(k=>/bulk|masiv|giPrice|giBk/i.test(k)).join()})()"));p.wait_for_timeout(2600);p.screenshot(path='/tmp/vd/s/altv1.jpg',**J);p.context.close()
    p=N();p.evaluate("go('precios')");p.wait_for_timeout(400);p.evaluate("[...document.querySelectorAll('#view *')].filter(e=>/^\\W*Actualizar precios/.test(e.innerText||'')&&(e.dataset.act||e.closest('[data-act]'))).pop()?.click()");p.wait_for_timeout(700);sh(p,'p0');print('PRE',p.evaluate("[...document.querySelectorAll('#view input,#view select,#view button')].map(e=>(e.id||'')+':'+(e.dataset.act||'')+':'+(e.innerText||e.value||'').trim().slice(0,24)).join(' | ').slice(0,1100)"));p.context.close()
    # ruleta
    p=N();print(p.evaluate("(()=>{window.__s=[...S.sales].reverse().find(s=>s.cust&&s.status==='ok');go('vender');gameDraw=()=>fidCfg().game.prizes.find(x=>/10 %/.test(x.label));return __s&&__s.custName})()"));p.wait_for_timeout(500);p.evaluate("gameSpin(__s,'ruleta')");t0=time.time();n=0
    while time.time()-t0<4.6:p.screenshot(path=f'/tmp/vd/s/alrul{n:02d}.jpg',**J);n+=1
    print('ruleta',n);b.close()
