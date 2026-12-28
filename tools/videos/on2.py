import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
j=dict(type='jpeg',quality=80)
def ong(b,s=1,tema=None):
    p=abrir(b,'vb-demo-ong',400,820,s,movil=True,entrar=False);p.wait_for_timeout(700);p.click('#lgPin');p.fill('#lgPinIn','1234');p.evaluate("[...document.querySelectorAll('button')].find(e=>e.innerText.trim()==='Entrar').click()");p.wait_for_timeout(2500);return p
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR']);p=ong(b)
        for i,h in enumerate(['dispensar','caja','dispensaciones','reservas','pacientes','legajos','hc','reprocann','cultivo','stock','mermas','club','rrhh','publico','auditoria']):
            p.evaluate("h=>{location.hash='#'+h}",h);p.wait_for_timeout(700);p.screenshot(path=f'/tmp/on/{i+10}-{h}.jpg',**j)
        p.evaluate("location.hash='#inicio'");p.wait_for_timeout(400)
        print(p.evaluate("[typeof assistInterpret,typeof asisReg,typeof ASN,typeof VBAS,Object.keys(window).filter(k=>/asis|vba|assist|ong/i.test(k)).join()]"))
        p.evaluate("[...document.querySelectorAll('button')].filter(e=>e.innerText.trim().includes('✨')||/sistente/.test(e.title+e.ariaLabel))[0].click()");p.wait_for_timeout(700);p.screenshot(path='/tmp/on/30-asis.jpg',**j)
        print(p.evaluate("[...document.querySelectorAll('input,button,textarea')].filter(e=>e.offsetParent&&e.closest('[class*=as],[id*=as]')).map(e=>e.tagName+'#'+e.id+'.'+e.className+':'+(e.placeholder||e.innerText||'').slice(0,30)).join(' | ')")[-1500:]);b.close()
