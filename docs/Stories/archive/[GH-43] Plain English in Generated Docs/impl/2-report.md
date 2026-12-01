---
id: 05dc16dd
type: Implementation Report
title: GH-43 Plain English in Generated Docs Implementation Report
description: Implementation and verification record for GH-43.
tags: [harness, documentation]
generated: { by: process:dev-context, at: 2026-12-01T19:41:18Z }
updated: { by: process:dev-completion, at: 2026-12-01T22:06:18Z }
---

# GH-43: Plain English in Generated Docs — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-43](https://github.com/DataArt/artisyn-implementation-harness/issues/43)                                   |
| Branch | `feat/codex-harness-improvements`                                                                              |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | ✅ Complete                                                                                                    |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement ✅ · 🧪 Test ✅ · 📝 Document ✅ · 🏁 Completion ✅ |

Stage tracking uses the Codex plan tool, with stage status recorded in this report.

## Progress

| #   | Step                                                   | Status  | Notes                                                                                                                       | Test | Docs |
| --- | ------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------- | ---- | ---- |
| 1   | Tests: lint behavior and explicit paths                | ✅ Done | Five focused Vitest cases failed because the checker did not exist, as expected.                                            | ✅   | ✅   |
| 2   | Writing guidance: update both principles copies        | ✅ Done | Both principles copies contain matching guidance, rewrite phrases, examples, and acceptance evidence. The docs gate passed. | ✅   | ✅   |
| 3   | Checker: implement the Markdown lint                   | ✅ Done | Refactor verified across 334 Markdown files.                                                                                | ✅   | ✅   |
| 4   | Writer acceptance: wire the installed agent            | ✅ Done | Verified the rendered Claude, Codex, and Copilot acceptance commands report warnings and preserve document contents.        | ✅   | ✅   |
| 5   | Local pre-commit: check staged Markdown                | ✅ Done | Verified the real pre-commit hook with a partially staged Markdown path containing spaces.                                  | ✅   | ✅   |
| 6   | Distribution: prove patch delivery and prepare release | ✅ Done | Consolidated the reviewed changes into one patch and verified Claude and Codex installations.                               | ✅   | ✅   |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Delivery Summary

GH-43 adds Plain English guidance and a warning-only Markdown checker. The checker runs during docs-writer acceptance and in the repository's pre-commit hook. The portable patch is verified on Claude and Codex.

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 34m 16s · Wait: 1h 26m 11s · Unclassified: 24m 33s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed | Work    | Wait    | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags           |
| ---------- | ------------------------ | ------------------------ | ------- | ------- | ------- | ------------ | ------------- | ------------------- | -------- | ------------- | --------------- |
| context    | 2026-12-01T19:41:18.443Z | 2026-12-01T19:50:32.900Z | 9m 14s  | 1m 6s   | 8m 8s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| ceremony   | 2026-12-01T19:50:36.707Z | 2026-12-01T20:02:07.909Z | 11m 31s | 1m 10s  | 10m 21s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| plan       | 2026-12-01T20:02:08.038Z | 2026-12-01T20:23:45.488Z | 21m 37s | 4m 38s  | 17m 0s  | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| implement  | 2026-12-01T20:26:36.463Z | 2026-12-01T21:17:46.555Z | 51m 10s | 13m 31s | 37m 38s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| test       | 2026-12-01T21:39:23.082Z | 2026-12-01T21:52:12.614Z | 12m 50s | 6m 5s   | 6m 44s  | unavailable  | unavailable   | from_tracking_start | 1        | 1             | ⚠️ failed check |
| document   | 2026-12-01T21:52:12.760Z | 2026-12-01T22:02:16.781Z | 10m 4s  | 6m 43s  | 3m 21s  | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| completion | 2026-12-01T22:02:16.895Z | 2026-12-01T22:06:18.353Z | 4m 1s   | 1m 2s   | 2m 59s  | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |

Quality (recorded inventory): findings 9 · open 0 · PR findings 2 · critical 0 · debt 3 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 34m 16s · Wait: 1h 26m 11s · Unclassified: 24m 33s

| Step                                         | Started (UTC)            | Completed (UTC)          | Elapsed | Work   | Wait | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags     |
| -------------------------------------------- | ------------------------ | ------------------------ | ------- | ------ | ---- | ------------ | ------------- | ------------------- | -------- | ------------- | --------- |
| step-01: Lint rules and explicit paths tests | 2026-12-01T20:26:36.623Z | 2026-12-01T20:28:35.874Z | 1m 59s  | 1m 59s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —         |
| step-02: Plain English principles            | 2026-12-01T20:28:35.994Z | 2026-12-01T20:29:42.068Z | 1m 6s   | 1m 6s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —         |
| step-03: Markdown lint checker               | 2026-12-01T20:29:42.241Z | 2026-12-01T20:45:14.522Z | 15m 32s | 4m 42s | 0s   | unavailable  | unavailable   | from_tracking_start | 2        | 0             | 🔁 rework |
| step-04: Docs-writer acceptance              | 2026-12-01T20:31:30.355Z | 2026-12-01T20:32:03.253Z | 33s     | 33s    | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —         |
| step-05: Repository pre-commit wiring        | 2026-12-01T20:32:03.471Z | 2026-12-01T20:33:08.089Z | 1m 5s   | 1m 5s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —         |
| step-06: Prepare and apply portable patch    | 2026-12-01T20:33:08.268Z | 2026-12-01T20:36:04.633Z | 2m 56s  | 2m 56s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —         |

<!-- dev-metrics-step:end -->

## Review Findings

| ID     | Stage     | Origin                | Kind      | Deviation type | Severity | Classification | Finding                                                                               | Evidence                                                                                                  | Resolution  | TD  | Decision                                                                                                                                                                                        |
| ------ | --------- | --------------------- | --------- | -------------- | -------- | -------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-001 | plan      | plan-audit            | design    | —              | medium   | introduced     | Test criteria included external tracker publication and post-merge release evidence.  | Test reference Step 3 and HLD Harness Release Pipeline release approval.                                  | fixed       | —   | Auto-applied with no scope change. Separated local Test evidence from tracker posting and post-merge release verification. Architect re-audit passed.                                           |
| RF-002 | plan      | plan-audit            | design    | —              | low      | introduced     | Benchmark Test runs relied on a patched fixture built in a later implementation step. | Plan Steps 7 and 8.                                                                                       | fixed       | —   | Auto-applied with no scope change. Guarded Test runs follow verification of the Step 8 patch fixture. Architect re-audit passed.                                                                |
| RF-003 | plan      | plan-audit            | design    | —              | low      | introduced     | Benchmark did not define where the headless Document run stops.                       | Document sign-off and the headless provider runners.                                                      | fixed       | —   | Auto-applied with no scope change. Score target docs before Document approval and require actual outputs. Architect re-audit passed.                                                            |
| RF-004 | implement | implementation-review | bug       | —              | low      | introduced     | Unclosed HTML comment in a fenced example hid later prose.                            | Independent review reproduced a false clean result.                                                       | fixed       | —   | Made comment handling fence-aware. Focused regression passed and architect re-audit verified line 5 warning.                                                                                    |
| RF-005 | implement | implementation-review | bug       | —              | low      | introduced     | GFM table in a block quote was scanned as prose.                                      | Independent review reproduced a warning on the table heading.                                             | fixed       | —   | Normalized the quoted delimiter. Focused regression passed and architect re-audit confirmed silence.                                                                                            |
| RF-006 | test      | pr-review             | bug       | —              | medium   | introduced     | Web Docs build cache did not track the rule JSON input files.                         | Architect review traced the JSON copy from provider directories outside existing Nx input paths.          | fixed       | —   | Added installed and canonical JSON paths to Web Docs named inputs. Architect verified that a rules-only change affects Web Docs and Web Portal.                                                 |
| RF-007 | test      | pr-review             | bug       | —              | low      | introduced     | The site could publish a dead JSON link if both installed rule files were absent.     | Web Docs specialist and architect verified the copy was conditional but link rendering was unconditional. | fixed       | —   | Use the installed Codex or Claude file, then the canonical fallback. A provider-free fixture published the fallback at the expected URL.                                                        |
| RF-008 | document  | hld-audit             | deviation | extension      | low      | introduced     | Web Docs publishes the Plain English rules JSON as a static asset.                    | Web Docs HLD boundary contract and the buildEnd rules copy in config.ts.                                  | doc-updated | —   | The developer requested a working rules link under the Docs base and approved the Test result. The HLD boundary contract now lists the static input and deployed output. Architect verified it. |
| RF-009 | document  | doc-consistency       | docs      | —              | low      | introduced     | HLD attributed publishing the static rule asset to Web Portal.                        | Web Docs HLD boundary contract and deploy-web workflow.                                                   | doc-updated | —   | HLD now assigns assembly to Web Portal and serving to GitHub Pages. Architect re-review passed.                                                                                                 |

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

- Distribution addendum approved by the developer. Prepare and apply the GH-43 patch. Leave version stamping and its version-gate check for the developer's later combined release. Local patch and package verification still apply.

### Step 1

Five focused Vitest cases failed because the checker did not exist, as expected.

### Step 2

Both principles copies contain matching guidance, rewrite phrases, examples, and acceptance evidence. The docs gate passed.

### Step 3

Checker reads guide phrases and approved terminology. Seven focused tests passed after independent review found two Markdown regressions.

### Step 4

Verified the rendered Claude, Codex, and Copilot acceptance commands report warnings and preserve document contents.

### Step 5

Verified the real pre-commit hook with a partially staged Markdown path containing spaces.

### Step 6

Consolidated the reviewed changes into one patch and verified Claude and Codex installations.

### Implement sign-off rework

The developer requested a complexity reduction. Separated block parsing, sentence iteration, and warning rules. All seven focused tests passed. The old and new implementations reported identical diagnostics across 334 Markdown files, and the architect review passed. Applied the refactored checker to Claude and Codex before consolidating the draft bundles. Both installed checkers match canonical and the package check passed.

### Version decision

The developer approved `4.3.0` for this change. Nx's dry run resolved a minor bump from `v4.2.0` because the range includes an earlier feature commit that changed the lockfile. The earlier request to defer the version stamp is superseded. Run version stamping after the implementation commit enters Git history.

### Claude review follow-up

The checker reads the harness JSON and an optional project override. It can summarize hits by rule and file. It ignores quoted phrase examples and exits successfully with one warning when inputs cannot load. The tests now live under `unit/documentation`. The guide links to one installed rules file. Launch and patch apply render the primary provider's skill root. The Web Docs build serves the same rules as a static JSON asset.

The portable patch is now `6e3afd49-822a-4e04-9392-ad0a7bbdfb53`. It replaces the three unreleased drafts. Updates use exact `v4.2.0` before and after hashes. The checker, harness JSON and row helper are adds because the tag has no prior files at those paths. The canonical guide update also maps to the installed guide. The local apply verified that all nine outputs match and left the project override untouched. Fresh and customized Claude and Codex fixtures passed. The root catalog helper preserves Codex's Workspace write description and changes only the docs-writer row for Claude and Copilot.

## Tech Debt

| #    | Description                                                                                                              | Type       | Tracker | Finding | Owner               | Next action                                                                                                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | ---------- | ------- | ------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TD-1 | Rewrite canonical skill instructions, references, patterns and agent intents in Plain English while preserving behavior. | dependency | GH-45   | —       | Harness maintainers | Once Dev-flow E2E coverage is established, rewrite file by file. Run the lint and document reasons for any narrowly scoped exceptions.                                                        |
| TD-2 | Measure the same Dev Document story on Claude and Codex before and after the canonical rewrite.                          | dependency | GH-44   | —       | Harness maintainers | Once Dev-flow E2E coverage is established, capture a baseline before TD-1 changes the instructions. Repeat with the rewritten package and record both providers' hits per 100 lines on GH-43. |
| TD-3 | Add the warning-only Plain English lint to PR CI.                                                                        | dependency | GH-46   | —       | Harness maintainers | Verify changed Markdown selection against the PR base, including paths with spaces, renames and deletions. Surface warnings in CI output.                                                     |

<!--
Type values: blocker · dependency · cleanup · security · performance · ux
Tracker: fill in once a task is created (e.g. GH-XX), otherwise —
Rows are added here by the Implement stage (references/04-implement.md, tech debt while working on a step) as debt is discovered.
-->

## Test Results

| Project                 | Build | Tests | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence                                                                                          |
| ----------------------- | ----- | ----- | --------- | ---- | ------- | ------ | ------ | ------- | ------------------------------------------------------------------------------------------------- |
| Harness E2E unit        | —     | ✅    | ✅        | ✅   | 16      | 338    | 0      | 0       | Harness unit target. Includes the 16 GH-43 lint and provider fixture cases.                       |
| Harness E2E integration | —     | ✅    | —         | —    | 0       | 5      | 0      | 0       | Harness integration target.                                                                       |
| Web Docs                | ✅    | —     | ✅        | ✅   | —       | —      | —      | —       | Nx build and provider-free VitePress fixture. Both published the rule JSON.                       |
| Web Portal assembly     | ✅    | —     | —         | —    | —       | —      | —      | —       | Disposable copy of latest Web Docs and existing Web Explorer output. The JSON is in `dist/docs/`. |

<!-- One row per non-overlapping project/suite scope, updated to its latest run.
Written = new test cases in this change, not files/assertions. Passed/Failed/Skipped
= latest runner case counts. Use unavailable when unknown, never infer counts from
exit status. Explicit 0 requires evidence; — is not measured. Evidence links runner
output and the diff supporting Written. Historical failed runs remain in stat.checks.
-->

## Test Acceptance

- AC-1 passed. The two guides match after rendering. The rewrite table, example, and acceptance row are present.
- AC-2 passed. All 16 GH-43 documentation cases passed within the unit suite.
- AC-3 passed. The real hook warned on the staged path with spaces. It restored the unstaged edit. Both installed docs-writer commands warned and preserved their input.
- AC-4 passed. Package and version checks passed. All nine committed bundle entries matched their hashes. The fixture tests applied the guide update and retained changes for Claude, Codex, and Copilot. The published guide resolves to the rules JSON under the Docs base.

The Web Docs specialist and architect reviewed the change. Two findings were fixed and the architect rechecked them. The initial provider-free fixture lacked the root TypeScript configuration. Adding it to the fixture let the rebuild pass.

## Documentation

| Doc / section                                                                                                               | Tier                       | Action  | Why                                                                            | Done |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------- | ------------------------------------------------------------------------------ | ---- |
| `docs/Target Architecture (HLD)/v1/Containers/Web Docs.md` → Boundary contract                                              | HLD                        | updated | RF-008 records the static rules input and output.                              | ✅   |
| `docs/System Architecture (LLD)/Web Docs/00. Overview.md` → Component detail and integration                                | LLD                        | updated | Explain provider selection, canonical fallback, base-aware link and Nx inputs. | ✅   |
| `apps/web-docs/README.md` → Build quickstart                                                                                | App README                 | updated | Show where the build emits rules and how the artifact reaches GitHub Pages.    | ✅   |
| `docs/Engineering Guide/09 CI-CD.md` → Local vs CI                                                                          | Engineering Guide          | updated | Describe warning-only repository pre-commit behavior and how to see warnings.  | ✅   |
| `docs/System Architecture (LLD)/Implementation Harness E2E/00. Overview.md` → Unit suites                                   | LLD                        | updated | Describe lint and frozen patch merge tests for the three provider paths.       | ✅   |
| `apps/implementation-harness-e2e/README.md` → Directory layout                                                              | App README                 | updated | Identify where to find the frozen Principles input and checker tests.          | ✅   |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/05 Documents Flow.md` → Plain English acceptance | Engineering Guide template | updated | Describe when docs-writer checks prose and how warnings flow into review.      | ✅   |
| `docs/Engineering Guide/Lifecycles/05 Documents Flow.md` → Plain English acceptance                                         | Engineering Guide          | updated | Apply the portable Documents Flow update to the installed guide.               | ✅   |
| `docs/Harness/03 Lifecycles/05 Documents Flow.md` → Plain English acceptance                                                | Harness product docs       | updated | Point maintainers to the installed flow and explain its role at graduation.    | ✅   |

<!-- Written by the Document stage (references/06-document.md Step 3) before any doc
is touched; Done is ticked as @docs-writer returns each row. Tier is one from
Documentation/02 Structure.md. Action: new · updated · retired. Why points at the
plan Solution, an implementation note or an RF row. Empty means no doc impact was
identified, not that docs were skipped; say so in a line below the table. -->

### Document verification

The architect rechecked the HLD and implementation descriptions. All review findings are resolved. The three follow-up items retain owners and next actions. Six graph links were recorded.

The consolidated bundle now carries Documents Flow as an update against `v4.2.0`. Applying it inserted the acceptance section into the existing shared guide and preserved the local body. The recorded baseline was recovered from Git and compared before applying. The package check, documentation checks, Web Docs build, and all 16 focused tests passed.

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |

## Completion

| Field             | Value                                                                                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Archived on       | 2026-12-01                                                                                                                                                                                                                                                                           |
| Archive           | `docs/Stories/archive/[GH-43] Plain English in Generated Docs`                                                                                                                                                                                                                       |
| Proposed PR title | `feat(harness): add plain english guidance and lint`                                                                                                                                                                                                                                 |
| Tracker           | GH-43 remains In Progress. Verified 4.3.0 publication is required before Done.                                                                                                                                                                                                       |
| Follow-up issues  | TD-1 [GH-45](https://github.com/DataArt/artisyn-implementation-harness/issues/45), TD-2 [GH-44](https://github.com/DataArt/artisyn-implementation-harness/issues/44), TD-3 [GH-46](https://github.com/DataArt/artisyn-implementation-harness/issues/46). Verified open and assigned. |
