# 2/1/2027 · Calculador de eventos: unidades por envase, botella grande, hielo y corrección única de las reglas ya guardadas. Datos ficticios con nombres reales del menú.
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1];res=[];E=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
SEED='''()=>{const P0=S.products.find(p=>p.active&&p.unit==='u'&&p.price>0),mk=(id,name,price,menu,stock=50)=>{const o=Object.assign({},P0,{id,name,sub:'',price:price*100,cost:price*60,menu,active:true,archived:false,barcode:''});delete o.combo;delete o.pres;o.stock=stock;return o};
 S.products=[mk('piz','PIZZA PARA HORNEAR MUZARELLA X 1',6000,true),mk('lat','LATA COCA COLA 354 MLT',2500,true),mk('ton','CUNNINGTON AGUA TONICA 2.25LT',3000,true),mk('ret','COCA COLA 2.5 LT RETORNABLE',4500,true),mk('s1','SECCO ETIQUETA NEGRA 3 LTS',3000,true),mk('s2','SECCO LIMON INTENSO 3 LTS',3000,true),
 mk('pac','CERVEZA PACENA 430 MLT - 2 X $ 7.500',4000,true),mk('cor','PROMO CORONA 710 2 X $ 11,000',11000,true),mk('bal','BALBO TINTO CAJA 6 UND',21000,true),mk('fer','Fernet 1882 + Coca-Cola 750 ml + 3 lt',16000,true),mk('h1','HIELO 1 KG',2000,false),mk('h3','HIELO 3 KG',3000,false,1965),mk('hp','HIELO PROMO 3KG + 2000',2000,false),mk('vh','VASO CON HIELO 335 ML C/SORBETE',1000,true)];
 const c=S.cfg.ev={on:true,pub:true,margen:10};evCfg();c.items=evDefItems();const L=(k,pid,pp,mult=1)=>Object.assign(c.items.find(x=>x.k===k),{pid,pp,mult});
 L('e1','piz',0.375);L('e9','lat',1.695);L('e10','ton',0.156);L('e11','pac',1.105);L('e12','bal',0.333);L('e13','fer',0.12);}'''
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=b.new_context(viewport={'width':1300,'height':900}).new_page();p.on('pageerror',lambda e:E.append(str(e)[:200]));ev=p.evaluate
    p.goto(U+'#acceso');p.wait_for_timeout(1200);ev("(()=>{const u=document.querySelector('#lu');u.selectedIndex=0;document.querySelector('#lp').value='1234';document.querySelector('[data-act=login]').click()})()");p.wait_for_timeout(800)
    T="(n,pr)=>evMultiplo(' '+n.toLowerCase()+' ',pr*100)"
    for n,pr,q in (('CERVEZA PACENA 430 MLT - 2 X $ 7.500',4000,1),('PROMO CORONA 710 2 X $ 11,000',11000,2),('PROMO DR LEMON 1 LT  2 X 7000',7000,2),('PROMO VINO COLON FRUTOS ROJOS - 2 X $ 18,000',10000,1),('BALBO TINTO CAJA 6 UND',21000,6),('PROMO VINO TORO 1 LT X 3 UND.',8000,3),('SIX PACK BRUL 6 LT',28000,6),('TARTA ACELGA X1 UND',8000,1),('AGUA MARINARO 2.25 LT FARDO X10',21000,10),('SECCO 3 LTS MANZANA',3000,1)):
        g=ev('([n,pr])=>('+T+')(n,pr)',[n,pr]);chk(g==q,f'{n} a $ {pr}: trae {g}')
    ev(SEED);calc="()=>{EVI={ad:20,ni:0,veg:0,tacc:0,dur:'5',tipo:'picada',margen:'',sel:null};EVQ={};return Object.fromEntries(evRun().lines.map(l=>[l.k,[l.nom,l.qty,l.sub/100]]))}"
    a=ev(calc);print('ANTES',a,sum(x[2] for x in a.values()));n=ev("evRepara()");d=ev(calc);print('AHORA',d,sum(x[2] for x in d.values()))
    chk(n==5,f'corrige 5 ítems ({n})');chk('ETIQUETA NEGRA' in d['e9'][0] and d['e9'][1]<=8,f'gaseosa grande no retornable: {d["e9"]}');chk('LIMON' in d['e10'][0],f'segundo sabor en lugar de tónica: {d["e10"]}')
    chk(a['e12'][1]>=4*d['e12'][1] and d['e12'][1]<=2,f'vino: {a["e12"][1]} cajas → {d["e12"][1]}');chk(d['e11'][1]>a['e11'][1]*1.8,f'cerveza: {a["e11"][1]} → {d["e11"][1]} latas')
    chk(d.get('e14',[''])[0]=='HIELO 3 KG' and d['e14'][1]>=2,f'hielo en bolsa de 3 kg: {d.get("e14")}');chk(ev("prod('h3').menu===true&&!prod('hp').menu&&!prod('h1').menu"),'sólo publica la bolsa elegida')
    chk(ev("evRepara()")==0,'corre una sola vez');chk(ev("S.audit.some(x=>/corrección automática/.test(x.detail||''))"),'queda en la auditoría')
    ev(SEED);ev("()=>{const c=S.cfg.ev;c.items.find(x=>x.k==='e9').pp=0.9;c.items.find(x=>x.k==='e12').pp=0.1}");ev("evRepara()");chk(ev("(()=>{const c=S.cfg.ev;return c.items.find(x=>x.k==='e9').pid==='lat'&&c.items.find(x=>x.k==='e9').pp===0.9&&c.items.find(x=>x.k==='e12').pp===0.1})()"),'lo que el dueño cambió a mano no se toca')
    ev(SEED);ev("()=>{const c=S.cfg.ev;c.items=evDefItems();prod('h3').menu=true;evAutoLink(c)}");z=ev("()=>Object.fromEntries(S.cfg.ev.items.filter(x=>x.pid).map(x=>[x.k,x.pid]))");chk(z.get('e9')=='s1' and z.get('e10')is None and z.get('e14')=='h3','«Configurar automático» elige botella grande, no toma tónica como agua y suma el hielo: '+str(z))
    chk(ev("evPublic().items.some(x=>x.hielo)"),'el hielo sale en el menú público');chk(not E,'sin errores '+str(E[:2]));b.close()
print(sum(res),'OK /',len(res)-sum(res),'FALLAN');sys.exit(not all(res))
