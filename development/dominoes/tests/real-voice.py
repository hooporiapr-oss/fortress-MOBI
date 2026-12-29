"""derive.py <edominos> first. The REAL sound, start to finish: the page plays as published, in Chrome, with the browser's sound rules on and one tap. What comes OUT of the loudspeaker is recorded (PulseAudio) and compared with the original film soundtrack and with every one of BRUNO's recordings. xvfb-run -a python3 real-voice.py en|es [webkit]"""
import functools, glob, http.server, os, pathlib, re, subprocess, sys, threading, time
import numpy as np
from scipy.signal import fftconvolve
L = sys.argv[1]; WK = 'webkit' in sys.argv; H = pathlib.Path(__file__).resolve().parents[1]; R = H.parents[1] / 'dominoes'; SR = 8000; name = f'cap_{L}{"w" if WK else ""}'; wav = f'/tmp/{name}.raw'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        q = R / self.path.split('?')[0].replace('/dominoes/', '').strip('/'); q = q / 'index.html' if q.is_dir() else q
        if not q.is_file(): self.send_response(404); self.send_header('Content-Length', '0'); self.end_headers(); return
        b = q.read_bytes(); t = {'.html': 'text/html', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.js': 'text/javascript', '.mp3': 'audio/mpeg'}.get(q.suffix, 'text/plain'); m = re.match(r'bytes=(\d+)-(\d*)', self.headers.get('Range') or ''); a, z = (int(m[1]), min(int(m[2]) if m[2] else len(b) - 1, len(b) - 1)) if m else (0, len(b) - 1)
        self.send_response(206 if m else 200); self.send_header('Content-Type', t); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Length', str(z - a + 1)); m and self.send_header('Content-Range', f'bytes {a}-{z}/{len(b)}'); self.end_headers()
        try: self.wfile.write(b[a:z + 1])
        except OSError: pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=S.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{S.server_port}/dominoes/'
subprocess.run(['pactl', 'load-module', 'module-null-sink', f'sink_name={name}'], check=True, stdout=subprocess.DEVNULL); subprocess.run(['pactl', 'set-default-sink', name], check=True); os.environ['PULSE_SERVER'] = 'unix:' + re.search(r'Server String: (\S+)', subprocess.run(['pactl', 'info'], capture_output=True, text=True).stdout)[1].replace('unix:', '')
if WK:
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    o = webdriver.WebKitGTKOptions(); o.binary_location = glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]; o.add_argument('--automation'); d = webdriver.WebKitGTK(options=o, service=webdriver.WebKitGTKService(executable_path='/usr/bin/WebKitWebDriver')); d.set_window_size(500, 900); d.get(url); J = lambda s: d.execute_script('return ' + s); tap = lambda: d.find_element(By.ID, 'goPlay').click(); stop = d.quit
    d.execute_script(f"localStorage.clear();sessionStorage.clear();localStorage.setItem('rp-lang','{L}')"); d.refresh()
else:
    from playwright.sync_api import sync_playwright
    p = sync_playwright().start(); b = p.chromium.launch(headless=False, executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=user-gesture-required'], ignore_default_args=['--mute-audio']); c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='es-PR' if L == 'es' else 'en-US'); g = c.new_page(); g.goto(url); J = lambda s: g.evaluate(s); tap = lambda: g.click('#goPlay'); stop = lambda: (b.close(), p.stop())
time.sleep(2); peak = 0; rec = subprocess.Popen(['parec', '-d', f'{name}.monitor', '--format=s16le', f'--rate={SR}', '--channels=1'], stdout=open(wav, 'wb')); time.sleep(.5); print(J('CEREMONY.state()')); tap(); T0 = time.time()
while not J('!!TUT&&TUT.n>=0'): time.sleep(.1); assert time.time() - T0 < 30
seen = []; early = 0; held = 0; t1 = time.time()
J("(window.tapAt=function(i){const s=document.getElementById('meHand').children[i];if(!s)return;const r=s.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1,isPrimary:true,button:0,pointerType:'touch'};s.dispatchEvent(new PointerEvent('pointerdown',o));s.dispatchEvent(new PointerEvent('pointerup',o))},1)")
while time.time() - t1 < 420:
    st = J("TUT?[TSTEPS[TUT.n].k,document.getElementById('tutNext').disabled,TSTEPS[TUT.n].only===undefined?-1:TSTEPS[TUT.n].only,locked(),TA.paused||TA.ended||!!TA.error,Date.now()]:null")
    if not st: break
    if st[0] not in seen: seen.append(st[0]); held = time.time(); print(f'{time.time()-T0:6.1f}s', st[0], flush=True)
    quiet = st[4] and time.time() - held > 1.2                                 # the player listens to BRUNO, then plays
    if quiet and st[0] in ('im_finish', 'im_conquer'): J("(()=>{if(!G||G.over||locked()||G.stalling)return 0;if(G.imp){const i=G.hand.findIndex(Boolean);if(i>=0&&impOk(G.hand[i],elapsed()))tapAt(i);return 0}const i=G.hand.findIndex(c=>c&&playable(c).length);if(i>=0)tapAt(i);return 0})()")
    elif st[2] >= 0 and not st[3]:
        if quiet: J(f'(tapAt({st[2]}),0)')
        elif not st[1]: early += 1
    elif quiet and not st[1]: J("(document.getElementById('tutNext').click(),0)")
    time.sleep(.12)
time.sleep(14); end = J("!!document.getElementById('tutEnd')"); rec.terminate(); stop()
x = np.fromfile(wav, np.int16).astype(np.float32); x /= 32768
def find(f):
    r = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); out = []
    for a, z in ((.08, .30), (.38, .62), (.72, .95)):                          # beginning, middle and end of the recording must each be there
        y = r[int(len(r) * a):int(len(r) * z)]; y = y - y.mean(); n = len(y); cc = fftconvolve(x, y[::-1], 'valid'); e = np.sqrt(np.maximum(fftconvolve(x * x, np.ones(n), 'valid'), 1e-3) * (y @ y)); q = cc / e; k = int(np.argmax(q)); out.append((float(q[k]), k / SR - len(r) * a / SR))
    return out, len(r) / SR
ok = bad = 0; last = -1; res = [('FILM SOUNDTRACK', *find(R / 'media/OPENING-PORTRAIT.mp4'))]; miss = []
for k in ['im_intro', 'im_arena', 'im_match', 'im_refill', 'im_double', 'im_misstap', 'im_missed', 'im_shot', 'im_shotdone', 'im_zero', 'im_tranca', 'im_beat', 'im_reserve', 'im_modes', 'im_finish', 'im_capicu', 'im_chiva', 'im_conquer', 'im_done']:
    f = R / f'media/voice/{k}-{L}.mp3'
    if f.is_file(): res.append((k, *find(f)))
    else: miss.append(k)
for k, o, n in res:
    m = min(q for q, _ in o); t = o[0][1]; whole = max(a for _, a in o) - min(a for _, a in o) < .25; good = m > .5 and whole and t > last; ok += good; bad += not good; last = t; print('PASS' if good else 'FAIL', f'{k:16s} heard at {t:6.1f}s, length {n:5.1f}s, match begin/middle/end', ' '.join(f'{q:.2f}' for q, _ in o), flush=True)
c = len(seen) == 18 and not early and end; ok += c; bad += not c; print('PASS' if c else 'FAIL', '18 stages, in order, waiting for the player; lesson end reached', len(seen), early, end); print('NOT RECORDED YET:', miss); print(ok, 'passed', bad, 'failed'); sys.exit(bool(bad))
