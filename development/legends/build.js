// node development/legends/build.js        -> legends/ (index.html, cards/), the page of hooporia.com/legends/
// node development/legends/build.js eval   -> /tmp/legends-eval.html, one private file for executive evaluation
const fs = require('fs'), path = require('path'), crypto = require('crypto'), H = __dirname, rd = f => fs.readFileSync(path.join(H, f), 'utf8'), bin = f => fs.readFileSync(path.join(H, f)), E = require('./src/engine.js');
const evaluation = process.argv[2] === 'eval', OUT = path.join(H, '../../legends'), font = w => 'data:font/woff2;base64,' + bin(`fonts/barlow-condensed-latin-${w}-normal.woff2`).toString('base64');
const name = id => id + '.' + crypto.createHash('sha256').update(bin(`cards/${id}.webp`)).digest('hex').slice(0, 10) + '.webp', url = id => evaluation ? 'data:image/webp;base64,' + bin(`cards/${id}.webp`).toString('base64') : 'cards/' + name(id);
const put = (h, k, v) => { if (h.split(k).length !== 2) throw new Error('placeholder ' + k); return h.replace(k, () => v); };
const app = put(rd('src/app.js'), '__IMAGES__', JSON.stringify(Object.fromEntries(E.DECK.map(c => [c.id, url(c.id)]))));
let h = rd('src/index.html');
for (const [k, v] of [['__F600__', font(600)], ['__F800__', font(800)], ['__FAN__', ['KS', 'KH', 'KD', 'KC'].map((c, i) => `<img src="${url(c)}" alt="" style="--a:${[-33, -11, 11, 33][i]}deg">`).join('')], ['__BACK__', evaluation ? '' : '<a href="/" data-t="back0"></a>'], ['__ENGINE__', rd('src/engine.js').replace(/^\/\/.*\n/gm, '')]   /* the rules, without their title comment */, ['__APP__', app]]) h = put(h, k, v);
if (E.DECK.length !== 52) throw new Error('deck'); if (/parejas|valentina|naipes bor.{0,8}parejas|cincazo|domin/i.test(h.replace(/base64,[A-Za-z0-9+/=]+/g, '').replace(/^\/\/.*$/gm, ''))) throw new Error('another property is named in LEGENDS');
if (evaluation) { fs.writeFileSync('/tmp/legends-eval.html', h); console.log('eval', h.length >> 10, 'KB'); }
else { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'cards'), { recursive: true }); fs.writeFileSync(path.join(OUT, 'index.html'), h); for (const c of E.DECK) fs.copyFileSync(path.join(H, `cards/${c.id}.webp`), path.join(OUT, 'cards', name(c.id))); console.log('site', h.length >> 10, 'KB page, 52 cards'); }
