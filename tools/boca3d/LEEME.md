# Boca 3D (Odontología)
Se usa en la demo de Medicina: `fuente/modulos/capas/medicina/med-d-boca.js` (pantallas y voz) + `archivos/boca3d.js` (motor ya armado). Prueba: `fuente/pruebas/b3d1.py`.
- `src/escaneo.js`: boca del paciente. Lee STL, PLY y OBJ del escáner, aliviana a unos 110.000 triángulos por arcada y la acomoda sola. Se guarda en el equipo (IndexedDB `vb-boca3d`), no en la nube.
- `src/boca3d.js`: motor (three.js 0.188, MIT). `BOCA3D.crear(el,{odo,alElegir,alAvanzar})`; `odo` usa el mismo formato que el odontograma de Medicina (`{f:{O:'c'},t:'aus'|'ext'}`) más `t:'cor'` y `t:'imp'`.
- `src/datos.js`: mitad derecha de la boca (la izquierda es el espejo). Sale de `extraer.py` + `datos.py` (+ `ao.c`, sombras) sobre BodyParts3D 4.0, https://github.com/ashemag/human-atlas.
- **Licencia:** BodyParts3D, © The Database Center for Life Science, CC BY 4.0, adaptado. Hay que citarlo en la pantalla.
- Muelas de juicio, implante y hueso son propios. Es un modelo general: no es la boca del paciente ni sirve para diagnosticar.
- `build.sh` arma `boca3d.js` con esbuild (832 KB; se carga sólo al abrir el 3D).
