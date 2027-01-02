"""Terminación del punto de venta GRATIS: python3 free_post.py <carpeta armada> <web|instalable> [url nube] [clave publicable]
 web: respaldo en la nube, contacto y catálogos por código; se publica en vincularbusiness.com.ar/gratis/usar
 instalable: un solo archivo que se abre desde la PC (file://), sin conexiones salientes."""
import sys,re,json,os
d,modo=sys.argv[1:3];p=os.path.join(d,'index.html');s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert a in s,'no encontrado: '+a[:80]
    s=s.replace(a,b,n)
# fotos de ejemplo de bebidas (sólo las usa el catálogo de Almacén RAVE): 1 MB menos para descargar
n0=len(s);s=re.sub(r'"(?:promo|vino)-\d+": ?"data:image/[a-z]+;base64,[A-Za-z0-9+/=]+"(, ?)?','',s);s=re.sub(r'(const IMGS=\{[^}]*?), ?\}',r'\1}',s,count=1)
s=re.sub(r'<title>[^<]*</title>','<title>VB Punto de Venta · Edición gratuita</title>',s,count=1)
s=s.replace('Abriendo la demo…','Abriendo tu punto de venta…')
if 'name="robots"' not in s: rep('</title>','</title>\n<meta name="robots" content="noindex,nofollow">')
c=re.search(r'(http-equiv="Content-Security-Policy" content=")([^"]*)"',s);P=c.group(2)
of=' '.join('https://%s.%s.org'%(a,b) for b in('openfoodfacts','openbeautyfacts','openproductsfacts') for a in('world','images','static'))
if modo=='web':
    url,key=sys.argv[3].rstrip('/'),sys.argv[4];assert re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',url) and key.startswith('sb_publishable_')
    s=s.replace('__VB_SUPABASE_URL__',url).replace('__VB_SUPABASE_KEY__',key);con="'self' "+url+' https://firestore.googleapis.com https://accounts.google.com/gsi/ '+of
else:
    con="'none'";s=re.sub(r'"google": "[^"]*"','"google": false',s,count=1)   # desde un archivo de la PC Google no deja ingresar
P2=re.sub(r'connect-src [^;]*','connect-src '+con,P);s=s.replace(c.group(0),c.group(1)+P2+'"',1)
if modo=='web':
    rep("fetch('./?t='","fetch('./usar?t='");rep("put('./',r.clone())","put('./usar',r.clone())");rep('Tus datos no se tocan; te va a pedir la clave.','Tus datos no se tocan.')
if modo!='web': s=re.sub(r'\n?<link rel="manifest"[^>]*>','',s)
open(p,'w',encoding='utf8').write(s)
if modo=='web':
    f=os.path.join(d,'app.webmanifest');m=json.load(open(f,encoding='utf8'));m.update(id='/?app=vb-punto-de-venta-gratis',name='VB Punto de Venta',short_name='VB Ventas',description='Punto de venta gratis: ventas, caja, stock, clientes y reportes.',start_url='./usar#acceso',shortcuts=[{'name':'Vender','url':'./usar#panel/vender'}])
    json.dump(m,open(f,'w',encoding='utf8'),ensure_ascii=False,indent=1)
    w=os.path.join(d,'sw.js');t=open(w,encoding='utf8').read()
    # la página vive en /gratis/usar (no en /gratis/, que es la presentación de la web)
    t=t.replace("'./','./app.webmanifest?i=2','./club.webmanifest?i=2',","'./usar','./app.webmanifest?i=2',").replace("c.put('./',cp)","c.put('./usar',cp)").replace("caches.match('./')","caches.match('./usar')")
    assert "'./'" not in t,'queda ./ en sw.js'
    open(w,'w',encoding='utf8').write(t)
if os.path.exists(os.path.join(d,'club.webmanifest')): os.remove(os.path.join(d,'club.webmanifest'))
print('free',modo,len(s)-n0,len(s))
