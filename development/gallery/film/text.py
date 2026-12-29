"""Billboard typography: each line is one transparent picture, both languages, both formats."""
from playwright.sync_api import sync_playwright
A='/home/claude/fortress-mobi/arena/anton.woff2'
import base64; F=base64.b64encode(open(A,'rb').read()).decode()
T={'en':['HOOPORIA<i>™</i>','LEGENDS',['52 LEGENDS.','FOUR KINGDOMS.','ONE UNIVERSE.'],['A NEW LEGEND','EVERY FRIDAY.'],'HOOPORIA.COM'],
   'es':['HOOPORIA<i>™</i>','LEGENDS',['52 LEYENDAS.','CUATRO REINOS.','UN UNIVERSO.'],['UNA NUEVA LEYENDA','CADA VIERNES.'],'HOOPORIA.COM']}
def html(l,f):
    a,b,c,d,e=T[l]; P=f=='port'; j=lambda x:'<br>'.join(x) if P else ' '.join(x)
    z=dict(t=176,b=276,c=98,d=88,e=100,g1=70,g2=64,g3=86) if P else dict(t=150,b=0,c=66,d=58,e=70,g1=44,g2=34,g3=50)
    t=f'<div id=t>{a}<br><b>{b}</b></div>' if P else f'<div id=t>{a} {b}</div>'
    return f'''<style>@font-face{{font-family:An;src:url(data:font/woff2;base64,{F})}}*{{margin:0;box-sizing:border-box}}body{{width:{1080 if P else 1920}px;height:{1920 if P else 1080}px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:An;text-align:center;line-height:1.16}}
div{{white-space:nowrap;padding:.12em .1em;background:linear-gradient(180deg,#fffbe2 8%,#ffe07a 30%,#e9a92b 52%,#b06a10 60%,#ffd873 78%,#fff3c0 94%);background-size:100% 1.16em;-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 2px rgba(0,0,0,.75)) drop-shadow(0 0 26px rgba(255,170,50,.34))}}
#t{{font-size:{z["t"]}px;letter-spacing:.035em;background-size:100% 100%}}#t b{{font-size:{z["b"]}px;font-weight:400;line-height:1.05}}#t i{{font-style:normal;font-size:.34em;vertical-align:1.35em;font-family:Arial,"Liberation Sans",sans-serif;font-weight:700;letter-spacing:0;margin-left:.06em}}
#c{{font-size:{z["c"]}px;letter-spacing:.05em;margin-top:{z["g1"]}px}}#d{{font-size:{z["d"]}px;letter-spacing:.07em;margin-top:{z["g2"]}px}}#e{{font-size:{z["e"]}px;letter-spacing:.12em;margin-top:{z["g3"]}px}}</style>{t}<div id=c>{j(c)}</div><div id=d>{j(d)}</div><div id=e>{e}</div>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for f,w,h in(('land',1920,1080),('port',1080,1920)):
        for l in T:
            g=b.new_page(viewport={'width':w,'height':h}); g.set_content(html(l,f)); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300)
            print(f,l,g.evaluate("[...document.querySelectorAll('div')].map(d=>{const r=d.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)})"))
            for i in 'tcde': g.evaluate("i=>document.querySelectorAll('div').forEach(d=>d.style.visibility=d.id===i?'visible':'hidden')",i); g.screenshot(path=f'text/{f}-{l}-{i}.png',omit_background=True)
