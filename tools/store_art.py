"""Frames raw game pictures for the store and paints the feature graphic. Needs Chrome: python3 tools/store_art.py RAW_FOLDER"""
import sys, os
from playwright.sync_api import sync_playwright
raw = os.path.abspath(sys.argv[1]); here = 'file://' + os.path.abspath('.') + '/'
CAP = [(1, 'Pull, aim,<br>LET GO!', '#ff9d3c,#d8432c'), (2, 'Beat giant<br>BOSSES!', '#8b2fc9,#3a1370'), (3, 'Dani fights<br>BESIDE YOU!', '#2fa36b,#0f4a4a'), (4, 'Catch the<br>FEVER!', '#ff5aa8,#7a2fd0'), (5, 'Upgrade your<br>HERO!', '#ffb21f,#d85a12'), (6, '200 levels,<br>10 WORLDS!', '#3aa0e8,#1c3f9a'), (7, 'Choose your<br>GIFT!', '#6a4be0,#c0348a'), (8, 'Save the<br>KITTENS!', '#e0487a,#5a1f6a')]
F = f"<style>@font-face{{font-family:Lilita;src:url({here}assets/fonts/lilita-one-latin-400-normal.woff2)}}*{{margin:0;box-sizing:border-box}}h1{{font:400 118px/1.02 Lilita;color:#fff;-webkit-text-stroke:24px #2a1530;paint-order:stroke;text-align:center}}</style>"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    def shoot(html, out, w, h):
        open('/tmp/_s.html', 'w').write('<!DOCTYPE html><meta charset=utf-8>' + F + html); pg.set_viewport_size({'width': w, 'height': h}); pg.goto('file:///tmp/_s.html'); pg.evaluate("document.fonts.load('20px Lilita')"); pg.wait_for_timeout(300); pg.screenshot(path=out)
    for n, t, c in CAP:
        shoot(f"""<body style="width:1080px;height:1920px;overflow:hidden;background:linear-gradient(160deg,{c});position:relative">
        <div style="position:absolute;inset:-300px;background:repeating-conic-gradient(from 0deg at 50% 30%,#ffffff17 0 7deg,#0000 7deg 15deg)"></div><h1 style="position:absolute;left:0;right:0;top:62px">{t}</h1>
        <img src="file://{raw}/raw{n}.png" style="position:absolute;left:104px;top:370px;width:872px;border-radius:64px;border:14px solid #2a1530;box-shadow:0 0 0 8px #ffd21f,0 30px 60px #0008"></body>""", f'store/screenshot-{n}.png', 1080, 1920)
    m = lambda n, st: f'<img src="{here}assets/{n}.webp" style="position:absolute;filter:drop-shadow(0 12px 10px #0007);{st}">'
    shoot(f"""<body style="width:1024px;height:500px;overflow:hidden;position:relative;background:url({here}assets/bg/menu.webp) center 38%/cover">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,#1c123000 35%,#1c123088)"></div>
      <div style="position:absolute;left:-60px;top:-40px;width:640px;height:640px;background:radial-gradient(#ffe27acc,#ffe27a00 65%)"></div>
      {m('hero/5', 'left:70px;bottom:-60px;height:500px')}{m('mon/purple', 'right:-26px;bottom:-24px;height:236px')}{m('mon/red', 'right:204px;bottom:-14px;height:158px')}{m('mon/blue', 'left:510px;bottom:6px;height:138px;transform:rotate(-8deg)')}{m('mon/yellow', 'right:18px;top:6px;height:104px;transform:rotate(8deg)')}{m('orb/red', 'left:18px;top:26px;height:130px;transform:rotate(38deg)')}
      <link rel=stylesheet href="{here}css/style.css"><style>html{{font-size:12.4px!important}}body{{display:block!important}}</style><h1 class="logo" style="position:absolute;left:468px;top:44px;width:470px;-webkit-text-stroke:0"><b data-t="DANI">DANI</b><i data-t="SLINGSHOT">SLINGSHOT</i><em data-t="DEFENDERS">DEFENDERS</em></h1></body>""", 'store/feature-graphic.png', 1024, 500)
    b.close()
from PIL import Image
Image.open('art/icon_1024.png').resize((512, 512), Image.LANCZOS).save('store/icon-512.png')
for n in range(1, 9): Image.open(f'store/screenshot-{n}.png').convert('RGB').save(f'store/screenshot-{n}.png')
Image.open('store/feature-graphic.png').convert('RGB').save('store/feature-graphic.png')
