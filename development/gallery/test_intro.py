"""The introduction of the LEGENDS gallery, really played: test_intro.py [webkit]. Chrome by default; webkit = Safari's engine (WebKitGTK, needs xvfb-run)."""
import functools, http.server, pathlib, re, sys, threading, time, os
R = pathlib.Path(__file__).resolve().parents[2]; OK = []; HITS = []
def check(c, n, i=''): OK.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + str(i)[:400]), flush=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):   # byte ranges, as the real host serves films
        f = pathlib.Path(s.translate_path(s.path)); HITS.append(s.path); m = re.match(r'bytes=(\d+)-(\d*)', s.headers.get('Range', ''))
        if not m or not f.is_file(): return super().do_GET()
        n = f.stat().st_size; a = int(m[1]); b = min(int(m[2] or n - 1), n - 1); s.send_response(206); s.send_header('Content-Type', s.guess_type(str(f))); s.send_header('Accept-Ranges', 'bytes'); s.send_header('Content-Range', f'bytes {a}-{b}/{n}'); s.send_header('Content-Length', str(b - a + 1)); s.end_headers()
        with open(f, 'rb') as q:
            q.seek(a); left = b - a + 1
            try:
                while left > 0: d = q.read(min(65536, left)); left -= len(d); s.wfile.write(d)
            except OSError: pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(R))); threading.Thread(target=S.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{S.server_port}/legends/'
V = "(v=>({t:v.currentTime,p:v.paused,m:v.muted,v:v.volume,d:v.duration,s:v.currentSrc.split('/').pop(),w:v.videoWidth,h:v.videoHeight,c:document.getElementById('intro').className}))(document.getElementById('iV'))"
if 'webkit' in sys.argv:
    from selenium import webdriver; import glob
    o = webdriver.WebKitGTKOptions(); o.binary_location = glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]; o.add_argument('--automation'); d = webdriver.WebKitGTK(options=o, service=webdriver.WebKitGTKService(executable_path='/usr/bin/WebKitWebDriver')); J = lambda q: d.execute_script('return ' + q)
    try:
        d.set_window_size(500, 950); d.get(U); time.sleep(1.5); check(d.find_element('id', 'iE').is_displayed(), 'Safari engine: the entrance waits for one touch'); d.find_element('id', 'iE').click(); time.sleep(5); v = J(V); check(v['t'] > 2 and not v['p'] and not v['m'] and v['v'] == 1 and 'portrait' in v['s'], f'Safari engine: that touch starts the film with its sound on ({v["t"]:.1f} s)', v)
        J("(document.getElementById('iV').currentTime=43.5,1)"); time.sleep(6); check(J("document.getElementById('intro').className") == '' and J('scrollY') > 100, 'Safari engine: the film ends and the gallery is there', [J(V), J('scrollY')])
        d.refresh(); time.sleep(1); check(J("document.getElementById('intro').className") == '', 'Safari engine: not shown twice in one visit')
    finally: d.quit()
else:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])   # no autoplay permission: the browser's real rule
        for w, h, l, sh in ((390, 844, 'en', 'portrait'), (390, 664, 'es', 'portrait'), (844, 390, 'en', 'landscape'), (1440, 900, 'es', 'landscape')):
            n = f'{w}x{h} {l}'; g = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 900, locale='es-PR' if l == 'es' else 'en-US').new_page(); e = []; g.on('pageerror', lambda x: e.append(str(x))); HITS.clear(); g.goto(U); g.wait_for_timeout(700)
            check(g.is_visible('#iE') and not any('.mp4' in x for x in HITS), f'{n}: the entrance; no film is downloaded before the touch', HITS); g.screenshot(path=f'/tmp/col/intro-{w}-gate.png')
            g.click('#iE'); g.wait_for_timeout(3600); v = g.evaluate(V); check(v['t'] > 1.5 and not v['p'] and not v['m'] and v['v'] == 1, f'{n}: one touch and it plays with sound ({v["t"]:.1f} s)', v); check(v['s'] == f'legends-{sh}-{l}.mp4' and (v['w'], v['h']) == ((1080, 1920) if sh == 'portrait' else (1920, 1080)) and 45 < v['d'] < 46.5, f'{n}: {v["s"]}', v)
            check(g.is_visible('#iS') and not g.is_visible('#iE'), f'{n}: only a discreet skip over the film'); r = g.evaluate("(r=>[r.width,r.height])(document.getElementById('iV').getBoundingClientRect())"); check(r == [w, h], f'{n}: full screen', r)
            g.evaluate("document.getElementById('iV').currentTime=40.8"); g.wait_for_timeout(900); g.screenshot(path=f'/tmp/col/intro-{w}-end.png'); g.wait_for_function("document.getElementById('intro').classList.contains('out')", timeout=15000); g.wait_for_timeout(650); g.screenshot(path=f'/tmp/col/intro-{w}-fade.png'); g.wait_for_function("document.getElementById('intro').className===''"); y = g.evaluate("document.getElementById('doors').getBoundingClientRect().top"); check(0 <= y < h * .5 and not e, f'{n}: it dissolves into the four kingdoms', [y, e]); g.reload(); g.wait_for_timeout(400); check(not g.is_visible('#iE'), f'{n}: once per visit'); g.evaluate("scrollTo(0,0)"); g.click('#watch'); g.wait_for_timeout(1500); check(g.evaluate(V)['t'] > .3, f'{n}: and again whenever they wish'); g.context.close()
        g = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True).new_page(); g.goto(U); g.click('#iE'); g.wait_for_timeout(3500); t = g.evaluate(V)['t']; g.set_viewport_size({'width': 844, 'height': 390}); g.wait_for_timeout(2000); v = g.evaluate(V); check(v['s'] == 'legends-landscape-en.mp4' and t < v['t'] < t + 4 and not v['p'], f'the phone is turned: the landscape edition continues at the same second ({t:.1f} to {v["t"]:.1f})', v)
        g.mouse.click(400, 150); g.wait_for_timeout(300); check(g.evaluate(V)['p'] and g.is_visible('#iP'), 'a touch pauses'); g.click('#iP'); g.wait_for_timeout(500); check(not g.evaluate(V)['p'], 'and resumes'); g.click('#iS'); g.wait_for_timeout(1600); check(g.evaluate("document.getElementById('intro').className") == '' and g.evaluate("document.getElementById('iV').paused"), 'skip: straight to the gallery, sound off'); g.context.close()
        g = b.new_context().new_page(); g.goto(U); g.click('#iN'); g.wait_for_timeout(1600); check(not g.is_visible('#iE'), 'the gallery without the film'); g.context.close(); g = b.new_context().new_page(); g.goto(U + '#KS'); check(g.is_visible('#vT') and not g.is_visible('#iE'), 'a shared card opens the card, not the film'); g.context.close()
        g = b.new_context().new_page(); g.route('**/*.mp4', lambda r: r.abort()); g.goto(U); g.click('#iE'); g.wait_for_timeout(2500); check(g.evaluate("document.getElementById('intro').className") == '', 'if the film cannot load, the gallery opens anyway'); b.close()
print(sum(OK), 'passed', len(OK) - sum(OK), 'failed'); sys.exit(0 if all(OK) else 1)
