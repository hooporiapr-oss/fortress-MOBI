"""Search and sharing layer of HOOPORIA.COM (John Burgos, 30 Dec 2026, 02:35). python3 development/search/apply.py [site folder]
Writes ONLY the head of the public pages (title, description, address, previews, structured data), /es/, sitemap.xml and robots.txt. Design, films, games and prices are never touched.
Run it again after dominoes/derive.py, gallery/build.py or any change to home.html. Running it twice changes nothing."""
import html, json, pathlib, re, subprocess, sys
R = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.'); B = 'https://hooporia.com'; M = 'https://hooporia.mobi'; DAY = '2026-12-31'
A, Z = '<!-- search:begin -->', '<!-- search:end -->'
PASS = 'Five premium games, 90 days, $1.99, one payment, no subscription.'
P = {  # file: (address, title, description, preview picture, language)
 'home.html': (B + '/', 'HOOPORIA™ | Basketball Dominoes Online: 1-on-1 or Solo', 'Play Basketball Dominoes online, 1-on-1 with a friend or solo, first to 100. Plus SHOT CLOCK, INFINITY, PRISM and PULSE. Five games, 90 days, $1.99, no subscription.', 'basketball-dominoes', 'en'),
 'dominoes/index.html': (B + '/dominoes/', 'Basketball Dominoes: Play Online 1-on-1 or Solo | HOOPORIA™', 'Real dominoes with golden basketballs, first to 100 points. Play Basketball Dominoes online 1-on-1 with a friend, or solo against the computer. First round free.', 'basketball-dominoes', 'en'),
 'dominoes/training-camp/index.html': (B + '/dominoes/training-camp/', "BRUNO'S Training Camp: Learn to Play Dominoes Free | HOOPORIA™", 'Never played dominoes? BRUNO teaches you in ten short interactive lessons with golden basketball dominoes. Free, no registration, in 14 languages.', 'basketball-dominoes', 'en'),
 'shot-clock/index.html': (B + '/shot-clock/', 'SHOT CLOCK: Fast Basketball Domino Game | HOOPORIA™', 'Beat the clock with 28 golden dominoes. SHOT CLOCK by HOOPORIA™ is a fast matching game with daily and weekly rankings. Practice free on your phone or computer.', 'shot-clock', 'en'),
 'legends/index.html': (B + '/legends/', 'HOOPORIA™ LEGENDS: Free Basketball Fantasy Art Gallery', '52 legends, four kingdoms, one universe. Explore the free HOOPORIA™ LEGENDS art gallery and its cinematic stories, with a new legend every Friday from April 2027.', 'legends', 'en'),
 'cinematic/infinity/index.html': (B + '/cinematic/infinity/', 'INFINITY: Basketball Number Game | HOOPORIA™', 'Numbered basketballs orbit center court. Find them in order, from 1 to the last. Play INFINITY by HOOPORIA™ on your phone or computer, with a free preview.', 'infinity', 'en'),
 'cinematic/prism/index.html': (B + '/cinematic/prism/', 'PRISM: Basketball Pattern Game | HOOPORIA™', 'A pattern of basketballs lights up in gold and returns with one ball changed. Can you find it? Play PRISM by HOOPORIA™, with a free preview.', 'prism', 'en'),
 'cinematic/pulse/index.html': (B + '/cinematic/pulse/', 'PULSE: Basketball Rhythm Game | HOOPORIA™', 'Basketball meets rhythm. Hear the call, answer it ball by ball on the beat, and build the arena anthem. Play PULSE by HOOPORIA™, with a free preview.', 'pulse', 'en'),
 'cinematic/terms.html': (B + '/cinematic/terms.html', 'Terms of Sale | HOOPORIA™', 'HOOPORIA™ terms of sale. THE COMPLETE COLLECTION: five premium games for 90 days, US$1.99, one payment, no subscription and no automatic renewal.', 'basketball-dominoes', 'en'),
 'cinematic/privacy.html': (B + '/cinematic/privacy.html', 'Privacy | HOOPORIA™', 'How HOOPORIA™ protects your privacy: no ads, no tracking and no selling of data.', 'basketball-dominoes', 'en'),
 'index.html': (M + '/', 'THE FOUR: Free Basketball Challenges | HOOPORIA™', 'THE FOUR by HOOPORIA™: four basketball challenges, one champion. RECALL, RECOGNITION, REPLAY and FORTRESS, 60 seconds each. Free to play, in English and Spanish.', 'four', 'en'),
 'four-leaderboard.html': (M + '/four-leaderboard.html', 'THE FOUR: Practice Rankings | HOOPORIA™', 'Practice rankings of THE FOUR, the free basketball challenge by HOOPORIA™. Mejores campeonatos de práctica por jugador.', 'four', 'es'),
 'four-rules.html': (M + '/four-rules.html', 'THE FOUR: Reglas · Rules | HOOPORIA™', 'Reglas de competidores de THE FOUR, en español e inglés. Competitor rules of THE FOUR, the free basketball challenge by HOOPORIA™.', 'four', 'es'),
}
ES = (B + '/es/', 'HOOPORIA™ | Dominó de baloncesto en línea: 1 contra 1 o solo', 'Juega Basketball Dominoes en línea, uno contra uno con un amigo o solo, a 100 puntos. Y también SHOT CLOCK, INFINITY, PRISM y PULSE. Cinco juegos, 90 días, $1.99, sin suscripción.', 'basketball-dominoes', 'es')
ORG = {'@type': 'Organization', '@id': B + '/#org', 'name': 'Gostar Digital LLC', 'brand': {'@type': 'Brand', 'name': 'HOOPORIA'}, 'url': 'https://gostardigital.com/', 'address': {'@type': 'PostalAddress', 'addressLocality': 'Loíza', 'addressRegion': 'PR', 'addressCountry': 'US'}}
LANGS = ['en', 'es-PR', 'pt', 'fr', 'de', 'it', 'fil', 'ja', 'ko', 'zh', 'hi', 'id', 'ar', 'th']
def offer(url): return {'@type': 'Offer', 'price': '1.99', 'priceCurrency': 'USD', 'availability': 'https://schema.org/InStock', 'url': url, 'seller': {'@id': B + '/#org'}}
def ld(f, a, d, pic, lang):
    img = f'{B}/share/{pic}.jpg'; g = []
    if a in (B + '/', B + '/es/'):
        g = [ORG, {'@type': 'WebSite', '@id': B + '/#site', 'name': 'HOOPORIA', 'alternateName': ['HOOPORIA.COM', 'The World of HOOPORIA'], 'url': B + '/', 'inLanguage': ['en', 'es-PR'], 'publisher': {'@id': B + '/#org'}},
             {'@type': 'Product', 'name': 'HOOPORIA™ THE COMPLETE COLLECTION, 90-day access', 'description': d, 'image': img, 'brand': {'@type': 'Brand', 'name': 'HOOPORIA'}, 'offers': offer(a + '#buy')}]
    elif 'training-camp' in a:
        g = [ORG, {'@type': 'Course', 'name': "BRUNO'S TRAINING CAMP", 'description': d, 'url': a, 'image': img, 'isAccessibleForFree': True, 'inLanguage': LANGS, 'provider': {'@id': B + '/#org'}, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'category': 'Free'}, 'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'Online', 'courseWorkload': 'PT20M'}}]
    elif '/shot-clock/' in a or '/dominoes/' in a or '/cinematic/' in a and a.endswith('/') or a == M + '/':
        name = {'basketball-dominoes': 'HOOPORIA™ BASKETBALL DOMINOES', 'shot-clock': 'HOOPORIA™ SHOT CLOCK', 'infinity': 'HOOPORIA™ INFINITY', 'prism': 'HOOPORIA™ PRISM', 'pulse': 'HOOPORIA™ PULSE', 'four': 'HOOPORIA™ THE FOUR'}[pic]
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
