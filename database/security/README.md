# Security migration · 15 Dec 2026 · legacy functions and open reads

**Status: prepared and tested locally. NOT executed. Needs executive approval.**
Project: `sdaphocueugzfvjovuxd` (HOOPORIA).

| File | Purpose |
|---|---|
| `20261215_legacy_guards.sql` | The migration (one transaction). |
| `20261215_legacy_guards_ROLLBACK.sql` | Restores the exact production state of 15 Dec 2026. |
| `not-approved/20261215_optional_retire_challenge_edits.sql` | **NOT APPROVED, DO NOT EXECUTE.** Pledge challenges are preserved (executive decision, 15 Dec 2026). Kept as a record only. |
| `test_setup_local.sql`, `test_probe_local.sh` | Local test: production function bodies and rules on a throwaway Postgres. |

## Corrections
1. `require_admin()` added: raises `not authorized` unless the signed-in email is in `app_admins` (existing `is_admin()` rule).
2. Admin-only, public key removed: `billing_queue`, `bw_codes_list`, `bw_code_off`, `bw_links`, `bw_link_team`, `bw_unlink_team`, `bw_entry_list`, `bw_entry_drop`, `bw_requests_pending`, `cancel_game`. Bodies identical to production plus the one guard line.
3. Open read rules removed: `payouts` (admin rule stays), `bm_coupon_states`, `bm_offers` (Basketball Money retired).

## Impact
- Admin panel (admin-coach-PLATFORM): keeps working when signed in as the owner account (in `app_admins`). Signed out, those calls now return an error instead of data.
- Payments server: service key, unaffected.
- marcadorpr public pages: unaffected (`bw_request_states` untouched).
- THE FOUR, Coach View, licences, gym board: untouched.
- After migration, retired `bm_coupon_states` / `bm_offers` are readable only with the service key.
- No table, column or row is deleted.

## Local verification (before → after → rollback)
Public key: all 10 functions work → all DENIED → all work again.
Signed-in non-admin: work → `not authorized` → work again.
Signed-in admin: identical results before and after.
Open reads (payouts, bm_*): public 1 row → 0 → 1 row. Admin still reads payouts.
Refused calls write nothing. Migration re-applies cleanly after rollback.

## Not covered (by design, see report)
- `hooporia_mobi_runs` / `hooporia_mobi_players`: the public key can add named 18+ rows (needed by the current games). They feed Coach View only; THE FOUR Tier 1 rankings use separate server-only tables, so they cannot be affected.
- Public "insert" rules on game standings tables: by design for those boards.

## Pre-flight (built into the migration)
Before changing anything, the migration checks, inside its own transaction, that:
- each of the 10 functions still matches the reviewed production version (whitespace-normalised MD5, read from production on 15 Dec 2026);
- `require_admin()` does not exist yet (so it cannot run twice);
- `is_admin()` and the admin list exist.
If any check fails it stops with `PRE-FLIGHT: …` and **nothing changes**. Tested locally: clean → applies; second run → refused; one function altered → refused, nothing changed.

## Production compatibility (re-confirmed 15 Dec 2026, read-only)
- No other database function or view calls any of the 10 functions.
- Their only caller in code is the admin panel (admin-coach-PLATFORM), which sends the signed-in session; the owner account is in `app_admins`.
- Pledge challenges: untouched (their open edit rules stay).

## Controlled execution (only after executive authorization)
1. Run `20261215_legacy_guards.sql` as one script in the Supabase SQL editor (or via the connector). Expect `PRE-FLIGHT OK: 10 functions match`.
2. Verify, as the public key: each of the 10 functions returns `permission denied`; `payouts`, `bm_offers`, `bm_coupon_states` return no rows.
3. Verify, signed in as the owner in the admin panel: team links, tournament entries, codes and cancel-game still work.
4. If anything is wrong: run `20261215_legacy_guards_ROLLBACK.sql` (restores the exact previous state). Rollback tested locally.
