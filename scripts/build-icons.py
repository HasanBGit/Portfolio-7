"""Site icons from Pixel Hassan's face, in the hero's grey circle.

Writes app/icon.png (512), app/apple-icon.png (180, solid, as iOS wants) and app/favicon.ico (16/32/48).
Next.js turns these files into the <link rel="icon"> tags. Run: python3 scripts/build-icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
sheet = Image.open(ROOT / 'public/sprite/hassan.png').convert('RGBA')
frame = sheet.crop((0, 0, 32, 32))  # idle frame
box = frame.getbbox()
# Head and shoulders: from the top of the hair down to just below the collar, so it reads at 16px.
head = frame.crop((box[0], box[1], box[2], min(box[3], box[1] + 20)))


def icon(size, solid=False):
    scale = 4
    S = size * scale
    out = Image.new('RGBA', (S, S), (255, 255, 255, 255) if solid else (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.ellipse([0, 0, S - 1, S - 1], fill=(244, 244, 245, 255), outline=(228, 228, 231, 255), width=max(2, S // 96))
    # Largest whole-pixel scale that fits the face inside the circle, then centre it a little low.
    k = max(1, int(S * 0.62 / max(head.size)))
    face = head.resize((head.width * k, head.height * k), Image.NEAREST)
    out.alpha_composite(face, ((S - face.width) // 2, int(S * 0.56) - face.height // 2))
    return out.resize((size, size), Image.LANCZOS)


icon(512).save(ROOT / 'app/icon.png')
icon(180, solid=True).convert('RGB').save(ROOT / 'app/apple-icon.png')
icon(48).save(ROOT / 'app/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
print('wrote app/icon.png, app/apple-icon.png, app/favicon.ico')
