#!/bin/sh
# Candado: correr SIEMPRE antes de publicar cualquier sistema. Falla si dos apps comparten identidad o si otra usa la de Almacén RAVE.
# uso: sh tools/controlar-identidad.sh "Repo=/carpeta" "OtroRepo=/carpeta" …  (incluir siempre AlmacenRAVE)
exec python3 "$(dirname "$0")/identidad-app.py" revisar "$@"
