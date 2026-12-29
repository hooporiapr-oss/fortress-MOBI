"""derive.py <edominos> (site build) first. GRAND OPENING -> BRUNO's HOW TO PLAY -> GAME SELECTION -> THE ARENA, on the page as it would be published, with the browser's sound rules ON: one tap begins the ceremony and everything after it is heard. Chromium and WebKit (Safari's engine). BRUNO's recordings are simulated tones."""
import pathlib, re, subprocess, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[3] / 'dominoes'; O = pathlib.Path('/tmp/dj'); O.mkdir(exist_ok=True); subprocess.run('ffmpeg -v error -y -f lavfi -i sine=440:duration=0.7 -ac 1 /tmp/tone.mp3', shell=True, check=True); mp3 = open('/tmp/tone.mp3', 'rb').read(); ok = bad = 0
def check(c, m, i=''):
    global ok, bad; ok += bool(c); bad += not c; print(('PASS ' if c else 'FAIL ') + m, '' if c else i, flush=True)
def serve(r):
    p = r.request.url.split('hooporia.com')[1].split('?')[0]; f = R / (p.replace('/dominoes/', '') or 'index.html')
    if not p.startswith('/dominoes/') or not f.is_file(): return r.fulfill(status=404, body='')
    b = f.read_bytes(); t = {'html': 'text/html', 'mp4': 'video/mp4', 'jpg': 'image/jpeg', 'js': 'text/javascript', 'webp': 'image/webp'}[f.suffix[1:]]; g = r.request.headers.get('range'); m = g and re.match(r'bytes=(\d+)-(\d*)', g)
    if m: a = int(m[1]); z = int(m[2]) if m[2] else len(b) - 1; return r.fulfill(status=206, body=b[a:z + 1], headers={'content-type': t, 'accept-ranges': 'bytes', 'content-range': f'bytes {a}-{z}/{len(b)}'})
    r.fulfill(body=b, headers={'content-type': t, 'accept-ranges': 'bytes'})
SPY = "window.HEARD=[];new MutationObserver(()=>{}).observe(document,{childList:true});const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const e=this,s=(e.src||'').split('/').pop().split('#')[0].slice(0,60);const p=P.call(e);p&&p.then(()=>HEARD.push([s,!e.muted&&e.volume>0,!document.getElementById('start').hidden]),()=>HEARD.push([s,'refused']));return p}"
with sync_playwright() as p:
    B = [('chromium', p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=user-gesture-required']))]
    try: B.append(('webkit', p.webkit.launch()))
    except Exception as e: print('NOTE webkit not available here:', str(e).split('\n')[0][:120])
    for eng, b in B:
        for w, h, lg, how in ((390, 844, 'en', 'end'), (390, 664, 'es', 'skip'), (1440, 900, 'en', 'skip'), (844, 390, 'es', 'skip')):
            n = f'{eng} {w}x{h} {lg}'; m = w < 1000; c = b.new_context(viewport={'width': w, 'height': h}, has_touch=m, is_mobile=m, locale='es-PR' if lg == 'es' else 'en-US'); c.route('https://hooporia.com/**', serve); got = []; c.route('**/media/voice/*', lambda r: (got.append(r.request.url.split('/')[-1]), r.fulfill(body=mp3, headers={'content-type': 'audio/mpeg', 'accept-ranges': 'bytes'}))); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.add_init_script(SPY); g.goto('https://hooporia.com/dominoes/'); g.wait_for_timeout(900)
            s = g.evaluate('CEREMONY.state()'); check(s['on'] and s['cur'] == ('port' if h > w else 'land') and s['wait'], f'{n}: the ceremony fills the screen in the right edition and waits for one tap (sound rules)', s); g.screenshot(path=O / f'{eng}-{w}-{lg}-a.png')
            g.click('#goPlay'); g.wait_for_timeout(2200); s = g.evaluate('({...CEREMONY.state(),v:(v=>v&&{m:v.muted,p:v.paused,w:v.videoWidth})(document.querySelector("#go video")),sk:!document.getElementById("goSkip").hidden})'); check(s['live'] and s['t'] > .8 and s['v'] and not s['v']['m'] and not s['v']['p'] and s['sk'], f'{n}: the film plays with its soundtrack; SKIP is there', s); g.screenshot(path=O / f'{eng}-{w}-{lg}-b.png')
            if how == 'skip': g.click('#goSkip')
            g.wait_for_function('TUT&&TUT.n>=0', timeout=20000); g.wait_for_timeout(1700); z = g.evaluate("({n:TUT.n,sel:!document.getElementById('start').hidden,on:document.getElementById('tutAudio').textContent,heard:HEARD,hear:!document.getElementById('tutHear').hidden,go:document.getElementById('go').hidden})")
            check(not z['sel'] and z['n'] == 0 and z['on'] == '🔊 ON', f'{n}: the fade opens on BRUNO, audio ON, never the game selection', z); br = [x for x in z['heard'] if x[0].startswith('im_')]; check(br and br[0][0] == f'im_intro-{lg}.mp3' and br[0][1] is True and not z['hear'], f'{n}: BRUNO is heard at once, with no second tap', z['heard']); g.screenshot(path=O / f'{eng}-{w}-{lg}-c.png')
            if how == 'end' or eng == 'webkit' and w == 390 and lg == 'es':
                TAP = "i=>{const s=document.getElementById('meHand').children[i];if(!s)return;const r=s.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1,isPrimary:true,button:0,pointerType:'touch'};s.dispatchEvent(new PointerEvent('pointerdown',o));s.dispatchEvent(new PointerEvent('pointerup',o))}"
                g.evaluate('window.tapAt=' + TAP); seen = []; early = 0
                for _ in range(1500):
                    st = g.evaluate("TUT?[TSTEPS[TUT.n].k,document.getElementById('tutNext').disabled,TSTEPS[TUT.n].only===undefined?-1:TSTEPS[TUT.n].only,locked(),TSRC.split('/').pop(),!!TSTEPS[TUT.n].on]:null")
                    if not st: break
                    if st[0] not in seen: seen.append(st[0]); held = 0
                    held += 1
                    if st[0] in ('im_finish', 'im_conquer'): g.evaluate("(()=>{if(!G||G.over||locked()||G.stalling)return;if(G.imp){const i=G.hand.findIndex(Boolean);if(i>=0&&impOk(G.hand[i],elapsed()))tapAt(i);return}const i=G.hand.findIndex(c=>c&&playable(c).length);if(i>=0)tapAt(i)})()")
                    elif st[2] >= 0 and not st[3]:
                        if held < 8: early += not st[1]                                      # NEXT stays closed until the player plays
                        elif held < 400: g.evaluate(f'tapAt({st[2]})')
                    elif not st[1]: g.evaluate("document.getElementById('tutNext').click()")
                    g.wait_for_timeout(110)
                g.wait_for_selector('#tutEnd', timeout=15000); g.wait_for_timeout(900); H = [x[0] for x in g.evaluate('HEARD') if x[1] is True]; want = [k.lower() + f'-{lg}.mp3' for k in g.evaluate('TSTEPS.map(s=>s.k)')] + [f'im_done-{lg}.mp3']
                check(len(seen) == 18 and not early, f'{n}: 18 stages; the lesson waits wherever the player must act', [seen, early]); check([x for x in H if x.startswith('im_')][:0] == [] and all(x in H for x in want), f'{n}: every stage and the closing words are heard, each with its own recording', [x for x in want if x not in H]); check(sorted(H.index(x) for x in want) == [H.index(x) for x in want], f'{n}: the voice follows the lesson in order')
                g.click('#teHome')
            else:
                g.click('#tutAudio'); check(g.inner_text('#tutAudio') == '🔇 OFF' and g.evaluate('TA.paused'), f'{n}: the audio control silences BRUNO'); g.click('#tutAudio'); g.wait_for_timeout(500); check(g.inner_text('#tutAudio') == '🔊 ON', f'{n}: and brings him back')
                g.click('#tutLang'); g.wait_for_timeout(900); o = 'en' if lg == 'es' else 'es'; check(g.evaluate('HEARD').pop()[0] == f'im_intro-{o}.mp3' and g.evaluate('TUT.n') == 0, f'{n}: BRUNO starts again in the other language', g.evaluate('HEARD')); g.click('#tutHome')
            g.wait_for_timeout(300); check(g.is_visible('#start'), f'{n}: then the game selection'); g.evaluate("document.getElementById('practiceBtn').click()"); g.wait_for_selector('.jgb'); check('JOURNEY' in g.inner_text('.jg') or 'VIAJE' in g.inner_text('.jg'), f'{n}: then THE LEGENDARY JOURNEY'); g.click('.jgb'); g.wait_for_function('G&&!G.stalling&&G.t0>0', timeout=9000); check(True, f'{n}: then the arena'); check(not er, f'{n}: no errors', er); g.reload(); g.wait_for_timeout(500); check(g.is_visible('#start') and not g.evaluate('CEREMONY.state().on') and g.is_visible('#goAgain'), f'{n}: the same visit does not repeat the ceremony; it can be watched again'); c.close()
print(ok, 'passed', bad, 'failed'); sys.exit(bool(bad))
