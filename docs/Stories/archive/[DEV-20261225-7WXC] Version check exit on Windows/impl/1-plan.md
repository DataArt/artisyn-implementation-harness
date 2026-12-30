---
type: Implementation Plan
title: 'DEV-20261225-7WXC: Version check exit on Windows — Plan'
description: How the dev and design version check ends without the Windows crash, with its tests, installed copies and acceptance criteria
tags: [harness, dev, design, version-check, windows]
generated: { by: process:dev-plan, at: 2026-12-25T21:44:04Z }
updated: { by: process:dev-plan, at: 2026-12-25T21:44:04Z }
---

# DEV-20261225-7WXC: Version check exit on Windows — Plan

| Field   | Value                                         |
| ------- | --------------------------------------------- |
| Ticket  | DEV-20261225-7WXC (local ID, no GitHub issue) |
| Intent  | [0-intent.md](0-intent.md)                    |
| Branch  | `fix/version-check-windows-crash`             |
| Created | 2026-12-25                                    |

## Solution

The script stops calling `process.exit()` directly after the request. It sets `process.exitCode = 0`, prints the message and lets Node.js end on its own. A 500 ms timer that does not hold the process ends a run that an open connection keeps alive. It starts after the message is written, so no text is lost. A handler for write errors keeps exit code 0 when the reader closes stdout early.

The change stays inside the harness package and its tests. The only HLD container it touches is **Implementation Harness E2E**, which gets new unit tests. The plan reuses the work of the [evolve candidate](../../../../../.harness/evolve/20261225T211033Z-version-check-windows-exit/Report.md). They are already in the working tree.

Decisions:

- **No hard limit for DNS.** The developer left it for later; see TD-1 in the [report](2-report.md#tech-debt).
- **No delayed `process.exit()` with `setImmediate`.** It crashed in 4 of 4 runs.
- **Version stamp in Completion.** `yarn harness:version` computes the version from the commits. It therefore runs after the last harness commit.
- **No architecture audit for this plan.** One script changes and no boundary moves. `@architect` already reviewed this design in the evolve run.

## Acceptance Criteria

- [ ] `AC-1` — On Windows, ten runs in a row against the real GitHub API with the current version end with exit code 0 and print nothing.
- [ ] `AC-2` — "Harness update available" and "Harness version unknown" are printed to the last line, with exit code 0.
- [ ] `AC-3` — An unknown host, a refused connection and a server that does not answer end with exit code 0, no output, and in less than 10 seconds.
- [ ] `AC-4` — A reader that closes stdout early still gets exit code 0 and no error text.
- [ ] `AC-5` — The two canonical copies and the six installed copies of `version-check.mjs` have the same SHA-256.
- [ ] `AC-6` — The version check spec passes and says what it cannot prove. The full unit and integration suites have no failure that the unchanged commit does not have.
- [ ] `AC-7` — The diff changes no message, request, timeout, opt-out or import of the script. It changes no existing patch bundle and no other script.

## Steps

### Step 1 — Tests: how the script ends

**Changes:**

- `apps/implementation-harness-e2e/src/tests/unit/version-check.spec.ts` — four new cases for `AC-2`, `AC-4` and the shape of the fix; type: unit, framework: Vitest. A comment says that no local server reproduces the crash.

**Verification:**

> Run the spec against the old script.
> Expected: only the case for the single `process.exit()` call fails. The other new cases protect behaviour that the old script already had.

### Step 2 — Harness package: the end of the script

Depends on Step 1.

**Changes:**

- `skills/implementation-harness/canonical/skills/dev/scripts/version-check.mjs` — new `finish()` as described in the Solution
- `skills/implementation-harness/canonical/skills/design/scripts/version-check.mjs` — the identical copy

**Verification:**

> Run the same spec.
> Expected: all cases pass.
>
> Run the script on Windows against `https://github.com/robots.txt`, old and new.
> Expected: the old script ends with exit code 127, the new one with 0. This address uses no API quota.

### Step 3 — Installed copies and harness records

Depends on Step 2.

**Changes:**

- `.claude/`, `.agents/` and `.pi/` `skills/{dev,design}/scripts/version-check.mjs` — deployed through the harness's own patch bundle
- `skills/implementation-harness/patch/` — the new bundle and its registry row
- `.harness/state/` — the operation records, the index and the applied list
- `.harness/evolve/` and `.harness/reflections/triaged/` — the candidate and the reflection with its new status

**Verification:**

> Compare the SHA-256 of all eight copies.
> Expected: one value.
>
> Run `git diff --name-only` on the older bundles.
> Expected: no change.
