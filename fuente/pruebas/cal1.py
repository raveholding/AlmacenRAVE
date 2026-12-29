# V29.33 · Calendario (Alt+A) e Informes. Uso: python3 pruebas/cal1.py <carpeta> (demo con CAL=1)
import sys,re
from playwright.sync_api import sync_playwright
R=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;print(('OK   ' if c else 'FALLA ')+t,'' if c else str(x)[:300]);c or mal.append(t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1423,390):
        g=b.new_context(viewport={'width':w,'height':800},timezone_id='America/Argentina/Salta').new_page();g.set_default_timeout(6000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));E=g.evaluate;esp=g.wait_for_timeout
        g.goto(f'file://{R}/index.html#acceso');esp(2300);E("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");esp(2600)
        cl=lambda:E("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())");cl()
        faltan=[]
        for s in E("Object.keys(SCREENS).filter(scrOk)"):
            E("s=>go(s)",s);esp(90)
            if not E("[...document.querySelectorAll('[data-act=calToggle]')].some(e=>e.offsetWidth)"):faltan.append(s)
        chk(not faltan,'el botón está en todas las pantallas',faltan);cl()
        E("go('vender')");esp(400);cl();g.screenshot(path=f'/tmp/cal_top{w}.png');chk(E("(()=>{const t=document.querySelector('#top');return t.scrollWidth<=t.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&[...t.children].every(e=>e.getBoundingClientRect().right<=innerWidth+1)})()"),'la barra de arriba no se desborda')
        E("go('caja')");esp(400);g.screenshot(path=f'/tmp/cal_caja{w}.png');chk(E("[...document.querySelectorAll('[data-act=calToggle]')].filter(e=>e.offsetWidth).length")==1,'en Caja no queda repetido')
        E("go('vender')");esp(300);g.keyboard.press('Alt+a');esp(200);chk(g.locator('.cl').is_visible(),'Alt + A lo abre');g.keyboard.press('Escape');chk(not g.locator('.cl').is_visible(),'Escape lo cierra');E("A.calToggle()");esp(200)
        r=E("(()=>{const r=document.querySelector('.cl').getBoundingClientRect();return[r.left>=0,r.right<=innerWidth+1,r.bottom<=innerHeight+1,r.top>=0]})()");chk(all(r),'entra en la pantalla',r)
        g.locator('[data-nuevo]').click();g.locator('.cl-n [type=submit]').click();chk('Escribí' in g.locator('.cl-e').inner_text(),'pide el texto');g.fill('#cl-tx','Llamar al hielero <b>');man=E("(()=>{const d=new Date();d.setDate(d.getDate()+1);return dkey(d.getTime())})()");g.fill('#cl-dd',man);g.fill('#cl-hh','16:30');g.locator('.cl-n [type=submit]').click();esp(200)
        t=E("S.ctasks.find(t=>t.title.startsWith('Llamar al hielero'))");chk(t and '<' not in t['title'] and E("t=>dkey(t)+' '+hm(t)",t['at'])==man+' 16:30' and t['cal']==1,'guarda el recordatorio con día y hora',t);chk('Llamar al hielero' in g.locator('.cl').inner_text() and 'Mañana' in g.locator('.cl').inner_text(),'lo muestra en su día')
        chk('ctask' in E("COLS.map(c=>c.c)") or E("typeof vb36Enable==='function'"),'usa la colección que ya sube a la nube')
        g.locator('[data-hecho="%s"]'%t['id']).check();chk(E("i=>!!S.ctasks.find(t=>t.id===i).done",t['id']),'se marca como hecho')
        g.locator('[data-edita="%s"]'%t['id']).click();hoy=E("dkey(now())");g.fill('#cl-dd',hoy);g.fill('#cl-hh','');g.locator('.cl-n [type=submit]').click();esp(150);chk(E("i=>{const t=S.ctasks.find(t=>t.id===i);return dkey(t.at)===dkey(now())&&!t.hora}",t['id']),'se puede pasar a otro día')
        g.locator('[data-hecho="%s"]'%t['id']).uncheck();x=E("(()=>{const a=CAL.junta(dkey(now()-864e5*40),dkey(now()+864e5*60));const o={};a.forEach(e=>o[e.ty]=(o[e.ty]||0)+1);return o})()");print('     tipos',x);chk(len(x)>=4,'junta varios tipos',x)
        E("(()=>{S.ctasks.push({id:'otro',ts:now(),upd:now(),kind:'tarea',title:'Privado de otra persona',at:now(),owner:'Zoe',by:'Zoe',cal:1,done:0});S.ctasks.push({id:'eq',ts:now(),upd:now(),kind:'tarea',title:'Para todos',at:now(),owner:'Todo el equipo',by:'Zoe',cal:1,done:0})})()")
        ti=E("CAL.junta(dkey(now()),dkey(now())).map(e=>e.t)");chk('Privado de otra persona' not in ti and 'Para todos' in ti,'los de otra persona no se ven; los del equipo sí',ti)
        E("S.sordr=(S.sordr||[]).concat({id:'pv1',n:'PV-9',cust:'',custName:'Cliente prueba',items:[],state:'pendiente',deliv:dkey(now()),total:123400,ts:now(),addr:'Belgrano 1'})");chk(any(e['ty']=='entrega' for e in E("CAL.junta(dkey(now()),dkey(now()))")) or not E("scrOk('pedidosv')"),'las entregas salen por su fecha')
        E("window._r=user.role;user.role='mostrador'");k=set(e['ty'] for e in E("CAL.junta(dkey(now()-864e5*40),dkey(now()+864e5*60))"));chk(not k&{'pago','cobro','visita'},'el mostrador no ve pagos, cobros ni compras',k);E("user.role=window._r")
        E("document.querySelector('.cl [data-hoy]').click()");esp(100);g.screenshot(path=f'/tmp/cal_a{w}.png');m0=g.locator('.cl-m b').inner_text();g.locator('[data-mes="1"]').click();chk(g.locator('.cl-m b').inner_text()!=m0,'cambia de mes');E("A.calToggle()")
        # informes
        E("go('informes')");esp(500);E("INF.V.per='30x';A.infPer({dataset:{k:'otro'}});INF.V.a='2020-01-01';INF.V.b=dkey(now());rerender()");esp(400);D=E("(()=>{const r=INF.calc('2020-01-01',dkey(now()));const L=k=>[...r.M[k].values()].reduce((a,x)=>a+x.v,0);const ok=S.sales.filter(s=>s.status==='ok');const it=ok.reduce((a,s)=>a+s.items.reduce((b,i)=>b+lineTotal(i),0),0)-(S.returns||[]).filter(r=>ok.some(s=>s.id===r.sale)).reduce((a,r)=>a+r.lines.reduce((b,l)=>b+l.amount,0),0);const t=ok.reduce((a,s)=>a+s.total,0)-(S.returns||[]).filter(r=>ok.some(s=>s.id===r.sale)).reduce((a,r)=>a+r.total,0);return[r.T.v,t,L('cli'),L('ven'),L('prod'),it,r.T.n,ok.length]})()")
        chk(D[0]==D[1]==D[2]==D[3] and D[4]==D[5] and D[6]==D[7] and D[6]>0,'los totales cierran contra las ventas',D);chk(E("(()=>{const l=document.querySelectorAll('.if-r').length;return l>0})()"),'muestra productos');g.screenshot(path=f'/tmp/inf_a{w}.png',full_page=True)
        # devolución parcial
        q=E("(()=>{const s=S.sales.find(s=>s.status==='ok'&&s.items.length&&s.items[0].qty>=1);const v=()=>INF.calc('2020-01-01',dkey(now())).M.prod.get(s.items[0].pid).v;const a=v();const am=Math.round(lineTotal(s.items[0])/2);(S.returns=S.returns||[]).push({id:'rr',sale:s.id,ts:now(),total:am,lines:[{i:0,pid:s.items[0].pid,qty:.5,amount:am}]});const b=v();S.returns=S.returns.filter(r=>r.id!=='rr');return[a-b,am]})()");chk(q[0]==q[1],'resta las devoluciones',q)
        for k in('cli','ven'):
            E("k=>A.infTab({dataset:{k}})",k);esp(200);chk(g.locator('.if-r').count()>0,'por '+k);g.locator('.if-r').first.click();esp(250);chk('Últimas ventas' in g.locator('.dlg').last.inner_text(),'detalle de '+k);g.screenshot(path=f'/tmp/inf_{k}{w}.png');cl()
        chk(E("(()=>{const r=EXPORTS.informe.rows(),h=EXPORTS.informe.h();return r.length>0&&r.every(x=>x.length===h.length)})()"),'exporta');chk(E("document.documentElement.scrollWidth<=innerWidth+1"),'informes sin desborde')
        E("user.role='mostrador'");chk(not E("scrOk('informes')"),'el mostrador no ve informes');E("user.role=window._r");chk(E("verifyAudit()")==0,'auditoría íntegra');chk(not er,'sin errores',er[:3])
    b.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
