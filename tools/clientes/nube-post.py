#!/usr/bin/env python3
"""Sistema de un cliente CON NUBE: saca del armado lo que en las demos es simulado y en un negocio real haría daño.
 · cierres y ventas de ejemplo (vb-seed-cierres) · caja de hoy con movimientos inventados · aviso «Transferencia aprobada» simulado
 · leyendas «demo» · el pie legal toma los datos cargados en Configuración.
Si algo no se encuentra, corta: nunca deja un armado a medias."""
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
a='<script id="vb-seed-cierres">';i=s.find(a);assert i>0,'sin vb-seed-cierres';j=s.index('</script>',i)+9;s=s[:i]+s[j:];assert a not in s
i=s.find('<script id="vb-comercio">');assert i>0;i=s.index('>',i)+1
j=s.index('/* qrcode-generator',i)
s=s[:j]+"""
;(function(){var C=window.VBCOM_CFG,L=C.legal||{},T=function(){try{return S.tenant||{};}catch(e){return{};}};C.demo=false;C.cajaHoy=false;delete C.cobros;L.demo=false;
var b=Object.assign({},L),g=function(k,f){Object.defineProperty(L,k,{enumerable:true,get:function(){return f(T())||b[k]||'';}});};
g('razon',function(t){return t.legal||t.name;});g('cuit',function(t){return t.cuit;});g('iva',function(t){return t.iva;});g('dom',function(t){return t.address;});g('wa',function(t){return t.wa;});C.legal=L;})();
"""+s[j:]
for x in ('cajaHoy===false','if(T.admin)'): assert x in s,'cambió vb_comercio.js: '+x
s=s.replace('Abriendo la demo…','Abriendo el sistema…')
open(p,'w',encoding='utf8').write(s);print('nube post ok')
