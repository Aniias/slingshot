"""Builds everything in assets/ from the drawings in art/. Run from the project folder: python3 tools/build_art.py"""
import os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image, ImageFilter
from matte import unhalo
SRC, CUT, OUT = 'art/source/', 'art/cut/', 'assets/'
for d in ('mon', 'hero', 'sling', 'rock', 'ui', 'fx', 'bg', 'orb'): os.makedirs(OUT + d, exist_ok=True)
def load(p): return Image.open(p).convert('RGBA')
def clean(im):
    a = np.array(im); a[a[..., 3] < 12] = 0
    return Image.fromarray(a)
def trim(im, pad=4):
    m = (np.array(im)[..., 3] > 24).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    ok = [i for i in range(1, n) if st[i, 4] > 20]
    x0 = min(st[i, 0] for i in ok); y0 = min(st[i, 1] for i in ok); x1 = max(st[i, 0] + st[i, 2] for i in ok); y1 = max(st[i, 1] + st[i, 3] for i in ok)
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
def fit(im, size):
    k = size / max(im.size)
    a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    r = cv2.resize(a, (round(im.width * k), round(im.height * k)), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    r[..., :3] = r[..., :3] * 255 / np.maximum(r[..., 3:], 1)
    return Image.fromarray(np.clip(r, 0, 255).astype(np.uint8))
def whole(im):
    "drops bits of the neighbour drawing that stick into the cell"
    a = np.array(im); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8))
    for i in range(1, n):
        x, y, w, h, A = st[i]
        if (x <= 1 or x + w >= a.shape[1] - 1) and A < 6000: a[lab == i] = 0
    return Image.fromarray(a)
def save(im, name, q=88): im.save(OUT + name + '.webp', quality=q, method=6, alpha_quality=92)

# ---- monsters: one main drawing each; the red and the purple one also have five more poses
MON = dict(red='red', blue='blue', green='green', yellow='yellow', purple='blue+rd', orange='RED+YELLOW', cyan='blue+green', lime='green+yellow')
for k, f in MON.items(): save(fit(trim(clean(load(f'{SRC}{f}.png'))), 560), f'mon/{k}')
for k, f, cols, rows in (('red', 'Gemini_Generated_Image_wrmnkrwrmnkrwrmn (1).png', (0, 606, 1178, 1752), ((360, 1000), (1220, 1850))),
                         ('purple', 'Gemini_Generated_Image_wrmnkrwrmnkrwrmn.png', (0, 606, 1160, 1752), ((330, 1000), (1330, 2005)))):
    sheet = clean(load(SRC + f)); i = 0
    for r in rows:
        for c in range(3):
            if i: save(fit(trim(whole(sheet.crop((cols[c], r[0], cols[c + 1], r[1])))), 480), f'mon/{k}_{i}')
            i += 1
# ---- hero, 11 looks. Look 1 is the first one with a small slingshot in the raised paw
H = ['dani1', 'dani1', 'DANI2', 'DANI3', 'DANI4', 'DANI5', 'DANI6', 'DANI8', 'DANI9', 'DANI10', 'Gemini_Generated_Image_rkcm0rkcm0rkcm0r']
for i, f in enumerate(H):
    im = clean(load(f'{SRC}{f}.png'))
    if i == 1:
        s = fit(trim(load(CUT + 'slings/slingshot_green_lv2.png')), 760).rotate(14, expand=True, resample=Image.BICUBIC)
        big = Image.new('RGBA', im.size); px, py = 445, 800   # the paw
        big.alpha_composite(s, (px - s.width // 2 - 20, py - int(s.height * .66)))
        paw = im.crop((370, 690, 560, 880)); m = Image.new('L', paw.size, 0); 
        from PIL import ImageDraw
        ImageDraw.Draw(m).ellipse((40, 60, 190, 190), fill=255); m = m.filter(ImageFilter.GaussianBlur(4))
        im.alpha_composite(big); im.paste(paw, (370, 690), Image.fromarray(np.minimum(np.array(m), np.array(paw)[..., 3])))
    save(fit(trim(im), 520), f'hero/{i}')
# ---- slingshots: the drawn band and ball come out, the game draws moving ones
KEEP = {'red': (1, 2, 3, 4, 6, 7, 8), 'blue': (1, 2), 'green': (1, 2, 3, 4, 5, 6, 7), 'yellow': (1, 2, 3, 4, 6)}
for k in KEEP:
    for l in range(1, 11):
        a = np.array(load(f'{CUT}slings/slingshot_{k}_lv{l}.png'))
        if l not in KEEP[k]: a = unhalo(a, 76 if (k, l) in (('green', 8), ('red', 5)) else 112)
        im = trim(Image.fromarray(a)); a = np.array(im).astype(np.float32); h, w = a.shape[:2]
        full = fit(im, 330); save(full, f'sling/{k}{l}_full')
        y, x = np.mgrid[0:h, 0:w]; fy = y / h; fx = np.abs(x / w - .5)
        if l < 9: e = ((fx / .245) ** 2 + (np.maximum(fy - .13, 0) / .29) ** 2) if l != 7 or k != 'yellow' else ((fx / .24) ** 2 + (np.maximum(fy - .2, 0) / .2) ** 2)
        else: e = (fx / .15) ** 2 + ((fy - .27) / .13) ** 2
        a[..., 3] *= np.clip((e - .9) / .16, 0, 1)
        if 2 < l < 9:   # what is left of the dark glow inside the fork
            b = unhalo(a.astype(np.uint8), 96, 30); near = (fx < .29) & (fy < .5) & (e < 2.1); a = np.where(near[..., None], b, a)
        save(fit(Image.fromarray(a.astype(np.uint8)), 330), f'sling/{k}{l}')
# ---- floating rocks: plain, edged, walled
for k in MON:
    for t, l in enumerate((1, 4, 7)):
        im = load(f'{CUT}rocks/rock_{"red" if k == "orange" else k}_lv{l}.png')
        if k == 'green' and l == 4: im = load(f'{CUT}rocks/rock_green_lv2.png')
        if k == 'yellow' and l == 1: im = load(f'{CUT}rocks/rock_yellow_lv4.png')
        if k == 'orange':
            hsv = cv2.cvtColor(np.array(im)[..., :3], cv2.COLOR_RGB2HSV); hsv[..., 0] = (hsv[..., 0].astype(int) + 7) % 180; hsv[..., 1] = np.clip(hsv[..., 1] * 1.15, 0, 255)
            im = Image.fromarray(np.dstack([cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB), np.array(im)[..., 3]]))
        im = fit(trim(im, 1), 380); rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(2, 70, 2)); rgb.putalpha(im.getchannel('A'))
        save(rgb, f'rock/{k}{t}')
for k in ('red', 'blue', 'green', 'yellow'): save(load(f'{CUT}orb_{k}.png'), f'orb/{k}', 92)
# ---- effects
for f in glob.glob(CUT + 'vfx/*.png'): save(load(f), 'fx/' + os.path.basename(f)[4:-4], 86)
# ---- interface
for f in glob.glob(CUT + 'ui/*.png'):
    n = os.path.basename(f)[:-4]
    if n in ('btn_orange', 'sling_pouch', 'modal_panel', 'hud_level_frame', 'hud_hp_frame', 'hud_currency_frame', 'btn_green', 'btn_red', 'hud_shield_badge') or n.startswith(('icon_', 'upg_')) or n in ('power_crit', 'power_strike'): continue
    a = np.array(load(f))
    if n.startswith(('hud', 'emblem')): a = unhalo(a, 62, 16, 30) if n == 'emblem_shop' else unhalo(a, 120, 30, 30)
    if n == 'hud_coin': h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; a[..., 3] = a[..., 3] * np.clip((1.0 - np.hypot((x - w * .5) / (w * .5), (y - h * .505) / (h * .5))) / .02, 0, 1)
    elif n.startswith(('upg', 'power')):   # round medals: cut on the circle
        h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; r = np.hypot(x - w / 2, y - h / 2) / (w / 2)
        b = unhalo(a, 100, 30); a = np.where((r > .86)[..., None], b, a).astype(np.float32); a[..., 3] *= np.clip((1 - r) / .025, 0, 1); a = a.astype(np.uint8)
    save(trim(Image.fromarray(a), 1), 'ui/' + n, 92)
def cells(f, names, cw, ch, y0, x0=0):
    sh = clean(load(SRC + f))
    m = (np.array(sh)[..., 3] > 40).astype(np.uint8); m = cv2.dilate(m, np.ones((9, 9)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    big = sorted([st[i] for i in range(1, n) if st[i, 4] > 30000], key=lambda s: (round(s[1] / 400), s[0]))
    for s, name in zip(big, names):
        if name in ('armory', 'monsters', 'shop', 'settings', 'back', 'pause', 'info', 'play', 'home'): save(fit(sh.crop((s[0], s[1], s[0] + s[2], s[1] + s[3])), 300), 'ui/i_' + name, 90)
    return len(big)
print(cells('Gemini_Generated_Image_so2407so2407so24.png', ['play', 'armory', 'slingshots', 'monsters', 'shop', 'skills'], 0, 0, 0),
      cells('Gemini_Generated_Image_z8r7n7z8r7n7z8r7.png', ['settings', 'back', 'sound', 'menu', 'pause', 'home', 'retry', 'info'], 0, 0, 0))
# ---- backgrounds
def bg(im, name, w=1080): im.convert('RGB').resize((w, round(w * 16 / 9)), Image.LANCZOS).save(f'{OUT}bg/{name}.webp', quality=84, method=6)
bg(Image.open(SRC + 'MAIN PAGE.jpeg'), 'meadow')
for n in ('forest', 'night', 'volcano'): bg(Image.open(f'{CUT}bg_{n}.jpg'), n, 900)
bg(Image.open(CUT + 'menu_bg.jpg'), 'menu', 900)
# the sunset had a castle that looks like a famous film studio's; hills and sky from the other side take its place
s = np.array(Image.open(CUT + 'bg_sunset.jpg').convert('RGB')); x0, x1, y0, y1 = 398, 662, 575, 800
patch = s[y0:y1, 60:60 + (x1 - x0)][:, ::-1].copy()
m = np.zeros(patch.shape[:2], np.uint8); m[8:-8, 8:-8] = 255
print('patch', patch.shape)
s2 = cv2.seamlessClone(patch, s, m, ((x0 + x1) // 2, (y0 + y1) // 2), cv2.NORMAL_CLONE)
bg(Image.fromarray(s2), 'sunset', 900)
# ---- app icon: the face, the burning stone and the sky, without small print
ic = Image.open(SRC + 'LOGO.jpeg').convert('RGB').crop((120, 118, 1372, 1370)).resize((1024, 1024), Image.LANCZOS)
ic.save('art/icon_1024.png'); ic.resize((512, 512), Image.LANCZOS).save(OUT + 'icon.png')
