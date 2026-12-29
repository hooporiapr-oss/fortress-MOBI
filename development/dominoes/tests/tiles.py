"""Does every basketball appear at once, at 120 BPM? tiles.py [webkit]: a complete real game; at every frame of the screen, every domino and both center basketballs must already be drawn. webkit = Safari's engine (xvfb-run)."""
import http.server, functools, pathlib, sys, threading, time, json
R = pathlib.Path(__file__).resolve().parents[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/dominoes-eval')); threading.Thread(target=S.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{S.server_port}/index.html?opening=0'
GO = r"""window.R={f:0,late:0,imgs:0,slow:0,max:0,plays:0};document.documentElement.requestFullscreen=undefined;document.querySelector('[data-b="120"]').click();document.getElementById('practiceBtn').click();
let last=performance.now();const loop=()=>{const n=performance.now(),dt=n-last;last=n;if(G&&G.t0>0&&!G.over){R.f++;R.max=Math.max(R.max,dt);if(dt>34)R.slow++;document.querySelectorAll('#meHand .slot img,.pile img.top').forEach(i=>{R.imgs++;if(!i.complete||!i.naturalWidth)R.late++});R.plays=G.plays}if(!G||!G.over)requestAnimationFrame(loop);else R.done=1};requestAnimationFrame(loop);
const tap=i=>{const s=document.getElementById('meHand').children[i];if(!s)return;const r=s.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1,isPrimary:true,button:0,pointerType:'touch'};s.dispatchEvent(new PointerEvent('pointerdown',o));s.dispatchEvent(new PointerEvent('pointerup',o))};
setInterval(()=>{if(!G||G.over||G.stalling||!G.t0||locked())return;const i=G.imp?G.hand.findIndex(Boolean):G.hand.findIndex(c=>c&&playable(c).length);if(i>=0&&(!G.imp||impOk(G.hand[i],elapsed())))tap(i)},260);"""
def verdict(n, r): ok = r.get('done') and r['late'] == 0 and r['f'] > 100; print('PASS' if ok else 'FAIL', n, f"a complete game at 120 BPM, {r['f']} frames, {r['imgs']} basketball pictures looked at, {r['late']} late, {r['slow']} slow frames", json.dumps(r)); return ok
if 'webkit' in sys.argv:
    from selenium import webdriver; import glob
    o = webdriver.WebKitGTKOptions(); o.binary_location = glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]; o.add_argument('--automation'); d = webdriver.WebKitGTK(options=o, service=webdriver.WebKitGTKService(executable_path='/usr/bin/WebKitWebDriver'))
    try:
        d.set_window_size(430, 900); d.get(U); time.sleep(2); d.execute_script(GO)
        for _ in range(240):
            time.sleep(.5); r = d.execute_script('return R')
            if r.get('done'): break
        d.save_screenshot('/tmp/dd/webkit-end.png'); sys.exit(0 if verdict("Safari's engine:", r) else 1)
    finally: d.quit()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=3); g = c.new_page(); g.goto(U); cd = c.new_cdp_session(g); cd.send('Emulation.setCPUThrottlingRate', {'rate': 4}); g.wait_for_timeout(1500); g.evaluate(GO); g.wait_for_function('R.done', timeout=120000); r = g.evaluate('R'); ok = verdict('Chrome, processor slowed 4 times:', r); b.close(); sys.exit(0 if ok else 1)
