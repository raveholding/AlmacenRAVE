# Plan del portal (p108) en un sistema entregado. Uso: python3 pruebas/plan2.py <carpeta con index.html>
import sys,json,threading,http.server,functools
from playwright.sync_api import sync_playwright
D=sys.argv[1];h=functools.partial(type('H',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:0}),directory=D)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),h);threading.Thread(target=s.serve_forever,daemon=True).start();B=f'http://127.0.0.1:{s.server_port}'
res=[];errs=[];doc={'v':None,'n':0}
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
def ruta(r):
    u=r.request.url
    if u.startswith(B):return r.continue_()
    if 'svb_planes/c-membranassalta' in u:
        doc['n']+=1
        if doc['v'] is None:return r.fulfill(status=404,json={'error':{'code':404}},headers={'access-control-allow-origin':'*'})
        return r.fulfill(json={'fields':{k:{'stringValue':v} for k,v in doc['v'].items()}},headers={'access-control-allow-origin':'*'})
    return r.abort()
P=lambda p,m='',f='':doc.update(v={'plan':p,'mods':m,'fx':f})
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);g=b.new_context(viewport={'width':1366,'height':850}).new_page();g.on('pageerror',lambda e:errs.append(str(e)[:250]));g.route('**/*',ruta)
    g.goto(B+'/#acceso');g.wait_for_timeout(3000);e=g.evaluate
    e("""()=>{S.cfg.entrega={rec:'x',at:now()};const u={id:'u1',name:'Dueño Prueba',role:'admin',active:true,email:'d@p.test'};S.users.push(u);user=u;location.hash='#panel';document.querySelector('#panel').hidden=false;document.querySelector('#login').hidden=true;showPanel('inicio');}""");g.wait_for_timeout(1200)
    est="""()=>{const o={plan:giPlan(),err:null};for(const k of ['orders','presale','club_plus','wa_orders','hr_vales','count','listas','cheques','depots','sucursales','pos_hold'])o[k]=giOn(k)||(giCfg()[k]===undefined&&giModOk(giMod(k)));for(const s of ['vender','caja','inventario','clientes','finanzas','contable','menuadmin','reparto','personal','rrhh','estudio'])o['#'+s]=!!uxVis(s);return o}"""
    base=e(est);print(base);chk(doc['n']==1,'consulta el plan una sola vez al entrar');chk(base['plan']=='pro','sin plan cargado: queda como se armó')
    def pone(*a):P(*a);e("VB_PLAN_LEER()");g.wait_for_timeout(700);return e(est)
    fijas=('#vender','#caja','#inventario','#clientes','pos_hold','depots','sucursales')
    z=pone('PRO');chk(all(z[k]==base[k] or k in('contable','#contable','wa_orders') for k in base if k!='err'),'Pro sin módulos elegidos: no saca nada de lo que es de Pro');chk(not z['#contable'] and not z['wa_orders'],'lo de Total queda afuera en Pro')
    z=pone('PRO','logistica');chk(all(z[k]==base[k] or k in('contable','#contable','wa_orders') for k in base if k!='err'),'Pro con módulos todavía sin elegir: no oculta nada')
    z=pone('PRO','logistica,digital,rubro');chk(not z['#personal'] and not z['club_plus'] and z['orders'] and z['#menuadmin'],'Pro con los 3 elegidos: oculta los otros')
    z=pone('CRECER','logistica');print(z);chk(z['orders'] and z['presale'] and z['count'] and z['listas'],'Crecer + Logística: pedidos, preventa, listas y toma de inventario');chk(not z['club_plus'] and not z['#finanzas'] and not z['cheques'] and not z['#personal'] and not z['#menuadmin'],'y nada de lo no contratado');chk(all(z[k] for k in fijas),'vender, caja, stock, clientes, depósitos y sucursales siguen')
    chk('se apagó' not in str(e("giSetMod('club_plus',true)")) and e("giSetMod('club_plus',true)")!='','no se puede prender lo no contratado')
    g.evaluate("go('modulos')");g.wait_for_timeout(900);t=g.inner_text('#view');chk('Plan contratado: VB Crecer' in t and 'Logística' in t,'Módulos muestra el plan');g.screenshot(path='/tmp/plan_mod.png')
    z=pone('CRECER','logistica','club');chk(z['club_plus'] and not z['#finanzas'],'función sumada aparte: el Club');
    n0=e("JSON.stringify([S.customers.length,S.products.length,(S.sordr||[]).length,S.sales.length])")
    z=pone('BASE');print(z);chk(all(z[k] for k in fijas) and not z['orders'] and not z['listas'],'Base: lo básico y sus sucursales');chk(e("JSON.stringify([S.customers.length,S.products.length,(S.sordr||[]).length,S.sales.length])")==n0,'no se borra ningún dato')
    z=pone('PRO','logistica,ventas,equipo');print(z);chk(z['#finanzas'] and z['cheques'] and z['orders'] and z['club_plus'] and z['#personal'] and z['#rrhh'],'sube a Pro: aparecen solas Finanzas, cheques, pedidos, Club y Equipo');chk(any(a=='PLAN_PORTAL' for a in e("S.audit.map(a=>a.action)")),'queda en Auditoría: '+e("S.audit.filter(a=>a.action==='PLAN_PORTAL').pop().detail"))
    e("VB_FUNCION.poner('finanzas',0)");e("showPanel('inicio')");z=pone('PRO','logistica,ventas,equipo');chk(not z['#finanzas'],'lo que el dueño apaga a mano queda apagado')
    z=pone('TOTAL');chk(z['plan']=='total' and z['#contable'],'Total: Contabilidad');
    doc['v']={'plan':'<img>','mods':'__proto__,x','fx':'constructor'};e("VB_PLAN_LEER()");g.wait_for_timeout(500);chk(e("giPlan()")=='total','un dato raro se ignora')
    doc['v']=None;e("VB_PLAN_LEER()");g.wait_for_timeout(500);chk(e("giPlan()")=='total','si el portal no responde vale lo último');g.reload();g.wait_for_timeout(2500);chk(e("giPlan()")=='total','y se recuerda al volver a abrir')
    print(errs);chk(not errs,'sin errores')
print(sum(res),'de',len(res));sys.exit(0 if all(res) else 1)
