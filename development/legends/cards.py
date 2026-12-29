"""Makes the web cards from John Burgos's 52 approved originals: cards.py <folder with spades/ hearts/ diamonds/ clubs/>.
Resized only, same proportions (1060x1484 -> 480x672). One correction, requested by him: the lower "10" of the Ten of Spades is turned 180 degrees, with the card's own pixels."""
import sys, pathlib, numpy as np
from PIL import Image
SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).parent / 'cards'
def ten(im):
    a = np.array(im).astype(float); px, py = 760, 1181; lit = a[py:1448, px:1032].min(2) > 90; ys, xs = np.where(lit); M = 6   # the exact edges of the number, plus a margin of plain panel
    x0, x1, y0, y1 = px + xs.min() - M, px + xs.max() + M + 1, py + ys.min() - M, py + ys.max() + M + 1; print('10 of spades, number at', x0, y0, x1, y1)
    r = a[y0:y1, x0:x1].copy(); h, w = r.shape[:2]; gy = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]; gx = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]; m = np.clip(np.minimum(gy, gx) / 5, 0, 1)[..., None]
    a[y0:y1, x0:x1] = r[::-1, ::-1] * m + r * (1 - m); return Image.fromarray(a.round().astype('uint8'))
for s in ('spades', 'hearts', 'diamonds', 'clubs'):
    for r in 'A 2 3 4 5 6 7 8 9 10 J Q K'.split():
        im = Image.open(SRC / s / (r + '.png')).convert('RGB'); assert im.size == (1060, 1484)
        if r + s == '10spades': im = ten(im); im.save('/tmp/10S-corrected.png')
        im.resize((480, 672), Image.LANCZOS).save(OUT / (r + s[0].upper() + '.webp'), quality=84, method=6)
