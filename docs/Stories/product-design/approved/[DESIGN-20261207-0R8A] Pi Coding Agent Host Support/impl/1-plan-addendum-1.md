---
id: c7cb0e5f
type: Implementation Plan Addendum
title: DESIGN-20261207-0R8A — Plan Addendum 1: Drop Skill Exclusions
description: Scope change agreed at the Test sign-off that removes the pi skill exclusion entries from the harness
tags: [implementation-harness, pi, host support, plan addendum]
generated: { by: process:dev-test, at: 2026-12-07T18:00:00Z }
updated: { by: process:dev-test, at: 2026-12-07T18:00:00Z }
---

# DESIGN-20261207-0R8A — Plan Addendum 1: Drop Skill Exclusions

[1-plan.md](1-plan.md) stays as approved. This addendum changes it from the Test sign-off onwards.

## Why

The developer decided at the Test sign-off: "eliminate possibility of excluding skills... pi works with pi folder... if project runs both it should be solved on the project lvl, not canonical harness".
Pi already prefers `.pi/skills` when a same-name skill also sits in `.agents/skills`, so exclusions only silence a duplicate warning.
Removing them keeps the canonical harness free of a cross-provider coupling and simplifies scripts, references and tests.
This is a deviation from AD-5, recorded as RF-18.

## Changes to the plan

- **AC-7** becomes: `.pi/settings.json` renders `settings.pi` only. The planner, renderer and materializer carry no `skill_exclusions`, and launch never edits a project's `skills` list.
- **AC-11:** the `## Pi` section states that pi warns about same-name skills in `.agents/skills`, that `.pi/skills` wins, and that a project silences the warning in its own `.pi/settings.json` or with `pi config`. The exclusion-rule clause is dropped.
- **AC-14:** the two exclusion rules (never harvest exclusion entries, refresh on apply) are dropped. The remaining three rules stay. Harvest treats any `skills` entries in `.pi/settings.json` as project-owned local settings.
- **AC-17**, row 10: a duplicate-skill warning in a Codex+pi project is expected and documented. It is not a failure.

## Step 10 — Remove skill exclusions

**Changes:**

- `scripts/plan-provider-launch.mjs`: remove `piSkillExclusions` and the `skill_exclusions` plumbing.
- `scripts/provider-adapter.mjs`, `scripts/lib/mcp-config.mjs`: remove the `skillExclusions` argument; pi settings are `settings.pi`.
- `scripts/materialize-launch.mjs`: remove the `skill_exclusions` validation; keep the `dropped_tools` checks.
- `references/launch/01b-launch-install.md`, `references/launch/08-provider-launch.md`: drop the exclusion rule; add the duplicate-warning note and the project-level fix.
- `references/patch/04-patch-harvest.md`, `05-patch-apply.md`, `06-patch-state.md`: drop the exclusion rules.
- `apps/implementation-harness-e2e/src/tests/unit/pi-provider.spec.ts`: replace the exclusion cases with one case that asserts no `skills` key is rendered and no `skill_exclusions` is planned. Drop the two AC-14 exclusion cases. Add a content check for the duplicate-warning note.

This repository's own `.pi/settings.json` keeps its exclusions: that is the project-level solution.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`, `:typecheck`, `:lint`, ESLint on `skills/implementation-harness/{scripts,bin}`, and the plain-English check on the changed references.
> Expected: all pass, and `grep -rn "skill_exclusions\|skillExclusions\|piSkillExclusions" skills/implementation-harness` returns nothing.
