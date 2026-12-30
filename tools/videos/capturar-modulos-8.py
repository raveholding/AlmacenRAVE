# Video 2 · Cobros y ARCA. Demo Mostrador con el emisor como Responsable Inscripto (el simulador siempre emite B).
from cap import *
VENTA="(()=>{pos.lines=[];go('vender');S.tenant.iva='Responsable Inscripto';S.products.filter(p=>p.active&&p.stock>3&&p.unit==='u'&&/Yerba|Aceite|Galle/i.test(p.name)&&!isKit(p)).slice(0,3).forEach(x=>A.padd({dataset:{id:x.id}}))})()"
FA="(()=>{const e=[...document.querySelectorAll('#modal-root *')].find(e=>e.children.length===0&&/FACTURACIÓN Y/i.test(e.textContent));e&&e.scrollIntoView({block:'start'})})()"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    p=P(b,'mostrador');p.e(VENTA);p.w(600);p.cl();p.e("A.cobrar({dataset:{}})");p.w(600);p.bt('Transferencia',r='#modal-root');p.w(300);p.sh('coT0')
    p.p.keyboard.press('F12');p.w(700);p.sh('coT1')
    for _ in range(60):
        if p.e("[...document.querySelectorAll('body>*')].some(e=>!/^(SCRIPT|STYLE)$/.test(e.tagName)&&/Transferencia aprobada/.test(e.innerText||''))"):break
        p.w(300)
    p.w(700);p.sh('coT2');p.fin()
    p=P(b,'mostrador');p.e(VENTA);p.w(600);p.cl();p.e("A.cobrar({dataset:{}})");p.w(600);p.e(FA);p.sh('coF0');p.p.keyboard.press('F8');p.w(500);p.e(FA);p.sh('coF1')
    p.p.locator('#modal-root button',has_text='Justo').first.click();p.w(300);p.p.keyboard.press('F12');p.w(2500);p.sh('coF2');p.cl()
    p.e("A.devOpen({dataset:{id:S.sales.at(-1).id}})");p.w(400);p.p.fill('#dv-q0','1');p.p.fill('#dv-m','Paquete roto');p.sh('coN1');p.p.locator('#modal-root [data-m=ok]').last.click();p.w(900);p.sh('coN2');p.cl()
    p.go('clientes');c=p.e("(()=>{for(let i=0;i<99;i++){const s='20'+String(28415000+i*37)+'0';for(let k=0;k<10;k++){const c=s.slice(0,10)+k;if(arcaCuitOk(c))return c}}})()")
    V="document.querySelector('#fc-tx').scrollIntoView({block:'center'})";p.e("A.cuEdit({dataset:{id:''}})");p.w(500);p.p.fill('#fc-tx',c[:7]);p.e(V);p.sh('coU0');p.p.fill('#fc-tx',c);p.w(600);p.e("document.querySelector('#fc-rz').scrollIntoView({block:'center'})");p.sh('coU1');p.fin();b.close()
