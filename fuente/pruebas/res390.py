# V27.83 · Control de desborde en el celular (390 px): Resumen (tarjetas y accesos) y, con --todas, cada pantalla del sistema
# (Presupuestos, Legal, Depósitos…): nada se sale del ancho y ninguna tabla queda cortada. Sirve para Almacén RAVE y para cada demo.
# Uso: python3 fuente/pruebas/res390.py [--todas] URL [URL ...]   (file:///tmp/fin-out/mostrador/index.html …)
import sys
from playwright.sync_api import sync_playwright
args=[a for a in sys.argv[1:] if not a.startswith('--')];TODAS='--todas' in sys.argv
res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
ANCHOS="""(()=>{const W=document.documentElement.clientWidth;const bad=[];document.querySelectorAll('#view *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('.tw,.vbt-pop,[data-vbt-off],svg,canvas,.sr-only,.sr')||getComputedStyle(e).visibility==='hidden'||e.closest('[hidden],details:not([open])'))return;
 if(r.right>W+2||r.left<-2){let p=e.parentElement,inScroll=false;while(p&&p.id!=='view'){const s=getComputedStyle(p);if(/(auto|scroll|hidden)/.test(s.overflowX)&&p.scrollWidth>p.clientWidth){inScroll=true;break;}p=p.parentElement;}
  if(!inScroll)bad.push((e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):''))+':'+Math.round(r.right));}});
 return {sw:document.documentElement.scrollWidth,bad:[...new Set(bad)].slice(0,6)};})()"""
def login(pg,url):
    pg.goto(url+'#acceso');pg.wait_for_timeout(1500)
    try: pg.wait_for_selector('#login:not([hidden]) button:has-text("ADMIN"), #lu, #vbr-ov .vbr-it',timeout=8000)
    except Exception: pass
    if pg.locator('#vbr-ov .vbr-it').count():
        pg.locator('#vbr-ov .vbr-it').first.click();pg.wait_for_timeout(1200);pg.goto(url+'#acceso');pg.wait_for_timeout(1500)
    for _ in range(2):
        if pg.evaluate("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
    if pg.locator('#login .lg-qs button',has_text='ADMIN').count(): pg.locator('#login .lg-qs button',has_text='ADMIN').first.click()
    elif pg.locator('#login button',has_text='ADMIN').count(): pg.locator('#login button',has_text='ADMIN').first.click()
    else: pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]')
    pg.wait_for_timeout(1500)
    if pg.evaluate("!!document.getElementById('vbg-ov')&&!document.getElementById('vbg-ov').hidden"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(300)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for URL in args:
        print('==== '+URL);errs=[]
        ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page();ev=pg.evaluate;ctx.on('page',lambda x:x.close())
        pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        login(pg,URL)
        ev("go('inicio')");pg.wait_for_timeout(900)
        r=ev(ANCHOS)
        chk(ev("curScreen")=='inicio' and r['sw']<=392 and not r['bad'],'Resumen a 390 px sin desborde (ancho %s %s)'%(r['sw'],r['bad']))
        if TODAS:
            ids=ev("Object.keys(SCREENS).filter(id=>scrOk(id))");ov=[];cut=[];n=0
            for i in ids:
                ev("k=>go(k)",i);pg.wait_for_timeout(250)
                if ev("curScreen")!=i: continue
                n+=1;r=ev(ANCHOS)
                if r['sw']>392 or r['bad']: ov.append(i+str(r['bad'][:2]))
                if ev("[...document.querySelectorAll('#view table')].some(t=>{const r=t.getBoundingClientRect();return r.width>0&&t.scrollWidth>(t.closest('.tw')||t.parentElement).clientWidth+4})"): cut.append(i)
            chk(n>=10,'se recorrieron %s pantallas'%n)
            chk(not ov,'ninguna pantalla se corre de costado %s'%ov)
            chk(not cut,'ninguna tabla queda cortada %s'%cut)
        chk(not errs,'sin errores JS %s'%errs[:3])
        ctx.close()
    b.close()
print('RESULTADO res390: %d/%d'%(sum(res),len(res)))
