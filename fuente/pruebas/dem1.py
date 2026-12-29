# V29.40 · Recorrido de una demo: entra, abre todas las pantallas del menú y controla errores, desborde y funciones nuevas.
# Uso: python3 pruebas/dem1.py <carpeta de la demo>
import sys
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1366,390):
        g=b.new_context(viewport={'width':w,'height':820}).new_page();er=[];cur=['inicio'];g.on('pageerror',lambda e:er.append(cur[0]+': '+str(e)[:200]));E=g.evaluate
        g.goto(f'file://{R}/index.html#acceso');g.wait_for_timeout(2600);E("(document.querySelector('button[data-lgu]')||document.querySelector('[data-act=login]')).click()");g.wait_for_timeout(2500)
        E("window.__noPrint=1;document.querySelectorAll('#vbr-ov,#vbg-ov,#modal-root .ov').forEach(x=>x.remove())")
        L=E("[...new Set(NAV.map(x=>x[0]))].filter(k=>SCREENS[k]&&scrOk(k))")
        if len(L)<8: mal.append(f'{w}: entró mal ({len(L)} pantallas)')
        for k in L:
            cur[0]=k;E("k=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());go(k)}",k);g.wait_for_timeout(130)
            r=E("[document.documentElement.scrollWidth-innerWidth,(document.querySelector('#view')||document.body).innerText.trim().length]")
            if r[0]>1: mal.append(f'{w}: {k} desborda {r[0]} px')
            if r[1]<15: mal.append(f'{w}: {k} vacía')
        if w==1366: print(R.split('/vbf/')[-1],'| plan',E("S.cfg.plan+'→'+giPlan()"),'|',len(L),'pantallas | nuevas:',[k for k in('informes','listas','produccion','cheques','sorteos','dolar') if k in L],'| calc',E("['CAL','CHQ','SRT','USD','CAI','ZPL','PROD'].filter(k=>{try{return !!eval(k)}catch(e){return false}}).join()"))
        mal+= [f'{w}: '+e for e in er[:4]]
        if E("verifyAudit()")!=0: mal.append(f'{w}: auditoría')
    b.close()
print('   ',R.split('/vbf/')[-1],'SIN FALLAS' if not mal else 'FALLAS: '+' || '.join(mal[:12]))
