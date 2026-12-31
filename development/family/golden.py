"""THE BASKETBALL DOMINOES FAMILY (John Burgos, 31 Dec 2026, 16:56): the signature golden basketball in INFINITY, PRISM and PULSE. Only the look of the balls; rules, timing, scoring, sound and the arena-blue echo of PRISM are untouched.
python3 development/family/golden.py   (running it twice changes nothing)"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2] / 'cinematic'; G = 'url(/cinematic/media/golden-ball.webp) center/102% no-repeat'
SH = lambda a: f'linear-gradient(rgba(20,8,2,{a}),rgba(20,8,2,{a})),{G}'
ORANGE = re.compile(r'linear-gradient\(90deg,transparent 48\.6%.*?#ffc08a 0%,#f2832c 42%,#c2520f 78%,#7a2e06 100%\)')
OUT = 'text-shadow:0 0 3px #140600,0 0 3px #140600,0 0 5px #140600,0 2px 5px rgba(0,0,0,.8)'
def edit(name, orange, pairs):
    f = R / name / 'index.html'; s = f.read_bytes().decode()
    if 'golden-ball.webp' in s: print(name, 'already golden'); return
    s, n = ORANGE.subn(G, s); assert n == orange, (name, n)
    for a, b in pairs: assert s.count(a) == 1, (name, a, s.count(a)); s = s.replace(a, b)
    f.write_bytes(s.encode()); print(name, 'golden')
edit('infinity', 1, [])
S = 'background:var(--seams),radial-gradient(circle at 36% 28%,'
edit('prism', 1, [
 ('.cr i{position:absolute;inset:0;border-radius:50%;' + S + '#b8743e 0%,#8a4516 42%,#4a1f06 82%,#241002)', '.cr i{position:absolute;inset:0;border-radius:50%;background:' + SH(.4)),
 ('.cr.gold i{' + S + '#fff7cc,#ffd84a 34%,#f2a414 64%,#a85a06)}', '.cr.gold i{background:radial-gradient(circle at 36% 28%,rgba(255,250,215,.6),rgba(255,226,110,.22) 55%,transparent 80%),' + G + '}'),
 ('.field.dark .cr i{' + S + '#6a3a18,#3d1c08 52%,#170902)}', '.field.dark .cr i{background:' + SH(.64) + '}'),
 ('.field .cr.hit i{' + S + '#ffffff,#fff0b0 30%,#ffbf2a 60%,#c25a06)', '.field .cr.hit i{background:radial-gradient(circle at 36% 28%,rgba(255,255,255,.85),rgba(255,240,170,.35) 50%,transparent 80%),' + G),
 ('.field .cr.tOrig i{' + S + '#fff2c0,#ffcf40 45%,#b86a08)}', '.field .cr.tOrig i{background:' + G + '}'),
 ('border-radius:50%;' + S + '#6a3a18,#3d1c08 52%,#170902);opacity:.6}', 'border-radius:50%;background:' + SH(.64) + ';opacity:.6}'),
 ('.aitem.got i{' + S + '#fff7cc,#ffd84a 34%,#f2a414 64%,#a85a06)', '.aitem.got i{background:' + G),
])
edit('pulse', 3, [])
