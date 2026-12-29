"""THE LEGENDARY JOURNEY(TM) (directives 29 Dec 2026, 11:29 and 11:31): the five arenas in both orientations. make.py -> media/*.webp
art/ holds WHIZ's originals, never altered: <celestial|crimson|sapphire|emerald|convergence>-<landscape|portrait>.png.
When a native portrait has not arrived, the portrait edition is taken from the landscape original: one scale for width and height, no stretching; the ruler stands above the dominoes. For the opening, where the four rulers must be seen together, the night sky above and the polished floor below are continued from the picture itself."""
import pathlib
import cv2, numpy as np
H = pathlib.Path(__file__).resolve().parent; (H / 'media').mkdir(exist_ok=True); A = H / 'art'; NATIVE = []; MADE = []; rng = np.random.default_rng(52)
CENTER = dict(celestial=.405, crimson=.392, sapphire=.368, emerald=.300, convergence=.5015)
load = lambda f: cv2.imread(str(f), cv2.IMREAD_COLOR).astype(np.float32)
def fit(im, w, h, cx=.5, z=None, y0=0):   # one scale; cx = the point of the picture that goes to the middle
    s = z or max(w / im.shape[1], h / im.shape[0]); W = im.shape[1] * s; x0 = min(max(cx * W - w / 2, 0), max(W - w, 0)); o = cv2.warpAffine(im, np.float32([[s, 0, -x0], [0, s, y0]]), (w, h), flags=cv2.INTER_LANCZOS4 if s > 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT_101); return np.clip(o + .3 * (o - cv2.GaussianBlur(o, (0, 0), 1.6)), 0, 255)
def four(im, w=1080, h=1920):   # the opening in portrait: all four rulers
    z = w / (im.shape[1] * .93); ph = im.shape[0] * z; y0 = 480.; o = fit(im, w, h, .503, z, y0); Y = np.arange(h, dtype=np.float32)[:, None, None]; sm = cv2.resize(o, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    st = np.zeros((h, w, 3), np.float32)
    for _ in range(900): b = rng.random() ** 4 * 215 + 22; c = (np.array([.82, .93, 1.]) if rng.random() < .5 else np.array([1., .9, .8])) * b; cv2.circle(st, (int(rng.integers(3, w - 3)), int(rng.integers(3, h - 3))), int(rng.choice([0, 0, 0, 1])), c.tolist(), -1, cv2.LINE_AA)
    st = cv2.GaussianBlur(st, (0, 0), .8) * 1.6; a = int((y0 + 14) // 8); band = cv2.resize(cv2.GaussianBlur(sm[a:a + 8].mean(0, keepdims=True), (0, 0), 7, sigmaY=.01), (w, 1)); f = np.exp(-np.clip(y0 + 60 - Y, 0, None) / 150); sky = band * f * .85 + np.array([20, 8, 5], np.float32) + st * (1 - f * .8)
    r = cv2.resize(cv2.GaussianBlur(sm, (0, 0), 1.6, sigmaY=5), (w, h), interpolation=cv2.INTER_CUBIC); g = np.exp(-np.clip(Y - (y0 + ph - 46), 0, None) / 300); floor = r * g * .8 + np.array([14, 7, 5], np.float32) * (1 - g * .8); S = lambda x: x * x * (3 - 2 * x); u = S(np.clip((y0 + 96 - Y) / 94, 0, 1)); d = S(np.clip((Y - (y0 + ph - 60)) / 58, 0, 1)); return np.clip(o * (1 - u - d) + sky * u + floor * d, 0, 255)
def calm(im, portrait):   # the arena: the same artwork, quieter where the dominoes are, so every number is read at once. Built into the picture: the phone draws one image and nothing else
    h, w = im.shape[:2]; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); x, y = X / w, Y / h
    d = np.sqrt(((x - .5) / (.52 if portrait else .31)) ** 2 + ((y - .52) / .30) ** 2); m = np.interp(d, [0, .6, 1.0, 1.3], [.76, .66, .44, .14]); e = np.maximum(np.interp(y, [0, .055, .10], [.86, .66, 0]) if portrait else np.interp(y, [0, .10], [.55, 0]), np.interp(y, [.86, .97], [0, .72])); k = ((1 - m) * (1 - e))[..., None]; return im * k + np.array([15, 5, 3], np.float32) * (1 - k)
def save(n, im, q): cv2.imwrite(str(H / f'media/{n}.webp'), np.clip(im + rng.random(im.shape[:2] + (1,)) - .5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
for k in CENTER:
    L, P = A / f'{k}-landscape.png', A / f'{k}-portrait.png'; land = load(L); save(f'{k}-landscape', calm(fit(land, 1920, 1080), False), 80); NATIVE.append(L.name)
    if P.exists(): port = fit(load(P), 1080, 1920); NATIVE.append(P.name)
    else: port = fit(land, 1080, 1920, CENTER[k], y0=74.); MADE.append(k)
    save(f'{k}-portrait', calm(port, True), 80)
    if k == 'convergence': save('opening-landscape', fit(land, 1920, 1080), 80); save('opening-portrait', port if P.exists() else four(land), 82)   # the opening of the journey, in full light
print("WHIZ's originals:", len(NATIVE), 'of 10; portrait made from the landscape:', ', '.join(MADE) or 'none'); print(*(f'{f.name} {f.stat().st_size // 1024} KB' for f in sorted((H / 'media').glob('*'))), sep='\n')
