"""V27.82 · Guía «Cómo probar esta demo» de Medicina, Taller + lubricentro y Servicio técnico.
Usa vb_guia.py de VB-Demo-mostrador (mismo aspecto y comportamiento) con los pasos de estas demos, que arrancan en su web
y entran sin claves. Uso: python3 serv_guia.py <carpeta tools de VB-Demo-mostrador> <medicina|taller|servtec> <index.html>"""
import sys,importlib.util
spec=importlib.util.spec_from_file_location('vb_guia',sys.argv[1].rstrip('/')+'/vb_guia.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
g.G['medicina']=dict(rubro='consultorios médicos, odontológicos y centros multiprofesionales',pasos=[
  'Elegí tu especialidad: consultorio médico, odontología, centro multiprofesional, kinesiología o psicología.',
  'Pedí un turno en la web como paciente. Para entrar al sistema: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'Recorré la <b>Sala de espera</b> (llegó → llamado → en atención), la <b>Historia clínica</b> (evoluciones, recetas, odontograma) y las <b>Coberturas</b>.',
  'Probá el <b>Asistente del consultorio</b>: hablale (o tocá los ejemplos) y mirá cómo completa la ficha, mueve la radiografía, arma el presupuesto y da el turno. Abrí «Pantalla del paciente» para mostrarlo.',
  'En la Agenda tocá <b>Turnos por WhatsApp</b> y escribí como si fueras el paciente: saca, cambia y cancela el turno solo.',
  'Cobrá el turno: en <b>Vender</b> se cobra sólo el copago de la obra social y la prestación queda para presentar.'],cfg='#panel/config',acc='#acceso')
g.G['taller2']=dict(rubro='talleres mecánicos, lubricentros y gomerías',pasos=[
  'Elegí tu rubro: taller mecánico, lubricentro, taller + lubricentro o gomería.',
  'En la web pedí un turno o seguí una orden con su número. Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» (sin clave).',
  'En <b>Órdenes de trabajo</b> abrí una orden, cargá el presupuesto, aprobalo y llevala a «Listo»; cobrala en <b>Vender</b>.',
  'En Turnos del taller tocá <b>Turnos por WhatsApp</b> y escribí como si fueras el cliente: queda agendado en un box libre.',
  'En <b>Lubricentro</b> hacé un service rápido (aceite por litro y filtros): queda el próximo service por km y fecha.'],cfg='#panel/config',acc='#acceso')
g.G['servtec']=dict(rubro='servicio técnico (celulares, computación, audio, TV y electrodomésticos)',pasos=[
  'Elegí tu rubro: celulares, computación, audio y TV, electrodomésticos o multiservicio.',
  'Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'En <b>Órdenes de trabajo</b> tocá «Nueva orden»: recepción con accesorios, clave y comprobante con N.º de orden.',
  'Presupuestá, mandalo por WhatsApp y aprobalo desde la web (seguimiento con el N.º de orden). Al entregar se cobra en <b>Vender</b> y queda la garantía.'],cfg='#panel/config',acc='#acceso')
# V27.83 · Estacionamiento, Camping y Corralón (capas estacionamiento, camping y corralon sobre la capa común «rubro»)
g.G['estacionamiento']=dict(rubro='playas de estacionamiento',pasos=[
  'En la web mirá las tarifas, los lugares libres y consultá «¿Cuánto debo?» con el N.º de ticket y la patente.',
  'Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'En el <b>Mapa de la playa</b> tocá una cochera libre, registrá la patente (sale el ticket con QR), sumale un lavado y cobrá la salida en <b>Vender</b>.',
  'Probá una salida a cuenta de un hotel y su <b>factura del período</b>, un mensual moroso (PIN de supervisor) y la <b>rendición</b> del lavadero.'],cfg='#panel/config',acc='#acceso')
g.G['camping']=dict(rubro='clubes de camping, cabañas, pileta y canchas',pasos=[
  'En la web mirá membresías, tarifas y la carta, y mandá una solicitud para hacerte socio.',
  'Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'En el <b>Mapa del predio</b> hacé un check-in (el precio se calcula solo: temporada alta y descuento de socio), cargá consumos de la proveeduría a la parcela y hacé el check-out.',
  'Reservá una cancha o la pileta con seña en <b>Pileta y canchas</b> y mirá la liquidación de los <b>Subalquileres</b>.'],cfg='#panel/config',acc='#acceso')
g.G['corralon']=dict(rubro='corralones, ferreterías y materiales para la construcción',pasos=[
  'En la web mirá el catálogo con precio por unidad, m², m³ o bolsa y pedí un presupuesto.',
  'Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'Armá un <b>presupuesto</b> (m² de piso, bolsas de cemento, m³ de arena) y convertilo en venta o en <b>acopio</b>, que se retira en partes.',
  'Programá la <b>entrega con flete por zona</b>, mirá el <b>stock por depósito y patio</b> y actualizá precios de un proveedor en %.'],cfg='#panel/config',acc='#acceso')
if __name__=='__main__':
    k={'taller':'taller2'}.get(sys.argv[2],sys.argv[2]);g.apply(k,sys.argv[3]);print('guía',k,'→',sys.argv[3])
