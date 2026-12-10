---
status: pending-triage
timestamp: 2026-12-10T15:02:21Z
---

# Skillget security audit fails the public repo on Code

## Observation

The developer shared a screenshot of the Skillget listing for
`dataart-artisyn-implementation-harness` (skillget.dev, audit dated Nov 15, 2026).
The overall verdict is FAIL. Code is FAIL, Health is WARN (only 9 stars), and
Permissions is PASS. The developer asks for it to be fixed.

Code findings, as listed:

- `exec()` in `.canonical-implementation-harness/canonical/docs/.og/cli.mjs`
- `exec()` and `spawnSync` in `.canonical-implementation-harness/canonical/docs/.og/cli.test.mjs`
- `fs.rmSync` in `.canonical-implementation-harness/canonical/docs/.og/cli.test.mjs`
- `fs.rmSync` in `.canonical-implementation-harness/canonical/skills/design/scripts/design-metrics.mjs`

## Evidence

Checked against `main` at `9044f70` on 2026-12-10:

- The repo root has no `.canonical-implementation-harness/` folder; it moved to
  `skills/implementation-harness/` in `ffff38c`. But 134 files are still tracked under
  `.harness/evolve/*/candidate/`, and several of them keep the old path, for example
  `.harness/evolve/20261115T000300Z-og-ignore-file/candidate/.canonical-implementation-harness/canonical/docs/.og/cli.mjs`
  and `cli.test.mjs`. These are probably what the scanner read. Not confirmed: we do
  not know how Skillget builds paths or which commit it scanned.
- The `exec()` hits in those snapshots look like false positives. They are SQLite calls
  (`db.exec(SCHEMA)`, `sqlDb.exec("SELECT ...")`), not shell execution.
- No tracked file matches the flagged `design-metrics.mjs` path today. Only
  `INTENT.md` exists under `candidate/.../skills/design/`. The live copy is
  `skills/implementation-harness/canonical/skills/design/scripts/design-metrics.mjs`.
  It does not match `rmSync` or `exec` by grep. The scan may be older than this commit.
- The current canonical sources still use the flagged APIs on purpose:
  `docs/.og/cli.mjs:410` calls `spawnSync('git', ...)`, and `cli.test.mjs` uses
  `spawnSync` and `fs.rmSync` on temp dirs in many places. So a fresh scan would
  likely still flag the shipped package, even with the stale snapshots removed.
- The page shows `â€"` where an em dash should be. That is a Skillget encoding bug,
  not ours.

## Impact

The public listing shows FAIL beside the harness name. That can put off adopters
and reviewers who look at the badge, not the details. Reported by the developer; no
data on adoption effect.

## Open questions for triage

- Should evolve candidate snapshots (`.harness/evolve/*/candidate/`) stay in git, or
  be kept local or archived out of the scanned tree?
- Can Skillget be told which paths to scan, or given a manifest of expected process and
  file-system use (a `SECURITY.md` note, an allowlist, a re-scan request)?
- Should tests and dev tools (`cli.test.mjs`) ship in the package at all?
- Is the `spawnSync('git')` in the operational graph CLI acceptable as declared
  behaviour, or should it be documented where scanners and adopters can see it?
