# HOOPORIA™ BASKETBALL DOMINOES (hooporia.com/dominoes/)
Directive: John Burgos, 2026-12-28 23:13, 23:15 and 23:18. STATUS: for private executive evaluation. Not released; no price, pass, homepage link or public address.
An independent copy of the approved eDOMINOS™ arena with numbered basketballs (0 to 6, one design, one palette). eDOMINOS™ is only read, never changed.
`derive.py <edominos repository> [eval]` builds it and lists every difference; `words.json` holds the words, English and Puerto Rican Spanish.
BRUNO™ teaches with prerecorded narration only (bori-platform, meet/bruno-hooporia, 19 lines in two languages). No live conversation, microphone, AI or live voice.
Tests: tests/same-game.py (every line of code compared), tests/play.py (real games, whole lesson, all screens), tests/voice.py; and eDOMINOS™'s own suite speed/test_imperial_arena.py run on this build.

Presentation (directives 2026-12-28 23:37, 23:39 and 23:50): GRAND OPENING -> BRUNO's HOW TO PLAY (audio ON) -> GAME SELECTION -> THE ARENA. `opening.html`, `opening.js`.
Films: `film/` holds the web copies. Masters: branch masters/hooporia-grand-opening-2026-12-28 (approved portrait, unaltered; landscape made from it by land.py: no generation, no stretching; the soundtrack of both is the original track, bit for bit).
BRUNO: `voice/` holds his recordings, copied once from heybori.app with John Burgos's authorization of 2026-12-29 00:05 (SOURCES.txt, SHA256SUMS), and the game serves them itself. 35 of 38: MISSING.txt lists the 3 to be recorded on January 1, 2027.
Sign: corrected to RISE TO THE CHALLENGE in both editions (sign.py, signfix.py on the masters branch); the original film is kept unaltered there.
Lesson: the 4-second shot clock runs exactly as approved, but the next screen waits until BRUNO has finished his sentence (it used to cut him off).
More tests: tests/real-voice.py (records what comes out of the loudspeaker and compares it with every original recording), tests/journey.py, tests/webkit.py, tests/voice.py.

Review screen (directive 2026-12-29, 07:15): `review.html` -> hooporia.com/dominoes/review/ (not linked, not indexed, English). Only exceptional performances wait there: APPROVE, DO NOT COUNT, and the decision can be changed.
Access: the phone asks for access and shows a six-character code; that code is set once as HOOPORIA_ADMIN_CODE on the championship service. No password. It has no power over CINCAZO. Tested by ritnome-esports championships/server/hooporia/test.py.
Weekly stories: story n premieres on January 8, 2027 + 7 x (n - 1) days, midnight in Puerto Rico; story 52 on December 31, 2027 (development/gallery/gallery.html).

LEGEND BASKETBALL (directive 2026-12-29, 09:58): the navy-and-gold official basketball. `ball/LEGEND-BASKETBALL-MASTER.png` is the approved numberless artwork, unaltered (SHA-256 a342e122...). `ball/make.py` makes the 28 dominoes and 7 center basketballs (media/tiles.js) and proves the artwork behind every number is the same; `tests/tiles.py` checks that every picture is on the screen at every frame at 120 BPM.
Rollback: branch masters/hooporia-dominoes-original-basketball holds the complete game and homepage with the earlier basketball.

THE LEGENDARY JOURNEY™ (directives 2026-12-29, 11:29 and 11:31): `journey.js`, `journey.html`, `journey/make.py`. The arena of every game mode; it only reads the number of matched dominoes. 0-4 Celestial, 5-9 Crimson, 10-14 Sapphire, 15-19 Emerald, 20-28 THE CONVERGENCE (THE FINAL SHOT begins at 27). Each round of a championship is a complete journey. BRUNO's lesson keeps its approved arena.
WHIZ's originals: journey/art/, never altered (landscape received 2026-12-29 12:05; portrait taken from them until native portraits arrive as <kingdom>-portrait.png). Then journey/make.py and derive.py.
Invitations: `invite.js` (game selection, end of the lesson, free practice results; never during a game). Test: tests/legendary.py.

THE GOLDEN DOMINO (directive 2026-12-29 12:25), one identity in every kingdom, mode and lesson. Official numberless artworks in `ball/`, unaltered and never stretched: `GOLDEN-DOMINO-MASTER.png` (all 28 dominoes), `GOLDEN-BASKETBALL-MASTER.png` (both center targets). Numbers 9% taller than before with a stronger dark outline.
Rollback: branch masters/hooporia-dominoes-navy-basketball (the complete game with the navy-and-gold basketball and the Journey); masters/hooporia-dominoes-original-basketball (the first one).
