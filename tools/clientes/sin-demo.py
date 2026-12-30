#!/usr/bin/env python3
"""Sistema ya vendido que todavía no tiene la nube conectada: ninguna leyenda dice «demo» (pedido del 30/12/2026).
Los datos siguen siendo de ejemplo y se dice «ejemplo». Sólo cambia textos a la vista: ni nombres de funciones ni claves guardadas."""
import sys,re
p=sys.argv[1];s=open(p,encoding='utf8').read()
L=[('>Demo<','>Ejemplo<'),('Demo de evaluación: <b>','Sistema de <b>'),('>Demo de evaluación<','>Datos de ejemplo<'),('DEMO DE EVALUACIÓN','DATOS DE EJEMPLO'),(' · demo de evaluación',''),('Datos de la demo','Datos de ejemplo'),('datos de esta demo','datos de ejemplo'),('Datos de esta demo','Datos de ejemplo'),
 ('en esta demo; el cobro','por ahora; el cobro'),('Demo: las facturas se simulan','Por ahora las facturas se simulan'),('Balanza simulada (demo)','Balanza simulada'),('Estado en esta demo','Estado'),('Hecho en la demo','Hecho'),
 ('vista previa de la demo','vista previa'),(' En esta demo está prendido para que lo pruebes.',' Está prendido para que lo pruebes.'),('Demo: costos, stock y ventas de ejemplo','Costos, stock y ventas de ejemplo'),('DEMO · SIMULADOR','SIMULADOR'),('GC-DEMO-','GC-EJ-'),('ejemplos de la demo','datos de ejemplo'),('Reunión / demo agendada','Reunión agendada'),
 ('Datos fiscales de ejemplo de la demo: en la web de cada comercio van','Datos fiscales a completar: acá van'),('Demo: la acreditación se simula.','Por ahora la acreditación se simula.'),('En la demo la acreditación es simulada','Por ahora la acreditación es simulada'),
 ('Reiniciar demo (dejarla como nueva)','Volver a los datos de ejemplo'),('Reiniciar la demo','Volver a los datos de ejemplo'),('Reiniciar demo','Volver a los ejemplos'),('en esta demo es una conexión simulada','por ahora es una conexión simulada'),('En esta demo','Por ahora'),('en esta demo','en este sistema'),('la demo','el sistema'),('La demo','El sistema'),('esta demo','este sistema'),('Esta demo','Este sistema'),('las demos','los sistemas'),('una demo','un sistema'),("' (demo)'","''"),(' (demo)',''),(' · demo','')]
# sólo dentro de textos: se saltean los comentarios y las líneas con expresiones que buscan la palabra
out=[]
for l in s.split('\n'):
    if len(l)>400000 or l.lstrip().startswith(('/*','//')):out.append(l);continue
    for a,b in L:
        if a in l:l=l.replace(a,b)
    out.append(l)
s='\n'.join(out);open(p,'w',encoding='utf8').write(s);print('sin demo ok')
