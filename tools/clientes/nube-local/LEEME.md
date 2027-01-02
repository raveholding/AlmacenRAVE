# Réplica local de la nube (sólo pruebas)
Postgres 16 + PostgREST 12.2.3 + `srv.mjs` (archivos, ingreso y cortes de internet). Nada de esto toca una base real; las claves son de prueba.
1. `mkdir /tmp/rig`, copiar esta carpeta ahí, bajar PostgREST de GitHub como `/tmp/rig/postgrest` y crear `k.pem`/`c.pem` para localhost.
2. `pg_ctlcluster 16 main start` y clave `pg` para el usuario postgres local.
3. Armar: `NUBE_URL=https://localhost:3443 NUBE_KEY=sb_publishable_localdeprueba000000000000 sh tools/clientes/armar-clientes.sh /tmp/rig/o membranassalta`
4. `bash /tmp/rig/run.sh` → `fuente/pruebas/nub1.py` (46 controles).

Armado real: igual que el 3 con la URL y la clave PUBLICABLE del proyecto. `nube-post.py` saca lo simulado de las demos (ventas, movimientos y transferencias).

`fuente/pruebas/inv1.py` (16 controles): invitación en un enlace y recuperación. Es `run.sh` con `inv1.py` en lugar de `nub1.py`.
