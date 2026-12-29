"""The LEGEND BASKETBALL (directive 29 Dec 2026, 09:58): make.py -> tiles.js (the 28 dominoes and the 7 center basketballs, as finished pictures) and the homepage illustration.
LEGEND-BASKETBALL-MASTER.png is the approved numberless artwork, never altered. Every basketball is that one picture; only the number on top changes. Same tile, same positions and same numbers as before (viewBox 200x400, centers 100,103 and 100,297, radius 84; center basketball radius 98)."""
import base64, io, json, pathlib, sys
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; M = base64.b64encode((H / 'LEGEND-BASKETBALL-MASTER.png').read_bytes()).decode()
JS = (H / 'digits.js').read_text() + r"""
const f=x=>x.toFixed(2),K=1254/1194;   // the ball fills 1194 of the 1254 points of the artwork
const num=(n,cx,cy,r)=>{const [p,x0,y0,x1,y1]=DIG[n],h=r*1.26,s=h/(y1-y0),t='<path transform="translate('+f(cx-(x0+x1)/2*s)+' '+f(cy+h/2+y0*s)+') scale('+s.toFixed(5)+' '+(-s).toFixed(5)+')" stroke-linejoin="round" stroke="#02040c" ';
 return p.split(/(?=M)/).map(q=>t+'d="'+q+'" fill="#02040c" stroke-width="'+f(r*.185/s)+'"/>').join('')+t.replace('stroke="#02040c"','stroke="none"')+'d="'+p+'" fill="#fff"/>'};   // white number, dark outline; the eye of 0, 4 and 6 is dark too, so no seam is ever read as part of a number
const ball=(cx,cy,r)=>'<image href="'+MASTER+'" x="'+f(cx-(625/1254)*2*r*K)+'" y="'+f(cy-(624/1254)*2*r*K)+'" width="'+f(2*r*K)+'" height="'+f(2*r*K)+'"/>';
const DEFS='<defs><radialGradient id="gl" cx="50%" cy="42%" r="80%"><stop offset="0" stop-color="#1b2d68"/><stop offset=".5" stop-color="#0f1a40"/><stop offset="1" stop-color="#070c20"/></radialGradient><linearGradient id="go" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4cc"/><stop offset=".2" stop-color="#e9c35c"/><stop offset=".44" stop-color="#8f6614"/><stop offset=".62" stop-color="#f7dc84"/><stop offset=".82" stop-color="#b3841f"/><stop offset="1" stop-color="#fbe7a3"/></linearGradient></defs>';
window.svg=(id,plain)=>{const h='<svg xmlns="http://www.w3.org/2000/svg" style="display:block;width:100vw" viewBox="0 0 200 ';if(id[0]==='t')return h+'200">'+ball(100,100,98)+(plain?'':num(+id[1],100,100,98))+'</svg>';
 return h+'400">'+DEFS+'<rect x="2" y="2" width="196" height="396" rx="30" fill="url(#gl)"/><rect x="4.5" y="4.5" width="191" height="391" rx="28" fill="none" stroke="url(#go)" stroke-width="6"/><rect x="11" y="11" width="178" height="378" rx="22" fill="none" stroke="#8fb4ff" stroke-opacity=".3" stroke-width="1.6"/>'+ball(100,103,84)+'<path d="M26 200H86L100 194L114 200H174L114 200L100 206L86 200Z" fill="url(#go)" stroke="url(#go)" stroke-width="2.6" stroke-linejoin="round"/>'+ball(100,297,84)+(plain?'':num(+id[1],100,103,84)+num(+id[2],100,297,84))+'</svg>'}"""
ids = [f'd{a}{b}' for a in range(7) for b in range(a, 7)] + [f't{n}' for n in range(7)]; out = {}; big = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport={'width': 800, 'height': 1600}); g.set_content('<style>body{margin:0;background:transparent}</style><div id=o></div>'); g.evaluate("m=>{window.MASTER='data:image/png;base64,'+m}", M); g.add_script_tag(content=JS)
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
    d = np.array(ImageChops.difference(big[i].convert('RGB'), base[i[0]].convert('RGB'))).max(2) > 6; yy, xx = np.where(d); W = 4; cs = [(100, 103), (100, 297)] if i[0] == 'd' else [(100, 100)]; R = 84 if i[0] == 'd' else 98
    assert len(yy) and all((np.abs(xx / W - 100) < R * .80) & (np.min([np.abs(yy / W - c[1]) for c in cs], axis=0) < R * .82)), i
print('identical artwork behind every number:', len(ids), 'pictures')
(H / 'tiles.js').write_text('/* HOOPORIA LEGEND BASKETBALL */\nconst LEGEND=' + json.dumps({k: 'data:image/webp;base64,' + base64.b64encode(v).decode() for k, v in out.items()}, separators=(',', ':')) + ';\n/* every picture is decoded once and kept ready, so none ever appears late */\nconst LEGEND_READY=Object.values(LEGEND).map(u=>{const i=new Image();i.src=u;if(i.decode)i.decode().catch(()=>{});return i});\n'); print('tiles.js', (H / 'tiles.js').stat().st_size // 1024, 'KB; largest', max(len(v) for v in out.values()) // 1024)
if len(sys.argv) > 1: [big[k].save(f'{sys.argv[1]}/{k}.png') for k in ids]
