# V27.60 · Tema «RAVE Noche»: por defecto, paleta correcta y texto legible (contraste AA) en TODAS las pantallas
import sys,json
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/rave/iv.html'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
JS=r"""(()=>{const P=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const bgOf=e=>{for(let x=e;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.backgroundImage&&cs.backgroundImage!=='none')return null;const c=P(cs.backgroundColor);if(c.length<4||c[3]>.9)return c;}return [11,11,13]};
 const bad=[];const seen=new Set();
 document.querySelectorAll('#view *, #top *, #side *').forEach(e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;
  const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim().length>1).map(n=>n.nodeValue.trim()).join(' ');if(!t)return;
  const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.5)return;if(e.closest('svg,canvas,[disabled],.es-off,option'))return;
  const bg=bgOf(e);if(!bg)return;const fg=P(cs.color);const a=fg[3]!=null&&fg.length>3?fg[3]:1;const f=[fg[0]*a+bg[0]*(1-a),fg[1]*a+bg[1]*(1-a),fg[2]*a+bg[2]*(1-a)];
  const L1=lum(f),L2=lum(bg);const r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);const big=parseFloat(cs.fontSize)>=18.6||(parseFloat(cs.fontSize)>=14&&+cs.fontWeight>=700);
  if(r<(big?3:4.5)){const k=t.slice(0,30);if(!seen.has(k)){seen.add(k);bad.push(k+' ('+r.toFixed(2)+')');}}});
 return bad;})()"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);pg=b.new_page(viewport={'width':1400,'height':900});ev=pg.evaluate;pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(URL+'#acceso');pg.wait_for_timeout(900);ev("localStorage.setItem('rave.theme','light');localStorage.removeItem('rave.theme.rn60')");pg.reload();pg.wait_for_timeout(900)
    pg.select_option('#lu',index=0);pg.fill('#lp','1234');pg.click('[data-act=login]');pg.wait_for_timeout(600)
    chk(ev("document.documentElement.getAttribute('data-theme')")=='dark','abre en «RAVE Noche» aunque el equipo tuviera «Claro» de antes (una sola vez)')
    v=ev("[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.documentElement).getPropertyValue('--gold').trim(),getComputedStyle(document.documentElement).getPropertyValue('--card').trim()]")
    chk(v[0]=='rgb(11, 11, 13)' and v[1].upper()=='#FF841A' and v[2].upper()=='#141417','paleta: fondo #0B0B0D, naranja #FF841A, tarjetas #141417 (%s)'%v)
    tot={};
    for i in ev("Object.keys(SCREENS).filter(id=>scrOk(id))"):
        ev("go('%s')"%i);pg.wait_for_timeout(250)
        if ev("curScreen")!=i: continue
        bad=ev(JS)
        if bad: tot[i]=bad
    n=sum(len(v) for v in tot.values())
    print('textos con poco contraste:',n);[print('  ',k,v[:4]) for k,v in list(tot.items())[:12]]
    chk(n<=int(sys.argv[2]) if len(sys.argv)>2 else n==0,'texto legible en todas las pantallas (%s textos por debajo de AA)'%n)
    pg.click('#top [data-t=light]');pg.wait_for_timeout(300)
    chk(ev("document.documentElement.getAttribute('data-theme')")=='light' and ev("getComputedStyle(document.body).backgroundColor")!='rgb(11, 11, 13)','«Claro» vuelve al diseño crema/dorado')
    pg.reload();pg.wait_for_timeout(900)
    chk(ev("document.documentElement.getAttribute('data-theme')")=='light','recuerda el tema elegido en el equipo')
    chk(not errs,'sin errores JS %s'%errs[:3])
    b.close()
print(f"{sum(res)} OK / {len(res)-sum(res)} FALLAN de {len(res)}")
