# Velocidad con los volúmenes reales de Almacén RAVE (53.000 registros ficticios, nube simulada) y que nada cambie en lo que se guarda y sube.
# Uso: python3 pruebas/vel1.py <index armado 'cliente' con nube> [index anterior] [segundos de espera por pedido]
import sys,json,time,re
from playwright.sync_api import sync_playwright
SRC=sys.argv[1];VIEJA=sys.argv[2] if len(sys.argv)>2 else '';LAT=float(sys.argv[3]) if len(sys.argv)>3 else 0
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
CID='54bcdbb3-efc8-46a1-a460-000000000001';UID='11111111-efc8-46a1-a460-000000000001'
K={'rec':None};N=[];SUB=[]
html=open(SRC,encoding='utf8').read()
SEED=r'''async([CID,UID])=>{const T=Date.now(),D=86400000,rs=n=>{let s='';while(s.length<n)s+=Math.random().toString(36).slice(2);return s.slice(0,n)};
 cl.comercio={id:CID,nombre:'RAVE',slug:'almacen-rave'};cl.uid=UID;cl.email='a@a.com';cl.rol='admin';cl.nombre='Nico';
 const raw=rnd(32);cl.dekRaw=raw;cl.dek=await dekKey(raw);cl.dekWrap=await wrapDek(raw,'ClaveLarga123');
 S=DEF();S.users=[];S.customers=[];user={id:UID,name:'Nico',role:'admin'};
 if(typeof vb30Enable==='function')vb30Enable();if(typeof vb31Enable==='function')vb31Enable();if(typeof vb34Enable==='function')vb34Enable();if(typeof vb36Enable==='function')vb36Enable();if(typeof vb38Enable==='function')vb38Enable();
 const P0=S.products.find(p=>p.active)||{};const R=S.rubros.filter(r=>r.kind==='rubro').map(r=>r.id);S.products=[];
 for(let i=0;i<3925;i++){const o=Object.assign({},P0,{id:'mp'+i+rs(6),name:'PRODUCTO '+i+' '+rs(8),sub:'',rubro:R[i%R.length]||P0.rubro,price:100000+i*100,cost:60000+i*50,stock:20,barcode:'779'+String(1000000000+i),menu:i<81,active:true,combo:undefined,pres:[]});delete o.img;if(i<900){o.img='data:image/webp;base64,'+btoa(rs(15000)).slice(0,20000);o.imgTs=T}S.products.push(o)}
 S.sales=[];for(let i=0;i<8587;i++){const L=[];for(let j=0;j<1+i%4;j++){const p=S.products[(i*7+j*13)%3925];L.push({pid:p.id,name:p.name,rubro:p.rubro,qty:1,price:p.price,cost:p.cost,list:p.price,disc:0,unit:'u'})}const t=L.reduce((a,l)=>a+l.price,0);S.sales.push({id:'sv'+i+rs(6),n:'0001-'+String(i).padStart(6,'0'),ts:T-(8587-i)*900000,total:t,sub:t,disc:0,method:i%3?'efectivo':'transferencia',status:'ok',user:'Nico',caja:'1',sess:'ss'+(i%184),channel:'local',items:L,lines:L,recv:0})}
 S.movs=[];for(let i=0;i<2300;i++)S.movs.push({id:'mv'+i+rs(6),ts:T-i*3e6,type:i%2?'egreso':'ingreso',amount:10000,reason:'mov '+i,user:'Nico',sess:'ss'+(i%184),caja:'1'});
 S.sessions=[];for(let i=0;i<184;i++)S.sessions.push({id:'ss'+i,caja:'1',openedBy:'Nico',openedAt:T-(185-i)*D/1.5,opening:100000,closedAt:i<183?T-(184-i)*D/1.5:0});
 const big={dstk:19494,asiento:9016,plog:4979,lblq:1775,cmsg:1429,conv:113};for(const[c,n]of Object.entries(big)){const col=BYC[c];if(!col){console.log('SIN '+c);continue}const A=S[col.key]=[];for(let i=0;i<n;i++){const p=S.products[i%3925];
   A.push(c==='dstk'?{id:p.id+'~u'+(i/3925|0),pid:p.id,loc:'u'+(i/3925|0),stock:4,ts:T}:c==='asiento'?{id:'as'+i+rs(6),ts:T-i*6e5,n:i+1,ref:'sv'+i,desc:'Venta '+i,lines:[{c:'1.1.01',d:100000,h:0},{c:'4.1.01',d:0,h:100000},{c:'5.1',d:60000,h:0},{c:'1.3',d:0,h:60000}]}:c==='plog'?{id:'pl'+i+rs(6),ts:T-i*6e5,pid:p.id,old:1000,nw:1200,user:'Nico'}:c==='lblq'?{id:'lb'+i,pid:p.id,qty:1,ts:T}:c==='conv'?{id:'cv'+i,k:rs(12),name:'C'+i,wa:'387',lastTxt:'hola',ts:T-i*1e6,ch:'wa'}:{id:'cm'+i+rs(5),conv:'cv'+(i%113),text:'mensaje '+rs(60),ts:T-i*1e5,dir:'in'})}}
 let prev='GENESIS';S.audit=[];for(let i=0;i<1445;i++){const e={id:'au'+i+rs(5),ts:T-(1445-i)*6e4,user:'Nico',action:'VENTA',detail:'venta '+i,prev};e.hash=sha256(prev+'|'+e.ts+'|'+e.user+'|'+e.action+'|'+e.detail);prev=e.hash;S.audit.push(e)}
 S.auditX=[];for(let i=0;i<6000;i++)S.auditX.push({id:'ax'+i,ts:T-i*6e4,user:'Juan',action:'VENTA',detail:'venta '+i,prev:'',hash:rs(64),dev:'dotro'});
 cl.ready=true;cl.fp={};cl.base={};for(const p of S.products)cl.base[p.id]=p.stock;for(const it of collectAll())cl.fp[it.c+'|'+it.id]=cyrb(canon(it.w));
 cl.cursor=new Date().toISOString();cl.lastOk=T;cl.ses=null;S.tenant.caja='1';await cloudMetaSave();await cloudPersistNow();return{n:Object.keys(cl.fp).length,mb:Math.round(JSON.stringify(S).length/1e6),rec:cl.dekWrap}}'''
def srv(r):
    u=r.request.url.split('.co')[1];N.append(u.split('?')[0]);b='{}'
    if r.request.method=='OPTIONS':return r.fulfill(status=200,headers=H,body='')
    time.sleep(LAT)
    if '/token' in u:b=json.dumps({'access_token':'x','refresh_token':'y','expires_in':3600,'user':{'id':UID,'email':'a@a.com'}})
    elif '/miembros' in u:b=json.dumps([{'rol':'admin','nombre':'Nico','comercio_id':CID,'comercios':{'id':CID,'nombre':'RAVE','slug':'almacen-rave'}}])
    elif '/llaves_rec' in u:b='[]'
    elif '/llaves' in u:b=json.dumps([dict(K['rec'],temporal=False)])
    elif 'rpc/bajar' in u:b='[]'
    elif 'rpc/sincronizar' in u:SUB.extend(r.request.post_data_json['p_cambios']);b='{"rechazos":[]}'
    elif 'rpc/registrar_caja' in u:b='true'
    elif 'rpc/vb_version' in u:b='56'
    elif 'rpc/publicar_menu' in u:b='{"ok":true,"version":5}'
    elif 'rpc/' in u:b='null'
    elif '/rest/v1/' in u:b='[]'
    r.fulfill(status=200,content_type='application/json',body=b,headers=H)
res=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);cx=b.new_context(viewport={'width':1440,'height':850});ARCH={'h':html}
    cx.route('https://*.supabase.co/**',srv);cx.route('https://fonts.*/**',lambda r:r.abort())
    cx.route('http://localhost:9/**',lambda r:r.fulfill(status=200,content_type='text/html',body=ARCH['h']) if r.request.url.split('?')[0].split('#')[0].endswith('/') else r.fulfill(status=404,body=''))
    p=cx.new_page();E=[];p.on('pageerror',lambda e:E.append(str(e)[:200]))
    def abrir():
        try:p.evaluate("cl.ready=false;clearInterval(cl.timer)")
        except Exception:pass
        p.goto('about:blank');p.goto('http://localhost:9/#acceso');p.wait_for_timeout(2500)
    def entrar():
        p.evaluate("()=>{const e=document.querySelector('#cl-em');e&&(e.value='a@a.com')}");p.fill('#cl-pw','ClaveLarga123');t=time.time();p.click('#cl-go');p.wait_for_selector('#panel:not([hidden])',timeout=240000);p.evaluate("new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))");return time.time()-t
    p.goto('http://localhost:9/#acceso');p.wait_for_timeout(2500);r=p.evaluate(SEED,[CID,UID]);K['rec']=r['rec'];print('registros',r['n'],'MB',r['mb'])
    abrir();t=entrar();chk(t<8,f'ingreso con {r["n"]} registros: {t:.1f} s (con {int(LAT*1000)} ms de espera por pedido)');p.wait_for_timeout(6000)
    chk(len(SUB)<12,f'al entrar no vuelve a subir lo que ya estaba ({len(SUB)}: {sorted(set(x["c"] for x in SUB))})');SUB.clear()
    dif="()=>{let d=0,n=0;for(const col of COLS)for(const it of S[col.key]||[]){n++;if(huellaDe(col,it)!==cyrb(canon(wireDe(col,it))))d++;}return [n,d]}"
    z=p.evaluate(dif);chk(z[1]==0 and z[0]>40000,f'la huella recordada es igual a la de siempre en {z[0]} registros')
    p.evaluate("async()=>{for(let i=0;i<60;i++){if(!cl.busy&&pendingCount()===0)return;if(!cl.busy)await cloudSync(true);await new Promise(r=>setTimeout(r,300))}}");SUB.clear()
    n=p.evaluate("""()=>{const a=S.products[10],b=S.products[11],c=S.products[2000];a.price+=100;b.img='data:image/webp;base64,OTRA'+b.img.slice(30);c.name+=' X';S.products[12].stock-=3;S.sales[5].note='nota';S.sales[6].items[0].qty=2;delete S.products[13].img;S.movs[3].reason='otro';S.customers.push({id:'cz1',num:9,name:'Ana',last:'P',cards:[],cardSecrets:{},consent:{},ts:now(),status:'activo',secret:'s'.repeat(20)});return pendingCount()}""")
    chk(n==8,f'detecta los 8 cambios, también dentro de un renglón y en fotos; el stock va aparte ({n})');z=p.evaluate(dif);chk(z[1]==0,'después de los cambios la huella sigue exacta')
    p.evaluate("save()");p.wait_for_timeout(7000);c=sorted(x['c'] for x in SUB if x['c']!='cfg');chk(c==sorted(['prod','prod','prod','prod','ventas','ventas','movs','clientes','smov']),f'sube sólo eso {c}')
    m=[x for x in SUB if x['c']=='smov'];chk(m and m[0]['d']['d']==-3,'el stock viaja como movimiento');chk('Ana' not in json.dumps([x for x in SUB if x['c']=='clientes']),'los datos del cliente viajan cifrados');chk(p.evaluate("pendingCount()")==0 and 'por subir' not in p.inner_text('#cloudtag'),'queda al día');SUB.clear()
    chk(p.evaluate("prod(S.products[3000].id)===S.products[3000]&&prod('nada')===undefined"),'busca bien el producto')
    chk(p.evaluate("()=>{const x=S.products[0],y=S.products[500];S.products.splice(500,1);const a=prod(y.id);S.products.unshift(y);const r=a===undefined&&prod(y.id)===y&&prod(x.id)===x&&prod(S.products[3900].id)===S.products[3900];S.products.shift();S.products.splice(500,0,y);return r&&prod(y.id)===y}"),'aunque se agreguen, quiten o muevan productos')
    chk(p.evaluate("()=>{let m=0;for(let i=0;i<4000;i++){const t=1700000000000+i*7919*4321;if(dkey(t)!==fDay.format(t))m++}return m===0&&dkey(1767236399999)===fDay.format(1767236399999)&&dkey(1767236400000)===fDay.format(1767236400000)}"),'las fechas dan el mismo día, también a medianoche')
    # venta real y corte
    v=p.evaluate("""()=>{const c=S.registers&&S.registers[0];S.sessions.forEach(s=>{if(!s.closedAt)s.closedAt=now()});const s={id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0};if(c){s.regId=c.id;s.regName=c.name;s.branchId=c.branchId;S.tenant.regId=c.id}S.sessions.push(s);if(typeof cjSet==='function')cjSet(s.id);save();const q=S.products[9],st=q.stock;pos.lines=[{pid:q.id,name:q.name,rubro:q.rubro,qty:2,price:q.price,cost:q.cost,list:q.price,disc:0,unit:'u'}];const t=performance.now();const r=commitSale('efectivo',false,'local',pos.lines,{recv:0});const ms=Math.round(performance.now()-t);pos.lines=[];return{ms,err:r&&r.err,id:r&&r.sale&&r.sale.id,d:st-q.stock}}""")
    chk(v.get('id') and v['d']==2 and v['ms']<150,f'una venta tarda {v["ms"]} ms y descuenta {v["d"]} {v.get("err") or ""}')
    p.wait_for_timeout(2400);g="S.sales.some(s=>s.id==='%s')"%v['id']
    abrir();entrar();chk(p.evaluate(g),'corte a los 2,4 s: la venta sigue al volver a entrar');p.wait_for_timeout(4000)
    chk(any(x['id']==v['id'] for x in SUB),'y la venta llegó a la nube')
    p.evaluate("audit('PRUEBA','antes de cerrar')");p.wait_for_timeout(5000)
    if VIEJA:
        ARCH['h']=open(VIEJA,encoding='utf8').read();SUB.clear();abrir();entrar();p.wait_for_timeout(3000);chk(p.evaluate(g) and p.evaluate("S.products.length")==3925 and len(SUB)<12,f'la versión anterior abre lo guardado por ésta, por si hay que volver ({len(SUB)})')
    chk(not E,'sin errores '+str(E[:3]));b.close()
print(f'{sum(res)} / {len(res)}')
