#!/usr/bin/env python3
"""Capa MODA (y ÓPTICA) · post del armado completo: guía «Cómo probar la demo» con los pasos del rubro.
Usa vb_guia.py de las herramientas comunes de las demos (repositorio VB-Demo-mostrador/tools) y le suma los rubros de esta capa.
Uso: python3 moda_post.py <ropa|bazar|opticas> <index.html> <carpeta tools de VB-Demo-mostrador>"""
import sys,importlib.util,os
k,idx,tools=sys.argv[1],sys.argv[2],sys.argv[3]
sp=importlib.util.spec_from_file_location('vb_guia',os.path.join(tools,'vb_guia.py'));g=importlib.util.module_from_spec(sp);sp.loader.exec_module(g)
P0='Desde la tienda, <b>doble clic en el logo</b> o «Acceso del equipo»: elegí <b>ADMIN</b> (sin claves).'
g.G.update({
 'ropa':dict(rubro='ropa y accesorios',pasos=[P0,'En la tienda probá «Mi talle» (buscador de talle), un código de TikTok (TK-201…) y el cupón <b>TIKTOK10</b>; finalizá la compra: el pedido entra solo a <b>Pedidos online</b>.',
   'En el panel: <b>Probador y looks</b>, <b>Talles, fotos y video</b> (talle × color en Local, Depósito y Online) y <b>Talleres y producción</b>.',
   'En <b>Vender POS</b> (F1) probá el 2x1 en remeras y las presentaciones Pack x6 / Curva x12 / Bulto x48. Cada función se prende o apaga en <b>Módulos</b>.'],cfg='#panel/modulos',acc='#acceso'),
 'bazar':dict(rubro='bazar, cocina y temporada',pasos=[P0,'En la tienda buscá un código de TikTok (BZ-101…), usá el cupón <b>TIKTOK10</b> y finalizá la compra: el pedido entra solo a <b>Pedidos online</b>.',
   'En el panel: <b>Variantes, fotos y video</b>, <b>Pedidos online y envíos</b> y <b>Redes y canales de venta</b>.',
   'En <b>Vender POS</b> (F1) probá el 2x1 en tazas, el combo electro + cocina y el precio por mayor según el importe. Cada función se prende o apaga en <b>Módulos</b>.'],cfg='#panel/modulos',acc='#acceso'),
 'opticas':dict(rubro='ópticas',pasos=[P0,'En la tienda abrí el <b>Probador virtual</b> (cámara, foto o modelo de ejemplo), elegí el calibre y los cristales y agregalo: nace la orden de laboratorio.',
   'En el panel: <b>Laboratorio y taller</b> (etapas, control de calidad, orden imprimible), <b>Pacientes y recetas</b>. El <b>Técnico de laboratorio</b> entra directo al taller.',
   'En <b>Vender POS</b> (F1) probá armazón + cristales −15 %. Cada función se prende o apaga en <b>Módulos</b>.'],cfg='#panel/modulos',acc='#acceso')})
g.apply(k,idx);print('guía',k)
