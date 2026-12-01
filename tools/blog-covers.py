"""Cover images for blog posts: client/public/img/blog/<slug>.webp (page) and .jpg (link previews), 1200x630.

Run after adding or retitling a post:  python tools/blog-covers.py [slug ...]
Reads the title and category from server/src/content/blog/posts/<slug>.md. Needs Pillow and the client's
node_modules (for the IBM Plex fonts). Existing covers are rewritten.
"""
import hashlib
import math
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS = os.path.join(ROOT, 'server', 'src', 'content', 'blog', 'posts')
OUT = os.path.join(ROOT, 'client', 'public', 'img', 'blog')
FONTS = os.path.join(ROOT, 'client', 'node_modules', '@fontsource')
SANS = lambda w: os.path.join(FONTS, 'ibm-plex-sans', 'files', f'ibm-plex-sans-latin-{w}-normal.woff2')
MONO = os.path.join(FONTS, 'ibm-plex-mono', 'files', 'ibm-plex-mono-latin-500-normal.woff2')

W, H, S = 1200, 630, 2  # drawn at 2x, then reduced (smooth lines and text)

CATEGORIES = {
    'dispatch-operations': ('Dispatch operations', (245, 158, 11)),
    'carrier-acquisition': ('Carrier acquisition', (59, 130, 246)),
    'sales-and-follow-up': ('Sales and follow-up', (34, 197, 94)),
    'tools-and-tech': ('Tools and tech', (139, 92, 246)),
    'starting-a-dispatch-business': ('Starting a dispatch business', (20, 184, 166)),
}
BG = (17, 17, 19)
TEAL = (20, 156, 142)


def frontmatter(path):
    text = open(path, encoding='utf-8').read().replace('\r\n', '\n')
    m = re.match(r'^---\n(.*?)\n---', text, re.S)
    data = {}
    for line in (m.group(1) if m else '').split('\n'):
        kv = re.match(r'^([A-Za-z][\w-]*):\s*(.*)$', line.strip())
        if kv:
            data[kv.group(1)] = kv.group(2).strip()
    return data


def wrap(draw, text, font, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = f'{cur} {w}'.strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def catmull(points, steps=24):
    out = []
    p = [points[0]] + points + [points[-1]]
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for s in range(steps):
            t = s / steps
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3) for k in (0, 1)))
    out.append(points[-1])
    return out


def cover(slug, title=None, category=None, label_override=None, out=OUT):
    if title is None:
        fm = frontmatter(os.path.join(POSTS, f'{slug}.md'))
        title, category = fm.get('title', slug), fm.get('category')
    label, hue = CATEGORIES.get(category, ('DispatchDesk blog', TEAL))
    if label_override:
        label = label_override
    seed = int(hashlib.sha1(slug.encode()).hexdigest(), 16)

    img = Image.new('RGB', (W * S, H * S), BG)
    # Soft category light from the top right, very low.
    glow = Image.new('RGB', (W * S, H * S), BG)
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W * S * 0.55, -H * S * 0.6, W * S * 1.35, H * S * 0.9), fill=tuple(int(BG[i] + (hue[i] - BG[i]) * 0.22) for i in range(3)))
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    img = Image.blend(img, glow, 1.0)
    d = ImageDraw.Draw(img)

    # Dot grid.
    for y in range(36 * S, H * S, 28 * S):
        for x in range(36 * S, W * S, 28 * S):
            d.ellipse((x - 1.6 * S, y - 1.6 * S, x + 1.6 * S, y + 1.6 * S), fill=(40, 40, 44))

    # Route line on the right: a road with stops (the product's signature), different per post.
    rnd = lambda n, lo, hi: lo + ((seed >> (n * 7)) % 1000) / 1000 * (hi - lo)
    pts = [(rnd(0, 800, 860), rnd(1, 120, 180)), (rnd(2, 990, 1060), rnd(3, 210, 280)), (rnd(4, 880, 960), rnd(5, 340, 400)), (rnd(6, 1040, 1110), rnd(7, 470, 530))]
    curve = [(x * S, y * S) for x, y in catmull(pts)]
    d.line(curve, fill=(52, 52, 58), width=22 * S, joint='curve')
    d.line(curve, fill=hue, width=6 * S, joint='curve')
    for i, (x, y) in enumerate(pts):
        r = (15 if i in (0, len(pts) - 1) else 11) * S
        d.ellipse((x * S - r, y * S - r, x * S + r, y * S + r), fill=BG, outline=hue, width=5 * S)
        if i == len(pts) - 1:
            d.ellipse((x * S - 6 * S, y * S - 6 * S, x * S + 6 * S, y * S + 6 * S), fill=hue)

    # Category pill.
    f_label = ImageFont.truetype(SANS(600), 22 * S)
    lw = d.textlength(label, font=f_label)
    x0, y0 = 72 * S, 72 * S
    d.rounded_rectangle((x0, y0, x0 + lw + 36 * S, y0 + 44 * S), radius=22 * S, fill=tuple(int(BG[i] + (hue[i] - BG[i]) * 0.2) for i in range(3)))
    d.text((x0 + 18 * S, y0 + 22 * S), label, font=f_label, fill=hue, anchor='lm')

    # Title, as large as fits in four lines.
    for size in (66, 60, 54, 48, 44):
        f_title = ImageFont.truetype(SANS(600), size * S)
        lines = wrap(d, title, f_title, 690 * S)
        if len(lines) <= 4:
            break
    lh = int(size * 1.16) * S
    block = lh * len(lines)
    ty = int((H * S - block) / 2) + 18 * S
    for i, line in enumerate(lines):
        d.text((72 * S, ty + i * lh), line, font=f_title, fill=(250, 250, 250))

    # Wordmark and address.
    f_brand = ImageFont.truetype(SANS(600), 26 * S)
    f_url = ImageFont.truetype(MONO, 20 * S)
    bx, by = 72 * S, (H - 72) * S
    d.rounded_rectangle((bx, by - 18 * S, bx + 36 * S, by + 18 * S), radius=9 * S, fill=TEAL)
    d.rounded_rectangle((bx + 9 * S, by - 6 * S, bx + 24 * S, by + 4 * S), radius=2 * S, fill=(255, 255, 255))
    d.rectangle((bx + 24 * S, by - 2 * S, bx + 29 * S, by + 4 * S), fill=(255, 255, 255))
    d.text((bx + 50 * S, by), 'DispatchDesk', font=f_brand, fill=(250, 250, 250), anchor='lm')
    d.text(((W - 72) * S, by), 'dispatchdeskcrm.com/blog', font=f_url, fill=(150, 150, 160), anchor='rm')

    img = img.resize((W, H), Image.LANCZOS)
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, f'{slug}.webp'), 'WEBP', quality=82, method=6)
    img.save(os.path.join(out, f'{slug}.jpg'), 'JPEG', quality=84, optimize=True, progressive=True)
    return os.path.join(out, f'{slug}.webp')


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--categories']:
        # Fallback covers for posts without their own: category-<slug>.webp/.jpg
        for cat, (name, _hue) in CATEGORIES.items():
            print(cover(f'category-{cat}', title=f'{name} for truck dispatchers', category=cat, label_override='DispatchDesk blog'))
    elif args[:1] == ['--title']:
        # A cover for a post that lives only in the database:  --title <slug> <category> "<title>" [output folder]
        print(cover(args[1], title=args[3], category=args[2], out=args[4] if len(args) > 4 else OUT))
    else:
        for s in args or sorted(f[:-3] for f in os.listdir(POSTS) if f.endswith('.md')):
            print(cover(s))
