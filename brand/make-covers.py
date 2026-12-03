"""Hooporia game covers — original art drawn from each game's actual play. Run: python3 brand/make-covers.py"""
import os, math
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'covers'); W,H=480,300
DEFS=('<defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A2410"/><stop offset="1" stop-color="#140B04"/></linearGradient>'
      '<radialGradient id="spot" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#FFB547" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="ball" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFB15C"/><stop offset=".55" stop-color="#F06A12"/><stop offset="1" stop-color="#A43A05"/></radialGradient>'
      '<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#FF9A1F"/></linearGradient>'
      '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>')
def court():
    planks=''.join(f'<rect x="0" y="{y}" width="{W}" height="1" fill="#000" opacity=".25"/>' for y in range(0,H,22))
    return (f'<rect width="{W}" height="{H}" fill="url(#wood)"/>{planks}<rect width="{W}" height="{H}" fill="url(#spot)"/>'
            f'<g fill="none" stroke="#FFC233" stroke-opacity=".22" stroke-width="3"><circle cx="{W/2}" cy="{H+40}" r="150"/><path d="M0 {H-30}H{W}"/><rect x="{W/2-70}" y="-10" width="140" height="120"/><circle cx="{W/2}" cy="110" r="52"/></g>')
def ball(x,y,r):
    w=r*.08
    return (f'<g><circle cx="{x}" cy="{y}" r="{r}" fill="url(#ball)"/><g fill="none" stroke="#1A0C04" stroke-width="{w:.1f}"><path d="M{x-r} {y}H{x+r}M{x} {y-r}V{y+r}"/>'
            f'<path d="M{x-r*.72} {y-r*.69}C{x-r*.25} {y-r*.3} {x-r*.25} {y+r*.3} {x-r*.72} {y+r*.69}M{x+r*.72} {y-r*.69}C{x+r*.25} {y-r*.3} {x+r*.25} {y+r*.3} {x+r*.72} {y+r*.69}"/></g></g>')
def tile(x,y,s,on=False,lab='',col='#FFC233'):
    t=(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s*.18:.0f}" fill="{col if on else "#1E140A"}" stroke="{col}" stroke-opacity="{1 if on else .35}" stroke-width="2"'+(' filter="url(#glow)"' if on else '')+'/>')
    if lab: t+=f'<text x="{x+s/2}" y="{y+s*.68}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="{s*.5:.0f}" fill="#1A0C04">{lab}</text>'
    return t
def grid(x0,y0,n,s,g,on):
    return ''.join(tile(x0+c*(s+g),y0+r*(s+g),s,(r,c) in on,on.get((r,c),'')) for r in range(n) for c in range(n))
def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{DEFS}{court()}{body}</svg>'
C={}
# RECALL — the pattern flashes all at once; tap it back in order
C['recall']=svg(grid(150,52,4,40,9,{(0,1):'1',(1,3):'2',(2,0):'3',(3,2):'4'})+
  '<path d="M355 220l26-26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="352" cy="223" r="10" fill="#fff" opacity=".9"/>'+ball(80,230,38))
# RECOGNITION — original, then the echo: spot what changed
C['recognition']=svg(grid(40,70,3,42,8,{(0,0):'',(1,2):'',(2,1):''})+
  '<path d="M200 150h70" stroke="#FFC233" stroke-width="5" stroke-dasharray="10 8"/><path d="M262 138l14 12-14 12" fill="none" stroke="#FFC233" stroke-width="5"/>'+
  grid(290,70,3,42,8,{(0,0):'',(1,2):'',(2,2):''})+'<circle cx="411" cy="191" r="34" fill="none" stroke="#FF5A1F" stroke-width="5" filter="url(#glow)"/>'+
  '<text x="411" y="250" text-anchor="middle" font-family="Arial Black,Arial" font-size="26" fill="#FF7A1A">?</text>')
# REPLAY — the chain grows one cell a round, each cell its own note, climbing
st=''.join(tile(60+i*62,210-i*30,48,True,str(i+1),'#FFC233' if i<5 else '#FF7A1A') for i in range(6))
notes=''.join(f'<text x="{78+i*62}" y="{196-i*30}" font-size="22" fill="#FFE27A" opacity=".85">♪</text>' for i in range(6))
C['replay']=svg(st+notes)
# FORTRESS — targets light up in sequence; repeat it exactly, one more every round
pts=[(150,90),(330,80),(390,170),(250,210),(110,190),(240,120)]
line='M'+' L'.join(f'{x} {y}' for x,y in pts)
tg=''.join(f'<g><circle cx="{x}" cy="{y}" r="26" fill="#1E140A" stroke="#FFC233" stroke-width="3"/><circle cx="{x}" cy="{y}" r="14" fill="{"#FF7A1A" if i==len(pts)-1 else "#FFC233"}" filter="url(#glow)"/><text x="{x}" y="{y+6}" text-anchor="middle" font-family="Arial Black,Arial" font-size="15" fill="#1A0C04">{i+1}</text></g>' for i,(x,y) in enumerate(pts))
C['fortress']=svg(f'<path d="{line}" fill="none" stroke="#FFE27A" stroke-opacity=".55" stroke-width="3" stroke-dasharray="6 7"/>'+tg)
# RESET — the free-throw moment: one cue, one breath, one line
rings=''.join(f'<circle cx="240" cy="140" r="{r}" fill="none" stroke="#FFC233" stroke-opacity="{o}" stroke-width="3"/>' for r,o in [(58,.75),(84,.45),(110,.22)])
C['reset']=svg(rings+ball(240,140,40)+'<path d="M120 255H360" stroke="#fff" stroke-opacity=".8" stroke-width="5"/><text x="240" y="285" text-anchor="middle" font-family="Arial Black,Arial" font-size="16" letter-spacing="4" fill="#FFE27A">1 · 2 · 3</text>')
# THE FOUR — four games, one minute each, against the clock
q=''.join(f'<rect x="{x}" y="{y}" width="86" height="86" rx="16" fill="#1E140A" stroke="#FFC233" stroke-width="3"/><text x="{x+43}" y="{y+58}" text-anchor="middle" font-family="Arial Black,Arial" font-size="38" fill="url(#gold)">{n}</text>' for n,(x,y) in enumerate([(130,40),(264,40),(130,170),(264,170)],1))
clock='<circle cx="240" cy="150" r="40" fill="#120A04" stroke="#FF7A1A" stroke-width="6" filter="url(#glow)"/><path d="M240 150V124M240 150l18 10" stroke="#FFE27A" stroke-width="5" stroke-linecap="round"/><rect x="232" y="100" width="16" height="10" rx="3" fill="#FF7A1A"/>'
C['four']=svg(q+clock)
os.makedirs(OUT,exist_ok=True)
for k,v in C.items(): open(os.path.join(OUT,k+'.svg'),'w').write(v)
print(sorted(C))
