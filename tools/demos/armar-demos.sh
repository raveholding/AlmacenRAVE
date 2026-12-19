#!/bin/sh
# V27.64 · Arma las 4 demos de Vincular Business completas (compilación + post de cada repositorio), SIN publicar.
# Uso: sh tools/demos/armar-demos.sh <salida> [repos]   (repos: carpeta con los clones de VB-Demo-* y SVB-Carniceria.Balanzas; por defecto /home/claude)
set -e
H="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-/tmp/vbf}"; R="${2:-/home/claude}"
sh "$H/build-demos.sh" "$OUT" >/dev/null
sh "$H/build-demos.sh" "$OUT" carniceria >/dev/null
post(){ d="$OUT/$1"; t="$R/$2/tools"; cp "$R/$2/sw.js" "$d/sw.js" 2>/dev/null || true
  python3 "$t/vb_guia.py" "$3" "$d/index.html" >/dev/null
  python3 "$t/vb_post.py" "$d" >/dev/null
  [ -f "$t/vb_comercio.py" ] && python3 "$t/vb_comercio.py" "$d/index.html" >/dev/null || true
  echo "OK $1 $(wc -c < "$d/index.html")"; }
post mostrador vb-demo-mostrador mostrador
post mayorista vb-demo-mayorista mayorista
post distribuidora vb-demo-distribuidora distribuidora
post carniceria svb-carniceria.balanzas carniceria
