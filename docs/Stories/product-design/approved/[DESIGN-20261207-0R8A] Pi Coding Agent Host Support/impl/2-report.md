---
type: Implementation Report
title: DESIGN-20261207-0R8A — Report: Pi Coding Agent Host Support
description: Living implementation report for adding pi as the fourth host of the implementation-harness package
tags: [implementation-harness, pi, host support, implementation report]
generated: { by: process:dev-context, at: 2026-12-07T13:34:39Z }
updated: { by: process:dev-context, at: 2026-12-07T13:34:39Z }
---

# DESIGN-20261207-0R8A: Pi Coding Agent Host Support — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | DESIGN-20261207-0R8A (local design ID, no GitHub issue)                                                        |
| Branch | `docs/design-20261207-0r8a-pi-host-support` (design branch reused, developer choice)                           |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement 🔄 · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                  | How found                    | What it supplied                                                                                                                                   | Gaps                                                     |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Developer message (`/dev [DESIGN-20261207-0R8A] Pi Coding Agent Host Suppor`, then "lets implement all in one session") | Developer                    | Ticket ID; direction to deliver all Efforts work items as one story                                                                                | No GitHub issue; tracker fetch skipped (local design ID) |
| [design/Report.md](../design/Report.md)                                                                                 | Approved design              | Track (Product), evidence list, `selected_artifacts: [architecture, design, stack, efforts]`, next action "/dev from solution/Efforts.md"          | —                                                        |
| [solution/Architecture.md](../solution/Architecture.md)                                                                 | Approved design              | Changed parts and paths, install/launch flow, capability fallbacks, decisions AD-1 to AD-15, docs to update                                        | —                                                        |
| [solution/Efforts.md](../solution/Efforts.md)                                                                           | Approved design              | Work items 1 to 7, "Done when" per item, delivery order; item 6 is developer-run                                                                   | Estimates left blank by design                           |
| `skills/implementation-harness/` (paths named in Architecture.md)                                                       | Search (current-state check) | All 22 named files exist; no `adaptors/pi/`; `PROVIDER_NAMES` = claude, codex, copilot; `INVOCATION_PREFIX_RE` = `/^\S{1,4}$/` (rejects `/skill:`) | —                                                        |
| `apps/implementation-harness-e2e/src/tests/unit/`                                                                       | Search                       | `copilot-provider.spec.ts`, `provider-config.spec.ts`, `provider-launch.spec.ts` exist as models for `pi-provider.spec.ts`                         | —                                                        |
| `docs/Target Architecture (HLD)/README.md`, `v1/Containers/`                                                            | HLD read                     | Active v1; harness package covered by _Implementation Harness E2E_ and _Harness Release Pipeline_ containers                                       | Package source has no dedicated container                |
| Commit `99d4816` (design Publish)                                                                                       | Git                          | Publish already updated `09 Distribution/00 Overview.md`, `index.md`, Roadmap                                                                      | Compatibility guide and `01 Install.md` not yet updated  |
| `node docs/.og/cli.mjs search --term "pi host"`                                                                         | Graph query                  | Returned only the design's Architecture.md                                                                                                         | No other related docs indexed                            |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

| #   | Step                                                                                      | Status     | Notes | Test | Docs |
| --- | ----------------------------------------------------------------------------------------- | ---------- | ----- | ---- | ---- |
| 1   | Tests: pi provider, install CLI and reference contracts                                   | ⏳ Pending |       |      |      |
| 2   | Manifest: pi provider entry and validator                                                 | ⏳ Pending |       |      |      |
| 3   | Renderers: pi agent, settings and MCP output                                              | ⏳ Pending |       |      |      |
| 4   | Launch planner and receipt: shared AGENTS.md, exclusions, dropped tools, docs-writer rows | ⏳ Pending |       |      |      |
| 5   | Runtime: pi procedures and host capability row                                            | ⏳ Pending |       |      |      |
| 6   | Launch references: pi in plan, questions, install and provider launch                     | ⏳ Pending |       |      |      |
| 7   | install CLI: pi provider, detection order and per-provider hints                          | ⏳ Pending |       |      |      |
| 8   | Live smoke: manual runbook for pi (developer-run)                                         | ⏳ Pending |       |      |      |
| 9   | Patch references: pi harvest and apply rules                                              | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 9m 47s · Wait: 18m 40s · Unclassified: 17s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait    | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ------- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-07T13:34:40.059Z | 2026-12-07T13:49:19.793Z | 14m 40s     | 1m 15s | 13m 25s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-07T13:49:26.377Z | 2026-12-07T13:49:57.945Z | 32s         | 3s     | 29s     | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-07T13:50:08.129Z | unavailable              | unavailable | 8m 30s | 4m 46s  | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 13 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 9m 47s · Wait: 18m 40s · Unclassified: 17s

| Step                                | Started (UTC) | Completed (UTC) | Elapsed     | Work | Wait | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ----------------------------------- | ------------- | --------------- | ----------- | ---- | ---- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| step-01: Tests                      | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-02: Manifest                   | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-03: Renderers                  | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-04: Launch planner and receipt | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-05: Runtime procedures         | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-06: Launch references          | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-07: install CLI                | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-08: Live smoke                 | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| step-09: Patch references           | unavailable   | unavailable     | unavailable | 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

<!-- dev-metrics-step:end -->

## Review Findings

| ID    | Stage | Origin     | Kind   | Deviation type | Severity | Classification | Finding                                                                                     | Evidence                                           | Resolution | TD  | Decision                                                                                                                |
| ----- | ----- | ---------- | ------ | -------------- | -------- | -------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------- | --- | ----------------------------------------------------------------------------------------------------------------------- |
| RF-1  | plan  | plan-audit | design | —              | high     | introduced     | `worker-briefs.spec.ts` ADAPTORS/OUTPUTS lack pi; pi delegation page unchecked              | `worker-briefs.spec.ts:18-23`                      | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Step 1 adds pi; AC-3 extended                                               |
| RF-2  | plan  | plan-audit | design | —              | high     | introduced     | Old `verification.json` without `verified_at` could flip existing Codex users to two hints  | `finalize-launch.mjs:168-176`                      | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Runs without `verified_at` still count, ordered by mtime; tested (AC-13)    |
| RF-3  | plan  | plan-audit | design | —              | high     | introduced     | `skill_exclusions` not threaded into `desired` render and derived `renderings`              | `plan-provider-launch.mjs:143-185`                 | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Step 4 threads and materialize validates them; AC-7 extended                |
| RF-4  | plan  | plan-audit | design | —              | medium   | introduced     | AD-8 launch-report listing of dropped tools not covered; conflicts with 08 line 6           | `08-provider-launch.md:6`                          | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Step 6 `## Pi` states the exception; AC-11 extended                         |
| RF-5  | plan  | plan-audit | design | —              | high     | introduced     | `yarn harness:version` needs `feat(harness)` commits first; Document edits land after stamp | `version-harness.mjs:2-14`                         | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Stamp moved to Completion after all commits, plus `--check`; AC-16 reworded |
| RF-6  | plan  | plan-audit | design | —              | medium   | introduced     | AC-10 misses `agentScope`, prompt-not-approval and child-trust checks                       | AD-8, AD-10                                        | fixed      | —   | Auto-applied to 1-plan.md, no scope change: AC-10 extended                                                              |
| RF-7  | plan  | plan-audit | design | —              | medium   | introduced     | First-provider placement with multiple flags untested (Done when 4)                         | Efforts Done when 4                                | fixed      | —   | Auto-applied to 1-plan.md, no scope change: AC-12 adds `--provider codex --provider pi` case                            |
| RF-8  | plan  | plan-audit | design | —              | low      | introduced     | Marketplace launch line rewrite in `doctor` not preserved explicitly                        | `bin/artisyn-implementation-harness.mjs:274`       | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Step 7 and AC-13 keep it                                                    |
| RF-9  | plan  | plan-audit | design | —              | low      | introduced     | `verified_at` test in wrong spec                                                            | `materialize-launch.spec.ts`                       | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Moved to `provider-launch.spec.ts`                                          |
| RF-10 | plan  | plan-audit | design | —              | low      | introduced     | Test placement differs from design Verification table                                       | Architecture.md Tests row                          | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Recorded as planning decision; coverage same                                |
| RF-11 | plan  | plan-audit | design | —              | low      | introduced     | AC-15 'unchanged' conflicts with updated host-list text assertions                          | `bin/...mjs:56,127`                                | fixed      | —   | Auto-applied to 1-plan.md, no scope change: AC-15 reworded                                                              |
| RF-12 | plan  | plan-audit | design | —              | low      | introduced     | `05 MCP Setup.md` missing from Document scope                                               | `canonical/docs/Engineering Guide/05 MCP Setup.md` | fixed      | —   | Auto-applied to 1-plan.md, no scope change: Added to Document scope (planning decision)                                 |
| RF-13 | plan  | plan-audit | design | —              | low      | introduced     | Exclusion refresh on apply checked by text only                                             | `05-patch-apply.md`                                | accepted   | —   | Accepted: written rule plus content test; developer confirmed at plan sign-off                                          |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

_Added for every step — a brief confirmation for smooth steps, detailed notes for surprises, workarounds, or decisions made._

- **Task tracking:** Claude native tasks (`TaskCreate`/`TaskUpdate`), one per stage; this report stays authoritative.
- **Ceremony:** no tracker step (local design ID, no GitHub issue). Branch: the design branch is reused at the developer's choice.

## Tech Debt

| #   | Description | Type | Tracker | Finding | Owner | Next action |
| --- | ----------- | ---- | ------- | ------- | ----- | ----------- |

<!--
Type values: blocker · dependency · cleanup · security · performance · ux
Tracker: fill in once a task is created (e.g. GH-XX), otherwise —
Rows are added here by the Implement stage (references/04-implement.md, tech debt while working on a step) as debt is discovered.
-->

## Test Results

| Project | Build | Tests | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence |
| ------- | ----- | ----- | --------- | ---- | ------- | ------ | ------ | ------- | -------- |

<!-- One row per non-overlapping project/suite scope, updated to its latest run.
Written = new test cases in this change, not files/assertions. Passed/Failed/Skipped
= latest runner case counts. Use unavailable when unknown, never infer counts from
exit status. Explicit 0 requires evidence; — is not measured. Evidence links runner
output and the diff supporting Written. Historical failed runs remain in stat.checks.
-->

## Documentation

| Doc / section | Tier | Action | Why | Done |
| ------------- | ---- | ------ | --- | ---- |

<!-- Written by the Document stage (references/06-document.md Step 3) before any doc
is touched; Done is ticked as @docs-writer returns each row. Tier is one from
Documentation/02 Structure.md. Action: new · updated · retired. Why points at the
plan Solution, an implementation note or an RF row. Empty means no doc impact was
identified, not that docs were skipped; say so in a line below the table. -->

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |
