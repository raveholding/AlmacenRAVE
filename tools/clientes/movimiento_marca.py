#!/usr/bin/env python3
"""Movimiento Inteligente: web pública y app del alumno con su marca, sobre las del gimnasio de la fuente única.
Uso: python3 tools/clientes/movimiento_marca.py <carpeta con index.html>"""
import sys,os,re,json,base64
d=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));A=H+'/../../fuente/modulos/capas/gimnasio/archivos/'
R=lambda f:open(f,encoding='utf8').read()
def W(f,s):open(f,'w',encoding='utf8').write(s)
FONTS='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700;800&family=Jost:wght@400;500;600&display=swap">'
# web
doc=R(A+'gym-web-base.html')
for a,b in dict(NAME='Movimiento Inteligente',KEY='minc',NC='true',WAFB='5493874484132',BG='#060b21',BG2='#0b1440',CARD='rgba(255,255,255,.06)',ACC='#3de0c5',ACC2='#6ff0da',FD="'Fraunces',Georgia,serif",FU="'Jost',system-ui,sans-serif",
  BODYBG='radial-gradient(620px 480px at 10% 0%,rgba(61,224,197,.16),transparent 70%),radial-gradient(620px 520px at 95% 30%,rgba(255,106,169,.12),transparent 70%),#060b21',FONTS=FONTS).items():doc=doc.replace('__'+a+'__',b)
doc=doc.replace('/*VBKIT*/',R(A+'gym-web-kit.js'))
js=json.dumps(doc,ensure_ascii=False).replace('</','<\\/').replace('<!--','<\\!--').replace('<script','<\\script')
p=d+'/index.html';s=R(p);k='const GYM_PUB_DOC=';i=s.index(k)+len(k);_,n=json.JSONDecoder(strict=False).raw_decode(re.sub(r'\\([!s])(?=--|cript)',r' \1',s[i:i+4_000_000]));s=s[:i]+js+s[i+n:]
s=re.sub(r'<title>[^<]*</title>','<title>Movimiento Inteligente · Entrenamiento personalizado · Nahuel Cornu</title>',s,count=1)
# no es una demo: textos y verde del gimnasio
for a,b in [(' (demo de evaluación, datos de ejemplo)',''),("${IS_CLIENT?'':' · demo de evaluación'}",''),('Costos de la demo: de ejemplo','Los costos que traen los productos de ejemplo no son reales'),('Hecho en la demo','Hecho'),('vista previa de la demo','vista previa'),('Datos de la demo','Datos de ejemplo'),
  ('#c6f135','#3de0c5'),('#C6F135','#3de0c5'),('#d4ff4a','#6ff0da'),('#9fca12','#14b8a6'),('198,241,53','61,224,197'),('#3f6212','#0f766e'),('#4d7c0f','#0f766e'),('#2b3510','#123a5c'),('#1a2205','#04122a'),('#181c10','#0b1f2e')]:
    n=s.count(a)
    if not n and not a.startswith('#C'):print('aviso, no estaba:',a)
    s=s.replace(a,b)
W(p,s)
# app del alumno
q=R(A+'socio.html');logo='data:image/jpeg;base64,'+base64.b64encode(open(H+'/movimientointeligente.jpg','rb').read()).decode()
def r(a,b,n=1):
    global q
    assert q.count(a)>=1,a[:80];q=q.replace(a,b) if n==0 else q.replace(a,b,n)
r('content="#161616"','content="#060b21"');r('<title>App del socio · Mi Gimnasio · Sistema VB</title>','<title>App del alumno · Movimiento Inteligente</title>')
r('family=Poppins:wght@400;500;600;700;800&display=swap','family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Jost:wght@300;400;500;600&display=swap')
r("""  --bg:#161616; --glass:rgba(255,255,255,.055); --glass-2:rgba(255,255,255,.09); --rim:rgba(255,255,255,.08);""","""  --bg:#060b21; --glass:rgba(255,255,255,.07); --glass-2:rgba(255,255,255,.12); --rim:rgba(255,255,255,.22);""")
r('--fg:#f4f4f5; --muted:#a1a1aa; --field:#1f1f1f;','--fg:#eaeefb; --muted:#9ea9cc; --field:rgba(4,10,34,.55);');r('--teal:#c6f135; --pink:#9fca12;','--teal:#3de0c5; --pink:#ff6aa9;')
r('--on-solid:#0b0b0b;','--on-solid:#04122a;');r('--blob1:rgba(198,241,53,.10); --blob2:rgba(198,241,53,.05); --blob3:rgba(255,255,255,.03);','--blob1:rgba(61,224,197,.22); --blob2:rgba(255,106,169,.18); --blob3:rgba(86,110,255,.2);')
r("--font-d:'Poppins','Segoe UI',system-ui,sans-serif; --font-u:'Poppins','Segoe UI',system-ui,sans-serif;","--font-d:'Fraunces',Georgia,'Times New Roman',serif; --font-u:'Jost','Segoe UI',system-ui,sans-serif;")
r('--teal:#4d6b00; --pink:#3f5800;','--teal:#0a8a78; --pink:#b81d65;',0)
q=re.sub(r"const LOGO='data:[^']*'","const LOGO='%s'"%logo,q,count=1)
r("b:'Mi Gimnasio',o:'Demo',ac:'',w:'5493874484132',n:'Lucía Ferreyra',c:'MI-DEMO01',p:'Pase libre',pr:38000","b:'Movimiento Inteligente',o:'Nahuel Cornu',ac:'',w:'',n:'Lucía (ejemplo)',c:'MI-00001',p:'2 sesiones semanales',pr:40000")
r("pay:['https://link.mercadopago.com.ar/migimnasio','mi.gimnasio']","pay:['','']");q=q.replace("[['Batido de proteína gratis',10],['Una clase de personal de regalo',20]]","[['Una sesión extra de regalo',10]]")
for a,b in [('app del socio. Cada socio','app del alumno. Cada alumno'),('sistema del gimnasio','sistema de Nahuel'),('App del socio','App del alumno'),('APP DEL SOCIO','APP DEL ALUMNO'),('que te mandó el gimnasio','que te mandó Nahuel'),('En el bar del gimnasio','En el bar'),('Mapa del gimnasio','Mapa del lugar'),('de este gimnasio','de este lugar'),('svbgym-','minc-'),('#c6f135','#3de0c5'),('198,241,53','61,224,197'),('#9fca12','#14b8a6')]:q=q.replace(a,b)
W(d+'/socio.html',q)
m=d+'/app.webmanifest';j=json.load(open(m,encoding='utf8'));j.update(name='Movimiento Inteligente · Sistema',short_name='Mov. Inteligente',description='Gestión del entrenamiento: alumnos, agenda, programas, cobros y caja.',background_color='#060b21',theme_color='#060b21',
 shortcuts=[{'name':'Agenda','url':'./#panel/gagenda'},{'name':'Alumnos','url':'./#panel/gsocios'},{'name':'Vender','url':'./#panel/vender'}]);W(m,json.dumps(j,ensure_ascii=False,indent=1));print('marca Movimiento Inteligente ok')
