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
| Status | ✅ Complete                                                                                                    |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement ✅ · 🧪 Test ✅ · 📝 Document ✅ · 🏁 Completion ✅ |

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

| #   | Step                                              | Status  | Notes                                                                                              | Test | Docs |
| --- | ------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------- | ---- | ---- |
| 1   | Tests: the flow section on `/harness/`            | ✅ Done | Two Playwright cases in `e2e/harness.spec.ts`; red on the old build (no `#al-flow`, no Flows list) | ✅   | ✅   |
| 2   | Web Explorer data: `FLOWS`                        | ✅ Done | `Flow` type and `FLOWS` in `data.ts`; typecheck passed                                             | ✅   | ✅   |
| 3   | Web Explorer view: `Applicability.tsx` and styles | ✅ Done | `Applicability.tsx` + `al-pick-*` styles; lint and typecheck passed                                | ✅   | ✅   |
| 4   | Web Explorer page: wire the section in            | ✅ Done | Section wired in; moved to the bottom on developer request (addendum A1); build, lint, e2e 238/238 | ✅   | ✅   |
| 5   | Docs: align the lifecycle overview pages          | ✅ Done | Both lifecycle overviews aligned by @docs-writer; grep and og index checked                        | —    | ✅   |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 20m 8s · Wait: 21m 45s · Unclassified: 43s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed | Work   | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ------- | ------ | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-08T09:22:12.075Z | 2026-12-08T09:23:27.450Z | 1m 15s  | 18s    | 57s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-08T09:23:32.044Z | 2026-12-08T09:28:59.948Z | 5m 28s  | 5s     | 5m 23s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-08T09:29:08.145Z | 2026-12-08T09:33:28.606Z | 4m 20s  | 54s    | 3m 27s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | 2026-12-08T09:33:32.635Z | 2026-12-08T09:43:21.898Z | 9m 49s  | 8m 4s  | 1m 45s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| test       | 2026-12-08T09:43:28.058Z | 2026-12-08T09:46:17.913Z | 2m 50s  | 1m 33s | 1m 17s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| document   | 2026-12-08T09:46:31.847Z | 2026-12-08T10:02:28.723Z | 15m 57s | 8m 57s | 6m 59s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| completion | 2026-12-08T10:02:34.726Z | 2026-12-08T10:04:48.559Z | 2m 14s  | 17s    | 1m 56s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |

Quality (recorded inventory): findings 4 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written 2 · latest failed cases 0 · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 20m 8s · Wait: 21m 45s · Unclassified: 43s

| Step                                                     | Started (UTC)            | Completed (UTC)          | Elapsed | Work   | Wait | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags      |
| -------------------------------------------------------- | ------------------------ | ------------------------ | ------- | ------ | ---- | ------------ | ------------- | ------------------- | -------- | ------------- | ---------- |
| step-01: Tests: the flow section on /harness/            | 2026-12-08T09:33:55.740Z | 2026-12-08T09:34:19.315Z | 24s     | 24s    | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —          |
| step-02: Web Explorer data: FLOWS                        | 2026-12-08T09:34:19.373Z | 2026-12-08T09:34:48.804Z | 29s     | 29s    | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —          |
| step-03: Web Explorer view: Applicability.tsx and styles | 2026-12-08T09:34:48.847Z | 2026-12-08T09:35:38.597Z | 50s     | 50s    | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —          |
| step-04: Web Explorer page: wire the section in          | 2026-12-08T09:35:38.645Z | 2026-12-08T09:39:51.303Z | 4m 13s  | 4m 13s | 0s   | unavailable  | unavailable   | from_tracking_start | 2        | 0             | 🔁 retried |
| step-05: Docs: align the lifecycle overview pages        | 2026-12-08T09:39:51.367Z | 2026-12-08T09:41:30.238Z | 1m 39s  | 1m 39s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —          |

<!-- dev-metrics-step:end -->

## Review Findings

| ID   | Stage    | Origin          | Kind      | Deviation type | Severity | Classification | Finding                                                                                                                                     | Evidence                                                                                                                     | Resolution  | TD  | Decision                                                                                                                                                                                                                                   |
| ---- | -------- | --------------- | --------- | -------------- | -------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RF-1 | document | hld-audit       | deviation | omission       | low      | introduced     | New `al-pick-*` rules hard-code colours; NFR-DS3 asks for none, `#2dd4bf` duplicates `--accent2`, `#18212c` is a new colour (NFR-DS1)       | `alternatives.css` Pick a flow block; `Non-Functional Concerns/Web/Design System.md`                                         | fixed       | —   | Developer chose "Fix the two": `#2dd4bf` → `var(--accent2)`, `#18212c` → `var(--surface2)`. The other three hex values match the page's existing card styles (kept). Lint, build, e2e 238/238 rerun (`rf1-*-run-01`)                       |
| RF-2 | document | hld-audit       | deviation | extension      | low      | introduced     | `/harness/` gains a "pick a flow" block the HLD container responsibilities do not describe                                                  | `Containers/Web Explorer.md` → Responsibilities, "Render the Harness section"                                                | doc-updated | —   | HLD `Containers/Web Explorer.md` Responsibilities now says the hub ends with a pick-a-flow section (@docs-writer, Document Step 4)                                                                                                         |
| RF-3 | document | hld-audit       | docs      | —              | low      | pre-existing   | The shipped canonical copy of the Engineering Guide lifecycle overview still says "Dev lifecycle always"; new installs get the old guidance | `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/00 Overview.md:27`; AC-9 kept `skills/` untouched | fixed       | —   | Developer chose "Fix it in this story": the canonical copy is aligned the same way (scope past AC-9, recorded as addendum A2). Done by @implementation-harness; `implementation-harness-e2e:unit` 525 passed, `check-pack` ok, prettier ok |
| RF-4 | document | doc-consistency | docs      | —              | low      | introduced     | The rule line said "plan, tests or review" while the Dev card says "plan, tests, docs or review"                                            | `Applicability.tsx:39-40`, `data.ts:105`                                                                                     | fixed       | —   | Rule line and LLD quote now say "plan, tests, docs or review"; prettier, lint, build, e2e 238/238 (`rf4-*-run-01`)                                                                                                                         |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

**Document consistency review (2026-12-08), @architect, one round.** One low finding (RF-4) was fixed. Info, not counted: the intro sentence above the lifecycle table differs between the Harness copy and the Engineering Guide/canonical copies ("Dev continues routine authorized work" vs "Dev stops once per phase"). That difference predates this story; the rows and paragraph added here are identical in all three copies. Closure ran clean after the fix.

**Test review (2026-12-08), inline; no specialist agent owns `apps/web-explorer`.** Covered: the full branch diff against `main` (data, view, CSS, hub, e2e, both lifecycle docs). No findings. Checked:

- The section is server-rendered, with no new client JS (the bundle budget check passed).
- The docs link is built from `docsUrl`, the same way `workflowUrl` builds it.
- Classes are scoped `al-pick-*` after the Step 4 collision fix, and the old `.al-flow` diagram rules are untouched.
- The agent-accessibility and WCAG baseline specs pass.

No architecture audit: the change stays inside one container, with no new integration. The LLD hub row ("sections 01 Concepts, 02 Features and 03 vs") is now stale. It goes to Document, not to this review.

## Implementation Notes

### Plan addendum A2 — shipped template aligned (2026-12-08)

The Document audit found RF-3: the canonical Engineering Guide lifecycle overview still said "Dev lifecycle always". The developer chose to fix it in this story, so AC-9 ("no file under `skills/`") no longer holds for that one template. `.claude/skills/` stays untouched.

### Plan addendum A1 — section moves to the bottom (2026-12-08)

Asked by the developer during Implement: "decision section lets move to the bottom of the page". The section is now the last block (04), after Concepts (01), Features (02) and vs (03). This replaces the placement in AC-1 ("first `mc-block`, above Concepts") and the order in AC-4. Test checks: `#al-flow` is in the last `mc-block`; kickers read 01 to 04 as Concepts, Features, vs, pick a flow. `1-plan.md` stays unchanged.

### Step 1 — Tests: the flow section on `/harness/`

As planned. Two cases: section content and order, and phone stacking with no sideways scroll. Red on the existing `out/` (Flows list resolved to 0 elements); the two existing harness cases passed.

### Step 2 — Web Explorer data: `FLOWS`

As planned. Typecheck passed.

### Step 3 — Web Explorer view: `Applicability.tsx` and styles

As planned, with one fix found in Step 4: the classes were first named `al-flow*`.

### Step 4 — Web Explorer page: wire the section in

Build and the first full e2e run passed (238). A screenshot then showed the cards broken: boxed list items, arrows between them and a green last item. Cause: `alternatives.css` already has an `.al-flow` rule set for the docs-flow diagram (around line 1179), and the new card class shared the name. Fix: rename the new classes to `al-pick*` (the section id `al-flow` stays). Rebuilt; screenshots at 1440px and 390px look right. Then the developer asked to move the section to the bottom (addendum A1); kickers renumbered, test updated. Lint, build and e2e (238 passed) rerun green.

### Step 5 — Docs: align the lifecycle overview pages

Delegated to @docs-writer. Both overviews swap "Dev lifecycle always" for a "No lifecycle: just ask" row and a "Dev lifecycle" row, plus a short "No lifecycle is fine for small changes" paragraph. og index ran clean for both. Pre-existing plain-English warnings on one unrelated sentence per file were left alone.

## Tech Debt

| #   | Description | Type | Tracker | Finding | Owner | Next action |
| --- | ----------- | ---- | ------- | ------- | ----- | ----------- |

<!--
Type values: blocker · dependency · cleanup · security · performance · ux
Tracker: fill in once a task is created (e.g. GH-XX), otherwise —
Rows are added here by the Implement stage (references/04-implement.md, tech debt while working on a step) as debt is discovered.
-->

## Test Results

| Project      | Build | Tests                       | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence                  |
| ------------ | ----- | --------------------------- | --------- | ---- | ------- | ------ | ------ | ------- | ------------------------- |
| web-explorer | ✅    | ✅ unit 44/44 · e2e 238/238 | ✅        | ✅   | 2       | 2      | 0      | 0       | stat.json `test-*-run-01` |

<!-- One row per non-overlapping project/suite scope, updated to its latest run.
Written = new test cases in this change, not files/assertions. Passed/Failed/Skipped
= latest runner case counts. Use unavailable when unknown, never infer counts from
exit status. Explicit 0 requires evidence; — is not measured. Evidence links runner
output and the diff supporting Written. Historical failed runs remain in stat.checks.
-->

## Documentation

| Doc / section                                                                                              | Tier              | Action  | Why                                                               | Done           |
| ---------------------------------------------------------------------------------------------------------- | ----------------- | ------- | ----------------------------------------------------------------- | -------------- |
| `docs/Harness/03 Lifecycles/00 Overview.md` → When to use which lifecycle                                  | Product (Harness) | updated | "Dev lifecycle always" contradicted the new section (plan Step 5) | ✅ (Implement) |
| `docs/Engineering Guide/Lifecycles/00 Overview.md` → When to use which lifecycle                           | Eng Guide         | updated | Same, Engineering Guide twin (plan Step 5)                        | ✅ (Implement) |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/00 Overview.md`                 | Shipped template  | updated | RF-3, developer decision                                          | ✅             |
| `System Architecture (LLD)/Web Explorer/03. Pages and Design System.md` → Harness section                  | LLD               | updated | Hub now has four sections; new `Applicability.tsx` and `FLOWS`    | ✅             |
| `System Architecture (LLD)/Web Explorer/04. Test Targets.md` → `harness.spec.ts` row                       | LLD               | updated | Two new cases                                                     | ✅             |
| `Target Architecture (HLD)/v1/Containers/Web Explorer.md` → Responsibilities, "Render the Harness section" | HLD               | updated | RF-2 extension: the HLD should name the pick-a-flow section       | ✅             |
| `Engineering Guide/Documentation/07 Terminology.md` → "Harness section" row                                | Eng Guide         | updated | The row lists what the hub shows                                  | ✅             |

<!-- Written by the Document stage (references/06-document.md Step 3) before any doc
is touched; Done is ticked as @docs-writer returns each row. Tier is one from
Documentation/02 Structure.md. Action: new · updated · retired. Why points at the
plan Solution, an implementation note or an RF row. Empty means no doc impact was
identified, not that docs were skipped; say so in a line below the table. -->

## Completion

- **Date:** 2026-12-08
- **Archive:** `docs/Stories/archive/[DEV-20261208-R5OO] Harness Applicability Guide/`
- **PR title:** `feat(web-explorer): add a pick-a-flow section to the harness hub`
- **Tracker:** skipped. This is a local story ID with no tracker record.
- **Tech debt tickets:** none. There are no tech debt rows.
- **Version gate:** `version-harness --check`: no harness release on this branch (stays 4.8.0)

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |
