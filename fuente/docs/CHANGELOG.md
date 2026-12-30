# Historial de versiones · Almacén RAVE / Sistema VB

Sistema de gestión (POS + inventario + caja + clientes + menú público) para **Almacén RAVE**.
Un solo archivo HTML5 (`index.html`): menú digital adelante, panel del equipo detrás de **Acceso del equipo** (`/#acceso`).
Funciona sin internet y sincroniza con la nube (Supabase) cuando hay conexión. **El proyecto Supabase anterior ya no existe: hay que crear uno nuevo** (ver «Conectar la nube»); no queda ninguna clave vieja que rotar.



## Vincular Business 1.0 (29/12/2026)
La numeración empieza de nuevo: es la primera versión comercial completa. De acá en más, 1.1 es una mejora nueva y 1.0.1 una corrección. Lo de abajo (V26 a V29.42) queda como historia interna de la construcción.
- Configuración muestra «Vincular Business 1.0» y la fecha de la última actualización (`VB_VERSION` en p2-core).
- Bacano, Membranas Salta y Repuestos T quedan al día con las demos: calendario, informes, permisos por rol, producto en pestañas, motivo de tickets sin cobrar, descuento por renglón y sorteos; los dos distribuidores suman listas, cheques, dólares, remito R y Zebra. «Empezar con mis datos» también borra los ejemplos nuevos.
- Corregido: Bacano y las demos sin venta mayorista conservan la toma de inventario (viene desde Crecer).

## V29.42 · Demos con ejemplos de las funciones nuevas (29/12/2026)
- `modulos/perfiles/p99-ejemplos.js` (sólo demos): cheques, sorteos, dólares, listas, producción y propinas con datos de muestra según el rubro. Una vez por rubro y sólo donde no hay nada; también para quien ya había abierto la demo.
- Corregido: Mayorista y Distribuidora habían perdido «Listas de precios» al armar la V29.41.
- Los cheques figuran en el Calendario sólo para quien ve finanzas o compras.
- Prueba nueva `ejem1.py` (231).

## V29.41 · Planes confirmados, iguales en el sistema y en la web (29/12/2026)
- Base, Crecer, Pro y Total quedan definidos en p17 (antes los pisaba p50). Cheques y turnos por WhatsApp desde Pro; Zebra, toma de inventario y Club completo (`club_plus`) desde Crecer; contabilidad en Total. Base conserva sellos y cupones.
- El sistema de un cliente que ya tiene una función no la pierde por un cambio de planes (`vbLibre`). En las demos se pueden probar y Módulos aclara con qué plan vienen.
- Mostrador ya no lista «Listas de precios», que necesita venta mayorista. Prueba nueva `plan1.py`.

## V29.40 · Lo nuevo de Almacén RAVE pasa a las demos (29/12/2026)
- `tools/demos/build-demos.sh` enciende en las 17 demos: permisos por rol, producto en pestañas, motivo de tickets sin cobrar, calendario, informes, completar con ARCA, descuento por renglón y nota de crédito parcial. Según el rubro: listas, producción, cheques, sorteos, dólares, remito R y Zebra (`EXT=cheques,sorteos,dolar,remito-cai,zebra`).
- Una función de un plan más alto se puede probar en la demo; Módulos lo aclara, y la vista previa de planes respeta el plan (`vbLibre`/`giModOk` en p17).
- Las capas de rubro ya no pisan la lista de pantallas (`VB_CAPA_PANTALLAS`).
- Prueba nueva `dem1.py`: recorre todas las pantallas de una demo en computadora y celular.

## V29.39 · Cheques, sorteos, costos en dólares, remito R con CAI, Zebra e interruptores (29/12/2026)
- Cada función nueva se prende y apaga en Módulos (`vbMod` en p17): las de V29.33 a V29.38 y las de esta versión. Sin tocar nada quedan prendidas.
- `p94-cheques.js`: cartera de terceros y propios, avisos y calendario; un rechazado hace volver la deuda. `p95-sorteos.js`: chances por compra en el ticket y sorteo al azar auditado. `p96-dolar.js`: costo en US$, cotización con vista previa y deshacer; US$ → $ en la carga de remitos. `p97-remito-cai.js`: letra R, CAI, numeración y vencimiento. `p98-zebra.js`: ZPL por USB o archivo (sin probar en una impresora real). Sin SQL. En demos con EXT=1.
- Gastronomía y Cafetería (`gas-k-salon.js`): plano del salón, pedir la cuenta desde el QR y propinas.
- Pruebas: ext1 98, int1 10, sln1 60.

## V29.38 · Producción con receta (29/12/2026) — sólo Almacén RAVE
- `p93-produccion.js` (demos `PRO=1`): recetas con rinde, ingredientes, otros gastos y duración; producir descuenta ingredientes y suma lo que salió; costo real; planificar con «Para comprar»; deshacer. Con vencimientos usa primero lo que vence antes y crea el lote. Módulo que se prende y apaga («Producción con receta»). Sin SQL: recetas en `S.cfg.recetas`, órdenes en `S.ctasks[].op`. Prueba `pro2.py`.

## V29.37 · Descuento por renglón y nota de crédito parcial (29/12/2026) — sólo Almacén RAVE
- **Descuento en % por renglón** (`p91-bonif.js`; demos `BON=1`): «Desc. %» en cada renglón de Vender, sobre el precio que le toca al cliente. Respeta precio mínimo y permiso del encargado. Queda en `items[].bo/bb` y en el ticket. Prueba `bon1.py`.
- **Nota de crédito parcial** (`p92-nc-parcial.js`; demos simulada con `NCP=1`): «Devolución parcial» también en ventas facturadas. Primero el CAE, después stock y plata. Si ARCA no contesta queda en trámite y se completa sola. `S.returns[].nc`. Libro IVA ventas e IVA del mes la incluyen. Prueba `ncp1.py`.
- Función `arca`: acción `nota_parcial` y **corrección**: las ventas con recargo o descuento por medio de pago no se podían facturar (el total no coincidía). **Hay que volver a desplegar `arca`**; no lleva SQL. `arca_test.ts` 18/18 con base real.
- Una venta con devolución parcial ya no se anula completa (volvían dos veces el stock y la plata): ofrece devolver el resto.
- La última devolución parcial de un renglón toma el importe que falta: no quedan centavos sueltos.

## V29.36 · Completar con ARCA (CUIT) y heladería en Cafetería (29/12/2026)
- **Completar con ARCA** (`p90-cuit.js`, sólo Almacén RAVE; demos con `CUI=1`): con el CUIT se cargan razón social, condición frente al IVA y domicilio en la ficha del cliente, en el receptor de la factura y en el proveedor. Sólo completa lo vacío; si algo no coincide, pregunta. Avisa CUIT repetido o inactivo. Hasta activarlo, el botón lo ve sólo el administrador, con los pasos.
- Función nueva y aparte `supabase/functions/padron` (ws_sr_constancia_inscripcion, mismo certificado) + `55-arca-padron.sql`. La función `arca` que factura no se tocó. **Falta desplegar y autorizar el servicio en ARCA.** Pruebas `padron_test.ts` y `cui1.py`.
- **Cafetería y heladería** (`gas-j-sabores.js`): cucuruchos, vasitos, potes, copas y milkshakes con sabores para el mozo y el cliente; «Sabores de helado» con «Se terminó»; helado por peso en Vender con el mismo stock que los potes. Prueba `hel1.py`.
- Carta gastronómica: los botones flotantes ya no tapan «Agregar» en el celular.

## V29.35 · Listas de precios por grupo de clientes (29/12/2026) — sólo Almacén RAVE
- `modulos/mayorista/p89-listas.js`: pantalla «Listas de precios» (permiso `price_lists`). Regla general (descuento, recargo o costo + ganancia), redondeo y excepciones por rubro o producto. Se asigna con `customers[].lista`; se guarda en `S.cfg.listas` (sin SQL).
- Orden: acuerdo del cliente → lista → precio por cantidad; si por cantidad conviene más, paga ese. Respeta el precio mínimo. Demos: `LST=1`. Prueba: `ls1.py` (48).

## V29.34 · Dividir la cuenta (29/12/2026) — Gastronomía (8 rubros), Cafetería y Camping
- `modulos/ventas/p88-dividir.js` (motor), `capas/gastro/gas-i-dividir.js` y mesas y estadías de Camping: partes iguales, cada uno lo suyo (con compartidos) o un importe. Cada parte es una venta propia; la mesa se cierra con la última.
- `commitSale` acepta fracciones de un combo sólo en líneas con `part:1`. Al completar la cuenta el stock queda igual que en un solo cobro. Asistente: «dividí la mesa 4 entre 3». Prueba: `dv1.py` (276).

## V29.33 · Calendario en todas las pantallas e informes de ventas (29/12/2026) — sólo Almacén RAVE
- `modulos/sistema/p86-calendario.js`: botón arriba y Alt + A. Ventana flotante con entregas, preventistas, pagos, cobros, compromisos, vencimientos, presupuestos y agenda de clientes, según permisos. Recordatorios propios o del equipo en `S.ctasks` (colección `ctask`, `cal:1`): sin SQL nuevo. La calculadora también queda arriba.
- `modulos/finanzas/p87-informes.js`: pantalla Informes (permiso del Resumen): por producto, cliente y vendedor, comparado con el período anterior, con detalle y exportación. Resta devoluciones parciales.
- Demos: apagado; se prende con `CAL=1`. Prueba: `cal1.py` (58).

## V29.17 · Control de caja: motivo obligatorio y detalle del ticket (28/12/2026) — sólo Almacén RAVE
- `modulos/caja/p84-motivo-ticket.js`: borrar la operación o quitar el único producto pide motivo. Si se descartó una pausa o se cerró el sistema, se le pregunta a quien atendía y no se puede saltear. Acción nueva en Auditoría: `TICKET_MOTIVO`.
- «Ver detalle»: hora con segundos, paso a paso, motivo y ventas de esa persona 15 minutos antes y después. Lista nueva «Corregidos y cobrados».
- Demos: apagado; se prende con `MTV=1`. Prueba: `mt1.py` (36).

## V29.9 · Producto: Mayorista, Opciones y Menú digital con pestaña propia (27/12/2026) — sólo Almacén RAVE
- Seis pestañas: Datos y precio · Mayorista · Compra · Códigos · Opciones · Menú digital. Ya no hay bloques plegados; mismos campos e id.
- Mayorista: una fila por presentación y contador en la pestaña. Un error al guardar abre la pestaña donde está (también vencimientos).
- La presentación que ya figura en el nombre no se repite entre paréntesis. El código de una presentación no puede repetir un código extra.
- Pruebas: `pr1.py` (77).

## V29.8 · Cargar productos más rápido, varios códigos por producto y mejores ventanas (27/12/2026) — sólo Almacén RAVE
- `modulos/inventario/p78-producto-rapido.js`: «Nuevo/Editar producto» en pestañas (Datos y precio · Compra · Códigos · Menú y opciones), foto al costado y «Guardar y cargar otro». Mismos campos e id; si algo falla se abre la ventana anterior.
- Foto automática por código (Open Food/Beauty/Products Facts, desde el navegador; sólo viaja el código) y foto de Google que se pega sola al volver. Sólo se guarda con «Guardar».
- Varios códigos (`p.codes=[{c,u}]`): los leen Vender, Inventario, Consultar precio, compras, preventistas, calle e importación. Al cambiar el principal se conserva el anterior. «Unir con otro producto» (administrador).
- `modulos/sistema/p79-ventanas.js`: título y botones fijos, dos columnas en computadora.
- Demos: apagado; se prende con `PRD=1`. Pruebas: `pr1.py` (63), `vt1.py` (106 ventanas).

## V29.7 · Control: editar, borrar, deshacer y empezar de cero (27/12/2026)
- Almacén RAVE: los tickets sin cobrar y corregidos cuentan desde el 28/12/2026 00:00 (antes eran pruebas).
- Tickets sin cobrar, sólo el administrador: **Editar** (nota), **Borrar** (con motivo; no cuenta), **Deshacer** y **Empezar de cero** (`S.cfg.ctl.desde`, también se deshace). Todo queda en la Auditoría (`ent:'ctltk'`).

## V29.6 · Permisos por rol y fotos que no llegaban a la nube (27/12/2026)
- **Usuarios y permisos** rediseñada (Almacén RAVE; en demos con PRM=1): rol a la izquierda, permisos por grupo con nombre claro, explicación, buscador y cantidad. «Comparar todos los roles» conserva la tabla.
- **Control de caja** es un permiso propio (`control`). Hasta que el administrador toque un permiso lo ve quien ya lo veía; al primer cambio se separa de «Arqueo y cierre» sin quitarle nada a nadie (`S.cfg.ctl.pm`).
- **Fotos:** si la foto de un equipo no llegó a la nube, al bajar el producto ya no se pierde: se conserva y se vuelve a subir. Quitarla a propósito sigue funcionando.

## V29.5 · Demos y clientes: compras, IVA e ícono propio (27/12/2026)
- Producto vinculado con compras, remito por bulto, revisión de precios, IVA por producto y borrador: en todas las demos y clientes de la fuente única (NPC=0 lo apaga). También el reparto más claro del arqueo.
- Estándar de Vincular Business: cada sistema instala su app con **su** logo, su color y su nombre (antes «VB» en todos). Se generan con `tools/iconos-pwa.py`; logo en imagen: `python3 tools/iconos-pwa.py foto <archivo> <cliente> <#fondo> [tamaño]`.
- Prueba para todas: `pruebas/np3.py`.

## V29.4 · Control: empieza de cero (27/12/2026)
- Almacén RAVE: los tickets sin cobrar y corregidos anteriores al 27/12/2026 00:01 no cuentan en Control ni en sus avisos (eran consultas de precio, antes de «Consultar precio»). Siguen en la Auditoría.

## V29.3 · Arqueo: reparto más claro (27/12/2026)
- La liquidación sigue el orden: ganancia de Nico y Juan − empleado − gastos (si hay) − impuestos de cada uno = lo que sobra, la mitad para cada uno. Las cuentas no cambiaron.
- Si el sueldo o los gastos cargados son más que la ganancia, el aviso rojo dice cuál es el importe a revisar, en vez de decir que faltan impuestos.

## V29.2 · Producto vinculado con compras (26/12/2026)
- **Nuevo / Editar producto** por secciones: proveedor habitual (se puede crear ahí), código del proveedor, cómo se compra (caja x 6…), IVA, % guardado y stock mínimo. Obligatorios: nombre, rubro y precio, como siempre.
- **Remito**: por unidad o por bulto, costos con o sin IVA, busca también por código del proveedor, vencimiento por renglón si el producto lleva lotes, «Crear producto nuevo» sin salir y borrador si no hay internet.
- **Revisar precios** después del ingreso, con semáforo y precio sugerido que mantiene el recargo actual. Ningún precio cambia sin aprobar.
- **IVA por producto** en la factura de ARCA (21, 10,5, 27 o 0 %). Sin dato usa el general: lo ya cargado factura igual.
- «Stock bajo» usa el mínimo de cada producto; sin mínimo, 5. Ícono nuevo de la app instalada.
- El costo se guarda siempre con IVA. Sin cambios en la base. Sólo Almacén RAVE; en las demos se activa con NPC=1.

## V29.1 · Consultar precio (26/12/2026)
- Vender → **🔎 Consultar precio** (Alt + P): con el lector, la cámara o el nombre se ve el precio grande sin cargarlo en el ticket. No cuenta como producto quitado; queda en Auditoría como consulta. `modulos/ventas/p75-consulta.js`. Prueba: `pruebas/pc1.py`.

## V29.0 · Productos: filas parejas y «Recuperar fotos» (26/12/2026)
- La celda del nombre quedaba más baja que el resto de la fila en computadora. `p5j-ux-pro.js`.
- **📷 Recuperar fotos** (Productos, con nube): baja las fotos que falten en el equipo, sube las que sólo están en él y lista las que ya no están en ningún lado. No pisa fotos ni toca otros datos. `modulos/inventario/p74-fotos.js`. Prueba: `pruebas/ft1.py`.

## V28.9 · La ventana «Transferencias y avisos» también en Almacén RAVE (26/12/2026)
- Es la misma de todas las demos de Vincular Business, con los cobros reales de Mercado Pago (últimas 24 horas) en lugar de simulados. Se abre con 💸. `modulos/finanzas/p73-transferencias.js`.
- El aviso de cobro usa el cartel de Vincular Business, arriba a la derecha. «Avisos y sonidos» y la campana llevan a la misma ventana, también en las demos. El volumen del equipo vale para toda voz del sistema.
- Vender: el lector ya no muestra un cartel con el código en cada producto.
- Número de caja: arriba dice de quién es la caja. Al entrar con la caja cerrada, el equipo toma el número libre más bajo; con una caja abierta no cambia. Los equipos con más de 7 días sin entrar liberan su número.

## V28.8 · Avisos y sonidos (26/12/2026)
- **Cobros de Mercado Pago:** al ingresar ya no se repiten los del turno anterior (la lista de «ya avisados» era por equipo y se anunciaban las últimas 6 horas). Sólo se anuncia lo que entra en el momento; lo que entró durante un corte va junto en un solo cartel. `p7f-mpaviso.js`.
- **Configuración → Avisos y sonidos** (también desde la campana y el buscador): dónde salen, cuánto duran, volumen, y voz, sonido corto o silencio para los cobros. Se guarda por equipo. `modulos/sistema/p72-avisos.js`. Prueba: `pruebas/av1.py`.

## V28.2 · Sonido propio del pedido nuevo (24/12/2026)
- El aviso de pedido nuevo del menú usaba el sonido del portero; al sacarlo quedó mudo. Ahora tiene su propio sonido (`repTono`, en `p13-reparto.js`).
- Gimnasio: sin la tarjeta «Portero digital para la puerta» ni `portero.html` / `timbre.html`. El control de acceso sigue igual.

## V28.1 · El portero sale de los sistemas (24/12/2026)
- «Seguridad y portero» deja de armarse en todos los sistemas y demos: se ofrece como servicio extra, dentro del sistema de seguridad integral. `PORTERO=1` lo vuelve a incluir. En Almacén RAVE estaba apagado.
- **Nube:** `supabase/51-respaldo-por-partes.sql`: el respaldo diario se guarda por partes (antes juntaba ~29 MB de una vez y la base se reinició el 20/12 y el 24/12). Ya aplicado.

## V27.75 · Las fotos de los productos ya no se pierden (19/12/2026)
- **Causa:** un equipo con una copia vieja de los productos (sin las fotos que cargó otro equipo) la subía y pisaba las fotos en la nube (120 de 365 en Almacén RAVE, 8/12 y 13/12).
- **Sistema:** cada foto lleva su fecha (`imgTs`); al bajar cambios, la foto del servidor se conserva aunque el equipo tenga cambios sin subir, y gana siempre la foto más nueva. Quitar la foto a propósito sigue funcionando. `integraciones/p9-cloud.js` (fotoMerge), `nucleo/p3-ops.js`, `modulos/canal-digital/p5c-menusec.js`.
- **Nube:** `supabase/41-fotos-productos.sql` (si llega un producto sin foto y nadie la quitó, se conserva la que estaba; una copia vieja no pisa una foto nueva) y `41b-recuperar-fotos.sql` (devuelve las fotos desde los respaldos diarios y anota cada una en `fotos_recuperadas`). Se aplican con autorización del dueño.

## V27.74 · Vender con cantidad, Periféricos sin trabas y listas nuevas (19/12/2026)
- **Vender:** al elegir un artículo (tocándolo o con Enter en el buscador) el cursor va a la **cantidad**; Enter la confirma y vuelve a **Buscar**. Escape vuelve sin cambiar nada. Con el **lector de código** suma 1 y sigue (no pregunta). Productos por kilo siguen con «¿Cuánto?». `modulos/ventas/p5m-cantidad.js`.
- **Periféricos y ticket:** al tocar una sección de «¿Qué querés configurar?» la pantalla baja hasta esa sección (antes volvía arriba y parecía trabada). El interruptor **Balanza y productos por peso** ya no se ve como un círculo (la regla general de 44 px de alto lo estiraba) y va dentro de «Balanza y etiquetas»; el aviso de hardware, dentro de «Conectar». Texto legible en la sección elegida con tema oscuro. `modulos/sistema/p5o-perif.js`.
- **Listas nuevas en todo el sistema** (modelo: Clientes del Club RAVE): «Filtrar», «Columnas» y «Fecha» al lado del buscador; paginado abajo («Mostrando 1–10 de 24», páginas y filas por página); columnas que se ocultan y se recuerdan en el equipo; si una tabla no entra, se ocultan primero las columnas secundarias y el botón avisa cuántas; iniciales del nombre en un círculo y botón verde de WhatsApp. Inventario conserva su «Ver más» (no se pagina dos veces) y ya no corta los botones. `modulos/sistema/p5n-tablas.js`. Prueba: `pruebas/vb2.py`.
- **Demos** (no Almacén RAVE): franja chica «Para entrar al sistema: doble clic en el logo o Acceso del equipo» en la tienda, doble clic en el logo del frente nuevo, **sin Centro Inteligente** (queda en los planes Pro y Total), «Menú y web» con Menú público y Legal, y después de elegir el rubro la demo arranca en la tienda. `modulos/perfiles/p5p-demo-vb2.js`; `tools/demos/vb_v2.py` lo lleva a una demo ya publicada sin recompilarla; gimnasio: elegir el rubro al abrir (`tools/demos/vb_gym_rubro.js`).

## V27.64 · Demos VB con la estética final de Vincular Business, planes de la web y elegir el rubro (06/12/2026)
Sólo demos de Vincular Business (Mostrador, Mayorista, Distribuidora y Carnicería). Almacén RAVE no cambia.
- **Estética final** (como el Punto de Venta gratis): negro #0B0B0D, tarjetas #141417, naranja #FF841A en todas, letra sin serifa, menú lateral sobrio, barra superior liviana. `modulos/perfiles/p50-vb-final.js`.
- **Configuración como el PDV**: título arriba, secciones a la izquierda (Negocio, Funciones, Ventas y cobros, Clientes y Club, Usuario y seguridad, Apariencia, Respaldo y datos) y un panel con filas «título | control» e interruptores.
- **Funciones que se prenden y apagan** (Configuración → Funciones): detalle de cobros digitales, recargos y descuentos por medio de pago, fiado y cuenta corriente (apagado no aparece al cobrar), ticket en espera, historial y actualización masiva de precios, verificador de precios y lector de huellas. Cada cambio queda en Auditoría.
- **Planes iguales a la web**: VB Base · Crecer · Pro · Total (Mostrador = Base, Mayorista y Carnicería = Crecer, Distribuidora = Pro). Módulos sólo Pro y Total: Launch pad, Centro inteligente, Estudio de diseño, Cartelera TV, Notificaciones push y Finanzas (con Contabilidad); Portero y seguridad es opcional desde Pro. Asistente de voz e IA sólo en Total. En «Módulos» se ve el plan y una vista previa de los cuatro.
- **Elegir el rubro al entrar** (`p51-vb-rubros.js`): Mostrador (almacén, kiosco, verdulería, ferretería, librería, autoservicio), Carnicería (carnicería, pollería, pescadería, granja, fiambrería), Mayorista (bebidas, almacén, golosinas, limpieza) y Distribuidora (bebidas, alimentos, limpieza, golosinas). La demo se arma con los productos, precios y nombre del rubro; «Cambiar rubro» en el ingreso y en Configuración → Negocio.
- Las demos llevan lo último de Almacén RAVE (lotes, estudio de diseño, escáner, acciones, POS V3). Armado completo sin publicar: `sh tools/demos/armar-demos.sh <salida>`. Prueba: `fuente/pruebas/vbfinal1.py <salida>` (88 controles).

## V27.59 — Fotos en el ticket de Vender y Apariencia nueva
- **Ticket/carrito de Vender:** cada línea muestra la foto del producto (miniatura a la izquierda del nombre). Si el producto no tiene foto, se ve su inicial.
- **Configuración → Apariencia:** Claro / Oscuro / Sistema como interruptores y control nuevo **Tamaño de letra** (Pequeña / Mediana / Grande). Las dos cosas se guardan en cada equipo.
- Capa nueva `fuente/modulos/ventas/p41-foto-apariencia.js`: no cambia cómo se cobra, se descuenta stock ni se guarda nada del negocio.

## V27.45 — Atención: botón «Enviar» con WhatsApp integrado (sólo Almacén RAVE)
- Con el canal en modo integrado (API oficial), el botón dice **«Enviar ➤»** y el aviso explica que la respuesta sale directo al cliente; antes decía «Abrir WhatsApp y registrar» aunque ya enviaba por la API.
- Sin modo integrado sigue igual («Abrir WhatsApp y registrar»).

## V27.44 — Menú: encabezado centrado y bloque «Dónde estamos» (sólo Almacén RAVE)
- En pantallas anchas el encabezado queda centrado (logo, nombre, rubro y horario al medio; compartir y tema arriba a la derecha).
- Abajo, antes del pie: **mapa de Google** con la dirección y «Cómo llegar», y al lado **Reseñas** (arriba, «Dejar reseña en Google») y **WhatsApp** (abajo, «Escribir por WhatsApp»), con la misma altura que el mapa. En el celular se apilan.
- mv3: el límite de alto contempla el Club y el mapa.

## V27.42 — Barra lateral ordenada y con íconos de color (sólo Almacén RAVE)
- 9 secciones claras: Resumen · Ventas y caja · Pedidos y reparto · Productos y stock · Clientes y Club RAVE · Finanzas · Equipo · Menú y web · Sistema.
- Sin entradas repetidas: las pantallas hermanas quedan en una sola entrada con pestañas — **Precios y etiquetas** (Precios · Etiquetas), **Stock e inventario** (Inventario · Toma de inventario · Depósitos), **Reparto y despacho** (Despacho · Mi hoja de ruta · Armado de cargas · Torre de control · Equipo en el mapa · Devoluciones en tránsito) y **Ventas mayoristas** (Pedidos de venta · Preventa · Acopios).
- «Seguridad y portero» pasa a Equipo; Bot de pedidos y Notificaciones push a Clientes.
- Íconos de color en todas las entradas (🛒 💵 📦 🏷️ 🚚 ⭐ 💬 💰 ⚙️ …), como la barra inferior. Sin cambios de permisos.

## V27.41 — Botones grandes para trabajar rápido (sólo Almacén RAVE)
- **«¿Qué querés hacer?»** arriba del Resumen: botones grandes con ícono (🛒 Vender destacado, 📦 Productos, 💵 Abrir caja / Caja abierta, 🔒 Cerrar caja, ➕ Nuevo producto, 👥 Clientes, 💬 Atención, 🚚 Proveedores). Sólo los que la persona puede usar.
- **Barra inferior del celular** más clara: 🏠 Inicio · 🛒 Vender · 📦 Productos · 💵 Caja · 👥 Clientes · ☰ Más, con íconos de color, textos más grandes y la pestaña activa resaltada. La barra del ticket de Vender queda arriba de ella.
- Cabecera del celular sin «Ver menú público» y deslizable si no entra (320 px sin desborde).
- Prueba nueva `qa1.py` (12).

## V27.40 — Vender sin lista eterna (sólo Almacén RAVE)
- Sin búsqueda ni rubro elegido, Vender muestra **sólo «Más vendidos»** (hasta 12) y una ayuda; el resto aparece al escribir el nombre o el código, pasar el lector o elegir un rubro.
- Con un rubro elegido se ven los primeros 48 y «Mostrar todos».
- Arreglo: sólo el buscador y los rubros quedan fijos al bajar (antes quedaba fija toda la tarjeta con la grilla y tapaba la pantalla), debajo de la barra de teclas F1–F12.
- Prueba `pv3.py`: 17 verificaciones.

## V27.39 — Vender más visual y ágil (sólo Almacén RAVE)
- **«⚡ Más vendidos»** arriba de la grilla: hasta 12, primero los fijados por el dueño («★ Fijar», permiso de configuración) y después los de más rotación de los últimos 30 días. Un toque los suma al ticket. En el celular es un carrusel.
- Buscador y rubros **fijos arriba** al bajar; rubros deslizables; tarjetas con **foto**, nombre en 2 líneas y **precio grande**; marca visual al tocar.
- En la PC el **ticket queda fijo a la derecha**. En el celular: grilla de 2–3 columnas y **barra inferior** con artículos, total y «Ver ticket y cobrar».
- Carga de fotos ya gratuita (V27.31b): «Pegar foto», «Buscar foto en Google» y Open Food Facts, achicadas a WebP en el equipo.
- No cambia el cobro, el stock ni la auditoría. Prueba nueva `pv3.py` (15); v2 ajustada para tocar la grilla general.

## V27.38 — Menú: Club destacado con tarjeta de ejemplo y centrado en pantallas anchas (sólo Almacén RAVE)
- El Club vuelve a mostrarse completo, como en los menús de Sistema VB: título «Registrate gratis y empezá a ganar en cada compra», cuatro beneficios reales (sellos con la meta y el premio configurados, cupones de socio, tarjeta en el celular, pedidos más rápidos), «Crear mi cuenta gratis» / «Ya soy socio» y, a la derecha, la **TARJETA DE EJEMPLO** con sellos, premio y cuántos faltan, en negro y dorado. En celular se apila.
- En pantallas anchas el banner de envío gratis y los bloques ocupan el ancho del menú (antes quedaban corridos a la izquierda).
- Arreglo: el pie mostraba «[object Object]» en lugar de la descripción del comercio.
- Pruebas: mv3 sigue el horario de alcohol (de noche usa productos habilitados); kc1 con contraste correcto en la tarjeta.

## V27.33 — Menú público compacto y orientado a la venta (sólo Almacén RAVE)
- Nueva capa `pub/v3.css` + `pub/v3.js` sobre la tienda premium (no borra nada de lo que funcionaba): la página en celular pasa de ~15.500 a ~10.400 px.
- Encabezado compacto (logo, nombre, horario de alcohol, compartir y tema); el idioma pasa al pie. Banner único de envío gratis y «Armá tu evento» debajo.
- Categorías con íconos y Combos/Promos primero; tarjetas compactas con precio grande y botón «+ Agregar» (− cantidad + al agregar); botones accesibles.
- Barra del pedido ancha con total, «Ver pedido» y el progreso del envío gratis; el pedido se recupera al recargar la página (misma pestaña).
- Club plegado en una tarjeta («Sumarme gratis» / «Ver mi tarjeta»); pie compacto con «Cómo llegar», WhatsApp, reseña, redes, +18 e impuestos; términos, privacidad y arrepentimiento en una ventana; créditos de Vincular Business en una línea con sus datos oficiales (el banner se despliega).
- Mensaje de WhatsApp: «• 2 x Producto - $ subtotal», «Total estimado» y lugar para dirección y forma de pago cuando no se completaron.
- «Armá tu evento»: botón «Sugerir productos automáticamente» en Reglas y, si no hay ningún producto vinculado, el menú publica la sugerencia automática.
- Pruebas: `mv3.py` (22); ajustadas c5, c18, c19, m2 (Club plegado), k2 (pedido recuperado) y ev1.

## V27.32 — Calculador de eventos y «Mi cuenta» del cliente mayorista (sólo Almacén RAVE)
- **Calculador y cotizador de eventos** (Ventas → Eventos): adultos, niños, vegetarianos y sin TACC, tipo de evento, duración y margen. Sugiere cantidades de comida para compartir, bebidas, hielo y descartables con los **precios y el stock reales**, redondeadas a unidades de venta (pizzas enteras, medias docenas, packs, bolsas). Se corrigen a mano y se pasan a **Presupuesto** (no descuenta stock) o a **Vender**; imprimir o guardar PDF.
- Reglas configurables (pestaña «Reglas», permiso de configuración): cada ítem es un producto real con consumo por adulto, «se vende de a», peso en la combinación y aptitud vegetariana / sin TACC; factores por tipo de evento y duración. Redistribución al combinar comidas (+10 % por variedad, tope 30 %).
- **«Armá tu evento»** en el menú público y en la app del Club (Contacto): mismo motor con las reglas y precios publicados; «Agregar al pedido» (un solo deshacer), «Enviar por WhatsApp» e imprimir/PDF. Sólo muestra productos publicados en el menú.
- **App del Club → «Mi cuenta»**: el portal del cliente mayorista queda guardado en el celular al abrir el enlace; desde la app se abre para ver saldo y comprobantes y hacer pedidos, con botón para pedir los datos actualizados. El portal tiene «← App del Club».
- Prompt: `claude/PROMPT_V27_32_CALCULADOR_EVENTOS.md`. Pruebas: `ev1.py` (20), `cta1.py` (9) y 11 del motor.

## V27.31b — Alta de productos simple y gratis (sólo Almacén RAVE)
- «Buscar en Google» (datos) y «Buscar foto en Google» abren Google en otra pestaña con el nombre o el código: sin claves ni servicios pagos.
- «Pegar foto» (o Ctrl+V en el formulario): la foto copiada de Google pasa por el recorte, se achica y queda guardada en el producto.
- Al agregar una foto en un producto nuevo se marca «Publicar en menú digital» (se puede destildar); la búsqueda ya no apaga el menú.
- Función `productos` v2: sólo fuentes gratuitas (Open Food/Beauty/Products Facts). UPCitemdb, Brave e IA quedan apagadas aunque exista una clave (se encienden sólo con `PW_PAGOS=si`).
- El Launch pad no es pantalla de inicio ni aparece en el portal del empleado.

## Versión: SISTEMA VB 26F (`SISTEMA_VB_26F`)

**V27.31 (2026-11-24):** **Rediseño de Atención al cliente, Launch pad y alta de productos desde internet.**
- **Kit de interfaz común** (`app/p2f-ui.js`): encabezado de pantalla con una acción principal y el resto en «Más», insignias de estado estándar (Activo · Enlace directo · Sin conectar · Requiere atención · Con error), panel lateral, estados vacíos, tiras de indicadores y pasos de asistente.
- **Atención al cliente:**
  - Registro de pestañas (`crmTabAdd`): Hoy, Oportunidades, Agenda y Automatización ya no parchean el HTML con expresiones regulares.
  - Encabezado limpio («Nueva conversación» + «Más»); los indicadores solo se ven en la Bandeja.
  - **Canales**: 8 tarjetas iguales sin bordes de color, estados claros («En la Bandeja» / «Enlace directo» / «Sin conectar» / «Requiere atención»), una acción por tarjeta y un **panel guiado** (enlace directo o en la Bandeja, estado real de la conexión leído de la función «canales», «Probar y activar») con lo técnico en «Opciones avanzadas».
- **Launch pad** arriba de Resumen (`app/p2g-launch.js`): buscador, accesos rápidos, favoritos y recientes por usuario, con las mismas reglas de visibilidad que la barra lateral.
- **Alta de productos desde internet** (`modulos/inventario/p29-producto-web.js`, función `productos`, SQL 40):
  - Reglas de códigos argentinos: EAN, UPC y DUN-14; los códigos de balanza no se buscan.
  - Borrador en el formulario de siempre, con el campo **Marca** nuevo. Los precios nunca vienen de internet y el menú queda apagado.
  - Fotos con licencia (Open Food Facts, CC BY-SA), validadas y achicadas.
  - Alta desde Vender cuando se escanea un código sin cargar.
  - Las demos usan un catálogo de ejemplo sin marcas reales. Las fichas compartidas quedan apagadas por defecto.
- **Canales (V27.30):** WhatsApp, Messenger e Instagram con token propio. «Probar» activa la recepción del número y de la página.

**V27.9 (2026-11-17):** **Mayorista · vender sólo a comercios.** Con «Sólo mayorista» se puede exigir un cliente mayorista con CUIT en cada venta (Configuración → Mayorista); sin comercio elegido no se cobra. La **demo Mayorista** pasa a ser sólo para mayoristas: sin canal minorista, sin «Consumidor final» ni «Cambiar canal», clientes y ventas de ejemplo todos comercios con CUIT, sin modo kiosco/autoservicio (`DEMO_CANAL=may DEMO_CLIENTE=1`; también corrige los datos ya guardados en el navegador).

**V26.71 (2026-11-13):** «Detalle de los cobros digitales» compacto: interruptor y resumen a la vista; los ajustes por medio y campo quedan plegados en «Ajustes avanzados».

**V26.70 (2026-11-12):** **Atención al cliente · Centro de canales.** Pestaña **🔌 Canales** con los 8 canales (tienda web y chat, WhatsApp Business, Instagram, Messenger, Telegram, correo, TikTok y Tiendanube), estado y avance. **⚡ Conectar todo con un clic** toma el WhatsApp del comercio y las redes del menú y publica los botones oficiales (wa.me, ig.me, m.me, t.me, mailto, TikTok) en el menú y en la app del Club. Cada canal se puede pasar a **Integrado** con un asistente paso a paso (enlaces exactos, botones para copiar y generar valores, «Probar y activar»): los mensajes de Telegram, WhatsApp Business, Instagram, Messenger y correo entran **cifrados** a la Bandeja y se responden desde el sistema (función `canales`; las claves quedan sólo como secretos de Supabase).

**V26.69 (2026-11-12):** **Reparto y despacho omnicanal + apps.** 📲 Botón **Instalar app** (sistema para el equipo y app del Club para clientes; funcionan sin señal). ⭐ **App del cliente**: tarjeta, beneficios, pedidos con seguimiento en vivo y código de entrega, y botones de contacto según el rubro. 🛵 **Reparto**: «Envío a domicilio» en Vender (ya pagado / efectivo con vuelto / QR en la puerta), bandeja única con pedidos del mostrador, teléfono, WhatsApp y **menú digital** (llegan cifrados), picking, hojas de ruta con orden óptimo y Google Maps/Waze, **copiloto del repartidor** (una parada, PIN, cliente ausente, billetera) y **rendición ciega en caja**. Conectores a un clic: gratis listos; Google Routes, Mercado Pago y WhatsApp Cloud preparados (función `reparto-pro`). Migración `supabase/26-reparto.sql`. Rol nuevo **Repartidor**.

**V26.68 (2026-11-12):** **Seguridad y portero** (Operación → *Seguridad y portero*): el portero del local, **SeguridadRave**, queda integrado al sistema como en Cannabismática. Los timbres (en la puerta y por QR) y las alertas llegan a cualquier pantalla, con sonido y la foto de la cámara, y se responde a la visita con *Ya voy · Un momento · Dejar en la puerta · No atendemos*. Pánico y coacción llegan como alertas silenciosas sólo a quien tiene el permiso. Los temas de aviso se guardan cifrados; la puerta se sigue abriendo desde SeguridadRave. Permisos nuevos «Seguridad y portero» y «Alertas silenciosas de seguridad».

**V26.67 (2026-11-11):** **Sello con el celular del cliente**: un chip NFC (y el mismo enlace en QR, para celulares sin NFC) en el mostrador; el cliente acerca su celular con la tarjeta del Club guardada y pide su sello; el sistema del mostrador lo valida (un solo uso, un sello cada 24 h) y lo aprueba el cajero (aviso «Aprobar / Rechazar») o se aprueba solo. Configuración → Clientes y NFC → *Sello con el celular del cliente*: puntos de sello, enlace para grabar el chip con NFC Tools y cartel A5 con QR. Migración `supabase/25-sello-nfc-mostrador.sql`. Prompt de mejoras corregido en `fuente/docs/historial/PROMPT-mejoras-POS.md`.

**V26.66 (2026-11-11):** **NFC configurable** en todo el sistema: Configuración → *Lector NFC del mostrador* elige el lector de cada equipo (lector USB en modo teclado, celular Android o sin NFC) y qué hace el NFC en el negocio (sumar sello, identificar al cliente en Vender y el cobro, fichar en el kiosco o en el mostrador); las tarjetas se **vinculan por su número** (sin grabarlas) desde la ficha del cliente o del empleado, o acercando una tarjeta nueva en Fidelización; *Probar lector* y lista de tarjetas vinculadas. **Configuración ordenada**: tarjeta única *Modelo de negocio* (¿de quién es el dinero? · ¿a quién le vendés?: sólo minorista / minorista y mayorista / sólo mayorista) y accesos por grupo (Negocio, Equipo y seguridad, Ventas y cobros, Clientes y NFC…). **Modo claro/oscuro arreglado**: selector Claro · Oscuro · Sistema (antes el primer toque no cambiaba nada), también en el ingreso y en Configuración → Apariencia. **Restablecer acceso** del equipo en un paso (clave temporal; migración `supabase/24-restablecer-acceso.sql`) y **asistente de Ingreso con Google** con verificación en vivo (`supabase/LEEME-google.md`).

**V26.52 (2026-11-05):** R2AVE en Telegram (@R2aveBot), sólo para administradores: consultas de ventas, stock, cajas, cierres y deudas; corrección de stock en dos pasos con límites cuando el administrador la habilita; alertas a un grupo. Se configura en Configuración → R2AVE en Telegram (instalación en `supabase/LEEME-supabase.md`).

**V26.51 (2026-11-05):** con una ventana abierta el Tab ya no se va a la pantalla de atrás; y desde la ficha del cliente se le puede mandar un WhatsApp con su saldo (Fiado / Cuenta corriente y vencimientos) o un aviso.

**V26.50 (2026-11-05):** modo oscuro y claro revisados pantalla por pantalla: la línea seleccionada del ticket ya no queda con fondo claro y letra clara, y los avisos en rojo se leen en los dos modos.

**V26.50 (2026-11-05):** cobro en efectivo con **importe recibido obligatorio**, ubicado debajo del total y arriba de los medios de pago; F12 deja el cursor ahí, Enter cobra y «Justo» completa el total exacto.

**V26.50 (2026-11-04):** en Vender, después de sumar un artículo el cursor vuelve solo a «Buscar artículo» para seguir cargando sin tocar el mouse; corregido el doble conteo al leer un código de barras con el cursor en el buscador.

**V26.49 (2026-11-04):** **recargo o descuento por medio de pago** (efectivo, débito, crédito, transferencia, QR, MODO; % o monto; sólo el administrador; aviso legal de la Ley 25.065), **balanzas Systel y Kretz con reconocimiento automático** (pide el peso, estable 400 ms, anti-duplicado), **etiquetas EAN-13 de balanza corregidas** (prefijo de 2 cifras y dígito verificador), **Fiado y Cuenta corriente separados**, **cortes X y Z** numerados, **apertura del cajón** y corte del papel, y **pantalla del cliente** para un segundo monitor. Migraciones `supabase/16-ajustes-medios-pago.sql` y `17-fiado-cc-cortes.sql` (**correrlas en Supabase antes de activar los recargos y de usar el corte X**). Detalle y pruebas: anexo S de `fuente/docs/historial/SISTEMA_VB_26F.md`.

**Prompt V26.4 (2026-10-19):** `fuente/docs/historial/SISTEMA_VB_26F.md` suma la especificación del módulo **Mayorista / Minorista (sección 4.22)** y el **Anexo E** (punto de reanudación con prompt de arranque). Es sólo documentación: el sistema publicado no cambió y 4.22 todavía no está construido.

**V26.3 (2026-10-19) · Club RAVE:** el cliente escanea el QR del menú, se anota (DNI opcional) y **recibe su tarjeta en el celular**; el negocio la importa sola y en el mostrador se suma el sello por **QR, código, DNI o NFC** (migración `supabase/09-club-tarjeta.sql`; pruebas `fuente/pruebas/c18.py`, `c19.py`, SQL 16). Wallet de Apple/Google: no implementado.

**V26.1 (2026-10-18):** cobro con **pagos mixtos** (p. ej. $ 40.000 efectivo + $ 20.000 cuenta corriente), validación de suma exacta, **alerta de vuelto**, arqueo que cuenta sólo el dinero que entró, débito automático en la cuenta corriente con estado *Pago parcial* y libro del cliente (migración `supabase/07-pagos-mixtos.sql`; pruebas `fuente/pruebas/v7.py`, `c16.py`, SQL 14). Marca oficial **VINCULAR BUSINESS** (banner, único celular (387) 4484132, vincularbusiness@gmail.com, lema) en ingreso, menú lateral, menú público ES/EN, tickets y mensajes del sistema.

El prompt maestro vigente está en `fuente/docs/historial/SISTEMA_VB_26F.md` (el anterior `docs/historial/sistema_vb_26.md` queda como historial) (incluye un anexo *as-built* con lo que está hecho, probado y pendiente). Las pruebas automáticas están en `fuente/pruebas/`.

## Estado de esta entrega (leer antes de usar)

| Pieza | Estado |
|---|---|
| `index.html` | **Armado sin conexión a la nube**: el ingreso dice *Pendiente de configuración* hasta compilarlo con la URL y la clave **publicable** del proyecto (ver «Conectar la nube»). |
| Nube (Supabase) | Scripts SQL `supabase/00…06` + función `arca`. Probados con Postgres/PostgREST locales (no contra el proyecto real todavía). |
| CAE automático de ARCA | Implementado (servidor + navegador). **Sin probar contra ARCA real**: requiere certificado del comercio y prueba en homologación. Mientras tanto la venta «Con ARCA» queda *pendiente de CAE*. |
| Hardware (impresora, balanza, lector) | Sin probar con equipos reales [VERIFICAR por modelo]. |
| Textos legales | Plantillas [VERIFICAR] con asesor legal. |

## Conectar la nube (lo hace Vincular Business)

0. Crear un proyecto nuevo en Supabase y anotar la *Project URL* y la clave **publicable** (`sb_publishable_…`).
1. En ese proyecto: **Authentication → Providers → Email → desactivar «Confirm email»**.
2. Aplicar los SQL en el *SQL Editor* siguiendo `supabase/LEEME-supabase.md`: en un proyecto nuevo se aplican `01` a `06` y **se salta el `00`** (sólo archiva un esquema viejo) (pegar el **contenido**, no el nombre del archivo).
3. Desplegar la función `arca` y cargar su secreto (ver el mismo LEEME).
4. Compilar con la dirección y la clave **publicable** (nunca la secreta):

```bash
cd fuente
SUPABASE_URL="https://<ref>.supabase.co" SUPABASE_KEY="sb_publishable_…" RAVE_SLUG="almacen-rave" \
  python3 build.py cliente ../index.html
```

`build.py` rechaza cualquier clave que parezca secreta (`service_role`, `sb_secret_…`). El archivo sólo lleva la URL y la clave publicable.
5. Publicar con GitHub Pages (Settings → Pages → rama `main`, carpeta `/`).

> El `RAVE_SLUG` tiene que coincidir con el *slug* del comercio en la base (con el nombre «Almacén RAVE» queda `almacen-rave`).

## Seguridad en una línea

Cifrado AES-256-GCM en el equipo (clave envuelta con PBKDF2-SHA256 200.000), datos personales cifrados antes de subir, aislamiento por comercio con RLS, roles validados en el servidor, stock sumado por el servidor, clave privada de ARCA sólo en el servidor, sin secretos en el archivo. Sin la contraseña ni el código de recuperación los datos cifrados no se pueden recuperar (por diseño).

Desarrollado por **VINCULAR BUSINESS** · Único celular (387) 4484132 · vincularbusiness@gmail.com · *“Tu idea, en buenas manos.”*
