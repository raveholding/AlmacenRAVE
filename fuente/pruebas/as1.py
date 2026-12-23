# V27.89 · Asistente inteligente: avisos, voz (simulada), reglas nuevas, permisos por rol, modo cliente, módulo prendido/apagado
# Uso: ASIS=1 (o VB2=1) python3 build.py …  → python3 pruebas/as1.py file:///…/index.html
import sys
from playwright.sync_api import sync_playwright
URL=sys.argv[1];errs=[];res=[]
def chk(c,m):
    res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
SR="""window.__say=[];window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>__say.push(u.text),cancel(){},getVoices:()=>[{lang:'es-AR'}]},configurable:true});
window.webkitSpeechRecognition=window.SpeechRecognition=function(){this.start=()=>{window.__sr=this};this.stop=()=>{if(window.__txt)this.onresult({resultIndex:0,results:[Object.assign([{transcript:window.__txt,confidence:window.__conf||.9}],{isFinal:true})]});this.onend();};};"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    pg=b.new_page(viewport={'width':1366,'height':860});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.add_init_script('window.ASIS_TEST=1;'+SR)
    pg.goto(URL+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(3000)
    ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove())")
    chk(ev("!!user&&asisOn()"),'el módulo arranca prendido y visible')
    ask=lambda t:(ev("t=>asRun(t,'text')",t),pg.wait_for_timeout(120),ev("AS.log[AS.log.length-1].t"))[2]
    ev("""(()=>{const L=S.products.filter(x=>x.active!==false&&!x.archived&&x.unit==='u'&&!isKit(x)&&!x.vars);const [a,c]=L;window._a=a.id;window._c=c.id;a.name='GASEOSA PRUEBA';a.sub='';a.stock=3;a.price=370000;a.cost=250000;a.menu=true;a.noStock=false;c.name='GALLETA PRUEBA';c.sub='';c.stock=60;c.price=100000;c.cost=150000;c.menu=false;c.noStock=false;
      for(let i=0;i<30;i++)S.sales.push({id:'as'+i,ts:now()-i*864e5*.9-36e5,status:'ok',method:'efectivo',total:470000,sessId:'x',items:[{pid:a.id,name:a.name,qty:2,price:370000,cost:250000,rubro:a.rubro,disc:0},{pid:c.id,name:c.name,qty:1,price:100000,cost:150000,rubro:c.rubro,disc:0}]});asisCalc(true);})()""")
    T=ev("ASIS.av.map(a=>ASN.avisoTxt(a,1))");print('   '+'\n   '.join(T))
    chk(any('[Urgente] GASEOSA PRUEBA: quedan 3 Und.' in x and 'Pedí unas' in x for x in T),'avisa lo que se termina y cuánto pedir')
    chk(any('GALLETA PRUEBA' in x and 'cuesta' in x for x in T),'avisa la venta por debajo del costo')
    pg.click('.ux-bell');pg.wait_for_timeout(200);chk(pg.locator('.asis-a').count()>=2 and pg.locator('#modal-root .ov').count()==0,'la campana abre la bandeja de avisos')
    n=pg.locator('.asis-a').count();i=ev("ASIS.av.find(a=>a.pid===_a).id");pg.click(f'.asis-a [data-act=asisListo][data-id="{i}"]:not([data-h])');pg.wait_for_timeout(150)
    chk(pg.locator('.asis-a').count()==n-1 and not ev("asisCalc(true).some(a=>a.pid===_a)"),'«Listo» lo saca y no vuelve')
    r=ask('qué tengo que hacer hoy');chk('[' in r and ('Urgente' in r or 'Oportunidad' in r or 'Resumen' in r),'«qué tengo que hacer hoy» → '+r[:70])
    r=ask('qué hay que pedir');chk('GASEOSA PRUEBA' in r,'«qué hay que pedir»')
    r=ask('cuánto vendimos esta semana');chk('$' in r,'ventas de la semana → '+r[:60])
    r=ask('gaseosa prueba');chk('3 Und' in r or '3 und' in r.lower(),'nombrar un producto alcanza → '+r[:60])
    s0=ev("S.products.find(p=>p.id===_a).stock");r=ask('ajustá el stock de gaseosa prueba en -1 por rotura');chk('Confirm' in r and ev("S.products.find(p=>p.id===_a).stock")==s0,'los cambios piden confirmación')
    ask('cancelar');chk(ev("S.products.find(p=>p.id===_a).stock")==s0,'cancelar no cambia nada')
    r=ask('cobrá el ticket');chk('no se ejecuta' in r,'cobrar no se hace por frase')
    ev("window.__say.length=0;asCfg().tts=true;window.__txt='cuánto sale gaseosa prueba'");pg.keyboard.down('Alt');pg.keyboard.down('v');pg.wait_for_timeout(200);chk(ev("AS.listening"),'Alt + V mantenido: escucha')
    pg.keyboard.up('v');pg.keyboard.up('Alt');pg.wait_for_timeout(600);say=' '.join(ev("__say"));chk('tres mil setecientos pesos' in say and '$' not in say and 'costo' not in say,'al soltar responde y lo lee en palabras: '+say[:90])
    n=ev("AS.log.length");ev("window.__conf=.2;window.__txt='grsk';asisOir(true)");ev("asRec.stop()");pg.wait_for_timeout(200);chk('repetís' in ev("AS.log[AS.log.length-1].t"),'si no se entiende, pide que lo repitan')
    ev("asCfg().tts=false;A.asisModo({dataset:{p:'1'}})")
    r=ask('tenés gaseosa prueba?');chk('$ 3.700' in r and 'costo' not in r and '3 ' not in r.replace('3.700',''),'cliente: precio y si hay → '+r)
    r=ask('cuánto ganás con la gaseosa');chk(r==ev("ASN.NO"),'cliente: la ganancia no se dice')
    r=ask('tenés galleta prueba');chk('No encontré' in r,'cliente: lo no publicado no aparece')
    r=ask('agregá 2 gaseosa prueba');chk(ev("pos.lines.length")==0,'cliente: no ejecuta acciones')
    ev("A.asisModo({dataset:{p:'0'}});window._r=user.role;user.role='mostrador';asisCalc(true)")
    chk(not ev("ASIS.av.some(a=>a.g)"),'vendedor: no ve avisos de caja, costos ni totales');r=ask('cuánto vendimos hoy');chk('encargado' in r,'vendedor: sin totales de ventas')
    ev("user.role=window._r;go('config')");pg.wait_for_timeout(600);chk(pg.locator('#asis-card').count()==1,'tarjeta en Configuración')
    ev("(()=>{const e=document.querySelector('#ai-horarios');e.value='todos los días de 9 a 24';A.asisGuardar();A.asisModo({dataset:{p:'1'}})})()");chk('9 a 24' in ask('a qué hora abren'),'los datos cargados se usan al contestar')
    ev("A.asisModo({dataset:{p:'0'}});giSetMod('asistia',false);AS.open=false;showPanel('modulos')");pg.wait_for_timeout(300);chk(not ev("asisOn()"),'se apaga desde Módulos')
    pg.click('.ux-bell');pg.wait_for_timeout(200);chk(pg.locator('#modal-root .ov').count()==1,'apagado: vuelve la campana de siempre');ev("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());giSetMod('asistia',true)")
    pg.set_viewport_size({'width':390,'height':844});ev("showPanel('inicio')");pg.wait_for_timeout(300);ev("A.uxBell()");pg.wait_for_timeout(300);bx=ev("(()=>{const r=document.querySelector('#as-dock').getBoundingClientRect();return [r.left,r.right,r.bottom]})()");chk(bx[0]>=0 and bx[1]<=390 and bx[2]<=844,'celular: entra en la pantalla %s'%bx);pg.screenshot(path='/tmp/as/cel.png')
    chk(not errs,'sin errores JS %s'%errs[:3]);b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
