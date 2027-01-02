# Sistema de un cliente CON NUBE (Membranas Salta) contra la réplica local de la nube. Uso: python3 pruebas/nub1.py   (ver tools/clientes/nube-local/LEEME.md)
import subprocess,json,re
from playwright.sync_api import sync_playwright
B='https://localhost:3443';res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
def curl(p,d=''):return subprocess.run(['curl','-sk','--noproxy','localhost',B+p,'--data-binary',d],capture_output=True,text=True).stdout.strip()
sql=lambda q:curl('/__sql',q)
sql("delete from public.comercios");sql("select public.rave_invitar_comercio('dueno@prueba.test','Membranas Salta','MEMBRANAS-2026')")
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def equipo(n,w=1366,h=850):
        c=b.new_context(ignore_https_errors=True,viewport={'width':w,'height':h});g=c.new_page();g.on('pageerror',lambda e:errs.append(n+': '+str(e)[:250]));g.goto(B+'/#acceso');g.wait_for_timeout(2500);return g
    def cola(g,ms=700):
        g.evaluate("async()=>{for(let i=0;i<60&&cl.busy;i++)await new Promise(r=>setTimeout(r,100));await cloudSync(true)}");g.wait_for_timeout(ms)
    def dos(*G):
        for _ in range(2):
            for g in G:cola(g,150)
    # 1 · alta del comercio
    a=equipo('dueño');t=a.inner_text('#login');chk('Membranas Salta' in t and 'Correo' in t and 'un toque' not in t and 'Reiniciar demo' not in a.inner_text('body'),'ingreso con correo y clave, sin usuarios de prueba')
    a.click('[data-mode=crear]');a.fill('#cl-fn','Juan');a.fill('#cl-fa','Prueba');a.fill('#cl-nm','Membranas Salta');a.fill('#cl-em','dueno@prueba.test');a.fill('#cl-pw','Clave-Larga-Dueno');a.fill('#cl-co','MEMBRANAS-2026');a.click('#cl-go')
    try:a.wait_for_selector('#sec-ok',timeout=20000)
    except Exception:print(a.inner_text('#lerr'),a.evaluate("document.querySelector('#cl-go')&&document.querySelector('#cl-go').outerHTML"),errs);raise
    a.check('#sec-ok');a.click('#modal-root [data-m=ok]');a.wait_for_selector('#panel:not([hidden])',timeout=20000);a.wait_for_timeout(3500);e=a.evaluate
    chk(sql("select slug from public.comercios")=='membranas-salta','dirección corta correcta')
    z=e("({p:S.products.filter(p=>!p.vbrSvc).length,c:S.customers.length,v:S.sales.length,m:S.movs.length,s:S.sessions.length,pv:(S.sordr||[]).length,su:S.suppliers.length,em:S.employees.length,ej:/ejemplo|demo/i.test(JSON.stringify([S.tenant,S.cfg,S.menu,S.rubros,S.branches,S.registers,S.loyalty,S.customers,S.products,S.legal]).replace(/demoRubro|\"example\":false|RAVE_DEMO/g,''))})")
    chk(all(z[k]==0 for k in('p','c','v','m','s','pv','su','em')),f'nace vacío {z}');chk(not z['ej'],'sin textos de ejemplo en la configuración')
    if z['ej']:print(e("(JSON.stringify([S.tenant,S.cfg,S.menu,S.rubros,S.branches,S.registers,S.loyalty,S.legal]).replace(/demoRubro/g,'').match(/.{50}(ejemplo|demo).{40}/ig)||[]).slice(0,8)"))
    chk(e("[S.branches.length,S.registers.length,S.cfg.depots.length,S.rubros.filter(r=>r.kind==='rubro'&&r.id!=='r-obra').length,giOn('orders'),giOn('depots'),giOn('presale')].join()")=='2,4,2,11,true,true,true','dos sucursales, cuatro cajas, dos depósitos, categorías y módulos')
    a.screenshot(path='/tmp/nub_a.png');chk('DATOS DE EJEMPLO' not in a.inner_text('#top') and not re.search(r'\bdemo\b',a.inner_text('body'),re.I),'ninguna pantalla dice demo')
    # 2 · equipo
    R={'sup':('Sofía','supervisor'),'prev':('Pablo','preventista'),'dep':('Dario','deposito'),'vta':('Marta','mostrador'),'rep':('Raúl','repartidor')};cod={}
    e("go('nube')");a.wait_for_timeout(1500);op=e("[...document.querySelectorAll('#nb-rl option')].map(o=>o.textContent)");chk({'Supervisor','Preventista','Depósito','Reparto','Mostrador'}<=set(op) and 'Operador' not in op,f'puestos para invitar {op}')
    inv=lambda:a.is_visible('#nb-em') or (a.locator('#view button',has_text='personas con acceso').first.click(),a.wait_for_timeout(500))
    for k,(n,r) in R.items():
        inv();a.fill('#nb-em',k+'@prueba.test');a.fill('#nb-nm',n);a.select_option('#nb-rl',r);a.click('[data-act=nbInvite]');a.wait_for_selector('#sec-ok');cod[k]=a.inner_text('#modal-root p[style*=monospace]').strip();(k=='sup' and (a.evaluate("()=>{window.__m=[];document.addEventListener('click',x=>{const l=x.target;if(l.href&&l.href.startsWith('mailto:')){x.preventDefault();__m.push(l.href)}},true);HTMLAnchorElement.prototype.click=function(){if(this.href.startsWith('mailto:'))__m.push(this.href)}}"),a.click('[data-act=secMail]'),chk((lambda u:u.startswith('mailto:sup') and 'subject=' in u and '#invitacion=' in u)(a.evaluate("decodeURIComponent(__m[0]||'')")),'la invitación sale por el correo del Dueño, con su enlace')));a.check('#sec-ok');a.click('#modal-root [data-m=ok]');a.wait_for_timeout(900)
    a.wait_for_timeout(800);inv();t=a.evaluate("(document.querySelector('#nb-inv')||{}).textContent||''");chk('invitaciones (5)' in t and 'sup@prueba.test' in t and 'dueno' in t and 'Pendiente' in t,'registro: quién invitó, a quién y si entró')
    print('ocultas:',e("Object.keys(SCREENS).filter(k=>{try{const s=SCREENS[k];return s.show&&!s.show()}catch(x){return true}}).join()"))
    # 3 · productos y cajas
    e("""()=>{const n=(id,nm,r,pr,st)=>S.products.push({id,name:nm,sub:'',grupo:'',rubro:r,price:pr*100,cost:pr*60,stock:st,unit:'u',barcode:'779'+id,plu:'',menu:true,active:true,desc:'',featured:false,pres:[]});
      n('real1','Membrana 4 mm','m-asf',90000,100);n('real2','Cemento 50 kg','f-obr',15000,200);S.customers.push({id:'cli1',num:1,name:'Corralón Real',last:'',birth:'',wa:'',dni:'',cards:[],cardSecrets:{},consent:{},ts:now(),status:'activo',limit:0,secret:'s'.repeat(20),notes:'',channel:'mayorista',taxid:'',term:0,zone:'',seller:''});save();}""")
    chk(e("dpQty('real1','urq')")==100,'lo que carga la casa central entra en su stock');x=e("JSON.stringify(dpSend('urq','veg',[{pid:'real1',qty:30},{pid:'real2',qty:150}],''))");e("dpReceive(S.tdep[0].id,{},'')");chk(e("[dpQty('real1','urq'),dpQty('real1','veg'),dpQty('real2','urq'),dpQty('real2','veg')].join()")=='70,30,50,150',f"traslado a La Vega {x[:60] if 'err' in x else ''}")
    abrir="(reg)=>{const r=regOf(reg);S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0,regId:r.id,regName:r.name,branchId:r.branchId});S.tenant.regId=reg;cjSet(S.sessions[S.sessions.length-1].id);save();return openSess().branchId}"
    cola(a);G={}
    for k in R:
        g=equipo(k,*((390,820) if k in('prev','rep') else (1366,850)));g.click('[data-mode=unirme]');g.wait_for_timeout(300);g.fill('#cl-fn',R[k][0]);g.fill('#cl-fa','Prueba');g.fill('#cl-em',k+'@prueba.test');g.fill('#cl-pw','Clave-Larga-'+k);g.fill('#cl-co',cod[k]);g.click('#cl-go')
        try:g.wait_for_selector('#panel:not([hidden])',timeout=25000)
        except Exception:print(k,g.inner_text('#login')[-500:])
        g.wait_for_timeout(1800);cola(g);G[k]=g
        chk(g.evaluate("[user.role,S.products.filter(p=>!p.vbrSvc).length,S.branches.length,S.users.length>=1,dpQty('real1','urq'),dpQty('real1','veg')].join()")==f'{R[k][1]},2,2,true,70,30',f"{R[k][0]} ({R[k][1]}) entra y ve lo mismo "+g.evaluate("[user.role,S.products.filter(p=>!p.vbrSvc).length,S.branches.length,S.users.length,dpQty('real1','urq'),dpQty('real1','veg')].join()"))
        g.screenshot(path=f'/tmp/nub_{k}.png')
    cj=[a.evaluate("S.tenant.caja")]+[G[k].evaluate("S.tenant.caja") for k in R];chk(len(set(map(int,cj)))==6,f'cada equipo con su número {cj}')
    e("VB_EQUIPO_NUBE()");a.wait_for_timeout(900);chk(e("pvSellers().map(u=>u.name).join()").count('Pablo')==1 and e("S.users.every(u=>!u.pin)"),'el dueño ve a Pablo como preventista, sin claves: '+e("pvSellers().map(u=>u.name).join()"))
    sup0=G['sup'].evaluate("dpSend('urq','veg',[{pid:'real1',qty:1}],'').err||'pasó'");chk('Sólo el Dueño' in sup0 and G['dep'].evaluate("!!dpSend('urq','veg',[{pid:'real1',qty:1}],'').err"),'stock entre sucursales: sólo el Dueño (Supervisor y Depósito no)')
    e("()=>{S.roles.supervisor.push('mover_suc');save()}");cola(a);cola(G['sup']);chk(G['sup'].evaluate("can('mover_suc')"),'el Dueño puede habilitárselo al Supervisor');e("()=>{S.roles.supervisor=S.roles.supervisor.filter(x=>x!=='mover_suc');save()}");cola(a);cola(G['sup'])
    # 4 · dos sucursales venden a la vez, sin verse
    sup,vta,prev,dep=G['sup'],G['vta'],G['prev'],G['dep']
    chk(vta.evaluate(abrir,'r1')=='urq' and sup.evaluate(abrir,'r2')=='veg','Marta abre la caja de Urquiza y Sofía la de La Vega')
    ven="""([id,q])=>{const p=prod(id);pos.lines=[];pos.lines.push({pid:p.id,name:p.name,rubro:p.rubro,qty:q,price:p.price,cost:p.cost,list:p.price,disc:0,unit:'u'});const r=commitSale('efectivo',false,'local',pos.lines,{recv:0});pos.lines=[];document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());return r&&(r.err||(r.sale&&r.sale.n))}"""
    n1=vta.evaluate(ven,['real1',5]);n2=sup.evaluate(ven,['real1',3]);n3=sup.evaluate(ven,['real2',10]);print('tickets',n1,n2,n3);dos(vta,sup,vta,a)
    q="[prod('real1').stock,dpQty('real1','urq'),dpQty('real1','veg'),prod('real2').stock,dpQty('real2','urq'),dpQty('real2','veg')].join()"
    for g,n in((a,'dueño'),(vta,'Urquiza'),(sup,'La Vega')):v=g.evaluate(q);chk(v=='92,65,27,190,50,140',f'{n}: cada venta descuenta de su sucursal {v}')
    chk(n1!=n2 and n1 and n2,'tickets con números distintos')
    # plata entre sucursales: el Dueño, con las dos cajas abiertas
    ap="r=>{const g=regOf(r);S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:5000000,closedAt:0,regId:r,regName:g.name,branchId:g.branchId});save()}"
    e(ap,'rp');e(ap,'rpv');rz=e("xfReasons('rp','rpv',1000000).join()");chk('sucursales distintas' in rz and e("xfCan()"),'plata entre sucursales: pide la autorización del Dueño ('+rz+')')
    e("go('cajasx')");a.wait_for_timeout(700);a.click('[data-act=xfer]');a.wait_for_timeout(700);a.screenshot(path='/tmp/nub_x.png')
    a.keyboard.press('Escape');e("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())")
    # 5 · corte de internet en las dos a la vez
    curl('/__caer?1');vta.evaluate(ven,['real1',2]);vta.evaluate(ven,['real1',1]);sup.evaluate(ven,['real1',4]);cola(vta);cola(sup);chk('Sin conexión' in vta.inner_text('#cloudtag') if vta.query_selector('#cloudtag') else False,'avisa «Sin conexión» y sigue vendiendo')
    curl('/__caer?0');dos(vta,sup,vta,a);vs=[g.evaluate(q) for g in(a,vta,sup)];chk(vs==['85,62,23,190,50,140']*3,f'al volver internet se junta todo {vs}')
    # 6 · pedidos del preventista y del dueño al mismo tiempo
    ped="()=>{const r=vbOrderCreate({cust:'cli1',items:[{pid:'real1',qty:2}],src:'preventa'});return r.err||r.o.n}"
    p1=prev.evaluate(ped);p2=a.evaluate(ped);dos(prev,a,dep);chk(p1!=p2 and p1.startswith('PV-') and p2.startswith('PV-'),f'pedidos sin número repetido {p1} {p2}');chk(dep.evaluate("(S.sordr||[]).length")==2,'el depósito ve los dos pedidos')
    r=dep.evaluate("()=>{const o=S.sordr[0];const k=vbPick(o.id,{real1:2});if(k.err)return k.err;const m=vbRemito(o.id,{real1:2});return m.err||m.r.n}");cola(dep);cola(a);chk(re.match(r'R-000\d-0{7}1$',str(r)) and a.evaluate("S.remitos.length")==1,f'el depósito arma y hace el remito {r}')
    # 7 · nada inventado
    for g in(vta,sup):g.evaluate("go('inicio')")
    vta.wait_for_timeout(9000);z=vta.evaluate("({m:S.movs.length,v:S.sales.length,d:S.sales.filter(s=>s.demo).length,f:!!document.getElementById('vbc-fab'),t:document.body.innerText.includes('Transferencia aprobada'),c:S.closures.length})")
    chk(z=={'m':0,'v':6,'d':0,'f':False,'t':False,'c':0},f'sin ventas, movimientos ni avisos simulados {z}')
    # 8 · versión nueva y reingreso: no se pierde nada
    a.evaluate("()=>{const L=JSON.stringify(Object.keys(localStorage));window.__k=L}");a.goto(B+'/?nueva=1#acceso');a.wait_for_timeout(3000);a.fill('#cl-em','dueno@prueba.test');a.fill('#cl-pw','mala-clave-1');a.click('#cl-go');a.wait_for_timeout(1500);chk('incorrect' in a.inner_text('#login'),'clave equivocada: no entra')
    a.fill('#cl-pw','Clave-Larga-Dueno');a.click('#cl-go');a.wait_for_selector('#panel:not([hidden])',timeout=20000);a.wait_for_timeout(2500);chk(a.evaluate(q)=='85,62,23,190,50,140' and a.evaluate("S.sales.length")==6,'al volver a entrar está todo '+a.evaluate(q))
    a.wait_for_timeout(36000)  # más de 30 s: la computadora nueva no puede apoyarse en la relectura de lo reciente
    n=equipo('equipo nuevo');n.fill('#cl-em','dueno@prueba.test');n.fill('#cl-pw','Clave-Larga-Dueno');n.click('#cl-go');n.wait_for_selector('#panel:not([hidden])',timeout=20000);n.wait_for_timeout(3000);cola(n);chk(n.evaluate('[S.sordr.length,S.remitos.length,S.tdep.length].join()')=='2,1,1','y también pedidos, remitos y traslados viejos');chk(n.evaluate(q)=='85,62,23,190,50,140' and n.evaluate("custById('cli1').name")=='Corralón Real','una computadora nueva baja todo '+n.evaluate(q))
    p3=n.evaluate(ped);chk(p3 not in(p1,p2),f'y sigue la numeración {p3}')
    # 8b · lista del proveedor con nube: 600 artículos llegan a los demás equipos
    z=a.evaluate("()=>{const D=[];for(let i=0;i<600;i++)D.push(['P'+i,'Artículo de lista '+i,String(1000+i)]);const M={code:0,desc:1,cost:2,ean:-1,rub:-1},o={sup:'n:prov',supN:'Prov',iva:'0',desc:'',cur:'ars',pv:'margen',pct:40,rd:0,rub:'m-asf',nuevos:true};const r=LPROV.aplicar(LPROV.evaluar(D,M,o,false),o,new Set(),new Set(),'x.xlsx');return r.err||r.nu}");dos(a,sup)
    chk(z==600 and sup.evaluate("[S.products.filter(p=>!p.vbrSvc).length,(S.products.find(p=>(p.cprov||[]).some(c=>c.c==='P599'))||{}).cost].join()")=='602,159900',f'la lista cargada llega a los otros equipos ({z})')
    # 9 · privacidad y permisos en el servidor
    d=sql("select string_agg(datos::text,' ') from public.registros where coleccion in ('clientes','pedv')");chk('Corralón Real' not in d and '__pii' in d,'los datos del cliente viajan cifrados')
    chk(prev.evaluate("can('config')||can('void')||can('view_cost')")==False and dep.evaluate("can('config')")==False,'preventista y depósito sin permisos de dueño')
    rj={k:g.evaluate("cl.rejects.map(r=>r.key.split('|')[0]+' '+r.m)") for k,g in list(G.items())+[('dueño',a),('nuevo',n)]};chk(not any(rj.values()),f'el servidor no rechazó nada {({k:v[:4] for k,v in rj.items() if v})}')
    F=a.evaluate("async()=>{const o=[];for(const k of ['inicio','vender','caja','cajasx','inventario','depositos','clientes','control','cierres','listas','proveedores','pedidosv','preventa','reparto','config','roles','modulos','menuadmin','nube','asistencia','perifericos']){if(!SCREENS[k])continue;go(k);await new Promise(r=>setTimeout(r,450));if(curScreen!==k)o.push(k+'→'+curScreen);if(/\\b(demo|datos de ejemplo)\\b/i.test(document.getElementById('view').innerText))o.push(k+': '+(document.getElementById('view').innerText.match(/.{0,40}\\b(demo|datos de ejemplo)\\b.{0,40}/i)||[''])[0])}return o}");chk(not F,f'todas las pantallas abren y ninguna habla de demo {F}')
    for k,g in G.items():chk(g.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),k+': sin desborde')
    b.close()
se=json.loads(curl('/__errs') or '[]');chk(not se,f'servidor sin errores {se[:4]}');chk(not errs,f'sin errores en pantalla {errs[:4]}');print(sum(res),'/',len(res))
