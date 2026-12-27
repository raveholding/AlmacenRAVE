# Ícono PWA desde el logo ORIGINAL del cliente (no redibuja: recorta, colorea y engrosa apenas el trazo)
import os
import numpy as np
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'fuente')
from PIL import Image,ImageDraw,ImageFilter,ImageFont
src=Image.open(os.path.join(D,'assets/rave-original.jpg')).convert('RGB');K=src.width/1932
a=np.asarray(src).astype(float);L=a@[.299,.587,.114];bg=float(np.median(L[:200,:200]));gold=np.median(a[(a[...,0]-a[...,2])>150],axis=0);Lg=float(gold@[.299,.587,.114])
y0,y1=round(908*K),round(1081*K);wh=np.zeros(L.shape,bool);wh[y0:y1]=True
al=np.where(wh,(L-bg-5)/(249-bg-5),(L-bg-6)/(Lg-bg-10)).clip(0,1)
G=Image.fromarray((np.where(wh,0,al)*255).astype('uint8'));B=Image.fromarray((np.where(wh,al,0)*255).astype('uint8'))
def ic(N,crop,anch,grueso,sq=True):
    S=2048;x0,ya,x1,yb=[round(v*K) for v in crop];W=round(S*anch);H=round(W*(yb-ya)/(x1-x0))
    def m(M,g):
        M=M.crop((x0,ya,x1,yb)).resize((W,H),Image.LANCZOS)
        if g>0:M=M.filter(ImageFilter.GaussianBlur(g)).point(lambda v:min(255,int(max(0,v-26)*3.2)))
        return M
    yy,xx=np.mgrid[0:S,0:S]/S;r=np.hypot(xx-.5,yy-.42);f=np.clip(1.10-.28*r,.9,1.1)[...,None]*np.array([0x26]*3)
    im=Image.fromarray(f.clip(0,255).astype('uint8')).convert('RGB');px,py=(S-W)//2,(S-H)//2
    t=np.linspace(0,1,H)[:,None,None];gr=(np.array([0xE5,0xA9,0x4C])*(1-t)+np.array([0xC9,0x86,0x2B])*t);gr=Image.fromarray(np.broadcast_to(gr,(H,W,3)).astype('uint8'))
    im.paste(gr,(px,py),m(G,grueso));im.paste(Image.new('RGB',(W,H),(0xF7,0xF5,0xF0)),(px,py),m(B,grueso*.45))
    if sq:
        R=int(S*.225);e=int(S*.009);ImageDraw.Draw(im).rounded_rectangle((e,e,S-e,S-e),R-e,outline=(0xC9,0x86,0x2B),width=int(S*.008))
        k=Image.new('L',(S,S),0);ImageDraw.Draw(k).rounded_rectangle((0,0,S-1,S-1),R,fill=255);im=im.convert('RGBA');im.putalpha(k)
    return im.resize((N,N),Image.LANCZOS)
full=(140,440,1780,1352);O=os.path.join(D,'assets/pwa/')
# V29.2 · ícono A aprobado: logo completo. Se genera una vez (python3 tools/icono-rave.py) y build.py copia los archivos
for n in(192,512):ic(n,full,.90,2.2).save(O+'app-%d.png'%n)
ic(180,full,.86,3,False).convert('RGB').save(O+'app-180.png')   # iPhone: fondo entero, el teléfono redondea
ic(512,full,.70,2.2,False).convert('RGB').save(O+'app-512m.png') # Android recorta en círculo: logo dentro de la zona segura
