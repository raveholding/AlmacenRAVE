# V29.5 · Íconos de la app instalada: cada demo o cliente con SU logo y SU color (antes todos llevaban un «VB» genérico).
# Lee el logo que ya usa cada sistema (tools/demos/*.svg, tools/clientes/*.svg, ropa-logo.png): no lo redibuja; toma el símbolo, el nombre y el color.
# Uso: python3 tools/iconos-pwa.py            → deja tools/iconos/pwa/<logo>/app-{180,192,512,512m}.png; build.py los copia solo según KINI_LOGO.
import os,re,glob,subprocess,sys
from PIL import Image,ImageDraw,ImageFilter,ImageFont
H=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(H,'iconos/pwa');F='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
def mez(c,o,t):a=[int(c[i:i+2],16) for i in(1,3,5)];b=[int(o[i:i+2],16) for i in(1,3,5)];return'#%02x%02x%02x'%tuple(round(x*(1-t)+y*t) for x,y in zip(a,b))
def ancho(t,s):return ImageFont.truetype(F,200).getlength(t)*s/200
def lineas(t):
    t=t.replace(' · ',' ')
    if len(t)<=12 or ' ' not in t:return[t]
    P=t.split(' ');return min(([' '.join(P[:i]),' '.join(P[i:])] for i in range(1,len(P))),key=lambda L:max(map(len,L)))
def marco(cuerpo,ac,modo,esc=1):   # modo: any (esquinas redondas y borde fino) · ios (cuadrado lleno) · mask (Android recorta: logo al 74 %)
    k={'any':1,'ios':.94,'mask':.74}[modo]*esc;b='<rect x="4" y="4" width="504" height="504" rx="111" fill="none" stroke="%s" stroke-width="5"/>'%ac if modo=='any' else ''
    r=' rx="115"' if modo=='any' else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 512 512"><defs><radialGradient id="f" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#232326"/><stop offset="1" stop-color="#0b0b0c"/></radialGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{mez(ac,"#ffffff",.32)}"/><stop offset="1" stop-color="{ac}"/></linearGradient></defs><rect width="512" height="512"{r} fill="url(#f)"/>{b}<g transform="translate(256 256) scale({k:.3f}) translate(-256 -256)">{cuerpo}</g></svg>'
def cuerpo_vb(s):
    ac=re.search(r'<g fill="none" stroke="(#\w{6})"',s).group(1);nom=re.search(r'font-weight="700" fill="#ffffff"[^>]*>([^<]+)<',s).group(1);L=lineas(nom)
    tam=min(92 if len(L)==1 else 66,*(424*1/ancho(t,1) for t in L));alto=tam*1.04*len(L);m=2.75 if len(L)==1 else 2.45
    hs=88*m;y0=(512-(hs+34+alto*.86))/2
    # el símbolo mide de x=1 a 121 y de y=3 a 87 en el logo original
    if 'M8 20' in s:   # logo de un cliente armado con el símbolo anterior (Repuestos T): queda como está
        iso=f'<g transform="translate({256-61*m:.1f} {y0-3*m:.1f}) scale({m})"><path d="M8 20 L38 80 L68 20" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="url(#g)" stroke-width="9" stroke-linecap="round"><path d="M82 18a22 22 0 0 1 0 26"/><path d="M97 7a40 40 0 0 1 0 48"/></g></g>'
    else:   # logo final de Vincular Business (2/1/2027)
        n=hs/117;iso=f'<g transform="translate({256-99.5*n:.1f} {y0-35*n:.1f}) scale({n:.4f})"><path d="M38 62L76 140L114 62" fill="none" stroke="#fff" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="url(#g)" stroke-width="12" stroke-linecap="round"><path d="M134.41 55.55A45 45 0 0 1 134.41 108.45"/><path d="M152.20 42.62A67 67 0 0 1 152.20 121.38"/></g></g>'
    y=y0+hs+34+tam*.74
    tx=''.join(f'<text x="256" y="{y+i*tam*1.04:.1f}" font-family="Liberation Sans,Arial" font-weight="700" font-size="{tam:.1f}" fill="#fff" text-anchor="middle">{t}</text>' for i,t in enumerate(L))
    return iso.replace('url(#g)',mez(ac,'#ffffff',.14))+tx,ac
def cuerpo_gym(s):
    c=re.sub(r'<svg[^>]*>|</svg>|<rect[^>]*/>','',s);c=re.sub(r'<text[^>]*>VINCULAR[^<]*</text>','',c)
    return '<g transform="translate(-14 -14) scale(2.7)">'+c+'</g>',re.search(r'stroke="(#\w{6})"',s).group(1)
def guarda(k,hacer):
    d=os.path.join(OUT,k);os.makedirs(d,exist_ok=True)
    for n,modo in(('192','any'),('512','any'),('180','ios'),('512m','mask')):
        im=hacer(modo);N=int(n.strip('m'));im=im.resize((N,N),Image.LANCZOS)
        if modo!='any':im=im.convert('RGB')
        im.save(os.path.join(d,'app-%s.png'%n),optimize=True)
def svg(c,ac):
    def h(m):
        p=subprocess.run(['rsvg-convert','-w','1024','/dev/stdin'],input=marco(c,ac,m).encode(),capture_output=True,check=True);import io;return Image.open(io.BytesIO(p.stdout)).convert('RGBA')
    return h
def foto(f,ac,rel=.86,nit=False,fondo=None):   # logo en imagen: se escala el archivo original
    L=Image.open(f).convert('RGBA');L=L.crop(L.getbbox())
    def h(m):
        b=svg('',ac)(m) if fondo is None else Image.new('RGBA',(1024,1024),fondo);t=round(1024*rel*{'any':1,'ios':.96,'mask':.74}[m]);e=t/max(L.size);im=L.resize((round(L.width*e),round(L.height*e)),Image.LANCZOS)
        if nit:   # logo de dos tonos: se suavizan los bordes al agrandar y el fondo negro se vuelve transparente
            g=im.convert('L').filter(ImageFilter.GaussianBlur(2.2)).point(lambda v:max(0,min(255,(v-96)*4)));im=Image.new('RGBA',im.size,(255,255,255,255));im.putalpha(g)
        b.paste(im,((1024-im.width)//2,(1024-im.height)//2),im);return b
    return h
if __name__=='__main__':
    if len(sys.argv)>3 and sys.argv[1]=='foto':   # cliente con logo en imagen: foto <archivo> <nombre> <#fondo> [relación]
        guarda(sys.argv[3],foto(sys.argv[2],'#888888',float(sys.argv[5]) if len(sys.argv)>5 else .9,fondo=sys.argv[4]));sys.exit()
    for f in sorted(glob.glob(H+'/demos/*.svg')+glob.glob(H+'/clientes/*.svg')):
        k=os.path.basename(f)[:-4]
        if k.endswith('-ticket') or k=='gratis':continue   # gratis: lleva el ícono de Vincular Business solo, sin nombre
        s=open(f,encoding='utf8').read();guarda(k,svg(*(cuerpo_gym(s) if k=='gimnasio' else cuerpo_vb(s))))
    guarda('ropa-logo',foto(H+'/demos/ropa-logo.png','#C9A24A',.86,nit=True))
