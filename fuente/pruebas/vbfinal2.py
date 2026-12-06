# V27.64 · capa final en demos de fuente vieja (Gastronomía, Gim.Club, Salud y estética, Centro de salud): recorre todo el menú sin errores,
# tema VB en naranja, Configuración por secciones con Funciones y (en gastronomía) las preguntas al pedir. Uso: python3 vbfinal2.py <index.html> [...]
import sys,re
from playwright.sync_api import sync_playwright
res=[]
def chk(c,m):print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for H in sys.argv[1:]:
        n=H.replace('/home/claude/','');ctx=b.new_context(viewport={'width':1440,'height':900});pg=ctx.new_page();ev=pg.evaluate;errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto('file://'+H+'#acceso');pg.wait_for_timeout(2200)
        ev("document.querySelectorAll('#vbg-ov,#vbg-fab').forEach(e=>e.remove())")
        if pg.locator('.lg-qs [data-lgu]').count(): pg.locator('.lg-qs [data-lgu]').first.click();pg.wait_for_timeout(3200)
        else:
            pg.select_option('#lu',index=0);m=re.search(r'(?:ADMIN|Administrador)\D{0,3}(\d{4})',pg.inner_text('body'));pg.fill('#lp',m.group(1) if m else '1234');pg.click('[data-act=login]');pg.wait_for_timeout(3200)
        ev("document.querySelectorAll('#vbg-ov').forEach(e=>e.remove())")
        chk(ev("document.documentElement.classList.contains('vbf')&&document.documentElement.dataset.theme==='dark'"),n+': estética VB oscura')
        chk(ev("getComputedStyle(document.documentElement).getPropertyValue('--gold').trim().toUpperCase()")=='#FF841A',n+': acento naranja')
        ev("go('config')");pg.wait_for_timeout(900)
        if ev("typeof UX_CG==='object'"):
            chk(pg.locator('#view.cfg2 .vbf-head h1').count()==1 and pg.locator('[data-sec="g:Funciones"]').count()==1,n+': Configuración por secciones con Funciones')
            pg.click('[data-sec="g:Funciones"]');pg.wait_for_timeout(400)
        chk(pg.locator('#vbf-fx [data-k=fiado]').count()==1,n+': interruptor de fiado')
        if 'gastronomia' in H: chk(pg.locator('#vbf-fx [data-k=gpreg]').count()==1,n+': preguntas al pedir (punto de la carne)')
        ids=ev("[...document.querySelectorAll('#side a[data-act=nav]')].map(a=>a.dataset.id)")
        for i in ids: ev(f"go('{i}')");pg.wait_for_timeout(300)
        chk(not errs,n+': %d pantallas sin errores %s'%(len(ids),errs[:2]))
        pg.set_viewport_size({'width':390,'height':844});ev("go('inicio')");pg.wait_for_timeout(600)
        chk(ev("document.documentElement.scrollWidth-innerWidth")<=2,n+': celular sin desbordes')
        ctx.close()
    b.close()
print('\n%d/%d'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
