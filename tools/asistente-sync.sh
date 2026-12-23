#!/bin/sh
# Copia el núcleo del asistente (el que usa la página) a la función de la nube. Correr después de tocar p59-asistente-nucleo.js.
H="$(cd "$(dirname "$0")/.." && pwd)"; mkdir -p "$H/supabase/functions/asistente"
{ echo "// GENERADO por tools/asistente-sync.sh desde fuente/modulos/asistente/p59-asistente-nucleo.js. No editar acá."; cat "$H/fuente/modulos/asistente/p59-asistente-nucleo.js"; echo "export default ASN;"; } > "$H/supabase/functions/asistente/nucleo.js"
