"""Second half of the art: the drawn monsters and five more worlds. Run after build_art.py: python3 tools/build_new.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, contextlib, io
from PIL import Image
with contextlib.redirect_stdout(io.StringIO()): from build_art import load, clean, trim, fit, save, SRC, CUT, OUT
for k in ('boomer', 'ghost', 'golem', 'shaman', 'mimic', 'chameleon_0', 'chameleon_1', 'chameleon_2', 'chameleon_3'): save(fit(trim(clean(load(f'art/new/{k}.png'))), 560), 'mon/' + k)
save(fit(trim(clean(load('art/new/gift.png'))), 260), 'ui/gift', 92); save(fit(trim(clean(load('art/new/crown.png'))), 200), 'ui/crown', 92)
# the kitten in a bubble: Dina from the last hero picture
cat = fit(trim(clean(load(SRC + 'Gemini_Generated_Image_rkcm0rkcm0rkcm0r.png').crop((1040, 0, 2048, 2048)))), 300); N = 360
y, x = np.mgrid[0:N, 0:N]; r = np.hypot(x - N / 2, y - N / 2) / (N / 2 - 6); b = np.zeros((N, N, 4), np.float32)
b[..., :3] = (190, 235, 255); b[..., 3] = 255 * np.clip((1 - r) * N / 3, 0, 1) * (.18 + .62 * np.clip(r, 0, 1) ** 7)
B = Image.fromarray(b.astype(np.uint8)); out = Image.new('RGBA', (N, N)); out.alpha_composite(cat, ((N - cat.width) // 2, (N - cat.height) // 2)); out.alpha_composite(B)
h = np.zeros((N, N), np.uint8); cv2.ellipse(h, (105, 92), (44, 20), -42, 0, 360, 235, -1, cv2.LINE_AA); cv2.ellipse(h, (262, 272), (16, 8), -42, 0, 360, 190, -1, cv2.LINE_AA)
w = Image.new('RGBA', (N, N), (255, 255, 255, 0)); w.putalpha(Image.fromarray(h)); out.alpha_composite(w); save(out, 'ui/kitten', 92)
def grade(src, name, f):
    a = np.array(Image.open(src).convert('RGB').resize((900, 1600), Image.LANCZOS)); hsv = cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_RGB2HSV); yy = np.linspace(0, 1, 1600)[:, None]
    o = np.clip(f(a.astype(np.float32) / 255, hsv, yy), 0, 1); Image.fromarray((o * 255).astype(np.uint8)).save(f'{OUT}bg/{name}.webp', quality=84, method=6)
rgb = lambda h, s, v: cv2.cvtColor(np.dstack([h % 360, np.clip(s, 0, 1), np.clip(v, 0, 1)]).astype(np.float32), cv2.COLOR_HSV2RGB)
def tone(a, lo, mid, hi, k):   # paints light and shadow in three colours, k: how much of the old colour goes
    l = (a @ np.array([.3, .59, .11], np.float32))[..., None]; lo, mid, hi = (np.array(c, np.float32) / 255 for c in (lo, mid, hi)); t = np.where(l < .5, lo + (mid - lo) * l * 2, mid + (hi - mid) * (l * 2 - 1)); return a * (1 - k) + t * k
grade(SRC + 'MAIN PAGE.jpeg', 'candy', lambda a, h, y: tone(a, (96, 36, 116), (250, 134, 186), (255, 250, 236), .74))
grade(CUT + 'bg_forest.jpg', 'frost', lambda a, h, y: tone(a, (16, 38, 86), (96, 158, 214), (246, 253, 255), .82))
grade(CUT + 'bg_night.jpg', 'blood', lambda a, h, y: tone(a, (24, 4, 26), (196, 44, 58), (255, 226, 170), .8))
grade(CUT + 'bg_volcano.jpg', 'thunder', lambda a, h, y: tone(a, (10, 18, 40), (58, 104, 142), (214, 246, 224), .84))
s2 = f'{OUT}bg/sunset.webp'
grade(s2, 'dream', lambda a, h, y: tone(a, (34, 20, 84), (176, 96, 206), (255, 236, 214), .66))
