"""HOOPORIA LEGENDS ART GALLERY (directive 29 Dec 2026, 06:52): build.py -> legends/index.html. The 52 works in legends/full, cards and thumb are the approved web copies, file by file identical to the preserved LEGENDS branch; the originals stay on masters/hooporia-legends-cards. No game here: LEGENDS gameplay stays paused on its own branch."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]; G = R / 'legends'; art = {}
names = {d: {f.name.split('.')[0]: f.stem for f in (G / d).glob('*.webp')} for d in ('full', 'cards', 'thumb')}; assert all(len(v) == 52 for v in names.values())
s = (R / 'development/gallery/gallery.html').read_text()
s = re.sub(r"\$\{size\}/\$\{ART\[c\]\}\.webp", "${ART[c][size]}", s); s = s.replace("url(thumb/${ART[c]}.webp)", "url(${ART[c].thumb})").replace("`full/${ART[c]}.webp`", "ART[c].full").replace("`full/${ART[ALL[(ALL.indexOf(c) + d + 52) % 52]]}.webp`", "ART[ALL[(ALL.indexOf(c) + d + 52) % 52]].full")
assert '${ART[c]}' not in s
s = s.replace('__ART__', json.dumps({c: {d: f'{d}/{names[d][c]}.webp' for d in names} for c in names['full']}, separators=(',', ':'))); (G / 'index.html').write_text(s); print('gallery', len(s) // 1024, 'KB')
