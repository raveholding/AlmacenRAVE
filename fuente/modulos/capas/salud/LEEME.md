# Capa SALUD · fuente única del Sistema VB (V27.81)

La demo **Salud y Estética** (vb-demo-salud.estetica) ya no es una copia aparte (la vieja compilación perfil `barber` + `patch_bc.py` /
`bc_brand.py`): sale del **núcleo de Almacén RAVE** (perfil `kini` + `RAVE_DEMO`) y esta capa agrega el motor de turnos. Barra lateral
#242220, barra superior, tipografía, tablas, Vender con teclas F, caja (una por sucursal + principal), Clientes/Club, RR. HH., menú público
y legales son del núcleo. **Sin notificaciones push** (sólo van en gastronomía).

## Armado

```sh
sh tools/demos/build-demos.sh /tmp/sal-out salud      # DEMO_CAPA=salud DEMO_CATALOGO=salud, plan VB Pro, KINI_C1=#242220, CI=0
sh tools/demos/armar-demos.sh /tmp/sal-out            # completa: guía «Cómo probar» (estetica), post común y pie fiscal
```
Logo genérico con la V (`tools/demos/salud.svg`). Arranca en el turnero; doble clic en el logo o «Acceso del equipo».
Si se cambia la web (`turnero.html` / `archivos/turnero-kit.js`): `python3 tools/demos/sal_turnero.py`.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `sal-0-css.js` | Estilos de las piezas propias (sillas, grilla de agenda, ranking, podio…) que antes estaban en `bc_brand.py` |
| `sal-a-barber.js` | Motor de turnos: Hoy en el local (sillas en vivo, cola de espera, Llegó → Empezar → Cobrar), Agenda por sucursal y profesional (estados, WhatsApp, Google Calendar, superposición), profesionales y liquidación (alquiler de silla o comisión, propinas), Ranking, Mis números, Stock por sucursal con transferencias, Campañas por WhatsApp, cobro en Vender con sello del Club, `BC_API` del turnero |
| `sal-b-rubros.js` | 5 rubros (barbería, peluquería, spa y estética, uñas y pestañas, tatuajes y piercing) con su acento, servicios, equipo y palabras; Fichas (ficha técnica por rubro, consentimientos, paquetes de sesiones, señas, recordatorios) |
| `sal-c-pro.js` | Limpieza entre turnos, exposición, equipos compartidos, contraindicaciones que bloquean «Empezar», firma, insumos por servicio y costos, gift cards con QR, «Mi día», confirmaciones 24/48 h y reseñas |
| `sal-d-turnero-doc.js` | **Generado** por `tools/demos/sal_turnero.py` desde `turnero.html` + `archivos/turnero-kit.js` |
| `sal-e-turnero.js` | El turnero como web pública (`buildPubDoc`): reservar en 4 pasos, servicios, equipo, productos por sucursal, Club |
| `sal-h-asistente.js` | El asistente responde sobre seguimientos, consentimientos sin firmar, señas, paquetes y turnos sin confirmar, y arma el WhatsApp de cada caso (V29.27). Prueba: `salas1.py` |
| `sal-z-demo.js` | Integración: datos sobre `kiniBase/kiniExtras/kiniSeedAsync`, `VB_CAPA_PANTALLAS`, sección «Agenda y turnos», servicios sin stock en Vender, ingreso con un toque (encargado, profesional, recepción), acento del rubro sobre el naranja #FF841A, celular sin desbordes |
| `archivos/` | Pie fiscal de ejemplo (`sal-comercio-cfg.js`) |

## Límites

- La capa clínica de la vieja demo VB-CentrodeSalud (historia clínica, odontograma, `p11h-salud.js`) no estaba publicada en Salud y Estética y no se portó.
- La presentación vieja `p11v-vbnuevo.js` (barra en secciones, botones de inicio) no se portó: la reemplazan la barra y «¿Qué querés hacer?» del núcleo.
- Seña con Mercado Pago simulada; aislamiento por sucursal en servidor pendiente (en la demo cada usuario ve su sucursal en las pantallas de turnos).

## Pruebas

`python3 fuente/pruebas/sal1.py <url>` (turnero, acceso, pantallas, turno web → atendido y cobrado con propina, servicios sin stock,
5 rubros con su acento, push ausente, sin naranja, celular 390 px, sin errores JS) y `python3 fuente/pruebas/vb2c.py <url>`.
