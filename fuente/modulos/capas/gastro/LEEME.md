# Capa GASTRO · fuente única del Sistema VB (V27.81)

Las demos **Gastronomía** (vb-demo-gastronomia, 8 rubros) y **Cafetería** (vb-demo.cafeteria) ya no son copias aparte (la vieja
compilación perfil `pizza` + `dp_brand.py` / `vb_rubros.py`): salen del **núcleo de Almacén RAVE** (perfil `kini` de las demos +
`RAVE_DEMO`) y esta capa agrega sólo lo propio de un local gastronómico. Barra lateral #242220, barra superior, tipografía, tablas
(Filtrar / Columnas / Fecha y paginado), Vender con teclas F, caja, Clientes/Club, reparto, RR. HH., menú público y legales son del núcleo.
**Notificaciones push: sí** (p5p-demo-vb2 las deja sólo con `DEMO_CAPA` gastro / cafeteria / heladería).

## Armado

```sh
sh tools/demos/build-demos.sh /tmp/gas-out gastronomia   # raíz = Restaurante + /parrilla/ /cafeteria/ /bar/ /pizzeria/ /foodtruck/ /cadena/ /darkkitchen/
sh tools/demos/build-demos.sh /tmp/gas-out cafeteria     # Cafetería (un solo rubro, sin «Probá la demo en otro rubro»)
sh tools/demos/armar-demos.sh /tmp/gas-out               # todas completas: guía «Cómo probar», post común y pie fiscal
```
Variables: `DEMO_CAPA=gastro`, `DEMO_CATALOGO=gastro` (Gastronomía, con `DEMO_RUBRO=<rubro>` por carpeta y `DEMO_ID` propio para que
cada rubro tenga su base) o `DEMO_CATALOGO=cafe` (Cafetería). Plan VB Pro, `KINI_C1=#242220`, `CI=0`, logos genéricos con la V
(`tools/demos/gastronomia.svg`, `cafeteria.svg`). `?rubro=bar` en la raíz salta a la carpeta. Arrancan en su carta; doble clic en el
logo o «Acceso del equipo». Si se cambia la carta (`carta.html`): `python3 tools/demos/gas_carta.py`.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `gas-0-base.js` | `isGastroBuild()`, `gasSolo()`, `gasRubro()` (VB_GR / `RAVE_DEMO.rubro`), acento de cada rubro (`GAS_ACC`), estilos de las piezas propias, Vender sin insumos en la grilla |
| `gas-a-datos.js` | Roles y permisos del salón, catálogo (insumos, platos con ficha técnica, media pizza como artículo propio, bebidas, adicionales), proveedores, personal, `pizzaBase` / `pizzaExtras` (clientes, historial, caja del turno, fichadas) |
| `gas-b-rubros.js` | Los 8 rubros (carta, fichas, textos, cupones, cocina, sucursales de la cadena, alérgenos); Cafetería pet friendly |
| `gas-c-circuito.js` | Estado `S.dp` (mesas, comandas, carritos, cadetes, PedidosYa, fermentación), circuito Mesa → Mozo → Caja → Cocina → Listo → Servido, cobro en Vender, delivery a Reparto, sincronización entre pestañas y `DP_API` de la carta |
| `gas-d-pantallas.js` | Salón y barra, Mozo, Comandas, Cocina, Delivery y PedidosYa, Fermentación, Fichas técnicas, Asistente de comandas por voz, QR por mesa, avisos y campana |
| `gas-e-rubros-ui.js` | Ilustraciones de cada plato, dark kitchen sin salón, «Probá la demo en otro rubro» (Resumen y Configuración) |
| `gas-f-carta-doc.js` | **Generado** por `tools/demos/gas_carta.py` desde `carta.html` |
| `gas-g-carta.js` | La carta como web pública (`buildPubDoc`): mesa por QR/NFC (`?mesa=I4`), retiro y delivery, seguimiento en vivo, Club; la tarjeta del Club (#mitarjeta) es del núcleo |
| `gas-z-demo.js` | Integración: datos sobre `kiniBase/kiniExtras/kiniSeedAsync`, `VB_CAPA_PANTALLAS`, Mozo/Cocina/Cadete con un toque en el ingreso, acento del rubro sobre el naranja #FF841A del núcleo (como gimnasio), celular sin desbordes |
| `archivos/` | Configuración del pie fiscal de ejemplo (`gas-comercio-cfg.js`, `gas-comercio-cafe.js`) |

## Límites

- PedidosYa y los cobros online son simulados (sin cuenta del comercio ni servidor). ARCA de demostración.
- La impresión de comandas usa los periféricos del núcleo (sin probar con equipos reales).

## Pruebas

`python3 fuente/pruebas/gas1.py <url> <acento>` (carta, acceso, pantallas, circuito de mesa con descuento de insumos, delivery a Reparto,
push, acento sin naranja en tema claro y oscuro, celular 390 px, sin errores JS) y `python3 fuente/pruebas/vb2c.py <url>` (copia de vb2.py
con palabras del catálogo de cada demo).
