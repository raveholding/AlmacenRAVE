import subprocess,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for n,bg,c in(('VB logo animado','%230B0B0C','%23fff'),('VB logo animado fondo claro','%23F7F5F0','%23111')):
        g=b.new_page(viewport={'width':720,'height':720});g.goto(f'file:///home/claude/logo/gif.html?b={bg}&c={c}')
        f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','25','-c:v','png','-i','-','-vf','split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none','-loop','0',f'VB Logo/{n}.gif'],stdin=subprocess.PIPE)
        for i in range(80):
            g.evaluate(f'render({i/25})');im=g.screenshot();f.stdin.write(im)
            if c=='%23fff' and i in(0,9,14,20,50,58,64,69,72):open(f'/tmp/v2/gg{i:02d}.png','wb').write(im)
        f.stdin.close();f.wait()
