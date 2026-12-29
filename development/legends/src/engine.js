// NAIPES BORICUAS™ — PAREJAS™ · the rules, with no screen in them (used by the page and by the tests).
// Three valid plays: SAME SUIT. ONE HIGHER. ONE LOWER. King and Ace connect both ways. A valid play replaces that center card.
// Table: four cards above, five below, fixed positions, two independent center cards. 52 cards: 2 open the center, 50 to play.
const SUITS = 'SHDC', RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const DECK = [...SUITS].flatMap(s => RANKS.map((r, i) => ({ id: r + s, r, v: i + 1, s })));
const POS = 9;
const sameSuit = (c, t) => c.s === t.s;
const higher = (c, t) => c.v === t.v % 13 + 1;      // King, then Ace
const lower = (c, t) => t.v === c.v % 13 + 1;       // Ace, then King
const fits = (c, t) => sameSuit(c, t) || higher(c, t) || lower(c, t);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PENALTY = [3000, 4000, 5000];

function newGame(seed) {
  const rnd = mulberry(seed), d = DECK.slice();
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const g = { rnd, center: d.splice(0, 2), table: d.splice(0, POS), reserve: d, played: [], plays: 0, misses: 0, renewals: 0, last: -1 };
  if (!anyPlay(g)) renew(g);
  return g;
}
const options = (g, i) => { const c = g.table[i]; return c ? [0, 1].filter(k => fits(c, g.center[k])) : []; };
const playableAt = g => g.table.map((c, i) => i).filter(i => options(g, i).length);
const anyPlay = g => playableAt(g).length > 0;
const left = g => g.table.filter(Boolean).length + g.reserve.length;

function play(g, i, k) {
  const c = g.table[i];
  if (!c || !fits(c, g.center[k])) return false;
  g.played.push(g.center[k]); g.center[k] = c; g.plays++;
  // the last reserve card keeps trading in, one per beat, until only two cards are left; until then a played position stays open
  g.table[i] = null; if (g.reserve.length > (left(g) > 2 ? 1 : 0)) g.table[i] = g.reserve.pop();
  return true;
}
// No card on the table fits: both center cards are renewed, with no penalty, and at least one play is always there.
function renew(g) {
  const hand = g.table.filter(Boolean); if (!hand.length) return;
  for (const c of g.center) g.played.push(c);
  const from = g.played, pick = ok => { const o = from.map((c, x) => x).filter(x => ok(from[x])); return from.splice(o[Math.floor(g.rnd() * o.length)], 1)[0]; };
  // center cards come from those already played; at the very start there are none, so the reserve lends them
  if (!from.some(c => hand.some(h => fits(h, c)))) { from.push(...g.reserve.splice(0)); const a = pick(c => hand.some(h => fits(h, c))), b = pick(() => true); g.reserve = from.splice(0); g.center = [a, b]; }
  else { const a = pick(c => hand.some(h => fits(h, c))), b = pick(() => true), k = g.rnd() < .5 ? 0 : 1; g.center[k] = a; g.center[1 - k] = b; }
  g.renewals++;
}
// ONE CARD. ONE BEAT.: one position, drawn at random, trades its card with the reserve. The only playable card is never taken away.
function beat(g) {
  if (!g.reserve.length || left(g) <= 2) return -1;
  const p = playableAt(g), ok = g.table.map((c, i) => i).filter(i => g.table[i] && !(p.length === 1 && p[0] === i));
  if (!ok.length) return -1;
  const i = ok[Math.floor(g.rnd() * ok.length)], x = Math.floor(g.rnd() * g.reserve.length);
  [g.table[i], g.reserve[x]] = [g.reserve[x], g.table[i]];
  return i;
}
const API = { SUITS, RANKS, DECK, POS, PENALTY, sameSuit, higher, lower, fits, newGame, options, playableAt, anyPlay, left, play, renew, beat, mulberry };
if (typeof module !== 'undefined') module.exports = API;
