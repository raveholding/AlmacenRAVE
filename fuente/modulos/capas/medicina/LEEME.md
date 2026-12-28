# Capa MEDICINA · fuente única del Sistema VB (V27.82)

Demo **Medicina** (repo vb-demo.medicina): consultorio médico, odontológico, centro médico multiprofesional, kinesiología y psicología.
Sale del **núcleo de Almacén RAVE** + la **capa salud** (motor de turnos, turnero web, Hoy en el local, liquidación, stock, campañas,
confirmaciones 24/48 h) + esta capa, que trae la capa clínica de la vieja demo VB-CentrodeSalud (`p11h-salud.js`) con Kinesiología y Psicología.
Barra lateral #242220, barra superior, tipografía, tablas, Vender con teclas F, caja, Clientes/Club, RR. HH., menú público y legales son del núcleo.
**Sin notificaciones push** y **sin Centro Inteligente**.

## Armado

```sh
sh tools/demos/build-demos.sh /tmp/serv-out medicina   # DEMO_CAPA=salud,medicina DEMO_CATALOGO=salud DEMO_RUBRO=medicina, plan Pro, KINI_C1=#242220, CI=0
sh tools/demos/armar-demos.sh /tmp/serv-out            # completa: guía «Cómo probar» (tools/demos/serv_guia.py), post común y pie fiscal de ejemplo
```
Logo genérico con la V (`tools/demos/medicina.svg`). Arranca en la web de turnos; al abrir pide el rubro; doble clic en el logo o «Acceso del equipo».

## Archivos

| Archivo | Qué tiene |
|---|---|
| `med-a-clinica.js` | Portada de `p11h-salud.js`: 5 perfiles (médico, odontología, centro multiprofesional, kinesiología, psicología) con servicios, equipo, insumos por práctica y equipos compartidos; **Sala de espera** en vivo (agendado → confirmado → en sala → llamado → en atención → pendiente de cobro → cerrado, ausentes, sobrecupo); **Historia clínica** (alertas fijas, antecedentes, medicación, evoluciones firmadas, signos vitales con series, resumen por especialidad, recetas/órdenes/indicaciones/certificados **imprimibles**, adjuntos y **consentimientos**); **Odontograma** por pieza y cara que pasa lo indicado al plan; **Planes y presupuestos** con cuotas; **Coberturas**: nomenclador por obra social/prepaga, autorizaciones, prestaciones por período (presentada, pagada, débito) y **copago** al cobrar en Vender; **Liquidación de profesionales**; **Tablero clínico**; recalls por WhatsApp |
| `med-z-demo.js` | Integración: pantallas en el molde de la demo y en «Agenda y turnos», **admisión** del paciente nuevo al llegar a la sala (con su historia clínica), selector de rubro al abrir y «Cambiar rubro», acento clínico (el naranja #FF841A no lo pisa: lo resuelve `sal-z` con `var(--sal-acc)`), celular sin desbordes |
| `archivos/med-comercio-cfg.js` | Pie fiscal de ejemplo (`vb_comercio.js`) |

Cambio en la capa salud: `sal-b` no renombra a los clientes/pacientes reales (`c.bc.real`) al cambiar de rubro.

## Límites

- Los mensajes de WhatsApp se abren armados (los envía una persona). Sin facturación electrónica a obras sociales: la presentación es un registro.
- Datos de pacientes, profesionales y coberturas: **ficticios** (rotulados «ejemplo»). La historia clínica vive en el navegador del equipo (demo).

## Pruebas

`python3 fuente/pruebas/med1.py <url>` (selector de rubro, web, acceso, pantallas, turno web → sala → atención → historia clínica con
cobertura, alergia, evolución, odontograma y plan → receta → cobro del copago de OSDE en Vender → prestación a presentar → liquidación;
5 rubros con su acento, sin naranja, sin push, celular 390 px, sin errores JS) y `python3 fuente/pruebas/vb2c.py <url>`.

## V29.11 (28/12/2026)
- Una sola liquidación: «Médicos y liquidación» (`mdliq`, pestañas Liquidación y Producción). `bcbarb` queda oculta y su enlace lleva ahí. Las prestaciones, la producción y «Mis números» usan los mismos datos.
- Módulos sin repetidos por `window.VB_CAPA_JUNTAR` (lo lee p71): Sala de espera + Consultorios hoy; Planes de tratamiento + Presupuestos.
- Sin propinas, sin descuentos del Club sobre el copago; cobertura al 100 % cierra el turno sin cobro y queda para presentar. IPS y PAMI en el nomenclador de ejemplo.
- Recetas y órdenes: rotuladas como copia; la válida se emite en una plataforma registrada (ReNaPDiS).

## V29.12 · Manos libres (`med-b-voz.js`)
El profesional habla mientras atiende y se arma un borrador: odontograma, evolución, signos, presupuesto (con precio propio), recetas/órdenes (copia), próximo turno. Nada entra en la historia clínica sin tocar «Firmar y guardar». Pantalla aparte para el paciente, sin datos clínicos. Reglas locales, sin costo; el audio lo transcribe el navegador (Chrome/Edge, con internet). `VOZ` (números, fechas, horas) no conoce el rubro: reutilizable. Prueba: `fuente/pruebas/voz1.py`.
