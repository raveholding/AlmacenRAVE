import os
from playwright.sync_api import sync_playwright
os.makedirs('txt',exist_ok=True)
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':1080,'height':1920});g.goto('file:///home/claude/marca3d/textos.html');g.evaluate('listo')
    for i in range(480):g.evaluate(f'render({i/24})');g.screenshot(path=f'txt/{i:04d}.png',omit_background=True)
