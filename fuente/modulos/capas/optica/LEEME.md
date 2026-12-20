# Capa ÓPTICA · fuente única del Sistema VB (V27.79)

Va con la capa `moda`: `DEMO_CAPA=optica,moda DEMO_CATALOGO=optica` (esta capa se carga ANTES y registra su rubro en
`window.MODA_RUBROS`; la tienda, las variantes, el checkout, TikTok y los canales son los de `moda`). Estética de Almacén RAVE.

| Archivo | Qué tiene |
|---|---|
| `opt-05-rubro.js` | Rubro óptica: armazones recetados y de sol con **calibres** (50/52/54, infantil 44–48, sol 55–61), cristales y tratamientos, contacto, accesorios, promos (armazón + cristales −15 %, 3 cajas de contacto −15 %, 2x1 en solución, VISION10), paleta y textos calibre de la tienda |
| `opt-10-laboratorio.js` | Dibujo de armazones a escala (mm), **Laboratorio y taller** (Pedido online → En cola → Tallado → Montaje → Control de calidad → Listo → Entregado; ficha del técnico con descentrado, diámetro mínimo, altura, equivalente esférico, transposición; control de calidad de 5 puntos; orden A5 imprimible; aviso por WhatsApp; nueva orden en el mostrador, también con armazón propio), **Pacientes y recetas** (historial, DP, control vencido), **Probador virtual** en el local; vínculo con el checkout de la tienda |
| `opt-40-tienda.js` | **Generado** por `archivos/opt_armar_tienda.py`: frente de la óptica (`opt-cfg.js`) y **probador virtual** de la tienda (`opt-probador.js/.css`: cámara, foto o modelos de ejemplo, escala real por DP o tarjeta, calibre recomendado, receta, cristales y tratamientos, comparar 4 fotos, agrega al carrito y crea la orden de laboratorio) |
| `opt-60-demo.js` | Rol **Técnico de laboratorio** (permiso `lab`, PIN 5555, un toque en el ingreso, entra directo al taller), módulo «Laboratorio y taller de lentes» en `GI_MODS`, estilos del tablero con los colores del sistema |
| `archivos/opt-comercio-cfg.js` | Pie fiscal de ejemplo para `vb_comercio` |

Límites: DP con tarjeta y cálculos del taller son orientativos; pagos, WhatsApp y envíos simulados. Prueba: `fuente/pruebas/opt1.py`.
