"""derive.py <edominos> (site build) first. BRUNO's narration: every screen plays its own recording, in its language; the service is simulated and nothing is recorded."""
import json, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[3] / 'dominoes/index.html'; subprocess.run('ffmpeg -v error -y -f lavfi -i sine=440:duration=0.4 /tmp/beep.mp3', shell=True, check=True); mp3 = open('/tmp/beep.mp3', 'rb').read(); got = []; bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    for lg in ('en', 'es'):
        got.clear(); c = b.new_context(viewport={'width': 390, 'height': 664}); c.route('https://heybori.app/**', lambda r: (got.append(r.request.url.split('/')[-1]), r.fulfill(body=mp3, content_type='audio/mpeg'))); c.route('https://hooporia.com/**', lambda r: r.fulfill(body=R.read_text() if r.request.url.endswith('/dominoes/') else '', content_type='text/html')); g = c.new_page(); g.goto('https://hooporia.com/dominoes/'); g.evaluate(f"document.documentElement.requestFullscreen=undefined;howMenu();document.getElementById('hm{'En' if lg == 'en' else 'Es'}').click()")
        for n in range(18):
            g.wait_for_timeout(250); g.evaluate(f"if(TUT){{if(TSTEPS[{n}].on==='unlock')G.lock=elapsed()+2500;tutStep({n})}}"); g.wait_for_timeout(1300)
        want = [k.lower() + f'-{lg}.mp3' for k in g.evaluate("TSTEPS.map(s=>s.k)")]; miss = [w for w in want if w not in got]; other = [x for x in got if not x.endswith(f'-{lg}.mp3')]; bad += bool(miss or other); print('PASS' if not (miss or other) else 'FAIL', lg, len(set(got)), 'recordings requested, one for every screen', miss, other)
sys.exit(bool(bad))
