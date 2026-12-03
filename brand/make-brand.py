"""Hooporia brand: outlined wordmark (Anton, SIL OFL) + basketball mark. Run: python3 brand/make-brand.py"""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
HERE=os.path.dirname(os.path.abspath(__file__))
F=TTFont('/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf')
GS=F.getGlyphSet(); CMAP=F.getBestCmap(); UPM=F['head'].unitsPerEm
def word(text,size,track=0.02):
    s=size/UPM; x=0; paths=[]
    for ch in text:
        g=CMAP[ord(ch)]; pen=SVGPathPen(GS); GS[g].draw(pen)
        paths.append(f'<path transform="translate({x:.1f},0) scale({s:.5f},{-s:.5f})" d="{pen.getCommands()}"/>')
        x+=GS[g].width*s+size*track
    cap=F['OS/2'].sCapHeight*s
    return ''.join(paths), x-size*track, cap
GOLD=('<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset=".55" stop-color="#FFC233"/><stop offset="1" stop-color="#FF7A1A"/></linearGradient>'
      # glyph outlines are drawn flipped, so the letters use the same colours bottom-up
      '<linearGradient id="hgt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFE27A"/><stop offset=".55" stop-color="#FFC233"/><stop offset="1" stop-color="#FF7A1A"/></linearGradient>')
BALL='<radialGradient id="hb" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFB15C"/><stop offset=".55" stop-color="#F06A12"/><stop offset="1" stop-color="#A43A05"/></radialGradient>'
def mark(cx,cy,r):
    w=r*.075
    seams=(f'<g fill="none" stroke="#1A0C04" stroke-width="{w:.1f}" stroke-linecap="round">'
      f'<path d="M{cx-r:.1f} {cy:.1f}H{cx+r:.1f}"/><path d="M{cx:.1f} {cy-r:.1f}V{cy+r:.1f}"/>'
      f'<path d="M{cx-r*.72:.1f} {cy-r*.69:.1f}C{cx-r*.25:.1f} {cy-r*.3:.1f} {cx-r*.25:.1f} {cy+r*.3:.1f} {cx-r*.72:.1f} {cy+r*.69:.1f}"/>'
      f'<path d="M{cx+r*.72:.1f} {cy-r*.69:.1f}C{cx+r*.25:.1f} {cy-r*.3:.1f} {cx+r*.25:.1f} {cy+r*.3:.1f} {cx+r*.72:.1f} {cy+r*.69:.1f}"/></g>')
    # gold swoosh: the ball's flight arc, crossing in front like a rim
    arc=(f'<path d="M{cx-r*1.55:.1f} {cy+r*.55:.1f}C{cx-r*.6:.1f} {cy+r*1.25:.1f} {cx+r*1.05:.1f} {cy+r*.85:.1f} {cx+r*1.55:.1f} {cy-r*.7:.1f}" '
         f'fill="none" stroke="url(#hg)" stroke-width="{r*.2:.1f}" stroke-linecap="round"/>'
         f'<circle cx="{cx+r*1.55:.1f}" cy="{cy-r*.7:.1f}" r="{r*.14:.1f}" fill="#FFE27A"/>')
    shine=f'<ellipse cx="{cx-r*.35:.1f}" cy="{cy-r*.42:.1f}" rx="{r*.28:.1f}" ry="{r*.16:.1f}" fill="#fff" opacity=".28" transform="rotate(-30 {cx-r*.35:.1f} {cy-r*.42:.1f})"/>'
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#hb)"/>{seams}{shine}{arc}'
def lockup(sub=True):
    p,w,cap=word('HOOPORIA',120,.03); r=58; gap=26; mx=8+r*1.55; W=int(mx+r*1.6+gap+w+12); H=170 if sub else 150
    base=128
    subt=''
    if sub:
        sp,sw,_=word('CADA PUNTO CUENTA · EVERY POINT COUNTS',17,.12)
        subt=f'<g fill="#FFFFFF" opacity=".72" transform="translate({mx+r*1.6+gap+ (w-sw)/2:.1f},{base+30})">{sp}</g>'
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="Hooporia">'
         f'<defs>{GOLD}{BALL}</defs>{mark(mx,base-cap/2,r)}'
         f'<g fill="url(#hgt)" stroke="#2A1203" stroke-width="2" paint-order="stroke" transform="translate({mx+r*1.6+gap:.1f},{base})">{p}</g>{subt}</svg>')
    return svg
def icon():
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Hooporia">'
            f'<defs>{GOLD}{BALL}<radialGradient id="bgk" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#2A1A08"/><stop offset="1" stop-color="#050505"/></radialGradient></defs>'
            f'<rect width="512" height="512" rx="112" fill="url(#bgk)"/><rect x="10" y="10" width="492" height="492" rx="104" fill="none" stroke="#FFC233" stroke-opacity=".35" stroke-width="4"/>'
            f'{mark(236,262,130)}</svg>')
os.makedirs(HERE,exist_ok=True)
open(os.path.join(HERE,'hooporia-logo.svg'),'w').write(lockup(True))
open(os.path.join(HERE,'hooporia-wordmark.svg'),'w').write(lockup(False))
open(os.path.join(HERE,'hooporia-icon.svg'),'w').write(icon())
print('ok')
