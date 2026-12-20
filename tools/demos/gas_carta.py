#!/usr/bin/env python3
"""V27.78 · Capa gastro: arma fuente/modulos/capas/gastro/gas-f-carta-doc.js a partir de carta.html (la carta del cliente:
mesa por QR/NFC, retiro y delivery, seguimiento del pedido en vivo y Club). La carta se edita en carta.html y se corre esto.
Uso: python3 tools/demos/gas_carta.py"""
import os,json
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','fuente','modulos','capas','gastro')
h=open(os.path.join(D,'carta.html'),encoding='utf8').read()
js=('/* ===== gas-f-carta-doc · ARCHIVO GENERADO por tools/demos/gas_carta.py desde carta.html (no editar a mano) =====\n'
    '   Carta del cliente de la capa gastronómica: __LOGO__ y los colores del rubro se completan al abrirla (gas-f-carta.js). */\n'
    'const GAS_CARTA_HTML='+json.dumps(h,ensure_ascii=False).replace('</','<\\/')+';\n')
open(os.path.join(D,'gas-f-carta-doc.js'),'w',encoding='utf8').write(js);print('gas-f-carta-doc.js',len(js))
