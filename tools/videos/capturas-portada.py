import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
import os;os.makedirs('/tmp/web',exist_ok=True)
def add(p,n):
    p.evaluate("n=>{const a=[...document.querySelectorAll('#view [data-act=padd]')].find(x=>x.innerText.includes(n));a&&a.click()}",n);p.wait_for_timeout(500)
def dlg(p):return p.evaluate("[...document.querySelectorAll('dialog[open],.modal,.ov,.sheet')].filter(e=>e.offsetHeight).map(e=>(e.id||e.className)+':'+e.innerText.replace(/\\s+/g,' ').slice(0,160)).join(' || ')")
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    def sh(p,n):p.wait_for_timeout(500);p.screenshot(path=f'/tmp/web/{n}.png')
    p=abrir(b,'svb-carniceria.balanzas',1200,750,1.70667);p.evaluate("go('vender')");p.wait_for_timeout(700)
    print('fab',p.evaluate("(()=>{const i=document.querySelector('#vbs-fab img');return i?[i.naturalWidth,i.getAttribute('style'),i.src.slice(0,40)]:document.querySelector('#vbs-fab')?.innerHTML.slice(0,200)})()"))
    add(p,'Bondiola');print('tras tocar:',dlg(p),'| foco:',p.evaluate("[document.activeElement.tagName,document.activeElement.className,document.activeElement.dataset&&JSON.stringify(document.activeElement.dataset),document.activeElement.value]"));p.wait_for_timeout(300);sh(p,'c_bal');p.wait_for_timeout(3500);add(p,'Entraña');p.wait_for_timeout(4200);add(p,'Chorizo');p.wait_for_timeout(1300);sh(p,'c_vender');p.wait_for_timeout(3500);sh(p,'c_ticket');p.close()
    p=abrir(b,'vb-demo-mostrador',1200,750,1.70667);p.evaluate("go('vender')");p.wait_for_timeout(700);print(p.evaluate("[...document.querySelectorAll('#view [data-act=padd]')].map(e=>e.innerText.replace(/\\s+/g,' ')).slice(0,14).join(' | ')"));[add(p,x) for x in('Gaseosa','Chocolate','Pur')];p.wait_for_timeout(400);sh(p,'vender')
    for s,n in(('caja','caja'),('clientes','clientes'),('inventario','stock')):p.evaluate(f"go('{s}')");p.wait_for_timeout(500);sh(p,n)
    p.close()
    p=abrir(b,'vb-demo-mostrador',1200,750,1.70667,entrar=False,arch='index.html');p.evaluate("[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&(/Entrar al sistema|probar la demo/.test(e.innerText))&&e.innerText.length<60).forEach(e=>e.style.display='none')");sh(p,'tienda');p.close()
    for d,n in(('vb-demo-mayorista','m_inicio'),('vb-demo-distribuidora','d_inicio')):p=abrir(b,d,1200,750,1.70667);p.evaluate("go('inicio')");sh(p,n);p.close()
    p=abrir(b,'vb-demo-gim.club',1200,750,1.70667,tema='dark');print(p.evaluate("[...document.querySelectorAll('#side a[data-act=nav]')].slice(0,8).map(a=>a.dataset.id+':'+a.innerText.trim()).join(' | ')"));p.evaluate("(()=>{const a=[...document.querySelectorAll('#side a[data-act=nav]')].find(x=>/Panel del gimnasio/i.test(x.innerText));a&&a.click()})()");p.wait_for_timeout(700);sh(p,'g_ginicio');p.close()
    b.close()
