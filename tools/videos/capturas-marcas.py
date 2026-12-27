import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
R="""(t)=>{const W=innerWidth,H=innerHeight;const r=(a)=>{const l=Math.min(...a.map(x=>x.left)),u=Math.min(...a.map(x=>x.top)),d=Math.max(...a.map(x=>x.right)),b=Math.min(H-6,Math.max(...a.map(x=>x.bottom)));return [l,u,d-l,b-u].map((v,i)=>+(v/(i%2?H:W)*100).toFixed(1))};
const col=n=>{const th=[...document.querySelectorAll('#view th')].find(h=>h.offsetParent&&new RegExp('^'+n,'i').test(h.innerText.trim()));if(!th)return null;const i=[...th.parentElement.children].indexOf(th);const td=[...th.closest('table').querySelectorAll('tbody tr')].map(x=>x.children[i]).filter(c=>c&&!c.colSpan||c&&c.colSpan===1).map(c=>c.getBoundingClientRect()).filter(q=>q.top<H-30&&q.width);return r([th.getBoundingClientRect(),...td])};
return {ths:[...document.querySelectorAll('#view th')].filter(h=>h.offsetParent).map(h=>h.innerText.trim()).join('|'),cols:Object.fromEntries(t.map(n=>[n,col(n)])),btn:[...document.querySelectorAll('#view button,#view .card,#view section')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top<H-60).map(e=>[(e.innerText||'').trim().replace(/\\s+/g,' ').slice(0,30),r([e.getBoundingClientRect()])]).filter(x=>/Corte X|Ventas del turno|Campaña|Efectivo contado/.test(x[0]))}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);p=abrir(b,'vb-demo-mostrador',1500,938,1.36533)
    p.evaluate("go('clientes')");p.wait_for_timeout(900);p.screenshot(path='/tmp/web/s_fiados.png');print(p.evaluate(R,['Cta','Saldo','WhatsApp','Compras']))
    p.evaluate("go('arqueo')");p.wait_for_timeout(900);p.screenshot(path='/tmp/web/s_caja.png');print(p.evaluate(R,[]))
    p.evaluate("go('inventario')");p.wait_for_timeout(700);p.evaluate("(()=>{const f=[...document.querySelectorAll('#view button')].find(e=>/Stock bajo/.test(e.innerText));f&&f.click()})()");p.wait_for_timeout(700);p.evaluate("(()=>{const t=document.querySelector('#view table');window.scrollBy(0,t.getBoundingClientRect().top-330)})()");p.wait_for_timeout(500);p.screenshot(path='/tmp/web/s_stock.png');print(p.evaluate(R,['Stock','Precio','Margen','Costo']))
    b.close()
