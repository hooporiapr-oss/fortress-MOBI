"""node development/legends/build.js eval first; the pass is taken as active here (shop.py checks the pass). Add "single" for the single-center version (build.js eval single). LEGENDS arena in a real browser: fixed positions, beats, plays, misses, renewal, pause, records, lesson, both languages, every screen size."""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
ONE = 'single' in sys.argv; K = 'hooporia-legends-single' if ONE else 'hooporia-legends'; LES = 8 if ONE else 7; P = f"file:///tmp/legends-eval{'-single' if ONE else ''}/index.html#arena"; OUT = pathlib.Path('/tmp/lg1' if ONE else '/tmp/lg'); OUT.mkdir(exist_ok=True); ok = bad = 0
def check(c, m, i=''):
    global ok, bad; ok += bool(c); bad += not c; print(('PASS ' if c else 'FAIL ') + m, '' if c else i)
def ring(r): c = r[9]; m = [((x[0] + x[2]) / 2, (x[1] + x[3]) / 2) for x in r[:9]]; return any(x < c[0] for x, y in m) and any(x > c[2] for x, y in m) and all((c[2] - c[0]) > 1.9 * (x[2] - x[0]) for x in r[:9])
async def page(b, vp, lg='en', touch=True, holder=True):
    c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=touch, is_mobile=touch, device_scale_factor=2, locale='es-PR' if lg == 'es' else 'en-US'); p = await c.new_page(); p.er = []; p.on('pageerror', lambda e: p.er.append(str(e))); await p.add_init_script("window.LEGENDS_TEST={};"); await p.goto(P); await p.evaluate('PASS.active=()=>true;shopWords()'); return p
LIVE = 'LEGENDS_TEST.G&&LEGENDS_TEST.G.live'
RECTS = "[...document.querySelectorAll('.pos,.ctr')].map(d=>{const r=d.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(x=>+x.toFixed(1))})"
BOT = """async()=>{const {E}=LEGENDS_TEST,g=()=>LEGENDS_TEST.G;while(!g().over){await new Promise(r=>setTimeout(r,60));const G=g();if(G.over||G.lock||G.stuck)continue;const c=LEGENDS_TEST.clock(),o=E.playableAt(G).filter(i=>c-G.changed[i]>270);if(o.length){const d=document.querySelectorAll('.pos')[o[0]];d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))}}return true}"""
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vp in ((320, 568), (375, 553), (390, 664), (390, 844), (430, 932), (844, 390), (768, 1024), (1440, 900), (1920, 919), (1920, 1080)):
            for lg in ('en', 'es'):
                p = await page(b, vp, lg, vp[0] < 1000); await p.wait_for_timeout(150)
                o = await p.evaluate("[document.documentElement.scrollWidth-innerWidth,document.querySelector('#home').scrollHeight-innerHeight,...['go','howBtn','lang','snd','toLand'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return +(r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth)})]")
                if vp in ((390, 664), (1440, 900), (320, 568)): await p.screenshot(path=OUT / f'home-{lg}-{vp[0]}.png')
                check(o[0] <= 0 and all(o[2:]), f'{vp} {lg}: home fits, every button visible', o)
                await p.wait_for_timeout(100); await p.screenshot(path=OUT / f'home-{lg}-{vp[0]}x{vp[1]}.png')
                await p.click('#go'); await p.wait_for_function(LIVE, timeout=9000); r = await p.evaluate(RECTS); a = r[:9]; W, H = vp
                over = [(i, j) for i in range(len(r)) for j in range(i) if r[i][0] < r[j][2] - .5 and r[j][0] < r[i][2] - .5 and r[i][1] < r[j][3] - .5 and r[j][1] < r[i][3] - .5]
                hud = await p.evaluate("[document.querySelector('.hud').getBoundingClientRect().bottom,document.querySelector('.foot').getBoundingClientRect().top]")
                check(not over and all(x[0] >= 0 and x[2] <= W and x[1] >= hud[0] - 1 and x[3] <= hud[1] + 1 for x in r) and len(r) == (10 if ONE else 11) and (ring(r) if ONE else len({x[1] for x in a[:4]}) == 1 and len({x[1] for x in a[4:]}) == 1 and a[0][1] < r[9][1] < a[4][1]), f'{vp} {lg}: {"nine cards around one center card" if ONE else "four above, five below, two center cards"}; nothing overlaps or is cut (card {a[0][2]-a[0][0]:.0f} px)', [over, r, hud])
                if vp in ((390, 664), (390, 844), (1440, 900), (844, 390), (320, 568)) and lg == 'en': await p.wait_for_timeout(700); await p.screenshot(path=OUT / f'arena-{vp[0]}x{vp[1]}.png')
                check(not p.er, f'{vp} {lg}: no errors', p.er); await p.context.close()
        p = await page(b, (390, 844)); 
        for bpm in (60, 90, 120):
            await p.evaluate("document.querySelector('#menu').click()"); await p.click(f'[data-b="{bpm}"]'); await p.click('#go'); await p.wait_for_function(LIVE, timeout=9000)
            before = await p.evaluate(RECTS); n0 = await p.evaluate('LEGENDS_TEST.G.beats'); await p.wait_for_timeout(3000); k = await p.evaluate('[LEGENDS_TEST.G.beats,Math.floor(LEGENDS_TEST.clock()/(60000/LEGENDS_TEST.G.bpm))]'); check(abs(k[0] - k[1]) <= 1 and abs(k[0] - n0 - 3 * bpm / 60) <= 1, f'{bpm} BPM: beats on the clock', k)
            check(await p.evaluate(RECTS) == before, f'{bpm} BPM: positions never move')
            # a wrong card: 3 s lock, then 4, then 5
            for want in (3, 4, 5, 5):
                await p.wait_for_function("!LEGENDS_TEST.G.lock&&!LEGENDS_TEST.G.stuck", timeout=9000)
                hit = await p.evaluate("""async()=>{const T=LEGENDS_TEST;for(;;){const c=T.clock(),i=T.G.table.findIndex((x,i)=>x&&!T.E.options(T.G,i).length&&c-T.G.changed[i]>300);if(i>=0&&!T.G.lock){const n=T.E.left(T.G);T.tap(i);return [Math.round((T.G.lock-c)/1000),n===T.E.left(T.G),document.getElementById('call').hidden]}await new Promise(r=>setTimeout(r,30))}}""")
                if bpm == 60: check(hit[0] == want and hit[1], f'wrong card: {want} seconds, no card leaves the table', hit)
                if bpm == 60 and want == 3: await p.wait_for_timeout(120); await p.screenshot(path=OUT / 'missed.png'); await p.evaluate("(()=>{const T=LEGENDS_TEST;T.n=T.E.left(T.G);T.G.table.forEach((c,i)=>T.tap(i))})()"); check(await p.evaluate("LEGENDS_TEST.n===LEGENDS_TEST.E.left(LEGENDS_TEST.G)&&LEGENDS_TEST.G.misses===1"), 'taps while stopped do nothing')
                if bpm != 60: break
            if bpm == 60:
                await p.click('#pauseBtn'); x = await p.evaluate("[LEGENDS_TEST.clock(),document.getElementById('pause').hidden]"); await p.wait_for_timeout(900); y = await p.evaluate("LEGENDS_TEST.clock()"); check(x[0] == y and not x[1], 'pause stops the clock and covers the cards'); await p.screenshot(path=OUT / 'pause.png'); await p.click('#resume')
            await p.wait_for_function("!LEGENDS_TEST.G.lock"); await p.evaluate(BOT); await p.wait_for_function("!document.getElementById('end').hidden"); await p.wait_for_timeout(200)
            z = await p.evaluate(f"[LEGENDS_TEST.G.plays,localStorage.getItem('{K}.best.{bpm}'),document.getElementById('res').textContent,document.getElementById('newPb').hidden,document.getElementById('cmp').textContent]"); check(z[0] == 50 and z[1] and z[3], f'{bpm} BPM: full deck played, first record kept', z)
        if ONE:
            await p.click('#again'); await p.wait_for_function(LIVE, timeout=9000)
            z = await p.evaluate("(async()=>{const T=LEGENDS_TEST,E=T.E;let n=0,low=9,table=9,c0=0,miss=0;while(!T.G.over){const G=T.G,p=E.playableAt(G);low=Math.min(low,p.length);table=Math.min(table,G.table.filter(Boolean).length);n++;const c=T.clock(),k=p.find(i=>c-G.changed[i]>270);if(k!==undefined&&!G.lock){const x=G.table[k];T.tap(k);if(G.center[0]!==x||document.getElementById('c0').dataset.id!==x.id)c0++;low=Math.min(low,E.playableAt(G).length);T.tap(k);miss=Math.max(miss,G.misses)}await new Promise(r=>setTimeout(r,20))}return [low,table,c0,miss,T.G.plays]})()"); check(z[0] >= 1 and z[1] == 9 and z[2] == 0 and z[3] == 0 and z[4] == 50, 'whole game: a match at every instant, nine cards always, the played card is the new center at once, a double tap is never punished', z)
        z = await p.evaluate("(()=>{const E=LEGENDS_TEST.E,D=i=>E.DECK.find(c=>c.id===i);return [E.fits(D('KH'),D('7H')),E.fits(D('JD'),D('7H')),...['S','H','D','C'].flatMap(s=>[E.fits(D('6'+s),D('7H')),E.fits(D('8'+s),D('7H'))])]})()"); check(not z[0] and not z[1] and all(z[2:]), 'on the page: suit or color alone rejected; any six or eight on a seven accepted', z)
        await p.screenshot(path=OUT / 'end-first.png')
        await p.evaluate(f"localStorage.setItem('{K}.best.120','999000')"); await p.click('#again'); await p.wait_for_function(LIVE, timeout=9000); await p.evaluate(BOT); await p.wait_for_function("!document.getElementById('end').hidden"); z = await p.evaluate("[document.getElementById('newPb').hidden,document.getElementById('cmp').textContent]"); check(not z[0] and 'faster' in z[1], 'NEW PERSONAL BEST with the margin', z); await p.wait_for_timeout(300); await p.screenshot(path=OUT / 'end-best.png')
        await p.evaluate(f"localStorage.setItem('{K}.best.120','1000')"); await p.click('#again'); await p.wait_for_function(LIVE, timeout=9000); await p.evaluate(BOT); await p.wait_for_function("!document.getElementById('end').hidden"); z = await p.evaluate(f"[document.getElementById('newPb').hidden,document.getElementById('cmp').textContent,localStorage.getItem('{K}.best.120')]"); check(z[0] and 'behind' in z[1] and z[2] == '1000', 'a slower game never replaces the record', z)
        for vp in ((390, 664), (320, 568), (844, 390), (1440, 900)):
            for lg in ('en', 'es'):
                p = await page(b, vp, lg); await p.click('#howBtn')
                for n in range(LES):
                    f = await p.evaluate("[document.querySelector('#how').scrollHeight-innerHeight,document.getElementById('how').scrollWidth-innerWidth]"); check(f[0] <= 0 and f[1] <= 0, f'lesson {n + 1} fits {vp} {lg}', f)
                    if vp == (390, 664): await p.wait_for_timeout(120); await p.screenshot(path=OUT / f'how-{lg}-{n + 1}.png')
                    q = await p.query_selector_all('#hc button')
                    if q and vp == (390, 664):
                        r = [await p.evaluate("(()=>{const b=document.querySelectorAll('#hc button')[%d];b.click();return document.getElementById('hf').textContent})()" % i) for i in range(3)]; check((lambda y: any(y) and not any(y[:y.index(True)]))([x in ('Correct!', '¡Correcto!') for x in r]) and await p.evaluate("document.querySelectorAll('#hc .yes').length") == 1, f'lesson {n + 1} {lg}: only the right card is accepted', r)
                    if n < LES - 1: await p.click('#hn')
                check(not p.er, f'lesson {vp} {lg}: no errors', p.er); await p.context.close()
        await b.close(); print(ok, 'passed', bad, 'failed'); sys.exit(bool(bad))
asyncio.run(main())
