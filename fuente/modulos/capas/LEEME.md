# Capas de rubro · fuente única del Sistema VB (V27.77)

Cada rubro que necesita funciones propias (gimnasio, moda, óptica, taller, estacionamiento…) vive acá como una **capa**:
`modulos/capas/<capa>/<prefijo>-*.js`. Se suma a la compilación con `DEMO_CAPA=<capa>` (varias separadas por coma) y entra
después del núcleo, en orden alfabético. Reglas:

- **Usar las piezas del núcleo** (reg/SCREENS, S, A, go, showPanel, modal, toast, audit, money, esc, tablas, Vender con teclas F,
  caja, clientes, Club, menú público, temas). No copiar ni reemplazar el núcleo: una capa agrega pantallas, acciones y datos.
- **Nombres de archivo únicos** con prefijo de la capa (el armado indexa por nombre de archivo).
- **Estética de Almacén RAVE**: no traer hojas de estilo propias para la barra lateral, la superior, tipografía ni tablas.
- **Datos de ejemplo** sólo en demos (`window.RAVE_DEMO`), rotulados «ejemplo».
- **Pruebas** en `pruebas/<prefijo>*.py`.

## Ganchos genéricos (V27.78, primera capa: `gimnasio/`)

- **Pantallas en el molde de la demo:** la capa declara `window.VB_CAPA_PANTALLAS=[…]` y p3l-kini las suma a las del modelo de negocio.
- **Catálogo propio:** con `DEMO_CATALOGO=<algo que no es almacen ni carniceria>` (p. ej. `gimnasio`) no se aplican la elección de rubro
  de comercio (p51) ni el frente de tienda (p52): la capa trae los suyos (con el mismo aspecto).
- **`<prefijo>-capa.json`** opcional: `{"frame_src":["https://…"]}` suma orígenes a `frame-src` (videos embebidos).
- **Archivos acompañantes** (app del socio, portero…) en `<capa>/archivos/`; los copia `tools/demos/build-demos.sh`.
- Los `LEEME.md` no entran en el armado (pueden repetirse por carpeta).

## V27.79 · capas `moda` y `optica`

- **`media_src`** en `<prefijo>-capa.json` (`["data:","blob:"]` o `https://…`): suma `media-src` a la política de contenido (videos de producto).
- **Capas que se apilan:** `DEMO_CAPA=optica,moda` carga primero `optica` (registra su rubro en `window.MODA_RUBROS`) y después `moda`.
  Lo que una capa necesita de la otra se busca cuando se usa (funciones), nunca al cargar.
- **Catálogo propio de comercio** (`moda`, `bazar`, `optica`): p51/p52 no se aplican; la capa trae su tienda dentro del menú público (`buildPubDoc`).
- **Secciones de la barra:** las pantallas de una capa se ubican con `QS_OF` (no sólo `UX_SEC_OF`, que p50 rehace) y se agrupan con `UX_GROUPS`.

## V27.81 · capas `gastro` y `salud`

- **`DEMO_RUBRO`** (build.py → `RAVE_DEMO.rubro`): rubro fijo dentro de una capa. Gastronomía arma una carpeta por rubro con su propio `DEMO_ID` (base aparte).
- **Web pública propia de la capa** como documento generado (`gas-f-carta-doc.js` desde `carta.html`, `sal-d-turnero-doc.js` desde `turnero.html`)
  que entra por `buildPubDoc`; los `.html` de una capa no entran al armado.
- **Push** sólo en capas gastronómicas (`RAVE_BUILD.capas`, p5p-demo-vb2). Salud no lo lleva.
- **Acento del rubro**: como gimnasio, la capa cambia los naranjas del núcleo (#FF841A y familia) en hojas y estilos en línea; salud usa
  `var(--sal-acc)` para que siga al rubro elegido sin recompilar.

## V27.82 · capas `medicina` y `servicios`

- **Capas apiladas al revés**: `DEMO_CAPA=salud,medicina` (medicina va DESPUÉS de salud y usa su motor de turnos por `window.BCR`).
- **Una capa, dos demos**: `servicios` arma Taller + lubricentro (`DEMO_CATALOGO=taller`) y Servicio técnico (`DEMO_CATALOGO=servtec`).
- **Selector de rubro al abrir** propio de cada capa (no aparece si se entra directo por `#acceso` o `#panel`).
- **Web pública como documento generado en JS** (`srv-d-web.js`): dentro de un archivo de capa nunca escribir `</script>` literal (va `<\/script>`).
- La mano de obra y los servicios no tienen stock: la capa guarda y repone su stock alrededor de `commitSale` (también dentro de un combo/kit).

## V27.83 · capa común `rubro` y capas `estacionamiento`, `camping` y `corralon`

- **`rubro`** se apila antes (`DEMO_CAPA=rubro,<capa>`): integración, web pública, cobro en Vender y carga a cuenta corriente escritos una vez (ver `rubro/LEEME.md`).
- **Filtro de clientes por provincia y localidad** en el núcleo (`clientes-club/p6n-geo.js`): las capas que listan clientes pueden sumar
  `<th data-vbt-cat>Provincia</th>` / `data-vbt-dep="Provincia"` y leer el filtro con `vbtFilters(pantalla)`.

## V27.85 · aperturas sin pantallazos y píldora
- **Tapa de carga desde el `<head>`** (build.py, demos con VB2): cubre la apertura hasta que la tienda del marco quedó quieta (p5p la saca); no va con `#acceso`/`#panel`.
- **Moda/bazar/óptica**: el documento de la tienda arranca oculto (`#moda-pre`) y se muestra cuando la tienda del rubro ya se armó (no se ve el menú base).
- **Píldora**: sólo «Entrar al sistema» + ✕, color `--vb2-acc`/`--vb2-ink` (o el naranja que tiñe cada capa); se corre sola si tapa un botón o una barra fija.
- **Salud**: `?rubro=barberia|peluqueria|spa|unas|tatuajes` (se guarda como rubro elegido, se usa desde el primer pintado); sin elección, selector de rubro al abrir.
- **Clientes**: la etiqueta minorista/mayorista y el arqueo por canal sólo con el canal mayorista prendido.
- **Bazar**: sin textos de ropa en el sistema (tablero, variantes, chats y campañas de ejemplo, ventas por sección, diseño de tienda de moda).
