from voz import *
K='/tmp/tts/dl/kokoro-multi-lang-v1_0/'
def kok(lang):return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=K+'model.onnx',voices=K+'voices.bin',tokens=K+'tokens.txt',data_dir=K+'espeak-ng-data',lexicon='',lang=lang),num_threads=2)))
def pip(d,f):
    D=f'/tmp/tts/dl/{d}/';return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=D+f,tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',noise_scale=.45,noise_scale_w=.6),num_threads=2)))
L=['Se cortó la luz, y se cayó internet.','Toda la cuadra dejó de vender.','Tu local sigue cobrando.','Desde el celular, como si nada.','Cada venta queda guardada en tu equipo.','Una venta, otra venta, y otra más.','Y cuando vuelve la conexión, se sincroniza todo solo.','Vincular Bisnes: tu negocio no se apaga.']
if __name__=='__main__':
    for n,T,ids in (('kokoro es-419',kok('es-419'),(28,29,30)),('claude mx',pip('vits-piper-es_MX-claude-high','es_MX-claude-high.onnx'),(0,))):
        for i in ids:
            for t in L:
                a=T.generate(t,sid=i,speed=.95);x=np.array(a.samples)
                if len(x)<100:print(n,i,'vacío');break
                x=recorta(x,a.sample_rate);sf.write(f'/tmp/tts/c_{n[:3]}{i}_{L.index(t)}.wav',x,a.sample_rate);print(n,i,round(len(x)/a.sample_rate,2),'|',oye(x,a.sample_rate))
