"""THE GOLDEN DOMINO (directive 29 Dec 2026, 12:25). make.py -> tiles.js: the 28 dominoes and the 7 center basketballs, as finished pictures.
GOLDEN-DOMINO-MASTER.png (dominoes) and GOLDEN-BASKETBALL-MASTER.png (center targets) are the official numberless artworks, never altered and never stretched. Only the number on top changes. The domino keeps its place and size in the game (viewBox 200x400; center basketball radius 98). The navy LEGEND-BASKETBALL-MASTER.png is preserved."""
import base64, io, json, pathlib, sys
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; M, D = (base64.b64encode((H / f'GOLDEN-{n}-MASTER.png').read_bytes()).decode() for n in ('BASKETBALL', 'DOMINO'))
JS = (H / 'digits.js').read_text() + r"""
const f=x=>x.toFixed(2),K=1254/1098,S=399/1700,DX=100-443*S,DY=.5-37*S,CY=[465.5*S+DY,1291.5*S+DY];   // the ball fills 1098 of the 1254 points of its artwork; the domino, 824 x 1700 of 887 x 1774
const num=(n,cx,cy,r)=>{const [p,x0,y0,x1,y1]=DIG[n],h=r*1.37,s=h/(y1-y0),t='<path transform="translate('+f(cx-(x0+x1)/2*s)+' '+f(cy+h/2+y0*s)+') scale('+s.toFixed(5)+' '+(-s).toFixed(5)+')" stroke-linejoin="round" stroke="#0a0402" ';
 return p.split(/(?=M)/).map(q=>t+'d="'+q+'" fill="#0a0402" stroke-width="'+f(r*.255/s)+'"/>').join('')+t.replace('stroke="#0a0402"','stroke="none"')+'d="'+p+'" fill="#fff"/>'};   // white number, dark outline; the eye of 0, 4 and 6 is dark too, so no seam is ever read as part of a number
const ball=(cx,cy,r)=>'<image href="'+MASTER+'" x="'+f(cx-(625/1254)*2*r*K)+'" y="'+f(cy-(621.5/1254)*2*r*K)+'" width="'+f(2*r*K)+'" height="'+f(2*r*K)+'"/>';
window.svg=(id,plain)=>{const h='<svg xmlns="http://www.w3.org/2000/svg" style="display:block;width:100vw" viewBox="0 0 200 ';if(id[0]==='t')return h+'200">'+ball(100,100,98)+(plain?'':num(+id[1],100,100,98))+'</svg>';
 return h+'400"><image href="'+DOMINO+'" x="'+f(DX)+'" y="'+f(DY)+'" width="'+f(887*S)+'" height="'+f(1774*S)+'"/>'+(plain?'':num(+id[1],100,CY[0],84)+num(+id[2],100,CY[1],84))+'</svg>'}"""
ids = [f'd{a}{b}' for a in range(7) for b in range(a, 7)] + [f't{n}' for n in range(7)]; out = {}; big = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport={'width': 800, 'height': 1600}); g.set_content('<style>body{margin:0;background:transparent}</style><div id=o></div>'); g.evaluate("([m,d])=>{window.MASTER='data:image/png;base64,'+m;window.DOMINO='data:image/png;base64,'+d}", [M, D]); g.add_script_tag(content=JS)
    def draw(i, plain=False):
        g.evaluate("async([i,p])=>{o.innerHTML=svg(i,p);await Promise.all([...o.querySelectorAll('image')].map(e=>{const q=new Image();q.src=e.getAttribute('href');return q.decode()}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}", [i, plain]); return Image.open(io.BytesIO(g.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': 800, 'height': 800 if i[0] == 't' else 1600}))).convert('RGBA')
    base = {'d': draw('d00', True), 't': draw('t0', True)}
    for i in ids:
        im = big[i] = draw(i); w = 300 if i[0] == 'd' else 384
        s = im.resize((w, w * im.height // im.width), Image.LANCZOS); r, gg, bb, a = s.split(); s = Image.merge('RGBA', (*Image.merge('RGB', (r, gg, bb)).filter(ImageFilter.UnsharpMask(.8, 60, 2)).split(), a)); o = io.BytesIO(); s.save(o, 'WEBP', quality=84, method=6, alpha_quality=95); out[i] = o.getvalue()
    b.close()
# the proof: apart from the number, every one is the same picture, point by point
from PIL import ImageChops
import numpy as np
for i in ids:
    d = np.array(ImageChops.difference(big[i].convert('RGB'), base[i[0]].convert('RGB'))).max(2) > 6; yy, xx = np.where(d); W = 4; cs = [(100, 101), (100, 295)] if i[0] == 'd' else [(100, 100)]; R = 84 if i[0] == 'd' else 98
    assert len(yy) and all((np.abs(xx / W - 100) < R * .92) & (np.min([np.abs(yy / W - c[1]) for c in cs], axis=0) < R * .93)), i
print('identical artwork behind every number:', len(ids), 'pictures')
(H / 'tiles.js').write_text('/* HOOPORIA GOLDEN DOMINO */\nconst LEGEND=' + json.dumps({k: 'data:image/webp;base64,' + base64.b64encode(v).decode() for k, v in out.items()}, separators=(',', ':')) + ';\n/* every picture is decoded once and kept ready, so none ever appears late */\nconst LEGEND_READY=Object.values(LEGEND).map(u=>{const i=new Image();i.src=u;if(i.decode)i.decode().catch(()=>{});return i});\n'); print('tiles.js', (H / 'tiles.js').stat().st_size // 1024, 'KB; largest', max(len(v) for v in out.values()) // 1024)
if len(sys.argv) > 1: [big[k].save(f'{sys.argv[1]}/{k}.png') for k in ids]
