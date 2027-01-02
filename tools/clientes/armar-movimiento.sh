#!/bin/sh
# Movimiento Inteligente (Nahuel Cornu, entrenador personal) desde la fuente única: núcleo + capa gimnasio (perfil nc) + capa nc.
# Sistema de un cliente SIN NUBE: DEMO_REAL=1 evita que una versión nueva borre sus datos. No quitarlo.
# Uso: sh tools/clientes/armar-movimiento.sh <salida> [repo MovimientoInteligenteNC]
set -e
# «Ingresar con Google» (credencial pública de Vincular Business; proyecto vincular-business-5279e). GOOGLE=0 lo apaga.
[ "$GOOGLE" = 0 ] || export DEMO_GOOGLE=545253967176-llv88as4mirvnbh0rgdv4flu9m90qddn.apps.googleusercontent.com
H="$(cd "$(dirname "$0")" && pwd)"; d="${1:-/tmp/cli/movimiento}"; R="$2"; M="${VBM:-/home/claude/vb-demo-mostrador/tools}"
export PRM=1 PRD=1 MTV=1 CAL=1 CUI=1 BON=1 NCP=1 EXT=sorteos
export RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 CI=0 R2AVE=0 VB2=1
rm -rf "$d"; mkdir -p "$d"
( cd "$H/../../fuente" && KINI_LOGO="$H/movimientointeligente.jpg" KINI_LOGO_TICKET="$H/movimientointeligente.jpg" KINI_C1='#0b1440' KINI_C2='#14b8a6' KINI_C3='#0d9488' DEMO_ID=movimiento-inteligente DEMO_REAL=1 DEMO_CLIENTE=1 DEMO_MUESTRA=1 \
  PUBLIC_URL=https://raveholding.github.io/MovimientoInteligenteNC/ DEMO_NOMBRE='Movimiento Inteligente' DEMO_SLOGAN='Entrenamiento personalizado · Nahuel Cornu' DEMO_CANAL=min DEMO_PLAN=total DEMO_CATALOGO=gimnasio DEMO_FIJO=1 DEMO_CAPA=gimnasio,nc \
  DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$d/index.html" | tail -1 )
python3 "$H/movimiento_marca.py" "$d"
T="$(mktemp -d)"; python3 "$M/vb_post.py" "$d" >/dev/null
cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$H/movimientointeligente-comercio-cfg.js" "$T/vb_comercio_cfg.js"; python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
if [ -n "$R" ] && [ -d "$R/.git" ]; then cp "$d"/index.html "$d"/socio.html "$d"/sw.js "$d"/*.webmanifest "$R/"; cp "$R"/app*.png "$d/"; touch "$R/.nojekyll"; fi  # los íconos con su logo son los del repositorio
echo "OK movimiento $(wc -c < "$d/index.html")"
