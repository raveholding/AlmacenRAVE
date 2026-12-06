# Lector de huellas en el Sistema VB (V27.60)

Qué es: el lector ZKTeco ZK9500 que ya funciona en Cannabismática, disponible en todas las demos del Sistema VB.
Sirve para: fichar al personal, identificar clientes en el cobro y la búsqueda (☝ Huella), y reconocer pacientes, socios, alumnos o quien retira una dispensa o hace un trámite.

## En las demos (sin lector)
- Viene activado en **modo demostración**: toda ventana de huella dice **SIMULACIÓN** y los botones reemplazan al dedo. No se usa ninguna huella real.
- Hay personal y clientes de ejemplo con huella simulada. Probar en: Personal → Modo kiosco → «Fichar con huella»; Vender → Cobrar → ☝ Huella.
- Configuración → «Lector de huellas» permite activar, apagar, registrar y quitar.

## Con lector real
1. Bajar el agente de https://raveholding.github.io/Cannabismatica/descargas/ (`vbong-huellas.exe`, o `Instalar agente de huellas.cmd`) e instalarlo en la PC del lector.
2. Configuración → Lector de huellas → «Emparejar»: escribir el código de 6 números que muestra el agente (una vez por navegador).
3. Registrar cada dedo desde la ficha (empleado o cliente). Pide consentimiento; sin él no se registra.
4. Al estar listo, el sistema deja de mostrar SIMULACIÓN y lee el dedo de verdad.

## Datos y seguridad
- La ficha guarda sólo referencia, hash, dedo, fecha, equipo y consentimiento. Nunca la imagen ni la plantilla (quedan cifradas en la PC del lector).
- El agente sólo escucha en 127.0.0.1:52181, firma cada pedido (HMAC) y acepta únicamente orígenes permitidos (por defecto raveholding.github.io, o sea todas las demos).
- La clave de emparejamiento queda en el navegador, no en la base del sistema.
- La versión de cliente real (IS_CLIENT) arranca con el lector APAGADO hasta que el comercio lo active.

## Para instalar en otra demo
`python3 /home/claude/tools/vb_huella.py <index.html>` (idempotente: módulo, RR. HH. y CSP). Prueba: `fuente/pruebas/huella1.py <index.html>` (35 controles; usa el agente simulado de Go).
