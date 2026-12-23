# Asistente inteligente · instrucciones V3 (V27.89)
El texto vigente está en `fuente/modulos/asistente/p59-asistente-nucleo.js` → `prompt(v)`. Las variables las pone el código en cada llamada:
`nombre_comercio, rubro, direccion, horarios, medios_pago, modo, canal, rol_usuario, voz_activa`.

Cambios respecto de la V2:
- **El modo y el rol los fija el servidor** (sesión, Telegram vinculado o WhatsApp autorizado). El modelo no decide ni puede cambiarlos por mensaje.
- **Al público no se le dan cantidades de stock**, sólo si hay o no hay, y sólo de productos publicados en el menú.
- **El modelo no tiene herramientas ni modifica nada.** A lo sumo propone una frase (`CMD: …`) que pasa por el registro de acciones del sistema, los permisos y la confirmación.
- **Los avisos los calcula el sistema** (`avisos(d)`) con datos reales; el modelo sólo los explica. Así las cifras no se inventan y funcionan sin IA.
- **Las preguntas sensibles del público se cortan antes** de llamar al modelo.
- **La lectura en voz alta** (`$`, `%`, `/`, `2x1`, `c/u`, `Kg.`, fechas y horas) la hace una función, no el modelo. El costo no se lee en voz alta.
- Encargado y dueño tienen el mismo alcance; el vendedor no ve ventas totales, caja, costos ni márgenes.
