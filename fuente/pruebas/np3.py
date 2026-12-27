# V29.5 · Todas las demos y clientes: producto, remito por caja, precios e IVA. Uso: python3 pruebas/np3.py <mapa> <demos> <clientes>
import sys,threading,http.server,os,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/',**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
D=[l.split()[0] for l in open(sys.argv[1])];mal=0;SOLO=sys.argv[4:]
JS="""async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),R={},lim=()=>document.querySelectorAll('#vbr-ov,.vbr,#modal-root .ov').forEach(e=>e.remove());
 const set=(s,v,ev='input')=>{const e=typeof s==='string'?q(s):s;if(!e)throw Error('falta '+s);e.value=v;e.dispatchEvent(new Event(ev,{bubbles:true}));if(ev==='input')e.dispatchEvent(new Event('change',{bubbles:true}));};
 const ok=()=>[...document.querySelectorAll('#modal-root .mf [data-m=ok]')].pop().click();
 lim();user=S.users&&S.users.find(u=>u.role==='admin')||{name:'Dueño',role:'admin'};route();await z(300);lim();
 R.menu=!!(SCREENS.proveedores&&(!SCREENS.proveedores.show||SCREENS.proveedores.show()));R.inv=!!(SCREENS.inventario&&(!SCREENS.inventario.show||SCREENS.inventario.show()));
 go('inventario');await z(900);lim();R.scr=curScreen;const ph=S.products.find(p=>!p.archived&&p.unit==='u'&&p.price>0&&!isKit(p));const a0=JSON.stringify([ph.price,ph.cost,ph.stock,ph.vars||0]);
 A.pedit({dataset:{id:ph.id}});await z(300);R.np=!!q('.dlg.np');R.ovf=(m=>m?m.scrollWidth-m.clientWidth:-1)(q('.dlg.np .mb'));ok();await z(300);R.err1=(q('#modal-root .merr')||{}).textContent||'';lim();R.igual=JSON.stringify([ph.price,ph.cost,ph.stock,ph.vars||0])===a0;
 cmpArr('suppliers');cmpArr('receipts');cmpArr('pOrders');cmpArr('supLedger');S.suppliers.push({id:'pvx',razon:'Proveedor Prueba',cuit:'30712345671',iva:'Responsable Inscripto',saldo:0,activo:true});
 A.pedit({dataset:{id:''}});await z(300);set('#pm-n','Zz prueba');set('#pm-r',S.rubros.find(r=>r.kind==='rubro').id);R.sec=!!q('#np-pr');if(R.sec){set('#np-pr','pvx');set('#np-sk','ZZ-1');set('#np-cl','Caja');set('#np-fa','6');set('#np-mi','3');}if(q('#np-iv'))set('#np-iv','10.5');if(q('#pm-c'))set('#pm-c','2300');set('#pm-f','3500');if(q('#pm-st'))set('#pm-st','4');await z(150);ok();await z(500);R.err2=(q('#modal-root .merr')||{}).textContent||'';lim();
 const p=S.products.find(x=>x.name==='Zz prueba');R.alta=p&&[p.price,p.cost,p.stock,p.bulto,p.iva,p.sku].join();if(!p)return R;R.iva=JSON.stringify(ivaIt(p.id));
 cmpS.tab='remito';go('proveedores');await z(700);lim();R.scr2=curScreen;if(curScreen==='proveedores'){cmpNewRemito('pvx');cmpRepaint();await z(250);set('[data-cr=nro]','0001-77');set('#rc-0-p','ZZ-1');await z(200);set('#rc-0-q','2');set('#rc-0-c','15000');R.dsb=document.documentElement.scrollWidth-innerWidth;
  A.cmpRemitoGo();await z(300);if(crS.err)R.e3=crS.err;else{ok();await z(900);lim();R.rem=[p.stock,p.cost,p.price].join();const i=q('.rvp-r[data-pid="'+p.id+'"] .rvp-i');R.sug=i&&i.value;const b=q('[data-act=rvpAplicar],[data-act=pvAplicar]');b&&b.click();await z(300);R.pr=p.price;}}
 return R;}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for k in D:
        if SOLO and k not in SOLO:continue
        for w in(1366,390):
            errs=[];cx=b.new_context(viewport={'width':w,'height':820},service_workers='block');pg=cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and 'producto:' in m.text and errs.append(m.text[:200]))
            cx.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
            base=sys.argv[3] if os.path.isdir(sys.argv[3]+'/'+k) else sys.argv[2]
            pg.goto(f'http://127.0.0.1:{sv.server_port}{base}/{k}/index.html',wait_until='domcontentloaded');pg.wait_for_timeout(1800)
            try:r=pg.evaluate(JS)
            except Exception as e:r={'X':str(e)[:300]}
            ok=not errs and r.get('np') and r.get('ovf',9)<=1 and r.get('igual') and not r.get('err1') and r.get('alta')=='350000,230000,4,6,10.5,ZZ-1' and r.get('iva')=='{"iva":10.5}' and(r.get('scr2')!='proveedores' or(r.get('rem')=='16,250000,350000' and r.get('pr')==380000 and r.get('dsb',9)<=1))
            mal+=not ok;print('OK  ' if ok else 'MAL ',k,w,'' if ok and r['scr2']=='proveedores' else r,errs[:2],flush=True)
            try:pg.evaluate("document.querySelectorAll('#modal-root .ov').forEach(e=>e.remove());A.pedit({dataset:{id:(S.products.find(x=>x.name==='Zz prueba')||{}).id||''}})");pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/n3_{k}_{w}.png')
            except Exception as e:print('  foto',str(e)[:100])
            cx.close()
    b.close()
print('mal:',mal);sys.exit(mal>0)
