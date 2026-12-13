"""Trim every logo in public/logos and write a square "mark" of each to public/logos/marks.

A mark is what fits in a small round avatar: the symbol of a wide wordmark (MawHub's asterisk,
Lucidya's bolt), or the whole logo when it is already square. Also writes content/logos.json
with each trimmed logo's width/height ratio and ink density, so the logo wall can give them even visual weight.

Run: python3 scripts/build-logos.py
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'public/logos'
OUT = SRC / 'marks'
OUT.mkdir(exist_ok=True)

# How to cut the symbol out of a wordmark: split at the widest empty gap and keep one side.
# 'top'/'bottom' split rows, 'left'/'right' split columns. Logos not listed are used whole.
CUT = {
    'mawhub': ['left'], 'lucidya': ['left'], 'namaa': ['left'], 'synapse': ['right'],
    'uptrail': ['left'], 'smail': ['left'], 'ieee': ['top', 'left'], 'jpm': ['left'],
    'ai-mdpi': ['left'], 'kaust': ['right'], 'modelcraft': ['left'], 'mit-media-lab': ['left'],
    'academy32': ['top'], 'ministry-of-sport': ['left'],
}


def ink(im):
    """A mask of the logo's own pixels: visible and not plain white background."""
    px = im.load()
    w, h = im.size
    m = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            m[y][x] = a > 24 and not (r > 245 and g > 245 and b > 245)
    return m


def bbox(im):
    m = ink(im)
    ys = [y for y, row in enumerate(m) if any(row)]
    xs = [x for x in range(im.width) if any(m[y][x] for y in range(im.height))]
    return (min(xs), min(ys), max(xs) + 1, max(ys) + 1) if xs else (0, 0, im.width, im.height)


def split(im, side):
    """Cut at the widest run of empty columns (or rows) and keep the requested side."""
    if side == 'right-third':  # the symbol shares columns with the text, so cut by position
        part = im.crop((int(im.width * 0.66), 0, im.width, im.height))
        return part.crop(bbox(part))
    m = ink(im)
    if side in ('left', 'right'):
        filled = [any(m[y][x] for y in range(im.height)) for x in range(im.width)]
    else:
        filled = [any(row) for row in m]
    best, start, gap = (0, 0), None, 0
    for i, f in enumerate(filled + [True]):
        if not f:
            start = i if start is None else start
        elif start is not None:
            if i - start > best[1] - best[0]:
                best = (start, i)
            start = None
    if best[1] - best[0] < 2:
        return im
    a, b = best
    box = {'left': (0, 0, a, im.height), 'right': (b, 0, im.width, im.height),
           'top': (0, 0, im.width, a), 'bottom': (0, b, im.width, im.height)}[side]
    part = im.crop(box)
    return part.crop(bbox(part))


def square(im, pad=0.08):
    s = int(max(im.size) * (1 + 2 * pad))
    out = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    out.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    return out.resize((128, 128), Image.LANCZOS) if s > 128 else out


def density(im):
    """Share of the trimmed box that is ink, weighted by how dark/opaque it is. Dense blocks score high."""
    px = im.load()
    total = 0.0
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a > 24 and not (r > 245 and g > 245 and b > 245):
                total += (a / 255) * (1 - (r + g + b) / (3 * 255) * 0.6)
    return total / (im.width * im.height)


ratios = {}
for f in sorted(SRC.glob('*.png')):
    im = Image.open(f).convert('RGBA')
    im = im.crop(bbox(im))
    im.save(f)  # trimmed: no empty margin, so sizes on the page are honest
    ratios[f.name] = {'ratio': round(im.width / im.height, 3), 'density': round(density(im), 3)}
    mark = im
    for side in CUT.get(f.stem, []):
        mark = split(mark, side)
    square(mark).save(OUT / f.name)

(ROOT / 'content/logos.json').write_text(json.dumps(ratios, indent=2) + '\n')
print(f'{len(ratios)} logos trimmed, marks in {OUT.relative_to(ROOT)}')
