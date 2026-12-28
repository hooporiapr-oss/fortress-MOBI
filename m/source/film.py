import sys,base64,subprocess,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
ED=sys.argv[1]; MODE=sys.argv[2] if len(sys.argv)>2 else 'full'; ONLY=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else None; AT=[float(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else None
P=ED=='port'; W,H,D=(540,960,2) if P else (1280,720,1.5); PORT=8951 if P else 8952
ROOT='/home/claude/fortress-mobi'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def translate_path(s,p):
        p=p.split('?')[0]
        return '/home/claude/htrail/arena.html' if p=='/arena.html' else ROOT+p
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
B=[0,180,351,646,822,1137,1299,1602,2023];NAMES=['title','inf_i','inf_g','pri_i','pri_g','pul_i','pul_g','close']
FIN={'title':.6,'inf_i':.45,'inf_g':.3,'pri_i':.45,'pri_g':.35,'pul_i':.3,'pul_g':.35,'close':.35};FOUT={'title':.45,'inf_i':.3,'inf_g':.4,'pri_i':.35,'pri_g':.35,'pul_i':.35,'pul_g':.3,'close':0}
def interp(pts,t):
    for (a,va),(b,vb) in zip(pts,pts[1:]):
        if t<=b: return va+(vb-va)*(t-a)/(b-a)
    (a,va),(b,vb)=pts[-2:];return vb+(vb-va)/(b-a)*(t-b)
CAPS={'inf_g':('INFINITY','NUMBERED BASKETBALLS<br>CENTER COURT'),'pri_g':('PRISM','THE ART OF<br>PATTERN RECOGNITION'),'pul_g':('PULSE','BASKETBALL<br>MEETS RHYTHM')}
CSS=open('cap.css').read()
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--force-color-profile=srgb','--hide-scrollbars'])
    for n,name in enumerate(NAMES):
        if ONLY and name not in ONLY: continue
        f0,f1=B[n],B[n+1];t0=f0/30
        def page(seed):
            c=br.new_context(viewport={'width':W,'height':H},device_scale_factor=D);g=c.new_page();g.on('pageerror',lambda e:print('ERR',name,e))
            if name not in('title','close'):
                g.add_init_script(open('vt.js').read().replace('SEED',str(seed)));g.route('**/store/store.js',lambda r:r.fulfill(body='',content_type='text/javascript'))
                g.goto(f'http://127.0.0.1:{PORT}/cinematic/'+{'inf':'infinity','pri':'prism','pul':'pulse'}[name[:3]]+'/index.html')
                g.add_style_tag(content=CSS.replace('VTOP',{'pri_g':'770','pul_g':'752'}.get(name,'780')))
                g.evaluate("([p,n])=>{if(p)document.documentElement.classList.add('port');document.documentElement.classList.add('g-'+n)}",[P,name[:3]])
                if name in CAPS:
                    a,b=CAPS[name]
                    if P:b=b.replace('<br>',' · ' if name=='inf_g' else ' ')
                    g.evaluate("([a,b,inl])=>{const d=document.createElement('div');d.className='__cap'+(inl?'':' __fix');d.innerHTML='<b>'+a+'</b><span>'+b+'</span>';if(inl){const g=document.querySelector('.gbar');g.style.display='block';g.appendChild(d)}else document.getElementById('game').appendChild(d)}",[a,b,name=='inf_g'])
                g.evaluate('__film(1);__adv(100)')
            else: g.goto(f'http://127.0.0.1:{PORT}/arena.html');g.wait_for_timeout(300)
            return c,g
        act=[]  # (film time, js)
        if name in('title','close'): c,g=page(1);vmap=None
        elif name.endswith('_i'):
            c,g=page(11);g.evaluate("document.getElementById('enter').click()");s=g.evaluate('__vt()')
            vmap={'inf_i':[(6,2600),(11.7,8984)],'pri_i':[(21.5333,2566),(27.4,9020)],'pul_i':[(37.9,3000),(43.3,8400)]}[name]
            vmap=[(a,b+s) for a,b in vmap];g.evaluate(f'__adv({vmap[0][1]}-__vt())')
        elif name=='inf_g':
            c,g=page(23);g.evaluate("startRound();__adv(800)");s=g.evaluate('__vt()');base=11.0
            vmap=[(base,s),(30,s+19000)]
            for k in range(1,21): act.append((17.0-(20-k)*.3125,f"choose({k},tmap[{k}].el)"))
            pre=[a for a in act if a[0]<t0];act=[a for a in act if a[0]>=t0];pre and None
            for tt,js in pre: g.evaluate(f"__adv(Math.max(1,{s+(tt-base)*1000}-__vt()))" );g.evaluate(js)
            g.evaluate(f'__adv(Math.max(1,{interp(vmap,t0)}-__vt()))')
        elif name=='pri_g':
            c,g=page(20 if P else 50)
            g.evaluate("document.getElementById('start').click();for(let i=0;i<2000&&!__prism.state().canTap;i++)__step(16.667);const c=document.querySelectorAll('.cr')[__prism.state().changed];c.dispatchEvent(new PointerEvent('pointerdown'));")
            g.evaluate("for(let i=0;i<2000;i++){__step(5);if(document.getElementById('hPat').textContent=='4'&&document.getElementById('phaseT').textContent=='THE ORIGINAL')break}")
            r=g.evaluate('__vt()')-2.5;print('pattern',g.evaluate('JSON.stringify(__prism.state())'))
            vmap=[(27.4,r+500),(28.0,r+1100),(29.875,r+2900),(31.75,r+4960),(33.625,r+6760),(34.25,r+7720),(35.5,r+8920),(36.75,r+10420),(37.95,r+11620)]
            g.evaluate(f'__adv(Math.max(1,{vmap[0][1]}-__vt()))');act=[(35.5,"document.querySelectorAll('.cr')[__prism.state().changed].dispatchEvent(new PointerEvent('pointerdown'))")]
        elif name=='pul_g':
            AUTO="""(stop)=>{let last=-1,rs=0,was='';const R=()=>+document.getElementById('hRound').textContent.split('/')[0];for(let i=0;i<9000;i++){const st=__pulse.state();if(st==='answer'&&was!=='answer'){rs=__vt()}was=st;
              if(st==='answer'&&R()<4&&__vt()>=rs+__pulse.pos()*500-4){__pulse.tap(__pulse.seq()[__pulse.pos()])}
              if(stop?__vt()>=stop:(R()===4&&document.getElementById('coreN').textContent==='4'))return __vt();__step(stop?Math.min(8.3333,Math.max(.01,stop-__vt())):8.3333)}return -1}"""
            c,g=page(31);g.evaluate("document.getElementById('start').click()");v=g.evaluate(AUTO,0);c.close();print('count-in at',v)
            c,g=page(31);g.evaluate("document.getElementById('start').click()");g.evaluate(AUTO,v-1200)
            vmap=[(43.3,v-1200),(60,v-1200+16700)];act=[(49.5+.5*i,"__pulse.tap(__pulse.seq()[__pulse.pos()])") for i in range(6)]
        cdp=c.new_cdp_session(g)
        shoot=lambda:base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':96,'optimizeForSpeed':True,'clip':{'x':0,'y':0,'width':W,'height':H,'scale':D}})['data'])
        if MODE=='full':
            tmp=f'seg/tmp-{ED}-{n}-{name}.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:v','libx264','-preset','fast','-crf','14','-g','60','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        want=set(round(a*30) for a in AT) if AT else None
        for f in range(f0,f1):
            t=f/30;bl=max(1-(t-t0+.034)/FIN[name],0);fo=FOUT[name]
            if fo:bl=max(bl,1-(f1/30-t-.034)/fo)
            bl=min(1,max(0,bl))
            if vmap:
                g.evaluate(f"__film({bl:.4f});__adv(Math.max(.01,{interp(vmap,t)}-__vt()))")
                while act and act[0][0]<=t+.001: g.evaluate(act.pop(0)[1]);g.evaluate('__step(.01)')
            else:g.evaluate(f'draw({t},{bl:.4f})')
            if MODE=='full':ff.stdin.write(shoot())
            elif f in want:open(f'out2/{ED}-{t:05.2f}.jpg','wb').write(shoot())
            if MODE!='full' and f>max(want):break
        if MODE=='full':
            ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{ED}-{n}-{name}.mp4');print(ED,name,f1-f0,flush=True)
        c.close()
    br.close()
