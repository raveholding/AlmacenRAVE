# V29.41 · Planes confirmados: qué se ve en cada uno. Uso: plan1.py <carpeta de demos>
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;c or (mal.append(t),print('FALLA',t,str(x)[:400]))
with sync_playwright() as p:
    b=p.chromium.launch()
    for d in('mostrador','mayorista','distribuidora','gimnasio','salud'):
      for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':820}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));E=g.evaluate
        g.goto(f'file://{R}/{d}/index.html#acceso');g.wait_for_timeout(2500);E("(document.querySelector('button[data-lgu]')||document.querySelector('[data-act=login]')).click()");g.wait_for_timeout(2500);E("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())")
        P0=E("S.cfg.plan");ok=lambda k:E("k=>!!(SCREENS[k]&&scrOk(k))",k)
        has=lambda k:E("k=>!!giMod(k)",k);ve={}
        for pl in('esencial','mayorista','pro','total'):
            E("p=>{S.cfg.plan=p==='x'?p:p;go('modulos');rerender()}",pl);g.wait_for_timeout(250)
            i=('esencial','mayorista','pro','total').index(pl)
            if pl==P0: chk('undefined' not in g.inner_text('#view'),f'{d} {pl}: texto');continue
            for k,m,s in(('club_plus',1,'fidplus'),('cheques',2,'cheques'),('sorteos',1,'sorteos'),('dolar',1,'dolar'),('listas',1,'listas'),('produccion',1,'produccion')):
                if has(k): chk(ok(s)==(i>=m) or (k!='club_plus' and not E("k=>!!SCREENS[k]",s)) or (i>=m and k=='club_plus' and P0=='pro'),f'{d}{w} {pl}: {s}',[ok(s),m])
            for k,m in(('zebra',1),('count',1)):
                if has(k): chk(E("k=>giModOk(giMod(k))",k)==(i>=m),f'{d} {pl}: {k}')
            chk(E("twOn()")==(i>=2) if E("typeof twOn==='function'&&!!twAg()") else True,f'{d} {pl}: turnos',E("twOn()"))
            chk(ok('contable')==(i>=3) or not E("!!SCREENS.contable&&acOn()"),f'{d} {pl}: contabilidad',ok('contable'));chk(ok('finanzas')==(i>=2) or not E("finOn()"),f'{d} {pl}: finanzas')
            chk(E("fidCfg().wallet.on")==False if i<1 else True,f'{d} {pl}: monedero');chk(ok('informes') and ok('cupones') or d=='gimnasio','Base '+d)
            t=g.inner_text('#view');chk('undefined' not in t,f'{d} {pl}: texto')
            chk(E("document.documentElement.scrollWidth<=innerWidth+1"),f'{d} {pl} {w}: desborde')
        E("p=>{S.cfg.plan=p;go('modulos');rerender()}",P0);g.wait_for_timeout(300)
        if d in('mostrador','distribuidora'):E("(()=>{const e=document.querySelector('#vbf-plan');e&&e.scrollIntoView()})()");g.screenshot(path=f'/tmp/pl_{d}{w}.png')
        chk(ok('fidplus'),f'{d}: el Club completo sigue en la demo');chk(not er,f'{d}: errores',er[:3])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
