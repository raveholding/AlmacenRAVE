import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFilter
SX="(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(/\\((?:ejemplo|dirección de ejemplo)\\)/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/ ?\\((?:ejemplo|dirección de ejemplo)\\)/g,'')})()"
FE="(()=>{const g=document.querySelector('.vb2-go');if(g)g.parentElement.style.setProperty('display','none','important')})();document.querySelectorAll('input[type=date]').forEach(i=>{const v=i.value;if(v){i.type='text';i.value=v.split('-').reverse().join('/')}});[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&/^(Entrar al sistema|Cobros|Cómo probar la demo)$/.test(e.textContent.trim())).forEach(e=>{let n=e;while(n&&n!==document.body){if(getComputedStyle(n).position==='fixed')n.style.setProperty('display','none','important');n=n.parentElement}})"
# id: carpeta, archivo, pantalla de la compu, pantalla del celular (None = la web)
A='index.html#acceso';R=lambda r:'index.html?rubro='+r
L={'mostrador':('mostrador',A,'vender','caja'),'moda':('ropa',A,'prendas',None),'opticas':('opticas',A,'optlab',None),'bazar':('bazar',A,'vender',None),'mayorista':('mayorista',A,'vender',None),'carniceria':('carniceria',A,'vender',None),
 'distribuidora':('distribuidora',A,'reparto','pedidosv'),'gastronomia':('gastronomia',A,'dpsalon','dpcomandas'),'cafeteria':('cafeteria',A,'dpsalon',None),'taller':('taller',A,'srvot','srvlub'),'servicio-tecnico':('serviciotecnico',A,'srvot',None),
 'gimclub':('gimnasio',A,'ginicio','gacceso'),'salud-estetica':('salud',R('barberia'),'bcagenda',None),'medicina':('medicina',R('odonto'),'mdvoz','mdsala'),'camping':('camping',A,'cmpmapa',None),'estacionamiento':('estacionamiento',A,'estmapa','estmens'),'corralon':('corralon',A,'corrcalc',None)}
def red(im,r):
    m=Image.new('L',(im.width*3,im.height*3),0);ImageDraw.Draw(m).rounded_rectangle((0,0,m.width-1,m.height-1),r*3,fill=255);return m.resize(im.size,Image.LANCZOS)
def caja(W,H,r,c):
    i=Image.new('RGBA',(W*3,H*3),(0,0,0,0));ImageDraw.Draw(i).rounded_rectangle((0,0,W*3-1,H*3-1),r*3,fill=c);return i.resize((W,H),Image.LANCZOS)
def arma(pc,cel,sal):
    B=Image.new('RGB',(1200,750),(243,246,252));S=Image.new('RGBA',B.size,(0,0,0,0));d=ImageDraw.Draw(S)
    d.rounded_rectangle((50,110,950,680),40,fill=(20,25,45,70));d.rounded_rectangle((935,250,1165,725),40,fill=(20,25,45,95));S=S.filter(ImageFilter.GaussianBlur(26));B.paste(S,(0,0),S)
    X,Y,w,h=38,70,884,552;f=caja(w+28,h+28,24,(22,22,26,255));B.paste(f,(X-14,Y-14),f);i=pc.resize((w,h),Image.LANCZOS);B.paste(i,(X,Y),red(i,11))
    b=caja(996,20,9,(203,208,221,255));B.paste(b,(-18,Y+h+14),b)
    x,y,w,h=950,212,226,490;f=caja(w+20,h+20,36,(16,16,20,255));B.paste(f,(x-10,y-10),f);i=cel.resize((w,h),Image.LANCZOS);B.paste(i,(x,y),red(i,27));B.save(sal,quality=90)
if __name__=='__main__':
    V=sys.argv[1:] or list(L);O='/tmp/webc/';import os;os.makedirs(O,exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for k in V:
            d,ar,s1,s2=L[k];D='../../tmp/d2/'+d
            def tiro(p,s,o):
                if s:p.evaluate("s=>go(s)",s);p.wait_for_timeout(900)
                if k=='corralon' and s=='corrcalc':p.evaluate("(()=>{[...document.querySelectorAll('#view a')].find(a=>/Pared de ladrillo/.test(a.innerText)).click()})()");p.wait_for_timeout(300);p.evaluate("document.querySelector('#cc-m2').value='12';A.corrCalcGo();window.scrollBy(0,240)")
                if s=='mdvoz':p.evaluate("[...document.querySelectorAll('#view button')].find(e=>/Ver la boca en 3D/.test(e.innerText)).click()");p.wait_for_timeout(6000);p.evaluate("(()=>{const e=[...document.querySelectorAll('#view h3')].find(e=>/Boca 3D/.test(e.innerText));e.scrollIntoView({block:'start'});scrollBy(0,-80)})()");p.wait_for_timeout(3000)
                if s=='prendas':p.evaluate("(()=>{const l=[...document.querySelectorAll('#view label')].find(l=>/precio/i.test(l.textContent)&&!/costo/i.test(l.textContent));const i=l&&document.getElementById(l.htmlFor);if(i){i.value='45900';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}})()")
                if s=='vender':p.evaluate("(()=>{const P=S.products.filter(p=>p.active&&p.stock>3&&p.price>0&&!p.posHide).slice(0,3);P.forEach((x,i)=>pos.lines.push({pid:x.id,name:pfull(x),rubro:x.rubro,qty:x.unit==='kg'?1.25:i+1,price:x.price,cost:x.cost,unit:x.unit,list:x.price}));try{posCart()}catch(e){}})()")
                p.add_style_tag(content=':has(>.vb2-go){display:none!important}');p.evaluate(FE);p.evaluate(SX);[f.add_style_tag(content=':has(>.vb2-go){display:none!important}') for f in p.frames if f!=p.main_frame];p.evaluate("document.activeElement&&document.activeElement.blur()");p.wait_for_timeout(600);p.screenshot(path=o)
            p=abrir(b,D,1180,737,1.6,arch=ar);tiro(p,s1,'/tmp/w1.png');p.context.close()
            p=abrir(b,D,390,846,1.4,movil=True,arch=ar if s2 else ar.replace('#acceso',''),entrar=bool(s2));p.wait_for_timeout(1200);tiro(p,s2,'/tmp/w2.png');p.context.close()
            arma(Image.open('/tmp/w1.png').convert('RGB'),Image.open('/tmp/w2.png').convert('RGB'),O+k+'.webp');print(k,end=' ',flush=True)
        b.close()
