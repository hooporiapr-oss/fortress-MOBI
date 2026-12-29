"""The release homepage, really played: live_home.py <root>"""
import sys,json,time,pathlib,threading,http.server,functools
sys.argv=[sys.argv[0]]+sys.argv[1:]; R=pathlib.Path(sys.argv[1]); OK=[]
def check(c,n,i=''): OK.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n+('' if c else '  '+str(i)[:500]),flush=True)
import importlib.util,re
HITS=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def translate_path(s,p):
        q=super().translate_path(p); return str(R/'home.html') if p.split('?')[0].split('#')[0]=='/' else q
    def do_GET(s):   # byte ranges, as the real host serves films
        f = pathlib.Path(s.translate_path(s.path)); HITS.append(s.path); m = re.match(r'bytes=(\d+)-(\d*)', s.headers.get('Range', ''))
        if not m or not f.is_file(): return super().do_GET()
        n = f.stat().st_size; a = int(m[1]); b = min(int(m[2] or n - 1), n - 1); s.send_response(206); s.send_header('Content-Type', s.guess_type(str(f))); s.send_header('Accept-Ranges', 'bytes'); s.send_header('Content-Range', f'bytes {a}-{b}/{n}'); s.send_header('Content-Length', str(b - a + 1)); s.end_headers()
        with open(f, 'rb') as q:
            q.seek(a); left = b - a + 1
            try:
                while left > 0: d = q.read(min(65536, left)); left -= len(d); s.wfile.write(d)
            except OSError: pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R))); threading.Thread(target=S.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{S.server_port}'
from playwright.sync_api import sync_playwright
V="(v=>({t:v.currentTime,p:v.paused,m:v.muted,v:v.volume,d:v.duration,s:v.currentSrc.split('/').pop(),w:v.videoWidth,h:v.videoHeight}))(document.getElementById('lfV'))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,l,sh in((390,844,'en','portrait'),(390,664,'es','portrait'),(844,390,'es','landscape'),(1440,900,'en','landscape'),(820,1180,'en','portrait'),(320,568,'es','portrait')):
        n=f'{w}x{h} {l}'; c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900,locale='es-PR' if l=='es' else 'en-US'); g=c.new_page(); er=[]; g.on('pageerror',lambda x:er.append(str(x))); bad=[]; g.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None); g.add_init_script("sessionStorage.setItem('hooporia-entered','1')"); g.goto(U+'/'); g.wait_for_timeout(3200); g.screenshot(path=f'/tmp/col/rel-{w}-{l}-top.png')
        x=g.evaluate('document.body.innerText'); X=' '.join(x.upper().split())
        check(not re.search('DOMINO|BRUNO',X),f'{n}: nothing unfinished on the page'); check('$1.99' in X and ('THE COMPLETE TRILOGY' if l=='en' else 'LA TRILOGÍA COMPLETA') in X and ('THREE EXTRAORDINARY GAMES' if l=='en' else 'TRES JUEGOS EXTRAORDINARIOS') in X,f'{n}: the live offer is unchanged')
        W=['52 LEGENDS. FOUR KINGDOMS. ONE UNIVERSE.','A NEW LEGEND EVERY FRIDAY.','WORLD PREMIERE — JANUARY 8, 2027','WATCH THE FILM','EXPLORE THE GALLERY'] if l=='en' else ['52 LEYENDAS. CUATRO REINOS. UN UNIVERSO.','UNA NUEVA LEYENDA CADA VIERNES.','ESTRENO MUNDIAL — 8 DE ENERO DE 2027','VER LA PELÍCULA','EXPLORAR LA GALERÍA']; check(all(q in X for q in W),f'{n}: the premiere announcement and the two invitations',[q for q in W if q not in X])
        check(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),f'{n}: fits'); g.evaluate("document.getElementById('discover').scrollIntoView()"); g.wait_for_timeout(2200); g.screenshot(path=f'/tmp/col/rel-{w}-{l}-disc.png'); check(g.evaluate("(r=>r.width===document.documentElement.clientWidth&&r.height>innerHeight*.45)(document.querySelector('#discover .lens').getBoundingClientRect())"),f'{n}: full width, cinematic')
        g.click('#lgWatch'); g.wait_for_timeout(3500); v=g.evaluate(V); check(v['t']>1 and not v['p'] and not v['m'] and v['v']==1 and v['s']==f'legends-{sh}-{l}.mp4' and 45<v['d']<46.5,f'{n}: one touch: {v["s"]}, sound on, {v["d"]:.2f} s',v)
        g.evaluate("document.getElementById('lfV').currentTime=44.3"); g.wait_for_url('**/legends/**',timeout=15000); g.wait_for_timeout(250); g.screenshot(path=f'/tmp/col/rel-{w}-{l}-into.png'); g.wait_for_timeout(1700); check(g.evaluate("document.getElementById('intro').className")=='' and g.evaluate("(y=>y>=0&&y<innerHeight/2)(document.getElementById('doors').getBoundingClientRect().top)"),f'{n}: it dissolves into the gallery',g.evaluate("[document.getElementById('intro').className,document.getElementById('doors').getBoundingClientRect().top]")); g.go_back(); g.wait_for_timeout(900); check(not g.is_visible('#legfilm'),f'{n}: back to the homepage, clean')
        g.click('#discover a.line'); g.wait_for_url('**/legends/**'); g.wait_for_timeout(700); check(not g.is_visible('#iE') and g.evaluate("(y=>y>=0&&y<innerHeight/2)(document.getElementById('doors').getBoundingClientRect().top)"),f'{n}: EXPLORE THE GALLERY opens the works directly'); check(not er and not [q for q in bad if 'favicon' not in q[1]],f'{n}: no errors',[er,bad]); c.close()
    g=b.new_context(viewport={'width':390,'height':844},has_touch=True).new_page(); g.goto(U+'/#discover'); g.wait_for_timeout(500); g.click('#lgWatch'); g.wait_for_timeout(3000); g.set_viewport_size({'width':844,'height':390}); g.wait_for_timeout(2000); v=g.evaluate(V); check('landscape' in v['s'] and v['t']>3 and not v['p'],'turned: the other edition, same second',v); g.click('#lfX'); check(not g.is_visible('#legfilm'),'close returns to the homepage')
    g.evaluate("document.getElementById('bigplay').click()"); g.wait_for_timeout(1500); check('hooporia-trailer-' in g.evaluate("document.getElementById('video').currentSrc"),'the trilogy trailer still plays'); g.evaluate("document.getElementById('tClose').click()"); check(g.evaluate("[...document.querySelectorAll('#w1 a.play,#w2 a.play,#w3 a.play,#w5 .row a')].map(a=>a.getAttribute('href')).join()")=='/cinematic/infinity/,/cinematic/prism/,/cinematic/pulse/,https://hooporia.mobi/,https://hooporia.mobi/four-leaderboard.html','every game opens where it always did'); b.close()
print(sum(OK),'passed',len(OK)-sum(OK),'failed')
