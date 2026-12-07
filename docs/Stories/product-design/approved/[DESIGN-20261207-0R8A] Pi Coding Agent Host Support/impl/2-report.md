---
id: 6d37b5a5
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
| Status | ✅ Complete                                                                                                    |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement ✅ · 🧪 Test ✅ · 📝 Document ✅ · 🏁 Completion ✅ |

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

| #   | Step                                                                                      | Status  | Notes                                                                                              | Test           | Docs |
| --- | ----------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------- | -------------- | ---- |
| 1   | Tests: pi provider, install CLI and reference contracts                                   | ✅ Done | 60 new cases; red for the expected reasons, then green                                             | ✅             | —    |
| 2   | Manifest: pi provider entry and validator                                                 | ✅ Done | providers.pi, settings.pi, prefix 1-8, `.pi/skills` folder                                         | ✅             | ✅   |
| 3   | Renderers: pi agent, settings and MCP output                                              | ✅ Done | pi agent renderer, `piAgentTools`, pi settings/MCP render                                          | ✅             | ✅   |
| 4   | Launch planner and receipt: shared AGENTS.md, exclusions, dropped tools, docs-writer rows | ✅ Done | shared AGENTS.md, skill exclusions, `dropped_tools`, keyed docs-writer rows                        | ✅             | ✅   |
| 5   | Runtime: pi procedures and host capability row                                            | ✅ Done | 8 `adaptors/pi` procedures; host-capabilities table                                                | ✅             | ✅   |
| 6   | Launch references: pi in plan, questions, install and provider launch                     | ✅ Done | Q6, 01a, Block C, `## Pi`, INTERFACE shared-file rule, README                                      | ✅             | ✅   |
| 7   | install CLI: pi provider, detection order and per-provider hints                          | ✅ Done | pi provider, detection order, per-provider hints, `verified_at`                                    | ✅             | ✅   |
| 8   | Live smoke: manual runbook for pi (developer-run)                                         | ✅ Done | `3-pi-smoke.md`; developer ran all rows: pass (pi 1.8.0)                                           | ✅ (developer) | —    |
| 9   | Patch references: pi harvest and apply rules                                              | ✅ Done | pi harvest and apply rules in 04/05/06                                                             | ✅             | ✅   |
| 10  | Remove skill exclusions (addendum 1)                                                      | ✅ Done | exclusion plumbing, validation, references and tests removed; duplicate-warning note added (RF-18) | ✅             | ✅   |
| 11  | Installed providers across verified runs (addendum 2)                                     | ✅ Done | `installedProviders()`; shared AGENTS.md and hints for incremental launches (RF-19, RF-20)         | ✅             | ✅   |
| 12  | Web Explorer stack page: pi supported (addendum 3)                                        | ✅ Done | `supported: true` on the Pi brand; the build shows the `is-supported` chip                         | ✅             | —    |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1h 18m 37s · Wait: 2h 29m 28s · Unclassified: 1m 57s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed    | Work    | Wait       | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags           |
| ---------- | ------------------------ | ------------------------ | ---------- | ------- | ---------- | ------------ | ------------- | ------------------- | -------- | ------------- | --------------- |
| context    | 2026-12-07T13:34:40.059Z | 2026-12-07T13:49:19.793Z | 14m 40s    | 1m 15s  | 13m 25s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| ceremony   | 2026-12-07T13:49:26.377Z | 2026-12-07T13:49:57.945Z | 32s        | 3s      | 29s        | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| plan       | 2026-12-07T13:50:08.129Z | 2026-12-07T14:03:29.339Z | 13m 21s    | 8m 35s  | 4m 46s     | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| implement  | 2026-12-07T14:03:40.415Z | 2026-12-07T16:22:52.913Z | 2h 19m 12s | 27m 9s  | 1h 51m 40s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| test       | 2026-12-07T16:23:07.933Z | 2026-12-07T16:42:19.863Z | 19m 12s    | 13m 23s | 5m 49s     | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| document   | 2026-12-07T16:42:38.194Z | 2026-12-07T17:19:50.581Z | 37m 12s    | 24m 59s | 12m 14s    | unavailable  | unavailable   | from_tracking_start | 1        | 2             | ⚠️ failed check |
| completion | 2026-12-07T17:20:05.330Z | 2026-12-07T17:24:24.875Z | 4m 20s     | 3m 14s  | 1m 5s      | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |

Quality (recorded inventory): findings 28 · open 0 · PR findings 5 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 2. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1h 18m 37s · Wait: 2h 29m 28s · Unclassified: 1m 57s

| Step                                | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait       | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ----------------------------------- | ------------------------ | ------------------------ | ----------- | ------- | ---------- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| step-01: Tests                      | 2026-12-07T14:03:40.459Z | 2026-12-07T14:14:19.502Z | 10m 39s     | 10m 39s | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-02: Manifest                   | 2026-12-07T14:14:28.493Z | 2026-12-07T14:15:13.413Z | 45s         | 45s     | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-03: Renderers                  | 2026-12-07T14:15:13.527Z | 2026-12-07T14:17:43.208Z | 2m 30s      | 2m 30s  | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-04: Launch planner and receipt | 2026-12-07T14:17:43.342Z | 2026-12-07T14:22:46.965Z | 5m 4s       | 5m 4s   | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-05: Runtime procedures         | 2026-12-07T14:22:47.041Z | 2026-12-07T14:22:47.151Z | 0s          | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-06: Launch references          | 2026-12-07T14:22:47.638Z | 2026-12-07T14:25:11.908Z | 2m 24s      | 2m 24s  | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-07: install CLI                | 2026-12-07T14:22:47.242Z | 2026-12-07T14:22:47.358Z | 0s          | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-08: Live smoke                 | 2026-12-07T14:25:11.996Z | 2026-12-07T16:16:38.606Z | 1h 51m 27s  | 58s     | 1h 50m 29s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-09: Patch references           | 2026-12-07T16:16:38.720Z | 2026-12-07T16:19:06.451Z | 2m 28s      | 2m 28s  | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| step-10: Remove skill exclusions    | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

<!-- dev-metrics-step:end -->

## Review Findings

| ID    | Stage    | Origin          | Kind      | Deviation type | Severity | Classification | Finding                                                                                                                                                                             | Evidence                                                                                               | Resolution  | TD  | Decision                                                                                                                                                                                       |
| ----- | -------- | --------------- | --------- | -------------- | -------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-1  | plan     | plan-audit      | design    | —              | high     | introduced     | `worker-briefs.spec.ts` ADAPTORS/OUTPUTS lack pi; pi delegation page unchecked                                                                                                      | `worker-briefs.spec.ts:18-23`                                                                          | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Step 1 adds pi; AC-3 extended                                                                                                                      |
| RF-2  | plan     | plan-audit      | design    | —              | high     | introduced     | Old `verification.json` without `verified_at` could flip existing Codex users to two hints                                                                                          | `finalize-launch.mjs:168-176`                                                                          | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Runs without `verified_at` still count, ordered by mtime; tested (AC-13)                                                                           |
| RF-3  | plan     | plan-audit      | design    | —              | high     | introduced     | `skill_exclusions` not threaded into `desired` render and derived `renderings`                                                                                                      | `plan-provider-launch.mjs:143-185`                                                                     | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Step 4 threads and materialize validates them; AC-7 extended Superseded by RF-18 (exclusions removed).                                             |
| RF-4  | plan     | plan-audit      | design    | —              | medium   | introduced     | AD-8 launch-report listing of dropped tools not covered; conflicts with 08 line 6                                                                                                   | `08-provider-launch.md:6`                                                                              | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Step 6 `## Pi` states the exception; AC-11 extended                                                                                                |
| RF-5  | plan     | plan-audit      | design    | —              | high     | introduced     | `yarn harness:version` needs `feat(harness)` commits first; Document edits land after stamp                                                                                         | `version-harness.mjs:2-14`                                                                             | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Stamp moved to Completion after all commits, plus `--check`; AC-16 reworded                                                                        |
| RF-6  | plan     | plan-audit      | design    | —              | medium   | introduced     | AC-10 misses `agentScope`, prompt-not-approval and child-trust checks                                                                                                               | AD-8, AD-10                                                                                            | fixed       | —   | Auto-applied to 1-plan.md, no scope change: AC-10 extended                                                                                                                                     |
| RF-7  | plan     | plan-audit      | design    | —              | medium   | introduced     | First-provider placement with multiple flags untested (Done when 4)                                                                                                                 | Efforts Done when 4                                                                                    | fixed       | —   | Auto-applied to 1-plan.md, no scope change: AC-12 adds `--provider codex --provider pi` case                                                                                                   |
| RF-8  | plan     | plan-audit      | design    | —              | low      | introduced     | Marketplace launch line rewrite in `doctor` not preserved explicitly                                                                                                                | `bin/artisyn-implementation-harness.mjs:274`                                                           | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Step 7 and AC-13 keep it                                                                                                                           |
| RF-9  | plan     | plan-audit      | design    | —              | low      | introduced     | `verified_at` test in wrong spec                                                                                                                                                    | `materialize-launch.spec.ts`                                                                           | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Moved to `provider-launch.spec.ts`                                                                                                                 |
| RF-10 | plan     | plan-audit      | design    | —              | low      | introduced     | Test placement differs from design Verification table                                                                                                                               | Architecture.md Tests row                                                                              | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Recorded as planning decision; coverage same                                                                                                       |
| RF-11 | plan     | plan-audit      | design    | —              | low      | introduced     | AC-15 'unchanged' conflicts with updated host-list text assertions                                                                                                                  | `bin/...mjs:56,127`                                                                                    | fixed       | —   | Auto-applied to 1-plan.md, no scope change: AC-15 reworded                                                                                                                                     |
| RF-12 | plan     | plan-audit      | design    | —              | low      | introduced     | `05 MCP Setup.md` missing from Document scope                                                                                                                                       | `canonical/docs/Engineering Guide/05 MCP Setup.md`                                                     | fixed       | —   | Auto-applied to 1-plan.md, no scope change: Added to Document scope (planning decision)                                                                                                        |
| RF-13 | plan     | plan-audit      | design    | —              | low      | introduced     | Exclusion refresh on apply checked by text only                                                                                                                                     | `05-patch-apply.md`                                                                                    | accepted    | —   | Accepted: written rule plus content test; developer confirmed at plan sign-off Superseded by RF-18 (exclusions removed).                                                                       |
| RF-14 | test     | pr-review       | bug       | —              | medium   | introduced     | `latestLaunchProviders` accepted a verified run with `providers: []`, so `update`/`doctor` printed no next-step hint                                                                | Reviewer proof: `hintProviders` returned `[]`; `bin/lib/providers.mjs`                                 | fixed       | —   | Skip runs with an empty providers list; CLI regression test added; reran unit 409/409, typecheck, lint and ESLint: pass                                                                        |
| RF-15 | test     | pr-review       | bug       | —              | low      | introduced     | A docs-writer row written as `` `@docs-writer` (pi) `` was not matched, so the pi refresh silently skipped it                                                                       | Reviewer proof: output unchanged; `scripts/refresh-docs-writer-row.mjs:11-12`                          | fixed       | —   | Row regex accepts the host key inside or after the backtick; regression test added; reran unit 409/409, typecheck, lint and ESLint: pass                                                       |
| RF-16 | test     | pr-review       | bug       | —              | low      | introduced     | Marketplace `doctor` printed `/skill:artisyn:implementation-harness launch` for pi, which has no marketplace                                                                        | `bin/artisyn-implementation-harness.mjs:276-279`                                                       | fixed       | —   | The `artisyn:` rewrite applies only to `MARKETPLACE_PROVIDERS`; regression test added; reran unit 409/409, typecheck, lint and ESLint: pass                                                    |
| RF-17 | test     | pr-review       | docs      | —              | low      | introduced     | Patch apply/state said exclusions are removed for skills 'no longer rendered', narrower than launch's AD-5 rule                                                                     | `05-patch-apply.md`, `06-patch-state.md`                                                               | fixed       | —   | Both now state the AD-5 rule and refresh against it; reran unit 409/409, typecheck, lint and ESLint: pass Superseded by RF-18 (exclusions removed).                                            |
| RF-18 | test     | pr-review       | deviation | contradiction  | medium   | introduced     | Skill exclusion entries in `.pi/settings.json` (AD-5) removed from the harness; a Codex+pi project sees pi's duplicate-skill warning, `.pi/skills` still wins                       | Developer decision at Test sign-off; `1-plan-addendum-1.md`                                            | accepted    | —   | Developer: "if project runs both it should be solved on the project lvl, not canonical harness"; documented in `## Pi`; compatibility guide in Document (RF-22); supersedes RF-3, RF-13, RF-17 |
| RF-19 | document | hld-audit       | deviation | omission       | medium   | introduced     | A pi-only launch into a project that already has Codex plans `AGENTS.md` without `providers: [codex, pi]` or the per-host rule; `planInstructions()` sees only this run's providers | `scripts/plan-provider-launch.mjs`; this repo's run `20261207T160843Z-launch` plan vs operation record | fixed       | —   | Developer: 'Fix both now'; addendum 2 Step 11: `installedProviders()` union across verified runs; unit 408/408, CLI unit, integration, typecheck, lint and ESLint pass                         |
| RF-20 | document | hld-audit       | deviation | omission       | low      | introduced     | `update`/`doctor` hints use only the newest verified run, so after an incremental pi-only launch they omit still-installed Claude/Codex                                             | `bin/lib/providers.mjs` `latestLaunchProviders`; this repo's newest receipt `providers: ["pi"]`        | fixed       | —   | Developer: 'Fix both now'; addendum 2 Step 11: `installedProviders()` union across verified runs; unit 408/408, CLI unit, integration, typecheck, lint and ESLint pass                         |
| RF-21 | document | hld-audit       | deviation | extension      | low      | introduced     | `renderPiAgent` fails when an agent declares tools but none map to pi; `## Pi` documents only drop-and-list                                                                         | `scripts/lib/agent-format.mjs`; `08-provider-launch.md` `## Pi`                                        | doc-updated | —   | Documented in Document (doc row); behaviour kept as decided in Step 3                                                                                                                          |
| RF-22 | document | hld-audit       | deviation | omission       | medium   | introduced     | Compatibility guide (repo and canonical) lacks pi: column, extension policy (AD-7), partial tool scope (AD-9), tested version (AD-14)                                               | `docs/Engineering Guide/04 …`, `canonical/docs/Engineering Guide/04 …`                                 | doc-updated | —   | Doc rows in this stage (plan decision, RF-12)                                                                                                                                                  |
| RF-23 | document | hld-audit       | deviation | extension      | low      | introduced     | Pi support gate runs as a manual smoke outside the agent-e2e container (same as Copilot)                                                                                            | HLD `Containers/Implementation Harness E2E.md`; plan Step 8                                            | accepted    | —   | Developer direction at plan review (Step 8 manual runbook); noted in the E2E LLD                                                                                                               |
| RF-24 | document | doc-consistency | bug       | —              | medium   | introduced     | Marketplace `update` printed the plain `patch apply` hint while docs and `doctor` use the `artisyn:` form                                                                           | `bin/artisyn-implementation-harness.mjs:178`                                                           | fixed       | —   | Shared `hint()` for update and doctor; CLI test added; full checks pass                                                                                                                        |
| RF-25 | document | doc-consistency | docs      | —              | medium   | introduced     | Docs gave no minimum harness version for pi; older releases reject `--provider pi`                                                                                                  | `01 Install.md:42`, Quick Start `00 Overview.md:62`, `09 Distribution/00 Overview.md:129`              | doc-updated | —   | States pi needs 4.6.0, the version `version-harness --check` computes for this branch                                                                                                          |
| RF-26 | document | doc-consistency | docs      | —              | low      | introduced     | Compatibility guide said every column comes from the manifest; Provider dir is the install CLI's detection folder                                                                   | `docs/Engineering Guide/04 …:45`                                                                       | doc-updated | —   | Sentence corrected                                                                                                                                                                             |
| RF-27 | document | doc-consistency | docs      | —              | low      | introduced     | Compatibility guides lacked pi's no-delegation review rule (`pending` to the human gate)                                                                                            | both `04 AI Coding Tool Compatibility.md`                                                              | doc-updated | —   | Rule added to both                                                                                                                                                                             |
| RF-28 | document | doc-consistency | docs      | —              | low      | introduced     | `## Pi` omitted unzipping the Release ZIP into `.pi/skills/`                                                                                                                        | `08-provider-launch.md:247`                                                                            | doc-updated | —   | Route added                                                                                                                                                                                    |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

**Delivery summary.** pi is now the fourth provider of the `implementation-harness` package. Launch renders `.pi/skills`, `.pi/agents`, `.pi/settings.json` (with per-skill exclusions), `.pi/mcp.json` (`${VAR}` only), `.pi/harness-runtime` and a shared `AGENTS.md` keyed by host. The install CLI detects `.pi/` and prints hints in each recorded provider's syntax. The patch references carry the pi harvest and apply rules. The developer ran the live smoke on pi 1.8.0, and also launched pi into this repository: its outputs are committed separately as this repo's own pi install.

## Implementation Notes

_Added for every step — a brief confirmation for smooth steps, detailed notes for surprises, workarounds, or decisions made._

- **Task tracking:** Claude native tasks (`TaskCreate`/`TaskUpdate`), one per stage; this report stays authoritative.
- **Ceremony:** no tracker step (local design ID, no GitHub issue). Branch: the design branch is reused at the developer's choice.

### Step 1 — Tests

Delegated to @implementation-harness. 60 new cases: pi-provider.spec.ts 41, cli/commands.spec.ts 16, plus one each in state-root, provider-launch and worker-briefs. 57 fail for the expected reasons; 4 new regression guards already pass. Verified by my own run: `57 failed | 349 passed (406)`. Traps: named imports of not-yet-existing exports break spec loading (namespace imports used); `PROVIDER_SKILL_FOLDERS` is unexported, so it is tested through `resolvePackagePath`; plan fixtures seed `adaptors/pi` from Copilot until Step 5.

### Step 2 — Manifest

Inline, as planned. `.pi/skills` sits before `.agents/skills` in `PROVIDER_SKILL_FOLDERS`, matching the detection order. Suite: 49 failed | 357 passed; AC-1 and AC-2 green.

### Step 3 — Renderers

Delegated to @implementation-harness. Small addition beyond the plan text: `renderPiAgent` throws when an agent lists tools but none map to pi, because an empty `tools` line would widen the role's scope. No shipped agent hits this (`scrum-master` renders `tools: read`). Suite: 43 failed | 363 passed; AC-3, AC-4 green.

### Step 4 — Launch planner and receipt

Delegated to @implementation-harness. Live plan check on a temp project with `.agents/skills/dev/`: one `AGENTS.md` derived output with `providers: [codex, pi]`, plus `skill_exclusions: ["!**/.agents/skills/dev/**"]` on `.pi/settings.json`. **Divergence:** the existing GH-43 test in `plain-english-patch.spec.ts` required `refresh-docs-writer-row.mjs` to be byte-identical to the GH-43 bundle payload, so any change to the script broke it. The test now keeps the payload sha256 check and runs both the bundled payload and the current script, expecting the same Claude, Codex and Copilot results. The bundle is untouched. Exclusions follow the manifest `skills` path (`.agents/skills`), not the name Codex. Suite: 11 failed | 395 passed.

### Step 5 — Runtime procedures

Inline, run alongside Step 4 (separate files). Each procedure states its detect, native and fallback paths. `host-capabilities.md` became a host-to-adaptor table, because the four-way semicolon sentence failed the plain-English check. AC-10 and the four delegation-brief cases pass.

### Step 7 — install CLI

Inline, run alongside Step 4 (separate files). `hintProviders` takes the newest verified run's `providers` (by `verified_at`; runs without it rank after, by `verification.json` mtime), else `readersOf` the package folder. `update` and `doctor` print one hint per provider. The marketplace rewrite stays. Live `init --provider pi` in a temp git project placed `.pi/skills/implementation-harness` and printed `/skill:implementation-harness launch`.

### Step 6 — Launch references

Delegated to @implementation-harness. `INTERFACE.md`'s "another provider's paths" ban now has an exception for a shared file. Block C keeps the plan's `skill_exclusions` when it reconciles an existing `.pi/settings.json`. The plain-English check reports only three length warnings, all on existing sentences the edit lengthened. Suite: 5 failed | 401 passed (AC-14 only).

### Step 8 — Live smoke

I wrote `3-pi-smoke.md` and the developer ran it by hand on pi 1.8.0. They reported "launched PI and seems it works good", then confirmed "I ran it all, all pass" for every row. The rows hold the developer's attestation, not observations I captured. No row needed a fix.

### Step 9 — Patch references

Delegated to @implementation-harness, after the smoke as planned. The smoke changed none of the AD-15 rules. AC-14 needs each rule in one sentence, so future edits must keep them that way. Final recorded checks: unit 406/406, typecheck and lint pass (exit 0).

### Implement sign-off

The developer accepted the GH-43 test change. The developer's in-repo pi launch (`.pi/`, the keyed `AGENTS.md` rows, `.harness/state/launch/*`, an operation record and a reflection) is committed separately as `chore(pi)`, at the developer's choice. That output is also evidence: `.pi/settings.json` hides the six lifecycle skills under `.agents/skills`, and `AGENTS.md` carries `@docs-writer (Codex)` and `@docs-writer (pi)` rows.

At commit time the pre-commit ESLint hook rejected two unused `desired` destructures in `plan-provider-launch.mjs`. The project lint target covers only the e2e app, which is why it missed them. They became a `withoutDesired()` helper with no behaviour change. ESLint is now clean on every changed code file, the unit suite passed again (406/406), and the developer approved committing with the fix.

### Test

All checks passed: unit, CLI unit, integration, typecheck, e2e lint and ESLint on the harness scripts and `bin`. A fresh `@implementation-harness` reviewer, independent of the author, covered the four `feat(harness)` commits. It reported 2 defects and 2 notes (RF-14 to RF-17), all fixed in scope with regression tests, and the checks then passed again (unit 409/409). AC-1 to AC-15 and AC-18 pass on recorded evidence, with AC-7, AC-11 and AC-14 as amended by addendum 1. AC-17 passes on the developer's smoke report; under the addendum, row 10 now expects a documented duplicate warning. AC-16, the version stamp, runs in Completion by plan (RF-5).

### Step 10 — Remove skill exclusions (addendum 1)

This scope change was agreed at the Test sign-off (RF-18, `1-plan-addendum-1.md`). The metrics tool allows one active stage and starts steps only inside Implement. Test cannot close without its sign-off, so this step runs as Test-stage rework. Its checks are recorded under the Test stage, and metrics unit `step-10` stays registered but not started.

Step 10 delegated to @implementation-harness. The reviewer's `withoutDesired` helper went too: once exclusions were gone, the config candidates no longer carried extra keys, and the original form passes ESLint. The `## Pi` launch section now documents pi's duplicate-skill warning and the project-level fix. Harvest and apply treat any `skills` entries in `.pi/settings.json` as project-owned. The grep for `skill_exclusions`, `skillExclusions` and `piSkillExclusions` in the package returns nothing. Rerun: unit 404/404, CLI unit, integration, typecheck, e2e lint and ESLint all pass.

### Step 11 — Installed providers across verified runs (addendum 2)

The Document deviation audit found two gaps on incremental launches, and the developer chose to fix both (RF-19, RF-20). Delegated to @implementation-harness and run as Document-stage rework, since the metrics tool cannot reopen Implement. `installedProviders(root)` in `scripts/lib/state-root.mjs` returns the union of providers across verified launch runs. The planner uses it only to widen shared `AGENTS.md` ownership; the CLI hints use it, falling back to the folder's readers. `latestLaunchProviders` and the `verified_at` ranking are no longer used for hints; `verified_at` is still written. Checks: unit 408/408, CLI unit 64, integration 5, typecheck, lint, ESLint and pack check all pass.

### Step 12 — Web Explorer stack page (addendum 3)

Developer request during Document. Done inline: one flag in `apps/web-explorer/src/views/alternatives/stack/data.ts`. Web Explorer typecheck, lint, test and build pass as recorded checks. The static build shows the Pi chip with `is-supported`, and the sentence reads "Claude Code, Codex, GitHub Copilot and Pi". Not changed: the Get Started page (`src/views/get-started/commands.ts`) still offers only Claude, Codex and Copilot install commands.

### Document

The deviation audit found RF-19 to RF-23: two code gaps fixed in Step 11, and the rest documented or accepted. `@docs-writer` updated 12 doc rows, plus the navigation in `09 Distribution/index.md`. The touched docs were indexed into the graph; `index.md` is out of scope by `.ogignore`. One consistency round found 5 issues (RF-24 to RF-28). All were fixed inline, including one CLI change with a test. No finding is open after that round. Final checks: unit, CLI unit, integration, typecheck, lint and ESLint all pass. Two recorded unit runs (document-unit-run-02 and -03) failed only because my shell put `/usr/bin` first on `PATH`. That made `provider-launch.spec.ts` use the system Python 3.9, which has no `tomllib`. With the normal `PATH`, document-unit-run-04 passes. No code changed.

## Tech Debt

| #   | Description | Type | Tracker | Finding | Owner | Next action |
| --- | ----------- | ---- | ------- | ------- | ----- | ----------- |

<!--
Type values: blocker · dependency · cleanup · security · performance · ux
Tracker: fill in once a task is created (e.g. GH-XX), otherwise —
Rows are added here by the Implement stage (references/04-implement.md, tech debt while working on a step) as debt is discovered.
-->

## Test Results

| Project                                  | Build | Tests | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence                                                                                                          |
| ---------------------------------------- | ----- | ----- | --------- | ---- | ------- | ------ | ------ | ------- | ----------------------------------------------------------------------------------------------------------------- |
| implementation-harness-e2e (unit)        | —     | ✅    | ✅        | ✅   | 58      | 404    | 0      | 0       | `stat.json` test-unit-run-03, test-typecheck-run-03, test-lint-run-03 (after addendum 1: exclusion cases removed) |
| implementation-harness-e2e (integration) | —     | ✅    | —         | —    | 0       | 5      | 0      | 0       | `stat.json` test-integration-run-03                                                                               |
| harness scripts and bin (ESLint)         | —     | —     | —         | ✅   | —       | —      | —      | —       | `stat.json` test-eslint-harness-run-02                                                                            |

<!-- One row per non-overlapping project/suite scope, updated to its latest run.
Written = new test cases in this change, not files/assertions. Passed/Failed/Skipped
= latest runner case counts. Use unavailable when unknown, never infer counts from
exit status. Explicit 0 requires evidence; — is not measured. Evidence links runner
output and the diff supporting Written. Historical failed runs remain in stat.checks.
-->

## Documentation

| Doc / section                                                                                       | Tier                                 | Action  | Why                                                                                                                                                                                                                             | Done |
| --------------------------------------------------------------------------------------------------- | ------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`                                         | Engineering Guide                    | updated | Pi column, `/skill:` prefix, `.pi/mcp.json`, trust, extension policy (AD-7), partial tool scope (AD-9), tested pi 1.8.0 (AD-14), duplicate-skill warning (RF-18), dropped tools and the no-mappable-tool failure (RF-21); RF-22 | ✅   |
| `skills/implementation-harness/canonical/docs/Engineering Guide/04 AI Coding Tool Compatibility.md` | Engineering Guide (shipped template) | updated | Same as above for consumer projects; RF-22                                                                                                                                                                                      | ✅   |
| `skills/implementation-harness/canonical/docs/Engineering Guide/05 MCP Setup.md`                    | Engineering Guide (shipped template) | updated | Pi credentials section, `.pi/mcp.json` `${VAR}` only, verify step; RF-12                                                                                                                                                        | ✅   |
| `docs/Engineering Guide/08 Harness Release Runbook.md` → per-channel smoke                          | Engineering Guide                    | updated | Pi rows: `init --provider pi`, `pi --skill` start (AD-12, AD-14)                                                                                                                                                                | ✅   |
| `docs/Harness/09 Distribution/00 Overview.md` → Hosts                                               | Harness                              | updated | Four hosts; drop 'pi not yet released' (plan Solution)                                                                                                                                                                          | ✅   |
| `docs/Harness/09 Distribution/01 Install.md` → channels, Launch, Install CLI options                | Harness                              | updated | `--provider pi`, detection order claude, pi, codex, copilot, first `--provider` decides placement, pi launch row, `pi --skill` and trust notes (AD-10, AD-12, AD-13)                                                            | ✅   |
| `docs/Harness/09 Distribution/02 Update.md` → doctor, update                                        | Harness                              | updated | One hint per installed provider across verified launch runs (AD-13, addendum 2)                                                                                                                                                 | ✅   |
| `docs/Harness/02 Quick Start/00 Overview.md` → Prerequisites, Run it                                | Harness                              | updated | Pi in the host list and `/skill:implementation-harness launch`                                                                                                                                                                  | ✅   |
| `docs/Harness/06 Roadmap/01 Harness Roadmap.md` → §2 Status, §5.12                                  | Harness                              | updated | Pi supported, smoke recorded on pi 1.8.0 (Step 8)                                                                                                                                                                               | ✅   |
| `docs/System Architecture (LLD)/Implementation Harness E2E/00. Overview.md` → unit suites           | LLD                                  | updated | `pi-provider.spec.ts` and the new pi cases; pi host smoke is manual, outside agent-e2e (RF-23)                                                                                                                                  | ✅   |
| `skills/implementation-harness/SKILL.md`, `references/launch/01-launch.md`                          | Package reference                    | updated | Pi invocation syntax and task-tracking per host                                                                                                                                                                                 | ✅   |
| `skills/implementation-harness/references/launch/08-provider-launch.md` → `## Pi`                   | Package reference                    | updated | Agent with no mappable tool fails launch (RF-21)                                                                                                                                                                                | ✅   |

<!-- Written by the Document stage (references/06-document.md Step 3) before any doc
is touched; Done is ticked as @docs-writer returns each row. Tier is one from
Documentation/02 Structure.md. Action: new · updated · retired. Why points at the
plan Solution, an implementation note or an RF row. Empty means no doc impact was
identified, not that docs were skipped; say so in a line below the table. -->

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |

## Completion

- **Date:** 2026-12-07
- **Location:** kept in place at `docs/Stories/product-design/approved/[DESIGN-20261207-0R8A] Pi Coding Agent Host Support/`. The approved design folder is already the archive for this story, and DESIGN-20261121-UU4L set the same precedent.
- **Patch bundle:** `c584e156-f112-482b-9c98-40dea1d8b58a` (`skills/implementation-harness/patch/20261207T172329Z-pi-host-support-…`). It holds 35 files, every diff checks against its `after_sha256`, and none are unresolved. It was committed in `1bc55cc`, and `index.json` checkpoints advanced.
- **Version stamp (AC-16):** a first stamp was rolled back so the bundle came first, then `yarn harness:version` stamped 4.6.0. The changelog lists the pi features and fixes. Committed in `f8aa314` as `chore(harness-release): 4.6.0`; `version-harness --check` passes (recorded check `completion-version-gate-01`).
- **Tracker:** not applicable (local design ID, no GitHub issue).
- **Tech debt:** none recorded.
- **PR title:** `feat(harness): add pi as the fourth supported host`
- **Metrics:** all seven stages are complete. `timing.mjs complete` is refused because metrics unit `step-10` was registered for addendum 1 but never started: steps can start only inside Implement, and that work ran as Test-stage rework (see Step 10's note). Steps 11 and 12 were tracked in this report only. The ticket-level end time is therefore not recorded. Closing `step-10` would need Implement reopened with a fresh sign-off.
- **External actions:** the developer approved "prepare a patch then bump version and commit all". Push and the PR are the developer's.
