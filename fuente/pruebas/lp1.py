# Cargar la lista del proveedor (Excel y PDF). Uso: python3 pruebas/lp1.py <carpeta del armado>   Necesita: pip install reportlab openpyxl xlwt
import sys,os,random
from playwright.sync_api import sync_playwright
import openpyxl,xlwt
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
U='file://'+sys.argv[1]+'/index.html';T='/tmp/lp';os.makedirs(T,exist_ok=True);res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
ar=lambda v:f'{v:,.2f}'.replace(',','_').replace('.',',').replace('_','.')
random.seed(4);PAL='MEMBRANA ASFALTICA,PINTURA LATEX,SELLADOR ACRILICO,CINTA AUTOADHESIVA,TORNILLO AUTOPERFORANTE,CEMENTO PORTLAND,CHAPA ACANALADA,CLAVO PUNTA PARIS,DISCO DE CORTE,PEGAMENTO CERAMICO'.split(',')
L=[(f'{"ABCD"[i%4]}{1000+i}',f'{PAL[i%10]} {random.choice(["4 MM","20 L","X 100 U","3/4","10 M2"])} REF {i}',round(random.uniform(900,195000),2)) for i in range(160)]
# 1 xlsx: título, renglones de rubro, dos hojas iguales y una de condiciones
wb=openpyxl.Workbook();s=wb.active;s.title='Membranas';s.append(['ACME S.A. - LISTA DE PRECIOS DICIEMBRE 2026']);s.append([]);s.append(['Código','Descripción','U.M.','Precio público sugerido','Precio de costo'])
s.append(['','IMPERMEABILIZACION'])
for c,d,v in L[:80]:s.append([c,d,'un',v*2,v])
s.append(['X1','CONSULTAR PRECIO','un','','consultar']);t=wb.create_sheet('Ferretería');t.append(['Código','Descripción','U.M.','Precio público sugerido','Precio de costo']);[t.append([c,d,'un',v*2,v]) for c,d,v in L[80:]]
q=wb.create_sheet('Condiciones');q.append(['Pago a 30 días']);q.append(['Envíos los martes']);wb.save(T+'/a.xlsx')
# 2 xls viejo, 3000 filas
w=xlwt.Workbook();s=w.add_sheet('Lista');[s.write(0,i,h) for i,h in enumerate(['COD. ART.','DETALLE','NETO'])]
for i in range(3000):s.write(i+1,0,5000+i);s.write(i+1,1,f'Artículo de ferretería ñandú número {i} largo para ocupar lugar');s.write(i+1,2,round(100+i*1.37,2))
w.save(T+'/b.xls')
# 3 pdf de tabla, varias páginas, con títulos por hoja y rubros
c=canvas.Canvas(T+'/c.pdf',pagesize=A4)
def enc(y):c.setFont('Helvetica-Bold',9);c.drawString(40,y,'CODIGO');c.drawString(110,y,'DESCRIPCION');c.drawRightString(540,y,'PRECIO COSTO');c.setFont('Helvetica',9)
y=800;c.setFont('Helvetica-Bold',14);c.drawString(40,y,'DISTRIBUIDORA ACME - Lista 48 - Vigencia 30/12/2026');y-=30;enc(y);y-=16;c.drawString(110,y,'IMPERMEABILIZANTES');y-=14
for k,d,v in L:
    if y<50:c.drawString(280,25,'Hoja 1');c.showPage();y=800;enc(y);y-=16
    c.drawString(40,y,k);c.drawString(110,y,d);c.drawRightString(540,y,'$ '+ar(v));y-=13
c.save()
# 4 pdf a dos columnas, sin títulos, letra chica
c=canvas.Canvas(T+'/d.pdf',pagesize=A4);c.setFont('Helvetica',7)
for i,(k,d,v) in enumerate(L):
    x=30+(i//80)*285;y=800-(i%80)*9.3;c.drawString(x,y,k);c.drawString(x+38,y,d);c.drawRightString(x+260,y,ar(v))
c.save()
# 5 pdf escaneado (sólo un dibujo)
c=canvas.Canvas(T+'/e.pdf');c.rect(50,50,300,300,fill=1);c.save()
# 6 html disfrazado de xls y csv
open(T+'/f.xls','w',encoding='utf8').write('<table><tr><th>Artículo</th><th>Descripción</th><th>Costo c/IVA</th></tr>'+''.join(f'<tr><td>{k}</td><td>{d}</td><td>{ar(v)}</td></tr>' for k,d,v in L[:20])+'</table>')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    # 7 pdf hecho por un navegador (letras incrustadas, como Word o Excel «Guardar como PDF»)
    h=b.new_page();h.set_content('<style>body{font:11px Arial}td{padding:2px 6px;border-bottom:1px solid #ccc}td:last-child{text-align:right}</style><h2>Lista Mayorista</h2><table width=100%><tr><td><b>Cód.</b></td><td><b>Producto</b></td><td><b>Bulto</b></td><td><b>Lista</b></td></tr>'+''.join(f'<tr><td>{k}</td><td>{d}</td><td>{6+i%3}</td><td>{ar(v)}</td></tr>' for i,(k,d,v) in enumerate(L))+'</table>');h.pdf(path=T+'/g.pdf',format='A4');h.close()
    for W,H in((1366,900),(390,820)):
        cx=b.new_context(viewport={'width':W,'height':H});cx.route('**/*',lambda r:r.continue_() if r.request.url[:5] in('file:','data:','blob:') else r.abort());pg=cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:250]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        pg.goto(U+'#acceso');pg.wait_for_timeout(3000);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(2000);e=pg.evaluate
        e("()=>{const n=(id,nm,cost,price,x)=>S.products.push(Object.assign({id,name:nm,sub:'',grupo:'',rubro:'m-asf',price,cost,stock:5,unit:'u',barcode:'',plu:'',menu:false,active:true,desc:'',pres:[]},x));window.__n=S.products.length;}")
        e("([d0,d1,v0,v1])=>{const n=(id,nm,cost,price,x)=>S.products.push(Object.assign({id,name:nm,sub:'',grupo:'',rubro:'m-asf',price,cost,stock:5,unit:'u',barcode:'',plu:'',menu:false,active:true,desc:'',pres:[]},x));n('t0',d0,Math.round(v0*80),Math.round(v0*160),{pres:[{lv:'p',qty:10,unit:Math.round(v0*140),barcode:''}]});n('t1',d1,Math.round(v1*100),Math.round(v1*150));n('t2','Otra cosa distinta',500000,900000,{cprov:[{s:'n:acme',c:'C1002'}]});save();}",[L[0][1],L[1][1],L[0][2],L[1][2]])
        n0=e("S.products.length");e("go('inventario')");pg.wait_for_timeout(900)
        def sube(f,prov='ACME',es=9000):
            bt=pg.locator('[data-act=lpAbrir]').first
            if bt.is_visible():bt.click()
            else:e("A.lpAbrir()")
            pg.wait_for_selector('#lp-s');pg.fill('#lp-s',prov);pg.set_input_files('#lp-f',T+'/'+f)
            for _ in range(200):
                if e("()=>!!(document.querySelector('#lp-r .lp-k')||document.querySelector('#lp-e .errbox'))"):break
                pg.wait_for_timeout(200)
            pg.wait_for_timeout(300)
        cab=lambda k:e("k=>{const s=document.getElementById('lp-c-'+k);return s.selectedOptions[0].textContent}",k)
        cierra=lambda:(e("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"),pg.wait_for_timeout(200))
        # Excel
        sube('a.xlsx');t=pg.inner_text('.lp');chk('160 artículos leídos' in t and '2 hojas' in pg.inner_text('#lp-h'),f'{W} Excel: junta las dos hojas ({pg.inner_text(".lp-k")})')
        chk(cab('code').startswith('Código') and cab('desc').startswith('Descripción') and cab('cost').startswith('Precio de costo'),'reconoce código, descripción y costo (no el precio al público)')
        k=e("[...document.querySelectorAll('[data-lpt]')].map(x=>x.textContent).join(' | ')");chk(k=='Cambian de costo 1 | Nuevos 157 | Para revisar 1',k);chk('1 renglón sin precio' in t,'avisa el renglón sin precio')
        pg.screenshot(path=f'/tmp/lp_a_{W}.png');pg.click('.mf [data-m=ok]');pg.wait_for_timeout(300);chk('ganancia' in e("[...document.querySelectorAll('.merr')].map(x=>x.textContent).join('|')"),'pide la ganancia para los nuevos')
        pg.fill('#lp-pct','40');pg.select_option('#lp-rub','m-pin');pg.select_option('#lp-rd','100');pg.wait_for_timeout(700);pg.locator('[data-lpt=nu]').click();pg.locator('#lp-r').scroll_into_view_if_needed();pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/lp_b_{W}.png');chk(e("document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.dlg').scrollWidth<=document.querySelector('.dlg').clientWidth+1"),'sin desborde')
        chk('1 cambian y 157 nuevos' in pg.inner_text('.mf'),'botón dice qué va a hacer: '+pg.inner_text('.mf [data-m=ok]'));pg.click('.mf [data-m=ok]');pg.wait_for_timeout(900);pg.screenshot(path=f'/tmp/lp_c_{W}.png')
        c0=round(L[0][2]*100);z=e("[prod('t0').cost,prod('t0').price,prod('t0').pres[0].unit,prod('t2').cost,S.products.length]");esp=round(c0*round(L[0][2]*160)/round(L[0][2]*80)/10000)*10000;chk(z[0]==c0 and abs(z[1]-esp)<=10000 and z[3]==500000 and z[4]==n0+157,f'costo nuevo, venta con la misma ganancia, lo dudoso no se toca {z}')
        x=e("()=>{const p=S.products.find(p=>(p.cprov||[]).some(c=>c.c==='A1040'));return[p.name,p.cost,p.price,p.stock,p.menu,p.rubro,p.cprov[0].s]}");chk(x[0]==L[40][1] and x[1]==round(L[40][2]*100) and x[2]%10000==0 and x[3:]==[0,False,'m-pin','n:acme'],f'nuevo bien cargado {x}')
        chk(e("S.products.filter(p=>prodMatch(p,invQueryParse('A1040'))).length")==1,'se busca por el código del proveedor')
        # segunda lista: PDF, mismos códigos → enlaza todo solo
        pg.click('.mf [data-m=ok]');sube('c.pdf');k=e("[...document.querySelectorAll('[data-lpt]')].map(x=>x.textContent).join(' | ')");t=pg.inner_text('.lp-k');chk('160 artículos leídos' in t and '159 sin cambios' in t and 'Nuevos 0' in k,f'PDF con los mismos códigos: reconoce todo {t} · {k}');cierra()
        for f,n,m in(('d.pdf',160,'PDF a dos columnas sin títulos'),('g.pdf',160,'PDF de Word/Excel'),('f.xls',20,'planilla web guardada como .xls')):
            sube(f,'Otro '+f[0]);t=pg.inner_text('.lp-k')
            chk(f'{n} artículos leídos' in t and f'{n-1} sin cambios' in t,f'{m}: nombre y costo exactos · {t}')
            if W==1366 and f=='d.pdf':pg.screenshot(path='/tmp/lp_d.png')
            cierra()
        sube('b.xls','Viejo SA');t=pg.inner_text('.lp-k');chk('3000 artículos leídos' in t,'Excel viejo .xls: '+t);x=e("()=>{const r=document.querySelector('#lp-l tbody tr');return r.innerText}");chk('5000' in x and 'ñandú número 0' in x and '100' in x,'lee bien acentos y números');cierra()
        sube('e.pdf');chk('escaneo' in pg.inner_text('#lp-e'),'PDF escaneado: lo dice claro');cierra()
        # deshacer
        e("()=>{const p=S.products.find(p=>(p.cprov||[]).some(c=>c.c==='A1040'));p.stock=3;save();giBulkUndo(giBatches()[giBatches().length-1].id)}");z=e("[prod('t0').cost,S.products.length]");chk(z==[round(L[0][2]*80),n0+1],f'deshacer: vuelve el costo y quedan sólo los que ya tienen stock {z}')
        # IVA, descuento, dólares
        z=e("()=>{const D=[['Z1','Cosa nueva','100']],M={code:0,desc:1,cost:2,ean:-1,rub:-1},o={sup:'n:z',iva:'21',desc:'10+10',cur:'usd',cot:1500,pv:'margen',pct:50,rd:0,rub:'m-pin',nuevos:true};return LPROV.evaluar(D,M,o,false).nu[0].cost}");chk(z==round(100*.81*1.21*1500*100),f'IVA, descuento 10+10 y dólar {z}')
        z=e("['12.345,67','12,345.67','12.345','1.234.567','0,850','$ 1500','U$S 12.50','12a'].map(x=>LPROV.num(x))");chk([round(q,3) if q==q and q is not None else None for q in z][:7]==[12345.67,12345.67,12345,1234567,.85,1500,12.5],f'formatos de número {z}')
        pg.locator('body').press('Escape');e("()=>{user=S.users.find(u=>u.role==='preventista');rerender()}");chk(e("()=>{A.lpAbrir();return !document.querySelector('.lp')}"),'el preventista no puede cargar listas');cx.close()
    b.close()
chk(not errs,'sin errores '+str(errs[:4]));print(sum(res),'/',len(res))
