import sherpa_onnx as s,soundfile as sf,numpy as np,sys,json
D='/tmp/tts/dl/vits-piper-es_AR-daniela-high/'
def motor(ns=.55,nw=.75):
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=D+'es_AR-daniela-high.onnx',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',noise_scale=ns,noise_scale_w=nw),num_threads=4)))
def recorta(x,sr):
    e=np.abs(x)>.003;i=np.argmax(e);j=len(x)-np.argmax(e[::-1]);return x[max(0,i-int(.1*sr)):j+int(.2*sr)]
def oye(x,sr):
    W='/tmp/tts/dl/sherpa-onnx-whisper-small/small-'
    r=oye.r=getattr(oye,'r',None) or s.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='es',task='transcribe')
    t=r.create_stream();t.accept_waveform(sr,x);r.decode_stream(t);return t.result.text
if __name__=='__main__':
    L=[('l1','Se cortó la luz.',.95),('l2','Se cayó internet.',.95),('l3','Y toda la cuadra dejó de vender.',.95),('l4','Bueno... casi toda.',.9),('l5','Tu local sigue cobrando.',.95),('l6','Desde el celular, como si nada.',1),('l7','Cada venta queda guardada en tu equipo.',1),('l8','Una. Otra. Y otra más.',.92),('l9','Y cuando vuelve la conexión, se sincroniza todo. Solo.',1),('l10','Vincular Business. El que no se apaga.',.92)]
    T=motor();O={}
    for k,t,v in L:
        a=T.generate(t,sid=0,speed=v);x=recorta(np.array(a.samples),a.sample_rate);sf.write(f'/tmp/tts/{k}.wav',x,a.sample_rate);O[k]=round(len(x)/a.sample_rate,2);print(k,O[k],'|',t,'|',oye(x,a.sample_rate))
    print(sum(O.values()));json.dump(O,open('/tmp/tts/d.json','w'))
