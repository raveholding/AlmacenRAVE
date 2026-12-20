# V27.78 · Capa GIMNASIO: el sistema es VERDE. Recorre elegir rubro, web, ingreso y TODAS las pantallas (claro/oscuro, 1280/390 px)
# y busca el naranja de las demos (#FF841A y sus tonos, matiz 20°–33°) en colores computados. Los ámbar y rojos de estado (vence, reservado) no cuentan.
# Uso: python3 fuente/pruebas/gym3.py   (demo servida en http://127.0.0.1:8765/)
import sys,json
from playwright.sync_api import sync_playwright
URL='http://127.0.0.1:8765/index.html'
JS=r"""(()=>{const out={};const isO=s=>{const m=/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g;let x,r=[];while((x=m.exec(s))){const R=+x[1],G=+x[2],B=+x[3],a=x[4]===undefined?1:+x[4];if(a<.15)continue;if([[184,134,47],[224,184,106],[201,150,62],[200,150,62]].some(c=>Math.abs(c[0]-R)+Math.abs(c[1]-G)+Math.abs(c[2]-B)<24)){r.push(x[0]);continue;}const mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(mx<180||mx-mn<120)continue;let h=0;if(mx===R)h=60*(((G-B)/(mx-mn))%6);if(h<0)h+=360;if(mx===R&&h>=20&&h<=33)r.push(x[0]);}return r;};
 const els=[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden';});
 for(const e of els){const cs=getComputedStyle(e);for(const p of ['color','backgroundColor','borderTopColor','borderBottomColor','borderLeftColor','outlineColor','backgroundImage','boxShadow','fill','stroke']){const v=cs[p];if(!v||v==='none')continue;if(p.startsWith('border')&&parseFloat(cs[p.replace('Color','Width')])===0)continue;if(p==='outlineColor'&&cs.outlineStyle==='none')continue;const o=isO(v);if(o.length){const k=(e.tagName+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''))+' '+p;out[k]=o[0];}}}
 for(const pse of ['::before','::after'])for(const e of els.slice(0,3000)){const cs=getComputedStyle(e,pse);if(cs.content==='none')continue;for(const p of ['color','backgroundColor','borderBottomColor']){const o=isO(cs[p]);if(o.length)out[(e.tagName+(e.id?'#'+e.id:'')+(typeof e.className==='string'?'.'+e.className.trim().split(/\s+/)[0]:''))+pse+' '+p]=o[0];}}
 return out;})()"""
def chooser(pg):
    if pg.locator('#vbr-ov .vbr-it[data-k=todo]').count(): pg.locator('#vbr-ov .vbr-it[data-k=todo]').click();pg.wait_for_timeout(1200)
    pg.evaluate("(()=>{const b=document.querySelector('#vbg-ov [data-v=ok]');if(b)b.click();})()")
tot={};VAL={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for theme in ('dark','light'):
        for W in (1280,390):
            ctx=b.new_context(viewport={'width':W,'height':900},is_mobile=W<500,has_touch=W<500);pg=ctx.new_page()
            pg.goto(URL);pg.wait_for_timeout(2300)
            def scan(tag,fr=None):
                r=(fr or pg).evaluate(JS)
                for k,v in r.items(): tot.setdefault(k,set()).add(f'{theme}/{W}/{tag}');VAL[k]=v
            scan('rubro');chooser(pg);pg.wait_for_timeout(800)
            fr=[f for f in pg.frames if f!=pg.main_frame];scan('web');[scan('web-frame',f) for f in fr[:1]]
            pg.goto(URL+'#acceso');pg.wait_for_timeout(1500)
            pg.evaluate("t=>{try{localStorage.setItem('rave.theme',t);themeApply();}catch(e){}}",theme);pg.wait_for_timeout(300);scan('ingreso')
            pg.locator('.lg-qs button',has_text='ADMIN').first.click();pg.wait_for_timeout(1500)
            ids=pg.evaluate("Object.keys(SCREENS).filter(k=>scrOk(k)&&uxVis(k))") if len(sys.argv)<2 or not sys.argv[1] else sys.argv[1].split(',')
            for k in ids:
                pg.evaluate("k=>go(k)",k);pg.wait_for_timeout(250);pg.evaluate("$$('#modal-root .ov').forEach(o=>o.remove())");scan(k)
            ctx.close()
    b.close()
print(len(tot),'elementos naranjas')
res=len(tot)==0
print(('OK   ' if res else 'FALLA ')+'ningún naranja de las demos visible (claro y oscuro, compu y celular)')
for k,v in sorted(tot.items(),key=lambda x:-len(x[1]))[:80]: print(k,'|',VAL.get(k),'|',sorted(v)[:3])

sys.exit(0 if res else 1)
