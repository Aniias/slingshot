"""Makes a web preview of few files (page, pictures, music): python3 tools/preview.py OUT_FOLDER"""
import sys, os, re, base64, glob, json, shutil
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
uri = lambda p: 'data:%s;base64,%s' % ({'webp': 'image/webp', 'png': 'image/png', 'woff2': 'font/woff2'}[p.rsplit('.', 1)[1]], base64.b64encode(open(p, 'rb').read()).decode())
rd = lambda p: open(p, encoding='utf8').read()
css = re.sub(r'url\(\.\./(assets/[^)]+)\)', lambda m: 'url(%s)' % uri(m[1]), rd('css/style.css'))
h = rd('index.html').replace('<link rel="stylesheet" href="css/style.css">', '<style>' + css + '</style>').replace('assets/icon.png', uri('assets/icon.png'))
h = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>' + rd(m[1]) + '</script>', h).replace('<script>', '<script src="pack.js"></script><script>', 1)
open(out + '/index.html', 'w', encoding='utf8').write(h)
fs = [f for f in sorted(glob.glob('assets/*/*.webp')) if f != 'assets/bg/menu.webp' ] + ['assets/bg/menu.webp']
open(out + '/pack.js', 'w').write('window.PACK = ' + json.dumps({f: uri(f) for f in fs}, indent=0) + ';')
os.makedirs(out + '/assets/music', exist_ok=True)
for f in glob.glob('assets/music/*.mp3'): shutil.copy(f, out + '/' + f)
