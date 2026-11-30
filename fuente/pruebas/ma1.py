# V27.48 · Aviso por voz y notificación de transferencias aprobadas de Mercado Pago
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/ma.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1280,'height':900});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("window.__said=[];window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>__said.push(u.text),getVoices:()=>[],cancel(){}}});")
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(500)
    ev("""(()=>{window.__L=[{id:'1',monto:500000,estado:'approved',medio:'account_money',fecha:new Date().toISOString()}];
      window.mpaReady=()=>true;window.mpaRead=async()=>__L.map(x=>({...x}));localStorage.removeItem('vb.mpa.visto');})()""")
    ev("mpaCheck(true)");pg.wait_for_timeout(300)
    chk(ev("__said.length")==0,'la primera vez no repite cobros viejos')
    ev("__L.unshift({id:'2',monto:1250000,estado:'approved',medio:'account_money',fecha:new Date().toISOString()},{id:'3',monto:90000,estado:'pending',medio:'bank_transfer',fecha:new Date().toISOString()})")
    ev("mpaCheck(true)");pg.wait_for_timeout(400)
    s=ev("__said")
    chk(len(s)==1 and 'Transferencia aprobada' in s[0] and '12500' in s[0].replace(',','').replace(' ',''),'transferencia nueva aprobada: lo dice en voz alta (%s)'%s)
    chk('Transferencia aprobada' in pg.inner_text('body'),'muestra el aviso en pantalla')
    ev("mpaCheck(true)");pg.wait_for_timeout(300)
    chk(ev("__said.length")==1,'no repite el mismo cobro')
    ev("__L[1].estado='approved'");ev("mpaCheck(true)");pg.wait_for_timeout(300)
    chk(ev("__said.length")==2,'una pendiente avisa recién cuando queda aprobada')
    ev("S.cfg.mpAviso.voz=false;__L.unshift({id:'4',monto:100,estado:'approved',medio:'account_money',fecha:new Date().toISOString()})");ev("mpaCheck(true)");pg.wait_for_timeout(300)
    chk(ev("__said.length")==2,'con la voz apagada no habla')
    ev("go('finanzas')");pg.wait_for_timeout(300);ev("finTab='pagos';rerender()");pg.wait_for_timeout(400)
    chk(pg.locator('#mpa-card').count()==1,'Finanzas → Pagos muestra «Aviso de transferencias aprobadas»')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
