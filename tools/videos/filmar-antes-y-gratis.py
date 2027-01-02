import sys,subprocess,os,json
from playwright.sync_api import sync_playwright
v,modo=sys.argv[1:3]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--allow-file-access-from-files']);p=b.new_page(viewport={'width':1080,'height':1920});p.on('pageerror',lambda e:print('ERR',e))
    p.goto(f'file:///home/claude/videos-web/escena.html?v={v}');p.evaluate('window.listo');D=p.evaluate('dur');print(v,D,p.evaluate('cortes'))
    if modo=='ver':
        for i,t in enumerate(map(float,sys.argv[3].split(','))):p.evaluate(f'render({t})');p.screenshot(path=f'/tmp/v2/{v}{i:02d}.jpg',type='jpeg',quality=85)
    else:
        P='/tmp/vd/tiempos.json';T=json.load(open(P)) if os.path.exists(P) else {};T[v]={'voz':[],'cortes':p.evaluate('cortes')};json.dump(T,open(P,'w'))
        o=f'{v}.tmp.mp4';f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-movflags','+faststart',o],stdin=subprocess.PIPE)
        for i in range(round(D*30)):p.evaluate(f'render({i/30})');f.stdin.write(p.screenshot(type='jpeg',quality=92))
        f.stdin.close()
        if f.wait()==0:os.rename(o,f'{v}.mp4');print('listo')
