# V29.42 · Ejemplos de las funciones nuevas en las demos. Uso: ejem1.py <carpeta de demos> [demo…]
import sys,os,json
from playwright.sync_api import sync_playwright
R=sys.argv[1];DD=sys.argv[2:] or [d for d in sorted(os.listdir(R)) if d not in('membranassalta','repuestost')];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;c or (mal.append(t),print('FALLA',t,str(x)[:300]))
with sync_playwright() as p:
    b=p.chromium.launch()
    for d in DD:
        w=390 if DD.index(d)%2 else 1366
        g=b.new_context(viewport={'width':w,'height':820}).new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:er.append(m.text[:200]) if 'ejemplos' in m.text else 0);E=g.evaluate
        ent=lambda:(g.wait_for_timeout(2500),E("(document.querySelector('button[data-lgu]')||document.querySelector('[data-act=login]')).click()"),g.wait_for_timeout(2200),E("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())"))
        g.goto(f'file://{R}/{d}/index.html#acceso');ent()
        N="""()=>({cheques:window.CHQ?CHQ.L().length:-1,sorteos:window.SRT?SRT.X().length:-1,ch:window.SRT&&SRT.X().length?SRT.chances(SRT.X().slice(-1)[0]).length:-1,dolar:window.USD?S.products.filter(p=>p.usd>0).length:-1,pend:window.USD?USD.calc(USD.C().v,'mg',0).length:0,listas:SCREENS.listas&&scrOk('listas')?(S.cfg.listas||[]).length:-1,rec:window.PROD&&scrOk('produccion')?PROD.Rs().length:-1,plan:window.PROD?PROD.ops().length:-1,tips:typeof dpTips==='function'?dpTips().length:-1})"""
        a=E(N);print(d,w,json.dumps(a))
        for k in('cheques','sorteos','dolar','listas','rec','tips'):chk(a[k]!=0,f'{d}: {k} vacío')
        chk(a['pend']==0,f'{d}: dólar sin pendientes',a);chk(a['ch']==-1 or a['ch']>4,f'{d}: chances',a)
        chk(E("verifyAudit()")==0,f'{d}: auditoría');chk(not er,f'{d}: errores',er[:3])
        for s in('cheques','sorteos','dolar','listas','produccion','dppropinas'):
            if E("s=>!!SCREENS[s]&&scrOk(s)",s):
                E("s=>go(s)",s);g.wait_for_timeout(350);chk(E("document.documentElement.scrollWidth<=innerWidth+1"),f'{d}: {s} desborda');g.screenshot(path=f'/tmp/e_{d}_{s}.png')
        E("save()");g.wait_for_timeout(900);g.reload();ent();chk(E(N)==a,f'{d}: al volver no se duplica',[a,E(N)])
        g.close()
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
