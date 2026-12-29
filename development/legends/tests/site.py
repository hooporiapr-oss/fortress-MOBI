"""sh publish-public.sh first. The complete website as it would be published: gallery, viewer, Back button, pass, homepage invitation. The payment service is simulated; nothing is charged."""
import json, pathlib, sys, threading, http.server, functools, datetime
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[3] / 'public'; O = pathlib.Path('/tmp/lgs'); O.mkdir(exist_ok=True); ok = bad = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(R))); threading.Thread(target=S.serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{S.server_port}/'
def check(c, m, i=''):
    global ok, bad; ok += bool(c); bad += not c; print(('PASS ' if c else 'FAIL ') + m, '' if c else i, flush=True)
END = (datetime.datetime.utcnow() + datetime.timedelta(days=90)).isoformat() + 'Z'; sent = []
def api(r):
    b = json.loads(r.request.post_data or '{}'); w = r.request.url.split('/')[-1]; sent.append((w, b)); A = {'entitlements': ['arena'], 'access': {'arena': END}, 'expired': {}}
    j = {'checkout': {'url': B + 'legends/?store_paid=cs_test_abc'}, 'claim': {**A, 'paid': True, 'code': 'HPL-AAAA-BBBB-CCCC', 'expires': END}, 'restore': {**A, 'valid': b.get('codes', [])}}[w]; r.fulfill(json=j)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def ctx(w, h, l, **k):
        m = w < 1000; c = b.new_context(viewport={'width': w, 'height': h}, has_touch=m, is_mobile=m, device_scale_factor=2 if m else 1, locale='es-PR' if l == 'es' else 'en-US', **k); c.route('**/functions/v1/**', api); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.on('response', lambda r: r.status >= 400 and g.er.append(r.url)); return c, g
    for w, h in ((320, 568), (375, 553), (390, 664), (390, 844), (430, 932), (768, 1024), (844, 390), (1440, 900), (1920, 1080)):
        for l in ('en', 'es'):
            c, g = ctx(w, h, l); g.goto(B + 'legends/'); g.wait_for_timeout(1400)
            o = g.evaluate("[document.documentElement.scrollWidth-innerWidth,...['.two .cta','.two .alt','#lang2'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth&&r.left>=0}),(()=>{const h=document.querySelector('.ht').getBoundingClientRect(),v=[...document.querySelectorAll('.stage button')].filter(b=>getComputedStyle(b).opacity>.2).map(b=>b.getBoundingClientRect());return v.every(r=>r.left>=h.right-2||r.bottom<=h.top+2)})()]")
            check(o[0] <= 0 and all(o[1:]), f'{w}x{h} {l}: opening fits, both invitations visible, no card covers a word', o); g.screenshot(path=O / f'hero-{w}x{h}-{l}.png')
            t = g.evaluate("(()=>{const x=[...document.querySelectorAll('#land h1,#land h2,#land p,#land .cta,#land .alt,#land .pz')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline');return x.map(e=>e.className+e.textContent.slice(0,30))})()"); check(not t, f'{w}x{h} {l}: no text cut', t)
            g.evaluate("location.hash='KD'"); g.wait_for_timeout(700); v = g.evaluate("(()=>{const r=document.querySelectorAll('.fr')[38].getBoundingClientRect(),c=document.querySelector('.vc').getBoundingClientRect(),q=r.width/r.height;return [r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,Math.abs(q-5/7)<.01,Math.max(r.width/innerWidth,r.height/innerHeight),innerWidth>innerHeight||c.top>=r.bottom-2]})()"); check(v[0] and v[1] and v[2] > .75 and v[3], f'{w}x{h} {l}: masterpiece full screen, whole, true proportions ({v[2]:.0%})', v); g.screenshot(path=O / f'view-{w}x{h}-{l}.png')
            check(not g.er, f'{w}x{h} {l}: no errors', g.er); c.close()
    c, g = ctx(390, 844, 'en'); g.goto(B + 'legends/')
    d = g.evaluate("[...document.querySelectorAll('.col4')].map(s=>[s.id,[...s.querySelectorAll('[data-v]')].map(b=>b.dataset.v)])"); check([x[0] for x in d] == ['celestial', 'crimson', 'sapphire', 'emerald'] and all(len(set(x[1])) == 13 and len({i[-1] for i in x[1]}) == 1 for x in d), 'four collections of 13, 52 different cards')
    z = g.evaluate("Promise.all(ALL.flatMap(c=>[FULL,THUMB,IMG].map(m=>new Promise(r=>{const i=new Image();i.onload=()=>r([c.id,i.naturalWidth,i.naturalHeight]);i.onerror=()=>r([c.id,0,0]);i.src=m[c.id]}))))"); check(len(z) == 156 and {(x[1], x[2]) for x in z} == {(1060, 1484), (320, 448), (480, 672)}, 'all 52 masterpieces load in all three sizes; full screen uses the original 1060 x 1484', [x for x in z if not x[1]])
    g.locator('[data-v="AS"]').click(); g.wait_for_timeout(500); cdp = c.new_cdp_session(g)
    seen = [g.inner_text('#vn1')]
    for k in range(3): cdp.send('Input.synthesizeScrollGesture', {'x': 300, 'y': 400, 'xDistance': -260, 'yDistance': 0, 'speed': 1600}); g.wait_for_timeout(700); seen.append(g.inner_text('#vn1'))
    check(seen == ['Ace of spades', '2 of spades', '3 of spades', '4 of spades'], 'swipe moves one masterpiece at a time', seen)
    g.locator('#vs button').nth(3).click(); g.wait_for_timeout(300); check(g.inner_text('#vn1') == 'Ace of clubs' and 'Emerald' in g.inner_text('#vn2'), 'suit symbols jump to a collection')
    check(g.evaluate("document.querySelectorAll('.fr img').length") <= 14, 'only nearby cards are kept in memory')
    g.go_back(); g.wait_for_timeout(400); check(g.evaluate("$('view').hidden&&location.pathname==='/legends/'"), "the phone's Back button closes the card and stays in LEGENDS")
    walk = g.evaluate("(async()=>{openCard(0);const s=[];for(let i=0;i<52;i++){jump(i);await new Promise(r=>setTimeout(r,150));s.push(ALL[vi].id)}leave();return new Set(s).size})()"); check(walk == 52, 'every one of the 52 opens in the viewer', walk)
    # the pass
    g.goto(B + 'legends/'); g.evaluate("localStorage.clear()"); g.locator('.hero [data-arena]').click(); g.wait_for_timeout(300); check('1.99' in g.inner_text('#go') and 'No automatic renewal' in g.inner_text('#passLine'), 'arena without a pass: $1.99, 90 days, one payment, stated before buying')
    g.click('#go'); g.wait_for_timeout(500); check(g.evaluate("$('game').hidden") and g.locator('.gs-b').count() == 1 and g.inner_text('.gs-b b') == '$1.99', 'no game starts without a pass; one offer only'); s = g.inner_text('.gs-card'); check('PRISM' not in s and 'TRILOGY' not in s.upper(), 'the LEGENDS offer never mentions the trilogy')
    g.keyboard.press('Escape'); g.locator('.gs-x').click(); g.wait_for_timeout(500); g.click('#howBtn'); check(g.is_visible('#how'), 'HOW TO PLAY is free'); [g.click('#hn') for _ in range(7)]; g.wait_for_timeout(500); check(g.locator('.gs-ov').count() == 1 and g.evaluate("$('game').hidden"), 'after the lesson, the pass is offered')
    sent.clear(); g.locator('.gs-b').click(); g.wait_for_selector('.gs-code'); q = [x for x in sent if x[0] == 'checkout'][0][1]; check(q['sku'] == 'legends-arena-90' and q['brand'] == 'legends' and q['return_url'].endswith('/legends/'), 'checkout asks only for the LEGENDS pass', q); check(g.evaluate("document.documentElement.classList.contains('arena')&&!location.search") and 'HPL-' in g.inner_text('.gs-code'), 'back from payment: in the arena, unlocked, with the restore code'); g.screenshot(path=O / 'paid.png')
    g.locator('.gs-cta').click(); g.wait_for_timeout(500); check(g.inner_text('#go') == 'PLAY' and 'Access until' in g.inner_text('#passLine'), 'PLAY, with the end date shown'); g.screenshot(path=O / 'arena-paid.png'); g.click('#go'); g.wait_for_timeout(600); check(g.is_visible('#game'), 'the game starts')
    g.goto(B + 'legends/'); g.locator('.hero [data-arena]').click(); g.wait_for_timeout(300); check(g.inner_text('#go') == 'PLAY', 'the pass is remembered on the next visit'); g.click('#go'); g.wait_for_timeout(400)
    g.go_back(); g.wait_for_timeout(500); check(g.evaluate("$('game').hidden&&G.over&&!document.documentElement.classList.contains('arena')"), 'Back during a game leaves it cleanly')
    check(g.evaluate("localStorage.getItem('gostar-store:hooporia:live')") is None, "the trilogy's own access is never touched"); g.goto(B + 'home.html'); g.wait_for_timeout(700); check(g.evaluate("GostarStore.entitlements().length===0&&!!document.querySelector('#shop [data-sku=\"hooporia-trilogy-90\"]')"), 'with a LEGENDS pass the trilogy is still offered on its own')
    g.goto(B + 'legends/'); g.evaluate("(()=>{const k='gostar-store:legends:live',s=JSON.parse(localStorage[k]);s.exp.arena=new Date(Date.now()-1000).toISOString();s.codes=[];localStorage[k]=JSON.stringify(s)})()"); g.goto(B + 'legends/#arena'); g.reload(); g.wait_for_timeout(400); check('1.99' in g.inner_text('#go'), 'after 90 days the arena asks for a new pass'); c.close()
    # homepage, terms
    for w, h in ((320, 568), (390, 844), (844, 390), (1440, 900)):
        for l in ('en', 'es'):
            c, g = ctx(w, h, l, reduced_motion='reduce'); 
            for u in ('home.html', 'cinematic/index.html'):
                g.goto(B + u + '#legends'); g.wait_for_timeout(700); x = g.evaluate("(()=>{const s=document.querySelector('#legends');return [document.documentElement.scrollWidth-innerWidth,[...s.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth),[...s.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),document.querySelector('.lgnew').offsetWidth<=innerWidth,[...document.querySelectorAll('section')].map(s=>s.id).join()]})()"); check(x[0] <= 0 and x[1] and '/legends/' in x[2] and '/legends/#arena' in x[2] and x[3] and x[4] == 'home,w1,w2,w3,trailer,buy,legends,credits' and not g.er, f'{u} {w}x{h} {l}: invitation shown, trilogy sections unchanged', [x, g.er])
                if u == 'home.html': g.screenshot(path=O / f'home-legends-{w}-{l}.png'); g.evaluate("scrollTo({top:0,behavior:'instant'})"); g.wait_for_timeout(300); g.screenshot(path=O / f'home-top-{w}-{l}.png')
            c.close()
    c, g = ctx(390, 844, 'en'); g.goto(B + 'legends/terms.html'); t = g.inner_text('body'); check('LEGENDS' in t and 'THE GALLERY is free' in t and '90 days' in t and not g.er, 'terms of sale describe the LEGENDS pass', g.er)
    b.close()
print(ok, 'passed', bad, 'failed'); sys.exit(bool(bad))
