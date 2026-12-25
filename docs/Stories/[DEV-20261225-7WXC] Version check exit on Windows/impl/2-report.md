---
type: Implementation Report
title: 'DEV-20261225-7WXC: Version check exit on Windows — Report'
description: Living implementation report for the Windows crash of the dev and design start-up version check
tags: [harness, dev, design, version-check, windows]
generated: { by: process:dev-context, at: 2026-12-25T21:39:20Z }
updated: { by: process:dev-context, at: 2026-12-25T21:39:20Z }
---

# DEV-20261225-7WXC: Version check exit on Windows — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | DEV-20261225-7WXC (local ID, no GitHub issue)                                                                  |
| Branch | `fix/version-check-windows-crash`                                                                              |
| PR     | —                                                                                                              |
| Author | savinnp                                                                                                        |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement ✅ · 🧪 Test 🔄 · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                                                                     | How found                                                | What it supplied                                                                    | Gaps                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Developer request                                                                                                                                                          | Developer                                                | Fix the crash in the harness itself, on its own branch, with the full dev lifecycle | —                                                                    |
| [Reflection](../../../../.harness/reflections/triaged/20261225T205458Z-version-check-windows-crash.md)                                                                     | Developer                                                | Crash text, exit code, first measurements, suggested direction                      | The suggested code ends with exit code 1 when stdout is closed early |
| [Evolve candidate](../../../../.harness/evolve/20261225T211033Z-version-check-windows-exit/Report.md)                                                                      | Search                                                   | Existing fix, evidence, validation and the open DNS question                        | —                                                                    |
| [GH-31 story](<../../archive/[GH-31] Detect a newer harness release before dev or design/impl/0-intent.md>)                                                                | Graph query                                              | Why the check exists; it must never block or fail a run                             | —                                                                    |
| [Update](<../../../Harness/09 Distribution/02 Update.md>)                                                                                                                  | Graph query                                              | Documented behaviour of the check                                                   | —                                                                    |
| [Versioning and Releases](<../../../Harness/09 Distribution/03 Versioning and Releases.md>), [Release Runbook](<../../../Engineering Guide/08 Harness Release Runbook.md>) | Graph query                                              | A harness branch carries its own version stamp                                      | —                                                                    |
| [nodejs/node#56645](https://github.com/nodejs/node/issues/56645)                                                                                                           | Web search                                               | Known Node.js problem on Windows with `process.exit()`                              | The Node.js release with a fix is not confirmed                      |
| [Target Architecture (HLD)](<../../../Target Architecture (HLD)/README.md>)                                                                                                | Context Step 3.6                                         | The harness package is not a container; tests belong to Implementation Harness E2E  | No single container                                                  |
| Approved design                                                                                                                                                            | Glob in `docs/Stories/{design,product-design}/approved/` | None found                                                                          | No design                                                            |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

Tracking: this report is authoritative; the app's task list mirrors the seven stages. Metrics coverage is partial: the fix was written before this run.

Approvals: on 2026-12-25 the developer allowed commits on this branch without a question each time. They want to be asked before a push and a PR. Later sign-offs in this report rest on that standing approval, not on a separate review of each phase.

| #   | Step                                   | Status  | Notes                                                            | Test | Docs |
| --- | -------------------------------------- | ------- | ---------------------------------------------------------------- | ---- | ---- |
| 1   | Tests: how the script ends             | ✅ Done | Four new cases; one is red with the old script, as planned       |      |      |
| 2   | Harness package: the end of the script | ✅ Done | Both canonical copies; old script crashes 3 of 3, new one 0 of 3 |      |      |
| 3   | Installed copies and harness records   | ✅ Done | Six installed copies, new bundle, evolve records                 |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 3m 45s · Wait: 46s · Unclassified: 3m 15s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |
| context    | 2026-12-25T21:39:21.942Z | 2026-12-25T21:40:22.384Z | 1m 0s       | 15s    | 46s  | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| ceremony   | 2026-12-25T21:40:22.717Z | 2026-12-25T21:42:12.540Z | 1m 50s      | 1m 50s | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| plan       | 2026-12-25T21:42:13.458Z | 2026-12-25T21:45:02.233Z | 2m 49s      | 0s     | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| implement  | 2026-12-25T21:45:02.628Z | unavailable              | unavailable | 1m 41s | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s   | unavailable  | unavailable   | partial  | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s   | unavailable  | unavailable   | partial  | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s   | unavailable  | unavailable   | partial  | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 1 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 3m 45s · Wait: 46s · Unclassified: 3m 15s

| Step                                            | Started (UTC)            | Completed (UTC)          | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ----------------------------------------------- | ------------------------ | ------------------------ | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |
| step-01: Tests: how the script ends             | 2026-12-25T21:45:23.290Z | 2026-12-25T21:45:54.626Z | 31s     | 31s  | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| step-02: Harness package: the end of the script | 2026-12-25T21:45:55.322Z | 2026-12-25T21:46:42.588Z | 47s     | 47s  | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| step-03: Installed copies and harness records   | 2026-12-25T21:46:43.317Z | 2026-12-25T21:46:44.661Z | 1s      | 1s   | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |

<!-- dev-metrics-step:end -->

## Review Findings

| ID  | Stage | Origin | Kind | Deviation type | Severity | Classification | Finding | Evidence | Resolution | TD  | Decision |
| --- | ----- | ------ | ---- | -------------- | -------- | -------------- | ------- | -------- | ---------- | --- | -------- |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

### Step 1 — Tests: how the script ends

Four new cases. Against the old script, only the case for the single `process.exit()` call fails, as planned.

### Step 2 — Harness package: the end of the script

- **Error:** on Windows, Node.js 24 prints `Assertion failed: !(handle->flags & UV_HANDLE_CLOSING)` and ends with exit code 127.
- **Root cause:** `process.exit()` runs directly after the request, while Node.js still has background work. This is [nodejs/node#56645](https://github.com/nodejs/node/issues/56645). Why only a real address triggers it is not confirmed.
- **Ruled out:** a crash caused by the harness logic. A script with only the request and `process.exit(0)` crashes too. A delay with `setImmediate` does not help: 4 of 4 runs crashed.
- **Gap in the first suggestion:** when the reader closes stdout early, the code from the reflection ends with exit code 1. A handler for write errors fixes this.
- **Corrected claim:** a first draft said that the 500 ms limit also covers a slow DNS lookup. `@architect` questioned this, and a measurement showed that it is false. The comment, the test and the docs no longer say it; see TD-1.
- **Fix:** exit code through `process.exitCode`, natural end, 500 ms limit after the write.

### Step 3 — Installed copies and harness records

The six installed copies came from the harness's own patch bundle `668d6ead`. The first bundle folder name was too long for Windows paths, so the name was shortened. No older bundle changed.

## Tech Debt

| #    | Description                                                                                                                                                                                                         | Type        | Tracker | Finding | Owner | Next action                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------- | ------- | ----- | --------------------------------------- |
| TD-1 | A stalled DNS lookup can delay the end of the version check: `process.exit()` waits for it. A hard limit needs the request in a child process with a timeout; `SKILL.md` and the security addendum then change too. | performance | —       | —       | —     | Reconsider when a real start is delayed |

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
