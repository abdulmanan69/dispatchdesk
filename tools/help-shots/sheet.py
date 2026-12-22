"""Contact sheet of an article's finished screenshots, to check them by eye.

  python tools/help-shots/sheet.py <slug> <out.jpg> [tile height]
"""
import sys, os, glob
from PIL import Image, ImageDraw
slug, out = sys.argv[1], sys.argv[2]
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'client', 'public', 'img', 'help', slug)
W = 700; H = int(sys.argv[3]) if len(sys.argv) > 3 else 600
tiles = []
for p in sorted(glob.glob(os.path.join(d, '*.jpg'))):
    im = Image.open(p).convert('RGB'); r = W / im.width; t = im.resize((W, int(im.height * r)))
    if t.height > H: t = t.crop((0, 0, W, H))
    tiles.append((os.path.basename(p), t))
cols = 3; rows = (len(tiles) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + 10), rows * (H + 30)), 'white'); dr = ImageDraw.Draw(sheet)
for i, (n, t) in enumerate(tiles):
    x = (i % cols) * (W + 10); y = (i // cols) * (H + 30)
    sheet.paste(t, (x, y + 20)); dr.text((x + 4, y + 4), n, fill='red')
sheet.save(out, quality=80); print(out, len(tiles), 'pictures')
