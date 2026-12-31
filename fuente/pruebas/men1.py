# Menú ordenado y módulos con interruptor (p102). Uso: men1.py <carpeta de demos> [<carpeta anterior para comparar>] [demos…]
import sys,os
from playwright.sync_api import sync_playwright
N,V=sys.argv[1],(sys.argv[2] if len(sys.argv)>2 else '')
DS=sys.argv[3:] or sorted(os.listdir(N));mal=[];n=0
def ok(c,t):
    global n;n+=1
    if not c:mal.append(t);print('  MAL',t)
VIS="()=>[...new Set(NAV.map(x=>x[0]))].filter(uxVis).sort()"
def abre(b,c,d,w=1366,h=900):
    g=b.new_context(viewport={'width':w,'height':h}).new_page();g.err=[];g.on('pageerror',lambda e:g.err.append(str(e)));g.on('console',lambda m:g.err.append(m.text) if m.type=='warning' and 'menu' in m.text else None)
    g.goto(f'file://{c}/{d}/index.html#acceso');g.wait_for_timeout(2200);g.evaluate("()=>{const b=document.querySelector('.lg-qs button');if(b)b.click();else{user=S.users[0];go('inicio')}}");g.wait_for_timeout(1500);g.add_style_tag(content='#vbr-ov,#vbg-ov{display:none!important}');return g
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for d in DS:
        g=abre(b,N,d);print('##',d);v=g.evaluate(VIS)
        if V:
            a=abre(b,V,d);x=a.evaluate(VIS);ok(not set(x)-set(v),f'{d}: se perdieron {set(x)-set(v)}');ok(not set(v)-set(x),f'{d}: aparecieron {set(v)-set(x)}')
            if a.evaluate("()=>S.users&&S.users.length>1"):
                R="()=>{const o={},u=user;for(const x of S.users){user=x;o[x.role]=[...new Set(NAV.map(k=>k[0]))].filter(uxVis).sort().join()}user=u;return o}"
                ok(a.evaluate(R)==g.evaluate(R),f'{d}: un puesto ve otra cosa')
            a.context.close()
        # cada pantalla visible: abre, está en una sola entrada y su pestaña queda marcada
        r=g.evaluate("""async()=>{const E=[];for(const k of [...new Set(NAV.map(x=>x[0]))].filter(uxVis)){go(k);await new Promise(r=>setTimeout(r,60));if(curScreen!==k){E.push('no abre '+k);continue}
          const on=[...document.querySelectorAll('#side a[data-ux].on')];if(on.length!==1)E.push(k+' marcada en '+on.length+' entradas');
          const gr=Object.keys(UX_GROUPS).filter(x=>UX_GROUPS[x].items.some(i=>i[0]===k));if(gr.length>1&&!gr.includes('gym'))E.push(k+' en '+gr);
          if(gr.length&&uxGroupItems(gr[0]).length>1&&!document.querySelector('#view .ux-tabs a.on'))E.push(k+' sin pestaña');}
          const T=[...document.querySelectorAll('#side a[data-ux] .sp')].map(x=>x.textContent);T.forEach((t,i)=>{if(T.indexOf(t)!==i)E.push('repetido '+t)});if([...document.querySelectorAll('#side a[data-ux],#side button.ux-sec')].filter(x=>x.offsetParent).length>20)E.push('menú largo');return E}""")
        ok(not r,f'{d}: {r}')
        # módulos: todos los renglones prenden y apagan
        r=g.evaluate("""async()=>{const E=[],W=()=>new Promise(r=>setTimeout(r,25));const F=()=>Object.values(VB_FUNCION.temas()).flat(),L=F(),ks=L.map(r=>r.k);ks.forEach((k,i)=>{if(ks.indexOf(k)!==i)E.push('repetido '+k)});
          const antes=JSON.stringify(S.products.length+S.sales.length+S.customers.length);
          for(const r of L){if(r.ok===false)continue;const M0=JSON.stringify(giCfg());const click=v=>r.act==='giMod'?giSetMod(r.k,v):r.act==='mnMod'?VB_FUNCION.poner(r.k,v):(A.vbfFx({dataset:{k:r.k}}),'');const de=()=>{const x=F().find(x=>x.k===r.k);return x&&x.on};
           const e1=click(!r.on);if(e1){if(!/^Primero apagá/.test(e1))E.push(r.k+': '+e1);continue}if(de()===r.on)E.push(r.k+' no cambia ('+r.on+')');
           const scr=r.act==='mnMod'?r.scr:'';if(scr&&uxVis(scr)===r.on)E.push(r.k+' pantalla no acompaña');
           const e2=click(r.on);if(e2)E.push(r.k+' vuelve: '+e2);if(de()!==r.on)E.push(r.k+' no vuelve');/* lo que dependía de esto también vuelve */const M1=JSON.parse(M0);GI_MODS.forEach(m=>{if((m.dep||[]).includes(r.k)&&M1[m.k])giSetMod(m.k,true)});}
          if(antes!==JSON.stringify(S.products.length+S.sales.length+S.customers.length))E.push('cambiaron datos');return E}""")
        ok(not r,f'{d} módulos: {r}')
        v2=g.evaluate(VIS);ok(set(v)<=set(v2),f'{d}: tras prender y apagar faltan {set(v)-set(v2)}')
        g.evaluate("go('modulos')");g.wait_for_timeout(300);ok(g.locator('.mn-g').count()>=6,f'{d}: módulos sin temas');ok(g.evaluate("document.body.scrollHeight")<2300,f'{d}: Módulos largo {g.evaluate("document.body.scrollHeight")}')
        g.fill('#mn-q','calendario');g.wait_for_timeout(150);ok(g.locator('.mn-g .vbm-row:visible').count()==1,f'{d}: buscador')
        g.fill('#mn-q','');g.wait_for_timeout(100);g.locator('.mn-g>summary').first.click();ok(g.locator('.mn-g .vbm-row:visible').count()>2,f'{d}: abrir tema')
        g.evaluate("go('config')");g.wait_for_timeout(400);ok(g.locator('#nfc-card').count()==0 or not g.evaluate("uxVis('dispositivos')"),f'{d}: NFC repetido en Configuración')
        ok(not g.err,f'{d}: errores {g.err[:3]}');g.context.close()
        g=abre(b,N,d,390,844)
        for k in ('modulos','config','inventario','clientes'):
            g.evaluate(f"go('{k}')");g.wait_for_timeout(250);ok(g.evaluate("document.documentElement.scrollWidth")<=392,f'{d}: {k} se sale en el celular')
        g.context.close()
    b.close()
print(f'{n-len(mal)}/{n}');sys.exit(bool(mal))
