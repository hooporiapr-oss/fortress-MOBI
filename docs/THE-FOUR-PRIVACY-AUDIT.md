# THE FOUR privacy audit and outstanding legal requirements

Prepared 15 December 2026 for executive review. Status: PROPOSED. Not merged, not deployed. The production entrance is unchanged.
This is an engineering inventory, not legal advice. Items under "Open for counsel" need a qualified reviewer.

## 1. Proposed policy
- Public play of THE FOUR: 13 and older.
- Licences, purchases, Coach View and licensed-program player profiles: 18 and older (unchanged).
- Official competitions and any prize competition: separate, 18+ reserved, with their own rules, registration and eligibility proof. None is built.

## 2. Age screen
- Asks month and year of birth in two selects with no default. It never states the required age.
- Eligible only if strictly more than 156 months have passed (day unknown, so the boundary month is not eligible).
- The answer is used once in the page and is never stored or sent. Nothing is written to localStorage.
- Session only: sessionStorage "hooporia-public" (eligible) or "hooporia-age-stop" (not eligible). Closing the tab clears both.
- Not eligible: neutral "not available right now" message; the public flag is removed, so deep links to the championship redirect.
- Known limit: a person can close the tab and enter a different date. This is a self-declaration screen, as is standard; it does not verify age.

## 3. Data inventory (public play)
| Data | Where | Before | Proposed |
|---|---|---|---|
| Birth month and year | browser only | not asked | used once, never stored or sent |
| Random device id (gostar-device-id) | browser localStorage | kept | kept; needed for one best total per device |
| device_hash (HMAC of device id) | four_runs | kept | kept; 90-day deletion |
| ip_hash (daily HMAC of IP) | four_runs | stored | NOT stored (server passes null); old values cleared by prepared SQL |
| client label | four_runs | stored | NOT sent, NOT stored |
| Nickname | four_runs | form hidden (PR #22) | no names; PLAYER-XXXX only |
| IP address | in-memory rate limiter | not stored | unchanged, not stored |
| Scores, station times, flags | four_runs, four_station_scores | kept forever | deleted after 90 days (prepared SQL) |
| Gym board (/jugador, /anotar) | gym_jugadores | random player code, best score per game, optional team code | unchanged; flagged for counsel (see 5) |
| Program profile data (jugador-hm) | licensed programs only | adults only | unchanged; sends nothing in public mode |

No email, no name, no account, no precise location, no advertising or analytics identifiers are collected in public play.

## 4. Changes in this package
- fortress-MOBI PR #24: neutral age screen, no client label, Terms and Privacy EN/ES updated.
- cognitivo-gym-server PR #3: stops storing ip_hash and client; hourly purge call (no effect until the SQL is applied).
- sql/four_privacy.sql (gym repo): four_purge(90) and one-time clearing of stored codes. PREPARED, NOT EXECUTED. Needs separate authorization. Deleted and cleared data cannot be recovered.
- The Privacy and Terms sentences about 90-day deletion and no stored IP code are true only after PR #3 is deployed and the SQL is applied.

## 5. Open for counsel
1. COPPA: confirm the neutral screen and no-collection-below-13 approach fits "actual knowledge" and the persistent identifier (device id) rules.
2. International: some countries set a digital-consent age above 13 (up to 16). Decide whether to geo-limit, raise the age, or accept the risk. UK Children's Code applies to 13 to 17 users.
3. US state laws on minors' online data and design.
4. Parental permission for 13 to 17, and a minor's capacity to accept the Terms. The Terms only recommend permission.
5. Whether device_hash is needed, and whether 90 days is the right retention.
6. Gym board codes (player code, team code) and their retention: not covered by the 90-day purge.
7. Hosting logs: Render may keep request logs with IP addresses outside our control.
8. Fonts: pages may load Google Fonts, which discloses the visitor IP to that provider. Consider self-hosting.
9. Earlier test-participant records (some under 18) stay private; confirm handling and any deletion requests.
10. Future competitions: age proof, prize eligibility, sweepstakes and skill-contest rules, and parental consent.
11. Not yet closed: gym-server name route and admin name tool (unused, no UI).

## 5a. Review results (directive of 15 Dec 2026, 19:21)
- Age eligibility stays per session. No birth data and no age-confirmation record is stored (verified in browser tests: only session flags written).
- Device identifiers: one random id in the browser (gostar-device-id) and its HMAC hash on the server. Needed for one best total per device and rate limits. Kept, disclosed, 90-day deletion of championship rows (after the SQL). Not an advertising identifier; not shared. Counsel to confirm (COPPA persistent identifier).
- Hosting logs: Render and Supabase log request IPs on their side. Not controllable from code; already disclosed in Privacy section 5. Retention periods are set by those providers and should be checked in their terms.
- Google Fonts: 6 public-play pages (index, championship, 4 stations) load Bebas Neue and Outfit from Google, which receives the visitor IP. Already disclosed in Privacy section 5. RESOLVED for public play by the self-hosted fonts PR (fonts/). Licensed-program pages (access, hub, programas, tablero-gym, warmup-final, 005-reset and the -main station pages) still use the outside font service and are disclosed in Privacy section 5.
- Historical records (read-only count, 15 Dec 2026): four_runs 5 rows, all created 15 Dec 2026 (my own and the executive's tests), 0 names, 5 with ip_hash and client (cleared by the prepared SQL). four_station_scores 7. gym_jugadores 36 anonymous codes (not purged). Licensed-program tables (hooporia_mobi_players 28, hooporia_mobi_runs 251) are adult program records, unchanged. Earlier test-participant records (some under 18) stay private; counsel to advise.
- Name registration: form hidden (PR #22); /four/nickname now returns 410 and never reaches the database (gym PR #3). The database function and the admin "Remove name" tool remain so any stored name can be removed; there are 0 stored names.
- Licensed-program functionality: unchanged (program sign-in, hub, profiles, Coach View; no station file changed).

## 6. Unchanged
Entrance design, branding, gameplay, cinematics, animations, sound and licensed-program functionality. Station files were not touched.
