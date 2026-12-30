---
id: dab72f77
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
| PR     | [#63](https://github.com/DataArt/artisyn-implementation-harness/pull/63) (merged 2026-12-29)                   |
| Author | savinnp                                                                                                        |
| Status | ✅ Complete                                                                                                    |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement ✅ · 🧪 Test ✅ · 📝 Document ✅ · 🏁 Completion ✅ |

## Context Sources

| Source                                                                                                                                                                     | How found                                                | What it supplied                                                                    | Gaps                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Developer request                                                                                                                                                          | Developer                                                | Fix the crash in the harness itself, on its own branch, with the full dev lifecycle | —                                                                    |
| [Reflection](../../../../../.harness/reflections/triaged/20261225T205458Z-version-check-windows-crash.md)                                                                  | Developer                                                | Crash text, exit code, first measurements, suggested direction                      | The suggested code ends with exit code 1 when stdout is closed early |
| [Evolve candidate](../../../../../.harness/evolve/20261225T211033Z-version-check-windows-exit/Report.md)                                                                   | Search                                                   | Existing fix, evidence, validation and the open DNS question                        | —                                                                    |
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
| 1   | Tests: how the script ends             | ✅ Done | Four new cases; one is red with the old script, as planned       | ✅   | ✅   |
| 2   | Harness package: the end of the script | ✅ Done | Both canonical copies; old script crashes 3 of 3, new one 0 of 3 | ✅   | ✅   |
| 3   | Installed copies and harness records   | ✅ Done | Six installed copies, new bundle, evolve records                 | ✅   | —    |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 48m 12s · Wait: 105h 25m 3s · Unclassified: 4m 42s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait         | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags           |
| ---------- | ------------------------ | ------------------------ | ----------- | ------- | ------------ | ------------ | ------------- | -------- | -------- | ------------- | --------------- |
| context    | 2026-12-25T21:39:21.942Z | 2026-12-25T21:40:22.384Z | 1m 0s       | 15s     | 46s          | unavailable  | unavailable   | partial  | 1        | 0             | —               |
| ceremony   | 2026-12-25T21:40:22.717Z | 2026-12-25T21:42:12.540Z | 1m 50s      | 1m 50s  | 0s           | unavailable  | unavailable   | partial  | 1        | 0             | —               |
| plan       | 2026-12-25T21:42:13.458Z | 2026-12-25T21:45:02.233Z | 2m 49s      | 0s      | 0s           | unavailable  | unavailable   | partial  | 1        | 0             | —               |
| implement  | 2026-12-25T21:45:02.628Z | 2026-12-25T21:48:33.059Z | 3m 30s      | 1m 41s  | 0s           | unavailable  | unavailable   | partial  | 1        | 0             | —               |
| test       | 2026-12-25T21:48:33.575Z | 2026-12-25T22:10:30.685Z | 21m 57s     | 21m 57s | 0s           | unavailable  | unavailable   | partial  | 1        | 1             | ⚠️ failed check |
| document   | 2026-12-25T22:10:31.537Z | 2026-12-25T22:21:15.374Z | 10m 44s     | 10m 44s | 0s           | unavailable  | unavailable   | partial  | 1        | 0             | —               |
| completion | 2026-12-25T22:21:15.577Z | 2026-12-30T07:57:19.019Z | 105h 36m 3s | 11m 46s | 105h 24m 17s | unavailable  | unavailable   | partial  | 1        | 0             | —               |

Quality (recorded inventory): findings 8 · open 0 · PR findings 6 · critical 0 · debt 5 · tests written 4 · latest failed cases 0 · failed test runs 1. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 48m 12s · Wait: 105h 25m 3s · Unclassified: 4m 42s

| Step                                            | Started (UTC)            | Completed (UTC)          | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ----------------------------------------------- | ------------------------ | ------------------------ | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |
| step-01: Tests: how the script ends             | 2026-12-25T21:45:23.290Z | 2026-12-25T21:45:54.626Z | 31s     | 31s  | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| step-02: Harness package: the end of the script | 2026-12-25T21:45:55.322Z | 2026-12-25T21:46:42.588Z | 47s     | 47s  | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |
| step-03: Installed copies and harness records   | 2026-12-25T21:46:43.317Z | 2026-12-25T21:46:44.661Z | 1s      | 1s   | 0s   | unavailable  | unavailable   | partial  | 1        | 0             | —     |

<!-- dev-metrics-step:end -->

## Review Findings

| ID     | Stage    | Origin          | Kind    | Deviation type | Severity | Classification | Finding                                                                                                   | Evidence                                                                                                      | Resolution  | TD   | Decision                                                                                        |
| ------ | -------- | --------------- | ------- | -------------- | -------- | -------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------- | ---- | ----------------------------------------------------------------------------------------------- |
| RF-001 | test     | pr-review       | improve | —              | low      | introduced     | The source check did not check the value of the 500 ms limit                                              | `version-check.spec.ts`; with a limit of 0 ms the crash comes back in 4 of 4 runs, and the tests stayed green | fixed       | —    | The test now checks the value. It fails with a limit of 0 ms                                    |
| RF-002 | test     | pr-review       | bug     | —              | low      | introduced     | The closed stdout test fails when `NO_COLOR` and `FORCE_COLOR` are both set                               | `version-check.spec.ts`; Node.js prints a warning to stderr                                                   | fixed       | —    | Both variables are removed for the child process. 32 of 32 cases pass with both set             |
| RF-003 | test     | pr-review       | improve | —              | low      | introduced     | The time limit of the open event-loop test is tight on a busy machine                                     | `version-check.spec.ts`; 10 s hold, 9 s limit                                                                 | fixed       | —    | 30 s hold, 20 s limit; 32 of 32 cases pass                                                      |
| RF-004 | test     | pr-review       | docs    | —              | low      | introduced     | The Update page gives 3.5 seconds as a maximum, but runs on a busy machine took longer                    | `02 Update.md`, Cache row; refused connection up to 7.7 s                                                     | doc-updated | —    | The page now says that the limits of the script add up to 3.5 seconds and what can add to that  |
| RF-005 | test     | pr-review       | docs    | —              | info     | introduced     | Exit code 127 is what Git Bash shows; Windows itself reports 3221226505                                   | `02 Update.md`, the test comment, the bundle texts                                                            | doc-updated | —    | The page and the comment say "in Git Bash". The bundle texts stay: a finished bundle is history |
| RF-006 | test     | pr-review       | docs    | —              | info     | pre-existing   | A text change in `SKILL.md`, promised for the next harness change, is not part of this one                | Security addendum of 2026-12-07, "Package metadata"; TD-4 of GH-31                                            | tech-debt   | TD-2 | Out of scope: this story does not change `SKILL.md`                                             |
| RF-007 | document | doc-consistency | docs    | —              | low      | introduced     | The E2E overview and the test comment say that no local server reproduces the crash; only some were tried | `00. Overview.md`, version check section; `version-check.spec.ts`                                             | doc-updated | —    | Both now speak of the servers that were tried                                                   |
| RF-008 | document | doc-consistency | docs    | —              | low      | pre-existing   | The Update page says that every start makes a request, but an unknown version or the opt-out makes none   | `02 Update.md`, Cache row                                                                                     | doc-updated | —    | Now: every start that reaches the request makes one                                             |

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

| #    | Description                                                                                                                                                                                                         | Type        | Tracker | Finding | Owner              | Next action                                                                                                  |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------- | ------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| TD-1 | A stalled DNS lookup can delay the end of the version check: `process.exit()` waits for it. A hard limit needs the request in a child process with a timeout; `SKILL.md` and the security addendum then change too. | performance | —       | —       | Harness maintainer | Reconsider when a real start is delayed                                                                      |
| TD-2 | The `SKILL.md` Capabilities text from TD-4 of GH-31 still waits for its change                                                                                                                                      | cleanup     | —       | RF-006  | Harness maintainer | Include it in the next change of `SKILL.md`                                                                  |
| TD-3 | `yarn harness:version` fails on Windows when the Node.js path has a space: `version-harness.mjs` starts Node.js through a shell without quotes                                                                      | cleanup     | —       | —       | Harness maintainer | Start Node.js without a shell. Until then start the script with the short path `C:\PROGRA~1\nodejs\node.exe` |
| TD-4 | The same command uses the Yarn in `PATH`. A global Yarn 1 then starts a full `yarn install` that can rewrite `yarn.lock`                                                                                            | cleanup     | —       | —       | Harness maintainer | Check the Yarn version in `version-harness.mjs` or in the runbook                                            |
| TD-5 | On Windows, 11 cases of the unit suite and 3 cases of the graph CLI tests fail for reasons of the platform                                                                                                          | cleanup     | —       | —       | Harness maintainer | Make the cases portable or skip them on Windows with a reason                                                |

<!--
Type values: blocker · dependency · cleanup · security · performance · ux
Tracker: fill in once a task is created (e.g. GH-XX), otherwise —
Rows are added here by the Implement stage (references/04-implement.md, tech debt while working on a step) as debt is discovered.
-->

## Test Results

| Project                                 | Build | Tests | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence                                                                                                                                                                                                                            |
| --------------------------------------- | ----- | ----- | --------- | ---- | ------- | ------ | ------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| implementation-harness-e2e, unit        | —     | ✅    | ✅        | ✅   | 4       | 531    | 0      | 0       | CI `harness-unit` (ubuntu-latest), run 52609402929, commit 63c86af: `Tests 531 passed (531)`, 40 files. The earlier Windows run (512 passed, 11 failed, 6 skipped) failed on platform limits that also fail on the unchanged commit |
| implementation-harness-e2e, integration | —     | ✅    | ✅        | ✅   | 0       | 5      | 0      | 0       | `stat.json` test-integration-run-01                                                                                                                                                                                                 |

<!-- One row per non-overlapping project/suite scope, updated to its latest run.
Written = new test cases in this change, not files/assertions. Passed/Failed/Skipped
= latest runner case counts. Use unavailable when unknown, never infer counts from
exit status. Explicit 0 requires evidence; — is not measured. Evidence links runner
output and the diff supporting Written. Historical failed runs remain in stat.checks.
-->

The first full run had 27 failures, the same ones as on the unchanged commit. With a Node.js path without a space and Yarn 4.9.2, 16 of them pass. The other 11 come from Windows: no right to create symbolic links, no Python, backslashes in paths and other hashes for text. One file with 6 cases, `package-smoke.spec.ts`, does not start with the `tar` of Git Bash. With the `tar` of Windows, 4 cases pass, 1 is skipped and 1 fails on line endings.

The CI job on Linux runs the same suite and is the reference. The version check spec passes with 32 of 32 cases.

**CI gates, run on this machine:** version stamp, version gate, commit scopes, package contents and plugin manifests pass. The graph CLI tests pass with 173 of 176 cases. This change does not touch their code. Two of the three also fail on the unchanged commit; the third starts `yarn` in a way that does not work on Windows.

**What the tests prove.** The unit tests protect the shape of the fix, the complete messages and exit code 0. They cannot prove that the crash is gone, because the local servers that were tried do not reproduce it. The proof is the ten real runs on Windows. Linux and macOS were not run.

Acceptance criteria, all seven pass:

- **AC-1** — 10 of 10 real runs with exit code 0 and no output. The GitHub quota fell by exactly the number of requests.
- **AC-2** — Both messages complete, exit code 0.
- **AC-3** — Unknown host, refused, no answer: exit code 0, no output, at most 7.7 s on a busy machine. On a quiet one, refused takes 0.5 s.
- **AC-4** — Exit code 0 and no error text.
- **AC-5** — One SHA-256 for all eight copies.
- **AC-6** — No failure that the unchanged commit does not have.
- **AC-7** — Only `finish()` and one constant change in the script.

**Review.** `@implementation-harness` reviewed the change read-only: pass, with four low findings and two notes. All are closed in Review Findings.

## Documentation

| Doc / section                                                                                                                       | Tier         | Action  | Why                                                                                         | Done |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------- | ------------------------------------------------------------------------------------------- | ---- |
| [Update](<../../../Harness/09 Distribution/02 Update.md>) → What the script does                                                    | Product docs | updated | The page described how the script ends and how long it takes; plan Solution, RF-004, RF-005 | ✅   |
| [Implementation Harness E2E](<../../../System Architecture (LLD)/Implementation Harness E2E/00. Overview.md>) → version check table | LLD          | updated | New test area and what the tests cannot prove; plan Step 1                                  | ✅   |

**Audit.** `@architect` found no deviation from the HLD and no other permanent doc that is now wrong. Its two wording findings are RF-007 and RF-008. The checks ran as one round; the two fixes were not reviewed again.

<!-- Written by the Document stage (references/06-document.md Step 3) before any doc
is touched; Done is ticked as @docs-writer returns each row. Tier is one from
Documentation/02 Structure.md. Action: new · updated · retired. Why points at the
plan Solution, an implementation note or an RF row. Empty means no doc impact was
identified, not that docs were skipped; say so in a line below the table. -->

## Completion

- **Version:** stamped as 4.8.2 in `chore(harness-release): 4.8.2`.
- **PR:** [#63](https://github.com/DataArt/artisyn-implementation-harness/pull/63), merged into `main` on 2026-12-29 as `b946300`.
- **Unit suite on Linux (the reference):** CI `harness-unit` passed with 531 of 531 cases (run 52609402929, commit 63c86af), which replaces the Windows row in Test Results.
- **Other CI:** `harness-cli (macos-latest)` failed after 15 minutes in the same run; ubuntu and windows passed. The developer merged with it red; its cause was not inspected in this story.
- **Archived:** 2026-12-30, `docs/Stories/archive/[DEV-20261225-7WXC] Version check exit on Windows/`, on the developer's instruction ("story 7wxc were merged … archive and mark as complete").
- **Tracker:** skipped (local ID, no GitHub issue).

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |
