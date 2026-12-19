#!/bin/sh
# Compila las demos de Vincular Business que salen de esta fuente: Mostrador, Mayorista y Distribuidora.
# Uso: sh tools/demos/build-demos.sh <carpeta-salida>   → deja <salida>/{mostrador,mayorista,distribuidora}/index.html (+ sw.js e íconos)
# Cada demo viene armada para su rubro (DEMO_FIJO=1): no hay que configurar nada para probarla.
set -e
# V27.64 · las demos llevan lo último de Almacén RAVE: tema VB (RN), lotes (LT), estudio y cartelera (ED), escáner (IV), acciones (QA) y POS V3
# V27.74 · VB2 (cantidad en Vender, listas nuevas, periféricos, acceso por el logo) y SIN Centro Inteligente (sólo Almacén RAVE)
export RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 CI=0 R2AVE=0 VB2=1
H="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-/tmp/vbd}"; cd "$H/../../fuente"
mk(){ rm -rf "$OUT/$1"; mkdir -p "$OUT/$1"; }
if [ "$2" = "carniceria" ]; then mk carniceria
KINI_LOGO="$H/carniceria.svg" KINI_LOGO_TICKET="$H/carniceria-ticket.svg" KINI_C1='#242220' KINI_C2='#e0475b' KINI_C3='#b8283d' DEMO_ID=vb-demo-carniceria PUBLIC_URL=https://raveholding.github.io/SVB-Carniceria.Balanzas/ \
 DEMO_NOMBRE="Carnicería Demo" DEMO_SLOGAN="Carnicería, pollería y pescadería · por menor y por mayor · demo de Vincular Business" DEMO_CANAL=both DEMO_PLAN=mayorista DEMO_CATALOGO=carniceria DEMO_FIJO=1 \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales QA=1 POS3=1 python3 build.py kini "$OUT/carniceria/index.html" | tail -1
exit 0; fi
# V27.78 · Gimnasio desde la fuente única: núcleo de Almacén RAVE + capa fuente/modulos/capas/gimnasio (socios, accesos, clases, rutinas,
# canchas, torneos, lockers, academias…). Se compila aparte: sh tools/demos/build-demos.sh <salida> gimnasio
# Deja además la app del socio (socio.html), su manifiesto e íconos y menu.html (archivos de la capa).
if [ "$2" = "gimnasio" ]; then mk gimnasio
KINI_LOGO="$H/gimnasio.svg" KINI_LOGO_TICKET="$H/gimnasio-ticket.svg" KINI_C1='#242220' KINI_C2='#c6f135' KINI_C3='#9fca12' DEMO_ID=vb-demo-gim.club PUBLIC_URL=https://raveholding.github.io/VB-Demo-Gim.Club/ \
 DEMO_NOMBRE="Gimnasio Demo" DEMO_SLOGAN="Gimnasios, boxes, academias y clubes deportivos · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=mayorista DEMO_CATALOGO=gimnasio DEMO_FIJO=1 DEMO_CAPA=gimnasio \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/gimnasio/index.html" | tail -1
A="$H/../../fuente/modulos/capas/gimnasio/archivos"; for f in socio.html socio.webmanifest menu.html icon-192.png icon-512.png; do [ -f "$A/$f" ] && cp "$A/$f" "$OUT/gimnasio/$f"; done
# Portero digital de la puerta (portero.html + timbre.html): lee los socios de la base del sistema en el mismo sitio.
# El reconocimiento facial usa la carpeta face/ (modelos, ~8 MB) que ya está publicada en el repositorio VB-Demo-Gim.Club.
python3 "$A/gym_gen_portero.py" gym "$OUT/gimnasio/index.html" "$OUT/gimnasio/" | tail -1
exit 0; fi
mk mostrador; mk mayorista; mk distribuidora
KINI_LOGO="$H/mostrador.svg" KINI_LOGO_TICKET="$H/mostrador-ticket.svg" KINI_C1='#242220' KINI_C2='#3fbf6f' KINI_C3='#2e9e57' DEMO_ID=vb-demo-mostrador PUBLIC_URL=https://raveholding.github.io/VB-Demo-mostrador/ \
 DEMO_NOMBRE="Mostrador Demo" DEMO_SLOGAN="Almacén, kiosco y autoservicio · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=esencial DEMO_CATALOGO=almacen DEMO_FIJO=1 \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,kiosk python3 build.py kini "$OUT/mostrador/index.html" | tail -1
KINI_LOGO="$H/mayorista.svg" KINI_LOGO_TICKET="$H/mayorista-ticket.svg" KINI_C1='#242220' KINI_C2='#ff7a1a' KINI_C3='#e0650c' DEMO_ID=vb-demo-mayorista PUBLIC_URL=https://raveholding.github.io/VB-Demo-Mayorista/ DEMO_FIJO=1 \
 DEMO_NOMBRE="Mayorista Demo" DEMO_SLOGAN="Mayorista y minorista · demo de Vincular Business" DEMO_CANAL=both DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales DEMO_PLAN=mayorista python3 build.py kini "$OUT/mayorista/index.html" | tail -1
KINI_LOGO="$H/distribuidora.svg" KINI_LOGO_TICKET="$H/distribuidora-ticket.svg" KINI_C1='#242220' KINI_C2='#2fa8f0' KINI_C3='#1c84c6' DEMO_ID=vb-demo-distribuidora PUBLIC_URL=https://raveholding.github.io/VB-Demo-Distribuidora/ DEMO_FIJO=1 \
 DEMO_NOMBRE="Distribuidora Demo" DEMO_SLOGAN="Distribuidora con preventa y reparto · demo de Vincular Business" DEMO_CANAL=may DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales,orders,presale,gps,depots,stockpile,wa_orders,b2b,pipeline DEMO_PLAN=pro python3 build.py kini "$OUT/distribuidora/index.html" | tail -1
# V27.48 · Carnicería, pollería y pescadería (por menor y por mayor, como la demo Mayorista): venta por kilo con balanza automática (Systel/Kretz), PLU y etiquetas EAN-13.
# Se compila aparte: sh tools/demos/build-demos.sh <salida> carniceria
