import sys,subprocess,os
from playwright.sync_api import sync_playwright
modo=sys.argv[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--allow-file-access-from-files']);p=b.new_page(viewport={'width':1080,'height':1920});p.on('pageerror',lambda e:print('ERR',e))
    p.goto('file:///tmp/vd/'+os.environ.get('ESC','stage')+'.html');p.evaluate("window.listo")
    if modo=='ver':
        for i,t in enumerate(eval(os.environ.get('T','(1,5,9)'))):p.evaluate(f"render('v20',{t})");p.screenshot(path=f'f{i}.jpg',type='jpeg',quality=85)
    else:
        for v in tuple(sys.argv[2:]):
            N=round(p.evaluate(f"dur('{v}')")*30);o=f'{v}.tmp.mp4'
            f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-movflags','+faststart',o],stdin=subprocess.PIPE)
            for i in range(N):p.evaluate(f"render('{v}',{i/30})");f.stdin.write(p.screenshot(type='jpeg',quality=92))
            f.stdin.close()
            if f.wait()==0:os.rename(o,f'{v}.mp4');print(v,N/30)
    b.close()
