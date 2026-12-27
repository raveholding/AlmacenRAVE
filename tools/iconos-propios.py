# V29.6 · Íconos de los siete sistemas con código propio, con el estándar de Vincular Business (ver tools/iconos-pwa.py).
# Parte del logo que cada cliente ya usa: se recorta y se escala, no se redibuja. Uso: python3 tools/iconos-propios.py <carpeta con los repos> <salida>
import sys,os
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,cv2
R,OUT=sys.argv[1:3];S=1024
def hexa(c):return tuple(int(c[i:i+2],16) for i in(1,3,5))
def abre(f,caja=None):
    im=Image.open(os.path.join(R,f)).convert('RGBA');return im.crop(caja) if caja else im
def escala(im,w,h):   # agranda suave y recupera el filo sin inventar detalle
    im=im.resize((round(w),round(h)),Image.LANCZOS);r,g,b,a=im.split();c=Image.merge('RGB',(r,g,b)).filter(ImageFilter.UnsharpMask(3.2,90,2));c.putalpha(a);return c
def plano(f,caja,fondo,rel):   # logo sobre fondo liso: el fondo del archivo se funde con el del ícono
    L=abre(f,caja);F=hexa(fondo)
    def h(m):
        b=Image.new('RGBA',(S,S),F+(255,));t=S*rel*{'any':1,'ios':.97,'mask':.76}[m];e=t/max(L.size);im=escala(L,L.width*e,L.height*e)
        d=round(S*.012);k=Image.new('L',im.size,0);ImageDraw.Draw(k).rectangle((d,d,im.width-d,im.height-d),fill=255);k=k.filter(ImageFilter.GaussianBlur(d*.6))
        if L.getextrema()[3][0]==255:im.putalpha(k)
        b.paste(im,((S-im.width)//2,(S-im.height)//2),im);return b
    return h
def simbolo(f,caja,fondo,color,rel):   # símbolo de un solo color con transparencia
    A=abre(f,caja);a=A.split()[3]
    # fuera los puntitos sueltos del archivo: queda sólo el símbolo
    x=np.asarray(a).copy();n,lab,st,_=cv2.connectedComponentsWithStats((x>30).astype('uint8'),connectivity=8);ch=[i for i in range(1,n) if st[i,4]<st[1:,4].max()*.02];x[np.isin(lab,ch)]=0;x[x<=30]=0;a=Image.fromarray(x);a=a.crop(a.getbbox())
    def h(m):
        yy,xx=np.mgrid[0:S,0:S]/S;q=np.clip(1.5-1.05*np.hypot(xx-.5,yy-.42),.75,1.5)[...,None]*np.array(hexa(fondo));b=Image.fromarray(q.clip(0,255).astype('uint8')).convert('RGBA')
        t=S*rel*{'any':1,'ios':.96,'mask':.78}[m];e=t/max(a.size);k=a.resize((round(a.width*e),round(a.height*e)),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2)).point(lambda v:max(0,min(255,round((v-88)*3.2))))
        k=Image.fromarray(cv2.morphologyEx(np.asarray(k),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))))
        b.paste(Image.new('RGBA',k.size,hexa(color)+(255,)),((S-k.width)//2,(S-k.height)//2),k);return b
    return h
def lleno(f,caja,mask,cajam):   # la imagen ocupa todo; en Android se agrega margen espejando el propio fondo
    L=abre(f,caja).convert('RGB')
    M=abre(f,cajam).convert('RGB')
    def h(m):
        im=escala((M if m=='mask' else L).convert('RGBA'),S,S).convert('RGB')
        if m=='mask' and mask<1:
            n=round(S*mask);p=(S-n)//2;x=np.asarray(im.resize((n,n),Image.LANCZOS));im=Image.fromarray(np.pad(x,((p,S-n-p),(p,S-n-p),(0,0)),mode='reflect'))
        return im.convert('RGBA')
    return h
def marco(im,ac):
    k=Image.new('L',(S*2,S*2),0);ImageDraw.Draw(k).rounded_rectangle((0,0,S*2-1,S*2-1),460,fill=255);k=k.resize((S,S),Image.LANCZOS)
    o=Image.new('L',(S*2,S*2),0);ImageDraw.Draw(o).rounded_rectangle((16,16,S*2-17,S*2-17),444,outline=255,width=20);o=o.resize((S,S),Image.LANCZOS)
    im=im.copy();im.paste(Image.new('RGBA',(S,S),hexa(ac)+(255,)),(0,0),o);im.putalpha(k);return im
K={'bacano':(plano('bacano/logo.jpg',None,'#222222',.99),'#d3263a'),
 'diparma':(plano('diparmapizzeriademo/fuente/assets/diparma-logo.webp',None,'#000000',1.0),'#ff7f00'),
 'movimiento':(lleno('movimientointeligentenc/fuente/assets/nc-logo.jpeg',(0,22,141,163),1,(0,11,152,163)),'#3de0c5'),
 'sebachavez':(plano('sebachavezcarervice/tools/logo_cliente.jpg',(34,5,304,342),'#ffffff',.88),'#1f6fb5'),
 'cannabismatica':(simbolo('cannabismatica/assets/logo.png',(0,0,195,220),'#0a0e0a','#a0de4a',.8),'#a0de4a'),
 'terps':(lleno('medicinal-terps/assets/logo.webp',(26,27,486,487),.92,None),'#e6007e'),
 'ong':(None,'#b79cff')}
def hoja():   # demo ONG: la hoja del ícono actual, más grande
    im=abre('vb-demo-ong/assets/icon-512.png',(130,118,382,428)).convert('RGB');x=np.asarray(im).astype(float);a=((x[...,2]-48)/(255-48)).clip(0,1);y=Image.new('RGBA',im.size,(255,255,255,255));y.putalpha(Image.fromarray((a*255).astype('uint8')))
    p=os.path.join(OUT,'.hoja.png');y.save(p);return simbolo(p,None,'#1c1430','#b79cff',.74)
os.makedirs(OUT,exist_ok=True);K['ong']=(hoja(),'#b79cff')
for k,(h,ac) in K.items():
    d=os.path.join(OUT,k);os.makedirs(d,exist_ok=True)
    for n,m in((192,'any'),(512,'any'),(64,'any'),(180,'ios'),(512,'mask')):
        im=h(m);im=marco(im,ac) if m=='any' else im.convert('RGB');im.resize((n,n),Image.LANCZOS).save(os.path.join(d,'%d%s.png'%(n,'m' if m=='mask' else '')))
os.remove(os.path.join(OUT,'.hoja.png'))
