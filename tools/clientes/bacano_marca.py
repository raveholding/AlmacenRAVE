#!/usr/bin/env python3
"""V29.10 · Bacano: la capa salud trae textos genéricos («Mi Barbería»); acá quedan los del cliente (nombre, sucursales, teléfonos,
cupones, Club y pase). Uso: python3 tools/clientes/bacano_marca.py <index.html>"""
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
R=[("legal:'Mi Barbería · Barbería y estética',cuit:'27-31245678-3',iva:'Responsable Monotributo (ejemplo)'","legal:'Bacano Show Room · Barber Shop (demo de ejemplo)',cuit:'',iva:''"),
 ("phone:'(0387) 400-0480'","phone:''"),('Mi Barbería · Barbería y estética','Bacano · Show Room · Barber Shop'),('Martín Mi Barbería','Martín Bacano'),('Pase Mi Barbería','Bacano Pass'),
 ('BARBERÍA · ESTÉTICA','SHOW ROOM · BARBER SHOP'),("Barbería y estética · Salta'","Show Room · Barber Shop · Salta'"),("{es:'Barbería y estética',en:'Barbería y estética'}","{es:'Show Room · Barber Shop',en:'Show Room · Barber Shop'}"),
 ('<\\/b> · Barbería y estética · Salta','<\\/b> · Show Room · Barber Shop · Salta'),
 ('Av. Ejemplo 123','Balcarce 480'),('Calle Ejemplo 456','Av. Bolivia 3150'),('5493870000001','5493874215480'),('5493870000002','5493874393150'),
 ('PRIMERA10','BACANO10'),('Mi Barbería','Bacano'),('MI BARBERÍA','BACANO')]
for a,b in R:
    n=s.count(a)
    if not n: raise SystemExit('no encontrado: '+a)
    s=s.replace(a,b)
s=s.replace('<title>Bacano · Demo</title>','<title>Bacano · Sistema</title>',1)
open(p,'w',encoding='utf8').write(s);
import json,os
m=os.path.join(os.path.dirname(os.path.abspath(p)),'app.webmanifest');j=json.load(open(m,encoding='utf8'))
j.update(description='Bacano: turnos, ventas, caja, stock y clientes.',background_color='#222222',theme_color='#222222',shortcuts=[{'name':'Vender','url':'./#panel/vender'},{'name':'Agenda de turnos','url':'./#panel/bcagenda'}])
json.dump(j,open(m,'w',encoding='utf8'),ensure_ascii=False,indent=1);print('marca Bacano ok')
