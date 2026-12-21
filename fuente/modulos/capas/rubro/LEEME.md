# Capa RUBRO · piezas comunes de las capas nuevas (V27.83)

Se apila **antes** de la capa del rubro: `DEMO_CAPA=rubro,estacionamiento` (también `camping` y `corralon`). Sola no hace nada.

- `VBR.integrar({...})`: pantallas en el molde (`VB_CAPA_PANTALLAS`) y en su sección de la barra, ingreso con un toque, selector de rubro
  al abrir (opcional), tarjeta «Rubro de la demo» en Configuración y **acento propio** con `var(--vbr-acc)` en lugar del naranja #FF841A.
- `VBR.web({...})` + `VBR.pubHook(gen)`: web pública como documento de `buildPubDoc`, con el logo que abre el Acceso del equipo (doble clic) y el enlace «Acceso del equipo».
- `VBR.aVender(lines,src,cust)` y `VBR.alCobrar(tipo,fn)`: manda renglones con precio fijado a **Vender** y cierra la operación de la capa al cobrar
  (los productos `vbrSvc` no mueven stock). `VBR.aCuenta(lines,cust)`: carga directa a la cuenta corriente (salidas a cuenta, consumos a crédito).
- `VBR.imprimir(título,html)`: comprobante simple para la impresora. `posHide` saca un producto de la grilla de Vender (se puede buscar).
