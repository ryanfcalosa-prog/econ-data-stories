#!/usr/bin/env python3
"""Clean YouTube thumbnail (1280x720) from one scene of a long spec.

  python3 tools/make_thumb.py SPEC.json TL.json SCENE_NO "LINE ONE" "LINE TWO" OUT.jpg [--at 0.8] [--side left|right] [--shift 260]

Renders the scene with `render.js --clean` (no caption, source, title, chapter pill or progress bar),
then puts the text on a dark band that covers only one side, so the drawing on the other side stays clear.
At most 2 lines, about 14 characters each, so it reads on a phone.
"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, '..', 'molikit')


def main():
    a = sys.argv[1:]
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    at, side, shift = float(opt('--at', 0.8)), opt('--side', 'left'), int(opt('--shift', 0))
    a = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or not a[i - 1].startswith('--'))]
    spec, tl, n, *lines, out = a
    lines = [l.upper() for l in lines][:2]
    if any(len(l) > 16 for l in lines):
        sys.exit('thumbnail lines must be 16 characters or fewer')
    durs = json.load(open(tl))['durs']
    n = int(n)
    t = sum(durs[:n - 1]) + durs[n - 1] * at
    tmp = tempfile.mkdtemp()
    subprocess.run(['node', os.path.join(KIT, 'render.js'), spec, tl, tmp, '--format', 'long', '--clean', '--only', f'{t:.2f}'], check=True, stdout=subprocess.DEVNULL)
    img = Image.open(os.path.join(tmp, f'still_{t:.2f}.jpg')).convert('RGB').resize((1280, 720), Image.LANCZOS)
    if shift:   # slide the drawing away from the text side (centred drawings would sit under the text)
        dx = shift if side == 'left' else -shift
        canvas = Image.new('RGB', img.size, img.getpixel((640, 40)))
        canvas.paste(img, (dx, 0))
        img = canvas
    # dark band on one side only: solid for 42%, fading out by 62%
    band = Image.new('L', (1280, 1), 0)
    for x in range(1280):
        u = x / 1280 if side == 'left' else 1 - x / 1280
        band.putpixel((x, 0), int(235 * (1 if u < 0.42 else max(0, 1 - (u - 0.42) / 0.2))))
    band = band.resize((1280, 720))
    img = Image.composite(Image.new('RGB', img.size, (24, 16, 36)), img, band)
    d = ImageDraw.Draw(img)
    font_path = os.path.join(KIT, 'fonts', 'Poppins-Black.ttf')
    size = 120
    while size > 60:
        f = ImageFont.truetype(font_path, size)
        if max(d.textlength(l, font=f) for l in lines) <= 1280 * 0.46:
            break
        size -= 4
    lh = int(size * 1.08)
    y = (720 - lh * len(lines)) // 2
    for i, l in enumerate(lines):
        w = d.textlength(l, font=f)
        x = 40 if side == 'left' else 1280 - 40 - w
        d.text((x, y + i * lh), l, font=f, fill=(255, 214, 10) if i == 0 else (255, 255, 255), stroke_width=max(4, size // 14), stroke_fill=(0, 0, 0))
    img.save(out, quality=92)
    print(out, f'scene {n} at {t:.2f}s, font {size}')


if __name__ == '__main__':
    main()
