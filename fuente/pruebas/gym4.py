# V27.86 · Reservas de clases con cupo y lista de espera: desde el sistema, desde la web del gimnasio y desde la app del socio.
# Armar antes: sh tools/demos/build-demos.sh /tmp/gym-out gimnasio  y servir /tmp/gym-out/gimnasio por http
# Uso: python3 fuente/pruebas/gym4.py [http://127.0.0.1:8765/index.html]
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto(URL);pg.wait_for_timeout(2500)
    pg.locator('#vbr-ov .vbr-it[data-k=todo]').click();pg.wait_for_timeout(1500)
    ev("$$('#vbg-ov').forEach(o=>o.remove())")
    # sistema: la reserva queda (no la borra el barrido) y la fecha es futura
    r=ev("""(()=>{const c=S.gym.classes.find(x=>S.gym.res.filter(r=>r.cid===x.id&&r.date===gClsNext(x)).length<x.cap);const nd=gClsNext(c);
      const free=gActives().find(s=>!S.gym.res.some(r=>r.cid===c.id&&r.date===nd&&r.cust===s.id)&&gDiff(gm(s.id).due,gT())<=0);const n=S.gym.res.length;
      const sel=document.createElement('select');sel.id='gr-m';sel.innerHTML='<option value="'+free.id+'" selected>x</option>';document.body.appendChild(sel);A.gClsRes({dataset:{cid:c.id}});sel.remove();
      gSweep();const ms=new Date(nd+'T'+c.time+':00').getTime();return {d:S.gym.res.length-n,ok:S.gym.res.some(r=>r.cid===c.id&&r.date===nd&&r.cust===free.id),fut:ms>Date.now()-20*6e4}})()""")
    chk(r['d']==1 and r['ok'] and r['fut'],'sistema: reservar un lugar queda guardado en una clase que todavía no pasó')
    # web: grilla pública y reserva por DNI
    pub=ev("(()=>{const s=pubSite().clases;return s&&s.classes.length&&s.classes.every(c=>new Date(c.date+'T'+c.time+':00').getTime()>=Date.now())})()")
    chk(pub,'la web publica las clases de los próximos 7 días con lugares libres')
    ev("location.hash='#menu'");pg.wait_for_timeout(1500)
    fr=pg.frame_locator('#pubframe')
    fr.locator('#clases').scroll_into_view_if_needed();chk(fr.locator('#clases').is_visible(),'la web muestra «Reservá tu clase»')
    fr.locator('#cl-grid [data-clc]').first.dispatch_event('click');pg.wait_for_timeout(300)
    dni=ev("(()=>{const pc=pubSite().clases;const c0=pc.classes.filter(c=>c.date===pc.classes[0].date)[0];const s=gActives().find(x=>gDiff(gm(x.id).due,gT())<=0&&!S.gym.res.some(r=>r.cid===c0.id&&r.date===c0.date&&r.cust===x.id)&&!(gCredOf(gm(x.id))!=null));return s.dni})()")
    n0=ev("S.gym.res.length+S.gym.pro.wl.length")
    fr.locator('#cl-id').fill(dni);fr.locator('#cl-send').dispatch_event('click');pg.wait_for_timeout(500)
    chk(ev("S.gym.res.length+S.gym.pro.wl.length")==n0+1 and 'Listo' in fr.locator('#cl-done').inner_text(),'web: reserva con el DNI del socio entra al sistema ('+fr.locator('#cl-done').inner_text()[:70]+')')
    fr.locator('#cl-grid [data-clc]').first.dispatch_event('click');fr.locator('#cl-id').fill('11222333');fr.locator('#cl-send').dispatch_event('click');pg.wait_for_timeout(300)
    chk('No encontramos' in fr.locator('#cl-msg').inner_text(),'web: un DNI que no es socio no reserva')
    # cupo y lista de espera
    w=ev("""(()=>{const pc=clasesPublic();const c=pc.classes[0];const cl=S.gym.classes.find(x=>x.id===c.id);
      const ok=gActives().filter(s=>gDiff(gm(s.id).due,gT())<=0&&gCredOf(gm(s.id))==null&&!S.gym.res.some(r=>r.cid===c.id&&r.date===c.date&&r.cust===s.id));
      let k=[];for(let i=0;i<cl.cap+2&&i<ok.length;i++){k.push(clasesReq({cid:c.id,date:c.date,dni:ok[i].dni,src:'web'}).k||'x');}
      return {used:S.gym.res.filter(r=>r.cid===c.id&&r.date===c.date).length,cap:cl.cap,esp:k.filter(x=>x==='espera').length,dup:clasesReq({cid:c.id,date:c.date,dni:ok[0].dni}).ok}})()""")
    chk(w['used']==w['cap'] and w['esp']>=1 and w['dup']==False,'cupo: se llena hasta %s y los siguientes quedan en lista de espera (%s); no se anota dos veces'%(w['cap'],w['esp']))
    # app del socio (socio.html, mismo sitio) con el sistema abierto: cola local
    link=ev("(()=>{const s=gActives().find(x=>gDiff(gm(x.id).due,gT())<=0&&gCredOf(gm(x.id))==null);window.__s=s.id;return gAppLink(s)})()")
    ap=ctx.new_page();ap.on('pageerror',lambda e:errs.append('socio: '+str(e)[:200]))
    ap.goto(link.replace('https://raveholding.github.io/VB-Demo-Gim.Club/',URL.rsplit('/',1)[0]+'/'));ap.wait_for_timeout(1500)
    t=ap.locator('[data-a=tab][data-t=clases]')
    if t.count():t.first.click();ap.wait_for_timeout(500)
    n1=ev("S.gym.res.filter(r=>r.cust===window.__s).length+S.gym.pro.wl.filter(r=>r.cust===window.__s).length")
    bt=ap.locator('[data-a=clRes]');chk(bt.count()>=1,'app del socio: botón «Reservar» en cada clase')
    bt.last.click();ap.wait_for_timeout(2500)
    n2=ev("S.gym.res.filter(r=>r.cust===window.__s).length+S.gym.pro.wl.filter(r=>r.cust===window.__s).length")
    chk(n2==n1+1,'app del socio: la reserva llega al sistema (%s → %s)'%(n1,n2))
    chk(not errs,'sin errores de JavaScript '+str(errs[:3]))
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)))
