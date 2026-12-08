---
type: Implementation Report
title: DEV-20261208-R5OO: Harness Applicability Guide — Report
description: Living implementation report for adding a harness applicability section (dev / design / none by task complexity) to the Harness overview page
tags: [harness, applicability, docs, dev-report]
generated: { by: process:dev-context, at: 2026-12-08T09:22:03Z }
updated: { by: process:dev-context, at: 2026-12-08T09:22:03Z }
---

# DEV-20261208-R5OO: Harness Applicability Guide — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | DEV-20261208-R5OO (local, no tracker record)                                                                   |
| Branch | `docs/harness-applicability`                                                                                   |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement 🔄 · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                                                                                                                                                                                                                                                            | How found                             | What it supplied                                                                                                                                                                        | Gaps                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Developer message (`/dev` input)                                                                                                                                                                                                                                                                                                                                  | Developer                             | The ask: applicability section, dev / design / none by complexity, first decision, on the harness overview page; at Ceremony corrected the target to the Web Explorer `/harness/` route | No tracker ticket              |
| [docs/Harness/00 Overview.md](<../../../Harness/00 Overview.md>)                                                                                                                                                                                                                                                                                                  | Search + graph query (`--related-to`) | First-read target; rejected by the developer at Ceremony                                                                                                                                | Wrong page                     |
| [apps/web-explorer/src/app/harness/page.tsx](../../../../apps/web-explorer/src/app/harness/page.tsx), [AlternativesHub.tsx](../../../../apps/web-explorer/src/views/alternatives/AlternativesHub.tsx), [Concepts.tsx](../../../../apps/web-explorer/src/views/alternatives/Concepts.tsx), [data.ts](../../../../apps/web-explorer/src/views/alternatives/data.ts) | Developer correction + search         | Actual target: the `/harness/` feature overview page and its section structure                                                                                                          | —                              |
| [apps/web-explorer/e2e/harness.spec.ts](../../../../apps/web-explorer/e2e/harness.spec.ts)                                                                                                                                                                                                                                                                        | Search                                | Existing e2e coverage of the harness routes                                                                                                                                             | —                              |
| [docs/Harness/03 Lifecycles/00 Overview.md](<../../../Harness/03 Lifecycles/00 Overview.md>)                                                                                                                                                                                                                                                                      | Search (`when to use`)                | Existing "When to use which lifecycle" table; says "Dev lifecycle always"                                                                                                               | Conflicts with a "none" option |
| [docs/Harness/03 Lifecycles/01 Dev Lifecycle.md](<../../../Harness/03 Lifecycles/01 Dev Lifecycle.md>), [02 Design Lifecycle.md](<../../../Harness/03 Lifecycles/02 Design Lifecycle.md>)                                                                                                                                                                         | Search                                | Per-lifecycle "When to use it / When NOT" criteria for Design                                                                                                                           | —                              |
| [docs/Engineering Guide/Lifecycles/00 Overview.md](<../../../Engineering Guide/Lifecycles/00 Overview.md>)                                                                                                                                                                                                                                                        | Search                                | Twin of the lifecycle overview with the same table                                                                                                                                      | Same conflict                  |
| [CLAUDE.md](../../../../CLAUDE.md) § Work outside a ticket                                                                                                                                                                                                                                                                                                        | Project instructions                  | Precedent for the "none" option: plain-chat work, docs-writer afterwards                                                                                                                | —                              |
| [docs/Target Architecture (HLD)/README.md](<../../../Target Architecture (HLD)/README.md>) via CLAUDE.md container table                                                                                                                                                                                                                                          | Project instructions                  | Container: Web Explorer (corrected from Web Docs)                                                                                                                                       | —                              |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

| #   | Step                                              | Status     | Notes | Test | Docs |
| --- | ------------------------------------------------- | ---------- | ----- | ---- | ---- |
| 1   | Tests: the flow section on `/harness/`            | ⏳ Pending |       |      |      |
| 2   | Web Explorer data: `FLOWS`                        | ⏳ Pending |       |      |      |
| 3   | Web Explorer view: `Applicability.tsx` and styles | ⏳ Pending |       |      |      |
| 4   | Web Explorer page: wire the section in            | ⏳ Pending |       |      |      |
| 5   | Docs: align the lifecycle overview pages          | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 15s · Wait: 9m 47s · Unclassified: 13s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ---- | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-08T09:22:12.075Z | 2026-12-08T09:23:27.450Z | 1m 15s      | 18s  | 57s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-08T09:23:32.044Z | 2026-12-08T09:28:59.948Z | 5m 28s      | 5s   | 5m 23s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-08T09:29:08.145Z | unavailable              | unavailable | 52s  | 3m 27s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s   | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s   | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s   | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s   | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 15s · Wait: 9m 47s · Unclassified: 13s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID  | Stage | Origin | Kind | Deviation type | Severity | Classification | Finding | Evidence | Resolution | TD  | Decision |
| --- | ----- | ------ | ---- | -------------- | -------- | -------------- | ------- | -------- | ---------- | --- | -------- |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

_Added for every step — a brief confirmation for smooth steps, detailed notes for surprises, workarounds, or decisions made._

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
