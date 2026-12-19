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
