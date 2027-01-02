# Capa free · Punto de venta GRATIS (vincularbusiness.com.ar/gratis/usar)

Mismas pantallas del Sistema VB en su edición gratuita. Se arma con `sh tools/clientes/armar-free.sh <salida>` (web e instalable).

- `free-a-base.js`: nace vacío, trae solo los datos de la versión anterior (`vb-puntodeventa`), guardado con aviso, búsqueda por código en catálogos gratuitos.
- `free-b-venta.js`: ingreso, PIN, menú (lista blanca `OK`), configuración, reportes, copias `.vbpv` y propuesta comercial.
- `free-c-nube.js`: respaldo en la nube sólo para quien ya lo tenía (pasó a los planes pagos el 2/1/2027; sólo versión web).
- Hay comercios con datos reales: nunca armarlo sin `DEMO_REAL=1` ni cambiar `DEMO_ID=gratis` (es el nombre de su base en el navegador).
- Una pantalla nueva del sistema NO aparece sola en el gratis: hay que agregarla en `OK`.
