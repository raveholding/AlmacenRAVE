"""V27.82 · Guía «Cómo probar esta demo» de Medicina, Taller + lubricentro y Servicio técnico.
Usa vb_guia.py de VB-Demo-mostrador (mismo aspecto y comportamiento) con los pasos de estas demos, que arrancan en su web
y entran sin claves. Uso: python3 serv_guia.py <carpeta tools de VB-Demo-mostrador> <medicina|taller|servtec> <index.html>"""
import sys,importlib.util
spec=importlib.util.spec_from_file_location('vb_guia',sys.argv[1].rstrip('/')+'/vb_guia.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
g.G['medicina']=dict(rubro='consultorios médicos, odontológicos y centros multiprofesionales',pasos=[
  'Elegí tu rubro: consultorio médico, odontología, centro multiprofesional, kinesiología o psicología.',
  'Pedí un turno en la web como paciente. Para entrar al sistema: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'Recorré la <b>Sala de espera</b> (llegó → llamado → en atención), la <b>Historia clínica</b> (evoluciones, recetas, odontograma) y las <b>Coberturas</b>.',
  'Cobrá el turno: en <b>Vender</b> se cobra sólo el copago de la obra social y la prestación queda para presentar.'],cfg='#panel/config',acc='#acceso')
g.G['taller2']=dict(rubro='talleres mecánicos, lubricentros y gomerías',pasos=[
  'Elegí tu rubro: taller mecánico, lubricentro, taller + lubricentro o gomería.',
  'En la web pedí un turno o seguí una orden con su número. Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» (sin clave).',
  'En <b>Órdenes de trabajo</b> abrí una orden, cargá el presupuesto, aprobalo y llevala a «Listo»; cobrala en <b>Vender</b>.',
  'En <b>Lubricentro</b> hacé un service rápido (aceite por litro y filtros): queda el próximo service por km y fecha.'],cfg='#panel/config',acc='#acceso')
g.G['servtec']=dict(rubro='servicio técnico (celulares, computación, audio y consolas)',pasos=[
  'Elegí tu rubro: celulares, computación, audio y TV o multiservicio.',
  'Para entrar: <b>doble clic en el logo</b> o «Acceso del equipo» y elegí un usuario (sin clave).',
  'En <b>Órdenes de trabajo</b> tocá «Nueva orden»: recepción con accesorios, clave y comprobante con N.º de orden.',
  'Presupuestá, mandalo por WhatsApp y aprobalo desde la web (seguimiento con el N.º de orden). Al entregar se cobra en <b>Vender</b> y queda la garantía.'],cfg='#panel/config',acc='#acceso')
if __name__=='__main__':
    k={'taller':'taller2'}.get(sys.argv[2],sys.argv[2]);g.apply(k,sys.argv[3]);print('guía',k,'→',sys.argv[3])
