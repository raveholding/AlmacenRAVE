# Capa ESTACIONAMIENTO · fuente única del Sistema VB (V27.83)

Demo **Estacionamiento** (repo `svb-demo.estacionamiento`). Armado: `sh tools/demos/build-demos.sh <salida> estacionamiento`
(`DEMO_CAPA=rubro,estacionamiento`, `DEMO_CATALOGO=estacionamiento`, plan Pro, `KINI_C1=#242220`, `CI=0`, acento cian #0e7490, sin push).
Prueba de punta a punta: `fuente/pruebas/est1.py`.

| Archivo | Qué tiene |
|---|---|
| `est-a-base.js` | 42 cocheras en 5 zonas (autos, camionetas, motos, colectivos); **una única función de tarifa** (primera hora + fracciones de 30 min con tolerancia y tope diario; por día, nocturna y ticket perdido); catálogo (estacionamiento, lavadero y taller por cuenta y orden, accesorios); datos de ejemplo (31 cocheras ocupadas, mensuales al día y morosos, hoteles con convenio, locatarios, historia) |
| `est-b-pantallas.js` | **Mapa de la playa** (ingreso con patente y ticket con QR, salida con servicios y cobro en Vender, salida a cuenta de hotel, anulación con PIN), **Tickets y salidas**, **Mensuales** (cuota a Vender, morosos con PIN de supervisor), **Cuentas de hoteles** (convenio, factura del período sin refacturar, cobro), **Lavadero y taller** (cobros por cuenta y orden, canon + expensas, comisión y rendición con egreso de caja), **Tarifas** con simulador |
| `est-z-demo.js` | Web (tarifas, lugares libres, mensuales, lavadero, «¿Cuánto debo?»), sección «Playa», encargado y cabina con un toque |
| `est-h-asistente.js` | Asistente ✨ de la playa (V29.30): ingreso y salida por patente, lugares libres, cuotas y WhatsApp. Prueba: `playacamp1.py` |
| `archivos/est-comercio-cfg.js` | Pie fiscal de ejemplo |

Funciones de la demo vieja que da el núcleo: Vender, caja con arqueo y cierre ciego, clientes y cuenta corriente, facturación simulada,
auditoría, RR. HH., tareas, escáner, aviso de transferencias, menú público y legales.
