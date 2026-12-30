# foto simulada de góndola: paquete de yerba con el código real del producto de la demo, para la cámara falsa del navegador
import sys;sys.path.insert(0,'/tmp')
from playwright.sync_api import sync_playwright
import subprocess
def ean(c):
    A="0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011".split();G=[x[::-1].translate(str.maketrans('01','10')) for x in A];R=[x.translate(str.maketrans('01','10')) for x in A]
    P="LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL".split()[int(c[0])]
    return '101'+''.join((A if P[i]=='L' else G)[int(d)] for i,d in enumerate(c[1:7]))+'01010'+''.join(R[int(d)] for d in c[7:])+'101'
c=sys.argv[1];s=(10-sum(int(d)*(3 if i%2 else 1) for i,d in enumerate(c[:12]))%10)%10;print('control',c[12]==str(s))
b=''.join(f'<rect x="{i*4}" width="4" height="120"/>' for i,x in enumerate(ean(c)) if x=='1')
H=f'''<body style="margin:0;width:720px;height:1280px;background:linear-gradient(#7d5a3a,#b98a5a 12%,#8a6440 13%,#d9c3a2 14%,#cbb18b 86%,#6d4c2f 87%);display:grid;place-items:center;font-family:Inter">
<div style="width:560px;height:1010px;border-radius:26px 26px 12px 12px;background:linear-gradient(100deg,#14532d,#1f7a41 40%,#17602f);box-shadow:0 40px 60px #0008,inset 18px 0 30px #ffffff22;color:#fff;text-align:center;padding:60px 30px;box-sizing:border-box"><div style="font-size:92px;font-weight:900;letter-spacing:-.04em">YERBA<br>MATE</div><div style="font-size:40px;margin-top:10px">con palo · 1 kg</div>
<div style="background:#fff;margin:70px auto 0;width:440px;padding:26px 0 14px;border-radius:8px"><svg width="380" height="170" viewBox="0 0 380 120" preserveAspectRatio="none">{b}</svg><div style="color:#000;font:700 34px 'DejaVu Sans Mono'">{c}</div></div></div>'''
with sync_playwright() as pw:
    z=pw.chromium.launch();p=z.new_page(viewport={'width':720,'height':1280});p.set_content(H);p.screenshot(path='/tmp/vd/cam.png')
    F='''<body style="margin:0;background:#efe9dd;padding:36px;width:1000px;box-sizing:border-box;font-family:Inter;color:#111"><div style="background:#fff;padding:44px;box-shadow:0 20px 50px #0005;transform:rotate(-.8deg)"><div style="display:flex;justify-content:space-between"><div><b style="font-size:38px">Bebidas del Norte S.A.</b><br>CUIT 30-71234567-1<br>IVA Responsable Inscripto</div><div style="font-size:80px;font-weight:800;border:3px solid;padding:0 26px;height:104px">A</div><div style="text-align:right"><b style="font-size:34px">FACTURA</b><br>0003-00004821<br>26/12/2026</div></div><hr><table style="width:100%;font-size:25px;border-spacing:0 14px"><tr style="text-align:left"><th>Cant.<th>Descripción<th style="text-align:right">P. unit.<th style="text-align:right">Subtotal</tr>'''+''.join(f'<tr><td>{q}<td>{n}<td align=right>$ {u}<td align=right>$ {t}' for q,n,u,t in FL)+'''</table><hr><div style="text-align:right;font-size:28px;line-height:1.6">Neto $ 236.880<br>IVA 21 % $ 49.744,80<br><b style="font-size:36px">Total $ 286.624,80</b></div><div style="color:#666;margin-top:16px">Factura de ejemplo · sin valor fiscal</div></div>''' if (FL:=[(48,'Gaseosa cola 2,25 lt','2.250','108.000'),(48,'Gaseosa lima-limón 2,25 lt','2.080','99.840'),(24,'Agua saborizada 1,5 lt','1.210','29.040')]) else ''
    p.set_viewport_size({'width':1000,'height':780});p.set_content(F);p.screenshot(path='/tmp/vd/factura.jpg',type='jpeg');z.close()
subprocess.run('ffmpeg -y -loglevel error -loop 1 -i /tmp/vd/cam.png -t 2 -r 10 -c:v mjpeg -q:v 2 -pix_fmt yuvj420p /tmp/vd/cam.mjpeg',shell=True)
