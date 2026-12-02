---
type: Implementation Report
title: GH-42 Operational Graph Storage for Team Collaboration — Implementation Report
description: Track the build of mergeable TSV authored edges, the JSON cache, the 4.6 migration and the browser JSON delivery.
tags: [operational graph, authored edges, storage]
generated: { by: process:dev-context, at: 2026-12-02T21:52:11Z }
updated: { by: process:dev-context, at: 2026-12-02T21:52:11Z }
---

# GH-42: Operational Graph Storage for Team Collaboration — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42)                                   |
| Branch | `docs/gh-42-operational-graph-storage`                                                                         |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan 🔄 · 🔨 Implement ⏳ · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                        | How found                                    | What it supplied                                                                                             | Gaps                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42)                                                  | Tracker (`@scrum-master`, read-only)         | Problem, proposal, 9 acceptance criteria. Open, label `development`, assigned to the developer.              | No linked issues or Confluence pages. Proposal differs from the approved design (union merge, SQLite cache, `og migrate`). |
| [Design Report](../design/Report.md)                                                                                          | Approved design (`product-design/approved/`) | Selected artifacts, developer clarifications, open assumptions C2 and B2.                                    | —                                                                                                                          |
| [Architecture](../solution/Architecture.md)                                                                                   | Approved design                              | Boundaries, decisions, cutover, verification duties, downstream docs.                                        | —                                                                                                                          |
| [Design - Authored Edge Format and Git Merge Behavior](<../solution/Design - Authored Edge Format and Git Merge Behavior.md>) | Approved design                              | TSV contract, `merge=text`, locking, JSON cache lifecycle.                                                   | —                                                                                                                          |
| [Design - Migration and Downstream Patch Cutover](<../solution/Design - Migration and Downstream Patch Cutover.md>)           | Approved design                              | Staged 4.6 path, `migrate-edges.mjs`, authority record, cleanup patch.                                       | —                                                                                                                          |
| [Design - Browser Graph Delivery](<../solution/Design - Browser Graph Delivery.md>)                                           | Approved design                              | Public JSON shapes for both sites, fallbacks, build checks.                                                  | —                                                                                                                          |
| [Efforts](../solution/Efforts.md) · [Stack](../solution/Stack.md)                                                             | Approved design                              | Seven delivery units and their order; `sql.js` removal.                                                      | No estimates (skipped at design).                                                                                          |
| `docs/.og/`, `.gitattributes`, `skills/implementation-harness/canonical/docs/.og/`                                            | Search (repo read)                           | SQLite and `graph.mmd` still tracked; `binary` lines in `.gitattributes`; canonical seed is SQLite.          | —                                                                                                                          |
| `skills/implementation-harness/package.json`, git tags, `patch/REGISTRY.md`                                                   | Search                                       | Current release 4.4.0; latest bundle `e8639697`.                                                             | Design names 4.6.0; next minor would be 4.5.0 (open question 1).                                                           |
| `apps/web-docs/.vitepress/` (config, GraphExplorer), `apps/web-explorer/scripts/export-dogfood-graph.mjs`                     | Search                                       | Current `sql.js` use in Web Docs and the SQLite-reading Dogfood exporter.                                    | —                                                                                                                          |
| [HLD Containers](<../../../../../Target Architecture (HLD)/v1/Containers/>)                                                   | Search                                       | Harness Release Pipeline, Implementation Harness E2E, Web Docs, Web Explorer, Web Portal in scope.           | Spans several containers, by design.                                                                                       |
| `node docs/.og/cli.mjs search --term edges.tsv`                                                                               | Graph query                                  | Related permanent docs (Ops Model, Storage and Build Model, Terminology), already updated at design Publish. | —                                                                                                                          |
| Developer message `/dev GH-42`                                                                                                | Developer                                    | Ticket only, no extra direction.                                                                             | —                                                                                                                          |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

Ceremony: the ticket was already assigned to the developer and labelled `development` (In Progress). No tracker change was needed. The developer chose to stay on the design branch.

## Progress

| #   | Step | Status | Notes | Test | Docs |
| --- | ---- | ------ | ----- | ---- | ---- |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 24s · Wait: 14m 11s · Unclassified: 0s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait    | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ------- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-02T21:52:12.101Z | 2026-12-02T22:07:38.500Z | 15m 26s     | 1m 15s | 14m 11s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-02T22:07:38.550Z | unavailable              | unavailable | 9s     | 0s      | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 24s · Wait: 14m 11s · Unclassified: 0s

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
