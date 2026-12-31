# Membranas Salta: dos sucursales en la web y en el sistema. Uso: python3 pruebas/suc1.py <carpeta del armado>
import sys,urllib.parse
from playwright.sync_api import sync_playwright
U='file://'+sys.argv[1]+'/index.html';res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for w,h in((1366,900),(390,820)):
        cx=b.new_context(viewport={'width':w,'height':h});cx.route('**/*',lambda r:r.continue_() if r.request.url[:5] in('file:','data:','blob:') else r.abort())
        pg=cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.goto(U);pg.wait_for_timeout(4000)
        F=[f for f in pg.frames if f!=pg.main_frame and f.query_selector('#vbfx')][0];ev=F.evaluate
        t=ev("document.body.innerText");chk('Dos sucursales.' in t and 'Urquiza 1111' in t and 'Parque La Vega' in t,f'{w}: portada con las dos sucursales')
        chk('menores de 18' not in t,'sin leyenda de alcohol');chk('ejemplo, Salta Capital' not in t,'sin dirección de ejemplo')
        chk(ev("document.documentElement.scrollWidth<=innerWidth+1"),'sin desborde')
        pg.screenshot(path=f'/tmp/suc_a_{w}.png');F.locator('#fx-sucs').scroll_into_view_if_needed();ev("document.querySelector('#fx-sucs').scrollIntoView()");pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/suc_b_{w}.png')
        vis="[...document.querySelectorAll('.section')].filter(s=>s.offsetParent&&s.querySelector('.section-head h2')).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(s=>s.querySelector('.section-head h2').innerText.trim())"
        tot=ev(vis);F.locator('.fx-sg [data-suc=urq]').click();pg.wait_for_timeout(900);a=ev(vis);chk(len(a)==6 and not any('Ferretería' in x or 'Hierros' in x for x in a),f'Urquiza: sólo impermeabilización {a}')
        F.locator('.fx-sel [data-suc=veg]').click();pg.wait_for_timeout(900);v=ev(vis);chk(len(v)==11 and v[0].startswith('Materiales'),f'La Vega: ferretería primero {v[:3]}')
        pg.screenshot(path=f'/tmp/suc_c_{w}.png');chk('Parque La Vega' in F.locator('.fx-sl').inner_text(),'dice en qué sucursal se compra')
        ev("window.__o=[];window.RAVE_ORDER_LOG=null");ev("(()=>{const f=window.open;window.__w=f;})()")
        def pide(ids):
            ev("()=>{window.RAVE_CART.restore({})}")
            for i in ids:ev("i=>{const e=document.querySelector('.sheet [data-id=\"'+i+'\"] .qty-btn.plus')||[...document.querySelectorAll('.sheet [data-id=\"'+i+'\"] button')].pop();e.click()}",i);pg.wait_for_timeout(150)
            with cx.expect_page() as n:ev("document.getElementById('btn-send').click()")
            pg.wait_for_timeout(300);x=n.value;u=None
            for _ in range(10):
                u=x.url
                if 'text=' in u:break
                pg.wait_for_timeout(100)
            x.close();return u
        cx.unroute('**/*');cx.route('**/*',lambda r:r.continue_() if r.request.url[:5] in('file:','data:','blob:') else r.fulfill(status=200,content_type='text/html',body='ok'))
        m=urllib.parse.unquote(pide(['ma-4']));chk('📍 Sucursal: Parque La Vega' in m,'con La Vega elegida, la membrana se pide ahí')
        ev("document.getElementById('btn-clear').click();document.getElementById('btn-x').click()");F.locator('.fx-sel [data-suc=\"\"]').click();pg.wait_for_timeout(500);chk(len(ev(vis))==len(tot)==11,'«Las dos» muestra todo')
        m=urllib.parse.unquote(pide(['ma-4','ft-tal']));chk('Pedido para las dos sucursales' in m and 'Urquiza 1111: Membrana' in m and 'Parque La Vega: Taladro' in m,'pedido de las dos: dice qué va en cada una')
        # sistema
        pg.goto(U+'#acceso');pg.wait_for_timeout(2500);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(2500);e=pg.evaluate
        chk(e("dpQty('fo-cem50','veg')")==240 and e("dpQty('fo-cem50','urq')")==0 and e("dpQty('ma-4','urq')+dpQty('ma-4','veg')+dpQty('ma-4','_tr')")==e("prod('ma-4').stock"),'stock por sucursal: suma el total')
        chk(e("openSess()&&openSess().branchId")=='urq' and e("dpCur()")=='urq','la caja de Urquiza trabaja con su stock')
        x=e("""()=>{const v0=dpQty('ma-4','veg'),u0=dpQty('ma-4','urq');const f=S.sessions.find(s=>s.regId==='r2'&&!s.closedAt);cjSet(f.id);save();const c=dpCur();const p=prod('ma-4');stockAdjust(p,-2,'prueba');save();return[openSess().branchId,c,dpQty('ma-4','veg')-v0,dpQty('ma-4','urq')-u0]}""");chk(x==['veg','veg',-2,0],f'con la caja de La Vega descuenta de La Vega {x}')
        e("go('config')");pg.wait_for_timeout(700);chk(e("!!document.getElementById('dis-suc')&&document.documentElement.scrollWidth<=innerWidth+1"),'Configuración → Sucursales');e("document.getElementById('dis-suc').scrollIntoView()");pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/suc_d_{w}.png')
        if not pg.locator('[data-act=disSucEdit][data-id=veg]').is_visible():pg.locator('#dis-suc summary').click();pg.wait_for_timeout(500);pg.screenshot(path=f'/tmp/suc_e_{w}.png')
        pg.locator('[data-act=disSucEdit][data-id=veg]').click();pg.wait_for_timeout(400);pg.fill('#ds-tel','(0387) 400-1234');pg.fill('#ds-wa','387 5123456');pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(600);chk(e("S.cfg.sucWeb[1].wa")=='5493875123456','guarda teléfono y WhatsApp')
        
        if not pg.locator('[data-act=disSucEdit][data-id=veg]').is_visible():pg.locator('#dis-suc summary').click();pg.wait_for_timeout(400)
        pg.locator('[data-act=disSucCat][data-id=m-acc][data-s=veg]').click();pg.wait_for_timeout(400);chk(e("S.cfg.sucCat['m-acc'].join()")=='urq','cambia qué vende cada una')
        e("go('cajasx')");pg.wait_for_timeout(600);z=e("SCREENS.cajasx.render()");chk('Caja La Vega' in z and 'Principal Urquiza' in z,'cajas por sucursal')
        e("A.disEmpezar()");pg.locator('.mf [data-m=ok]').last.click();pg.wait_for_timeout(900);chk(e("[S.products.length,S.cfg.sucWeb.length,S.registers.length,S.cfg.depots.length].join()")=='0,2,4,2','«Empezar con mis datos» deja las sucursales y las cajas')
        cx.close()
        # Supervisor
        cx=b.new_context(viewport={'width':w,'height':h});cx.route('**/*',lambda r:r.continue_() if r.request.url[:5] in('file:','data:','blob:') else r.abort());pg=cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto(U+'#acceso');pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/suc_l_{w}.png');chk(pg.locator('#login .lg-qs button span').all_inner_texts()==['Dueño','Supervisor','Administración','Preventista','Depósito','Reparto'],'ingreso con el Supervisor')
        pg.locator('#login .lg-qs button',has_text='Supervisor').click();pg.wait_for_timeout(2500);e=pg.evaluate
        chk(e("[user.id,ROLES_LBL[user.role]].join()")=='u-sup,Supervisor','entra el Supervisor')
        chk(e("['sell','close_cash','edit_products','void','price_lists','customers','purchases','depots','orders','reparto'].every(can)&&!can('config')"),'supervisa cajas, stock, precios y pedidos; no toca la configuración')
        F=e("async()=>{const o=[];for(const k of ['vender','inventario','clientes','control','cierres','listas','proveedores','pedidosv','reparto','depositos']){go(k);await new Promise(r=>setTimeout(r,350));if(curScreen!==k)o.push(k+'→'+curScreen)}return o}");chk(not F,'abre sus pantallas %s'%F);pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/suc_s_{w}.png')
        cx.close()
    b.close()
chk(not errs,'sin errores '+str(errs[:3]));print(sum(res),'/',len(res))
