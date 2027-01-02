# Capa SERVICIOS · Taller + Lubricentro y Servicio técnico · fuente única del Sistema VB

Una sola capa para los negocios que trabajan con **órdenes de trabajo** sobre un bien del cliente. Con `DEMO_CATALOGO=taller` arma la demo
**Taller** (vb-demo-taller: taller mecánico, lubricentro, taller + lubricentro y gomería); con `DEMO_CATALOGO=servtec` la demo
**Servicio técnico** (vb-demo-serviciotecnico: celulares y tablets, computación, audio/TV/consolas, electrodomésticos, multiservicio).
Todo lo general es del **núcleo de Almacén RAVE**: barra lateral #242220, barra superior, tipografía, tablas con Filtrar/Columnas/Fecha y paginado,
Vender con teclas F (fraccionado, cantidad, lector), caja, clientes y Club, compras y proveedores, stock, RR. HH., tareas, menú público, legales,
respaldo e impresión de tickets. **Sin notificaciones push** y **sin Centro Inteligente**.

## Armado

```sh
sh tools/demos/build-demos.sh /tmp/serv-out taller            # DEMO_CAPA=servicios DEMO_CATALOGO=taller, plan Pro, KINI_C1=#242220, CI=0
sh tools/demos/build-demos.sh /tmp/serv-out serviciotecnico   # DEMO_CAPA=servicios DEMO_CATALOGO=servtec
sh tools/demos/armar-demos.sh /tmp/serv-out                   # completa: guía «Cómo probar» (serv_guia.py), post común y pie fiscal de ejemplo
```
Logos genéricos con la V (`tools/demos/taller.svg`, `serviciotecnico.svg`). Arrancan en su web; al abrir piden el rubro; doble clic en el logo
o «Acceso del equipo» con usuarios sin clave (ADMIN, jefe de taller/técnico, recepción, mecánico/técnico).

## Archivos

| Archivo | Qué tiene |
|---|---|
| `srv-a-base.js` | Rubros y palabras, estados, sub-rubros, checklist, catálogo (mano de obra con área, minutos y garantía; repuestos; **lubricantes por litro y por envase**; filtros; **combos de service** como kit que descuenta cada componente), datos de ejemplo (clientes, vehículos por patente o equipos con serie, órdenes en todos los estados con historial, turnos, pedido web), equipo y roles (el técnico sin precios), proveedores y compra de ejemplo |
| `srv-b-ordenes.js` | **Órdenes de trabajo**: tablero por estado, recepción (cliente nuevo o existente, vehículo/equipo, km, falla, área, técnico, estado previo o accesorios, clave/patrón, fotos, términos), circuito Recibido → Diagnóstico → Presupuesto → Aprobado → En reparación → Control/Prueba → Listo → Entregado (y Rechazado), presupuesto con repuestos y mano de obra, mensajes de WhatsApp (recibido, presupuesto, listo, demora), aprobación (local, WhatsApp o web), **cobro en Vender** (stock, caja, Club) que entrega la orden, crea las **garantías** y el **próximo service**; impresiones: recepción con N.º de orden, orden, presupuesto, constancia de entrega y etiqueta de próximo service 10 × 6 cm |
| `srv-c-taller.js` | **Vehículos / Equipos** con historial y ficha de lo usado; **Lubricentro** (service rápido con km, aceite por litro o combo y filtros; próximos services vencidos o a 30 días con recordatorio por WhatsApp; stock de aceite suelto); **Turnos del taller** por día y box con los pedidos de la web (confirmar crea cliente, vehículo y turno sin pisar horarios; «Llegó» abre la orden); **Garantías** con reclamos que abren una orden; **Recordatorios** (listos sin retirar, presupuestos sin respuesta, próximo service, garantías por vencer); **Productividad del equipo** (mano de obra y comisión estimada por técnico) |
| `srv-d-web.js` | Web pública (por `buildPubDoc`): seguimiento por N.º de orden + últimos 4 del WhatsApp con el circuito y el presupuesto que el cliente **aprueba o rechaza desde la web**, **turnos online** con sólo horarios libres (taller), servicios con precio desde, duración y garantía, tienda con estado de stock y carrito por WhatsApp (retiro, colocación o envío), Club, «Acceso del equipo». `window.SRV_API` |
| `srv-z-demo.js` | Integración: pantallas en el molde y en la sección «Taller» / «Servicio técnico», selector de rubro al abrir y «Cambiar rubro», ingreso con un toque, el técnico entra a sus órdenes, acento azul (taller) o violeta (servicio técnico) sin el naranja #FF841A, celular sin desbordes |
| `archivos/` | Pie fiscal de ejemplo de cada demo (`srv-comercio-taller.js`, `srv-comercio-servtec.js`) |

## Funciones de las demos viejas (README de vb-demo-taller y vb-demo-serviciotecnico)

- **En el núcleo**: Vender con F1–F12, fraccionado, lector y celular; caja con tablero y arqueos; clientes y Club (puntos, niveles, premios, canje, tarjeta);
  proveedores, compras y órdenes de compra; inventario; RR. HH. (legajos, asistencia, licencias, organigrama, sueldos y adelantos); tareas; Ctrl + K;
  tema y apariencia; módulos activables; datos y respaldo; sin internet e instalable; escáner; aviso de transferencias, Data Fiscal y arrepentimiento; menú público y legales.
- **En esta capa**: órdenes con diagnóstico, fotos, técnico sin precios, presupuesto y cobro; áreas de trabajo; estado previo / accesorios; catálogo de
  servicios con garantía; turnos online sólo con horarios libres y su confirmación; vehículos/equipos con historial; garantías y reclamos;
  recordatorios por WhatsApp; impresiones de taller; productividad y comisión; seguimiento web; lubricentro completo.
- **Sumado al portar**: área «Car audio, alarmas y accesorios» con instalaciones y el estado eléctrico previo en el checklist de recepción
  (se imprime en el comprobante); cronómetro de trabajo por orden; pruebas de calidad por tipo de equipo que hay que marcar para pasar a «Listo»;
  «Seguridad y equipamiento» del taller (service de equipos, matafuegos y retiro de aceite usado con manifiesto).
- **Sin verificar contra el núcleo**: respaldo cifrado `.vbk` e importación desde Excel de la demo vieja del taller (el núcleo trae su propio
  «Datos y respaldo»); la tienda nueva trae ~35 artículos de ejemplo (la vieja traía 46).

## Límites

- Mensajes de WhatsApp armados (los envía una persona). El pedido de la tienda es una consulta por WhatsApp (sin pago online).
- Sin nube en la demo: turnos y aprobaciones web quedan en el navegador del equipo. Datos y CUIT de ejemplo.

## Pruebas

`python3 fuente/pruebas/tal1.py <url>`, `python3 fuente/pruebas/stec1.py <url>` (st1.py ya era la prueba de la tienda) y `python3 fuente/pruebas/vb2c.py <url>`.

**Papeles (2/1/2027).** Recepción, orden, presupuesto, constancia de entrega y presupuesto de mostrador salen con el mismo diseño que SebaChavez Car Service, sin publicidad del sistema; el ticket tampoco la lleva y Configuración no muestra la versión. Prueba: `node fuente/pruebas/srvpap1.js <salida>/taller/index.html` (también con `serviciotecnico`).
