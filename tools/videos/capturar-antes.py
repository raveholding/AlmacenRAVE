from cap import *
import json
R={}
def bx(p,n,rx,i=0,up=0):
    r=p.e("""([rx,i,up])=>{const L=[...document.querySelectorAll('#view *')].filter(e=>e.offsetParent&&new RegExp(rx).test(e.textContent.trim().replace(/\\s+/g,' '))&&![...e.children].some(c=>new RegExp(rx).test(c.textContent.trim().replace(/\\s+/g,' '))));let e=L[i];for(let k=0;k<up&&e;k++)e=e.parentElement;if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}""",[rx,i,up]);R[n]=r;print(n,r)
EJ="document.querySelectorAll('#view *').forEach(e=>{if(!e.children.length&&e.textContent.trim()==='ej.')e.style.display='none'})"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--lang=es-AR']);p=P(b,'mostrador')
    p.go('clientes');p.e(EJ);p.sh('aF0');bx(p,'F0deuda','Deuda total en cuenta',0,1);bx(p,'F0wa','^\\W*Campaña WhatsApp$')
    p.top('^0001$',90);p.sh('aF1');bx(p,'F1comp','^Compras:');bx(p,'F1niv','^Nivel:');bx(p,'F1mon','^Monedero:')
    p.go('inventario');p.bt('Stock bajo');p.w(600);p.e(EJ);p.top('^Lácteos y fiambrería$',160);p.sh('aS1');bx(p,'S1st','^5 Kg',0,1);bx(p,'S1st2','^[3-5] Kg',1,1);bx(p,'S1pr','^\\$ 12.500');bx(p,'S1ma','^Margen 30')
    p.go('precios');p.bt('Actualiza');p.p.fill('#gi-bv','8');p.w(300);p.bt('Ver vista previa');p.w(900);p.e(EJ);p.top('Yerba|Alfajor',200);p.sh('z1b');bx(p,'Z48','artículo\\(s\\) cambian');bx(p,'Zma','35,2 %');bx(p,'Znu','^\\$ 5.616')
    p.rol('mostrador');p.e("S.holds=[]");p.go('contar')
    def cargar():
        q=p.e("arqueoCalc(openSess(),arqInputs(openSess())).expectedCash")/100-2300
        for i in(20000,10000,2000,1000,500,200,100):
            if p.p.locator(f'#ct-b{i}').count():n=int(round(q)//i);p.p.fill(f'#ct-b{i}',str(n));p.w(80);q-=n*i
        p.p.fill('#ct-mo',str(int(round(q))))
    cargar()
    for _ in range(2):
        p.w(300);p.p.click('[data-act=ctlEntregar]');p.w(300);p.p.locator('#modal-root [data-m=ok]').last.click();p.w(600)
        if _==0:cargar()
    p.rol('admin');p.go('caja');p.p.add_style_tag(content='.ct-rev table{font-size:12px}.ct-rev td,.ct-rev th{padding:7px 4px!important;letter-spacing:0!important}.ct-rev th{font-size:9.5px!important}')
    p.e("document.querySelector('.ct-rev').scrollIntoView({block:'start'});scrollBy(0,-100)");p.sh('aC1');bx(p,'C1qui','entregada por');bx(p,'C1fal','^faltan');p.fin()
    p=P(b,'ropa');p.go('omni');p.e(EJ);p.top('^Nuevo$',150);p.sh('z5');bx(p,'Pest','^Nuevo$',1);bx(p,'Ppag','^Pagado$',1);bx(p,'Pcon','pago confirmado');p.fin()
    json.dump(R,open('rb.json','w'))
