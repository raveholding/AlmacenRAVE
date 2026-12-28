#!/bin/sh
# Copia el núcleo de Turnos por WhatsApp (el que usa la página) a la función de la nube. Correr después de tocar p81-habla.js o p82-turnos-nucleo.js.
H="$(cd "$(dirname "$0")/.." && pwd)"
{ echo "// GENERADO por tools/turnos-sync.sh desde p81-habla.js y p82-turnos-nucleo.js. No editar acá."; cat "$H/fuente/modulos/asistente/p81-habla.js" "$H/fuente/modulos/atencion-cliente/p82-turnos-nucleo.js"; echo "export default TWN;"; } > "$H/supabase/functions/canales/turnos-nucleo.js"
