# Capa GIMNASIO · fuente única del Sistema VB

La demo de gimnasios (VB-Demo-Gim.Club) ya no es una copia aparte del sistema: sale del **núcleo de Almacén RAVE** (perfil `kini`
de las demos + `RAVE_DEMO`) y esta capa agrega sólo lo propio del rubro. Estética, barra lateral, barra superior, tipografía,
tablas (Filtrar / Columnas / Fecha y paginado), Vender con teclas F, caja, Clientes/Club, menú público, módulos que se prenden y
apagan y acceso por el logo son los del núcleo.

## Armado

```sh
sh tools/demos/build-demos.sh /tmp/gym-out gimnasio      # sólo compilación: index.html + socio.html, menu.html…
sh tools/demos/armar-demos.sh /tmp/vbf                    # todas las demos completas (gimnasio con guía, post común y pie fiscal)
```
Variables: `DEMO_CAPA=gimnasio DEMO_CATALOGO=gimnasio DEMO_CANAL=min DEMO_PLAN=mayorista (VB Crecer) DEMO_ID=vb-demo-gim.club
PUBLIC_URL=https://raveholding.github.io/VB-Demo-Gim.Club/ KINI_C1=#242220 KINI_C2=#c6f135`.
La carpeta `face/` (modelos del reconocimiento facial del portero, ~8 MB) no está acá: ya vive en el repositorio VB-Demo-Gim.Club.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `gym-10-socios.js` | Socios (son clientes del Club), membresías, cobro de la cuota en Vender que extiende el vencimiento, control de acceso (QR, NFC, documento; verde/amarillo/rojo, aforo, gracia, congelada, declaración de salud), clases y reservas con cupo, agenda, rutinas por reglas con videos, máquinas y mantenimiento, Inicio del gimnasio, datos de ejemplo (`gymBase`, `gymExtras`), app del socio por enlace |
| `gym-11-pro.js` | Panel de negocio (MRR, abandono, ocupación, a quién escribir hoy), motor de reservas con lista de espera y liberación automática, QR dinámico (TOTP), packs y créditos, lockers, canchas y turnos (grilla, precios pico, turnos fijos, bloqueos, reportes, reservas online), categorías y sparring, WOD, automatizaciones asistidas, rubros y módulos, deshacer |
| `gym-12-rx.js` | Rutinas inteligentes: renderizador RXR (contrato JSON), biblioteca por disciplina, motor propio sin internet, sustituir ejercicio, pedido para IA, rutinas en la app del socio |
| `gym-13-torneos.js` | Torneos pro: inscripciones con cupo y arancel, fixture (liga, eliminación, grupos + playoffs) en canchas libres, posiciones, goleadores, suplentes, transmisión RTMP, página pública `#torneo/<id>` y marcador `#marcador/…` |
| `gym-14-listo.js` | Marca `__gymReady` |
| `gym-20-rubros.js` | Perfil por rubro (palabras socio/alumno/atleta, menú, inicio, clases, planes, app) y módulo Academias (legajos con tutores, grupos, cuotas familiares, eventos) |
| `gym-30-barra.js` | El gimnasio en la barra lateral de Almacén RAVE: Inicio y panel · Socios y acceso · Clases y entrenamiento · Canchas y lockers; «¿Qué querés hacer?» del Resumen con las tareas del gimnasio |
| `gym-50-web.js` | Web pública del gimnasio (generada por `archivos/gym_armar_web.py` desde `gym-web-base.html` + `gym-web-kit.js`) |
| `gym-60-demo.js` | Integración: datos de ejemplo sobre la demo, proveedores del rubro, fotos de ejemplo, web en el marco del menú público, canchas online (`courtReq`), **elegir rubro al abrir** (8 tipos) con el aspecto de `p51-vb-rubros.js`, «Cambiar rubro» en el ingreso y en Configuración, Entrenador en el ingreso, tema oscuro inicial, estilos SÓLO de las piezas del gimnasio |
| `gym-69-mapa-visor.js` | Visor del **Mapa del local**: 2D con grilla y 3D isométrico propio (Canvas, sin librerías ni CDN), arrastrar con imán, pellizcar/zoom, girar la vista, aviso de superposición. El mismo archivo lo usa `socio.html` como `mapa-visor.js` (lo copia `build-demos.sh`) |
| `gym-70-mapa.js` | **Mapa del local** (pantalla `gmapa`, barra «Canchas y lockers» o «Mapa del local»): plano en `S.gym.mapa.plano` (grid · zonas · elementos, versionado, Exportar/Importar JSON, Versiones), editor 2D (imán 0,5/1 m, girar 45°/90°, tamaño, deshacer/rehacer), ejemplo por rubro rotulado «ejemplo», estado de máquinas leído de Máquinas, QR/NFC con etiquetas A4, permisos, auditoría, casilla en Rubro y módulos, plano compacto en el enlace del socio |
| `gym-capa.json` | Orígenes extra para `frame-src` (videos de YouTube, Twitch, Kick) |
| `archivos/` | App del socio (`socio.html`, manifiesto, íconos), `menu.html`, generador del portero (`gym_gen_portero.py` + bases; desde el 25/12/2026 no se usa en las demos: se ofrece aparte, `PORTERO=1`), web del gimnasio y configuración del módulo de comercio (`gym-comercio-cfg.js`) |

## Inventario: qué es del gimnasio y qué usa del núcleo

| Función | Dónde |
|---|---|
| Socios / alumnos / atletas | Capa (gym-10) sobre **Clientes** del núcleo (cada socio es un cliente del Club) |
| Membresías y planes | Capa; cada plan es un **artículo de Inventario** y se cobra en **Vender** (caja, comprobante, ARCA, reportes del núcleo) |
| Cuotas familiares, hermanos, cuenta familiar | Capa (Academias, gym-20) |
| Packs y créditos de clases | Capa (gym-11) |
| Check-in / control de acceso (QR, QR dinámico, NFC, documento, aforo) | Capa (gym-10/11); lector NFC USB y huella con el modo demostración del núcleo (p7d/p7e) |
| Portero digital de la puerta | Fuera del sistema desde el 25/12/2026: se ofrece como servicio aparte |
| Portero: huella y rostro del socio | `archivos/gym-portero-bio.js`, apagado de fábrica. La puerta abre sólo por `gxPasa()` (valida la cuota). Prueba: `fuente/pruebas/portgym1.py` |
| Clases, reservas con cupo, lista de espera, asistencia | Capa (gym-10/11) |
| WOD y marcas de atletas | Capa (gym-11, gym-12) |
| Rutinas, rutinas inteligentes, videos | Capa (gym-10, gym-12) |
| Máquinas y mantenimiento | Capa (gym-10) |
| Torneos y canchas (reservas online desde la web) | Capa (gym-11, gym-13, gym-50) |
| Lockers | Capa (gym-11) |
| Categorías de peso y sparring | Capa (gym-11) |
| Academias (danza, teatro, modelaje) | Capa (gym-20) |
| Panel de negocio | Capa (gym-11) |
| App del socio | `socio.html` (archivos) + enlace firmado desde la ficha (gym-10) |
| Mapa del local 2D/3D, QR/NFC de estaciones | Capa (gym-69, gym-70) + módulo del mapa al final de `socio.html` |
| Caja, ventas, Vender, cierres, Club, cupones, Atención al cliente, personal y RR. HH., menú público y legales, periféricos, listas | **Núcleo** |

## Ganchos del núcleo que usa (genéricos, sirven para otras capas)

- `window.VB_CAPA_PANTALLAS` (p3l-kini): pantallas de la capa dentro del molde de la demo.
- `RAVE_DEMO.catalogo` que no es de comercio (`gimnasio`): p51 (rubros) y p52 (frente) no se aplican; la capa trae los suyos.
- `<prefijo>-capa.json` con `frame_src` (build.py).
- Se envuelven funciones del núcleo: `kiniBase`, `kiniExtras`, `kiniSeedAsync`, `buildPubDoc`, `pubSite`, `uxSideHTML`, `qaItems`, `qaPaint`, `showLogin`, `route`, `commitSale`.

## Mapa del local (V28)

- **Esquema** (`S.gym.mapa.plano`): `layout_id`, `version`, `rubro`, `ejemplo`, `propio`, `grid{cell_meters,width_cells,height_cells}`,
  `zonas[{id,nombre,color}]`, `elementos[{id,maquina_id,vinculo,tipo,nombre,zona_id,x,y,w,h,rot,estado,tag{codigo_qr,nfc_id},ejercicios[],clases[]}]`
  con `tipo` = maquina | sector | cancha | salon | locker | acceso | otro. Medidas en celdas. `S.gym.mapa.versiones` guarda las 12 anteriores; `S.gym.mapa.on` prende/apaga.
- **Vínculos**: máquina → `G().mq` (estado de Máquinas), cancha → `pro.courts` (próxima reserva y libres), salón → clases (`clases[]`; en academias por sala del grupo), locker → zona de lockers, acceso → portero.
- **Por rubro** (ejemplo, se rehace solo mientras no se guarde uno propio): gimnasio/pt (musculación, Sector Kettlebells `VB-GYM-KB03` / `NFC-PRUEBA-KB03`, cardio, funcional, lockers, portero), box (zona WOD), contacto (tatami y bolsas), club (canchas reales + gimnasio del club con Kettlebells), estudio (salas reformer/yoga/mat con sus clases y reformers), academia (salas de los grupos).
- **Permisos**: editan quienes tienen `gym_admin` o `gym_mapa` (Dueño, Administración, Supervisor); `gym_train` (Entrenador) marca mantenimiento; el resto mira.
- **Socio**: `socio.html?estacion=CÓDIGO`, QR con la cámara (BarcodeDetector), Web NFC (`NDEFReader`) y selector manual; panel inferior encima de la barra; «Ir a entrenar» abre la rutina activa en el ejercicio con el temporizador. Gancho de la app: `window.VB_SOCIO`.
- **Base de datos**: el plano viaja con el estado sincronizado; para una tabla propia basta definir `window.VB_MAPA_DB={guardar(plano){…}}`.

## Límites (honestos)

- La huella queda pendiente de dispositivo y revisión legal (dato biométrico): no se simula como real.
- El link de pago es fijo; la confirmación automática por webhook necesita la cuenta del comercio y un servidor.
- La app del socio muestra los datos del último enlace enviado; sin servidor no se sincroniza sola.
- WhatsApp es asistido (lo envía una persona).
- Web NFC sólo existe en Chrome para Android; la lectura real de etiquetas no se pudo probar acá (se prueba la búsqueda por número de serie). La cámara usa BarcodeDetector: donde no está, la cámara del celular abre el enlace del QR.
- La reserva de cancha desde la app del socio va por WhatsApp (la app no tiene el teléfono del socio para el pedido online).
- El perfil «nc» (entrenador personal Movimiento Inteligente) sigue en su propio sistema; el código lo contempla pero esta demo no lo arma.

## Pruebas

`python3 fuente/pruebas/gym1.py` (recorrido principal), `python3 fuente/pruebas/gym2.py` (8 rubros, Entrenador y celular) y `python3 fuente/pruebas/gym5.py` (Mapa del local: editor, versiones, permisos, rubros y app del socio),
con la demo servida por http (`cd /tmp/gym-out/gimnasio && python3 -m http.server 8765`).
