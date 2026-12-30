# Capa DISTCLI · sistemas de clientes distribuidores

Arma, desde la fuente única, los sistemas de **clientes reales** que trabajan como distribuidora (molde Distribuidora: preventa,
pedidos, reparto, cuentas corrientes, listas de precios y filtro de clientes por provincia/localidad).

- Se apila después de `rubro`: `DEMO_CAPA=rubro,distcli` con `DEMO_CATALOGO=membranas` (Membranas Salta) o `motos` (Repuestos T).
- `dis-a-base.js`: nombre comercial, provincia por defecto (`S.cfg.provDef`, la usa el alta de clientes de `p6n-geo`), catálogo, clientes del NOA
  (cartera del preventista por `window.VB_DISTRI_DEMO`, que lee `demoDistriSeed`), proveedores, usuarios con un toque y «Empezar con mis datos».
- `dis-b-integrar.js`: acento propio (`VBR.integrar`), inicio por usuario y, en motos, la pantalla «Buscar por moto» (marca → modelo, código de
  fábrica y alternativo) con «Códigos y motos» para editar cada artículo. `prodMatch` del núcleo busca también por `cod`, `alt` y `compat`.
- La tienda online es el frente de `p52-vb-frente` con el tema `membranas` / `motos`.
- Todo lo cargado es de EJEMPLO (rótulo «(ejemplo)»). Sin nube todavía: modo local como las demos.
- Armado: `sh tools/clientes/armar-clientes.sh <salida>`; pruebas: `python3 fuente/pruebas/cli1.py`.
- `dis-c-sucursales.js` (sólo Membranas Salta): dos sucursales en la web, cajas y depósitos por sucursal, y su formulario en Configuración. Prueba: `python3 fuente/pruebas/suc1.py <armado>`.
