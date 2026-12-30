# Capa NC · Movimiento Inteligente (Nahuel Cornu, entrenador personal)

Sistema de un cliente **sin nube**: núcleo + capa `gimnasio` (perfil «nc») + esta capa. Se arma con
`sh tools/clientes/armar-movimiento.sh <salida> <carpeta del repo MovimientoInteligenteNC>` y se prueba con `fuente/pruebas/nc1.py`.

- `nc-a-cuenta.js`: un solo usuario; crea su cuenta (Gmail y PIN) la primera vez y recibe un código de recuperación.
- `nc-b-sistema.js`: barra lateral, accesos rápidos, tema, «Empezar con mis datos» y lo que no lleva.
- `DEMO_REAL=1` (build.py): los datos viven en el navegador del cliente y **ninguna versión nueva los borra**. No armarlo sin esa variable.
