"""1.0.1 · En las demos, el enlace «Enviar tarjeta» del Club abre la tarjeta del cliente, y la caja entregada entra en el celular.
Uso: (en la carpeta de demos) python3 -m http.server 8123 ; python3 tjd1.py http://localhost:8123 mostrador mayorista …"""
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1];mal=[];n=0
def chk(c,t,x=''):
    global n;n+=1;c or mal.append(t);c or print('FALLA',t,str(x)[:300])
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    for d in sys.argv[2:]:
        c=b.new_context(viewport={'width':375,'height':800},is_mobile=True,has_touch=True);p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.goto(f'{U}/{d}/index.html#acceso');p.wait_for_timeout(2600);p.evaluate("document.querySelector('#login .lg-qs button,button[data-lgu]').click()");p.wait_for_timeout(2300);p.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov,#modal-root .ov').forEach(x=>x.remove())")
        k=p.evaluate("(()=>{const c=S.customers.find(c=>c.secret&&c.status!=='baja'&&!c.elim);if(!c)return null;S.loyalty.ledger.push({id:uid(),cust:c.id,ts:now(),n:2,ref:'prueba',user:'x'});save();return [c.id,c.name,stampsOf(c.id)]})()")
        if k:
            p.evaluate("i=>A.cuCardLink({dataset:{id:i}})",k[0]);p.wait_for_timeout(1800);u=p.evaluate("(document.querySelector('#cl-l')||{}).value||''")
            if u:
                q=c.new_page();q.on('pageerror',lambda e:er.append(str(e)[:200]));q.goto(f'{U}/{d}/index.html#'+u.split('#',1)[1]);q.wait_for_timeout(3200);t=' '.join(f.evaluate("document.body?document.body.innerText:''") for f in q.frames if not f.url.startswith('chrome'))
                chk('No hay una tarjeta' not in t and (d=='gimnasio' and 'quedó guardada' in t or k[1].split()[0].lower() in t.lower()),d+': el enlace abre la tarjeta',t[:200]);q.close()
            else:chk(False,d+': no armó el enlace',p.evaluate("document.body.innerText.slice(0,100)"))
        else:print('--',d,'sin clientes con tarjeta')
        p.evaluate("(()=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());const s=openSess();if(!s)return;s.rend={ts:now(),user:'Mostrador',ef:12345600,tj:123400,tr:null,no:'',n:1};s.closedAt=s.rend.ts;save();go('caja')})()");p.wait_for_timeout(700)
        r=p.evaluate("(()=>{const e=document.querySelector('.ct-rev table');if(!e)return null;const a=e.getBoundingClientRect(),b=e.closest('.ct-rev').getBoundingClientRect();return [a.right<=b.right+1,document.documentElement.scrollWidth<=innerWidth+1,Math.round(a.right),Math.round(b.right)]})()");chk(r is None or (r[0] and r[1]),d+': la diferencia se ve completa en el celular',r);r is None and print('--',d,'sin caja abierta para probar')
        chk(not er,d+': sin errores',er[:2])
        if d==sys.argv[2]:p.evaluate("document.querySelector('.ct-rev').scrollIntoView()");p.screenshot(path='/tmp/ctrev.png')
        c.close()
print(n-len(mal),'OK /',len(mal),'FALLAN')
