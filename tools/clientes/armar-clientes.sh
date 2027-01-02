#!/bin/sh
# V27.84 · Arma los sistemas de los CLIENTES distribuidores de Vincular Business desde la fuente única (molde Distribuidora:
# preventa, pedidos, reparto, cuentas corrientes, listas de precios y filtro de clientes por provincia/localidad)
# + capa fuente/modulos/capas/distcli (catálogo, clientes del NOA, usuarios y «Empezar con mis datos").
#   membranassalta → Membranas Salta (membranas e impermeabilización, Salta)      https://vincularbusiness.github.io/membranas-salta/ (con su nube)
#   repuestost     → Repuestos T (repuestos de motos, Tucumán)                     https://raveholding.github.io/repuestost/
# Sin nube todavía (modo local, como las demos), sin Centro Inteligente, sin notificaciones push, plan Pro, estética de Almacén RAVE.
# Uso: sh tools/clientes/armar-clientes.sh <salida> [membranassalta|repuestost] [carpeta de repos]
#      deja <salida>/<cliente>/{index.html,sw.js,app*.png,app.webmanifest,club.webmanifest}; con la carpeta de repos copia el armado a <repos>/<cliente>/
# Post común (cierres de ejemplo y service worker) y módulo de comercio (pie fiscal de ejemplo) con las herramientas de VB-Demo-mostrador.
# Mientras lo están evaluando se ve el asistente, como en las demos. Cuando compran un plan sin asistente: MUESTRA=0 sh tools/clientes/armar-clientes.sh …
set -e
H="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-/tmp/cli}"; SOLO="$2"; R="$3"; M="${VBM:-/home/claude/vb-demo-mostrador/tools}"
# lo aprobado en las demos (29/12/2026), con lo de distribuidora: listas, cheques, dólares, remito R y Zebra
export PRM=1 PRD=1 MTV=1 CAL=1 CUI=1 BON=1 NCP=1 LST=1 EXT=cheques,sorteos,dolar,remito-cai,zebra
export LPR=1 RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 CI=0 R2AVE=0 VB2=1
MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales,orders,presale,gps,depots,stockpile,wa_orders,b2b,pipeline
# Membranas Salta tiene su nube desde el 2/1/2027 (clave pública): se arma siempre con ella. ENTREGA=1 la arma sin nube.
if [ "$SOLO" = membranassalta ] && [ -z "$NUBE_URL" ] && [ "$ENTREGA" != 1 ]; then NUBE_URL=https://dszogvbwvnjkebziqjov.supabase.co; NUBE_KEY=sb_publishable_9sg4ArAnClQEmO2JTK414g_o0-7UJUa; fi
# Con nube: NUBE_URL y NUBE_KEY (clave PUBLICABLE del proyecto) y elegir UN cliente. Nace sin ejemplos y con ingreso por correo y clave.
if [ -n "$NUBE_URL" ]; then [ -n "$SOLO" ] || { echo "Con nube hay que elegir un cliente"; exit 1; }; export DEMO_NUBE=1 SUPABASE_URL="$NUBE_URL" SUPABASE_KEY="$NUBE_KEY" MUESTRA=0 EJ=0; fi
# Entregado sin nube (31/12/2026): ENTREGA=1 y elegir UN cliente. Nace vacío, el dueño crea su cuenta y una versión nueva nunca borra lo cargado.
# Los módulos siguen el plan cargado en el portal (id del cliente ahí)
[ "$SOLO" = membranassalta ] && export DEMO_PLAN_ID=c-membranassalta WEBCLI=https://vincularbusiness.github.io/membranas-salta/
# «Ingresar con Google» en los sistemas entregados sin nube (credencial pública de Vincular Business). GOOGLE=0 lo apaga.
[ "$ENTREGA" != 1 ] || [ "$GOOGLE" = 0 ] || export DEMO_GOOGLE=545253967176-llv88as4mirvnbh0rgdv4flu9m90qddn.apps.googleusercontent.com
[ "$ENTREGA" = 1 ] && export DEMO_ENTREGA=1 DEMO_REAL=1 DEMO_CLIENTE=1 EJ=0 CUI=0 TWA=0
if [ -z "$SOLO" ]; then for c in membranassalta repuestost; do sh "$0" "$OUT" $c $R; done; exit 0; fi
uno(){ k="$1"; [ -n "$SOLO" ] && [ "$SOLO" != "$k" ] && return 0; rm -rf "$OUT/$k"; mkdir -p "$OUT/$k"
  L="$H/$k.svg"; LT="$H/$k-ticket.svg"; [ -f "$H/$k.png" ] && { L="$H/$k.png"; LT="$H/$k-ticket.png"; }   # logo del cliente en imagen (Membranas Salta, 2/1/2027)
  ( cd "$H/../../fuente" && KINI_LOGO="$L" KINI_LOGO_TICKET="$LT" KINI_C1='#242220' KINI_C2="$2" KINI_C3="$3" DEMO_ID="$k" RAVE_SLUG="${NUBE_SLUG:-$(echo "$4" | tr "A-Z " "a-z-")}" PUBLIC_URL="${WEBCLI:-https://raveholding.github.io/$k/}" \
    DEMO_NOMBRE="$4" DEMO_SLOGAN="$5" DEMO_CANAL=may DEMO_PLAN=pro DEMO_CATALOGO="$6" DEMO_FIJO=1 DEMO_MUESTRA="${MUESTRA:-1}" DEMO_CAPA="$CAPA" DEMO_MODS="$MODS" \
    python3 build.py kini "$OUT/$k/index.html" | tail -1 )
  d="$OUT/$k"; T="$(mktemp -d)"
  python3 "$M/vb_post.py" "$d" >/dev/null
  cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$H/$k-comercio-cfg.js" "$T/vb_comercio_cfg.js"; python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
  if [ -n "$NUBE_URL" ]; then python3 "$H/nube-post.py" "$d/index.html"; elif [ "$DEMO_ENTREGA" = 1 ]; then python3 "$H/nube-post.py" "$d/index.html"; python3 "$H/sin-demo.py" "$d/index.html"; elif [ "$k" = membranassalta ]; then python3 "$H/sin-demo.py" "$d/index.html"; fi
  python3 -c "import sys;p=sys.argv[1];s=open(p,encoding='utf8').read();s=s.replace('<title>'+sys.argv[2]+' · Demo</title>','<title>'+sys.argv[2]+' · Sistema</title>',1);open(p,'w',encoding='utf8').write(s)" "$d/index.html" "$4"
  if [ -n "$R" ] && [ -d "$R/$k/.git" ]; then cp "$d"/index.html "$d"/sw.js "$d"/app*.png "$d"/*.webmanifest "$R/$k/"; touch "$R/$k/.nojekyll"; fi
  echo "OK $k $(wc -c < "$d/index.html")"; }
CAPA=rubro,distcli,obras
uno membranassalta '#FF6B00' '#C74E00' 'Membranas Salta' 'Impermeabilización y construcción · Salta Capital' membranas
CAPA=rubro,distcli
uno repuestost '#ef4444' '#dc2626' 'Repuestos T' 'Distribuidor de repuestos de motos · Tucumán y todo el NOA' motos
