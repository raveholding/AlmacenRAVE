import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93);j=dict(type='jpeg',quality=80)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'])
    p=abrir(b,'../../tmp/g1/gastronomia',400,820,2.25,movil=True);p.evaluate("go('dpsalon');assistHandle('la mesa 2 sale en 15 minutos','voice')");p.wait_for_timeout(500)
    p.evaluate("[...document.querySelectorAll('#view button')].find(e=>/carta de una mesa/i.test(e.innerText)).click()");p.wait_for_timeout(1500)
    p.add_style_tag(content="iframe[name=dp-cf],#dp-cf{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99999!important;border:0!important;border-radius:0!important;transform:none!important;max-width:none!important;background:#fff}.ov,.dlg,.dlg *{transform:none!important;overflow:visible!important}")
    def fr():return [f for f in p.frames if f.name=='dp-cf' or 'srcdoc' in f.url][-1]
    p.wait_for_timeout(500);f=fr();f.add_style_tag(content='.wa,.fab,[class*=esc]{display:none!important}');fr().evaluate("[...document.querySelectorAll('body *')].filter(e=>/^\\W*Escribinos$/.test(e.innerText||'')&&e.offsetHeight<70).forEach(e=>{e.style.setProperty('display','none','important')})");p.screenshot(path='/tmp/vd/s/req0.jpg',**J)
    tab=lambda t:(fr().evaluate("t=>{const e=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim().startsWith(t));e&&e.click()}",t),p.wait_for_timeout(700))
    tab('Mi pedido');fr().evaluate("[...document.querySelectorAll('body *')].filter(e=>/^\\W*Escribinos$/.test(e.innerText||'')&&e.offsetHeight<70).forEach(e=>{e.style.setProperty('display','none','important')})");p.screenshot(path='/tmp/vd/s/req1.jpg',**J)
    p.evaluate("(()=>{const s=document.querySelector('#dp-cm');const o=[...s.options].find(o=>/Mesa 2/.test(o.text));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()");p.wait_for_timeout(1500);tab('Estado');fr().evaluate("[...document.querySelectorAll('body *')].filter(e=>/^\\W*Escribinos$/.test(e.innerText||'')&&e.offsetHeight<70).forEach(e=>{e.style.setProperty('display','none','important')})");p.screenshot(path='/tmp/vd/s/req2.jpg',**J);p.context.close()
    b.close()
