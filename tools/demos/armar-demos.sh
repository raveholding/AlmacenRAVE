#!/bin/sh
# V27.64 · Arma las demos (V27.83: + Estacionamiento, Corralón y Camping; V27.82: + Medicina, Taller + lubricentro y Servicio técnico; V27.78: + Gimnasio; V27.81: + Gastronomía (8 rubros), Cafetería y Salud y Estética; V27.79: + Ropa y Accesorios, Bazar y Ópticas desde la capa fuente/modulos/capas/gimnasio) de Vincular Business completas (compilación + post de cada repositorio), SIN publicar.
# Uso: sh tools/demos/armar-demos.sh <salida> [repos]   (repos: carpeta con los clones de VB-Demo-* y SVB-Carniceria.Balanzas; por defecto /home/claude)
set -e
H="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-/tmp/vbf}"; R="${2:-/home/claude}"
sh "$H/build-demos.sh" "$OUT" >/dev/null
sh "$H/build-demos.sh" "$OUT" carniceria >/dev/null
sh "$H/build-demos.sh" "$OUT" gimnasio >/dev/null
for x in ropa bazar opticas gastronomia cafeteria salud medicina taller serviciotecnico estacionamiento corralon camping; do sh "$H/build-demos.sh" "$OUT" $x >/dev/null; done
post(){ d="$OUT/$1"; t="$R/$2/tools"; cp "$R/$2/sw.js" "$d/sw.js" 2>/dev/null || true
  python3 "$t/vb_guia.py" "$3" "$d/index.html" >/dev/null
  python3 "$t/vb_post.py" "$d" >/dev/null
  [ -f "$t/vb_comercio.py" ] && python3 "$t/vb_comercio.py" "$d/index.html" >/dev/null || true
  echo "OK $1 $(wc -c < "$d/index.html")"; }
post mostrador vb-demo-mostrador mostrador
post mayorista vb-demo-mayorista mayorista
post distribuidora vb-demo-distribuidora distribuidora
post carniceria svb-carniceria.balanzas carniceria
# V27.78 · Gimnasio: guía «Cómo probar», post común (cierres de ejemplo, service worker) con las herramientas de VB-Demo-mostrador
# y el módulo de comercio (pie fiscal, Data Fiscal, arrepentimiento, aviso de transferencias) con los datos de ejemplo del gimnasio.
postg(){ d="$OUT/gimnasio"; M="$R/vb-demo-mostrador/tools"; C="$H/../../fuente/modulos/capas/gimnasio/archivos"; T="$(mktemp -d)"
  python3 "$M/vb_guia.py" gimnasio "$d/index.html" >/dev/null
  python3 "$M/vb_post.py" "$d" >/dev/null
  cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$C/gym-comercio-cfg.js" "$T/vb_comercio_cfg.js"; python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
  echo "OK gimnasio $(wc -c < "$d/index.html")"; }
postg
# V27.79 · Ropa y Accesorios, Bazar y Ópticas (capa moda, + capa optica): guía «Cómo probar» del rubro, post común (cierres de ejemplo,
# service worker de la app instalable) con las herramientas de VB-Demo-mostrador y el módulo de comercio (pie fiscal, Data Fiscal,
# arrepentimiento, aviso de transferencias) con los datos de ejemplo de cada demo.
postm(){ d="$OUT/$1"; M="$R/vb-demo-mostrador/tools"; C="$H/../../fuente/modulos/capas"; T="$(mktemp -d)"
  python3 "$C/moda/archivos/moda_post.py" "$1" "$d/index.html" "$M" >/dev/null
  python3 "$M/vb_post.py" "$d" >/dev/null
  cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$C/$2" "$T/vb_comercio_cfg.js"; python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
  echo "OK $1 $(wc -c < "$d/index.html")"; }
postm ropa moda/archivos/moda-comercio-ropa.js
postm bazar moda/archivos/moda-comercio-bazar.js
postm opticas optica/archivos/opt-comercio-cfg.js
# V27.81 · Gastronomía (raíz + 7 carpetas de rubro), Cafetería y Salud y Estética (capas gastro y salud): guía «Cómo probar» del rubro,
# post común (cierres de ejemplo, service worker) con las herramientas de VB-Demo-mostrador y el módulo de comercio con los datos de ejemplo.
postc(){ d="$1"; M="$R/vb-demo-mostrador/tools"; T="$(mktemp -d)"
  python3 "$M/vb_guia.py" "$2" "$d/index.html" >/dev/null
  python3 "$M/vb_post.py" "$d" >/dev/null
  cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$H/../../fuente/modulos/capas/$3" "$T/vb_comercio_cfg.js"; python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
  echo "OK ${d#$OUT/} $(wc -c < "$d/index.html")"; }
postc "$OUT/gastronomia" gastronomia gastro/archivos/gas-comercio-cfg.js
for k in parrilla cafeteria bar pizzeria foodtruck cadena darkkitchen; do postc "$OUT/gastronomia/$k" gastronomia gastro/archivos/gas-comercio-cfg.js; done
postc "$OUT/cafeteria" gastronomia gastro/archivos/gas-comercio-cafe.js
postc "$OUT/salud" estetica salud/archivos/sal-comercio-cfg.js
# V27.82 · Medicina (capas salud + medicina), Taller + lubricentro y Servicio técnico (capa servicios): guía «Cómo probar» propia
# (tools/demos/serv_guia.py, con el aspecto de vb_guia.py), post común y el módulo de comercio con el pie fiscal de ejemplo.
postv(){ d="$OUT/$1"; M="$R/vb-demo-mostrador/tools"; T="$(mktemp -d)"
  python3 "$H/serv_guia.py" "$M" "$2" "$d/index.html" >/dev/null
  python3 "$M/vb_post.py" "$d" >/dev/null
  cp "$M/vb_comercio.py" "$M/vb_comercio.js" "$T/"; cp "$H/../../fuente/modulos/capas/$3" "$T/vb_comercio_cfg.js"; python3 "$T/vb_comercio.py" "$d/index.html" >/dev/null; rm -rf "$T"
  echo "OK $1 $(wc -c < "$d/index.html")"; }
postv medicina medicina medicina/archivos/med-comercio-cfg.js
postv taller taller servicios/archivos/srv-comercio-taller.js
postv serviciotecnico servtec servicios/archivos/srv-comercio-servtec.js
# V27.83 · Estacionamiento (capas rubro + estacionamiento): misma guía y post que las de servicios
postv estacionamiento estacionamiento estacionamiento/archivos/est-comercio-cfg.js
postv corralon corralon corralon/archivos/corr-comercio-cfg.js
postv camping camping camping/archivos/cmp-comercio-cfg.js
