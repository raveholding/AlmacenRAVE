# V29.8 · Ventanas del sistema: abre todas las que se puedan y revisa que nada quede tapado ni desborde. Uso: python3 pruebas/vt1.py file:///…/index.html
import sys
from playwright.sync_api import sync_playwright
bad=0;tot=0;errs=[]
OPEN={'cliente':"A.cedit&&A.cedit({dataset:{id:''}})",'ajuste':"A.stk&&A.stk({dataset:{id:S.products[0].id}})"}
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((1366,768),(390,800)):
        pg=b.new_context(viewport={'width':w,'height':h}).new_page();ev=pg.evaluate;pg.set_default_timeout(4000);pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto(sys.argv[1]+'#acceso');pg.wait_for_timeout(2500);ev("document.querySelector('button[data-lgu]')?document.querySelector('button[data-lgu]').click():document.querySelector('[data-act=login]').click()");pg.wait_for_timeout(2800)
        ev("document.querySelectorAll('#vbr-ov,#modal-root .ov').forEach(x=>x.remove());window.open=()=>null;window.print=()=>{}")
        for sc in ev('Object.keys(SCREENS)'):
            try:ev("s=>go(s)",sc)
            except Exception:continue
            pg.wait_for_timeout(250)
            K=ev("()=>{const v=document.getElementById('view');if(!v)return[];const s=new Set();return[...v.querySelectorAll('button[data-act]')].filter(b=>b.offsetWidth&&!b.disabled&&!/logout|reset|print|export|borr|del|csv|xls|wa/i.test(b.dataset.act)&&!s.has(b.dataset.act)&&s.add(b.dataset.act)).map(b=>b.dataset.act).slice(0,14)}")
            for a in K:
                try:
                    ev("async([s,a])=>{document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());if(curScreen!==s){go(s);await new Promise(r=>setTimeout(r,200));}const b=document.querySelector('#view button[data-act=\"'+a+'\"]');b&&b.click()}",[sc,a]);pg.wait_for_timeout(170)
                    r=ev("()=>{const o=[...document.querySelectorAll('#modal-root .ov')].pop();if(!o)return null;const d=o.querySelector('.dlg'),m=d&&d.querySelector(':scope>.mb'),f=d&&d.querySelector(':scope>.mf');if(!m)return null;const D=d.getBoundingClientRect(),F=f&&f.children.length?f.getBoundingClientRect():null;const X=[];if(D.top<-1||D.bottom>innerHeight+1)X.push('sale de pantalla');if(F&&(F.bottom>D.bottom+1||F.bottom>innerHeight+1))X.push('botones tapados');if(m.scrollWidth>m.clientWidth+3)X.push('desborda '+(m.scrollWidth-m.clientWidth));if(m.clientHeight<60&&m.scrollHeight>m.clientHeight+5)X.push('cuerpo aplastado '+m.clientHeight);return{t:d.getAttribute('aria-label'),g:!!m.querySelector('.vt-g'),X}}")
                except Exception as e:continue
                if not r:continue
                tot+=1
                if r['X']:bad+=1;print(w,sc,a,r)
                if r['g'] and w>1000:print('  dos columnas:',r['t']);pg.screenshot(path='/tmp/vt_%s.png'%a)
        pg.close()
    b.close()
print(tot,'ventanas ·',bad,'con problemas · errores JS',errs[:4])
