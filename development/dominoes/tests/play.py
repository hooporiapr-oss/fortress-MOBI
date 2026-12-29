"""derive.py <edominos> eval first. HOOPORIA basketball dominoes in a real browser: basketballs, complete games at the three speeds, penalties, THE FINAL SHOT, BRUNO's whole lesson in both languages, the written rules, every screen size, and nothing live."""
import asyncio, pathlib, re, sys
from playwright.async_api import async_playwright
P = 'file:///tmp/dominoes-eval/index.html?opening=0'; O = pathlib.Path('/tmp/dd'); O.mkdir(exist_ok=True); ok = bad = 0
def check(c, m, i=''):
    global ok, bad; ok += bool(c); bad += not c; print(('PASS ' if c else 'FAIL ') + m, '' if c else i, flush=True)
BOT = """async()=>{const rs=t=>new Promise(r=>setTimeout(r,t));const S={swaps:0,maxCh:0,seen:new Set(),caps:0};while(G&&!G.over){await rs(25);if(!G||G.over)break;if(G.stalling||G.paused||locked())continue;if(G.imp){const i=G.hand.findIndex(Boolean);if(i>=0&&impOk(G.hand[i],elapsed())){tapAt(i);S.caps++}continue}
 G.hand.forEach(c=>c&&S.seen.add(c.id));const i=G.hand.findIndex(c=>c&&playable(c).length);if(i>=0){const c=G.hand[i],k=playable(c)[0],v=pileTop(k).v,o=c.a===v?c.b:c.a;const n=G.plays;tapAt(i);for(let w=0;w<12&&G.plays===n;w++)await rs(8);if(G.plays===n+1&&!G.imp&&!G.over&&!G.stalling){S.ck=(S.ck||0)+1;if(pileTop(k).v!==o)S.wrong=(S.wrong||0)+1}await rs(40)}}return {ck:S.ck||0,caps:S.caps,wrong:S.wrong||0,seen:S.seen.size,plays:G.plays,miss:G.miss}}"""
TAP = "window.tapAt=i=>{const s=document.getElementById('meHand').children[i];if(!s)return;const r=s.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,o={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,isPrimary:true,button:0,pointerType:'touch'};s.dispatchEvent(new PointerEvent('pointerdown',o));s.dispatchEvent(new PointerEvent('pointerup',o))}"
async def page(b, vp, lg='en', touch=True):
    c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=touch, is_mobile=touch, device_scale_factor=2 if touch else 1); p = await c.new_page(); p.er = []; p.net = []; p.on('pageerror', lambda e: p.er.append(str(e))); p.on('request', lambda r: r.url.startswith('http') and p.net.append(r.url)); await p.add_init_script(f"if(!localStorage.getItem('rp-lang'))localStorage.setItem('rp-lang','{lg}')"); await p.goto(P); await p.evaluate('document.documentElement.requestFullscreen=undefined'); await p.evaluate(TAP); return p
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        p = await page(b, (390, 844)); src = pathlib.Path('/tmp/dominoes-eval/index.html').read_text()
        d = await p.evaluate("(()=>{const D=DOMINOES.map(d=>domCard(d.id)),T=[0,1,2,3,4,5,6].map(n=>domCard('t'+n));return {n:new Set(D).size,t:new Set(T).size,pic:[...D,...T].every(u=>u.startsWith('data:image/webp')),ready:LEGEND_READY.every(i=>i.complete&&i.naturalWidth>=300),names:DOMINOES.every(d=>d.id==='d'+d.a+d.b)}})()")
        check(d == {'n': 28, 't': 7, 'pic': True, 'ready': True, 'names': True}, '28 dominoes and 7 center basketballs, all with the LEGEND BASKETBALL, all ready before play (make.py proves the artwork behind every number is the same)', d); check('url(#bb)' not in src and '#f0822b' not in src, 'nothing of the earlier basketball remains')
        check(not re.search(r'getUserMedia|SpeechRecognition|speechSynthesis|MediaRecorder|ask bruno', src, re.I), 'no live conversation, microphone or AI anywhere in the page')
        rule = await p.evaluate("(()=>{const T=n=>({v:n});let w=0;for(const c of DOMINOES)for(let n=0;n<7;n++)if(domFits(c,T(n))!==(c.a===n||c.b===n))w++;return w})()"); check(rule == 0, 'matching rule: the same number, on either basketball'); await p.context.close()
        for vp in ((320, 568), (375, 553), (390, 664), (390, 844), (430, 932), (768, 1024), (844, 390), (1440, 900), (1920, 1080)):
            for lg in ('en', 'es'):
                p = await page(b, vp, lg, vp[0] < 1000); await p.wait_for_timeout(150); w = await p.evaluate("[document.querySelector('#start').scrollWidth-innerWidth,...[...document.querySelectorAll('#start .go,#start .logo,#start .tag')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1||e.scrollWidth>e.clientWidth+2)}).map(e=>e.id||e.className)]"); check(w[0] <= 0 and len(w) == 1, f'{vp} {lg}: opening fits', w)
                await p.evaluate("document.getElementById('practiceBtn').click()"); await p.wait_for_function('G&&!G.stalling&&G.t0>0', timeout=9000)
                r = await p.evaluate("(()=>{const q=s=>[...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]});const a=[...q('#meHand .slot'),...q('.pile')];let o=0;for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)if(a[i][0]<a[j][2]-1&&a[j][0]<a[i][2]-1&&a[i][1]<a[j][3]-1&&a[j][1]<a[i][3]-1)o++;return [a.length,o,a.every(r=>r[0]>=0&&r[1]>=0&&r[2]<=innerWidth&&r[3]<=innerHeight),Math.round(a[0][2]-a[0][0])]})()"); check(r[0] == 11 and r[1] == 0 and r[2], f'{vp} {lg}: nine dominoes and two central basketballs, nothing cut or covered (domino {r[3]} px)', r)
                if lg == 'en': await p.wait_for_timeout(300); await p.screenshot(path=O / f'play-{vp[0]}x{vp[1]}.png')
                check(not p.er and not p.net, f'{vp} {lg}: no errors, nothing contacted', [p.er, p.net]); await p.context.close()
        p = await page(b, (390, 844))
        for bpm in (60, 90, 120):
            await p.evaluate(f"document.getElementById('menuBtn').click();document.querySelector('[data-b=\"{bpm}\"]').click();document.getElementById('practiceBtn').click()"); await p.wait_for_function('G&&!G.stalling&&G.t0>0&&!G.over', timeout=9000)
            if bpm == 60:
                for want in (3, 4, 5):
                    await p.wait_for_function('!locked()&&!G.stalling'); x = await p.evaluate("(()=>{const now=elapsed(),i=G.hand.findIndex((c,i)=>c&&!playable(c).length);if(i<0)return null;tapAt(i);return [Math.round((G.lock-elapsed())/1000),G.miss]})()"); check(x and x[0] == want, f'wrong basketball: MISSED!, {want} seconds', x)
                await p.wait_for_timeout(200); await p.screenshot(path=O / 'missed.png')
            t0 = await p.evaluate('[G.sub.k,elapsed()]'); await p.wait_for_timeout(3000); t1 = await p.evaluate('[G.sub.k,elapsed()]'); check(abs((t1[0] - t0[0]) - (t1[1] - t0[1]) * bpm / 60000) <= 1.1, f'{bpm} BPM: one domino per beat', [t0, t1])
            z = await p.evaluate(BOT); await p.wait_for_function("!document.getElementById('results').hidden", timeout=15000); pb = await p.evaluate(f"MPB.get('practice',{bpm})"); check(z['wrong'] == 0 and z['ck'] > 15 and z['caps'] >= 1 and pb, f'{bpm} BPM: complete game, the other basketball always becomes the target, THE FINAL SHOT ends in ¡CAPICÚ!, MY PERSONAL BEST™ kept', [z, pb])
        await p.wait_for_timeout(600); await p.screenshot(path=O / 'result.png'); await p.context.close()
        for lg in ('en', 'es'):
            p = await page(b, (390, 664), lg); await p.click('#howBtn'); await p.click('#hmEn' if lg == 'en' else '#hmEs'); seen = []; await p.wait_for_function('TUT&&TUT.n===0'); shot = {'im_intro', 'im_match', 'im_beat', 'im_capicu'}
            for _ in range(1200):
                st = await p.evaluate("TUT?[TSTEPS[TUT.n].k,document.getElementById('tutTxt').innerText,document.getElementById('tutNext').disabled,TSTEPS[TUT.n].only===undefined?-1:TSTEPS[TUT.n].only,locked()]:null")
                if not st: break
                if st[0] not in [x[0] for x in seen]:
                    seen.append(st[:2]); f = await p.evaluate("(()=>{const r=document.getElementById('tutBox').getBoundingClientRect(),b=document.getElementById('tutTxt').getBoundingClientRect(),h=Math.min(...[...document.querySelectorAll('#meHand .slot')].map(e=>e.getBoundingClientRect().top));return r.right<=innerWidth&&b.bottom<=r.bottom+1&&r.bottom<=h+2})()"); check(f, f'lesson {lg} {st[0]}: text fits and covers no domino')
                    if st[0] in shot: await p.wait_for_timeout(250); await p.screenshot(path=O / f'lesson-{lg}-{st[0]}.png')
                if st[0] in ('im_finish', 'im_conquer') : await p.evaluate("(()=>{if(!G||G.over||locked()||G.stalling)return;if(G.imp){const i=G.hand.findIndex(Boolean);if(i>=0&&impOk(G.hand[i],elapsed()))tapAt(i);return}const i=G.hand.findIndex(c=>c&&playable(c).length);if(i>=0)tapAt(i)})()")
                elif st[3] >= 0 and not st[4]: await p.evaluate(f"tapAt({st[3]})")
                elif not st[2]: await p.evaluate("document.getElementById('tutNext').click()")
                await p.wait_for_timeout(120)
            await p.wait_for_selector('#tutEnd', timeout=15000); await p.screenshot(path=O / f'lesson-{lg}-end.png'); txt = ' '.join(x[1] for x in seen)
            check(len(seen) == 18, f"BRUNO's complete lesson {lg}: all 18 screens, played on the real arena", [x[0] for x in seen]); check(re.search('basketball' if lg == 'en' else 'bal(ón|ones)', txt) and not re.search(r'eDOMINOS|emerald|esmeralda|\bextremo|either end|other end|both ends', txt), f'lesson {lg}: basketballs in every example, no traditional tile'); check(not p.er and not p.net, f'lesson {lg}: no errors, nothing contacted', [p.er, p.net]); await p.context.close()
        await b.close(); print(ok, 'passed', bad, 'failed'); sys.exit(bool(bad))
asyncio.run(main())
