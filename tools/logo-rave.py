# Logo de Almacén RAVE en todos los tamaños del sistema, desde el original del dueño (assets/rave-original.jpg). No redibuja nada: recorta, escala y quita el fondo.
# Uso: python3 tools/logo-rave.py   (después compilar)
import base64,os,re
import numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fuente');A=R+'/assets/'
src=Image.open(A+'rave-original.jpg').convert('RGB');K=src.width/1932;bx=lambda *v:tuple(round(x*K) for x in v)
def b64(f):return base64.b64encode(open(f,'rb').read()).decode()
# mismo encuadre que el logo anterior (900 x 504)
s=1610/860;cua=src.crop(bx(960-450*s,896-252*s,960+450*s,896+252*s))
cua.resize((1800,1008),Image.LANCZOS).save(R+'/build/logo_public.png',optimize=True)
cua.resize((840,470),Image.LANCZOS).save('/tmp/lm.jpg',quality=86,subsampling=0,optimize=True,progressive=True)
menu='data:image/jpeg;base64,'+b64('/tmp/lm.jpg')
# transparente: el fondo sale por luminosidad; los colores quedan planos (dorado y blanco)
a=np.asarray(src).astype(float);L=a@[.299,.587,.114];bg=float(np.median(L[:200,:200]));gold=np.median(a[(a[...,0]-a[...,2])>150],axis=0);Lg=float(gold@[.299,.587,.114])
y0,y1=round(908*K),round(1081*K);wh=np.zeros(L.shape,bool);wh[y0:y1]=True
al=np.where(wh,(L-bg-5)/(249-bg-5),(L-bg-6)/(Lg-bg-10)).clip(0,1);rgb=np.where(wh[...,None],255.,gold)
t=Image.fromarray(np.dstack([rgb,al*255]).round().astype('uint8'),'RGBA')
t.crop(bx(485,440,1447,1352)).resize((192,182),Image.LANCZOS).save(A+'rave-marca.webp',quality=92,method=6)
f=t.crop(bx(140,440,1780,1352));f.resize((720,400),Image.LANCZOS).save(A+'rave-logo.webp',quality=90,method=6)
# portada del menú público: mismo encuadre que antes (340 x 189), al doble
v=t.crop(bx(960-450*s,896-252*s,960+450*s,896+252*s)).resize((680,378),Image.LANCZOS);v.save('/tmp/v4.webp',quality=90,method=6);v4='data:image/webp;base64,'+b64('/tmp/v4.webp')
print('fondo',bg,'dorado',gold,len(menu),len(v4))
viejoM=open(R+'/build/logo_menu.txt').read().strip();viejoV=open(R+'/pub/v4-logo.txt').read().strip();n={}
for g in('build/p0-data.js','build/p0-pub.js','build/pubdoc.html'):
    x=open(R+'/'+g).read();n[g]=(x.count(viejoM),x.count(viejoV));open(R+'/'+g,'w').write(x.replace(viejoM,menu).replace(viejoV,v4))
open(R+'/build/logo_menu.txt','w').write(menu);open(R+'/pub/v4-logo.txt','w').write(v4);open(R+'/build/logo_public.txt','w').write('data:image/png;base64,'+b64(R+'/build/logo_public.png'))
p=R+'/modulos/sistema/p65-logo-rave.js';x=open(p).read();x=re.sub(r'(window\.LOGO_MARCA=")[^"]*',lambda m:m[1]+'data:image/webp;base64,'+b64(A+'rave-marca.webp'),x);x=re.sub(r'(window\.LOGO_FINO=")[^"]*',lambda m:m[1]+'data:image/webp;base64,'+b64(A+'rave-logo.webp'),x);x=x.replace('Sale del original de 900 px (build/logo_public.png) sin redibujar nada.','Sale del original del dueño (assets/rave-original.jpg) con tools/logo-rave.py, sin redibujar nada.').replace('LOGO_MENU y LOGO_TICKET no cambian (menú público, visor de clientes y tickets).','LOGO_TICKET (impresora térmica, 384 puntos) no cambia.');open(p,'w').write(x)
print(n)
# ticket (impresora térmica, 384 puntos, sólo negro): las letras del dueño (assets/rave-letras.png)
l=Image.open(A+'rave-letras.png').convert('RGBA');W=384;w=368;h=round(l.height*w/l.width);l=l.resize((w,h),Image.LANCZOS);c=Image.new('RGBA',(W,h+16),'white');c.paste(l,(8,8),l);c.convert('L').point(lambda v:255 if v>140 else 0).convert('1').save('/tmp/lt.png',optimize=True);tk='data:image/png;base64,'+b64('/tmp/lt.png')
g=R+'/build/p0-data.js';x=open(g).read();x,k=re.subn(r'const LOGO_TICKET="[^"]*"',lambda m:'const LOGO_TICKET="'+tk+'"',x);open(g,'w').write(x);c.convert('L').save(R+'/build/logo_ticket_preview.png');print('ticket',(W,h+16),k,len(tk))
