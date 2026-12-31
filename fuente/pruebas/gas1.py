# V27.81 · Capa GASTRO en la fuente única (Gastronomía y Cafetería): arranca en la carta, acceso por el logo, pantallas del salón,
# circuito completo de una mesa (QR → mozo → caja → cocina → listo → servido → cobro en Vender con descuento de insumos por ficha),
# pedido delivery de la carta que pasa a Reparto, push presente, acento del rubro (sin el naranja #FF841A), celular 390 px y sin errores JS.
# Armar antes:  sh tools/demos/build-demos.sh /tmp/gas-out gastronomia   (y/o cafeteria) y servir la carpeta por http
# Uso: python3 fuente/pruebas/gas1.py http://127.0.0.1:8791/index.html [acento #rrggbb]
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8791/index.html'
ACC=(sys.argv[2] if len(sys.argv)>2 else '').lower()
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
os.makedirs('/tmp/gas',exist_ok=True)
SCR=['dpsalon','dpmozo','dpcomandas','dpcocina','dpdelivery','dpferm','dpfichas','dpvoz','reparto','push']
NARANJA='rgb(255, 132, 26)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
    # ---- 1) arranca en la carta pública; doble clic en el logo abre el acceso ----
    pg.goto(URL);pg.wait_for_timeout(2800)
    if ev("!!document.getElementById('vbg-ov')"):pg.locator('#vbg-ov [data-v=ok]').click();pg.wait_for_timeout(400)
    fr=pg.frame_locator('#pubframe')
    chk(ev("!!document.getElementById('pubframe')") and fr.locator('nav.cats button').count()>=3,'arranca en la carta pública con sus categorías')
    chk(fr.locator('.hero img').count()==1 and fr.locator('[data-a=team]').count()==1,'la carta tiene el logo y «Acceso del equipo»')
    chk(fr.locator('.item').count()>=3,'la carta muestra platos con foto/ilustración y precio')
    fr.locator('.hero img').dblclick();pg.wait_for_timeout(1500)
    chk(pg.locator('#login').is_visible(),'doble clic en el logo abre el Acceso del equipo')
    qs=ev("[...document.querySelectorAll('#login .lg-qs button')].map(b=>b.innerText).join('|')")
    chk('Cocina' in qs and 'Cadete' in qs,'Cocina y Cadete se eligen con un toque en el ingreso')
    pg.locator('#login .lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1800)
    chk(ev("curScreen")=='inicio','al entrar se abre el Resumen')
    chk(ev("typeof SCREENS.centro==='undefined'||!scrOk('centro')"),'sin Centro Inteligente')
    side=ev("[...document.querySelectorAll('#side a[data-act=nav]')].flatMap(a=>UX_GROUPS[a.dataset.ux]?uxGroupItems(a.dataset.ux).map(x=>x[0]):[a.dataset.id])")  # las pestañas de cada entrada también cuentan
    chk('push' in side and ev("scrOk('push')"),'notificaciones push presentes (rubro gastronómico)')
    chk('menuadmin' in side and 'legal' in side,'«Menú y web» con Menú público y Legales')
    rub=ev("gasRubro()");salon=ev("GRX.salon!==false");ferm=ev("!!GRX.ferm")
    L=[k for k in SCR if (k!='dpferm' or ferm) and (k not in('dpsalon','dpmozo') or salon)]
    bad=[]
    for k in L:
        ev("k=>go(k)",k);pg.wait_for_timeout(350)
        if ev("curScreen")!=k or 'Módulo apagado' in ev("document.getElementById('view').innerText"): bad.append(k)
    chk(not bad,'rubro %s: las %d pantallas de la capa abren %s'%(rub,len(L),bad))
    chk(all(k in side for k in L),'las pantallas de la capa están en la barra lateral de Almacén RAVE')
    # ---- 2) circuito de una mesa (o de mostrador en la dark kitchen) ----
    r=ev("""(()=>{const D=S.dp;const p=S.products.find(x=>x.active&&x.menu&&x.dp&&!x.dp.ind&&!x.dp.alc&&isKit(x)&&(x.kit||[]).length);
      const comp=(p.kit||[])[0];const insId=comp&&(comp.pid||comp.id||comp[0]);const ins=prod(insId);const st0=ins?stockOf(ins):null;
      let t=null,o;if(GRX.salon!==false){t=D.tables.find(x=>!x.session);DP_RL[t.id]=0;const s=DP_API.send({mesa:t.id,lines:[{pid:p.id,qty:2}]});if(!s.ok)return {err:'send '+s.msg};o=dpO(s.id);
        const e1=dpDo('validate',o,'Mozo');if(e1)return {err:e1};}
      else{o=DP_FLOW.create({channel:'mostrador',items:[{id:uid(),pid:p.id,qty:2,ex:[]}],status:'pend_caja',by:'prueba'});}
      const st=[o.status];for(const [a,x] of [['confirm'],['accept',15],['ready']]){const e=x?dpDo(a,o,x,'prueba'):dpDo(a,o,'prueba');if(e)return {err:a+': '+e};st.push(o.status);}
      if(t){const e=dpDo('deliver',o,'prueba');if(e)return {err:'deliver '+e};st.push(o.status);}
      dpCommit(true);return {ok:1,st,tid:t?t.id:'',oid:o.id,ins:insId,st0,pid:p.id}})()""")
    chk(r.get('ok'),'comanda: %s'%(r.get('err') or ' → '.join(r['st'])))
    if r.get('ok'):
        if r['tid']:
            ev("t=>A.dpCobrar({dataset:{t:t}})",r['tid'])
        else:
            ev("o=>A.dpCobrar({dataset:{o:o}})",r['oid'])
        pg.wait_for_timeout(1200)
        pg.keyboard.press('Escape');pg.wait_for_timeout(300)
        c=ev("""(r=>{if(!pos.dpSrc)return {err:'sin dpSrc (cobro de la mesa no llegó a Vender)'};const n=S.sales.length;const o=commitSale('efectivo',false,'local',pos.lines,{});if(o&&o.err)return {err:o.err};
          const s=S.sales[S.sales.length-1];const t=r.tid?dpT(r.tid):null;const ins=prod(r.ins);
          return {n:S.sales.length-n,total:s.total,paid:dpO(r.oid).paid,libre:t?!t.session:true,st1:ins?stockOf(ins):null}})""",r)
        chk(not c.get('err') and c['n']==1 and c['paid'] and c['libre'],'cobro en Vender: venta registrada, comanda pagada y mesa liberada %s'%(c.get('err') or ''))
        if r['st0'] is not None and not c.get('err'): chk(c['st1']<r['st0'],'la ficha técnica descuenta el insumo (%s → %s)'%(r['st0'],c['st1']))
    # ---- 3) pedido delivery desde la carta → Reparto ----
    d=ev("""(()=>{DP_RL.web=0;const p=S.products.find(x=>x.active&&x.menu&&x.dp&&!x.dp.ind&&!x.dp.alc);const s=DP_API.send({modo:'delivery',name:'Prueba Ejemplo',tel:'3874000000',addr:'Calle Falsa 123',lines:[{pid:p.id,qty:1}]});
      if(!s.ok)return {err:s.msg};const o=dpO(s.id);for(const [a,x] of [['confirm'],['accept',20],['ready']]){const e=x?dpDo(a,o,x,'prueba'):dpDo(a,o,'prueba');if(e)return {err:a+': '+e};}
      const n=(S.envios||[]).length;const e=dpDo('dispatch',o,null,'prueba');if(e)return {err:'dispatch '+e};dpCommit(true);return {st:o.status,env:(S.envios||[]).length-n}})()""")
    chk(not d.get('err') and d['st']=='en_camino' and d['env']==1,'pedido delivery de la carta: cocina → listo → pasa a Reparto como envío %s'%(d.get('err') or ''))
    # ---- 4) acento del rubro, sin el naranja del núcleo (tema claro y oscuro) ----
    for th in ('dark','light'):
        ev("t=>{try{localStorage.setItem('rave.theme',t);localStorage.setItem('rave.tema',t);}catch(e){};document.documentElement.dataset.theme=t;if(typeof themeApply==='function')themeApply();}",th)
        ev("go('dpcomandas')");pg.wait_for_timeout(700)
        g=ev("getComputedStyle(document.documentElement).getPropertyValue('--gold').trim().toLowerCase()")
        na=ev("""(N=>{const out=[];document.querySelectorAll('#side a.on,#side a.on *,.btn.gold,.btn.primary,.ux-pos-btn,#view button,#view a,.ux-tabs a.on,#top *').forEach(e=>{const cs=getComputedStyle(e);
           [cs.backgroundColor,cs.color,cs.borderTopColor].forEach(c=>{if(c===N)out.push(e.tagName+'.'+(e.className&&e.className.baseVal===undefined?e.className:''));});});
           const css=[...document.querySelectorAll('style')].filter(s=>/#ff841a/i.test(s.textContent)).length;return {n:out.length,ej:out.slice(0,4),css}})""",NARANJA)
        chk((not ACC or g==ACC) and na['n']==0 and na['css']==0,'tema %s: acento %s y ningún naranja #FF841A %s'%(th,g,na if na['n'] or na['css'] else ''))
    # ---- 5) celular 390 px sin desbordes ----
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(500)
    over=[]
    for k in L+['inicio','vender','caja']:
        ev("k=>go(k)",k);pg.wait_for_timeout(450)
        w=ev("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
        if w>392: over.append('%s:%d'%(k,w))
    chk(not over,'celular 390 px: sin desbordes horizontales %s'%over)
    pg.screenshot(path='/tmp/gas/cel-%s.png'%rub)
    ev("go('inicio')");pg.wait_for_timeout(300)
    chk(not errs,'sin errores de JavaScript %s'%errs[:5])
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)));sys.exit(0 if all(res) else 1)
