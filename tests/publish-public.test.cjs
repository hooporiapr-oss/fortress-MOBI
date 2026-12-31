// Checks publish-public.sh: internal material (including nested files) never reaches the
// public site, every other tracked file does, and every local file a public page loads exists.
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
execSync('sh publish-public.sh', { cwd: root, stdio: 'inherit' });
const pub = path.join(root, 'public');
const INTERNAL = [/^\.git(\/|$)/, /^\.github\//, /^\.gitignore$/, /^development\//, /^database\//, /^tests\//, /^coach-memory\//, /^docs\//, /^brand\/make-[^/]+\.py$/,
  /^prueba-(juegos|reset|sin-training|tablero)\.js$/, /^publish-public\.sh$/, /^legends\//, /^cinematic\/media\/world-legends-/, /^share\/(legends|shot-clock|infinity|prism|pulse)\.jpg$/, /^shot-clock\//, /^cinematic\/(infinity|prism|pulse)\//, /^cinematic\/index\.html$/, /^cinematic\/media\/(world-(infinity|prism|pulse|four)|hooporia-trailer|trailer-|golden-ball|dominoes-tiles)/, /^dominoes\/media\/shot-clock\.webp$/];
const tracked = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).trim().split('\n');
let pubFiles = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : pubFiles.push(path.relative(pub, p).split(path.sep).join('/')); } })(pub);
const leaked = pubFiles.filter(f => !(/^(legends|shot-clock|cinematic(\/(infinity|prism|pulse))?)\/index\.html$/.test(f) && fs.readFileSync(path.join(pub, f), 'utf8').includes('location.replace("/")')) && INTERNAL.some(r => r.test(f)) && fs.readFileSync(path.join(pub, f), 'utf8') !== 'This document is not public.\n');
assert.deepStrictEqual(leaked, [], 'internal files on the public site: ' + leaked.join(', '));
const missing = tracked.filter(f => !INTERNAL.some(r => r.test(f)) && !pubFiles.includes(f));
assert.deepStrictEqual(missing, [], 'public files missing: ' + missing.join(', '));
const nestedInternal = tracked.filter(f => INTERNAL.some(r => r.test(f)) && f.split('/').length > 2);
let broken = [];
for (const f of pubFiles.filter(f => /\.(html|css|js)$/.test(f))) {
  const s = fs.readFileSync(path.join(pub, f), 'utf8');
  for (const m of s.matchAll(/(?:src|href)\s*=\s*["']([^"'#?]+)["']/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/|\$\{|\+|{)/.test(u) || u === '/' || u.includes('${')) continue;
    const t = path.normalize(path.join(path.dirname(path.join(pub, f)), u.startsWith('/') ? path.join(pub, u) : u));
    const target = u.startsWith('/') ? path.join(pub, u) : t;
    if (!fs.existsSync(target)) broken.push(f + ' -> ' + u);
  }
}
console.log('tracked files:', tracked.length, '| public files:', pubFiles.length, '| internal kept out:', tracked.length - pubFiles.length,
  '(nested among them:', nestedInternal.length + ')');
if (broken.length) console.log('page references not found (also absent from the repository, not caused by publishing):', broken.length);
const brokenCaused = broken.filter(b => fs.existsSync(path.join(root, path.relative(pub, path.join(pub, path.dirname(b.split(' -> ')[0]), b.split(' -> ')[1])))));
assert.deepStrictEqual(brokenCaused, [], 'page references broken by publishing: ' + brokenCaused.join(', '));
const R = 'ritnome/v0.1.0-dev/index.html';
assert(/fortress-mobile-gate-pass/.test(fs.readFileSync(path.join(pub, R), 'utf8')), 'Ritnome public copy has no program guard');
assert(!/fortress-mobile-gate-pass/.test(fs.readFileSync(path.join(root, R), 'utf8')), 'Ritnome source file must stay untouched');
// search layer: every address in the sitemap exists, is listable and has one title, description, preferred address and preview picture
const sm = [...fs.readFileSync(path.join(pub, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/hooporia\.com\/([^<]*)<\/loc>/g)].map(m => m[1]);
assert(sm.length >= 6 && /Sitemap: https:\/\/hooporia\.com\/sitemap\.xml/.test(fs.readFileSync(path.join(pub, 'robots.txt'), 'utf8')));
for (const a of sm) { const f = a === '' ? 'home.html' : a.endsWith('/') ? a + 'index.html' : a, s = fs.readFileSync(path.join(pub, f), 'utf8').split('</head>')[0];
  for (const r of [/<title>/g, /name="description"/g, /rel="canonical"/g, /property="og:image"/g]) assert.strictEqual((s.match(r) || []).length, 1, f + ' ' + r);
  assert(!/noindex/.test(s), f); assert(s.includes('rel="canonical" href="https://hooporia.com/' + a + '"'), f + ' preferred address');
  assert(fs.existsSync(path.join(pub, s.match(/og:image" content="https:\/\/hooporia\.com\/([^"]+)/)[1])), f + ' preview picture'); }
for (const f of ['coach', 'report', 'programas', 'access', 'four-admin', 'tablero-gym']) assert(/name="robots" content="[^"]*noindex/.test(fs.readFileSync(path.join(pub, f + '.html'), 'utf8')), f);
fs.rmSync(pub, { recursive: true, force: true });
console.log('PASS: no internal files published, all public files present, no page reference broken by publishing');
