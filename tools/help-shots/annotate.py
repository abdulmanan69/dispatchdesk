"""Draws the orange boxes and numbered circles on raw Help Center screenshots and writes the JPEGs.

  python tools/help-shots/annotate.py <raw dir> <slug> [name ...]

Reads <raw dir>/<name>.png and <name>.json (written by lib.mjs snap) and writes
client/public/img/help/<slug>/<name>.jpg: at most 1280 px wide, quality 86. Prints each picture's size.
"""
import json, os, sys, glob
from PIL import Image, ImageDraw, ImageFont
RAW, SLUG = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3:]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'client', 'public', 'img', 'help', SLUG)
os.makedirs(OUT, exist_ok=True)
ORANGE = (249, 115, 22)
FONT = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 34)

def make(name):
    spec = json.load(open(os.path.join(RAW, name + '.json')))
    im = Image.open(os.path.join(RAW, name + '.png')).convert('RGB')
    rects = []
    for m in spec['marks']:
        pad = m.get('pad') if m.get('pad') is not None else 10
        r = (m['x'] - pad, m['y'] - pad, m['x'] + m['w'] + pad, m['y'] + m['h'] + pad)
        r = (max(3, int(r[0])), max(3, int(r[1])), min(im.width - 3, int(r[2])), min(im.height - 3, int(r[3])))
        if r[2] - r[0] > 8 and r[3] - r[1] > 8: rects.append((m['n'], r))
    dim = spec.get('dim', 0.3)
    if dim and rects:
        dimmed = Image.blend(im, Image.new('RGB', im.size, (15, 23, 42)), dim)
        for _, r in rects: dimmed.paste(im.crop(r), r[:2])
        im = dimmed
    d = ImageDraw.Draw(im)
    for _, r in rects: d.rounded_rectangle(r, radius=14, outline=ORANGE, width=6)
    for n, r in rects:
        if n is None: continue
        R = 26
        cx = min(max(r[0], R + 4), im.width - R - 4); cy = min(max(r[1], R + 4), im.height - R - 4)
        d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=ORANGE, outline='white', width=4)
        t = str(n); tw = d.textlength(t, font=FONT)
        d.text((cx - tw / 2, cy - 22), t, font=FONT, fill='white')
    maxw = spec.get('maxw', 1280)
    if im.width > maxw: im = im.resize((maxw, int(im.height * maxw / im.width)), Image.LANCZOS)
    dst = os.path.join(OUT, name + '.jpg')
    q = 86
    im.save(dst, quality=q, optimize=True, progressive=True)
    while os.path.getsize(dst) > 240 * 1024 and q > 60:
        q -= 6; im.save(dst, quality=q, optimize=True, progressive=True)
    print(f"{name}.jpg {im.width}x{im.height} {os.path.getsize(dst) // 1024} KB" + (f" (quality {q})" if q != 86 else ''))

names = ONLY or sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(RAW, '*.json')))
for n in names: make(n)
