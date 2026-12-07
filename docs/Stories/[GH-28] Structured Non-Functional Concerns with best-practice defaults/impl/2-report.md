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
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement 🔄 · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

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

| #   | Step                                                               | Status     | Notes | Test | Docs |
| --- | ------------------------------------------------------------------ | ---------- | ----- | ---- | ---- |
| 1   | Tests: interfaces, contract, launch flow, consumers and graph type | ⏳ Pending |       |      |      |
| 2   | Canonical docs: NFR contract and structure                         | ⏳ Pending |       |      |      |
| 3   | Canonical docs: Well Architected interfaces                        | ⏳ Pending |       |      |      |
| 4   | Canonical docs: Web and Deployment interfaces                      | ⏳ Pending |       |      |      |
| 5   | Launch: questions, install table and D.4 output                    | ⏳ Pending |       |      |      |
| 6   | Graph: type nested NFR docs                                        | ⏳ Pending |       |      |      |
| 7   | Consumer skills: read index.md or the whole folder                 | ⏳ Pending |       |      |      |
| 8   | Patch: prepare the bundle                                          | ⏳ Pending |       |      |      |
| 9   | Patch: apply into this repo and reindex the graph                  | ⏳ Pending |       |      |      |
| 10  | Release: stamp the harness version                                 | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 15m 17s · Wait: 10m 24s · Unclassified: 8s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------- | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-07T22:58:08.359Z | 2026-12-07T23:06:21.395Z | 8m 13s      | 1m 3s   | 7m 10s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-07T23:06:29.412Z | 2026-12-07T23:08:04.902Z | 1m 35s      | 47s     | 49s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-07T23:08:04.943Z | unavailable              | unavailable | 13m 27s | 2m 25s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s      | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s      | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s      | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s      | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 27 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 15m 17s · Wait: 10m 24s · Unclassified: 8s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID    | Stage | Origin     | Kind   | Deviation type | Severity | Classification | Finding                                                                            | Evidence                                                             | Resolution | TD  | Decision                                                                                                                                 |
| ----- | ----- | ---------- | ------ | -------------- | -------- | -------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| RF-1  | plan  | plan-audit | design | —              | high     | introduced     | D.1 install table lacks `06 NFR Defaults.md`; 05's condition stale                 | `01b-launch-install.md:205`                                          | fixed      | —   | Added `01b` to Step 3 + AC-6; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                            |
| RF-2  | plan  | plan-audit | design | —              | medium   | introduced     | Q8 would read the catalog before D.1 installs it                                   | `01-launch.md:39,43`                                                 | fixed      | —   | Q8 reads the `package:` path (AC-4); auto-applied to 1-plan.md, no scope change (agent (mechanical))                                     |
| RF-3  | plan  | plan-audit | design | —              | medium   | introduced     | Overloading Q11 breaks the add-keys rule and Q8 ordering                           | `02-launch-questions.md:5-6,23,28`                                   | fixed      | —   | New key Q11b, resolved before Q8 (AC-4); auto-applied to 1-plan.md, no scope change (agent (mechanical))                                 |
| RF-4  | plan  | plan-audit | design | —              | medium   | introduced     | Scripted agent-E2E answers don't answer the group question                         | `launch-prompt.ts:41-42,59`                                          | fixed      | —   | Added to Step 3 + AC-10; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                 |
| RF-5  | plan  | plan-audit | design | —              | medium   | introduced     | Row-10 evidence still says pillar documents                                        | `01-launch.md:47`                                                    | fixed      | —   | Reworded in Step 3 + AC-5; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                               |
| RF-6  | plan  | plan-audit | design | —              | medium   | introduced     | NFR `index.md` format unstated; prose would be migrated out                        | `01c-launch-docs.md:97-99`, `cli.mjs:613-618`                        | fixed      | —   | Links-only rule + D.5 link in Step 3/AC-5; auto-applied to 1-plan.md, no scope change (agent (mechanical))                               |
| RF-7  | plan  | plan-audit | design | —              | medium   | introduced     | `design` frame template names bare `Requirements.md`; grep too narrow              | `design/templates/frame.md:87`                                       | fixed      | —   | Added to Step 5, AC-8, AC-9 (7.3.0); grep widened; auto-applied to 1-plan.md, no scope change (agent (mechanical))                       |
| RF-8  | plan  | plan-audit | design | —              | medium   | introduced     | Product doc states the old type glob                                               | `docs/Harness/07 Operational Graph/05 Knowledge Base Format.md:189`  | fixed      | —   | Noted for Document stage; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                |
| RF-9  | plan  | plan-audit | design | —              | medium   | introduced     | `index` needs `--doc`, `query` needs `--related-to`                                | `cli.mjs:921-934`                                                    | fixed      | —   | Steps 4/7 use `reindex`/`list`/`check`/`search`; auto-applied to 1-plan.md, no scope change (agent (mechanical))                         |
| RF-10 | plan  | plan-audit | design | —              | medium   | introduced     | Apply asks for `reindex-graph` after a `docs/.og/` change                          | `05-patch-apply.md:184-187`                                          | fixed      | —   | Added to Step 7 + AC-11; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                 |
| RF-11 | plan  | plan-audit | design | —              | medium   | introduced     | Nx cache can replay stale unit results                                             | `implementation-harness-e2e/project.json:35-41`                      | fixed      | —   | `--skip-nx-cache` on all unit runs; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                      |
| RF-12 | plan  | plan-audit | design | —              | low      | introduced     | NFR Intent pillar-only sections not covered                                        | `05 NFR Intent.md:47-60,84-89`                                       | fixed      | —   | Step 2 + AC-2 cover them; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                |
| RF-13 | plan  | plan-audit | design | —              | low      | introduced     | Installed catalog needs B+ frontmatter                                             | `cli.mjs:353-356`                                                    | fixed      | —   | Step 7 + AC-11 check; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                    |
| RF-14 | plan  | plan-audit | design | —              | low      | introduced     | Cloud defaults must not name a region (NFR-3)                                      | `Requirements.md:24`                                                 | fixed      | —   | Step 2 check + AC-1; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                     |
| RF-15 | plan  | plan-audit | design | —              | low      | introduced     | `war` pillar argument can't scope a Web/Deployment group                           | `war/TEMPLATE.md:20,29`                                              | fixed      | —   | Developer at plan sign-off: Web & Deployment findings section in both war reports, pillar argument unchanged (AC-15)                     |
| RF-16 | plan  | plan-audit | design | —              | low      | introduced     | Commit scope drives the derived bump                                               | `ci-web.yml:94-107`                                                  | fixed      | —   | Plan decision: `feat(harness)` commits; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                  |
| RF-17 | plan  | plan-audit | design | —              | low      | introduced     | Bundle path must match the recipe incl. UUID                                       | `07-patch-prepare.md:70`                                             | fixed      | —   | Step 6 names the full path; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                              |
| RF-18 | plan  | plan-audit | design | —              | low      | introduced     | Q11b also depends on Q11; order must be Q11 → Q11b → Q8                            | `02-launch-questions.md:23,28`                                       | fixed      | —   | Order stated in Solution, Step 3, AC-4; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                  |
| RF-19 | plan  | plan-audit | design | —              | low      | introduced     | Conditional install of 06 contradicts the reuse decision                           | plan D.1 condition                                                   | fixed      | —   | 05 and 06 install Always (AC-6); auto-applied to 1-plan.md, no scope change (agent (mechanical))                                         |
| RF-20 | plan  | plan-audit | design | —              | low      | introduced     | AC-10 had no failing test                                                          | `scenario.spec.ts` does not read `launch-prompt.ts`                  | fixed      | —   | `nfr-concerns.spec.ts` asserts `Q11b` in the built prompt; auto-applied to 1-plan.md, no scope change (agent (mechanical))               |
| RF-21 | plan  | plan-audit | design | —              | low      | introduced     | Narrower 05 condition leaves HLD/LLD Intent links dangling                         | `03 HLD Intent.md:136`, `04 LLD Intent.md:149`                       | fixed      | —   | 05 installs Always (AC-6); auto-applied to 1-plan.md, no scope change (agent (mechanical))                                               |
| RF-22 | plan  | plan-audit | design | —              | high     | introduced     | `war`/`design`/`architect` INTENT still omit WAF when Q11 = None; grep missed them | `war/INTENT.md:32`, `architect/INTENT.md:21`, `design/INTENT.md:156` | fixed      | —   | Added to Step 7, AC-14; grep widened to `Q11[^\|]*None`; auto-applied to 1-plan.md, no scope change (agent (follows developer decision)) |
| RF-23 | plan  | plan-audit | design | —              | medium   | introduced     | Azure tables list 5 pillars while 6 docs ship                                      | `war/INTENT.md:26`, `design/INTENT.md:157`                           | fixed      | —   | Azure lists six (AC-14); auto-applied to 1-plan.md, no scope change (agent (follows developer decision))                                 |
| RF-24 | plan  | plan-audit | design | —              | medium   | introduced     | `war` reports have no rows for Web/Deployment docs                                 | `war/templates/design-report.md:10`, `01-design.md:29-35`            | fixed      | —   | Developer at plan sign-off: Web & Deployment findings section in both war reports, pillar argument unchanged (AC-15)                     |
| RF-25 | plan  | plan-audit | design | —              | low      | introduced     | Agent-E2E launch now writes six pillar docs with Architecture off                  | `launch-prompt.ts:50-52`, `state.grader.ts:185-210`                  | fixed      | —   | Noted in Step 5; told to developer before live run; auto-applied to 1-plan.md, no scope change (agent (mechanical))                      |
| RF-26 | plan  | plan-audit | design | —              | low      | introduced     | Interface template path ambiguous                                                  | `canonical/skills/dev/interfaces/intent.md`                          | fixed      | —   | Full path in Solution; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                   |
| RF-27 | plan  | plan-audit | design | —              | low      | introduced     | New interfaces need explicit `mapped` adds in the bundle                           | `07-patch-prepare.md:51-53`                                          | fixed      | —   | Required in Step 8; auto-applied to 1-plan.md, no scope change (agent (mechanical))                                                      |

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
