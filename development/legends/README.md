# HOOPORIA™ LEGENDS
Basketball speed competition for hooporia.com/legends/. ONE WORLD. ONE PASSION.
STATUS 2026-12-28 23:13: development PAUSED by John Burgos and preserved, while HOOPORIA basketball dominoes is evaluated. Nothing here is released. The 52 originals stay protected for the gallery and a future collector's edition (branch masters/hooporia-legends-cards).
Two versions, same page: TWO CENTERS (`src/`) and SINGLE CENTER (`src/single/`, evaluation only). Both: one rank higher or lower, any suit; a suit or color alone is never a play. NAIPES BORICUAS keeps its own rule.
`derive.py <plena/parejas/src>` makes the two-center game from the approved nine-card game and lists every change; `derive_single.py` makes the single-center one from it.
THE GALLERY is free. THE ARENA needs the LEGENDS pass, $1.99 for 90 days, apart from the trilogy. `shop.js` makes the pass from store/store.js without changing it. `store/gostar-store-v18.ts` is the prepared store function (only adds the LEGENDS pass to version 17). NOT deployed.
Cards: `cards.py <originals>` (same proportions; only correction: the lower index of the Ten of Spades, at his request).
Build: `node development/legends/build.js [eval] [single]`. Tests: tests/rules.test.js, single.test.js, same-game.py, arena.py [single], site.py, store/gostar-store.test.ts.
Font: Barlow Condensed, SIL Open Font License (fonts/LICENSE).
