---
type: Implementation Report
title: GH-43 Plain English in Generated Docs Implementation Report
description: Implementation and verification record for GH-43.
tags: [harness, documentation]
generated: { by: process:dev-context, at: 2026-12-01T19:41:18Z }
updated: { by: process:dev-plan, at: 2026-12-01T20:20:41Z }
---

# GH-43: Plain English in Generated Docs — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-43](https://github.com/DataArt/artisyn-implementation-harness/issues/43)                                   |
| Branch | `feat/codex-harness-improvements`                                                                              |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement 🔄 · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

Stage tracking uses the Codex plan tool, with stage status recorded in this report.

## Progress

| #   | Step                                                   | Status     | Notes | Test | Docs |
| --- | ------------------------------------------------------ | ---------- | ----- | ---- | ---- |
| 1   | Tests: lint behavior and explicit paths                | ⏳ Pending |       |      |      |
| 2   | Writing guidance: update both principles copies        | ⏳ Pending |       |      |      |
| 3   | Checker: implement the Markdown lint                   | ⏳ Pending |       |      |      |
| 4   | Writer acceptance: wire the installed agent            | ⏳ Pending |       |      |      |
| 5   | Local pre-commit: check staged Markdown                | ⏳ Pending |       |      |      |
| 6   | Distribution: prove patch delivery and prepare release | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 6m 38s · Wait: 32m 29s · Unclassified: 20s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait    | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ------- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-01T19:41:18.443Z | 2026-12-01T19:50:32.900Z | 9m 14s      | 1m 6s  | 8m 8s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-01T19:50:36.707Z | 2026-12-01T20:02:07.909Z | 11m 31s     | 1m 10s | 10m 21s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-01T20:02:08.038Z | unavailable              | unavailable | 4m 21s | 14m 0s  | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 3 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 6m 38s · Wait: 32m 29s · Unclassified: 20s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID  | Stage | Origin | Kind | Deviation type | Severity | Classification | Finding | Evidence | Resolution | TD  | Decision |
| --- | ----- | ------ | ---- | -------------- | -------- | -------------- | ------- | -------- | ---------- | --- | -------- |

| RF-001 | plan | plan-audit | design | — | medium | introduced | Test criteria included external tracker publication and post-merge release evidence. | Test reference Step 3 and HLD Harness Release Pipeline release approval. | fixed | — | Auto-applied with no scope change. Separated local Test evidence from tracker posting and post-merge release verification. Architect re-audit passed. |
| RF-002 | plan | plan-audit | design | — | low | introduced | Benchmark Test runs relied on a patched fixture built in a later implementation step. | Plan Steps 7 and 8. | fixed | — | Auto-applied with no scope change. Guarded Test runs follow verification of the Step 8 patch fixture. Architect re-audit passed. |
| RF-003 | plan | plan-audit | design | — | low | introduced | Benchmark did not define where the headless Document run stops. | Document sign-off and the headless provider runners. | fixed | — | Auto-applied with no scope change. Score target docs before Document approval and require actual outputs. Architect re-audit passed. |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

- Context Gathering used [GH-43](https://github.com/DataArt/artisyn-implementation-harness/issues/43). The scrum-master fetched the open issue and found no linked issues or Confluence references.
- No approved design matched GH-43. The operational graph was stale, so Context used a direct search of the architecture and documentation files.
- [Intent](0-intent.md) records the affected containers and the release and benchmark outcomes. The developer approved it and confirmed that the Plain English section should be written from scratch.

- Ceremony verified GH-43 is open, assigned to Anton Merkulov, and already labeled `development`. The tracker stayed in its current state.
- The developer chose to continue on `feat/codex-harness-improvements`. Git confirmed the branch.

- Plan scope updated at the developer's request. Pre-commit uses the `package.json` lint-staged configuration. The canonical rewrite and benchmark are deferred in TD-1 and TD-2. The architect re-audited the revised plan and found no open issues.

- The developer kept Step 5 local to this repository and deferred CI integration in TD-3. Distribution covers the portable guidance, checker and docs-writer integration.

- The developer approved the revised six-step plan. The Plan commit is ready for handoff.

## Tech Debt

| #    | Description                                                                                                              | Type       | Tracker | Finding | Owner               | Next action                                                                                                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | ---------- | ------- | ------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TD-1 | Rewrite canonical skill instructions, references, patterns and agent intents in Plain English while preserving behavior. | dependency | —       | —       | Harness maintainers | Once Dev-flow E2E coverage is established, rewrite file by file. Run the lint and document reasons for any narrowly scoped exceptions.                                                        |
| TD-2 | Measure the same Dev Document story on Claude and Codex before and after the canonical rewrite.                          | dependency | —       | —       | Harness maintainers | Once Dev-flow E2E coverage is established, capture a baseline before TD-1 changes the instructions. Repeat with the rewritten package and record both providers' hits per 100 lines on GH-43. |
| TD-3 | Add the warning-only Plain English lint to PR CI.                                                                        | dependency | —       | —       | Harness maintainers | Verify changed Markdown selection against the PR base, including paths with spaces, renames and deletions. Surface warnings in CI output.                                                     |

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
