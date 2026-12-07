---
type: Implementation Report
title: GH-31: Detect a newer harness release before dev or design — Report
description: Living implementation report for GH-31: version-check scripts run at the start of dev and design
tags: [harness, dev, design, distribution, version-check]
generated: { by: process:dev-context, at: 2026-12-07T17:39:32Z }
updated: { by: process:dev-context, at: 2026-12-07T17:39:32Z }
---

# GH-31: Detect a newer harness release before dev or design — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-31](https://github.com/DataArt/artisyn-implementation-harness/issues/31)                                   |
| Branch | `feat/GH-31-harness-version-check`                                                                             |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan 🔄 · 🔨 Implement ⏳ · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                                                                                                                                | How found                                                                                    | What it supplied                                                                                                                              | Gaps                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Developer message (`/skill:dev GH-31 …`)                                                                                                                                                                                              | Developer                                                                                    | Primary intent: one script per `dev` and `design` skill, run at start, show update commands when outdated                                     | —                                                                 |
| [GH-31](https://github.com/DataArt/artisyn-implementation-harness/issues/31)                                                                                                                                                          | Tracker (`gh issue view`, scrum-master role run inline: no subagent tool in this pi session) | Summary, edge cases (offline/rate-limited → skip silently, never block), ACs, comment asking to evaluate a session-start hook via marketplace | Priority says "not triaged" in body but label is `priority: high` |
| Approved design                                                                                                                                                                                                                       | Glob `docs/Stories/{design,product-design}/approved/*GH-31*`                                 | None found; intent comes from tracker and developer                                                                                           | No design                                                         |
| [Target Architecture (HLD) README](<../../../Target Architecture (HLD)/README.md>), [v1 System Overview](<../../../Target Architecture (HLD)/v1/System Overview.md>)                                                                  | Context Step 3.6                                                                             | Container list: harness package is not a container; tests → Implementation Harness E2E; channels → Harness Release Pipeline                   | Scope does not map to one container                               |
| OG `search --term "version check"`                                                                                                                                                                                                    | Graph query                                                                                  | Only GH-43 report (unrelated)                                                                                                                 | Fell back to reading `docs/Harness/09 Distribution/` directly     |
| [02 Update.md](<../../../Harness/09 Distribution/02 Update.md>), [03 Versioning and Releases.md](<../../../Harness/09 Distribution/03 Versioning and Releases.md>), [01 Install.md](<../../../Harness/09 Distribution/01 Install.md>) | Ticket's requirements link                                                                   | Update command per channel, `patch apply` follow-up, tag format, launch syntax per host                                                       | —                                                                 |
| `skills/implementation-harness/bin/lib/reporter.mjs`, `scripts/lib/state-root.mjs`, `.harness/state/launch/package.json`                                                                                                              | Search                                                                                       | `compareVersions`, `releaseTag`, `updateCommand(channel)`; installed record `{name, version, channel}`                                        | Record (4.5.0) lags package (4.6.0) in this repo                  |
| `gh repo view`                                                                                                                                                                                                                        | Search                                                                                       | Repo is public; latest release `v4.5.0`                                                                                                       | —                                                                 |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

Tracking: this report is authoritative; the pi `todo` tool mirrors the seven stages.

Ceremony auto-assigned GH-31 via `@scrum-master`: `idea` → `development` (In Progress), assignee unchanged (already the developer).

| #   | Step | Status | Notes | Test | Docs |
| --- | ---- | ------ | ----- | ---- | ---- |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 49s · Wait: 23m 0s · Unclassified: 0s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-07T17:39:32.969Z | 2026-12-07T18:03:48.954Z | 24m 16s     | 1m 16s | 23m 0s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-07T18:03:49.023Z | unavailable              | unavailable | 34s    | 0s     | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 1 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 49s · Wait: 23m 0s · Unclassified: 0s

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

| #    | Description                                                                                                                                                                                             | Type    | Tracker | Finding | Owner          | Next action                                          |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------- | ------- | -------------- | ---------------------------------------------------- |
| TD-1 | Evaluate a session-start hook shipped through the plugin marketplace as an alternative or complement to the per-skill version check (GH-31 comment). Skipped by developer decision at Context sign-off. | cleanup | —       | —       | Anton Merkulov | Decide at Completion whether to open a tracker issue |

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
