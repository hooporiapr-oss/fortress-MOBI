"""HOOPORIA.COM, SIMPLICITY. CLARITY. ELEGANCE. (John Burgos, 1 January 2027, 00:02). python3 development/simple/build.py -> home.html and training/index.html
One welcome page with three doors and one purchase; the four training centers on their own page. The films and their playback code are taken from the approved homepage of 31 December 2026 (films.js), unchanged."""
import pathlib
H = pathlib.Path(__file__).resolve().parent; R = H.parent.parent; rd = lambda n: (H / n).read_text(encoding='utf-8')
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
def put(name, out, d):
    s = rd(name)
    for k, v in d.items(): assert k in s, k; s = s.replace(k, v)
    p = R / out; p.parent.mkdir(exist_ok=True); p.write_text(s, encoding='utf-8'); print(out, len(s) // 1024, 'KB')
put('home.src.html', 'home.html', {'/*CSS*/': rd('style.css'), '/*ARROW*/': ARROW, '/*FILMS*/': rd('films.js')})
C = [('capicu', 'CAPICÚ', '/training/capicu/', 'world-capicu', 'Speed and decision-making.', '50% 50%'), ('infinity', 'INFINITY', '/cinematic/infinity/', 'world-infinity-golden', 'Focus and visual tracking.', '80% 50%'), ('prism', 'PRISM', '/cinematic/prism/', 'world-prism-golden', 'Pattern recognition.', '50% 50%'), ('pulse', 'PULSE', '/cinematic/pulse/', 'world-pulse-golden', 'Recall, rhythm and timing.', '50% 50%')]
put('training.src.html', 'training/index.html', {'/*CSS*/': rd('style.css').split('/* the films')[0] + rd('training.css') + '@media(prefers-reduced-motion:reduce){*{transition-duration:.01s!important}}', '/*CARDS*/': '\n'.join(
    f'<div class="cd"><a class="card" href="{u}"><span class="im"><img src="/cinematic/media/{m}.webp" alt="" style="object-position:{o}"><video muted playsinline loop preload="none" data-v="/cinematic/media/{m}.mp4" style="object-position:{o}"></video></span><span class="tx"><span class="tt">{n}<small data-i="tc">TRAINING CENTER</small></span><span class="ds" data-i="{k}">{d}</span><i class="go" aria-hidden="true">{ARROW}</i></span></a><button class="hb" type="button" data-k="{k}" hidden>HEAR BRUNO</button></div>' for k, n, u, m, d, o in C)})
