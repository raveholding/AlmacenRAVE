# V29.20 · las demos nunca quedan en blanco: base tomada, base rota, datos dañados y archivo cortado. Uso: arranque1.py /tmp/d1
import sys,os,re
from playwright.sync_api import sync_playwright
D=sys.argv[1];OK=[0,0]
AND='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
VAC="()=>{for(let i=1;i<6;i++)for(let j=1;j<4;j++){const e=document.elementFromPoint(innerWidth*j/4,innerHeight*i/6);if(e&&e!==document.body&&e!==document.documentElement)return false}return true}"
def caso(b,d,et,init=None,corte=False,espera=6500,pide='sistema',marco=True,prep=False):
    c=b.new_context(viewport={'width':384,'height':760},is_mobile=True,has_touch=True,user_agent=AND,timezone_id='America/Argentina/Salta',locale='es-AR');n=[0]
    h=open(f'{D}/{d}/index.html').read();h2=h[:int(len(h)*.6)]
    def f(rt):
        u=rt.request.url
        if not u.startswith('https://x.test/'):return rt.abort()
        q=u[15:].split('?')[0]
        if q=='marco':return rt.fulfill(status=200,content_type='text/html',body='<meta name=viewport content="width=device-width"><body style="margin:0"><iframe style="width:100%;height:700px;border:0" src="/demo?v=1#acceso"></iframe>')
        if q!='demo':return rt.fulfill(status=404,body='')
        n[0]+=1;return rt.fulfill(status=200,content_type='text/html; charset=utf-8',body=h2 if corte else h)
    c.route('**/*',f)
    if init:c.add_init_script(init)
    p=c.new_page();p.goto('https://x.test/marco');p.wait_for_timeout(espera);fr=p.frames[1]
    v=fr.evaluate(VAC);t=fr.evaluate("document.body.innerText");av='no terminó de abrir' in t
    bien=(not v) and (av if pide=='aviso' else not av) and (n[0]==(2 if pide in('aviso',) else 1) if pide!='libre' else True)
    OK[0]+=bien;OK[1]+=1;print('OK ' if bien else 'MAL',d,'·',et,'· vacía' if v else '','· pedidos',n[0],'·',(t[-130:] if av else t[:60]).replace('\n',' '),flush=True);p.screenshot(path=f'/tmp/arr-{d}-{OK[1]}.png');c.close()
RUB="try{const k=Object.keys({});localStorage.setItem('__x','1')}catch(e){}"
CUELGA="IDBFactory.prototype.open=function(){return {}};"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d in sorted(os.listdir(D)):
        if os.path.isfile(f'{D}/{d}/index.html'):caso(b,d,'normal, no se reabre sola',espera=11500)
    # rubro ya elegido (sin selector que tape) + base que no contesta: el caso del celular del dueño
    SEL="setInterval(()=>{const o=document.getElementById('vbr-ov');if(o)o.remove()},50);"
    for d in ['mostrador','mayorista','carniceria']:
        caso(b,d,'base que no contesta',init=CUELGA+SEL,espera=8000)
        caso(b,d,'archivo cortado',corte=True,espera=24000,pide='aviso')
    b.close()
print(OK[0],'/',OK[1]);sys.exit(OK[0]!=OK[1])
