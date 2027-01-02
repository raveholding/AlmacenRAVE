#!/usr/bin/env python3
"""Control antes de publicar (2/1/2027). Frena dos fallas que ya pasaron en Almacén RAVE:
 1) la clave de la nube mal formada (nadie podía ingresar) y 2) una versión con nube sin el arreglo de velocidad (1 minuto para entrar).
 También frena si quedó una clave SECRETA en un archivo que se publica.
Lo llama solo tools/controlar-identidad.sh. A mano: python3 tools/controlar-publicacion.py "Repo=/carpeta" …"""
import os,re,sys
mal=0
SECRETAS=[('clave secreta de Supabase',r'sb_secret_[A-Za-z0-9_-]{20,}'),('clave privada',r'-----BEGIN (?:RSA |EC )?PRIVATE KEY-----\s*[A-Za-z0-9+/=]{20}'),('clave de Mercado Pago',r'APP_USR-\d{10,}-\d{6}-[0-9a-f]{20,}'),('clave de GitHub',r'\bgh[pousr]_[A-Za-z0-9]{36}\b|github_pat_[A-Za-z0-9_]{60,}'),('contraseña de base',r'postgres(?:ql)?://[^:\s\'"]+:[^@\s\'"]{6,}@db\.')]
def paginas(d):
    for r,ds,fs in os.walk(d):
        ds[:]=[x for x in ds if x not in('.git','node_modules','t','test','pruebas','tools','fuente','supabase','docs','viejo')]
        for f in fs:
            if f.endswith(('.html','.js')) and not f.endswith('.test.js'):yield os.path.join(r,f)
for a in sys.argv[1:]:
    n,_,d=a.partition('=')
    if not d or not os.path.isdir(d):continue
    err=[];nube=False
    for f in paginas(d):
        s=open(f,encoding='utf8',errors='replace').read();q=os.path.relpath(f,d)
        for m in re.finditer(r'''(["'`])(\s*sb_publishable_(?:(?!\1).)*)\1''',s,re.S):
            k=m.group(2)
            if '${' in k or not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{20,60}',k):
                if re.fullmatch(r'sb_publishable_[^A-Za-z0-9]*',k) or len(k)<30:continue  # texto de ayuda, no una clave
                err.append(f'{q}: la clave de la nube está mal formada (repetida, cortada o con espacios). Así nadie puede ingresar.')
        for t,rx in SECRETAS:
            if re.search(rx,s):err.append(f'{q}: hay una {t} a la vista. No publicar y cambiarla.')
        # sistemas de la base común con nube: tienen que traer la huella recordada
        if 'function collectAll(' in s and re.search(r'https://[a-z]{20}\.supabase\.co',s):
            nube=True
            if 'huellaDe(' not in s:err.append(f'{q}: tiene nube y le falta el arreglo de velocidad. Volver a armarlo con la base actual.')
        # sistemas ONG con nube (config.js con dirección de la nube)
        if os.path.basename(f) in('app.min.js','m-nube.js') and 'solicitudes_listar' in s and 'sync_push' in s:
            c=os.path.join(os.path.dirname(f),'config.js')
            if os.path.isfile(c) and re.search(r'https://[a-z]{20}\.supabase\.co',open(c,encoding='utf8').read()):
                nube=True
                if 'bajaRapida' not in s:err.append(f'{q}: le falta el arreglo de velocidad de las ONG (está en Cannabismática, js/m-nube.js).')
    for e in sorted(set(err)):print('FALLA',n+':',e)
    if not err:print('ok   ',n,'· publicación'+(' (con nube)' if nube else ''))
    mal+=len(err)
sys.exit(1 if mal else 0)
