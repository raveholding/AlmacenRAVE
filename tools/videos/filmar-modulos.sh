#!/bin/sh
# Filma los videos por módulo: sh filmar-modulos.sh clave…  → /tmp/vd/out/VB-<clave>.mp4
cd /tmp/vd; mkdir -p out
for k in "$@"; do mkdir -p w_$k; (cd w_$k && ESC=stage-m-$k python3 ../filmar.py filmar v30) && ffmpeg -y -loglevel error -i w_$k/v30.mp4 -i /tmp/tts/mz_$k.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart out/VB-$k.mp4 && echo "listo $k"; done
