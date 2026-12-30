# Voz de los videos por módulo (Kokoro, español latino, voz 29). Requiere sherpa-onnx 1.13.8 (la 2.x no habla español con este modelo).
F='Vincular Bisnes. Es el que %s. Entrá a la demo de tu rubro.'
G={
'caja':['Faltan dieciocho mil. ¿De quién fue el turno?','El cajero cuenta sin ver cuánto tendría que haber.','Y la diferencia aparece, con nombre y turno.','Si se borra un ticket sin cobrar, queda quién fue, a qué hora y por qué.','También quién anuló y quién hizo un descuento.',F%'cuida tu plata'],
'precios':['Subió el dólar. ¿Cuántos precios tenés que cambiar?','Ponés la cotización, y ves los precios nuevos antes de aplicar.','Cambia en la caja, en la tienda online y en el cartel del televisor.','Las etiquetas quedan listas para imprimir.','Y al revendedor le sale su precio, solo.',F%'cambia todo junto'],
'stock':['Estás en el mayorista. ¿Cuánto te queda en el local?','Con el celular apuntás al código, y ves el stock, los días que dura y el último costo.','La orden de compra se arma con lo que falta.','Una foto a la factura, y los datos se cargan solos.','¿Hacés chorizos? Descuenta la carne y te dice el costo real.',F%'compra con vos'],
'club':['Vino una vez. ¿Qué lo trae de nuevo?','Paga, y gira la ruleta.','En su celular, va juntando sellos y crédito.','El ticket ya trae sus chances para el sorteo del mes.','Y al que dejó de venir, le escribís con un toque.',F%'hace que vuelvan'],
'online':['Son las dos de la mañana. Entró un pedido.','Tu tienda online vende con el mismo stock del local.','El pedido entra al tablero: pagado, preparando, enviado.','Uátsap, Instagram y el chat de la web, en una sola bandeja.','Y el cliente saca su turno, sin que nadie conteste.',F%'no cierra'],
'finanzas':['El viernes te entra un cheque. ¿Hay fondos?','Ves los cheques a cubrir y los que ya podés depositar.','Si uno vuelve rechazado, la deuda del cliente aparece otra vez.','El calendario junta pagos, cobros y vencimientos.','Y el informe dice qué se vendió, quién lo compró y cuánto dejó.',F%'te avisa antes'],
'reparto':['¿Por dónde anda el camión? ¿Y la plata?','El preventista toma el pedido en la calle.','La hoja de ruta sale ordenada, parada por parada.','Tu equipo, en el mapa.','El repartidor entrega, cobra y rinde desde el celular.',F%'sabe por dónde va'],
'equipo':['¿A qué hora entró hoy?','Cada uno ficha su entrada y su salida.','Los horarios y las tareas del día, a la vista.','Los vales y adelantos se descuentan en la liquidación.','Y cada puesto ve solo lo que le corresponde.',F%'ordena tu equipo'],
'cobros':['Te mostró el comprobante. ¿Entró la plata?','Cuando la transferencia está aprobada, te suena el aviso, con el monto.','Factura de Arca, con una sola tecla.','Escribís el cuit, y se completan los datos del cliente.','¿Te devuelven un solo producto? La nota de crédito sale solo por esa parte.',F%'te avisa si entró'],
'salon':['Son ocho. Cada uno paga lo suyo. Y hay fila.','El salón dibujado, con cada mesa y su estado.','Piden la cuenta desde el cu erre, y eligen cómo dividir.','Se cobra por partes, cada una con su ticket.','Y la propina queda anotada para cada mozo.',F%'da vuelta la mesa'],
}
import sys,json;sys.path.insert(0,'/tmp/tts')
from voz_motores import *
T=kok('es-419');import os;O=json.load(open('/tmp/tts/d.json')) if sys.argv[1:] and os.path.exists('/tmp/tts/d.json') else {}
for v,L in G.items():
    if sys.argv[1:] and v not in sys.argv[1:]:continue
    O[v]=[]
    for i,t in enumerate(L):
        a=T.generate(t,sid=29,speed=1.0);x=recorta(np.array(a.samples),a.sample_rate);x=x/np.abs(x).max()*.89;sf.write(f'/tmp/tts/m/{v}{i}.wav',x,a.sample_rate);O[v].append(round(len(x)/a.sample_rate,2));print(v,i,O[v][-1],'|',oye(x,a.sample_rate),flush=True)
    print('==',v,round(sum(O[v]),1))
json.dump(O,open('/tmp/tts/d.json','w'))
