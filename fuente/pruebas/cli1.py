# V27.84 · Sistemas de clientes distribuidores (capa distcli): Membranas Salta y Repuestos T.
# Carga sin errores JS (tienda y sistema), usuarios con un toque, alta de cliente con la provincia por defecto + localidad y filtro,
# pedido de preventa → reparto → entrega → factura a cuenta corriente → cobro del preventista, búsqueda de repuesto por modelo de moto
# (pantalla, Vender y tienda), «Empezar con mis datos» y celular 390 px sin desbordes.
# Armar antes: sh tools/clientes/armar-clientes.sh /tmp/cli/o
# Uso: python3 fuente/pruebas/cli1.py [carpeta]   (por defecto /tmp/cli/o)
import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else '/tmp/cli/o'
res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
def entrar(pg,url,i=0):
    pg.goto(url+'#acceso');pg.wait_for_timeout(2200)
    pg.locator('#login .lg-qs button').nth(i).click();pg.wait_for_timeout(1800)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for k,prov,loc,moto in [('membranassalta','Salta','Salta',False),('repuestost','Tucumán','San Miguel de Tucumán',True)]:
        URL='file://%s/%s/index.html'%(B,k);print('==== '+k)
        errs=[]
        ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        pg.goto(URL);pg.wait_for_timeout(3500)
        fr=pg.frame_locator('#pubframe')
        chk(fr.locator('#vbfx').count()==1,'arranca en la tienda online con el frente del rubro')
        chk('Acceso del equipo' in ev("document.body.innerText+(document.getElementById('pubframe').contentDocument.body.innerText)"),'la tienda ofrece «Acceso del equipo» (y doble clic en el logo)')
        chk(not ev("!!document.getElementById('vbr-ov')"),'no aparece ningún selector de rubro (sin pantallazos de otras demos)')
        qs=None
        pg.goto(URL+'#acceso');pg.wait_for_timeout(2200)
        qs=ev("[...document.querySelectorAll('#login .lg-qs button span')].map(s=>s.textContent)")
        chk([x for x in qs if x!='Supervisor']==['Dueño','Administración','Preventista','Depósito','Reparto'],'ingreso con un toque: %s'%qs)
        pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(2000)
        chk(ev("user&&user.role==='admin'"),'entra el Dueño')
        t=ev("({n:S.tenant.name,pv:S.cfg.provDef,np:S.products.length,ej:S.products.every(p=>p.example),cl:S.customers.length,cej:S.customers.every(c=>/ejemplo/.test(c.name)),provs:[...new Set(S.customers.map(c=>c.prov))],ci:!!SCREENS.centro,push:!!(S.cfg.mods&&S.cfg.mods.push),plan:S.cfg.plan})")
        chk(t['n']==('Repuestos T' if moto else 'Membranas Salta') and t['pv']==prov,'nombre comercial y provincia por defecto (%s · %s)'%(t['n'],t['pv']))
        chk(30<=t['np']<=80 and t['ej'],'catálogo inicial de ejemplo del rubro (%d artículos)'%t['np'])
        chk(t['cl']>=12 and t['cej'] and len(t['provs'])>=4,'clientes de ejemplo en varias provincias del NOA (%d · %s)'%(t['cl'],t['provs']))
        chk(not t['ci'] and not t['push'] and t['plan']=='pro','sin Centro Inteligente, sin push, plan Pro')
        # alta de cliente: provincia por defecto + localidad, y filtro
        ev("go('clientes')");pg.wait_for_timeout(600)
        pg.locator('#view [data-act=cuEdit][data-id=""]').first.click();pg.wait_for_timeout(400)
        chk(ev("document.querySelector('.ov #cu-pv').value")==prov,'el alta propone la provincia %s'%prov)
        pg.fill('.ov #cu-n','Cliente Nuevo Prueba (ejemplo)');pg.fill('.ov #cu-w','381 4777888')
        pg.fill('.ov #cu-lc','Famaillá' if moto else 'Metán')
        pg.locator('.ov button',has_text='Guardar').click();pg.wait_for_timeout(600)
        c=ev("(()=>{const c=S.customers.find(x=>x.name==='Cliente Nuevo Prueba (ejemplo)');return c?[c.prov,c.loc]:null})()")
        chk(c==[prov,'Famaillá' if moto else 'Metán'],'alta con provincia y localidad (%s)'%c)
        ev("go('clientes')");pg.wait_for_timeout(500)
        ev("document.querySelectorAll('.vbt-pg select[data-vbt=ps]').forEach(s=>{s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}))})");pg.wait_for_timeout(300)
        pg.locator('#view .vbt-tools [data-vbt=f]').first.click();pg.wait_for_timeout(250)
        i=ev("(()=>{const l=[...document.querySelectorAll('.vbt-pop label')].find(x=>x.firstChild&&x.firstChild.textContent.trim()==='Provincia');return l?l.querySelector('select').dataset.fi:null})()")
        pg.select_option('.vbt-pop select[data-fi="%s"]'%i,label='Jujuy');pg.wait_for_timeout(400)
        vis=ev("[...document.querySelectorAll('#view table tbody tr')].filter(r=>!r.classList.contains('vbt-h')&&r.offsetParent).map(r=>r.innerText)")
        chk(len(vis)>=1 and all('Jujuy' in r for r in vis),'filtro por provincia Jujuy: %d clientes, todos de Jujuy'%len(vis))
        pg.locator('.vbt-pop [data-vbt=clr]').click();pg.wait_for_timeout(300);pg.keyboard.press('Escape')
        # preventa → reparto → cuenta corriente → cobro
        r=ev("""(()=>{const c=S.customers.find(x=>x.id==='dc0');const p=S.products.filter(x=>x.active&&x.stock>10);const d0=debtOf(c.id);
          const o=vbOrderCreate({cust:c.id,items:[{pid:p[0].id,qty:2},{pid:p[1].id,qty:3}],cond:'cc',src:'preventa',note:'prueba'});if(!o||o.err)return {err:'pedido '+(o&&o.err)};
          const x=vbToReparto(o.o.id);if(x.err)return {err:'reparto '+x.err};const e=x.e;repSetEst(e,'en_ruta',{nota:'prueba'});repSetEst(e,'entregado',{nota:'prueba'});
          const f=vbInvoice([e.rem],{method:'fiado'});if(f.err)return {err:'factura '+f.err};const d1=debtOf(c.id);
          const pu=S.users.find(u=>u.role==='preventista');const prev=user;user=pu;const cb=pvCobro(c.id,Math.min(d1,10000000),'efectivo','');user=prev;
          const dec=vbArr('cobrRuta').filter(x=>x.state==='a_rendir'&&x.u===pu.id&&x.method==='efectivo').reduce((t,x)=>t+x.amount,0);const rd=pvRendir(pu.id,dec);const d2=debtOf(c.id);
          return {o:o.o.n,est:e.estado,tot:f.sale.total,d0,d1,d2,cob:cb&&cb.err||'ok',rend:rd&&rd.err||'ok',loc:c.loc}})()""")
        chk(not r.get('err'),'pedido de preventa creado, al camión y entregado (%s)'%r)
        if not r.get('err'):
            chk(r['d1']-r['d0']==r['tot'],'la entrega se factura a cuenta corriente (+%s)'%r['tot'])
            chk(r['cob']=='ok' and r['rend']=='ok' and r['d2']<r['d1'],'el preventista cobra en la calle, rinde en caja y baja la deuda (%s → %s)'%(r['d1'],r['d2']))
        if moto:
            ev("go('motobus')");pg.wait_for_timeout(500)
            pg.select_option('#mb-ma','Motomel');pg.wait_for_timeout(300);pg.select_option('#mb-mo','CG 150 S2');pg.wait_for_timeout(400)
            rows=ev("[...document.querySelectorAll('#view tbody tr')].map(r=>r.innerText)")
            chk(len(rows)>=8 and all('Motomel CG 150 S2' in x for x in rows),'Buscar por moto: Motomel CG 150 S2 → %d repuestos compatibles'%len(rows))
            pg.fill('#mb-q','HF113');pg.wait_for_timeout(400)
            rows=ev("[...document.querySelectorAll('#view tbody tr')].map(r=>r.innerText)")
            chk(len(rows)==1 and 'Filtro de aceite' in rows[0],'búsqueda por código alternativo (HF113)')
            pg.locator('#view [data-act=mbVender]').first.click();pg.wait_for_timeout(600)
            chk(ev("pos.lines.some(l=>l.pid==='rt-fac-cg')"),'«A Vender» lleva el repuesto a Vender')
            chk(ev("posFind('wave pastillas').length===0&&posFind('wave zapatas').length>=1&&posFind('06455-KVK').length===1"),'Vender busca por modelo de moto y código de fábrica')
            pg.goto(URL);pg.wait_for_timeout(3500)
            fr=pg.frame_locator('#pubframe')
            fr.locator('#search-input').fill('ybr 125');pg.wait_for_timeout(500)
            n=pg.evaluate("(()=>{const d=document.getElementById('pubframe').contentDocument;return [...d.querySelectorAll('.section [data-id]')].filter(x=>x.offsetParent&&x.style.display!=='none').length})()")
            chk(n>=5,'la tienda online encuentra repuestos por modelo (ybr 125 → %d)'%n)
            entrar(pg,URL)
        # Empezar con mis datos
        ev("giCfg().motivo_ticket=0;document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());go('config')");pg.wait_for_timeout(600) # el aviso de ticket sin cobrar se prueba en mt1
        if pg.locator('#ux-secnav .ux-chip',has_text='Negocio').count(): pg.locator('#ux-secnav .ux-chip',has_text='Negocio').first.click();pg.wait_for_timeout(400)
        chk(pg.locator('#dis-card [data-act=disEmpezar]').is_visible(),'Configuración ofrece «Empezar con mis datos» (Configuración → Negocio)')
        pg.locator('#dis-card [data-act=disEmpezar]').click();pg.wait_for_timeout(300)
        pg.locator('.ov button',has_text='Borrar ejemplos').last.click();pg.wait_for_timeout(800)
        e=ev("({p:S.products.length,c:S.customers.length,s:S.sales.length,u:S.users.length,o:(S.sordr||[]).length,cats:S.rubros.filter(r=>r.kind==='rubro').length,pv:S.cfg.provDef})")
        chk(e['p']==0 and e['c']==0 and e['s']==0 and e['o']==0 and e['u'] in(5,6) and e['cats']>=6 and e['pv']==prov,'sin ejemplos: quedan usuarios, categorías y provincia (%s)'%e)
        chk(not errs,'sin errores JS (%s)'%errs[:3])
        ctx.close()
        # celular 390 px
        errs2=[];ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=ctx.new_page();ev=pg.evaluate
        pg.on('pageerror',lambda e:errs2.append(str(e)[:300]))
        pg.goto(URL);pg.wait_for_timeout(3500)
        w=ev("(()=>{const d=document.getElementById('pubframe').contentDocument;return d.documentElement.scrollWidth})()")
        chk(w<=392,'celular: la tienda no desborda (%d px)'%w)
        entrar(pg,URL)
        for s in ['inicio','clientes','pedidosv','preventa','reparto','vender']+(['motobus'] if moto else []):
            ev("go('%s')"%s);pg.wait_for_timeout(700)
            w=ev("document.documentElement.scrollWidth")
            chk(w<=392,'celular: %s sin desborde (%d px)'%(s,w))
        chk(not errs2,'celular sin errores JS (%s)'%errs2[:3])
        ctx.close()
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)))
sys.exit(0 if all(res) else 1)
