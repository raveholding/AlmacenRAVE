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
