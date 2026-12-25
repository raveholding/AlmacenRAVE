#!/bin/sh
# Rearma el control de caja en las ONG y en Seba Chávez (carpetas hermanas de almacenrave). Medicinal Terps va aparte: build_cliente.py
set -e
D=$(cd "$(dirname "$0")" && pwd);R=$(cd "$D/../../.." && pwd)
(cd $R/cannabismatica && python3 $D/armar.py cannabismatica js/m-control.js && python3 tools/build.py | tail -1)
(cd $R/vb-demo-ong && python3 $D/armar.py demo-ong js/vb-control.js && python3 tools/vb-mejoras.py)
(cd $R/sebachavezcarervice && python3 $D/armar.py seba tools/vb_control.js && python3 tools/vb_mejoras.py index.html)
