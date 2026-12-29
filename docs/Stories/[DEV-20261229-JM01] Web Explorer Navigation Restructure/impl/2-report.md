---
type: Implementation Report
title: DEV-20261229-JM01 Web Explorer Navigation Restructure — Report
description: Living implementation report for the Web Explorer navigation restructure and shared-component refactor
tags: [web-explorer, navigation, seo, refactor]
generated: { by: process:dev-context, at: 2026-12-29T22:03:11Z }
updated: { by: process:dev-context, at: 2026-12-29T22:03:11Z }
---

# DEV-20261229-JM01: Web Explorer Navigation Restructure — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | DEV-20261229-JM01 (local ID, no tracker record)                                                                |
| Branch | `feat/dev-20261229-jm01-nav-restructure`                                                                       |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement 🔄 · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                                                    | How found                | What it supplied                                                                                                                                   | Gaps                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Developer messages, this session (nav restructure discussion and `/dev` input)                                                                            | Developer                | Section definitions, header order, page moves, Concepts list, Docs/GitHub placement, refactor request ("Circle")                                   | No tracker ticket; "Circle" not matched to a component                              |
| [SEO Strategy](<../../../Target Architecture (HLD)/v1/Non-Functional Concerns/Web/SEO Strategy.md>)                                                       | Search                   | Intent map, NFR-SEO1..6, query ownership per page                                                                                                  | Intent map will change with the moves                                               |
| [HLD README](<../../../Target Architecture (HLD)/README.md>)                                                                                              | Search (Step 3.6)        | Active version v1; container Web Explorer                                                                                                          | —                                                                                   |
| `node docs/.og/cli.mjs search --term "web explorer navigation"`                                                                                           | Graph query              | One unrelated hit                                                                                                                                  | Graph gave no related docs; fell back to grep over `apps/web-explorer/` and `docs/` |
| `apps/web-explorer/src/components/Header.tsx`, `NavMenu.tsx`, `AlternativesMenu.tsx`, `CookbookMenu.tsx`, `OnboardingMenu.tsx`, `Footer.tsx`              | Search                   | Current header order and menu entries                                                                                                              | —                                                                                   |
| `apps/web-explorer/src/routes.ts`, `paths.ts`, `components/Moved.tsx`, `app/*/page.tsx`                                                                   | Search                   | Route registry, `MOVED` map, redirect-stub pattern, current URLs and titles                                                                        | —                                                                                   |
| `apps/web-explorer/src/views/alternatives/**`, `views/cookbook/**`                                                                                        | Search                   | How product-specific each page is (concept vs feature)                                                                                             | —                                                                                   |
| `apps/web-explorer/src/charts/*`, cross-import scan of `src/`                                                                                             | Script scan              | Duplicated components (`PersonIcon`, `RobotIcon`, `Node`, `Diag`, `Arrow`, `Box`, `DownArrow`, `ExtLink`, `Legend`, `Chip`) and cross-view imports | Not all duplicates are identical; checked per plan                                  |
| `apps/web-explorer/src/agent/tools.ts`, `e2e/routes.ts`, `e2e/header-menu.spec.ts`, `e2e/webmcp.spec.ts`, `e2e/harness.spec.ts`, `e2e/wcag-baseline.json` | Search                   | Places that name moved routes and must follow                                                                                                      | —                                                                                   |
| `apps/web-explorer/AGENTS.md`                                                                                                                             | Search                   | Next.js version has breaking changes; read bundled docs first                                                                                      | —                                                                                   |
| `docs/System Architecture (LLD)/Web Explorer/*`, `docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md`                                           | Search (built dist hits) | Docs naming these routes, for Document                                                                                                             | Not read in depth yet                                                               |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

| #   | Step                                                                 | Status     | Notes | Test | Docs |
| --- | -------------------------------------------------------------------- | ---------- | ----- | ---- | ---- |
| 1   | Tests: header, sections, routes, no redirects, no cross-page imports | ⏳ Pending |       |      |      |
| 2   | Refactor: shared React parts, helpers, data and styles               | ⏳ Pending |       |      |      |
| 3   | Refactor: shared chart pieces                                        | ⏳ Pending |       |      |      |
| 4   | Views: split alternatives into concepts and harness                  | ⏳ Pending |       |      |      |
| 5   | Routes: new paths, retire every redirect                             | ⏳ Pending |       |      |      |
| 6   | Pages: Concepts hub                                                  | ⏳ Pending |       |      |      |
| 7   | Blog: posts module, hub, post page, first post                       | ⏳ Pending |       |      |      |
| 8   | Navigation: header, menus, footer                                    | ⏳ Pending |       |      |      |
| 9   | Cross-links between sections                                         | ⏳ Pending |       |      |      |
| 10  | Concept page: What is Harness Engineering?                           | ⏳ Pending |       |      |      |
| 11  | Concept page: Prompt vs Context vs Harness Engineering               | ⏳ Pending |       |      |      |
| 12  | Concept page: What is Context Topology?                              | ⏳ Pending |       |      |      |
| 13  | Concept page: Human Ownership in Agentic Engineering                 | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 13m 54s · Wait: 15m 44s · Unclassified: 35s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-29T22:03:12.047Z | 2026-12-29T22:14:56.066Z | 11m 44s     | 2m 28s | 9m 16s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-29T22:15:04.845Z | 2026-12-29T22:17:01.532Z | 1m 57s      | 24s    | 1m 32s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-29T22:17:01.683Z | unavailable              | unavailable | 11m 1s | 4m 56s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 13 · open 6 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 13m 54s · Wait: 15m 44s · Unclassified: 35s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID     | Stage | Origin     | Kind      | Deviation type | Severity | Classification | Finding                                                                                                                                          | Evidence              | Resolution | TD  | Decision                                                                                                                                            |
| ------ | ----- | ---------- | --------- | -------------- | -------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- | ---------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-001 | plan  | plan-audit | design    | —              | medium   | introduced     | `/concepts/` indexed without a primary keyword (NFR-SEO1, `Web/SEO Strategy.md:154`)                                                             | Plan Step 6, AC-6     | fixed      | —   | Auto-applied, no scope change: keyword "agentic engineering concepts" in AC-6 and Step 5; @architect r3 confirmed                                   |
| RF-002 | plan  | plan-audit | bug       | —              | medium   | introduced     | `e2e/harness.spec.ts:26,76` and `e2e/webmcp.spec.ts:155` hardcode moved paths; the Step 5 run would fail                                         | Plan Steps 1, 5       | fixed      | —   | Auto-applied, no scope change: both specs added to Step 1; @architect r3 confirmed                                                                  |
| RF-003 | plan  | plan-audit | bug       | —              | low      | introduced     | `RETIRED_PATHS` and AC-7 missed the ten `/inside-the-loop/<slug>/` stubs                                                                         | `src/routes.ts:96-98` | fixed      | —   | Auto-applied, no scope change: added to Step 1 and AC-7; @architect r3 confirmed                                                                    |
| RF-004 | plan  | plan-audit | design    | —              | medium   | introduced     | New menus lacked keyboard checks (NFR-A5, `Web/Accessibility.md:42`); NFR-A19 manual passes not listed                                           | Plan Steps 1, 8       | fixed      | —   | Auto-applied, no scope change: Escape and aria-expanded cases for every menu; NFR-A19 checks in Step 8; @architect r3 confirmed                     |
| RF-005 | plan  | plan-audit | design    | —              | medium   | introduced     | Cross-link text had no keyword (NFR-SEO3, `Web/SEO Strategy.md:156`)                                                                             | Plan Step 9           | fixed      | —   | Auto-applied, no scope change: link text "Harness engineering in Implementation Harness"; @architect r3 confirmed                                   |
| RF-006 | plan  | plan-audit | improve   | —              | info     | advisory       | `check-imports` section-level exception not stated in AC-8                                                                                       | Plan Step 4, AC-8     | fixed      | —   | Auto-applied, no scope change: exception named in AC-8; @architect r3 confirmed                                                                     |
| RF-007 | plan  | plan-audit | deviation | contradiction  | medium   | introduced     | `Web/Agent Readiness.md:69` (NFR-18) requires redirect pages for moved paths; the developer chose no redirects                                   | Intent Q5             | open       | —   | Developer decision (intent Q5). For Document: replace with "retired paths serve `404.html`"; add `/concepts/*`, `/harness/*` to the breadcrumb note |
| RF-008 | plan  | plan-audit | deviation | contradiction  | medium   | introduced     | `Containers/Web Explorer.md:64` principle "redirect legacy `#/` links; old paths answer with redirect pages"; lines 27, 35 route count and menus | Intent Q5             | open       | —   | Developer decision (intent Q5). For Document: rewrite principle, route count, menus                                                                 |
| RF-009 | plan  | plan-audit | docs      | —              | medium   | introduced     | `Web/SEO Strategy.md` diagram (42-49) and intent map (123-136) list old paths; off-site links to retired URLs now 404 (NFR-SEO6)                 | @architect r1         | open       | —   | For Document: new paths, Concepts hub row, note to re-point off-site links                                                                          |
| RF-010 | plan  | plan-audit | docs      | —              | low      | introduced     | `Web/Accessibility.md` NFR-A17 route count; NFR-A5 and NFR-A10 name `CookbookMenu.tsx` and `/cookbook/knowledge-flow/`                           | @architect r1         | open       | —   | For Document                                                                                                                                        |
| RF-011 | plan  | plan-audit | docs      | —              | low      | introduced     | LLD `Web Explorer/00` to `04` and `07 Terminology.md` name old paths                                                                             | @architect r1         | open       | —   | For Document                                                                                                                                        |
| RF-012 | plan  | plan-audit | design    | —              | low      | introduced     | Escape-closes check left out Onboarding (NFR-A5, `Web/Accessibility.md:42`)                                                                      | Plan Step 1           | fixed      | —   | Auto-applied, no scope change: every menu listed (Concepts, Harness, Cookbook, Onboarding, Blog)                                                    |
| RF-013 | plan  | plan-audit | docs      | —              | low      | introduced     | New primary keywords ("agentic engineering concepts", "AI engineering blog", the post) are in no keyword cluster (`SEO Strategy.md:108-114`)     | @architect r3         | open       | —   | For Document: add to the intent map with RF-007 to RF-011                                                                                           |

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
