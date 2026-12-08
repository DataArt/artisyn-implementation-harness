---
id: 34473de2
type: Implementation Plan Addendum
title: DESIGN-20261207-0R8A — Plan Addendum 2: Incremental Launches
description: Fix agreed at the Document deviation audit so shared AGENTS.md planning and next-step hints see every installed provider
tags: [implementation-harness, pi, host support, plan addendum]
generated: { by: process:dev-document, at: 2026-12-07T19:00:00Z }
updated: { by: process:dev-document, at: 2026-12-07T19:00:00Z }
---

# DESIGN-20261207-0R8A — Plan Addendum 2: Incremental Launches

[1-plan.md](1-plan.md) and [addendum 1](1-plan-addendum-1.md) stay as approved. The deviation audit found two gaps when a launch adds one host to a project that already has others (RF-19, RF-20). The developer chose to fix both.

## Changes to the plan

- **AC-6** also holds for an incremental launch. When pi is launched alone into a project whose earlier verified launch installed Codex, `AGENTS.md` is planned as shared with `providers: ["codex", "pi"]` and the per-host rule. The same holds in reverse.
- **AC-13:** the hints use the union of `providers` across every verified launch run, in the order claude, pi, codex, copilot. The `verified_at` ranking is no longer needed to choose a run. The no-receipt fallback (`readersOf`) is unchanged.

## Step 11 — Installed providers across verified runs

**Changes:**

- `scripts/lib/state-root.mjs` (or a small sibling module that `bin/` can import): `installedProviders(root)` returns the union of `providers` from every launch run that has both `verification.json` and `materialization.json`, skipping malformed or empty ones.
- `scripts/plan-provider-launch.mjs`: `planInstructions()` groups the selected providers with the installed providers that share an instructions path. The installed ones only widen the shared ownership; they never add other files to the plan.
- `bin/lib/providers.mjs`: `hintProviders` uses `installedProviders`, falling back to `readersOf`. `latestLaunchProviders` is removed.
- Tests: an incremental pi-only plan into a project with a verified Codex run yields shared `AGENTS.md`. Hints after Codex-then-pi runs print both. Malformed and empty runs are skipped. Existing hint tests are updated where they asserted newest-run-only behaviour.

**Verification:**

> Run: unit, CLI unit, integration, typecheck, e2e lint and ESLint on `skills/implementation-harness/{scripts,bin}`.
> Expected: all pass.
