"""El botón de tema claro/oscuro usa SIEMPRE el ícono 🌓 (pedido del dueño de VB, 31/12/2026), en todos los sistemas de Vincular Business.
Cambia sólo textos conocidos en .html y .js ya armados o en la fuente; agrega el dibujo a los juegos de íconos que no lo traen y renueva el ?v= de los .js.
Uso: python3 tools/mejoras/luna.py <carpeta> [<carpeta>…]   (se puede repetir: si ya está, no toca nada)"""
import sys,os,re,hashlib
H=os.path.dirname(os.path.abspath(__file__));import base64;IC='data:image/webp;base64,'+base64.b64encode(open(H+'/../iconos/luna.webp','rb').read()).decode()   # dibujo elegido por el dueño (formas de Noto Emoji, licencia Apache 2.0, con sombreado)
IMG='<img alt=🌓 width=22 height=22 style=display:block;margin:auto src='+IC+'>'   # sin comillas: va dentro de textos JS y de la tienda, que no usa el juego de íconos
BTN='<button type="button" class="btn sm bp-ic bp-th" data-act="bpTheme" aria-label="Cambiar tema claro u oscuro" title="Tema claro u oscuro" style="width:42px;height:42px;padding:0;display:inline-grid;place-items:center;font-size:20px;border-radius:12px;margin-left:auto">🌓</button>'
R=[('data-act="theme" title="Tema claro/oscuro">◐<','data-act="theme" title="Tema claro/oscuro">'+IMG+'<'),('data-act="theme">◐<','data-act="theme" aria-label="Tema claro u oscuro">'+IMG+'<'),("'◐',()=>ACT.theme()","'🌓',()=>ACT.theme()"),('theme-ic">☀️<','theme-ic">🌓<'),('theme-ic\\">☀️<','theme-ic\\">🌓<'),("ic.textContent=dark?'☀️':'🌙'","ic.innerHTML='"+IMG+"'"),("ic.textContent='🌓'","ic.innerHTML='"+IMG+"'"),('aria-label="Tema">🌓</button>','aria-label="Tema">'+IMG+'</button>'),("b.textContent=d?'☀️':'🌙'","b.textContent='🌓'"),("im(o?'☀️':'🌙')","im('🌓')"),("e=l?'🌙':'☀️'","e='🌓'"),("e = o ? '☀️' : '🌙'","e = '🌓'"),('ae=U?"☀️":"🌙"','ae="🌓"'),
 ("'☀️ Tema claro'","'🌓 Tema claro'"),("'🌙 Tema oscuro'","'🌓 Tema oscuro'"),('"☀️ Tema claro"','"🌓 Tema claro"'),('"🌙 Tema oscuro"','"🌓 Tema oscuro"'),("b.textContent=d?'☀️ Modo claro':'🌙 Modo oscuro'","b.innerHTML='"+IMG.replace('display:block;margin:auto','vertical-align:middle;margin-right:7px')+"'+(d?'Modo claro':'Modo oscuro')"),
 ('fe(themeIsLight() ? "🌙" : "☀")','fe("🌓")')]
LG=re.compile(r"(class=\"lg-util\">(?:\$\{typeof appBtn==='function'\?appBtn\(\):'<span></span>'\}|<span></span>))\$\{(?:typeof themeBtn==='function'\?themeBtn\(\):''|themeBtn\(\))\}")
DIC=re.compile(r'"🌙"(: ?)"data:image/')
for d in sys.argv[1:]:
    ch=[]
    for r,ds,fs in os.walk(d):
        ds[:]=[x for x in ds if x not in('.git','node_modules')]
        for f in fs:
            p=os.path.join(r,f)
            if not f.endswith(('.html','.js')) or os.path.getsize(p)>3e7:continue
            try:s=open(p,encoding='utf8',newline='').read()
            except UnicodeDecodeError:continue
            t=s
            for a,b in R:t=t.replace(a,b)
            t=LG.sub(lambda m:m.group(1)+BTN,t)
            t=re.sub(r'("🌓": ?")data:image/[^"]+"',lambda m:m.group(1)+IC+'"',t)
            m=DIC.search(t)
            if m and not re.search(r'"🌓": ?"data:',t):t=t[:m.start()]+'"🌓"'+m.group(1)+'"'+IC+'",'+t[m.start():]
            if t!=s:open(p,'w',encoding='utf8',newline='').write(t);ch.append(p)
    for p in [x for x in ch if x.endswith('.js')]:   # los .js con huella en la dirección
        n=os.path.basename(p);v=hashlib.sha256(open(p,'rb').read()).hexdigest()[:10]
        for b in(os.path.dirname(p),os.path.dirname(os.path.dirname(p))):
            i=os.path.join(b,'index.html')
            if os.path.exists(i):
                s=open(i,encoding='utf8',newline='').read();t=re.sub(re.escape(n)+r'\?v=[0-9a-f]{10}\b',n+'?v='+v,s)
                if t!=s:open(i,'w',encoding='utf8',newline='').write(t)
    print(os.path.basename(d.rstrip('/')),len(ch),' '.join(os.path.relpath(x,d) for x in ch[:8]))
