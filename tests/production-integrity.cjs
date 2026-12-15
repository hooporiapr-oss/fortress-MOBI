'use strict';
/* PRODUCTION INTEGRITY — runs on every pull request to main.
   Every manifest.json in the repository that records a "files" map of SHA-256
   fingerprints is checked: each listed file must exist and match its recorded
   fingerprint exactly. A protected file can change only together with its
   fingerprint, in a reviewed pull request. */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = process.cwd(), skip = new Set(['.git', 'node_modules']);
const manifests = [];
(function walk(d){ for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  if (skip.has(e.name)) continue; const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (e.name === 'manifest.json') manifests.push(p);
} })(root);
let checked = 0, failed = 0;
for (const m of manifests) {
  let j; try { j = JSON.parse(fs.readFileSync(m, 'utf8')); } catch (e) { continue; }
  if (!j || typeof j.files !== 'object' || !j.files) continue;
  const dir = path.dirname(m);
  for (const [name, want] of Object.entries(j.files)) {
    if (!/^[0-9a-f]{64}$/.test(String(want))) continue;
    const f = path.join(dir, name), rel = path.relative(root, f);
    checked++;
    if (!fs.existsSync(f)) { failed++; console.log('MISSING  ' + rel); continue; }
    const got = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
    if (got !== want) { failed++; console.log('CHANGED  ' + rel + '\n  recorded ' + want + '\n  actual   ' + got); }
    else console.log('OK       ' + rel);
  }
}
console.log(checked + ' protected files checked, ' + failed + ' failed');
if (!checked) { console.log('No protected files found'); process.exit(1); }
process.exit(failed ? 1 : 0);
