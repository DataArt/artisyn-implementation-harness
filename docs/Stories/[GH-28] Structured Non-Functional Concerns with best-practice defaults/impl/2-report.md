---
type: Implementation Report
title: 'GH-28: Structured Non-Functional Concerns with best-practice defaults — Report'
description: Living implementation report for GH-28, structured Non-Functional Concerns populated by harness launch
tags: [harness, nfr, non-functional-concerns, launch]
generated: { by: process:dev-context, at: 2026-12-07T22:57:49Z }
updated: { by: process:dev-context, at: 2026-12-07T22:57:49Z }
---

# GH-28: Structured Non-Functional Concerns with best-practice defaults — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-28](https://github.com/DataArt/artisyn-implementation-harness/issues/28)                                   |
| Branch | `feat/gh-28-structured-nfr-concerns`                                                                           |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan 🔄 · 🔨 Implement ⏳ · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

Task tracking: Claude native tasks (`TaskCreate`/`TaskUpdate`), one per stage, mirrored in the Phase row.

## Context Sources

| Source                                                                                          | How found                   | What it supplied                                                                                           | Gaps                                                                                                                           |
| ----------------------------------------------------------------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [GH-28](https://github.com/DataArt/artisyn-implementation-harness/issues/28)                    | Tracker via `@scrum-master` | Summary, proposed three-group structure, edge case (no web / no cloud), two ACs, labels                    | Approach "not yet discussed". Body says priority untriaged but label is `priority: high`. No linked issues or Confluence pages |
| Developer message (`/dev GH-28`)                                                                | Developer                   | Ticket only, no extra intent                                                                               | No free-form thoughts given                                                                                                    |
| Approved designs (`docs/Stories/design/approved/`, `docs/Stories/product-design/approved/`)     | Search                      | None for GH-28                                                                                             | No design spec exists                                                                                                          |
| `docs/Target Architecture (HLD)/README.md`, `v1/Containers/Implementation Harness E2E.md`       | HLD index                   | Active version v1; the E2E container validates `skills/implementation-harness/`                            | Canonical package has no HLD container of its own                                                                              |
| `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Requirements.md`, `Accessibility.md` | Ticket link                 | Current example: one mixed list (NFR-1..19) plus a separate accessibility list (NFR-A1..A21)               | —                                                                                                                              |
| `skills/implementation-harness/references/launch/01c-launch-docs.md` (D.4)                      | Search                      | Launch writes one `<Pillar>.md` per WAF pillar unless Q11=None; "never adopt arbitrary default numbers"    | Conflicts with the ticket's best-practice defaults                                                                             |
| `skills/implementation-harness/references/launch/02-launch-questions.md` (Q8, Q11)              | Search                      | Q8 asks for confirmed NFR targets and proposes missing ones; Q11 picks the WAF and pillars                 | —                                                                                                                              |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Documentation/05 NFR Intent.md` | Search                      | NFR doc contract: per-pillar docs, never invent budgets, confirm targets before publishing                 | Conflicts with the ticket's best-practice defaults                                                                             |
| `node docs/.og/cli.mjs search --term "Non-Functional Concerns"`                                 | Graph query                 | Related docs: 02 Structure, 05 NFR Intent, Dev/Design lifecycles, Documents Flow, Harness Design Lifecycle | —                                                                                                                              |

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

Observed work: 1m 10s · Wait: 7m 59s · Unclassified: 34s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work  | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ----- | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-07T22:58:08.359Z | 2026-12-07T23:06:21.395Z | 8m 13s      | 1m 3s | 7m 10s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-07T23:06:29.412Z | unavailable              | unavailable | 7s    | 49s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | unavailable              | unavailable              | unavailable | 0s    | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s    | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s    | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s    | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s    | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1m 10s · Wait: 7m 59s · Unclassified: 34s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID  | Stage | Origin | Kind | Deviation type | Severity | Classification | Finding | Evidence | Resolution | TD  | Decision |
| --- | ----- | ------ | ---- | -------------- | -------- | -------------- | ------- | -------- | ---------- | --- | -------- |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

_Added for every step — a brief confirmation for smooth steps, detailed notes for surprises, workarounds, or decisions made._

- **Ceremony (2026-12-08):** GH-28 was already assigned to the developer. With the developer's approval in chat, `@scrum-master` moved it from `idea` (New) to `development` (In Progress). The ticket body's Approach and priority lines are stale (approach now settled in [0-intent.md](0-intent.md)); left unedited.

## Tech Debt

| #   | Description | Type | Tracker | Finding | Owner | Next action |
| --- | ----------- | ---- | ------- | ------- | ----- | ----------- |

## Test Results

| Project | Build | Tests | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence |
| ------- | ----- | ----- | --------- | ---- | ------- | ------ | ------ | ------- | -------- |

## Documentation

| Doc / section | Tier | Action | Why | Done |
| ------------- | ---- | ------ | --- | ---- |

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |
