#!/bin/sh
# V29.10 · Bacano (barbería, cliente real) desde la fuente única: núcleo de Almacén RAVE + capa salud (turnos) + capa bacano.
# Sin nube (datos de ejemplo en el navegador), rubro barbería fijo, sin asistente ni notificaciones push.
# Uso: sh tools/clientes/armar-bacano.sh <salida> [repo Bacano]   (con el repo, copia el armado adentro)
set -e
H="$(cd "$(dirname "$0")" && pwd)"; d="${1:-/tmp/cli/bacano}"; R="$2"; M="${VBM:-/home/claude/vb-demo-mostrador/tools}"
# lo aprobado en las demos (29/12/2026): calendario, informes, permisos por rol, producto en pestañas, motivo de tickets sin cobrar, etc.
export PRM=1 PRD=1 MTV=1 CAL=1 CUI=1 BON=1 NCP=1 EXT=sorteos
export RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 CI=0 R2AVE=0 VB2=1
rm -rf "$d"; mkdir -p "$d"
( cd "$H/../../fuente" && KINI_LOGO="$H/bacano.jpg" KINI_LOGO_TICKET="$H/bacano-ticket.png" KINI_C1='#242220' KINI_C2='#d3263a' KINI_C3='#a81d2e' DEMO_ID=bacano PUBLIC_URL=https://raveholding.github.io/Bacano/ \
  DEMO_NOMBRE='Bacano' DEMO_SLOGAN='Show Room · Barber Shop · Salta' DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=salud DEMO_FIJO=1 DEMO_CAPA=salud,bacano \
  DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$d/index.html" | tail -1 )
python3 "$H/bacano_marca.py" "$d/index.html"
T="$(mktemp -d)"; python3 "$M/vb_post.py" "$d" >/dev/null
cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$H/bacano-comercio-cfg.js" "$T/vb_comercio_cfg.js"
# los servicios no se fraccionan
python3 -c "import sys;p=sys.argv[1];s=open(p,encoding='utf8').read();a='if(!Lx.frac&&W.__vbfrOpen!==Lx){';assert a in s;open(p,'w',encoding='utf8').write(s.replace(a,'if((pr(Lx.pid)||{}).svc)return;'+a,1))" "$T/vb_comercio.js"
 python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
if [ -n "$R" ] && [ -d "$R/.git" ]; then cp "$d"/index.html "$d"/sw.js "$d"/app*.png "$d"/*.webmanifest "$R/"; touch "$R/.nojekyll"; fi
echo "OK bacano $(wc -c < "$d/index.html")"
