# Capa MODA · fuente única del Sistema VB (V27.79)

Las demos **Ropa y Accesorios** (VB-Demo-Ropa.Accesorios) y **Bazar** (VB-Demo-Bazar) — y, con la capa `optica`, **Ópticas** —
ya no son copias aparte (la vieja compilación `newlook` + `patch_ur.py` / `patch_ape.py` / `patch_bazar.py`): salen del
**núcleo de Almacén RAVE** (perfil `kini` de las demos + `RAVE_DEMO`) y esta capa agrega sólo lo propio del rubro. Barra lateral
(#242220, mismo ancho), barra superior, tipografía, tablas (Filtrar / Columnas / Fecha y paginado), Vender con teclas F, caja,
Clientes/Club, Atención al cliente, personal, módulos que se prenden y apagan y acceso por el logo son los del núcleo.

## Armado

```sh
sh tools/demos/build-demos.sh /tmp/moda-out ropa      # DEMO_CAPA=moda   DEMO_CATALOGO=moda   (Ropa y Accesorios Demo)
sh tools/demos/build-demos.sh /tmp/moda-out bazar     # DEMO_CAPA=moda   DEMO_CATALOGO=bazar  (Bazar Demo)
sh tools/demos/build-demos.sh /tmp/moda-out opticas   # DEMO_CAPA=optica,moda DEMO_CATALOGO=optica (Óptica Demo)
sh tools/demos/armar-demos.sh /tmp/vbf                # todas completas: guía «Cómo probar», post común y pie fiscal
```
Plan VB Pro, `KINI_C1=#242220`, sin Centro Inteligente (`CI=0`), arrancan en su tienda; doble clic en el logo o «Acceso del equipo».
Logos: genéricos de Vincular Business (`tools/demos/<demo>.svg`; ropa usa `ropa-logo.png`); ticket: `tools/demos/<demo>-ticket.svg`.
Si se cambia algo de la tienda (`archivos/`), regenerar: `python3 archivos/moda_armar_tienda.py`.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `moda-05-rubros.js` | Datos de cada rubro (`MR()`): categorías, modelos, colores, TikTok, cupón, promociones, clientes, pedidos, proveedores, compras, talleres, textos y paleta de la tienda. `window.MODA_RUBROS` (la capa `optica` registra el suyo) |
| `moda-10-datos.js` | Catálogo de variantes (modelo × color × talle = un artículo), presentaciones Pack x6 / Caja (Curva) x12 / Bulto x48, clientes con medidas, base de la demo (`nlBase`) |
| `moda-11-logica.js` | Buscador de talle (calce), stock en Local / Depósito / Online, promociones (2x1, volumen, look completo, combos, mayorista por importe, segmento) enganchadas en el beneficio de Vender, puntos, pedidos online y devoluciones |
| `moda-12-pub.js` | Lo que la tienda lee del sistema (talles por modelo, avatar, avisos de reposición) sobre `pubCatalog` |
| `moda-13-ejemplos.js` | Historial de ventas de ejemplo, pedidos online en cada etapa, proveedores, compras y órdenes de producción |
| `moda-20-pantallas.js` | Probador y looks, Talles y stock (matriz, traspasos, mermas, toma de inventario), Pedidos online (tablero, devoluciones), Talleres y producción, Tablero del negocio, Cliente 360 y promos, Diseño de la tienda |
| `moda-25-prendas.js` | **Cargar y etiquetar** (V29.26, sólo Ropa): prenda, talle, color, estado y precio; código EAN-13 interno y etiqueta con el talle en grande (rollo o A4); prendas únicas de feria con días sin vender y rebaja en bloque; consignación por persona; carga por voz. Prueba: `prendas1.py` |
| `moda-30-canales.js` | Todas las ventas, Ventas por canal, Cobros y medios de pago, Envíos y tarifas, Andreani, Correo Argentino, Ruleta, Aplicaciones, Campañas, Mensajes de redes, Instagram/Facebook, Google Shopping, ChatGPT Ads, TikTok, Pinterest, WhatsApp, Marketplaces, Fotos y video, Checkout y cobros online |
| `moda-40-tienda.js` | **Generado** por `archivos/moda_armar_tienda.py`: tienda del rubro (`moda-tienda.css/js`), frente y checkout (`moda-frente.js`) y textos de portada (`moda-cfg-<rubro>.js`) |
| `moda-60-demo.js` | Integración: datos sobre `kiniBase/kiniExtras/kiniSeedAsync`, tienda dentro del menú público (`buildPubDoc`), entradas del rubro en las secciones de la barra de Almacén RAVE, «¿Qué querés hacer?», módulos en `GI_MODS`, Resumen sin PedidosYa, estilos SÓLO de piezas propias |
| `moda-capa.json` | `media_src: data: blob:` (videos de producto cargados en el navegador) |
| `archivos/` | Fuentes de la tienda, `moda_post.py` (guía «Cómo probar» de cada demo), `moda-comercio-*.js` (pie fiscal de ejemplo) |

## Inventario: qué es del rubro y qué usa del núcleo

| Función | Dónde |
|---|---|
| Variantes con talle/color, 3 ubicaciones, traspasos, toma de inventario | Capa (moda-10/11/20) sobre **Inventario** del núcleo (cada variante es un artículo: Vender, código de barras, ARCA y reportes del núcleo) |
| Buscador de talle, probador y looks (sólo Ropa) | Capa (moda-11/20) + tienda («Mi talle») |
| Talleres y producción por curva (sólo Ropa) | Capa (moda-20) sobre **Proveedores y compras** del núcleo (cada orden nace como orden de compra) |
| Promociones del rubro, puntos | Capa (moda-11) enganchada en `applyBenefit` / `commitSale` (gana el mayor beneficio, no se acumula con cupones) |
| Presentaciones Pack x6 / Caja o Curva x12 / Bulto x48 | **Núcleo** (mayorista por presentación) con los nombres del rubro |
| Precio por mayor según importe (−15 % desde $ 150.000, −25 % desde $ 300.000) | Capa (promos `amt`), en Vender y en el carrito |
| Tienda con frente del rubro, ficha con galería/zoom, favoritos, filtros, TikTok, cupón de bienvenida, banners | Capa (`archivos/`) dentro del **menú público** del núcleo |
| Checkout (datos → entrega → pago MP simulado / transferencia −10 % / efectivo), seguimiento | Capa (moda-30 + moda-frente.js) → pedido en «Pedidos online» |
| Pedidos online (picking, packing, despacho, devoluciones), envíos, Andreani, Correo | Capa (moda-20/30) |
| Redes y canales, campañas, ruleta, mensajes de redes, fotos y video | Capa (moda-30) |
| Caja, Club, cupones, Atención al cliente, personal y RR. HH., listas, periféricos, Menú público y Legal | **Núcleo** |

## Lo que cambió respecto de las demos anteriores

- Nombres genéricos de Vincular Business («Ropa y Accesorios Demo», «Bazar Demo», «Óptica Demo»): sin datos de clientes reales (dirección, WhatsApp e Instagram de ejemplo).
- Ropa y Accesorios vuelve a tener **ropa** (remeras, camisas, jeans, vestidos, abrigos) además de los accesorios, con el buscador de talle, el probador de looks y los talleres que la demo anterior tenía apagados.
- Sin la estética «newlook» del panel (verde petróleo, Cormorant/Jost): el panel es el de Almacén RAVE; la tienda conserva sus colores de acento y usa la tipografía del sistema.
- Sin «Ingresar con Google» explicativo propio (lo trae el núcleo) ni el script que ocultaba Finanzas (en plan Pro se ve como en las demás demos).

## Pruebas

`python3 fuente/pruebas/moda1.py http://127.0.0.1:8830/ropa/` (y `/bazar/`) y `python3 fuente/pruebas/opt1.py http://127.0.0.1:8830/opticas/`, con `/tmp/moda-out` servido por http.
