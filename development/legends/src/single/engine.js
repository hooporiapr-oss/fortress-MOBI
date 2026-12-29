// HOOPORIA™ LEGENDS, single center · the rules, with no screen in them (used by the page and by the tests).
// ONE TARGET. NINE POSSIBILITIES. A play is ONE RANK HIGHER or ONE RANK LOWER than the center card. Suit and color never matter. King and Ace connect both ways.
// The card played becomes the new center. Nine cards always on the table; at every instant at least one can be played. Fifty plays finish the challenge.
const SUITS = 'SHDC', RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const DECK = [...SUITS].flatMap(s => RANKS.map((r, i) => ({ id: r + s, r, v: i + 1, s })));
const POS = 9, PLAYS = 50;
const higher = (c, t) => c.v === t.v % 13 + 1;      // King, then Ace
const lower = (c, t) => t.v === c.v % 13 + 1;       // Ace, then King
const fits = (c, t) => higher(c, t) || lower(c, t);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PENALTY = [3000, 4000, 5000];
const pickOne = (g, a) => a[Math.floor(g.rnd() * a.length)];
const fromReserve = (g, ok) => g.reserve.splice(ok ? g.reserve.findIndex(ok) : 0, 1)[0];                                   // the next card of the shuffled reserve, or the next one that is needed
const toReserve = (g, c) => { const n = g.reserve.length, h = n >> 1; g.reserve.splice(h + Math.floor(g.rnd() * (n - h + 1)), 0, c); };   // a card that leaves the table rests in the second half: it does not come straight back, and never in a known order

function newGame(seed) {
  const rnd = mulberry(seed), d = DECK.slice();
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const g = { rnd, center: d.splice(0, 1), table: d.splice(0, POS), reserve: d, plays: 0, misses: 0 };
  if (!anyPlay(g)) { const i = Math.floor(rnd() * POS), c = g.table[i]; g.table[i] = fromReserve(g, x => fits(x, g.center[0])); toReserve(g, c); }
  return g;
}
const options = (g, i) => fits(g.table[i], g.center[0]) ? [0] : [];
const playableAt = g => g.table.map((c, i) => i).filter(i => options(g, i).length);
const anyPlay = g => playableAt(g).length > 0;
const left = g => PLAYS - g.plays;

// The card goes to the center. On every play two positions change: the one played and another, drawn at random. When a match has to be supplied, either of the two may bring it, with equal chance.
function play(g, i) {
  const c = g.table[i]; if (!c || !fits(c, g.center[0]) || !left(g)) return false;
  const old = g.center[0], others = g.table.map((x, k) => k).filter(k => k !== i), quiet = others.filter(k => !fits(g.table[k], c)), j = pickOne(g, quiet.length ? quiet : others), gone = g.table[j];
  g.center[0] = c; g.plays++;
  const need = !others.some(k => k !== j && fits(g.table[k], c)), at = g.rnd() < .5 ? i : j, card = need && fromReserve(g, x => fits(x, c));
  for (const k of [i, j]) g.table[k] = need && k === at ? card : fromReserve(g);
  toReserve(g, old); toReserve(g, gone); return [i, j];
}
// ONE CARD. ONE BEAT.: one position, drawn at random, trades its card with the reserve. The only playable card is never taken away.
function beat(g) {
  const p = playableAt(g), i = pickOne(g, g.table.map((c, k) => k).filter(k => !(p.length === 1 && p[0] === k))), c = g.table[i];
  g.table[i] = fromReserve(g); toReserve(g, c); return i;
}
const API = { SUITS, RANKS, DECK, POS, PLAYS, PENALTY, higher, lower, fits, newGame, options, playableAt, anyPlay, left, play, beat, mulberry };
if (typeof module !== 'undefined') module.exports = API;
