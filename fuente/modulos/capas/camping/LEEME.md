# Capa CAMPING · fuente única del Sistema VB (V27.83)

Demo **Club Camping** (repo `svb-demo.clubcamping`). Armado: `sh tools/demos/build-demos.sh <salida> camping`
(`DEMO_CAPA=rubro,camping`, `DEMO_CATALOGO=camping`, plan Pro, `KINI_C1=#242220`, `CI=0`, acento verde #16a34a, sin push).
Prueba de punta a punta: `fuente/pruebas/camp1.py`. Objeto global `window.CAMP` (el núcleo ya usa `CMP` en Compras).

| Archivo | Qué tiene |
|---|---|
| `cmp-a-base.js` | Predio (24 parcelas en 2 sectores, 6 cabañas, 3 domos, una en mantenimiento); **una única función de precio** `calcularAlojamiento` (base por noche con personas incluidas, adicionales, temporada alta por noche sólo sobre la base, descuento de socio activo con cuotas al día una sola vez); precio de turnos (recargo nocturno, socio); catálogo (alojamiento, pileta y canchas, cuotas, bar y proveeduría); datos de ejemplo (estadías adentro, reservas, cerradas, mesas abiertas, turnos, socios al día y morosos, propietarios, solicitud web), proveedores y compra |
| `cmp-b-pantallas.js` | **Mapa del predio** (check-in rápido con precio en vivo, sin superposición ni mantenimiento; estadía con cargos, consumos de proveeduría, pagos, saldo a Vender, check-out bloqueado por ticket abierto o saldo, comprobante), **Reservas y estadías**, **Mapa gastronómico** (14 unidades: cuenta, cobro en Vender o imputación a la parcela; stock una sola vez al cerrar), **Pileta, canchas y salón** (entradas con aforo, turnos con seña que se descuenta al cobrar, agenda), **Socios** (cuotas, solicitudes de la web), **Subalquileres** (liquidación 70/30 con egreso de caja, una sola vez), **Tarifas y temporada** |
| `cmp-z-demo.js` | Web para nuevos socios (membresías, tarifas con cotizador, pileta y canchas, carta, solicitud de alta); sección «Camping»; recepción y bar con un toque |
| `cmp-h-asistente.js` | Asistente ✨ del camping (V29.30): reservas sin pisarse, consumos a la estadía, libres, salidas y cuotas. Prueba: `playacamp1.py` |
| `archivos/cmp-comercio-cfg.js` | Pie fiscal de ejemplo |

Del núcleo: Vender, caja con arqueo, clientes y cuenta corriente, compras y proveedores, contabilidad (libro diario, sumas y saldos),
reportes, auditoría, RR. HH., menú público, legales, escáner y aviso de transferencias.
