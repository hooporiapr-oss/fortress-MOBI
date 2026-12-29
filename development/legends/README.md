# HOOPORIA™ LEGENDS
Basketball speed competition for hooporia.com/legends/. ONE WORLD. ONE PASSION.
Gameplay: the approved NAIPES BORICUAS™ nine-card game (plena, parejas/src at main faa4a8d). `derive.py` copies the rules byte for byte and lists every change to the page; `tests/same-game.py` proves it. Never change gameplay here.
Cards: `cards.py <originals>` resizes John Burgos's 52 originals (same proportions). Only correction: the lower index of the Ten of Spades, turned 180 degrees at his request. Originals: branch masters/hooporia-legends-cards.
Build: `node development/legends/build.js` writes `legends/`. Test: `node development/legends/build.js eval`, then `python3 development/legends/tests/arena.py`.
Font: Barlow Condensed, SIL Open Font License (fonts/LICENSE).
NOT released: needs John Burgos's gameplay evaluation and authorization. No price, purchase or link from the HOOPORIA homepage has been added.
