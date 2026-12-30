# Boca 3D (prueba, todavía fuera de la demo)
- `src/boca3d.js`: motor (three.js 0.188, MIT). `BOCA3D.crear(el,{odo,alElegir,alAvanzar})`; `odo` usa el mismo formato que el odontograma de Medicina (`{f:{O:'c'},t:'aus'|'ext'}`) más `t:'cor'` y `t:'imp'`.
- `src/datos.js`: mitad derecha de la boca (la izquierda es el espejo). Sale de `extraer.py` + `datos.py` (+ `ao.c`, sombras) sobre BodyParts3D 4.0, https://github.com/ashemag/human-atlas.
- **Licencia:** BodyParts3D, © The Database Center for Life Science, CC BY 4.0, adaptado. Hay que citarlo en la pantalla.
- Muelas de juicio, implante y hueso son propios. Es un modelo general: no es la boca del paciente ni sirve para diagnosticar.
- `build.sh` arma `boca3d.js` con esbuild (832 KB; se carga sólo al abrir el 3D).
