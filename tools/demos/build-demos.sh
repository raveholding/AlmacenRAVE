#!/bin/sh
# Compila las demos de Vincular Business que salen de esta fuente: Mostrador, Mayorista y Distribuidora.
# Uso: sh tools/demos/build-demos.sh <carpeta-salida>   → deja <salida>/{mostrador,mayorista,distribuidora}/index.html (+ sw.js e íconos)
# Cada demo viene armada para su rubro (DEMO_FIJO=1): no hay que configurar nada para probarla.
set -e
# V27.64 · las demos llevan lo último de Almacén RAVE: tema VB (RN), lotes (LT), estudio y cartelera (ED), escáner (IV), acciones (QA) y POS V3
# V27.74 · VB2 (cantidad en Vender, listas nuevas, periféricos, acceso por el logo) y SIN Centro Inteligente (sólo Almacén RAVE)
export RN=1 LT=1 ED=1 IV=1 QA=1 POS3=1 CI=0 R2AVE=0 VB2=1
H="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-/tmp/vbd}"; cd "$H/../../fuente"
# V29.40 · lo aprobado en Almacén RAVE pasa a las demos (29/12/2026). A todas: permisos por rol, producto en pestañas, motivo de tickets sin
# cobrar, calendario e informes, completar con ARCA, descuento por renglón y nota de crédito parcial. Lo demás, según el rubro.
export EPS=1 LPR=1 PRM=1 PRD=1 MTV=1 CAL=1 CUI=1 BON=1 NCP=1
case "$2" in
 carniceria) export LST=1 PRO=1 EXT=cheques,sorteos,zebra;;
 ropa|bazar) export LST=1 EXT=cheques,sorteos,dolar,zebra;;
 opticas) export EXT=sorteos,dolar,zebra;;
 taller|serviciotecnico) export EXT=cheques,sorteos,dolar;;
 corralon) export LST=1 EXT=cheques,sorteos,dolar,remito-cai,zebra;;
 gimnasio|gastronomia|cafeteria|salud|camping) export EXT=sorteos;;
 medicina|estacionamiento) ;;
esac
mk(){ rm -rf "$OUT/$1"; mkdir -p "$OUT/$1"; }
if [ "$2" = "carniceria" ]; then mk carniceria
KINI_LOGO="$H/carniceria.svg" KINI_LOGO_TICKET="$H/carniceria-ticket.svg" KINI_C1='#242220' KINI_C2='#e0475b' KINI_C3='#b8283d' DEMO_ID=vb-demo-carniceria DEMO_EXTRAS=estudio,cartelera PUBLIC_URL=https://raveholding.github.io/SVB-Carniceria.Balanzas/ \
 DEMO_NOMBRE="Carnicería Demo" DEMO_SLOGAN="Carnicería, pollería y pescadería · por menor y por mayor · demo de Vincular Business" DEMO_CANAL=both DEMO_PLAN=mayorista DEMO_CATALOGO=carniceria DEMO_FIJO=1 \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales QA=1 POS3=1 python3 build.py kini "$OUT/carniceria/index.html" | tail -1
exit 0; fi
# V27.78 · Gimnasio desde la fuente única: núcleo de Almacén RAVE + capa fuente/modulos/capas/gimnasio (socios, accesos, clases, rutinas,
# canchas, torneos, lockers, academias…). Se compila aparte: sh tools/demos/build-demos.sh <salida> gimnasio
# Deja además la app del socio (socio.html), su manifiesto e íconos y menu.html (archivos de la capa).
if [ "$2" = "gimnasio" ]; then mk gimnasio
KINI_LOGO="$H/gimnasio.svg" KINI_LOGO_TICKET="$H/gimnasio-ticket.svg" KINI_C1='#242220' KINI_C2='#c6f135' KINI_C3='#9fca12' DEMO_ID=vb-demo-gim.club DEMO_EXTRAS=estudio,cartelera PUBLIC_URL=https://raveholding.github.io/VB-Demo-Gim.Club/ \
 DEMO_NOMBRE="Gimnasio Demo" DEMO_SLOGAN="Gimnasios, boxes, academias y clubes deportivos · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=mayorista DEMO_CATALOGO=gimnasio DEMO_FIJO=1 DEMO_CAPA=gimnasio \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/gimnasio/index.html" | tail -1
A="$H/../../fuente/modulos/capas/gimnasio/archivos"; for f in socio.html socio.webmanifest menu.html icon-192.png icon-512.png; do [ -f "$A/$f" ] && cp "$A/$f" "$OUT/gimnasio/$f"; done
# V28 · visor del Mapa del local para la app del socio (el mismo archivo que usa el sistema)
cp "$A/../gym-69-mapa-visor.js" "$OUT/gimnasio/mapa-visor.js"
# V28.2 · el portero ya no va en las demos: se ofrece aparte (PORTERO=1 lo vuelve a generar).
# Portero digital de la puerta (portero.html + timbre.html): lee los socios de la base del sistema en el mismo sitio.
# El reconocimiento facial usa la carpeta face/ (modelos, ~8 MB) que ya está publicada en el repositorio VB-Demo-Gim.Club.
[ "$PORTERO" = "1" ] && python3 "$A/gym_gen_portero.py" gym "$OUT/gimnasio/index.html" "$OUT/gimnasio/" | tail -1
exit 0; fi
# V27.79 · Ropa y Accesorios, Bazar y Ópticas desde la fuente única: núcleo de Almacén RAVE + capa fuente/modulos/capas/moda
# (variantes con talles y 3 ubicaciones de stock, tienda con checkout, TikTok, mayorista por presentación e importe, redes, envíos…)
# y, para la óptica, + capa optica (probador virtual con calibres, laboratorio y taller, pacientes y recetas).
# Se compilan aparte: sh tools/demos/build-demos.sh <salida> ropa|bazar|opticas   (logos de cada repositorio de demo)
if [ "$2" = "ropa" ]; then mk ropa
KINI_LOGO="$H/ropa-logo.png" KINI_LOGO_TICKET="$H/ropa-ticket.svg" KINI_C1='#242220' KINI_C2='#C9A24A' KINI_C3='#B8924A' DEMO_ID=vb-demo-ropa.accesorios PUBLIC_URL=https://raveholding.github.io/VB-Demo-Ropa.Accesorios/ \
 DEMO_NOMBRE="Ropa y Accesorios Demo" DEMO_SLOGAN="Ropa y accesorios · hombre y mujer · demo de Vincular Business" DEMO_CANAL=both DEMO_PLAN=pro DEMO_CATALOGO=moda DEMO_FIJO=1 DEMO_CAPA=moda \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,hr_vales python3 build.py kini "$OUT/ropa/index.html" | tail -1
exit 0; fi
if [ "$2" = "bazar" ]; then mk bazar
KINI_LOGO="$H/bazar.svg" KINI_LOGO_TICKET="$H/bazar-ticket.svg" KINI_C1='#242220' KINI_C2='#D81B60' KINI_C3='#9C1450' DEMO_ID=vb-demo-bazar PUBLIC_URL=https://raveholding.github.io/VB-Demo-Bazar/ \
 DEMO_NOMBRE="Bazar Demo" DEMO_SLOGAN="Bazar, cocina, electro y temporada · demo de Vincular Business" DEMO_CANAL=both DEMO_PLAN=pro DEMO_CATALOGO=bazar DEMO_FIJO=1 DEMO_CAPA=moda \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,hr_vales python3 build.py kini "$OUT/bazar/index.html" | tail -1
exit 0; fi
if [ "$2" = "opticas" ]; then mk opticas
KINI_LOGO="$H/opticas.svg" KINI_LOGO_TICKET="$H/opticas-ticket.svg" KINI_C1='#242220' KINI_C2='#3A9BE0' KINI_C3='#1F7FBF' DEMO_ID=vb-demo.opticas PUBLIC_URL=https://raveholding.github.io/VB-Demo.Opticas/ \
 DEMO_NOMBRE="Óptica Demo" DEMO_SLOGAN="Anteojos, cristales, contacto y probador virtual · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=optica DEMO_FIJO=1 DEMO_CAPA=optica,moda \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/opticas/index.html" | tail -1
exit 0; fi
# V27.81 · Gastronomía y Cafetería desde la fuente única: núcleo de Almacén RAVE + capa fuente/modulos/capas/gastro (salón y mesas
# con QR/NFC, mozo, comandas, cocina, delivery y PedidosYa, fichas técnicas con descuento de insumos, fermentación, carta del cliente
# con seguimiento en vivo, asistente de comandas por voz). Push SÍ (sólo gastronomía, heladería y cafetería).
# Gastronomía: 8 rubros, uno por carpeta (raíz = Restaurante; /parrilla/ /cafeteria/ /bar/ /pizzeria/ /foodtruck/ /cadena/ /darkkitchen/),
# cada uno con su base en el navegador. Cafetería: un solo rubro (DEMO_CATALOGO=cafe).
gastro(){ d="$OUT/gastronomia${2:+/$2}"; mkdir -p "$d"
KINI_LOGO="$H/gastronomia.svg" KINI_LOGO_TICKET="$H/gastronomia-ticket.svg" KINI_C1='#242220' KINI_C2='#e0912b' KINI_C3='#9a5b0c' DEMO_ID="vb-demo-gastronomia${2:+-$2}" PUBLIC_URL="https://raveholding.github.io/vb-demo-gastronomia/${2:+$2/}" \
 DEMO_NOMBRE="Gastronomía Demo" DEMO_SLOGAN="Restaurantes, parrillas, cafeterías, bares y pizzerías · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=gastro DEMO_RUBRO="$1" DEMO_FIJO=1 DEMO_CAPA=gastro \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$d/index.html" | tail -1; }
if [ "$2" = "gastronomia" ]; then mk gastronomia
gastro restaurante; for k in parrilla cafeteria bar pizzeria foodtruck cadena darkkitchen; do gastro $k $k; done
exit 0; fi
if [ "$2" = "cafeteria" ]; then mk cafeteria
KINI_LOGO="$H/cafeteria.svg" KINI_LOGO_TICKET="$H/cafeteria-ticket.svg" KINI_C1='#242220' KINI_C2='#c8874a' KINI_C3='#7a4b1f' DEMO_ID=vb-demo.cafeteria PUBLIC_URL=https://raveholding.github.io/vb-demo.cafeteria/ \
 DEMO_NOMBRE="Cafetería y Heladería Demo" DEMO_SLOGAN="Café de especialidad, heladería y pet friendly · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=cafe DEMO_FIJO=1 DEMO_CAPA=gastro \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/cafeteria/index.html" | tail -1
exit 0; fi
# V27.81 · Salud y Estética desde la fuente única: núcleo de Almacén RAVE + capa fuente/modulos/capas/salud (motor de turnos:
# hoy en el local, agenda por sucursal y profesional, turnero online, fichas y consentimientos, profesionales y liquidación,
# ranking, stock por sucursal, campañas, insumos por servicio, gift cards). 5 rubros: barbería, peluquería, spa, uñas y tatuajes. Sin push.
if [ "$2" = "salud" ]; then mk salud
KINI_LOGO="$H/salud.svg" KINI_LOGO_TICKET="$H/salud-ticket.svg" KINI_C1='#242220' KINI_C2='#d3263a' KINI_C3='#a81d2e' DEMO_ID=vb-demo-salud.estetica PUBLIC_URL=https://raveholding.github.io/vb-demo-salud.estetica/ \
 DEMO_NOMBRE="Salud y Estética Demo" DEMO_SLOGAN="Barberías, peluquerías, spa, uñas y tatuajes · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=salud DEMO_FIJO=1 DEMO_CAPA=salud \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/salud/index.html" | tail -1
exit 0; fi
# V27.82 · Medicina desde la fuente única: núcleo + capa salud (motor de turnos y turnero web) + capa medicina (sala de espera,
# historia clínica con evoluciones y signos vitales, odontograma, coberturas con copago, planes y presupuestos, recetas y órdenes
# imprimibles, liquidación de profesionales, tablero clínico). 5 rubros: consultorio médico, odontología, centro multiprofesional,
# kinesiología y psicología. Sin push.
if [ "$2" = "medicina" ]; then mk medicina
KINI_LOGO="$H/medicina.svg" KINI_LOGO_TICKET="$H/medicina-ticket.svg" KINI_C1='#242220' KINI_C2='#0e7490' KINI_C3='#0b5f76' DEMO_ID=vb-demo.medicina PUBLIC_URL=https://raveholding.github.io/vb-demo.medicina/ \
 DEMO_NOMBRE="Centro Médico Demo" DEMO_SLOGAN="Consultorios médicos, odontológicos y centros multiprofesionales · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=salud DEMO_RUBRO=medicina DEMO_FIJO=1 DEMO_CAPA=salud,medicina \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/medicina/index.html" | tail -1
# Boca 3D (Odontología): motor aparte, se baja al abrirlo. La página lo carga de su mismo sitio (script-src 'self').
cp "$H/../../fuente/modulos/capas/medicina/archivos/boca3d.js" "$OUT/medicina/boca3d.js"
sed -i "s/script-src 'unsafe-inline';/script-src 'self' 'unsafe-inline';/" "$OUT/medicina/index.html"
exit 0; fi
# V27.82 · Taller mecánico + lubricentro y Servicio técnico desde la fuente única: núcleo + capa servicios (órdenes de trabajo,
# presupuestos aprobados por el cliente, estados con aviso por WhatsApp, seguimiento web por número de orden, repuestos con stock,
# mano de obra, garantías, entrega y cobro en Vender). El taller suma vehículos por patente con historial, turnos y lubricentro
# (cambio de aceite y filtros con km, próximo service por km y fecha, venta por litro, combos de service). Sin push.
if [ "$2" = "taller" ]; then mk taller
KINI_LOGO="$H/taller.svg" KINI_LOGO_TICKET="$H/taller-ticket.svg" KINI_C1='#242220' KINI_C2='#2563eb' KINI_C3='#1d4ed8' DEMO_ID=vb-demo-taller PUBLIC_URL=https://raveholding.github.io/vb-demo-taller/ \
 DEMO_NOMBRE="Taller Demo" DEMO_SLOGAN="Talleres mecánicos, lubricentros y gomerías · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=taller DEMO_RUBRO=taller DEMO_FIJO=1 DEMO_CAPA=servicios \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/taller/index.html" | tail -1
exit 0; fi
if [ "$2" = "serviciotecnico" ]; then mk serviciotecnico
KINI_LOGO="$H/serviciotecnico.svg" KINI_LOGO_TICKET="$H/serviciotecnico-ticket.svg" KINI_C1='#242220' KINI_C2='#7c3aed' KINI_C3='#6d28d9' DEMO_ID=vb-demo-serviciotecnico PUBLIC_URL=https://raveholding.github.io/vb-demo-serviciotecnico/ \
 DEMO_NOMBRE="Servicio Técnico Demo" DEMO_SLOGAN="Celulares, computadoras, audio, TV y electrodomésticos · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=servtec DEMO_RUBRO=servtec DEMO_FIJO=1 DEMO_CAPA=servicios \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/serviciotecnico/index.html" | tail -1
exit 0; fi
# V27.83 · Estacionamiento, Camping y Corralón desde la fuente única: núcleo + capa común «rubro» (integración y web) + capa del rubro.
# Sin push, sin Centro Inteligente, plan Pro, acento propio (cian, verde y amarillo obra) sin el naranja #FF841A.
if [ "$2" = "estacionamiento" ]; then mk estacionamiento
KINI_LOGO="$H/estacionamiento.svg" KINI_LOGO_TICKET="$H/estacionamiento-ticket.svg" KINI_C1='#242220' KINI_C2='#0e7490' KINI_C3='#0b5f76' DEMO_ID=vb-demo-estacionamiento PUBLIC_URL=https://raveholding.github.io/svb-demo.estacionamiento/ \
 DEMO_NOMBRE="Estacionamiento Demo" DEMO_SLOGAN="Playas de estacionamiento por hora, día y mes · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=estacionamiento DEMO_FIJO=1 DEMO_CAPA=rubro,estacionamiento \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/estacionamiento/index.html" | tail -1
exit 0; fi
if [ "$2" = "camping" ]; then mk camping
KINI_LOGO="$H/camping.svg" KINI_LOGO_TICKET="$H/camping-ticket.svg" KINI_C1='#242220' KINI_C2='#16a34a' KINI_C3='#15803d' DEMO_ID=vb-demo-camping PUBLIC_URL=https://raveholding.github.io/svb-demo.clubcamping/ \
 DEMO_NOMBRE="Club Camping Demo" DEMO_SLOGAN="Clubes de camping, cabañas, pileta y canchas · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=camping DEMO_FIJO=1 DEMO_CAPA=rubro,camping \
 DEMO_MODS=pos_hold,price_hist,labels,hr_vales python3 build.py kini "$OUT/camping/index.html" | tail -1
exit 0; fi
if [ "$2" = "contable" ]; then mk contable
KINI_LOGO="$H/contable.svg" KINI_LOGO_TICKET="$H/contable-ticket.svg" KINI_C1='#242220' KINI_C2='#2563eb' KINI_C3='#1d4ed8' DEMO_ID=vb-demo-contable PUBLIC_URL=https://raveholding.github.io/SVB-Demo.Contable/ \
 DEMO_NOMBRE="Estudio Contable Demo" DEMO_SLOGAN="Estudios contables y asesores impositivos · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=pro DEMO_CATALOGO=contable DEMO_FIJO=1 DEMO_CAPA=rubro,contable \
 DEMO_MODS=pos_hold python3 build.py kini "$OUT/contable/index.html" | tail -1
exit 0; fi
if [ "$2" = "corralon" ]; then mk corralon
KINI_LOGO="$H/corralon.svg" KINI_LOGO_TICKET="$H/corralon-ticket.svg" KINI_C1='#242220' KINI_C2='#ca8a04' KINI_C3='#a16207' DEMO_ID=vb-demo-corralon PUBLIC_URL=https://raveholding.github.io/vb-demo.corralon/ \
 DEMO_NOMBRE="Corralón y Ferretería Demo" DEMO_SLOGAN="Corralón, ferretería y materiales para la construcción · demo de Vincular Business" DEMO_CANAL=both DEMO_PLAN=pro DEMO_CATALOGO=corralon DEMO_FIJO=1 DEMO_CAPA=rubro,corralon,obras \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales,orders,depots,stockpile python3 build.py kini "$OUT/corralon/index.html" | tail -1
exit 0; fi
mk mostrador; mk mayorista; mk distribuidora
export PRO=1 EXT=sorteos,dolar,zebra
KINI_LOGO="$H/mostrador.svg" KINI_LOGO_TICKET="$H/mostrador-ticket.svg" KINI_C1='#242220' KINI_C2='#3fbf6f' KINI_C3='#2e9e57' DEMO_ID=vb-demo-mostrador DEMO_EXTRAS=estudio,cartelera PUBLIC_URL=https://raveholding.github.io/VB-Demo-mostrador/ \
 DEMO_NOMBRE="Mostrador Demo" DEMO_SLOGAN="Almacén, kiosco y autoservicio · demo de Vincular Business" DEMO_CANAL=min DEMO_PLAN=esencial DEMO_CATALOGO=almacen DEMO_FIJO=1 \
 DEMO_MODS=pos_hold,price_hist,price_bulk,labels,kiosk python3 build.py kini "$OUT/mostrador/index.html" | tail -1
export LST=1 EXT=cheques,sorteos,dolar,zebra
KINI_LOGO="$H/mayorista.svg" KINI_LOGO_TICKET="$H/mayorista-ticket.svg" KINI_C1='#242220' KINI_C2='#ff7a1a' KINI_C3='#e0650c' DEMO_ID=vb-demo-mayorista DEMO_EXTRAS=estudio,cartelera PUBLIC_URL=https://raveholding.github.io/VB-Demo-Mayorista/ DEMO_FIJO=1 \
 DEMO_NOMBRE="Mayorista Demo" DEMO_SLOGAN="Mayorista y minorista · demo de Vincular Business" DEMO_CANAL=both DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales DEMO_PLAN=mayorista python3 build.py kini "$OUT/mayorista/index.html" | tail -1
export EXT=cheques,sorteos,dolar,remito-cai,zebra
KINI_LOGO="$H/distribuidora.svg" KINI_LOGO_TICKET="$H/distribuidora-ticket.svg" KINI_C1='#242220' KINI_C2='#2fa8f0' KINI_C3='#1c84c6' DEMO_ID=vb-demo-distribuidora PUBLIC_URL=https://raveholding.github.io/VB-Demo-Distribuidora/ DEMO_FIJO=1 \
 DEMO_NOMBRE="Distribuidora Demo" DEMO_SLOGAN="Distribuidora con preventa y reparto · demo de Vincular Business" DEMO_CANAL=may DEMO_MODS=pos_hold,price_hist,price_bulk,labels,count,hr_vales,orders,presale,gps,depots,stockpile,wa_orders,b2b,pipeline DEMO_PLAN=pro python3 build.py kini "$OUT/distribuidora/index.html" | tail -1
# V27.48 · Carnicería, pollería y pescadería (por menor y por mayor, como la demo Mayorista): venta por kilo con balanza automática (Systel/Kretz), PLU y etiquetas EAN-13.
# Se compila aparte: sh tools/demos/build-demos.sh <salida> carniceria
