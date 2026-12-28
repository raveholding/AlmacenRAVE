"""Pacientes de la demo Medicina listos para probar el asistente: imágenes en los rubros que las usan, a cualquier hora y en demos ya abiertas.
   Uso: python3 pac1.py http://127.0.0.1:8830/medicina/index.html [carpeta de capturas]"""
import sys,json
from playwright.sync_api import sync_playwright
U=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else '';ok=mal=0
def chk(c,m,x=''):
    global ok,mal
    ok+=bool(c);mal+=not c;print(('OK  ' if c else 'MAL ')+m+('' if c else ' · '+str(x)))
FR={'odonto':[('mostrame la radiografía','Panorámica'),('zoom al 36','pieza 36'),('mostrame la periapical','Periapical'),('zoom al 37','pieza 37'),('mostrame la panorámica','Panorámica'),('sacá los números','Sin los números'),('imagen completa','completa')],
 'medico':[('mostrame la radiografía','tórax'),('mostrame el pulmón derecho','pulmón derecho'),('zoom al corazón','corazón'),('más grande','grande'),('imagen completa','completa'),('mostrame la radiografía de hombro','hombro'),('zoom al acromion','acromion')],
 'clinica':[('mostrame la radiografía','tórax'),('mostrame el pulmón izquierdo','pulmón izquierdo'),('sacá los nombres','Sin los nombres')],
 'kinesio':[('mostrame la radiografía','hombro'),('mostrame el espacio subacromial','espacio subacromial')],'psico':[('mostrame la radiografía','no tiene imágenes')]}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def abrir(i,w=1366,h=900,hora=None):
        cx=b.new_context(viewport={'width':w,'height':h},timezone_id='America/Argentina/Salta');pg=cx.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)))
        if hora:pg.clock.install(time=hora)
        pg.goto(U);pg.wait_for_timeout(4000);pg.locator('#vbr-ov button').nth(i).click();pg.wait_for_timeout(1800);entrar(pg);return pg,E
    def entrar(pg):
        pg.evaluate("document.getElementById('vbg-ov')&&document.getElementById('vbg-ov').remove();location.hash='#acceso'");pg.wait_for_timeout(1200);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(1500);pg.evaluate("go('mdvoz')");pg.wait_for_timeout(900)
    def decir(pg,t):
        pg.fill('#mv-tx',t);pg.keyboard.press('Enter');pg.wait_for_timeout(450);return pg.evaluate("(document.querySelector('.mv-l div')||{}).textContent||''")
    for i,k in enumerate(['medico','odonto','clinica','kinesio','psico']):
        pg,E=abrir(i)
        r=json.loads(pg.evaluate("""(()=>{const C=[...document.querySelectorAll('#mv-c option')].map(o=>o.value).filter(Boolean),h=BCR.ST().h;const R={n:C.length,sin:[],roto:[]};C.forEach(id=>{const x=h[id];if(!x||!x.adj.length)R.sin.push(id);else if(x.adj.some(a=>!/^data:image/.test(MDRX.src(a.u))))R.roto.push(id);const c=S.customers.find(z=>z.id===id);if(!c.wa||!x.ev.length)R.roto.push(id);});return JSON.stringify(R)})()"""))
        chk(r['n']>=90 and not r['roto'] and (len(r['sin'])==0 if k!='psico' else len(r['sin'])==r['n']),f"{k}: {r['n']} pacientes completos",str(r)[:200])
        # tres pacientes al azar, elegidos como lo hace la persona
        for n in (3,40,85):
            pg.evaluate(f"(()=>{{const s=document.getElementById('mv-c');s.selectedIndex=Math.min({n},s.options.length-1);s.dispatchEvent(new Event('change'))}})()");pg.wait_for_timeout(1500)
            v=pg.evaluate("(()=>{const i=document.querySelector('#mv-rx img');return i?i.naturalWidth:0})()");chk(v>300 if k!='psico' else v==0,f'{k}: paciente {n} con la imagen a la vista',v)
        for f,e in FR[k]:
            m=decir(pg,f);chk(e.lower() in m.lower(),f'{k}: «{f}»',m)
        if OUT:pg.locator('.mv-g').screenshot(path=f'{OUT}/pac_{k}.png')
        if k=='medico':
            # el dictado de todos los días no se confunde con la imagen
            for f in ('anotá corazón sin soplos','motivo dolor de hombro','orden radiografía de tórax'):
                m=decir(pg,f);chk('pantalla' not in m.lower(),f'medico: «{f}» no abre la imagen',m)
            pg.evaluate("hceOpen(MDVOZ.cust,'adj')");pg.wait_for_timeout(500);chk(pg.evaluate("[...document.querySelectorAll('.ov figure img')].filter(i=>i.naturalWidth>300).length")==2,'Historia clínica: las dos imágenes en Adjuntos')
        if k=='odonto':
            chk(pg.evaluate("Object.keys(BCR.ST().h[MDVOZ.cust].adj.find(a=>a.u==='ej:pan').pz||{}).length")==32,'odonto: 32 piezas numeradas')
        chk(pg.evaluate("Object.keys(localStorage).reduce((a,k)=>a+localStorage[k].length,0)")<4.6e6,f'{k}: la demo entra en el navegador',pg.evaluate("Object.keys(localStorage).reduce((a,k)=>a+localStorage[k].length,0)"))
        chk(not E,f'{k}: sin errores',E[:2])
        if k=='medico':
            # demo que ya estaba abierta con la versión anterior
            pg.evaluate("(()=>{const h=BCR.ST().h;Object.values(h).forEach(x=>{x.adj=[];delete x.ejr;});save();})()");pg.wait_for_timeout(800);pg.reload();pg.wait_for_timeout(4000);entrar(pg)
            chk(pg.evaluate("Object.values(BCR.ST().h).filter(x=>!x.adj.length).length")==0,'demo ya abierta: se completan solos')
        pg.context.close()
    for hh in ('08:05','21:40'):
        pg,E=abrir(1,390,844,f'2026-12-29T{hh}:00-03:00');chk(pg.evaluate("!!MDVOZ.cust&&!!document.querySelector('#mv-rx img')"),f'{hh}: abre con un paciente y su radiografía')
        if OUT:pg.screenshot(path=f'{OUT}/pac_cel.png',full_page=True)
        decir(pg,'mostrame la radiografía');pg.wait_for_timeout(1500);y=pg.evaluate("(()=>{const r=document.querySelector('#mv-rx').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()");chk(y[0]>=0 and y[1]<=y[2],f'{hh}: al pedirla en el celular la radiografía queda a la vista',y)
        if OUT:pg.screenshot(path=f'{OUT}/pac_cel2.png')
        chk(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f'{hh}: en el celular no se corre de costado')
        pg.context.close()
print(ok,'bien ·',mal,'mal');sys.exit(mal>0)
