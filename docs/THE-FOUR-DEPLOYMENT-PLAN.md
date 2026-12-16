# THE FOUR 13+ release: coordinated deployment plan

Status: PROPOSED. Nothing in this plan is authorized or executed. Each step needs its own executive authorization, and none starts until the legal items in THE-FOUR-PRIVACY-AUDIT.md section 5 are resolved.

## Why this order
The published Privacy Policy and Terms say no IP code is stored, names are not collected, and championship records are deleted after 90 days. Those statements must be true before the text goes live. So behavior changes first, the text last.

## Step 0: gate
- Legal review complete. Executive authorization recorded for each step below.
- CI green on both PRs: fortress-MOBI PR #24 and cognitivo-gym-server PR #3.
- Record current live deploy ids (static site and gym server) for rollback.

## Step 1: gym server (cognitivo-gym-server PR #3)
- Merge (squash, required check "Gym server tests").
- One manual deploy of srv-dbf3fq0n74is73fps0lg (auto-deploy stays off).
- Effect: new runs store no IP code and no client label; /four/nickname returns 410; the hourly purge call is harmless until Step 2 (an error is ignored).
- Verify: /four/estado reports on; one test run through the site shows ip_hash and client null in four_runs.
- Rollback: redeploy the previous deploy id. No data is lost either way.

## Step 2: database (sql/four_privacy.sql, separate authorization)
- Before: export the four_runs and four_station_scores rows (5 and 7 rows today). The Free plan has no point-in-time restore.
- Apply as one migration: creates four_purge(days) (service role only), clears ip_hash and client on existing rows.
- Verify: no row has ip_hash or client; four_purge exists; the public (anon) role cannot run it; get_advisors shows no new warning; one purge call returns 0.
- Rollback: drop the function. Cleared codes and purged rows cannot be restored, by design.

## Step 3: website (fortress-MOBI PR #24)
- Merge (squash, checks "test" and "Production integrity").
- One manual deploy of srv-dae6bq9t0dsc7390jth0.
- Effect: age screen, no client label, Terms and Privacy EN/ES go live.
- Verify: live files match the PR; Terms and Privacy text fetched live; the executive runs the entrance on his iPhone (age screen, a blocked birth date, a passing birth date, one championship); Ritnome direct URL check in a private tab.
- Rollback: redeploy the previous static deploy id (old entrance returns; the policy text returns to the earlier wording).

## Steps not in this release
- Self-hosting fonts (separate PR, optional).
- Gym board retention rule.
- Official or prize competitions.

## Standing rules kept
No hosted sandbox. No auto-deploy. No secret values shown. SHA-256 and report after each step, then stop.
