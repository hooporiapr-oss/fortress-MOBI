import asyncio, json, os, shutil, random
from playwright.async_api import async_playwright
OUT='/home/claude/hx-video/raw'; B='http://127.0.0.1:4192'
REC=json.dumps({'recall':{'plays':6,'best':9},'recognition':{'plays':3,'best':7},'replay':{'plays':4,'best':11},'fortress':{'plays':2,'best':6}})
PRE=("sessionStorage.setItem('fortress-mobile-gate-pass','1');localStorage.setItem('rct-mobile-pass','1');"
     "localStorage.setItem('hooporia-player',JSON.stringify({name:'Astro 27',age:12,grade:'6',school:'',key:'promo'}));"
     "localStorage.setItem('hm-records-v1','"+REC+"');localStorage.setItem('cg-reset-codigo','PRUEBACODIGO4827');")
async def clip(p, name, page, secs, act):
    c=await p.chromium.launch(); ctx=await c.new_context(viewport={'width':432,'height':768},device_scale_factor=2.5,is_mobile=True,has_touch=True)
    await ctx.add_init_script(PRE); await ctx.add_init_script("Element.prototype.requestFullscreen=function(){return Promise.resolve()};try{screen.orientation.lock=function(){return Promise.resolve()}}catch(e){}"); await ctx.route('**/*supabase.co/**', lambda r: r.fulfill(json=True if 'bw_check' in r.request.url else []))
    pg=await ctx.new_page(); await pg.goto(B+'/'+page); await pg.wait_for_timeout(1200)
    d=f'{OUT}/{name}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    cdp=await ctx.new_cdp_session(pg); frames=[]; stop=[False]
    import base64, time
    async def grab():
        while not stop[0]:
            try:
                r=await cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':90,'optimizeForSpeed':True,'clip':{'x':0,'y':0,'width':432,'height':768,'scale':1.75}})
                fn=f'{d}/{len(frames):05d}.jpg'; open(fn,'wb').write(base64.b64decode(r['data'])); frames.append((fn,time.time()))
            except Exception: await asyncio.sleep(.02)
    task=asyncio.ensure_future(grab())
    try: await act(pg, secs)
    except Exception as e: print(name,'act error',str(e)[:80])
    await pg.wait_for_timeout(300); stop[0]=True; await task
    # ffconcat with real durations, so the clip plays at real speed
    lines=['ffconcat version 1.0']
    for i,(fn,ts) in enumerate(frames):
        dur=(frames[i+1][1]-ts) if i+1<len(frames) else 1/30
        lines+= [f"file '{fn}'", f'duration {max(dur,0.001):.4f}']
    lines.append(f"file '{frames[-1][0]}'")
    open(f'{d}.ffconcat','w').write('\n'.join(lines)); await ctx.close(); await c.close()
    print(name,'frames',len(frames),'secs',round(frames[-1][1]-frames[0][1],1))
async def start(pg):
    for sel in ['button:has-text("EMPEZAR")','#startBtn','#bigStart','#goBtn']:
        l=pg.locator(sel).first
        if await l.count() and await l.is_visible(): await l.click(); return True
    return False
async def taps(pg, secs, sel):
    end=asyncio.get_event_loop().time()+secs
    while asyncio.get_event_loop().time()<end:
        cells=pg.locator(sel); n=await cells.count()
        if n: 
            try: await cells.nth(random.randrange(n)).click(timeout=500, force=True)
            except Exception: pass
        await pg.wait_for_timeout(random.choice([450,700,900]))
async def lobby(pg, secs):
    for y in range(0, 1500, 12): await pg.mouse.wheel(0,12); await pg.wait_for_timeout(40)
    await pg.wait_for_timeout(800)
async def game(sel):
    async def a(pg, secs):
        await pg.wait_for_timeout(2500); await start(pg); await pg.wait_for_timeout(5500); await taps(pg, secs-8, sel)
    return a
async def reset(pg, secs):
    await start(pg); await pg.wait_for_timeout(500)
    if await pg.is_visible('#s-build'):
        await pg.click('[data-cue="2"]'); await pg.click('#buildNext'); await pg.wait_for_timeout(10500); await pg.click('#buildNext')
        await pg.fill('#ownLine','Lock in.'); await pg.click('#buildNext'); await pg.wait_for_timeout(600)
        if await pg.is_visible('#goBtn'): await pg.click('#goBtn')
    await pg.click('[data-k="r"]'); await pg.wait_for_timeout(1500); await pg.click('#cueBtn'); await pg.wait_for_timeout(6000)
async def main():
    async with async_playwright() as p:
        await clip(p,'lobby','fortress-mobile-hub.html',8,lobby)
        await clip(p,'recall','002-recall.html',22,await game('.play-cell'))
        await clip(p,'recognition','003-recognition.html',22,await game('.play-cell'))
        await clip(p,'replay','004-replay.html',22,await game('#court .cell'))
        await clip(p,'fortress','001-fortress.html',22,await game('.fx-cell'))
        await clip(p,'reset','005-reset.html',30,reset)
asyncio.run(main())
