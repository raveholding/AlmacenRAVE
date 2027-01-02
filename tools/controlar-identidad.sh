#!/bin/sh
# Candado: correr SIEMPRE antes de publicar cualquier sistema. Falla si dos apps comparten identidad o si otra usa la de Almacén RAVE.
# uso: sh tools/controlar-identidad.sh "Repo=/carpeta" "OtroRepo=/carpeta" …  (incluir siempre AlmacenRAVE)
# Desde el 2/1/2027 revisa también la clave de la nube, claves secretas a la vista y el arreglo de velocidad (controlar-publicacion.py).
H="$(dirname "$0")"; r=0
python3 "$H/identidad-app.py" revisar "$@" || r=1
python3 "$H/controlar-publicacion.py" "$@" || r=1
exit $r
