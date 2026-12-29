# Capa CORRALÓN Y FERRETERÍA · fuente única del Sistema VB (V27.83)

Demo **Corralón y Ferretería** (repo `vb-demo.corralon`). Armado: `sh tools/demos/build-demos.sh <salida> corralon`
(`DEMO_CAPA=rubro,corralon`, `DEMO_CATALOGO=corralon`, `DEMO_CANAL=both`, plan Pro, módulos orders/depots/stockpile, `KINI_C1=#242220`, `CI=0`,
acento amarillo obra #ca8a04, sin push). Prueba de punta a punta: `fuente/pruebas/corr1.py`.

| Archivo | Qué tiene |
|---|---|
| `corr-a-base.js` | Unidades m², m³, metro y kg (se venden con decimales) y bolsa, barra, chapa y unidad; catálogo de 32 materiales en 10 rubros con presentaciones (palet, atado, rollo: precio por unidad más bajo) y cajas de m²; 5 depósitos y patios con el stock repartido; constructores, empresas y particulares con acuerdo de gremio u obra grande por rubro, cuenta corriente con límite y plazo; zonas con flete; vehículos; proveedores de ejemplo |
| `corr-b-pantallas.js` | **Calculadora de materiales** (piso por m² en cajas enteras, hormigón por m³, pared de ladrillo, pintura) → Vender o presupuesto, con los **pedidos de presupuesto de la web**; **Entregas y fletes** (flete por zona cobrado en Vender o a la cuenta, vehículo según el material, control de peso y volumen, estados, remito y hoja de ruta); **Precios por proveedor** (% con vista previa, presentaciones incluidas, deshacer); **Stock por depósito y patio**; **Clientes y constructores** (acuerdo, saldo, límite, bloqueo, acopios) y tipo de cliente en la ficha |
| `corr-z-demo.js` | Web (catálogo con precio por unidad de venta y por palet, calculadora, zonas de entrega, acopio, pedido de presupuesto), sección «Corralón» con Presupuestos, Acopios y Depósitos del núcleo; supervisor, vendedor y depósito con un toque |
| `corr-h-asistente.js` | Asistente ✨ (V29.31): cuenta de materiales hablada → venta o presupuesto, aumento de un proveedor con vista previa, depósitos, entregas y pedidos web. Prueba: `corrbaz1.py` |
| `archivos/corr-comercio-cfg.js` | Pie fiscal de ejemplo |

Del núcleo: **Presupuestos** (validez, conversión a venta), **Acopios** (pagado hoy a precio congelado y retirado en partes con remito),
**Depósitos** (transferencias con remito interno), precios por presentación y acuerdos por cliente, cuenta corriente y cobros, compras y
proveedores, Vender con F1–F12 y cantidades con decimales, caja, auditoría, RR. HH., menú público y legales.
