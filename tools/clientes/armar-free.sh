#!/bin/sh
# Punto de venta GRATIS desde la fuente única (capa free). Hay comercios con datos reales en su navegador: NO quitar DEMO_REAL=1 ni cambiar DEMO_ID.
# Uso: sh tools/clientes/armar-free.sh <salida>
set -e
# «Ingresar con Google» (credencial pública de Vincular Business; proyecto vincular-business-5279e). GOOGLE=0 lo apaga.
[ "$GOOGLE" = 0 ] || export DEMO_GOOGLE=545253967176-llv88as4mirvnbh0rgdv4flu9m90qddn.apps.googleusercontent.com
H="$(cd "$(dirname "$0")" && pwd)"; d="${1:-/tmp/free}"
rm -rf "$d"; mkdir -p "$d"
export RN=1 IV=1 QA=1 POS3=1 LT=1 CI=0 R2AVE=0 VB2=1 PRD=1 BON=1 ED=0 CUI=0 NCP=0 CAL=1 MTV=0 PRM=0 LPR=0 ASIS=0 REP=0 CTL=0 EJ=0 SUC=0 TWA=0 TAR=0
( cd "$H/../../fuente" && KINI_LOGO="$H/gratis.svg" KINI_LOGO_TICKET="$H/gratis.svg" KINI_C1='#242220' KINI_C2='#ff7a1a' KINI_C3='#e0650c' DEMO_ID=gratis DEMO_REAL=1 DEMO_CLIENTE=1 \
  PUBLIC_URL=https://vincularbusiness.com.ar/gratis/ DEMO_NOMBRE='VB Punto de Venta' DEMO_SLOGAN='Edición gratuita' DEMO_CANAL=min DEMO_PLAN=esencial DEMO_CATALOGO=gratis DEMO_FIJO=1 DEMO_CAPA=free \
  DEMO_MODS=pos_hold,price_hist python3 build.py kini "$d/index.html" | tail -1 )
rm -f "$H/../../fuente/all.js"
# dos entregas: web/ (vincularbusiness.com.ar/gratis/usar) e instalable/ (repositorio VB-Puntodeventa)
mkdir -p "$d/web" "$d/instalable"; mv "$d"/*.* "$d/web/"; cp "$d/web/index.html" "$d/instalable/"
python3 "$H/free_post.py" "$d/web" web "${FREE_URL:-https://wjbykgiomwjgafhmfrpy.supabase.co}" "${FREE_KEY:-sb_publishable_d0thY8ve2Lldb-Y8mR6ilg_mzNPO_0W}"
python3 "$H/free_post.py" "$d/instalable" instalable
