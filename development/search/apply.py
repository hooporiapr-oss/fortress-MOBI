"""Search and sharing layer of HOOPORIA.COM (John Burgos, 30 Dec 2026, 02:35). python3 development/search/apply.py [site folder]
Writes ONLY the head of the public pages (title, description, address, previews, structured data), /es/, sitemap.xml and robots.txt. Design, films, games and prices are never touched.
Run it again after dominoes/derive.py, gallery/build.py or any change to home.html. Running it twice changes nothing."""
import html, json, pathlib, re, subprocess, sys
R = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.'); B = 'https://hooporia.com'; M = 'https://hooporia.mobi'; DAY = '2027-01-01'
A, Z = '<!-- search:begin -->', '<!-- search:end -->'
PASS = 'All experiences, 90 days, $1.99, one payment, no subscription.'
P = {  # file: (address, title, description, preview picture, language)
 'home.html': (B + '/', 'HOOPORIA™ | Basketball Reimagined: All Experiences, One Pass', 'Basketball dominoes, solo or 1-on-1, free lessons with BRUNO and four training programs. One pass opens everything: $1.99 for 90 days, no subscription.', 'hooporia-basketball-dominoes', 'en'),
 'dominoes/index.html': (B + '/dominoes/', 'Play Basketball Dominoes Online: Solo or 1-on-1 | HOOPORIA™', 'Golden basketball dominoes, first to 100 points. Challenge ROOKIE, PRO or LEGEND, or a friend 1-on-1 online. First round free, in 14 languages.', 'hooporia-basketball-dominoes', 'en'),
 'dominoes/training-camp/index.html': (B + '/dominoes/training-camp/', "BRUNO'S Training Camp: Learn Basketball Dominoes Free | HOOPORIA™", 'Never played dominoes? BRUNO teaches rules, scoring, gameplay and strategy in ten short interactive lessons. Free, no registration, 14 languages.', 'hooporia-basketball-dominoes', 'en'),
 'training/index.html': (B + '/training/', 'Training Programs: Speed, Focus, Patterns, Rhythm | HOOPORIA™', 'Four specialized training centers: CAPICÚ, INFINITY, PRISM and PULSE. Build speed, focus, pattern recognition and rhythm. Try each one free.', 'hooporia-basketball-dominoes', 'en'),
 'training/capicu/index.html': (B + '/training/capicu/', 'CAPICÚ Training Center: Speed and Decisions | HOOPORIA™', 'HOOPORIA™ Training Programs: speed and decision-making. Match golden basketball dominoes against the clock and see the right one first. Try it free.', 'hooporia-basketball-dominoes', 'en'),
 'cinematic/infinity/index.html': (B + '/cinematic/infinity/', 'INFINITY Training Center: Focus and Tracking | HOOPORIA™', 'HOOPORIA™ Training Programs: focus and visual tracking. Find the numbered golden basketballs in order while they circle the court. Try it free.', 'infinity', 'en'),
 'cinematic/prism/index.html': (B + '/cinematic/prism/', 'PRISM Training Center: Pattern Recognition | HOOPORIA™', 'HOOPORIA™ Training Programs: pattern recognition. Watch the pattern, then find the one golden basketball that changed. Try it free.', 'prism', 'en'),
 'cinematic/pulse/index.html': (B + '/cinematic/pulse/', 'PULSE Training Center: Recall and Rhythm | HOOPORIA™', 'HOOPORIA™ Training Programs: recall, rhythm and timing. Listen to the call and repeat it, ball by ball, on the beat. Try it free.', 'pulse', 'en'),
 'cinematic/terms.html': (B + '/cinematic/terms.html', 'Terms of Sale | HOOPORIA™', 'HOOPORIA™ terms of sale. All experiences, one pass: 90 days, US$1.99, one payment, no subscription and no automatic renewal.', 'hooporia-basketball-dominoes', 'en'),
 'cinematic/privacy.html': (B + '/cinematic/privacy.html', 'Privacy | HOOPORIA™', 'How HOOPORIA™ protects your privacy: no ads, no tracking and no selling of data.', 'hooporia-basketball-dominoes', 'en'),
 'index.html': (M + '/', 'THE FOUR: Free Basketball Challenges | HOOPORIA™', 'THE FOUR by HOOPORIA™: four basketball challenges, one champion. RECALL, RECOGNITION, REPLAY and FORTRESS, 60 seconds each. Free to play, in English and Spanish.', 'four', 'en'),
 'four-leaderboard.html': (M + '/four-leaderboard.html', 'THE FOUR: Practice Rankings | HOOPORIA™', 'Practice rankings of THE FOUR, the free basketball challenge by HOOPORIA™. Mejores campeonatos de práctica por jugador.', 'four', 'es'),
 'four-rules.html': (M + '/four-rules.html', 'THE FOUR: Reglas · Rules | HOOPORIA™', 'Reglas de competidores de THE FOUR, en español e inglés. Competitor rules of THE FOUR, the free basketball challenge by HOOPORIA™.', 'four', 'es'),
}
ES = (B + '/es/', 'HOOPORIA™ | Baloncesto reinventado: todas las experiencias, un pase', 'Dominó de baloncesto, solo o 1 contra 1, lecciones gratis con BRUNO y cuatro programas de entrenamiento. Un pase lo abre todo: $1.99 por 90 días.', 'hooporia-basketball-dominoes', 'es')
ORG = {'@type': 'Organization', '@id': B + '/#org', 'name': 'Gostar Digital LLC', 'brand': {'@type': 'Brand', 'name': 'HOOPORIA'}, 'url': 'https://gostardigital.com/', 'address': {'@type': 'PostalAddress', 'addressLocality': 'Loíza', 'addressRegion': 'PR', 'addressCountry': 'US'}}
LANGS = ['en', 'es-PR', 'pt', 'fr', 'de', 'it', 'fil', 'ja', 'ko', 'zh', 'hi', 'id', 'ar', 'th']
def offer(url): return {'@type': 'Offer', 'price': '1.99', 'priceCurrency': 'USD', 'availability': 'https://schema.org/InStock', 'url': url, 'seller': {'@id': B + '/#org'}}
def ld(f, a, d, pic, lang):
    img = f'{B}/share/{pic}.jpg'; g = []
    if a in (B + '/', B + '/es/'):
        g = [ORG, {'@type': 'WebSite', '@id': B + '/#site', 'name': 'HOOPORIA', 'alternateName': ['HOOPORIA.COM', 'The World of HOOPORIA'], 'url': B + '/', 'inLanguage': ['en', 'es-PR'], 'publisher': {'@id': B + '/#org'}},
             {'@type': 'Product', 'name': 'HOOPORIA™ ALL EXPERIENCES, 90-day pass', 'description': d, 'image': img, 'brand': {'@type': 'Brand', 'name': 'HOOPORIA'}, 'offers': offer(a + '#buy')}]
    elif 'training-camp' in a:
        g = [ORG, {'@type': 'Course', 'name': "BRUNO'S TRAINING CAMP", 'description': d, 'url': a, 'image': img, 'isAccessibleForFree': True, 'inLanguage': LANGS, 'provider': {'@id': B + '/#org'}, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'category': 'Free'}, 'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'Online', 'courseWorkload': 'PT20M'}}]
    elif '/training/capicu/' in a:
        g = [ORG, {'@type': 'VideoGame', 'name': 'HOOPORIA™ CAPICÚ TRAINING CENTER', 'description': d, 'url': a, 'image': img, 'genre': 'Basketball', 'gamePlatform': 'Web browser', 'operatingSystem': 'Any', 'applicationCategory': 'Game', 'inLanguage': LANGS, 'publisher': {'@id': B + '/#org'}}]
    elif '/shot-clock/' in a or '/dominoes/' in a or '/cinematic/' in a and a.endswith('/') or a == M + '/':
        name = {'hooporia-basketball-dominoes': 'HOOPORIA™ BASKETBALL DOMINOES', 'shot-clock': 'HOOPORIA™ SHOT CLOCK', 'infinity': 'HOOPORIA™ INFINITY', 'prism': 'HOOPORIA™ PRISM', 'pulse': 'HOOPORIA™ PULSE', 'four': 'HOOPORIA™ THE FOUR'}[pic]
        g = [ORG, {'@type': 'VideoGame', 'name': name, 'description': d, 'url': a, 'image': img, 'genre': 'Basketball', 'gamePlatform': 'Web browser', 'operatingSystem': 'Any', 'applicationCategory': 'Game', 'inLanguage': ['en', 'es-PR'], 'publisher': {'@id': B + '/#org'}}]
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False).replace('</', '<\\/') + '</script>\n' if g else ''
def head(f, m):
    a, t, d, pic, lang = m; e = lambda s: html.escape(s, quote=True); img = f'{B}/share/{pic}.jpg'
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">\n' for l, u in (('en', B + '/'), ('es', B + '/es/'), ('x-default', B + '/'))) if a in (B + '/', B + '/es/') else ''
    return (f'{A}\n<title>{e(t)}</title>\n<meta name="description" content="{e(d)}">\n<link rel="canonical" href="{a}">\n{alt}<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/brand/hooporia-icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/share/icon-180.png">\n'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="HOOPORIA"><meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(d)}"><meta property="og:url" content="{a}">'
            f'<meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(t)}"><meta property="og:locale" content="{"es_PR" if lang == "es" else "en_US"}">'
            f'<meta name="twitter:card" content="summary_large_image">\n{ld(f, a, d, pic, lang)}{Z}')
def put(s, block):
    if A in s: return s[:s.index(A)] + block + s[s.index(Z) + len(Z):]
    h = s.index('</head>'); top, rest = s[:h], s[h:]
    top = re.sub(r'\n?<meta name="description"[^>]*>', '', top, count=1); top = re.sub(r'\n?<link rel="(?:canonical|icon)"[^>]*>', '', top)
    assert len(re.findall(r'<title>.*?</title>', top, re.S)) == 1; return re.sub(r'<title>.*?</title>', lambda _: block, top, count=1, flags=re.S) + rest
W = lambda p, s: (p.parent.mkdir(parents=True, exist_ok=True), p.write_bytes(s.encode('utf-8')))
rd = lambda p: p.read_bytes().decode('utf-8')
def words(s):   # the page's own dictionary, read by node, so the static text is always the approved text
    i = s.index('var T={'); j = s.index("var lang='en'", i); return json.loads(subprocess.run(['node', '-e', s[i:j] + ';process.stdout.write(JSON.stringify(T))'], capture_output=True, check=True).stdout)
def fill(s, t):   # the text is already in the page before any script runs
    e = lambda x: html.escape(x, quote=False)
    s = re.sub(r'(<(\w+)[^>]*\bdata-i="(\w+)"[^>]*>)([^<]*)(</\2>)', lambda m: m[1] + (e(t[m[3]]) if isinstance(t.get(m[3]), str) else m[4]) + m[5], s)
    s = re.sub(r'(<ul[^>]*\bdata-l="(\w+)"[^>]*>).*?(</ul>)', lambda m: m[1] + ''.join(f'<li>{e(x)}</li>' for x in t[m[2]]) + m[3], s, flags=re.S)
    return s
home = rd(R / 'home.html'); T = words(home); en = put(fill(home, T['en']), head('home.html', P['home.html'])); W(R / 'home.html', en)
v = "var lang='en';try{"; assert en.count(v) == 1; i = en.index(v); j = en.index('\n', i)
es = put(fill(en[:i] + "var lang='es';try{localStorage.getItem('rp-lang')||localStorage.setItem('rp-lang','es')}catch(e){}   // this address is the Spanish edition" + en[j:], T['es']), head('es', ES)).replace('<html lang="en">', '<html lang="es">', 1); W(R / 'es/index.html', es)
for f, m in P.items():
    if f != 'home.html': W(R / f, put(rd(R / f), head(f, m)))
c = en   # /cinematic/ is the same page; its preferred address is the home page
for a, b in (('/cinematic/media/', 'media/'), ('/cinematic/infinity/', 'infinity/index.html'), ('/cinematic/prism/', 'prism/index.html'), ('/cinematic/pulse/', 'pulse/index.html')): c = c.replace(a, b)
W(R / 'cinematic/index.html', c)
u = [B + '/', B + '/es/'] + [P[f][0] for f in P if P[f][0].startswith(B) and f != 'home.html']
alt = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{x}"/>' for l, x in (('en', B + '/'), ('es', B + '/es/'), ('x-default', B + '/')))
W(R / 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + ''.join(f'<url><loc>{x}</loc>{alt if x in (B + "/", B + "/es/") else ""}<lastmod>{DAY}</lastmod></url>\n' for x in u) + '</urlset>\n')
W(R / 'robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {B}/sitemap.xml\n'); print(len(P) + 2, 'pages,', len(u), 'addresses in the sitemap')
for f, m in {**P, 'es': ES}.items(): print(len(m[1]), len(m[2]), f)
