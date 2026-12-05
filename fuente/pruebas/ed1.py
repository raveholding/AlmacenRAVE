# V27.62 · Estudio de diseño, kit de marca y cartelera TV
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1440,'height':950},accept_downloads=True);pg=ctx.new_page();ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    ev("go('estudio')");pg.wait_for_timeout(400)
    chk(ev("scrOk('estudio')&&scrOk('cartelera')"),'pantallas Estudio de diseño y Cartelera TV disponibles')
    # kit de marca
    pg.click('[data-act=stTab][data-k=marca]');pg.wait_for_timeout(300)
    pg.fill('#br-wa','3875551234');ev("document.getElementById('br-c1').value='#ff841a'");pg.click('[data-st=brsave]');pg.wait_for_timeout(300)
    chk(ev("stBrand().wa")=='3875551234','el kit de marca se guarda')
    # nuevo diseño desde plantilla
    pg.click('[data-act=stTab][data-k=mis]');pg.wait_for_timeout(200);pg.click('[data-act=stNew]');pg.wait_for_timeout(200)
    pg.select_option('#stn-t','grid3');pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(900)
    D=ev("({n:ST.D.objs.filter(o=>o.t==='prod').length,fmt:ST.D.fmt,logo:ST.D.objs.some(o=>o.t==='logo'),qr:ST.D.objs.some(o=>o.t==='qr')})")
    chk(D['n']==9 and D['fmt']=='a4v' and D['logo'] and D['qr'],'la plantilla 3×3 trae 9 productos reales, logo y QR (%s)'%D)
    chk(pg.locator('#st-cv').count()==1 and ev("document.getElementById('st-cv').width")>100,'el lienzo se dibuja')
    # agregar producto, mover y deshacer
    pg.click('[data-st=tab][data-k=prod]');pg.wait_for_timeout(200);pg.locator('[data-st=addp]').first.click();pg.wait_for_timeout(200)
    o=ev("(()=>{const o=ST.D.objs.find(x=>x.id===ST.sel);return [o.t,o.x,o.y]})()")
    chk(o[0]=='prod','agregar un producto lo deja seleccionado')
    box=pg.locator('#st-cv').bounding_box();sc=ev("ST.sc")
    cx=box['x']+(o[1]+50)*sc;cy=box['y']+(o[2]+50)*sc;pg.mouse.move(cx,cy);pg.mouse.down();pg.mouse.move(cx+60,cy+40,steps=5);pg.mouse.up();pg.wait_for_timeout(200)
    o2=ev("(()=>{const o=ST.D.objs.find(x=>x.id===ST.sel);return [o.x,o.y]})()")
    chk(abs(o2[0]-o[1])>20,'arrastrar mueve el elemento')
    pg.keyboard.press('Control+z');pg.wait_for_timeout(200)
    n0=ev("ST.D.objs.length");pg.keyboard.press('Control+z');pg.wait_for_timeout(200)
    chk(ev("ST.D.objs.length")==n0-1,'Ctrl+Z deshace el agregado')
    pg.keyboard.press('Control+y');pg.wait_for_timeout(200);chk(ev("ST.D.objs.length")==n0,'Ctrl+Y lo rehace')
    # cambio de formato 1 clic
    pg.select_option('#st-fmt','story');pg.wait_for_timeout(300)
    chk(ev("ST.D.fmt")=='story' and ev("ST.D.objs.every(o=>o.x>-50&&o.x+o.w<1130)"),'cambiar a 9:16 reacomoda todo dentro del lienzo')
    # precios desactualizados
    pid=ev("ST.D.objs.find(o=>o.t==='prod').pid");ev("prod('%s').price+=10000;rerender()"%pid);pg.wait_for_timeout(500)
    chk(pg.locator('#st-out').is_visible() and pg.inner_text('#st-out b')!='0','avisa precios desactualizados')
    pg.click('[data-st=upd]');pg.wait_for_timeout(200);chk(ev("stOutdated(ST.D).length")==0,'«Actualizar todos los precios» los pone al día')
    # modos de precio
    ev("(()=>{const o=ST.D.objs.find(o=>o.t==='prod');o.mode='promo';o.promoN=2})()");chk(' x $' in ev("stPrice(ST.D.objs.find(o=>o.t==='prod')).main"),'modo promo «2 x $…»')
    # exportar PNG
    with pg.expect_download() as dl: pg.click('[data-st=png]')
    chk(dl.value.suggested_filename.endswith('.png'),'exporta PNG en alta (%s)'%dl.value.suggested_filename)
    W=ev("ST_FMT[ST.D.fmt].w");chk(W==1080,'PNG al tamaño del formato (1080×1920)')
    # cartelera TV
    did=ev("ST.D.id");ev("go('cartelera')");pg.wait_for_timeout(300);pg.click('[data-act=tvNew]');pg.wait_for_timeout(200)
    pg.check('.tv-ck[value="%s"]'%did);pg.fill('#tv-s','5');pg.locator('#modal-root .ov').last.locator('[data-m=ok]').click();pg.wait_for_timeout(300)
    chk(ev("tvsL().length")==1,'se crea la pantalla de TV')
    pg.click('[data-act=tvPlay]');pg.wait_for_timeout(800)
    chk(pg.locator('#tv-root').count()==1 and ev("document.querySelector('#tv-root canvas.on').width")>0,'«Reproducir» abre la cartelera a pantalla completa')
    ev("prod('%s').stock=0"%pid);pg.wait_for_timeout(2300)
    red=ev("(()=>{const D={fmt:'post',bg:'#000',objs:[{id:'x',t:'prod',pid:'%s',x:200,y:200,w:600,h:700,mode:'unit',priceAt:0}]};const c=document.createElement('canvas');c.width=1080;c.height=1080;stRender(c.getContext('2d'),D,1,{});const d=c.getContext('2d').getImageData(0,0,1080,1080).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<80&&d[i+2]<80)n++;return n})()"%pid)
    chk(red>5000,'sin stock se dibuja la franja «AGOTADO» (%s px rojos)'%red)
    pg.screenshot(path='/home/claude/shots/tv.png')
    pg.keyboard.press('Escape');pg.wait_for_timeout(300);chk(pg.locator('#tv-root').count()==0,'Esc sale de la cartelera')
    pg.set_viewport_size({'width':390,'height':844});ev("go('estudio')");pg.wait_for_timeout(300);ev("STE.tab='editor';rerender()");pg.wait_for_timeout(400)
    chk(ev("document.documentElement.scrollWidth")<=392,'el estudio entra en el celular sin correrse')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
