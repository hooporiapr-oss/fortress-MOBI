"""xvfb-run -a python3 tests/webkit.py : the sound handoff in WebKit, Safari's engine. One real click begins the ceremony; the film is heard, then BRUNO, with no second click. (BRUNO's recordings are simulated tones served locally.)"""
import functools, http.server, json, pathlib, re, shutil, subprocess, sys, threading, time
from selenium import webdriver
from selenium.webdriver.common.by import By
R = pathlib.Path(__file__).resolve().parents[3] / 'dominoes'; T = pathlib.Path('/tmp/wk'); shutil.rmtree(T, ignore_errors=True); shutil.copytree(R, T / 'dominoes'); f = T / 'dominoes/index.html'; f.write_text(f.read_text().replace('media/voice/', '/v/')); subprocess.run('ffmpeg -v error -y -f lavfi -i sine=440:duration=1.2 -ac 1 /tmp/tone.mp3', shell=True, check=True); got = []
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        p = self.path.split('?')[0]
        if p.startswith('/v/'): got.append(p.split('/')[-1]); b = open('/tmp/tone.mp3', 'rb').read(); t = 'audio/mpeg'
        else:
            q = T / p.strip('/'); q = q / 'index.html' if q.is_dir() else q
            if not q.is_file(): self.send_response(404); self.end_headers(); return
            b = q.read_bytes(); t = {'.html': 'text/html', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.js': 'text/javascript'}.get(q.suffix, 'text/plain')
        m = re.match(r'bytes=(\d+)-(\d*)', self.headers.get('Range') or ''); a, z = (int(m[1]), min(int(m[2]) if m[2] else len(b) - 1, len(b) - 1)) if m else (0, len(b) - 1)
        self.send_response(206 if m else 200); self.send_header('Content-Type', t); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Length', str(z - a + 1)); m and self.send_header('Content-Range', f'bytes {a}-{z}/{len(b)}'); self.end_headers()
        try: self.wfile.write(b[a:z + 1])
        except OSError: pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=S.serve_forever, daemon=True).start()
import glob; o = webdriver.WebKitGTKOptions(); o.binary_location = glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]; o.add_argument('--automation'); d = webdriver.WebKitGTK(options=o, service=webdriver.WebKitGTKService(executable_path='/usr/bin/WebKitWebDriver')); ok = bad = 0
def check(c, m, i=''):
    global ok, bad; ok += bool(c); bad += not c; print(('PASS ' if c else 'FAIL ') + m, '' if c else i, flush=True)
J = lambda s: d.execute_script('return ' + s)
def wait(s, t): 
    e = time.time() + t
    while time.time() < e:
        if J(s): return True
        time.sleep(.1)
try:
    print(d.capabilities.get('browserName'), d.capabilities.get('browserVersion'))
    for skip in (True, False):
        d.set_window_size(500, 900); d.get(f'http://127.0.0.1:{S.server_port}/dominoes/'); d.execute_script('localStorage.clear();sessionStorage.clear()'); got.clear(); d.refresh(); time.sleep(2); s = J('CEREMONY.state()'); check(s['on'] and s['cur'] == 'port', 'the ceremony opens in the portrait edition', s); print('   waits for a tap:', s['wait'])
        if s['wait']: d.find_element(By.ID, 'goPlay').click()
        check(wait("(v=>v&&!v.muted&&!v.paused&&v.currentTime>1)(document.querySelector('#go video'))", 10), 'the film plays, sound on', J('CEREMONY.state()')); wait("!document.getElementById('goSkip').hidden", 4)
        if skip: d.find_element(By.ID, 'goSkip').click()
        check(wait("!!TUT&&!TA.paused&&!TA.muted&&TA.currentTime>.15&&/im_intro-(en|es)/.test(TA.src)", 22), 'BRUNO is speaking after the fade, with no second tap' + (' (SKIP)' if skip else ' (film to its end)'), J("[TA.paused,TA.muted,TA.currentTime,TA.src,!!TUT,document.getElementById('tutHear').hidden]")); check(J("document.getElementById('start').hidden&&document.getElementById('tutHear').hidden&&document.getElementById('tutAudio').textContent==='🔊 ON'"), 'audio ON, no HEAR button needed, no game selection in between')
        check(wait("!document.getElementById('tutNext').disabled", 6), 'NEXT appears when he has finished'); d.find_element(By.ID, 'tutNext').click(); check(wait("/im_arena/.test(TA.src)&&!TA.paused", 4), 'and the next stage speaks')
finally: d.quit()
print(ok, 'passed', bad, 'failed'); sys.exit(bool(bad))
